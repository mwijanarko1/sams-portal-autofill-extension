/* Exact production origins are completed after SAMS provides portal access. */
{
const SAMS_ALLOWLIST_CONFIG = {
  sessionMinutes: 30,
  crmOrigins: ["https://app.samscrm.co.uk"],
  camporaOrigins: ["https://v-sams-backend.samsapply.co.uk", "https://backend.campora.global"],
  // Mapped portals declare required site access. Other university pages use toolbar activeTab
  // access, or an optional exact-site grant staff choose in the popup.
  portalOrigins: [
    "https://nelson.gre.ac.uk",
    "https://apps.bangor.ac.uk",
    "https://evision.bolton.ac.uk",
    "https://cis.cardiffmet.ac.uk",
    "https://apply-international.lsbu.ac.uk",
    "https://student.uwindsor.ca",
    "https://online-applications.bristol.ac.uk",
    "https://flow.chester.ac.uk",
    "https://discover.trentu.ca",
    "https://portal.ucb.ac.uk",
    "https://evision.bradford.ac.uk",
    "https://evision.brad.ac.uk",
    "https://evision.brunel.ac.uk",
    "https://e-vision.anglia.ac.uk",
    "https://scims.keele.ac.uk",
    "https://evision.beds.ac.uk",
    "https://uoh-onlineapps.hud.ac.uk",
    "https://sims.cf.ac.uk",
  ],
  devCrmOrigins: ["http://localhost:3000"],
  devPortalOrigins: ["http://localhost:3001", "http://127.0.0.1:3001"],
};

function normalizeOrigin(value) {
  try {
    return new URL(value).origin;
  } catch {
    return "";
  }
}

function crmOrigins() {
  const dev = globalThis.SAMS_BUILD_MODE !== "prod";
  return SAMS_ALLOWLIST_CONFIG.crmOrigins
    .concat(SAMS_ALLOWLIST_CONFIG.camporaOrigins)
    .concat(dev ? SAMS_ALLOWLIST_CONFIG.devCrmOrigins : []);
}

function isCrmOrigin(value) {
  return crmOrigins().includes(normalizeOrigin(value));
}

// CRM document files are fetched with the staff session, so only the plain media path on the
// copied CRM origin is accepted. Token-bearing download links, queries, and fragments are not.
function isCrmFileUrl(value, sourceOrigin) {
  if (typeof value !== "string" || value.length > 2000 || /[?#\\]/.test(value)) return false;
  let url;
  try { url = new URL(value); } catch { return false; }
  return url.origin === sourceOrigin && isCrmOrigin(url.origin) && !url.username && !url.password
    && /^\/(tmp_aws_media\/[A-Za-z0-9._-]+|applyuser\/download-media\/\d{1,12}\/[A-Za-z0-9._-]+)$/.test(url.pathname);
}

globalThis.SAMS_ALLOWLIST = {
  config: SAMS_ALLOWLIST_CONFIG,
  isCrmOrigin,
  isCrmFileUrl,
  // Autofill may run on any web page staff select, never on the CRM source itself.
  isFillTarget(value) {
    const origin = normalizeOrigin(value);
    return /^https?:\/\//.test(origin) && !isCrmOrigin(origin);
  },
  // Only this extension's own popup page may read the student cache or deliver it to a page.
  isPopupSender(sender) {
    return Boolean(sender) && sender.id === chrome.runtime.id
      && typeof sender.url === "string"
      && sender.url.split(/[?#]/)[0] === chrome.runtime.getURL("popup.html");
  },
  normalizeOrigin,
};

if (typeof module !== "undefined") module.exports = SAMS_ALLOWLIST_CONFIG;
}
