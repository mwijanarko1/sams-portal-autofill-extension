const updateBanner = document.getElementById("updateBanner");
const btnCopy = document.getElementById("btnCopy");
const btnAutofill = document.getElementById("btnAutofill");
const btnClear = document.getElementById("btnClear");
const btnSiteAccess = document.getElementById("btnSiteAccess");
const siteAccessHint = document.getElementById("siteAccessHint");
const studentCard = document.getElementById("studentCard");
const studentName = document.getElementById("studentName");
const studentMeta = document.getElementById("studentMeta");
const statusArea = document.getElementById("statusArea");
const copiedDetails = document.getElementById("copiedDetails");
const copiedDetailsSummary = document.getElementById("copiedDetailsSummary");
const copiedFields = document.getElementById("copiedFields");
const copiedSearch = document.getElementById("copiedSearch");
const copiedEmpty = document.getElementById("copiedEmpty");
const copiedDocuments = document.getElementById("copiedDocuments");
const copiedDocumentsSummary = document.getElementById("copiedDocumentsSummary");
const copiedDocumentsList = document.getElementById("copiedDocumentsList");
const btnDocuments = document.getElementById("btnDocuments");
const documentsCard = document.getElementById("documentsCard");
const uploadGeneral = document.getElementById("uploadGeneral");
const uploadFields = document.getElementById("uploadFields");
const recordSteppers = document.getElementById("recordSteppers");
const recordShowAll = document.getElementById("recordShowAll");
const captureCard = document.getElementById("captureCard");
const btnCapture = document.getElementById("btnCapture");
const captureSummary = document.getElementById("captureSummary");
const captureNotes = document.getElementById("captureNotes");
const captureActions = document.getElementById("captureActions");
const btnCaptureEmail = document.getElementById("btnCaptureEmail");
const btnCaptureClear = document.getElementById("btnCaptureClear");
const CAPTURE_KEY = "fieldCapture";
const CAPTURE_NOTES_KEY = "fieldCaptureNotes";
const CAPTURE_EMAIL = "work@mikhailwijanarko.com";
const CAPTURE_MAX_PAGES = 200;
const CAPTURE_MAX_FIELDS = 500;
const CAPTURE_MAX_OPTIONS = 300;
const CAPTURE_TEXT_KEYS = ["tag", "type", "name", "id", "label", "placeholder", "title", "autocomplete", "legend", "heading", "selector"];
// Pages captured from websites, kept in session storage so they survive the popup closing.
let capturePages = [];
let captureHere = false;
let captureRevision = 0;
// Titles of the record sections the open page can fill, or null when the page cannot be read.
let pageSectionTitles = null;
// True when the open page is a single address form, so staff can pick Present or Permanent.
let pageSingleAddress = false;
let showAllRecords = false;
let pageSectionsRevision = 0;
let cache = null;
let filling = false;
let expiryTimer = null;
let siteAccessTarget = null;
let siteAccessRevision = 0;
// Ports to the scanned portal page stay open while staff choose documents, so each upload
// key keeps pointing at the exact input that was scanned.
let uploadFrames = [];
let uploadPickers = [];
let uploadRows = [];
// The document staff chose once for every field. A row's own choice overrides it.
let generalPicker = null;
let scannedCopyId = "";
const MIME_TYPES = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};
// Suggestions only label an option; staff always choose the document themselves.
const GROUP_HINTS = {
  cv: /\b(cv|resume|curriculum)\b/,
  edu: /\b(education|academic|degree|qualifications?|transcripts?|diploma)\b/,
  work_history: /\b(work|employment|employer|experience)\b/,
  eng_test: /\b(english|ielts|toefl|pte|language)\b/,
  reference: /\b(references?|referees?|recommendation)\b/,
  visa_history: /\bvisas?\b/,
  visa_refusal: /\b(visas?|refusals?)\b/,
  passport: /\b(passports?|identity)\b/,
  additional: /\b(additional|supporting|other documents?)\b/,
};
const TYPE_HINTS = { Transcript: /\btranscripts?\b/, Certificate: /\bcertificates?\b/ };
const SITE_ACCESS_HINT = "If it is already open, allow SAMS Portal Autofill to access this website, then try again.";
const PAGE_ACCESS_ERROR = "Could not access this page. Allow SAMS Portal Autofill to access this website, reload the page, and try again.";
const FRAME_NO_RESPONSE = "The page frame did not respond.";
const DOCUMENT_IDENTITY_ERROR = "This browser cannot bind Autofill to the exact page document. Fill the form manually, or use Chrome or Edge.";
const PORTAL_FILES = [
  "config/build-mode.js",
  "config/allowlist.js",
  "config/synonyms.js",
  "config/postcodes.js",
  "config/portals/greenwich.js",
  "config/portals/manchester.js",
  "config/portals/bangor.js",
  "config/portals/cardiff-metropolitan.js",
  "config/portals/lsbu.js",
  "config/portals/windsor.js",
  "config/portals/bristol.js",
  "config/portals/chester.js",
  "config/portals/trent.js",
  "config/portals/university-college-birmingham.js",
  "config/portals/bradford.js",
  "config/portals/brunel.js",
  "config/portals/aru.js",
  "config/portals/keele.js",
  "config/portals/bedfordshire.js",
  "config/portals/huddersfield.js",
  "config/portals/cardiff.js",
  "src/engine/engine.js",
  "src/portal-fill.js",
];

function runtimeMessage(message) {
  return chrome.runtime.sendMessage(message);
}

async function activeTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) throw new Error("No active tab found.");
  return tab;
}

function originOf(url) {
  try { return new URL(url).origin; } catch { return ""; }
}

async function refreshSiteAccess() {
  const revision = ++siteAccessRevision;
  siteAccessTarget = null;
  btnSiteAccess.hidden = true;
  siteAccessHint.hidden = true;
  if (typeof chrome.permissions?.contains !== "function" || typeof chrome.permissions?.request !== "function") return;
  try {
    const tab = await activeTab();
    const origin = originOf(tab.url);
    if (!origin.startsWith("https://") || !SAMS_ALLOWLIST.isFillTarget(origin)) return;
    const granted = await chrome.permissions.contains({ origins: [`${origin}/*`] });
    if (revision !== siteAccessRevision || granted) return;
    siteAccessTarget = { tabId: tab.id, origin };
    siteAccessHint.textContent = `Allow access to ${new URL(origin).hostname} only. Other websites stay unchanged. You can revoke access in browser settings.`;
    siteAccessHint.hidden = false;
    btnSiteAccess.hidden = false;
  } catch {
    // Without a readable current origin, never guess which website to request.
  }
}

async function requestSiteAccess() {
  const target = siteAccessTarget;
  if (!target || btnSiteAccess.disabled) return;
  btnSiteAccess.disabled = true;
  siteAccessTarget = null;
  try {
    // Request before any await so Safari and Chrome retain the button's user gesture.
    const granted = await chrome.permissions.request({ origins: [`${target.origin}/*`] });
    if (!granted) {
      setStatus("error", "Website access was not granted. Nothing was filled. You can allow this website and try again.");
      return;
    }
    setStatus("success", `Access allowed for ${new URL(target.origin).hostname}. Nothing was filled. Select Autofill on the application page when you are ready.`);
  } catch {
    setStatus("error", "Could not request website access. Allow this website in your browser's extension settings, then reopen the extension.");
  } finally {
    btnSiteAccess.disabled = false;
    await refreshSiteAccess();
  }
}

// A missing tab URL can mean the browser withholds site access, so it never counts as approved.
async function approvedTab(isApproved, wrongSiteMessage) {
  const tab = await activeTab();
  if (!tab.url) throw new Error(`${wrongSiteMessage} ${SITE_ACCESS_HINT}`);
  if (!isApproved(originOf(tab.url))) throw new Error(wrongSiteMessage);
  return tab;
}

function setStatus(type, text) {
  statusArea.replaceChildren();
  const item = document.createElement("div");
  item.className = `status ${type}`;
  item.textContent = text;
  statusArea.appendChild(item);
}

function addList(title, items) {
  if (!items || !items.length) return;
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  const name = document.createElement("span");
  name.className = "summary-title";
  name.textContent = title;
  const count = document.createElement("span");
  count.className = "summary-count";
  count.textContent = items.length;
  summary.append(name, count);
  const list = document.createElement("ul");
  for (const item of items) {
    const row = document.createElement("li");
    row.textContent = typeof item === "string"
      ? item
      : item.fieldLabel || item.fieldName || item.name || item.reason || "Field";
    list.appendChild(row);
  }
  details.append(summary, list);
  statusArea.appendChild(details);
}

// The CRM keys for the present address are named location, city, postcode and countryName. Staff see them as Present.
const ADDRESS_LABELS = {
  location: "Present address",
  city: "Present city",
  postcode: "Present postcode",
  countryName: "Present country",
};

function fieldLabel(key) {
  if (ADDRESS_LABELS[key]) return ADDRESS_LABELS[key];
  const words = key.replace(/(?<=[a-z0-9])(?=[A-Z])|(?<=[a-z])(?=[0-9])/g, " ").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function copyIcon(done) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const shapes = done
    ? [["path", { d: "M5 12.5l4.5 4.5L19 7.5" }]]
    : [["rect", { x: 9, y: 9, width: 11, height: 11, rx: 2.5 }], ["path", { d: "M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9" }]];
  for (const [tag, attributes] of shapes) {
    const shape = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [name, value] of Object.entries(attributes)) shape.setAttribute(name, value);
    svg.appendChild(shape);
  }
  return svg;
}

async function copyValue(button, value) {
  try {
    await navigator.clipboard.writeText(value);
    button.dataset.copied = "true";
    button.title = "Copied";
    button.replaceChildren(copyIcon(true));
    setTimeout(() => {
      delete button.dataset.copied;
      button.title = "Copy";
      button.replaceChildren(copyIcon(false));
    }, 1500);
  } catch {
    setStatus("error", "Could not copy to the clipboard. Select the value and copy it manually.");
  }
}

// Copied fields are shown under the CRM's own section names, in the CRM's profile order.
// Keys missing from this map fall into a trailing "Other" group so nothing is hidden.
const FIELD_SECTIONS = [
  ["Lead details", ["studentId", "leadRef", "fileNumber", "counsellorName", "officeName", "studentPortalStatus", "connection", "subAgentReferral", "leadStatus", "channel", "registeredOn", "leadCreatedOn", "studentQuality", "studentQualitySummary"]],
  ["Personal information", ["title", "givenName", "preferredGivenName", "middleName", "familyName", "dateOfBirth", "gender", "nationality", "maritalStatus", "applicantOccupation", "funding", "selfFundedStatus", "selfFundedDetails", "studyBudget"]],
  ["Contact information", ["email", "phone", "whatsapp", "viber", "skypeId", "telegram", "lineId", "googleHangout", "facebook", "instagram", "twitter", "location", "city", "postcode", "countryName", "permanentAddress", "permanentCity", "permanentPostcode", "permanentCountry", "emergencyName", "emergencyRelationship", "emergencyPhone", "emergencyEmail"]],
  ["Education history", ["institutionName", "degree", "major", "grade", "graduationYear", "studyDates", "startDate", "endDate", "studyStartYear", "studyEndYear"]],
  ["Study gap", ["hasStudyGap", "studyGapInstitution", "studyGapType", "studyGapDates", "studyGapStartDate", "studyGapEndDate"]],
  ["Previous study abroad", ["previousInstitution", "previousSubject", "previousStudyDestination", "previousStudyVisaType", "previousStudyCountryVisa"]],
  ["Test score", ["englishTestName", "testDate", "testExpiryDate", "overallScore", "listeningScore", "speakingScore", "writingScore", "readingScore"]],
  ["Work experience", ["hasWorkExperience", "cvCurrentEmployer", "cvCurrentJobTitle", "cvWorkDates", "cvWorkStartDate", "cvWorkEndDate"]],
  ["References", ["hasReference", "referenceName", "referenceSource", "referencePhone", "referenceEmail"]],
  ["Passport details", ["hasPassport", "passportNumber", "passportDates", "passportIssueDate", "passportExpiryDate", "passportPlaceOfIssue", "issuingAuthority"]],
  ["Visa history", ["hasVisaHistory", "visaType", "visaCountry", "visaPurpose", "visaDates", "visaStartDate", "visaEndDate", "visaStatus"]],
  ["Visa refusal", ["hasVisaRefusal", "visaRefusalType", "visaRefusalCountry", "visaRefusalPurpose", "visaRefusalDates", "visaRefusalStartDate", "visaRefusalEndDate", "refusalReason"]],
  ["Admission preference", ["preferredDestination", "preferredInstituteType", "preferredPathway", "preferredUniversity", "preferredLevel", "preferredCourse", "preferredDepartment", "preferredIntake", "preferredStartMonth", "preferredStartYear", "preferredRoute", "preferredPriority"]],
];

// Records 2 to 5 of a repeating section (a second school, a third job) are stored as the
// first record's key plus the record number, for example institutionName2.
const MAX_RECORDS = 5;
const SECTION_KEYS = new Set(FIELD_SECTIONS.flatMap(([, keys]) => keys));

function isExtraRecordKey(key) {
  const match = /^(.*[A-Za-z])([2-9])$/.exec(key);
  return Boolean(match) && SECTION_KEYS.has(match[1]) && !SECTION_KEYS.has(key);
}

// Sections that hold several saved records (two schools, three jobs): { title, keys, count }.
function repeatingSections(fields) {
  const source = fields || {};
  return FIELD_SECTIONS.map(([title, keys]) => {
    let count = 1;
    for (let record = 2; record <= MAX_RECORDS; record++) {
      if (keys.some((key) => source[`${key}${record}`])) count = record;
    }
    return { title, keys, count };
  }).filter((section) => section.count > 1);
}

// The address is a two record section: record 1 is the Present address, record 2 the Permanent one.
// It uses the same stepper as the other record sections and is kept in the same record choice store.
// It matters only when both saved addresses exist and differ.
const ADDRESS_SECTION = {
  title: "Address",
  count: 2,
  keys: ["location", "city", "postcode", "countryName"],
  lines: (record) => (record === 1
    ? ["Present address", cache.fields.location]
    : ["Permanent address", cache.fields.permanentAddress]),
};

function hasAddressPair() {
  const fields = (cache && cache.fields) || {};
  const same = (text) => String(text || "").trim().toLowerCase();
  return Boolean(same(fields.location) && same(fields.permanentAddress) && same(fields.location) !== same(fields.permanentAddress));
}

function chosenRecord(section) {
  const chosen = Number(cache && cache.recordChoice && cache.recordChoice[section.title]);
  return Number.isInteger(chosen) && chosen >= 1 && chosen <= section.count ? chosen : 1;
}

// The CRM keys sent to the page. A later record is moved onto the plain keys that portals map,
// and a key that record lacks is removed, so it never inherits another record's value.
// One exception: an explicit plain hasPassport "No" is applicant-level (the Passport
// details section in FIELD_SECTIONS carries hasPassport), so it is preserved through
// the loop below. Without it, a later record lacking hasPassport2 would lose the No,
// and that record's number and expiry would pass the engine's valid-passport gate.
function fieldsForFill(fields, records, suffixedTitles) {
  const map = { ...fields };
  const explicitNoPassport = String(fields.hasPassport || "").trim().toLowerCase() === "no"
    ? fields.hasPassport
    : null;
  records.forEach(({ section, record }) => {
    if (record === 1) return;
    // Simultaneous multi-block sections keep every record on its plain/suffixed
    // keys: re-aiming the plain keys at one record would duplicate it into block 1.
    if (suffixedTitles.has(section.title)) return;
    section.keys.forEach((key) => {
      const value = fields[`${key}${record}`];
      if (value) map[key] = value; else delete map[key];
    });
  });
  // Applicant-level has* flags (work experience, study gap, reference, visa history)
  // are not per-record values: keep the plain flag when the chosen record lacks its
  // own suffixed flag, so a gate keyed on it does not go blank on record 2+.
  records.forEach(({ section }) => {
    section.keys.forEach((key) => {
      if (/^has[A-Z]/.test(key) && fields[key] && !map[key]) map[key] = fields[key];
    });
  });
  if (explicitNoPassport !== null) map.hasPassport = explicitNoPassport;
  return map;
}

// The saved values that name a record, such as the school and the qualification, for the summary lines.
function recordUsed(section, record) {
  const used = cache && cache.recordUsed && cache.recordUsed[section.title];
  return Array.isArray(used) && used.includes(record);
}

function recordSummary(section, record) {
  if (section.lines) return section.lines(record);
  const suffix = record > 1 ? String(record) : "";
  return section.keys.filter((key) => !/^has[A-Z]/.test(key))
    .map((key) => cache.fields[`${key}${suffix}`]).filter(Boolean).slice(0, 2);
}

async function chooseRecord(choices) {
  try {
    const response = await runtimeMessage({ action: "setRecordChoice", choices, copyId: cache?.copyId });
    cache = response.cache || null;
  } catch (error) {
    setStatus("error", error.message || String(error));
  }
  renderCache();
}

function renderRecordSteppers() {
  const all = cache ? repeatingSections(cache.fields) : [];
  const sections = showAllRecords ? all : all.filter((section) => pageSectionTitles && pageSectionTitles.has(section.title));
  const showAddress = pageSingleAddress && hasAddressPair();
  recordSteppers.hidden = !sections.length && !showAddress;
  // An escape hatch for pages the extension cannot read or does not recognise.
  recordShowAll.hidden = !all.length || (!showAllRecords && sections.length === all.length);
  recordShowAll.textContent = showAllRecords ? "Show this page's records only" : "Show all records";
  const heading = document.createElement("div");
  heading.className = "record-heading";
  heading.textContent = "Records used by Autofill";
  const hint = document.createElement("p");
  hint.className = "meta";
  hint.textContent = "Moves to the next record after each fill.";
  recordSteppers.replaceChildren(heading, ...(showAddress ? [ADDRESS_SECTION] : []).concat(sections).map((section) => {
    const record = chosenRecord(section);
    const row = document.createElement("div");
    row.className = "record-step";
    const head = document.createElement("div");
    head.className = "record-step-head";
    const title = document.createElement("span");
    title.className = "record-step-title";
    title.textContent = section.title;
    const count = document.createElement("span");
    count.className = "record-step-count";
    count.textContent = `${record} of ${section.count}`;
    const step = (text, name, target) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "record-step-btn";
      button.textContent = text;
      button.setAttribute("aria-label", `${name} ${section.title.toLowerCase()} record`);
      button.disabled = target < 1 || target > section.count;
      button.addEventListener("click", () => chooseRecord({ [section.title]: target }));
      return button;
    };
    head.append(title, step("‹", "Previous", record - 1), count, step("›", "Next", record + 1));
    const detail = document.createElement("div");
    detail.className = "record-step-detail";
    detail.replaceChildren(...recordSummary(section, record).map((text) => {
      const line = document.createElement("div");
      line.textContent = text;
      return line;
    }));
    row.append(head, detail);
    if (recordUsed(section, record)) {
      const badge = document.createElement("div");
      badge.className = "record-step-used";
      badge.textContent = "✓ Already filled on a page";
      row.append(badge);
    }
    return row;
  }), ...(sections.length ? [hint] : []));
}

// Asks the open page which record sections it can fill, so the stepper shows only on those pages.
// Any failure leaves the sections hidden; "Show all records" still reaches them.
// Open, focus and tab events arrive together when the popup opens. A repeat within this time
// would inject the page scripts again for the same answer, so it is skipped unless forced.
const PAGE_SECTIONS_REPEAT_MS = 400;
let pageSectionsStartedAt = 0;

async function refreshPageSections(force = false) {
  if (!force && Date.now() - pageSectionsStartedAt < PAGE_SECTIONS_REPEAT_MS) return;
  pageSectionsStartedAt = Date.now();
  const revision = ++pageSectionsRevision;
  const sections = cache ? repeatingSections(cache.fields) : [];
  if (!sections.length && !hasAddressPair()) {
    pageSectionTitles = null;
    pageSingleAddress = false;
    renderRecordSteppers();
    return;
  }
  let frames = [];
  let titles = null;
  let singleAddress = false;
  try {
    const tab = await approvedTab(SAMS_ALLOWLIST.isFillTarget, "");
    const prepared = await preparePageFrames(tab);
    frames = prepared.frames;
    const answers = await Promise.all(prepared.checked.map(async (frame) => {
      if (frame.error) return { titles: [], singleAddress: false };
      const response = await frame.request({ action: "pageSections", sections: sections.map(({ title, keys }) => ({ title, keys })) });
      return {
        titles: response && Array.isArray(response.titles) ? response.titles : [],
        singleAddress: Boolean(response && response.singleAddress),
      };
    }));
    titles = new Set(answers.flatMap((answer) => answer.titles));
    singleAddress = answers.some((answer) => answer.singleAddress);
  } catch { /* an unreadable page shows no records; the link above the buttons still works */ }
  frames.forEach((frame) => frame.close && frame.close());
  if (revision !== pageSectionsRevision) return;
  pageSectionTitles = titles;
  pageSingleAddress = singleAddress;
  renderRecordSteppers();
}

function groupFields(entries) {
  const byKey = new Map(entries);
  const groups = FIELD_SECTIONS.map(([title, keys]) => {
    const present = [];
    for (let record = 1; record <= MAX_RECORDS; record++) {
      for (const key of keys) {
        const recordKey = record > 1 ? `${key}${record}` : key;
        if (byKey.has(recordKey)) present.push(recordKey);
      }
    }
    return [title, present];
  });
  const placed = new Set(groups.flatMap(([, keys]) => keys));
  groups.push(["Other", entries.map(([key]) => key).filter((key) => !placed.has(key))]);
  return groups
    .filter(([, keys]) => keys.length)
    .map(([title, keys]) => [title, keys.map((key) => [key, byKey.get(key)])]);
}

function renderFields(fields) {
  const entries = Object.entries(fields || {});
  copiedDetails.hidden = !entries.length;
  if (!entries.length) {
    copiedDetails.open = false;
    copiedSearch.value = "";
  }
  copiedDetailsSummary.textContent = `Copied details (${entries.length})`;
  const query = copiedSearch.value.trim().toLowerCase();
  const matches = ([key, value]) => `${fieldLabel(key)} ${value}`.toLowerCase().includes(query);
  copiedEmpty.hidden = !entries.length || entries.some(matches);
  const rowFor = ([key, value]) => {
    const row = document.createElement("div");
    row.className = "field-row";
    row.hidden = !matches([key, value]);
    const text = document.createElement("div");
    text.className = "field-text";
    const label = document.createElement("div");
    label.className = "field-label";
    label.textContent = fieldLabel(key);
    const shown = document.createElement("div");
    shown.className = "field-value";
    shown.textContent = value;
    text.append(label, shown);
    const button = document.createElement("button");
    button.className = "copy";
    button.title = "Copy";
    button.append(copyIcon(false));
    button.setAttribute("aria-label", `Copy ${fieldLabel(key)}`);
    button.addEventListener("click", () => copyValue(button, value));
    row.append(text, button);
    return row;
  };
  copiedFields.replaceChildren(...groupFields(entries).map(([title, group]) => {
    const section = document.createElement("section");
    section.className = "field-group";
    const heading = document.createElement("h3");
    heading.className = "field-group-title";
    heading.textContent = title;
    const rows = group.map(rowFor);
    section.hidden = rows.every((row) => row.hidden);
    section.append(heading, ...rows);
    return section;
  }));
}

// Staff open this to confirm exactly which CRM files were copied before they attach one.
function renderDocuments(documents) {
  const items = documents || [];
  copiedDocuments.hidden = !items.length;
  if (!items.length) copiedDocuments.open = false;
  copiedDocumentsSummary.textContent = `Copied documents (${items.length})`;
  copiedDocumentsList.replaceChildren(...items.map((crmDocument) => {
    const row = document.createElement("div");
    row.className = "document-row";
    const text = document.createElement("div");
    text.className = "document-text";
    const name = document.createElement("div");
    name.className = "document-name";
    name.textContent = documentFileName(crmDocument);
    const group = document.createElement("div");
    group.className = "document-group";
    group.textContent = crmDocument.groupLabel;
    text.append(name, group);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "view";
    button.textContent = "View";
    button.setAttribute("aria-label", `View ${documentFileName(crmDocument)}`);
    button.addEventListener("click", () => viewDocument(crmDocument));
    row.append(text, button);
    return row;
  }));
}

// Opens the copied CRM file in a new tab so staff can confirm it is the right one. Only the plain
// media URL on the copied CRM origin is opened; token-bearing download links are still never used.
async function viewDocument(crmDocument) {
  if (!cache || !SAMS_ALLOWLIST.isCrmFileUrl(crmDocument.url, cache.sourceOrigin)) {
    setStatus("error", "This document link is not an approved CRM file. Open it in SAMS CRM instead.");
    return;
  }
  try {
    await chrome.tabs.create({ url: crmDocument.url });
  } catch {
    setStatus("error", "Could not open this document. Open it in SAMS CRM instead.");
  }
}

function renderCache() {
  clearInterval(expiryTimer);
  studentCard.hidden = !cache;
  if (!btnCopy.classList.contains("busy")) btnCopy.textContent = cache ? "Copy again" : "Copy from CRM";
  btnAutofill.disabled = filling || !cache;
  btnDocuments.hidden = !(cache && cache.documents && cache.documents.length);
  renderFields(cache && cache.fields);
  renderDocuments(cache && cache.documents);
  renderRecordSteppers();
  if (!cache) {
    closeUploads();
    studentName.textContent = "";
    studentMeta.textContent = "";
    return;
  }
  studentName.textContent = cache.studentName;
  const update = () => {
    const remaining = Math.max(0, Math.ceil((cache.expiresAt - Date.now()) / 60000));
    const copied = new Date(cache.copiedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    studentMeta.textContent = `Copied ${copied} · expires in ${remaining} min`;
    if (!remaining) refreshCache();
  };
  update();
  expiryTimer = setInterval(update, 30000);
}

async function refreshCache() {
  const response = await runtimeMessage({ action: "getStudentCache" });
  cache = response.cache || null;
  renderCache();
}

async function inject(tabId, frameIds, files) {
  try {
    await chrome.scripting.executeScript({ target: { tabId, frameIds }, files });
  } catch {
    throw new Error(PAGE_ACCESS_ERROR);
  }
}

// The CRM's section request runs in the page's MAIN world, which the isolated
// reader cannot observe. Bridge its pending state through a data attribute.
async function installProfileTracker(tabId) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId, frameIds: [0] },
      world: "MAIN",
      func: () => {
        if (window.__SAMS_PROFILE_TRACKER__) {
          window.__SAMS_PROFILE_TRACKER__.pending = 0;
          window.__SAMS_PROFILE_TRACKER__.seen = 0;
          document.documentElement.dataset.samsProfilePending = "0";
          document.documentElement.dataset.samsProfileSeen = "0";
          return;
        }
        const state = { pending: 0, seen: 0 };
        const sync = () => {
          document.documentElement.dataset.samsProfilePending = String(state.pending);
          document.documentElement.dataset.samsProfileSeen = String(state.seen);
        };
        const urls = new WeakMap();
        const open = XMLHttpRequest.prototype.open;
        const send = XMLHttpRequest.prototype.send;
        XMLHttpRequest.prototype.open = function (method, url, ...rest) {
          urls.set(this, String(url || ""));
          return open.call(this, method, url, ...rest);
        };
        XMLHttpRequest.prototype.send = function (...args) {
          const url = urls.get(this) || "";
          if (url.includes("fp_crm_profile_sections")) {
            state.pending += 1;
            state.seen += 1;
            sync();
            this.addEventListener("loadend", () => {
              state.pending = Math.max(0, state.pending - 1);
              sync();
            }, { once: true });
          }
          return send.apply(this, args);
        };
        if (typeof window.fetch === "function") {
          const originalFetch = window.fetch;
          window.fetch = function (...args) {
            const input = args[0];
            const url = typeof input === "string" ? input : (input && input.url) || "";
            if (!String(url).includes("fp_crm_profile_sections")) return originalFetch.apply(this, args);
            state.pending += 1;
            state.seen += 1;
            sync();
            const responsePromise = originalFetch.apply(this, args);
            // Headers resolve before the JSON body; read a clone to body completion.
            responsePromise.then((response) => {
              response.clone().text().catch(() => {}).finally(() => {
                state.pending = Math.max(0, state.pending - 1);
                sync();
              });
            }).catch(() => {
              state.pending = Math.max(0, state.pending - 1);
              sync();
            });
            return responsePromise;
          };
        }
        window.__SAMS_PROFILE_TRACKER__ = state;
        sync();
      },
    });
  } catch { /* the reader's overlay/mutation fallback still applies */ }
}

async function injectDocument(tabId, documentId, files) {
  try {
    await chrome.scripting.executeScript({ target: { tabId, documentIds: [documentId] }, files });
  } catch {
    throw new Error(PAGE_ACCESS_ERROR);
  }
}

// A failed document listing never blocks the field Copy staff asked for.
async function copyDocuments(tabId) {
  try {
    const response = await chrome.tabs.sendMessage(tabId, { action: "copyCrmDocuments" }, { frameId: 0 });
    if (response && Array.isArray(response.documents)) return { documents: response.documents, failed: false };
  } catch { /* reported below */ }
  return { documents: [], failed: true };
}

// While Copy runs the button names the step in progress, as the CRM page reports it.
let copyingTabId = null;

// Keep progress readable during Copy and show the newest step when it updates.
const COPY_LABEL_MS = 700;
let copyLabelShownAt = 0;
let copyLabelTimer = null;

function showCopyLabel(text) {
  const label = document.createElement("span");
  label.className = "busy-label";
  label.textContent = text;
  btnCopy.replaceChildren(label);
  copyLabelShownAt = Date.now();
}

function setCopyLabel(text) {
  if (!btnCopy.classList.contains("busy")) return;
  clearTimeout(copyLabelTimer);
  const wait = copyLabelShownAt + COPY_LABEL_MS - Date.now();
  if (wait > 0) {
    copyLabelTimer = setTimeout(() => showCopyLabel(text), wait);
  } else {
    copyLabelTimer = null;
    showCopyLabel(text);
  }
}

function resetCopyLabels() {
  clearTimeout(copyLabelTimer);
  copyLabelTimer = null;
  copyLabelShownAt = 0;
}

chrome.runtime.onMessage.addListener((message, sender) => {
  if (!message || message.action !== "copyProgress" || copyingTabId === null) return;
  if (sender.id !== chrome.runtime.id || !sender.tab || sender.tab.id !== copyingTabId) return;
  if (typeof message.section !== "string" || !/^[a-z0-9 &/()'-]{1,40}$/i.test(message.section)) return;
  setCopyLabel(`Reading ${message.section.toLowerCase()}`);
});

async function copyFromCrm() {
  btnCopy.disabled = true;
  btnCopy.classList.add("busy");
  btnCopy.setAttribute("aria-busy", "true");
  resetCopyLabels();
  setCopyLabel("Opening CRM sections");
  statusArea.replaceChildren();
  try {
    const tab = await approvedTab(SAMS_ALLOWLIST.isCrmOrigin, "Open an approved SAMS CRM or Campora student profile first.");
    copyingTabId = tab.id;
    await installProfileTracker(tab.id);
    await inject(tab.id, [0], [
      "config/build-mode.js",
      "config/allowlist.js",
      "config/crm-source.js",
      "config/postcodes.js",
      "src/crm-reader.js",
      "src/crm-documents.js",
    ]);
    const response = await chrome.tabs.sendMessage(tab.id, { action: "copyCrmProfile" }, { frameId: 0 });
    if (response.error) throw new Error(response.error);
    setCopyLabel("Reading documents");
    const listing = await copyDocuments(tab.id);
    setCopyLabel("Saving student");
    const stored = await runtimeMessage({ action: "cacheStudent", profile: { ...response.profile, documents: listing.documents } });
    if (stored.error) throw new Error(stored.error);
    cache = stored.cache;
    renderCache();
    refreshPageSections(true);
    // A good Copy needs no message: the student card shows the copy time and expiry. Only a failure to read documents is worth saying.
    if (listing.failed) setStatus("warning", "CRM documents could not be read, so attach them manually.");
    else statusArea.replaceChildren();
  } catch (error) {
    setStatus("error", error.message || String(error));
  } finally {
    resetCopyLabels();
    copyingTabId = null;
    btnCopy.classList.remove("busy");
    btnCopy.removeAttribute("aria-busy");
    btnCopy.textContent = cache ? "Copy again" : "Copy from CRM";
    btnCopy.disabled = false;
  }
}

// Student values go only to documents of the page staff selected: the top frame and frames with
// exactly its origin. Other origins, including mapped portals embedded here, are never sent data.
// Each target keeps Chrome documentId from enumeration through injection and connect so a
// same-frameId replacement document cannot receive values.
async function selectedPageFrames(tab, origin) {
  const frames = (await chrome.webNavigation.getAllFrames({ tabId: tab.id })) || [];
  if (!frames.some((frame) => frame.frameId === 0 && originOf(frame.url) === origin)) {
    throw new Error("The page changed before Autofill started. Try again on the form.");
  }
  const selected = frames.filter((frame) => originOf(frame.url) === origin);
  if (selected.some((frame) => !frame.documentId)) {
    throw new Error(DOCUMENT_IDENTITY_ERROR);
  }
  return selected.map((frame) => ({
    frameId: frame.frameId,
    documentId: frame.documentId,
    url: frame.url,
  }));
}

// One port per frame document. If that document navigates or closes, its port closes and any
// pending request fails; the popup never reconnects, so values cannot reach a replacement page.
function connectFrame(tabId, frame) {
  let port;
  try {
    port = chrome.tabs.connect(tabId, { documentId: frame.documentId, name: "sams-autofill" });
  } catch {
    return { frameId: frame.frameId, documentId: frame.documentId, error: FRAME_NO_RESPONSE };
  }
  let pending = null;
  let open = true;
  // The port holds one pending reply, so a second request waits for the first instead of replacing its handler.
  let queue = Promise.resolve();
  port.onMessage.addListener((response) => {
    const request = pending;
    pending = null;
    if (request) request.resolve(response);
  });
  port.onDisconnect.addListener(() => {
    open = false;
    void chrome.runtime.lastError;
    const request = pending;
    pending = null;
    if (request) request.resolve({ error: FRAME_NO_RESPONSE });
  });
  return {
    frameId: frame.frameId,
    documentId: frame.documentId,
    request(message) {
      const sent = queue.then(() => new Promise((resolve) => {
        if (!open) return resolve({ error: FRAME_NO_RESPONSE });
        pending = { resolve };
        try {
          port.postMessage(message);
        } catch {
          pending = null;
          resolve({ error: FRAME_NO_RESPONSE });
        }
      }));
      queue = sent;
      return sent;
    },
    close() {
      if (open) port.disconnect();
      open = false;
    },
  };
}

function mergeResults(results) {
  const merged = { filled: [], skippedExisting: [], noCrmValue: [], manualReview: [], unmatched: [] };
  for (const result of results) {
    for (const key of Object.keys(merged)) {
      if (Array.isArray(result[key])) merged[key].push(...result[key]);
    }
  }
  // A key one frame filled or found already answered is not a miss because another frame lacks it.
  const reportedKeys = new Set([...merged.filled, ...merged.skippedExisting].map((item) => item.name).filter(Boolean));
  // Extra records (institutionName2) are copied for reference only, so they are not reported as misses.
  merged.unmatched = [...new Set(merged.unmatched)].filter((key) => !reportedKeys.has(key) && !(typeof key === "string" && isExtraRecordKey(key)));
  return merged;
}

// Injects the page handler into each selected frame document and opens its port. `frames` holds
// every opened port for cleanup; `checked` holds the frames that answered prepare, or their errors.
async function preparePageFrames(tab) {
  const origin = originOf(tab.url);
  const selected = await selectedPageFrames(tab, origin);
  const injected = await Promise.all(selected.map((frame) =>
    injectDocument(tab.id, frame.documentId, PORTAL_FILES).then(
      () => frame,
      (error) => ({ frameId: frame.frameId, documentId: frame.documentId, error: error.message }),
    )
  ));
  const frames = injected.map((frame) => frame.error ? frame : connectFrame(tab.id, frame));
  const checked = await Promise.all(frames.map(async (frame) => {
    if (frame.error) return frame;
    const response = await frame.request({ action: "prepare", origin });
    return response && response.ready ? frame : { frameId: frame.frameId, documentId: frame.documentId, error: (response && response.error) || FRAME_NO_RESPONSE };
  }));
  return { frames, checked };
}

async function autofill() {
  if (filling) return;
  filling = true;
  btnAutofill.disabled = true;
  setStatus("info", "Filling empty fields on this page...");
  let frames = [];
  try {
    const tab = await approvedTab(SAMS_ALLOWLIST.isFillTarget,
      "Open the university application form first. Autofill does not run on SAMS CRM, Campora, or browser pages.");
    const prepared = await preparePageFrames(tab);
    frames = prepared.frames;
    const checked = prepared.checked;
    // The worker cache is authoritative: Clear, expiry, or a new Copy elsewhere must win over this popup's memory.
    await refreshCache();
    if (!cache) throw new Error("No copied student is available. Copy from CRM again before Autofill.");
    const copyId = cache.copyId;
    const fields = cache.fields;
    const records = repeatingSections(fields).map((section) => ({ section, record: chosenRecord(section) }));
    const sections = records.map(({ section: { title, keys } }) => ({ title, keys }));
    const addressRecord = hasAddressPair() ? chosenRecord(ADDRESS_SECTION) : null;
    const outcomes = await Promise.all(checked.map(async (frame) => {
      if (frame.error) return frame;
      const routing = sections.length || addressRecord
        ? await frame.request({ action: "recordRouting", sections, checkAddress: Boolean(addressRecord) })
        : { suffixedTitles: [], singleAddress: false };
      if (!routing || !Array.isArray(routing.suffixedTitles)) {
        return { frameId: frame.frameId, error: routing?.error || FRAME_NO_RESPONSE };
      }
      const suffixedTitles = new Set(routing.suffixedTitles);
      const response = await frame.request({
        action: "autofill",
        copyId,
        fieldMap: fieldsForFill(fields, records, suffixedTitles),
        addressChoice: routing.singleAddress && addressRecord === 2 ? "permanent" : "present",
      });
      return response && !response.error
        ? { frameId: frame.frameId, report: response, suffixedTitles, singleAddress: routing.singleAddress }
        : { frameId: frame.frameId, documentId: frame.documentId, error: (response && response.error) || FRAME_NO_RESPONSE };
    }));
    const reports = outcomes.filter((outcome) => outcome.report).map((outcome) => outcome.report);
    const failures = outcomes.filter((outcome) => outcome.error);
    if (!reports.length) throw new Error(failures[0].error);
    const result = mergeResults(reports);
    // A section that took values from its record moves on, so the next empty form gets the next record.
    const advance = {};
    const used = {};
    records.forEach(({ section, record }) => {
      const filledPickedRecord = outcomes.some((outcome) => outcome.report && !outcome.suffixedTitles.has(section.title)
        && outcome.report.filled.some((item) => section.keys.includes(item.name)));
      if (filledPickedRecord) {
        used[section.title] = record;
        if (record < section.count) advance[section.title] = record + 1;
      }
    });
    if (addressRecord && outcomes.some((outcome) => outcome.singleAddress
      && outcome.report.filled.some((item) => ADDRESS_SECTION.keys.includes(item.name)))) {
      used[ADDRESS_SECTION.title] = addressRecord;
    }
    const advanceNote = Object.entries(advance).map(([title, record]) => ` Next ${title.toLowerCase()} fill uses record ${record}.`).join("");
    // Why copied values were held back, when staff can do something about it.
    const heldNote = [...new Set(result.manualReview.map((item) => item.note).filter(Boolean))].map((note) => ` ${note}`).join("");
    // Kept from Chrome: one successful frame counts as activity. All-frame failure threw above.
    const touched = await runtimeMessage(Object.keys(advance).length || Object.keys(used).length
      ? { action: "setRecordChoice", choices: advance, used, copyId }
      : { action: "touchStudentCache", copyId });
    cache = touched.cache || null;
    renderCache();
    if (reports.some((report) => report.cancelled)) {
      setStatus("warning", `Autofill stopped because the copied student was replaced, cleared or expired. ${result.filled.length} fields were filled with the previous copy. Review the page before continuing.`);
    } else if (touched.copyChanged) {
      setStatus("warning", `The copied student changed during Autofill. ${result.filled.length} fields were filled with the previous copy. Review the page before continuing.`);
    } else if (failures.length) {
      setStatus("warning", `${result.filled.length} fields filled in ${reports.length} of ${outcomes.length} page frames. Some frames were not filled: review the whole page before continuing.${heldNote}${advanceNote}`);
      addList("Frames not filled", failures.map((failure) => `Frame ${failure.frameId}: ${failure.error}`));
    } else if (reports.some((report) => !report.mapping)) {
      const guessed = result.filled.filter((item) => item.guessed).length;
      const guessNote = guessed ? ` ${guessed} ${guessed === 1 ? "is a best guess" : "are best guesses"}, highlighted on the page: choose Yes or Remove next to each.` : "";
      setStatus("success", `${result.filled.length} fields filled using shared matching for this website.${guessNote}${advanceNote}`);
    } else {
      setStatus(heldNote ? "warning" : "success", `${result.filled.length} fields filled.${heldNote}${advanceNote}`);
    }
    addList("Filled", result.filled.filter((item) => !item.guessed));
    addList("Best guesses, confirm on the page", result.filled.filter((item) => item.guessed));
    addList("Skipped, already had a value", result.skippedExisting);
    addList("No CRM value", result.noCrmValue);
    addList("CRM fields not matched on this page", result.unmatched.map((item) => (typeof item === "string" ? fieldLabel(item) : item)));
    addList("Portal fields left empty, manual review", result.manualReview);
  } catch (error) {
    setStatus("error", error.message || String(error));
  } finally {
    frames.forEach((frame) => frame.close && frame.close());
    filling = false;
    btnAutofill.disabled = !cache;
  }
}

function closeUploads() {
  uploadFrames.forEach((frame) => frame.close && frame.close());
  uploadPickers.forEach((picker) => picker.destroy && picker.destroy());
  uploadFrames = [];
  uploadPickers = [];
  uploadRows = [];
  generalPicker = null;
  uploadGeneral.replaceChildren();
  uploadFields.replaceChildren();
  documentsCard.hidden = true;
}

function documentFileName(crmDocument) {
  const suffix = `.${crmDocument.extension}`;
  return crmDocument.name.toLowerCase().endsWith(suffix) ? crmDocument.name : `${crmDocument.name}${suffix}`;
}

// Mirrors the browser's own `accept` rules: extensions, exact MIME types, and type/* wildcards.
function acceptsDocument(accept, crmDocument) {
  const tokens = accept.toLowerCase().split(",").map((token) => token.trim()).filter(Boolean);
  if (!tokens.length) return true;
  const mime = MIME_TYPES[crmDocument.extension];
  const extensions = ["jpg", "jpeg"].includes(crmDocument.extension) ? ["jpg", "jpeg"] : [crmDocument.extension];
  return tokens.some((token) => {
    if (token.startsWith(".")) return extensions.includes(token.slice(1));
    if (token.endsWith("/*")) return mime.startsWith(token.slice(0, -1));
    return token === mime;
  });
}

function suggestedFor(upload, crmDocument) {
  const text = `${upload.label} ${upload.context}`.toLowerCase();
  if (TYPE_HINTS[crmDocument.documentType]?.test(text)) return true;
  if (crmDocument.group === "additional") {
    // Generic documents suggest only for genuinely generic fields: a specific cue
    // (passport, transcript, CV...) in the label/context wins over "supporting".
    const specific = ["cv", "edu", "work_history", "eng_test", "reference", "visa_history", "visa_refusal", "passport"]
      .some((group) => GROUP_HINTS[group]?.test(text)) ||
      Object.values(TYPE_HINTS).some((hint) => hint.test(text));
    return !specific && Boolean(GROUP_HINTS.additional?.test(text));
  }
  return Boolean(GROUP_HINTS[crmDocument.group]?.test(text));
}

// Bytes are fetched only when staff attach, inside an open CRM tab: the CRM session cookie is
// not sent on requests from the extension's own pages.
async function fetchDocument(crmDocument) {
  if (!SAMS_ALLOWLIST.isCrmFileUrl(crmDocument.url, cache.sourceOrigin)) {
    throw new Error("This document link is not an approved CRM file. Attach it manually.");
  }
  const [crmTab] = await chrome.tabs.query({ url: `${cache.sourceOrigin}/*` });
  if (!crmTab) throw new Error("Keep SAMS CRM open in a tab while attaching documents, then try again.");
  await inject(crmTab.id, [0], ["config/build-mode.js", "config/allowlist.js", "src/crm-documents.js"]);
  let response;
  try {
    response = await chrome.tabs.sendMessage(crmTab.id, { action: "readCrmDocument", url: crmDocument.url }, { frameId: 0 });
  } catch {
    throw new Error("The CRM tab did not respond. Reload SAMS CRM, then try again.");
  }
  if (!response || response.error || typeof response.base64 !== "string") {
    throw new Error((response && response.error) || "The CRM tab did not respond. Reload SAMS CRM, then try again.");
  }
  return { name: documentFileName(crmDocument), type: MIME_TYPES[crmDocument.extension], base64: response.base64 };
}

function setUploadStatus(status, type, text) {
  status.className = `upload-status ${type}`;
  status.textContent = text;
}

// Show finds the field on the page without changing it; Attach assigns the chosen file. Both reach
// the page through the frame's one-at-a-time port, and a row's buttons stay off while either waits.
async function showUpload(frame, upload, row) {
  row.setBusy(true);
  setUploadStatus(row.status, "", "");
  try {
    const response = await frame.request({ action: "showUpload", key: upload.key });
    const reason = response && response.error;
    if (response && response.shown) setUploadStatus(row.status, "", "Highlighted on the page.");
    else if (response && response.manual) setUploadStatus(row.status, "", response.manual);
    else setUploadStatus(row.status, "failed", reason && reason !== FRAME_NO_RESPONSE ? reason : `${FRAME_NO_RESPONSE} The page may have changed: scan again.`);
  } finally {
    row.setBusy(false);
  }
}

async function attachToUpload(frame, upload, row) {
  const { picker, status } = row;
  picker.setDisabled(true);
  row.setBusy(true);
  setUploadStatus(status, "", "Attaching...");
  try {
    // The worker cache is authoritative: Clear, expiry, or a new Copy must win over this popup's rows.
    await refreshCache();
    if (!cache) throw new Error("No copied student is available. Copy from CRM again before attaching documents.");
    const copyId = scannedCopyId;
    if (cache.copyId !== copyId) throw new Error("A different student was copied. Scan the page again.");
    const crmDocument = cache.documents.find((item) => item.key === row.chosenKey());
    if (!crmDocument) throw new Error("This document is no longer available. Copy from CRM again.");
    const file = await fetchDocument(crmDocument);
    const response = await frame.request({ action: "attachDocument", copyId, key: upload.key, file });
    if (!response || response.error) throw new Error((response && response.error) || FRAME_NO_RESPONSE);
    row.attached = true;
    // The worker keeps which fields each document went to, so the badges survive closing the popup.
    const recorded = await runtimeMessage({ action: "recordAttachedDocument", copyId, key: crmDocument.key, label: upload.label });
    cache = recorded.cache || null;
    renderCache();
    uploadPickers.forEach((item) => item.refreshBadges());
    if (recorded.copyChanged) {
      const text = `Attached ${response.name}, but the copied student was then replaced, cleared or expired. Check the file belongs to this application.`;
      setUploadStatus(status, "failed", text);
      setStatus("warning", text);
      return;
    }
    setUploadStatus(status, "done", `Attached ${response.name}. Check the portal accepted it.`);
  } catch (error) {
    const message = error.message || String(error);
    if (!cache) {
      setStatus("error", message);
      return;
    }
    setUploadStatus(status, "failed", message);
    if (!row.attached) picker.setDisabled(false);
  } finally {
    row.setBusy(false);
  }
}

// shadcn-style listbox: a button that opens a panel of options, with keyboard support. It replaces
// the native select so the popup matches the design system while keeping the same data flow.
function attachedBadge(key) {
  const fields = cache && cache.attached && cache.attached[key];
  if (!fields || !fields.length) return "";
  return `✓ Attached to ${fields[0]}${fields.length > 1 ? ` +${fields.length - 1} more` : ""}`;
}

function createPicker({ label, options, placeholder, initialValue }) {
  const root = document.createElement("div");
  root.className = "upload-choice-wrap";
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "upload-choice";
  trigger.setAttribute("role", "combobox");
  trigger.setAttribute("aria-haspopup", "listbox");
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-label", `CRM document for ${label}`);
  const valueText = document.createElement("span");
  valueText.className = "upload-choice-value placeholder";
  valueText.textContent = placeholder;
  const chevron = document.createElement("span");
  chevron.className = "upload-choice-chevron";
  chevron.setAttribute("aria-hidden", "true");
  trigger.append(valueText, chevron);
  const menu = document.createElement("div");
  menu.className = "upload-choice-menu";
  menu.hidden = true;
  const search = document.createElement("input");
  search.type = "search";
  search.className = "upload-choice-search";
  search.placeholder = "Search documents";
  search.setAttribute("aria-label", `Search CRM documents for ${label}`);
  search.autocomplete = "off";
  const list = document.createElement("div");
  list.className = "upload-choice-list";
  list.setAttribute("role", "listbox");
  list.setAttribute("aria-label", `CRM document for ${label}`);
  const noMatch = document.createElement("div");
  noMatch.className = "upload-choice-empty";
  noMatch.textContent = "No matching documents.";
  const optionNodes = options.map((option, index) => {
    const node = document.createElement("div");
    node.className = "upload-choice-option";
    node.setAttribute("role", "option");
    node.setAttribute("data-value", option.value);
    node.setAttribute("aria-selected", "false");
    const text = document.createElement("span");
    text.textContent = option.text;
    const badge = document.createElement("span");
    badge.className = "upload-choice-badge";
    badge.hidden = true;
    node.append(text, badge);
    node.addEventListener("click", () => selectOption(index, true));
    return node;
  });
  menu.append(search, list);
  root.append(trigger, menu);
  let selected = "";
  let highlighted = -1;
  let visible = optionNodes.map((node, index) => index);
  let notify = () => {};

  function renderOptions() {
    const query = search.value.trim().toLowerCase();
    visible = options.map((option, index) => index).filter((index) => `${options[index].text}`.toLowerCase().includes(query));
    list.replaceChildren(...(visible.length ? visible.map((index) => optionNodes[index]) : [noMatch]));
  }

  renderOptions();

  if (initialValue) {
    const initialIndex = options.findIndex((option) => option.value === initialValue);
    if (initialIndex >= 0) {
      selected = initialValue;
      optionNodes[initialIndex].setAttribute("aria-selected", "true");
      valueText.className = "upload-choice-value";
      valueText.textContent = options[initialIndex].text;
      trigger.setAttribute("data-value", initialValue);
    }
  }

  function setHighlight(index) {
    highlighted = index;
    optionNodes.forEach((node, position) => node.setAttribute("data-highlighted", String(position === index)));
  }
  function open() {
    if (trigger.disabled || !menu.hidden) return;
    search.value = "";
    renderOptions();
    menu.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    setHighlight(options.findIndex((option) => option.value === selected));
    if (search.focus) search.focus();
  }
  function close() {
    menu.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    setHighlight(-1);
  }
  function selectOption(index, fromPointer) {
    const option = options[index];
    if (!option) return;
    selected = option.value;
    optionNodes.forEach((node, position) => node.setAttribute("aria-selected", String(position === index)));
    valueText.className = "upload-choice-value";
    valueText.textContent = option.text;
    trigger.setAttribute("data-value", option.value);
    close();
    if (fromPointer && trigger.focus) trigger.focus();
    notify();
  }
  function move(step) {
    if (menu.hidden) return open();
    if (!visible.length) return;
    const position = visible.indexOf(highlighted);
    const next = visible[Math.min(visible.length - 1, Math.max(0, position + step))];
    setHighlight(next);
    if (optionNodes[next].scrollIntoView) optionNodes[next].scrollIntoView({ block: "nearest" });
  }
  function onKey(event) {
    const inSearch = event.target === search;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      move(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter" || (event.key === " " && !inSearch)) {
      if (menu.hidden) { event.preventDefault(); open(); } else if (highlighted >= 0) { event.preventDefault(); selectOption(highlighted, true); }
    } else if ((event.key === "Home" || event.key === "End") && !inSearch) {
      if (!menu.hidden && visible.length) { event.preventDefault(); setHighlight(visible[event.key === "Home" ? 0 : visible.length - 1]); }
    } else if (event.key === "Tab" && inSearch) {
      close();
    } else if (event.key === "Escape" && !menu.hidden) {
      event.preventDefault();
      close();
      if (trigger.focus) trigger.focus();
    }
  }
  // Any click outside this picker closes it, so only one menu is open at a time.
  const onDocumentClick = (event) => { if (!root.contains || !root.contains(event.target)) close(); };
  trigger.addEventListener("click", () => { if (menu.hidden) open(); else close(); });
  trigger.addEventListener("keydown", onKey);
  search.addEventListener("keydown", onKey);
  search.addEventListener("input", () => {
    renderOptions();
    const first = visible.includes(highlighted) ? highlighted : visible[0];
    setHighlight(first === undefined ? -1 : first);
  });
  document.addEventListener("click", onDocumentClick);

  return {
    root,
    get value() { return selected; },
    setDisabled(disabled) {
      trigger.disabled = disabled;
      if (disabled) close();
    },
    onChange(handler) { notify = handler; },
    setPlaceholder(text) { if (!selected) valueText.textContent = text; },
    refreshBadges() {
      optionNodes.forEach((node, position) => {
        const badge = node.lastElementChild;
        badge.textContent = attachedBadge(options[position].value);
        badge.hidden = !badge.textContent;
      });
    },
    destroy() { document.removeEventListener("click", onDocumentClick); },
  };
}

let uploadRowCount = 0;

function renderUploadRow({ frame, upload }) {
  const row = document.createElement("div");
  row.className = "upload-row";
  const head = document.createElement("div");
  head.className = "upload-head";
  const label = document.createElement("div");
  label.className = "upload-label";
  label.id = `upload-label-${++uploadRowCount}`;
  label.textContent = upload.label;
  if (upload.context) label.title = upload.context;
  const show = document.createElement("button");
  show.type = "button";
  show.className = "show";
  show.textContent = "Show on page";
  show.setAttribute("aria-describedby", label.id);
  head.append(label, show);
  const controls = document.createElement("div");
  controls.className = "upload-controls";
  const compatible = cache.documents.filter((item) => acceptsDocument(upload.accept, item));
  const suggested = compatible.filter((item) => suggestedFor(upload, item));
  const picker = createPicker({
    label: upload.label,
    placeholder: "Choose a CRM document",
    initialValue: suggested.length === 1 ? suggested[0].key : "",
    options: compatible.map((item) => ({
      value: item.key,
      text: `${item.groupLabel} · ${documentFileName(item)}${suggestedFor(upload, item) ? " (suggested)" : ""}`,
    })),
  });
  uploadPickers.push(picker);
  const button = document.createElement("button");
  button.type = "button";
  button.className = "attach";
  button.textContent = "Attach";
  const status = document.createElement("div");
  status.className = "upload-status";
  const state = {
    picker,
    status,
    attached: false,
    busy: false,
    setBusy(busy) {
      state.busy = busy;
      state.sync();
    },
    // The row's own choice wins. Otherwise the general choice applies when this field accepts it.
    chosenKey() {
      if (picker.value) return picker.value;
      const general = generalPicker && cache && cache.documents.find((item) => item.key === generalPicker.value);
      return general && acceptsDocument(upload.accept, general) ? general.key : "";
    },
    sync() {
      show.disabled = state.busy;
      button.disabled = state.busy || state.attached || upload.hasFile || !state.chosenKey();
      picker.setPlaceholder(!picker.value && state.chosenKey() ? "Using the choice above" : "Choose a CRM document");
    },
  };
  uploadRows.push(state);
  state.sync();
  if (upload.hasFile) {
    picker.setDisabled(true);
    status.textContent = "Already has a file. Remove it in the portal, then scan again.";
  } else if (!compatible.length) {
    picker.setDisabled(true);
    status.textContent = "No CRM document matches this field's file types.";
  }
  picker.onChange(state.sync);
  picker.refreshBadges();
  show.addEventListener("click", () => showUpload(frame, upload, state));
  button.addEventListener("click", () => attachToUpload(frame, upload, state));
  controls.append(picker.root, button);
  row.append(head, controls, status);
  return row;
}

async function scanUploads() {
  btnDocuments.disabled = true;
  closeUploads();
  setStatus("info", "Looking for file upload fields on this page...");
  try {
    const tab = await approvedTab(SAMS_ALLOWLIST.isFillTarget,
      "Open the university application form first. Documents are attached on the portal page, not on SAMS CRM or browser pages.");
    const prepared = await preparePageFrames(tab);
    uploadFrames = prepared.frames;
    const listed = await Promise.all(prepared.checked.map(async (frame) => {
      if (frame.error) return { failure: `Frame ${frame.frameId}: ${frame.error}` };
      const response = await frame.request({ action: "listUploads" });
      if (!response || !Array.isArray(response.uploads)) {
        return { failure: `Frame ${frame.frameId}: ${(response && response.error) || FRAME_NO_RESPONSE}` };
      }
      return { entries: response.uploads.map((upload) => ({ frame, upload })) };
    }));
    await refreshCache();
    if (!cache || !cache.documents.length) throw new Error("No copied CRM documents are available. Copy from CRM again.");
    // Fields the page never names are numbered across all frames so each stays distinct.
    const entries = listed.flatMap((item) => item.entries || [])
      .map((entry, index) => ({ ...entry, upload: { ...entry.upload, label: entry.upload.label || `Upload field ${index + 1}` } }));
    const failures = listed.filter((item) => item.failure).map((item) => item.failure);
    if (!entries.length) {
      closeUploads();
      if (failures.length) {
        setStatus("error", "No file upload fields could be read on this page.");
        addList("Frames not scanned", failures);
      } else {
        setStatus("info", "No file upload fields found on this page. If this portal uses its own uploader, attach the documents there yourself.");
      }
      return;
    }
    scannedCopyId = cache.copyId;
    generalPicker = createPicker({
      label: "any upload field",
      placeholder: "Choose a document for any field",
      options: cache.documents.map((item) => ({ value: item.key, text: `${item.groupLabel} · ${documentFileName(item)}` })),
    });
    generalPicker.refreshBadges();
    uploadPickers.push(generalPicker);
    generalPicker.onChange(() => uploadRows.forEach((row) => row.sync()));
    uploadGeneral.replaceChildren(generalPicker.root);
    uploadFields.replaceChildren(...entries.map(renderUploadRow));
    documentsCard.hidden = false;
    setStatus(failures.length ? "warning" : "info",
      `${entries.length} upload ${entries.length === 1 ? "field" : "fields"} found.`);
    addList("Frames not scanned", failures);
  } catch (error) {
    closeUploads();
    setStatus("error", error.message || String(error));
  } finally {
    btnDocuments.disabled = false;
  }
}

async function clearStudent() {
  await runtimeMessage({ action: "clearStudentCache" });
  cache = null;
  renderCache();
  setStatus("info", "Student data cleared.");
}

const captureText = (value, max = 200) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");

// The page is untrusted: keep only known text keys, clipped, and drop anything else it sent.
function cleanCaptureField(field) {
  if (!field || typeof field !== "object") return null;
  const clean = Object.fromEntries(CAPTURE_TEXT_KEYS.map((key) => [key, captureText(field[key], key === "selector" ? 400 : 200)]));
  clean.required = field.required === true;
  clean.options = Array.isArray(field.options)
    ? field.options.slice(0, CAPTURE_MAX_OPTIONS).map((option) => ({ value: captureText(option && option.value, 120), text: captureText(option && option.text, 120) }))
    : null;
  return clean;
}

// The query string and any ;session parameters never leave the page. A hash is kept only when it
// looks like a route (#/apply/personal), so tokens in a fragment are dropped.
function cleanCapturePage(origin, frameId, answer) {
  const fields = (Array.isArray(answer.fields) ? answer.fields : []).slice(0, CAPTURE_MAX_FIELDS).map(cleanCaptureField).filter(Boolean);
  return {
    origin,
    path: captureText(answer.path, 300).replace(/;[^/]*/g, ""),
    hash: typeof answer.hash === "string" && /^#[\w\-./]{0,100}$/.test(answer.hash) ? answer.hash : "",
    frame: frameId,
    mappedPortal: captureText(answer.mappedPortal, 60),
    capturedAt: new Date().toISOString(),
    fields,
  };
}

function renderCapture() {
  const fieldCount = capturePages.reduce((sum, page) => sum + page.fields.length, 0);
  const hosts = [...new Set(capturePages.map((page) => originOf(page.origin) && new URL(page.origin).hostname))];
  captureCard.hidden = !captureHere && !capturePages.length;
  btnCapture.hidden = !captureHere;
  captureSummary.hidden = captureActions.hidden = !capturePages.length;
  if (capturePages.length) {
    captureSummary.textContent = `${capturePages.length} ${capturePages.length === 1 ? "page" : "pages"}, ${fieldCount} fields captured from ${hosts.join(", ")}.`;
  }
}

async function loadCapture() {
  const stored = await chrome.storage.session.get([CAPTURE_KEY, CAPTURE_NOTES_KEY]);
  capturePages = Array.isArray(stored[CAPTURE_KEY]) ? stored[CAPTURE_KEY] : [];
  captureNotes.value = captureText(stored[CAPTURE_NOTES_KEY], 2000);
  renderCapture();
}

// Capture is offered on any website Autofill can run on, mapped or not.
async function refreshCaptureTarget() {
  const revision = ++captureRevision;
  let capturable = false;
  try {
    capturable = SAMS_ALLOWLIST.isFillTarget(originOf((await activeTab()).url));
  } catch { /* an unreadable tab never offers capture */ }
  if (revision !== captureRevision) return;
  captureHere = capturable;
  renderCapture();
}

async function capturePage() {
  btnCapture.disabled = true;
  setStatus("info", "Reading field names on this page...");
  let frames = [];
  try {
    if (capturePages.length >= CAPTURE_MAX_PAGES) throw new Error("This capture holds the most pages it can. Download and email it, then clear it.");
    const tab = await approvedTab(SAMS_ALLOWLIST.isFillTarget,
      "Open the university application page first. Field capture does not run on SAMS CRM, Campora, or browser pages.");
    const origin = originOf(tab.url);
    const prepared = await preparePageFrames(tab);
    frames = prepared.frames;
    const answers = await Promise.all(prepared.checked.map(async (frame) => {
      if (frame.error) return frame;
      const response = await frame.request({ action: "captureFields" });
      return response && !response.error ? { frameId: frame.frameId, answer: response } : { frameId: frame.frameId, error: (response && response.error) || FRAME_NO_RESPONSE };
    }));
    const captured = answers.filter((item) => item.answer).map((item) => cleanCapturePage(origin, item.frameId, item.answer)).filter((page) => page.fields.length);
    if (!captured.length) throw new Error(answers.find((item) => item.error)?.error || "No form fields were found on this page. Open the form step and try again.");
    const same = (page, other) => page.origin === other.origin && page.path === other.path && page.hash === other.hash && page.frame === other.frame;
    capturePages = capturePages.filter((page) => !captured.some((fresh) => same(page, fresh))).concat(captured);
    await chrome.storage.session.set({ [CAPTURE_KEY]: capturePages });
    renderCapture();
    const fieldCount = captured.reduce((sum, page) => sum + page.fields.length, 0);
    setStatus("success", `Captured ${fieldCount} fields. Go to the next page and capture again, or download and email when you are done.`);
  } catch (error) {
    setStatus("error", error.message || String(error));
  } finally {
    frames.forEach((frame) => frame.close && frame.close());
    btnCapture.disabled = false;
  }
}

function clickLink(href, download) {
  const link = document.createElement("a");
  link.href = href;
  if (download) link.download = download;
  document.body.append(link);
  link.click();
  link.remove();
}

// Runs synchronously inside the click so the browser keeps the user gesture for both the download and the mail app.
function downloadAndEmail() {
  if (!capturePages.length) return;
  const host = new URL(capturePages[0].origin).hostname;
  const fileName = `sams-portal-fields-${host.replace(/[^A-Za-z0-9.-]/g, "-")}-${new Date().toISOString().slice(0, 10)}.json`;
  const fieldCount = capturePages.reduce((sum, page) => sum + page.fields.length, 0);
  const notes = captureNotes.value.trim().slice(0, 2000);
  const report = { format: "sams-portal-fields", version: 1, extensionVersion: chrome.runtime.getManifest().version, exportedAt: new Date().toISOString(), notes, pages: capturePages };
  const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }));
  clickLink(url, fileName);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  const subject = `Portal fields: ${host}`;
  const body = `Attach the file that was just downloaded: ${fileName}\n\nPages: ${capturePages.length}\nFields: ${fieldCount}${notes ? `\n\nNotes:\n${notes.slice(0, 800)}` : ""}`;
  clickLink(`mailto:${CAPTURE_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  setStatus("success", `Saved ${fileName} to your Downloads folder. Attach it to the email that opened.`);
}

async function clearCapture() {
  capturePages = [];
  captureNotes.value = "";
  await chrome.storage.session.remove([CAPTURE_KEY, CAPTURE_NOTES_KEY]);
  renderCapture();
  setStatus("info", "Captured fields cleared.");
}

// Saved on every keystroke: the popup closes the moment staff click back into the portal.
captureNotes.addEventListener("input", () => chrome.storage.session.set({ [CAPTURE_NOTES_KEY]: captureNotes.value.slice(0, 2000) }));
btnCapture.addEventListener("click", capturePage);
btnCaptureEmail.addEventListener("click", downloadAndEmail);
btnCaptureClear.addEventListener("click", clearCapture);
btnCopy.addEventListener("click", copyFromCrm);
btnAutofill.addEventListener("click", autofill);
btnClear.addEventListener("click", clearStudent);
btnSiteAccess.addEventListener("click", requestSiteAccess);
btnDocuments.addEventListener("click", scanUploads);
copiedSearch.addEventListener("input", () => renderFields(cache && cache.fields));
refreshCache().then(() => refreshPageSections(true)).catch((error) => setStatus("error", error.message || String(error))).finally(() => {
  // Animations stay off for the first render. The wait lets every zero length animation finish first.
  setTimeout(() => document.body.classList.remove("booting"), 400);
});
SAMS_UPDATE.available().then((update) => {
  if (!update) return;
  updateBanner.textContent = `Update available: version ${update.version}`;
  updateBanner.href = update.url;
  updateBanner.hidden = false;
}).catch(() => {});
window.addEventListener("focus", () => { refreshSiteAccess(); refreshPageSections(); refreshCaptureTarget(); });
chrome.tabs.onActivated.addListener(() => { refreshSiteAccess(); refreshPageSections(); refreshCaptureTarget(); });
chrome.tabs.onUpdated.addListener((tabId, change) => {
  if (change.url || change.status === "complete") { refreshPageSections(); refreshCaptureTarget(); }
  if ((!siteAccessTarget || siteAccessTarget.tabId === tabId) && (change.url || change.status === "complete")) refreshSiteAccess();
});
recordShowAll.addEventListener("click", () => { showAllRecords = !showAllRecords; renderRecordSteppers(); });
chrome.permissions?.onAdded?.addListener(refreshSiteAccess);
chrome.permissions?.onRemoved?.addListener(refreshSiteAccess);
refreshSiteAccess();
loadCapture().then(refreshCaptureTarget).catch(() => {});
