{
globalThis.SAMS_PORTALS = globalThis.SAMS_PORTALS || [];
// OLAF form (SIW_YGSL): every section is a page-X panel in one document and one
// form (#s3-olaf-form), like Bradford's #TAB-MAIN panels. Every mapped selector
// below is scoped to its inventoried page panel, and the engine's opt-in
// allowedContainers guard refuses any control outside the allowed panels, so
// Agent, Research Proposal, Non Medical Prescribing, Apprentice Applicants and
// Submission stay manual whole even if they reuse a mapped id.
const BEDS_PD = "#page-X000001";
const BEDS_CD = "#page-X000002";
const BEDS_QU = "#page-X000003";
const BEDS_EX = "#page-X000004";
const BEDS_PS = "#page-X000005";
const BEDS_RE = "#page-X000006";
const BEDS_RF = "#page-X000007";
const BEDS_FD = "#page-X000010";
const BEDS_AD = "#page-X000015";
// Further-record blocks (2026-12-18 multi-record round, live DOM inventory on
// the sams-inventory profile: control ids/labels only, no value was set on
// this autosave-on-change form). Qualification blocks 2-10 repeat block 1's
// seven data controls plus its month/year split date under new ids (block 10
// wraps to block 1 + 1); past-employment sections 2-4 repeat section 1's
// employer/job textareas and day/month/year split dates. Ids below are the
// trailing digits after the shared IPQ_000000 prefix. The CRM reader emits
// suffixed record keys (institutionName2, degree2, cvCurrentEmployer3, ...);
// records beyond the reader's five-record cap have no source yet, so blocks
// 6-10 stay blank in practice until the reader widens (see the portal map).
const BEDS_QU_BLOCKS = [
  { block: 2, qualificationCategory: "156", degree: "166", major: "176", institutionName: "221", qualificationCompleted: "136", gradeCategory: "196", grade: "206", endDate: "146" },
  { block: 3, qualificationCategory: "157", degree: "167", major: "177", institutionName: "222", qualificationCompleted: "137", gradeCategory: "197", grade: "207", endDate: "147" },
  { block: 4, qualificationCategory: "158", degree: "168", major: "178", institutionName: "223", qualificationCompleted: "138", gradeCategory: "198", grade: "208", endDate: "148" },
  { block: 5, qualificationCategory: "159", degree: "169", major: "179", institutionName: "224", qualificationCompleted: "139", gradeCategory: "199", grade: "209", endDate: "149" },
  { block: 6, qualificationCategory: "160", degree: "170", major: "180", institutionName: "225", qualificationCompleted: "140", gradeCategory: "200", grade: "210", endDate: "150" },
  { block: 7, qualificationCategory: "161", degree: "171", major: "181", institutionName: "226", qualificationCompleted: "141", gradeCategory: "201", grade: "211", endDate: "151" },
  { block: 8, qualificationCategory: "162", degree: "172", major: "182", institutionName: "227", qualificationCompleted: "142", gradeCategory: "202", grade: "212", endDate: "152" },
  { block: 9, qualificationCategory: "163", degree: "173", major: "183", institutionName: "228", qualificationCompleted: "143", gradeCategory: "203", grade: "213", endDate: "153" },
  { block: 10, qualificationCategory: "155", degree: "165", major: "175", institutionName: "220", qualificationCompleted: "135", gradeCategory: "195", grade: "205", endDate: "145" },
];
const BEDS_EX_BLOCKS = [
  { block: 2, cvCurrentEmployer: "110", cvCurrentJobTitle: "116", cvWorkStartDate: "107", cvWorkEndDate: "113" },
  { block: 3, cvCurrentEmployer: "111", cvCurrentJobTitle: "117", cvWorkStartDate: "108", cvWorkEndDate: "114" },
  { block: 4, cvCurrentEmployer: "112", cvCurrentJobTitle: "118", cvWorkStartDate: "109", cvWorkEndDate: "115" },
];
const BEDS_QU_ID = (digits) => `${BEDS_QU} #IPQ_000000${digits}`;
const BEDS_EX_ID = (digits) => `${BEDS_EX} #IPQ_000000${digits}`;
const BEDS_SUFFIXED_OVERRIDES = {};
const BEDS_REBUILT_BY = { qualificationCategory: ["gradeCategory"] };
const BEDS_REVEALING_KEYS = [
  "addCorrespondenceAddress", "qualificationCategory", "gradeCategory",
  "qualificationCompleted", "englishTestType",
];
const BEDS_SUFFIXED_RECORD_GROUPS = [];
const BEDS_SUFFIXED_SPLIT_DATES = [];
BEDS_QU_BLOCKS.forEach((entry) => {
  const suffix = String(entry.block);
  ["qualificationCategory", "degree", "major", "institutionName", "qualificationCompleted", "gradeCategory", "grade"].forEach((key) => {
    BEDS_SUFFIXED_OVERRIDES[key + suffix] = [BEDS_QU_ID(entry[key])];
  });
  // The qualification list falling back to Other reveals the grade box, and
  // the grade list rebuilds after a qualification change (block 1 pattern).
  BEDS_REBUILT_BY[`qualificationCategory${suffix}`] = [`gradeCategory${suffix}`];
  BEDS_REVEALING_KEYS.push(`qualificationCategory${suffix}`, `gradeCategory${suffix}`, `qualificationCompleted${suffix}`);
  // A block holding values its own suffixed record does not match stays
  // manual whole (Manchester row-2 pattern: record-identifying fields plus
  // the split end date; the category/completed selects keep their ordinary
  // existing-value-wins behaviour and are not group keys).
  BEDS_SUFFIXED_RECORD_GROUPS.push({
    selectors: {
      [`institutionName${suffix}`]: BEDS_QU_ID(entry.institutionName),
      [`major${suffix}`]: BEDS_QU_ID(entry.major),
      [`degree${suffix}`]: BEDS_QU_ID(entry.degree),
      [`grade${suffix}`]: BEDS_QU_ID(entry.grade),
      [`endDate${suffix}`]: {
        month: `${BEDS_QU} #SPLITDATE_M_IPQ_000000${entry.endDate}`,
        year: `${BEDS_QU} #SPLITDATE_Y_IPQ_000000${entry.endDate}`,
      },
    },
  });
  BEDS_SUFFIXED_SPLIT_DATES.push({
    key: `endDate${suffix}`,
    page: "SIW_YGSL",
    visibleOnly: true,
    month: `${BEDS_QU} #SPLITDATE_M_IPQ_000000${entry.endDate}`,
    year: `${BEDS_QU} #SPLITDATE_Y_IPQ_000000${entry.endDate}`,
  });
});
BEDS_EX_BLOCKS.forEach((entry) => {
  const suffix = String(entry.block);
  BEDS_SUFFIXED_OVERRIDES[`cvCurrentEmployer${suffix}`] = [BEDS_EX_ID(entry.cvCurrentEmployer)];
  BEDS_SUFFIXED_OVERRIDES[`cvCurrentJobTitle${suffix}`] = [BEDS_EX_ID(entry.cvCurrentJobTitle)];
  BEDS_SUFFIXED_RECORD_GROUPS.push({
    selectors: {
      [`cvCurrentEmployer${suffix}`]: BEDS_EX_ID(entry.cvCurrentEmployer),
      [`cvCurrentJobTitle${suffix}`]: BEDS_EX_ID(entry.cvCurrentJobTitle),
      [`cvWorkStartDate${suffix}`]: {
        day: `${BEDS_EX} #SPLITDATE_D_IPQ_000000${entry.cvWorkStartDate}`,
        month: `${BEDS_EX} #SPLITDATE_M_IPQ_000000${entry.cvWorkStartDate}`,
        year: `${BEDS_EX} #SPLITDATE_Y_IPQ_000000${entry.cvWorkStartDate}`,
      },
      [`cvWorkEndDate${suffix}`]: {
        day: `${BEDS_EX} #SPLITDATE_D_IPQ_000000${entry.cvWorkEndDate}`,
        month: `${BEDS_EX} #SPLITDATE_M_IPQ_000000${entry.cvWorkEndDate}`,
        year: `${BEDS_EX} #SPLITDATE_Y_IPQ_000000${entry.cvWorkEndDate}`,
      },
    },
  });
  BEDS_SUFFIXED_SPLIT_DATES.push(
    {
      key: `cvWorkStartDate${suffix}`,
      page: "SIW_YGSL",
      visibleOnly: true,
      day: `${BEDS_EX} #SPLITDATE_D_IPQ_000000${entry.cvWorkStartDate}`,
      month: `${BEDS_EX} #SPLITDATE_M_IPQ_000000${entry.cvWorkStartDate}`,
      year: `${BEDS_EX} #SPLITDATE_Y_IPQ_000000${entry.cvWorkStartDate}`,
    },
    {
      key: `cvWorkEndDate${suffix}`,
      page: "SIW_YGSL",
      visibleOnly: true,
      day: `${BEDS_EX} #SPLITDATE_D_IPQ_000000${entry.cvWorkEndDate}`,
      month: `${BEDS_EX} #SPLITDATE_M_IPQ_000000${entry.cvWorkEndDate}`,
      year: `${BEDS_EX} #SPLITDATE_Y_IPQ_000000${entry.cvWorkEndDate}`,
    },
  );
});
// Panel block-all exceptions: every mapped suffixed input/select id above, so
// the per-panel block-all lines below block only unmapped controls.
const bedsNotList = (ids) => ids.map((id) => `:not(#IPQ_000000${id})`).join("");
const BEDS_QU_INPUT_EXCEPTIONS = bedsNotList([
  "219", "174", "164", "204",
  ...BEDS_QU_BLOCKS.map((entry) => entry.institutionName),
  ...BEDS_QU_BLOCKS.map((entry) => entry.major),
  ...BEDS_QU_BLOCKS.map((entry) => entry.degree),
  ...BEDS_QU_BLOCKS.map((entry) => entry.grade),
]);
const BEDS_QU_SELECT_EXCEPTIONS = bedsNotList([
  "154", "134", "194",
  ...BEDS_QU_BLOCKS.map((entry) => entry.qualificationCategory),
  ...BEDS_QU_BLOCKS.map((entry) => entry.qualificationCompleted),
  ...BEDS_QU_BLOCKS.map((entry) => entry.gradeCategory),
]);
const BEDS_EX_TEXTAREA_EXCEPTIONS = bedsNotList([
  "020", "023",
  ...BEDS_EX_BLOCKS.map((entry) => entry.cvCurrentEmployer),
  ...BEDS_EX_BLOCKS.map((entry) => entry.cvCurrentJobTitle),
]);
const config = {
  id: "bedfordshire",
  name: "University of Bedfordshire",
  origins: ["https://evision.beds.ac.uk"],
  pageMatchers: ["SIW_YGSL", "siw_lgn"],
  // Exact ids from live inventory 2026-12-17 on evision.beds.ac.uk (OLAF draft
  // reached via My Applications -> Continue Application Form; all fourteen
  // page-X panels inventoried). Home Address is the permanent address and Term
  // Time Address (revealed by #IPQ_000000017) is the present address, following
  // the Manchester/Bradford convention. The address lines and postcode boxes
  // sit in a country-gated block: the country is a hidden chosen.js select the
  // scanner excludes on a mapped portal, so staff pick the country in the
  // widget first (which reveals the lines and the UK postcode box, or the
  // non-UK Post/Zip box), and the engine fills the revealed boxes after.
  selectorOverrides: {
    title: [`${BEDS_PD} #IPR_TITL`],
    givenName: [`${BEDS_PD} #IPR_FNM1`],
    middleName: [`${BEDS_PD} #IPR_FNM2`],
    familyName: [`${BEDS_PD} #IPR_SURN`],
    previousName: [`${BEDS_PD} #IPQ_000000123`],
    preferredGivenName: [`${BEDS_PD} #IPR_FUSD`],
    gender: [`${BEDS_PD} #IPR_GEND`],
    permanentAddress: [`${BEDS_CD} #IPR_HAD1`],
    permanentAddressLine2: [`${BEDS_CD} #IPR_HAD2`],
    permanentAddressLine3: [`${BEDS_CD} #IPR_HAD3`],
    permanentAddressLine4: [`${BEDS_CD} #IPR_HAD4`],
    // Both postcode boxes are mapped: only the revealed one (UK Postcode after a
    // UK country pick, non-UK Post/Zip otherwise) is fillable, never both.
    permanentPostcode: [`${BEDS_CD} #IPQ_000000391`, `${BEDS_CD} #IPQ_000000079`],
    // Single permanent-country target: #IPR_CODC here. Its Residency-panel twin
    // (#IPQ_000000307, country of permanent residence) stays manual/blocked
    // (ARU twin-country lesson, Batch A r4).
    permanentCountry: [`${BEDS_CD} #IPR_CODC`],
    location: [`${BEDS_CD} #IPR_CAD1`],
    addressLine2: [`${BEDS_CD} #IPR_CAD2`],
    addressLine3: [`${BEDS_CD} #IPR_CAD3`],
    addressLine4: [`${BEDS_CD} #IPR_CAD4`],
    postcode: [`${BEDS_CD} #IPQ_000000400`, `${BEDS_CD} #IPQ_000000399`],
    countryName: [`${BEDS_CD} #IPR_COD2`],
    // Derived (engine DERIVED_KEYS): No when both CRM addresses are complete and
    // equal, Yes when they demonstrably differ. Revealing rescans (Manchester).
    addCorrespondenceAddress: [`${BEDS_CD} #IPQ_000000017`],
    phone: [`${BEDS_CD} #IPR_HTEL`, `${BEDS_CD} #IPR_HAT3`],
    email: [`${BEDS_CD} #IPR_HAEM`],
    // Explicit CRM birth country only, through the strict country picker; the
    // nationality fallback is not approved for Bedfordshire (Batch A default).
    // Country, nationality and permanent-residence lists here are hidden
    // chosen.js selects: staff pick in the widget first, engine fills after.
    countryOfBirth: [`${BEDS_RE} #IPQ_000000291`],
    nationality: [`${BEDS_RE} #IPQ_000000308`],
    // Currently living in the UK (hidden branch of the manual been-to-UK
    // answer), derived from the CRM current residence country (Brunel pattern).
    applyingFromWithinUk: [`${BEDS_RE} #IPQ_000000311`],
    // Any-country visa-refusal question: the LSBU any-visa-refusal derivation
    // (Yes only from a refusal flag/record, No never written) matches this
    // exact wording; the UK-only derivation would stay blank for non-UK
    // refusals this question also asks about.
    anyVisaRefusal: [`${BEDS_RE} #IPQ_000000346`],
    // Passport data fills only under the valid-passport evidence gate below
    // (passportGateKeys, LSBU/Bradford pattern). There is no passport country
    // of issue control on this form.
    passportNumber: [`${BEDS_RE} #IPQ_000000105`],
    institutionName: [`${BEDS_QU} #IPQ_000000219`],
    major: [`${BEDS_QU} #IPQ_000000174`],
    // Category answers (categoryAnswers below). Subject is a free-text box here,
    // so the CRM major fills it directly; the qualification list falls back to
    // Other, revealing the qualification-name box (#IPQ_000000164) the CRM
    // degree fills, and the grade list falls back to Other, revealing the
    // grade box (#IPQ_000000204) the CRM grade fills.
    qualificationCategory: [`${BEDS_QU} #IPQ_000000154`],
    degree: [`${BEDS_QU} #IPQ_000000164`],
    gradeCategory: [`${BEDS_QU} #IPQ_000000194`],
    grade: [`${BEDS_QU} #IPQ_000000204`],
    qualificationCompleted: [`${BEDS_QU} #IPQ_000000134`],
    englishTestType: [`${BEDS_QU} #IPQ_000000466`],
    // English component/total scores, one select set per exam branch (live-verified
    // 2026-12-18: selecting a test in #IPQ_000000466 reveals only that branch and
    // rebuilds its score lists — IELTS bands + B2, Pearson/TOEFL 100-point lists,
    // TELA bands without B2; NECO reveals no score branch). Only the revealed
    // branch is fillable, and testBodyGate below proves it is the copied test.
    // Order per key: IELTS, Pearson, TELA (UoB), TOEFL.
    overallScore: [`${BEDS_QU} #IPQ_000000472`, `${BEDS_QU} #IPQ_000000479`, `${BEDS_QU} #IPQ_000000485`, `${BEDS_QU} #IPQ_000000491`],
    listeningScore: [`${BEDS_QU} #IPQ_000000468`, `${BEDS_QU} #IPQ_000000475`, `${BEDS_QU} #IPQ_000000481`, `${BEDS_QU} #IPQ_000000487`],
    writingScore: [`${BEDS_QU} #IPQ_000000469`, `${BEDS_QU} #IPQ_000000476`, `${BEDS_QU} #IPQ_000000482`, `${BEDS_QU} #IPQ_000000488`],
    readingScore: [`${BEDS_QU} #IPQ_000000470`, `${BEDS_QU} #IPQ_000000477`, `${BEDS_QU} #IPQ_000000483`, `${BEDS_QU} #IPQ_000000489`],
    speakingScore: [`${BEDS_QU} #IPQ_000000471`, `${BEDS_QU} #IPQ_000000478`, `${BEDS_QU} #IPQ_000000484`, `${BEDS_QU} #IPQ_000000490`],
    cvCurrentEmployer: [`${BEDS_EX} #IPQ_000000020`],
    cvCurrentJobTitle: [`${BEDS_EX} #IPQ_000000023`],
    personalStatement: [`${BEDS_PS} #IPQ_000000124`],
    referenceEmail: [`${BEDS_RF} #IPQ_0000001RE`],
    ethnicity: [`${BEDS_AD} #IPQ_000000623`],
    // Funding source only. Only self-funded CRM values name one option here.
    funding: [`${BEDS_FD} #IPQ_000000283`],
    // Qualification blocks 2-10 and past-employment sections 2-4 under
    // suffixed CRM keys (multi-record round, tables above). Block 1 keeps
    // its plain keys, so the popup stepper no longer re-aims block 1 at a
    // later record on a page carrying these mappings.
    ...BEDS_SUFFIXED_OVERRIDES,
  },
  valueMaps: {
    funding: {
      "self funded": ["Private finance"],
      "self funding": ["Private finance"],
    },
  },
  passportGateKeys: ["passportNumber", "passportIssueDate", "passportExpiryDate"],
  // Funding and every English score select take only an exact label match: a
  // score with no exact option on the revealed branch (e.g. a Pearson total the
  // IELTS-style list does not carry) stays blank for staff, never a fuzzy pick.
  exactOnlySelects: [
    `${BEDS_FD} #IPQ_000000283`,
    `${BEDS_QU} #IPQ_000000468`, `${BEDS_QU} #IPQ_000000469`, `${BEDS_QU} #IPQ_000000470`, `${BEDS_QU} #IPQ_000000471`, `${BEDS_QU} #IPQ_000000472`,
    `${BEDS_QU} #IPQ_000000475`, `${BEDS_QU} #IPQ_000000476`, `${BEDS_QU} #IPQ_000000477`, `${BEDS_QU} #IPQ_000000478`, `${BEDS_QU} #IPQ_000000479`,
    `${BEDS_QU} #IPQ_000000481`, `${BEDS_QU} #IPQ_000000482`, `${BEDS_QU} #IPQ_000000483`, `${BEDS_QU} #IPQ_000000484`, `${BEDS_QU} #IPQ_000000485`,
    `${BEDS_QU} #IPQ_000000487`, `${BEDS_QU} #IPQ_000000488`, `${BEDS_QU} #IPQ_000000489`, `${BEDS_QU} #IPQ_000000490`, `${BEDS_QU} #IPQ_000000491`,
  ],
  // Experience block 1 must never mix records (Bradford/Keele pattern): once the
  // block holds a value the copied record does not match, employer, job title
  // and both split work dates stay manual whole.
  recordGroups: [
    {
      selectors: {
        cvCurrentEmployer: `${BEDS_EX} #IPQ_000000020`,
        cvCurrentJobTitle: `${BEDS_EX} #IPQ_000000023`,
        cvWorkStartDate: {
          day: `${BEDS_EX} #SPLITDATE_D_IPQ_000000019`,
          month: `${BEDS_EX} #SPLITDATE_M_IPQ_000000019`,
          year: `${BEDS_EX} #SPLITDATE_Y_IPQ_000000019`,
        },
        cvWorkEndDate: {
          day: `${BEDS_EX} #SPLITDATE_D_IPQ_000000021`,
          month: `${BEDS_EX} #SPLITDATE_M_IPQ_000000021`,
          year: `${BEDS_EX} #SPLITDATE_Y_IPQ_000000021`,
        },
      },
    },
    // English scores/date must never mix sittings (Huddersfield pattern): the
    // testBodyGate proves only that the selected exam matches the copied test,
    // so a populated score/date from a different sitting of the same exam
    // blocks that exam's whole group. One group per exam branch (IELTS,
    // Pearson, TELA, TOEFL), each with its own split test-date group.
    ...[
      { scores: ["468", "469", "470", "471", "472"], dateId: "467" },
      { scores: ["475", "476", "477", "478", "479"], dateId: "474" },
      { scores: ["481", "482", "483", "484", "485"], dateId: "480" },
      { scores: ["487", "488", "489", "490", "491"], dateId: "486" },
    ].map((branch) => ({
      selectors: {
        listeningScore: `${BEDS_QU} #IPQ_000000${branch.scores[0]}`,
        writingScore: `${BEDS_QU} #IPQ_000000${branch.scores[1]}`,
        readingScore: `${BEDS_QU} #IPQ_000000${branch.scores[2]}`,
        speakingScore: `${BEDS_QU} #IPQ_000000${branch.scores[3]}`,
        overallScore: `${BEDS_QU} #IPQ_000000${branch.scores[4]}`,
        testDate: {
          day: `${BEDS_QU} #SPLITDATE_D_IPQ_000000${branch.dateId}`,
          month: `${BEDS_QU} #SPLITDATE_M_IPQ_000000${branch.dateId}`,
          year: `${BEDS_QU} #SPLITDATE_Y_IPQ_000000${branch.dateId}`,
        },
      },
    })),
    // One record group per suffixed qualification block (2-10) and per
    // past-employment section (2-4), keyed by that block's suffixed CRM keys.
    ...BEDS_SUFFIXED_RECORD_GROUPS,
  ],
  rebuiltBy: BEDS_REBUILT_BY,
  categoryAnswers: {
    qualificationCategory: {
      source: "degree",
      rules: [
        ["master of science|\\bm\\.?\\s?sc\\b", "Master's Degree - MA/MSc/MRes etc"],
        ["master of arts|\\bm\\.?\\s?a\\b", "Master's Degree - MA/MSc/MRes etc"],
        ["\\bmba\\b|master of business admin", "Master's Degree - MA/MSc/MRes etc"],
        ["bachelor of science|\\bb\\.?\\s?sc\\b", "Bachelor's degree BA/BSC"],
        ["bachelor of arts|\\bb\\.?\\s?a\\b", "Bachelor's degree BA/BSC"],
        ["bachelor of engineering|\\bb\\.?\\s?eng\\b", "Bachelor's degree BA/BSC"],
        // Explicit A-level wording only, including "Advanced Level" ("GCE
        // Advanced Level" matches); bare "GCE" also covers GCE O Level, which
        // must fall through to Other/free text, never "A Level (A2)".
        ["\\b(?:a[- ]?levels?|advanced level)\\b", "A Level (A2)"],
      ],
      fallback: "Other",
    },
    gradeCategory: { source: "grade", fallback: "Other" },
    // Leading exam token only (Bradford tightening): a name that merely
    // mentions an exam later must not classify as that exam.
    englishTestType: {
      source: "englishTestName",
      rules: [
        ["^\\s*ielts\\b", "IELTS"],
        ["^\\s*pearson\\b|^\\s*pte\\b", "Pearson PTE English Language Assessment"],
        ["^\\s*toefl\\b", "TOEFL iBT English Language Assessment"],
        ["^\\s*tela\\b|^\\s*university of bedfordshire english", "University of Bedfordshire English Language Assessment (TELAS)"],
      ],
    },
  },
  // Country lists are strict-gated, and birth country takes only an explicit
  // CRM value (derivedKeyExclusions, Batch A default). The 253-option home,
  // term-time and permanent-residence lists split the UK with no umbrella
  // option, so an umbrella CRM country stays manual there; the 266-option
  // birth-country list does carry an exact "United Kingdom" option.
  strictCountryOptions: true,
  derivedKeyExclusions: ["countryOfBirth"],
  allowedContainers: [BEDS_PD, BEDS_CD, BEDS_QU, BEDS_EX, BEDS_PS, BEDS_RE, BEDS_RF, BEDS_FD, BEDS_AD],
  // Country-agreement gates (Batch B review): the address lines/postcode boxes are
  // revealed by a staff pick in the hidden chosen country widget, and the engine
  // reads the backing select as empty while it is hidden. Each address block fills
  // only when that backing select's chosen country resolves to the copied address
  // country; a different staff-selected country (or no confirmable country) leaves
  // the block manual, so CRM address parts never land beside another country's pick.
  countryAgreementGates: [
    {
      countrySelector: `${BEDS_CD} #IPR_CODC`,
      countryKey: "permanentCountry",
      keys: ["permanentAddress", "permanentAddressLine2", "permanentAddressLine3", "permanentAddressLine4", "permanentPostcode"],
    },
    {
      countrySelector: `${BEDS_CD} #IPR_COD2`,
      countryKey: "countryName",
      keys: ["location", "addressLine2", "addressLine3", "addressLine4", "postcode"],
    },
  ],
  // Whole-group split-date conflict guard (opt-in, Bradford/Brunel pattern):
  // split defaults sit prefilled at rest on this form (date of birth, passport
  // issue), so a conflicting existing component skips the whole group.
  splitDateConflictGuard: true,
  // Each test-date group fills only while the page's selected test type is the
  // copied test (engine testBodyGate, also applied to split dates). The page
  // reveals only the selected test's own date group, and the gate proves the
  // copied test is that test.
  testBodyGate: {
    bodySelector: `${BEDS_QU} #IPQ_000000466`,
    keys: ["testDate", "overallScore", "listeningScore", "writingScore", "readingScore", "speakingScore"],
  },
  phoneKeepsDialPrefix: true,
  phoneKeepsUkPrefix: true,
  revealingKeys: BEDS_REVEALING_KEYS,
  extraSynonyms: {
    title: ["title"],
    givenName: ["given name/forename 1"],
    middleName: ["given name/forename 2"],
    familyName: ["last name/surname/family name"],
    previousName: ["previous last name/surname/family name(s)"],
    gender: ["gender"],
    countryOfBirth: ["country of birth"],
    nationality: ["nationality (as stated on your passport)"],
    location: ["address line 1"],
    postcode: ["postcode", "post/zip code"],
    countryName: ["country"],
    phone: ["telephone number", "mobile number"],
    email: ["email"],
    institutionName: ["school/ college/ university/ organisation at which achieved"],
    major: ["subject"],
    grade: ["grade"],
    qualificationCompleted: ["completed"],
    cvCurrentEmployer: ["employer name and address"],
    cvCurrentJobTitle: ["job title and main duties"],
    personalStatement: ["please type your personal statement in the box"],
    passportNumber: ["passport number"],
    funding: ["who is expected to pay your fees?"],
    referenceEmail: ["email address"],
  },
  // Split-date fill bypasses blockedControls (same pattern as Bradford), so
  // every split selector is panel-scoped and visible-only here.
  splitDates: [
    {
      key: "dateOfBirth",
      page: "SIW_YGSL",
      visibleOnly: true,
      day: `${BEDS_PD} #SPLITDATE_D_IPR_DOB`,
      month: `${BEDS_PD} #SPLITDATE_M_IPR_DOB`,
      year: `${BEDS_PD} #SPLITDATE_Y_IPR_DOB`,
    },
    {
      key: "passportIssueDate",
      page: "SIW_YGSL",
      visibleOnly: true,
      requiresValidPassport: true,
      day: `${BEDS_RE} #SPLITDATE_D_IPQ_000000104`,
      month: `${BEDS_RE} #SPLITDATE_M_IPQ_000000104`,
      year: `${BEDS_RE} #SPLITDATE_Y_IPQ_000000104`,
    },
    {
      key: "passportExpiryDate",
      page: "SIW_YGSL",
      visibleOnly: true,
      requiresValidPassport: true,
      day: `${BEDS_RE} #SPLITDATE_D_IPQ_000000103`,
      month: `${BEDS_RE} #SPLITDATE_M_IPQ_000000103`,
      year: `${BEDS_RE} #SPLITDATE_Y_IPQ_000000103`,
    },
    {
      key: "endDate",
      page: "SIW_YGSL",
      visibleOnly: true,
      month: `${BEDS_QU} #SPLITDATE_M_IPQ_000000144`,
      year: `${BEDS_QU} #SPLITDATE_Y_IPQ_000000144`,
    },
    {
      key: "testDate",
      page: "SIW_YGSL",
      visibleOnly: true,
      day: `${BEDS_QU} #SPLITDATE_D_IPQ_000000467`,
      month: `${BEDS_QU} #SPLITDATE_M_IPQ_000000467`,
      year: `${BEDS_QU} #SPLITDATE_Y_IPQ_000000467`,
    },
    {
      key: "testDate",
      page: "SIW_YGSL",
      visibleOnly: true,
      day: `${BEDS_QU} #SPLITDATE_D_IPQ_000000474`,
      month: `${BEDS_QU} #SPLITDATE_M_IPQ_000000474`,
      year: `${BEDS_QU} #SPLITDATE_Y_IPQ_000000474`,
    },
    {
      key: "testDate",
      page: "SIW_YGSL",
      visibleOnly: true,
      day: `${BEDS_QU} #SPLITDATE_D_IPQ_000000480`,
      month: `${BEDS_QU} #SPLITDATE_M_IPQ_000000480`,
      year: `${BEDS_QU} #SPLITDATE_Y_IPQ_000000480`,
    },
    {
      key: "testDate",
      page: "SIW_YGSL",
      visibleOnly: true,
      day: `${BEDS_QU} #SPLITDATE_D_IPQ_000000486`,
      month: `${BEDS_QU} #SPLITDATE_M_IPQ_000000486`,
      year: `${BEDS_QU} #SPLITDATE_Y_IPQ_000000486`,
    },
    {
      key: "cvWorkStartDate",
      page: "SIW_YGSL",
      visibleOnly: true,
      day: `${BEDS_EX} #SPLITDATE_D_IPQ_000000019`,
      month: `${BEDS_EX} #SPLITDATE_M_IPQ_000000019`,
      year: `${BEDS_EX} #SPLITDATE_Y_IPQ_000000019`,
    },
    {
      key: "cvWorkEndDate",
      page: "SIW_YGSL",
      visibleOnly: true,
      day: `${BEDS_EX} #SPLITDATE_D_IPQ_000000021`,
      month: `${BEDS_EX} #SPLITDATE_M_IPQ_000000021`,
      year: `${BEDS_EX} #SPLITDATE_Y_IPQ_000000021`,
    },
    // Suffixed split dates: qualification endDate2-10 (month/year) and
    // past-employment cvWorkStartDate2-4 / cvWorkEndDate2-4 (day/month/year),
    // panel-scoped and visible-only like block 1, under the portal's
    // whole-group split-date conflict guard.
    ...BEDS_SUFFIXED_SPLIT_DATES,
    // No graduationYear spec: the award year must not stand in for the
    // attendance end year on #SPLITDATE_Y_IPQ_000000144 (Batch A review).
  ],
  blockedControls: [
    // Auth (login page shares the matcher so these stay blocked there too)
    "#APP_UN",
    "#APP_PW",
    "#STU_UN",
    "#STU_PW",
    "#AGN_UN",
    "#AGN_PW",
    "#MUA_CODE",
    "#PASSWORD",
    "input[name='MUA_CODE.DUMMY.MENSYS.1']",
    "input[name='PASSWORD.DUMMY.MENSYS.1']",
    "input[type='password']",
    "input[type='submit']",
    "button[type='submit']",
    "input[type='button']",
    "input[type='file']",
    // Chosen filter/search boxes are widgets, not data boxes
    ".chosen-container input",
    // Personal: third given name has no CRM key
    "#IPR_FNM3",
    // Contact: postcode lookup buttons (staff run the lookup), term-time phone
    "#IPQ_000000079_BUTTON",
    "#IPQ_000000399_BUTTON",
    "#IPR_CAT1",
    // Residency: twin permanent-country select (single target is #IPR_CODC),
    // additional nationality, current-status branch and share code,
    // visa-required answer (no approved Bedfordshire derivation; the LSBU
    // No-only rule is LSBU-scoped) and the been-to-UK gate (no derivation:
    // previous study in the UK does not prove merely having been to the UK)
    "#IPQ_000000307",
    "#IPQ_000000456",
    "#IPQ_000000344",
    "#IPQ_000000393",
    "#IPQ_000000515",
    "#IPQ_000000298",
    "#SPLITDATE_D_IPQ_000000309",
    "#SPLITDATE_M_IPQ_000000309",
    "#SPLITDATE_Y_IPQ_000000309",
    // Residency branches manual whole: immigration-history entries 1-6, the
    // previous-study-in-the-UK blocks, visa-refusal entries and border-refusal
    // entries (multi-record evidence the single copied record cannot settle)
    "#multi-section-IPQ_000000313",
    "#multi-section-IPQ_000000541",
    "#multi-section-IPQ_000000592",
    "#multi-section-IPQ_000000609",
    // Identity documents are not the passport above
    "#IPQ_000000654",
    "#IPQ_000000655",
    // Qualifications blocks 2-10 are mapped under suffixed keys above (their
    // hidden metadata inputs stay blocked by the panel input block-all line
    // below, and their split selects by the panel select block-all line).
    // Exemption question, English-qualification branches and the past-two-years
    // test answer (a CRM test name does not settle the two-year window). The
    // per-exam score selects are mapped above under exactOnlySelects +
    // testBodyGate + per-branch recordGroups (live-verified 2026-12-18).
    "#IPQ_000000458",
    "#IPQ_000000460",
    "#IPQ_000000462",
    "#IPQ_000000407",
    "#IPQ_000000408",
    "#IPQ_000000465",
    // Split-date selects are split-date targets, never generic matches
    "#SPLITDATE_D_IPR_DOB",
    "#SPLITDATE_M_IPR_DOB",
    "#SPLITDATE_Y_IPR_DOB",
    "#SPLITDATE_M_IPQ_000000144",
    "#SPLITDATE_Y_IPQ_000000144",
    "#SPLITDATE_D_IPQ_000000467",
    "#SPLITDATE_M_IPQ_000000467",
    "#SPLITDATE_Y_IPQ_000000467",
    "#SPLITDATE_D_IPQ_000000474",
    "#SPLITDATE_M_IPQ_000000474",
    "#SPLITDATE_Y_IPQ_000000474",
    "#SPLITDATE_D_IPQ_000000480",
    "#SPLITDATE_M_IPQ_000000480",
    "#SPLITDATE_Y_IPQ_000000480",
    "#SPLITDATE_D_IPQ_000000486",
    "#SPLITDATE_M_IPQ_000000486",
    "#SPLITDATE_Y_IPQ_000000486",
    "#SPLITDATE_D_IPQ_000000019",
    "#SPLITDATE_M_IPQ_000000019",
    "#SPLITDATE_Y_IPQ_000000019",
    "#SPLITDATE_D_IPQ_000000021",
    "#SPLITDATE_M_IPQ_000000021",
    "#SPLITDATE_Y_IPQ_000000021",
    "#SPLITDATE_D_IPQ_000000104",
    "#SPLITDATE_M_IPQ_000000104",
    "#SPLITDATE_Y_IPQ_000000104",
    "#SPLITDATE_D_IPQ_000000103",
    "#SPLITDATE_M_IPQ_000000103",
    "#SPLITDATE_Y_IPQ_000000103",
    // Experience extras and the entry-on-experience answer. Past-role
    // sections 2-4 are mapped under suffixed keys above; their Full/Part-time
    // selects (119/120/121) have no CRM key and stay manual like block 1's.
    "#IPQ_000000024",
    "#IPQ_000000119",
    "#IPQ_000000120",
    "#IPQ_000000121",
    "#IPQ_000000302",
    // Personal Statement upload-mode answer stays manual (staff first)
    "#IPQ_000000125",
    // Referees: type, referee title (not the applicant title), split name,
    // position, institution and the contact-permission consent stay manual;
    // only the email has a single CRM source (Keele pattern)
    "#IPQ_000000267",
    "#IPQ_000000266",
    "#IPQ_000000261",
    "#IPQ_000000265",
    "#IPQ_000000264",
    "#IPQ_000000262",
    "#IPQ_000000388",
    // Funding extras without a CRM key
    "#IPQ_000000048",
    "#IPQ_000000394",
    "#IPQ_000000395",
    "#IPQ_000000386",
    "#IPQ_000000387",
    // Additional Information: sensitive and contextual answers (disability and
    // its checkboxes, estranged/carer/armed-forces/free-school-meals/care
    // questions, previous-student and employed-by-Bedfordshire branches,
    // convictions, partner institutes) stay manual; only ethnicity maps
    "#IPQ_000000355",
    "#IPQ_000000356",
    "#IPQ_000000357",
    "#IPQ_000000358",
    "#IPQ_000000359",
    "#IPQ_000000360",
    "#IPQ_000000361",
    "#IPQ_000000513",
    "#IPQ_000000362",
    "[id^='IPQ_000000365-']",
    "#IPQ_000000624",
    "#IPQ_000000366",
    "#IPQ_000000367",
    "#IPQ_000000368",
    "#IPQ_000000369",
    "#IPQ_000000409",
    "#IPQ_000000626",
    // Panels outside allowedContainers stay manual whole (enumerated too)
    "#page-X000009",
    "#IPQ_000000050",
    "#IPQ_000000005",
    "#IPQ_000000009",
    "#IPQ_000000007",
    "#IPQ_000000008",
    "#page-X000014",
    "#IPQ_000000383",
    "#IPQ_000000627",
    "#IPQ_000000501",
    "#page-X000018",
    "#page-X000016",
    "#IPQ_000000621",
    "#page-X000008",
    "#IPQ_000000492",
    // Block-all inside the allowed panels, one line per panel (Bradford
    // pattern): a reused mapped id in another allowed panel matches that
    // panel's line and stays manual. Split selectors are panel-scoped
    // instead, because split-date fill bypasses this list by design.
    `${BEDS_PD} input:not(#IPR_FNM1):not(#IPR_FNM2):not(#IPR_SURN):not(#IPQ_000000123):not(#IPR_FUSD)`,
    `${BEDS_PD} select:not(#IPR_TITL):not(#IPR_GEND)`,
    `${BEDS_PD} textarea`,
    `${BEDS_CD} input:not(#IPR_HAD1):not(#IPR_HAD2):not(#IPR_HAD3):not(#IPR_HAD4):not(#IPQ_000000391):not(#IPQ_000000079):not(#IPR_CAD1):not(#IPR_CAD2):not(#IPR_CAD3):not(#IPR_CAD4):not(#IPQ_000000400):not(#IPQ_000000399):not(#IPR_HTEL):not(#IPR_HAT3):not(#IPR_HAEM)`,
    `${BEDS_CD} select:not(#IPR_CODC):not(#IPR_COD2):not(#IPQ_000000017)`,
    `${BEDS_CD} textarea`,
    `${BEDS_QU} input${BEDS_QU_INPUT_EXCEPTIONS}`,
    `${BEDS_QU} select${BEDS_QU_SELECT_EXCEPTIONS}:not(#IPQ_000000466):not(#IPQ_000000468):not(#IPQ_000000469):not(#IPQ_000000470):not(#IPQ_000000471):not(#IPQ_000000472):not(#IPQ_000000475):not(#IPQ_000000476):not(#IPQ_000000477):not(#IPQ_000000478):not(#IPQ_000000479):not(#IPQ_000000481):not(#IPQ_000000482):not(#IPQ_000000483):not(#IPQ_000000484):not(#IPQ_000000485):not(#IPQ_000000487):not(#IPQ_000000488):not(#IPQ_000000489):not(#IPQ_000000490):not(#IPQ_000000491)`,
    `${BEDS_QU} textarea`,
    `${BEDS_EX} input`,
    `${BEDS_EX} select`,
    `${BEDS_EX} textarea${BEDS_EX_TEXTAREA_EXCEPTIONS}`,
    `${BEDS_PS} input`,
    `${BEDS_PS} select`,
    `${BEDS_PS} textarea:not(#IPQ_000000124)`,
    `${BEDS_RE} input:not(#IPQ_000000105)`,
    `${BEDS_RE} select:not(#IPQ_000000291):not(#IPQ_000000308):not(#IPQ_000000311):not(#IPQ_000000346)`,
    `${BEDS_RE} textarea`,
    `${BEDS_RF} input:not(#IPQ_0000001RE)`,
    `${BEDS_RF} select`,
    `${BEDS_RF} textarea`,
    `${BEDS_FD} input`,
    `${BEDS_FD} select:not(#IPQ_000000283)`,
    `${BEDS_FD} textarea`,
    `${BEDS_AD} input`,
    `${BEDS_AD} select:not(#IPQ_000000623)`,
    `${BEDS_AD} textarea`,
  ],
};
const index = globalThis.SAMS_PORTALS.findIndex((portal) => portal.id === config.id);
if (index === -1) globalThis.SAMS_PORTALS.push(config);
else globalThis.SAMS_PORTALS[index] = config;
}
