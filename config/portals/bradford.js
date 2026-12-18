{
globalThis.SAMS_PORTALS = globalThis.SAMS_PORTALS || [];
// Panel containers in this SITS family load as #TAB-MAIN-<code> (Manchester pattern:
// PD Personal Details, CD Contact Details, QU Qualifications), recreated per tab
// switch. Every mapped selector below is scoped to its inventoried panel, and the
// engine's allowedContainers guard refuses any control outside these panels,
// so the Submission panel (inventoried as declaration-only, 2026-12-17 follow-up)
// stays manual whole even if it reuses a mapped id. Panel codes PD/CD/QU/EX/PS/
// PA/FD were verified live for Bradford on 2026-12-17 (follow-up): EX Experience,
// PS Personal Statement, PA Passport and Visa and FD Funding all load within
// seconds now and were inventoried in full; SU Submission loads too but holds
// only the source-of-information select, its specify box, the declaration
// checkbox and the submit controls, so it stays outside allowedContainers.
const BRADFORD_PD = "#TAB-MAIN-PD";
const BRADFORD_CD = "#TAB-MAIN-CD";
const BRADFORD_QU = "#TAB-MAIN-QU";
const BRADFORD_EX = "#TAB-MAIN-EX";
const BRADFORD_PS = "#TAB-MAIN-PS";
const BRADFORD_PA = "#TAB-MAIN-PA";
const BRADFORD_FD = "#TAB-MAIN-FD";
const config = {
  id: "bradford",
  name: "University of Bradford",
  // The course Apply route lands on evision.bradford.ac.uk; the generic login also
  // answers on the evision.brad.ac.uk alias. Both serve the same SITS application.
  origins: ["https://evision.bradford.ac.uk", "https://evision.brad.ac.uk"],
  pageMatchers: [
    "siw_ipp_lgn.login",
    "SIW_IPP_USR",
    "SIW_IPP_IPR",
    "SIW_IPP_CRSO",
  ],
  // Exact ids from live inventory 2026-12-17 on evision.bradford.ac.uk: Personal
  // Details, Contact Details and Qualifications were walked in full (the Qualifications
  // tab carries the same SITS category structure as Greater Manchester: type, category
  // selects with free-text fallbacks, completed flag, English branch). The Experience,
  // Personal Statement, Passport and Visa, Funding and Submission panels would not load
  // then (spinner never resolved); a 2026-12-17 follow-up found all five loading
  // within seconds and inventoried EX/PS/PA/FD/SU in full (Manchester pattern for the
  // employment, statement and passport blocks). SU Submission is declaration-only
  // and stays manual whole (outside allowedContainers, plus explicit blocks).
  // The middle-name input repeats the first-name id in the DOM (name IPR_FNM2), so the
  // name selectors are name-qualified.
  selectorOverrides: {
    title: [`${BRADFORD_PD} #IPR_TITL`],
    givenName: [`${BRADFORD_PD} input[name='IPR_FNM1']`],
    middleName: [`${BRADFORD_PD} input[name='IPR_FNM2']`],
    familyName: [`${BRADFORD_PD} #IPR_SURN`],
    previousName: [`${BRADFORD_PD} #IPQ_OA_PRVSURN`],
    gender: [`${BRADFORD_PD} #IPR_GEND`],
    // Explicit CRM birth country only, through the strict country picker below; the
    // nationality fallback is not approved for Bradford (Batch A review 2026-12-17).
    countryOfBirth: [`${BRADFORD_PD} #IPQ_OA_COB`],
    nationality: [`${BRADFORD_PD} #IPQ_OA_NAT`],
    // Country of residence (CRM currentDomicile). Not nationality.
    currentDomicile: [`${BRADFORD_PD} #IPQ_OA_COD`],
    ethnicity: [`${BRADFORD_PD} #IPQ_OA_ETH`],
    previouslyApplied: [`${BRADFORD_PD} #IPQ_OA_ALUM`],
    // Home address takes the CRM permanent address. The HAPC box is the postcode
    // lookup search box (its label says to enter the postcode and choose the entry),
    // mapped like the Greenwich search box so staff can run the lookup from it.
    permanentAddress: [`${BRADFORD_CD} #IPR_HAD1`],
    permanentAddressLine2: [`${BRADFORD_CD} #IPR_HAD2`],
    permanentCity: [`${BRADFORD_CD} #IPR_HAD3`],
    permanentPostcode: [`${BRADFORD_CD} #IPR_HAPC`],
    permanentCountry: [`${BRADFORD_CD} #IPR_CODC`],
    location: [`${BRADFORD_CD} #IPR_CAD1`],
    addressLine2: [`${BRADFORD_CD} #IPR_CAD2`],
    city: [`${BRADFORD_CD} #IPR_CAD3`],
    state: [`${BRADFORD_CD} #IPR_CAD4`],
    postcode: [`${BRADFORD_CD} #IPR_CAPC`],
    countryName: [`${BRADFORD_CD} #IPR_COD2`],
    // Derived (engine DERIVED_KEYS): No when both CRM addresses are complete and equal,
    // Yes when they demonstrably differ. Revealing the correspondence block rescans.
    addCorrespondenceAddress: [`${BRADFORD_CD} #IPQ_OA_CORADD`],
    phone: [`${BRADFORD_CD} #IPR_HAT3`, `${BRADFORD_CD} #IPR_HTEL`],
    // Correspondence email is the only email control on the inventoried form.
    email: [`${BRADFORD_CD} #IPR_CAEM`],
    institutionName: [`${BRADFORD_QU} #IPQ_OA_QUINS1`],
    // Category answers (categoryAnswers below). A CRM value that no list option names
    // selects the portal's Other, which reveals the free-text box the CRM value fills.
    // Type of qualification (Academic/Professional, #IPQ_OA_QTYP1) stays manual: any
    // CRM degree text answering Academic misclassifies professional qualifications
    // (Batch A review 2026-12-17); the control is blocked below.
    qualificationCategory: [`${BRADFORD_QU} #IPQ_OA_QEQEC1`],
    degree: [`${BRADFORD_QU} #IPQ_OA_QEQEN1`],
    subjectCategory: [`${BRADFORD_QU} #IPQ_OA_QESUC1`],
    major: [`${BRADFORD_QU} #IPQ_OA_QESUN1`],
    qualificationCompleted: [`${BRADFORD_QU} #IPQ_OA_QCOM1`],
    gradeCategory: [`${BRADFORD_QU} #IPQ_OA_QGRD1`],
    grade: [`${BRADFORD_QU} #IPQ_OA_QGRDN1`],
    englishTestTaken: [`${BRADFORD_QU} #IPQ_OA_ENGLANGT`],
    englishTestType: [`${BRADFORD_QU} #IPQ_OA_ENGTYPE`],
    // IELTS score selects (round 2, 2026-12-18: the Qualifications panel
    // loaded live and the score labels/options were verified — Listening,
    // Writing, Reading, Speaking and Total are selects whose options are the
    // band values themselves). They fill only under the testBodyGate below,
    // after staff answer the majority-English-speaking question that reveals
    // the branch. The TRF number box has no CRM key and stays blocked.
    overallScore: [`${BRADFORD_QU} #IPQ_OA_IELTSTOT`],
    listeningScore: [`${BRADFORD_QU} #IPQ_OA_IELTSLIST`],
    readingScore: [`${BRADFORD_QU} #IPQ_OA_IELTSREAD`],
    writingScore: [`${BRADFORD_QU} #IPQ_OA_IELTSWRIT`],
    speakingScore: [`${BRADFORD_QU} #IPQ_OA_IELTSSPEA`],
    // Qualification blocks 2-5 (round 2): the same category/text/completed
    // structure as block 1, filled from the suffixed education records
    // (ids from the 2026-12-17 live inventory; the panel hung again on a
    // 2026-12-18 return visit, see bradford.md). Blocks 6-8 exceed the
    // reader's five copied records and stay blocked by the panel block-all
    // lines below. Type of qualification stays manual on every block.
    ...Object.fromEntries([2, 3, 4, 5].flatMap((n) => [
      [`institutionName${n}`, [`${BRADFORD_QU} #IPQ_OA_QUINS${n}`]],
      [`qualificationCategory${n}`, [`${BRADFORD_QU} #IPQ_OA_QEQEC${n}`]],
      [`degree${n}`, [`${BRADFORD_QU} #IPQ_OA_QEQEN${n}`]],
      [`subjectCategory${n}`, [`${BRADFORD_QU} #IPQ_OA_QESUC${n}`]],
      [`major${n}`, [`${BRADFORD_QU} #IPQ_OA_QESUN${n}`]],
      [`qualificationCompleted${n}`, [`${BRADFORD_QU} #IPQ_OA_QCOM${n}`]],
      [`gradeCategory${n}`, [`${BRADFORD_QU} #IPQ_OA_QGRD${n}`]],
      [`grade${n}`, [`${BRADFORD_QU} #IPQ_OA_QGRDN${n}`]],
    ])),
    // Experience current role (Manchester pattern): employer and job-title text
    // boxes, with split appointment/end dates below. Past roles 2-4 (round 2,
    // 2026-12-18; verified live: the PREMP/PRJOB textareas and PRAPPD/PRENDD
    // split selects sit behind each "Add Another Role" button, staff-revealed
    // first) fill from the suffixed work records 2-4, with split dates below.
    // Full/part-time (PRMOA) has no CRM source and stays manual.
    cvCurrentEmployer: [`${BRADFORD_EX} #IPQ_OA_CREMP`],
    cvCurrentJobTitle: [`${BRADFORD_EX} #IPQ_OA_CRJOB`],
    cvCurrentEmployer2: [`${BRADFORD_EX} #IPQ_OA_PREMP1`],
    cvCurrentEmployer3: [`${BRADFORD_EX} #IPQ_OA_PREMP2`],
    cvCurrentEmployer4: [`${BRADFORD_EX} #IPQ_OA_PREMP3`],
    cvCurrentJobTitle2: [`${BRADFORD_EX} #IPQ_OA_PRJOB1`],
    cvCurrentJobTitle3: [`${BRADFORD_EX} #IPQ_OA_PRJOB2`],
    cvCurrentJobTitle4: [`${BRADFORD_EX} #IPQ_OA_PRJOB3`],
    personalStatement: [`${BRADFORD_PS} #IPQ_OA_PS`],
    // Passport data fills only under the valid-passport evidence gate below
    // (passportGateKeys, LSBU pattern): possession evidence plus an unexpired
    // expiry known to month precision, and no conflicting passport value on the
    // page. Country of issue follows nationality (approved assumption) through
    // the strict country picker. The UK-national, data-consent, visa-required
    // and previous-UK-study answers stay manual (blocked below): no approved
    // Bradford derivation settles them.
    passportNumber: [`${BRADFORD_PA} #IPQ_OA_PPTNUM`],
    passportIssueNation: [`${BRADFORD_PA} #IPQ_OA_TPPTCTY`],
    // Evidence-gated derivations only (engine DERIVED_KEYS, LSBU pattern; mapped
    // 2026-12-18 under the full-coverage rule): the visa-required answer takes No
    // only for a United Kingdom national (every other case stays blank for staff),
    // and previous-UK-study takes Yes only when the structured previous-study
    // destination resolves to the United Kingdom. Both are exact-only selects below,
    // so a fuzzy nearest label never substitutes. The UK-national status answer
    // (#IPQ_OA_UKNAT) and its consent box stay manual: citizenship possession and
    // nationality status are different questions and no derived key settles UKNAT.
    requiresUkVisa: [`${BRADFORD_PA} #IPQ_OA_VISA`],
    previousUkStudy: [`${BRADFORD_PA} #IPQ_OA_UKSTUDY`],
    // Funding source 1 only. Only self-funded CRM values name one option here.
    funding: [`${BRADFORD_FD} #IPQ_OA_TFINSUP1`],
  },
  valueMaps: {
    funding: {
      "self funded": ["Self or Family"],
      "self funding": ["Self or Family"],
    },
  },
  // Passport number, issue country and split issue/expiry dates fill only when
  // the valid-passport check passes (engine passportGateKeys / requiresValidPassport).
  passportGateKeys: ["passportNumber", "passportIssueDate", "passportIssueNation", "passportExpiryDate"],
  // Funding takes only the exact mapped "Self or Family" label (engine exactOnlySelects):
  // a fuzzy nearest label never substitutes when that option is absent. The two
  // Passport-panel derivations above are exact-only for the same reason.
  exactOnlySelects: [
    `${BRADFORD_FD} #IPQ_OA_TFINSUP1`,
    `${BRADFORD_PA} #IPQ_OA_VISA`,
    `${BRADFORD_PA} #IPQ_OA_UKSTUDY`,
  ],
  // Experience block 1 must never mix records (Keele pattern, adapted to the EX split
  // dates): once the block holds a value the copied record does not match (or holds a
  // value where the copied record has none), employer, job title and both split work
  // dates stay manual whole, so a repeat fill cannot attach a second job's end date to
  // the first job's employer, title or start date. The date keys use the engine's
  // { day, month, year } part form (Trent pattern): every populated part must equal the
  // same part of the copied date.
  recordGroups: [
    {
      selectors: {
        cvCurrentEmployer: `${BRADFORD_EX} #IPQ_OA_CREMP`,
        cvCurrentJobTitle: `${BRADFORD_EX} #IPQ_OA_CRJOB`,
        cvWorkStartDate: {
          day: `${BRADFORD_EX} #IPQ_OA_CRAPPD_DAY`,
          month: `${BRADFORD_EX} #IPQ_OA_CRAPPD_MONTH`,
          year: `${BRADFORD_EX} #IPQ_OA_CRAPPD_YEAR`,
        },
        cvWorkEndDate: {
          day: `${BRADFORD_EX} #IPQ_OA_CRENDD_DAY`,
          month: `${BRADFORD_EX} #IPQ_OA_CRENDD_MONTH`,
          year: `${BRADFORD_EX} #IPQ_OA_CRENDD_YEAR`,
        },
      },
    },
    // Past-role blocks (round 2): record 2 -> Role 2 (PREMP1/PRJOB1), record 3
    // -> Role 3, record 4 -> Role 4, each guarded whole like the current role.
    ...[2, 3, 4].map((record) => {
      const block = record - 1;
      return {
        selectors: {
          [`cvCurrentEmployer${record}`]: `${BRADFORD_EX} #IPQ_OA_PREMP${block}`,
          [`cvCurrentJobTitle${record}`]: `${BRADFORD_EX} #IPQ_OA_PRJOB${block}`,
          [`cvWorkStartDate${record}`]: {
            day: `${BRADFORD_EX} #IPQ_OA_PRAPPD${block}_DAY`,
            month: `${BRADFORD_EX} #IPQ_OA_PRAPPD${block}_MONTH`,
            year: `${BRADFORD_EX} #IPQ_OA_PRAPPD${block}_YEAR`,
          },
          [`cvWorkEndDate${record}`]: {
            day: `${BRADFORD_EX} #IPQ_OA_PRENDD${block}_DAY`,
            month: `${BRADFORD_EX} #IPQ_OA_PRENDD${block}_MONTH`,
            year: `${BRADFORD_EX} #IPQ_OA_PRENDD${block}_YEAR`,
          },
        },
      };
    }),
    // Qualification blocks 2-5 (round 2): each block guarded whole, split
    // end date in {day, month, year} part form like the Experience block.
    ...[2, 3, 4, 5].map((n) => ({
      selectors: {
        [`institutionName${n}`]: `${BRADFORD_QU} #IPQ_OA_QUINS${n}`,
        [`qualificationCategory${n}`]: `${BRADFORD_QU} #IPQ_OA_QEQEC${n}`,
        [`degree${n}`]: `${BRADFORD_QU} #IPQ_OA_QEQEN${n}`,
        [`subjectCategory${n}`]: `${BRADFORD_QU} #IPQ_OA_QESUC${n}`,
        [`major${n}`]: `${BRADFORD_QU} #IPQ_OA_QESUN${n}`,
        [`qualificationCompleted${n}`]: `${BRADFORD_QU} #IPQ_OA_QCOM${n}`,
        [`gradeCategory${n}`]: `${BRADFORD_QU} #IPQ_OA_QGRD${n}`,
        [`grade${n}`]: `${BRADFORD_QU} #IPQ_OA_QGRDN${n}`,
        [`endDate${n}`]: {
          day: `${BRADFORD_QU} #IPQ_OA_QENDD${n}_DAY`,
          month: `${BRADFORD_QU} #IPQ_OA_QENDD${n}_MONTH`,
          year: `${BRADFORD_QU} #IPQ_OA_QENDD${n}_YEAR`,
        },
      },
    })),
  ],
  // Filling the left key makes the page rebuild the right key's list (Manchester pattern).
  // Round 2 declares the same rebuild per suffixed qualification block.
  rebuiltBy: {
    qualificationCategory: ["gradeCategory"],
    ...Object.fromEntries([2, 3, 4, 5].map((n) => [`qualificationCategory${n}`, [`gradeCategory${n}`]])),
  },
  categoryAnswers: {
    qualificationCategory: {
      source: "degree",
      rules: [
        ["master of science|\\bm\\.?\\s?sc\\b", "Master of Science (MSc)"],
        ["master of arts|\\bm\\.?\\s?a\\b", "Master of Arts (MA)"],
        ["\\bmba\\b|master of business admin", "Master of Business Admin (MBA)"],
        ["bachelor of science|\\bb\\.?\\s?sc\\b", "Bachelor of Science (BSc)"],
        ["bachelor of arts|\\bb\\.?\\s?a\\b", "Bachelor of Arts (BA)"],
        ["bachelor of engineering|\\bb\\.?\\s?eng\\b", "Bachelor of Engineering (BEng)"],
        // Explicit A-level wording only, including "Advanced Level" ("GCE Advanced
        // Level" matches): bare "GCE" also covers GCE O Level, which must fall
        // through to Other/free text, never "A Level" (Batch A review).
        ["\\b(?:a[- ]?levels?|advanced level)\\b", "A Level"],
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
    // Leading exam token only: a name that merely mentions IELTS later (for example
    // "TOEFL (IELTS equivalent)") must not classify as IELTS.
    englishTestType: { source: "englishTestName", rules: [["^\\s*ielts\\b", "IELTS English Language"]] },
  },
  // Country lists are strict-gated, and birth country takes only an explicit CRM
  // value: the nationality->birth-country derivation is excluded for this portal
  // (derivedKeyExclusions, Batch A review 2026-12-17).
  strictCountryOptions: true,
  derivedKeyExclusions: ["countryOfBirth"],
  // Only the inventoried panels may fill (engine allowedContainers guard);
  // Submission stays outside them (declaration-only, inventoried 2026-12-17
  // follow-up) so every control there stays manual whole.
  allowedContainers: [BRADFORD_PD, BRADFORD_CD, BRADFORD_QU, BRADFORD_EX, BRADFORD_PS, BRADFORD_PA, BRADFORD_FD],
  // The whole-group split-date conflict guard is opt-in on this portal only
  // (engine splitDateConflictGuard, shared with Brunel): a conflicting existing
  // component, including a disabled populated one, skips the whole group.
  splitDateConflictGuard: true,
  // The IELTS split test date and score selects fill only while the page's
  // selected test type is the copied IELTS type (engine testBodyGate, also
  // applied to split dates).
  testBodyGate: {
    bodySelector: `${BRADFORD_QU} #IPQ_OA_ENGTYPE`,
    keys: ["testDate", "overallScore", "listeningScore", "readingScore", "writingScore", "speakingScore"],
  },
  phoneKeepsDialPrefix: true,
  phoneKeepsUkPrefix: true,
  // Answers that reveal more controls: the engine rescans once after filling one of these.
  revealingKeys: [
    "addCorrespondenceAddress", "qualificationCategory", "subjectCategory",
    "qualificationCompleted", "gradeCategory", "englishTestTaken", "englishTestType",
    "previousUkStudy", "requiresUkVisa",
    // Round 2: the suffixed qualification-block answers reveal their blocks
    // the same way (the English scores reveal with englishTestType above).
    ...[2, 3, 4, 5].flatMap((n) => [
      `qualificationCategory${n}`, `subjectCategory${n}`,
      `qualificationCompleted${n}`, `gradeCategory${n}`,
    ]),
  ],
  extraSynonyms: {
    title: ["title"],
    givenName: ["first name"],
    middleName: ["middle name(s)", "middle name"],
    familyName: ["surname / family name"],
    previousName: ["previous surname"],
    gender: ["gender"],
    countryOfBirth: ["country of birth"],
    nationality: ["legal nationality"],
    currentDomicile: ["country of residence"],
    ethnicity: ["ethnic background"],
    previouslyApplied: [
      "have you previously applied to or studied with us?",
      "previously applied to or studied with us",
    ],
    location: ["address line 1"],
    city: ["city/town"],
    state: ["county/state/province"],
    postcode: ["postcode"],
    countryName: ["country"],
    phone: ["mobile/cell", "mobile", "telephone"],
    email: ["alternative contact email", "correspondence email"],
    institutionName: ["institution / school / college", "institution"],
    grade: ["grade"],
    cvCurrentEmployer: ["employer name and address"],
    cvCurrentJobTitle: ["job title and main duties", "job title"],
    personalStatement: ["please type your personal statement in the box", "personal statement"],
    passportNumber: ["passport number"],
    passportIssueNation: ["country of issue"],
    funding: ["what is your likely source of funding?", "likely source of funding"],
  },
  // Split-date fill bypasses blockedControls (same pattern as Manchester), so every
  // split selector is panel-scoped here and the DOB spec drops anyPage/keeps the
  // page matcher: a split date can only land inside its inventoried panel.
  splitDates: [
    {
      key: "dateOfBirth",
      page: "SIW_IPP_(IPR|CRSO)",
      visibleOnly: true,
      day: `${BRADFORD_PD} #IPR_DOB_DAY`,
      month: `${BRADFORD_PD} #IPR_DOB_MONTH`,
      year: `${BRADFORD_PD} #IPR_DOB_YEAR`,
    },
    {
      key: "endDate",
      page: "SIW_IPP_(IPR|CRSO)",
      visibleOnly: true,
      day: `${BRADFORD_QU} #IPQ_OA_QENDD1_DAY`,
      month: `${BRADFORD_QU} #IPQ_OA_QENDD1_MONTH`,
      year: `${BRADFORD_QU} #IPQ_OA_QENDD1_YEAR`,
    },
    {
      key: "testDate",
      page: "SIW_IPP_(IPR|CRSO)",
      visibleOnly: true,
      day: `${BRADFORD_QU} #IPQ_OA_IELTSDATE_DAY`,
      month: `${BRADFORD_QU} #IPQ_OA_IELTSDATE_MONTH`,
      year: `${BRADFORD_QU} #IPQ_OA_IELTSDATE_YEAR`,
    },
    {
      key: "cvWorkStartDate",
      page: "SIW_IPP_(IPR|CRSO)",
      visibleOnly: true,
      day: `${BRADFORD_EX} #IPQ_OA_CRAPPD_DAY`,
      month: `${BRADFORD_EX} #IPQ_OA_CRAPPD_MONTH`,
      year: `${BRADFORD_EX} #IPQ_OA_CRAPPD_YEAR`,
    },
    {
      key: "cvWorkEndDate",
      page: "SIW_IPP_(IPR|CRSO)",
      visibleOnly: true,
      day: `${BRADFORD_EX} #IPQ_OA_CRENDD_DAY`,
      month: `${BRADFORD_EX} #IPQ_OA_CRENDD_MONTH`,
      year: `${BRADFORD_EX} #IPQ_OA_CRENDD_YEAR`,
    },
    // Round 2 suffixed split dates: past-role appointment/end dates (records
    // 2-4 -> PRE blocks 1-3) and qualification end dates (records 2-5 ->
    // QENDD blocks 2-5), same page/visible-only terms as block 1. The
    // whole-group conflict guard above applies to these specs too.
    ...[2, 3, 4].flatMap((record) => {
      const block = record - 1;
      return [
        {
          key: `cvWorkStartDate${record}`,
          page: "SIW_IPP_(IPR|CRSO)",
          visibleOnly: true,
          day: `${BRADFORD_EX} #IPQ_OA_PRAPPD${block}_DAY`,
          month: `${BRADFORD_EX} #IPQ_OA_PRAPPD${block}_MONTH`,
          year: `${BRADFORD_EX} #IPQ_OA_PRAPPD${block}_YEAR`,
        },
        {
          key: `cvWorkEndDate${record}`,
          page: "SIW_IPP_(IPR|CRSO)",
          visibleOnly: true,
          day: `${BRADFORD_EX} #IPQ_OA_PRENDD${block}_DAY`,
          month: `${BRADFORD_EX} #IPQ_OA_PRENDD${block}_MONTH`,
          year: `${BRADFORD_EX} #IPQ_OA_PRENDD${block}_YEAR`,
        },
      ];
    }),
    ...[2, 3, 4, 5].map((n) => ({
      key: `endDate${n}`,
      page: "SIW_IPP_(IPR|CRSO)",
      visibleOnly: true,
      day: `${BRADFORD_QU} #IPQ_OA_QENDD${n}_DAY`,
      month: `${BRADFORD_QU} #IPQ_OA_QENDD${n}_MONTH`,
      year: `${BRADFORD_QU} #IPQ_OA_QENDD${n}_YEAR`,
    })),
    {
      key: "passportIssueDate",
      page: "SIW_IPP_(IPR|CRSO)",
      visibleOnly: true,
      requiresValidPassport: true,
      day: `${BRADFORD_PA} #IPQ_OA_PPTISSD_DAY`,
      month: `${BRADFORD_PA} #IPQ_OA_PPTISSD_MONTH`,
      year: `${BRADFORD_PA} #IPQ_OA_PPTISSD_YEAR`,
    },
    {
      key: "passportExpiryDate",
      page: "SIW_IPP_(IPR|CRSO)",
      visibleOnly: true,
      requiresValidPassport: true,
      day: `${BRADFORD_PA} #IPQ_OA_PPTEXPD_DAY`,
      month: `${BRADFORD_PA} #IPQ_OA_PPTEXPD_MONTH`,
      year: `${BRADFORD_PA} #IPQ_OA_PPTEXPD_YEAR`,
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
    "#but_exit_none_editable",
    "#but_my_app_status",
    "#print_preview",
    "input[type='submit']",
    "input[type='button']",
    // File uploads stay manual
    "input[type='file']",
    // No CRM key
    "#IPR_FNM3",
    "#IPR_FUSD",
    // CRM state is a present-address county, so the home county stays manual
    "#IPR_HAD4",
    // Correspondence phones have no source; student phone stays on the home phones
    "#IPR_CAT3",
    "#IPR_CAT1",
    // Dual nationality must not take the first nationality
    "#IPQ_OA_NAT1",
    // Nominated contact (revealed by its Yes/No) has no CRM source
    "#IPQ_OA_NOMCYN",
    "#IPQ_OA_NOMCNAME",
    "#IPQ_OA_NOMCREL",
    "#IPQ_OA_NOMCEMAIL",
    // Disability disclosure is sensitive (answer and its revealed details box,
    // inventoried live 2026-12-18)
    "#IPQ_OA_DISAB",
    "#IPQ_OA_SPDETS",
    // University of Bradford ID number (revealed by the previously-applied answer):
    // no CRM key holds a UB number (live 2026-12-18)
    "#IPQ_OA_ALDETS",
    // "National from a majority English speaking country" is not the CRM first-language
    // question (Manchester's ENGFIRST wording differs from Bradford's)
    "#IPQ_OA_ENGFIRST",
    "#IPQ_OA_ENGDEGR",
    // Type of qualification Academic/Professional stays manual (Batch A review):
    // no reliable CRM source chooses between the two answers (every block)
    "#IPQ_OA_QTYP1",
    ...[2, 3, 4, 5, 6, 7, 8].map((n) => `#IPQ_OA_QTYP${n}`),
    // Suffixed qualification end-date split selects are split-date targets
    // (blocks 2-5) or manual (blocks 6-8), never generic matches
    ...[2, 3, 4, 5, 6, 7, 8].flatMap((n) => [
      `#IPQ_OA_QENDD${n}_DAY`, `#IPQ_OA_QENDD${n}_MONTH`, `#IPQ_OA_QENDD${n}_YEAR`,
    ]),
    // Split-date selects are split-date targets, never generic matches
    "#IPR_DOB_DAY",
    "#IPR_DOB_MONTH",
    "#IPR_DOB_YEAR",
    "#IPQ_OA_QENDD1_DAY",
    "#IPQ_OA_QENDD1_MONTH",
    "#IPQ_OA_QENDD1_YEAR",
    "#IPQ_OA_IELTSDATE_DAY",
    "#IPQ_OA_IELTSDATE_MONTH",
    "#IPQ_OA_IELTSDATE_YEAR",
    // Postcode lookup buttons
    "#PCOD_HA",
    "#PCOD_CA",
    // English branch extras without a single CRM target: only the test-taken
    // answer, the IELTS type choice, its split date and its score selects
    // fill (round 2, under the testBodyGate). The TRF number stays manual.
    "#IPQ_OA_IELTSNUM",
    "#IPQ_OA_TOEFLNUM",
    "#IPQ_OA_TOEFLDAT_DAY",
    "#IPQ_OA_TOEFLDAT_MONTH",
    "#IPQ_OA_TOEFLDAT_YEAR",
    "#IPQ_OA_TOEFLLIST",
    "#IPQ_OA_TOEFLWRIT",
    "#IPQ_OA_TOEFLREAD",
    "#IPQ_OA_TOEFLSPEA",
    "#IPQ_OA_TOEFLTOT",
    "#IPQ_OA_MELABNUM",
    "#IPQ_OA_MELABDATE_DAY",
    "#IPQ_OA_MELABDATE_MONTH",
    "#IPQ_OA_MELABDATE_YEAR",
    "#IPQ_OA_MELABLIST",
    "#IPQ_OA_MELABWRIT",
    "#IPQ_OA_MELABREAD",
    "#IPQ_OA_MELABSPEA",
    "#IPQ_OA_MELABTOT",
    "#IPQ_OA_MALENGTOT",
    "#IPQ_OA_TANENGTOT",
    "#IPQ_OA_UGNENGTOT",
    "#IPQ_OA_ENGTYPN",
    // Experience extras without a CRM key (Manchester pattern): full/part-time,
    // other-experience answer and details, professional-body registration
    "#IPQ_OA_CRMOA",
    "#IPQ_OA_VOL",
    "#IPQ_OA_VOLDET",
    "#IPQ_OA_PRON",
    "#IPQ_OA_PRONO1",
    "#IPQ_OA_PRONO2",
    "#IPQ_OA_PRONO3",
    // Past roles 2-4 (round 2): employer/job textareas and split dates fill
    // from the suffixed work records above; full/part-time has no CRM source
    // on any past-role block, and the hidden show-role inputs stay manual.
    "#IPQ_OA_PRMOA1",
    "#IPQ_OA_PRMOA2",
    "#IPQ_OA_PRMOA3",
    "#add-e-2",
    "#add-e-3",
    "#add-e-4",
    // Personal Statement upload-mode answer stays manual (Manchester pattern):
    // staff answer it, then the statement textarea fills on a further pass
    "#IPQ_OA_PS_NEEDED",
    // Passport and Visa answers with no approved Bradford derivation: UK-national
    // status and its data consent stay manual (visa-required and previous-UK-study
    // now fill only under their evidence-gated derivations above, exact-only)
    "#IPQ_OA_UKNAT",
    "#IPQ_OA_UKNA_DATA",
    "#IPQ_OA_UKPLENG",
    "#IPQ_OA_UKPVISA",
    "#IPQ_OA_UKPENTD_DAY",
    "#IPQ_OA_UKPENTD_MONTH",
    "#IPQ_OA_UKPENTD_YEAR",
    "#IPQ_OA_UKPHIGH",
    "#IPQ_OA_UKPROG",
    // Funding sources 2-3, specify and percentage boxes (one funding source only)
    "#IPQ_OA_FINDET1",
    "#IPQ_OA_FINPER1",
    "#IPQ_OA_TFINSUP2",
    "#IPQ_OA_FINDET2",
    "#IPQ_OA_FINPER2",
    "#IPQ_OA_TFINSUP3",
    "#IPQ_OA_FINDET3",
    "#IPQ_OA_FINPER3",
    "#add-s-2",
    "#add-s-3",
    // Submission panel (outside allowedContainers too): the whole panel stays
    // manual (element.closest("#TAB-MAIN-SU") in the engine blocklist test), and
    // its source of information, specify box and declaration checkbox stay manual
    "#TAB-MAIN-SU",
    "#IPQ_OA_SOIC",
    "#IPQ_OA_SOICDET",
    "#IPQ_OA_AGREE",
    // Block-all inside the allowed panels, one line per panel: EX/PS/PA/FD were
    // inventoried live on 2026-12-17 (follow-up) and their unmapped controls are
    // enumerated above; these lines back that up inside each allowed panel for
    // every control outside that panel's verified mapped set. The engine tests
    // each entry with element.matches(selector) (and element.closest(selector)),
    // so an ancestor-qualified line excepts a mapped control only inside its own
    // inventoried panel: a reused mapped id in another allowed panel matches that
    // panel's line and stays manual. No complex-selector :not() is needed.
    // Submission stays outside allowedContainers and is blocked whole above, so
    // it is manual whole regardless of ids inside it.
    // Split-date fills bypass this list by design (Manchester pattern), so their
    // selectors are panel-scoped instead.
    `${BRADFORD_PD} input:not(#IPR_SURN):not(#IPQ_OA_PRVSURN):not(input[name='IPR_FNM1']):not(input[name='IPR_FNM2'])`,
    `${BRADFORD_CD} input:not(#IPR_HAD1):not(#IPR_HAD2):not(#IPR_HAD3):not(#IPR_HAPC):not(#IPR_CAD1):not(#IPR_CAD2):not(#IPR_CAD3):not(#IPR_CAD4):not(#IPR_CAPC):not(#IPR_HAT3):not(#IPR_HTEL):not(#IPR_CAEM)`,
    `${BRADFORD_QU} input:not(#IPQ_OA_QUINS1):not(#IPQ_OA_QEQEN1):not(#IPQ_OA_QESUN1):not(#IPQ_OA_QGRDN1):not(#IPQ_OA_QUINS2):not(#IPQ_OA_QUINS3):not(#IPQ_OA_QUINS4):not(#IPQ_OA_QUINS5):not(#IPQ_OA_QEQEN2):not(#IPQ_OA_QEQEN3):not(#IPQ_OA_QEQEN4):not(#IPQ_OA_QEQEN5):not(#IPQ_OA_QESUN2):not(#IPQ_OA_QESUN3):not(#IPQ_OA_QESUN4):not(#IPQ_OA_QESUN5):not(#IPQ_OA_QGRDN2):not(#IPQ_OA_QGRDN3):not(#IPQ_OA_QGRDN4):not(#IPQ_OA_QGRDN5)`,
    `${BRADFORD_EX} input`,
    `${BRADFORD_PS} input`,
    `${BRADFORD_PA} input:not(#IPQ_OA_PPTNUM)`,
    `${BRADFORD_FD} input`,
    `${BRADFORD_PD} select:not(#IPR_TITL):not(#IPR_GEND):not(#IPQ_OA_COB):not(#IPQ_OA_NAT):not(#IPQ_OA_COD):not(#IPQ_OA_ETH):not(#IPQ_OA_ALUM)`,
    `${BRADFORD_CD} select:not(#IPR_CODC):not(#IPR_COD2):not(#IPQ_OA_CORADD)`,
    `${BRADFORD_QU} select:not(#IPQ_OA_QEQEC1):not(#IPQ_OA_QESUC1):not(#IPQ_OA_QGRD1):not(#IPQ_OA_QCOM1):not(#IPQ_OA_ENGLANGT):not(#IPQ_OA_ENGTYPE):not(#IPQ_OA_IELTSLIST):not(#IPQ_OA_IELTSWRIT):not(#IPQ_OA_IELTSREAD):not(#IPQ_OA_IELTSSPEA):not(#IPQ_OA_IELTSTOT):not(#IPQ_OA_QEQEC2):not(#IPQ_OA_QEQEC3):not(#IPQ_OA_QEQEC4):not(#IPQ_OA_QEQEC5):not(#IPQ_OA_QESUC2):not(#IPQ_OA_QESUC3):not(#IPQ_OA_QESUC4):not(#IPQ_OA_QESUC5):not(#IPQ_OA_QGRD2):not(#IPQ_OA_QGRD3):not(#IPQ_OA_QGRD4):not(#IPQ_OA_QGRD5):not(#IPQ_OA_QCOM2):not(#IPQ_OA_QCOM3):not(#IPQ_OA_QCOM4):not(#IPQ_OA_QCOM5)`,
    `${BRADFORD_EX} select`,
    `${BRADFORD_PS} select`,
    `${BRADFORD_PA} select:not(#IPQ_OA_TPPTCTY):not(#IPQ_OA_VISA):not(#IPQ_OA_UKSTUDY)`,
    `${BRADFORD_FD} select:not(#IPQ_OA_TFINSUP1)`,
    `${BRADFORD_PD} textarea`,
    `${BRADFORD_CD} textarea`,
    `${BRADFORD_QU} textarea`,
    `${BRADFORD_EX} textarea:not(#IPQ_OA_CREMP):not(#IPQ_OA_CRJOB):not(#IPQ_OA_PREMP1):not(#IPQ_OA_PRJOB1):not(#IPQ_OA_PREMP2):not(#IPQ_OA_PRJOB2):not(#IPQ_OA_PREMP3):not(#IPQ_OA_PRJOB3)`,
    `${BRADFORD_PS} textarea:not(#IPQ_OA_PS)`,
    `${BRADFORD_PA} textarea`,
    `${BRADFORD_FD} textarea`,
  ],
};
const index = globalThis.SAMS_PORTALS.findIndex((portal) => portal.id === config.id);
if (index === -1) globalThis.SAMS_PORTALS.push(config);
else globalThis.SAMS_PORTALS[index] = config;
}
