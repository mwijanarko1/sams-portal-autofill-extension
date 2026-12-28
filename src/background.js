importScripts("../config/build-mode.js", "../config/allowlist.js", "update-check.js");

const CACHE_KEY = "studentCache";
const ALARM_NAME = "expire-student-cache";
const UPDATE_ALARM = "check-for-update";
const UPDATE_CHECK_MINUTES = 30;
const CACHE_ACTIONS = ["cacheStudent", "getStudentCache", "touchStudentCache", "recordAttachedDocument", "setRecordChoice", "clearStudentCache"];
const MAX_FIELDS = 400;
const MAX_TEXT_LENGTH = 4000;
const MAX_DOCUMENTS = 100;
const DOCUMENT_KEYS = ["documentType", "extension", "group", "groupLabel", "key", "name", "url"].join();
let queue = Promise.resolve();

// Cache operations run one at a time, so a slow touch or expiry cannot resurrect or remove
// a cache that a later Clear or Copy replaced.
function serialized(operation) {
  const result = queue.then(operation);
  queue = result.catch(() => {});
  return result;
}

async function clearCache() {
  await chrome.storage.session.remove(CACHE_KEY);
  await chrome.alarms.clear(ALARM_NAME);
}

async function readCache() {
  const stored = await chrome.storage.session.get(CACHE_KEY);
  let cache = stored[CACHE_KEY] || null;
  if (cache && cache.expiresAt <= Date.now()) {
    await clearCache();
    return null;
  }
  // A cache stored without an id gets one here. Callers run serialized, and expiry is not extended.
  if (cache && !cache.copyId) {
    cache = { ...cache, copyId: crypto.randomUUID() };
    await chrome.storage.session.set({ [CACHE_KEY]: cache });
  }
  return cache;
}

async function storeCache(profile) {
  const expiresAt = Date.now() + SAMS_ALLOWLIST.config.sessionMinutes * 60 * 1000;
  const cache = { ...profile, lastActivityAt: Date.now(), expiresAt };
  await chrome.storage.session.set({ [CACHE_KEY]: cache });
  await chrome.alarms.create(ALARM_NAME, { when: expiresAt });
  return cache;
}

// Bookkeeping from a fill, an attachment or the popup lands only on the Copy it started with.
async function updateCopiedStudent(copyId, update) {
  const cache = await readCache();
  if (!cache || !copyId || cache.copyId !== copyId) return { cache, copyChanged: true };
  return { cache: await update(cache) };
}

// Which portal fields each CRM document was attached to, kept with the copied student so the
// popup can show it again after it closes. A new Copy or Clear drops it.
async function recordAttachment(cache, key, label) {
  if (typeof key !== "string" || typeof label !== "string") return cache;
  if (!cache.documents.some((document) => document.key === key)) return cache;
  const attached = { ...(cache.attached || {}) };
  const labels = attached[key] || [];
  const text = label.slice(0, MAX_TEXT_LENGTH);
  if (!labels.includes(text)) attached[key] = labels.concat(text);
  return storeCache({ ...cache, attached });
}

// Which saved record of each repeating section (education, work) the next Autofill uses. It is kept
// with the copied student so it survives the popup closing. A new Copy or Clear drops it.
// `used` lists the records an Autofill filled, so the popup can mark them as used.
async function setRecordChoice(cache, choices, used) {
  const valid = (title, record) => /^[A-Za-z ]{1,40}$/.test(title) && Number.isInteger(record) && record >= 1 && record <= 5;
  const plain = (value) => value && typeof value === "object" && !Array.isArray(value) ? Object.entries(value).slice(0, 20) : [];
  const recordChoice = { ...(cache.recordChoice || {}) };
  plain(choices).forEach(([title, record]) => { if (valid(title, record)) recordChoice[title] = record; });
  const recordUsed = { ...(cache.recordUsed || {}) };
  plain(used).forEach(([title, record]) => {
    if (valid(title, record)) recordUsed[title] = [...new Set([...(recordUsed[title] || []), record])].sort();
  });
  return storeCache({ ...cache, recordChoice, recordUsed });
}

function validProfile(profile) {
  if (!profile || typeof profile !== "object") return null;
  const { studentId, studentName, sourceOrigin, copiedAt, fields } = profile;
  const text = (value) => typeof value === "string" && value.length <= MAX_TEXT_LENGTH;
  if (!text(studentId) || !studentId || !text(studentName) || !studentName.trim()) return null;
  if (sourceOrigin !== SAMS_ALLOWLIST.normalizeOrigin(sourceOrigin) || !SAMS_ALLOWLIST.isCrmOrigin(sourceOrigin)) return null;
  if (!Number.isFinite(copiedAt) || copiedAt <= 0) return null;
  if (!fields || typeof fields !== "object" || Array.isArray(fields)) return null;
  const entries = Object.entries(fields);
  if (entries.length < 2 || entries.length > MAX_FIELDS) return null;
  if (!entries.every(([key, value]) => /^[A-Za-z][A-Za-z0-9]{0,63}$/.test(key) && text(value))) return null;
  const documents = validDocuments(profile.documents, sourceOrigin);
  if (!documents) return null;
  return { studentId, studentName, sourceOrigin, copiedAt, fields: Object.fromEntries(entries), documents };
}

// Document metadata only: file bytes are fetched when staff attach a file, never cached.
function validDocuments(documents, sourceOrigin) {
  if (documents === undefined) return [];
  if (!Array.isArray(documents) || documents.length > MAX_DOCUMENTS) return null;
  const short = (value) => typeof value === "string" && value.trim() && value.length <= 200;
  const valid = documents.every((document) => document && typeof document === "object"
    && Object.keys(document).sort().join() === DOCUMENT_KEYS
    && /^[a-z_]{1,32}:\d{1,12}$/.test(document.key) && short(document.group) && short(document.groupLabel) && short(document.name)
    && (document.documentType === null || short(document.documentType))
    && /^(pdf|jpe?g|png|docx?)$/.test(document.extension)
    && SAMS_ALLOWLIST.isCrmFileUrl(document.url, sourceOrigin));
  const unique = new Set(documents.map((document) => document.key)).size === documents.length;
  return valid && unique ? documents.map((document) => ({ ...document })) : null;
}

// A fill or attachment in a portal page asks whether its Copy still holds. It is told yes or no and
// nothing else. Only this extension's content scripts on pages Autofill may run on are answered.
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.action !== "isActiveCopy") return false;
  if (sender.id !== chrome.runtime.id || !sender.tab || !SAMS_ALLOWLIST.isFillTarget(sender.url)) {
    sendResponse({ current: false });
    return false;
  }
  serialized(async () => (await readCache())?.copyId).then(
    (copyId) => sendResponse({ current: Boolean(copyId) && copyId === message.copyId }),
    () => sendResponse({ current: false }),
  );
  return true;
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || !CACHE_ACTIONS.includes(message.action)) return false;
  if (!SAMS_ALLOWLIST.isPopupSender(sender)) {
    sendResponse({ error: "Student data actions are only available from the extension popup." });
    return false;
  }
  let operation;
  if (message.action === "cacheStudent") {
    const profile = validProfile(message.profile);
    if (!profile) {
      sendResponse({ error: "The copied student profile was not valid. Copy it again from an approved CRM profile." });
      return false;
    }
    operation = async () => ({ cache: await storeCache({ ...profile, copyId: crypto.randomUUID() }) });
  } else if (message.action === "getStudentCache") operation = async () => ({ cache: await readCache() });
  else if (message.action === "touchStudentCache") operation = () => updateCopiedStudent(message.copyId, storeCache);
  else if (message.action === "setRecordChoice") {
    operation = () => updateCopiedStudent(message.copyId, (cache) => setRecordChoice(cache, message.choices, message.used));
  } else if (message.action === "recordAttachedDocument") {
    operation = () => updateCopiedStudent(message.copyId, (cache) => recordAttachment(cache, message.key, message.label));
  }
  else {
    operation = async () => {
      await clearCache();
      return { cleared: true };
    };
  }
  serialized(operation).then(sendResponse, (error) => sendResponse({ error: error.message || String(error) }));
  return true;
});

// An alarm queued for an earlier deadline must not remove a cache that was since extended or
// replaced, so expiry is decided by the stored timestamp, not by the alarm event.
async function expireIfDue() {
  const cache = await readCache();
  if (cache) await chrome.alarms.create(ALARM_NAME, { when: cache.expiresAt });
}

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name !== ALARM_NAME) return;
  serialized(expireIfDue).catch(() => console.warn("Student cache expiry check failed."));
});

async function refreshUpdateBadge() {
  const update = await SAMS_UPDATE.available();
  await chrome.action.setBadgeText({ text: update ? "NEW" : "" });
  if (update) await chrome.action.setBadgeBackgroundColor({ color: "#312e81" });
}

async function checkForUpdate() {
  try {
    await SAMS_UPDATE.check();
  } catch {
    console.warn("Update check failed.");
  }
  await refreshUpdateBadge();
}

async function scheduleUpdateChecks() {
  const alarm = await chrome.alarms.get(UPDATE_ALARM);
  if (!alarm || alarm.periodInMinutes !== UPDATE_CHECK_MINUTES) await chrome.alarms.create(UPDATE_ALARM, { periodInMinutes: UPDATE_CHECK_MINUTES });
}

chrome.runtime.onInstalled.addListener(() => {
  scheduleUpdateChecks().then(checkForUpdate);
});
chrome.runtime.onStartup.addListener(() => {
  scheduleUpdateChecks().then(checkForUpdate);
});
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === UPDATE_ALARM) checkForUpdate();
});
refreshUpdateBadge().catch(() => console.warn("Update badge refresh failed."));
