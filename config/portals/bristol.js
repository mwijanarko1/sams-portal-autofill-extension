{
globalThis.SAMS_PORTALS = globalThis.SAMS_PORTALS || [];
const config = {
  id: "bristol",
  name: "University of Bristol",
  origins: ["https://online-applications.bristol.ac.uk"],
  // DreamApply: one edit page per application; sections are hash panels (#/3, #/5, ...) on the
  // same pathname, which the engine matches on. The path is the application form only.
  pageMatchers: [
    /^\/application\/edit\/id\/[^/]+\/?$/,
  ],
  // Exact field names from live inventory 2026-12-15 (docs/portal-maps/bristol.md), re-confirmed
  // live 2026-12-16 including the custom dropdown widget structure (visible display plus a
  // hidden value input; clicking the widget opens .item rows, clicking an item sets the
  // hidden value, verified live and discarded by reload promptly (a fill left in place for minutes autosaved once on live retest)).
  // Full mapping: text fields by override, dropdowns by the engine customDropdowns filler
  // (strict country gating applies there too), ISO text dates by textDateFormats.
  // 2026-12-18 full-coverage recheck (live walk, PinchTab sams-inventory): every asked
  // field with a pullable matching source is mapped; LinkedIn restored after the CRM
  // label was added (CRM-only source). Round 2 (2026-12-18): education blocks 2/3
  // now fill simultaneously from suffixed record keys (institutionName2, degree2,
  // qualificationLevelCode2, ...) under per-block recordGroups, verified live by
  // reveal-only block inserts (each block 8 controls; template clone never mapped).
  // See bristol.md.
  selectorOverrides: {
    givenName: ["input[name='profile_name_given']"],
    middleName: ["input[name='profile_name_middle']"],
    familyName: ["input[name='profile_name_family']"],
    preferredGivenName: ["input[name='profile-extras_extra@23']"],
    // Passport or ID number fills only in the Passport radio state of extra@18 (values
    // Passport and ID, verified live 2026-12-16). The scoped selector matches the number
    // box only while a Passport radio is checked; the inverse block in blockedControls
    // covers the ID and neither-checked states.
    passportNumber: ["*:has(input[name='profile-extras_extra@18'][value='Passport']:checked) input[name='profile-extras_extra@26']"],
    dateOfBirth: ["input[name='profile_birth_date']"],
    // Issue date, expiry and issue country fill only in the same Passport radio state,
    // like the number (scoped selectors here, whenChecked on the dropdown below).
    passportIssueDate: ["*:has(input[name='profile-extras_extra@18'][value='Passport']:checked) input[name='profile-extras_extra@27']"],
    passportExpiryDate: ["*:has(input[name='profile-extras_extra@18'][value='Passport']:checked) input[name='profile-extras_extra@28']"],
    // Contacts: house number and street name derive from the CRM street line (leading
    // number token only, engine houseNumber/streetName); the street box is a textarea.
    houseNumber: ["input[name='contact_address_house']"],
    streetName: ["textarea[name='contact_address_street']"],
    city: ["textarea[name='contact_address_city']"],
    postcode: ["input[name='contact_address_postalcode']"],
    // Mobile: the da-phone box holds only the national part beside a dial code shown as
    // text in its field ("Mobile +44"). The engine fills it only when the CRM number's
    // country code matches that shown dial code (nationalPhoneSelectors).
    phone: ["input.da-phone"],
    // Education blocks 1 to 3. Names embed step and block index; ":1_"/":2_"/":3_"
    // select each real block and exclude the template clone ("template_") that
    // ships in the DOM (never mapped). Suffixed CRM keys (institutionName2, ...)
    // fill blocks 2/3 simultaneously (engine suffixed derivations; popup stepper
    // suppressed for this section). Live-verified 2026-12-18 round 2: each block
    // has 8 controls (# index, level, institution, programme name, award,
    // graduation, country, language); country/language stay blocked below.
    institutionName: ["input[name*=':1_institution']"],
    major: ["input[name*=':1_programme_name']"],
    degree: ["input[name*=':1_programme_award']"],
    endDate: ["input[name*=':1_graduation_date-short']"],
    institutionName2: ["input[name*=':2_institution']"],
    major2: ["input[name*=':2_programme_name']"],
    degree2: ["input[name*=':2_programme_award']"],
    endDate2: ["input[name*=':2_graduation_date-short']"],
    institutionName3: ["input[name*=':3_institution']"],
    major3: ["input[name*=':3_programme_name']"],
    degree3: ["input[name*=':3_programme_award']"],
    endDate3: ["input[name*=':3_graduation_date-short']"],
    // Funding and UK immigration status radios carry their exact label texts as values
    // (verified live 2026-12-16); funding fills only for CRM values valueMaps names.
    funding: ["input[name='misc-extras_extra@13']"],
    ukImmigrationStatus: ["input[name='misc-extras_extra@32']"],
    // English qualification radio choice derived from the CRM test name.
    englishQualificationChoice: ["input[name='languages-extras_extra@9']"],
    // LinkedIn: source label added to config/crm-source.js 2026-12-18 (parent
    // integration of the SOURCE-BLOCKER spec in bristol.md); live pull unverified
    // until the next real CRM Copy shows a LinkedIn field (CRM-only source).
    linkedinUrl: ["input[name='career-extras_extra@11']"],
    // Citizenship follows nationality as a canonical country (citizenshipCountry, strict
    // picker); country of birth takes the CRM countryOfBirth, nationality only when the
    // CRM holds none (engine countryOfBirth derivation, also strict); residence follows
    // the address country.
  },
  customDropdowns: [
    { key: "title", hidden: "input[name='profile_name_salutation']", label: "Salutation" },
    { key: "gender", hidden: "input[name='profile_gender']", label: "Gender" },
    { key: "nationality", hidden: "input[name='profile_nationality']", label: "Nationality" },
    { key: "citizenshipCountry", hidden: "input[name='profile_citizenship']", label: "Citizenship" },
    { key: "currentDomicile", hidden: "input[name='profile_residence']", label: "Country of residence" },
    { key: "countryOfBirth", hidden: "input[name='profile_birth_country']", label: "Country of birth" },
    { key: "passportIssueNation", hidden: "input[name='profile-extras_extra@29']", label: "Passport or ID country of issue", whenChecked: "input[name='profile-extras_extra@18'][value='Passport']:checked" },
    { key: "countryName", hidden: "input[name='contact_address_country']", label: "Country" },
    { key: "qualificationLevelCode", hidden: "input[name*=':1_level']", label: "Level" },
    { key: "qualificationLevelCode2", hidden: "input[name*=':2_level']", label: "Level" },
    { key: "qualificationLevelCode3", hidden: "input[name*=':3_level']", label: "Level" },
  ],
  valueMaps: {
    gender: {
      male: ["M"],
      female: ["F"],
      m: ["M"],
      f: ["F"],
      other: ["X"],
      x: ["X"],
    },
    funding: {
      "self funded": ["I am paying the tuition fees myself"],
      "self funding": ["I am paying the tuition fees myself"],
      "study loan": ["I am applying for a student loan"],
      "student loan": ["I am applying for a student loan"],
    },
  },
  strictCountryOptions: true,
  atomicSplitDates: true,
  phoneKeepsDialPrefix: true,
  nationalPhoneSelectors: ["input.da-phone"],
  // ISO text dates verified live by placeholder: YYYY-MM-DD on Profile dates,
  // YYYY-MM on the education graduation box.
  textDateFormats: [
    { key: "dateOfBirth", selector: "input[name='profile_birth_date']", format: "YYYY-MM-DD" },
    { key: "passportIssueDate", selector: "*:has(input[name='profile-extras_extra@18'][value='Passport']:checked) input[name='profile-extras_extra@27']", format: "YYYY-MM-DD" },
    { key: "passportExpiryDate", selector: "*:has(input[name='profile-extras_extra@18'][value='Passport']:checked) input[name='profile-extras_extra@28']", format: "YYYY-MM-DD" },
    { key: "endDate", selector: "input[name*=':1_graduation_date-short']", format: "YYYY-MM" },
    { key: "endDate2", selector: "input[name*=':2_graduation_date-short']", format: "YYYY-MM" },
    { key: "endDate3", selector: "input[name*=':3_graduation_date-short']", format: "YYYY-MM" },
  ],
  // Each education block must never mix two CRM records: if any block field already holds a
  // value its suffixed CRM record does not match, the whole block (text and level dropdown)
  // is left. One guard per block, keyed on that block's suffixed CRM keys.
  recordGroups: [
    {
      selectors: {
        institutionName: "input[name*=':1_institution']",
        major: "input[name*=':1_programme_name']",
        degree: "input[name*=':1_programme_award']",
        endDate: "input[name*=':1_graduation_date-short']",
        qualificationLevelCode: "input[name*=':1_level']",
      },
    },
    {
      selectors: {
        institutionName2: "input[name*=':2_institution']",
        major2: "input[name*=':2_programme_name']",
        degree2: "input[name*=':2_programme_award']",
        endDate2: "input[name*=':2_graduation_date-short']",
        qualificationLevelCode2: "input[name*=':2_level']",
      },
    },
    {
      selectors: {
        institutionName3: "input[name*=':3_institution']",
        major3: "input[name*=':3_programme_name']",
        degree3: "input[name*=':3_programme_award']",
        endDate3: "input[name*=':3_graduation_date-short']",
        qualificationLevelCode3: "input[name*=':3_level']",
      },
    },
  ],
  splitDates: [],
  blockedControls: [
    "input[type='password']",
    "button[type='submit']",
    "input[type='submit']",
    "input[type='file']",
    // Visible search boxes of the custom dropdown widgets: writing a CRM value into one
    // only filters the list; the engine filler clicks items and verifies the hidden value.
    "input.search",
    // Profile: passport-or-ID choice radio (staff answer first; see the scoped override),
    // previously-studied radio and id (Bristol-specific application answers)
    "input[name='profile-extras_extra@18']",
    "input[name='profile-extras_extra@30']",
    "input[name='profile-extras_extra@31']",
    // Passport or ID number, issue date and expiry in the ID and neither-checked states
    // (see the scoped overrides)
    "html:not(:has(input[name='profile-extras_extra@18'][value='Passport']:checked)) input[name='profile-extras_extra@26']",
    "html:not(:has(input[name='profile-extras_extra@18'][value='Passport']:checked)) input[name='profile-extras_extra@27']",
    "html:not(:has(input[name='profile-extras_extra@18'][value='Passport']:checked)) input[name='profile-extras_extra@28']",
    // Hidden paired value behind the national phone box (the visible box is mapped; the
    // widget syncs the hidden value from it)
    "input[name='contact_telephone_mobile']",
    // Education template clone: never mapped (only real blocks 1-3 fill, above).
    "[name*='template_']",
    // Education country and language-of-instruction dropdowns have no CRM source
    // (every block; the _country/_language patterns cover :1_/:2_/:3_ alike)
    "input[name*='_country']",
    "input[name*='_language']",
    // Languages: first-language radio has no CRM source (exemption checkboxes are never
    // filled by the engine)
    "input[name='languages-extras_extra@8']",
    // Motivation letter is a per-programme free-text statement: never the CRM statement
    "[name^='motivation_course=']",
    // UKVI share code is sensitive
    "input[name='misc-extras_extra@33']",
    // Disability disclosure is sensitive (its dropdown search box is covered above)
    "input[name='misc-extras_extra@12']",
    // Block-all: every other input, select or textarea stays manual on every panel.
    "input:not([name='profile_name_given']):not([name='profile_name_middle']):not([name='profile_name_family']):not([name='profile-extras_extra@26']):not([name='profile-extras_extra@23']):not([name='profile_birth_date']):not([name='profile-extras_extra@27']):not([name='profile-extras_extra@28']):not([name='contact_address_house']):not([name='contact_address_postalcode']):not(input.da-phone):not([name*=':1_institution']):not([name*=':1_programme_name']):not([name*=':1_programme_award']):not([name*=':1_graduation_date-short']):not([name*=':2_institution']):not([name*=':2_programme_name']):not([name*=':2_programme_award']):not([name*=':2_graduation_date-short']):not([name*=':3_institution']):not([name*=':3_programme_name']):not([name*=':3_programme_award']):not([name*=':3_graduation_date-short']):not([name='misc-extras_extra@13']):not([name='misc-extras_extra@32']):not([name='languages-extras_extra@9']):not([name='career-extras_extra@11'])",
    "select",
    "textarea:not([name='contact_address_street']):not([name='contact_address_city'])",
  ],
};
const index = globalThis.SAMS_PORTALS.findIndex((portal) => portal.id === config.id);
if (index === -1) globalThis.SAMS_PORTALS.push(config);
else globalThis.SAMS_PORTALS[index] = config;
}
