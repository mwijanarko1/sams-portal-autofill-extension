{
globalThis.SAMS_PORTALS = globalThis.SAMS_PORTALS || [];
// One themed SITS form (SIW_IPP_IPR) holds all nine tabs in a single document;
// panels are #tabPersonal, #tabCourse, #tabQuals, #tabEmployment, #tabStatement,
// #tabFinance, #tabReferees, #tabAdditional and #tabDeclaration (live-verified
// 2026-12-18, 367 non-hidden controls in the DOM). Every mapped selector below is
// scoped to its panel, and the engine's allowedContainers guard refuses controls
// outside the six fillable panels, so the Course displays, the Additional panel
// and the Declaration panel stay manual whole even if they reuse a mapped id.
const KEELE_PERSONAL = "#tabPersonal";
const KEELE_QUALS = "#tabQuals";
const KEELE_EMPLOYMENT = "#tabEmployment";
const KEELE_STATEMENT = "#tabStatement";
const KEELE_FINANCE = "#tabFinance";
const KEELE_REFEREES = "#tabReferees";
const config = {
  id: "keele",
  name: "Keele University",
  origins: ["https://scims.keele.ac.uk"],
  // One themed SITS form (SIW_IPP_IPR) holds all nine tabs; tabs switch panels in the
  // same document. Login and the user-details pages keep generic matching blocked by auth.
  pageMatchers: [
    "siw_ipp_lgn.login",
    "SIW_IPP_USR",
    "SIW_IPP_IPR",
  ],
  // Exact ids from live inventory 2026-12-17 on scims.keele.ac.uk (all nine tabs),
  // re-walked live 2026-12-18 (hidden Personal immigration branch and Qualifications
  // English branch inventoried in full). Policy (full-coverage rule, 2026-12-18):
  // every portal control with a matching CRM source is mapped; a mapped control fills
  // only when the source settles the answer (evidence/exact/conflict gates stay), and
  // stays blank otherwise.
  selectorOverrides: {
    title: [`${KEELE_PERSONAL} #IPR_TITL`],
    givenName: [`${KEELE_PERSONAL} #IPR_FNM1`],
    middleName: [`${KEELE_PERSONAL} #IPR_FNM2`],
    familyName: [`${KEELE_PERSONAL} #IPR_SURN`],
    previousName: [`${KEELE_PERSONAL} #IPQ_OLA_PREV_SNA`],
    gender: [`${KEELE_PERSONAL} #IPR_GEND`],
    dateOfBirth: [`${KEELE_PERSONAL} #IPR_DOB`],
    nationality: [`${KEELE_PERSONAL} #IPQ_OLA_NAT`],
    // Explicit CRM birth country only, through the strict country picker below; the
    // nationality fallback is not approved for Keele (Batch A review 2026-12-17).
    countryOfBirth: [`${KEELE_PERSONAL} #IPQ_OLA_COB`],
    // Country of domicile follows the present address country (derived currentDomicile).
    // The 251-option list splits the UK with no umbrella option, so an umbrella CRM
    // country stays blank here (exact constituents only; live-verified 2026-12-17).
    currentDomicile: [`${KEELE_PERSONAL} #IPQ_OLA_COD`],
    previouslyApplied: [`${KEELE_PERSONAL} input[name='IPQ_OLA_PREVAPP']`],
    // Hidden Personal immigration branch (full-coverage rule 2026-12-18). Each
    // derivation answers only what the CRM record settles, blank otherwise:
    // requiresUkVisa No only for a UK national (LSBU rule); ukVisaRefusal Yes only
    // for a UK-specific refusal record and No only for an explicit no-refusal
    // history (Bangor rule); previousUkStudy Yes only when the structured
    // previous-study destination resolves to the United Kingdom (LSBU rule).
    requiresUkVisa: [`${KEELE_PERSONAL} input[name='IPQ_OLA_NEEDVISA']`],
    ukVisaRefusal: [`${KEELE_PERSONAL} input[name='IPQ_OLA_UKENTRY']`],
    previousUkStudy: [`${KEELE_PERSONAL} input[name='IPQ_OLA_PRESTUDY']`],
    // Home address takes the CRM permanent address (five lines; the engine derives
    // lines 2-4, line 5 has no CRM key and stays manual). There is no city control.
    permanentAddress: [`${KEELE_PERSONAL} #IPR_HAD1`],
    permanentAddressLine2: [`${KEELE_PERSONAL} #IPR_HAD2`],
    permanentAddressLine3: [`${KEELE_PERSONAL} #IPR_HAD3`],
    permanentAddressLine4: [`${KEELE_PERSONAL} #IPR_HAD4`],
    permanentPostcode: [`${KEELE_PERSONAL} #IPR_HAPC`],
    permanentCountry: [`${KEELE_PERSONAL} #IPR_CODC`],
    // Contact address takes the CRM present address. Neither falls back to the other.
    location: [`${KEELE_PERSONAL} #IPR_CAD1`],
    addressLine2: [`${KEELE_PERSONAL} #IPR_CAD2`],
    addressLine3: [`${KEELE_PERSONAL} #IPR_CAD3`],
    addressLine4: [`${KEELE_PERSONAL} #IPR_CAD4`],
    postcode: [`${KEELE_PERSONAL} #IPR_CAPC`],
    countryName: [`${KEELE_PERSONAL} #IPR_COD2`],
    phone: [`${KEELE_PERSONAL} #IPR_HAT3`, `${KEELE_PERSONAL} #IPR_HTEL`],
    // Home email only; the contact email has no separate CRM source. The login-email
    // note on the page says this box does not change the sign-in address.
    email: [`${KEELE_PERSONAL} #IPR_HAEM`],
    // Qualification block 1 only. There is no institution-attended box on this portal;
    // the Awarding Body box is blocked below (it names the awarding university, which
    // the CRM institution field does not settle).
    degree: [`${KEELE_QUALS} #IPQ_OLA_Q1_EQEN`],
    major: [`${KEELE_QUALS} #IPQ_OLA_Q1_SUBJ`],
    graduationYear: [`${KEELE_QUALS} #IPQ_OLA_Q1_YEAR`],
    startDate: [`${KEELE_QUALS} #IPQ_OLA_Q1_SDAT`],
    endDate: [`${KEELE_QUALS} #IPQ_OLA_Q1_EDAT`],
    // The final grade fills only under the obtainedQualification control gate below:
    // the CRM education end date must be definitely in the past, so a predicted grade
    // (a future or unsettled end date) never fills. Staff still answer Outcome Known
    // themselves (that radio stays blocked); the grade box it reveals then fills on
    // the next pass. Type of Qualification (Academic/Professional) stays manual:
    // any nonempty CRM degree answered Academic, including professional degrees.
    grade: [`${KEELE_QUALS} #IPQ_OLA_Q1_RES`],
    // Qualification blocks 2-10 (round 2, 2026-12-18): suffixed CRM keys.
    // The reader copies at most five education records (records 6-10 stay
    // blank until it does); grade<n> carries the same obtainedQualification
    // gate as block 1 (see controlGates) and a per-block record guard.
    // Type/Outcome radios, mode, units and registration stay manual per block.
    degree2: [`${KEELE_QUALS} #IPQ_OLA_Q2_EQEN`],
    major2: [`${KEELE_QUALS} #IPQ_OLA_Q2_SUBJ`],
    graduationYear2: [`${KEELE_QUALS} #IPQ_OLA_Q2_YEAR`],
    startDate2: [`${KEELE_QUALS} #IPQ_OLA_Q2_SDAT`],
    endDate2: [`${KEELE_QUALS} #IPQ_OLA_Q2_EDAT`],
    grade2: [`${KEELE_QUALS} #IPQ_OLA_Q2_RES`],
    degree3: [`${KEELE_QUALS} #IPQ_OLA_Q3_EQEN`],
    major3: [`${KEELE_QUALS} #IPQ_OLA_Q3_SUBJ`],
    graduationYear3: [`${KEELE_QUALS} #IPQ_OLA_Q3_YEAR`],
    startDate3: [`${KEELE_QUALS} #IPQ_OLA_Q3_SDAT`],
    endDate3: [`${KEELE_QUALS} #IPQ_OLA_Q3_EDAT`],
    grade3: [`${KEELE_QUALS} #IPQ_OLA_Q3_RES`],
    degree4: [`${KEELE_QUALS} #IPQ_OLA_Q4_EQEN`],
    major4: [`${KEELE_QUALS} #IPQ_OLA_Q4_SUBJ`],
    graduationYear4: [`${KEELE_QUALS} #IPQ_OLA_Q4_YEAR`],
    startDate4: [`${KEELE_QUALS} #IPQ_OLA_Q4_SDAT`],
    endDate4: [`${KEELE_QUALS} #IPQ_OLA_Q4_EDAT`],
    grade4: [`${KEELE_QUALS} #IPQ_OLA_Q4_RES`],
    degree5: [`${KEELE_QUALS} #IPQ_OLA_Q5_EQEN`],
    major5: [`${KEELE_QUALS} #IPQ_OLA_Q5_SUBJ`],
    graduationYear5: [`${KEELE_QUALS} #IPQ_OLA_Q5_YEAR`],
    startDate5: [`${KEELE_QUALS} #IPQ_OLA_Q5_SDAT`],
    endDate5: [`${KEELE_QUALS} #IPQ_OLA_Q5_EDAT`],
    grade5: [`${KEELE_QUALS} #IPQ_OLA_Q5_RES`],
    degree6: [`${KEELE_QUALS} #IPQ_OLA_Q6_EQEN`],
    major6: [`${KEELE_QUALS} #IPQ_OLA_Q6_SUBJ`],
    graduationYear6: [`${KEELE_QUALS} #IPQ_OLA_Q6_YEAR`],
    startDate6: [`${KEELE_QUALS} #IPQ_OLA_Q6_SDAT`],
    endDate6: [`${KEELE_QUALS} #IPQ_OLA_Q6_EDAT`],
    grade6: [`${KEELE_QUALS} #IPQ_OLA_Q6_RES`],
    degree7: [`${KEELE_QUALS} #IPQ_OLA_Q7_EQEN`],
    major7: [`${KEELE_QUALS} #IPQ_OLA_Q7_SUBJ`],
    graduationYear7: [`${KEELE_QUALS} #IPQ_OLA_Q7_YEAR`],
    startDate7: [`${KEELE_QUALS} #IPQ_OLA_Q7_SDAT`],
    endDate7: [`${KEELE_QUALS} #IPQ_OLA_Q7_EDAT`],
    grade7: [`${KEELE_QUALS} #IPQ_OLA_Q7_RES`],
    degree8: [`${KEELE_QUALS} #IPQ_OLA_Q8_EQEN`],
    major8: [`${KEELE_QUALS} #IPQ_OLA_Q8_SUBJ`],
    graduationYear8: [`${KEELE_QUALS} #IPQ_OLA_Q8_YEAR`],
    startDate8: [`${KEELE_QUALS} #IPQ_OLA_Q8_SDAT`],
    endDate8: [`${KEELE_QUALS} #IPQ_OLA_Q8_EDAT`],
    grade8: [`${KEELE_QUALS} #IPQ_OLA_Q8_RES`],
    degree9: [`${KEELE_QUALS} #IPQ_OLA_Q9_EQEN`],
    major9: [`${KEELE_QUALS} #IPQ_OLA_Q9_SUBJ`],
    graduationYear9: [`${KEELE_QUALS} #IPQ_OLA_Q9_YEAR`],
    startDate9: [`${KEELE_QUALS} #IPQ_OLA_Q9_SDAT`],
    endDate9: [`${KEELE_QUALS} #IPQ_OLA_Q9_EDAT`],
    grade9: [`${KEELE_QUALS} #IPQ_OLA_Q9_RES`],
    degree10: [`${KEELE_QUALS} #IPQ_OLA_Q10_EQEN`],
    major10: [`${KEELE_QUALS} #IPQ_OLA_Q10_SUBJ`],
    graduationYear10: [`${KEELE_QUALS} #IPQ_OLA_Q10_YEAR`],
    startDate10: [`${KEELE_QUALS} #IPQ_OLA_Q10_SDAT`],
    endDate10: [`${KEELE_QUALS} #IPQ_OLA_Q10_EDAT`],
    grade10: [`${KEELE_QUALS} #IPQ_OLA_Q10_RES`],
    englishFirstLanguage: [`${KEELE_QUALS} input[name='IPQ_OLA_FST_LANG']`],
    // English branch of the Qualifications panel (inventoried 2026-12-18). Having a
    // qualification answers from the CRM test record; the type select takes an exact
    // category answer (categoryAnswers below) and the date/scores/Other-name fill
    // only while the selected type matches the copied test (testBodyGate), guarded
    // against mixing sittings (recordGroups below). The planned-qualification,
    // TOEIC and pre-sessional-wish branches stay manual (blocked below).
    englishTestTaken: [`${KEELE_QUALS} input[name='IPQ_OLA_EL_HEQ']`],
    englishTestType: [`${KEELE_QUALS} #IPQ_OLA_EL_QUAL`],
    otherEnglishLanguageExperience: [`${KEELE_QUALS} #IPQ_OLA_EL_QUOTH`],
    overallScore: [`${KEELE_QUALS} #IPQ_OLA_EL_GRADE`],
    readingScore: [`${KEELE_QUALS} #IPQ_OLA_EL_READ`],
    writingScore: [`${KEELE_QUALS} #IPQ_OLA_EL_WRITE`],
    listeningScore: [`${KEELE_QUALS} #IPQ_OLA_EL_LIST`],
    speakingScore: [`${KEELE_QUALS} #IPQ_OLA_EL_SPEAK`],
    // Employment block 1, revealed by the work-experience radio staff answer first.
    cvCurrentEmployer: [`${KEELE_EMPLOYMENT} #IPQ_OLA_E1_ORG`],
    cvCurrentJobTitle: [`${KEELE_EMPLOYMENT} #IPQ_OLA_E1_TITLE`],
    cvWorkStartDate: [`${KEELE_EMPLOYMENT} #IPQ_OLA_E1_SDAT`],
    cvWorkEndDate: [`${KEELE_EMPLOYMENT} #IPQ_OLA_E1_EDAT`],
    // Employment blocks 2-5 (round 2, 2026-12-18): suffixed CRM keys with
    // per-block record guards below. Current-employer radios, duties text
    // and the work-experience gate stay manual (no CRM source).
    cvCurrentEmployer2: [`${KEELE_EMPLOYMENT} #IPQ_OLA_E2_ORG`],
    cvCurrentJobTitle2: [`${KEELE_EMPLOYMENT} #IPQ_OLA_E2_TITLE`],
    cvWorkStartDate2: [`${KEELE_EMPLOYMENT} #IPQ_OLA_E2_SDAT`],
    cvWorkEndDate2: [`${KEELE_EMPLOYMENT} #IPQ_OLA_E2_EDAT`],
    cvCurrentEmployer3: [`${KEELE_EMPLOYMENT} #IPQ_OLA_E3_ORG`],
    cvCurrentJobTitle3: [`${KEELE_EMPLOYMENT} #IPQ_OLA_E3_TITLE`],
    cvWorkStartDate3: [`${KEELE_EMPLOYMENT} #IPQ_OLA_E3_SDAT`],
    cvWorkEndDate3: [`${KEELE_EMPLOYMENT} #IPQ_OLA_E3_EDAT`],
    cvCurrentEmployer4: [`${KEELE_EMPLOYMENT} #IPQ_OLA_E4_ORG`],
    cvCurrentJobTitle4: [`${KEELE_EMPLOYMENT} #IPQ_OLA_E4_TITLE`],
    cvWorkStartDate4: [`${KEELE_EMPLOYMENT} #IPQ_OLA_E4_SDAT`],
    cvWorkEndDate4: [`${KEELE_EMPLOYMENT} #IPQ_OLA_E4_EDAT`],
    cvCurrentEmployer5: [`${KEELE_EMPLOYMENT} #IPQ_OLA_E5_ORG`],
    cvCurrentJobTitle5: [`${KEELE_EMPLOYMENT} #IPQ_OLA_E5_TITLE`],
    cvWorkStartDate5: [`${KEELE_EMPLOYMENT} #IPQ_OLA_E5_SDAT`],
    cvWorkEndDate5: [`${KEELE_EMPLOYMENT} #IPQ_OLA_E5_EDAT`],
    personalStatement: [`${KEELE_STATEMENT} #IPQ_OLA_PER_STMT`],
    // How will your studies be financed? Only self-funded CRM values name one option here.
    funding: [`${KEELE_FINANCE} #IPQ_OLA_F1_FIN`],
    // Finance rows 2-4 (round 2, 2026-12-18): suffixed funding keys. The
    // reader copies one funding value today, so rows 2-4 stay blank until
    // a further funding source is copied; the valueMaps below keep the
    // same self-funded-only rule if one ever arrives.
    funding2: [`${KEELE_FINANCE} #IPQ_OLA_F2_FIN`],
    funding3: [`${KEELE_FINANCE} #IPQ_OLA_F3_FIN`],
    funding4: [`${KEELE_FINANCE} #IPQ_OLA_F4_FIN`],
    // Referee 1 email and telephone take only the CRM reference record (Approved Rules).
    // The name boxes split forename/surname from the same record via the
    // referenceFirstName/referenceLastName derivations (round 2, 2026-12-18):
    // a single-token name fills only the surname box, never an invented split.
    referenceEmail: [`${KEELE_REFEREES} #IPQ_OLA_R1_EMAIL`],
    referencePhone: [`${KEELE_REFEREES} #IPQ_OLA_R1_TEL`],
    referenceFirstName: [`${KEELE_REFEREES} #IPQ_OLA_R1_FNAME`],
    referenceLastName: [`${KEELE_REFEREES} #IPQ_OLA_R1_SNAME`],
    // Referee 2 takes the suffixed second reference record the same way
    // (round 2): email/telephone from referenceEmail2/referencePhone2 and
    // split names from the suffixed derivations. Title, job, relationship
    // and address boxes stay manual (no CRM source).
    referenceEmail2: [`${KEELE_REFEREES} #IPQ_OLA_R2_EMAIL`],
    referencePhone2: [`${KEELE_REFEREES} #IPQ_OLA_R2_TEL`],
    referenceFirstName2: [`${KEELE_REFEREES} #IPQ_OLA_R2_FNAME`],
    referenceLastName2: [`${KEELE_REFEREES} #IPQ_OLA_R2_SNAME`],
  },
  valueMaps: {
    funding: {
      "self funded": ["Yourself"],
      "self funding": ["Yourself"],
    },
    funding2: {
      "self funded": ["Yourself"],
      "self funding": ["Yourself"],
    },
    funding3: {
      "self funded": ["Yourself"],
      "self funding": ["Yourself"],
    },
    funding4: {
      "self funded": ["Yourself"],
      "self funding": ["Yourself"],
    },
  },
  categoryAnswers: {
    // Leading exam token only (Bradford lesson). CAE matches its token anywhere in
    // the copied name ("Cambridge Advanced English (CAE)"); anything else takes
    // Other, whose name box then takes the CRM test name.
    englishTestType: {
      source: "englishTestName",
      rules: [
        ["^\\s*ielts\\b", "International English Language Testing System"],
        ["^\\s*(pte|pearson)\\b", "Pearson Test of English"],
        ["^\\s*toefl\\b", "Test of English as a Foreign Language"],
        ["\\b(c1 advanced|cae)\\b", "Cambridge Advanced English"],
        ["^\\s*gcse\\b", "GCSE English Language"],
        ["^\\s*igcse\\b", "IGCSE English Language"],
      ],
      fallback: "Other",
    },
  },
  // The grade box fills only for an obtained qualification (CRM end date definitely
  // in the past); predicted grades stay blank for staff.
  controlGates: [
    { selector: `${KEELE_QUALS} #IPQ_OLA_Q1_RES`, condition: "obtainedQualification" },
    // Blocks 2-10 carry the same obtained gate (round 2). The engine
    // condition reads the record-1 endDate for every block today; a
    // suffix-aware gate (endDate<n>) is the ENGINE-BLOCKER spec in the map,
    // so a later block can stay blank while its own record has ended.
    { selector: `${KEELE_QUALS} #IPQ_OLA_Q2_RES`, condition: "obtainedQualification", dateKey: "endDate2" },
    { selector: `${KEELE_QUALS} #IPQ_OLA_Q3_RES`, condition: "obtainedQualification", dateKey: "endDate3" },
    { selector: `${KEELE_QUALS} #IPQ_OLA_Q4_RES`, condition: "obtainedQualification", dateKey: "endDate4" },
    { selector: `${KEELE_QUALS} #IPQ_OLA_Q5_RES`, condition: "obtainedQualification", dateKey: "endDate5" },
    { selector: `${KEELE_QUALS} #IPQ_OLA_Q6_RES`, condition: "obtainedQualification", dateKey: "endDate6" },
    { selector: `${KEELE_QUALS} #IPQ_OLA_Q7_RES`, condition: "obtainedQualification", dateKey: "endDate7" },
    { selector: `${KEELE_QUALS} #IPQ_OLA_Q8_RES`, condition: "obtainedQualification", dateKey: "endDate8" },
    { selector: `${KEELE_QUALS} #IPQ_OLA_Q9_RES`, condition: "obtainedQualification", dateKey: "endDate9" },
    { selector: `${KEELE_QUALS} #IPQ_OLA_Q10_RES`, condition: "obtainedQualification", dateKey: "endDate10" },
  ],
  // English date and scores fill only while the qualification selected on the page
  // matches the copied test (testBodyGate, also applied to the text test date).
  testBodyGate: {
    bodySelector: `${KEELE_QUALS} #IPQ_OLA_EL_QUAL`,
    keys: ["testDate", "overallScore", "readingScore", "writingScore", "listeningScore", "speakingScore", "otherEnglishLanguageExperience"],
  },
  // Answers that reveal more controls, in chain order: a No first-language answer
  // reveals the English-qualification radio, its Yes reveals the type/scores branch,
  // and picking the type lets the gated details fill, so the engine rescans after
  // each in the same Autofill action. The Outcome Known, work-experience and
  // current-employer radios stay manual for staff, so no rescan is declared for them.
  revealingKeys: ["englishFirstLanguage", "englishTestTaken", "englishTestType"],
  // Country lists are strict-gated, and birth country takes only an explicit CRM
  // value: the nationality->birth-country derivation is excluded for this portal
  // (derivedKeyExclusions, Batch A review 2026-12-17).
  strictCountryOptions: true,
  derivedKeyExclusions: ["countryOfBirth"],
  // Employment block 1 must never mix records: once staff open it, an existing
  // employer record that disagrees with the copied record (or holds a value the
  // copied record lacks) leaves employer, job title and both dates manual whole,
  // so no copied title or date can join another record's employer (Chester pattern).
  // The English block carries the same guard against mixing sittings (Huddersfield
  // pattern): any populated date/score that disagrees with the copied test leaves
  // the whole English block manual.
  recordGroups: [
    {
      selectors: {
        cvCurrentEmployer: `${KEELE_EMPLOYMENT} #IPQ_OLA_E1_ORG`,
        cvCurrentJobTitle: `${KEELE_EMPLOYMENT} #IPQ_OLA_E1_TITLE`,
        cvWorkStartDate: `${KEELE_EMPLOYMENT} #IPQ_OLA_E1_SDAT`,
        cvWorkEndDate: `${KEELE_EMPLOYMENT} #IPQ_OLA_E1_EDAT`,
      },
    },
    {
      selectors: {
        testDate: `${KEELE_QUALS} #IPQ_OLA_EL_DOA`,
        overallScore: `${KEELE_QUALS} #IPQ_OLA_EL_GRADE`,
        readingScore: `${KEELE_QUALS} #IPQ_OLA_EL_READ`,
        writingScore: `${KEELE_QUALS} #IPQ_OLA_EL_WRITE`,
        listeningScore: `${KEELE_QUALS} #IPQ_OLA_EL_LIST`,
        speakingScore: `${KEELE_QUALS} #IPQ_OLA_EL_SPEAK`,
      },
    },
    {
      // Grade must never land beside a different qualification already on the
      // form (Codex re-review 2026-12-18): a populated Qualification/Subject
      // that disagrees with the copied record blocks the grade whole.
      selectors: {
        grade: `${KEELE_QUALS} #IPQ_OLA_Q1_RES`,
        degree: `${KEELE_QUALS} #IPQ_OLA_Q1_EQEN`,
        major: `${KEELE_QUALS} #IPQ_OLA_Q1_SUBJ`,
        graduationYear: `${KEELE_QUALS} #IPQ_OLA_Q1_YEAR`,
        startDate: `${KEELE_QUALS} #IPQ_OLA_Q1_SDAT`,
        endDate: `${KEELE_QUALS} #IPQ_OLA_Q1_EDAT`,
      },
    },
    // Suffixed blocks (round 2) carry the same per-block record guards:
    // a populated value from a different record leaves that block manual.
    {
      selectors: {
        grade2: `${KEELE_QUALS} #IPQ_OLA_Q2_RES`,
        degree2: `${KEELE_QUALS} #IPQ_OLA_Q2_EQEN`,
        major2: `${KEELE_QUALS} #IPQ_OLA_Q2_SUBJ`,
        graduationYear2: `${KEELE_QUALS} #IPQ_OLA_Q2_YEAR`,
        startDate2: `${KEELE_QUALS} #IPQ_OLA_Q2_SDAT`,
        endDate2: `${KEELE_QUALS} #IPQ_OLA_Q2_EDAT`,
      },
    },
    {
      selectors: {
        grade3: `${KEELE_QUALS} #IPQ_OLA_Q3_RES`,
        degree3: `${KEELE_QUALS} #IPQ_OLA_Q3_EQEN`,
        major3: `${KEELE_QUALS} #IPQ_OLA_Q3_SUBJ`,
        graduationYear3: `${KEELE_QUALS} #IPQ_OLA_Q3_YEAR`,
        startDate3: `${KEELE_QUALS} #IPQ_OLA_Q3_SDAT`,
        endDate3: `${KEELE_QUALS} #IPQ_OLA_Q3_EDAT`,
      },
    },
    {
      selectors: {
        grade4: `${KEELE_QUALS} #IPQ_OLA_Q4_RES`,
        degree4: `${KEELE_QUALS} #IPQ_OLA_Q4_EQEN`,
        major4: `${KEELE_QUALS} #IPQ_OLA_Q4_SUBJ`,
        graduationYear4: `${KEELE_QUALS} #IPQ_OLA_Q4_YEAR`,
        startDate4: `${KEELE_QUALS} #IPQ_OLA_Q4_SDAT`,
        endDate4: `${KEELE_QUALS} #IPQ_OLA_Q4_EDAT`,
      },
    },
    {
      selectors: {
        grade5: `${KEELE_QUALS} #IPQ_OLA_Q5_RES`,
        degree5: `${KEELE_QUALS} #IPQ_OLA_Q5_EQEN`,
        major5: `${KEELE_QUALS} #IPQ_OLA_Q5_SUBJ`,
        graduationYear5: `${KEELE_QUALS} #IPQ_OLA_Q5_YEAR`,
        startDate5: `${KEELE_QUALS} #IPQ_OLA_Q5_SDAT`,
        endDate5: `${KEELE_QUALS} #IPQ_OLA_Q5_EDAT`,
      },
    },
    {
      selectors: {
        grade6: `${KEELE_QUALS} #IPQ_OLA_Q6_RES`,
        degree6: `${KEELE_QUALS} #IPQ_OLA_Q6_EQEN`,
        major6: `${KEELE_QUALS} #IPQ_OLA_Q6_SUBJ`,
        graduationYear6: `${KEELE_QUALS} #IPQ_OLA_Q6_YEAR`,
        startDate6: `${KEELE_QUALS} #IPQ_OLA_Q6_SDAT`,
        endDate6: `${KEELE_QUALS} #IPQ_OLA_Q6_EDAT`,
      },
    },
    {
      selectors: {
        grade7: `${KEELE_QUALS} #IPQ_OLA_Q7_RES`,
        degree7: `${KEELE_QUALS} #IPQ_OLA_Q7_EQEN`,
        major7: `${KEELE_QUALS} #IPQ_OLA_Q7_SUBJ`,
        graduationYear7: `${KEELE_QUALS} #IPQ_OLA_Q7_YEAR`,
        startDate7: `${KEELE_QUALS} #IPQ_OLA_Q7_SDAT`,
        endDate7: `${KEELE_QUALS} #IPQ_OLA_Q7_EDAT`,
      },
    },
    {
      selectors: {
        grade8: `${KEELE_QUALS} #IPQ_OLA_Q8_RES`,
        degree8: `${KEELE_QUALS} #IPQ_OLA_Q8_EQEN`,
        major8: `${KEELE_QUALS} #IPQ_OLA_Q8_SUBJ`,
        graduationYear8: `${KEELE_QUALS} #IPQ_OLA_Q8_YEAR`,
        startDate8: `${KEELE_QUALS} #IPQ_OLA_Q8_SDAT`,
        endDate8: `${KEELE_QUALS} #IPQ_OLA_Q8_EDAT`,
      },
    },
    {
      selectors: {
        grade9: `${KEELE_QUALS} #IPQ_OLA_Q9_RES`,
        degree9: `${KEELE_QUALS} #IPQ_OLA_Q9_EQEN`,
        major9: `${KEELE_QUALS} #IPQ_OLA_Q9_SUBJ`,
        graduationYear9: `${KEELE_QUALS} #IPQ_OLA_Q9_YEAR`,
        startDate9: `${KEELE_QUALS} #IPQ_OLA_Q9_SDAT`,
        endDate9: `${KEELE_QUALS} #IPQ_OLA_Q9_EDAT`,
      },
    },
    {
      selectors: {
        grade10: `${KEELE_QUALS} #IPQ_OLA_Q10_RES`,
        degree10: `${KEELE_QUALS} #IPQ_OLA_Q10_EQEN`,
        major10: `${KEELE_QUALS} #IPQ_OLA_Q10_SUBJ`,
        graduationYear10: `${KEELE_QUALS} #IPQ_OLA_Q10_YEAR`,
        startDate10: `${KEELE_QUALS} #IPQ_OLA_Q10_SDAT`,
        endDate10: `${KEELE_QUALS} #IPQ_OLA_Q10_EDAT`,
      },
    },
    {
      selectors: {
        cvCurrentEmployer2: `${KEELE_EMPLOYMENT} #IPQ_OLA_E2_ORG`,
        cvCurrentJobTitle2: `${KEELE_EMPLOYMENT} #IPQ_OLA_E2_TITLE`,
        cvWorkStartDate2: `${KEELE_EMPLOYMENT} #IPQ_OLA_E2_SDAT`,
        cvWorkEndDate2: `${KEELE_EMPLOYMENT} #IPQ_OLA_E2_EDAT`,
      },
    },
    {
      selectors: {
        cvCurrentEmployer3: `${KEELE_EMPLOYMENT} #IPQ_OLA_E3_ORG`,
        cvCurrentJobTitle3: `${KEELE_EMPLOYMENT} #IPQ_OLA_E3_TITLE`,
        cvWorkStartDate3: `${KEELE_EMPLOYMENT} #IPQ_OLA_E3_SDAT`,
        cvWorkEndDate3: `${KEELE_EMPLOYMENT} #IPQ_OLA_E3_EDAT`,
      },
    },
    {
      selectors: {
        cvCurrentEmployer4: `${KEELE_EMPLOYMENT} #IPQ_OLA_E4_ORG`,
        cvCurrentJobTitle4: `${KEELE_EMPLOYMENT} #IPQ_OLA_E4_TITLE`,
        cvWorkStartDate4: `${KEELE_EMPLOYMENT} #IPQ_OLA_E4_SDAT`,
        cvWorkEndDate4: `${KEELE_EMPLOYMENT} #IPQ_OLA_E4_EDAT`,
      },
    },
    {
      selectors: {
        cvCurrentEmployer5: `${KEELE_EMPLOYMENT} #IPQ_OLA_E5_ORG`,
        cvCurrentJobTitle5: `${KEELE_EMPLOYMENT} #IPQ_OLA_E5_TITLE`,
        cvWorkStartDate5: `${KEELE_EMPLOYMENT} #IPQ_OLA_E5_SDAT`,
        cvWorkEndDate5: `${KEELE_EMPLOYMENT} #IPQ_OLA_E5_EDAT`,
      },
    },
  ],
  extraSynonyms: {
    title: ["title"],
    givenName: ["forename"],
    middleName: ["forename (2)"],
    familyName: ["surname"],
    previousName: ["previous surname"],
    gender: ["gender"],
    dateOfBirth: ["date of birth"],
    nationality: ["nationality"],
    countryOfBirth: ["country of birth"],
    currentDomicile: ["country of domicile"],
    requiresUkVisa: ["do you require a visa to enter or remain in the uk?"],
    ukVisaRefusal: ["have you ever been refused entry or leave to remain in the uk?"],
    previousUkStudy: ["have you ever previously studied in the uk?"],
    location: ["address line 1"],
    postcode: ["postcode"],
    countryName: ["country"],
    phone: ["mobile/cell", "telephone", "mobile"],
    email: ["email address"],
    degree: ["qualification"],
    major: ["subject"],
    graduationYear: ["year awarded"],
    grade: ["grade/class/gpa/final result awarded"],
    englishTestTaken: ["do you have an english language qualification?"],
    // The English date-of-award box is the CRM test date's control (labelled by the
    // award, not the test); the text-date spec below formats the value for it.
    testDate: ["date of award"],
    cvCurrentEmployer: ["name of employer"],
    cvCurrentJobTitle: ["job title"],
    funding: ["how will your studies be financed?"],
    referencePhone: ["telephone"],
  },
  phoneKeepsDialPrefix: true,
  // Only the six content panels may fill (engine allowedContainers guard); the
  // Course, Additional and Declaration panels stay manual whole.
  allowedContainers: [KEELE_PERSONAL, KEELE_QUALS, KEELE_EMPLOYMENT, KEELE_STATEMENT, KEELE_FINANCE, KEELE_REFEREES],
  // dd/mm/yyyy verified live by placeholder on every date box inventoried (date of
  // birth value 06/01/2003; English date-of-award placeholder dd/mm/yyyy confirmed
  // 2026-12-18). CRM education, work and test dates arrive at month precision, so
  // the dd/mm/yyyy boxes stay blank for staff rather than inventing a day (Chester
  // pattern); date of birth (day precision in the CRM) fills.
  textDateFormats: [
    { key: "dateOfBirth", selector: `${KEELE_PERSONAL} #IPR_DOB`, format: "DD/MM/YYYY" },
    { key: "startDate", selector: `${KEELE_QUALS} #IPQ_OLA_Q1_SDAT`, format: "DD/MM/YYYY" },
    { key: "endDate", selector: `${KEELE_QUALS} #IPQ_OLA_Q1_EDAT`, format: "DD/MM/YYYY" },
    { key: "testDate", selector: `${KEELE_QUALS} #IPQ_OLA_EL_DOA`, format: "DD/MM/YYYY" },
    { key: "cvWorkStartDate", selector: `${KEELE_EMPLOYMENT} #IPQ_OLA_E1_SDAT`, format: "DD/MM/YYYY" },
    { key: "cvWorkEndDate", selector: `${KEELE_EMPLOYMENT} #IPQ_OLA_E1_EDAT`, format: "DD/MM/YYYY" },
    // Suffixed blocks (round 2): same dd/mm/yyyy declaration per block.
    { key: "startDate2", selector: `${KEELE_QUALS} #IPQ_OLA_Q2_SDAT`, format: "DD/MM/YYYY" },
    { key: "endDate2", selector: `${KEELE_QUALS} #IPQ_OLA_Q2_EDAT`, format: "DD/MM/YYYY" },
    { key: "startDate3", selector: `${KEELE_QUALS} #IPQ_OLA_Q3_SDAT`, format: "DD/MM/YYYY" },
    { key: "endDate3", selector: `${KEELE_QUALS} #IPQ_OLA_Q3_EDAT`, format: "DD/MM/YYYY" },
    { key: "startDate4", selector: `${KEELE_QUALS} #IPQ_OLA_Q4_SDAT`, format: "DD/MM/YYYY" },
    { key: "endDate4", selector: `${KEELE_QUALS} #IPQ_OLA_Q4_EDAT`, format: "DD/MM/YYYY" },
    { key: "startDate5", selector: `${KEELE_QUALS} #IPQ_OLA_Q5_SDAT`, format: "DD/MM/YYYY" },
    { key: "endDate5", selector: `${KEELE_QUALS} #IPQ_OLA_Q5_EDAT`, format: "DD/MM/YYYY" },
    { key: "startDate6", selector: `${KEELE_QUALS} #IPQ_OLA_Q6_SDAT`, format: "DD/MM/YYYY" },
    { key: "endDate6", selector: `${KEELE_QUALS} #IPQ_OLA_Q6_EDAT`, format: "DD/MM/YYYY" },
    { key: "startDate7", selector: `${KEELE_QUALS} #IPQ_OLA_Q7_SDAT`, format: "DD/MM/YYYY" },
    { key: "endDate7", selector: `${KEELE_QUALS} #IPQ_OLA_Q7_EDAT`, format: "DD/MM/YYYY" },
    { key: "startDate8", selector: `${KEELE_QUALS} #IPQ_OLA_Q8_SDAT`, format: "DD/MM/YYYY" },
    { key: "endDate8", selector: `${KEELE_QUALS} #IPQ_OLA_Q8_EDAT`, format: "DD/MM/YYYY" },
    { key: "startDate9", selector: `${KEELE_QUALS} #IPQ_OLA_Q9_SDAT`, format: "DD/MM/YYYY" },
    { key: "endDate9", selector: `${KEELE_QUALS} #IPQ_OLA_Q9_EDAT`, format: "DD/MM/YYYY" },
    { key: "startDate10", selector: `${KEELE_QUALS} #IPQ_OLA_Q10_SDAT`, format: "DD/MM/YYYY" },
    { key: "endDate10", selector: `${KEELE_QUALS} #IPQ_OLA_Q10_EDAT`, format: "DD/MM/YYYY" },
    { key: "cvWorkStartDate2", selector: `${KEELE_EMPLOYMENT} #IPQ_OLA_E2_SDAT`, format: "DD/MM/YYYY" },
    { key: "cvWorkEndDate2", selector: `${KEELE_EMPLOYMENT} #IPQ_OLA_E2_EDAT`, format: "DD/MM/YYYY" },
    { key: "cvWorkStartDate3", selector: `${KEELE_EMPLOYMENT} #IPQ_OLA_E3_SDAT`, format: "DD/MM/YYYY" },
    { key: "cvWorkEndDate3", selector: `${KEELE_EMPLOYMENT} #IPQ_OLA_E3_EDAT`, format: "DD/MM/YYYY" },
    { key: "cvWorkStartDate4", selector: `${KEELE_EMPLOYMENT} #IPQ_OLA_E4_SDAT`, format: "DD/MM/YYYY" },
    { key: "cvWorkEndDate4", selector: `${KEELE_EMPLOYMENT} #IPQ_OLA_E4_EDAT`, format: "DD/MM/YYYY" },
    { key: "cvWorkStartDate5", selector: `${KEELE_EMPLOYMENT} #IPQ_OLA_E5_SDAT`, format: "DD/MM/YYYY" },
    { key: "cvWorkEndDate5", selector: `${KEELE_EMPLOYMENT} #IPQ_OLA_E5_EDAT`, format: "DD/MM/YYYY" },
  ],
  splitDates: [],
  blockedControls: [
    // Auth and navigation (draft-only policy; Save and return later stays manual)
    "#MUA_CODE",
    "#PASSWORD",
    "input[type='password']",
    "#navBarSaveButton",
    "#navBarHelpButton",
    "#saveButton",
    "#submitButton",
    "input[type='submit']",
    "input[type='button']",
    "button[type='submit']",
    // File uploads stay manual; the popup Attach flow pairs CRM documents to these
    // fields by their label/context at attach time.
    "input[type='file']",
    // Manual-whole panels outside allowedContainers: Course (selected-course
    // displays and occurrence choices), Additional (heard-about source, disability
    // and care disclosures) and Declaration (consent checkboxes). Their fields stay
    // blocked explicitly as well.
    "#tabCourse",
    "#tabAdditional",
    "#tabDeclaration",
    "#IPQ_OLA_RD_STMT",
    "#IPQ_OLA_CONTACT",
    // Block-all inside the allowed panels, one line per panel (Bradford pattern):
    // every control outside that panel's mapped set above stays manual, including
    // the unmapped controls inside the suffixed blocks (Type-of-Qualification and
    // Outcome-Known radios, mode/units/registration, current-employer radios and
    // duties, finance sponsor branches), the planned/TOEIC/pre-sessional English
    // branches, referee title/job/relationship/address boxes, and the statement
    // reasons/interests boxes. Split-date
    // fills bypass this list by design; Keele has no split dates.
    `${KEELE_PERSONAL} input:not(#IPR_FNM1):not(#IPR_FNM2):not(#IPR_SURN):not(#IPQ_OLA_PREV_SNA):not(#IPR_DOB):not(#IPR_HAPC):not(#IPR_HAD1):not(#IPR_HAD2):not(#IPR_HAD3):not(#IPR_HAD4):not(#IPR_HAT3):not(#IPR_HTEL):not(#IPR_HAEM):not(#IPR_CAPC):not(#IPR_CAD1):not(#IPR_CAD2):not(#IPR_CAD3):not(#IPR_CAD4):not(input[name='IPQ_OLA_PREVAPP']):not(input[name='IPQ_OLA_NEEDVISA']):not(input[name='IPQ_OLA_UKENTRY']):not(input[name='IPQ_OLA_PRESTUDY'])`,
    `${KEELE_QUALS} input:not(#IPQ_OLA_Q1_EQEN):not(#IPQ_OLA_Q1_SUBJ):not(#IPQ_OLA_Q1_YEAR):not(#IPQ_OLA_Q1_SDAT):not(#IPQ_OLA_Q1_EDAT):not(#IPQ_OLA_Q1_RES):not(#IPQ_OLA_Q2_EQEN):not(#IPQ_OLA_Q2_SUBJ):not(#IPQ_OLA_Q2_YEAR):not(#IPQ_OLA_Q2_SDAT):not(#IPQ_OLA_Q2_EDAT):not(#IPQ_OLA_Q2_RES):not(#IPQ_OLA_Q3_EQEN):not(#IPQ_OLA_Q3_SUBJ):not(#IPQ_OLA_Q3_YEAR):not(#IPQ_OLA_Q3_SDAT):not(#IPQ_OLA_Q3_EDAT):not(#IPQ_OLA_Q3_RES):not(#IPQ_OLA_Q4_EQEN):not(#IPQ_OLA_Q4_SUBJ):not(#IPQ_OLA_Q4_YEAR):not(#IPQ_OLA_Q4_SDAT):not(#IPQ_OLA_Q4_EDAT):not(#IPQ_OLA_Q4_RES):not(#IPQ_OLA_Q5_EQEN):not(#IPQ_OLA_Q5_SUBJ):not(#IPQ_OLA_Q5_YEAR):not(#IPQ_OLA_Q5_SDAT):not(#IPQ_OLA_Q5_EDAT):not(#IPQ_OLA_Q5_RES):not(#IPQ_OLA_Q6_EQEN):not(#IPQ_OLA_Q6_SUBJ):not(#IPQ_OLA_Q6_YEAR):not(#IPQ_OLA_Q6_SDAT):not(#IPQ_OLA_Q6_EDAT):not(#IPQ_OLA_Q6_RES):not(#IPQ_OLA_Q7_EQEN):not(#IPQ_OLA_Q7_SUBJ):not(#IPQ_OLA_Q7_YEAR):not(#IPQ_OLA_Q7_SDAT):not(#IPQ_OLA_Q7_EDAT):not(#IPQ_OLA_Q7_RES):not(#IPQ_OLA_Q8_EQEN):not(#IPQ_OLA_Q8_SUBJ):not(#IPQ_OLA_Q8_YEAR):not(#IPQ_OLA_Q8_SDAT):not(#IPQ_OLA_Q8_EDAT):not(#IPQ_OLA_Q8_RES):not(#IPQ_OLA_Q9_EQEN):not(#IPQ_OLA_Q9_SUBJ):not(#IPQ_OLA_Q9_YEAR):not(#IPQ_OLA_Q9_SDAT):not(#IPQ_OLA_Q9_EDAT):not(#IPQ_OLA_Q9_RES):not(#IPQ_OLA_Q10_EQEN):not(#IPQ_OLA_Q10_SUBJ):not(#IPQ_OLA_Q10_YEAR):not(#IPQ_OLA_Q10_SDAT):not(#IPQ_OLA_Q10_EDAT):not(#IPQ_OLA_Q10_RES):not(#IPQ_OLA_EL_DOA):not(#IPQ_OLA_EL_READ):not(#IPQ_OLA_EL_WRITE):not(#IPQ_OLA_EL_LIST):not(#IPQ_OLA_EL_SPEAK):not(#IPQ_OLA_EL_GRADE):not(#IPQ_OLA_EL_QUOTH):not(input[name='IPQ_OLA_FST_LANG']):not(input[name='IPQ_OLA_EL_HEQ'])`,
    `${KEELE_EMPLOYMENT} input:not(#IPQ_OLA_E1_ORG):not(#IPQ_OLA_E1_TITLE):not(#IPQ_OLA_E1_SDAT):not(#IPQ_OLA_E1_EDAT):not(#IPQ_OLA_E2_ORG):not(#IPQ_OLA_E2_TITLE):not(#IPQ_OLA_E2_SDAT):not(#IPQ_OLA_E2_EDAT):not(#IPQ_OLA_E3_ORG):not(#IPQ_OLA_E3_TITLE):not(#IPQ_OLA_E3_SDAT):not(#IPQ_OLA_E3_EDAT):not(#IPQ_OLA_E4_ORG):not(#IPQ_OLA_E4_TITLE):not(#IPQ_OLA_E4_SDAT):not(#IPQ_OLA_E4_EDAT):not(#IPQ_OLA_E5_ORG):not(#IPQ_OLA_E5_TITLE):not(#IPQ_OLA_E5_SDAT):not(#IPQ_OLA_E5_EDAT)`,
    `${KEELE_STATEMENT} input`,
    `${KEELE_FINANCE} input`,
    `${KEELE_REFEREES} input:not(#IPQ_OLA_R1_TEL):not(#IPQ_OLA_R1_EMAIL):not(#IPQ_OLA_R1_FNAME):not(#IPQ_OLA_R1_SNAME):not(#IPQ_OLA_R2_TEL):not(#IPQ_OLA_R2_EMAIL):not(#IPQ_OLA_R2_FNAME):not(#IPQ_OLA_R2_SNAME)`,
    `${KEELE_PERSONAL} select:not(#IPR_TITL):not(#IPR_GEND):not(#IPQ_OLA_NAT):not(#IPQ_OLA_COB):not(#IPQ_OLA_COD):not(#IPR_CODC):not(#IPR_COD2)`,
    `${KEELE_QUALS} select:not(#IPQ_OLA_EL_QUAL)`,
    `${KEELE_EMPLOYMENT} select`,
    `${KEELE_STATEMENT} select`,
    `${KEELE_FINANCE} select:not(#IPQ_OLA_F1_FIN):not(#IPQ_OLA_F2_FIN):not(#IPQ_OLA_F3_FIN):not(#IPQ_OLA_F4_FIN)`,
    `${KEELE_REFEREES} select`,
    `${KEELE_PERSONAL} textarea`,
    `${KEELE_QUALS} textarea`,
    `${KEELE_EMPLOYMENT} textarea`,
    `${KEELE_STATEMENT} textarea:not(#IPQ_OLA_PER_STMT)`,
    `${KEELE_FINANCE} textarea`,
    `${KEELE_REFEREES} textarea`,
  ],
};
const index = globalThis.SAMS_PORTALS.findIndex((portal) => portal.id === config.id);
if (index === -1) globalThis.SAMS_PORTALS.push(config);
else globalThis.SAMS_PORTALS[index] = config;
}
