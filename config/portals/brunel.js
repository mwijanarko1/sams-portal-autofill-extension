{
globalThis.SAMS_PORTALS = globalThis.SAMS_PORTALS || [];
// Panel containers load as #TAB-MAIN-<code> (PD About You, PI Previous Study, FD Fee
// Status, QU Qualifications, PS Statements, EX Employment, SU Disclose and Submit,
// RF References, AS Checklist; live-verified 2026-12-18). Every mapped selector below
// is scoped to its inventoried panel, and the engine's allowedContainers guard refuses
// any control outside these seven panels, so the Declaration panel (SU) and the
// Checklist panel (AS) stay manual whole even if they were to reuse a mapped id.
// References (RF) was empty on the 2026-12-18 walk and showed six first-referee
// controls on a later draft (read-only inventory, 2026-12-28). Only referee name,
// email and telephone have a CRM source. The second referee block was hidden and
// blank on that draft: its exact ids are mapped, and the scanner writes a control
// only while it is visible.
const BRUNEL_PD = "#TAB-MAIN-PD";
const BRUNEL_PI = "#TAB-MAIN-PI";
const BRUNEL_FD = "#TAB-MAIN-FD";
const BRUNEL_QU = "#TAB-MAIN-QU";
const BRUNEL_PS = "#TAB-MAIN-PS";
const BRUNEL_EX = "#TAB-MAIN-EX";
const BRUNEL_RF = "#TAB-MAIN-RF";
const config = {
  id: "brunel",
  name: "Brunel University London",
  origins: ["https://evision.brunel.ac.uk"],
  pageMatchers: [
    "siw_ipp_lgn.login",
    "SIW_IPP_USR",
    "SIW_IPP_IPR",
  ],
  // Exact ids from live inventory 2026-12-17 on evision.brunel.ac.uk (all seven tabs),
  // re-walked live 2026-12-18 with panel codes and hidden branches (PI immigration and
  // previous-UK-study branches, FD EEA/funding branches, QU English branch and blocks
  // 1-5 in the DOM). Policy (full-coverage rule, 2026-12-18): every portal control with
  // a matching CRM source is mapped; a mapped control fills only when the source settles
  // the answer (evidence/exact/conflict gates stay), and stays blank otherwise.
  selectorOverrides: {
    title: [`${BRUNEL_PD} #IPR_TITL`],
    givenName: [`${BRUNEL_PD} #IPR_FNM1`],
    middleName: [`${BRUNEL_PD} #IPR_FNM2`],
    familyName: [`${BRUNEL_PD} #IPR_SURN`],
    // Currently living in the UK, from the CRM current residence country (Approved Rules).
    applyingFromWithinUk: [`${BRUNEL_PD} #OA_RESUK`],
    // Permanent Home Address (five lines on this portal; the engine derives lines 2-4
    // from the comma-joined CRM street line, line 5 has no CRM key and stays manual).
    permanentAddress: [`${BRUNEL_PD} #IPR_HAD1`],
    permanentAddressLine2: [`${BRUNEL_PD} #IPR_HAD2`],
    permanentAddressLine3: [`${BRUNEL_PD} #IPR_HAD3`],
    permanentAddressLine4: [`${BRUNEL_PD} #IPR_HAD4`],
    permanentPostcode: [`${BRUNEL_PD} #IPR_HAPC`],
    // #IPR_CODC (272 options, carries the United Kingdom umbrella) fills; the Fee-tab
    // twin #IPQ_OA_CODRES (264 options, splits the UK and has no umbrella) takes only an
    // exact constituent match through the strict picker (live follow-up 2026-12-17).
    permanentCountry: [`${BRUNEL_PD} #IPR_CODC`, `${BRUNEL_FD} #IPQ_OA_CODRES`],
    // Contact Address takes the CRM present address. Neither address falls back to the other.
    location: [`${BRUNEL_PD} #IPR_CAD1`],
    addressLine2: [`${BRUNEL_PD} #IPR_CAD2`],
    addressLine3: [`${BRUNEL_PD} #IPR_CAD3`],
    addressLine4: [`${BRUNEL_PD} #IPR_CAD4`],
    postcode: [`${BRUNEL_PD} #IPR_CAPC`],
    countryName: [`${BRUNEL_PD} #IPR_COD2`],
    phone: [`${BRUNEL_PD} #IPR_HAT3`, `${BRUNEL_PD} #IPR_HTEL`],
    // Home email only; the correspondence email has no separate CRM source (Manchester pattern).
    email: [`${BRUNEL_PD} #IPR_HAEM`],
    // Previous Study immigration branch (revealed in the PI panel; full-coverage rule
    // 2026-12-18). Each derivation answers only what the CRM record settles:
    // - holdsUkOrIrishPassport answers under this portal's passportPillRequiresEvidence
    //   flag: an explicit CRM "no passport" answers No (never Yes), and Yes needs UK
    //   nationality plus passport possession evidence (a passport number or a Yes flag).
    //   Citizenship alone never answers, and an Irish-national case stays blank (no
    //   engine derivation joins Irish nationality to possession evidence; see the map).
    // - ukVisaRefusal answers Yes only for a UK-specific refusal record and No only for
    //   an explicit no-refusal history (the Bangor rule); everything else stays blank.
    // - previousUkStudy answers Yes only when the structured previous-study destination
    //   resolves to the United Kingdom (the LSBU rule); the institution and course-title
    //   boxes beside it fill only under that same condition (controlGates below).
    holdsUkOrIrishPassport: [`${BRUNEL_PI} #OA_PPT`],
    ukVisaRefusal: [`${BRUNEL_PI} #OA_VISAREF`],
    everHeldUkVisa: [`${BRUNEL_PI} #OA_VISA`],
    previousUkStudy: [`${BRUNEL_PI} #OA_UKSTUDY`],
    previousInstitution: [`${BRUNEL_PI} #OA_INSNAM1`],
    previousSubject: [`${BRUNEL_PI} #OA_CRSNAM1`],
    // Previous-study rows 2-5 (round 2, 2026-12-18): the same institution/course
    // boxes with suffixed CRM keys, gated below by the same UK-destination
    // condition as row 1. Level and split dates stay manual (no CRM source).
    previousInstitution2: [`${BRUNEL_PI} #OA_INSNAM2`],
    previousSubject2: [`${BRUNEL_PI} #OA_CRSNAM2`],
    previousInstitution3: [`${BRUNEL_PI} #OA_INSNAM3`],
    previousSubject3: [`${BRUNEL_PI} #OA_CRSNAM3`],
    previousInstitution4: [`${BRUNEL_PI} #OA_INSNAM4`],
    previousSubject4: [`${BRUNEL_PI} #OA_CRSNAM4`],
    previousInstitution5: [`${BRUNEL_PI} #OA_INSNAM5`],
    previousSubject5: [`${BRUNEL_PI} #OA_CRSNAM5`],
    // Fee Status tab: nationality is a demonym list (Afghan, Albanian, ...), resolved
    // by the strict country picker below.
    nationality: [`${BRUNEL_FD} #IPQ_OA_NAT`],
    // Explicit CRM birth country only, through the strict country picker below; the
    // nationality fallback is not approved for Brunel (Batch A review 2026-12-17).
    countryOfBirth: [`${BRUNEL_FD} #IPQ_OA_COB`],
    // "Will you be applying for a UK student visa?" answers No only for a UK national
    // (the LSBU derivation); every other case stays blank for staff.
    requiresUkVisa: [`${BRUNEL_FD} #OA_UKVISA`],
    // Who will pay your tuition fees? Only self-funded CRM values name one option here.
    funding: [`${BRUNEL_FD} #OA_FINSUP1`],
    institutionName: [`${BRUNEL_QU} #IPQ_OA_QUINS1`],
    // One combined award box: the engine builds it from the CRM degree and subject.
    qualificationTitle: [`${BRUNEL_QU} #IPQ_OA_QDESC1`],
    grade: [`${BRUNEL_QU} #IPQ_OA_QGRDN1`],
    // Qualification blocks 2-5 (round 2, 2026-12-18): suffixed CRM keys;
    // qualificationTitle<n> derives from degree<n>+major<n> in the engine.
    // Level (#IPQ_OA_QTYP<n>) and years (#IPQ_OA_QLEN<n>) stay manual.
    institutionName2: [`${BRUNEL_QU} #IPQ_OA_QUINS2`],
    qualificationTitle2: [`${BRUNEL_QU} #IPQ_OA_QDESC2`],
    grade2: [`${BRUNEL_QU} #IPQ_OA_QGRDN2`],
    institutionName3: [`${BRUNEL_QU} #IPQ_OA_QUINS3`],
    qualificationTitle3: [`${BRUNEL_QU} #IPQ_OA_QDESC3`],
    grade3: [`${BRUNEL_QU} #IPQ_OA_QGRDN3`],
    institutionName4: [`${BRUNEL_QU} #IPQ_OA_QUINS4`],
    qualificationTitle4: [`${BRUNEL_QU} #IPQ_OA_QDESC4`],
    grade4: [`${BRUNEL_QU} #IPQ_OA_QGRDN4`],
    institutionName5: [`${BRUNEL_QU} #IPQ_OA_QUINS5`],
    qualificationTitle5: [`${BRUNEL_QU} #IPQ_OA_QDESC5`],
    grade5: [`${BRUNEL_QU} #IPQ_OA_QGRDN5`],
    // English branch of the Qualifications panel. Staff first answer the
    // within-the-last-2-years question (#OA_ENGCOMP, manual: no derivation settles
    // that window); the branch it reveals then fills from the CRM test record under
    // the testBodyGate below. The three component sets (IELTS/PTE/TOEFL selects) are
    // mutually exclusive on the page, so only the shown set is fillable, and each
    // takes an exact option only (exactOnlySelects).
    englishTestType: [`${BRUNEL_QU} #OA_ENGTYPE`],
    otherEnglishLanguageExperience: [`${BRUNEL_QU} #IPQ_OA_ENGOTH`],
    overallScore: [`${BRUNEL_QU} #IPQ_OA_ENGGRADE`],
    listeningScore: [`${BRUNEL_QU} #OA_IELTSLIST`, `${BRUNEL_QU} #OA_PTELIST`, `${BRUNEL_QU} #OA_TOEFLLIST`],
    readingScore: [`${BRUNEL_QU} #OA_IELTSREAD`, `${BRUNEL_QU} #OA_PTEREAD`, `${BRUNEL_QU} #OA_TOEFLREAD`],
    writingScore: [`${BRUNEL_QU} #OA_IELTSWRIT`, `${BRUNEL_QU} #OA_PTEWRIT`, `${BRUNEL_QU} #OA_TOEFLWRIT`],
    speakingScore: [`${BRUNEL_QU} #OA_IELTSSPEA`, `${BRUNEL_QU} #OA_PTESPEA`, `${BRUNEL_QU} #OA_TOEFLSPEA`],
    cvCurrentJobTitle: [`${BRUNEL_EX} #OA_EMTTL1`],
    cvCurrentEmployer: [`${BRUNEL_EX} #OA_EMORG1`],
    // Employment blocks 2-3 (round 2, 2026-12-18): suffixed CRM keys. The
    // full/part-time id #OA_QMOA1 is reused by every block and stays manual.
    cvCurrentJobTitle2: [`${BRUNEL_EX} #OA_EMTTL2`],
    cvCurrentEmployer2: [`${BRUNEL_EX} #OA_EMORG2`],
    cvCurrentJobTitle3: [`${BRUNEL_EX} #OA_EMTTL3`],
    cvCurrentEmployer3: [`${BRUNEL_EX} #OA_EMORG3`],
    // References: the single-box name, email and telephone only. Job title,
    // organisation and relationship have no CRM source and stay manual.
    // Referee 1 takes the plain keys and referee 2 the suffixed keys, so the
    // second record never moves into the first block while its own is hidden.
    referenceName: [`${BRUNEL_RF} #IPQ_OA_REF1NME`],
    referenceEmail: [`${BRUNEL_RF} #IPQ_REF_EMAIL1`],
    referencePhone: [`${BRUNEL_RF} #IPQ_REF_TEL1`],
    referenceName2: [`${BRUNEL_RF} #IPQ_OA_REF2NME`],
    referenceEmail2: [`${BRUNEL_RF} #IPQ_REF_EMAIL2`],
    referencePhone2: [`${BRUNEL_RF} #IPQ_REF_TEL2`],
  },
  valueMaps: {
    funding: {
      "self funded": ["Myself"],
      "self funding": ["Myself"],
    },
  },
  categoryAnswers: {
    // Leading exam token only (Bradford lesson): a name that merely mentions IELTS
    // later must not classify as IELTS. Anything else takes Other, whose name box
    // then takes the CRM test name (otherEnglishLanguageExperience derivation).
    englishTestType: {
      source: "englishTestName",
      rules: [
        ["^\\s*ielts\\b", "IELTS - International English Language Testing System"],
        ["^\\s*(pte|pearson)\\b", "PELT - Pearsons English Language Test"],
        ["^\\s*toefl\\b", "TOEFL - Test of English as a Foreign Language"],
      ],
      fallback: "Other English Language Test",
    },
  },
  // Country lists are strict-gated, and birth country takes only an explicit CRM
  // value: the nationality->birth-country derivation is excluded for this portal
  // (derivedKeyExclusions, Batch A review 2026-12-17).
  strictCountryOptions: true,
  derivedKeyExclusions: ["countryOfBirth"],
  // The UK/Irish passport answer needs possession evidence: with this flag the
  // holdsUkOrIrishPassport derivation answers No only for an explicit CRM "no passport"
  // and Yes only for a UK national with passport evidence; everything else is blank.
  passportPillRequiresEvidence: true,
  // The English date, overall score, component scores and Other-test name fill only
  // while the test type selected on the page matches the copied test (testBodyGate,
  // also applied to the split test date).
  testBodyGate: {
    bodySelector: `${BRUNEL_QU} #OA_ENGTYPE`,
    keys: ["testDate", "overallScore", "listeningScore", "readingScore", "writingScore", "speakingScore", "otherEnglishLanguageExperience"],
  },
  // Component score selects take only an exact option (a half-band the list does not
  // carry must never round to the nearest listed score).
  exactOnlySelects: [
    `${BRUNEL_QU} #OA_IELTSLIST`, `${BRUNEL_QU} #OA_IELTSREAD`, `${BRUNEL_QU} #OA_IELTSWRIT`, `${BRUNEL_QU} #OA_IELTSSPEA`,
    `${BRUNEL_QU} #OA_PTELIST`, `${BRUNEL_QU} #OA_PTEREAD`, `${BRUNEL_QU} #OA_PTEWRIT`, `${BRUNEL_QU} #OA_PTESPEA`,
    `${BRUNEL_QU} #OA_TOEFLLIST`, `${BRUNEL_QU} #OA_TOEFLREAD`, `${BRUNEL_QU} #OA_TOEFLWRIT`, `${BRUNEL_QU} #OA_TOEFLSPEA`,
  ],
  // The previous-UK-study institution and course title fill only when the structured
  // previous-study destination is the United Kingdom (the same condition that answers
  // the previousUkStudy radio above them). The UK-refusal answer fills only when the
  // copied refusal record's type is known and not a visitor visa (this question
  // excludes visitor visas; unknown type stays manual).
  controlGates: [
    { selector: `${BRUNEL_PI} #OA_INSNAM1`, condition: "previousStudyInUk" },
    { selector: `${BRUNEL_PI} #OA_CRSNAM1`, condition: "previousStudyInUk" },
    { selector: `${BRUNEL_PI} #OA_VISAREF`, condition: "refusalTypeEligible" },
    // Rows 2-5 carry the same UK-destination gate as row 1 (the engine
    // condition reads the record-1 previousStudyDestination for every row;
    // see the map's ENGINE-BLOCKER spec for a suffix-aware gate).
    { selector: `${BRUNEL_PI} #OA_INSNAM2`, condition: "previousStudyInUk", dateKey: "previousStudyDestination2" },
    { selector: `${BRUNEL_PI} #OA_CRSNAM2`, condition: "previousStudyInUk", dateKey: "previousStudyDestination2" },
    { selector: `${BRUNEL_PI} #OA_INSNAM3`, condition: "previousStudyInUk", dateKey: "previousStudyDestination3" },
    { selector: `${BRUNEL_PI} #OA_CRSNAM3`, condition: "previousStudyInUk", dateKey: "previousStudyDestination3" },
    { selector: `${BRUNEL_PI} #OA_INSNAM4`, condition: "previousStudyInUk", dateKey: "previousStudyDestination4" },
    { selector: `${BRUNEL_PI} #OA_CRSNAM4`, condition: "previousStudyInUk", dateKey: "previousStudyDestination4" },
    { selector: `${BRUNEL_PI} #OA_INSNAM5`, condition: "previousStudyInUk", dateKey: "previousStudyDestination5" },
    { selector: `${BRUNEL_PI} #OA_CRSNAM5`, condition: "previousStudyInUk", dateKey: "previousStudyDestination5" },
  ],
  // Answers that reveal more controls: the engine rescans once after filling one of
  // these, so a branch revealed by the fill itself completes in the same action.
  // Suffixed blocks (round 2) carry per-block record guards: an existing
  // value in the block that disagrees with the copied suffixed record (or
  // holds a value the copied record lacks) leaves that block manual whole,
  // so no title, grade or date joins another record's block.
  recordGroups: [
    {
      selectors: {
        institutionName2: `${BRUNEL_QU} #IPQ_OA_QUINS2`,
        qualificationTitle2: `${BRUNEL_QU} #IPQ_OA_QDESC2`,
        grade2: `${BRUNEL_QU} #IPQ_OA_QGRDN2`,
        startDate2: { day: `${BRUNEL_QU} #IPQ_OA_QBEGD2_DAY`, month: `${BRUNEL_QU} #IPQ_OA_QBEGD2_MONTH`, year: `${BRUNEL_QU} #IPQ_OA_QBEGD2_YEAR` },
        endDate2: { day: `${BRUNEL_QU} #IPQ_OA_QENDD2_DAY`, month: `${BRUNEL_QU} #IPQ_OA_QENDD2_MONTH`, year: `${BRUNEL_QU} #IPQ_OA_QENDD2_YEAR` },
      },
    },
    {
      selectors: {
        institutionName3: `${BRUNEL_QU} #IPQ_OA_QUINS3`,
        qualificationTitle3: `${BRUNEL_QU} #IPQ_OA_QDESC3`,
        grade3: `${BRUNEL_QU} #IPQ_OA_QGRDN3`,
        startDate3: { day: `${BRUNEL_QU} #IPQ_OA_QBEGD3_DAY`, month: `${BRUNEL_QU} #IPQ_OA_QBEGD3_MONTH`, year: `${BRUNEL_QU} #IPQ_OA_QBEGD3_YEAR` },
        endDate3: { day: `${BRUNEL_QU} #IPQ_OA_QENDD3_DAY`, month: `${BRUNEL_QU} #IPQ_OA_QENDD3_MONTH`, year: `${BRUNEL_QU} #IPQ_OA_QENDD3_YEAR` },
      },
    },
    {
      selectors: {
        institutionName4: `${BRUNEL_QU} #IPQ_OA_QUINS4`,
        qualificationTitle4: `${BRUNEL_QU} #IPQ_OA_QDESC4`,
        grade4: `${BRUNEL_QU} #IPQ_OA_QGRDN4`,
        startDate4: { day: `${BRUNEL_QU} #IPQ_OA_QBEGD4_DAY`, month: `${BRUNEL_QU} #IPQ_OA_QBEGD4_MONTH`, year: `${BRUNEL_QU} #IPQ_OA_QBEGD4_YEAR` },
        endDate4: { day: `${BRUNEL_QU} #IPQ_OA_QENDD4_DAY`, month: `${BRUNEL_QU} #IPQ_OA_QENDD4_MONTH`, year: `${BRUNEL_QU} #IPQ_OA_QENDD4_YEAR` },
      },
    },
    {
      selectors: {
        institutionName5: `${BRUNEL_QU} #IPQ_OA_QUINS5`,
        qualificationTitle5: `${BRUNEL_QU} #IPQ_OA_QDESC5`,
        grade5: `${BRUNEL_QU} #IPQ_OA_QGRDN5`,
        startDate5: { day: `${BRUNEL_QU} #IPQ_OA_QBEGD5_DAY`, month: `${BRUNEL_QU} #IPQ_OA_QBEGD5_MONTH`, year: `${BRUNEL_QU} #IPQ_OA_QBEGD5_YEAR` },
        endDate5: { day: `${BRUNEL_QU} #IPQ_OA_QENDD5_DAY`, month: `${BRUNEL_QU} #IPQ_OA_QENDD5_MONTH`, year: `${BRUNEL_QU} #IPQ_OA_QENDD5_YEAR` },
      },
    },
    {
      selectors: {
        cvCurrentEmployer2: `${BRUNEL_EX} #OA_EMORG2`,
        cvCurrentJobTitle2: `${BRUNEL_EX} #OA_EMTTL2`,
        cvWorkStartDate2: { day: `${BRUNEL_EX} #IPQ_OA_EMBEG2_DAY`, month: `${BRUNEL_EX} #IPQ_OA_EMBEG2_MONTH`, year: `${BRUNEL_EX} #IPQ_OA_EMBEG2_YEAR` },
        cvWorkEndDate2: { day: `${BRUNEL_EX} #IPQ_OA_EMEND2_DAY`, month: `${BRUNEL_EX} #IPQ_OA_EMEND2_MONTH`, year: `${BRUNEL_EX} #IPQ_OA_EMEND2_YEAR` },
      },
    },
    {
      selectors: {
        cvCurrentEmployer3: `${BRUNEL_EX} #OA_EMORG3`,
        cvCurrentJobTitle3: `${BRUNEL_EX} #OA_EMTTL3`,
        cvWorkStartDate3: { day: `${BRUNEL_EX} #IPQ_OA_EMBEG3_DAY`, month: `${BRUNEL_EX} #IPQ_OA_EMBEG3_MONTH`, year: `${BRUNEL_EX} #IPQ_OA_EMBEG3_YEAR` },
        cvWorkEndDate3: { day: `${BRUNEL_EX} #IPQ_OA_EMEND3_DAY`, month: `${BRUNEL_EX} #IPQ_OA_EMEND3_MONTH`, year: `${BRUNEL_EX} #IPQ_OA_EMEND3_YEAR` },
      },
    },
    {
      selectors: {
        previousInstitution2: `${BRUNEL_PI} #OA_INSNAM2`,
        previousSubject2: `${BRUNEL_PI} #OA_CRSNAM2`,
      },
    },
    {
      selectors: {
        previousInstitution3: `${BRUNEL_PI} #OA_INSNAM3`,
        previousSubject3: `${BRUNEL_PI} #OA_CRSNAM3`,
      },
    },
    {
      selectors: {
        previousInstitution4: `${BRUNEL_PI} #OA_INSNAM4`,
        previousSubject4: `${BRUNEL_PI} #OA_CRSNAM4`,
      },
    },
    {
      selectors: {
        previousInstitution5: `${BRUNEL_PI} #OA_INSNAM5`,
        previousSubject5: `${BRUNEL_PI} #OA_CRSNAM5`,
      },
    },
    // A referee block never mixes two people: an existing name, email or
    // telephone that disagrees with the copied record leaves all three manual.
    {
      selectors: {
        referenceName: `${BRUNEL_RF} #IPQ_OA_REF1NME`,
        referenceEmail: `${BRUNEL_RF} #IPQ_REF_EMAIL1`,
        referencePhone: `${BRUNEL_RF} #IPQ_REF_TEL1`,
      },
    },
    {
      selectors: {
        referenceName2: `${BRUNEL_RF} #IPQ_OA_REF2NME`,
        referenceEmail2: `${BRUNEL_RF} #IPQ_REF_EMAIL2`,
        referencePhone2: `${BRUNEL_RF} #IPQ_REF_TEL2`,
      },
    },
  ],
  revealingKeys: ["holdsUkOrIrishPassport", "everHeldUkVisa", "previousUkStudy", "englishTestType"],
  phoneKeepsDialPrefix: true,
  // No dial-code control and the phone labels ask for the country code (Manchester pattern).
  phoneKeepsUkPrefix: true,
  // Only the seven inventoried content panels may fill (engine allowedContainers
  // guard); the Checklist and Declaration panels stay manual whole.
  allowedContainers: [BRUNEL_PD, BRUNEL_PI, BRUNEL_FD, BRUNEL_QU, BRUNEL_PS, BRUNEL_EX, BRUNEL_RF],
  extraSynonyms: {
    title: ["title"],
    givenName: ["forename"],
    middleName: ["second forename"],
    familyName: ["surname"],
    applyingFromWithinUk: ["are you currently living in the uk?"],
    location: ["address line 1"],
    postcode: ["postcode"],
    countryName: ["country"],
    phone: ["mobile phone", "mobile", "telephone"],
    email: ["email address"],
    nationality: ["nationality (as stated on your passport)"],
    countryOfBirth: ["country of birth"],
    permanentCountry: ["country of permanent residence"],
    holdsUkOrIrishPassport: ["do you have a uk/irish passport?"],
    ukVisaRefusal: ["have you ever had an application for a visa to enter or remain in the uk refused?"],
    everHeldUkVisa: ["do you or have you ever held a uk visa of any type?"],
    previousUkStudy: ["have you ever studied in the uk before?"],
    requiresUkVisa: ["will you be applying for a uk student visa?"],
    institutionName: ["institution attended"],
    qualificationTitle: ["award name and subject"],
    grade: ["result"],
    cvCurrentEmployer: ["organisation name"],
    cvCurrentJobTitle: ["job title/training", "job title"],
    funding: ["who will pay your tuition fees?"],
  },
  // The whole-group split-date conflict guard is opt-in on this portal only
  // (engine splitDateConflictGuard, shared with Bradford): a conflicting existing
  // component, including a disabled populated one, skips the whole group.
  splitDateConflictGuard: true,
  // Split-date fill bypasses blockedControls (same pattern as Bangor/Greenwich/Manchester),
  // so every split selector is panel-scoped here (Bradford pattern).
  splitDates: [
    {
      key: "dateOfBirth",
      page: "SIW_IPP_IPR",
      visibleOnly: true,
      day: `${BRUNEL_PD} #IPR_DOB_DAY`,
      month: `${BRUNEL_PD} #IPR_DOB_MONTH`,
      year: `${BRUNEL_PD} #IPR_DOB_YEAR`    },
    {
      key: "startDate",
      page: "SIW_IPP_IPR",
      visibleOnly: true,
      day: `${BRUNEL_QU} #IPQ_OA_QBEGD1_DAY`,
      month: `${BRUNEL_QU} #IPQ_OA_QBEGD1_MONTH`,
      year: `${BRUNEL_QU} #IPQ_OA_QBEGD1_YEAR`,
    },
    {
      key: "endDate",
      page: "SIW_IPP_IPR",
      visibleOnly: true,
      day: `${BRUNEL_QU} #IPQ_OA_QENDD1_DAY`,
      month: `${BRUNEL_QU} #IPQ_OA_QENDD1_MONTH`,
      year: `${BRUNEL_QU} #IPQ_OA_QENDD1_YEAR`,
    },
    {
      key: "testDate",
      page: "SIW_IPP_IPR",
      visibleOnly: true,
      day: `${BRUNEL_QU} #IPQ_OA_ENGDATE_DAY`,
      month: `${BRUNEL_QU} #IPQ_OA_ENGDATE_MONTH`,
      year: `${BRUNEL_QU} #IPQ_OA_ENGDATE_YEAR`,
    },
    {
      key: "cvWorkStartDate",
      page: "SIW_IPP_IPR",
      visibleOnly: true,
      day: `${BRUNEL_EX} #IPQ_OA_EMBEG1_DAY`,
      month: `${BRUNEL_EX} #IPQ_OA_EMBEG1_MONTH`,
      year: `${BRUNEL_EX} #IPQ_OA_EMBEG1_YEAR`,
    },
    {
      key: "cvWorkEndDate",
      page: "SIW_IPP_IPR",
      visibleOnly: true,
      day: `${BRUNEL_EX} #IPQ_OA_EMEND1_DAY`,
      month: `${BRUNEL_EX} #IPQ_OA_EMEND1_MONTH`,
      year: `${BRUNEL_EX} #IPQ_OA_EMEND1_YEAR`,
    },
    {
      key: "startDate2",
      page: "SIW_IPP_IPR",
      visibleOnly: true,
      day: `${BRUNEL_QU} #IPQ_OA_QBEGD2_DAY`,
      month: `${BRUNEL_QU} #IPQ_OA_QBEGD2_MONTH`,
      year: `${BRUNEL_QU} #IPQ_OA_QBEGD2_YEAR`,
    },
    {
      key: "endDate2",
      page: "SIW_IPP_IPR",
      visibleOnly: true,
      day: `${BRUNEL_QU} #IPQ_OA_QENDD2_DAY`,
      month: `${BRUNEL_QU} #IPQ_OA_QENDD2_MONTH`,
      year: `${BRUNEL_QU} #IPQ_OA_QENDD2_YEAR`,
    },
    {
      key: "startDate3",
      page: "SIW_IPP_IPR",
      visibleOnly: true,
      day: `${BRUNEL_QU} #IPQ_OA_QBEGD3_DAY`,
      month: `${BRUNEL_QU} #IPQ_OA_QBEGD3_MONTH`,
      year: `${BRUNEL_QU} #IPQ_OA_QBEGD3_YEAR`,
    },
    {
      key: "endDate3",
      page: "SIW_IPP_IPR",
      visibleOnly: true,
      day: `${BRUNEL_QU} #IPQ_OA_QENDD3_DAY`,
      month: `${BRUNEL_QU} #IPQ_OA_QENDD3_MONTH`,
      year: `${BRUNEL_QU} #IPQ_OA_QENDD3_YEAR`,
    },
    {
      key: "startDate4",
      page: "SIW_IPP_IPR",
      visibleOnly: true,
      day: `${BRUNEL_QU} #IPQ_OA_QBEGD4_DAY`,
      month: `${BRUNEL_QU} #IPQ_OA_QBEGD4_MONTH`,
      year: `${BRUNEL_QU} #IPQ_OA_QBEGD4_YEAR`,
    },
    {
      key: "endDate4",
      page: "SIW_IPP_IPR",
      visibleOnly: true,
      day: `${BRUNEL_QU} #IPQ_OA_QENDD4_DAY`,
      month: `${BRUNEL_QU} #IPQ_OA_QENDD4_MONTH`,
      year: `${BRUNEL_QU} #IPQ_OA_QENDD4_YEAR`,
    },
    {
      key: "startDate5",
      page: "SIW_IPP_IPR",
      visibleOnly: true,
      day: `${BRUNEL_QU} #IPQ_OA_QBEGD5_DAY`,
      month: `${BRUNEL_QU} #IPQ_OA_QBEGD5_MONTH`,
      year: `${BRUNEL_QU} #IPQ_OA_QBEGD5_YEAR`,
    },
    {
      key: "endDate5",
      page: "SIW_IPP_IPR",
      visibleOnly: true,
      day: `${BRUNEL_QU} #IPQ_OA_QENDD5_DAY`,
      month: `${BRUNEL_QU} #IPQ_OA_QENDD5_MONTH`,
      year: `${BRUNEL_QU} #IPQ_OA_QENDD5_YEAR`,
    },
    {
      key: "cvWorkStartDate2",
      page: "SIW_IPP_IPR",
      visibleOnly: true,
      day: `${BRUNEL_EX} #IPQ_OA_EMBEG2_DAY`,
      month: `${BRUNEL_EX} #IPQ_OA_EMBEG2_MONTH`,
      year: `${BRUNEL_EX} #IPQ_OA_EMBEG2_YEAR`,
    },
    {
      key: "cvWorkEndDate2",
      page: "SIW_IPP_IPR",
      visibleOnly: true,
      day: `${BRUNEL_EX} #IPQ_OA_EMEND2_DAY`,
      month: `${BRUNEL_EX} #IPQ_OA_EMEND2_MONTH`,
      year: `${BRUNEL_EX} #IPQ_OA_EMEND2_YEAR`,
    },
    {
      key: "cvWorkStartDate3",
      page: "SIW_IPP_IPR",
      visibleOnly: true,
      day: `${BRUNEL_EX} #IPQ_OA_EMBEG3_DAY`,
      month: `${BRUNEL_EX} #IPQ_OA_EMBEG3_MONTH`,
      year: `${BRUNEL_EX} #IPQ_OA_EMBEG3_YEAR`,
    },
    {
      key: "cvWorkEndDate3",
      page: "SIW_IPP_IPR",
      visibleOnly: true,
      day: `${BRUNEL_EX} #IPQ_OA_EMEND3_DAY`,
      month: `${BRUNEL_EX} #IPQ_OA_EMEND3_MONTH`,
      year: `${BRUNEL_EX} #IPQ_OA_EMEND3_YEAR`,
    },
    // No graduationYear spec: the award year must not stand in for the attendance
    // end year on #IPQ_OA_QENDD1_YEAR (Batch A review 2026-12-17).
  ],
  blockedControls: [
    // Auth
    "#MUA_CODE",
    "#PASSWORD",
    "input[name='MUA_CODE.DUMMY.MENSYS.1']",
    "input[name='PASSWORD.DUMMY.MENSYS.1']",
    "input[type='password']",
    // Save / navigation / status (draft-only policy)
    "#but_save",
    "#but_save_and_cont",
    "#but_start_app",
    "#but_my_app_status",
    "#print_preview",
    "#but_fake_submit",
    "#but_submit",
    "input[type='submit']",
    "input[type='button']",
    "button[type='submit']",
    // File uploads stay manual (plupload ids are unstable); the popup Attach flow
    // pairs CRM documents to these fields by their label/context at attach time.
    "input[type='file']",
    // Split-date selects: generic match blocked; fillSplitDates owns them
    "#IPR_DOB_DAY",
    "#IPR_DOB_MONTH",
    "#IPR_DOB_YEAR",
    "#IPQ_OA_QBEGD1_DAY",
    "#IPQ_OA_QBEGD1_MONTH",
    "#IPQ_OA_QBEGD1_YEAR",
    "#IPQ_OA_QENDD1_DAY",
    "#IPQ_OA_QENDD1_MONTH",
    "#IPQ_OA_QENDD1_YEAR",
    "#IPQ_OA_ENGDATE_DAY",
    "#IPQ_OA_ENGDATE_MONTH",
    "#IPQ_OA_ENGDATE_YEAR",
    "#IPQ_OA_EMBEG1_DAY",
    "#IPQ_OA_EMBEG1_MONTH",
    "#IPQ_OA_EMBEG1_YEAR",
    "#IPQ_OA_EMEND1_DAY",
    "#IPQ_OA_EMEND1_MONTH",
    "#IPQ_OA_EMEND1_YEAR",
    "#IPQ_OA_QBEGD2_DAY",
    "#IPQ_OA_QBEGD2_MONTH",
    "#IPQ_OA_QBEGD2_YEAR",
    "#IPQ_OA_QBEGD3_DAY",
    "#IPQ_OA_QBEGD3_MONTH",
    "#IPQ_OA_QBEGD3_YEAR",
    "#IPQ_OA_QBEGD4_DAY",
    "#IPQ_OA_QBEGD4_MONTH",
    "#IPQ_OA_QBEGD4_YEAR",
    "#IPQ_OA_QBEGD5_DAY",
    "#IPQ_OA_QBEGD5_MONTH",
    "#IPQ_OA_QBEGD5_YEAR",
    "#IPQ_OA_QENDD2_DAY",
    "#IPQ_OA_QENDD2_MONTH",
    "#IPQ_OA_QENDD2_YEAR",
    "#IPQ_OA_QENDD3_DAY",
    "#IPQ_OA_QENDD3_MONTH",
    "#IPQ_OA_QENDD3_YEAR",
    "#IPQ_OA_QENDD4_DAY",
    "#IPQ_OA_QENDD4_MONTH",
    "#IPQ_OA_QENDD4_YEAR",
    "#IPQ_OA_QENDD5_DAY",
    "#IPQ_OA_QENDD5_MONTH",
    "#IPQ_OA_QENDD5_YEAR",
    "#IPQ_OA_EMBEG2_DAY",
    "#IPQ_OA_EMBEG2_MONTH",
    "#IPQ_OA_EMBEG2_YEAR",
    "#IPQ_OA_EMBEG3_DAY",
    "#IPQ_OA_EMBEG3_MONTH",
    "#IPQ_OA_EMBEG3_YEAR",
    "#IPQ_OA_EMEND2_DAY",
    "#IPQ_OA_EMEND2_MONTH",
    "#IPQ_OA_EMEND2_YEAR",
    "#IPQ_OA_EMEND3_DAY",
    "#IPQ_OA_EMEND3_MONTH",
    "#IPQ_OA_EMEND3_YEAR",
    // Manual-whole panels outside allowedContainers: the Declaration panel (SU)
    // and the Checklist panel (AS). Their fields stay blocked explicitly as well.
    "#TAB-MAIN-SU",
    "#TAB-MAIN-AS",
    "#IPQ_OA_DISAB",
    "#IPQ_OA_CC",
    "#OA_ACPRT",
    "#OA_TPS",
    "#OA_TPSNME",
    "#OA_TPSREL",
    "#IPQ_OA_AGREE",
    "#OA_AGREE_P",
    // Block-all inside the allowed panels, one line per panel (Bradford pattern):
    // every control outside that panel's mapped set above stays manual, including
    // the hidden branches inventoried 2026-12-18 (entry/agent choices, EEA and
    // residential-category branches, the unmapped level/years/mode controls in
    // the suffixed blocks, pre-sessional and GMAT branches, research-statement
    // branch, upload caption boxes). Split-date fills bypass this list by design, so their selectors are
    // panel-scoped instead; the split selects themselves are not excepted here.
    `${BRUNEL_PD} input:not(#IPR_FNM1):not(#IPR_FNM2):not(#IPR_SURN):not(#IPR_HAPC):not(#IPR_HAD1):not(#IPR_HAD2):not(#IPR_HAD3):not(#IPR_HAD4):not(#IPR_HAT3):not(#IPR_HTEL):not(#IPR_HAEM):not(#IPR_CAPC):not(#IPR_CAD1):not(#IPR_CAD2):not(#IPR_CAD3):not(#IPR_CAD4)`,
    `${BRUNEL_PI} input:not(#OA_INSNAM1):not(#OA_CRSNAM1):not(#OA_VISA):not(#OA_INSNAM2):not(#OA_CRSNAM2):not(#OA_INSNAM3):not(#OA_CRSNAM3):not(#OA_INSNAM4):not(#OA_CRSNAM4):not(#OA_INSNAM5):not(#OA_CRSNAM5)`,
    `${BRUNEL_FD} input`,
    `${BRUNEL_QU} input:not(#IPQ_OA_QDESC1):not(#IPQ_OA_QUINS1):not(#IPQ_OA_QGRDN1):not(#IPQ_OA_ENGGRADE):not(#IPQ_OA_ENGOTH):not(#IPQ_OA_QDESC2):not(#IPQ_OA_QUINS2):not(#IPQ_OA_QGRDN2):not(#IPQ_OA_QDESC3):not(#IPQ_OA_QUINS3):not(#IPQ_OA_QGRDN3):not(#IPQ_OA_QDESC4):not(#IPQ_OA_QUINS4):not(#IPQ_OA_QGRDN4):not(#IPQ_OA_QDESC5):not(#IPQ_OA_QUINS5):not(#IPQ_OA_QGRDN5)`,
    `${BRUNEL_PS} input`,
    `${BRUNEL_EX} input:not(#OA_EMTTL1):not(#OA_EMORG1):not(#OA_EMTTL2):not(#OA_EMORG2):not(#OA_EMTTL3):not(#OA_EMORG3)`,
    // References: everything but the six contact boxes, including job title,
    // organisation, relationship and the hidden plumbing inputs.
    `${BRUNEL_RF} input:not(#IPQ_OA_REF1NME):not(#IPQ_REF_EMAIL1):not(#IPQ_REF_TEL1):not(#IPQ_OA_REF2NME):not(#IPQ_REF_EMAIL2):not(#IPQ_REF_TEL2)`,
    `${BRUNEL_RF} select`,
    `${BRUNEL_RF} textarea`,
    `${BRUNEL_PD} select:not(#IPR_TITL):not(#OA_RESUK):not(#IPR_CODC):not(#IPR_COD2)`,
    `${BRUNEL_PI} select:not(#OA_PPT):not(#OA_VISAREF):not(#OA_VISA):not(#OA_UKSTUDY)`,
    `${BRUNEL_FD} select:not(#IPQ_OA_NAT):not(#IPQ_OA_COB):not(#IPQ_OA_CODRES):not(#OA_UKVISA):not(#OA_FINSUP1)`,
    `${BRUNEL_QU} select:not(#OA_ENGTYPE):not(#OA_IELTSLIST):not(#OA_IELTSREAD):not(#OA_IELTSWRIT):not(#OA_IELTSSPEA):not(#OA_PTELIST):not(#OA_PTEREAD):not(#OA_PTEWRIT):not(#OA_PTESPEA):not(#OA_TOEFLLIST):not(#OA_TOEFLREAD):not(#OA_TOEFLWRIT):not(#OA_TOEFLSPEA)`,
    `${BRUNEL_PS} select`,
    `${BRUNEL_EX} select`,
    `${BRUNEL_PD} textarea`,
    `${BRUNEL_PI} textarea`,
    `${BRUNEL_FD} textarea`,
    `${BRUNEL_QU} textarea`,
    `${BRUNEL_PS} textarea`,
    `${BRUNEL_EX} textarea`,
  ],
};
const index = globalThis.SAMS_PORTALS.findIndex((portal) => portal.id === config.id);
if (index === -1) globalThis.SAMS_PORTALS.push(config);
else globalThis.SAMS_PORTALS[index] = config;
}
