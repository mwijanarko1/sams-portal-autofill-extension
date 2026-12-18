if (!globalThis.__SAMS_CRM_READER_LOADED__) {
  globalThis.__SAMS_CRM_READER_LOADED__ = true;

  const normalizeLabel = (value) => String(value || "")
    .toLowerCase()
    .replace(/[\s_*:]+/g, " ")
    .trim();

  function visible(element) {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return rect.width > 0 && rect.height > 0 && style.display !== "none" && style.visibility !== "hidden";
  }

  function pickVisible(selector, root = document) {
    return Array.from(root.querySelectorAll(selector)).find((element) => visible(element)) || null;
  }

  const clean = (value) => String(value || "").replace(/\s+/g, " ").trim();

  function labelTextWithoutControl(label, control) {
    return Array.from(label.childNodes)
      .filter((node) => node !== control && !(node.contains && node.contains(control)))
      .map((node) => node.textContent.trim())
      .filter(Boolean)
      .join(" ");
  }

  // A radio's own label is its option text; the field label is a sibling label before the choice container.
  function radioGroupLabel(element) {
    const choices = (element.closest("label") || element).parentElement;
    for (let sibling = choices?.previousElementSibling; sibling; sibling = sibling.previousElementSibling) {
      if (sibling.tagName === "LABEL" && !sibling.querySelector("input")) return sibling.textContent;
    }
    return "";
  }

  function labelFor(element) {
    if (element.type === "radio") {
      const group = radioGroupLabel(element);
      if (group) return group;
    }
    if (element.labels && element.labels[0]) return labelTextWithoutControl(element.labels[0], element);
    const aria = element.getAttribute("aria-label");
    if (aria) return aria;
    if (element.id) {
      const label = document.querySelector(`label[for="${CSS.escape(element.id)}"]`);
      if (label) return labelTextWithoutControl(label, element);
    }
    const wrapper = element.closest("label");
    if (wrapper) return labelTextWithoutControl(wrapper, element);
    const groupLabel = element.closest(".form-group")?.querySelector("label");
    if (groupLabel) return labelTextWithoutControl(groupLabel, element);
    return element.name || element.id || "";
  }

  function controlValue(element) {
    if (element.tagName !== "SELECT") return element.value;
    const text = element.selectedOptions[0]?.textContent.trim() || "";
    return /^(choose|select)\b|^(year|month)$/i.test(text) ? "" : text;
  }

  const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  function isoDate(text) {
    const match = String(text || "").match(/\b(\d{1,2})\s+([A-Za-z]{3})[A-Za-z]*,?\s+(\d{4})\b/);
    const month = match ? MONTHS.indexOf(match[2].toLowerCase()) : -1;
    return month < 0 ? "" : `${match[3]}-${String(month + 1).padStart(2, "0")}-${match[1].padStart(2, "0")}`;
  }

  function setField(fields, key, rawValue) {
    const collapsed = String(rawValue || "").replace(/\s+/g, " ").trim();
    const strippedCode = collapsed.match(/\s+\(([A-Z]{3})\)$/)?.[1];
    // Uncertainty parentheticals (TBC/TBD/UNK/UNC) are meaning, not country codes:
    // keep them attached so downstream gates can still veto on them.
    const value = key === "visaRefusalType" ? collapsed : strippedCode && /^(TBC|TBD|TBA|UNK|UNC)$/.test(strippedCode) ? collapsed : collapsed.replace(/\s+\([A-Z]{3}\)$/, "");
    if (/^(choose one|select\b)/i.test(value)) return;
    // CRM empty states: N/A, a dash, or "No X Found." / "No X available."
    if (/^(n\/a|not applicable|-|\u2014)$/i.test(value)) return;
    if (/^no\s.+?\s(found|available)\.?$/i.test(value)) return;
    if (key && value && !fields[key]) {
      if (/date/i.test(key) && !/Dates$/.test(key)) {
        const iso = isoDate(value);
        const qualifier = /approx|estimated|circa|around|before|tentative/i.test(value) ? " (estimated)" : "";
        fields[key] = iso ? iso + qualifier : value;
      } else fields[key] = value;
    }
  }

  // A section can hold several saved records (two schools, three jobs). The first record
  // keeps the plain keys that portals map. Records 2 to MAX_RECORDS are stored under the same
  // key with the record number appended (institutionName2), so Copy keeps all of them.
  const MAX_RECORDS = 5;
  function readRecords(rows, readRow, fields) {
    rows.slice(0, MAX_RECORDS).forEach((row, index) => {
      if (!index) return readRow(row, fields);
      const record = {};
      readRow(row, record);
      Object.entries(record).forEach(([key, value]) => {
        if (!fields[`${key}${index + 1}`]) fields[`${key}${index + 1}`] = value;
      });
    });
  }

  function contextFor(element) {
    let node = element.parentElement;
    for (let depth = 0; node && depth < 6; depth++, node = node.parentElement) {
      const heading = node.querySelector(":scope > h2, :scope > h3");
      if (heading) return normalizeLabel(heading.textContent);
      const emergencyHeading = Array.from(node.children || [])
        .find((child) => normalizeLabel(child.textContent) === "emergency contact");
      if (emergencyHeading) return "emergency contact";
    }
    return "";
  }

  function addField(fields, rawLabel, rawValue, context = "") {
    const label = normalizeLabel(rawLabel);
    const value = String(rawValue || "").trim();
    if (!label || !value || value === "\u2014") return;
    const baseLabel = label.replace(/\s+\d+$/, "");
    const emergencyKeys = {
      name: "emergencyName",
      relationship: "emergencyRelationship",
      phone: "emergencyPhone",
      email: "emergencyEmail",
    };
    const key = context.includes("emergency contact")
      ? emergencyKeys[label] || emergencyKeys[baseLabel] || SAMS_CRM_SOURCE.labels[label] || SAMS_CRM_SOURCE.labels[baseLabel]
      : SAMS_CRM_SOURCE.labels[label] || SAMS_CRM_SOURCE.labels[baseLabel];
    setField(fields, key, value);
  }

  function isCamporaProfile() {
    return Boolean((SAMS_CRM_SOURCE.camporaProfilePathPatterns || [])
      .some((pattern) => pattern.test(location.pathname)));
  }

  function profileGuard() {
    if (!SAMS_ALLOWLIST.isCrmOrigin(location.origin)) {
      throw new Error("Copy is only available on an approved CRM origin.");
    }
    const campora = isCamporaProfile();
    const patterns = campora ? SAMS_CRM_SOURCE.camporaProfilePathPatterns : SAMS_CRM_SOURCE.profilePathPatterns;
    const markers = campora ? SAMS_CRM_SOURCE.camporaProfileMarkers : SAMS_CRM_SOURCE.profileMarkers;
    const pathMatches = (patterns || []).some((pattern) => pattern.test(location.pathname));
    const pageText = normalizeLabel(document.body.innerText.slice(0, 12000));
    const markerMatches = (markers || []).some((marker) => pageText.includes(marker));
    if (!pathMatches || !markerMatches) {
      throw new Error("Open an individual student profile page before copying.");
    }
  }

  // ─── Tab handling ────────────────────────────────────────────────────
  // An individual lead profile is a tabbed page: "Applications" holds the
  // editable stage forms, "Profile" holds the read-only summary. Staff copy
  // from either, so the reader opens both and restores the tab they were on.

  const tabContent = () => Array.from(document.querySelectorAll(".tab_content_components")).find(visible)
    || document.querySelector(".tab_content_components");

  function hasSectionTitle(name) {
    return Array.from(tabContent()?.querySelectorAll(".main_title") || [])
      .some((title) => normalizeLabel(title.textContent) === name);
  }

  function tabElement(name) {
    const wanted = normalizeLabel(name);
    return Array.from(document.querySelectorAll(".nav-link"))
      .find((element) => normalizeLabel(element.innerText) === wanted) || null;
  }

  function activeTabName() {
    const active = Array.from(document.querySelectorAll(".nav-link"))
      .find((element) => element.classList.contains("active"));
    return active ? normalizeLabel(active.innerText) : "";
  }

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function waitFor(predicate, timeout = 6000) {
    for (let elapsed = 0; elapsed < timeout; elapsed += 150) {
      if (predicate()) return true;
      await sleep(150);
    }
    return predicate();
  }

  async function ensureTab(name, ready) {
    const tab = tabElement(name);
    if (!tab) return false;
    if (tab.classList.contains("active")) return true;
    tab.click();
    if (ready) {
      // The content marker can exist on another tab (Applications also shows
      // "Personal Information"), so require the target tab itself to activate.
      return waitFor(() => Boolean(tabElement(name)?.classList.contains("active")) && ready(), 6000);
    }
    return waitFor(() => tabElement(name)?.classList.contains("active"), 5000);
  }

  // Section tables arrive after the Profile tab first paints its empty states.
  // A MutationObserver detects the section request's render (including equal-length
  // replacements and staggered updates) without assuming a fixed load time.
  async function waitForDomSettled(root, timeout = 10000, quiet = 700, minElapsed = 400) {
    if (!root) return false;
    const started = Date.now();
    let lastChange = started;
    const observer = new MutationObserver(() => { lastChange = Date.now(); });
    observer.observe(root, { childList: true, subtree: true, characterData: true });
    try {
      while (Date.now() - started < timeout) {
        await sleep(100);
        const now = Date.now();
        if (now - started >= minElapsed && now - lastChange >= quiet) return true;
      }
      return false;
    } finally {
      observer.disconnect();
    }
  }

  // The CRM covers the profile with its own .waitMe overlay while the section
  // request runs. That overlay is the reliable completion signal; the mutation
  // settle is the fallback for cached responses and layouts without it.
  // The popup installs a MAIN-world tracker and bridges its state through
  // data attributes; the isolated reader cannot observe page-owned requests.
  function profileRequestState() {
    const root = document.documentElement;
    return {
      pending: Number(root.dataset.samsProfilePending || 0),
      seen: Number(root.dataset.samsProfileSeen || 0),
    };
  }

  async function waitForProfileReady(root, timeout = 15000) {
    const overlay = () => pickVisible(".waitMe");
    // The overlay normally appears immediately after the tab click, but a slow
    // CRM can mount it later. Watch for it for a short grace period first.
    const started = Date.now();
    let sawOverlay = false;
    while (Date.now() - started < 4000) {
      if (overlay()) { sawOverlay = true; break; }
      await sleep(100);
    }
    if (sawOverlay) {
      if (!await waitFor(() => !overlay(), timeout)) return false;
      await sleep(300);
      return waitForDomSettled(root, 5000, 500, 0);
    }
    return waitForDomSettled(root, timeout, 700, 1200);
  }

  // ─── Applications tab: expanded stage forms and list entries ─────────

  // Expanded CRM sections list saved records as .single_part entries. The Profile tab lists the
  // same records, so the Applications pass copies the first entry only (all: false) and the
  // in-place pass for layouts without a Profile tab copies every entry.
  function readListEntries(panel, fields, all = false) {
    const heading = normalizeLabel(panel.querySelector(".title_in_border, .title_in_borders")?.textContent);
    const entries = Array.from(panel.querySelectorAll(".single_part")).filter(visible);
    readRecords(all ? entries : entries.slice(0, 1), (entry, out) => readListEntry(heading, entry, out), fields);
  }

  function readListEntry(heading, entry, fields) {
    const title = Array.from(entry.querySelectorAll(".progress-lbl")).find(visible)?.textContent;
    const spans = Array.from(entry.querySelectorAll("span")).filter(visible)
      .map((span) => span.textContent.replace(/\s+/g, " ").trim()).filter(Boolean);
    const dayRange = spans.map((text) => text.match(/(\d{1,2} [A-Za-z]{3} \d{4})\s+-\s+(\d{1,2} [A-Za-z]{3} \d{4})/)).find(Boolean);
    if (heading.includes("education")) {
      setField(fields, "institutionName", title);
      const months = spans.map((text) => text.match(/([A-Za-z]+ \d{4})\s+-\s+([A-Za-z]+ \d{4})/)).find(Boolean);
      if (months) {
        setField(fields, "studyDates", `${months[1]} - ${months[2]}`);
        setField(fields, "startDate", months[1]);
        setField(fields, "endDate", months[2]);
      }
      const subject = spans.map((text) => text.match(/^(.+?)\s*\(([^()]+)\)$/)).find(Boolean);
      if (subject) {
        setField(fields, "major", subject[1]);
        setField(fields, "grade", subject[2]);
      }
      const badges = Array.from(entry.querySelectorAll(".label_badge_light")).map((badge) => badge.textContent.replace(/\s+/g, " ").trim());
      setField(fields, "graduationYear", badges.map((text) => text.match(/passing year\s*-\s*(\d{4})/i)?.[1]).find(Boolean));
      setField(fields, "degree", badges.find((text) => !/passing year/i.test(text)));
    } else if (heading.includes("passport")) {
      setField(fields, "passportNumber", title);
      if (dayRange) {
        setField(fields, "passportIssueDate", dayRange[1]);
        setField(fields, "passportExpiryDate", dayRange[2]);
      }
    } else if (heading.includes("test score")) {
      setField(fields, "englishTestName", title?.match(/\(([^()]+)\)\s*$/)?.[1] || title);
      setField(fields, "testDate", spans.map((text) => text.match(/test date\s*(.+)$/i)?.[1]).find(Boolean));
      entry.querySelectorAll(".col").forEach((column) => {
        const [label, score] = column.innerText.split("\n").map((part) => part.trim()).filter(Boolean);
        addField(fields, normalizeLabel(label) === "overall" ? "overall score" : label, score);
      });
    } else if (heading.includes("work")) {
      setField(fields, "cvCurrentEmployer", title);
      if (dayRange) {
        setField(fields, "cvWorkStartDate", dayRange[1]);
        setField(fields, "cvWorkEndDate", dayRange[2]);
      }
      setField(fields, "cvCurrentJobTitle", spans.filter((text) => text !== title?.trim() && !/\d{4}|\byears?\b|\bmonths?\b/.test(text)).pop());
    }
  }

  async function settlePanel(panel) {
    // Dropdown options and selected values arrive after the panel first renders.
    const snapshot = () => panel.innerHTML + Array.from(panel.querySelectorAll("select")).map((select) => select.selectedIndex).join();
    for (let settled = 0, last = snapshot(), elapsed = 0; settled < 500 && elapsed < 3000; elapsed += 100) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      const next = snapshot();
      settled = next === last ? settled + 100 : 0;
      last = next;
    }
  }

  // Only the CRM's section toggles are clicked; they render one read-only panel
  // at a time and send no writes. A single overall deadline keeps a slow CRM
  // from multiplying the per-panel waits across nine stages.
  // Tells the open popup which CRM section Copy is reading. A closed popup is fine: nobody listens.
  function reportProgress(section) {
    try {
      const sent = chrome.runtime.sendMessage({ action: "copyProgress", section });
      if (sent && sent.catch) sent.catch(() => {});
    } catch { /* the extension was reloaded */ }
  }

  async function readExpandedSections(profileRoot, readPanel) {
    const deadline = Date.now() + 30000;
    const panelSection = (panel) => normalizeLabel(panel?.querySelector(".main_title")?.textContent || "");
    const matches = (panel, section) => {
      const title = panelSection(panel);
      return Boolean(title) && (title.includes(section) || section.includes(title));
    };
    for (const toggle of profileRoot.querySelectorAll("li[class*='btn_collapse_']")) {
      if (Date.now() > deadline) return;
      const section = normalizeLabel(toggle.textContent);
      reportProgress(section);
      let panel = document.querySelector(".collapse_common");
      // Some layouts mount a stage (for example Personal Information) before Copy.
      if (panel && visible(panel) && panel.innerText && matches(panel, section)) {
        await settlePanel(panel);
        readPanel(panel, section);
        continue;
      }
      const before = panel?.innerText || "";
      toggle.click();
      let ready = null;
      for (let waited = 0; waited < 2000 && Date.now() < deadline; waited += 100) {
        await new Promise((resolve) => setTimeout(resolve, 100));
        panel = document.querySelector(".collapse_common");
        if (!panel || !visible(panel) || !panel.innerText) continue;
        if (panel.innerText !== before || matches(panel, section)) {
          ready = panel;
          break;
        }
      }
      if (!ready) continue;
      await settlePanel(ready);
      readPanel(ready, section);
    }
  }

  // Some labels mean different things per section: "Study Destination" is the
  // applied-to country in Admission Preference but the studied-in country in
  // Previous Study Abroad, and "Institute Name" there is the target university.
  const ADMISSION_LABEL_KEYS = {
    "study destination": "preferredDestination",
    "institute type": "preferredInstituteType",
    "pathway providers(if any)": "preferredPathway",
    "pathway providers": "preferredPathway",
    "institute name": "preferredUniversity",
    level: "preferredLevel",
    "course title": "preferredCourse",
    "preferred department": "preferredDepartment",
    "start year": "preferredStartYear",
    "start month": "preferredStartMonth",
    "enrollment priority": "preferredPriority",
  };
  const PREVIOUS_STUDY_LABEL_KEYS = {
    "study destination": "previousStudyDestination",
    "visa type": "previousStudyVisaType",
  };
  const REFERENCE_LABEL_KEYS = {
    name: "referenceName",
    "reference source": "referenceSource",
    phone: "referencePhone",
    email: "referenceEmail",
  };
  const VISA_LABEL_KEYS = {
    "visa type": "visaType",
    country: "visaCountry",
    purpose: "visaPurpose",
    "applied country": "visaRefusalCountry",
    "refusal reason": "refusalReason",
  };
  const VISA_REFUSAL_LABEL_KEYS = {
    "visa type": "visaRefusalType",
    country: "visaRefusalCountry",
    purpose: "visaRefusalPurpose",
    duration: "visaRefusalDates",
    "applied country": "visaRefusalCountry",
    "refusal reason": "refusalReason",
  };

  function sectionLabelKeys(section) {
    if (section.includes("admission preference")) return ADMISSION_LABEL_KEYS;
    if (section.includes("previous study")) return PREVIOUS_STUDY_LABEL_KEYS;
    if (section.includes("reference")) return REFERENCE_LABEL_KEYS;
    if (section.includes("visa refusal")) return VISA_REFUSAL_LABEL_KEYS;
    if (section.includes("visa")) return VISA_LABEL_KEYS;
    return null;
  }

  // Read only rendered forms, each with its own section context. A page-wide
  // scan would re-read an Admission Preference "Institute Name" as the education
  // institution and a referee "Phone" as the applicant's phone.
  function readVisibleForms(root, fields) {
    Array.from(root.querySelectorAll("form")).forEach((form) => {
      if (!visible(form)) return;
      const section = normalizeLabel(
        form.querySelector(".main_title")?.textContent
        || form.closest(".collapse_common")?.querySelector(".main_title")?.textContent
        || form.closest(".tab_content_components")?.querySelector(".main_title")?.textContent
        || ""
      );
      collectFields(form, fields, section);
    });
  }

  function addSectionField(fields, sectionKeys, rawLabel, rawValue, context) {
    const override = sectionKeys?.[normalizeLabel(rawLabel)];
    if (override) setField(fields, override, rawValue);
    else addField(fields, rawLabel, rawValue, context);
  }

  function collectFields(profileRoot, fields, section = "", options = {}) {
    const sectionKeys = sectionLabelKeys(section);
    profileRoot.querySelectorAll("input:not([type=password]):not([type=hidden]), select:not(.select_unit), textarea").forEach((element) => {
      // Checked checkboxes only carry UI state ("on"), never a CRM value.
      if (element.type === "checkbox") return;
      if (options.skipForms && element.closest("form")) return;
      if (options.skipContainers && element.closest(".collapse_common, .tab_content_components")) return;
      // A native Select2 control is an accessibility proxy: never read it
      // directly, only through its visible rendered widget.
      const select2 = element.classList.contains("select2-hidden-accessible");
      const select2Widget = element.closest(".form-group")?.querySelector(".select2-container, .select2-selection");
      const shown = select2 ? Boolean(select2Widget) && visible(select2Widget) : visible(element);
      if (!shown || (element.type === "radio" && !element.checked)) return;
      const label = labelFor(element);
      const override = sectionKeys?.[normalizeLabel(label)];
      const key = override || (SAMS_CRM_SOURCE.labels[normalizeLabel(label)] || SAMS_CRM_SOURCE.labels[normalizeLabel(label).replace(/\s+\d+$/, "")]);
      // A dial-code select sits beside the number input; join the digits instead
      // of copying "Algeria +213" as the whole phone number.
      if (element.tagName === "SELECT" && (key === "phone" || key === "emergencyPhone")) {
        const code = String(controlValue(element)).match(/\+\d+/)?.[0] || "";
        const row = element.closest(".row, .form-row");
        const number = clean(row?.querySelector('input[type="text"], input[type="tel"]')?.value);
        if (code && number) setField(fields, key, `${code} ${number}`);
        return;
      }
      if (override) setField(fields, override, controlValue(element));
      else addField(fields, label, controlValue(element), contextFor(element));
    });
    // Empty CRM sections render a .text-danger placeholder value such as "No Present Address Found."
    const isEmptyState = (element) => element.classList.contains("text-danger");
    // SAMS CRM puts the label in <dd> and the value in <dt>; whichever tag leads its parent is the label.
    profileRoot.querySelectorAll("dt, dd").forEach((label) => {
      const labelTag = label.parentElement.querySelector(":scope > dt, :scope > dd").tagName;
      const value = label.nextElementSibling;
      if (label.tagName !== labelTag || !value || !["DT", "DD"].includes(value.tagName) || value.tagName === labelTag) return;
      if (!visible(label) || !visible(value)) return;
      if (options.skipForms && label.closest("form")) return;
      if (options.skipContainers && label.closest(".collapse_common, .tab_content_components")) return;
      if (!isEmptyState(value)) addSectionField(fields, sectionKeys, label.textContent, value.textContent, contextFor(label));
    });
    // Label/value table rows. Table headers are never values: skipping <thead> stops
    // "Institution | Subject" being read as institutionName="Subject".
    profileRoot.querySelectorAll("table tr").forEach((row) => {
      if (row.closest("thead") || !visible(row)) return;
      if (options.skipForms && row.closest("form")) return;
      if (options.skipContainers && row.closest(".collapse_common, .tab_content_components")) return;
      const cells = Array.from(row.querySelectorAll(":scope > th, :scope > td"));
      if (cells.length < 2) return;
      if (cells.every((cell) => cell.tagName === "TH")) return;
      if (!visible(cells[0]) || !visible(cells[1])) return;
      addSectionField(fields, sectionKeys, cells[0].innerText, cells[1].innerText, contextFor(row));
    });
    const contactSections = Array.from(profileRoot.querySelectorAll("section, article, [role='region']"))
      .filter((section) => visible(section)
        && (!options.skipContainers || !section.closest(".collapse_common, .tab_content_components"))
        && Array.from(section.querySelectorAll("h2, h3, strong"))
          .some((heading) => normalizeLabel(heading.textContent).includes("contact information")));
    contactSections.forEach((section) => {
      const emergencyHeading = Array.from(section.querySelectorAll("h2, h3, div, span"))
        .find((element) => normalizeLabel(element.textContent) === "emergency contact");
      if (emergencyHeading) {
        const identity = Array.from(emergencyHeading.parentElement.querySelectorAll("div"))
          .map((row) => Array.from(row.querySelectorAll(":scope > span")))
          .find((spans) => spans.length === 2);
        if (identity) {
          addField(fields, "Name", identity[0].textContent, "emergency contact");
          addField(fields, "Relationship", identity[1].textContent, "emergency contact");
        }
      }
      section.querySelectorAll("span, li, div, dt:not(.text-danger)").forEach((element) => {
        if (!visible(element)) return;
        const text = String(element.innerText || element.textContent || "").trim();
        const children = Array.from(element.children || []);
        const isLabelValuePair = children.length === 2 && children.every((child) => child.textContent.trim());
        if (!text || isLabelValuePair || children.some((child) => (
          ["DIV", "LI", "SPAN"].includes(child.tagName) && child.textContent.trim()
        ))) return;
        const context = contextFor(element);
        const email = text.match(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/);
        const phone = text.match(/\+\d[\d\s().-]{6,}\d/);
        if (email) addField(fields, "Email", email[0], context);
        if (phone) addField(fields, "Phone", phone[0], context);
        if (context.includes("emergency contact")) {
          const details = text.split(/[\n·]/).map((part) => part.trim()).filter((part) => (
            part && part !== email?.[0] && part !== phone?.[0] && normalizeLabel(part) !== "emergency contact"
          ));
          if (details[0]) addField(fields, "Name", details[0], context);
          if (details[1]) addField(fields, "Relationship", details[1], context);
        }
      });
    });
  }

  // ─── Profile tab: deterministic read of the summary layout ───────────
  // The Profile tab shows one row per section in <table> elements and a left
  // sidebar with dd/dt pairs. Reading it needs no clicking, so it works for
  // direct, sub-agent, converted and dependent leads alike.

  const FLAG_RADIOS = [
    ["s_gap", "hasStudyGap"],
    ["work_ex", "hasWorkExperience"],
    ["radio_ref", "hasReference"],
    ["has_passport", "hasPassport"],
    ["has_visa", "hasVisaHistory"],
    ["Vref", "hasVisaRefusal"],
  ];

  const SECTION_TABLE_KEYS = {
    "education history": {
      institution: "institutionName",
      subject: "major",
      result: "grade",
      duration: "studyDates",
    },
    "study gap": {
      institution: "studyGapInstitution",
      "study gap type": "studyGapType",
      duration: "studyGapDates",
    },
    "previous study abroad": {
      institution: "previousInstitution",
      subject: "previousSubject",
      "country & visa type": "previousStudyCountryVisa",
    },
    "work experience": {
      "company name": "cvCurrentEmployer",
      designation: "cvCurrentJobTitle",
      duration: "cvWorkDates",
    },
    references: {
      name: "referenceName",
      "reference source": "referenceSource",
      phone: "referencePhone",
      email: "referenceEmail",
    },
    "passport details": {
      "passport number": "passportNumber",
      duration: "passportDates",
      comments: "passportPlaceOfIssue",
    },
    "visa history": {
      "visa type": "visaType",
      country: "visaCountry",
      purpose: "visaPurpose",
      duration: "visaDates",
    },
    "visa refusal": {
      "visa type": "visaRefusalType",
      country: "visaRefusalCountry",
      purpose: "visaRefusalPurpose",
      duration: "visaRefusalDates",
      "refusal reason": "refusalReason",
    },
  };

  const DATE_RANGE = /([A-Za-z]+ \d{4}|\d{1,2} [A-Za-z]{3} \d{4})\s*-\s*([A-Za-z]+ \d{4}|\d{1,2} [A-Za-z]{3} \d{4})/;

  const RANGE_KEYS = {
    "education history": ["startDate", "endDate"],
    "study gap": ["studyGapStartDate", "studyGapEndDate"],
    "work experience": ["cvWorkStartDate", "cvWorkEndDate"],
    "passport details": ["passportIssueDate", "passportExpiryDate"],
    "visa history": ["visaStartDate", "visaEndDate"],
    "visa refusal": ["visaRefusalStartDate", "visaRefusalEndDate"],
  };

  function setDateRange(fields, sectionName, text) {
    const keys = RANGE_KEYS[sectionName];
    const range = String(text || "").match(DATE_RANGE);
    if (!keys || !range) return;
    // A qualified range ("01 Sep 2020 - 15 Jun 2024 (estimated)") must not shed its
    // uncertainty: carry the qualifier on both dates so downstream gates can veto.
    const qualified = /approx|estimated|circa|around|before|tentative/i.test(String(text || "")) ? " (estimated)" : "";
    setField(fields, keys[0], range[1] + qualified);
    setField(fields, keys[1], range[2] + qualified);
  }

  function readTestScoreTable(table, fields) {
    // Each saved test is read on its own: the first keeps the plain keys and later tests get
    // a record number. Scanning every row into one record mixed an IELTS overall score with
    // a following PTE reading score.
    const rows = Array.from(table.querySelectorAll("tbody tr"))
      .filter((entry) => visible(entry) && entry.querySelector(".test_score_level"));
    if (!rows.length) return false;
    readRecords(rows, readTestScoreRow, fields);
    return true;
  }

  function readTestScoreRow(row, fields) {
    setField(fields, "englishTestName", row.querySelector(".test_score_level")?.textContent);
    setField(fields, "testDate", row.querySelector(".test_date")?.textContent?.replace(/^test date\s*:\s*/i, ""));
    const scoreKeys = {
      overall: "overallScore",
      listening: "listeningScore",
      speaking: "speakingScore",
      writing: "writingScore",
      reading: "readingScore",
    };
    row.querySelectorAll("td").forEach((cell) => {
      if (!visible(cell)) return;
      const lines = String(cell.innerText || "").split("\n").map(clean).filter(Boolean);
      for (let index = 0; index < lines.length - 1; index++) {
        const key = scoreKeys[normalizeLabel(lines[index + 1])];
        if (key) setField(fields, key, lines[index]);
      }
    });
  }

  function readProfileTable(table, sectionName, fields) {
    if (!visible(table) || readTestScoreTable(table, fields)) return;
    const headers = Array.from(table.querySelectorAll("thead th")).map((cell) => normalizeLabel(cell.textContent));
    const rows = Array.from(table.querySelectorAll("tbody tr"))
      .filter((row) => visible(row) && row.querySelectorAll(":scope > td").length);
    if (!headers.length) {
      // Headerless summary tables use the same column meanings as the matching
      // section table, plus any section-specific label overrides.
      const pairKeys = { ...(sectionLabelKeys(sectionName) || {}), ...(SECTION_TABLE_KEYS[sectionName] || {}) };
      rows.forEach((row) => {
        const cells = Array.from(row.querySelectorAll(":scope > td"));
        if (cells.length >= 2 && visible(cells[0]) && visible(cells[1])) {
          const label = cells[0].innerText;
          const value = cells[1].innerText;
          addSectionField(fields, pairKeys, label, value, sectionName);
          if (normalizeLabel(label) === "duration") setDateRange(fields, sectionName, value);
        }
      });
      return;
    }
    const keys = SECTION_TABLE_KEYS[sectionName] || {};
    readRecords(rows, (row, out) => {
      const cells = Array.from(row.querySelectorAll(":scope > td"));
      headers.forEach((header, index) => {
        const key = keys[header];
        const cell = cells[index];
        if (!key || !cell || !visible(cell)) return;
        const text = clean(cell.innerText);
        if (sectionName === "education history" && header === "institution") {
          const institution = Array.from(cell.querySelectorAll("strong")).find(visible);
          const badge = Array.from(cell.querySelectorAll(".label_badge_light")).find(visible);
          setField(out, "institutionName", institution?.innerText || text);
          setField(out, "degree", badge?.innerText);
        } else {
          setField(out, key, text);
        }
        if (header === "duration") setDateRange(out, sectionName, text);
      });
    }, fields);
  }

  // The Profile sidebar joins the address into one line. Split the city, postcode
  // and country back out so portals with separate controls still fill. Spaced
  // postcodes (SW1A 2AA) are matched as one token; an ambiguous tail is left
  // unsplit so a structured Applications value is not defeated.
  function splitAddress(text, city) {
    const value = clean(text);
    if (!value || !city) return null;
    const index = value.toLowerCase().lastIndexOf(city.toLowerCase());
    if (index < 0) return null;
    // A city at the very start means the CRM holds no street line: only city, postcode and country.
    const line = value.slice(0, index).replace(/[,\s]+$/, "").trim();
    const tail = value.slice(index + city.length).replace(/^[,\s]+/, "").replace(/\s*,\s*/g, " ").trim();
    // config/postcodes.js holds every country's postcode shape, spaced and dashed ones included.
    const shapes = globalThis.SAMS_POSTCODES ? globalThis.SAMS_POSTCODES.source : "[A-Z]{1,2}\\d[A-Z\\d]?\\s*\\d[A-Z]{2}";
    // A tail that is one postcode ("1234 AB") is tested first, so its suffix is not read as a country.
    const whole = tail.match(new RegExp("^(" + shapes + ")$", "i"));
    if (whole && /\d/.test(whole[1])) return { line, postcode: whole[1].toUpperCase(), country: "" };
    const known = tail.match(new RegExp("^(" + shapes + ")\\s+(.+)$", "i"));
    if (known && /\d/.test(known[1])) return { line, postcode: known[1].toUpperCase(), country: known[2] };
    // Only accept a postcode-shaped candidate; a word such as "United" is not a
    // postcode and must not turn "United Kingdom" into postcode/country garbage.
    // A single token with a digit is a postcode, so alphanumeric codes (drf577) split too.
    const generic = tail.match(/^(\d{4,6}(?:-\d{4})?|[A-Za-z0-9-]{3,10})\s+(.+)$/);
    return generic && /\d/.test(generic[1]) ? { line, postcode: generic[1], country: generic[2] } : null;
  }

  const joinedPresentLine = new WeakMap();

  function readSidebar(root, fields) {
    const sidebar = Array.from(root.querySelectorAll(".pro_left_side_part")).find(visible);
    if (!sidebar) return;
    const pick = (selector) => Array.from(sidebar.querySelectorAll(selector)).find(visible) || null;
    sidebar.querySelectorAll(".load_primary_information").forEach((box) => {
      if (!visible(box)) return;
      const children = Array.from(box.children);
      for (let index = 0; index < children.length; index++) {
        const label = children[index];
        const value = children[index + 1];
        if (label.tagName === "DD" && value && value.tagName === "DT" && visible(label) && visible(value)) {
          addField(fields, label.textContent, value.textContent);
        }
      }
    });
    const currentCity = Array.from(root.querySelectorAll("td"))
      .find((cell) => visible(cell) && normalizeLabel(cell.textContent) === "current city");
    const city = clean(currentCity?.nextElementSibling?.textContent);
    const present = pick(".only_present_address_div .hover_for_edit_pre_address")?.innerText;
    // The home line is split by the same city anchor. A home line that does not hold the city
    // stays one joined line, so a different home city is never invented.
    const home = pick(".only_home_address_div .hover_for_edit_address")?.innerText;
    const homeSplit = splitAddress(home, city);
    if (homeSplit) {
      setField(fields, "permanentAddress", homeSplit.line);
      setField(fields, "permanentCity", city);
      setField(fields, "permanentPostcode", homeSplit.postcode);
      setField(fields, "permanentCountry", homeSplit.country);
    } else {
      setField(fields, "permanentAddress", home);
    }
    const split = splitAddress(present, city);
    if (split) {
      setField(fields, "location", split.line);
      setField(fields, "postcode", split.postcode);
      setField(fields, "countryName", split.country);
    } else if (clean(present)) {
      // No usable city anchor: keep the joined line as a last resort. finalizeProfile applies it only
      // when no structured Applications street exists, and the engine peels city, postcode and country at fill time.
      joinedPresentLine.set(fields, clean(present));
    }
    const contact = pick(".only_contact_detail_div");
    setField(fields, "phone", contact?.querySelector(".hover_for_edit_phone")?.innerText);
    setField(fields, "email", contact?.querySelector(".hover_for_edit_mail")?.innerText);
    const emergency = pick(".only_emg_contact_div");
    if (emergency) {
      const rows = Array.from(emergency.querySelectorAll("dt")).filter(visible);
      setField(fields, "emergencyName", rows[0]?.innerText);
      const relationship = Array.from(emergency.children).find((child) => child.tagName === "SPAN" && visible(child));
      setField(fields, "emergencyRelationship", relationship?.innerText);
      setField(fields, "emergencyPhone", rows.map((row) => clean(row.innerText)).find((text) => /^\+?\d[\d\s().-]{6,}\d$/.test(text)));
      setField(fields, "emergencyEmail", rows.map((row) => clean(row.innerText)).find((text) => /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/.test(text)));
    }
    // Quick Contacts: the label sits beside the control, outside its .form-group.
    sidebar.querySelectorAll(".other_part_item_right").forEach((part) => {
      if (!visible(part)) return;
      const label = normalizeLabel(part.querySelector("label.form_label")?.textContent);
      if (label === "applicant occupation") {
        setField(fields, "applicantOccupation", part.querySelector("input[type=text]")?.value);
      } else if (label === "maximum study budget") {
        const budget = part.querySelector('input[type="number"]')?.value;
        if (budget && budget !== "0") setField(fields, "studyBudget", budget);
      }
    });
  }

  function readStatusRadios(root, fields) {
    FLAG_RADIOS.forEach(([name, key]) => {
      const checked = Array.from(root.querySelectorAll(`input[name="${name}"]:checked`))
        .find((element) => visible(element));
      if (checked) setField(fields, key, checked.value === "1" ? "Yes" : "No");
    });
  }

  function readHeaderCards(root, fields) {
    root.querySelectorAll(".top_capsule_title").forEach((titleElement) => {
      if (!visible(titleElement)) return;
      const title = normalizeLabel(titleElement.textContent);
      const top = titleElement.closest(".student_portal_top") || titleElement.parentElement;
      const valueElement = top.querySelector(".top_capsule_info .name")
        || top.nextElementSibling?.querySelector?.(".name")
        || (top.nextElementSibling?.classList?.contains("top_capsule_info") ? top.nextElementSibling : null);
      const value = valueElement && visible(valueElement) ? clean(valueElement.innerText) : "";
      const key = {
        "student portal": "studentPortalStatus",
        connection: "connection",
        "sub-agent / referral": "subAgentReferral",
        "counsellor/assistance": "counsellorName",
        office: "officeName",
      }[title];
      if (key) setField(fields, key, value);
    });
    const referenceNumbers = Array.from(root.querySelectorAll(".file_number"))
      .filter((element) => visible(element))
      .map((element) => clean(element.innerText)).filter(Boolean);
    setField(fields, "leadRef", referenceNumbers[0]);
    setField(fields, "fileNumber", referenceNumbers[1]);
    setField(fields, "leadStatus", pickVisible(".lead_p_status.activate", root)?.textContent);
    setField(fields, "studentQualitySummary", pickVisible(".summary_bordered_box .hover_for_edit_delete", root)?.innerText);
    // Channel is a text label plus a dropdown of every option; read the label only.
    const channel = pickVisible(".channel_drop", root);
    if (channel) {
      const label = Array.from(channel.childNodes)
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => clean(node.textContent)).filter(Boolean).join(" ");
      setField(fields, "channel", label || clean(channel.innerText).split("\n")[0]);
    }
    // Lead header table: Registered on, Creation Month.
    root.querySelectorAll(".top_right_info_box tr").forEach((row) => {
      if (!visible(row)) return;
      const cells = Array.from(row.querySelectorAll(":scope > td, :scope > th"));
      if (cells.length >= 2) addField(fields, cells[0].innerText, cells[1].innerText);
    });
  }

  function readProfileTab(root, fields) {
    readSidebar(root, fields);
    const scope = Array.from(root.querySelectorAll(".tab_content_components")).find(visible) || root;
    const seen = new Set();
    scope.querySelectorAll(".main_title").forEach((titleElement) => {
      if (!visible(titleElement)) return;
      const section = titleElement.closest(".row");
      if (!section || !visible(section) || seen.has(section)) return;
      seen.add(section);
      const sectionName = normalizeLabel(titleElement.textContent);
      section.querySelectorAll("table").forEach((table) => {
        if (visible(table)) readProfileTable(table, sectionName, fields);
      });
    });
    readStatusRadios(root, fields);
    readHeaderCards(root, fields);
  }

  // The CRM stores gender but no salutation; unknown genders deliberately map to nothing.
  const TITLE_BY_GENDER = new Map([["male", "Mr"], ["m", "Mr"], ["female", "Ms"], ["f", "Ms"]]);

  // The sidebar joins street, city, postcode and country into one home line. When the CRM also
  // gives the city, postcode, or country as their own values, drop each one from the end of that
  // line, country first. A value that is not at the end is left alone, and the street is never emptied.
  function stripPermanentTail(fields) {
    let line = fields.permanentAddress;
    if (!line) return;
    for (const key of ["permanentCountry", "permanentPostcode", "permanentCity"]) {
      const part = clean(fields[key]);
      if (!part) continue;
      const trimmed = clean(line).replace(/[,\s]+$/, "");
      if (trimmed.length <= part.length || !trimmed.toLowerCase().endsWith(part.toLowerCase())) continue;
      const rest = trimmed.slice(0, trimmed.length - part.length);
      if (!/[,\s]$/.test(rest)) continue;
      line = rest.replace(/[,\s]+$/, "");
    }
    if (line) fields.permanentAddress = clean(line);
  }

  function finalizeProfile(fields, fallbackId) {
    const joinedPresent = joinedPresentLine.get(fields);
    if (joinedPresent) setField(fields, "location", joinedPresent);
    if (fields.emergencyName) {
      const names = fields.emergencyName.split(/\s+/).filter(Boolean);
      fields.emergencyFirstName ||= names[0] || "";
      fields.emergencyLastName ||= names.slice(1).join(" ");
    }
    for (let record = 1; record <= MAX_RECORDS; record++) {
      const suffix = record > 1 ? String(record) : "";
      for (const [source, target] of [["startDate", "studyStartYear"], ["endDate", "studyEndYear"]]) {
        const year = fields[source + suffix] && fields[source + suffix].match(/\b\d{4}\b/);
        if (year) fields[target + suffix] = year[0];
      }
    }

    const derivedTitle = TITLE_BY_GENDER.get(normalizeLabel(fields.gender));
    if (!fields.title && derivedTitle) fields.title = derivedTitle;

    stripPermanentTail(fields);

    // The worker rejects any value over 4000 characters. Free-text lead summaries
    // can exceed that, so keep the profile cacheable instead of failing Copy.
    for (const [key, value] of Object.entries(fields)) {
      if (value.length > 4000) fields[key] = value.slice(0, 4000);
    }

    const studentName = [fields.givenName, fields.familyName].filter(Boolean).join(" ").slice(0, 4000);
    if (!studentName || Object.keys(fields).length < 2) {
      throw new Error("No mapped student fields were found on this CRM profile.");
    }
    return {
      studentId: fields.studentId || fallbackId || location.pathname.split("/").filter(Boolean).pop(),
      studentName,
      sourceOrigin: location.origin,
      copiedAt: Date.now(),
      fields,
    };
  }

  // ─── Campora APPLY: read-only profile ────────────────────────────────
  // Campora puts the application shell on /applyuser/show/<id>/profile and
  // loads the read-only profile into #crm_profile_div only after the Profile
  // tab is clicked. Its summary uses label/value tables, while education,
  // work, references, passport and visa records are column-headed tables.
  // Only canonical keys the fill engine or a portal map consumes are read.

  // Keys with an actual synonym, portal mapping, derivation consumer or profile
  // metadata use. Campora exposes more, but unknown keys still enter the
  // engine's heuristic matching, so the output is filtered to this list.
  const CAMPORA_OUTPUT_KEYS = new Set([
    "studentId",
    "givenName",
    "preferredGivenName",
    "familyName",
    "gender",
    "dateOfBirth",
    "nationality",
    "maritalStatus",
    "funding",
    "visaType",
    "hasVisaRefusal",
    "visaRefusalCountry",
    "visaRefusalType",
    "visaRefusalPurpose",
    "visaRefusalDates",
    "visaRefusalStartDate",
    "visaRefusalEndDate",
    "refusalReason",
    "referenceName",
    "referenceEmail",
    "referencePhone",
    "phone",
    "email",
    "emergencyName",
    "emergencyPhone",
    "emergencyEmail",
    "emergencyRelationship",
    "location",
    "permanentAddress",
    "city",
    "postcode",
    "countryName",
    "permanentCity",
    "permanentPostcode",
    "permanentCountry",
    "institutionName",
    "degree",
    "major",
    "grade",
    "studyDates",
    "startDate",
    "endDate",
    "englishTestName",
    "testDate",
    "overallScore",
    "listeningScore",
    "readingScore",
    "writingScore",
    "speakingScore",
    "cvCurrentEmployer",
    "cvCurrentJobTitle",
    "cvWorkStartDate",
    "cvWorkEndDate",
    "passportNumber",
    "passportIssueDate",
    "passportExpiryDate",
    "preferredUniversity",
    "preferredCourse",
    "preferredIntake",
    "preferredStartMonth",
    "preferredStartYear",
  ]);

  function filterCamporaFields(fields) {
    for (const key of Object.keys(fields)) {
      // Extra records of a repeating section carry the record number (institutionName2).
      const base = key.replace(/[2-9]$/, "");
      if (!CAMPORA_OUTPUT_KEYS.has(key) && !(base !== key && CAMPORA_OUTPUT_KEYS.has(base))) delete fields[key];
    }
    return fields;
  }

  // The summary fragment renders before its education, work, passport and visa
  // sub-sections finish loading into these placeholders.
  const CAMPORA_SECTION_IDS = [
    "sub_lead_education_history_div",
    "sub_lead_education_gap_div",
    "sub_lead_prev_stuty_abroad",
    "sub_lead_english_requirement",
    "sub_lead_work_experience",
    "sub_lead_reference",
    "sub_lead_passport_details",
    "sub_lead_visa_history_div",
    "sub_lead_visa_refusal_div",
  ];

  function camporaSectionsReady(root) {
    return CAMPORA_SECTION_IDS.every((id) => {
      const section = root.querySelector(`#${id}`);
      // The live fragment inserts all nine placeholders, then each endpoint
      // replaces its "Please! Wait ..." loader. Missing or still-loading
      // placeholders are not ready; a loaded empty state has its own text.
      if (!section || /please!\s*wait/i.test(section.textContent)) return false;
      return Boolean(section.textContent.trim() || section.querySelector("table"));
    });
  }

  // True while any section still shows its loader, or while a section has been removed for a re-render.
  function camporaLoading(root) {
    return CAMPORA_SECTION_IDS.some((id) => {
      const section = root.querySelector(`#${id}`);
      return !section || /please!\s*wait/i.test(section.textContent);
    });
  }

  function camporaRows(block) {
    return Array.from(block?.querySelectorAll("tr") || []);
  }

  function camporaPairFields(block, fields, mapping) {
    camporaRows(block).forEach((row) => {
      const cells = Array.from(row.querySelectorAll(":scope > td"));
      if (cells.length < 2 || !visible(row)) return;
      const key = mapping[normalizeLabel(cells[0].innerText)];
      if (key) setField(fields, key, cells[1].innerText);
    });
  }

  function readCamporaSummary(root, fields) {
    camporaRows(root.querySelector(".single_part_primary_info")).forEach((row) => {
      const cells = Array.from(row.querySelectorAll(":scope > td"));
      if (cells.length < 2 || !visible(row)) return;
      const label = normalizeLabel(cells[0].innerText);
      const value = clean(cells[1].innerText);
      if (label === "name") {
        // Campora shows one combined name; the split given_name/family_name
        // fields live only in its edit form, so split on the final token.
        const parts = value.split(/\s+/).filter(Boolean);
        if (parts.length > 1) {
          fields.givenName = parts.slice(0, -1).join(" ");
          fields.familyName = parts[parts.length - 1];
        } else if (parts.length === 1) {
          fields.givenName = parts[0];
        }
        return;
      }
      const key = {
        gender: "gender",
        "date of birth": "dateOfBirth",
        nationality: "nationality",
        "marital status": "maritalStatus",
      }[label];
      const isPreferredName = SAMS_CRM_SOURCE.labels[label] === "preferredGivenName";
      setField(fields, isPreferredName ? "preferredGivenName" : key, value);
    });

    // Funding "Status" is ambiguous between sponsor and self-funded state, so it
    // is left manual; the relative "Passport Expiry" summary is not a date.
    camporaPairFields(root.querySelector(".single_part_funding_info"), fields, {
      funding: "funding",
    });
    // A refusal Yes needs a matching UK record; the summary alone only proves an explicit No.
    camporaPairFields(root.querySelector(".single_part_visa_info"), fields, {
      "visa type": "visaType",
      "prev visa refusal": "hasVisaRefusal",
    });
    camporaPairFields(root.querySelector(".single_part_contact_info"), fields, {
      "contact no": "phone",
      email: "email",
    });
    camporaPairFields(root.querySelector(".single_part_emr_contact_info"), fields, {
      name: "emergencyName",
      contact: "emergencyPhone",
      email: "emergencyEmail",
      relation: "emergencyRelationship",
    });

    // The address block renders a label row and puts the value in the next row.
    // Keep the two address kinds separate. Do not split free text into invented components.
    const addressRows = camporaRows(root.querySelector(".single_part_address_info"));
    addressRows.forEach((row, index) => {
      if (!visible(row)) return;
      const label = normalizeLabel(row.querySelector(":scope > td")?.innerText);
      const key = { "present address": "location", "home address": "permanentAddress" }[label];
      if (!key) return;
      const value = addressRows[index + 1]?.querySelector(":scope > td")?.innerText;
      if (value) setField(fields, key, value);
    });
  }

  function readCamporaTable(table, section, fields) {
    if (section === "test score") {
      // The first saved test only, matching the shared test-score reader.
      readTestScoreTable(table, fields);
      return;
    }
    // Prior visas must not replace the current summary visaType. Referee contacts
    // and a refusal country now have exact portal consumers and remain section-scoped.
    const keys = SECTION_TABLE_KEYS[section];
    if (!keys || section === "visa history") return;
    const headers = Array.from(table.querySelectorAll("thead th")).map((cell) => normalizeLabel(cell.textContent));
    const rows = Array.from(table.querySelectorAll("tbody tr"))
      .filter((row) => visible(row) && row.querySelectorAll(":scope > td").length);
    if (!headers.length) {
      rows.forEach((row) => {
        const cells = Array.from(row.querySelectorAll(":scope > td"));
        if (cells.length < 2) return;
        addSectionField(fields, keys, cells[0].innerText, cells[1].innerText, section);
      });
      return;
    }
    readRecords(rows, (row, out) => {
      const cells = Array.from(row.querySelectorAll(":scope > td"));
      headers.forEach((header, index) => {
        if (section === "passport details" && header === "comments") return;
        const key = keys[header];
        const cell = cells[index];
        if (!key || !cell || !visible(cell)) return;
        if (section === "education history" && header === "institution") {
          const institution = Array.from(cell.querySelectorAll("strong")).find(visible);
          const badge = Array.from(cell.querySelectorAll(".label_badge_light, .label_badge_radius")).find(visible);
          setField(out, "institutionName", institution?.innerText || cell.innerText);
          setField(out, "degree", badge?.innerText);
        } else {
          setField(out, key, clean(cell.innerText));
        }
        if (header === "duration") {
          setDateRange(out, section, cell.innerText);
          // Campora saves an open-ended work record as "01 Jul 2024 - N/A".
          const open = String(cell.innerText).match(/^(\d{1,2} [A-Za-z]{3} \d{4})\s*-\s*N\/A$/i);
          const rangeKeys = RANGE_KEYS[section];
          if (open && rangeKeys) setField(out, rangeKeys[0], open[1]);
        }
      });
    }, fields);
  }

  // The section title is the nearest .main_title that precedes the table in
  // document order; its wrapper differs between Campora sections.
  function camporaSectionFor(table) {
    let title = "";
    table.ownerDocument.querySelectorAll(".main_title").forEach((candidate) => {
      if (candidate.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING) {
        title = candidate.textContent;
      }
    });
    return normalizeLabel(title);
  }

  function readCamporaSections(root, fields) {
    root.querySelectorAll("table.list_table").forEach((table) => {
      if (!visible(table)) return;
      const section = camporaSectionFor(table);
      if (section) readCamporaTable(table, section, fields);
    });
  }

  function readCamporaApplication(fields) {
    const app = document.getElementById("tabsApplication");
    if (!app) return;
    // The Application pane is server-rendered and may be hidden after staff open
    // the Profile tab, so read its cells from the DOM rather than by visibility.
    // Course Title sits in a second header row outside .enrollment_header, so
    // scan every cell in the pane and ignore labels the extension does not use.
    const cells = Array.from(app.querySelectorAll(".tbl-cell"));
    cells.forEach((cell) => {
      const label = normalizeLabel(cell.querySelector("small.text-muted")?.textContent);
      const value = clean(cell.querySelector("strong, b")?.textContent);
      if (!label || !value) return;
      if (label.startsWith("course title")) setField(fields, "preferredCourse", value);
      if (label === "start date") {
        setField(fields, "preferredIntake", value);
        const month = value.match(/^([A-Za-z]{3,9})\s+(\d{4})$/);
        if (month) {
          setField(fields, "preferredStartMonth", month[1]);
          setField(fields, "preferredStartYear", month[2]);
        }
      }
    });
    const university = cells.map((cell) => cell.querySelector(":scope > b")).find(Boolean);
    if (university) setField(fields, "preferredUniversity", university.textContent);
    const refLabel = Array.from(app.querySelectorAll("label"))
      .find((label) => normalizeLabel(label.textContent) === "campora ref");
    const refValue = clean(refLabel?.nextElementSibling?.textContent);
    if (refValue) setField(fields, "studentId", refValue);
  }

  // The visible Campora summary shows Home/Present Address as free text only,
  // but its read-only address edit fragment (the same same-origin GET pattern
  // the documents reader uses for sub-content fragments) carries the split
  // city, zip code and country for both kinds, prefilled. Reading that fragment
  // is a GET only: its form posts to an ajax-form endpoint and is never
  // submitted. The free-text textarea values in the fragment are not re-read
  // here; the summary above already set location/permanentAddress, and
  // setField's keep-the-first rule would leave them untouched either way.
  const CAMPORA_ADDRESS_KEYS_BY_NAME = {
    city: "city",
    zip_code_present: "postcode",
    nationality_present: "countryName",
    permanentcity: "permanentCity",
    zip_code_permanent: "permanentPostcode",
    nationality_permanent: "permanentCountry",
  };
  const CAMPORA_ADDRESS_KEYS_BY_LABEL = {
    "city (present)": "city",
    "zip code (present)": "postcode",
    "country (present)": "countryName",
    "city (permanent)": "permanentCity",
    "permanent city": "permanentCity",
    "zip code (permanent)": "permanentPostcode",
    "permanent zip code": "permanentPostcode",
    "country (permanent)": "permanentCountry",
    "permanent country": "permanentCountry",
  };
  // Every structured control the fragment was evidenced to carry. A fragment
  // missing any of them is not the shape this reader trusts, so the whole
  // structured pass is skipped and Copy keeps the free-text addresses.
  const CAMPORA_ADDRESS_MARKER_NAMES = Object.keys(CAMPORA_ADDRESS_KEYS_BY_NAME);

  async function readCamporaStructuredAddress(fields) {
    const lead = String(document.querySelector('input[name="lead_id"]')?.value || "");
    const apply = (location.pathname.match(/^\/applyuser\/show\/(\d{1,12})\/profile\/?$/) || [])[1] || "";
    if (!/^\d{1,12}$/.test(lead) || !apply) return;
    let controller = null;
    let timer = null;
    try {
      if (typeof AbortController !== "undefined") {
        controller = new AbortController();
        timer = setTimeout(() => controller.abort(), 8000);
      }
      const response = await fetch(
        `/applyuser/sub-content/apply_profile_address_info_edit?lead_id=${encodeURIComponent(lead)}&apply_id=${encodeURIComponent(apply)}`,
        {
          headers: { "X-Requested-With": "XMLHttpRequest", Accept: "text/html" },
          credentials: "same-origin",
          redirect: "error",
          ...(controller ? { signal: controller.signal } : {}),
        }
      );
      if (!response.ok) return;
      const html = await response.text();
      const fragment = new DOMParser().parseFromString(html, "text/html");
      const controls = Array.from(fragment.querySelectorAll("input, select, textarea"));
      const byName = new Map(controls.map((control) => [control.name || "", control]));
      if (!CAMPORA_ADDRESS_MARKER_NAMES.every((name) => byName.has(name))) return;
      controls.forEach((control) => {
        if (control.type === "hidden" || control.type === "password") return;
        let label = "";
        if (control.id) {
          const forLabel = fragment.querySelector(`label[for="${CSS.escape(control.id)}"]`);
          if (forLabel) label = labelTextWithoutControl(forLabel, control);
        }
        if (!label && control.labels?.[0]) label = labelTextWithoutControl(control.labels[0], control);
        if (!label) {
          const groupLabel = control.closest(".form-group")?.querySelector("label");
          if (groupLabel) label = labelTextWithoutControl(groupLabel, control);
        }
        const key = CAMPORA_ADDRESS_KEYS_BY_NAME[control.name]
          || CAMPORA_ADDRESS_KEYS_BY_LABEL[normalizeLabel(label)];
        if (!key) return;
        const value = control.tagName === "SELECT"
          ? controlValue(control) || control.options[control.selectedIndex]?.textContent || ""
          : control.value;
        setField(fields, key, value);
      });
    } catch {
      // Any failure (network, redirect to sign-in, wrong fragment shape)
      // degrades to the free-text summary addresses Copy already read.
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function readCamporaProfile() {
    const root = document.getElementById("crm_profile_div");
    if (!root) throw new Error("Open the Campora Profile tab, then try Copy again.");
    const loaded = () => Boolean(root.querySelector(".per_info_block"));
    // Re-clicking the tab is required even when the profile was loaded before:
    // the previous Copy restores the Application tab and leaves the populated
    // Profile pane hidden, where the visibility checks cannot read it.
    const ready = () => loaded() && visible(root);
    const fields = {};
    let previousTab = null;
    try {
      if (!ready()) {
        const trigger = document.querySelector(".load_profile_all_data");
        if (!trigger) throw new Error("Open the Campora Profile tab, then try Copy again.");
        previousTab = Array.from(document.querySelectorAll(".tabClick.active"))[0] || null;
        trigger.click();
        if (!await waitFor(ready, 12000)) {
          throw new Error("The Campora profile is still loading. Try Copy again.");
        }
        // The click re-shows the previous render first and replaces its sections with loaders a
        // few hundred ms later. That stale render looks ready and quiet, so wait for the loaders
        // to appear (or for a grace period when the page reuses its data) before trusting it.
        await waitFor(() => camporaLoading(root), 2500);
      }
      if (!await waitFor(() => camporaSectionsReady(root), 12000)) {
        throw new Error("The Campora profile sections are still loading. Try Copy again.");
      }
      if (!await waitForDomSettled(root, 5000, 500, 0)) {
        throw new Error("The Campora profile is still loading. Try Copy again.");
      }
      // A late reload can start inside the quiet window: wait for it too, then settle again.
      if (camporaLoading(root) || !camporaSectionsReady(root)) {
        if (!await waitFor(() => camporaSectionsReady(root), 12000) || !await waitForDomSettled(root, 5000, 500, 0)) {
          throw new Error("The Campora profile sections are still loading. Try Copy again.");
        }
      }
      reportProgress("contact and address");
      readCamporaSummary(root, fields);
      await readCamporaStructuredAddress(fields);
      reportProgress("education and other sections");
      readCamporaSections(root, fields);
      reportProgress("application details");
      readCamporaApplication(fields);
      filterCamporaFields(fields);
    } finally {
      if (previousTab) previousTab.click();
    }
    const id = (location.pathname.match(/\/show\/([^/?#]+)/) || [])[1] || "";
    return finalizeProfile(fields, id);
  }

  async function readProfile() {
    profileGuard();
    if (isCamporaProfile()) return readCamporaProfile();
    const fields = {};
    const applicationFields = {};
    const originalTab = activeTabName();
    const tracker = () => document.querySelector("#stages") || document.querySelector("li[class*='btn_collapse_']");

    // Applications stage panels: admission preference, social contacts and the
    // split address components that the Profile tab does not show. Read into a
    // separate map so the Profile tab can win on shared keys.
    const readApplications = async () => {
      reportProgress("applications");
      if (tabElement("Applications") && activeTabName() !== "applications") {
        await ensureTab("Applications");
      }
      // The tracker renders with the page. When it is absent, the visible
      // application form still carries admission preference and contact fields.
      await waitFor(tracker, 1500);
      await readExpandedSections(document, (panel, section) => {
        readListEntries(panel, applicationFields);
        collectFields(panel, applicationFields, section);
      });
      readVisibleForms(document, applicationFields);
    };

    // Older layouts without a tab strip are read in place. Forms get their own
    // section context; the page-wide pass covers non-form profile content only.
    const readInPlace = async () => {
      reportProgress("profile");
      await waitFor(tracker, 1500);
      await readExpandedSections(document, (panel, section) => {
        readListEntries(panel, fields, true);
        collectFields(panel, fields, section);
      });
      readVisibleForms(document, fields);
      // Non-form profile content outside the tab containers (legacy sidebars and
      // summaries) is read page-wide; containers below get their own section.
      collectFields(document, fields, "", { skipForms: true, skipContainers: true });
      // Read visible non-form containers with their own section context. This
      // keeps an Admission "Institute Name" from becoming the education institution.
      const containers = Array.from(document.querySelectorAll(".collapse_common, .tab_content_components")).filter(visible);
      containers.forEach((container) => {
        const section = normalizeLabel(container.querySelector(".main_title")?.textContent || "");
        collectFields(container, fields, section, { skipForms: true });
      });
    };

    try {
      if (tabElement("Profile")) {
        // Read Applications first: it fills in admission preference and contact
        // fields, and its stage tracker disappears once Profile opens. Profile is
        // read second so its values win on shared keys.
        if (tabElement("Applications")) await readApplications();

        const ready = await ensureTab("Profile", () => hasSectionTitle("personal information"));
        if (!ready) throw new Error("The CRM Profile tab did not open. Try Copy again.");
        await waitFor(() => hasSectionTitle("personal information"));
        // Prefer the MAIN-world section request state; fall back to the
        // overlay/mutation settle for cached data and layouts without it.
        if (profileRequestState().seen === 0) await waitFor(() => profileRequestState().seen > 0, 1000);
        if (profileRequestState().seen > 0) {
          const done = await waitFor(() => profileRequestState().pending === 0, 15000);
          if (!done) throw new Error("The CRM profile is still loading. Try Copy again.");
          await sleep(500);
          if (!await waitForDomSettled(tabContent(), 5000, 500, 0)) {
            throw new Error("The CRM profile is still loading. Try Copy again.");
          }
        } else {
          const settled = await waitForProfileReady(tabContent(), 15000);
          if (!settled) throw new Error("The CRM profile is still loading. Try Copy again.");
        }
        // Final gate: the overlay can outlive the request (fetch headers vs body).
        if (pickVisible(".waitMe")) {
          if (!await waitFor(() => !pickVisible(".waitMe"), 5000)) {
            throw new Error("The CRM profile is still loading. Try Copy again.");
          }
          await sleep(300);
          if (!await waitForDomSettled(tabContent(), 5000, 500, 0)) {
            throw new Error("The CRM profile is still loading. Try Copy again.");
          }
        }
        reportProgress("profile");
        readProfileTab(document, fields);
        // Test records merge as a unit: never borrow a score from a different test.
        const testIdentity = (value) => {
          const text = normalizeLabel(value);
          if (text.includes("ielts")) return "ielts";
          if (text.includes("pte")) return "pte";
          if (text.includes("toefl")) return "toefl";
          if (text.includes("gre")) return "gre";
          if (text.includes("gmat")) return "gmat";
          return text;
        };
        const TEST_KEYS = ["englishTestName", "testDate", "testExpiryDate",
          "overallScore", "listeningScore", "readingScore", "writingScore", "speakingScore"];
        const sameFamily = fields.englishTestName && applicationFields.englishTestName
          && testIdentity(fields.englishTestName) === testIdentity(applicationFields.englishTestName);
        const sameDate = fields.testDate && applicationFields.testDate
          && fields.testDate === applicationFields.testDate;
        const sameRecord = sameFamily && (!fields.testDate || !applicationFields.testDate || sameDate);
        if (fields.englishTestName && applicationFields.englishTestName && !sameRecord) {
          TEST_KEYS.forEach((key) => { delete applicationFields[key]; });
        }
        // Refusal details merge as a unit too: when Profile holds any refusal
        // detail, Applications must not backfill country/type/purpose/dates into it -
        // same-country views can still be different refusal records, and a
        // borrowed type must never make a Profile record look eligible.
        const REFUSAL_KEYS = ["visaRefusalCountry", "visaRefusalType", "visaRefusalPurpose", "visaRefusalDates", "visaRefusalStartDate", "visaRefusalEndDate", "refusalReason"];
        const refusalKeysAll = REFUSAL_KEYS.concat(REFUSAL_KEYS.map((key) => [key + "2", key + "3", key + "4", key + "5"]).flat());
        if (refusalKeysAll.some((key) => fields[key]) && refusalKeysAll.some((key) => applicationFields[key])) {
          refusalKeysAll.forEach((key) => { delete applicationFields[key]; });
        }
        // Profile wins on shared keys; Applications only fills the gaps.
        for (const [key, value] of Object.entries(applicationFields)) {
          if (!(key in fields)) fields[key] = value;
        }
      } else {
        await readInPlace();
      }
      readHeaderCards(document, fields);
    } finally {
      if (originalTab && originalTab !== activeTabName()) await ensureTab(originalTab);
    }

    return finalizeProfile(fields);
  }

  globalThis.SAMS_CRM_READER = { readProfile, labelFor, contextFor, addField };

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!message || message.action !== "copyCrmProfile") return;
    readProfile()
      .then((profile) => sendResponse({ profile }))
      .catch((error) => sendResponse({ error: error.message || String(error) }));
    return true;
  });
}
