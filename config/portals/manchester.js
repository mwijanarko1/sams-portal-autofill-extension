{
globalThis.SAMS_PORTALS = globalThis.SAMS_PORTALS || [];
const config = {
  id: "greater-manchester",
  name: "University of Greater Manchester",
  origins: ["https://evision.bolton.ac.uk"],
  pageMatchers: [
    "siw_ipp_lgn.login",
    "SIW_IPP_USR.start_url",
    "siw_ipp_app",
    "SIW_IPP",
    "IPP_USR",
  ],
  // Exact ids from supervised inventory 2026-10-15 on evision.bolton.ac.uk
  // (agent IPP app code1=0994-D / MBA Global Healthcare Management STV).
  // Policy: map every CRM key that has a portal control. Portal-only fields stay
  // manual. Tabs load lazily into #TAB-MAIN-*; Referees, Funding, and Research
  // Proposal stay sv-hidden on this course (no CRM funding/referee targets there).
  selectorOverrides: {
    title: ["#IPR_TITL"],
    givenName: ["#IPR_FNM1"],
    middleName: ["#IPR_FNM2"],
    familyName: ["#IPR_SURN"],
    previousName: ["#IPQ_OA_PRVSURN"],
    // Known as takes the CRM preferred given forename only.
    preferredGivenName: ["#IPR_FUSD"],
    gender: ["#IPR_GEND"],
    countryOfBirth: ["#IPQ_OA_COB"],
    // Country of residence (CRM currentDomicile). Not nationality.
    currentDomicile: ["#IPQ_OA_COD"],
    ethnicity: ["#IPQ_OA_ETH"],
    previouslyApplied: ["#IPQ_OA_ALUM"],
    // Home address takes the CRM permanent address. The correspondence address takes the CRM
    // present address, and the CRM state is a present-address county. Neither falls back to the other.
    permanentAddress: ["#IPR_HAD1"],
    permanentAddressLine2: ["#IPR_HAD2"],
    permanentCity: ["#IPR_HAD3"],
    permanentPostcode: ["#IPR_HAPC"],
    permanentCountry: ["#IPR_CODC"],
    location: ["#IPR_CAD1"],
    addressLine2: ["#IPR_CAD2"],
    city: ["#IPR_CAD3"],
    state: ["#IPR_CAD4"],
    postcode: ["#IPR_CAPC"],
    countryName: ["#IPR_COD2"],
    // Derived answers (engine DERIVED_KEYS). Each stays unanswered when the CRM cannot settle it.
    addCorrespondenceAddress: ["#IPQ_OA_CORADD"],
    holdsBritishPassport: ["#IPQ_OA_UKPPT"],
    holdsEuPassport: ["#IPQ_OA_EUPPT"],
    applyingFromWithinUk: ["#IPQ_OA_INUK"],
    agencyName: ["#IPQ_OA_AGNNAM"],
    qualificationCompleted: ["#IPQ_OA_QCOM1"],
    qualificationCompleted2: ["#IPQ_OA_QCOM2"],
    phone: ["#IPR_HAT3", "#IPR_HTEL"],
    // Correspondence email is the only email control on the inventoried form
    email: ["#IPR_CAEM"],
    institutionName: ["#IPQ_OA_QUINS1"],
    degree: ["#IPQ_OA_QEQEN1"],
    major: ["#IPQ_OA_QESUN1"],
    grade: ["#IPQ_OA_QGRDN1"],
    // Qualification row 2 (revealed by Add Qualification) takes the second CRM
    // education record under suffixed keys (2026-12-18 multi-record round): the
    // engine derives the suffixed category/completed answers from that record
    // alone, exactly as row 1 derives them from the first record.
    institutionName2: ["#IPQ_OA_QUINS2"],
    degree2: ["#IPQ_OA_QEQEN2"],
    major2: ["#IPQ_OA_QESUN2"],
    grade2: ["#IPQ_OA_QGRDN2"],
    cvCurrentEmployer: ["#IPQ_OA_CREMP"],
    cvCurrentJobTitle: ["#IPQ_OA_CRJOB"],
    // Prior employment rows 1-3 take CRM work records 2-4 under suffixed keys:
    // the current-employment block above keeps record 1, prior row 1 takes
    // record 2, prior row 2 record 3 and prior row 3 record 4.
    cvCurrentEmployer2: ["#IPQ_OA_PREMP1"],
    cvCurrentEmployer3: ["#IPQ_OA_PREMP2"],
    cvCurrentEmployer4: ["#IPQ_OA_PREMP3"],
    cvCurrentJobTitle2: ["#IPQ_OA_PRJOB1"],
    cvCurrentJobTitle3: ["#IPQ_OA_PRJOB2"],
    cvCurrentJobTitle4: ["#IPQ_OA_PRJOB3"],
    personalStatement: ["#IPQ_OA_PS"],
    englishFirstLanguage: ["#IPQ_OA_ENGFIRST"],
    // Category answers (engine DERIVED_KEYS and categoryAnswers below). A CRM value that no list option
    // names selects the portal's "Other", which reveals the free text box that the CRM value fills.
    qualificationType: ["#IPQ_OA_QTYP1"],
    qualificationCategory: ["#IPQ_OA_QEQEC1"],
    subjectCategory: ["#IPQ_OA_QESUC1"],
    gradeCategory: ["#IPQ_OA_QGRD1"],
    qualificationType2: ["#IPQ_OA_QTYP2"],
    qualificationCategory2: ["#IPQ_OA_QEQEC2"],
    subjectCategory2: ["#IPQ_OA_QESUC2"],
    gradeCategory2: ["#IPQ_OA_QGRD2"],
    // The English test answers fill only after the applicant answers "Is English your first language?" with No.
    // Every inventoried branch (TOEFL / IELTS / MELAB / PTE / Other) maps its scores
    // here: the branches are mutually exclusive on the page, so only the shown
    // branch is fillable, and the testBodyGate below proves the shown test type is
    // the copied one. IELTS itself has only a registration number and the split
    // test date on this form (no score boxes inventoried). The TOEFL/PTE/MELAB/
    // Other option labels on #IPQ_OA_ENGTYPE are unverified live (the test draft
    // was cancelled; see MANCHESTER.md 2026-12-18) — categoryAnswers below returns
    // the leading exam token, so until those labels are confirmed live the gate
    // simply keeps a mismatched branch manual rather than filling it wrongly.
    englishTestTaken: ["#IPQ_OA_ENGLANGT"],
    englishTestType: ["#IPQ_OA_ENGTYPE"],
    overallScore: ["#IPQ_OA_TOEFLTOT", "#IPQ_OA_MELABTOT", "#IPQ_OA_PTESCORE", "#IPQ_OA_OTHESCORE"],
    listeningScore: ["#IPQ_OA_TOEFLLIST", "#IPQ_OA_MELABLIST", "#IPQ_OA_PTELIST", "#IPQ_OA_OTHELIST"],
    readingScore: ["#IPQ_OA_TOEFLREAD", "#IPQ_OA_MELABREAD", "#IPQ_OA_PTEREAD", "#IPQ_OA_OTHEREAD"],
    writingScore: ["#IPQ_OA_TOEFLWRIT", "#IPQ_OA_MELABWRIT", "#IPQ_OA_PTEWRIT", "#IPQ_OA_OTHEWRIT"],
    speakingScore: ["#IPQ_OA_TOEFLSPEA", "#IPQ_OA_MELABSPEA", "#IPQ_OA_PTESPEA", "#IPQ_OA_OTHESPEA"],
    otherEnglishLanguageExperience: ["#IPQ_OA_OTHENAM"],
    // Previously studied in the UK: Yes only from the structured previous-study
    // destination naming the UK (engine previousUkStudy derivation).
    previousUkStudy: ["#IPQ_OA_UKPREV"],
  },
  // Filling the left key makes the page rebuild the right key's list and pick its own default, so the next
  // pass may replace that default.
  rebuiltBy: {
    qualificationCategory: ["gradeCategory"],
    // Row 2 rebuilds its grade list the same way after its qualification changes.
    qualificationCategory2: ["gradeCategory2"],
  },
  categoryAnswers: {
    qualificationCategory: {
      source: "degree",
      rules: [
        ["bachelor|undergraduate degree|first degree|\\bb\\.?\\s?(?:sc|a|eng|com|ed)\\b", "First Degree"],
        // Explicit A-level wording, including "Advanced Level" ("GCE Advanced Level"
        // matches); bare "GCE" also covers GCE O Level, which must not match here.
        ["\\b(?:a[- ]?levels?|advanced level)\\b", "GCE A-Level"],
      ],
      fallback: "Other",
    },
    subjectCategory: {
      source: "major",
      exact: [
        "Accounting", "Art & Design", "Biology", "Business", "Civil Engineering", "Computing", "Dance",
        "Dental Technology", "Education", "English", "Film and Media Studies", "Game Design", "General Studies",
        "Health and Social Care", "Languages", "Law", "Mathematics", "Nursing", "Psychology", "Science",
        "Sociology", "Sports Science",
      ],
      fallback: "Other",
    },
    gradeCategory: { source: "grade", fallback: "Other" },
    // Leading exam token only: a name that merely mentions IELTS later (for
    // example "TOEFL (IELTS equivalent)") must not classify as IELTS. Anything
    // else takes Other, whose name box is otherEnglishLanguageExperience. The
    // TOEFL/PTE/MELAB/Other labels returned here are the leading exam tokens;
    // the exact #IPQ_OA_ENGTYPE option texts are unverified live (cancelled
    // test draft, 2026-12-18) and must be confirmed after the admissions reset.
    englishTestType: {
      source: "englishTestName",
      rules: [
        ["^\\s*ielts\\b", "IELTS"],
        ["^\\s*toefl\\b", "TOEFL"],
        ["^\\s*(?:pte|pearson)\\b", "PTE"],
        ["^\\s*melab\\b|^\\s*michigan english\\b", "MELAB"],
      ],
      fallback: "Other",
    },
  },
  // English branch scores, the Other-test name and every branch split test date
  // fill only while the test type selected on the page matches the copied test
  // (engine testBodyGate, Brunel/Bedfordshire pattern). When the copied exam
  // resolves to Other, otherNameSelector additionally requires the Other-name
  // box to be blank or to name the copied exam.
  testBodyGate: {
    bodySelector: "#IPQ_OA_ENGTYPE",
    otherNameSelector: "#IPQ_OA_OTHENAM",
    keys: ["testDate", "overallScore", "listeningScore", "readingScore", "writingScore", "speakingScore", "otherEnglishLanguageExperience"],
  },
  // Branch score selects take only an exact option: a score the revealed
  // branch's list does not carry stays blank for staff, never a fuzzy pick.
  exactOnlySelects: [
    "#IPQ_OA_ENGTYPE",
    "#IPQ_OA_TOEFLLIST", "#IPQ_OA_TOEFLWRIT", "#IPQ_OA_TOEFLREAD", "#IPQ_OA_TOEFLSPEA", "#IPQ_OA_TOEFLTOT",
    "#IPQ_OA_MELABLIST", "#IPQ_OA_MELABWRIT", "#IPQ_OA_MELABREAD", "#IPQ_OA_MELABSPEA", "#IPQ_OA_MELABTOT",
    "#IPQ_OA_PTELIST", "#IPQ_OA_PTEWRIT", "#IPQ_OA_PTEREAD", "#IPQ_OA_PTESPEA", "#IPQ_OA_PTESCORE",
    "#IPQ_OA_OTHELIST", "#IPQ_OA_OTHEWRIT", "#IPQ_OA_OTHEREAD", "#IPQ_OA_OTHESPEA", "#IPQ_OA_OTHESCORE",
  ],
  // English scores/date must never mix sittings (Bedfordshire pattern): the
  // testBodyGate proves only that the selected exam matches the copied test, so
  // a populated score or date from a different sitting of the same exam blocks
  // that branch's whole group. One group per branch, each with its own split
  // test-date group; the Other group also guards the Other-test name box.
  recordGroups: [
    {
      selectors: {
        overallScore: "#IPQ_OA_TOEFLTOT",
        listeningScore: "#IPQ_OA_TOEFLLIST",
        readingScore: "#IPQ_OA_TOEFLREAD",
        writingScore: "#IPQ_OA_TOEFLWRIT",
        speakingScore: "#IPQ_OA_TOEFLSPEA",
        testDate: { day: "#IPQ_OA_TOEFLDAT_DAY", month: "#IPQ_OA_TOEFLDAT_MONTH", year: "#IPQ_OA_TOEFLDAT_YEAR" },
      },
    },
    {
      selectors: {
        overallScore: "#IPQ_OA_MELABTOT",
        listeningScore: "#IPQ_OA_MELABLIST",
        readingScore: "#IPQ_OA_MELABREAD",
        writingScore: "#IPQ_OA_MELABWRIT",
        speakingScore: "#IPQ_OA_MELABSPEA",
        testDate: { day: "#IPQ_OA_MELABDATE_DAY", month: "#IPQ_OA_MELABDATE_MONTH", year: "#IPQ_OA_MELABDATE_YEAR" },
      },
    },
    {
      selectors: {
        overallScore: "#IPQ_OA_PTESCORE",
        listeningScore: "#IPQ_OA_PTELIST",
        readingScore: "#IPQ_OA_PTEREAD",
        writingScore: "#IPQ_OA_PTEWRIT",
        speakingScore: "#IPQ_OA_PTESPEA",
        testDate: { day: "#IPQ_OA_PTEDATE_DAY", month: "#IPQ_OA_PTEDATE_MONTH", year: "#IPQ_OA_PTEDATE_YEAR" },
      },
    },
    {
      selectors: {
        overallScore: "#IPQ_OA_OTHESCORE",
        listeningScore: "#IPQ_OA_OTHELIST",
        readingScore: "#IPQ_OA_OTHEREAD",
        writingScore: "#IPQ_OA_OTHEWRIT",
        speakingScore: "#IPQ_OA_OTHESPEA",
        otherEnglishLanguageExperience: "#IPQ_OA_OTHENAM",
        testDate: { day: "#IPQ_OA_OTHEDATE_DAY", month: "#IPQ_OA_OTHEDATE_MONTH", year: "#IPQ_OA_OTHEDATE_YEAR" },
      },
    },
    // Further-record blocks (2026-12-18 multi-record round): a block already
    // holding values the block's own suffixed CRM record does not match stays
    // manual whole, so record 2 values can never join record 1 (or another
    // applicant's) values inside row 2 or a prior-employment row.
    {
      selectors: {
        institutionName2: "#IPQ_OA_QUINS2",
        degree2: "#IPQ_OA_QEQEN2",
        major2: "#IPQ_OA_QESUN2",
        grade2: "#IPQ_OA_QGRDN2",
        endDate2: { day: "#IPQ_OA_QENDD2_DAY", month: "#IPQ_OA_QENDD2_MONTH", year: "#IPQ_OA_QENDD2_YEAR" },
      },
    },
    {
      selectors: {
        cvCurrentEmployer2: "#IPQ_OA_PREMP1",
        cvCurrentJobTitle2: "#IPQ_OA_PRJOB1",
        cvWorkStartDate2: { day: "#IPQ_OA_PRAPPD1_DAY", month: "#IPQ_OA_PRAPPD1_MONTH", year: "#IPQ_OA_PRAPPD1_YEAR" },
        cvWorkEndDate2: { day: "#IPQ_OA_PRENDD1_DAY", month: "#IPQ_OA_PRENDD1_MONTH", year: "#IPQ_OA_PRENDD1_YEAR" },
      },
    },
    {
      selectors: {
        cvCurrentEmployer3: "#IPQ_OA_PREMP2",
        cvCurrentJobTitle3: "#IPQ_OA_PRJOB2",
        cvWorkStartDate3: { day: "#IPQ_OA_PRAPPD2_DAY", month: "#IPQ_OA_PRAPPD2_MONTH", year: "#IPQ_OA_PRAPPD2_YEAR" },
        cvWorkEndDate3: { day: "#IPQ_OA_PRENDD2_DAY", month: "#IPQ_OA_PRENDD2_MONTH", year: "#IPQ_OA_PRENDD2_YEAR" },
      },
    },
    {
      selectors: {
        cvCurrentEmployer4: "#IPQ_OA_PREMP3",
        cvCurrentJobTitle4: "#IPQ_OA_PRJOB3",
        cvWorkStartDate4: { day: "#IPQ_OA_PRAPPD3_DAY", month: "#IPQ_OA_PRAPPD3_MONTH", year: "#IPQ_OA_PRAPPD3_YEAR" },
        cvWorkEndDate4: { day: "#IPQ_OA_PRENDD3_DAY", month: "#IPQ_OA_PRENDD3_MONTH", year: "#IPQ_OA_PRENDD3_YEAR" },
      },
    },
  ],
  phoneKeepsDialPrefix: true,
  // Bolton has no dial-code control, so UK numbers keep +44 like every other country code.
  phoneKeepsUkPrefix: true,
  // Answers that reveal more controls: the engine rescans once after filling one of these.
  revealingKeys: [
    "addCorrespondenceAddress", "holdsBritishPassport", "holdsEuPassport",
    "qualificationCategory", "subjectCategory", "qualificationCompleted", "gradeCategory",
    // Row 2 reveals its free-text/grade controls the same way row 1 does.
    "qualificationCategory2", "subjectCategory2", "qualificationCompleted2", "gradeCategory2",
    "englishTestTaken", "englishTestType",
  ],
  extraSynonyms: {
    title: ["title"],
    givenName: ["forename"],
    middleName: ["second forename"],
    familyName: ["surname"],
    previousName: ["previous surname"],
    preferredGivenName: ["known as"],
    previousUkStudy: ["previously studied in the uk?"],
    gender: ["gender"],
    countryOfBirth: ["country of birth"],
    currentDomicile: ["country of residence"],
    ethnicity: ["ethnic background"],
    previouslyApplied: [
      "have you previously applied to or studied with us?",
      "previously applied to or studied with us",
    ],
    location: ["address line 1"],
    city: ["city"],
    state: ["county"],
    postcode: ["postcode"],
    countryName: ["country"],
    phone: ["mobile", "home telephone"],
    email: ["correspondence email"],
    institutionName: ["institution / school / college", "institution"],
    degree: ["qualification name"],
    major: ["subject"],
    grade: ["grade"],
    cvCurrentEmployer: ["employer name and address"],
    cvCurrentJobTitle: ["job title and main duties", "job title"],
    personalStatement: [
      "please type your personal statement in the box.",
      "personal statement",
    ],
    englishFirstLanguage: [
      "is english your first language?",
      "english your first language",
    ],
  },
  // Split-date fill bypasses blockedControls (same pattern as Bangor/Greenwich).
  splitDates: [
    {
      key: "dateOfBirth",
      page: "SIW_IPP_USR\\.start_url",
      anyPage: true,
      day: "#IPR_DOB_DAY",
      month: "#IPR_DOB_MONTH",
      year: "#IPR_DOB_YEAR",
    },
    {
      key: "cvWorkStartDate",
      page: "SIW_IPP_USR\\.start_url",
      day: "#IPQ_OA_CRAPPD_DAY",
      month: "#IPQ_OA_CRAPPD_MONTH",
      year: "#IPQ_OA_CRAPPD_YEAR",
    },
    {
      key: "cvWorkEndDate",
      page: "SIW_IPP_USR\\.start_url",
      day: "#IPQ_OA_CRENDD_DAY",
      month: "#IPQ_OA_CRENDD_MONTH",
      year: "#IPQ_OA_CRENDD_YEAR",
    },
    {
      key: "endDate",
      page: "SIW_IPP_USR\\.start_url",
      visibleOnly: true,
      day: "#IPQ_OA_QENDD1_DAY",
      month: "#IPQ_OA_QENDD1_MONTH",
      year: "#IPQ_OA_QENDD1_YEAR",
    },
    // Qualification row 2 completion date from the second education record.
    {
      key: "endDate2",
      page: "SIW_IPP_USR\\.start_url",
      visibleOnly: true,
      day: "#IPQ_OA_QENDD2_DAY",
      month: "#IPQ_OA_QENDD2_MONTH",
      year: "#IPQ_OA_QENDD2_YEAR",
    },
    // Prior employment rows 1-3 dates from work records 2-4. Staff reveal each
    // row with its Add button first, hence visibleOnly like the row-2 date.
    {
      key: "cvWorkStartDate2",
      page: "SIW_IPP_USR\\.start_url",
      visibleOnly: true,
      day: "#IPQ_OA_PRAPPD1_DAY",
      month: "#IPQ_OA_PRAPPD1_MONTH",
      year: "#IPQ_OA_PRAPPD1_YEAR",
    },
    {
      key: "cvWorkEndDate2",
      page: "SIW_IPP_USR\\.start_url",
      visibleOnly: true,
      day: "#IPQ_OA_PRENDD1_DAY",
      month: "#IPQ_OA_PRENDD1_MONTH",
      year: "#IPQ_OA_PRENDD1_YEAR",
    },
    {
      key: "cvWorkStartDate3",
      page: "SIW_IPP_USR\\.start_url",
      visibleOnly: true,
      day: "#IPQ_OA_PRAPPD2_DAY",
      month: "#IPQ_OA_PRAPPD2_MONTH",
      year: "#IPQ_OA_PRAPPD2_YEAR",
    },
    {
      key: "cvWorkEndDate3",
      page: "SIW_IPP_USR\\.start_url",
      visibleOnly: true,
      day: "#IPQ_OA_PRENDD2_DAY",
      month: "#IPQ_OA_PRENDD2_MONTH",
      year: "#IPQ_OA_PRENDD2_YEAR",
    },
    {
      key: "cvWorkStartDate4",
      page: "SIW_IPP_USR\\.start_url",
      visibleOnly: true,
      day: "#IPQ_OA_PRAPPD3_DAY",
      month: "#IPQ_OA_PRAPPD3_MONTH",
      year: "#IPQ_OA_PRAPPD3_YEAR",
    },
    {
      key: "cvWorkEndDate4",
      page: "SIW_IPP_USR\\.start_url",
      visibleOnly: true,
      day: "#IPQ_OA_PRENDD3_DAY",
      month: "#IPQ_OA_PRENDD3_MONTH",
      year: "#IPQ_OA_PRENDD3_YEAR",
    },
    {
      key: "testDate",
      page: "SIW_IPP_USR\\.start_url",
      visibleOnly: true,
      day: "#IPQ_OA_IELTSDATE_DAY",
      month: "#IPQ_OA_IELTSDATE_MONTH",
      year: "#IPQ_OA_IELTSDATE_YEAR",
    },
    // One test-date group per remaining branch (Bedfordshire pattern): only the
    // revealed branch is visible, and testBodyGate proves it is the copied test.
    {
      key: "testDate",
      page: "SIW_IPP_USR\\.start_url",
      visibleOnly: true,
      day: "#IPQ_OA_TOEFLDAT_DAY",
      month: "#IPQ_OA_TOEFLDAT_MONTH",
      year: "#IPQ_OA_TOEFLDAT_YEAR",
    },
    {
      key: "testDate",
      page: "SIW_IPP_USR\\.start_url",
      visibleOnly: true,
      day: "#IPQ_OA_MELABDATE_DAY",
      month: "#IPQ_OA_MELABDATE_MONTH",
      year: "#IPQ_OA_MELABDATE_YEAR",
    },
    {
      key: "testDate",
      page: "SIW_IPP_USR\\.start_url",
      visibleOnly: true,
      day: "#IPQ_OA_PTEDATE_DAY",
      month: "#IPQ_OA_PTEDATE_MONTH",
      year: "#IPQ_OA_PTEDATE_YEAR",
    },
    {
      key: "testDate",
      page: "SIW_IPP_USR\\.start_url",
      visibleOnly: true,
      day: "#IPQ_OA_OTHEDATE_DAY",
      month: "#IPQ_OA_OTHEDATE_MONTH",
      year: "#IPQ_OA_OTHEDATE_YEAR",
    },
    {
      key: "graduationYear",
      page: "SIW_IPP_USR\\.start_url",
      visibleOnly: true,
      year: "#IPQ_OA_QENDD1_YEAR",
    },
    {
      key: "graduationYear2",
      page: "SIW_IPP_USR\\.start_url",
      visibleOnly: true,
      year: "#IPQ_OA_QENDD2_YEAR",
    },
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
    "#but_exit_none_editable",
    "#but_my_app_status",
    "#print_preview",
    "input[type='submit']",
    "input[type='button']",
    // File uploads stay manual (plupload ids are unstable)
    "input[type='file']",
    // Split-date selects: generic match blocked; fillSplitDates owns them
    "#IPR_DOB_DAY",
    "#IPR_DOB_MONTH",
    "#IPR_DOB_YEAR",
    "#IPQ_OA_CRAPPD_DAY",
    "#IPQ_OA_CRAPPD_MONTH",
    "#IPQ_OA_CRAPPD_YEAR",
    "#IPQ_OA_CRENDD_DAY",
    "#IPQ_OA_CRENDD_MONTH",
    "#IPQ_OA_CRENDD_YEAR",
    "#IPQ_OA_QENDD1_DAY",
    "#IPQ_OA_QENDD1_MONTH",
    "#IPQ_OA_QENDD1_YEAR",
    // No CRM key (Known as is mapped to preferredGivenName above)
    "#IPR_FNM3",
    // CRM state is a present-address county, so the home county stays manual
    "#IPR_HAD4",
    // Correspondence phones have no source; student phone stays on the home phones
    "#IPR_CAT3",
    "#IPR_CAT1",
    // Sensitive / no CRM key
    "#IPQ_OA_CRIMCON",
    "#IPQ_OA_STUN",
    "#IPQ_OA_CARE",
    "#IPQ_OA_CAREDUR",
    "#IPQ_OA_DISYN",
    "#IPQ_OA_DISAB",
    "#IPQ_OA_SPDETS",
    // Passport / immigration: no CRM source for settlement, visa, or residence history
    "#IPQ_OA_RESIDENCE",
    "#IPQ_OA_CURRVISA",
    "#IPQ_OA_OTHVISA",
    // Agent branding: only the agency name has a fixed answer; group, agent, city, and email stay manual
    "#IPQ_OA_AGNAGL",
    "#IPQ_OA_AGNAGL2",
    "#IPQ_OA_AGNCIT",
    "#IPQ_OA_AGNEML",
    // Submission declarations
    "#IPQ_OA_SOIC",
    "#IPQ_OA_SOICDET",
    "#IPQ_OA_AGREE",
    // Qualification row 2 is mapped to the second education record with suffixed
    // keys above (2026-12-18 multi-record round). Its completion-date selects stay
    // listed here only so generic matching never touches them (fillSplitDates owns
    // them, like row 1), and its Add button stays staff-only.
    "#IPQ_OA_QENDD2_DAY",
    "#IPQ_OA_QENDD2_MONTH",
    "#IPQ_OA_QENDD2_YEAR",
    "#add-q-2",
    // Prior employment rows 1-3 are mapped to work records 2-4 with suffixed keys
    // above. Their date selects stay listed only against generic matching
    // (fillSplitDates owns them); the FT/PT selects have no CRM source, and the
    // Add buttons stay staff-only.
    "#IPQ_OA_PRMOA1",
    "#IPQ_OA_PRAPPD1_DAY",
    "#IPQ_OA_PRAPPD1_MONTH",
    "#IPQ_OA_PRAPPD1_YEAR",
    "#IPQ_OA_PRENDD1_DAY",
    "#IPQ_OA_PRENDD1_MONTH",
    "#IPQ_OA_PRENDD1_YEAR",
    "#IPQ_OA_PRMOA2",
    "#IPQ_OA_PRAPPD2_DAY",
    "#IPQ_OA_PRAPPD2_MONTH",
    "#IPQ_OA_PRAPPD2_YEAR",
    "#IPQ_OA_PRENDD2_DAY",
    "#IPQ_OA_PRENDD2_MONTH",
    "#IPQ_OA_PRENDD2_YEAR",
    "#IPQ_OA_PRMOA3",
    "#IPQ_OA_PRAPPD3_DAY",
    "#IPQ_OA_PRAPPD3_MONTH",
    "#IPQ_OA_PRAPPD3_YEAR",
    "#IPQ_OA_PRENDD3_DAY",
    "#IPQ_OA_PRENDD3_MONTH",
    "#IPQ_OA_PRENDD3_YEAR",
    "#add-e-2",
    "#add-e-3",
    "#add-e-4",
    // No CRM key for FT/PT, voluntary work, registration number
    "#IPQ_OA_CRMOA",
    "#IPQ_OA_VOL",
    "#IPQ_OA_VOLDET",
    "#IPQ_OA_PRONO1",
    // English branch extras with no CRM source: the first-language name, the
    // taught-in-English answers (incl. years), majority-English-speaking-country
    // nationality and degree-taught-in-English stay manual. Registration numbers
    // have no CRM source, and branch test-date selects stay generic-blocked
    // (fillSplitDates owns them, gated by testBodyGate). Branch scores and the
    // Other-test name are mapped above under testBodyGate, so they are not here.
    "#IPQ_OA_ENGLANG",
    "#IPQ_OA_ENGST",
    "#IPQ_OA_ENGSTYRS",
    "#IPQ_OA_ENGUKVI",
    "#IPQ_OA_ENGDEGR",
    "#IPQ_OA_TOEFLNUM",
    "#IPQ_OA_TOEFLDAT_DAY",
    "#IPQ_OA_TOEFLDAT_MONTH",
    "#IPQ_OA_TOEFLDAT_YEAR",
    "#IPQ_OA_IELTSNUM",
    "#IPQ_OA_IELTSDATE_DAY",
    "#IPQ_OA_IELTSDATE_MONTH",
    "#IPQ_OA_IELTSDATE_YEAR",
    "#IPQ_OA_MELABNUM",
    "#IPQ_OA_MELABDATE_DAY",
    "#IPQ_OA_MELABDATE_MONTH",
    "#IPQ_OA_MELABDATE_YEAR",
    "#IPQ_OA_PTENUM",
    "#IPQ_OA_PTEDATE_DAY",
    "#IPQ_OA_PTEDATE_MONTH",
    "#IPQ_OA_PTEDATE_YEAR",
    "#IPQ_OA_OTHENUM",
    "#IPQ_OA_OTHEDATE_DAY",
    "#IPQ_OA_OTHEDATE_MONTH",
    "#IPQ_OA_OTHEDATE_YEAR",
    "#OA_APEL",
    "#IPQ_OA_APLDET",
    "#IPQ_OA_PS_NEEDED",
  ],
};
const index = globalThis.SAMS_PORTALS.findIndex((portal) => portal.id === config.id);
if (index === -1) globalThis.SAMS_PORTALS.push(config);
else globalThis.SAMS_PORTALS[index] = config;
}
