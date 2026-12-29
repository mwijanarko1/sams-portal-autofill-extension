/* SAMS portal scan, match, format, and fill engine. */
if (!globalThis.SAMS_SYNONYMS) throw new Error("SAMS synonym config was not loaded.");
var STOPWORDS = globalThis.SAMS_SYNONYMS.STOPWORDS;
var SYNONYM_MAP = globalThis.SAMS_SYNONYMS.SYNONYM_MAP;
var AUTOCOMPLETE_KEY_MAP = globalThis.SAMS_SYNONYMS.AUTOCOMPLETE_KEY_MAP;
var AUTOCOMPLETE_PURPOSES = globalThis.SAMS_SYNONYMS.AUTOCOMPLETE_PURPOSES;
var GENERIC_FIELDS = globalThis.SAMS_SYNONYMS.GENERIC_FIELDS;
var GENERIC_BLOCKED = globalThis.SAMS_SYNONYMS.GENERIC_BLOCKED;
var GENERIC_NEVER_GUESS = globalThis.SAMS_SYNONYMS.GENERIC_NEVER_GUESS;
var GENERIC_OTHER_RECORD = globalThis.SAMS_SYNONYMS.GENERIC_OTHER_RECORD;
var GENERIC_DATE_GROUPS = globalThis.SAMS_SYNONYMS.GENERIC_DATE_GROUPS || {};
var GENERIC_EXTRA_SYNONYMS = globalThis.SAMS_SYNONYMS.GENERIC_EXTRA_SYNONYMS || {};
var GENERIC_SECTION_DATES = globalThis.SAMS_SYNONYMS.GENERIC_SECTION_DATES || {};
var GENERIC_DATE_FALLBACK = globalThis.SAMS_SYNONYMS.GENERIC_DATE_FALLBACK || {};
var GENERIC_THIRD_PARTY = globalThis.SAMS_SYNONYMS.GENERIC_THIRD_PARTY || [];
var GENERIC_SELECT_EQUIV = globalThis.SAMS_SYNONYMS.GENERIC_SELECT_EQUIV || {};
var COUNTRIES = globalThis.SAMS_SYNONYMS.COUNTRIES || [];
var EU_COUNTRIES = globalThis.SAMS_SYNONYMS.EU_COUNTRIES || [];
var GENERIC_SIGN_UP_WORDS = globalThis.SAMS_SYNONYMS.GENERIC_SIGN_UP_WORDS;
var GENERIC_NOT_SIGN_UP = globalThis.SAMS_SYNONYMS.GENERIC_NOT_SIGN_UP;

if (globalThis.__SAMS_PORTAL_AUTOFILL_LOADED__) {
  // The engine is already registered in this frame.
} else {
globalThis.__SAMS_PORTAL_AUTOFILL_LOADED__ = true;

var FORBIDDEN_CONTROL_TEXT = /\b(submit|pay|send|delete|confirm|declare|agree|next|save|continue)\b/i;
function portalMatchesHere(portal) {
  if (!(portal.origins || []).includes(location.origin)) return false;
  var pageOk = !(portal.pageMatchers || []).length || portal.pageMatchers.some(function (matcher) {
    return typeof matcher === "string" ? location.pathname.includes(matcher) : matcher.test(location.pathname);
  });
  if (!pageOk) return false;
  // Hash routes (SPA panels) count only where the portal declares hashMatchers. Portals
  // without the declaration match on the pathname alone, exactly as before.
  if (!(portal.hashMatchers || []).length) return true;
  return portal.hashMatchers.some(function (matcher) {
    return typeof matcher === "string" ? location.hash.includes(matcher) : matcher.test(location.hash);
  });
}

function resolveActivePortal() {
  return (globalThis.SAMS_PORTALS || []).find(portalMatchesHere) || null;
}

var ACTIVE_PORTAL = resolveActivePortal();
var MERGED_PORTAL_EXTRAS = Object.create(null);

function refreshActivePortal() {
  // A hash-routed SPA can change route without reloading this document, and the engine
  // loads once per document, so the active portal is re-resolved at scan/fill time from
  // the current pathname and hash. Pathname-only portals resolve to the same portal.
  ACTIVE_PORTAL = resolveActivePortal();
  if (ACTIVE_PORTAL && ACTIVE_PORTAL.extraSynonyms && !MERGED_PORTAL_EXTRAS[ACTIVE_PORTAL.id]) {
    MERGED_PORTAL_EXTRAS[ACTIVE_PORTAL.id] = true;
    Object.keys(ACTIVE_PORTAL.extraSynonyms).forEach(function (key) {
      SYNONYM_MAP[key] = (SYNONYM_MAP[key] || []).concat(ACTIVE_PORTAL.extraSynonyms[key]);
    });
  }
  return ACTIVE_PORTAL;
}

refreshActivePortal();

function portalOverrideKey(element) {
  if (!ACTIVE_PORTAL) return "";
  var scoped = modalScopeKey(element);
  if (scoped) return scoped;
  var overrides = ACTIVE_PORTAL.selectorOverrides || {};
  var keys = Object.keys(overrides);
  for (var i = 0; i < keys.length; i++) {
    var selectors = Array.isArray(overrides[keys[i]]) ? overrides[keys[i]] : [overrides[keys[i]]];
    for (var j = 0; j < selectors.length; j++) {
      try { if (element.matches(selectors[j])) return keys[i]; } catch (error) { /* invalid selector */ }
    }
  }
  return "";
}

/**
 * The complete value of the control a label names, read only from a verified pairing:
 * when `controlSelector` is given it must name exactly one control in this document and
 * only that control counts (a missing, duplicate or blank control returns ""); otherwise
 * only explicit pairings count (a label's own associated control, or the PeopleSoft
 * `win9div<X>lbl` container naming control `<X>`). Neighbouring-row and neighbouring-cell
 * guesses never count. When several explicit pairings name different values the result
 * is ambiguous and returns "". Callers compare the result as a complete normalized
 * value, and callers that pass a verified selector also prove the modal scope first
 * (the scope probe for modal kinds, a gated modal control for the institution gate).
 */
function labelledValueText(labelText, controlSelector) {
  var wanted = plainWords(labelText);
  if (!wanted && !controlSelector) return "";
  function controlText(el) {
    if (!el) return "";
    if (el.tagName === "SELECT") {
      var opt = el.options[el.selectedIndex];
      return opt ? (opt.text || opt.value || "").trim() : "";
    }
    if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") return String(el.value || "").trim();
    return (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim();
  }
  if (controlSelector) {
    var verified = [];
    try { verified = Array.prototype.slice.call(document.querySelectorAll(controlSelector)); } catch (error) { return ""; }
    if (verified.length !== 1) return "";
    return controlText(verified[0]);
  }
  var labels = [];
  try {
    Array.prototype.slice.call(document.querySelectorAll("label, span, div, td, th, p")).forEach(function (el) {
      if (plainWords((el.innerText || el.textContent || "")) === wanted) labels.push(el);
    });
  } catch (error) { return ""; }
  var values = [];
  labels.forEach(function (el) {
    var control = el.control || null;
    var htmlFor = el.getAttribute && el.getAttribute("for");
    if (!control && htmlFor) {
      try { control = document.getElementById(htmlFor); } catch (error) { /* invalid id */ }
    }
    var own = controlText(control);
    if (own) values.push(own);
    var node = el;
    for (var depth = 0; depth < 4 && node; depth++) {
      var pair = String(node.id || "").match(/^win9div(.+)lbl$/i);
      if (pair) {
        var paired = null;
        try { paired = document.getElementById(pair[1]); } catch (error) { /* invalid id */ }
        var pairedText = controlText(paired);
        if (pairedText && pairedText !== own) values.push(pairedText);
      }
      node = node.parentElement;
    }
  });
  var distinct = [];
  values.forEach(function (value) {
    var plain = plainWords(value);
    if (plain && distinct.indexOf(plain) < 0) distinct.push(plain);
  });
  if (distinct.length !== 1) return "";
  return values.filter(function (value) { return plainWords(value) === distinct[0]; })[0] || "";
}

/**
 * A portal modal whose own kind control names its kind ("Address Type" with value
 * "Home", "Email Type" with value "Personal"). The scope's `contains` selector says
 * this document is that modal, its `kindLabel` names the label, and its `kinds` map
 * kind names to selectorOverrides-shaped maps. The kind is read from that label's own
 * control and compared as a complete normalized value; a kind with no map, a value
 * that is not exactly a declared kind, or a control in a scoped modal that the active
 * kind does not map, returns the manual sentinel so no label matching can fill it.
 * Only portals that declare modalKindScopes are affected.
 */
function modalScopeKey(element) {
  var scopes = ACTIVE_PORTAL && ACTIVE_PORTAL.modalKindScopes;
  if (!scopes || !element || !element.ownerDocument) return "";
  for (var i = 0; i < scopes.length; i++) {
    var scope = scopes[i];
    var probe = null;
    try { probe = document.querySelector(scope.contains); } catch (error) { /* invalid selector */ }
    if (!probe) continue;
    var kindName = "";
    if ((scope.kindRadios || []).length) {
      // The kind is the staff-checked radio of the popup itself (for example a
      // Permanent/Mailing address kind choice). Only a single checked radio naming a
      // declared kind counts; no check, or checks naming two kinds, leaves it manual.
      var checkedKinds = [];
      scope.kindRadios.forEach(function (radio) {
        var el = null;
        try { el = document.querySelector(radio.selector); } catch (error) { /* invalid selector */ }
        if (el && el.checked && checkedKinds.indexOf(radio.kind) < 0) checkedKinds.push(radio.kind);
      });
      if (checkedKinds.length === 1 && Object.prototype.hasOwnProperty.call(scope.kinds || {}, checkedKinds[0])) {
        kindName = checkedKinds[0];
      }
    } else {
      var kindText = plainWords(labelledValueText(scope.kindLabel || "", scope.kindControl || ""));
      Object.keys(scope.kinds || {}).forEach(function (name) {
        if (plainWords(name) === kindText) kindName = name;
      });
    }
    if (!kindName) {
      // The modal is present but its kind control is unreadable or its complete value is
      // not a declared kind. Fill nothing in it: guessing the kind could put
      // one kind's values into another kind's form.
      var anyKindMaps = Object.keys(scope.kinds || {}).map(function (name) { return scope.kinds[name]; });
      for (var m = 0; m < anyKindMaps.length; m++) {
        var mKeys = Object.keys(anyKindMaps[m] || {});
        for (var n = 0; n < mKeys.length; n++) {
          var mSels = Array.isArray(anyKindMaps[m][mKeys[n]]) ? anyKindMaps[m][mKeys[n]] : [anyKindMaps[m][mKeys[n]]];
          for (var p = 0; p < mSels.length; p++) {
            var scopedHit = false;
            try { scopedHit = element.matches(mSels[p]); } catch (error) { /* invalid selector */ }
            if (scopedHit) return "__manual_scope__";
          }
        }
      }
      try { if (element.matches(scope.contains)) return "__manual_scope__"; } catch (error) { /* invalid selector */ }
      continue;
    }
    var kindMap = scope.kinds[kindName] || null;
    var inScope = false;
    try { inScope = element.matches(scope.contains); } catch (error) { /* invalid selector */ }
    var maps = kindMap ? [kindMap] : [];
    var allMaps = Object.keys(scope.kinds || {}).map(function (name) { return scope.kinds[name]; });
    if (kindMap) {
      var keys = Object.keys(kindMap);
      for (var k = 0; k < keys.length; k++) {
        var selectors = Array.isArray(kindMap[keys[k]]) ? kindMap[keys[k]] : [kindMap[keys[k]]];
        for (var j = 0; j < selectors.length; j++) {
          try { if (element.matches(selectors[j])) return keys[k]; } catch (error) { /* invalid selector */ }
        }
      }
    }
    if (!inScope) {
      for (var a = 0; a < allMaps.length && !inScope; a++) {
        var allKeys = Object.keys(allMaps[a] || {});
        for (var b = 0; b < allKeys.length && !inScope; b++) {
          var sels = Array.isArray(allMaps[a][allKeys[b]]) ? allMaps[a][allKeys[b]] : [allMaps[a][allKeys[b]]];
          for (var c = 0; c < sels.length; c++) {
            try { inScope = element.matches(sels[c]); } catch (error) { /* invalid selector */ }
            if (inScope) break;
          }
        }
      }
    }
    if (inScope) return "__manual_scope__";
  }
  return "";
}

function portalBlocks(element) {
  if (!ACTIVE_PORTAL) return false;
  // A page a blocklist selector is present on (for example a login page sharing the mapped
  // pathname) stays manual as a whole. Only portals that declare blockedWhenPresent opt in.
  var whenPresent = ACTIVE_PORTAL.blockedWhenPresent || [];
  for (var w = 0; w < whenPresent.length; w++) {
    var present = false;
    try { present = !!document.querySelector(whenPresent[w]); } catch (error) { /* invalid selector */ }
    if (present) return true;
  }
  return (ACTIVE_PORTAL.blockedControls || []).some(function (selector) {
    try { return element.matches(selector) || !!element.closest(selector); } catch (error) { return false; }
  });
}

/**
 * The one dropdown-item shape that may be clicked as an option even though an anchor
 * would normally fail the link guard: an inert anchor item (no href, or only an empty,
 * fragment or javascript:void href) inside the menu of a widget the active portal
 * declares in `customDropdowns`, proven by that widget holding a declared hidden input.
 * Any other anchor, button, submit control, role=button control, or item nested inside
 * one of those keeps the shared guard in safeClick. Ancestors above the item are also
 * checked here, so the exception never waives the guard for a nested item.
 */
function isDeclaredDropdownOption(target) {
  if (!target || !ACTIVE_PORTAL || !(ACTIVE_PORTAL.customDropdowns || []).length) return false;
  if (!target.classList || !target.classList.contains("item")) return false;
  var tag = target.tagName || "";
  if (tag === "BUTTON" || tag === "INPUT") return false;
  if (target.getAttribute && target.getAttribute("role") === "button") return false;
  var menu = target.closest && target.closest(".menu");
  if (!menu) return false;
  var widget = menu.closest && menu.closest(".dropdown, .ui.dropdown");
  if (!widget) return false;
  var declared = (ACTIVE_PORTAL.customDropdowns || []).some(function (spec) {
    try { return Boolean(spec.hidden && widget.querySelector(spec.hidden)); } catch (error) { return false; }
  });
  if (!declared) return false;
  if (tag === "A") {
    if (target.hasAttribute && target.hasAttribute("formaction")) return false;
    if (target.getAttribute && target.getAttribute("onclick")) return false;
    var href = target.getAttribute ? target.getAttribute("href") : null;
    if (href !== null) {
      var inert = String(href).trim().toLowerCase();
      if (inert !== "" && inert !== "#" && inert !== "javascript:void(0)" && inert !== "javascript:void(0);") return false;
    }
  } else if (tag !== "DIV" && tag !== "LI" && tag !== "SPAN") return false;
  var ancestor = target.parentElement;
  while (ancestor) {
    if (ancestor.matches && ancestor.matches("button, a, [role='button']")) return false;
    ancestor = ancestor.parentElement;
  }
  return true;
}

function safeClick(target, kind) {
  if (!target || FORBIDDEN_CONTROL_TEXT.test([
    target.textContent,
    target.getAttribute && target.getAttribute("aria-label"),
    target.getAttribute && target.getAttribute("title"),
  ].filter(Boolean).join(" "))) return false;
  var declaredOption = kind === "option" && isDeclaredDropdownOption(target);
  if (target.closest && target.closest("button, a, [role='button']") && !declaredOption) return false;
  if (portalBlocks(target)) return false;
  if (kind === "radio" && !(target.matches && target.matches('input[type="radio"]'))) return false;
  if (kind === "option" && !declaredOption && !(target.matches && target.matches("[role='option'], lightning-base-combobox-item, .slds-listbox__option"))) return false;
  // A verified dropdown option anchor with an empty or fragment href can still
  // navigate on click(). Prevent only the default action for this click, so the
  // widget handler still runs and no navigation or reload can follow.
  if (declaredOption && (target.tagName || "") === "A") {
    var optionHref = target.getAttribute ? String(target.getAttribute("href") || "").trim().toLowerCase() : "";
    if (optionHref === "" || optionHref === "#") {
      var preventNav = function (event) { event.preventDefault(); };
      target.addEventListener("click", preventNav, true);
      try { target.click(); } finally { target.removeEventListener("click", preventNav, true); }
      return true;
    }
  }
  target.click();
  return true;
}

// ─── Helpers ────────────────────────────────────────────────────────────

/**
 * Normalize a string for comparison: lowercase, collapse whitespace/dashes/underscores.
 * @param {string} str
 * @returns {string}
 */
function normalize(str) {
  return String(str)
    .toLowerCase()
    .replace(/[\s_-]+/g, " ")
    .trim();
}

/**
 * Truncate a string for display.
 * @param {string} str
 * @param {number} maxLen
 * @returns {string}
 */
function truncate(str, maxLen) {
  return str.length > maxLen ? str.slice(0, maxLen) + "\u2026" : str;
}

/**
 * Escape HTML special characters for safe display.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/**
 * Extract a meaningful terminal (last) token from a dotted/bracketed path.
 * E.g. "student[firstName]" → "firstName", "user.name" → "name", "input_123" → "input_123".
 * @param {string} str
 * @returns {string}
 */
function getTerminalToken(str) {
  if (!str) return "";
  // Split on common separators and path delimiters
  const parts = String(str).split(/[.\[\]_\-/\\:]+/).filter(Boolean);
  // Return the last part that isn't purely numeric
  for (let i = parts.length - 1; i >= 0; i--) {
    if (!/^\d+$/.test(parts[i]) && parts[i].length >= 2) {
      return parts[i].toLowerCase().trim();
    }
  }
  return parts.length > 0 ? parts[parts.length - 1].toLowerCase().trim() : "";
}

/** @type {Record<string, string[]>} */
var SYNONYM_CACHE = Object.create(null);
/** @type {Record<string, {synonyms:string[], synWords:Set<string>}>} */
var SYNONYM_META_CACHE = Object.create(null);

/**
 * Get all synonym strings (including the key itself) for a CRM field key,
 * normalized for comparison. Cached after first call.
 * @param {string} key
 * @returns {string[]}
 */
function getSynonyms(key) {
  if (SYNONYM_CACHE[key]) return SYNONYM_CACHE[key];
  var extras = SYNONYM_MAP[key] || [];
  var result = [key].concat(extras).map(normalize);
  SYNONYM_CACHE[key] = result;
  return result;
}

/**
 * Precomputed synonym list + word set for scoring. Cached per CRM key.
 * @param {string} key
 * @returns {{synonyms:string[], synWords:Set<string>}}
 */
function getSynonymMeta(key) {
  if (SYNONYM_META_CACHE[key]) return SYNONYM_META_CACHE[key];
  var synonyms = getSynonyms(key);
  var synWords = new Set();
  for (var t = 0; t < synonyms.length; t++) {
    var parts = synonyms[t].split(/\s+/);
    for (var p = 0; p < parts.length; p++) {
      if (parts[p].length > 2 && !STOPWORDS.has(parts[p])) synWords.add(parts[p]);
    }
  }
  var meta = { synonyms: synonyms, synWords: synWords };
  SYNONYM_META_CACHE[key] = meta;
  return meta;
}

/** Warm synonym caches for all known CRM keys (once). */
function warmSynonymCaches() {
  var keys = Object.keys(SYNONYM_MAP);
  for (var i = 0; i < keys.length; i++) getSynonymMeta(keys[i]);
}

/**
 * Build a stable CSS selector path for an element. Stops at the first
 * element with an id (since ids are unique within a page).
 * @param {Element} el
 * @returns {string}
 */
function getSelectorPath(el) {
  const parts = [];
  let current = el;
  while (current && current !== document.body && current !== document.documentElement) {
    let selector = current.tagName.toLowerCase();
    if (current.id) {
      selector = "#" + CSS.escape(current.id);
      parts.unshift(selector);
      break;
    }
    if (current.className && typeof current.className === "string") {
      const classes = current.className.trim().split(/\s+/).filter(Boolean);
      if (classes.length > 0) {
        selector += "." + classes.map(function (c) { return CSS.escape(c); }).join(".");
      }
    }
    // Add nth-of-type for positional uniqueness among same-tag siblings
    var parent = current.parentElement;
    if (parent) {
      var sameTag = Array.from(parent.children).filter(function (s) {
        return s.tagName === current.tagName;
      });
      if (sameTag.length > 1) {
        var index = sameTag.indexOf(current) + 1;
        selector += ":nth-of-type(" + index + ")";
      }
    }
    parts.unshift(selector);
    current = current.parentElement;
  }
  return parts.join(" > ");
}

/**
 * Check if an element is visible and enabled.
 * @param {Element} el
 * @returns {boolean}
 */
/**
 * True when a control sits inside a panel the active portal declares fillable
 * (`allowedContainers`, opt-in per portal). Portals without the declaration are
 * unaffected; a declared portal never fills outside its allowed panels, so those
 * panels stay manual whole even when the page reuses a mapped control id there.
 */
function insideAllowedContainer(el) {
  var containers = ACTIVE_PORTAL && ACTIVE_PORTAL.allowedContainers;
  if (!containers || !containers.length) return true;
  if (!el || !el.closest) return false;
  return containers.some(function (selector) {
    try { return Boolean(el.closest(selector)); } catch (error) { return false; }
  });
}

function isFillable(el) {
  if (el.disabled || el.isConnected === false) return false;
  if (el.readOnly) {
    // A readonly datepicker box a portal declares fillable (its verified text-date
    // boxes only) may still be written by script; every other readonly control stays
    // excluded exactly as before. Portals declare fillableReadonlySelectors.
    var readonlyOk = Boolean(ACTIVE_PORTAL && (ACTIVE_PORTAL.fillableReadonlySelectors || []).some(function (selector) {
      try { return el.matches(selector); } catch (error) { return false; }
    }));
    if (!readonlyOk) return false;
  }
  if (el.getAttribute && (el.getAttribute("aria-disabled") === "true" || el.getAttribute("aria-readonly") === "true")) return false;
  try {
    if (el.closest && el.closest("[inert]")) return false;
    if (el.matches && el.matches(":disabled")) return false;
  } catch (error) { /* non-DOM element */ }
  if (portalBlocks(el)) return false;
  if (!insideAllowedContainer(el)) return false;
  // Chosen's own filter box is part of the widget; the select it fronts is the control.
  if (!ACTIVE_PORTAL && el.closest && el.closest(".chosen-container")) return false;

  var rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return !ACTIVE_PORTAL && !!shownChosenContainer(el);

  var style = window.getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden") return !ACTIVE_PORTAL && !!shownChosenContainer(el);

  return true;
}

/** The visible Chosen widget that fronts a hidden select, or null. */
function shownChosenContainer(el) {
  if (!el || el.tagName !== "SELECT") return null;
  var next = el.nextElementSibling;
  var box = next && next.classList && next.classList.contains("chosen-container") ? next : null;
  if (!box) return null;
  var rect = box.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && window.getComputedStyle(box).display !== "none" ? box : null;
}

/** Ask a Chosen widget to redraw from its select, so the visible box shows the new choice. */
function refreshChosenWidget(el) {
  if (el && el.tagName === "SELECT" && el.nextElementSibling && el.nextElementSibling.classList &&
      el.nextElementSibling.classList.contains("chosen-container")) {
    el.dispatchEvent(new Event("chosen:updated", { bubbles: true }));
  }
}

// ─── Label detection ────────────────────────────────────────────────────

/**
 * Get the best human-readable label for a form element.
 * Uses multiple strategies in priority order, never mutating the DOM.
 * Strict mode returns only text the page associates with this control.
 *
 * @param {Element} el
 * @param {boolean} [strict]
 * @returns {string}
 */
function getLabelForElement(el, strict) {
  // 1. aria-label
  var ariaLabel = el.getAttribute("aria-label");
  if (ariaLabel && ariaLabel.trim()) return ariaLabel.trim();

  // 2. aria-labelledby (support multiple ids)
  var labelledby = el.getAttribute("aria-labelledby");
  if (labelledby) {
    var ids = labelledby.split(/\s+/);
    var texts = [];
    for (var i = 0; i < ids.length; i++) {
      var ref = document.getElementById(ids[i]);
      if (ref) {
        var t = ref.textContent.trim();
        if (t) texts.push(t);
      }
    }
    if (texts.length > 0) return texts.join(" ");
  }

  // 3. label[for="elId"]
  if (el.id) {
    var labelEl = document.querySelector("label[for=\"" + CSS.escape(el.id) + "\"]");
    if (labelEl) {
      var text = labelEl.textContent.trim();
      if (text) return text;
    }
  }

  // 4. Wrapping <label> ancestor (without mutating DOM)
  var parent = el.parentElement;
  while (parent) {
    if (parent.tagName === "LABEL") {
      // Collect label text while excluding the input's own contribution
      var labelText = extractLabelTextExcludingChild(parent, el);
      if (labelText) return labelText;
    }
    parent = parent.parentElement;
  }

  // 5. Nearest preceding label element (sibling or nearby)
  var prevLabel = strict ? "" : findNearestPrecedingLabel(el);
  if (prevLabel) return prevLabel;

  // 6. placeholder
  var placeholder = el.getAttribute("placeholder");
  if (placeholder && placeholder.trim()) return placeholder.trim();

  // 7. title attribute
  var title = el.getAttribute("title");
  if (title && title.trim()) return title.trim();

  // 8. name or id as fallback
  return strict ? "" : el.name || el.id || "";
}

/**
 * Extract text from a label element, excluding the text contributed by a child element.
 * Does NOT mutate the DOM (does not clone or remove children).
 * @param {Element} labelEl - the <label> element
 * @param {Element} childEl - the child to exclude (usually the input/select/textarea)
 * @returns {string}
 */
function extractLabelTextExcludingChild(labelEl, childEl) {
  var parts = [];
  for (var i = 0; i < labelEl.childNodes.length; i++) {
    var node = labelEl.childNodes[i];
    if (node.nodeType === Node.TEXT_NODE) {
      var t = node.textContent.trim();
      if (t) parts.push(t);
    } else if (node.nodeType === Node.ELEMENT_NODE && !node.contains(childEl) && node !== childEl) {
      var t = node.textContent.trim();
      if (t) parts.push(t);
    }
  }
  return parts.join(" ").trim();
}

/**
 * Find the nearest preceding <label> element in the DOM that could be
 * associated with the given element.
 * Checks:
 *   - Previous element sibling
 *   - Previous sibling's contained <label>
 *   - Closest ancestor's previous sibling <label>
 * @param {Element} el
 * @returns {string|null}
 */
function findNearestPrecedingLabel(el) {
  // Check previous sibling
  var prev = el.previousElementSibling;
  if (prev) {
    if (prev.tagName === "LABEL") {
      var t = prev.textContent.trim();
      if (t) return t;
    }
    // Check if previous sibling contains a label
    var innerLabel = prev.querySelector("label");
    if (innerLabel) {
      var t = innerLabel.textContent.trim();
      if (t) return t;
    }
  }

  // Walk up and look for a parent's previous sibling with a label
  var walk = el.parentElement;
  while (walk && walk !== document.body) {
    var psib = walk.previousElementSibling;
    if (psib) {
      if (psib.tagName === "LABEL") {
        var t = psib.textContent.trim();
        if (t) return t;
      }
      // Maybe the previous sibling has a label inside
      var inner = psib.querySelector("label");
      if (inner) {
        var t = inner.textContent.trim();
        if (t) return t;
      }
      // Maybe the previous sibling itself is a heading that acts as label
      if (/^H[1-6]$/.test(psib.tagName)) {
        var t = psib.textContent.trim();
        if (t) return t;
      }
    }
    walk = walk.parentElement;
  }

  return null;
}

/**
 * Get the text content of aria-describedby references.
 * @param {Element} el
 * @returns {string}
 */
function getAriaDescribedbyText(el) {
  var describedby = el.getAttribute("aria-describedby");
  if (!describedby) return "";
  var ids = describedby.split(/\s+/);
  var texts = [];
  for (var i = 0; i < ids.length; i++) {
    var ref = document.getElementById(ids[i]);
    if (ref) {
      var t = ref.textContent.trim();
      if (t) texts.push(t);
    }
  }
  return texts.join(" ");
}

/**
 * Find the text of the closest fieldset legend ancestor.
 * @param {Element} el
 * @returns {string}
 */
function getClosestFieldsetLegend(el) {
  var parent = el.parentElement;
  while (parent) {
    if (parent.tagName === "FIELDSET") {
      var legend = parent.querySelector("legend");
      if (legend) {
        var t = legend.textContent.trim();
        return t || "";
      }
      return "";
    }
    parent = parent.parentElement;
  }
  return "";
}

/**
 * Find the text of the nearest preceding heading (h1-h6).
 * @param {Element} el
 * @returns {string}
 */
function getNearestHeading(el) {
  // Walk up the tree (including Lightning shadow hosts), checking previous siblings.
  var current = el;
  var steps = 0;
  while (current && steps < 30) {
    steps++;
    var prev = current.previousElementSibling;
    if (prev) {
      var headings = prev.querySelectorAll ? prev.querySelectorAll("h1, h2, h3, h4, h5, h6, legend, .slds-section__title, .slds-form-element__legend") : [];
      if (headings && headings.length > 0) {
        return headings[headings.length - 1].textContent.trim();
      }
      if (prev.tagName && (/^H[1-6]$/.test(prev.tagName) || prev.tagName === "LEGEND")) {
        return prev.textContent.trim();
      }
      // Salesforce section titles often use spans/divs with strong text
      var t = (prev.textContent || "").trim();
      if (
        t &&
        t.length < 80 &&
        /academic history|employment history|english language|your details|education|qualification|nominated contact|new nominated|emergency contact/i.test(t)
      ) {
        return t;
      }
    }
    var parent = current.parentElement;
    if (parent) {
      var parentPrev = parent.previousElementSibling;
      if (parentPrev) {
        var headings2 = parentPrev.querySelectorAll
          ? parentPrev.querySelectorAll("h1, h2, h3, h4, h5, h6, legend")
          : [];
        if (headings2 && headings2.length > 0) {
          return headings2[headings2.length - 1].textContent.trim();
        }
        if (parentPrev.tagName && /^H[1-6]$/.test(parentPrev.tagName)) {
          return parentPrev.textContent.trim();
        }
        var t2 = (parentPrev.textContent || "").trim();
        if (
          t2 &&
          t2.length < 80 &&
          /academic history|employment history|english language|nominated contact|new nominated|emergency contact/i.test(t2)
        ) {
          return t2;
        }
      }
    }
    // Climb out of open shadow roots
    try {
      var root = current.getRootNode && current.getRootNode();
      if (root && root.host) {
        current = root.host;
        continue;
      }
    } catch (e) { /* ignore */ }
    current = parent;
  }
  return "";
}

/**
 * Get nearby text snippets from siblings and container for context.
 * Collects short text nodes from the parent and grandparent.
 * @param {Element} el
 * @returns {string}
 */
function getNearbyText(el) {
  var snippets = [];
  var parent = el.parentElement;
  if (!parent) return "";

  // From the parent, collect text from non-label element siblings
  var children = parent.children;
  for (var i = 0; i < children.length; i++) {
    var child = children[i];
    if (child === el || child.tagName === "LABEL" || child.contains(el)) continue;
    var t = child.textContent.trim();
    if (t && t.length > 3 && t.length < 200) {
      snippets.push(t);
    }
  }

  // From the grandparent, look for descriptive text
  var grandparent = parent.parentElement;
  if (grandparent && snippets.length < 3) {
    var gpChildren = grandparent.children;
    for (var j = 0; j < gpChildren.length; j++) {
      var gpChild = gpChildren[j];
      if (gpChild === parent || gpChild.contains(parent)) continue;
      var t = gpChild.textContent.trim();
      if (t && t.length > 3 && t.length < 200) {
        snippets.push(t);
      }
    }
  }

  return snippets.join(" | ").slice(0, 300);
}

// ─── Form field scanning ────────────────────────────────────────────────

/**
 * CSS selectors for fillable form fields.
 * Includes radio for Ulster QA Yes/No + Fee Payment Method groups.
 * Excludes hidden, password, submit, button, reset, file, image,
 * checkbox, color, and range inputs.
 */
const FIELD_SELECTORS = [
  "input:not([type=hidden]):not([type=password]):not([type=submit])" +
  ":not([type=button]):not([type=reset]):not([type=file])" +
  ":not([type=image]):not([type=checkbox])" +
  ":not([type=color]):not([type=range])",
  "select",
  "textarea",
].join(", ");

/**
 * Open or closed shadow root (Chrome extension API).
 * Ulster QA / Salesforce Flow uses closed LWC shadow for picklists.
 * @param {Element} el
 * @returns {ShadowRoot|null}
 */
function getAccessibleShadowRoot(el) {
  if (!el) return null;
  try {
    if (el.shadowRoot) return el.shadowRoot;
  } catch (e0) { /* ignore */ }
  try {
    if (typeof chrome !== "undefined" && chrome.dom && typeof chrome.dom.openOrClosedShadowRoot === "function") {
      return chrome.dom.openOrClosedShadowRoot(el) || null;
    }
  } catch (e1) { /* ignore */ }
  return null;
}

/**
 * Query selector across open + closed shadow roots (Salesforce Lightning / LWC).
 * Closed roots require chrome.dom.openOrClosedShadowRoot (extension-only).
 * @param {string} selector
 * @param {Document|ShadowRoot|Element} [root]
 * @returns {Element[]}
 */
function querySelectorAllDeep(selector, root) {
  var out = [];
  var seen = typeof WeakSet !== "undefined" ? new WeakSet() : null;

  function walk(node, depth) {
    if (!node || depth > 24) return;
    try {
      if (node.querySelectorAll) {
        var matches = node.querySelectorAll(selector);
        for (var i = 0; i < matches.length; i++) {
          var el = matches[i];
          if (seen) {
            if (seen.has(el)) continue;
            seen.add(el);
          }
          out.push(el);
        }
      }
      var all = node.querySelectorAll ? node.querySelectorAll("*") : [];
      for (var j = 0; j < all.length; j++) {
        var child = all[j];
        var sr = getAccessibleShadowRoot(child);
        if (sr) walk(sr, depth + 1);
      }
    } catch (e) {
    // Cross-origin or inaccessible, skip
    }
  }

  walk(root || document, 0);
  return out;
}

/**
 * Label heuristics for Lightning Web Components (Salesforce Experience Cloud).
 * Walks out of shadow roots via .host when needed.
 * @param {Element} el
 * @returns {string}
 */
function getLightningLabel(el) {
  // 1. Standard strategies already cover aria/label[for]/placeholder
  // 2. Climb composed path: lightning-input / lightning-combobox often holds the label
  var node = el;
  for (var depth = 0; depth < 8 && node; depth++) {
    var host = null;
    try {
      var root = node.getRootNode && node.getRootNode();
      if (root && root.host) host = root.host;
    } catch (e) { /* ignore */ }

    var candidates = [node, host].filter(Boolean);
    for (var c = 0; c < candidates.length; c++) {
      var cand = candidates[c];
      var tag = (cand.tagName || "").toLowerCase();
      if (tag.indexOf("lightning-") === 0 || tag.indexOf("c-") === 0 || tag.indexOf("runtime_") === 0) {
        var lab =
          cand.getAttribute("label") ||
          cand.getAttribute("data-label") ||
          cand.getAttribute("field-label") ||
          cand.getAttribute("aria-label") ||
          "";
        if (lab && lab.trim() && lab.trim().toLowerCase() !== "select an option") {
          return lab.trim();
        }
        // label in host shadow
        try {
          if (cand.shadowRoot) {
            var labEl = cand.shadowRoot.querySelector(
              "label, .slds-form-element__label, legend, .slds-form-element__legend"
            );
            if (labEl) {
              var t = (labEl.textContent || "").replace(/\*/g, "").trim();
              if (t && t.toLowerCase() !== "select an option") return t;
            }
          }
        } catch (e2) { /* ignore */ }
      }
      // name attribute on host often matches Salesforce API name
      if (cand.getAttribute && cand.getAttribute("name") && !el.name) {
        // prefer human label; fall through
      }
    }

    if (host) node = host;
    else node = node.parentElement;
  }
  return "";
}

/**
 * Scan the document for fillable form fields.
 * Returns an array of rich field descriptors with full metadata.
 * Pierces open shadow DOM (required for Salesforce Lightning portals).
 *
 * @returns {Array<{element:Element, name:string, id:string, label:string, type:string, tagName:string, selector:string, autocomplete:string, title:string, required:boolean, placeholder:string, currentValue:string, hasValue:boolean, fieldsetLegend:string, nearestHeading:string, nearbyText:string, ariaDescribedby:string, options:Array<{value:string,text:string}>|null, visible:boolean, enabled:boolean}>}
 */
function scanFormFields(opts) {
  refreshActivePortal();
  var lean = !!(opts && (opts.lean || opts.mode === "lean"));
  var fillMode = true;
  if (opts && opts.mode === "full") fillMode = false;
  if (lean) fillMode = false;

  var results = [];
  var elements = querySelectorAllDeep(FIELD_SELECTORS);

  for (var i = 0; i < elements.length; i++) {
    var el = elements[i];
    if (!isFillable(el)) continue;

    var tagName = el.tagName.toLowerCase();
    var type = el.getAttribute("type") || tagName;
    var name = el.name || "";
    // Salesforce host name often more useful than generated id
    if (!name) {
      try {
        var root = el.getRootNode && el.getRootNode();
        if (root && root.host && root.host.getAttribute) {
          name = root.host.getAttribute("name") || root.host.getAttribute("data-field") || "";
        }
      } catch (e) { /* ignore */ }
    }
    var id = el.id || "";
    var currentVal = el.value || "";
    var autocomplete = el.getAttribute("autocomplete") || "";
    var required = el.hasAttribute("required") || el.getAttribute("aria-required") === "true";
    // Radios always have a value attribute; "filled" means checked in the group
    var hasValue = false;
    if (type === "radio") {
      hasValue = !!el.checked;
      if (!hasValue && name) {
        try {
          var grp = document.getElementsByName(name);
          for (var gi = 0; gi < grp.length; gi++) {
            if (grp[gi].type === "radio" && grp[gi].checked) {
              hasValue = true;
              break;
            }
          }
        } catch (eG) { /* ignore */ }
      }
    } else {
      hasValue = !!(currentVal && String(currentVal).trim());
    }

    var label = getLabelForElement(el);
    if (!label || label === id || label === name) {
      var lit = getLightningLabel(el);
      if (lit) label = lit;
    }
    // Prefer aria-label on Ulster radios ("Self Funding") when generic
    if (type === "radio") {
      var aria = el.getAttribute("aria-label");
      if (aria && aria.trim()) label = aria.trim();
      // Ulster Relationship radios: Parent / Guardian / … on parent node
      if (!aria || !aria.trim()) {
        try {
          var rParent = el.parentElement;
          if (rParent && rParent.innerText) {
            var rLab = rParent.innerText.replace(/\s+/g, " ").trim();
            if (rLab && rLab.length < 40) label = rLab;
          }
        } catch (eR) { /* ignore */ }
      }
    }

    var nominatedContext = isInsideNominatedModal(el);
    var overrideCrmKey = portalOverrideKey(el);

    // Lean auto-scan: identity only (no expensive context walks / selector paths)
    if (lean) {
      results.push({
        element: el,
        name: name,
        id: id,
        label: label,
        type: type,
        tagName: tagName,
        autocomplete: autocomplete,
        currentValue: currentVal,
        hasValue: hasValue,
        nominatedContext: nominatedContext,
        overrideCrmKey: overrideCrmKey,
        visible: true,
        enabled: true,
      });
      continue;
    }

    // Select options only in full mode (autofill reads live el.options)
    var options = null;
    if (!fillMode && tagName === "select") {
      options = [];
      for (var j = 0; j < el.options.length; j++) {
        var o = el.options[j];
        options.push({ value: o.value, text: o.text });
      }
    }

    var descriptor = {
      element: el,
      name: name,
      id: id,
      label: label,
      type: type,
      tagName: tagName,
      selector: fillMode ? "" : getSelectorPath(el),
      autocomplete: autocomplete,
      title: el.getAttribute("title") || "",
      placeholder: el.getAttribute("placeholder") || "",
      required: required,
      currentValue: currentVal,
      hasValue: hasValue,
      fieldsetLegend: getClosestFieldsetLegend(el),
      nearestHeading: getNearestHeading(el),
      nominatedContext: nominatedContext,
      overrideCrmKey: overrideCrmKey,
      nearbyText: fillMode ? "" : getNearbyText(el),
      ariaDescribedby: fillMode ? "" : getAriaDescribedbyText(el),
      options: options,
      visible: true,
      enabled: true,
    };

    results.push(descriptor);
  }

  return results;
}

/**
 * Precompute match metadata once per scanned field.
 * Avoids repeated sectionFromDom walks inside the K×D scoring loop.
 * @param {Array} fields
 */
function precomputeFieldMatchMeta(fields) {
  for (var i = 0; i < fields.length; i++) {
    var f = fields[i];
    f._identifier = getFieldIdentifier(f);
    f._terminalToken = getTerminalToken(f.name);
    f._sectionKind = getSectionKind(f);
  }
}

/**
 * Get all unique identifier strings for a field descriptor.
 * Uses field-specific tokens (name, id, label). Section context is applied
 * separately via sectionKindBoost (academic vs employment).
 * @param {{name:string, id:string, label:string}} field
 * @returns {string}
 */
function getFieldIdentifier(field) {
  // Include section legend/heading so Ulster radios (aria-label Yes/No) still
  // match via group name + "Have You Previously…" legend text.
  // nominatedContext is set during scan for Ulster NEW NOMINATED CONTACT modal.
  return [
    field.name,
    field.id,
    field.label,
    field.fieldsetLegend,
    field.nearestHeading,
    field.nominatedContext ? "nominated contact" : "",
  ].filter(Boolean).join(" ");
}

/**
 * True if element sits in Ulster QA "NEW NOMINATED CONTACT" / emergency Add New modal.
 * Bare labels (*Phone, *Email, *First Name) need this so they don't map to applicant fields.
 * @param {Element} el
 * @returns {boolean}
 */
function isInsideNominatedModal(el) {
  if (!el) return false;
  var node = el;
  for (var i = 0; i < 22 && node; i++) {
    // API name markers on self or Lightning host
    var nm = (node.name || (node.getAttribute && node.getAttribute("name")) || "").toString();
    if (/new_contact_|new_text_contact|new_relationship_to_you|new_u18_date|special_instructions/i.test(nm)) {
      return true;
    }
    try {
      var root = node.getRootNode && node.getRootNode();
      if (root && root.host) {
        var host = root.host;
        var hn = host.getAttribute("name") || host.getAttribute("label") || "";
        if (/new_contact_|new_text_contact|new_relationship|new_u18|special_instructions/i.test(hn)) {
          return true;
        }
  // Bounded text window, modal panel, not whole body
        var hostText = "";
        try {
          hostText = (host.innerText || "").slice(0, 2200);
        } catch (eT) { /* ignore */ }
        if (
          hostText.length > 40 &&
          hostText.length < 2200 &&
          /NEW NOMINATED CONTACT/i.test(hostText) &&
          /Relationship To You/i.test(hostText)
        ) {
          return true;
        }
        node = host;
        continue;
      }
    } catch (e1) { /* ignore */ }

    if (node !== document.body && node !== document.documentElement) {
      var slice = "";
      try {
        slice = (node.innerText || "").slice(0, 2200);
      } catch (e2) { /* ignore */ }
      if (
        slice.length > 40 &&
        slice.length < 2200 &&
        /NEW NOMINATED CONTACT/i.test(slice) &&
        /Relationship To You/i.test(slice)
      ) {
        return true;
      }
    }
    node = node.parentElement;
  }
  return false;
}

/** CRM keys that belong to academic / education history sections. */
const ACADEMIC_CRM_KEYS = new Set([
  "institutionName", "degree", "major", "studyDates", "startDate", "endDate",
  "graduationYear", "gpa", "previousEducation", "qualificationLevel",
  "qualificationType", "grade", "awardStatus", "studyCountry",
  "studyStartYear", "studyEndYear",
  "englishFirstLanguage", "otherEnglishLanguageExperience",
  "highestQualification", "hasUniversityDegree",
]);

/** CRM keys that belong to employment / work history sections. */
const EMPLOYMENT_CRM_KEYS = new Set([
  "cvCurrentJobTitle", "cvCurrentEmployer", "cvEmploymentStatus",
  "cvYearsExperience", "cvWorkStartDate", "cvWorkEndDate",
  "employerName", "jobTitle", "employmentCountry", "presentEmployment",
  "hasTwoYearsWorkExperience", "cvWorkLocation", "cvJobDescription",
  "occupation", "mainResponsibilities",
  "employerContactName", "employerContactEmail", "employerContactPhone",
]);

/**
 * Infer whether a field sits under Academic or Employment history.
 * Critical for Sunderland where both sections use "Organisation" and
 * "Month Year From/To".
 * @param {{label?:string,name?:string,id?:string,fieldsetLegend?:string,nearestHeading?:string,nearbyText?:string}} field
 * @returns {"academic"|"employment"|""}
 */
/**
 * Walk composed tree (including shadow hosts) looking for Academic/Employment section titles.
 * @param {Element} el
 * @returns {"academic"|"employment"|""}
 */
function sectionFromDom(el) {
  if (!el) return "";
  var node = el;
  for (var depth = 0; depth < 25 && node; depth++) {
    try {
      var probe = node;
      while (probe) {
        var prev = probe.previousElementSibling;
        while (prev) {
          var t = (prev.textContent || "").replace(/\s+/g, " ").trim().slice(0, 240);
          if (/employment history/i.test(t)) return "employment";
          if (/academic history/i.test(t)) return "academic";
          if (/english language skills/i.test(t)) return "academic";
          prev = prev.previousElementSibling;
        }
        // Also scan parent text lightly (section wrappers)
        if (probe.className && /section|history|employment|academic/i.test(String(probe.className))) {
          var pt = (probe.textContent || "").slice(0, 120);
          if (/^[\s\S]{0,40}employment history/i.test(pt)) return "employment";
          if (/^[\s\S]{0,40}academic history/i.test(pt)) return "academic";
        }
        var root = probe.getRootNode && probe.getRootNode();
        if (root && root.host) probe = root.host;
        else probe = probe.parentElement;
      }
    } catch (e) { /* ignore */ }
    try {
      var r = node.getRootNode && node.getRootNode();
      if (r && r.host) node = r.host;
      else node = node.parentElement;
    } catch (e2) {
      node = node.parentElement;
    }
  }
  return "";
}

function getSectionKind(field) {
  var lab = normalize([field.label, field.name, field.id].filter(Boolean).join(" "));
  var type = normalize(field.type || "");
  // Strong label/name signals first
  if (/jobtitle|job title|present employment|present__c|employer|employment country/.test(lab)) {
    return "employment";
  }
  if (/qualification|program title|programme title|award status|\bgrade\b|studied|academic|education level/.test(lab)) {
    return "academic";
  }
  if (/otherenglish|english first language|english language/.test(lab)) {
    return "academic";
  }
  // Sunderland: Academic Organisation = search combobox; Employment Organisation = text Organisation__c
  if (/^organisation$|^organization$|organisation__c|organization__c/.test(lab)) {
    if (/organisation__c|organization__c/.test(lab)) return "employment";
    if (type === "search") return "academic";
    if (type === "text") return "employment";
  }

  // Live DOM section titles (Academic history / Employment history)
  if (field.element) {
    var fromDom = sectionFromDom(field.element);
    if (fromDom) return fromDom;
  }

  var ctx = normalize(
    [field.fieldsetLegend, field.nearestHeading, field.nearbyText].filter(Boolean).join(" ")
  );
  var hasEmp = /employment history|work history|professional experience|job history|employer/.test(ctx);
  var hasAca = /academic history|education history|higher education|qualification/.test(ctx);
      // "Academic and professional background" is the page stage, prefer more specific
  if (hasEmp && !/academic history/.test(ctx)) return "employment";
  if (hasAca && /academic history|education history|higher education/.test(ctx)) return "academic";
  if (hasEmp) return "employment";
  if (hasAca) return "academic";
  return "";
}

/**
 * Section-aware score adjustment so education keys don't win on employment
 * "Organisation" and vice versa.
 * @param {string} crmKey
 * @param {"academic"|"employment"|""} section
 * @param {number} score
 * @returns {number}
 */
function applySectionBoost(crmKey, section, score) {
  if (!section || score <= 0) return score;
  var isAca = ACADEMIC_CRM_KEYS.has(crmKey);
  var isEmp = EMPLOYMENT_CRM_KEYS.has(crmKey);
  if (section === "academic") {
    if (isEmp && !isAca) return Math.floor(score * 0.25);
    if (isAca) return score + 25;
  }
  if (section === "employment") {
    if (isAca && !isEmp) return Math.floor(score * 0.25);
    if (isEmp) return score + 25;
  }
  // Ambiguous "organisation"/"month year from" with no section: prefer label-specific keys only
  return score;
}

// ─── Matching and scoring ───────────────────────────────────────────────

/**
 * Score how well a field identifier matches a CRM key.
 * Returns an integer; higher = better match.
 *
 * Scoring components:
 *   1. Base synonym score (0-100): exact match, prefix/suffix, contains, etc.
 *   2. Word overlap score (0-30): proportion of meaningful field words in synonyms
 *   3. Autocomplete boost (0 or 65): autocomplete attribute maps to this CRM key
 *   4. Terminal token boost (0 or 50): last meaningful path segment matches a synonym
 *   5. Section boost/penalty (academic vs employment)
 *
 * Threshold for filling is 50 (checked in autofillPage).
 *
 * @param {string} crmKey
 * @param {string} fieldId - the combined identifier (name + " " + id + " " + label)
 * @param {string} [autocompleteValue] - the field's autocomplete attribute
 * @param {string} [terminalToken] - the field name's terminal path token
 * @param {"academic"|"employment"|""} [sectionKind]
 * @returns {number}
 */
function matchScore(crmKey, fieldId, autocompleteValue, terminalToken, sectionKind) {
  // Prevent the shared-only key from claiming legal given-name fields in heuristic scoring.
  if (crmKey === "preferredGivenName") return 0;
  // A portal may name keys that label matching must never claim there (for example
  // deliberately unmapped education fields on UCB). Scoped to portals declaring them.
  if (ACTIVE_PORTAL && (ACTIVE_PORTAL.labelBlockedKeys || []).indexOf(crmKey) >= 0) return 0;
  var nField = normalize(fieldId);

  // ── Reject empty or near-empty identifiers ───────────────────────
  if (!nField || nField.length < 3) {
    return 0;
  }

  // ── Salutation "title" vs employment "Job Title" ─────────────────
  // CRM key `title` is Mr/Mrs only. Never map it to Job Title / jobtitle__c.
  if (crmKey === "title") {
    if (/\bjob\b|\bposition\b|\brole\b|jobtitle|job_title|program title|programme title|course title|subject/.test(nField)) {
      return 0;
    }
  }

  // ── Other English Language Experience (Sunderland OtherEnglishLanguageExperience__c)
  // Exclusive: only the dedicated CRM key may claim this field.
  // Blocks nationality (autocomplete "language"), work experience, IELTS scores, etc.
  var isOtherEnglishField =
    /otherenglishlanguageexperience/.test(nField.replace(/\s+/g, "")) ||
    /\bother english language (experience|evidence)\b/.test(nField);
  if (isOtherEnglishField && crmKey !== "otherEnglishLanguageExperience") {
    return 0;
  }
  // Do not put Other-English free text into the Yes/No first-language combobox
  if (crmKey === "otherEnglishLanguageExperience") {
    if (/\bis english your first language\b|\benglish first language\b|\bfirst language\b/.test(nField) &&
        !isOtherEnglishField) {
      return 0;
    }
  }
  // Nationality must not match English-language fields (autocomplete "language" trap)
  if (crmKey === "nationality" && /\benglish\b|\blanguage experience\b|\blanguage skills\b/.test(nField)) {
    return 0;
  }

  // ── Funding: main combobox vs "Other funding source" free-text ─────
  // Live Sunderland: "How are you intending to fund this programme?" → Self-Funding
  // "Other funding source" (Otherfundingsource__c) only when type is Other.
  // Ulster QA: radio group label "Fee Payment Method" → Self Funding / Sponsorship
  var isOtherFundingField =
    /otherfundingsource/.test(nField.replace(/\s+/g, "")) ||
    /\bother funding source\b|\bother source of funding\b/.test(nField);
  var isMainFundingField =
    !isOtherFundingField &&
    (/\bhow are you intending to fund\b/.test(nField) ||
      /\bfee payment method\b/.test(nField) ||
      (/\bfund(ing)?\b/.test(nField) && /\b(programme|program|tuition|intend)\b/.test(nField)) ||
      nField === "funding" ||
      nField === "funding source");
  if (isOtherFundingField && crmKey !== "otherFundingSource") {
    return 0; // never dump Self-Funding into Other funding source text
  }
  if (isMainFundingField && crmKey !== "funding") {
    return 0; // preferredCourse must not claim funding via bare "programme"
  }
  if (crmKey === "funding" && isOtherFundingField) {
    return 0;
  }
  if (crmKey === "preferredCourse" && /\bfund\b/.test(nField)) {
    return 0;
  }

  // ── Ulster QA exclusive locks (apply.qahighereducation.com, 2026-07-31) ──
  // Nominated / Emergency Add New modal context (API names + section titles).
  // nField is already normalize()'d (underscores → spaces).
  var isNominatedContext =
    /\bnominated\b|\bnew nominated\b|\bemergency contact\b|\brelationship to you\b|\bnew contact first name\b|\bnew contact last name\b|\bnew text contact email\b|\bnew relationship to you\b|\bnew u18 date of birth\b|\bspecial instructions\b|\bphone country dialing code\b|\bphone country dialling code\b|\bcountry dialing code\b/.test(
      nField
    );
  // Main contact phone country code (not modal "dialing code")
  var isPhoneCountryCodeField =
    !isNominatedContext &&
    (/\b(phone|mobile|telephone)\s+country\s+code\b/.test(nField) ||
      nField === "phone country code" ||
      nField === "mobile country code");
  var isEmergencyDialingCodeField =
    /\bphone country dialing code\b|\bphone country dialling code\b|\bcountry dialing code\b|\bcountry dialling code\b|\bemergency phone country\b|\bnominated phone country\b/.test(
      nField
    ) ||
    (isNominatedContext &&
      /\b(phone|mobile|telephone)\b/.test(nField) &&
      /\b(country|dialing|dialling|code)\b/.test(nField));
  if (isPhoneCountryCodeField && crmKey !== "phoneCountryCode") {
    return 0; // phone number must not fill country-code lookup
  }
  if (crmKey === "phoneCountryCode" && !isPhoneCountryCodeField) {
    return 0;
  }
  if (isEmergencyDialingCodeField && crmKey !== "emergencyPhoneCountryCode") {
    return 0;
  }
  if (crmKey === "emergencyPhoneCountryCode" && !isEmergencyDialingCodeField) {
    return 0;
  }
  // National phone/mobile number (not country code, not emergency/nominated modal)
  var isUlsterPhoneNumberField =
    !isPhoneCountryCodeField &&
    !isEmergencyDialingCodeField &&
    !isNominatedContext &&
    !/\bemergency\b|\bnext of kin\b|\bnominated\b/.test(nField) &&
    (nField === "phone" ||
      nField === "mobile" ||
      /^(phone|mobile|telephone)$/.test(nField) ||
      (/\b(phone|mobile|telephone)\b/.test(nField) && !/\bcountry\b|\bcode\b|\bdialing\b|\bdialling\b/.test(nField)));
  var isEmergencyPhoneField =
    !isEmergencyDialingCodeField &&
    (/\bemergency (phone|telephone|mobile)\b|\bnominated (phone|telephone|mobile)\b|\bnext of kin (phone|telephone)\b/.test(
      nField
    ) ||
      (isNominatedContext &&
        (nField === "phone" ||
          /^(phone|mobile|telephone)$/.test(nField) ||
          (/\b(phone|mobile|telephone)\b/.test(nField) &&
            !/\bcountry\b|\bcode\b|\bdialing\b|\bdialling\b|\bemail\b/.test(nField)))));
  if (crmKey === "phone" && (isPhoneCountryCodeField || isEmergencyDialingCodeField || isEmergencyPhoneField || isNominatedContext)) {
    return 0;
  }
  if (crmKey === "emergencyPhone" && !isEmergencyPhoneField) {
    return 0;
  }
  if (isEmergencyPhoneField && crmKey !== "emergencyPhone") {
    return 0;
  }
  // Nominated First / Last name, must not steal applicant givenName/familyName
  var isEmergencyFirstNameField =
    /\bnew contact first name\b|\bemergency first name\b|\bnominated first name\b|\bcontact first name\b/.test(nField) ||
    (isNominatedContext && /\bfirst name\b/.test(nField));
  var isEmergencyLastNameField =
    /\bnew contact last name\b|\bemergency last name\b|\bnominated last name\b|\bcontact last name\b/.test(nField) ||
    (isNominatedContext && /\blast name\b|\bsurname\b/.test(nField));
  if (isEmergencyFirstNameField && crmKey !== "emergencyFirstName") return 0;
  if (crmKey === "emergencyFirstName" && !isEmergencyFirstNameField) return 0;
  if (isEmergencyLastNameField && crmKey !== "emergencyLastName") return 0;
  if (crmKey === "emergencyLastName" && !isEmergencyLastNameField) return 0;
  // Nominated email
  var isEmergencyEmailField =
    /\bnew text contact email\b|\bemergency email\b|\bnominated (contact )?email\b|\bnext of kin email\b/.test(nField) ||
    (isNominatedContext && /\bemail\b/.test(nField));
  if (isEmergencyEmailField && crmKey !== "emergencyEmail") return 0;
  if (crmKey === "emergencyEmail" && !isEmergencyEmailField) return 0;
  if (crmKey === "email" && (isEmergencyEmailField || isNominatedContext)) return 0;
  // Relationship radios
  var isEmergencyRelationshipField =
    /\brelationship to you\b|\bnew relationship to you\b|\bemergency relationship\b|\bnominated relationship\b|\brelationship to applicant\b/.test(
      nField
    ) ||
    (isNominatedContext && /\brelationship\b/.test(nField));
  if (isEmergencyRelationshipField && crmKey !== "emergencyRelationship") return 0;
  if (crmKey === "emergencyRelationship" && !isEmergencyRelationshipField) return 0;
  // Emergency DOB (not applicant DOB)
  var isEmergencyDobField =
    /\bnew u18 date of birth\b|\bemergency date of birth\b|\bnominated date of birth\b|\bcontact date of birth\b/.test(
      nField
    ) ||
    (isNominatedContext && /\b(date of birth|dob|birth date)\b/.test(nField));
  if (isEmergencyDobField && crmKey !== "emergencyDateOfBirth") return 0;
  if (crmKey === "emergencyDateOfBirth" && !isEmergencyDobField) return 0;
  if (crmKey === "dateOfBirth" && isEmergencyDobField) return 0;
  // Special instructions (optional free text on modal)
  var isSpecialInstructionsField = /\bspecial instructions\b|\bspecial_instructions\b/.test(nField);
  if (isSpecialInstructionsField && crmKey !== "emergencySpecialInstructions") return 0;
  if (crmKey === "emergencySpecialInstructions" && !isSpecialInstructionsField) return 0;
    // Sex Identifier (Ulster), exclusive to gender
  if (/\bsex identifier\b|\bsex_identifier\b/.test(nField) && crmKey !== "gender") {
    return 0;
  }
  // Ethnicity exclusive
  if (/\bethnicity\b|\bethnic (origin|background|group)\b/.test(nField) && crmKey !== "ethnicity") {
    return 0;
  }
  // Dependants exclusive
  if (/\bdependants?\b/.test(nField) && crmKey !== "dependants") {
    return 0;
  }
  // Current Domicile exclusive (not nationality, not country of residence alone)
  if (/\b(current\s+)?domicile\b/.test(nField) && crmKey !== "currentDomicile") {
    return 0;
  }
  // Previously applied (Ulster long radio label)
  if (/\bpreviously applied\b|\benrolled onto a course with ulster\b|\bqahe partner\b/.test(nField) &&
      crmKey !== "previouslyApplied") {
    return 0;
  }
  // Previously known by other name
  if (/\bknown by any other name\b|\bprevious(ly)? name\b|\bformer name\b/.test(nField) &&
      crmKey !== "previousName") {
    return 0;
  }
  // Personal statement free text
  if (/\bpersonal statement\b|\bstatement of purpose\b/.test(nField) &&
      crmKey !== "personalStatement" && crmKey !== "cvProfessionalSummary") {
    return 0;
  }
  // Ulster QA: passport field is often labelled "Document Number" (not "Passport Number")
  var isDocumentNumberField =
    /\bdocument number\b|\bdocument no\b|\bdocument #\b|\bpassport document number\b|\bidentity document number\b/.test(
      nField
    );
  if (isDocumentNumberField && crmKey !== "passportNumber") {
    return 0;
  }
  // Ulster NEW EMPLOYMENT HISTORY modal
  var isOccupationField =
    /\bemployment occupation\b|\boccupation\b/.test(nField) &&
    !/\bmain responsib|\bjob description\b/.test(nField);
  if (isOccupationField && crmKey !== "occupation" && crmKey !== "cvCurrentJobTitle" && crmKey !== "jobTitle") {
    return 0;
  }
  // Prefer dedicated occupation key over generic job title when label is Occupation
  if (isOccupationField && (crmKey === "cvCurrentJobTitle" || crmKey === "jobTitle")) {
      // allow as fallback only if occupation key not stronger, scored below with lower lock
  }
  var isMainResponsibilitiesField =
    /\bmain responsibilit|\bkey responsibilit|\bmain duties\b|\bjob responsibilit/.test(nField);
  if (isMainResponsibilitiesField && crmKey !== "mainResponsibilities") {
    return 0;
  }
  if (crmKey === "mainResponsibilities" && !isMainResponsibilitiesField) {
    return 0;
  }
  var isJobDescriptionField =
    /\bmy job description\b|\bjob description\b|\brole description\b/.test(nField) &&
    !isMainResponsibilitiesField;
  if (isJobDescriptionField && crmKey !== "cvJobDescription") {
    return 0;
  }
  if (crmKey === "cvJobDescription" && !isJobDescriptionField) {
    return 0;
  }
  // Company Name vs Employer's Name (person)
  var isCompanyNameField =
    /\bcompany name\b|\bnew company name\b|\bnew_company_name\b/.test(nField);
  var isEmployerContactNameField =
    /\bemployer'?s? name\b|\bnew employer\b|\bemployer contact name\b/.test(nField) &&
    !/\bcompany\b|\bemail\b|\bphone\b/.test(nField);
  if (isCompanyNameField && crmKey !== "cvCurrentEmployer" && crmKey !== "employerName") {
    return 0;
  }
  if (isEmployerContactNameField && crmKey !== "employerContactName") {
    return 0;
  }
  if (crmKey === "employerContactName" && !isEmployerContactNameField) {
    return 0;
  }
  // Don't dump applicant email/phone into employer contact fields
  if (/\bemployer'?s? email\b|\bemployer email\b/.test(nField) && crmKey !== "employerContactEmail") {
    return 0;
  }
  if (/\bemployer'?s? phone\b|\bemployer phone\b/.test(nField) && crmKey !== "employerContactPhone") {
    return 0;
  }
  if (crmKey === "email" && /\bemployer/.test(nField)) return 0;
  if (crmKey === "phone" && /\bemployer/.test(nField)) return 0;
  // Counsellor contact details are not the applicant's
  if ((crmKey === "email" || crmKey === "phone") && /\bcounsel+or\b/.test(nField)) return 0;

  // Ulster NEW EDUCATION HISTORY: Start Year / End Year / Country
  var isStudyStartYearField =
    /\bstart year\b|\bstudy start year\b|\beducation start year\b|\bpickist start year\b|\bpicklist start year\b/.test(
      nField
    );
  var isStudyEndYearField =
    /\bend year\b|\bstudy end year\b|\beducation end year\b|\bpredicted end year\b|\bpicklist end year\b/.test(
      nField
    );
  if (isStudyStartYearField && crmKey !== "studyStartYear" && crmKey !== "startDate") {
    return 0;
  }
  if (isStudyEndYearField && crmKey !== "studyEndYear" && crmKey !== "endDate" && crmKey !== "graduationYear") {
    return 0;
  }
  if (crmKey === "studyStartYear" && !isStudyStartYearField) return 0;
  if (crmKey === "studyEndYear" && !isStudyEndYearField) return 0;
  // Don't put graduation year into Start Year
  if (crmKey === "graduationYear" && isStudyStartYearField) return 0;
  // Education Country (select), exclusive to studyCountry when in education modal
  var isEducationCountryField =
    (/\bpicklist country\b|\beducation country\b|\bcountry of study\b|\bcountry you studied\b|\bstudy country\b/.test(nField) ||
      (/\bcountry\b/.test(nField) &&
        /\beducation|qualification|institution|start year|end year|results\b/.test(nField))) &&
    !/\bemployment\b|\bemployer\b|\bphone country\b|\bmobile country\b|\bdialing\b|\bdialling\b|\bnationality\b|\bdomicile\b/.test(
      nField
    );
  // Bare "Country" on education form: name picklist_Country
  if (/\bpicklist_?country\b|\bpicklist country\b/.test(nField)) {
    isEducationCountryField = true;
  }
  if (isEducationCountryField && crmKey !== "studyCountry") {
    return 0;
  }
  // Education Institution combobox
  var isEducationInstitutionField =
    /\beducation institution\b|\bname of (school|university|institution)\b/.test(nField);
  if (isEducationInstitutionField && crmKey !== "institutionName") {
    return 0;
  }
  // Results radios (Completed / In Progress)
  var isEducationResultsField =
    /\bresults\b|\bpicklist results\b|\baward status\b|\bcompletion status\b/.test(nField) &&
    !/\btest\b|\bexam score\b/.test(nField);
  if (isEducationResultsField && /\bresults\b/.test(nField) && crmKey !== "awardStatus") {
    // bare "results" only for awardStatus
    if (crmKey !== "awardStatus") return 0;
  }

  var synMeta = getSynonymMeta(crmKey);
  var synonyms = synMeta.synonyms;
  var baseScore = 0;

    // Salutation: exact "Title" label (no bare "title" synonym, removed to protect Job Title)
  if (crmKey === "title" && (nField === "title" || /^title\b/.test(nField))) {
    baseScore = Math.max(baseScore, 100);
  }
  // Exact Sunderland Other English field → lock score
  if (crmKey === "otherEnglishLanguageExperience" && isOtherEnglishField) {
    baseScore = Math.max(baseScore, 100);
  }
  // Main funding combobox → lock score for funding key
  if (crmKey === "funding" && isMainFundingField) {
    baseScore = Math.max(baseScore, 100);
  }
  // Ulster QA locks
  if (crmKey === "phoneCountryCode" && isPhoneCountryCodeField) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "phone" && isUlsterPhoneNumberField) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "emergencyPhoneCountryCode" && isEmergencyDialingCodeField) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "emergencyPhone" && isEmergencyPhoneField) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "emergencyFirstName" && isEmergencyFirstNameField) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "emergencyLastName" && isEmergencyLastNameField) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "emergencyEmail" && isEmergencyEmailField) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "emergencyRelationship" && isEmergencyRelationshipField) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "emergencyDateOfBirth" && isEmergencyDobField) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "emergencySpecialInstructions" && isSpecialInstructionsField) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "gender" && /\bsex identifier\b|\bsex_identifier\b/.test(nField)) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "ethnicity" && /\bethnicity\b/.test(nField)) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "dependants" && /\bdependants?\b/.test(nField)) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "currentDomicile" && /\bdomicile\b/.test(nField)) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "previouslyApplied" && /\bpreviously applied\b|\bqahe partner\b/.test(nField)) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "previousName" && /\bknown by any other name\b|\bprevious(ly)? name\b/.test(nField)) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "passportNumber" && isDocumentNumberField) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "occupation" && isOccupationField) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "mainResponsibilities" && isMainResponsibilitiesField) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "cvJobDescription" && isJobDescriptionField) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "employerContactName" && isEmployerContactNameField) {
    baseScore = Math.max(baseScore, 100);
  }
  // Prefer occupation key over job title when both could match Employment Occupation
  if ((crmKey === "cvCurrentJobTitle" || crmKey === "jobTitle") && isOccupationField) {
    baseScore = Math.max(baseScore, 70);
  }
  if (crmKey === "studyStartYear" && isStudyStartYearField) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "studyEndYear" && isStudyEndYearField) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "startDate" && isStudyStartYearField) {
    baseScore = Math.max(baseScore, 80);
  }
  if ((crmKey === "endDate" || crmKey === "graduationYear") && isStudyEndYearField) {
    baseScore = Math.max(baseScore, 80);
  }
  if (crmKey === "studyCountry" && isEducationCountryField) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "institutionName" && isEducationInstitutionField) {
    baseScore = Math.max(baseScore, 100);
  }
  if (crmKey === "awardStatus" && isEducationResultsField) {
    baseScore = Math.max(baseScore, 100);
  }

  // ── 1. Base synonym scoring ──────────────────────────────────────
  for (var s = 0; s < synonyms.length; s++) {
    var syn = synonyms[s];
    if (!syn || syn.length < 2) continue;

    // Exact match is strongest, but still subject to section boost/penalty
    // (e.g. "Organisation" maps to both university and employer).
    if (nField === syn) {
      baseScore = Math.max(baseScore, 100);
      continue;
    }

    // Word-boundary-aware check using \b regex
    var escaped = syn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var wordBoundaryRe = new RegExp('\\b' + escaped + '\\b', 'i');
    var hasWordBoundary = wordBoundaryRe.test(nField);

    // starts-with or ends-with as a whole word
    if (hasWordBoundary && (nField.startsWith(syn + " ") || nField.endsWith(" " + syn))) {
      baseScore = Math.max(baseScore, 85);
    }
  // Word-boundaried contains (but not start/end, already scored above)
    else if (hasWordBoundary) {
      baseScore = Math.max(baseScore, 65);
    }

  // Bare substring contains, lowered well below threshold; only helps combined signals.
    // Short synonyms (<=4 chars) skip bare substring entirely to avoid false positives.
    if (syn.length > 4 && nField.includes(syn)) {
      baseScore = Math.max(baseScore, 35);
    }

    // Synonym contains the field identifier as a whole word (checked with word boundary)
    if (nField.length >= 4) {
      var escapedField = nField.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var fieldBoundaryRe = new RegExp('\\b' + escapedField + '\\b', 'i');
      if (fieldBoundaryRe.test(syn)) {
        baseScore = Math.max(baseScore, 40);
      }
    }
  }

  // ── 2. Word-overlap scoring (uses cached syn word set) ───────────
  var fieldWords = nField.split(/\s+/).filter(function (w) {
    return w.length > 2 && !STOPWORDS.has(w);
  });
  var synWords = synMeta.synWords;

  if (fieldWords.length > 0 && synWords.size > 0) {
    var matchCount = 0;
    for (var f = 0; f < fieldWords.length; f++) {
      if (synWords.has(fieldWords[f])) matchCount++;
    }
    if (matchCount > 0) {
      var proportion = matchCount / fieldWords.length;
      if (proportion >= 0.3) {
        baseScore = Math.max(baseScore, Math.min(30, Math.round(proportion * 30)));
      }
    }
  }

  // ── 3. Autocomplete boost ────────────────────────────────────────
  var autoScore = 0;
  if (autocompleteValue) {
    var normAuto = normalize(autocompleteValue);
    var mappedKey = AUTOCOMPLETE_KEY_MAP[normAuto];
    if (mappedKey === crmKey) {
      autoScore = 65;
    }
    // Also check: autocomplete value itself might be in the synonym set
    if (autoScore === 0) {
      for (var a = 0; a < synonyms.length; a++) {
        if (synonyms[a].includes(normAuto) || normAuto === synonyms[a]) {
          autoScore = Math.max(autoScore, 40);
          break;
        }
      }
    }
  }

  // ── 4. Terminal token boost ──────────────────────────────────────
  var terminalScore = 0;
  if (terminalToken) {
    var normToken = normalize(terminalToken);
    if (normToken.length >= 3) {
      for (var tk = 0; tk < synonyms.length; tk++) {
        var syn = synonyms[tk];
        if (normToken === syn) {
          terminalScore = 50;
          break;
        }
        if (syn.includes(normToken) || normToken.includes(syn)) {
          terminalScore = Math.max(terminalScore, 30);
        }
      }
    }
  }

  var total = baseScore + autoScore + terminalScore;
  return applySectionBoost(crmKey, sectionKind || "", total);
}

// ─── Filling ────────────────────────────────────────────────────────────

/**
 * Parse a date-ish string into { y, m, d } or null.
 * Accepts ISO (YYYY-MM-DD), UK (DD/MM/YYYY or DD-MM-YYYY), and US (MM/DD/YYYY) when unambiguous.
 * @param {string} raw
 * @returns {{y:string,m:string,d:string}|null}
 */
function parseDateParts(raw) {
  var parts = parseNumericDateParts(raw);
  if (!parts) return null;
  var month = +parts.m;
  return month >= 1 && month <= 12 && +parts.d >= 1 && +parts.d <= new Date(+parts.y, month, 0).getDate() ? parts : null;
}

function parseNumericDateParts(raw) {
  if (!raw || typeof raw !== "string") return null;
  var s = raw.trim();
  // Anchored ISO date, optionally followed by a supported timestamp suffix only
  // (T/space HH:MM with optional seconds, fraction and zone). A trailing extra
  // digit or word ("2099-12-319") no longer parses as its valid prefix.
  var iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[Tt ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:\s*(?:[Zz]|[+-]\d{2}:?\d{2}))?)?$/);
  if (iso) {
    return {
      y: iso[1],
      m: iso[2].padStart(2, "0"),
      d: iso[3].padStart(2, "0"),
    };
  }
  var slash = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);
  if (slash) {
    var a = parseInt(slash[1], 10);
    var b = parseInt(slash[2], 10);
    var y = slash[3];
    // Prefer UK DD/MM/YYYY for agent portals (day > 12 forces UK; month-first only if day part > 12).
    if (a > 12 && b <= 12) {
      return { y: y, m: String(b).padStart(2, "0"), d: String(a).padStart(2, "0") };
    }
    if (b > 12 && a <= 12) {
      return { y: y, m: String(a).padStart(2, "0"), d: String(b).padStart(2, "0") };
    }
    // Ambiguous: assume UK DD/MM/YYYY (target portals are UK universities).
    return {
      y: y,
      m: String(b).padStart(2, "0"),
      d: String(a).padStart(2, "0"),
    };
  }
  return null;
}

/**
 * Parse the other date spellings a CRM can hold, into {y, m, d} with real calendar values:
 * "12 Mar 1996", "12th March 1996", "Tue, 12 March 1996", "March 12, 1996", "1996/03/12", "19960312".
 * Returns null for an impossible date. Numeric day-first and ISO dates stay with parseDateParts.
 */
function parseCalendarDate(raw) {
  if (!raw || typeof raw !== "string") return null;
  var s = raw.trim().replace(/\s+/g, " ");
  var y;
  var m;
  var d;
  var hit;
  var monthNumber = function (word) {
    var lower = String(word).toLowerCase().replace(/\.$/, "");
    if (lower === "sept") return 9;
    if (lower.length < 3) return 0;
    var index = SPLIT_MONTHS.findIndex(function (name) { return name.indexOf(lower) === 0; });
    return index + 1;
  };
  if ((hit = s.match(/^(\d{4})[\/.](\d{1,2})[\/.](\d{1,2})$/))) {
    y = +hit[1]; m = +hit[2]; d = +hit[3];
  } else if ((hit = s.match(/^(\d{4})(\d{2})(\d{2})$/))) {
    y = +hit[1]; m = +hit[2]; d = +hit[3];
  } else if ((hit = s.match(/^(?:[A-Za-z]+,? )?(\d{1,2})(?:st|nd|rd|th)?[ \-\/.]+(?:of )?([A-Za-z]{3,9})\.?,?[ \-\/.]+(\d{4})$/))) {
    d = +hit[1]; m = monthNumber(hit[2]); y = +hit[3];
  } else if ((hit = s.match(/^(?:[A-Za-z]+,? )?([A-Za-z]{3,9})\.? (\d{1,2})(?:st|nd|rd|th)?,? (\d{4})$/))) {
    m = monthNumber(hit[1]); d = +hit[2]; y = +hit[3];
  } else {
    return null;
  }
  if (!m || m > 12 || !d || d > new Date(y, m, 0).getDate()) return null;
  return { y: String(y), m: String(m).padStart(2, "0"), d: String(d).padStart(2, "0") };
}

/**
 * Format CRM values for UK university portal field types.
 * - input[type=date] → YYYY-MM-DD
 * - text/tel fields that look like DOB → DD/MM/YYYY
 * @param {Element} el
 * @param {string} value
 * @param {{label?:string,name?:string,id?:string}} [meta]
 * @returns {string}
 */
function formatValueForField(el, value, meta) {
  if (!value || typeof value !== "string") return value;
  var type = (el.getAttribute("type") || "text").toLowerCase();
  // Include nearby form-element help text (e.g. Sunderland "Format: 31 Dec 2024")
  var nearby = "";
  try {
    var host = el.closest && (el.closest(".slds-form-element") || el.closest("lightning-input") || el.parentElement);
    if (host && host.innerText) nearby = host.innerText.slice(0, 200);
  } catch (e) { /* ignore */ }
  var hint = normalize(
    [
      (meta && meta.label) || "",
      (meta && meta.name) || "",
      (meta && meta.id) || "",
      el.getAttribute("placeholder") || "",
      el.name || "",
      nearby,
    ].join(" ")
  );
  // Sunderland Academic/Employment: "Month Year From/To" → MM-YYYY
  var isMonthYear =
    /\bmonth year\b/.test(hint) ||
    /\b(from|to) month year\b/.test(hint) ||
    (/\b(start|end|from|to)\b/.test(hint) && /\b(month|year)\b/.test(hint) && !/\b(date of birth|dob|birth|start year|end year)\b/.test(hint));

  // Ulster education: Start Year / End Year are year-only <select>s
  var isYearOnly =
    /\bstart year\b|\bend year\b|\bstudy start year\b|\bstudy end year\b|\bgraduation year\b|\byear of graduation\b/.test(hint) ||
    /start_year|end_year|pickist_start_year|picklist_start_year|picklist_end_year/i.test(
      (meta && meta.name) || el.name || ""
    );

  var isBirth =
    /\b(dob|date of birth|birth date|birthdate)\b/.test(hint) ||
    /^(birthdate|dateofbirth)$/i.test(el.name || "");

  var isDateHint =
    type === "date" ||
    type === "datetime-local" ||
    isMonthYear ||
    isYearOnly ||
    isBirth ||
    /\b(passport (issue|expiry)|expiry date|issue date|test date|start date|end date)\b/.test(hint);

  if (!isDateHint && type !== "date" && type !== "datetime-local") {
    return value;
  }

  // Year-only picklist: ISO / UK dates → "2021"
  if (isYearOnly) {
    var yOnly = String(value).trim().match(/(\d{4})/);
    if (yOnly) return yOnly[1];
  }

  // Already MM-YYYY / MM/YYYY / Mon YYYY → normalise to MM-YYYY for Sunderland
  if (isMonthYear) {
    var my = value.trim().match(/^(\d{1,2})[\/\-.](\d{4})$/);
    if (my) return my[1].padStart(2, "0") + "-" + my[2];
    var isoMy = value.trim().match(/^(\d{4})-(\d{1,2})(?:-\d{1,2})?/);
    if (isoMy) return isoMy[2].padStart(2, "0") + "-" + isoMy[1];
    var mon = value.trim().match(/^(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*[\s\-\/]+(\d{4})$/i);
    if (mon) {
      var months = { jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06", jul: "07", aug: "08", sep: "09", sept: "09", oct: "10", nov: "11", dec: "12" };
      var m = months[mon[1].toLowerCase().slice(0, 3)] || months[mon[1].toLowerCase()];
      if (m) return m + "-" + mon[2];
    }
  }

  // Nearby date wording alone is not enough: an eight-digit passport number is not a date.
  var isDateValue = isBirth || type === "date" || type === "datetime-local" || /Date|Year/.test((meta && meta.crmKey) || "");
  var parts = parseDateParts(value) || (isDateValue ? parseCalendarDate(value) : null);
  if (!parts) return value;

  if (isMonthYear) {
    return parts.m + "-" + parts.y;
  }
  if (type === "date") {
    return parts.y + "-" + parts.m + "-" + parts.d;
  }
  if (type === "datetime-local") {
    return parts.y + "-" + parts.m + "-" + parts.d + "T00:00";
  }
  // Sunderland Your details Birth Date: "Format: 31 Dec 2024" → "6 Jan 2003"
  var wantsMonDay =
    isBirth &&
    (/\bformat\b/.test(hint) && /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/.test(hint) ||
      /\b\d{1,2}\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}\b/.test(hint) ||
      /birthdate/i.test(el.name || ""));
  if (wantsMonDay) {
    var monNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var mi = parseInt(parts.m, 10) - 1;
    if (mi >= 0 && mi < 12) {
      return String(parseInt(parts.d, 10)) + " " + monNames[mi] + " " + parts.y;
    }
  }
  // Default UK text date fields (e:Vision etc.)
  return parts.d + "/" + parts.m + "/" + parts.y;
}

/**
 * @param {number} ms
 * @returns {Promise<void>}
 */
function waitMs(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}

/**
 * Wait, then ask whether this fill's Copy still holds. Every wait that can be followed by a page
 * write goes through here, so `guard.cancelled` is current for the writes that follow it.
 */
async function fillWait(ms, guard) {
  await waitMs(ms);
  return guard ? guard.check() : true;
}

/**
 * Set the value of a form element.
 * Dispatches input and change events so JS frameworks react.
 *
 * Uses the correct prototype setter for each element type:
 *   - HTMLTextAreaElement.prototype.value for <textarea>
 *   - HTMLInputElement.prototype.value for <input>
 * This ensures React/Angular/Vue detect the change.
 *
 * Lightning comboboxes are async (waits for option list).
 *
 * @param {Element} el
 * @param {string} value
 * @param {{label?:string,name?:string,id?:string,crmKey?:string,guard?:{cancelled:boolean,check:function():Promise<boolean>}}} [meta]
 * @returns {Promise<boolean>} true if value was set / option selected
 */
var SPLIT_MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

/** Parse an ISO / DD/MM/YYYY date, "September 2019", or a bare year into {y, m, d} parts. */
function splitDateParts(raw) {
  var full = parseDateParts(raw) || parseCalendarDate(raw);
  if (full) return full;
  var text = String(raw || "").trim();
  var monthYear = text.match(/^([A-Za-z]+)\s+(\d{4})$/);
  if (monthYear) {
    var month = SPLIT_MONTHS.findIndex(function (name) { return name.slice(0, 3) === monthYear[1].toLowerCase().slice(0, 3); });
    if (month >= 0) return { y: monthYear[2], m: String(month + 1).padStart(2, "0"), d: "" };
  }
  var year = text.match(/^(\d{4})$/);
  return year ? { y: year[1], m: "", d: "" } : null;
}

function splitDateWanted(part, kind) {
  var number = String(parseInt(part, 10));
  var wanted = [part, number];
  if (kind === "month") wanted.push(SPLIT_MONTHS[number - 1], SPLIT_MONTHS[number - 1].slice(0, 3));
  return wanted.map(function (value) { return String(value).toLowerCase(); });
}

function splitDateOption(select, part, kind) {
  var wanted = splitDateWanted(part, kind);
  return Array.from(select.options).find(function (option) {
    return wanted.indexOf(String(option.value).trim().toLowerCase()) >= 0 ||
      wanted.indexOf(String(option.textContent).trim().toLowerCase()) >= 0;
  }) || null;
}

// True when the currently selected option itself represents the copied part,
// even if it is not the first option with that value/text (duplicate options).
function splitDateSelectedMatches(select, part, kind) {
  if (!select || select.selectedIndex < 0) return false;
  var current = select.options[select.selectedIndex];
  if (!current) return false;
  var wanted = splitDateWanted(part, kind);
  return wanted.indexOf(String(current.value).trim().toLowerCase()) >= 0 ||
    wanted.indexOf(String(current.textContent).trim().toLowerCase()) >= 0;
}

/**
 * The select a split-date spec names: the first match on the page.
 */
function isShown(el) {
  var rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && window.getComputedStyle(el).display !== "none";
}

function splitDateSelect(selector) {
  return document.querySelector(selector);
}

/** True while a split-date select still rests on its empty or prompt option. */
function splitDatePlaceholder(select) {
  var current = select.options[select.selectedIndex];
  return !select.value || (select.selectedIndex === 0 &&
    /^(month|year|day|select\b.*|choose\b.*|-+|)$/i.test(String(current && current.textContent || "").trim()));
}

/** Report a mapped control that already holds a value, once per control, unless this pass filled it. */
function noteExistingControl(skippedExisting, filled, row) {
  // Two keys can share one control (an end date and its graduation-year fallback).
  var same = function (other) { return row.fieldName ? other.fieldName === row.fieldName : other.name === row.name; };
  if (!filled.some(same) && !skippedExisting.some(same)) {
    skippedExisting.push(Object.assign(row, { reason: "Field already has a value" }));
  }
}

/**
 * Fill day / month / year selects declared by the portal for this page.
 * Generic matching never touches these selects (portals block them), because ids such as
 * Greenwich #bday_* mean date of birth on one page and employment start on another.
 */
function fillSplitDates(fieldMap, filled, skippedExisting, blockedKeys) {
  var specs = (ACTIVE_PORTAL && ACTIVE_PORTAL.splitDates) || [];
  var here = location.pathname + location.search;
  // All parts or nothing is opt-in per portal (atomicSplitDates). Portals without the flag
  // keep the long-standing behaviour: each part that has a CRM value and a matching option
  // fills, and staff finish the rest (month/year education dates on Greenwich, for example).
  var atomic = Boolean(ACTIVE_PORTAL && ACTIVE_PORTAL.atomicSplitDates);
  // The whole-group conflict pre-pass below is an explicit per-portal opt-in
  // (`splitDateConflictGuard`, Bradford/Brunel/Bedfordshire/Cardiff only): a conflicting existing
  // component then skips the group. Every other portal keeps the long-standing
  // per-component behaviour (for example a staff-entered attendance day on
  // Greenwich no longer blocks the copied month and year beside it).
  var conflictGuard = Boolean(ACTIVE_PORTAL && ACTIVE_PORTAL.splitDateConflictGuard);
  specs.forEach(function (spec) {
    // A record or conflict block on this key leaves its whole date group alone, like
    // every other key in that block. Portals declaring neither resolve to no blocks.
    if (blockedKeys && (blockedKeys.has(spec.key) || (spec.guardKey && blockedKeys.has(spec.guardKey)))) return;
    // A split-date group gated by the portal's testBodyGate (for example a test
    // date) fills only while the page's selected exam matches the copied test,
    // the same gate ordinary test scores already obey in autofillPage.
    var testGateKeys = (ACTIVE_PORTAL && ACTIVE_PORTAL.testBodyGate && ACTIVE_PORTAL.testBodyGate.keys) || [];
    if (testGateKeys.indexOf(spec.key) >= 0 && !testBodyGatePasses(fieldMap, spec.key, null)) return;
    // A branch-gated split group (Cardiff block-1 award date) fills only while the
    // same obtained/pending condition that gates ordinary controls holds for the
    // copied record, evaluated on the CRM end date like controlGateBlocks.
    if (spec.branchGate === "obtainedQualification" || spec.branchGate === "pendingQualification") {
      var branchParts = validatedGridDateParts(fieldMap[spec.dateKey || "endDate"]);
      if (!branchParts) return;
      var branchInPast = gridDateInPast(branchParts, new Date());
      if (spec.branchGate === "obtainedQualification" && !branchInPast) return;
      if (spec.branchGate === "pendingQualification" && branchInPast) return;
    }
    if (spec.requiresChecked && !checkedRadioMatches(spec.requiresChecked)) return;
    var onPage = new RegExp(spec.page).test(here);
    var parts = splitDateParts(fieldMap[spec.key]);
    if (!parts) return;
    if (/approx|estimated|circa|around|before|tentative/i.test(String(fieldMap[spec.key] || ""))) return;
    // A passport expiry box gated by its portal fills only when the valid-passport check
    // passes (LSBU: possession evidence plus an unexpired expiry) and no passport value
    // already on the page belongs to a different passport. Other specs are unaffected.
    if (spec.requiresValidPassport) {
      var specPassportSuffix = passportSuffixForKey(spec.key);
      var specPassportView = passportRecordView(fieldMap, specPassportSuffix);
      if (validPassportAnswer(specPassportView) !== "Yes" || passportPageConflicts(specPassportView, specPassportSuffix)) return;
    }
    var resolved = [];
    var abandoned = false;
    var entries = [["day", parts.d], ["month", parts.m], ["year", parts.y]];
    // A page reached by saving the previous one keeps that save's address, so the form it posts to
    // says which screen this is.
    var onThisScreen = function (select) {
      return spec.anyPage || onPage || Boolean(spec.form && select.form && new RegExp(spec.form).test(select.form.action));
    };
    // Parts already chosen are reported before any conflict or all-or-nothing rule leaves the group.
    entries.forEach(function (entry) {
      var selector = spec[entry[0]];
      var select = selector && entry[1] ? splitDateSelect(selector) : null;
      if (!select || select.tagName !== "SELECT" || select.disabled) return;
      if (!isShown(select) && !shownChosenContainer(select)) return;
      if (!insideAllowedContainer(select) || !onThisScreen(select) || splitDatePlaceholder(select)) return;
      var chosen = select.options[select.selectedIndex];
      noteExistingControl(skippedExisting, filled, {
        name: spec.key, fieldName: select.id || select.name || "", fieldLabel: entry[0],
        existingValue: truncate(String((chosen && chosen.textContent) || select.value).trim(), 30),
      });
    });
    // Opt-in portals only (`splitDateConflictGuard`): a split-date group never mixes
    // a copied part with a conflicting part already on the page — any populated
    // component that disagrees with the copied component (or that the copied date
    // does not hold) leaves the whole group for staff, so a copied month can never
    // join a conflicting existing year. Disabled-but-populated components count
    // too: a conflicting disabled year must not gain copied editable parts beside
    // it. The comparison tests the selected option itself against the same
    // wanted values the lookup uses, so duplicate options representing the
    // same part agree; live duplicate option codes remain a live-test check.
    if (conflictGuard) {
      var groupConflict = false;
      for (var g = 0; g < entries.length && !groupConflict; g++) {
        var gSelector = spec[entries[g][0]];
        if (!gSelector) continue;
        var gSelect = splitDateSelect(gSelector);
        if (!gSelect || gSelect.tagName !== "SELECT") continue;
        if (!insideAllowedContainer(gSelect)) continue;
        if (spec.visibleOnly && !isShown(gSelect)) continue;
        if (!onThisScreen(gSelect)) continue;
        if (splitDatePlaceholder(gSelect)) continue;
        if (!entries[g][1] || !splitDateSelectedMatches(gSelect, entries[g][1], entries[g][0])) groupConflict = true;
      }
      if (groupConflict) return;
    }
    for (var e = 0; e < entries.length && !abandoned; e++) {
      var entry = entries[e];
      var selector = spec[entry[0]];
      if (!selector) continue;
      var fail = function () { if (atomic) abandoned = true; };
      if (!entry[1]) { fail(); continue; }
      var select = splitDateSelect(selector);
      if (!select || select.tagName !== "SELECT" || select.disabled) { fail(); continue; }
      // A spec flagged visibleOnly leaves a select of a branch the page has not revealed.
      if (spec.visibleOnly && !isShown(select)) { fail(); continue; }
      if (!insideAllowedContainer(select)) { fail(); continue; }
      if (!onThisScreen(select)) { fail(); continue; }
      if (!splitDatePlaceholder(select)) { fail(); continue; }
      var option = splitDateOption(select, entry[1], entry[0]);
      if (!option) { fail(); continue; }
      resolved.push({ select: select, option: option, part: entry[0], value: entry[1] });
      if (!atomic) {
        var doneOne = resolved.pop();
        if (applySelectOption(doneOne.select, doneOne.option)) {
          filled.push({ name: spec.key, value: doneOne.value, fieldName: doneOne.select.id || doneOne.select.name || "", fieldLabel: doneOne.part, score: 1000, matchReason: "Split date" });
        }
      }
    }
    if (abandoned) return;
    resolved.forEach(function (done) {
      if (applySelectOption(done.select, done.option)) {
        filled.push({ name: spec.key, value: done.value, fieldName: done.select.id || done.select.name || "", fieldLabel: done.part, score: 1000, matchReason: "Split date" });
      }
    });
  });
}

/**
 * Apply a selected option on a native <select>, including Lightning Flow picklists.
 * Uses the native value setter so LWC / Flow state updates (Ulster QA).
 * @param {HTMLSelectElement} el
 * @param {HTMLOptionElement} opt
 * @returns {boolean}
 */
function applySelectOption(el, opt) {
  if (!el || !opt) return false;
  try {
    opt.selected = true;
    el.selectedIndex = opt.index;
    var desc = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value");
    if (desc && desc.set) desc.set.call(el, opt.value);
    else el.value = opt.value;
    el.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    el.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    refreshChosenWidget(el);
    try {
      var root = el.getRootNode && el.getRootNode();
      if (root && root.host) {
        root.host.dispatchEvent(new CustomEvent("change", {
          detail: { value: opt.value },
          bubbles: true,
          composed: true,
        }));
      }
    } catch (eHost) { /* ignore */ }
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Select a radio in a group by CRM value (Yes/No, Self Funding, etc.).
 * Ulster QA uses radios for Fee Payment Method and previous-apply questions.
 * @param {HTMLInputElement} el - one radio in the group (matched by label)
 * @param {string} value
 * @param {string} [crmKey]
 * @returns {boolean}
 */
function setRadioGroupValue(el, value, crmKey) {
  if (!el || el.type !== "radio") return false;
  var name = el.name;
  var radios = [];
  if (name) {
    try {
      radios = Array.prototype.slice.call(
        document.querySelectorAll('input[type="radio"][name="' + CSS.escape(name) + '"]')
      );
    } catch (e0) {
      radios = Array.prototype.slice.call(document.getElementsByName(name)).filter(function (r) {
        return r.type === "radio";
      });
    }
  }
  // Also search closed shadows for same name
  if (!radios.length || radios.length < 2) {
    var deep = querySelectorAllDeep('input[type="radio"]');
    for (var d = 0; d < deep.length; d++) {
      if (name && deep[d].name === name) radios.push(deep[d]);
    }
  }
  if (!radios.length) radios = [el];

  var candidates = expandComboboxCandidates(crmKey || "", value);
  if (!portalValueMap(crmKey || "", value)) candidates.unshift(value);
  var best = null;
  var bestScore = 0;
  for (var i = 0; i < radios.length; i++) {
    var r = radios[i];
    var label = (
      r.getAttribute("aria-label") ||
      r.value ||
      ""
    ).replace(/\s+/g, " ").trim();
    // Nearby text label (Ulster Lightning radio often has text on parent, not aria-label)
    try {
      var labEl = r.closest("label") || (r.id && document.querySelector('label[for="' + CSS.escape(r.id) + '"]'));
      if (labEl && labEl.innerText) {
        label = (labEl.innerText || label).replace(/\s+/g, " ").trim();
      } else if (r.parentElement && r.parentElement.innerText) {
        var pt = r.parentElement.innerText.replace(/\s+/g, " ").trim();
        if (pt && pt.length < 80) label = pt;
      }
      // Lightning radio group: sibling span/label
      if ((!labEl || !labEl.innerText) && r.nextElementSibling) {
        var sib = (r.nextElementSibling.innerText || r.nextElementSibling.textContent || "").replace(/\s+/g, " ").trim();
        if (sib && sib.length < 60) label = sib;
      }
    } catch (e1) { /* ignore */ }
    for (var c = 0; c < candidates.length; c++) {
      var sc = scoreComboboxOption(normalize(candidates[c]), label);
      // also score raw value attribute
      sc = Math.max(sc, scoreComboboxOption(normalize(candidates[c]), r.value || ""));
      if (sc > bestScore) {
        bestScore = sc;
        best = r;
      }
    }
  }
  if (!best || bestScore < 55) return false;
  try {
    if (!safeClick(best, "radio")) return false;
    best.checked = true;
    best.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    best.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    return true;
  } catch (e2) {
    return false;
  }
}

/**
 * A text-date format the active portal declares for one CRM key and control
 * (`textDateFormats: [{key, selector, format}]`, live-verified format strings such as
 * "YYYY-MM-DD", "MM-YYYY" or "MM/DD/YYYY"). Returns the formatted date, or null when the CRM
 * value lacks a component the format needs, so the control stays blank instead of holding a
 * date in the wrong shape. Portals without the declaration are unaffected.
 */
function portalTextDate(el, value, crmKey) {
  var specs = (ACTIVE_PORTAL && ACTIVE_PORTAL.textDateFormats) || [];
  for (var i = 0; i < specs.length; i++) {
    var spec = specs[i];
    if (spec.key !== crmKey) continue;
    if (spec.selector) {
      var matches = false;
      try { matches = el.matches(spec.selector); } catch (error) { /* invalid selector */ }
      if (!matches) continue;
    }
    var parts = splitDateParts(value);
    if (!parts) return null;
    if (parts.y && Number(parts.y) < 1900) return null;
    if (/approx|estimated|circa|around|before|tentative/i.test(String(value || ""))) return null;
    var timeMatch = String(value || "").match(/[Tt ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?\s*(Z|[+-](\d{2}):?(\d{2}))?/);
    if (timeMatch && (Number(timeMatch[1]) > 23 || Number(timeMatch[2]) > 59 || (timeMatch[3] && Number(timeMatch[3]) > 59) || (timeMatch[5] && (Number(timeMatch[6]) > 59 || Number(timeMatch[5]) * 60 + Number(timeMatch[6]) > 840)))) return null;
    var need = {
      "YYYY-MM-DD": ["y", "m", "d"], "YYYY/MM/DD": ["y", "m", "d"],
      "DD/MM/YYYY": ["y", "m", "d"], "DD-MM-YYYY": ["y", "m", "d"], "MM/DD/YYYY": ["y", "m", "d"],
      "D/M/YYYY": ["y", "m", "d"],
      "YYYY-MM": ["y", "m"], "MM-YYYY": ["y", "m"], "MM/YYYY": ["y", "m"],
    }[spec.format];
    if (!need || need.some(function (part) { return !parts[part]; })) return null;
    // Padded tokens first (DD/MM), then any bare D or M token unpadded (D/M/YYYY).
    return spec.format
      .replace("YYYY", parts.y).replace("DD", parts.d).replace("MM", parts.m)
      .replace(/D(?![A-Za-z])/, String(parseInt(parts.d, 10)))
      .replace(/M(?![A-Za-z])/, String(parseInt(parts.m, 10)));
  }
  return null;
}

/** True when this control is on the portal's list of controls whose page default is not an answer. */
function isUnansweredDefault(el) {
  var selectors = (ACTIVE_PORTAL && ACTIVE_PORTAL.unansweredDefaults) || [];
  return selectors.some(function (selector) {
    try { return el.matches(selector); } catch (error) { return false; }
  });
}

/**
 * The national part of a phone number for a box that holds only the national part beside a
 * dial code the page shows. The dial code is read from the field's own text ("Mobile +44 ...").
 * A CRM number whose country code differs from the shown dial code, or a national-format number
 * beside a non-UK dial code, returns null so the control stays blank for staff to reconcile.
 */
function nationalPhonePart(el, value) {
  var fieldText = "";
  try {
    var host = el.closest && (el.closest(".field") || el.parentElement);
    fieldText = host ? (host.textContent || "") : "";
  } catch (error) { /* ignore */ }
  var dialHit = fieldText.replace(/\s+/g, " ").match(/\+(\d{1,3})\b/);
  if (!dialHit) return null;
  var dial = dialHit[1];
  var raw = String(value || "").trim();
  var digits = raw.replace(/[^\d+]/g, "");
  if (digits.indexOf("+") === 0 || digits.indexOf("00") === 0) {
    var withCode = digits.indexOf("+") === 0 ? digits.slice(1) : digits.slice(2);
    if (withCode.indexOf(dial) !== 0) return null;
    var national = withCode.slice(dial.length).replace(/^0/, "");
    return national.length >= 6 ? national : null;
  }
  var plain = digits.replace(/[^\d]/g, "");
  if (dial !== "44" || plain.indexOf("0") !== 0) return null;
  var ukNational = plain.replace(/^0/, "");
  return ukNational.length >= 6 ? ukNational : null;
}

/**
 * The selected mode of a UK/International phone prefix select beside a phone box:
 * "uk", "international", or "" when no such select can be read. The select beside
 * the box wins; otherwise the one select on the page whose options are exactly
 * UK and International counts. Used only where a portal declares phoneModeGate.
 */
function phonePrefixMode(el) {
  var readMode = function (select) {
    if (!select || select.tagName !== "SELECT" || !select.options) return "";
    var seen = {};
    var labels = [];
    for (var i = 0; i < select.options.length; i++) {
      var label = normalize(select.options[i].textContent || select.options[i].value || "");
      if (label && !seen[label]) { seen[label] = true; labels.push(label); }
    }
    if (labels.length !== 2 || !seen.uk || !seen.international) return "";
    var current = select.options[select.selectedIndex];
    var chosen = normalize(current ? (current.textContent || current.value || "") : "");
    return chosen === "uk" ? "uk" : chosen === "international" ? "international" : "";
  };
  var host = el;
  for (var depth = 0; depth < 8 && host; depth++) {
    host = host.parentElement;
    if (!host || !host.querySelectorAll) continue;
    var selects = host.querySelectorAll("select");
    for (var s = 0; s < selects.length; s++) {
      var mode = readMode(selects[s]);
      if (mode) return mode;
    }
  }
  var pageSelects = document.querySelectorAll("select");
  var found = "";
  for (var p = 0; p < pageSelects.length; p++) {
    var pageMode = readMode(pageSelects[p]);
    if (pageMode) {
      if (found) return "";
      found = pageMode;
    }
  }
  return found;
}

/**
 * The digits to write into a national phone box beside a staff-set UK/International
 * prefix select, or null when the CRM number format does not verify against the
 * selected mode. UK mode takes only a verified UK number (+44, 0044, a bare 44
 * number, or a trunk 0 number) and keeps the existing national conversion.
 * International mode takes only a + or 00 international number. Anything else
 * stays blank for staff, so a foreign number can never land in a UK-mode box.
 */
function modeGatedPhonePart(el, value) {
  var mode = phonePrefixMode(el);
  if (!mode) return null;
  var raw = String(value || "").trim();
  // Words or second numbers ("ext 4", "a / b") would be glued onto the number.
  if (/[^\d+\s().\-]/.test(raw)) return null;
  var cleaned = raw.replace(/[^\d+]/g, "");
  var digits = cleaned.replace(/\+/g, "");
  if (mode === "uk") {
    if (cleaned.indexOf("+44") === 0 || /^0044/.test(cleaned)) {
      var afterCode = cleaned.indexOf("+44") === 0 ? digits.slice(2) : digits.slice(4);
      var nationalUk = afterCode.replace(/^0/, "");
      return /^\d{10}$/.test(nationalUk) ? nationalUk : null;
    }
    var plainDigits = digits.replace(/\+/g, "");
    if (/^0\d{10}$/.test(plainDigits)) return plainDigits;
    if (/^44\d{10}$/.test(plainDigits)) return plainDigits.slice(2);
    return null;
  }
  if (cleaned.indexOf("+") === 0 || /^00\d/.test(cleaned)) {
    var intlDigits = cleaned.indexOf("+") === 0 ? digits : digits.slice(2);
    return intlDigits.length >= 7 && intlDigits.length <= 15 ? intlDigits : null;
  }
  return null;
}

async function setElementValue(el, value, meta) {
  var tagName = el.tagName.toLowerCase();
  var type = (el.getAttribute("type") || "text").toLowerCase();
  var crmKey = (meta && meta.crmKey) || "";

  // A declared text-date format is authoritative for its control: an incomplete CRM date
  // writes nothing rather than a date in the wrong shape.
  var declaredDate = null;
  var hasDeclaredDate = !!(ACTIVE_PORTAL && ACTIVE_PORTAL.textDateFormats &&
    ACTIVE_PORTAL.textDateFormats.some(function (spec) { return spec.key === crmKey; }));
  if (hasDeclaredDate && (tagName === "input" || tagName === "textarea") && type !== "radio" && type !== "checkbox") {
    declaredDate = portalTextDate(el, value, crmKey);
    if (declaredDate === null) {
      // The spec may name a different control; only refuse when this control is one it names.
      var named = (ACTIVE_PORTAL.textDateFormats || []).some(function (spec) {
        if (spec.key !== crmKey) return false;
        if (!spec.selector) return true;
        try { return el.matches(spec.selector); } catch (error) { return false; }
      });
      if (named) return false;
    }
  }
  value = declaredDate !== null ? declaredDate : formatValueForField(el, value, meta || {});

  // A UK-postcode box on a portal that declares postcodeUkOnly never takes a non-UK postcode.
  if (ACTIVE_PORTAL && ACTIVE_PORTAL.postcodeUkOnly &&
    (crmKey === "postcode" || crmKey === "permanentPostcode") &&
    !UK_POSTCODE.test(String(value || "").trim())) {
    return false;
  }

  // A national-only phone box beside a shown dial code takes only the national part, and only
  // when the CRM number's country code is that dial code.
  if (ACTIVE_PORTAL && (ACTIVE_PORTAL.nationalPhoneSelectors || []).some(function (selector) {
      try { return el.matches(selector); } catch (error) { return false; }
    }) && (crmKey === "phone" || crmKey === "emergencyPhone")) {
    var nationalPart = nationalPhonePart(el, value);
    if (nationalPart === null) return false;
    value = nationalPart;
  }

  // A portal value map is authoritative: a CRM value it omits writes nothing to any control.
  // Exception: on a strictCountryOptions portal, a country value the map does not name may
  // still fill when it resolves to a known country; the strict picker then decides by
  // resolution or unique exact label (the map exists there only to name special labels).
  var mappedOptions = portalValueMap(crmKey, value);
  if (mappedOptions && !mappedOptions.length) {
    var strictCountryExempt = ACTIVE_PORTAL && ACTIVE_PORTAL.strictCountryOptions && isCountryKey(crmKey) &&
      resolveCountry(value, crmKey === "nationality" || crmKey === "countryOfBirth");
    if (!strictCountryExempt) return false;
  }

  // National phone digits only when filling Ulster Phone/Mobile (country code separate)
  if ((!ACTIVE_PORTAL || ACTIVE_PORTAL.phoneKeepsDialPrefix) &&
    (crmKey === "phone" || crmKey === "emergencyPhone") && (type === "tel" || type === "text")) {
    // No country-code field: UK numbers go national (07...) unless the portal keeps +44, others keep +CC.
    var intlPhone = String(value).trim().replace(/^00/, "+").replace(/[^\d+]/g, "");
    // A portal flagged phoneKeepsUkPrefix has no dial-code control and wants +44 kept on UK numbers too.
    var ukNational = intlPhone.indexOf("+44") === 0 && !(ACTIVE_PORTAL && ACTIVE_PORTAL.phoneKeepsUkPrefix);
    value = ukNational ? "0" + intlPhone.slice(3).replace(/^0/, "") : intlPhone;
  } else if ((crmKey === "phone" || crmKey === "emergencyPhone") && (type === "tel" || type === "text")) {
    // A portal with a staff-set UK/International prefix beside the box (phoneModeGate)
    // writes only a number whose format verifies against the selected mode.
    if (ACTIVE_PORTAL && ACTIVE_PORTAL.phoneModeGate) {
      var modePart = modeGatedPhonePart(el, value);
      if (modePart === null) return false;
      value = modePart;
    } else {
    var rawPhone = String(value).trim();
    if (rawPhone.indexOf("+44") === 0) rawPhone = rawPhone.slice(3);
    else if (/^0044/.test(rawPhone)) rawPhone = rawPhone.slice(4);
    value = rawPhone.replace(/[^\d]/g, "");
    // Strip country code 44 if CRM stored 4477… (12+ digits)
    if (value.indexOf("44") === 0 && value.length >= 12) value = value.slice(2);
    }
  }

  // Skip checkbox for MVP. Radios supported for Ulster Yes/No + fee method.
  if (type === "checkbox") {
    return false;
  }
  if (type === "radio") {
    return setRadioGroupValue(el, value, crmKey);
  }

  if (tagName === "select") {
    function isPlaceholderOption(o) {
      var t = o.text.trim().toLowerCase();
      return !o.value || o.value === "" ||
        /none|blank|implicit|defaulttext/.test(o.value.toLowerCase()) ||
        /^[\u2014\u2013\u2012-]/.test(t) ||
        /^(select|choose|pick|please|--none--)/.test(t);
    }

    // Unmapped portals: exact normalized value/label or a small explicit equivalence only.
    // Never fall through to the legacy fuzzy scorer.
    if (!ACTIVE_PORTAL) {
      var exactOpt = matchGenericSelectOption(el, value, crmKey, isPlaceholderOption);
      if (exactOpt) return applyGenericSelectOption(el, exactOpt);
      // A best guess may take the closest option; the reviewer confirms or removes it.
      if (!(meta && meta.guess)) return false;
    }

    var options = Array.from(el.options);
    var candidates = expandComboboxCandidates(crmKey, value);
    if (!portalValueMap(crmKey, value) && candidates.indexOf(value.trim()) === -1) candidates.unshift(value.trim());

    // A country list may print "Korea, Republic of [KR]" for South Korea. Offer every alias of the
    // country and read the option without its punctuation and code, so those labels still match.
    var countryList = isCountryKey(crmKey);
    var wantedCountry = countryList ? resolveCountry(value, crmKey === "nationality") : "";
    if (countryList) countryAliases(value).forEach(function (alias) { if (candidates.indexOf(alias) === -1) candidates.push(alias); });

    // A portal that declares strictCountryOptions gates its country lists: only an option that
    // resolves to the CRM country, or a uniquely exact declared label, may be chosen. Options
    // the country table does not know (historical names, territories) never win by prefix.
    if (ACTIVE_PORTAL && ACTIVE_PORTAL.strictCountryOptions && countryList) {
      // Country of birth is derived from nationality, so its CRM text may be a demonym.
      var strictWanted = wantedCountry || resolveCountry(value, crmKey === "countryOfBirth");
      var strictPicked = pickStrictCountryOption(
        options, value, candidates, crmKey, strictWanted,
        portalValueMap(crmKey, value), isPlaceholderOption,
        function (o) { return o.text; }, function (o) { return o.value; }
      );
      return strictPicked ? applySelectOption(el, strictPicked) : false;
    }

    var exactOnly = ((ACTIVE_PORTAL && ACTIVE_PORTAL.exactOnlySelects) || []).some(function (selector) {
      try { return el.matches(selector); } catch (error) { return false; }
    });
    var bestOpt = null;
    var bestSc = 0;
    for (var oi = 0; oi < options.length; oi++) {
      if (isPlaceholderOption(options[oi])) continue;
      var ot = options[oi].text.trim();
      var ov = options[oi].value || "";
      var otPlain = countryList ? plainWords(ot.replace(/\s*[\[(][A-Za-z]{2,3}[\])]\s*$/, "")) : "";
      // An option that is a different country is never a match, whatever alias scored it: with no
      // Democratic Republic of the Congo in the list, the control stays blank rather than take Congo.
      if (wantedCountry && otPlain) {
        var optionNames = optionCountry(ot);
        if (optionNames && optionNames !== wantedCountry) continue;
      }
      for (var ci = 0; ci < candidates.length; ci++) {
        var sc1 = scoreComboboxOption(normalize(candidates[ci]), ot);
        var sc2 = scoreComboboxOption(normalize(candidates[ci]), ov);
        // Exact-only selects match on the displayed label alone: an option whose
        // value matches but whose label differs (Manchester test type) must not
        // be written, since downstream gates read the label.
        var sc = exactOnly ? sc1 : Math.max(sc1, sc2);
        if (!exactOnly && otPlain) sc = Math.max(sc, scoreComboboxOption(plainWords(candidates[ci]), otPlain));
        // A short country alias ("UK", "UAE") is an abbreviation, never a prefix: "UK" must not
        // pick "Ukraine". It counts only on an exact match.
        if (isCountryKey(crmKey) && normalize(candidates[ci]).length <= 3 && sc < 100) sc = 0;
        if (sc > bestSc) {
          bestSc = sc;
          bestOpt = options[oi];
        }
      }
    }
    if (bestOpt && bestSc >= 55) {
      // A catalogue select the portal declares exactOnly takes only an exact label match.
      var exactOnly = ((ACTIVE_PORTAL && ACTIVE_PORTAL.exactOnlySelects) || []).some(function (selector) {
        try { return el.matches(selector); } catch (error) { return false; }
      });
      if (exactOnly && bestSc < 100) return false;
      return applySelectOption(el, bestOpt);
    }

    return false; // no matching option
  }

  if (tagName === "textarea") {
    var nativeTextAreaSetter = Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype,
      "value"
    );
    if (nativeTextAreaSetter && nativeTextAreaSetter.set) {
      nativeTextAreaSetter.set.call(el, value);
    } else {
      el.value = value;
    }
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }

  // Input elements (text, tel, email, url, number, date, search/combobox, etc.)
  if (tagName === "input") {
    var nativeInputValueSetter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value"
    );
    // A native datalist input on a portal declaring datalistInputs is decided BEFORE
    // any value or event touches the box: the pick must be a datalist option whose
    // complete label equals the CRM value (a country value may resolve from a demonym
    // to the option's country name), on the one birth-country question only. Any other
    // key, label or value writes nothing at all, so no framework state can pick up a
    // rejected text. Portals without the flag are unaffected.
    if (ACTIVE_PORTAL && ACTIVE_PORTAL.datalistInputs && el.getAttribute("list")) {
      var datalist = document.getElementById(el.getAttribute("list"));
      var datalistOptions = datalist ? Array.prototype.slice.call(datalist.options || []) : [];
      var labelOfOption = function (opt) { return String((opt && (opt.value || opt.textContent)) || "").trim(); };
      var wantedLabels = [value];
      if (crmKey === "countryOfBirth") {
        var resolvedCountry = resolveCountry(value, true);
        if (resolvedCountry) wantedLabels.push(resolvedCountry);
      }
      var datalistLabel = plainWords(
        (meta && meta.label) || el.getAttribute("aria-label") ||
        (el.labels && el.labels[0] && (el.labels[0].innerText || el.labels[0].textContent)) || ""
      );
      var datalistPick = null;
      if (crmKey === "countryOfBirth" && datalistLabel.indexOf("birth") >= 0) {
        for (var oi3 = 0; oi3 < datalistOptions.length && !datalistPick; oi3++) {
          var optLabel = labelOfOption(datalistOptions[oi3]);
          if (!optLabel) continue;
          for (var wi = 0; wi < wantedLabels.length; wi++) {
            if (plainWords(optLabel) === plainWords(wantedLabels[wi])) { datalistPick = optLabel; break; }
          }
        }
      }
      if (!datalistPick) return false;
      if (nativeInputValueSetter && nativeInputValueSetter.set) nativeInputValueSetter.set.call(el, datalistPick);
      else el.value = datalistPick;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      el.dispatchEvent(new Event("blur", { bubbles: true }));
      return String(el.value || "").trim() === datalistPick;
    }
    if (nativeInputValueSetter && nativeInputValueSetter.set) {
      nativeInputValueSetter.set.call(el, value);
    } else {
      el.value = value;
    }
    // Standard events (minimal set that frameworks need)
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));

    // Salesforce Experience Cloud comboboxes (type=search / aria-autocomplete list):
    // Ulster phone country code uses role=textbox + aria-autocomplete=list
    var isSearch =
      type === "search" ||
      el.getAttribute("role") === "combobox" ||
      el.getAttribute("aria-autocomplete") === "list";
    if (isSearch) {
      try {
        el.focus();
        el.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
      } catch (e3) { /* ignore */ }
      var picked = await pickLightningComboboxOption(el, value, meta && meta.crmKey, meta && meta.guard);
      // Honest success: combobox only counts if a real option was selected
      if (!picked) {
        el.dispatchEvent(new Event("blur", { bubbles: true }));
        return false;
      }
      el.dispatchEvent(new Event("blur", { bubbles: true }));
      try {
        var rootCb = el.getRootNode && el.getRootNode();
        if (rootCb && rootCb.host) {
          rootCb.host.dispatchEvent(new Event("change", { bubbles: true }));
        }
      } catch (eHost) { /* ignore */ }
      return true;
    }

    el.dispatchEvent(new Event("blur", { bubbles: true }));
    // Notify host lightning-input of value change when inside open shadow
    try {
      var root = el.getRootNode && el.getRootNode();
      if (root && root.host) {
        root.host.value = value;
        root.host.dispatchEvent(new Event("change", { bubbles: true }));
      }
    } catch (e2) { /* ignore */ }
    return true;
  }

  // Fallback (unusual element types)
  el.value = value;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}

var COUNTRY_OWN_NAMES = null;

/** The country whose own name is this text, even when another country also uses it as an alias ("Congo"). */
function countryOwnName(text) {
  if (!COUNTRY_OWN_NAMES) {
    COUNTRY_OWN_NAMES = Object.create(null);
    COUNTRIES.forEach(function (row) {
      var name = row.split("|")[0];
      COUNTRY_OWN_NAMES[plainWords(name)] = name;
    });
  }
  return COUNTRY_OWN_NAMES[plainWords(text)] || "";
}

/** The country a portal option names, including a reversed label such as "Korea, Democratic People's Republic of". */
function optionCountry(label) {
  var text = String(label || "").replace(/\s*[\[(][A-Za-z]{2,3}[\])]\s*$/, "").trim();
  var comma = text.indexOf(",");
  var spellings = comma > 0 ? [text, text.slice(comma + 1) + " " + text.slice(0, comma)] : [text];
  for (var i = 0; i < spellings.length; i++) {
    var country = countryOwnName(spellings[i]) || resolveCountry(spellings[i], false);
    if (country) return country;
  }
  return "";
}

/**
 * The country a strict-gated option names: its own name, a table alias, a demonym on a
 * nationality list, or the core before a trailing qualifier such as "(People's Republic of)".
 * "" when the option names nothing the table knows (a historical name or territory).
 */
function strictOptionCountry(label, crmKey) {
  var raw = String(label || "").trim();
  var core = raw.replace(/\s*\([^)]*\)\s*$/, "").replace(/\s*\[[^\]]*\]\s*$/, "").trim();
  var bases = [raw, core];
  for (var i = 0; i < bases.length; i++) {
    var text = bases[i];
    if (!text) continue;
    var comma = text.indexOf(",");
    var spellings = comma > 0 ? [text, text.slice(comma + 1) + " " + text.slice(0, comma)] : [text];
    for (var s = 0; s < spellings.length; s++) {
      var country = countryOwnName(spellings[s]) || resolveCountry(spellings[s], false) ||
        (crmKey === "nationality" ? resolveCountry(spellings[s], true) : "");
      if (country) return country;
    }
  }
  return "";
}

/**
 * The one option a strict country list may take for a CRM value, or null. Eligible options
 * resolve to the wanted country or match a candidate label exactly. With several eligible
 * options only a unique exact match (the CRM value itself, or a declared portal valueMap
 * label) wins; an unknown CRM country with no declared label never fills. An option that
 * resolves to a different known country is never eligible, even when a shared alias (for
 * example "Congo", an alias of both Congos) makes its label a candidate: with no DRC
 * option in the list the control stays blank rather than take Congo. An option resolving
 * to no known country (a declared mapped label such as the long UK label) stays eligible
 * only on an exact candidate match, under the uniqueness rules below.
 */
function pickStrictCountryOption(list, rawValue, candidates, crmKey, wantedCountry, mappedCandidates, isPlaceholder, textOf, valueOf) {
  var candPlains = candidates.map(function (c) { return plainWords(c); });
  var eligible = [];
  list.forEach(function (item) {
    if (isPlaceholder(item)) return;
    var text = textOf(item) || "";
    var val = valueOf(item) || "";
    var resolved = strictOptionCountry(text, crmKey);
    if (wantedCountry && resolved && resolved !== wantedCountry) return;
    var exactCand = candPlains.indexOf(plainWords(text)) >= 0 || candPlains.indexOf(plainWords(val)) >= 0;
    if ((wantedCountry && resolved === wantedCountry) || exactCand) {
      eligible.push({ item: item, exactCand: exactCand });
    }
  });
  if (!wantedCountry && !mappedCandidates) {
    var exactOnly = eligible.filter(function (e) { return e.exactCand; });
    return exactOnly.length === 1 ? exactOnly[0].item : null;
  }
  if (!eligible.length) return null;
  if (eligible.length === 1) return eligible[0].item;
  var rawPlain = plainWords(rawValue);
  var rawExact = eligible.filter(function (e) {
    return plainWords(textOf(e.item)) === rawPlain || plainWords(valueOf(e.item)) === rawPlain;
  });
  if (rawExact.length === 1) return rawExact[0].item;
  // Several labels can name one country (a plain name beside a qualified variant): the
  // option whose text is the country's own name is the plain one.
  var canonicalExact = eligible.filter(function (e) {
    return plainWords(textOf(e.item)) === plainWords(wantedCountry);
  });
  if (canonicalExact.length === 1) return canonicalExact[0].item;
  if (mappedCandidates && mappedCandidates.length) {
    var mapPlains = mappedCandidates.map(function (c) { return plainWords(c); });
    var mappedExact = eligible.filter(function (e) {
      return mapPlains.indexOf(plainWords(textOf(e.item))) >= 0 ||
        mapPlains.indexOf(plainWords(valueOf(e.item))) >= 0;
    });
    if (mappedExact.length === 1) return mappedExact[0].item;
  }
  return null;
}

/** A country's own name followed by every alias the country table holds for it. */
function countryAliases(text) {
  var country = resolveCountry(text, false);
  var names = country ? [country] : [];
  COUNTRIES.forEach(function (row) {
    var parts = row.split("|");
    if (parts[0] === country && parts[2]) names = names.concat(parts[2].split(","));
  });
  return names;
}

function isCountryKey(crmKey) {
  return crmKey === "studyCountry" || crmKey === "countryName" || crmKey === "employmentCountry" ||
    crmKey === "permanentCountry" || crmKey === "passportIssueNation" || crmKey === "countryOfBirth" ||
    crmKey === "currentDomicile" || crmKey === "visaCountry" || crmKey === "visaRefusalCountry" ||
    crmKey === "nationality" || crmKey === "citizenshipCountry";
}

/**
 * Option text the active portal declares for a CRM value (`valueMaps`), or null when the
 * portal has no map for the key. A mapped key offers only these options; a CRM value
 * the map omits offers none, so the control stays for staff.
 * @param {string} crmKey
 * @param {string} value
 * @returns {string[]|null}
 */
function portalValueMap(crmKey, value) {
  var maps = ACTIVE_PORTAL && ACTIVE_PORTAL.valueMaps;
  if (!maps || !maps[crmKey]) return null;
  var byValue = maps[crmKey];
  var wanted = normalize(value);
  return Object.prototype.hasOwnProperty.call(byValue, wanted) ? byValue[wanted].slice() : [];
}

/**
 * Expand a CRM value into portal combobox candidates (UK HE / Sunderland).
 * Tried in order; first that matches a live option wins.
 * @param {string} crmKey
 * @param {string} value
 * @returns {string[]}
 */
function expandComboboxCandidates(crmKey, value) {
  var v = (value || "").trim();
  var portalOptions = portalValueMap(crmKey, v);
  if (portalOptions) return portalOptions;
  var out = [];
  function add(x) {
    if (!x || typeof x !== "string") return;
    var t = x.trim();
    if (!t) return;
    if (out.indexOf(t) === -1) out.push(t);
  }
  add(v);

  if (crmKey === "grade" || crmKey === "gpa") {
    var n = normalize(v);
    // Sunderland live Grade picklist (exact, verified 2026-07-31):
    // First Class | Upper Second | Lower Second | Third Class | Unclassified |
    // Aegrotat | Commendation | Distinction | Merit | Pass | Failed Award | Other
    if (/2\s*:\s*1|two division one|upper second|2\.1|ii\.?i\b|class two division one/.test(n)) {
      add("Upper Second"); // exact Sunderland option, try first
      add("Upper Second Class Honours (2:1)");
      add("Upper Second Class Honours");
      add("Upper Second Class (2:1)");
      add("2:1");
      add("2.1");
      add("Class Two Division One Honours");
      add("Second Class Honours, Upper Division");
      add("Second Class Honours Upper Division");
      add("II.i");
    }
    if (/2\s*:\s*2|two division two|lower second|2\.2|ii\.?ii\b/.test(n)) {
      add("Lower Second"); // exact Sunderland option
      add("Lower Second Class Honours (2:2)");
      add("Lower Second Class Honours");
      add("2:2");
      add("Class Two Division Two Honours");
    }
    if (/first class|1st|first-class|\b1\s*:\s*1\b/.test(n)) {
      add("First Class"); // exact Sunderland option
      add("First Class Honours");
      add("1st");
    }
    if (/third|3rd|\biii\b/.test(n)) {
      add("Third Class"); // exact Sunderland option
      add("Third Class Honours");
    }
    if (/distinction/.test(n)) add("Distinction");
    if (/merit/.test(n)) add("Merit");
    // Negation-aware (Batch B review): "Not Passed" / "Failed" / "Unsuccessful" must
    // never offer a "Pass" candidate (an exact PASS hit on a result select would be a
    // wrong-value fill). Negated grades add no candidate of their own here: no fail
    // label is guessed, so the raw CRM grade stands for staff (a portal's Other-grade
    // textbox takes it verbatim). Genuine pass values keep the previous expansion.
    if (/pass/.test(n) && !/(\b(not|no|never|without|did not|didn't|didnt)\s+(a\s+|the\s+)?(pass|passed|passing)\b|\bfail|unsuccessful|unpassed|\bnon pass\b)/.test(n)) add("Pass");
    if (/unclassified/.test(n)) add("Unclassified");
    if (/aegrotat/.test(n)) add("Aegrotat");
    if (/commendation/.test(n)) add("Commendation");
  }

  // A degree or qualification names its level; portal lists name the level ("Bachelor's degree BA/BSC").
  if (crmKey === "degree" || crmKey === "qualificationLevel" || crmKey === "qualificationType") {
    var nd = normalize(v);
    if (/\bbsc\b|\bba\b|\bbeng\b|\bbtech\b|\bb tech\b|\bllb\b|\bbcom\b|\bbba\b|\bbs\b|bachelor|undergrad|first degree/.test(nd)) {
      ["Bachelor's degree", "Bachelors degree", "Bachelor's", "Bachelors", "Bachelor", "Undergraduate degree"].forEach(add);
    }
    if (/\bmsc\b|\bma\b|\bmba\b|\bmeng\b|\bmres\b|\bmtech\b|\bm tech\b|\bllm\b|\bmphil\b|master|postgrad/.test(nd)) {
      ["Master's degree", "Masters degree", "Master's", "Masters", "Master", "Postgraduate degree"].forEach(add);
    }
    if (/\bphd\b|\bdphil\b|doctor/.test(nd)) ["Doctorate", "PhD", "Doctor of Philosophy"].forEach(add);
    if (/foundation/.test(nd)) ["Foundation degree", "Foundation"].forEach(add);
    if (/\bhnd\b|higher national diploma/.test(nd)) ["HND", "Higher National Diploma"].forEach(add);
    if (/\bhnc\b|higher national certificate/.test(nd)) ["HNC", "Higher National Certificate"].forEach(add);
    if (/a level|\ba2\b|advanced level/.test(nd)) ["A Level", "A Levels"].forEach(add);
    if (/gcse|o level|ordinary level|\bssc\b|secondary school certificate/.test(nd)) ["GCSE", "General Certificate of Secondary Education", "O Level"].forEach(add);
    if (/\bhsc\b|higher secondary|high school|intermediate/.test(nd)) ["High School Certificate", "Higher Secondary Certificate", "A Level"].forEach(add);
    if (/diploma/.test(nd)) add("Diploma");
    if (/certificate/.test(nd)) add("Certificate");
  }

  // Academic History "Qualification Level" ≠ step-1 "Highest Qualification"
  if (crmKey === "qualificationLevel") {
    var nql = normalize(v);
    // Sunderland Academic History: menu/option is "Higher Education" (verified live)
    if (/higher education|he\b|master|meng|msc|bachelor|beng|bsc|postgrad|undergrad|level\s*[67]|university|degree/.test(nql) || !nql) {
      add("Higher Education");
    }
    if (/further education|\bfe\b/.test(nql)) add("Further Education");
    if (/secondary|school|a\s*level|gcse/.test(nql)) add("Secondary Education");
    // legacy CRM values still expand to HE
    if (/master|meng|level\s*7|pg(t|r)?/.test(nql)) {
      add("Higher Education");
      add("Masters");
      add("Level 7");
    }
  }

  if (crmKey === "highestQualification") {
    var nq = normalize(v);
    if (/master|meng|msc|postgrad|level\s*7|pg(t|r)?|uk masters|higher education/.test(nq)) {
      // Step 1 "Highest Qualification" options on Sunderland Your details:
      add("UK Masters degree");
      add("Non-UK Master degree");
      add("Masters Degree");
      add("Master's Degree");
      add("Masters");
      add("Master");
      add("Postgraduate");
      add("Postgraduate Taught");
      add("Level 7");
    }
    if (/bachelor|beng|bsc|first degree|undergrad|level\s*6/.test(nq)) {
      add("UK First degree");
      add("Non-UK First degree");
      add("Bachelors");
      add("Bachelor's Degree");
      add("Undergraduate");
      add("Level 6");
    }
    if (/foundation|level\s*3|level\s*4/.test(nq)) {
      add("Foundation");
      add("Foundation Degree");
    }
    if (/phd|doctor|level\s*8/.test(nq)) {
      add("Doctorate");
      add("PhD");
      add("Level 8");
    }
  }

  if (crmKey === "qualificationType") {
    var nt = normalize(v);
    // Sunderland live codes: BA (Hons), BSc (Hons), BA, BENG, BENG (Hons), MA, MBA,
    // MENG, MSc, MSci, MPhil, PhD, PGDip, PGCert, … (verified 2026-07-31)
    if (/master of engineering|\bmeng\b/.test(nt)) {
      add("MENG"); // exact Sunderland option
      add("MEng");
      add("Master of Engineering");
      add("Master of Engineering (MENG)");
    }
    if (/master of science|\bmsc\b/.test(nt)) {
      add("MSc");
      add("Master of Science");
    }
    if (/\bma\b|master of arts/.test(nt)) add("MA");
    if (/\bmba\b|master of business/.test(nt)) add("MBA");
    if (/bachelor of engineering|\bbeng\b/.test(nt)) {
      add("BENG");
      add("BENG (Hons)");
      add("BEng");
      add("Bachelor of Engineering");
    }
    if (/\bbsc\b|bachelor of science/.test(nt)) {
      add("BSc (Hons)");
      add("BSc");
    }
    if (/\bba\b|bachelor of arts/.test(nt)) {
      add("BA (Hons)");
      add("BA");
    }
    if (/\bphd\b|doctor/.test(nt)) add("PhD");
  }

  if (crmKey === "awardStatus") {
    var na = normalize(v);
    // Sunderland live: Awarded | Exam to be taken | Pending Award | Still Studying | Not Awarded
    if (/award|complete|pass|confer|finish/.test(na) || !na) {
      add("Awarded");
      add("Completed");
      add("Passed");
      add("Conferred");
      add("Finished");
    }
    if (/pending|expect/.test(na)) {
      add("Pending Award");
      add("Pending");
      add("Expected");
    }
    if (/current|ongoing|studying|still/.test(na)) {
      add("Still Studying");
      add("In Progress");
      add("Current");
    }
    if (/exam|to be taken/.test(na)) add("Exam to be taken");
    if (/not award|fail/.test(na)) add("Not Awarded");
  }

  if (crmKey === "studyCountry" || crmKey === "countryName" || crmKey === "employmentCountry" ||
      crmKey === "permanentCountry" || crmKey === "passportIssueNation") {
    var nc = normalize(v);
    if (/united kingdom|\buk\b|great britain|england|scotland|wales|britain/.test(nc)) {
      // Ulster education Country select uses short "United Kingdom" (live 2026-07-31)
      add("United Kingdom");
      add("United Kingdom of Great Britain and Northern Ireland (the)");
      add("UK");
      add("Great Britain");
    }
    if (/united arab emirates|\buae\b/.test(nc)) {
      add("United Arab Emirates (the)");
      add("United Arab Emirates");
      add("UAE");
    }
    if (/jordan/.test(nc)) add("Jordan");
    if (/indonesia/.test(nc)) add("Indonesia");
  }

  // Year-only education picklists (and fallbacks from ISO dates)
  if (
    crmKey === "studyStartYear" ||
    crmKey === "studyEndYear" ||
    crmKey === "startDate" ||
    crmKey === "endDate" ||
    crmKey === "graduationYear"
  ) {
    var yMatch = String(v).trim().match(/(\d{4})/);
    if (yMatch) add(yMatch[1]);
  }

  // Ulster Results radios
  if (crmKey === "awardStatus") {
    var nas = normalize(v);
    if (/award|complete|finish|pass|granted|yes/.test(nas) && !/progress|pending|still/.test(nas)) {
      add("Completed");
      add("choice_Result.Completed");
    }
    if (/progress|current|ongoing|still|studying|pending/.test(nas)) {
      add("In Progress");
      add("choice_Result.In Progress");
    }
  }

  // Ulster Education Institution lookup
  if (crmKey === "institutionName") {
    var ni = normalize(v);
    if (/sheffield/.test(ni) && /university|uni/.test(ni)) {
      add("The University of Sheffield");
      add("University of Sheffield");
    }
    if (/other uk|not (on )?(the )?list/.test(ni)) add("Other UK institution");
    if (/other non.?uk|overseas/.test(ni)) add("Other non-UK institution");
  }

  if (crmKey === "funding") {
    var nf = normalize(v);
    if (/self/.test(nf)) {
      // Sunderland live option (ego-browser 2026-07-31): "Self-Funding"
      add("Self-Funding");
      // Ulster QA live radio (ego-browser 2026-07-31): "Self Funding" (no hyphen)
      add("Self Funding");
      add("Self_Funding");
      add("Self-Funded");
      add("Self Funded");
      add("Private");
    }
    if (/sponsor|company|employer/.test(nf)) {
      // Ulster QA live radio: "Sponsorship"
      add("Sponsorship");
      add("Sponsored");
      add("Sponsor");
      add("Company Sponsored");
      add("Employer Sponsored");
    }
    if (/scholar|bursar/.test(nf)) {
      add("Scholarship");
      add("Scholarship / Bursary");
      add("Bursary");
    }
    if (/student loan|loan|slc|sfas/.test(nf)) {
      add("Student Loan");
      add("Student Finance");
    }
    if (/other/.test(nf)) {
      add("Other");
      add("Other funding source");
    }
  }

      // Ulster Title picklist: Mr. (with period), Sunderland uses Mr without period
  if (crmKey === "title") {
    var nt = normalize(v);
    if (/^mr\.?$/.test(nt)) {
      add("Mr.");
      add("Mr");
    }
    if (/^mrs\.?$/.test(nt)) {
      add("Mrs.");
      add("Mrs");
    }
    if (/^ms\.?$/.test(nt)) {
      add("Ms.");
      add("Ms");
    }
    if (/^miss$/.test(nt)) add("Miss");
    if (/^dr\.?$/.test(nt)) {
      add("Dr.");
      add("Dr");
    }
    if (/^mx$/.test(nt)) add("MX");
  }

  // Ulster Sex Identifier / gender
  if (crmKey === "gender") {
    var ng = normalize(v);
    if (/^m(ale)?$/.test(ng)) add("Male");
    if (/^f(emale)?$/.test(ng)) add("Female");
    if (/other/.test(ng)) add("Other");
    if (/refus|prefer not|not say/.test(ng)) {
      add("Information Refused");
      add("Prefer not to say");
    }
  }

  // Ulster Ethnicity (live options include "Any other Asian background")
  if (crmKey === "ethnicity") {
    var ne = normalize(v);
    if (/indonesia|malay|asian|other asian/.test(ne) || !ne) {
      add("Any other Asian background");
    }
    if (/chinese/.test(ne)) add("Asian - Chinese or Chinese British");
    if (/indian/.test(ne)) add("Asian - Indian or Indian British");
    if (/pakistani/.test(ne)) add("Asian - Pakistani or Pakistani British");
    if (/bangladeshi/.test(ne)) add("Asian - Bangladeshi or Bangladeshi British");
    if (/arab/.test(ne)) add("Arab");
    if (/african|black african/.test(ne)) add("Black - African or African British");
    if (/caribbean/.test(ne)) add("Black - Caribbean or Caribbean British");
    if (/white|british|english|irish/.test(ne)) {
      add("White - British, Irish, Northern Irish, English, Scottish or Welsh");
      add("Any other White background");
    }
    if (/prefer not|not say/.test(ne)) add("Prefer not to say");
  }

  // Ulster Dependants
  if (crmKey === "dependants") {
    var nd = normalize(v);
    if (/^no|none|0$|no depend/.test(nd) || !nd) add("No Dependants");
    if (/child|young/.test(nd)) add("Young People/Children");
    if (/relative|friend/.test(nd)) add("Other Relative/Friends");
    if (/both/.test(nd)) add("Both Young people/children & Other relative/friends");
    if (/prefer not/.test(nd)) add("Prefer not to say");
  }

  // Ulster Current Domicile / nationality-style country lists
  if (crmKey === "currentDomicile" || crmKey === "nationality") {
    var ndom = normalize(v);
    if (/indonesia/.test(ndom)) add("Indonesia");
    if (/united kingdom|\buk\b|britain|england/.test(ndom)) {
      add("United Kingdom");
      add("United Kingdom of Great Britain and Northern Ireland (the)");
    }
    if (/united arab|\buae\b/.test(ndom)) {
      add("United Arab Emirates");
      add("United Arab Emirates (the)");
    }
  }

  // Ulster phone country code lookup: "United Kingdom (+44)"
  if (crmKey === "phoneCountryCode" || crmKey === "emergencyPhoneCountryCode") {
    var ncc = normalize(v);
    if (/united kingdom|\buk\b|\+?44|britain/.test(ncc) || !ncc) {
      add("United Kingdom (+44)");
      add("United Kingdom");
      add("+44");
    }
    if (/indonesia|\+?62/.test(ncc)) {
      add("Indonesia (+62)");
      add("Indonesia");
      add("+62");
    }
    if (/united arab|\buae\b|\+?971/.test(ncc)) {
      add("United Arab Emirates (UAE) (+971)");
      add("United Arab Emirates");
      add("+971");
    }
    if (/united states|\busa\b|\+?1\b/.test(ncc)) {
      add("United States (+1)");
      add("United States");
    }
  }

  // Ulster Employment Occupation SOC lookup (live 2026-07-31: typed "Software" →
  // "Programmers and Software Development Professionals")
  if (crmKey === "occupation" || crmKey === "cvCurrentJobTitle" || crmKey === "jobTitle") {
    var noc = normalize(v);
    if (/software|programmer|developer|engineer|coding|full.?stack|react|ios|web/.test(noc)) {
      add("Programmers and Software Development Professionals");
      add("Software Developer");
      add("Software Engineer");
    }
    if (/intern/.test(noc) && /software|engineer|developer/.test(noc)) {
      add("Programmers and Software Development Professionals");
    }
    if (/data scientist|machine learning|ai engineer/.test(noc)) {
      add("Programmers and Software Development Professionals");
      add("Data Scientists");
    }
    if (/manager|management/.test(noc) && !/software/.test(noc)) {
      add("Managers and Directors");
    }
    if (/teacher|lecturer|tutor/.test(noc)) {
      add("Teaching Professionals");
    }
    if (/nurse|medical|doctor|clinical/.test(noc)) {
      add("Health Professionals");
    }
  }

        // Ulster NEW NOMINATED CONTACT: Relationship To You? radios (live 2026-07-31)
  // Options: Parent · Guardian · Host · Grandparent · Spouse · Sibling · Other · Next of Kin
  if (crmKey === "emergencyRelationship") {
    var nr = normalize(v);
    if (/parent|mother|father|mum|mom|dad/.test(nr)) {
      add("Parent");
      add("parentPicklist");
    }
    if (/guardian/.test(nr)) {
      add("Guardian");
      add("guardianPicklist");
    }
    if (/host/.test(nr)) {
      add("Host");
      add("hostPicklist");
    }
    if (/grandparent|grandmother|grandfather/.test(nr)) {
      add("Grandparent");
      add("choice_Grandparent");
    }
    if (/spouse|wife|husband|partner/.test(nr)) {
      add("Spouse");
      add("choice_Spouse");
    }
    if (/sibling|brother|sister/.test(nr)) {
      add("Sibling");
      add("choice_Sibling");
    }
    if (/next of kin|nextofkin|kin/.test(nr)) {
      add("Next of Kin");
      add("choice_NextofKin");
    }
    if (/other|family|relative|friend/.test(nr) && !/parent|guardian|host|grand|spouse|sibling|kin/.test(nr)) {
      add("Other");
      add("choice_Other");
    }
        // CRM often stores "Family" / "Relative", prefer Parent for demo family contact
    if (/^family$|^relative$/.test(nr)) {
      add("Parent");
      add("Next of Kin");
      add("Other");
    }
  }

  // Yes/No radios (Ulster previous apply / previous name, Sunderland hasUniversityDegree)
  if (
    crmKey === "hasUniversityDegree" ||
    crmKey === "hasTwoYearsWorkExperience" ||
    crmKey === "previouslyApplied" ||
    crmKey === "previousName" ||
    crmKey === "englishFirstLanguage"
  ) {
    var ny = normalize(v);
    if (/^(y|yes|true|1)$/.test(ny) || (/yes|have|hold/.test(ny) && !/no/.test(ny))) {
      add("Yes");
    }
    if (/^(n|no|false|0)$/.test(ny) || /^no\b/.test(ny)) {
      add("No");
    }
  }

  return out;
}

/**
 * Score how well a CRM candidate string matches a combobox option label.
 * Prefers pre-normalized candidate when provided.
 * @param {string} candidateNorm - already normalized candidate
 * @param {string} optionText
 * @param {string[]} [candidateTokens]
 * @returns {number}
 */
function scoreComboboxOption(candidateNorm, optionText, candidateTokens) {
  var c = candidateNorm;
  var t = normalize(optionText);
  if (!c || !t || t === "no option found." || t === "no matches found.") return 0;
  if (t === c) return 100;
  // digit-aware: "2:1" vs "2.1" vs "2 1"
  var cDigits = c.replace(/[^a-z0-9]/g, "");
  var tDigits = t.replace(/[^a-z0-9]/g, "");
  if (cDigits.length >= 2 && cDigits === tDigits) return 95;
  if (t.startsWith(c) || c.startsWith(t)) return 85;
  if (t.includes(c) || c.includes(t)) return 70;
  // token overlap
  var cTok = candidateTokens || c.split(/\s+/).filter(function (w) { return w.length > 1; });
  var tSet = new Set(t.split(/\s+/));
  var hits = 0;
  for (var i = 0; i < cTok.length; i++) if (tSet.has(cTok[i])) hits++;
  if (cTok.length && hits / cTok.length >= 0.6) return 55 + Math.round((hits / cTok.length) * 20);
  return 0;
}

/**
 * Collect option elements scoped to the open combobox near inputEl.
 * Avoids whole-document walks over thousands of Sunderland picklist nodes.
 * @param {Element} inputEl
 * @returns {Element[]}
 */
function getScopedComboboxOptions(inputEl) {
  var out = [];
  var seen = typeof WeakSet !== "undefined" ? new WeakSet() : null;

  function addOpts(root) {
    if (!root || !root.querySelectorAll) return;
    var nodes = root.querySelectorAll(
      "[role='option'], lightning-base-combobox-item, .slds-listbox__option"
    );
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (seen) {
        if (seen.has(n)) continue;
        seen.add(n);
      }
      // Prefer visible options
      try {
        var r = n.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue;
      } catch (e) { /* keep */ }
      out.push(n);
    }
  }

  function walkShadow(root, depth) {
    if (!root || depth > 8) return;
    addOpts(root);
    try {
      var all = root.querySelectorAll ? root.querySelectorAll("*") : [];
      for (var j = 0; j < all.length; j++) {
        if (all[j].shadowRoot) walkShadow(all[j].shadowRoot, depth + 1);
      }
    } catch (e2) { /* ignore */ }
  }

  // 1. aria-controls / aria-owns on input or host
  var controlledIds = [];
  try {
    var hosts = [inputEl];
    var rn = inputEl.getRootNode && inputEl.getRootNode();
    if (rn && rn.host) hosts.push(rn.host);
    for (var h = 0; h < hosts.length; h++) {
      var el = hosts[h];
      if (!el || !el.getAttribute) continue;
      var ac = el.getAttribute("aria-controls") || el.getAttribute("aria-owns") || "";
      if (ac) {
        ac.split(/\s+/).forEach(function (id) {
          if (id) controlledIds.push(id);
        });
      }
    }
  } catch (e3) { /* ignore */ }

  for (var c = 0; c < controlledIds.length; c++) {
    var byId = null;
    var cid = controlledIds[c];
    try {
      byId = document.getElementById(cid);
    } catch (e4) { /* ignore */ }
    if (!byId) {
      // Search in open shadows for id
      var esc =
        typeof CSS !== "undefined" && CSS.escape
          ? CSS.escape(cid)
          : String(cid).replace(/([^a-zA-Z0-9_-])/g, "\\$1");
      try {
        var deepId = querySelectorAllDeep("#" + esc);
        if (deepId[0]) byId = deepId[0];
      } catch (e4b) { /* ignore */ }
    }
    if (byId) walkShadow(byId, 0);
  }

  // 2. Nearest lightning-combobox / slds-combobox host
  if (!out.length) {
    var node = inputEl;
    for (var d = 0; d < 12 && node; d++) {
      var tag = (node.tagName || "").toLowerCase();
      if (
        tag === "lightning-combobox" ||
        tag === "lightning-base-combobox" ||
        (node.classList && (node.classList.contains("slds-combobox") || node.classList.contains("slds-form-element")))
      ) {
        walkShadow(node, 0);
        if (node.shadowRoot) walkShadow(node.shadowRoot, 0);
        if (out.length) break;
      }
      try {
        var rootN = node.getRootNode && node.getRootNode();
        if (rootN && rootN.host) node = rootN.host;
        else node = node.parentElement;
      } catch (e5) {
        node = node.parentElement;
      }
    }
  }

  // 3. Visible listboxes only (not whole-document option dump)
  if (!out.length) {
    var listboxes = querySelectorAllDeep("[role='listbox'], .slds-listbox, .slds-dropdown");
    for (var lb = 0; lb < listboxes.length; lb++) {
      try {
        var rect = listboxes[lb].getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) walkShadow(listboxes[lb], 0);
      } catch (e6) { /* ignore */ }
    }
  }

  // 4. Last resort: visible options only (never score display:none catalog dumps)
  if (!out.length) {
    var any = querySelectorAllDeep(
      "[role='option'], lightning-base-combobox-item, .slds-listbox__option"
    );
    for (var a = 0; a < any.length; a++) {
      try {
        var rr = any[a].getBoundingClientRect();
        if (rr.width > 0 && rr.height > 0) out.push(any[a]);
      } catch (e7) { /* ignore */ }
    }
  }

  return out;
}

/**
 * After typing into a Lightning combobox search input, click the best matching option.
 * Options are scoped to the open listbox (not the whole document).
 * Waits briefly for async Lightning rendering.
 * @param {Element} inputEl
 * @param {string} value
 * @param {string} [crmKey]
 * @returns {Promise<boolean>}
 */
async function pickLightningComboboxOption(inputEl, value, crmKey, guard) {
  var candidates = expandComboboxCandidates(crmKey || "", value);
  if (!candidates.length) return false;

  // Pre-normalize candidates once
  var candMeta = candidates.map(function (raw) {
    var n = normalize(raw);
    return {
      raw: raw,
      norm: n,
      tokens: n.split(/\s+/).filter(function (w) { return w.length > 1; }),
    };
  });

  // Filter input with best candidate text to shrink Lightning's async list
  try {
    var filterText = candidates[0];
    var setter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value"
    );
    if (setter && setter.set) setter.set.call(inputEl, filterText);
    else inputEl.value = filterText;
    inputEl.dispatchEvent(new Event("input", { bubbles: true }));
    inputEl.focus();
    inputEl.click();
  } catch (e0) { /* ignore */ }

  var options = [];
  var attempts = 8;
  for (var attempt = 0; attempt < attempts; attempt++) {
    options = getScopedComboboxOptions(inputEl);
    if (options.length > 0) break;
    if (!(await fillWait(40 + attempt * 35, guard))) return false;
    try {
      inputEl.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    } catch (e1) { /* ignore */ }
  }
  if (!options.length) return false;

  // Exact-label index first (O(O) once), then fuzzy only if needed
  var exactMap = Object.create(null);
  var optionTexts = [];
  for (var i = 0; i < options.length; i++) {
    var opt = options[i];
    var text = (
      opt.getAttribute("data-value") ||
      opt.getAttribute("title") ||
      opt.textContent ||
      ""
    ).replace(/\s+/g, " ").trim();
    optionTexts.push(text);
    var tn = normalize(text);
    if (tn && !exactMap[tn]) exactMap[tn] = { opt: opt, text: text };
  }

  var best = null;
  var bestScore = 0;
  var bestCandidate = "";

  for (var c = 0; c < candMeta.length; c++) {
    var cm = candMeta[c];
    if (exactMap[cm.norm]) {
      best = exactMap[cm.norm].opt;
      bestScore = 100;
      bestCandidate = cm.raw;
      break;
    }
  }

  if (bestScore < 100) {
    for (var oi = 0; oi < options.length; oi++) {
      var otext = optionTexts[oi];
      if (!otext || /no option found|no matches found|stage complete|stage not started/i.test(otext)) {
        continue;
      }
      for (var cj = 0; cj < candMeta.length; cj++) {
        var sc = scoreComboboxOption(candMeta[cj].norm, otext, candMeta[cj].tokens);
        if (sc > bestScore) {
          bestScore = sc;
          best = options[oi];
          bestCandidate = candMeta[cj].raw;
        }
      }
      if (bestScore >= 100) break;
    }
  }

  if (best && bestScore >= 55) {
    try {
      if (bestCandidate) {
        var setter2 = Object.getOwnPropertyDescriptor(
          window.HTMLInputElement.prototype,
          "value"
        );
        if (setter2 && setter2.set) setter2.set.call(inputEl, bestCandidate);
        else inputEl.value = bestCandidate;
        inputEl.dispatchEvent(new Event("input", { bubbles: true }));
      }
    } catch (e2) { /* ignore */ }
    try {
      return safeClick(best, "option");
    } catch (e3) {
      try {
        if (!safeClick(best, "option")) return false;
        return true;
      } catch (e4) {
        return false;
      }
    }
  }
  return false;
}

// ─── Autofill logic ─────────────────────────────────────────────────────

function plainWords(text) {
  return String(text || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
}

// Exam-name identity key for testBodyGate.otherNameSelector: NFKC-folded and
// stripped to Unicode letters/numbers, so punctuation/spacing variants match
// ("P.T.E. Core" = "PTE Core") while distinguishing characters survive
// (e.g. Japanese Eiken grade names that plainWords would reduce to the digit).
function examNameKey(text) {
  return String(text || "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

var COUNTRY_LOOKUP = null;

function countryLookup() {
  if (COUNTRY_LOOKUP) return COUNTRY_LOOKUP;
  var lookup = { names: Object.create(null), demonyms: Object.create(null) };
  function add(table, alias, country) {
    var key = plainWords(alias).replace(/^the /, "");
    if (key) table[key] = key in table && table[key] !== country ? "" : country;
  }
  COUNTRIES.forEach(function (row) {
    var parts = row.split("|");
    add(lookup.names, parts[0], parts[0]);
    (parts[2] ? parts[2].split(",") : []).forEach(function (alias) { add(lookup.names, alias, parts[0]); });
    (parts[1] ? parts[1].split(",") : []).forEach(function (alias) { add(lookup.demonyms, alias, parts[0]); });
  });
  COUNTRY_LOOKUP = lookup;
  return lookup;
}

/**
 * Canonical country for a country name, or for a demonym when `withDemonyms` is set.
 * "" when the text is empty, unknown, ambiguous, or lists several countries.
 */
function resolveCountry(text, withDemonyms) {
  var key = plainWords(text).replace(/^the /, "").replace(/ the$/, "");
  if (!key) return "";
  var lookup = countryLookup();
  var found = lookup.names[key];
  // A word two countries share ("Congo") means the country that owns it as its own name.
  if (found === "") found = countryOwnName(key);
  if (found === undefined && withDemonyms) {
    found = lookup.demonyms[key.replace(/ (citizen|national|citizenship)$/, "")];
  }
  return found || "";
}

function crmText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function crmYesNo(value) {
  var text = crmText(value).toLowerCase();
  return text === "yes" || text === "no" ? text : "";
}

function addressParts(address) {
  return [plainWords(address.line), plainWords(address.city),
    plainWords(address.postcode).replace(/ /g, ""), resolveCountry(address.country, false)];
}

/**
 * "same" or "different" for two complete addresses, "" when either is incomplete or one holds
 * the other plus extra text. The CRM sidebar joins the permanent address into one line, so a
 * strict subset is a joined line, not a different address.
 */
function addressRelation(a, b) {
  var x = addressParts(a);
  var y = addressParts(b);
  if (!x.every(Boolean) || !y.every(Boolean)) return "";
  if (x.every(function (part, index) { return part === y[index]; })) return "same";
  // Do not treat the same words in a different order as the same street address.
  // A joined sidebar line can include the other line plus city/postcode; leave that case manual.
  var otherPartsMatch = x.slice(1).every(function (part, index) { return part === y[index + 1]; });
  if (otherPartsMatch && (x[0].startsWith(y[0] + " ") || y[0].startsWith(x[0] + " "))) return "";
  return "different";
}

function addressKinds(map) {
  return {
    permanent: { line: map.permanentAddress, city: map.permanentCity, postcode: map.permanentPostcode, country: map.permanentCountry },
    present: { line: map.location, city: map.city, postcode: map.postcode, country: map.countryName },
  };
}

/** The first instant after a day, month, or year, or null when the date does not exist. */
function periodEnd(year, month, day) {
  if (year < 1900 || month < 1 || month > 12) return null;
  if (day === null) return new Date(year, month, 1);
  return day >= 1 && day <= new Date(year, month, 0).getDate() ? new Date(year, month - 1, day + 1) : null;
}

/**
 * True only when every reading of a recorded date lies wholly in the past. A month and year
 * ends with that month and a bare year with that year. Anything else is not a past date.
 */
function endedInPast(raw, now) {
  var text = crmText(raw);
  var m;
  var ends;
  if ((m = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ].*)?$/))) ends = [periodEnd(+m[1], +m[2], +m[3])];
  else if ((m = text.match(/^(\d{4})-(\d{1,2})$/))) ends = [periodEnd(+m[1], +m[2], null)];
  else if ((m = text.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/))) {
    // Day-first and month-first are both readings; one that is not a date drops out.
    ends = [periodEnd(+m[3], +m[2], +m[1]), periodEnd(+m[3], +m[1], +m[2])].filter(Boolean);
  } else if ((m = text.match(/^(\d{1,2})[\/.-](\d{4})$/))) ends = [periodEnd(+m[2], +m[1], null)];
  else if ((m = text.match(/^(?:(\d{1,2})\s+)?([A-Za-z]{3,9})\.?\s+(\d{4})$/))) {
    var word = m[2].toLowerCase();
    var month = SPLIT_MONTHS.findIndex(function (name) { return name === word || name.slice(0, 3) === word || (word === "sept" && name === "september"); });
    ends = month < 0 ? [null] : [periodEnd(+m[3], month + 1, m[1] ? +m[1] : null)];
  } else if ((m = text.match(/^(\d{4})$/))) ends = [m[1] >= 1900 ? new Date(+m[1] + 1, 0, 1) : null];
  else ends = [null];
  return ends.length > 0 && ends.every(function (end) { return end && end.getTime() <= now.getTime(); });
}

// CRM keys the CRM never sends, built from the ones it does. Staff chose these pairings:
// birth country follows nationality, country of residence follows the address country,
// and the programme intake is the CRM's start month and year.
// The portal answers below fill only on the portal that maps them. An answer the CRM cannot
// settle is "", so the control stays for staff. Passport nation follows nationality, and
// "applying from within the UK" follows the current country, never nationality.
/**
 * A category answer from the active portal's `categoryAnswers[key]`: { source, rules, exact, fallback }.
 * The first rule whose pattern matches the CRM text wins, then an option the CRM text equals, then the fallback.
 * "" when the CRM has no source text.
 */
function categoryAnswer(key, map) {
  var spec = ACTIVE_PORTAL && ACTIVE_PORTAL.categoryAnswers && ACTIVE_PORTAL.categoryAnswers[key];
  var text = spec ? crmText(map[spec.source]) : "";
  if (!text) return "";
  var rules = spec.rules || [];
  for (var i = 0; i < rules.length; i++) {
    if (new RegExp(rules[i][0], "i").test(text)) return rules[i][1];
  }
  var words = function (value) { return plainWords(String(value).replace(/&/g, " and ")); };
  var exact = (spec.exact || []).find(function (option) { return words(option) === words(text); });
  return exact || spec.fallback || "";
}

/**
 * Split a street line whose first comma part starts with a house number ("12 Baker Street,
 * Marylebone") into {house, name}. A first part that does not start with a number token gives
 * no house number, and the whole line stays the street name.
 */
function houseStreetParts(locationText) {
  var text = crmText(locationText);
  var parts = text.split(",").map(function (part) { return part.trim(); }).filter(Boolean);
  if (!parts.length) return { house: "", name: "" };
  var tokens = parts[0].split(/\s+/).filter(Boolean);
  var first = tokens[0] || "";
  if (!/^(\d{1,6}[A-Za-z]?|\d{1,6}\/\d{1,6})$/.test(first)) return { house: "", name: text };
  var rest = tokens.slice(1).join(" ");
  var nameParts = (rest ? [rest] : []).concat(parts.slice(1));
  return { house: first, name: nameParts.join(", ") };
}

/** The country a text names anywhere in it (for example a previous-study record), or "". */
function countryMentionedIn(text) {
  var words = " " + plainWords(text) + " ";
  var found = "";
  COUNTRIES.forEach(function (row) {
    if (found) return;
    var name = row.split("|")[0];
    if (words.indexOf(" " + plainWords(name) + " ") >= 0) found = name;
  });
  return found;
}


function passportSuffixForKey(key) {
  var m = String(key || "").match(/^(.+?)([2-9])$/);
  return m ? m[2] : "";
}

function passportRecordView(fieldMap, suffix) {
  if (!suffix) return fieldMap;
  var view = {};
  Object.keys(fieldMap).forEach(function (k) {
    if (k.length > suffix.length && k.slice(-suffix.length) === suffix) view[k.slice(0, -suffix.length)] = fieldMap[k];
  });
  return view;
}

/** Possession evidence for a passport claim: a Yes flag or a passport number, never when the flag says No. */
function passportEvidence(map) {
  var flag = crmYesNo(map.hasPassport);
  if (flag === "no") return false;
  return flag === "yes" || Boolean(crmText(map.passportNumber));
}

/**
 * A "currently hold a valid passport" answer. Yes needs possession evidence plus an expiry
 * known to month precision that has not passed. A past expiry, an unknown or bare-year
 * expiry, and every other unsettled case stay blank for staff; an explicit No flag answers No.
 */
function validPassportAnswer(map) {
  var flag = crmYesNo(map.hasPassport);
  if (flag === "no") return "No";
  if (!passportEvidence(map)) return "";
  // The same parser that fills the split expiry selects decides validity, so every
  // spelling it accepts ("2025/12/31" included) counts the same way here.
  var parts = splitDateParts(map.passportExpiryDate);
  if (!parts || !parts.y || !parts.m) return "";
  var end = periodEnd(Number(parts.y), Number(parts.m), parts.d ? Number(parts.d) : null);
  if (!end) return "";
  return end.getTime() <= Date.now() ? "" : "Yes";
}

/**
 * True when a passport value already on the page could belong to a different passport
 * than the copied record, so no gated passport value may be filled beside it.
 * Applies only where the portal declares `passportGateKeys`, and only to the controls
 * and split-date specs that portal actually declares: an existing number must match
 * the copied number, a populated issue-country selection must resolve (as the strict
 * country picker resolves options) to the copied issue nation's country, and every
 * populated issue/expiry part must match the copied part for that select, tested on
 * the selected option itself. A populated value the copied record cannot confirm (no
 * copied number, issue nation or part, or a different resolved country) is a conflict.
 * Blank controls never conflict, and a missing control or spec is a no-op.
 */
function passportPageConflicts(fieldMap, suffix) {
  if (!ACTIVE_PORTAL || !(ACTIVE_PORTAL.passportGateKeys || []).length) return false;
  suffix = suffix || "";
  var numberEl = null;
  [].concat((ACTIVE_PORTAL.selectorOverrides || {})["passportNumber" + suffix] || []).forEach(function (selector) {
    if (numberEl) return;
    try { numberEl = document.querySelector(selector); } catch (error) { /* invalid selector */ }
  });
  var existingNumber = numberEl ? String(numberEl.value || "").trim() : "";
  if (existingNumber) {
    var copiedNumber = crmText(fieldMap.passportNumber);
    var keyOf = function (text) { return String(text || "").replace(/[^a-z0-9]/gi, "").toUpperCase(); };
    if (!copiedNumber || keyOf(existingNumber) !== keyOf(copiedNumber)) return true;
  }
  // Issue country: a populated non-placeholder selection the copied record cannot
  // confirm (no copied issue nation, or a different resolved country) conflicts.
  // An option resolving to no known country confirms only on an exact text match
  // against the copied nation (or its resolved country), as in the strict picker.
  var nationEl = null;
  [].concat((ACTIVE_PORTAL.selectorOverrides || {})["passportIssueNation" + suffix] || []).forEach(function (selector) {
    if (nationEl) return;
    try { nationEl = document.querySelector(selector); } catch (error) { /* invalid selector */ }
  });
  if (nationEl && nationEl.tagName === "SELECT" && nationEl.selectedIndex >= 0) {
    var nationCurrent = nationEl.options[nationEl.selectedIndex];
    var nationPlaceholder = !String(nationEl.value || "").trim() || (nationEl.selectedIndex === 0 &&
      /^(select\b.*|choose\b.*|please\b.*|-+|)$/i.test(String(nationCurrent && nationCurrent.textContent || "").trim()));
    if (nationCurrent && !nationPlaceholder) {
      var copiedNation = crmText(fieldMap.passportIssueNation);
      if (!copiedNation) return true;
      var copiedCountry = resolveCountry(copiedNation, false) || resolveCountry(copiedNation, true);
      var shownText = crmText(nationCurrent.textContent || nationCurrent.value || "");
      var shownCountry = strictOptionCountry(shownText, "passportIssueNation");
      if (shownCountry) {
        if (!copiedCountry || shownCountry !== copiedCountry) return true;
      } else if (plainWords(shownText) !== plainWords(copiedNation) &&
        plainWords(shownText) !== plainWords(copiedCountry)) return true;
    }
  }
  // Issue and expiry split dates: the same whole-group part comparison for each
  // spec the portal declares. The selected option itself must represent the copied
  // part (splitDateSelectedMatches), so a duplicate option for the same part agrees.
  var splitConflicts = function (key) {
    var spec = (ACTIVE_PORTAL.splitDates || []).filter(function (entry) { return entry.key === key + suffix; })[0] || null;
    if (!spec) return false;
    var parts = splitDateParts(fieldMap[key]);
    var entries = [["day", parts && parts.d], ["month", parts && parts.m], ["year", parts && parts.y]];
    for (var i = 0; i < entries.length; i++) {
      var selector = spec[entries[i][0]];
      if (!selector) continue;
      var select = null;
      try { select = document.querySelector(selector); } catch (error) { /* invalid selector */ }
      if (!select || select.tagName !== "SELECT") continue;
      var current = select.options[select.selectedIndex];
      if (!current) continue;
      var placeholder = !String(select.value || "").trim() || (select.selectedIndex === 0 &&
        /^(month|year|day|select\b.*|choose\b.*|-+|)$/i.test(String(current.textContent || "").trim()));
      if (placeholder) continue;
      if (!entries[i][1]) return true;
      if (!splitDateSelectedMatches(select, entries[i][1], entries[i][0])) return true;
    }
    return false;
  };
  if (splitConflicts("passportIssueDate")) return true;
  if (splitConflicts("passportExpiryDate")) return true;
  return false;
}

/**
 * Split a previous full name into first, middle and last parts. A particle surname after a
 * clear given name ("Maria de la Cruz") stays whole as the last name, so it is never split
 * into three names. A leading particle token is ambiguous (it may be a given name such as
 * Ben in "Ben van der Berg", or the start of a surname), so a multi-token name that starts
 * with one stays manual with no parts filled. A single token is the last name; two tokens
 * are first and last.
 */
var SURNAME_PARTICLES = ("de|del|della|di|da|do|dos|das|du|des|le|la|el|van|vanden|vander|von|der|den|ten|ter|al|bin|ibn|ben|bar|af|av|zu|zum|zur").split("|");
function previousNameParts(map) {
  var tokens = crmText(map.previousName).split(/\s+/).filter(Boolean);
  if (!tokens.length) return { first: "", middle: "", last: "" };
  // A multi-token name starting with a particle token is ambiguous: the token may be a
  // given name ("Ben van der Berg", "Al Smith") or a surname start ("de la Cruz" alone).
  // Leave every part manual rather than putting the whole name in the surname box.
  if (tokens.length > 1 && SURNAME_PARTICLES.indexOf(plainWords(tokens[0])) >= 0) {
    return { first: "", middle: "", last: "" };
  }
  var surnameStart = -1;
  for (var i = 1; i < tokens.length; i++) {
    if (SURNAME_PARTICLES.indexOf(plainWords(tokens[i])) >= 0) { surnameStart = i; break; }
  }
  if (surnameStart > 0) {
    return {
      first: tokens[0],
      middle: tokens.slice(1, surnameStart).join(" "),
      last: tokens.slice(surnameStart).join(" "),
    };
  }
  if (tokens.length === 1) return { first: "", middle: "", last: tokens[0] };
  return {
    first: tokens[0],
    middle: tokens.length > 2 ? tokens.slice(1, -1).join(" ") : "",
    last: tokens[tokens.length - 1],
  };
}

var DERIVED_KEYS = {
  countryOfBirth: function (map) { return map.nationality; },
  // Citizenship and passport country follow nationality (Approved Rules); the canonical country
  // name is what a country list matches on.
  citizenshipCountry: function (map) { return resolveCountry(map.nationality, true); },
  houseNumber: function (map, parsed) { return houseStreetParts((parsed && parsed.location) || map.location).house; },
  streetName: function (map, parsed) { return houseStreetParts((parsed && parsed.location) || map.location).name; },
  hasPassport: function (map) { return validPassportAnswer(map); },
  requiresUkVisa: function (map) {
    // No only for a UK national. Every other case stays manual: a visa record in the
    // CRM cannot settle whether a student visa is required for this application.
    return resolveCountry(map.nationality, true) === "United Kingdom" ? "No" : "";
  },
  previousUkStudy: function (map) {
    // Yes only from the structured study destination of a previous-study record naming
    // the UK. Free text mentioning the UK, and study recorded for any other country,
    // stay manual: neither proves where the previous study took place.
    return resolveCountry(map.previousStudyDestination, false) === "United Kingdom" ? "Yes" : "";
  },
  qualificationDateType: function (map) {
    // Same source as the date box it sits beside (the CRM end date), at month precision.
    // A missing, bare-year, or unparseable end date leaves the radio manual.
    var parts = splitDateParts(map.endDate);
    if (!parts || !parts.y || !parts.m || Number(parts.y) < 1900) return "";
    var endTime = String(map.endDate || "").match(/[Tt ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?\s*(Z|[+-](\d{2}):?(\d{2}))?/);
    if (endTime && (Number(endTime[1]) > 23 || Number(endTime[2]) > 59 || (endTime[3] && Number(endTime[3]) > 59) || (endTime[5] && (Number(endTime[5]) * 60 + Number(endTime[6]) > 840)))) return "";
    return endedInPast(map.endDate, new Date()) ? "DateObtained" : "ExpectedResultDate";
  },
  qualificationLevelCode: function (map) {
    var text = crmText([map.degree, map.qualificationLevel, map.qualificationType].filter(crmText).join(" ")).toLowerCase();
    if (!text && !crmText(map.major)) return "";
    // Only a clear bachelor, master or doctoral degree name answers. Certificate or
    // diploma wording rejects every level, so a Doctoral Certificate is never a
    // doctoral degree; any other qualification name also stays manual for staff.
    if (/\b(certificates?|diplomas?)\b/.test(text)) return "";
    if (/\b(phd|dphil|doctorate|doctoral)\b|doctor of/.test(text)) return "PD";
    if (/\b(masters?|msc|m\.?sc|ma|m\.?a|mba|meng|m\.?eng|llm|mphil|mres)\b/.test(text)) return "MA";
    if (/\b(bachelors?|bsc|b\.?sc|ba|b\.?a|beng|b\.?eng|btech|b\.?tech|llb|bcom|bba|first degree)\b/.test(text)) return "BA";
    return "";
  },
  canadianCitizen: function (map) {
    var country = resolveCountry(map.nationality, true);
    return country ? (country === "Canada" ? "Yes" : "No") : "";
  },
  euNational: function (map) {
    var country = resolveCountry(map.nationality, true);
    return country ? (EU_COUNTRIES.indexOf(country) >= 0 ? "Yes" : "No") : "";
  },
  isBritishOrIrishCitizen: function (map) {
    var country = resolveCountry(map.nationality, true);
    if (!country) return "";
    return country === "United Kingdom" || country === "Ireland" ? "Yes" : "No";
  },
  hasFormerName: function (map) { return crmText(map.previousName) ? "Yes" : ""; },
  previousFirstName: function (map) { return previousNameParts(map).first; },
  previousMiddleName: function (map) { return previousNameParts(map).middle; },
  previousLastName: function (map) { return previousNameParts(map).last; },
  ukImmigrationStatus: function (map, parsed) {
    var residence = resolveCountry(map.currentDomicile || map.countryName || (parsed && parsed.countryName), false);
    var national = resolveCountry(map.nationality, true);
    // An answer that claims a passport needs passport evidence (a passport number or a
    // Yes flag), and never stands when the CRM flag says there is no passport.
    if (residence === "United Kingdom" && national === "United Kingdom" && passportEvidence(map)) return "I live in the UK and have a British Passport";
    if (residence && residence !== "United Kingdom") return "I do not live in the UK";
    if (residence === "United Kingdom" && national && national !== "United Kingdom" && passportEvidence(map)) return "I live in the UK and have an International Passport";
    return "";
  },
  englishQualificationChoice: function (map) {
    // Exact exam names only, compared as the complete test name. A name that merely
    // contains an exam word, and every other board's exam (Trinity included), stays blank.
    var text = plainWords(map.englishTestName);
    if (!text) return "";
    if (text === "ielts" || text === "ielts academic") return "IELTS";
    if (text === "toefl" || text === "toefl ibt") return "TOEFL";
    if (text === "cae" || text === "c1 advanced" || text === "c1 advanced exam cae" ||
      text === "cambridge c1 advanced" || text === "cambridge english c1 advanced" ||
      text === "c1 advanced cambridge english qualification" ||
      text === "c1 advanced exam cambridge english qualification") {
      return "C1 Advanced Exam (CAE) Cambridge English qualification";
    }
    if (text === "fce" || text === "b2 first" || text === "b2 first fce" ||
      text === "cambridge b2 first" || text === "cambridge english b2 first" ||
      text === "b2 first cambridge english qualification" ||
      text === "b2 first fce cambridge english qualification") {
      return "B2 First/FCE Cambridge English qualification";
    }
    return "";
  },
  expectedAgeOnEnrolment: function (map) {
    var dob = splitDateParts(map.dateOfBirth);
    var startYear = crmText(map.preferredStartYear);
    if (!dob || !dob.d || !/^\d{4}$/.test(startYear)) return "";
    var monthText = crmText(map.preferredStartMonth).toLowerCase();
    var month = 0;
    if (/^\d{1,2}$/.test(monthText)) month = Number(monthText);
    else if (monthText) {
      var idx = SPLIT_MONTHS.findIndex(function (name) { return name.indexOf(monthText) === 0 || name.slice(0, 3) === monthText; });
      if (idx >= 0) month = idx + 1;
    }
    if (!month || month < 1 || month > 12) return "";
    // A birthday in the intake month itself is ambiguous (the enrolment day within the
    // month is unknown), so the age stays blank for staff.
    if (month === Number(dob.m)) return "";
    var age = Number(startYear) - Number(dob.y);
    if (month < Number(dob.m)) age -= 1;
    return age >= 0 && age < 100 ? String(age) : "";
  },
  currentDomicile: function (map, parsed) { return map.countryName || parsed.countryName; },
  preferredIntake: function (map) {
    return map.preferredStartMonth && map.preferredStartYear
      ? String(map.preferredStartMonth).trim() + " " + String(map.preferredStartYear).trim()
      : "";
  },
  holdsBritishPassport: function (map) {
    var country = resolveCountry(map.nationality, true);
    // A portal whose passport pill autosaves and cannot be cleared (declared with
    // passportPillRequiresEvidence) answers only what the CRM passport record
    // establishes: an explicit no-passport flag answers No, and Yes needs both UK
    // nationality and passport possession evidence. Every other case stays manual.
    if (ACTIVE_PORTAL && ACTIVE_PORTAL.passportPillRequiresEvidence) {
      if (crmYesNo(map.hasPassport) === "no") return "No";
      if (!passportEvidence(map)) return "";
      // A known non-UK issuing country vetoes Yes; an unknown place (blank, a
      // city the resolver does not know, or Campora which carries no place field)
      // cannot settle it either way and stays with the nationality+evidence answer.
      var place = resolveCountry(map.passportPlaceOfIssue, false);
      if (place && place !== "United Kingdom") return "";
      return country === "United Kingdom" ? "Yes" : "";
    }
    return country ? (country === "United Kingdom" ? "Yes" : "No") : "";
  },
  holdsUkOrIrishPassport: function (map) {
    var country = resolveCountry(map.nationality, true);
    if (!country) return "";
    var ukOrIrish = country === "United Kingdom" || country === "Ireland";
    if (ACTIVE_PORTAL && ACTIVE_PORTAL.passportPillRequiresEvidence) {
      if (crmYesNo(map.hasPassport) === "no") return "No";
      if (!passportEvidence(map)) return "";
      var place = resolveCountry(map.passportPlaceOfIssue, false);
      if (place && place !== "United Kingdom" && place !== "Ireland") return "";
      return ukOrIrish ? "Yes" : "";
    }
    return ukOrIrish ? "Yes" : "No";
  },
  everHeldUkVisa: function (map) {
    if (resolveCountry(map.visaCountry, false) === "United Kingdom") return "Yes";
    return crmYesNo(map.hasVisaHistory) === "no" ? "No" : "";
  },
  // Yes only. The CRM holds one nationality, so it cannot prove that there is no British one.
  ukNational: function (map) {
    return resolveCountry(map.nationality, true) === "United Kingdom" ? "Yes" : "";
  },
  referenceFirstName: function (map) {
    var parts = crmText(map.referenceName).split(/\s+/).filter(Boolean);
    return parts.length > 1 ? parts[0] : "";
  },
  referenceLastName: function (map) {
    var parts = crmText(map.referenceName).split(/\s+/).filter(Boolean);
    return parts.length > 1 ? parts.slice(1).join(" ") : crmText(map.referenceName);
  },
  holdsEuPassport: function (map) {
    var country = resolveCountry(map.nationality, true);
    return country ? (EU_COUNTRIES.indexOf(country) >= 0 ? "Yes" : "No") : "";
  },
  passportIssueNation: function (map) { return resolveCountry(map.nationality, true); },
  applyingFromWithinUk: function (map, parsed) {
    var countries = [map.currentDomicile, map.countryName || parsed.countryName].filter(crmText).map(function (text) { return resolveCountry(text, false); });
    if (!countries.length || countries.some(function (country) { return !country || country !== countries[0]; })) return "";
    return countries[0] === "United Kingdom" ? "Yes" : "No";
  },
  agencyName: function () { return "SAMS Global"; },
  fullLegalName: function (map) {
    return [map.givenName, map.middleName, map.familyName].map(crmText).filter(Boolean).join(" ");
  },
  mailingSameAsPermanent: function (map) {
    var kinds = addressKinds(map);
    var relation = addressRelation(kinds.permanent, kinds.present);
    return relation === "same" ? "Yes" : relation === "different" ? "No" : "";
  },
  addCorrespondenceAddress: function (map) {
    var kinds = addressKinds(map);
    var relation = addressRelation(kinds.permanent, kinds.present);
    return relation === "same" ? "No" : relation === "different" ? "Yes" : "";
  },
  // A portal with one qualification title control gets "Level in Subject". Either part alone is used
  // as is, and a subject that already names the level is not prefixed again.
  qualificationTitle: function (map) {
    var level = crmText(map.degree);
    var subject = crmText(map.major);
    if (!level || !subject) return subject || level;
    var levelWords = plainWords(level);
    var subjectWords = plainWords(subject);
    if (subjectWords === levelWords || (" " + subjectWords + " ").indexOf(" " + levelWords + " ") >= 0) return subject;
    return level + " in " + subject;
  },
  // The award or expected date follows the course end date, but only when the CRM has no passing year.
  qualificationAwardDate: function (map) { return crmText(map.graduationYear) ? "" : map.endDate; },
  qualificationCompleted: function (map) { return endedInPast(map.endDate, new Date()) ? "Yes" : ""; },
  // A level-of-study list answer from the CRM degree text (portal categoryAnswers). Only
  // portals mapping this key ever compute it, and an unsettled degree text answers "".
  levelOfStudy: function (map) { return categoryAnswer("levelOfStudy", map); },
  // Category lists of a portal ("Select Qualification", "Select Subject", "Select Grade") answer from the
  // CRM education record. Only a list option that names the CRM value is chosen. Anything else is the
  // portal's own "Other", which reveals a free text box that the CRM value then fills.
  qualificationType: function (map) { return crmText(map.degree) ? "Academic" : ""; },
  qualificationCategory: function (map) { return categoryAnswer("qualificationCategory", map); },
  subjectCategory: function (map) { return categoryAnswer("subjectCategory", map); },
  gradeCategory: function (map) { return categoryAnswer("gradeCategory", map); },
  // An English test row in the CRM answers "Have you sat a relevant English test?" and picks the test type.
  englishTestTaken: function (map) { return crmText(map.englishTestName) ? "Yes" : ""; },
  englishTestType: function (map) { return categoryAnswer("englishTestType", map); },
  ukVisaRefusal: function (map) {
    var flag = crmYesNo(map.hasVisaRefusal);
    var refusalKeys = ["visaRefusalCountry", "visaRefusalType", "visaRefusalPurpose", "visaRefusalDates", "visaRefusalStartDate", "visaRefusalEndDate", "refusalReason"];
    var details = refusalKeys.some(function (key) { return [key, key + "2", key + "3", key + "4", key + "5"].some(function (k) { return crmText(map[k]); }); });
    if (flag === "no") return details ? "" : "No";
    return resolveCountry(map.visaRefusalCountry, false) === "United Kingdom" ? "Yes" : "";
  },
  // A general "ever refused any visa" question (LSBU): Yes only, from the general flag
  // or any refusal record. No is never written: the page default stays for staff to confirm.
  anyVisaRefusal: function (map) {
    var flag = crmYesNo(map.hasVisaRefusal);
    if (flag === "no") return "";
    var refusalKeys = ["visaRefusalCountry", "visaRefusalType", "visaRefusalPurpose", "visaRefusalDates", "visaRefusalStartDate", "visaRefusalEndDate", "refusalReason"];
    var details = refusalKeys.some(function (key) { return [key, key + "2", key + "3", key + "4", key + "5"].some(function (k) { return crmText(map[k]); }); });
    return flag === "yes" || details ? "Yes" : "";
  },
  // The revealed Other English details box takes the same CRM test record that answered Other.
  // A portal may word its Other option longer ("Other English qualification/test", ARU):
  // its declared category fallback counts as that Other answer, so the name box fills
  // only under the same fallback the test-type answer itself selected. Portals whose
  // fallback is "Other" (LSBU) or absent (Manchester, Bradford) behave exactly as before.
  otherEnglishLanguageExperience: function (map) {
    var answer = categoryAnswer("englishTestType", map);
    if (!answer) return "";
    if (answer === "Other") return crmText(map.englishTestName);
    var spec = ACTIVE_PORTAL && ACTIVE_PORTAL.categoryAnswers && ACTIVE_PORTAL.categoryAnswers.englishTestType;
    var fallback = spec ? crmText(spec.fallback) : "";
    return fallback && answer === fallback && /^other\b/i.test(fallback) ? crmText(map.englishTestName) : "";
  },
};

/**
 * Add each derived key the CRM lacks, but only when the active portal maps it, so a key
 * never reaches label matching on a portal that has no control for it.
 */
function withDerivedKeys(fieldMap) {
  var mapped = Object.keys(ACTIVE_PORTAL.selectorOverrides || {})
    .concat((ACTIVE_PORTAL.splitDates || []).map(function (spec) { return spec.key; }))
    .concat((ACTIVE_PORTAL.customDropdowns || []).map(function (spec) { return spec.key; }));
  // Keys a modal kind scope maps count as mapped too, so address peeling and derived
  // answers see the kind-specific keys (permanent versus present) the modal can take.
  (ACTIVE_PORTAL.modalKindScopes || []).forEach(function (scope) {
    Object.keys(scope.kinds || {}).forEach(function (kind) {
      Object.keys(scope.kinds[kind] || {}).forEach(function (key) {
        if (mapped.indexOf(key) < 0) mapped.push(key);
      });
    });
  });
  // Label-matched portals (UUID controls, no selectorOverrides to key on) opt in
  // per derived key (e.g. UCB houseNumber/streetName split from the address line).
  (ACTIVE_PORTAL.labelDerivedKeys || []).forEach(function (key) {
    if (mapped.indexOf(key) < 0) mapped.push(key);
  });
  var derived = {};
  // Address text may hold the country; residence answers read it, the same-address answers do not.
  var parsed = Object.assign({}, fieldMap, normalizeAddressText(fieldMap, mapped, true));
  // A portal may exclude named derivations (`derivedKeyExclusions`, opt-in per portal):
  // the excluded key then fills only from an explicit CRM value, never from a derivation
  // the approved rules do not sanction for that portal. Undeclared portals are unchanged.
  var derivedExclusions = (ACTIVE_PORTAL && ACTIVE_PORTAL.derivedKeyExclusions) || [];
  Object.keys(DERIVED_KEYS).forEach(function (key) {
    if (derivedExclusions.indexOf(key) >= 0) return;
    if (mapped.indexOf(key) === -1 || String(fieldMap[key] || "").trim()) return;
    var value = String(DERIVED_KEYS[key](fieldMap, parsed) || "").trim();
    if (value) derived[key] = value;
  });
  // Suffixed record copies (institutionName2, degree2, ...) derive the same way:
  // build a per-record view (only keys carrying that record's suffix, stripped to
  // base names - never plain record-1 values) and derive mapped suffixed keys
  // from it, so block-2+ controls take their own record's derived answers.
  var recordSuffixes = new Set();
  Object.keys(fieldMap).forEach(function (k) {
    var m = k.match(/^(.*?)([2-9])$/);
    if (m) recordSuffixes.add(m[2]);
  });
  recordSuffixes.forEach(function (suffix) {
    var view = {};
    Object.keys(fieldMap).forEach(function (k) {
      if (k.length > suffix.length && k.slice(-1) === suffix) view[k.slice(0, -1)] = fieldMap[k];
    });
    var parsedView = Object.assign({}, view, normalizeAddressText(view, mapped, true));
    Object.keys(DERIVED_KEYS).forEach(function (key) {
      if (derivedExclusions.indexOf(key) >= 0) return;
      var suffixedKey = key + suffix;
      if (mapped.indexOf(suffixedKey) === -1 || String(fieldMap[suffixedKey] || "").trim()) return;
      var value = String(DERIVED_KEYS[key](view, parsedView) || "").trim();
      if (value) derived[suffixedKey] = value;
    });
  });
  var normalized = normalizeAddressText(fieldMap, mapped);
  var withParts = Object.assign({}, fieldMap, normalized);
  var fallback = presentFromPermanent(withParts, mapped);
  Object.assign(derived, normalized, fallback, splitAddressLines(Object.assign({}, withParts, fallback), mapped));
  // A valid-passport answer is checked against the CRM expiry even when the CRM sent the
  // flag directly: a past or unknown expiry turns a Yes into a manual control.
  if (mapped.indexOf("hasPassport") >= 0) derived.hasPassport = validPassportAnswer(fieldMap);
  return Object.keys(derived).length ? Object.assign({}, fieldMap, derived) : fieldMap;
}

// A portal flagged permanentAddressFillsMissingPresent has one address and takes the permanent
// one when the CRM has no present street line. Each present key the CRM left empty copies its
// permanent twin, so a present value never gets replaced. A permanent address that names a different
// city, postcode or country than the present one is not borrowed. Derived answers read the CRM map, not this one.
var PRESENT_FROM_PERMANENT = {
  location: "permanentAddress",
  city: "permanentCity",
  postcode: "permanentPostcode",
  countryName: "permanentCountry",
};

// A present address that already names a city, postcode or country must not be completed with a
// permanent address that names a different one: that would join two different places in one form.
function presentContradictsPermanent(fieldMap) {
  var countryKey = function (text) { return resolveCountry(text, false) || plainWords(text); };
  var pairs = [
    ["city", "permanentCity", plainWords],
    ["postcode", "permanentPostcode", postcodeKey],
    ["countryName", "permanentCountry", countryKey],
  ];
  return pairs.some(function (pair) {
    var present = crmText(fieldMap[pair[0]]);
    var permanent = crmText(fieldMap[pair[1]]);
    return present && permanent && pair[2](present) !== pair[2](permanent);
  });
}

function presentFromPermanent(fieldMap, mapped) {
  var out = {};
  if (!ACTIVE_PORTAL.permanentAddressFillsMissingPresent || crmText(fieldMap.location)) return out;
  if (presentContradictsPermanent(fieldMap)) return out;
  Object.keys(PRESENT_FROM_PERMANENT).forEach(function (key) {
    var value = crmText(fieldMap[PRESENT_FROM_PERMANENT[key]]);
    if (mapped.indexOf(key) >= 0 && value && !crmText(fieldMap[key])) out[key] = value;
  });
  return out;
}

// The CRM holds each address as free text that may carry any mix of street lines, city, postcode
// and country ("City, Postcode, Country", "Street, City", "Country" alone). Peel the country, then
// the postcode, then the city from the END of that text into their own keys, so only street text is
// left for the address lines. A component is peeled only when the portal maps its key, when the CRM
// sent no different value for it, and when the text clearly is that component. A city is taken from
// the text only next to a recognised postcode or country, or when it equals the CRM's own city, so
// "Flat 1, 12 Baker Street" keeps both parts as street. A street left empty stays empty.
var ADDRESS_KINDS = [
  { street: "location", city: "city", postcode: "postcode", country: "countryName", state: "state", present: true },
  { street: "permanentAddress", city: "permanentCity", postcode: "permanentPostcode", country: "permanentCountry" },
];
// Postcode shapes for every country live in config/postcodes.js.
var POSTCODE_END = globalThis.SAMS_POSTCODES.end;
var POSTCODE_WORD = /^(?=.{4,10}$)[A-Za-z]{0,3}\d[A-Za-z\d-]{2,9}$/;
var POSTCODE_START = globalThis.SAMS_POSTCODES.start;
// A county, state or province sits between the city and the postcode. It is not the city, so it is
// set aside (into the portal's state key when it has one) and the part before it becomes the city.
var REGION_CODE = /^[A-Z]{2,3}$/;
var REGION_SUFFIX = /\b(?:division|province|county|state|region|district|governorate|prefecture|emirate|lga|local government area)$/i;
var REGION_NAMES = ("greater london|greater manchester|west midlands|west yorkshire|south yorkshire|north yorkshire|east yorkshire|" +
  "yorkshire|merseyside|tyne and wear|county durham|durham|northumberland|cumbria|lancashire|cheshire|derbyshire|nottinghamshire|" +
  "leicestershire|rutland|lincolnshire|staffordshire|shropshire|herefordshire|worcestershire|warwickshire|northamptonshire|" +
  "cambridgeshire|norfolk|suffolk|essex|hertfordshire|bedfordshire|buckinghamshire|oxfordshire|berkshire|surrey|kent|east sussex|" +
  "west sussex|hampshire|isle of wight|wiltshire|dorset|somerset|gloucestershire|devon|cornwall|england|scotland|wales|northern ireland|" +
  "alabama|alaska|arizona|arkansas|california|colorado|connecticut|delaware|florida|georgia|hawaii|idaho|illinois|indiana|iowa|kansas|" +
  "kentucky|louisiana|maine|maryland|massachusetts|michigan|minnesota|mississippi|missouri|montana|nebraska|nevada|new hampshire|" +
  "new jersey|new mexico|new york|north carolina|north dakota|ohio|oklahoma|oregon|pennsylvania|rhode island|south carolina|" +
  "south dakota|tennessee|texas|utah|vermont|virginia|washington|west virginia|wisconsin|wyoming|alberta|british columbia|manitoba|" +
  "new brunswick|newfoundland and labrador|nova scotia|ontario|prince edward island|quebec|saskatchewan|new south wales|queensland|" +
  "south australia|tasmania|victoria|western australia|" +
  "andhra pradesh|arunachal pradesh|assam|bihar|chhattisgarh|gujarat|haryana|himachal pradesh|jharkhand|karnataka|kerala|" +
  "madhya pradesh|maharashtra|manipur|meghalaya|mizoram|nagaland|odisha|orissa|punjab|rajasthan|sikkim|tamil nadu|telangana|tripura|" +
  "uttar pradesh|uttarakhand|west bengal|jammu and kashmir|ladakh|sindh|balochistan|" +
  "khyber pakhtunkhwa|islamabad capital territory|" +
  "abia|adamawa|akwa ibom|anambra|bauchi|bayelsa|benue|borno|cross river|delta|ebonyi|edo|ekiti|enugu|gombe|imo|jigawa|kaduna|kano|" +
  "katsina|kebbi|kogi|kwara|lagos|nasarawa|niger|ogun|ondo|osun|oyo|plateau|rivers|sokoto|taraba|yobe|zamfara|" +
  "federal capital territory").split("|");
var STREET_WORD = /\b(?:street|st|road|rd|avenue|ave|lane|ln|drive|dr|house|flat|apartment|apt|block|building|floor|plot|unit|room|no|number|sector|suite|lot|bldg|villa|shop|po box)\b/i;

function postcodeKey(text) {
  return plainWords(text).replace(/ /g, "");
}

/** A trailing country of one to six words: { rest, value }, or null. */
function countrySuffix(text, known) {
  var words = text.split(/\s+/);
  for (var size = Math.min(6, words.length); size >= 1; size--) {
    var value = words.slice(words.length - size).join(" ");
    var country = resolveCountry(value, false);
    if (country && (!known || resolveCountry(known, false) === country)) {
      return { rest: words.slice(0, words.length - size).join(" "), value: value };
    }
  }
  return null;
}

/** A leading postcode before the city, as in "75001 Paris": { rest, value }, or null. */
function postcodePrefix(text, known, hasCountry) {
  var m = POSTCODE_START.exec(text);
  if (!m || !m[2]) return null;
  if (isBarePostcode(m[1]) && (!hasCountry || STREET_WORD.test(m[2]))) return null;
  return !known || postcodeKey(known) === postcodeKey(m[1]) ? { rest: m[2], value: m[1] } : null;
}

function isRegion(text) {
  return REGION_CODE.test(text) || REGION_SUFFIX.test(text) || REGION_NAMES.indexOf(plainWords(text)) >= 0;
}

/** A postcode of digits, spaces and dashes only, which can also be a house number or a range. */
function isBarePostcode(value) {
  return globalThis.SAMS_POSTCODES.isWeak(value);
}

/** A trailing postcode: { rest, value }, or null. A digits-only tail never follows a street word. */
function postcodeSuffix(text, known, hasCountry) {
  var m = POSTCODE_END.exec(text);
  var value;
  var rest;
  if (m) {
    value = m[1];
    rest = text.slice(0, m.index).replace(/[,\s]+$/, "");
    if (STREET_WORD.test(value.split(/[\s-]/)[0])) return null;
    if (isBarePostcode(value) && rest && STREET_WORD.test(rest.split(/\s+/).pop())) return null;
  } else if (POSTCODE_WORD.test(text) || (hasCountry && /^\d{3}$/.test(text))) {
    // A three digit postcode (Taiwan, Iceland) counts only as a whole part beside a known country.
    value = text;
    rest = "";
  } else return null;
  return !known || postcodeKey(known) === postcodeKey(value) ? { rest: rest, value: value } : null;
}

/** Split one address text into { parts, city, postcode, country }, peeling only the wanted components. */
function peelAddress(text, known, want) {
  var parts = String(text || "").split(/[\n\r,;|]+/).map(crmText).filter(Boolean);
  var found = { city: "", postcode: "", country: "" };
  var peeled = true;
  while (parts.length && peeled) {
    var last = parts[parts.length - 1];
    var hit = null;
    var kind = "";
    if (want.country && !found.country && (hit = countrySuffix(last, known.country))) {
      // On a strict-country portal with no structured CRM country, a region name is not a
      // country: "Atlanta, Georgia" must not yield the country Georgia from the state name.
      var regionNameCountry = ACTIVE_PORTAL && ACTIVE_PORTAL.strictCountryOptions && !known.country &&
        REGION_NAMES.indexOf(plainWords(hit.value)) >= 0;
      if (regionNameCountry) hit = null;
      else kind = "country";
    }
    if (!kind && want.postcode && !found.postcode && (hit = postcodeSuffix(last, known.postcode, Boolean(found.country || known.country)) || postcodePrefix(last, known.postcode, Boolean(found.country || known.country)))) kind = "postcode";
    peeled = Boolean(kind);
    if (!peeled) break;
    found[kind] = hit.value;
    if (hit.rest) parts[parts.length - 1] = hit.rest; else parts.pop();
  }
  var anchored = found.country || found.postcode;
  var region = "";
  // Counties, states and districts sit between the city and the postcode. Set each aside, nearest
  // first, but only while an earlier part can still be the city, so "Lagos" stays the city of
  // "1 Test Road, Lagos, 100001".
  var cityLike = function (part) { return !/\d/.test(part) && !STREET_WORD.test(part); };
  while (want.city && parts.length > 1) {
    var edge = parts[parts.length - 1];
    var beforeEdge = parts[parts.length - 2];
    var edgeIsCity = known.city && plainWords(edge) === plainWords(known.city);
    var beforeIsCity = known.city && plainWords(beforeEdge) === plainWords(known.city);
    if (edgeIsCity || !isRegion(edge) || !(anchored || beforeIsCity) || !(beforeIsCity || cityLike(beforeEdge))) break;
    if (!region) region = edge;
    parts.pop();
  }
  if (want.city && parts.length) {
    var tail = parts[parts.length - 1];
    var sameCity = known.city && plainWords(tail) === plainWords(known.city);
    if (sameCity || (!known.city && anchored && !/\d/.test(tail) && !STREET_WORD.test(tail))) {
      found.city = tail;
      parts.pop();
    }
  }
  return { parts: parts, city: found.city, postcode: found.postcode, country: found.country, region: region };
}

function normalizeAddressText(fieldMap, mapped, everything) {
  var out = {};
  var isMapped = function (key) { return everything || mapped.indexOf(key) >= 0; };
  ADDRESS_KINDS.forEach(function (kind) {
    var text = crmText(fieldMap[kind.street]);
    if (!text) return;
    // A portal that fills a missing present address from the permanent one consumes these keys too.
    var feeds = function (key) {
      var twin = Object.keys(PRESENT_FROM_PERMANENT).find(function (present) { return PRESENT_FROM_PERMANENT[present] === key; });
      return isMapped(key) || Boolean(!kind.present && ACTIVE_PORTAL && ACTIVE_PORTAL.permanentAddressFillsMissingPresent && twin && isMapped(twin));
    };
    var known = { city: crmText(fieldMap[kind.city]), postcode: crmText(fieldMap[kind.postcode]), country: crmText(fieldMap[kind.country]) };
    var peeled = peelAddress(text, known, { city: feeds(kind.city), postcode: feeds(kind.postcode), country: feeds(kind.country) });
    if (!peeled.city && !peeled.postcode && !peeled.country) return;
    out[kind.street] = peeled.parts.join(", ");
    ["city", "postcode", "country"].forEach(function (part) {
      if (peeled[part] && !known[part]) out[kind[part]] = peeled[part];
    });
    if (peeled.region && kind.state && isMapped(kind.state) && !crmText(fieldMap[kind.state])) out[kind.state] = peeled.region;
  });
  return out;
}

// The CRM keeps one comma-joined street line. A portal that maps the extra line keys for an
// address kind gets it split at the commas: the first part stays on the base key (line 1) and the
// next parts go to the line keys, with any surplus joined into the last mapped line. A closing UK
// postcode goes to the postcode key when the portal maps it and the CRM sent none, never into a
// line. A portal that maps no extra line keeps the whole line, and so does a street line with no comma.
var ADDRESS_LINE_KEYS = {
  location: { lines: ["addressLine2", "addressLine3", "addressLine4"], postcode: "postcode" },
  permanentAddress: { lines: ["permanentAddressLine2", "permanentAddressLine3", "permanentAddressLine4"], postcode: "permanentPostcode" },
};
var UK_POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;

function splitAddressLines(fieldMap, mapped) {
  var out = {};
  Object.keys(ADDRESS_LINE_KEYS).forEach(function (base) {
    var spec = ADDRESS_LINE_KEYS[base];
    var extras = spec.lines.filter(function (key) {
      return mapped.indexOf(key) >= 0 && !crmText(fieldMap[key]);
    });
    var parts = crmText(fieldMap[base]).split(",").map(function (part) { return part.trim(); }).filter(Boolean);
    if (!extras.length || parts.length < 2) return;
    if (mapped.indexOf(spec.postcode) >= 0 && !crmText(fieldMap[spec.postcode]) && UK_POSTCODE.test(parts[parts.length - 1])) {
      out[spec.postcode] = parts.pop();
    }
    var lines = parts.slice(0, extras.length);
    lines.push(parts.slice(extras.length).join(", "));
    out[base] = lines[0];
    extras.forEach(function (key, index) {
      if (lines[index + 1]) out[key] = lines[index + 1];
    });
  });
  return out;
}

/**
 * Fill custom dropdown widgets the portal declares in `customDropdowns`
 * ([{key, hidden, whenChecked?}]): a hidden input carries the value behind a clickable widget
 * whose items appear in a menu. Only the declared widget opens, only its enabled option
 * nodes are considered, and every click goes through the safeClick guard. The fill counts
 * only on a trusted binding: the hidden value changed to the chosen item's data-value, or,
 * for a code-only item with no data-value, the strict picker chose the item, the hidden
 * code changed, and the widget display shows that exact item non-empty. Anything else
 * restores the hidden value and leaves the control for staff. Portals without specs skip.
 */
async function fillCustomDropdowns(fieldMap, filled, skippedExisting, blockedRecordKeys, guard) {
  var specs = (ACTIVE_PORTAL && ACTIVE_PORTAL.customDropdowns) || [];
  for (var s = 0; s < specs.length; s++) {
    var spec = specs[s];
    var crmKey = spec.key;
    if (blockedRecordKeys && blockedRecordKeys.has(crmKey)) continue;
    var value = String(fieldMap[crmKey] || "").trim();
    if (!value) continue;
    var mappedOptions = portalValueMap(crmKey, value);
    if (mappedOptions && !mappedOptions.length) continue;
    var hidden = null;
    try { hidden = document.querySelector(spec.hidden); } catch (error) { /* invalid selector */ }
    if (!hidden || hidden.disabled) continue;
    // A spec may name a radio that must be checked first (Bristol passport fields fill
    // only in the Passport radio state): without it the widget stays manual.
    if (spec.whenChecked) {
      var gateOn = false;
      try { gateOn = Boolean(document.querySelector(spec.whenChecked)); } catch (error) { /* invalid selector */ }
      if (!gateOn) continue;
    }
    var before = hidden.value || "";
    var widget = null;
    try {
      widget = hidden.closest(".ui.dropdown, .dropdown, [class*='dropdown']");
    } catch (error) { /* ignore */ }
    if (!widget || typeof widget.click !== "function") continue;
    // A widget in a hidden panel (all panels in one DOM) is not staff's current step.
    var widgetRect = widget.getBoundingClientRect();
    if (!widgetRect.width || !widgetRect.height) continue;
    if (portalBlocks(widget)) continue;
    if (String(before).trim()) {
      var shownNow = widget.querySelector(".text");
      noteExistingControl(skippedExisting, filled, {
        name: crmKey, fieldName: hidden.name || hidden.id || "", fieldLabel: spec.label || crmKey,
        existingValue: truncate((shownNow && shownNow.textContent.replace(/\s+/g, " ").trim()) || String(before).trim(), 30),
      });
      continue;
    }

    var candidates = expandComboboxCandidates(crmKey, value);
    if (!mappedOptions && candidates.indexOf(value) === -1) candidates.unshift(value);
    var countryList = isCountryKey(crmKey);
    // Country of birth and citizenship may carry a demonym (derived from nationality).
    var wantedCountry = countryList ? resolveCountry(value, crmKey === "nationality" || crmKey === "countryOfBirth" || crmKey === "citizenshipCountry") : "";
    if (countryList) countryAliases(value).forEach(function (alias) { if (candidates.indexOf(alias) === -1) candidates.push(alias); });

    var isNothing = function (el) {
      var t = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (!t || /nothing to select/i.test(t)) return true;
      if (el.classList && el.classList.contains("disabled")) return true;
      if (el.getAttribute && el.getAttribute("aria-disabled") === "true") return true;
      var rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (!rect || !rect.width || !rect.height) return true;
      try {
        var style = window.getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden") return true;
      } catch (error) { /* ignore */ }
      return false;
    };
    var readItems = function () {
      return Array.prototype.slice.call(widget.querySelectorAll(".menu .item, [role='option']"))
        .filter(function (el) { return !isNothing(el); });
    };

    if (guard?.cancelled) return;
    if (!safeClick(widget)) continue;
    var items = [];
    for (var attempt = 0; attempt < 10 && !items.length; attempt++) {
      if (!(await fillWait(150 + attempt * 80, guard))) break;
      items = readItems();
    }
    if (guard?.cancelled) {
      safeClick(widget);
      return;
    }
    if (!items.length) {
      safeClick(widget);
      continue;
    }

    var picked = null;
    var pickedByStrictPicker = false;
    if (ACTIVE_PORTAL.strictCountryOptions && countryList) {
      picked = pickStrictCountryOption(
        items, value, candidates, crmKey, wantedCountry, mappedOptions,
        isNothing,
        function (el) { return (el.textContent || "").trim(); },
        function (el) { return el.getAttribute("data-value") || ""; }
      );
      pickedByStrictPicker = Boolean(picked);
    } else {
      var bestScore = 0;
      items.forEach(function (el) {
        var text = (el.textContent || "").replace(/\s+/g, " ").trim();
        var dv = el.getAttribute("data-value") || "";
        candidates.forEach(function (cand) {
          var sc = Math.max(
            scoreComboboxOption(normalize(cand), text),
            dv ? scoreComboboxOption(normalize(cand), dv) : 0
          );
          if (sc > bestScore) { bestScore = sc; picked = el; }
        });
      });
      if (bestScore < 55) picked = null;
    }
    if (!picked) {
      safeClick(widget);
      continue;
    }

    var pickedText = (picked.textContent || "").replace(/\s+/g, " ").trim();
    var pickedValue = picked.getAttribute("data-value") || "";
    if (!safeClick(picked, "option")) {
      safeClick(widget);
      continue;
    }
    await fillWait(350, guard);

    var display = widget.querySelector(".text");
    var displayText = display ? (display.textContent || "").replace(/\s+/g, " ").trim() : "";
    var hiddenNow = String(hidden.value || "").trim();
    var changedToNonEmpty = Boolean(hiddenNow) && normalize(hiddenNow) !== normalize(before);
    // Trusted binding between the chosen option and the stored value. With a data-value
    // the hidden input must hold exactly that value. Without one (the Bristol country
    // lists store a code on the hidden input, live-verified), a changed code counts only
    // when the strict country picker chose the item and the widget display now shows
    // that picked item exactly, non-empty: the widget itself wrote the code for the item
    // its display names. A missing, blank or merely fuzzy display never verifies a
    // code-only item, and a fuzzy (non-strict) pick without a data-value never verifies.
    var exactDisplay = Boolean(displayText && pickedText) && normalize(displayText) === normalize(pickedText);
    var verified = false;
    if (pickedValue) {
      verified = changedToNonEmpty &&
        normalize(hiddenNow) === normalize(pickedValue) &&
        (!displayText || exactDisplay ||
          scoreComboboxOption(normalize(pickedText), displayText) >= 55);
    } else {
      verified = changedToNonEmpty && pickedByStrictPicker && exactDisplay;
    }
    if (!verified) {
      hidden.value = before;
      try {
        hidden.dispatchEvent(new Event("input", { bubbles: true }));
        hidden.dispatchEvent(new Event("change", { bubbles: true }));
      } catch (error) { /* ignore */ }
      continue;
    }
    filled.push({
      name: crmKey,
      value: truncate(value, 30),
      fieldName: hidden.name || hidden.id || "",
      fieldLabel: spec.label || crmKey,
      score: 1000,
      matchReason: "Custom dropdown",
    });
  }
}

/**
 * Date parts for record-block comparison, including a stored YYYY-MM or MM-YYYY box value,
 * so a stored "2024-09" and a CRM "September 2024" count as the same date.
 */
function recordDateParts(raw) {
  var parts = splitDateParts(raw);
  if (parts) return parts;
  var text = String(raw || "").trim();
  var hit = text.match(/^(\d{4})-(\d{1,2})$/);
  if (hit && Number(hit[2]) >= 1 && Number(hit[2]) <= 12) return { y: hit[1], m: hit[2].padStart(2, "0"), d: "" };
  hit = text.match(/^(\d{1,2})-(\d{4})$/);
  if (hit && Number(hit[1]) >= 1 && Number(hit[1]) <= 12) return { y: hit[2], m: hit[1].padStart(2, "0"), d: "" };
  return null;
}

/** The one kind a radio-kind modal scope has checked, or "" with none or two. */
function checkedRadioKind(scope) {
  var checked = [];
  (scope.kindRadios || []).forEach(function (radio) {
    var el = null;
    try { el = document.querySelector(radio.selector); } catch (error) { /* invalid selector */ }
    if (el && el.checked && checked.indexOf(radio.kind) < 0) checked.push(radio.kind);
  });
  return checked.length === 1 ? checked[0] : "";
}

/** True when a country option names the copied country. */
function countryOptionAgrees(option, candidate) {
  var shown = option ? String(option.textContent || option.value || "").trim() : "";
  if (!shown || !candidate) return false;
  if (normalize(shown) === normalize(candidate)) return true;
  var shownCountry = resolveCountry(shown, false) || resolveCountry(shown, true);
  return Boolean(shownCountry) && shownCountry === (resolveCountry(candidate, false) || resolveCountry(candidate, true));
}

/** The only element a selector names, when it sits in this form. */
function onlyInForm(selector, form) {
  var found = document.querySelectorAll(selector);
  return found.length === 1 && found[0].form === form ? found[0] : null;
}

/**
 * Whether the form around a country picker is a blank address (`countryGate.blankForm`):
 * its own visible header carries the exact title above the picker, and every `required`
 * and `dependent` control is in that form, shown, writable, natively required and empty.
 * A saved address holds details, so it does not pass.
 */
function isBlankAddressForm(country, blank) {
  var form = country.closest("form");
  if (!form) return false;
  var headers = Array.prototype.filter.call(form.children, function (child) {
    return child.matches(blank.header) && isShown(child) && String(child.textContent || "").trim() === blank.title &&
      Boolean(child.compareDocumentPosition(country) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  if (headers.length !== 1) return false;
  return blank.required.concat(blank.dependent).every(function (selector) {
    var el = onlyInForm(selector, form);
    return Boolean(el) && el.required && !el.disabled && !el.readOnly && isShown(el) && el.value === "";
  });
}

/**
 * The one country mismatch Autofill settles itself: a kind is checked on a blank address
 * form whose picker rests on another country. Changes only that picker, to the one option
 * the strict country picker accepts for the copied country of that kind. Returns null when
 * nothing was written (modalCountryBlockedKeys then decides as before); otherwise the key,
 * the filled row once the live form confirms the change, and the keys to hold when not.
 */
async function replaceBlankAddressCountry(fieldMap, guard) {
  var scopes = (ACTIVE_PORTAL && ACTIVE_PORTAL.modalKindScopes) || [];
  for (var i = 0; i < scopes.length; i++) {
    var scope = scopes[i];
    var gate = scope.countryGate;
    if (!gate || !gate.blankForm || guard?.cancelled) continue;
    var kind = checkedRadioKind(scope);
    var key = kind ? gate.countryKeys[kind] : "";
    if (!key || !modalCountryBlockedKeys(fieldMap).has(key)) continue;
    var value = crmText(fieldMap[key]);
    var found = document.querySelectorAll(gate.selector);
    var country = found.length === 1 && found[0].tagName === "SELECT" ? found[0] : null;
    if (!value || !country || !isShown(country) || !isFillable(country) || !isBlankAddressForm(country, gate.blankForm)) continue;
    var form = country.form;
    var picked = pickStrictCountryOption(
      Array.from(country.options), value, [value].concat(countryAliases(value)), key,
      resolveCountry(value, false), null, function (o) { return !o.value || o.disabled; },
      function (o) { return o.text; }, function (o) { return o.value; }
    );
    if (!picked || !countryOptionAgrees(picked, value) || !applySelectOption(country, picked)) continue;
    // The page may rebuild the address controls for the new country.
    await fillWait(800, guard);
    var after = document.querySelectorAll(gate.selector);
    var live = after.length === 1 && after[0].tagName === "SELECT" ? after[0] : null;
    var confirmed = Boolean(live && form && live.form === form && isShown(live) && isFillable(live)) && checkedRadioKind(scope) === kind &&
      countryOptionAgrees(live.options[live.selectedIndex], value) &&
      gate.blankForm.required.every(function (selector) {
        var el = onlyInForm(selector, form);
        return Boolean(el) && el.value === "";
      });
    return {
      key: key,
      keys: Object.keys(scope.kinds[kind] || {}),
      row: confirmed ? {
        name: key, value: truncate(value, 30), fieldName: live.name || live.id || "", fieldLabel: "Country",
        score: 1000, matchReason: "Country for a blank address",
      } : null,
    };
  }
  return null;
}

/**
 * Address keys of a modal kind scope (`countryGate: {selector, countryKeys}`) whose
 * country select already shows a country that disagrees with the copied address
 * country for the active kind. No address part fills beside a preselected country
 * from another address; staff change the country first, then the parts can fill.
 * Scopes without a countryGate, a missing popup, no active kind and a placeholder
 * country selection never block. Returns a Map of blocked key to the note staff need.
 */
function modalCountryBlockedKeys(fieldMap) {
  var blocked = new Map();
  var scopes = (ACTIVE_PORTAL && ACTIVE_PORTAL.modalKindScopes) || [];
  scopes.forEach(function (scope) {
    var gate = scope.countryGate;
    if (!gate || !gate.selector || !gate.countryKeys) return;
    var probe = null;
    try { probe = document.querySelector(scope.contains); } catch (error) { /* invalid selector */ }
    if (!probe) return;
    var kindName = "";
    if ((scope.kindRadios || []).length) {
      kindName = checkedRadioKind(scope);
    } else {
      var kindText = plainWords(labelledValueText(scope.kindLabel || "", scope.kindControl || ""));
      Object.keys(scope.kinds || {}).forEach(function (name) {
        if (plainWords(name) === kindText) kindName = name;
      });
    }
    if (!kindName || !Object.prototype.hasOwnProperty.call(scope.kinds || {}, kindName)) return;
    var candidateKey = gate.countryKeys[kindName];
    if (!candidateKey) return;
    var countryEl = null;
    try { countryEl = document.querySelector(gate.selector); } catch (error) { /* invalid selector */ }
    if (!countryEl || countryEl.tagName !== "SELECT") return;
    var current = countryEl.selectedIndex >= 0 ? countryEl.options[countryEl.selectedIndex] : null;
    var shown = current ? String(current.textContent || current.value || "").trim() : "";
    if (!shown || /^(select|choose|please)/i.test(shown)) return;
    var candidate = crmText(fieldMap[candidateKey]);
    if (!countryOptionAgrees(current, candidate)) {
      var note = candidate
        ? "The address was left empty because the form shows a different country. Select the country for the copied address and run Autofill again. If that country is unavailable, enter the address by hand."
        : "Address not filled: no country was copied or found for this address. Enter the address by hand.";
      Object.keys(scope.kinds[kindName] || {}).forEach(function (key) { blocked.set(key, note); });
    }
  });
  return blocked;
}

/**
 * Address keys of a declared `countryAgreementGates` entry
 * ({countrySelector, countryKey, keys}) whose backing country select does not provably
 * name the copied address country. The select is read directly from its selected
 * option even when a widget hides it (a chosen.js backing select shows no answer to
 * `existingControlText`, which keeps its hidden-is-empty default for other portals):
 * a populated select naming a different country, a missing/unreadable select, a
 * resting placeholder, or a copied record with no country to confirm against all
 * block the gate's keys, so no address part can fill beside a staff-selected country
 * the copied address does not belong to. Portals without the declaration are unaffected.
 */
function collectCountryAgreementBlockedKeys(fieldMap) {
  var blocked = new Set();
  var gates = (ACTIVE_PORTAL && ACTIVE_PORTAL.countryAgreementGates) || [];
  gates.forEach(function (gate) {
    var keys = gate.keys || [];
    var blockGate = function () { keys.forEach(function (key) { blocked.add(key); }); };
    var countryEl = null;
    try { countryEl = document.querySelector(gate.countrySelector); } catch (error) { /* invalid selector */ }
    if (!countryEl || countryEl.tagName !== "SELECT") { blockGate(); return; }
    var current = countryEl.selectedIndex >= 0 ? countryEl.options[countryEl.selectedIndex] : null;
    var shown = current ? String(current.textContent || current.value || "").trim() : "";
    if (!shown || /^(select|choose|please)/i.test(shown)) { blockGate(); return; }
    var candidate = crmText(fieldMap[gate.countryKey]);
    if (!candidate) { blockGate(); return; }
    var shownCountry = resolveCountry(shown, false) || resolveCountry(shown, true);
    var candidateCountry = resolveCountry(candidate, false) || resolveCountry(candidate, true);
    var agrees = normalize(shown) === normalize(candidate) ||
      (shownCountry && shownCountry === candidateCountry);
    if (!agrees) blockGate();
  });
  return blocked;
}

/**
 * CRM keys of record blocks (`recordGroups` in the portal config) that already hold a value
 * from a different record. A block holding any value the current CRM record does not match
 * (or a value where the CRM record has none) is left whole, so a second Copy for another
 * applicant can never mix two records into one block. A block whose existing values all match
 * the CRM record may still take its empty fields. A group may name a `fallbacks` key to compare
 * against when the record lacks a key, and `blocks` to hold back those keys instead of its own.
 */
function collectBlockedRecordKeys(fieldMap) {
  var blocked = new Set();
  var groups = (ACTIVE_PORTAL && ACTIVE_PORTAL.recordGroups) || [];
  groups.forEach(function (group) {
    var selectors = group.selectors || {};
    var keys = Object.keys(selectors);
    var mixed = false;
    var checkWhole = function (selector, candidate) {
      // Every match counts: a selector naming several blocks (Trent's nine
      // name=total boxes) must not let a populated later match hide behind a
      // blank first one.
      var els = [];
      try { els = Array.prototype.slice.call(document.querySelectorAll(selector)); } catch (error) { /* invalid selector */ }
      els.forEach(function (el) {
        var existing = "";
        if (el.tagName === "SELECT") {
          if (el.selectedIndex > 0 && el.options[el.selectedIndex]) {
            existing = String(el.options[el.selectedIndex].text || el.value || "");
          }
        } else {
          existing = String(el.value || "");
        }
        if (!String(existing).trim()) return;
        if (!candidate) { mixed = true; return; }
        var a = recordDateParts(existing);
        var b = recordDateParts(candidate);
        if (a && b) {
          // A year on one side and a month on the other is a conflict: the copied record
          // cannot prove the month another record may have put there.
          var sameDate = a.y === b.y && a.m === b.m && (!a.d || !b.d || a.d === b.d);
          if (!sameDate) mixed = true;
          return;
        }
        if (normalize(existing) !== normalize(candidate)) mixed = true;
      });
    };
    // A date key may name its day, month and year controls as an object. Each populated
    // part must equal the same part of the copied date; a populated part the copied
    // date does not hold is a conflict, so no part of another record can join this one.
    var partNumber = function (raw, part) {
      var text = String(raw || "").trim();
      if (!text || /^(select|choose|please|month|day|year|-+)$/i.test(text)) return "";
      if (/^\d+$/.test(text)) return String(parseInt(text, 10));
      if (part === "month") {
        var word = text.toLowerCase().replace(/\.$/, "").split(/\s+/)[0];
        var index = SPLIT_MONTHS.findIndex(function (name) {
          return name === word || name.slice(0, 3) === word || (word === "sept" && name === "september");
        });
        return index >= 0 ? String(index + 1) : "";
      }
      return "";
    };
    var checkDateParts = function (partsSpec, candidate) {
      var candParts = recordDateParts(candidate) || splitDateParts(candidate);
      Object.keys(partsSpec).forEach(function (part) {
        var partEls = [];
        try { partEls = Array.prototype.slice.call(document.querySelectorAll(partsSpec[part])); } catch (error) { /* invalid selector */ }
        partEls.forEach(function (el) {
          var rawPart = "";
          if (el.tagName === "SELECT") {
            var current = el.options && el.selectedIndex >= 0 ? el.options[el.selectedIndex] : null;
            rawPart = current ? String(current.value || current.textContent || "") : "";
          } else {
            rawPart = String(el.value || "");
          }
          var existingPart = partNumber(rawPart, part);
          if (!existingPart) return;
          var wanted = candParts && candParts[part.charAt(0)];
          if (!wanted || Number(existingPart) !== Number(wanted)) mixed = true;
        });
      });
    };
    keys.forEach(function (key) {
      var spec = selectors[key];
      var candidate = String(fieldMap[key] || "").trim();
      var fallback = group.fallbacks && group.fallbacks[key];
      if (!candidate && fallback) candidate = String(fieldMap[fallback] || "").trim();
      if (Array.isArray(spec)) {
        spec.forEach(function (selector) { checkWhole(selector, candidate); });
      } else if (spec && typeof spec === "object") {
        checkDateParts(spec, candidate);
      } else {
        checkWhole(spec, candidate);
      }
    });
    if (mixed) (group.blocks || keys).forEach(function (key) { blocked.add(key); });
  });
  return blocked;
}

/**
 * The value a control already holds for conflict checks. A hidden select shows no answer
 * (for example the LSBU score list before its awarding body is chosen), so it counts as
 * empty. A declared unanswered default resting on its first real option also counts as
 * empty only when `provenUntouched` says the page rebuilt that control in this Autofill
 * flow (the control's key is in the rebuilt list); without that proof the resting first
 * option counts as a populated value, because the select alone cannot show whether
 * staff chose it or the page defaulted to it.
 */
function existingControlText(el, provenUntouched) {
  if (!el) return "";
  if (el.tagName === "SELECT") {
    if (!isShown(el)) return "";
    var selectedNow = el.options[el.selectedIndex];
    if (isUnansweredDefault(el)) {
      var firstReal = -1;
      for (var i = 0; i < el.options.length; i++) {
        var opt = el.options[i];
        if (opt.value && !/^(select|choose|please)/i.test((opt.textContent || "").trim())) { firstReal = i; break; }
      }
      if (firstReal >= 0 && el.selectedIndex === firstReal) {
        return provenUntouched ? "" : String((selectedNow && (selectedNow.text || selectedNow.value)) || "").trim();
      }
      if (firstReal >= 0 && el.selectedIndex < firstReal) return "";
    }
    var selected = el.options[el.selectedIndex];
    return selected ? String(selected.text || selected.value || "").trim() : "";
  }
  if (el.tagName === "INPUT" && (el.getAttribute("type") || "").toLowerCase() === "radio") {
    var checked = null;
    try {
      checked = Array.prototype.slice.call(document.querySelectorAll('input[type="radio"][name="' + CSS.escape(el.name) + '"]'))
        .filter(function (radio) { return radio.checked; })[0] || null;
    } catch (error) { /* ignore */ }
    return checked ? String(checked.value || "").trim() : "";
  }
  return String(el.value || "").trim();
}

/** True when an existing control value conflicts with the copied CRM value for the same key. */
function controlValueConflicts(existing, candidate) {
  var a = recordDateParts(existing);
  var b = recordDateParts(candidate);
  if (a && b) return !(a.y === b.y && a.m === b.m && (!a.d || !b.d || a.d === b.d));
  var aText = String(existing).trim();
  var bText = String(candidate).trim();
  if (/^-?\d+(\.\d+)?$/.test(aText) && /^-?\d+(\.\d+)?$/.test(bText)) return Number(aText) !== Number(bText);
  return normalize(aText) !== normalize(bText);
}

/**
 * Keys blocked by a `conflictGates` declaration: when any control a gate names already
 * holds a value that conflicts with the copied value for its key, every key in that
 * gate stays manual, so a copied date, score or date type never joins a page value
 * from a different test or qualification. The same block applies when a named control
 * is populated but the copied record holds no value for that key to match it against
 * (for example a score with no copied date beside another test's date on the page):
 * the populated counterpart cannot be matched, so the pair stays manual. A key in
 * `rebuiltKeys` proves its control was rebuilt in this Autofill flow, which is the
 * only proof that a resting first score option is untouched.
 */
function collectConflictBlockedKeys(fieldMap, rebuiltKeys) {
  rebuiltKeys = rebuiltKeys || [];
  var blocked = new Set();
  var gates = (ACTIVE_PORTAL && ACTIVE_PORTAL.conflictGates) || [];
  gates.forEach(function (gate) {
    var selectors = gate.selectors || {};
    var conflict = false;
    Object.keys(selectors).forEach(function (key) {
      var el = null;
      try { el = document.querySelector(selectors[key]); } catch (error) { /* invalid selector */ }
      if (!el) return;
      var existing = existingControlText(el, rebuiltKeys.indexOf(key) >= 0);
      if (!existing) return;
      var candidate = String(fieldMap[key] || "").trim();
      if (!candidate || controlValueConflicts(existing, candidate)) conflict = true;
    });
    if (conflict) (gate.keys || []).forEach(function (key) { blocked.add(key); });
  });
  return blocked;
}

/**
 * Portal gates that keep a key manual until the page shows it belongs to the copied
 * record. `institutionGate` ({keys, label, valueControl?}): the gated keys fill only
 * when the named control's own value (for example a modal "School Name" span, or
 * Huddersfield's saved-school select) shows exactly the CRM institution name as a
 * complete value; a gated split-date group is blocked the same way. `passportGateKeys`: passport number and expiry
 * fill only when the valid-passport check passes and no passport value already on the
 * page belongs to a different passport. `conflictGates` ({keys, selectors}): keys fill
 * only when no control named in the gate already holds a value that conflicts with the
 * copied one, and no populated counterpart lacks a copied value to match against.
 * `testBodyGate` ({bodySelector, keys, otherNameSelector?}): the gated keys fill only
 * when the awarding-body select shown on the page matches the copied test answer; a
 * portal declaring `otherNameSelector` additionally requires the Other-name identity
 * described at `testBodyGatePasses` when the copied exam resolves to Other.
 */
function institutionGatePasses(fieldMap) {
  var inst = crmText(fieldMap.institutionName);
  if (!inst) return false;
  var gate = ACTIVE_PORTAL.institutionGate || {};
  // Inside the modal: at least one gated control the portal maps for a gated key must
  // be present in this document. The education details controls exist only in that
  // modal frame, so a matching school-shaped value elsewhere cannot open the gate.
  var overrides = ACTIVE_PORTAL.selectorOverrides || {};
  var inModal = (gate.keys || []).some(function (key) {
    var selectors = overrides[key] ? [].concat(overrides[key]) : [];
    return selectors.some(function (selector) {
      try { return Boolean(document.querySelector(selector)); } catch (error) { return false; }
    });
  });
  if (!inModal) return false;
  // The school named by the modal's own School Name control must equal the copied
  // institution as a complete normalized value. A name that only contains the copied
  // institution, a missing or blank verified control, or no readable School Name
  // control leaves the modal manual.
  var shown = labelledValueText(gate.label || "School Name", gate.valueControl || "");
  if (!shown) return false;
  return plainWords(shown) === plainWords(inst);
}

function testBodyGatePasses(fieldMap, crmKey, filledElements) {
  var gate = ACTIVE_PORTAL.testBodyGate || {};
  var expected = crmText(fieldMap.englishTestType);
  if (!expected || !gate.bodySelector) return false;
  var body = null;
  try { body = document.querySelector(gate.bodySelector); } catch (error) { /* invalid selector */ }
  if (!body || body.tagName !== "SELECT" || body.selectedIndex < 0) return false;
  var opt = body.options[body.selectedIndex];
  var shown = crmText(opt ? (opt.text || opt.value || "") : "");
  if (!shown || /^(select|choose|please)/i.test(shown)) return false;
  if (normalize(shown) !== normalize(expected)) return false;
  // Opt-in exam identity beyond the option (`otherNameSelector`, ARU only): when the
  // copied exam itself resolves to the portal's Other/fallback option, that option
  // covers many different exams, so option equality alone cannot prove the details
  // on the page belong to the copied exam. Detail writes then also require the
  // Other-name box to be blank or to name the copied exam (normalised), and no
  // Other detail (name, scores or date) fills beside pre-existing populated
  // results while the name box is blank. Portals without the declaration keep the option-only
  // check above exactly as before.
  if (!gate.otherNameSelector) return true;
  var spec = ACTIVE_PORTAL.categoryAnswers && ACTIVE_PORTAL.categoryAnswers.englishTestType;
  var fallback = spec ? crmText(spec.fallback) : "";
  if (!fallback || normalize(expected) !== normalize(fallback)) return true;
  var copiedName = crmText(fieldMap.englishTestName) || crmText(fieldMap.otherEnglishLanguageExperience);
  if (!copiedName) return false;
  var nameEl = null;
  try { nameEl = document.querySelector(gate.otherNameSelector); } catch (error) { /* invalid selector */ }
  if (!nameEl || typeof nameEl.value !== "string") return false;
  var existingName = crmText(nameEl.value);
  if (existingName) return examNameKey(existingName) === examNameKey(copiedName);
  // Blank Other-name box: the exam on the page is unidentified, so no detail of
  // the copied Other sitting (name, scores or date) may land beside results
  // already on the page - they may belong to a different sitting altogether.
  var overrides = ACTIVE_PORTAL.selectorOverrides || {};
  var detailSelectors = [];
  (gate.keys || []).forEach(function (key) {
    if (key === "otherEnglishLanguageExperience" || key === "testDate") return;
    [].concat(overrides[key] || []).forEach(function (selector) { detailSelectors.push(selector); });
  });
  ((ACTIVE_PORTAL && ACTIVE_PORTAL.splitDates) || []).forEach(function (spec) {
    if (spec.key !== "testDate") return;
    ["day", "month", "year"].forEach(function (part) { if (spec[part]) detailSelectors.push(spec[part]); });
  });
  for (var s = 0; s < detailSelectors.length; s++) {
    var scoreEl = null;
    try { scoreEl = document.querySelector(detailSelectors[s]); } catch (error) { /* invalid selector */ }
    if (!scoreEl || (filledElements && filledElements.has(scoreEl))) continue;
    if (scoreEl.tagName === "SELECT") {
      var current = scoreEl.options[scoreEl.selectedIndex];
      var currentText = crmText(current ? (current.text || current.value || "") : "");
      if (!String(scoreEl.value || "").trim() || /^(select|choose|please|month|day|year|-+)$/i.test(currentText)) continue;
    } else if (!crmText(scoreEl.value)) continue;
    return false;
  }
  return true;
}

/**
 * The level option a copied course resolves for a broad CRM level value, or "".
 * A portal declares `courseLevelGate: {key, courseKey, broadValues, rules}` with
 * rules as [pattern, option] pairs tested against the copied course text. Exactly
 * one distinct matching option resolves the level; no match, or matches naming
 * different options, leaves the level manual for staff.
 */
function resolveCourseLevel(courseText, rules) {
  if (!crmText(courseText)) return "";
  var found = "";
  for (var i = 0; i < (rules || []).length; i++) {
    var pattern = null;
    try { pattern = new RegExp(rules[i][0], "i"); } catch (error) { continue; }
    if (!pattern.test(String(courseText))) continue;
    if (found && found !== rules[i][1]) return "";
    found = rules[i][1];
  }
  return found;
}

/**
 * Per-control gates (`controlGates: [{selector, condition}]`, opt-in per portal): a
 * gated control is skipped entirely while its condition does not hold for the copied
 * record, so the same CRM key can fill the control the record actually belongs to (an
 * obtained-qualifications grid only when the CRM end date is definitely past, a pending
 * grid only at month precision when it is not, a previous-studies grid only when the
 * structured previous-study destination is the United Kingdom). Ungated portals and
 * unknown conditions never block a control.
 */
/**
 * The one validated date parse behind the obtained and pending grid gates: a real
 * calendar date at month precision or finer, or null. A bare year, a missing month
 * and every invalid or unparseable date return null, so neither grid fills.
 */
function validatedGridDateParts(raw) {
  // Belt and braces beside the anchored ISO parser: a malformed ISO prefix such
  // as "2025-12-319" must never pass as 31 December.
  var text = String(raw || "").trim();
  if (/^\d{4}-\d{1,2}-\d{1,2}/.test(text) && !/^\d{4}-\d{1,2}-\d{1,2}([T ]\d{2}:\d{2}.*)?$/.test(text)) return null;
  var parts = recordDateParts(raw);
  if (!parts || !parts.y || !parts.m) return null;
  var year = Number(parts.y);
  var month = Number(parts.m);
  var day = parts.d ? Number(parts.d) : null;
  if (!(year >= 1900) || month < 1 || month > 12) return null;
  if (day !== null && (day < 1 || day > new Date(year, month, 0).getDate())) return null;
  return { y: year, m: month, d: day };
}

function gridDateInPast(parts, now) {
  var end = periodEnd(parts.y, parts.m, parts.d);
  return Boolean(end && end.getTime() <= now.getTime());
}

function checkedRadioMatches(req) {
  if (!req || !req.selector) return true;
  var els = [];
  try { els = Array.prototype.slice.call(document.querySelectorAll(req.selector)); } catch (error) { return false; }
  return els.some(function (el) { return Boolean(el.checked) && String(el.value || "") === String(req.value || ""); });
}

function controlGateBlocks(el, fieldMap) {
  var gates = (ACTIVE_PORTAL && ACTIVE_PORTAL.controlGates) || [];
  for (var i = 0; i < gates.length; i++) {
    var gate = gates[i];
    var matches = false;
    try { matches = Boolean(el && el.matches && el.matches(gate.selector)); } catch (error) { /* invalid selector */ }
    if (!matches) continue;
    if (gate.requiresChecked && !checkedRadioMatches(gate.requiresChecked)) return true;
    if (gate.condition === "obtainedQualification" || gate.condition === "pendingQualification") {
      var gridParts = validatedGridDateParts(fieldMap[gate.dateKey || "endDate"]);
      if (!gridParts) return true;
      var inPast = gridDateInPast(gridParts, new Date());
      if (gate.condition === "obtainedQualification" && !inPast) return true;
      if (gate.condition === "pendingQualification" && inPast) return true;
    } else if (gate.condition === "previousStudyInUk") {
      if (resolveCountry(fieldMap[gate.dateKey || "previousStudyDestination"], false) !== "United Kingdom") return true;
    } else if (gate.condition === "refusalTypeEligible") {
      // Brunel's refusal question excludes visitor visas: the derived Yes may land
      // only when the copied refusal record's type is known to be an eligible
      // (non-visitor) type. Unknown/visitor-like types stay manual (a Campora
      // record carrying no type stays manual here). An
      // explicit no-refusal flag with no details is not blocked: the derived No lands.
      var refusalType = crmText(fieldMap.visaRefusalType);
      var refusalDetails = [fieldMap.visaRefusalCountry, fieldMap.visaRefusalType, fieldMap.visaRefusalPurpose, fieldMap.visaRefusalDates, fieldMap.visaRefusalStartDate, fieldMap.visaRefusalEndDate, fieldMap.refusalReason].some(crmText);
      var explicitNoRefusal = crmYesNo(fieldMap.hasVisaRefusal) === "no" && !refusalDetails;
      var eligibleType = /^\s*(student( visa| route)?|study visa|skilled worker( visa)?( route)?|tier [1245](\s*\((general|post-study( work)?|graduate entrepreneur|entrepreneur|student|child)\))?|settlement|indefinite leave( to remain)?|graduate( route| visa)?|family (visa|route)|spouse( visa)?|partner( visa| route)?)\s*$/i.test(refusalType);
      if (!explicitNoRefusal && (!eligibleType || /visit|tourist|unclear|uncertain|unsure|unspecified|unconfirmed|not confirmed|unknown|not known|tbc|tba|pending/i.test(refusalType))) return true;
    }
  }
  return false;
}

function declaredDateFormat(el) {
  var formats = (ACTIVE_PORTAL && ACTIVE_PORTAL.textDateFormats) || [];
  for (var i = 0; i < formats.length; i++) {
    try { if (el && el.matches && el.matches(formats[i].selector)) return formats[i].format; } catch (error) { /* invalid selector */ }
  }
  return "";
}

function multiFillDateAgrees(existing, copied, existingFormat) {
  var badTime = function (raw) {
    var m = String(raw || "").match(/[Tt ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?\s*(Z|[+-](\d{2}):?(\d{2}))?/);
    return Boolean(m && (Number(m[1]) > 23 || Number(m[2]) > 59 || (m[3] && Number(m[3]) > 59) || (m[5] && (Number(m[6]) > 59 || Number(m[5]) * 60 + Number(m[6]) > 840))));
  };
  if (badTime(existing) || badTime(copied)) return false;
  if (/approx|estimated|circa|around/i.test(String(existing || "")) || /approx|estimated|circa|around/i.test(String(copied || ""))) return false;
  var parseAny = function (raw) {
    var text = String(raw || "").trim();
    var iso = recordDateParts(text);
    if (iso && iso.y && iso.m) return { y: Number(iso.y), m: Number(iso.m), d: iso.d ? Number(iso.d) : null };
    var slash = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
    if (!slash) return null;
    var year = Number(slash[3]);
    if (slash[3].length === 2) year += year >= 70 ? 1900 : 2000;
    var month = Number(slash[1]);
    var day = Number(slash[2]);
    if (month < 1 || month > 12 || day < 1 || day > new Date(year, month, 0).getDate()) return null;
    return { y: year, m: month, d: day };
  };
  // The control's own declared portal format wins for the existing value (Windsor
  // displays MM/DD/YYYY: 05/06/2024 is May 6 there, never June 5); the copied
  // CRM value is ISO and parses through the CRM rules above.
  var parseDeclared = function (raw) {
    if (!existingFormat) return null;
    var tokens = String(existingFormat).split(/[^A-Za-z]+/).filter(Boolean);
    var match = String(raw || "").trim().match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/);
    if (tokens.length !== 3 || !match) return null;
    var values = [match[1], match[2], match[3]];
    var out = { y: null, m: null, d: null };
    for (var i = 0; i < 3; i++) {
      var token = tokens[i].charAt(0).toLowerCase();
      if (!/^\d+$/.test(values[i])) return null;
      var num = Number(values[i]);
      if (token === "y") out.y = values[i].length === 2 ? num + (num >= 70 ? 1900 : 2000) : num;
      else if (token === "m") out.m = num;
      else if (token === "d") out.d = num;
      else return null;
    }
    if (!out.y || out.m < 1 || out.m > 12 || out.y < 1900 || (out.d !== null && (out.d < 1 || out.d > new Date(out.y, out.m, 0).getDate()))) return null;
    return out;
  };
  var a = parseDeclared(existing);
  // A portal-shaped but impossible date under the declared format (13/06/2024 at
  // Windsor) is a conflict, never a licence to reinterpret it day-first. Any
  // other unparseable non-empty existing value under a declared format also
  // conflicts; only an ISO-shaped existing value may use the CRM parser.
  if (!a && existingFormat && String(existing || "").trim()) {
    if (/^\d{4}-\d{2}-\d{2}/.test(String(existing).trim())) a = parseAny(existing);
    else return false;
  }
  if (!a) a = parseAny(existing);
  var b = parseAny(copied);
  if (!a || !b || a.y < 1900 || b.y < 1900) return false;
  return Boolean(a.y === b.y && a.m === b.m && a.d && b.d && a.d === b.d);
}

function rebuiltControlGroups(entries) {
  // Entries may be CSS selectors or CRM keys (LSBU declares rebuiltBy by key):
  // resolve keys through the active portal's overrides and split-date specs.
  return entries.filter(Boolean).map(function (entry) {
    if (/^[#.\[]/.test(entry) || /[\s>+~:\[]/.test(entry)) return [entry];
    var group = [];
    var pushGroup = function (selector) { if (selector && group.indexOf(selector) < 0) group.push(selector); };
    var overrides = (ACTIVE_PORTAL && ACTIVE_PORTAL.selectorOverrides) || {};
    [].concat(overrides[entry] || []).forEach(pushGroup);
    ((ACTIVE_PORTAL && ACTIVE_PORTAL.splitDates) || []).forEach(function (spec) {
      if (spec.key !== entry) return;
      ["day", "month", "year"].forEach(function (part) { pushGroup(spec[part]); });
    });
    return group;
  });
}

function rebuiltControlStates(selector, includeHidden) {
  var elements = [];
  var controls;
  try { controls = document.querySelectorAll(selector); } catch (error) { return elements; }
  controls.forEach(function (el) {
    if (!includeHidden && !isShown(el)) return;
    if (el.tagName !== "SELECT") {
      elements.push({ node: el, isSelect: false, signature: "text:" + String(el.value || "") });
      return;
    }
    var hash = 5381;
    var firstRealIndex = -1;
    for (var oi = 0; oi < el.options.length; oi++) {
      var option = el.options[oi];
      var text = String(option.textContent || "");
      if (firstRealIndex < 0 && option.value && !/^(select|choose|please)/i.test(text.trim())) firstRealIndex = oi;
      var piece = text + "=" + String(option.value || "") + "|";
      for (var ci = 0; ci < piece.length; ci++) hash = ((hash * 33) ^ piece.charCodeAt(ci)) >>> 0;
    }
    var only = el.options.length === 1 && el.options[0];
    var placeholderOnly = only && (!only.value || /^(select|choose|please|month|day|year|-+)$/i.test(String(only.textContent || "").trim()));
    var selected = el.options[el.selectedIndex];
    var selectedText = selected ? String(selected.textContent || "").trim() : "";
    var selectedPlaceholder = el.selectedIndex === 0 && (!selectedText || /^(select|choose|please|month|day|year|-+)$/i.test(selectedText));
    elements.push({
      node: el,
      isSelect: true,
      disabled: el.disabled,
      total: el.options.length,
      placeholderOnly: placeholderOnly,
      signature: String(hash) + ":" + el.options.length,
      selectedIndex: el.selectedIndex,
      selectedValue: String(el.value || ""),
      selectedPlaceholder: selectedPlaceholder,
      firstRealIndex: firstRealIndex,
    });
  });
  return elements;
}

async function waitForRebuiltControls(entries, beforeWrites, guard) {
  var entryGroups = rebuiltControlGroups(entries);
  var selectorList = Array.from(new Set(entryGroups.flat()));
  if (!selectorList.length) { await fillWait(300, guard); return false; }
  var priorControl = function (selector, control, count) {
    var previous = beforeWrites.get(selector) || [];
    return previous.find(function (item) { return item.node === control.node; })
      || (previous.length === 1 && count === 1 ? previous[0] : null);
  };
  // A rebuilt-by control (the LSBU English score list) repopulates by AJAX after
  // a revealing answer: poll each visible list's option count until it settles
  // instead of rescanning once at a fixed delay, which can land mid-rebuild on an
  // empty list (and then mistake the resting default for a staff-chosen value).
  // A placeholder-only list (one option) never counts as settled. Capped so a
  // control that never repopulates cannot stall the fill.
  var deadline = Date.now() + 5000;
  var baselineElements = {};
  var elementIds = new WeakMap();
  var nextElementId = 1;
  var elementKey = function (selector, node) {
    if (!node) return selector + "#0";
    if (!elementIds.has(node)) elementIds.set(node, nextElementId++);
    return selector + "#" + elementIds.get(node);
  };
  var elemState = {};
  // Baseline before any wait: a rebuild (or staff selection) in the first 250ms
  // still counts as a transition/touch from here, not as the resting state.
  selectorList.forEach(function (selector) {
    rebuiltControlStates(selector).forEach(function (el) {
      var key = elementKey(selector, el.node);
      baselineElements[key] = el;
      elemState[key] = { lastSignature: "", stable: 0, sawEmpty: el.total === 0 };
    });
  });
  while (Date.now() < deadline) {
    if (!(await fillWait(250, guard))) return false;
    var anyPresent = false;
    var staffTouched = false;
    var countedList = selectorList.map(function (selector) { return rebuiltControlStates(selector); });
    var selectorSettled = {};
    selectorList.forEach(function (selector, selectorIndex) {
      var counted = countedList[selectorIndex];
      if (!counted.length) {
        selectorSettled[selector] = false;
        return;
      }
      var selStable = true;
      counted.forEach(function (el) {
        var key = elementKey(selector, el.node);
        if (!baselineElements[key]) {
          baselineElements[key] = el;
          elemState[key] = { lastSignature: "", stable: 0, sawEmpty: el.total === 0 };
          selStable = false;
          return;
        }
        var base = baselineElements[key];
        var state = elemState[key];
        var before = priorControl(selector, el, counted.length);
        var changed = before && before.signature !== el.signature;
        // A selection beyond the resting first-real option appearing/changing during
        // polling is a staff touch (or the rebuild resetting it): withhold rebuilt
        // status so the follow-up respects it whole. Transitions from no selection
        // (-1/placeholder) to the resting first-real option are the portal populating
        // the list, not a touch; a staff pick of that same resting option during
        // polling is indistinguishable from untouched and remains a documented residual.
        if (el.isSelect && el.disabled) { selStable = false; return; }
        if (el.isSelect && el.selectedIndex > el.firstRealIndex &&
          (el.selectedValue !== base.selectedValue || (changed && el.selectedValue !== before.selectedValue))) staffTouched = true;
        if (el.isSelect && el.total === 0) { state.sawEmpty = true; state.lastSignature = ""; state.stable = 0; selStable = false; return; }
        if (el.isSelect && el.total <= 1) { if (el.placeholderOnly) state.sawEmpty = true; state.lastSignature = ""; state.stable = 0; selStable = false; return; }
        anyPresent = true;
        if (state.lastSignature === el.signature) state.stable++;
        else { state.lastSignature = el.signature; state.stable = 0; }
        // A changed option list also proves a rebuild that finished between polls.
        // Text alternates settle on stability alone.
        var transitionOk = !el.isSelect || state.sawEmpty || changed;
        if (!transitionOk || state.stable < 1) selStable = false;
      });
      var baseCount = Object.keys(baselineElements).filter(function (k) { return k.indexOf(selector + "#") === 0; }).length;
      if (counted.length < baseCount) selStable = false;
      selectorSettled[selector] = selStable;
    });
    // Settled means every rebuilt ENTRY settled via at least one of its selectors:
    // a hidden score select blocks its own entry, while a settled text alternate
    // carries its entry (Huddersfield grade branch switch).
    var entriesSettled = entryGroups.every(function (group) {
      return group.some(function (sel) { return selectorSettled[sel]; });
    });
    if (staffTouched) return false;
    if (anyPresent && entriesSettled) {
      // Preserve an answer that survived the rebuild. If the options had already
      // changed when polling started, use the selection from before the write.
      var preserved = selectorList.some(function (selector, index) {
        var counted = countedList[index];
        return counted.some(function (el) {
          var before = priorControl(selector, el, counted.length);
          var base = baselineElements[elementKey(selector, el.node)];
          if (before && before.signature !== base?.signature) base = before;
          if (!base || !el.isSelect || !el.selectedValue || el.selectedPlaceholder) return false;
          return base.total === 0 || el.selectedValue === base.selectedValue;
        });
      });
      return !preserved;
    }
  }
}

/**
 * Match CRM keys to form fields using heuristic scoring, then fill them.
 * Precomputes field match meta once; tries next empty candidate if best is filled.
 *
 * @param {Record<string,string>} fieldMap - CRM key → value
 * @param {Array} fields - detected form fields (from scanFormFields)
 * @param {number|boolean} [followUp] - internal: how many rescan passes after a revealing answer came before
 * @param {string[]} [rebuilt] - internal: CRM keys whose controls the page rebuilt in the last pass
 * @param {{cancelled:boolean,check:function():Promise<boolean>}} [guard] - stops further writes once the fill's Copy is gone
 * @returns {Promise<{filled:Array, skippedEmpty:Array, skippedExisting:Array, skippedSelect:Array, unmatched:string[]}>}
 */
async function autofillPage(fieldMap, fields, followUp, rebuilt, guard) {
  refreshActivePortal();
  var depth = Number(followUp) || 0;
  rebuilt = rebuilt || [];
  if (!ACTIVE_PORTAL) return autofillGeneric(fieldMap, fields, guard);
  // A sign-in route inside a mapped portal's pages takes no writes at all. It stays matched,
  // so shared matching cannot take it over either.
  if ((ACTIVE_PORTAL.blockedPathMatchers || []).some(function (matcher) { return matcher.test(location.pathname); })) {
    return { mapping: ACTIVE_PORTAL.name, filled: [], skipped: [], skippedEmpty: [], skippedExisting: [], skippedSelect: [], unmatched: [], noCrmValue: [], manualReview: [] };
  }
  // The follow-up pass reads the same CRM map, so same-address answers never see a split line.
  var crmMap = fieldMap;
  fieldMap = withDerivedKeys(fieldMap);
  // A blank address form may take the copied country first. Everything below judges the result.
  var countryChange = depth ? null : await replaceBlankAddressCountry(fieldMap, guard);
  if (countryChange) fields = scanFormFields({ mode: "fill" });
  var beforeRebuilds = new Map();
  if (depth < 3 && ACTIVE_PORTAL.rebuiltBy) {
    var rebuildTargets = Object.keys(ACTIVE_PORTAL.rebuiltBy)
      .filter(function (key) { return crmText(fieldMap[key]); })
      .flatMap(function (key) { return ACTIVE_PORTAL.rebuiltBy[key]; });
    new Set(rebuiltControlGroups(rebuildTargets).flat()).forEach(function (selector) {
      beforeRebuilds.set(selector, rebuiltControlStates(selector, true));
    });
  }
  var blockedRecordKeys = collectBlockedRecordKeys(fieldMap);
  var conflictBlockedKeys = collectConflictBlockedKeys(fieldMap, rebuilt);
  var modalCountryBlocked = modalCountryBlockedKeys(fieldMap);
  if (countryChange && !countryChange.row) {
    countryChange.keys.forEach(function (key) {
      modalCountryBlocked.set(key, "Address not filled: the Country change could not be confirmed. Check the form, then select the country and run Autofill again.");
    });
  }
  var countryAgreementBlocked = collectCountryAgreementBlockedKeys(fieldMap);
  var passportConflict = passportPageConflicts(fieldMap);

  /** @type {Array<{name:string,value:string,fieldName:string,fieldLabel:string,score:number,matchReason:string}>} */
  var filled = [];
  if (countryChange && countryChange.row) filled.push(countryChange.row);

  /** @type {Array<{name:string,reason:string}>} */
  var skippedEmpty = [];

  /** @type {Array<{name:string,fieldName:string,fieldLabel:string,existingValue:string,reason:string}>} */
  var skippedExisting = [];

  /** @type {Array<{name:string,reason:string}>} */
  var skippedSelect = [];

  /** @type {string[]} */
  var unmatched = [];

  /** @type {Set<Element>} */
  var usedElements = new Set();

  warmSynonymCaches();
  precomputeFieldMatchMeta(fields);

  var entries = Object.entries(fieldMap);
  var deferredRebuiltKeys = new Set();
  if (!depth && ACTIVE_PORTAL.rebuiltBy) {
    Object.keys(ACTIVE_PORTAL.rebuiltBy).forEach(function (k) {
      if (!crmText(fieldMap[k])) return;
      // Already showing the copied value means no write will happen and no rebuild
      // will trigger: do not defer its targets (they would stay pending every click).
      var selectors = [].concat((ACTIVE_PORTAL.selectorOverrides || {})[k] || []);
      var wantedLabels = [normalize(String(fieldMap[k]))];
      try {
        (portalValueMap(k, String(fieldMap[k])) || []).forEach(function (label) { wantedLabels.push(normalize(String(label))); });
      } catch (error) { /* value-map lookup unavailable */ }
      var alreadySet = selectors.some(function (sel) {
        var els = [];
        try { els = Array.prototype.slice.call(document.querySelectorAll(sel)); } catch (error) { return false; }
        return els.some(function (el) {
          if (el.tagName !== "SELECT" || !isShown(el)) return false;
          var opt = el.options[el.selectedIndex];
          var shown = opt ? normalize(opt.text || opt.value || "") : "";
          return Boolean(shown) && wantedLabels.indexOf(shown) >= 0;
        });
      });
      var targetsVisible = (ACTIVE_PORTAL.rebuiltBy[k] || []).every(function (target) {
        var targetSelectors = [].concat((ACTIVE_PORTAL.selectorOverrides || {})[target] || []);
        ((ACTIVE_PORTAL.splitDates) || []).forEach(function (spec) {
          if (spec.key !== target) return;
          ["day", "month", "year"].forEach(function (part) { if (spec[part]) targetSelectors.push(spec[part]); });
        });
        return targetSelectors.some(function (sel) {
          var els = [];
          try { els = Array.prototype.slice.call(document.querySelectorAll(sel)); } catch (error) { return false; }
          return els.some(function (el) {
            if (!isShown(el) || el.disabled) return false;
            if (el.tagName !== "SELECT") return true;
            if (el.options.length > 1) return true;
            var only = el.options[0];
            return Boolean(only && only.value && !/^(select|choose|please)/i.test(String(only.textContent || "").trim()));
          });
        });
      });
      var bodyIsFallback = false;
      var fallbackOption = ACTIVE_PORTAL.categoryAnswers && ACTIVE_PORTAL.categoryAnswers[k] && ACTIVE_PORTAL.categoryAnswers[k].fallback;
      if (fallbackOption) {
        bodyIsFallback = selectors.some(function (sel) {
          var els = [];
          try { els = Array.prototype.slice.call(document.querySelectorAll(sel)); } catch (error) { return false; }
          return els.some(function (el) {
            if (el.tagName !== "SELECT" || !isShown(el)) return false;
            var opt = el.options[el.selectedIndex];
            return Boolean(opt) && normalize(opt.text || opt.value || "") === normalize(fallbackOption);
          });
        });
      }
      if (!alreadySet || (!targetsVisible && !bodyIsFallback)) (ACTIVE_PORTAL.rebuiltBy[k] || []).forEach(function (target) { deferredRebuiltKeys.add(target); });
    });
  }
  for (var e = 0; e < entries.length; e++) {
    if (guard?.cancelled) break;
    var crmKey = entries[e][0];
    var value = entries[e][1];
    // The country change above already answered this key, or left it held.
    if (countryChange && crmKey === countryChange.key) continue;

    // Follow-up after an unsettled rebuild: rebuilt-target keys stay manual this
    // pass rather than filling against an option list whose readiness is unproven.
    if (rebuilt.indexOf("__unsettled__") >= 0) {
      var rebuiltTargets = Object.keys(ACTIVE_PORTAL.rebuiltBy || {}).reduce(function (acc, k) { return acc.concat(ACTIVE_PORTAL.rebuiltBy[k] || []); }, []);
      if (rebuiltTargets.indexOf(crmKey) >= 0) {
        skippedEmpty.push({ name: crmKey, reason: "Rebuilt list not settled" });
        continue;
      }
    }
    if (deferredRebuiltKeys.has(crmKey)) {
      skippedEmpty.push({ name: crmKey, reason: "Rebuilt list pending" });
      continue;
    }
    // Original pass: a revealing answer filled earlier in this same pass may have
    // triggered an async rebuild of this key's list - filling it now would take a
    // stale option the rebuild is about to replace. Defer to the settled follow-up.
    if (!depth && filled.length && ACTIVE_PORTAL.rebuiltBy) {
      var revealedNow = filled.some(function (row) { return (ACTIVE_PORTAL.revealingKeys || []).indexOf(row.name) >= 0; });
      if (revealedNow) {
        var rebuiltTargetsNow = Object.keys(ACTIVE_PORTAL.rebuiltBy).reduce(function (acc, k) { return acc.concat(ACTIVE_PORTAL.rebuiltBy[k] || []); }, []);
        if (rebuiltTargetsNow.indexOf(crmKey) >= 0) {
          skippedEmpty.push({ name: crmKey, reason: "Rebuilt list pending" });
          continue;
        }
      }
    }

    // Skip empty CRM values
    if (!value || (typeof value === "string" && !value.trim())) {
      skippedEmpty.push({ name: crmKey, reason: "Empty CRM value" });
      continue;
    }

    // A record block holding another record's values stays manual as a whole.
    if (blockedRecordKeys.has(crmKey)) continue;

    // An address popup whose preselected country disagrees with the copied address
    // stays manual whole, so no address part lands beside another country's values.
    if (modalCountryBlocked.has(crmKey)) continue;

    // An address block whose backing country select does not name the copied address
    // country (declared agreements only) stays manual whole for the same reason.
    if (countryAgreementBlocked.has(crmKey)) continue;

    // A copied value that conflicts with a value already on the page stays manual with
    // every key in its conflict gate, so two different records never mix on one page.
    if (conflictBlockedKeys.has(crmKey)) continue;

    // Portal gates: education details fill only for the copied institution, an English
    // test date or score fills only under the awarding body shown for that test, and
    // passport number and expiry fill only when the valid-passport check passes.
    var institutionGateKeys = (ACTIVE_PORTAL.institutionGate && ACTIVE_PORTAL.institutionGate.keys) || [];
    if (institutionGateKeys.indexOf(crmKey) >= 0 && !institutionGatePasses(fieldMap)) continue;
    var testBodyGateKeys = (ACTIVE_PORTAL.testBodyGate && ACTIVE_PORTAL.testBodyGate.keys) || [];
    if (testBodyGateKeys.indexOf(crmKey) >= 0 && !testBodyGatePasses(fieldMap, crmKey, usedElements)) continue;
    var passportGateKeys = ACTIVE_PORTAL.passportGateKeys || [];
    if (passportGateKeys.indexOf(crmKey) >= 0) {
      var passportSuffix = passportSuffixForKey(crmKey);
      var passportView = passportRecordView(fieldMap, passportSuffix);
      var passportRecConflict = passportSuffix ? passportPageConflicts(passportView, passportSuffix) : passportConflict;
      if (validPassportAnswer(passportView) !== "Yes" || passportRecConflict) continue;
    }

    // A broad level value a portal cannot settle alone fills only when the copied
    // course resolves it to one option; otherwise the level stays manual.
    var courseLevelGate = ACTIVE_PORTAL.courseLevelGate;
    if (courseLevelGate && crmKey === courseLevelGate.key &&
      (courseLevelGate.broadValues || []).indexOf(normalize(value)) >= 0) {
      var resolvedLevel = resolveCourseLevel(fieldMap[courseLevelGate.courseKey], courseLevelGate.rules);
      if (!resolvedLevel) continue;
      value = resolvedLevel;
    }

    // Score every unused field once; sort descending for fallthrough
    var ranked = [];
    for (var f = 0; f < fields.length; f++) {
      if (usedElements.has(fields[f].element)) continue;
      var identifier = fields[f]._identifier || getFieldIdentifier(fields[f]);
      var terminalToken = fields[f]._terminalToken != null
        ? fields[f]._terminalToken
        : getTerminalToken(fields[f].name);
      var sectionKind = fields[f]._sectionKind != null
        ? fields[f]._sectionKind
        : getSectionKind(fields[f]);
      var score = fields[f].overrideCrmKey
        ? (fields[f].overrideCrmKey === crmKey ? 1000 : 0)
        : matchScore(
        crmKey,
        identifier,
        fields[f].autocomplete,
        terminalToken,
        sectionKind
        );
      if (score >= 50) {
        ranked.push({ field: fields[f], score: score });
      }
    }
    ranked.sort(function (a, b) { return b.score - a.score; });

    if (!ranked.length) {
      unmatched.push(crmKey);
      continue;
    }

    var didFill = false;
    var notedExisting = false;
    // A portal declaring multiFillKeys opts a key into filling every declared exact
    // target together (ARU's paired permanent-country selects). Portals without the
    // declaration keep the stop-after-first behaviour below.
    var declaredMultiFill =
      ((ACTIVE_PORTAL && ACTIVE_PORTAL.multiFillKeys) || []).indexOf(crmKey) >= 0;
    // Ulster Contact: one CRM phone value fills both Phone + Mobile (and both country codes)
    var multiFill =
      crmKey === "phone" ||
      crmKey === "phoneCountryCode" ||
      crmKey === "email" ||
      crmKey === "emergencyPhone" ||
      crmKey === "emergencyPhoneCountryCode" ||
      declaredMultiFill;

    // Declared multi-fill fills together only when no visible exact target already
    // holds a different value: an existing value that agrees with the copied one
    // may stay while the blank twin fills, but any visible exact target holding a
    // different country leaves the whole key manual, so contradictory answers
    // never stand side by side. Continuation below is restricted to the declared
    // exact targets, never heuristic matches.
    if (declaredMultiFill) {
      var copiedCountry = resolveCountry(String(value), true);
      var conflictField = null;
      for (var cf = 0; cf < ranked.length && !conflictField; cf++) {
        var candField = ranked[cf].field;
        if (candField.overrideCrmKey !== crmKey) continue;
        var candEl = candField.element;
        if (!isShown(candEl)) continue;
        var candValue = String(candEl.value || "").trim();
        var candText = "";
        if (candEl.tagName === "SELECT") {
          if (rebuilt.indexOf(crmKey) >= 0) continue;
          var candOpt = candEl.options[candEl.selectedIndex];
          candText = crmText(candOpt ? (candOpt.text || candOpt.value || "") : "");
          if (!candValue) continue;
          if (candEl.selectedIndex === 0 && /^(select|choose|please)\b/i.test(candText)) continue;
          if (isUnansweredDefault(candEl)) {
            var firstRealOpt = -1;
            for (var fo = 0; fo < candEl.options.length; fo++) {
              if (candEl.options[fo].value && !/^(select|choose|please)/i.test(String(candEl.options[fo].textContent || "").trim())) { firstRealOpt = fo; break; }
            }
            if (candEl.selectedIndex === firstRealOpt) continue;
          }
        } else if (!candValue) continue;
        var declaredFormat = declaredDateFormat(candEl);
        var agrees = declaredFormat
          ? (multiFillDateAgrees(candValue, String(value), declaredFormat) || (candText && multiFillDateAgrees(candText, String(value))))
          : (normalize(candValue) === normalize(String(value)) ||
            (candText && normalize(candText) === normalize(String(value))) ||
            multiFillDateAgrees(candValue, String(value)) ||
            (candText && multiFillDateAgrees(candText, String(value))));
        agrees = agrees || Boolean(copiedCountry && resolveCountry(candText || candValue, true) === copiedCountry);
        if (!agrees) conflictField = candField;
      }
      if (!conflictField) {
        // Fillable ranking excludes locked controls: a visible locked exact target
        // holding a different value must block the blank twin just the same.
        var rankedEls = new Set(ranked.map(function (r) { return r.field.element; }));
        var exactSelectors = [].concat((ACTIVE_PORTAL.selectorOverrides || {})[crmKey] || []);
        for (var es = 0; es < exactSelectors.length && !conflictField; es++) {
          var extraEls = [];
          try { extraEls = Array.prototype.slice.call(document.querySelectorAll(exactSelectors[es])); } catch (error) { /* invalid selector */ }
          for (var ei = 0; ei < extraEls.length && !conflictField; ei++) {
            var extraEl = extraEls[ei];
            if (rankedEls.has(extraEl) || !isShown(extraEl)) continue;
            var extraValue = String(extraEl.value || "").trim();
            var extraText = "";
            if (extraEl.tagName === "SELECT") {
              var extraOpt = extraEl.options[extraEl.selectedIndex];
              extraText = crmText(extraOpt ? (extraOpt.text || extraOpt.value || "") : "");
              if (!extraValue) continue;
              if (extraEl.selectedIndex === 0 && /^(select|choose|please)\b/i.test(extraText)) continue;
            } else if (!extraValue) continue;
            var extraFormat = declaredDateFormat(extraEl);
            var extraAgrees = extraFormat
              ? (multiFillDateAgrees(extraValue, String(value), extraFormat) || (extraText && multiFillDateAgrees(extraText, String(value))))
              : (normalize(extraValue) === normalize(String(value)) || (extraText && normalize(extraText) === normalize(String(value))) || multiFillDateAgrees(extraValue, String(value)) || (extraText && multiFillDateAgrees(extraText, String(value))));
            extraAgrees = extraAgrees || Boolean(copiedCountry && resolveCountry(extraText || extraValue, true) === copiedCountry);
            if (!extraAgrees) conflictField = { name: extraEl.name || "", id: extraEl.id || "", label: "", element: extraEl };
          }
        }
      }
      if (conflictField) {
        skippedExisting.push({
          name: crmKey,
          fieldName: conflictField.name || conflictField.id || "",
          fieldLabel: conflictField.label || "",
          existingValue: truncate(String(conflictField.element.value || ""), 30),
          reason: "Field already has a value",
        });
        continue;
      }
    }

    for (var r = 0; r < ranked.length; r++) {
      if (guard?.cancelled) break;
      var cand = ranked[r];
      var bestField = cand.field;
      var bestScore = cand.score;
      // Declared multi-fill continuation reaches only the declared exact targets.
      if (declaredMultiFill && bestField.overrideCrmKey !== crmKey) continue;
      // A gated control the copied record does not belong to is skipped whole, so the
      // same key can reach the control it does belong to further down the ranking.
      if (controlGateBlocks(bestField.element, fieldMap)) continue;
      var existingVal = bestField.element.value || "";
      var elType = (bestField.type || bestField.element.getAttribute("type") || "").toLowerCase();
      // Radios: treat as filled only when a choice in the group is checked
      if (elType === "radio") {
        existingVal = bestField.hasValue || bestField.element.checked ? "checked" : "";
      }

      // Skip non-empty; try next empty candidate (e.g. countryName → residence)
      // A select the page just rebuilt normally rests on its page default, which
      // counts as empty - but a selection staff made (or one preserved across the
      // rebuild at a later index) is still an answer and wins. Only a placeholder,
      // a declared unanswered default, or the first real resting option clears.
      if (rebuilt.indexOf(crmKey) >= 0 && bestField.element.tagName === "SELECT") {
        var rebuiltEl = bestField.element;
        var rebuiltFirstReal = -1;
        for (var rf = 0; rf < rebuiltEl.options.length; rf++) {
          var ro = rebuiltEl.options[rf];
          if (ro.value && !/^(select|choose|please)/i.test(String(ro.textContent || "").trim())) { rebuiltFirstReal = rf; break; }
        }
        var rebuiltOpt = rebuiltEl.options[rebuiltEl.selectedIndex];
        var rebuiltOptText = rebuiltOpt ? String(rebuiltOpt.textContent || "").trim() : "";
        var rebuiltPlaceholder = rebuiltEl.selectedIndex === 0 && (!rebuiltOptText || /^(select|choose|please|month|day|year|-+)$/i.test(rebuiltOptText));
        if (!existingVal.trim() || rebuiltPlaceholder || (isUnansweredDefault(rebuiltEl) && rebuiltEl.selectedIndex === rebuiltFirstReal)) existingVal = "";
      }
      // A control the portal declares in unansweredDefaults shows a page default as if answered
      // (a score list preselecting its first option, a radio group pre-checking No, a gender
      // select resting on Male). That default counts as empty; any other selection staff made
      // still counts as an existing answer and wins.
      if (existingVal.trim() && elType === "radio" && bestField.element.name) {
        var checkedRadio = null;
        try {
          checkedRadio = Array.prototype.slice.call(
            document.querySelectorAll('input[type="radio"][name="' + CSS.escape(bestField.element.name) + '"]')
          ).filter(function (r) { return r.checked; })[0] || null;
        } catch (error) { /* ignore */ }
        if (checkedRadio && isUnansweredDefault(checkedRadio)) existingVal = "";
      }
      if (existingVal.trim() && bestField.element.tagName === "SELECT" && isUnansweredDefault(bestField.element)) {
        // The select itself matched above only when the declaration names the select; a first
        // real option resting selected is its default, a later selection is an answer.
        var firstReal = -1;
        for (var oi2 = 0; oi2 < bestField.element.options.length; oi2++) {
          var o2 = bestField.element.options[oi2];
          if (o2.value && !/^(select|choose|please)/i.test((o2.textContent || "").trim())) { firstReal = oi2; break; }
        }
        if (bestField.element.selectedIndex === firstReal) existingVal = "";
      }
      // A portal declaring selectPlaceholderIsUnanswered has selects whose first option
      // is a placeholder carrying a non-empty literal value (for example "Select..."):
      // that resting placeholder is not an answer. Any later selection still wins.
      if (existingVal.trim() && ACTIVE_PORTAL && ACTIVE_PORTAL.selectPlaceholderIsUnanswered &&
        bestField.element.tagName === "SELECT" && bestField.element.selectedIndex === 0) {
        var placeholderOpt = bestField.element.options[0];
        if (placeholderOpt && /^(select|choose|please)\b/i.test(String(placeholderOpt.textContent || "").trim())) {
          existingVal = "";
        }
      }
      if (existingVal.trim()) {
        // A portal override target or a field already holding this value means the key is done;
        // falling through would copy the value into a second field on repeat Autofill.
        var selectedText = bestField.element.tagName === "SELECT" && bestField.element.selectedOptions && bestField.element.selectedOptions[0]
          ? bestField.element.selectedOptions[0].textContent || ""
          : "";
        var satisfied = bestField.overrideCrmKey === crmKey ||
          normalize(existingVal) === normalize(String(value)) ||
          (selectedText && normalize(selectedText) === normalize(String(value)));
        if (!notedExisting) {
          skippedExisting.push({
            name: crmKey,
            fieldName: bestField.name || bestField.id || "",
            fieldLabel: bestField.label || "",
            existingValue: truncate(existingVal, 30),
            reason: "Field already has a value",
          });
          notedExisting = true;
        }
        if (satisfied && !multiFill) break;
        continue;
      }

      // The page may have disabled, hidden, or locked the control since the scan.
      if (!isFillable(bestField.element)) continue;
      var success = await setElementValue(bestField.element, value, {
        label: bestField.label,
        name: bestField.name,
        id: bestField.id,
        crmKey: crmKey,
        guard: guard,
      });
      if (!success && guard?.cancelled) break;
      if (success) {
        usedElements.add(bestField.element);
        // Mark whole radio group used so Yes+No don't double-claim CRM keys
        if (elType === "radio" && bestField.element.name) {
          for (var uf = 0; uf < fields.length; uf++) {
            if (
              fields[uf].element &&
              fields[uf].element.type === "radio" &&
              fields[uf].element.name === bestField.element.name
            ) {
              usedElements.add(fields[uf].element);
            }
          }
        }
        var matchReason = "";
        if (bestScore >= 100) matchReason = "Exact synonym match";
        else if (bestScore >= 85) matchReason = "Strong prefix/suffix match";
        else if (bestScore >= 65) matchReason = "Substring match";
        else matchReason = "Combined signals match";

        filled.push({
          name: crmKey,
          value: truncate(value, 30),
          fieldName: bestField.name || bestField.id || "",
          fieldLabel: bestField.label || "",
          score: bestScore,
          matchReason: matchReason,
        });
        didFill = true;
        if (!multiFill) break;
        // multiFill: continue to next ranked empty field (Phone + Mobile)
      } else {
        skippedSelect.push({
          name: crmKey,
          reason: "Could not match select/combobox option",
        });
        // try next ranked field
      }
    }

    if (!didFill && !notedExisting && !guard?.cancelled && skippedSelect.every(function (s) { return s.name !== crmKey; })) {
      unmatched.push(crmKey);
    }
  }

  var noCrmValue = [];
  var manualReview = [];
  var reviewedGroups = new Set();
  var knownKeys = Object.keys(SYNONYM_MAP);
  for (var mi = 0; mi < fields.length; mi++) {
    var manualField = fields[mi];
    var manualType = (manualField.type || "").toLowerCase();
    var groupId = manualType === "radio" && manualField.name
      ? "radio:" + manualField.name
      : manualField.element;
    if (reviewedGroups.has(groupId)) continue;
    reviewedGroups.add(groupId);
    var liveValue = manualType === "radio"
      ? fields.some(function (candidate) {
          return candidate.type === "radio" && candidate.name === manualField.name && candidate.element.checked;
        })
      : String(manualField.element.value || "").trim();
    if (liveValue) continue;

    var manualItem = {
      fieldName: manualField.name || manualField.id || "",
      fieldLabel: manualField.label || "Unlabelled field",
      type: manualType || manualField.tagName,
      required: !!manualField.required,
    };
    var gateNote = modalCountryBlocked.get(manualField.overrideCrmKey);
    if (gateNote && crmText(fieldMap[manualField.overrideCrmKey])) manualItem.note = gateNote;
    manualReview.push(manualItem);

    var topKey = "";
    var topScore = 0;
    for (var mk = 0; mk < knownKeys.length; mk++) {
      var manualScore = manualField.overrideCrmKey
        ? (manualField.overrideCrmKey === knownKeys[mk] ? 1000 : 0)
        : matchScore(
        knownKeys[mk],
        manualField._identifier,
        manualField.autocomplete,
        manualField._terminalToken,
        manualField._sectionKind
        );
      if (manualScore > topScore) {
        topScore = manualScore;
        topKey = knownKeys[mk];
      }
    }
    if (topScore >= 50 && !String(fieldMap[topKey] || "").trim()) {
      noCrmValue.push(Object.assign({ name: topKey }, manualItem));
    }
  }

  await fillCustomDropdowns(fieldMap, filled, skippedExisting, blockedRecordKeys, guard);

  var blockedSplitKeys = new Set();
  blockedRecordKeys.forEach(function (key) { blockedSplitKeys.add(key); });
  conflictBlockedKeys.forEach(function (key) { blockedSplitKeys.add(key); });
  // An institution gate the copied institution does not pass blocks its split-date
  // groups too (Batch B: a qualification award date beside another school's saved
  // sub-form must never fill), exactly as it blocks the ordinary gated keys above.
  var splitGateKeys = (ACTIVE_PORTAL.institutionGate && ACTIVE_PORTAL.institutionGate.keys) || [];
  if (splitGateKeys.length && !institutionGatePasses(fieldMap)) {
    splitGateKeys.forEach(function (key) { blockedSplitKeys.add(key); });
  }
  // Deferred/unsettled rebuilt targets stay manual this pass, split dates included:
  // a test date must never land beside a score list that is still rebuilding.
  deferredRebuiltKeys.forEach(function (key) { blockedSplitKeys.add(key); });
  if (rebuilt.indexOf("__unsettled__") >= 0) {
    Object.keys(ACTIVE_PORTAL.rebuiltBy || {}).forEach(function (k) {
      (ACTIVE_PORTAL.rebuiltBy[k] || []).forEach(function (target) { blockedSplitKeys.add(target); });
    });
  }
  if (!guard?.cancelled) fillSplitDates(fieldMap, filled, skippedExisting, blockedSplitKeys);

  // A key whose widget or date part already holds a value was matched on this page.
  unmatched = unmatched.filter(function (key) {
    return !skippedExisting.some(function (row) { return row.name === key; });
  });

  // Combine all skipped for backward compatibility
  var skippedAll = [].concat(
    skippedEmpty.map(function (s) { return { name: s.name, reason: s.reason }; }),
    skippedExisting.map(function (s) {
      return { name: s.name, reason: s.reason, existingValue: s.existingValue };
    }),
    skippedSelect.map(function (s) { return { name: s.name, reason: s.reason }; })
  );

  var result = {
    mapping: ACTIVE_PORTAL.name,
    filled: filled,
    skipped: skippedAll,
    skippedEmpty: skippedEmpty,
    skippedExisting: skippedExisting,
    skippedSelect: skippedSelect,
    unmatched: unmatched,
    noCrmValue: noCrmValue,
    manualReview: manualReview,
  };

  // An answer the portal may answer by revealing more controls (a correspondence address)
  // gets follow-up passes (up to three) over the rescanned page, so chained reveals fill in this click.
  var reveals = ACTIVE_PORTAL.revealingKeys || [];
  if (depth < 3 && !guard?.cancelled && filled.some(function (row) { return reveals.indexOf(row.name) >= 0; })) {
    try {
      var rebuiltNext = [];
      filled.forEach(function (row) { rebuiltNext = rebuiltNext.concat((ACTIVE_PORTAL.rebuiltBy || {})[row.name] || []); });
      // Only readiness-confirmed rebuilds may treat a populated select as empty in
      // the follow-up; an unsettled list keeps its existing values respected.
      var rebuiltSettled;
      if (rebuiltNext.length) rebuiltSettled = await waitForRebuiltControls(rebuiltNext, beforeRebuilds, guard);
      else if (rebuilt.indexOf("__unsettled__") >= 0) rebuiltSettled = false;
      else { await fillWait(300, guard); rebuiltSettled = true; }
      if (guard?.cancelled) return result;
      var next = await autofillPage(crmMap, scanFormFields({ mode: "fill" }), depth + 1, rebuiltSettled ? rebuiltNext : ["__unsettled__"], guard);
      var wasFilled = function (row) { return filled.some(function (done) { return done.name === row.name; }); };
      next.filled = filled.concat(next.filled);
      next.skippedExisting = next.skippedExisting.filter(function (row) { return !wasFilled(row); });
      next.skipped = next.skipped.filter(function (row) { return row.reason !== "Field already has a value" || !wasFilled(row); });
      return next;
    } catch (error) { /* the page changed; the first pass stands */ }
  }
  return result;
}

// ─── Generic matching (no saved portal mapping) ─────────────────────────

var GENERIC_ALIAS_KEYS = Object.create(null);
Object.keys(GENERIC_FIELDS).forEach(function (key) {
  GENERIC_FIELDS[key].aliases.forEach(function (alias) { GENERIC_ALIAS_KEYS[alias] = key; });
});

/** Lowercase words, splitting camelCase and dropping punctuation: "dateOfBirth" is "date of birth". */
function genericWords(text) {
  return String(text || "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([A-Za-z])(\d)/g, "$1 $2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * The thing a label asks for, without the question around it: "What is your nationality (as stated
 * on your passport)? *" is "nationality", "Please enter your passport number" is "passport number".
 * Returns the label unchanged when stripping would leave nothing.
 */
function genericQuestionCore(label) {
  // "Forename (2)" keeps its number: it does not ask for the first forename again.
  var text = String(label || "").replace(/\b((?:forename|first name|given name)s?)\s*\(\s*([2-9])\s*\)/gi, "$1 $2").replace(/\([^)]*\)/g, " ").replace(/\*/g, " ").replace(/[?:]+\s*$/, "").trim();
  var core = text
    .replace(/^\s*(?:what|which)(?:'s|\s+is|\s+are)?\s+(?:your|the)\s+/i, "")
    .replace(/^\s*(?:please\s+)?(?:enter|select|choose|provide|specify|state|give|confirm|tell us)\s+(?:your|the)\s+/i, "")
    .replace(/^\s*(?:please\s+)?(?:enter|select|choose|provide|specify|state|give)\s+/i, "")
    .replace(/\s+as (?:stated|shown|written|it appears) on\b.*$/i, "")
    .trim();
  return core || String(label || "");
}

/** "Your middle name(s) *" is "middle name". */
function genericLabelWords(label) {
  // A trailing "search" or "lookup" names the picker button, not the question ("Country * search").
  return genericWords(genericQuestionCore(label).replace(/\([^)]*\)/g, " ").replace(/^\s*your\s+/i, "")).replace(/ (search|lookup|look up)$/, "");
}

/** Last path segment of a name or id: "applicant[contact][email]" is "email". */
function genericNameWords(name) {
  var parts = String(name || "").split(/[.[\]]+/).filter(function (part) { return part && !/^\d+$/.test(part); });
  return genericWords(parts[parts.length - 1]);
}

/**
 * CRM key an autocomplete attribute names: a key, "" when it gives no purpose, or null when it
 * declares a purpose that is not one whole applicant value (or a billing/shipping/work contact).
 */
function genericAutocompleteKey(value) {
  var tokens = String(value || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens[0] && tokens[0].indexOf("section-") === 0) tokens.shift();
  if (tokens[0] === "shipping" || tokens[0] === "billing") return null;
  if (tokens[0] === "work" || tokens[0] === "fax" || tokens[0] === "pager") return null;
  if (tokens[0] === "home" || tokens[0] === "mobile") tokens.shift();
  if (!AUTOCOMPLETE_PURPOSES.has(tokens[0])) return "";
  return AUTOCOMPLETE_KEY_MAP[tokens[0]] || null;
}

/** "select", "date", "text", or "" for radios, custom comboboxes, and other manual controls. */
function genericControlKind(el) {
  var tag = el.tagName.toLowerCase();
  if (tag === "select") return el.multiple ? "" : "select";
  if (tag === "textarea") return "text";
  if (tag !== "input") return "";
  if ((el.getAttribute("role") || "").toLowerCase() === "combobox" ||
    /^(list|both|inline)$/i.test(el.getAttribute("aria-autocomplete") || "") ||
    /^(true|listbox|menu|dialog|grid|tree)$/i.test(el.getAttribute("aria-haspopup") || "")) return "";
  var type = (el.getAttribute("type") || "text").toLowerCase();
  if (type === "date") return "date";
  return ["text", "email", "tel", "number", "url", "search"].indexOf(type) >= 0 ? "text" : "";
}

function genericHeadingRank(node) {
  if (!node || !node.tagName) return 0;
  if (/^H[1-6]$/.test(node.tagName)) return Number(node.tagName.charAt(1));
  if (node.getAttribute && node.getAttribute("role") === "heading") {
    var level = Number(node.getAttribute("aria-level") || 2);
    return level >= 1 && level <= 6 ? level : 2;
  }
  return 0;
}

/** All enclosing fieldset legends for this control (outer and nested). */
function genericLegendContext(el) {
  var parts = [];
  for (var node = el.parentElement; node; node = node.parentElement) {
    if (node.tagName !== "FIELDSET") continue;
    var legend = null;
    for (var child = node.firstElementChild; child; child = child.nextElementSibling) {
      if (child.tagName === "LEGEND") { legend = child; break; }
    }
    if (legend && legend.textContent) parts.push(legend.textContent);
  }
  return parts.join(" ");
}

/**
 * Nearest form or fieldset ancestor of a heading. Prefer the closer container so an Applicant
 * heading inside fieldset A does not re-scope sibling fieldset B via the shared enclosing form.
 * Headings with no such host still enclose later forms/iframes in document order.
 */
function genericHeadingHost(heading) {
  for (var node = heading && heading.parentElement; node; node = node.parentElement) {
    if (node.tagName === "FIELDSET" || node.tagName === "FORM") return node;
  }
  return null;
}

/** Headings scoped to a form/fieldset apply only to descendants of that nearest host. */
function genericHeadingAppliesTo(heading, el) {
  if (!heading || !el) return false;
  var host = genericHeadingHost(heading);
  if (host && !host.contains(el)) return false;
  return true;
}

/**
 * Outline headings that enclose this control in its owner document: walk body in tree order, keep
 * a heading stack by rank, and stop at the control. Headings outside a form still apply. Earlier
 * sibling sections do not leak in once a same-or-higher heading closes them.
 */
function genericHeadingContext(el) {
  return genericHeadingStack(el).join(" ");
}

/** The enclosing outline headings of a control, outermost first. */
function genericHeadingStack(el) {
  var doc = (el && el.ownerDocument) || document;
  var root = doc && doc.body;
  if (!root || !el || (el.ownerDocument && el.ownerDocument !== doc)) return [];
  var stack = [];
  var nodes = root.querySelectorAll("h1, h2, h3, h4, h5, h6, [role='heading']");
  for (var i = 0; i < nodes.length; i++) {
    var node = nodes[i];
    if (node === el || (el.contains && el.contains(node))) continue;
    if (!genericHeadingAppliesTo(node, el)) continue;
    var position = node.compareDocumentPosition(el);
    // PRECEDING means el comes before node, so this heading is after the control.
    if (position & Node.DOCUMENT_POSITION_PRECEDING) break;
    var rank = genericHeadingRank(node);
    if (!rank) continue;
    while (stack.length && stack[stack.length - 1].rank >= rank) stack.pop();
    stack.push({ rank: rank, text: node.textContent || "" });
  }
  return stack.map(function (item) { return item.text; });
}

/** Form's own accessible name/metadata only (not inner section copy). */
function genericFormOwnMetadata(form) {
  if (!form) return "";
  var doc = form.ownerDocument || document;
  var bits = [
    form.getAttribute("aria-label"),
    form.getAttribute("title"),
    form.getAttribute("name"),
    form.id,
  ];
  var labelledby = form.getAttribute("aria-labelledby");
  if (labelledby) {
    var ids = labelledby.split(/\s+/);
    for (var i = 0; i < ids.length; i++) {
      var ref = doc.getElementById(ids[i]);
      if (ref && ref.textContent) bits.push(ref.textContent);
    }
  }
  if (form.id) {
    try {
      var labelEl = doc.querySelector("label[for=\"" + CSS.escape(form.id) + "\"]");
      if (labelEl && labelEl.textContent) bits.push(labelEl.textContent);
    } catch (error) { /* invalid id */ }
  }
  return genericWords(bits.join(" "));
}

/** Same-origin embedding chain: iframe title/name/aria-label plus parent enclosing sections. */
function genericEmbeddingContext() {
  var parts = [];
  try {
    var frame = window.frameElement;
    while (frame) {
      parts.push(frame.getAttribute("title") || "");
      parts.push(frame.getAttribute("name") || "");
      parts.push(frame.getAttribute("aria-label") || "");
      parts.push(genericLegendContext(frame));
      parts.push(genericHeadingContext(frame));
      var hostForm = frame.closest && frame.closest("form");
      if (hostForm) parts.push(genericFormOwnMetadata(hostForm));
      var parentView = frame.ownerDocument && frame.ownerDocument.defaultView;
      frame = parentView && parentView.frameElement;
    }
  } catch (error) { /* cross-origin parent */ }
  return parts.join(" ");
}

function genericSectionText(el) {
  return [genericLegendContext(el), genericHeadingContext(el), genericEmbeddingContext()].join(" ");
}

/** Form-level auth/recovery wording from aria-label, action, instructions and submit labels. */
function genericFormContext(form, skipNotes) {
  if (!form) return "";
  var bits = [
    form.getAttribute("aria-label"),
    form.getAttribute("name"),
    form.id,
    form.getAttribute("action"),
  ];
  var notes = skipNotes ? [] : form.querySelectorAll("p, [role='status'], .instructions, .help, .hint");
  for (var i = 0; i < notes.length && i < 6; i++) bits.push(notes[i].textContent);
  var actions = form.querySelectorAll("button, input[type='submit'], input[type='button']");
  for (var j = 0; j < actions.length && j < 8; j++) {
    bits.push(actions[j].textContent || actions[j].value || actions[j].getAttribute("aria-label"));
  }
  return genericWords(bits.join(" "));
}

function liveFieldMeta(el) {
  return {
    element: el,
    name: el.name || "",
    id: el.id || "",
    label: getLabelForElement(el, true),
    autocomplete: el.getAttribute("autocomplete") || "",
    type: ((el.getAttribute("type") || el.tagName || "") + "").toLowerCase(),
    tagName: (el.tagName || "").toLowerCase(),
    required: !!el.required,
  };
}

/**
 * A form that makes a new account: it shows both a first and a last name box, and either asks for
 * the password twice or says it signs you up. A form whose action or buttons are for recovery or
 * payment never counts. With two password boxes, help text ("Forgot your password?") is ignored.
 */
function isSignUpForm(form) {
  if (!form) return false;
  var metadata = genericFormOwnMetadata(form);
  if (GENERIC_NOT_SIGN_UP.test(genericFormContext(form, true) + " " + metadata)) return false;
  var asked = {};
  var headings = "";
  Array.from(form.querySelectorAll("input")).filter(isFillable).forEach(function (input) {
    [genericLabelWords(getLabelForElement(input, true)), genericNameWords(input.name), genericNameWords(input.id)]
      .forEach(function (words) {
        var key = GENERIC_ALIAS_KEYS[words];
        if (key !== "givenName" && key !== "familyName") return;
        asked[key] = true;
        headings = headings || genericWords(genericSectionText(input));
      });
  });
  if (!asked.givenName || !asked.familyName) return false;
  if (Array.from(form.querySelectorAll("input[type='password']")).filter(isFillable).length > 1) return true;
  var wording = genericFormContext(form) + " " + metadata;
  return !GENERIC_NOT_SIGN_UP.test(wording) && (wording + " " + headings).search(GENERIC_SIGN_UP_WORDS) >= 0;
}

/** A box that asks for a phone number, by its type or its label. It never takes an email address. */
function isPhoneControl(el, label) {
  if ((el.getAttribute("type") || "").toLowerCase() === "tel") return true;
  var asked = genericWords(label);
  return /\b(mobile|phone|telephone|contact number|contact no)\b/.test(asked) && !/\be ?mail\b/.test(asked);
}

/** Wording to test against the block lists. A sign-up form's own "Register" wording is dropped. */
function genericGateText(text, signUp) {
  return signUp ? text.replace(GENERIC_SIGN_UP_WORDS, " ") : text;
}

/**
 * The applicant CRM key a control asks for, or "" to leave it manual. The control's label,
 * name, id and autocomplete must agree on one supported key; a label naming anything else wins.
 */
function genericFieldKey(field) {
  var el = field.element;
  if (!el || el.isConnected === false) return "";
  var kind = genericControlKind(el);
  if (!kind) return "";
  var form = el.form || (el.closest && el.closest("form"));
  var signUp = isSignUpForm(form);
  if (form && !signUp && form.querySelector("input[type='password']")) return "";
  if (form && !signUp && GENERIC_BLOCKED.form && GENERIC_BLOCKED.form.test(genericFormContext(form))) return "";
  if (form && GENERIC_BLOCKED.section.test(genericGateText(genericFormOwnMetadata(form), signUp))) return "";
  var autocomplete = genericAutocompleteKey(field.autocomplete || el.getAttribute("autocomplete") || "");
  if (autocomplete === null) return "";
  var label = field.label != null ? field.label : getLabelForElement(el, true);
  var own = genericWords([label, el.name, el.id, el.getAttribute("placeholder"), getAriaDescribedbyText(el), field.autocomplete || el.getAttribute("autocomplete")].join(" "));
  if (GENERIC_BLOCKED.field.test(genericGateText(own, signUp)) ||
    GENERIC_BLOCKED.section.test(genericGateText(genericWords(genericSectionText(el)), signUp))) return "";
  var labelKey = label ? GENERIC_ALIAS_KEYS[genericLabelWords(label)] : "";
  if (labelKey === undefined) return "";
  var keys = [labelKey, GENERIC_ALIAS_KEYS[genericNameWords(el.name)], GENERIC_ALIAS_KEYS[genericNameWords(el.id)], autocomplete]
    .filter(Boolean);
  if (!keys.length || keys.some(function (key) { return key !== keys[0]; })) return "";
  if (GENERIC_FIELDS[keys[0]].controls.indexOf(kind) < 0) return "";
  if (keys[0] === "email" && isPhoneControl(el, label)) return "";
  return genericAddressKey(el, keys[0], label);
}

function genericAddressKind(text) {
  var words = genericWords(text);
  if (!/\baddress\b/.test(words)) return "";
  // A question ("Do you want to add a Term Time Address?") asks about an address; it does not head one.
  if (/\?\s*\*?\s*$/.test(String(text || "").trim())) return "";
  if (/^(home|permanent) address$/.test(words)) return "home";
  if (/^(present|current|correspondence|contact correspondence) address$/.test(words)) return "present";
  return /\b(home|permanent|present|current|correspondence|term time|termtime|residential|mailing|previous|temporary)\b/.test(words)
    ? "ambiguous" : "";
}

function genericAddressScope(el, label) {
  var own = genericAddressKind(label);
  var group = el.closest("fieldset");
  var legend = group && Array.from(group.children).find(function (child) { return child.tagName === "LEGEND"; });
  var section = legend ? genericAddressKind(legend.textContent) : "";
  if (own && section && own !== section) return "ambiguous";
  return own || section;
}

// Generic address keys that belong to one address, and the permanent key the Home address takes for each.
var GENERIC_HOME_KEYS = Object.assign({}, PRESENT_FROM_PERMANENT, {
  addressLine2: "permanentAddressLine2",
  addressLine3: "permanentAddressLine3",
  addressLine4: "permanentAddressLine4",
});

function genericAddressKey(el, key, label) {
  if (key !== "state" && !GENERIC_HOME_KEYS[key]) return key;
  var scope = genericAddressScope(el, label);
  if (scope === "present") return key;
  if (scope === "home") return GENERIC_HOME_KEYS[key] || "";
  if (scope === "ambiguous") return "";
  // The innermost enclosing heading that names an address owns the control: "Home Address" and
  // "Term Time Address" sections of one page no longer block each other's fields.
  var enclosing = genericHeadingStack(el);
  for (var h = enclosing.length - 1; h >= 0; h--) {
    var headingKind = genericAddressKind(enclosing[h]);
    if (headingKind === "present") return key;
    if (headingKind === "home") return GENERIC_HOME_KEYS[key] || "";
    if (headingKind === "ambiguous") return "";
  }
  // Headings can flag an address distinction, but cannot assign an unowned control to a block.
  var titles = (el.ownerDocument || document).querySelectorAll("legend, h1, h2, h3, h4, h5, h6, [role='heading']");
  return Array.from(titles).some(function (title) { return genericAddressKind(title.textContent); }) ? "" : key;
}

/** Count matching live controls without building the full scan descriptors. */
function countLiveGenericKeys() {
  refreshActivePortal();
  var counts = new Map();
  querySelectorAllDeep(FIELD_SELECTORS).forEach(function (el) {
    if (!isFillable(el)) return;
    var key = genericFieldKey(liveFieldMeta(el));
    if (key) counts.set(key, (counts.get(key) || 0) + 1);
  });
  return counts;
}

/** A value every matching control may take: one phone number answers both a Telephone and a Mobile field. */
function genericKeyRepeatable(key) {
  return !!(GENERIC_FIELDS[key] && GENERIC_FIELDS[key].repeatable);
}

function genericCrmValue(fieldMap, key) {
  var fallback = GENERIC_FIELDS[key]?.fallbackKey;
  return String(fieldMap[key] || "").trim() || (fallback ? String(fieldMap[fallback] || "").trim() : "");
}

function genericExistingValue(el) {
  if (el.tagName !== "SELECT" || el.selectedIndex < 0) return String(el.value || "").trim();
  var option = el.options[el.selectedIndex];
  var text = String(option.label || "").trim();
  if (!el.multiple && el.selectedIndex === 0) {
    if (!option.value && (!text || /^[-\u2012-\u2014]+$/.test(text))) return "";
    var prompt = genericWords(text);
    // The empty first option of a split date ("Day", "Month", "Year") is a prompt too.
    if (!option.value && /^(day|month|year|dd|mm|yyyy|yy)$/.test(prompt)) return "";
    if (/^(please )?(select|choose|pick)( (one|option|an option|from (the )?(list|options)|(a |the |your )?(title|gender|sex|nationality|country|country or region|state|county|province|region)))?$/.test(prompt)) return "";
  }
  // A real selected answer can have an empty submitted value.
  return String(option.value || text).trim() || "Selected option";
}

function genericSelectNorm(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[.]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function genericSelectAliasSet(crmKey, wanted) {
  var aliases = Object.create(null);
  aliases[wanted] = true;
  var groups = GENERIC_SELECT_EQUIV[crmKey] || [];
  for (var g = 0; g < groups.length; g++) {
    var normalized = groups[g].map(genericSelectNorm);
    if (normalized.indexOf(wanted) === -1) continue;
    for (var i = 0; i < normalized.length; i++) aliases[normalized[i]] = true;
  }
  return aliases;
}

/** True when the token belongs to any equivalence group for this CRM key. */
function genericSelectTokenInAnyGroup(crmKey, token) {
  if (!token) return false;
  var groups = GENERIC_SELECT_EQUIV[crmKey] || [];
  for (var g = 0; g < groups.length; g++) {
    var normalized = groups[g].map(genericSelectNorm);
    if (normalized.indexOf(token) !== -1) return true;
  }
  return false;
}

function genericOptionDisabled(option) {
  if (!option || option.disabled) return true;
  var group = option.parentElement;
  return !!(group && group.tagName === "OPTGROUP" && group.disabled);
}

/** Numeric or UUID submitted values are opaque encodings, not competing human labels. */
function genericSelectValueOpaque(token) {
  if (!token) return false;
  if (/^[0-9]+$/.test(token)) return true;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token);
}

/**
 * Exact or explicit-equivalence select match; disabled or non-unique values stay manual.
 * Match HTMLOptionElement.label (label attribute or browser text fallback), never option.text
 * alone. Require a nonempty recognized displayed label. A different submitted value must share
 * that meaning or be an opaque numeric/UUID code. Blank, whitespace-only, and unsupported
 * (e.g. non-Latin) displayed labels stay manual even when the value token matches.
 */
function matchGenericSelectOption(el, value, crmKey, isPlaceholderOption) {
  var wanted = genericSelectNorm(value);
  if (!wanted) return null;
  var aliases = genericSelectAliasSet(crmKey, wanted);
  var submittedCounts = Object.create(null);
  var i;
  for (i = 0; i < el.options.length; i++) {
    var counted = el.options[i];
    if (isPlaceholderOption(counted)) continue;
    var raw = String(counted.value);
    submittedCounts[raw] = (submittedCounts[raw] || 0) + 1;
  }
  var matches = [];
  var countryMatches = [];
  // Any country in the shared table matches by meaning, so a list the equivalence groups never
  // named still fills. Nationality lists may print demonyms ("British") instead of countries.
  var countryKey = crmKey === "countryName" || crmKey === "permanentCountry" || crmKey === "nationality";
  var wantedCountry = countryKey ? resolveCountry(value, crmKey === "nationality") : "";
  for (i = 0; i < el.options.length; i++) {
    var option = el.options[i];
    if (isPlaceholderOption(option) || genericOptionDisabled(option)) continue;
    if (submittedCounts[String(option.value)] !== 1) continue;
    if (wantedCountry) {
      var optionLabel = String(option.label || "").trim();
      var optionNation = optionCountry(optionLabel) || (crmKey === "nationality" ? resolveCountry(optionLabel, true) : "");
      if (optionNation === wantedCountry) countryMatches.push(option);
    }
    var displayLabel = genericSelectNorm(option.label);
    var optionValue = genericSelectNorm(option.value);
    var textHit = !!aliases[displayLabel];
    var valueHit = !!aliases[optionValue];
    if (!displayLabel || !textHit) continue;
    if (optionValue && displayLabel !== optionValue) {
      if (!valueHit && !genericSelectValueOpaque(optionValue)) continue;
      if (!valueHit && genericSelectTokenInAnyGroup(crmKey, optionValue)) continue;
    }
    matches.push(option);
  }
  if (matches.length === 1) return matches[0];
  // Two options for one country ("England" and "Scotland" for the UK) stay manual.
  return !matches.length && countryMatches.length === 1 ? countryMatches[0] : null;
}

/**
 * Select one concrete enabled option by identity. Verifies the selected option after write;
 * does not use the value-only legacy path that can land on a duplicate-value sibling.
 */
function applyGenericSelectOption(el, opt) {
  if (!el || !opt || el.tagName !== "SELECT" || genericOptionDisabled(opt)) return false;
  if (opt.parentNode !== el && !(opt.parentElement && opt.parentElement.parentNode === el)) return false;
  var unique = 0;
  for (var i = 0; i < el.options.length; i++) {
    if (String(el.options[i].value) === String(opt.value)) unique++;
  }
  if (unique !== 1) return false;
  try {
    for (var j = 0; j < el.options.length; j++) el.options[j].selected = false;
    opt.selected = true;
    el.selectedIndex = opt.index;
    var desc = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value");
    if (desc && desc.set) desc.set.call(el, opt.value);
    else el.value = opt.value;
    if (el.options[el.selectedIndex] !== opt || genericOptionDisabled(el.options[el.selectedIndex])) {
      return false;
    }
    el.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    el.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    refreshChosenWidget(el);
    if (el.options[el.selectedIndex] !== opt) return false;
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Fill a page without a saved mapping. Each supported key goes into the one control that asks for
 * it; when several controls ask for the same key, all of them stay manual. Classification,
 * fillability and uniqueness are recomputed from live metadata immediately before each write.
 */
async function autofillGeneric(crmMap, fields, guard) {
  var crmKeys = Object.keys(crmMap);
  var report = { mapping: null, filled: [], skippedExisting: [], noCrmValue: [], manualReview: [], unmatched: [] };
  var matched = new Set();
  var reviewedGroups = new Set();
  var writtenKeys = new Set();
  var manualEls = [];
  var seen = new Set();
  var fieldMap = crmMap;

  /** One exact-match pass over these controls. */
  async function pass(fields) {
    var counts = null;
    for (var i = 0; i < fields.length; i++) {
      if (guard?.cancelled) return;
      var el = fields[i].element;
      if (!el || el.isConnected === false) continue;
      seen.add(el);
      var field = liveFieldMeta(el);
      var item = {
        fieldName: field.name || field.id || "",
        fieldLabel: field.label || "Unlabelled field",
        type: field.type,
        required: field.required,
      };
      if (item.type === "radio") {
        var group = field.name ? "radio:" + field.name : el;
        if (reviewedGroups.has(group)) continue;
        reviewedGroups.add(group);
        var checked = field.name
          ? fields.some(function (other) { return other.type === "radio" && other.name === field.name && other.element.checked; })
          : el.checked;
        if (!checked) { report.manualReview.push(item); manualEls.push({ item: item, el: el }); }
        continue;
      }
      var existing = genericExistingValue(el);
      var key = genericFieldKey(field);
      if (key && !genericKeyRepeatable(key)) {
        if (writtenKeys.has(key)) key = "";
        else {
          if (!counts) counts = countLiveGenericKeys();
          if (counts.get(key) !== 1) key = "";
        }
      }
      var value = key ? genericCrmValue(fieldMap, key) : "";
      if (key) matched.add(key);
      if (existing) {
        if (value) report.skippedExisting.push(Object.assign({ name: key, existingValue: truncate(existing, 30), reason: "Field already has a value" }, item));
        continue;
      }
      if (value && isFillable(el)) {
        // A write can synchronously reveal controls or yield to a portal update.
        // Reuse counts only while reading the same live DOM.
        counts = null;
        if (await setElementValue(el, value, { label: field.label, name: field.name, id: field.id, crmKey: key, guard: guard })) {
          writtenKeys.add(key);
          report.filled.push(Object.assign({ name: key, value: truncate(value, 30), matchReason: "Shared field match" }, item));
          continue;
        }
        if (guard?.cancelled) return;
      }
      if (key && !value) report.noCrmValue.push(Object.assign({ name: key }, item));
      report.manualReview.push(item);
      manualEls.push({ item: item, el: el });
    }
  }

  // Answering one control can reveal more (a country list shows the address lines), so the page is
  // scanned again after each pass that wrote something, for up to three further passes.
  for (var round = 0; round < 4; round++) {
    fieldMap = genericDerivedKeys(genericAddressMap(crmMap));
    var wrote = report.filled.length;
    await pass(fields);
    if (report.filled.length === wrote || guard?.cancelled) break;
    if (!(await fillWait(300, guard))) break;
    fields = scanFormFields({ mode: "fill" }).filter(function (live) { return !seen.has(live.element); });
    if (!fields.length) break;
  }
  fieldMap = genericDerivedKeys(genericAddressMap(crmMap));
  await fillGenericSplitDates(fieldMap, report, matched, manualEls, guard);
  await guessRemaining(fieldMap, report, manualEls, matched, guard);
  report.unmatched = crmKeys.filter(function (crmKey) {
    return String(fieldMap[crmKey] || "").trim() && !matched.has(crmKey);
  });
  return report;
}


/**
 * The CRM map shaped for this page's address controls. The CRM keeps each address as one
 * comma-joined text that may end in the city, postcode and country. Only for a part the page asks
 * for in its own control is it peeled off the street text; the street text is then spread over the
 * street lines the page offers ("Address Line 1" to "Address Line 4"), with any surplus joined
 * into the last line. A page with one street control keeps the whole text.
 */
function genericAddressMap(fieldMap) {
  var present = countLiveGenericKeys();
  var out = Object.assign({}, fieldMap, normalizeAddressText(fieldMap, Array.from(present.keys())));
  [
    { base: "location", lines: ["addressLine2", "addressLine3", "addressLine4"] },
    { base: "permanentAddress", lines: ["permanentAddressLine2", "permanentAddressLine3", "permanentAddressLine4"] },
  ].forEach(function (kind) {
    var offered = kind.lines.filter(function (key) { return present.has(key) && !crmText(out[key]); });
    var parts = crmText(out[kind.base]).split(/[\n\r,;]+/).map(crmText).filter(Boolean);
    if (!present.has(kind.base) || !offered.length || parts.length < 2) return;
    var slots = offered.length + 1;
    var lines = parts.slice(0, slots - 1);
    lines.push(parts.slice(slots - 1).join(", "));
    out[kind.base] = lines[0];
    offered.forEach(function (key, index) { if (lines[index + 1]) out[key] = lines[index + 1]; });
  });
  return out;
}

/** The record a control sits in: an academic one (Qualifications 1) or a job (Employment 2), with its own heading as id. */
function genericRecordSection(el) {
  var stack = genericHeadingStack(el);
  for (var i = stack.length - 1; i >= 0; i--) {
    var heading = genericWords(stack[i]);
    if (/\b(employ|employment|experience|work|job|career|occupation)\b/.test(heading)) return { kind: "employment", id: heading };
    if (/\b(qualification|qualifications|education|academic|school|schooling|study|studies|degree)\b/.test(heading)) return { kind: "academic", id: heading };
  }
  return null;
}

/** Date of "Date of Birth Day", "dob_month" or "SPLITDATE_Y_IPR_DOB": which part this control is, and the date it belongs to. */
function genericDatePart(field) {
  var el = field.element;
  var texts = [field.label, genericNameWords(el.name), genericNameWords(el.id)];
  for (var i = 0; i < texts.length; i++) {
    var words = genericLabelWords(texts[i] || "");
    var hit = words.match(/^(.*?)\s*\b(day|dd|month|mm|year|yyyy|yy)$/);
    if (hit && hit[1]) return { base: hit[1], part: /^(day|dd)$/.test(hit[2]) ? "d" : /^(month|mm)$/.test(hit[2]) ? "m" : "y" };
  }
  // A bare "Month" label leaves the name to say which date it is, as in birthdate_m.
  var bare = genericLabelWords(field.label || "").match(/^(day|month|year)$/);
  var suffixed = bare && genericWords(el.name || el.id).match(/^(.+) ([dmy])$/);
  if (suffixed && suffixed[2] === bare[1].charAt(0)) return { base: suffixed[1], part: suffixed[2] };
  var split = String(el.id || el.name || "").match(/^SPLITDATE_([DMY])_(.+)$/i);
  if (split) return { base: genericWords(split[2]), part: split[1].toLowerCase() };
  return null;
}

/**
 * Fill dates a page splits into day, month and year controls (selects or typed boxes). The date's
 * own label picks the CRM key; a date the page asks for in one control is matched elsewhere.
 */
async function fillGenericSplitDates(fieldMap, report, matched, manualEls, guard) {
  var live = scanFormFields({ mode: "fill" });
  var dateKeys = Object.create(null);
  Object.keys(GENERIC_DATE_GROUPS).forEach(function (key) {
    GENERIC_DATE_GROUPS[key].forEach(function (alias) { dateKeys[genericWords(alias)] = key; });
  });
  var groups = Object.create(null);
  var order = [];
  live.forEach(function (field) {
    var el = field.element;
    var kind = genericControlKind(el);
    if (kind !== "select" && kind !== "text") return;
    if (!isFillable(el) || genericExistingValue(el)) return;
    var info = genericDatePart(field);
    if (!info) return;
    var key = dateKeys[info.base];
    var record = "";
    if (!key) {
      // "Date completed" or "Start date" means the record it sits in: a qualification or a job.
      var section = genericRecordSection(el);
      var table = section && GENERIC_SECTION_DATES[section.kind];
      if (table) {
        Object.keys(table).forEach(function (candidate) {
          if (!key && table[candidate].some(function (alias) { return genericWords(alias) === info.base; })) key = candidate;
        });
        record = section.id;
      }
    }
    if (!key || guessForbidden(el, field.label || "")) return;
    // A form that names someone else ("referee") keeps its dates, outside qualification and job records.
    var form = el.form || (el.closest && el.closest("form"));
    if (!record && form && GENERIC_BLOCKED.section.test(genericGateText(genericFormOwnMetadata(form), isSignUpForm(form)))) return;
    var id = key + "|" + record;
    if (!groups[id]) { groups[id] = { key: key }; order.push(id); }
    if (!groups[id][info.part]) groups[id][info.part] = field;
  });
  for (var g = 0; g < order.length; g++) {
    var group = groups[order[g]];
    var crmKey = group.key;
    var present = ["d", "m", "y"].filter(function (part) { return group[part]; });
    // A record without this date takes its fallback key (a graduation year stands in for an end date).
    var source = [crmKey].concat(GENERIC_DATE_FALLBACK[crmKey] || []).filter(function (candidate) { return crmText(fieldMap[candidate]); })[0] || crmKey;
    var date = splitDateParts(fieldMap[source]);
    // A lone day, month or year control is not a split date.
    if (present.length < 2 || !date || matched.has(crmKey)) continue;
    var wrote = 0;
    for (var p = 0; p < present.length; p++) {
      if (guard?.cancelled) break;
      var part = present[p];
      var piece = date[part];
      if (!piece) continue;
      var field = group[part];
      var el = field.element;
      var ok = false;
      if (el.tagName === "SELECT") {
        var option = splitDateOption(el, piece, part === "m" ? "month" : part === "d" ? "day" : "year");
        ok = !!option && applySelectOption(el, option);
      } else {
        var text = part === "y" && el.maxLength === 2 ? String(piece).slice(-2) : String(piece);
        ok = await setElementValue(el, text, { label: field.label, name: field.name, id: field.id, crmKey: "splitDatePart", guard: guard });
      }
      if (!ok) continue;
      wrote++;
      for (var m = manualEls.length - 1; m >= 0; m--) {
        if (manualEls[m].el === el) { report.manualReview.splice(report.manualReview.indexOf(manualEls[m].item), 1); manualEls.splice(m, 1); }
      }
    }
    if (wrote) {
      matched.add(crmKey);
      report.filled.push({ name: crmKey, value: truncate(String(fieldMap[source]), 30), fieldName: "", fieldLabel: genericWords(crmKey), type: "date", required: false, matchReason: "Split date" });
    }
  }
}

// ─── Best guesses for controls the exact matcher left manual ─────────────

/** True when a guess may never write here: credentials, payment, declarations, auth forms. */
function guessForbidden(el, label) {
  var form = el.form || (el.closest && el.closest("form"));
  var signUp = isSignUpForm(form);
  if (form && !signUp && form.querySelector("input[type='password']")) return true;
  if (form && !signUp && GENERIC_BLOCKED.form && GENERIC_BLOCKED.form.test(genericFormContext(form))) return true;
  var shown = genericWords([label, el.getAttribute("placeholder"), getAriaDescribedbyText(el)].join(" "));
  // Street lines after the first take only the split of their own address, never a guess.
  if (/\b(address|street|line)( line)? ?[2-9]\b/.test(shown)) return true;
  // A second or third forename box never repeats the first name.
  if (/\b(forename|first name|given name)s? [2-9]\b/.test(shown)) return true;
  var own = genericWords([shown, el.name, el.id].join(" "));
  if (GENERIC_NEVER_GUESS.test(genericGateText(own, signUp)) || GENERIC_OTHER_RECORD.test(shown)) return true;
  // Whatever sits under a declaration, consent, payment or sign-in heading stays the person's own to complete.
  return /\b(sign in|log in|login|sign up|create an account|create account|register|registration|password|payment|billing|bank|card details|declaration|consent|signature|terms|privacy)\b/.test(genericGateText(genericWords(genericSectionText(el)), signUp));
}

/** Whether a CRM key may answer this control, given the person it asks about. */
function guessKeyAllowed(crmKey, el, label) {
  if (/email/i.test(crmKey) && isPhoneControl(el, label)) return false;
  var text = genericWords([label, el.name, el.id, genericSectionText(el)].join(" "));
  var ownerless = true;
  for (var i = 0; i < GENERIC_THIRD_PARTY.length; i++) {
    var rule = GENERIC_THIRD_PARTY[i];
    if (!rule.field.test(text)) continue;
    ownerless = false;
    if (!rule.keys || !rule.keys.test(crmKey)) return false;
  }
  // An applicant control never takes another person's CRM key.
  return ownerless ? !/^(emergency|cvReferee|employer|cvCurrentEmployer)/.test(crmKey) : true;
}

/** A text box that opens a suggestion list while typing (subject, school, employer look-ups). */
function isTypeaheadInput(el) {
  if (!el || el.tagName !== "INPUT") return false;
  var type = (el.getAttribute("type") || "text").toLowerCase();
  if (["text", "search", ""].indexOf(type) < 0) return false;
  return (el.getAttribute("role") || "").toLowerCase() === "combobox" ||
    /^(list|both|inline)$/i.test(el.getAttribute("aria-autocomplete") || "") ||
    /^(true|listbox)$/i.test(el.getAttribute("aria-haspopup") || "");
}

/**
 * Type a value into a look-up box and take the suggestion that names it. A page that offers
 * nothing keeps the typed text. A page that offers only other names gets the box cleared.
 */
async function fillTypeahead(el, value, guard) {
  var text = String(value || "").trim();
  if (!text) return false;
  var proto = window.HTMLInputElement.prototype;
  var desc = Object.getOwnPropertyDescriptor(proto, "value");
  function write(next) {
    if (desc && desc.set) desc.set.call(el, next); else el.value = next;
    el.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  }
  try { el.focus(); } catch (error) { /* ignore */ }
  write(text);
  var options = [];
  for (var attempt = 0; attempt < 6 && !options.length; attempt++) {
    if (!(await fillWait(120 + attempt * 60, guard))) return false;
    options = getScopedComboboxOptions(el).filter(function (option) {
      return !/no option found|no matches found|no results/i.test(option.textContent || "");
    });
  }
  if (!options.length) {
    el.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    return true;
  }
  var wanted = normalize(text);
  var best = null, bestScore = 0;
  options.forEach(function (option) {
    var label = (option.getAttribute("data-value") || option.getAttribute("title") || option.textContent || "").replace(/\s+/g, " ").trim();
    var score = scoreComboboxOption(wanted, label);
    if (score > bestScore) { bestScore = score; best = option; }
  });
  if (best && bestScore >= 80 && safeClick(best, "option")) {
    await fillWait(80, guard);
    return true;
  }
  write("");
  el.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  return false;
}

/**
 * Fill the remaining empty text, date and select controls with the closest CRM value, mark each
 * on the page, and ask staff to confirm or remove it. Radios, checkboxes and files stay manual.
 */
async function guessRemaining(fieldMap, report, manualEls, matched, guard) {
  var keys = Object.keys(fieldMap).filter(function (key) { return String(fieldMap[key] || "").trim() && SYNONYM_MAP[key]; });
  if (!keys.length) return;
  if (report.filled.length) await fillWait(250, guard);
  if (guard?.cancelled) return;
  var live = scanFormFields({ mode: "fill" });
  warmSynonymCaches();
  precomputeFieldMatchMeta(live);
  // A CRM value answers one control, so a page that repeats a section (Qualification 1, 2, 3)
  // takes the chosen record once. Phone and email may fill every control that asks for them.
  var repeatable = { phone: 1, email: 1, phoneCountryCode: 1 };
  var radioGroups = {};
  for (var i = 0; i < live.length; i++) {
    if (guard?.cancelled) break;
    var field = live[i];
    var el = field.element;
    var isRadio = (field.type || "").toLowerCase() === "radio";
    var kind = isRadio ? "radio" : genericControlKind(el) || (isTypeaheadInput(el) ? "typeahead" : "");
    if (!kind || el.isConnected === false || !isFillable(el)) continue;
    if (isRadio) {
      var group = el.name ? "radio:" + el.name : "";
      if (!group || radioGroups[group] || guessRadioChecked(el)) continue;
      radioGroups[group] = true;
    } else if (genericExistingValue(el)) continue;
    // A radio group is asked by its legend or question; a lone control by its own label.
    var label = isRadio ? (field.fieldsetLegend || field.nearestHeading || "") : (field.label || "");
    if (!label && !field.name && !field.id) continue;
    if (guessForbidden(el, label)) continue;
    var best = "", bestScore = 0, second = 0;
    // The control's own name, id and label decide the key. Section headings ("Home Address") would
    // pull every field under them toward the address keys.
    var ownText = [field.name, field.id, genericQuestionCore(label)].filter(Boolean).join(" ");
    for (var k = 0; k < keys.length; k++) {
      if (!repeatable[keys[k]] && matched.has(keys[k])) continue;
      var score = matchScore(keys[k], ownText, field.autocomplete, field._terminalToken, field._sectionKind);
      if (!guessKeyAllowed(keys[k], el, label)) score = 0;
      if (score > bestScore) { second = bestScore; bestScore = score; best = keys[k]; }
      else if (score > second) second = score;
    }
    // A guess needs a clear winner. A near tie between two keys stays manual.
    if (!best || bestScore < 65 || bestScore - second < 10) continue;
    var value = String(fieldMap[best]).trim();
    // A question ("Do you want to add a Term Time Address?") wants an answer. Only a Yes or No
    // from the CRM can answer it; an address or a name never does.
    if (guessIsQuestion(label) && !crmYesNo(value)) continue;
    var before = guessSnapshot(el);
    var written = false;
    try {
      written = isRadio
        ? setRadioGroupValue(el, value, best)
        : kind === "typeahead"
          ? await fillTypeahead(el, value, guard)
          : await setElementValue(el, value, { label: label, name: field.name, id: field.id, crmKey: best, guess: true, guard: guard });
      // A dropdown can fill the lists below it (a qualification fills its grades). Give the page time.
      if (written && kind === "select") await fillWait(350, guard);
    } catch (error) { written = false; }
    if (!written) { guessRestore(el, before); continue; }
    matched.add(best);
    report.filled.push({
      name: best, value: truncate(value, 30), fieldName: field.name || field.id || "",
      fieldLabel: label || "Unlabelled field", type: (field.type || field.tagName || "").toLowerCase(),
      required: !!field.required, matchReason: "Best guess, confirm on the page", guessed: true,
    });
    for (var m = manualEls.length - 1; m >= 0; m--) {
      if (manualEls[m].el === el || (isRadio && el.name && manualEls[m].el.name === el.name)) {
        report.manualReview.splice(report.manualReview.indexOf(manualEls[m].item), 1);
        manualEls.splice(m, 1);
      }
    }
    showGuessReview(el, before);
  }
}

/** A yes or no question ("Do you want...", "Are you..."). "What is your..." asks for a value, so it is not one. */
function guessIsQuestion(label) {
  return /^\s*(do|does|did|are|is|have|has|would|will|can|should|were|was) (you|your|the|they|i|we)\b/i.test(String(label || ""));
}

/**
 * CRM answers an unmapped page can ask for that the CRM does not store, taken from the stored
 * ones the way a mapped portal does: country of birth follows nationality, and so on.
 */
function genericDerivedKeys(fieldMap) {
  var out = Object.assign({}, fieldMap);
  var parsed = Object.assign({}, fieldMap, normalizeAddressText(fieldMap, [], true));
  ["countryOfBirth", "currentDomicile", "passportIssueNation", "holdsBritishPassport", "holdsEuPassport", "applyingFromWithinUk"].forEach(function (key) {
    if (crmText(out[key])) return;
    var value = crmText(DERIVED_KEYS[key](fieldMap, parsed));
    if (value) out[key] = value;
  });
  Object.keys(GENERIC_EXTRA_SYNONYMS).forEach(function (key) {
    if (!SYNONYM_MAP[key]) SYNONYM_MAP[key] = GENERIC_EXTRA_SYNONYMS[key].slice();
  });
  return out;
}

/** True when any radio of this control's group is already chosen. */
function guessRadioChecked(el) {
  return radioGroupOf(el).some(function (radio) { return radio.checked; });
}

function radioGroupOf(el) {
  if (!el.name) return [el];
  try {
    return Array.prototype.slice.call((el.ownerDocument || document).querySelectorAll('input[type="radio"][name="' + CSS.escape(el.name) + '"]'));
  } catch (error) { return [el]; }
}

function guessSnapshot(el) {
  if (el.type === "radio") return { radio: true };
  return el.tagName === "SELECT" ? { index: el.selectedIndex } : { value: el.value };
}

/** Put a control back to what it held before a guess, and tell the page. */
function guessRestore(el, before) {
  try {
    if (before.radio) {
      radioGroupOf(el).forEach(function (radio) { radio.checked = false; });
    } else if (el.tagName === "SELECT") {
      el.selectedIndex = before.index;
      refreshChosenWidget(el);
    } else {
      var proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      var desc = Object.getOwnPropertyDescriptor(proto, "value");
      if (desc && desc.set) desc.set.call(el, before.value); else el.value = before.value;
    }
    el.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    el.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  } catch (error) { /* the page replaced the control */ }
}

var GUESS_REVIEW = { root: null, items: [], timer: 0 };
var GUESS_BADGE_WIDTH = 232;
var GUESS_BADGE_HEIGHT = 32;

function guessReviewRoot() {
  if (GUESS_REVIEW.root && GUESS_REVIEW.root.host.isConnected) return GUESS_REVIEW.root;
  var host = document.createElement("div");
  host.setAttribute("data-sams-guess-review", "");
  host.style.cssText = "position:absolute;top:0;left:0;width:0;height:0;z-index:2147483647;";
  var root = host.attachShadow({ mode: "closed" });
  var style = document.createElement("style");
  // Colours follow the extension popup: indigo text and buttons on white with a light indigo border.
  style.textContent =
    ".badge{position:absolute;width:max-content;display:flex;align-items:center;gap:8px;padding:5px 6px 5px 10px;background:#fff;color:#312e81;" +
    "border:1px solid #c7d2fe;border-radius:9px;box-shadow:0 6px 18px rgba(38,34,97,.2);font:600 12px/1.2 system-ui,sans-serif;white-space:nowrap}" +
    ".badge[hidden]{display:none}button{margin:0;padding:5px 10px;border:1px solid #c7d2fe;border-radius:7px;background:#fff;color:#312e81;font:inherit;cursor:pointer}" +
    "button:hover{background:#f5f3ff}button.yes{border-color:#312e81;background:#312e81;color:#fff}button.yes:hover{background:#262261}" +
    "button:focus-visible{outline:2px solid #818cf8;outline-offset:2px}";
  root.appendChild(style);
  (document.body || document.documentElement).appendChild(host);
  GUESS_REVIEW.root = root;
  return root;
}

function guessAnchor(el) {
  if (el.type === "radio") return el.closest("fieldset") || el.parentElement || el;
  return shownChosenContainer(el) || el;
}

function placeGuessBadges() {
  GUESS_REVIEW.items.forEach(function (item) {
    var anchor = guessAnchor(item.el);
    var rect = anchor.isConnected ? anchor.getBoundingClientRect() : null;
    var shown = !!rect && rect.width > 0 && rect.height > 0;
    item.badge.hidden = !shown;
    if (!shown) return;
    // Beside the field so it never covers the next one; under it only when the page has no room.
    // The decision uses fixed sizes and keeps its last answer unless the room changes clearly, so
    // layout shifts on the page cannot make the badge jump between the two places.
    var room = document.documentElement.clientWidth - rect.right - 8;
    var side = item.side === "right" ? room >= GUESS_BADGE_WIDTH - 40 : room >= GUESS_BADGE_WIDTH + 40;
    item.side = side ? "right" : "below";
    if (side) {
      item.badge.style.top = (rect.top + window.scrollY + Math.max(0, (rect.height - GUESS_BADGE_HEIGHT) / 2)) + "px";
      item.badge.style.left = (rect.right + window.scrollX + 8) + "px";
    } else {
      item.badge.style.top = (rect.bottom + window.scrollY + 3) + "px";
      item.badge.style.left = (rect.left + window.scrollX) + "px";
    }
  });
}

function closeGuess(item) {
  var at = GUESS_REVIEW.items.indexOf(item);
  if (at >= 0) GUESS_REVIEW.items.splice(at, 1);
  item.badge.remove();
  var anchor = guessAnchor(item.el);
  anchor.style.removeProperty("outline");
  anchor.style.removeProperty("outline-offset");
  anchor.style.removeProperty("background-color");
  if (item.saved.outline) anchor.style.setProperty("outline", item.saved.outline);
  if (item.saved.offset) anchor.style.setProperty("outline-offset", item.saved.offset);
  if (item.saved.background) anchor.style.setProperty("background-color", item.saved.background);
  item.el.removeEventListener("input", item.onEdit, true);
  item.el.removeEventListener("change", item.onEdit, true);
  if (!GUESS_REVIEW.items.length && GUESS_REVIEW.timer) {
    window.clearInterval(GUESS_REVIEW.timer);
    window.removeEventListener("resize", placeGuessBadges);
    window.removeEventListener("scroll", placeGuessBadges, true);
    GUESS_REVIEW.timer = 0;
  }
}

/** Highlight a guessed control and attach a "Is this correct?" Yes / Remove badge to it. */
function showGuessReview(el, before) {
  var root = guessReviewRoot();
  var anchor = guessAnchor(el);
  var item = {
    el: el,
    saved: {
      outline: anchor.style.getPropertyValue("outline"),
      offset: anchor.style.getPropertyValue("outline-offset"),
      background: anchor.style.getPropertyValue("background-color"),
    },
  };
  anchor.style.setProperty("outline", "2px solid #6366f1", "important");
  anchor.style.setProperty("outline-offset", "1px", "important");
  anchor.style.setProperty("background-color", "#eef2ff", "important");
  var badge = document.createElement("div");
  badge.className = "badge";
  badge.setAttribute("role", "group");
  badge.setAttribute("aria-label", "Best guess review");
  var text = document.createElement("span");
  text.textContent = "Is this correct?";
  var yes = document.createElement("button");
  yes.type = "button";
  yes.className = "yes";
  yes.textContent = "Yes";
  var remove = document.createElement("button");
  remove.type = "button";
  remove.textContent = "Remove";
  badge.append(text, yes, remove);
  root.appendChild(badge);
  item.badge = badge;
  yes.addEventListener("click", function (event) { event.preventDefault(); event.stopPropagation(); closeGuess(item); });
  remove.addEventListener("click", function (event) {
    event.preventDefault();
    event.stopPropagation();
    closeGuess(item);
    guessRestore(el, before);
  });
  // Staff who type in the field have reviewed it themselves.
  item.onEdit = function (event) { if (event.isTrusted) closeGuess(item); };
  el.addEventListener("input", item.onEdit, true);
  el.addEventListener("change", item.onEdit, true);
  GUESS_REVIEW.items.push(item);
  if (!GUESS_REVIEW.timer) {
    GUESS_REVIEW.timer = window.setInterval(placeGuessBadges, 400);
    window.addEventListener("resize", placeGuessBadges);
    window.addEventListener("scroll", placeGuessBadges, true);
  }
  placeGuessBadges();
  // The page may still be laying out, and a background tab slows timers: place again shortly.
  window.setTimeout(placeGuessBadges, 60);
  window.setTimeout(placeGuessBadges, 400);
}

/**
 * Optional enrichment for full scans (not used on lean auto-scan path).
 * @param {Array} fields
 * @param {Record<string,string>} fieldMap
 * @returns {Array}
 */
function enrichFieldsWithMapping(fields, fieldMap) {
  warmSynonymCaches();
  precomputeFieldMatchMeta(fields);
  var crmKeys = Object.keys(fieldMap);
  return fields.map(function (field) {
    var enriched = Object.assign({}, field);
    delete enriched.element;

    var identifier = field._identifier || getFieldIdentifier(field);
    var terminalToken = field._terminalToken != null
      ? field._terminalToken
      : getTerminalToken(field.name);
    var sectionKind = field._sectionKind != null
      ? field._sectionKind
      : getSectionKind(field);
    var bestScore = 0;
    var bestKey = null;

    for (var k = 0; k < crmKeys.length; k++) {
      var score = field.overrideCrmKey
        ? (field.overrideCrmKey === crmKeys[k] ? 1000 : 0)
        : matchScore(
        crmKeys[k],
        identifier,
        field.autocomplete,
        terminalToken,
        sectionKind
        );
      if (score > bestScore) {
        bestScore = score;
        bestKey = crmKeys[k];
      }
    }

    enriched.suggestedCrmKey = bestKey;
    enriched.confidence = bestScore;
    enriched.matchReason = bestKey && bestScore >= 50
      ? "Score " + bestScore + " (best match)"
      : (bestKey ? "Score " + bestScore + " (below threshold)" : "No match");

    return enriched;
  });
}

/**
 * Titles of the given record sections that this page can fill. `sections` is [{title, keys}].
 * A mapped portal counts a section when a control is mapped to one of its keys, or a split date for
 * one of its keys belongs to this page. An unmapped site counts the shared field matcher's keys.
 * Reads field structure only; it fills nothing and sees no student data.
 */
function pageRecordSections(sections) {
  var fields = scanFormFields({ mode: "fill" });
  var here = location.pathname + location.search;
  var generic = ACTIVE_PORTAL ? null : fields.map(function (field) { return genericFieldKey(field); });
  return (sections || []).filter(function (section) {
    var keys = section.keys || [];
    if (!ACTIVE_PORTAL) return generic.some(function (key) { return key && keys.indexOf(key) >= 0; });
    if (fields.some(function (field) { return field.overrideCrmKey && keys.indexOf(field.overrideCrmKey) >= 0; })) return true;
    return (ACTIVE_PORTAL.splitDates || []).some(function (spec) {
      if (keys.indexOf(spec.key) < 0 || !new RegExp(spec.page).test(here)) return false;
      return [spec.day, spec.month, spec.year].some(function (selector) { return selector && splitDateSelect(selector); });
    });
  }).map(function (section) { return section.title; });
}

/**
 * True when this page is a single address form of a portal that has one address (Bangor), so staff can
 * choose which saved address fills it. Portals with a Home and a Correspondence form never qualify.
 */
function pageSingleAddress() {
  refreshActivePortal();
  if (!ACTIVE_PORTAL || !ACTIVE_PORTAL.permanentAddressFillsMissingPresent) return false;
  var presentKeys = Object.keys(PRESENT_FROM_PERMANENT);
  return scanFormFields({ mode: "fill" }).some(function (field) {
    return presentKeys.indexOf(field.overrideCrmKey) >= 0;
  });
}

/**
 * The CRM map with the permanent address moved onto the present keys, for a single address portal.
 * A present key the permanent address lacks is removed, so it never keeps the other address's value.
 */
function applyAddressChoice(fieldMap, choice) {
  refreshActivePortal();
  if (choice !== "permanent" || !ACTIVE_PORTAL || !ACTIVE_PORTAL.permanentAddressFillsMissingPresent) return fieldMap;
  var out = Object.assign({}, fieldMap);
  Object.keys(PRESENT_FROM_PERMANENT).forEach(function (key) {
    var value = crmText(fieldMap[PRESENT_FROM_PERMANENT[key]]);
    if (value) out[key] = value; else delete out[key];
  });
  return out;
}

function pageSuffixedSections(sections) {
  if (!refreshActivePortal()) return [];
  var suffixed = new Set();
  // A portal declaring suffixedSectionsByPage takes several records on one screen only, so there a
  // key counts only while its own control is on this page. Other portals count their whole config.
  var counts = function (selectors) {
    if (!ACTIVE_PORTAL.suffixedSectionsByPage) return true;
    return selectors.filter(Boolean).some(function (selector) {
      try { return Boolean(document.querySelector(selector)); } catch (error) { return false; }
    });
  };
  var overrides = ACTIVE_PORTAL.selectorOverrides || {};
  Object.keys(overrides).forEach(function (k) { if (counts([].concat(overrides[k]))) suffixed.add(k); });
  (ACTIVE_PORTAL.splitDates || []).forEach(function (s) { if (counts([s.day, s.month, s.year])) suffixed.add(s.key); });
  (ACTIVE_PORTAL.customDropdowns || []).forEach(function (s) { suffixed.add(s.key); });
  (ACTIVE_PORTAL.modalKindScopes || []).forEach(function (scope) {
    Object.keys(scope.kinds || {}).forEach(function (kind) {
      Object.keys(scope.kinds[kind] || {}).forEach(function (k) { suffixed.add(k); });
    });
  });
  return (sections || []).filter(function (section) {
    return (section.keys || []).some(function (key) {
      return [2, 3, 4, 5].some(function (n) { return suffixed.has(key + n); });
    });
  }).map(function (section) { return section.title; });
}

// The id of the mapped portal this page belongs to, or "" on an unmapped page.
function activePortalId() {
  var portal = refreshActivePortal();
  return portal ? String(portal.id || portal.name || "") : "";
}

globalThis.SAMS_ENGINE = {
  activePortalId,
  pageRecordSections,
  pageSuffixedSections,
  pageSingleAddress,
  applyAddressChoice,
  scanFormFields,
  autofillPage,
  enrichFieldsWithMapping,
  formatValueForField,
  safeClick,
  isFillable,
};

} // end loaded guard
