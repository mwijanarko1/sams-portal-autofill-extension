{
globalThis.SAMS_PORTALS = globalThis.SAMS_PORTALS || [];
const config = {
  id: "aru",
  name: "Anglia Ruskin University",
  origins: ["https://e-vision.anglia.ac.uk"],
  // Personal Details is SIW_IPP_USR; every later section is siw_ipp_cgi.start (verified
  // live 2026-12-17, all section titles on that one pathname).
  pageMatchers: [
    "siw_ipp_lgn.login",
    "SIW_IPP_USR",
    "SIW_IPP_IPR",
    "siw_ipp_cgi.start",
  ],
  // Exact ids from live inventory 2026-12-17 (Personal Details, Education, Experience,
  // Personal Statement, Fee Details, Referees, Checklist and Declarations). The long
  // qualification and subject lists (293 and 544 options) are chosen.js widgets whose
  // hidden selects the scanner excludes, so they stay manual (Batch A review
  // 2026-12-17): no exact visible label can be required for them yet.
  selectorOverrides: {
    title: ["#IPR_TITL"],
    givenName: ["#IPR_FNM1"],
    middleName: ["#IPR_FNM2"],
    familyName: ["#IPR_SURN"],
    previousName: ["#IPQ_ADAPF01PRV01"],
    preferredGivenName: ["#IPQ_ADAPF01PRF01"],
    gender: ["#IPQ_ADAPF01GEN01"],
    // Permanent home address (no city-style fifth line; county/state stays manual below).
    permanentAddress: ["#IPR_HAD1"],
    permanentAddressLine2: ["#IPR_HAD2"],
    permanentCity: ["#IPR_HAD3"],
    permanentPostcode: ["#IPR_HAPC"],
    // Single target only (Batch A r4): the twin #IPQ_ADAPF01URC01 is blocked/manual
    // below — paired filling could contradict a locked/disabled twin.
    permanentCountry: ["#IPR_CODC"],
    // Contact address, revealed when staff answer No to living at the permanent address.
    location: ["#IPR_CAD1"],
    addressLine2: ["#IPR_CAD2"],
    city: ["#IPR_CAD3"],
    state: ["#IPR_CAD4"],
    countryName: ["#IPR_COD2"],
    phone: ["#IPR_HTEL"],
    email: ["#IPR_HAEM"],
    ethnicity: ["#IPQ_ADAPF01ETH01"],
    previouslyApplied: ["#IPQ_ADAPF01STU01"],
    // Nationality is a demonym list (plus UK National). Country of birth takes only
    // an explicit CRM value through the strict country picker below; the nationality
    // fallback is not approved for ARU (Batch A review 2026-12-17).
    nationality: ["#IPQ_ADAPF01NAT01"],
    countryOfBirth: ["#IPQ_ADAPF01COB01"],
    // Visa-history answers on Personal Details (inventoried live 2026-12-18; the
    // visa-required answer reveals the history block, previous-UK-study reveals its
    // qualification block). Each derivation answers only when the CRM settles it
    // (engine DERIVED_KEYS): visa-required No only for a UK national, UK refusal
    // under the Bangor UK-specific rule, previous UK study Yes only from a structured
    // UK previous-study destination. Their detail textareas stay manual below.
    requiresUkVisa: ["#IPQ_ADAPF01TFV01"],
    ukVisaRefusal: ["#IPQ_ADAPF01VRF01"],
    previousUkStudy: ["#IPQ_ADAPF01PUK01"],
    // Passport block 1 (revealed when the permanent-residence country is non-UK;
    // live-verified 2026-12-18). Fills only under the valid-passport gate below.
    // Passport block 2 (round 2, 2026-12-18): the suffixed reader keys fill the
    // `…02` boxes under the suffixed gate keys below. The name box derives from
    // a suffixed name view the reader does not supply, so it stays blank until
    // a reader carries givenName2/familyName2 (see aru.md).
    passportNumber: ["#IPQ_ADAPF01PSN01"],
    fullLegalName: ["#IPQ_ADAPF01PST01"],
    passportPlaceOfIssue: ["#IPQ_ADAPF01PSI01"],
    passportNumber2: ["#IPQ_ADAPF01PSN02"],
    fullLegalName2: ["#IPQ_ADAPF01PST02"],
    passportPlaceOfIssue2: ["#IPQ_ADAPF01PSI02"],
    // Date boxes pinned by override (round 2): the base keys previously
    // matched by label synonym, which suffixed keys cannot do — without the
    // pin the block-2 dates never match any control (live probe 2026-12-18).
    passportIssueDate: ["#IPQ_ADAPF01PSD01"],
    passportExpiryDate: ["#IPQ_ADAPF01PSE01"],
    passportIssueDate2: ["#IPQ_ADAPF01PSD02"],
    passportExpiryDate2: ["#IPQ_ADAPF01PSE02"],
    // Previous-UK-study qualification blocks 1-5 (round 2, 2026-12-18; block
    // fields re-inventoried live: institution and Other-subject texts are the
    // only boxes with a matching CRM source — previous-study records carry no
    // dates, grade, qualification title or visa-category key, so those boxes
    // stay manual/blocked below). The reader's previous-study records map
    // record 1 to the plain keys and records 2-5 to the suffixed keys.
    previousInstitution: ["#IPQ_ADAPF01QSN01"],
    previousInstitution2: ["#IPQ_ADAPF01QSN02"],
    previousInstitution3: ["#IPQ_ADAPF01QSN03"],
    previousInstitution4: ["#IPQ_ADAPF01QSN04"],
    previousInstitution5: ["#IPQ_ADAPF01QSN05"],
    previousSubject: ["#IPQ_ADAPF01QLO01"],
    previousSubject2: ["#IPQ_ADAPF01QLO02"],
    previousSubject3: ["#IPQ_ADAPF01QLO03"],
    previousSubject4: ["#IPQ_ADAPF01QLO04"],
    previousSubject5: ["#IPQ_ADAPF01QLO05"],
    // Qualification block 1 only. The qualification and subject chosen lists
    // (#IPQ_ADAPF01QUA01/#IPQ_ADAPF01SUB01) stay manual (Batch A review): their
    // hidden selects are excluded by the scanner, so no exact visible label can
    // be required yet; both controls are blocked below.
    institutionName: ["#IPQ_ADAPF01QUS01"],
    grade: ["#IPQ_ADAPF01GRU01"],
    startDate: ["#IPQ_ADAPF01QUB01"],
    endDate: ["#IPQ_ADAPF01QUE01"],
    // Education blocks 2-5 (round 2, 2026-12-18; ids re-verified live on the
    // Education page). The reader copies at most five education records, so
    // blocks 6-10 have no source and stay blocked below; the qualification,
    // subject and study-country chosen lists stay manual on every block.
    institutionName2: ["#IPQ_ADAPF01QUS02"],
    institutionName3: ["#IPQ_ADAPF01QUS03"],
    institutionName4: ["#IPQ_ADAPF01QUS04"],
    institutionName5: ["#IPQ_ADAPF01QUS05"],
    grade2: ["#IPQ_ADAPF01GRU02"],
    grade3: ["#IPQ_ADAPF01GRU03"],
    grade4: ["#IPQ_ADAPF01GRU04"],
    grade5: ["#IPQ_ADAPF01GRU05"],
    startDate2: ["#IPQ_ADAPF01QUB02"],
    startDate3: ["#IPQ_ADAPF01QUB03"],
    startDate4: ["#IPQ_ADAPF01QUB04"],
    startDate5: ["#IPQ_ADAPF01QUB05"],
    endDate2: ["#IPQ_ADAPF01QUE02"],
    endDate3: ["#IPQ_ADAPF01QUE03"],
    endDate4: ["#IPQ_ADAPF01QUE04"],
    endDate5: ["#IPQ_ADAPF01QUE05"],
    // "Received final certificate/transcript?" (#IPQ_ADAPF01QCM01) stays manual:
    // a past course end date does not prove the certificate was received.
    // English test answers, revealed by the test-result answer below. Only exam names
    // the rule list names exactly are chosen; anything else takes the Other option,
    // which reveals the free-text name box mapped to otherEnglishLanguageExperience.
    // The test-type select (#IPQ_ADAPF01ELP01) is a hidden chosen.js select: the
    // scanner excludes it while ARU is active, so the engine cannot set it live —
    // staff must pick the test type in the chosen widget first (verified live,
    // 2026-12-17: scores then fill). This mapping is kept, inert as a fill target,
    // because its presence in selectorOverrides is what makes withDerivedKeys
    // derive englishTestType from englishTestName (categoryAnswers below) for
    // testBodyGatePasses; removing it would leave the gate with no expected exam
    // and the scores/name would never fill.
    englishTestTaken: ["#IPQ_ADAPF01ELT01"],
    englishTestType: ["#IPQ_ADAPF01ELP01"],
    overallScore: ["#IPQ_ADAPF01EOS01"],
    listeningScore: ["#IPQ_ADAPF01ELL01"],
    readingScore: ["#IPQ_ADAPF01ELR01"],
    writingScore: ["#IPQ_ADAPF01ELW01"],
    speakingScore: ["#IPQ_ADAPF01ELS01"],
    otherEnglishLanguageExperience: ["#IPQ_ADAPF01NOT01"],
    // Employment block 1, plus blocks 2-5 from the suffixed work records
    // (round 2, 2026-12-18; ids from the 2026-12-17 live inventory — the
    // Experience page did not load this round, see aru.md).
    cvCurrentEmployer: ["#IPQ_ADAPF01EMN01"],
    cvCurrentJobTitle: ["#IPQ_ADAPF01EMT01"],
    cvWorkStartDate: ["#IPQ_ADAPF01EMB01"],
    cvWorkEndDate: ["#IPQ_ADAPF01EME01"],
    cvCurrentEmployer2: ["#IPQ_ADAPF01EMN02"],
    cvCurrentEmployer3: ["#IPQ_ADAPF01EMN03"],
    cvCurrentEmployer4: ["#IPQ_ADAPF01EMN04"],
    cvCurrentEmployer5: ["#IPQ_ADAPF01EMN05"],
    cvCurrentJobTitle2: ["#IPQ_ADAPF01EMT02"],
    cvCurrentJobTitle3: ["#IPQ_ADAPF01EMT03"],
    cvCurrentJobTitle4: ["#IPQ_ADAPF01EMT04"],
    cvCurrentJobTitle5: ["#IPQ_ADAPF01EMT05"],
    cvWorkStartDate2: ["#IPQ_ADAPF01EMB02"],
    cvWorkStartDate3: ["#IPQ_ADAPF01EMB03"],
    cvWorkStartDate4: ["#IPQ_ADAPF01EMB04"],
    cvWorkStartDate5: ["#IPQ_ADAPF01EMB05"],
    cvWorkEndDate2: ["#IPQ_ADAPF01EME02"],
    cvWorkEndDate3: ["#IPQ_ADAPF01EME03"],
    cvWorkEndDate4: ["#IPQ_ADAPF01EME04"],
    cvWorkEndDate5: ["#IPQ_ADAPF01EME05"],
    personalStatement: ["#IPQ_ADAPF01STM01"],
    // Who will be paying your fees? Only CRM funding values naming one option fill.
    funding: ["#IPQ_ADAPF01WPF01"],
    // Referee contacts take only the CRM reference record (Approved Rules). The referee
    // position, relationship and address have no CRM source and stay manual.
    referenceName: ["#IPQ_ADAPF01RON01"],
    referenceEmail: ["#IPQ_REF_EMAIL1"],
    referencePhone: ["#IPQ_ADAPF01ROT01"],
  },
  valueMaps: {
    funding: {
      "self funded": ["Yourself/ Family"],
      "self funding": ["Yourself/ Family"],
      "govt sponsored": ["Employer / Sponsor / Government Sponsor"],
      "government sponsored": ["Employer / Sponsor / Government Sponsor"],
    },
  },
  categoryAnswers: {
    englishTestType: {
      source: "englishTestName",
      rules: [
        ["^\\s*ielts(?:\\s+academic)?\\s*$", "IELTS Academic"],
        ["^\\s*(?:pearson test of english(?:\\s+academic)?(?:\\s*\\(pte academic\\))?|pte academic)\\s*$", "Pearson Test of English (PTE) Academic"],
        ["^\\s*toefl(?:\\s+ibt)?\\s*$", "TOEFL iBT"],
      ],
      fallback: "Other English qualification/test",
    },
  },
  // The test-result answer reveals the score and date boxes; the Other test choice
  // reveals its name box. The visa-required answer reveals the visa-history block and
  // previous-UK-study reveals its qualification block (kept manual below, rescanned
  // so a staff-set visa-required Yes lets the refusal answer fill in the same action).
  // One bounded rescan fills revealed controls in the same action.
  revealingKeys: ["englishTestTaken", "englishTestType", "previousUkStudy", "requiresUkVisa"],
  // Passport number, name on passport, place of issue and the split-format issue/
  // expiry text dates fill only when the valid-passport check passes (engine
  // passportGateKeys / validPassportAnswer, Bradford/LSBU pattern): possession
  // evidence plus an unexpired expiry known to month precision, and no conflicting
  // passport number already on the page.
  passportGateKeys: ["passportNumber", "passportIssueDate", "passportExpiryDate", "passportPlaceOfIssue", "fullLegalName",
    // Round 2: passport block 2 carries the same gate declaration per suffixed
    // key. Engine caveat (doc spec, aru.md): the gate still evaluates the
    // record-1 validity answer, so a valid record 1 beside an expired
    // record 2 fills block 2 — recorded as an engine spec, not hidden here.
    "passportNumber2", "passportIssueDate2", "passportExpiryDate2", "passportPlaceOfIssue2", "fullLegalName2"],
  // Per-block record guards (round 2): a suffixed block already holding a
  // value its copied record does not match stays manual whole, so records
  // never mix inside one block. Block 1 guards are unchanged from round 1
  // (none declared in round 1 for these sections).
  recordGroups: [
    ...[2, 3, 4, 5].map((n) => {
      const s = String(n).padStart(2, "0");
      return {
        selectors: {
          [`institutionName${n}`]: `#IPQ_ADAPF01QUS${s}`,
          [`grade${n}`]: `#IPQ_ADAPF01GRU${s}`,
          [`startDate${n}`]: `#IPQ_ADAPF01QUB${s}`,
          [`endDate${n}`]: `#IPQ_ADAPF01QUE${s}`,
        },
      };
    }),
    ...[2, 3, 4, 5].map((n) => {
      const s = String(n).padStart(2, "0");
      return {
        selectors: {
          [`cvCurrentEmployer${n}`]: `#IPQ_ADAPF01EMN${s}`,
          [`cvCurrentJobTitle${n}`]: `#IPQ_ADAPF01EMT${s}`,
          [`cvWorkStartDate${n}`]: `#IPQ_ADAPF01EMB${s}`,
          [`cvWorkEndDate${n}`]: `#IPQ_ADAPF01EME${s}`,
        },
      };
    }),
    ...[1, 2, 3, 4, 5].map((n) => {
      const s = String(n).padStart(2, "0");
      const suffix = n === 1 ? "" : String(n);
      return {
        selectors: {
          [`previousInstitution${suffix}`]: `#IPQ_ADAPF01QSN${s}`,
          [`previousSubject${suffix}`]: `#IPQ_ADAPF01QLO${s}`,
        },
      };
    }),
    {
      selectors: {
        passportNumber2: "#IPQ_ADAPF01PSN02",
        fullLegalName2: "#IPQ_ADAPF01PST02",
        passportPlaceOfIssue2: "#IPQ_ADAPF01PSI02",
        passportIssueDate2: "#IPQ_ADAPF01PSD02",
        passportExpiryDate2: "#IPQ_ADAPF01PSE02",
      },
    },
  ],
  // Country lists are strict-gated, and birth country takes only an explicit CRM
  // value: the nationality->birth-country derivation is excluded for this portal
  // (derivedKeyExclusions, Batch A review 2026-12-17).
  strictCountryOptions: true,
  derivedKeyExclusions: ["countryOfBirth"],
  // Test scores and the Other-test name fill only while the page's selected exam
  // matches the copied test (engine testBodyGate, LSBU pattern). When the copied
  // exam resolves to Other, option equality alone is not identity: otherNameSelector
  // additionally requires the Other-name box to be blank or to name the copied exam,
  // and the name never fills beside pre-existing populated scores while it is blank.
  testBodyGate: {
    bodySelector: "#IPQ_ADAPF01ELP01",
    otherNameSelector: "#IPQ_ADAPF01NOT01",
    keys: ["overallScore", "listeningScore", "readingScore", "writingScore", "speakingScore", "testDate", "otherEnglishLanguageExperience"],
  },
  // No multiFillKeys declaration (Batch A r4): paired permanent-country filling
  // was removed — a visible disabled/locked twin holding a different country is
  // absent from the fillable scan, so a fill-together loop could contradict it.
  // #IPQ_ADAPF01URC01 stays manual/blocked instead.
  extraSynonyms: {
    title: ["title"],
    givenName: ["first name"],
    middleName: ["middle name"],
    familyName: ["surname"],
    previousName: ["previous surname at 16th birthday"],
    preferredGivenName: ["preferred first name"],
    gender: ["gender"],
    permanentAddress: ["house name/number and street"],
    permanentCity: ["city/town"],
    permanentCountry: ["country of permanent residence"],
    location: ["house name/number and street"],
    city: ["city/town"],
    phone: ["primary contact number (e.g. mobile)", "primary contact number"],
    email: ["email address"],
    ethnicity: ["ethnic origin"],
    nationality: ["nationality"],
    countryOfBirth: ["country of birth"],
    institutionName: ["institution/school name"],
    grade: ["final/predicted grade"],
    cvCurrentEmployer: ["organisation name"],
    cvCurrentJobTitle: ["job title"],
    funding: ["who will be paying your fees?"],
    referenceName: ["name"],
    referenceEmail: ["official email"],
  },
  phoneKeepsDialPrefix: true,
  // dd/mm/yyyy verified live by the date labels themselves (Course start/end date
  // (dd/mm/yyyy), Start/End Date (dd/mm/yyyy)). CRM dates are month precision, so
  // these boxes stay blank for staff rather than inventing a day (Chester pattern).
  // The English test date box carries no format hint in its label; live-verified
  // 2026-12-18 its datepicker runs the same dd/M/yy widget as the labelled boxes
  // above, so DD/MM/YYYY is declared for it too, still gated by testBodyGate.
  // Passport issue/expiry labels carry (dd/mm/yyyy) explicitly; the valid-passport
  // gate above applies to their text fills.
  textDateFormats: [
    { key: "startDate", selector: "#IPQ_ADAPF01QUB01", format: "DD/MM/YYYY" },
    { key: "endDate", selector: "#IPQ_ADAPF01QUE01", format: "DD/MM/YYYY" },
    { key: "cvWorkStartDate", selector: "#IPQ_ADAPF01EMB01", format: "DD/MM/YYYY" },
    { key: "cvWorkEndDate", selector: "#IPQ_ADAPF01EME01", format: "DD/MM/YYYY" },
    { key: "testDate", selector: "#IPQ_ADAPF01ELD01", format: "DD/MM/YYYY" },
    { key: "passportIssueDate", selector: "#IPQ_ADAPF01PSD01", format: "DD/MM/YYYY" },
    { key: "passportExpiryDate", selector: "#IPQ_ADAPF01PSE01", format: "DD/MM/YYYY" },
    // Round 2 suffixed blocks 2-5 (same dd/mm/yyyy labels verified live on
    // Education 2026-12-18; month-precision CRM dates stay blank as above).
    ...[2, 3, 4, 5].flatMap((n) => {
      const s = String(n).padStart(2, "0");
      return [
        { key: `startDate${n}`, selector: `#IPQ_ADAPF01QUB${s}`, format: "DD/MM/YYYY" },
        { key: `endDate${n}`, selector: `#IPQ_ADAPF01QUE${s}`, format: "DD/MM/YYYY" },
        { key: `cvWorkStartDate${n}`, selector: `#IPQ_ADAPF01EMB${s}`, format: "DD/MM/YYYY" },
        { key: `cvWorkEndDate${n}`, selector: `#IPQ_ADAPF01EME${s}`, format: "DD/MM/YYYY" },
      ];
    }),
    { key: "passportIssueDate2", selector: "#IPQ_ADAPF01PSD02", format: "DD/MM/YYYY" },
    { key: "passportExpiryDate2", selector: "#IPQ_ADAPF01PSE02", format: "DD/MM/YYYY" },
  ],
  splitDates: [],
  blockedControls: [
    // Second permanent-country target: manual (Batch A r4) — paired fill could
    // contradict a locked/disabled twin holding a different country.
    "#IPQ_ADAPF01URC01",
    // Auth and navigation (draft-only policy)
    "#MUA_CODE",
    "#PASSWORD",
    "input[type='password']",
    "#prevTabButton",
    "#nextTabButton",
    "#submitbutton",
    "input[type='submit']",
    "input[type='button']",
    "button[type='submit']",
    // File uploads stay manual
    "input[type='file']",
    // Correctness confirmations about the account-held name, date of birth and email
    // (their Yes/No values are inverted on this portal), the living-at-permanent answer
    // (also inverted), disability, residence category, professional-body membership and
    // the dual-nationality select (must not take the first nationality)
    "#IPQ_ADAPF01SNC01",
    "#IPQ_ADAPF01FNC01",
    "#IPQ_ADAPF01DOB01",
    "#IPQ_ADAPF01EAD01",
    "#IPQ_ADAPF01ADS01",
    "#IPQ_ADAPF01DSB01",
    "#IPQ_ADAPF01RUK01",
    "#IPQ_ADAPF01PRM01",
    "#IPQ_ADAPF01NAT02",
    // Agent route and its id-less chosen search box (staff pick the registered agent)
    "#IPQ_ADAPF01AGS01",
    "input.chosen-search-input[aria-label*=\"agent's name\"]",
    // Permanent county has no CRM source; alternative phone and contact phone have no
    // separate source (the mapped phone is the primary contact number)
    "#IPR_HAD4",
    "#IPR_HAT3",
    "#IPR_CAT1",
    "#IPR_FNM3",
    // Education: study country is not the residence country, the grade-type select is
    // rebuilt by the qualification choice, and the remaining questions are application
    // answers (last-institution type, ULN, admission with credit, pre-sessional wish,
    // highest-qualification confirmation checkbox)
    "#IPQ_ADAPF01QUC01",
    // Qualification and subject chosen lists stay manual (Batch A review): hidden
    // selects with no exact visible label requirement yet
    "#IPQ_ADAPF01QUA01",
    "#IPQ_ADAPF01SUB01",
    // Final certificate/transcript received: a past end date cannot prove it
    "#IPQ_ADAPF01QCM01",
    "#IPQ_ADAPF01GRD01",
    "#IPQ_ADAPF01LEI01",
    "#IPQ_ADAPF01WUI01",
    "#IPQ_ADAPF01HEP01",
    "#IPQ_ADAPF01WHE01",
    "#IPQ_ADAPF01ULN01",
    "#IPQ_ADAPF01APL01",
    "#IPQ_ADAPF01PRE01",
    "#IPQ_ADAPF01HQY01",
    "#cloneQualificationFieldset",
    "#removeQualificationFieldset",
    // Qualification blocks 2-10: the chosen lists, study country, grade-type
    // and certificate boxes stay manual on every block; the institution,
    // grade and date texts fill blocks 2-5 from the suffixed records
    // (round 2) and stay blocked on blocks 6-10, beyond the reader's five
    // copied records.
    ...Array.from({ length: 9 }, (_, i) => {
      const n = String(i + 2).padStart(2, "0");
      return [
        `#IPQ_ADAPF01QUC${n}`,
        `#IPQ_ADAPF01QUA${n}`,
        `#IPQ_ADAPF01SUB${n}`,
        `#IPQ_ADAPF01GRD${n}`,
        `#IPQ_ADAPF01QCM${n}`,
      ];
    }).flat(),
    ...Array.from({ length: 5 }, (_, i) => {
      const n = String(i + 6).padStart(2, "0");
      return [
        `#IPQ_ADAPF01QUS${n}`,
        `#IPQ_ADAPF01QUB${n}`,
        `#IPQ_ADAPF01QUE${n}`,
        `#IPQ_ADAPF01GRU${n}`,
      ];
    }).flat(),
    // Personal Details visa branches (inventoried live 2026-12-18): UK entry
    // date, 3-year residence, settled/pending EU statuses, current immigration status
    // and its expiry, and visa-history answers/detail textareas have no settling
    // CRM source (CRM visa history measures a past visa, not the current status
    // list; the mapped TFV01/VRF01/PUK01 answers above are the derivations).
    // Passport block 2 and the previous-UK-study institution/subject texts now
    // fill from their own records (round 2, above); the rest of the
    // previous-UK-study blocks stays blocked as noted at their entries below.
    "#IPQ_ADAPF01RUK03",
    "#IPQ_ADAPF01UKR01",
    "#IPQ_ADAPF01RUK02",
    "#IPQ_ADAPF01EUP01",
    "#IPQ_ADAPF01CIS01",
    "#IPQ_ADAPF01CIS02",
    "#IPQ_ADAPF01VUK01",
    "#IPQ_ADAPF01VUK02",
    "#IPQ_ADAPF01VPD01",
    "#IPQ_ADAPF01VPD02",
    "#IPQ_ADAPF01VRF02",
    "#IPQ_ADAPF01VRO01",
    "#IPQ_ADAPF01RES02",
    // Passport block 2 fills from the suffixed passport record (round 2,
    // under the suffixed gate keys above); only its add/remove buttons stay
    // manual. The previous-UK-study blocks keep every field blocked except
    // the institution text (QSN) and Other-subject text (QLO), mapped above
    // from the previous-study records: there is no CRM source for their
    // country (constituent-only list), qualification/subject chosen lists,
    // qualification title, dates, grade, certificate, expected date or
    // visa category (2026-12-18 re-inventory).
    "#addPassport",
    "#removePassport",
    "#IPQ_ADAPF01CWS01",
    "#IPQ_ADAPF01SBJ01",
    "#IPQ_ADAPF01OQU01",
    "#IPQ_ADAPF01QLF01",
    "#IPQ_ADAPF01QLB01",
    "#IPQ_ADAPF01QLE01",
    "#IPQ_ADAPF01FGD01",
    "#IPQ_ADAPF01FGU01",
    "#IPQ_ADAPF01COM01",
    "#IPQ_ADAPF01EQD01",
    "#IPQ_ADAPF01VAT01",
    ...Array.from({ length: 4 }, (_, i) => {
      const n = String(i + 2).padStart(2, "0");
      return [
        `#IPQ_ADAPF01CWS${n}`,
        `#IPQ_ADAPF01SBJ${n}`,
        `#IPQ_ADAPF01OQU${n}`,
        `#IPQ_ADAPF01QLF${n}`,
        `#IPQ_ADAPF01QLB${n}`,
        `#IPQ_ADAPF01QLE${n}`,
        `#IPQ_ADAPF01FGD${n}`,
        `#IPQ_ADAPF01FGU${n}`,
        `#IPQ_ADAPF01COM${n}`,
        `#IPQ_ADAPF01EQD${n}`,
        `#IPQ_ADAPF01VAT${n}`,
      ];
    }).flat(),
    // Revealed-by-answer extras with no CRM source: ARU student id (revealed by the
    // previously-studied answer), the agent picker and agency free text (revealed by
    // the agent answer; the picker is a staff chosen search), professional/regulator
    // name and registration number (revealed by the membership answer), and the
    // hidden email retype box (staff retype confirmation)
    "#IPQ_ADAPF01STU02",
    "#IPQ_ADAPF01AGN01",
    "#IPQ_ADAPF01AGN02",
    "#IPQ_ADAPF01PRB01",
    "#IPQ_ADAPF01PRN01",
    "#IPQ_ADAPF01RTE01",
    // English test branch extras with no safe CRM target (report number, test country,
    // and the booked/planned-test branch; the test date is mapped above under the gate)
    "#IPQ_ADAPF01ETN01",
    "#IPQ_ADAPF01ELC01",
    "#IPQ_ADAPF01ELE01",
    "#IPQ_ADAPF01ECT01",
    "#IPQ_ADAPF01EEP01",
    // Experience extras with no CRM source
    "#IPQ_ADAPF01EMR01",
    "#IPQ_ADAPF01EMA01",
    "#IPQ_ADAPF01EMC01",
    "#IPQ_ADAPF01EOE01",
    // Employment blocks 2-5: employer, job title and dates fill from the
    // suffixed work records (round 2); responsibilities, employer address
    // and employer country have no CRM source on any block.
    ...Array.from({ length: 4 }, (_, i) => {
      const n = String(i + 2).padStart(2, "0");
      return [
        `#IPQ_ADAPF01EMR${n}`,
        `#IPQ_ADAPF01EMA${n}`,
        `#IPQ_ADAPF01EMC${n}`,
      ];
    }).flat(),
    // Fee partner free text
    "#IPQ_ADAPF01EPP01",
    // Referee position, relationship and address have no CRM source
    "#IPQ_ADAPF01ROP01",
    "#IPQ_ADAPF01ROL01",
    "#IPQ_ADAPF01ROA01",
    "#IPQ_ADAPF01ROA02",
    "#IPQ_ADAPF01ROA03",
    "#IPQ_ADAPF01ROA04",
    "#IPQ_ADAPF01ROA05",
    "#IPQ_ADAPF01ROC01",
    // Declaration checkboxes
    "#IPQ_ADAPF01UAS01",
    "#IPQ_ADAPF01IPC01",
  ],
};
const index = globalThis.SAMS_PORTALS.findIndex((portal) => portal.id === config.id);
if (index === -1) globalThis.SAMS_PORTALS.push(config);
else globalThis.SAMS_PORTALS[index] = config;
}
