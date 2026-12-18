{
globalThis.SAMS_PORTALS = globalThis.SAMS_PORTALS || [];
const config = {
  id: "chester",
  name: "University of Chester",
  origins: ["https://flow.chester.ac.uk"],
  // Every Flow step (entry, login, picker, overview, sections A to F) is this one pathname;
  // steps differ only in the query and hidden node fields, which the engine cannot match on.
  // The exact path is the matcher, and safety comes from name-keyed overrides (CRM names are
  // unique to their section), the login-page guard (blockedWhenPresent: a password box on the
  // shared pathname means the login page, where nothing fills), record-group mixing guards,
  // and the blocks below. Confirmed live 2026-12-16.
  // Full mapping (2026-12-16): Section A (including email, the EU and British-or-Irish
  // derivations, strict-gated demonym/country lists and the DD/MM/YYYY date verified live),
  // Section B in full (expected age derived from date of birth and the CRM intake; B10
  // level by exact valueMap, B20 programme exact-only, B30 intake exact-only from the
  // derived preferred intake, B30A finance radios by exact valueMap; the award confirm,
  // year of entry, transfer, source, scholarship details and UKVI answers stay manual
  // under the block-all below), and Sections C and E block 1 under record-group guards.
  // Section F beyond its first page stays unreachable without a file upload.
  // 2026-12-18 full-coverage recheck: source audit confirms every reachable asked
  // field with a pullable matching source is mapped below. Round 2 (2026-12-18):
  // Section C block 2 and Section E blocks 2/3 now fill simultaneously from
  // suffixed record keys (institutionName2, cvCurrentEmployer3, ...) under
  // per-block recordGroups, mapped from the inventoried CRM_* names (see
  // chester.md). Live re-walk stayed blocked at AIMS sign-in this round (2 filled
  // attempts, still on Login to AIMS, no CAPTCHA/MFA shown); the suffixed
  // selectors are unverified-live until sign-in works again.
  pageMatchers: [
    // Case-insensitive: the live steps are served as /tkflow_U/flow.aspx.
    /^\/tkflow_U\/Flow\.aspx$/i,
  ],
  // Mapping is by name only: the input_N ids are per-page positions and repeat.
  selectorOverrides: {
    // Section A (Personal Details)
    title: ["input[name='CRM_contact_salutation']"],
    gender: ["select[name='CRM_contact_gendercode']"],
    givenName: ["input[name='CRM_contact_firstname']"],
    middleName: ["input[name='CRM_contact_middlename']"],
    familyName: ["input[name='CRM_contact_lastname']"],
    previousName: ["input[name='CRM_contact_py3_previoussurname']"],
    dateOfBirth: ["input[name='CRM_contact_birthdate']"],
    email: ["input[name='CRM_contact_emailaddress2']"],
    // Mobile only. The Home Phone field stays manual (blocked below): one CRM phone must not
    // be asserted as both numbers.
    phone: ["input[name='CRM_contact_mobilephone']"],
    // Derived from nationality (engine DERIVED_KEYS): EU membership, and British-or-Irish
    // citizenship (UK or Ireland nationality). Unknown nationality leaves both blank.
    euNational: ["select[name='CRM_contact_py3_euresident']"],
    isBritishOrIrishCitizen: ["input[name='CRM_py3_pgapplication_py3_ukcitizen']"],
    // Nationality is a demonym list (British, Nigerian, ...); birth country and domicile
    // are UPPERCASE country lists. All three are strict-gated (engine): only an option
    // resolving to the CRM country, or a unique exact label, may fill. Country of birth
    // follows nationality; domicile follows the CRM residence country.
    nationality: ["select[name='nationality1']"],
    countryOfBirth: ["select[name='CRM_py3_pgapplication_py3_nid1']"],
    currentDomicile: ["select[name='CRM_py3_pgapplication_py3_countryofdomicile']"],
    passportNumber: ["input[name='CRM_py3_pgapplication_py3_idrc']"],
    // Section B page 1: expected age on enrolment derived from the CRM date of birth and
    // preferred intake month/year (blank when either is missing).
    expectedAgeOnEnrolment: ["input[name='CRM_py3_pgapplication_py3_agoe']"],
    // Section B10 level, B20 programme and B30 intake (stable CRM names, inventoried
    // live 2026-12-16; each step is its own Flow page, reached by staff Save/Continue).
    preferredLevel: ["select[name='CRM_py3_pgapplication_py3_apc_code']"],
    preferredCourse: ["select[name='CRM_py3_pgapplication_py3_coursecode']"],
    preferredIntake: ["select[name='CRM_py3_pgapplication_py3_ghsstartdate']"],
    // Section B30A finance radios carry their exact label texts as values.
    funding: ["input[name='CRM_py3_pgapplication_py3_internationalhowfinance']"],
    // Section C blocks 1-2 (most recent, then second qualification) and Section E
    // blocks 1-3 (most recent, then previous employers), guarded by recordGroups
    // below against mixing two CRM records. Block 2/3 keys are the suffixed
    // record copies (institutionName2, cvCurrentEmployer3, ...); the engine
    // derives qualificationTitle2 from degree2+major2 the same way as block 1.
    // Names are the inventoried CRM_* names with the block suffix (chester.md
    // Section C/E tables); attendance selects and job-outline textareas have no
    // CRM key and stay blocked below in every block.
    qualificationTitle: ["input[name='CRM_py3_pgapplication_py3_qualification1']"],
    major: ["input[name='CRM_py3_pgapplication_py3_qualificationsubjects1']"],
    institutionName: ["input[name='CRM_py3_pgapplication_py3_qualificationinstitution1']"],
    grade: ["input[name='CRM_py3_pgapplication_py3_qualificationclassorgrade1']"],
    startDate: ["input[name='CRM_py3_pgapplication_py3_qualificationstartdate1']"],
    endDate: ["input[name='CRM_py3_pgapplication_py3_qualificationenddate1']"],
    qualificationTitle2: ["input[name='CRM_py3_pgapplication_py3_qualification2']"],
    major2: ["input[name='CRM_py3_pgapplication_py3_qualificationsubjects2']"],
    institutionName2: ["input[name='CRM_py3_pgapplication_py3_qualificationinstitution2']"],
    grade2: ["input[name='CRM_py3_pgapplication_py3_qualificationclassorgrade2']"],
    startDate2: ["input[name='CRM_py3_pgapplication_py3_qualificationstartdate2']"],
    endDate2: ["input[name='CRM_py3_pgapplication_py3_qualificationenddate2']"],
    cvCurrentEmployer: ["input[name='CRM_py3_pgapplication_py3_employmenthistoryorganisation1']"],
    cvCurrentJobTitle: ["input[name='CRM_py3_pgapplication_py3_employmenthistoryjobtitle1']"],
    cvWorkStartDate: ["input[name='CRM_py3_pgapplication_py3_employmenthistorystartdate1']"],
    cvWorkEndDate: ["input[name='CRM_py3_pgapplication_py3_employmenthistoryenddate1']"],
    cvCurrentEmployer2: ["input[name='CRM_py3_pgapplication_py3_employmenthistoryorganisation2']"],
    cvCurrentJobTitle2: ["input[name='CRM_py3_pgapplication_py3_employmenthistoryjobtitle2']"],
    cvWorkStartDate2: ["input[name='CRM_py3_pgapplication_py3_employmenthistorystartdate2']"],
    cvWorkEndDate2: ["input[name='CRM_py3_pgapplication_py3_employmenthistoryenddate2']"],
    cvCurrentEmployer3: ["input[name='CRM_py3_pgapplication_py3_employmenthistoryorganisation3']"],
    cvCurrentJobTitle3: ["input[name='CRM_py3_pgapplication_py3_employmenthistoryjobtitle3']"],
    cvWorkStartDate3: ["input[name='CRM_py3_pgapplication_py3_employmenthistorystartdate3']"],
    cvWorkEndDate3: ["input[name='CRM_py3_pgapplication_py3_employmenthistoryenddate3']"],
  },
  // Exact labels only: "Non-Binary (Other)" would otherwise match Other. The nationality
  // list has British but no United Kingdom label, so UK values name British exactly.
  valueMaps: {
    gender: {
      male: ["Male"],
      female: ["Female"],
      m: ["Male"],
      f: ["Female"],
    },
    nationality: {
      british: ["British"],
      "united kingdom": ["British"],
      uk: ["British"],
    },
    // B10 level options are six named levels only. A CRM level outside this list (a
    // research degree, a postgraduate certificate) has no exact option and stays blank.
    // A broad undergraduate or bachelor level names no single option here: it fills
    // only when the copied course resolves it (courseLevelGate below), never by guessing
    // between the plain degree and its foundation year variant. The plain option maps
    // to itself so a course-resolved plain degree passes this map.
    preferredLevel: {
      "bachelor's degree (undergraduate)": ["Bachelor's degree (Undergraduate)"],
      foundation: ["Bachelor's degree including foundation year"],
      "bachelor's degree including foundation year": ["Bachelor's degree including foundation year"],
      "bachelor degree including foundation year": ["Bachelor's degree including foundation year"],
      master: ["Master's degree (Postgraduate)"],
      masters: ["Master's degree (Postgraduate)"],
      "master's degree": ["Master's degree (Postgraduate)"],
      "master degree": ["Master's degree (Postgraduate)"],
      "pre masters": ["Pre-Masters"],
      premasters: ["Pre-Masters"],
      mbchb: ["MBChB"],
    },
    // B30A finance: only CRM funding values naming one portal option fill. A scholarship
    // or sponsorship with no details stays for staff beside the details box it reveals.
    funding: {
      "self funded": ["Yourself/Self Finance"],
      "self funding": ["Yourself/Self Finance"],
      "govt sponsored": ["Government Sponsorship"],
      "government sponsored": ["Government Sponsorship"],
      "study loan": ["Education Loan"],
      scholarship: ["Scholarship (please provide details below)"],
    },
  },
  // A broad CRM level (undergraduate, bachelor and their degree spellings) picks no
  // B10 variant on its own. It fills only when the copied course resolves exactly one
  // option below: a foundation course, an MBChB course, or a plain bachelor course
  // with no foundation wording. No course, or a course naming no option or two
  // options, leaves B10 manual for staff.
  courseLevelGate: {
    key: "preferredLevel",
    courseKey: "preferredCourse",
    broadValues: [
      "bachelor",
      "bachelors",
      "bachelor's degree",
      "bachelor degree",
      "undergraduate",
      "undergraduate degree",
    ],
    rules: [
      // Only an affirmative "with/including foundation" counts; alternatives and negations stay manual.
      ["^(?!.*\\b(without|or|no|not|optional)\\b.*\\bfoundation\\b).*\\b(with|including|incl\\.?)\\s+(an?\\s+)?(integrated\\s+)?foundation\\b", "Bachelor's degree including foundation year"],
      ["\\bmbchb\\b|\\bmb ch b\\b", "MBChB"],
      ["^(?!.*\\bfoundation\\b).*\\b(bachelor|b\\.?sc|b\\.?a|beng|btech|llb)\\b", "Bachelor's degree (Undergraduate)"],
    ],
  },
  // B20 holds 120 near-identical programme labels and B30 intake is a combined term
  // label: both take only an exact label match, never a fuzzy nearest programme.
  exactOnlySelects: [
    "select[name='CRM_py3_pgapplication_py3_coursecode']",
    "select[name='CRM_py3_pgapplication_py3_ghsstartdate']",
  ],
  strictCountryOptions: true,
  atomicSplitDates: true,
  // No dial-code control is inventoried and no format hint requires the +44 prefix (checked
  // live 2026-12-16: plain text inputs, maxlength 50), so phoneKeepsUkPrefix stays off.
  phoneKeepsDialPrefix: true,
  // DD/MM/YYYY verified live on the date-of-birth box (componentwise against the test
  // account date of birth, 2026-12-16) and by the picker's day-first timestamp label.
  // CRM education dates are month/year only, so they stay blank here rather than invent a day.
  textDateFormats: [
    { key: "dateOfBirth", selector: "input[name='CRM_contact_birthdate']", format: "DD/MM/YYYY" },
    { key: "startDate", selector: "input[name='CRM_py3_pgapplication_py3_qualificationstartdate1']", format: "DD/MM/YYYY" },
    { key: "endDate", selector: "input[name='CRM_py3_pgapplication_py3_qualificationenddate1']", format: "DD/MM/YYYY" },
    { key: "cvWorkStartDate", selector: "input[name='CRM_py3_pgapplication_py3_employmenthistorystartdate1']", format: "DD/MM/YYYY" },
    { key: "cvWorkEndDate", selector: "input[name='CRM_py3_pgapplication_py3_employmenthistoryenddate1']", format: "DD/MM/YYYY" },
    { key: "startDate2", selector: "input[name='CRM_py3_pgapplication_py3_qualificationstartdate2']", format: "DD/MM/YYYY" },
    { key: "endDate2", selector: "input[name='CRM_py3_pgapplication_py3_qualificationenddate2']", format: "DD/MM/YYYY" },
    { key: "cvWorkStartDate2", selector: "input[name='CRM_py3_pgapplication_py3_employmenthistorystartdate2']", format: "DD/MM/YYYY" },
    { key: "cvWorkEndDate2", selector: "input[name='CRM_py3_pgapplication_py3_employmenthistoryenddate2']", format: "DD/MM/YYYY" },
    { key: "cvWorkStartDate3", selector: "input[name='CRM_py3_pgapplication_py3_employmenthistorystartdate3']", format: "DD/MM/YYYY" },
    { key: "cvWorkEndDate3", selector: "input[name='CRM_py3_pgapplication_py3_employmenthistoryenddate3']", format: "DD/MM/YYYY" },
  ],
  // A block already holding values its CRM record does not match stays manual whole, so a
  // second Copy for another applicant cannot mix records inside a block. One guard per
  // block, keyed on that block's suffixed CRM keys (Section C blocks 1-2, Section E 1-3).
  recordGroups: [
    {
      selectors: {
        qualificationTitle: "input[name='CRM_py3_pgapplication_py3_qualification1']",
        major: "input[name='CRM_py3_pgapplication_py3_qualificationsubjects1']",
        institutionName: "input[name='CRM_py3_pgapplication_py3_qualificationinstitution1']",
        grade: "input[name='CRM_py3_pgapplication_py3_qualificationclassorgrade1']",
        startDate: "input[name='CRM_py3_pgapplication_py3_qualificationstartdate1']",
        endDate: "input[name='CRM_py3_pgapplication_py3_qualificationenddate1']",
      },
    },
    {
      selectors: {
        qualificationTitle2: "input[name='CRM_py3_pgapplication_py3_qualification2']",
        major2: "input[name='CRM_py3_pgapplication_py3_qualificationsubjects2']",
        institutionName2: "input[name='CRM_py3_pgapplication_py3_qualificationinstitution2']",
        grade2: "input[name='CRM_py3_pgapplication_py3_qualificationclassorgrade2']",
        startDate2: "input[name='CRM_py3_pgapplication_py3_qualificationstartdate2']",
        endDate2: "input[name='CRM_py3_pgapplication_py3_qualificationenddate2']",
      },
    },
    {
      selectors: {
        cvCurrentEmployer: "input[name='CRM_py3_pgapplication_py3_employmenthistoryorganisation1']",
        cvCurrentJobTitle: "input[name='CRM_py3_pgapplication_py3_employmenthistoryjobtitle1']",
        cvWorkStartDate: "input[name='CRM_py3_pgapplication_py3_employmenthistorystartdate1']",
        cvWorkEndDate: "input[name='CRM_py3_pgapplication_py3_employmenthistoryenddate1']",
      },
    },
    {
      selectors: {
        cvCurrentEmployer2: "input[name='CRM_py3_pgapplication_py3_employmenthistoryorganisation2']",
        cvCurrentJobTitle2: "input[name='CRM_py3_pgapplication_py3_employmenthistoryjobtitle2']",
        cvWorkStartDate2: "input[name='CRM_py3_pgapplication_py3_employmenthistorystartdate2']",
        cvWorkEndDate2: "input[name='CRM_py3_pgapplication_py3_employmenthistoryenddate2']",
      },
    },
    {
      selectors: {
        cvCurrentEmployer3: "input[name='CRM_py3_pgapplication_py3_employmenthistoryorganisation3']",
        cvCurrentJobTitle3: "input[name='CRM_py3_pgapplication_py3_employmenthistoryjobtitle3']",
        cvWorkStartDate3: "input[name='CRM_py3_pgapplication_py3_employmenthistorystartdate3']",
        cvWorkEndDate3: "input[name='CRM_py3_pgapplication_py3_employmenthistoryenddate3']",
      },
    },
  ],
  // On the login page (same pathname) a password box is present and nothing fills there,
  // including the email box whose name Section A shares.
  blockedWhenPresent: ["input[name='CRM_contact_nickname']", "input[type='password']"],
  splitDates: [],
  blockedControls: [
    // All branch radios navigate the instant one is checked, including the SUBMIT branch on
    // the overview and the work-experience branch. The engine must never check one.
    "input[name='decision']",
    // Save/Continue and Previous navigation stay manual (draft-only policy)
    "#btn_continue",
    "#btn_previous",
    // Application picker select holds timestamped application references, never an applicant
    // value, and must not take a course or date answer by label matching
    "select[name='CRM_py3_pgapplication_py3_pgapplicationid']",
    // Section A: Home Phone stays manual (mobile only is mapped; see map note)
    "input[name='CRM_contact_telephone2']",
    // Section C: attendance mode selects have no CRM key (both blocks)
    "[name*='qualificationfulltimeorparttime']",
    "[name*='qualificationattendance']",
    // Section C block 2 now fills from suffixed record-2 keys (round 2, above);
    // its attendance select stays blocked by the patterns above.
    // Section D: the personal statement textarea is applicant-written (minimum 500 words)
    "textarea[name='CRM_py3_pgapplication_py3_personalstatement']",
    // Section E: job outline textareas have no CRM key (all three blocks)
    "[name*='employmenthistorydescription']",
    // Section E blocks 2 and 3 now fill from suffixed work-record keys (round 2,
    // above); their job-outline textareas stay blocked by the pattern above.
    // Section F: document upload and the further-copies radio stay manual
    "input[type='file']",
    "input[name='additionaltranscript']",
    // Section B manual answers: the award confirm is derived from the staff programme
    // choice, year of entry is a combined entry-point label, and transfer, source,
    // scholarship details, the scholarship consent checkbox and the UKVI financial
    // answer have no CRM key (consent and immigration answers stay manual always)
    "select[name='CRM_py3_pgapplication_py3_var_rouc']",
    "select[name='CRM_py3_pgapplication_py3_yearofentry']",
    "select[name='CRM_py3_pgapplication_py3_transfercredits']",
    "textarea[name='CRM_py3_pgapplication_py3_transfercreditdetails']",
    "select[name='CRM_py3_pgapplication_py3_ghssource']",
    "input[name='CRM_py3_pgapplication_py3_sourceofinterestother']",
    "textarea[name='CRM_py3_pgapplication_py3_scholarshipawardeddetails']",
    "input[name='CRM_py3_pgapplication_py3_scholarshipapplied']",
    "input[name='CRM_py3_pgapplication_py3_ukvirequirements']",
    // Block-all: every other input, select or textarea stays manual on every Flow step.
    // All steps share this one pathname, so this also covers the unwalked Section B and
    // F pages beyond page 1 and any later step the inventory could not reach.
    "input:not([name='CRM_contact_salutation']):not([name='CRM_contact_firstname']):not([name='CRM_contact_middlename']):not([name='CRM_contact_lastname']):not([name='CRM_contact_py3_previoussurname']):not([name='CRM_contact_mobilephone']):not([name='CRM_py3_pgapplication_py3_idrc']):not([name='CRM_contact_emailaddress2']):not([name='CRM_contact_birthdate']):not([name='CRM_py3_pgapplication_py3_agoe']):not([name='CRM_py3_pgapplication_py3_qualification1']):not([name='CRM_py3_pgapplication_py3_qualificationsubjects1']):not([name='CRM_py3_pgapplication_py3_qualificationinstitution1']):not([name='CRM_py3_pgapplication_py3_qualificationclassorgrade1']):not([name='CRM_py3_pgapplication_py3_qualificationstartdate1']):not([name='CRM_py3_pgapplication_py3_qualificationenddate1']):not([name='CRM_py3_pgapplication_py3_employmenthistoryorganisation1']):not([name='CRM_py3_pgapplication_py3_employmenthistoryjobtitle1']):not([name='CRM_py3_pgapplication_py3_employmenthistorystartdate1']):not([name='CRM_py3_pgapplication_py3_employmenthistoryenddate1']):not([name='CRM_py3_pgapplication_py3_qualification2']):not([name='CRM_py3_pgapplication_py3_qualificationsubjects2']):not([name='CRM_py3_pgapplication_py3_qualificationinstitution2']):not([name='CRM_py3_pgapplication_py3_qualificationclassorgrade2']):not([name='CRM_py3_pgapplication_py3_qualificationstartdate2']):not([name='CRM_py3_pgapplication_py3_qualificationenddate2']):not([name='CRM_py3_pgapplication_py3_employmenthistoryorganisation2']):not([name='CRM_py3_pgapplication_py3_employmenthistoryjobtitle2']):not([name='CRM_py3_pgapplication_py3_employmenthistorystartdate2']):not([name='CRM_py3_pgapplication_py3_employmenthistoryenddate2']):not([name='CRM_py3_pgapplication_py3_employmenthistoryorganisation3']):not([name='CRM_py3_pgapplication_py3_employmenthistoryjobtitle3']):not([name='CRM_py3_pgapplication_py3_employmenthistorystartdate3']):not([name='CRM_py3_pgapplication_py3_employmenthistoryenddate3']):not([name='CRM_py3_pgapplication_py3_ukcitizen']):not([name='CRM_py3_pgapplication_py3_internationalhowfinance'])",
    "select:not([name='CRM_contact_gendercode']):not([name='nationality1']):not([name='CRM_py3_pgapplication_py3_nid1']):not([name='CRM_py3_pgapplication_py3_countryofdomicile']):not([name='CRM_contact_py3_euresident']):not([name='CRM_py3_pgapplication_py3_apc_code']):not([name='CRM_py3_pgapplication_py3_coursecode']):not([name='CRM_py3_pgapplication_py3_ghsstartdate'])",
    "textarea",
  ],
};
const index = globalThis.SAMS_PORTALS.findIndex((portal) => portal.id === config.id);
if (index === -1) globalThis.SAMS_PORTALS.push(config);
else globalThis.SAMS_PORTALS[index] = config;
}
