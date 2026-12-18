{
globalThis.SAMS_PORTALS = globalThis.SAMS_PORTALS || [];
const config = {
  id: "lsbu",
  name: "London South Bank University",
  origins: ["https://apply-international.lsbu.ac.uk"],
  // One application id segment varies per draft (/app/<appId>/...), so matchers name the
  // inventoried section paths. Login and dashboard stay generic, never portal-mapped.
  // Full mapping (2026-12-16): every control with a CRM source fills. Split dates are
  // written whole or not at all by the engine; the 472-option country lists are strict
  // gated (strictCountryOptions) with declared labels for the UK, China, Ireland and US
  // historic variants; house number and street name split only on a leading number token;
  // the UK-only postcode box takes UK postcodes only (postcodeUkOnly).
  pageMatchers: [
    /^\/app\/[^/]+\/personaldetails\/?$/,
    /^\/app\/[^/]+\/qualifications\/?$/,
    /^\/app\/[^/]+\/qualificationslist\/add\/?$/,
    /^\/app\/[^/]+\/immigration\/?$/,
    /^\/app\/[^/]+\/courses\/?$/,
    /^\/app\/[^/]+\/course-finder\/?$/,
    /^\/app\/[^/]+\/summary\/?$/,
  ],
  // Exact ids from live inventory 2026-12-15 (docs/portal-maps/lsbu.md), re-confirmed live
  // 2026-12-16. Wrapper DIVs share the Gender and PassportNumber ids, so those two
  // selectors are tag-qualified.
  selectorOverrides: {
    title: ["#NameTitle"],
    givenName: ["#FirstName"],
    familyName: ["#LastName"],
    preferredGivenName: ["#FamiliarName"],
    email: ["#EmailId"],
    // Gender has no blank option (Male is pre-selected). It is also declared in
    // unansweredDefaults below, so the CRM gender replaces that resting default.
    gender: ["select#Gender"],
    phone: ["#MobileNo"],
    // Address_Address1 is the house/building number and Address_Address2 the street name.
    // The engine derives houseNumber and streetName from the CRM street line (a leading
    // number token only); city is Address3, county/state free text Address4, country
    // free text Address5. The postcode box is labelled UK postcode only, hence the guard.
    houseNumber: ["#Address_Address1"],
    streetName: ["#Address_Address2"],
    city: ["#Address_Address3"],
    state: ["#Address_Address4"],
    countryName: ["#Address_Address5"],
    postcode: ["#Address_PostCode"],
    nationality: ["#Nationality"],
    currentDomicile: ["#CountryOfResidence"],
    // Country of birth follows nationality (Approved Rules, "be logical" 2026-12-16).
    countryOfBirth: ["#CountryOfBirth"],
    // Fee payer: only CRM funding values that name one portal option fill (valueMaps).
    // Government sponsorship names its option exactly; loans and scholarships stay blank
    // because the 19-option list splits them several ways.
    funding: ["#CourseFunding"],
    // English test: the awarding body answers from the CRM test name (categoryAnswers);
    // the score select it reveals has no blank option (see unansweredDefaults).
    englishTestType: ["#AwardingBody"],
    overallScore: ["#GradeOrScore"],
    otherEnglishLanguageExperience: ["#OtherEnglishLanguage"],
    testDate: ["#LanguageTestDate"],
    // Add Qualification popup (its own anchored route above).
    institutionName: ["#InstitutionName"],
    degree: ["#Award"],
    major: ["#Subject"],
    grade: ["#Grade"],
    endDate: ["#Date"],
    qualificationDateType: ["input[name='DateType']"],
    // Immigration radios. Each is derived (engine DERIVED_KEYS) and each No radio is the
    // page's pre-checked default (unansweredDefaults), so a CRM answer replaces it.
    // Visa required answers only No for a UK national; every other case stays manual.
    // The refusal question asks about any visa refusal, so it takes the general CRM
    // refusal derivation (anyVisaRefusal, Yes only), not the UK-only Bangor rule.
    requiresUkVisa: ["input[name='IsVisaRequired']"],
    previousUkStudy: ["input[name='PreviouslyStudidedInUK']"],
    anyVisaRefusal: ["input[name='ImmigrationRefused']"],
    hasPassport: ["input[name='OwnAPassport']"],
    // The passport number box hides until the valid-passport answer is Yes; the revealing
    // rescan after hasPassport fills it (and the split expiry date) in the same action.
    passportNumber: ["input#PassportNumber"],
  },
  valueMaps: {
    gender: {
      male: ["Male"],
      female: ["Female"],
      m: ["Male"],
      f: ["Female"],
      other: ["Other"],
    },
    // The 472-option list has no plain "United Kingdom" label (verified live 2026-12-16):
    // British and home-country demonyms take the list's generic UK label, China takes its
    // People's Republic label, and Irish takes the Irish Republic label.
    nationality: {
      british: ["United Kingdom, not otherwise specified"],
      "united kingdom": ["United Kingdom, not otherwise specified"],
      uk: ["United Kingdom, not otherwise specified"],
      english: ["United Kingdom, not otherwise specified"],
      scottish: ["United Kingdom, not otherwise specified"],
      welsh: ["United Kingdom, not otherwise specified"],
      "northern irish": ["United Kingdom, not otherwise specified"],
      china: ["China (People's Republic of)"],
      chinese: ["China (People's Republic of)"],
      ireland: ["Irish Republic"],
      irish: ["Irish Republic"],
      american: ["United States"],
      "united states": ["United States"],
      usa: ["United States"],
      us: ["United States"],
    },
    countryOfBirth: {
      british: ["United Kingdom, not otherwise specified"],
      "united kingdom": ["United Kingdom, not otherwise specified"],
      uk: ["United Kingdom, not otherwise specified"],
      english: ["United Kingdom, not otherwise specified"],
      scottish: ["United Kingdom, not otherwise specified"],
      welsh: ["United Kingdom, not otherwise specified"],
      "northern irish": ["United Kingdom, not otherwise specified"],
      china: ["China (People's Republic of)"],
      chinese: ["China (People's Republic of)"],
      ireland: ["Irish Republic"],
      irish: ["Irish Republic"],
      american: ["United States"],
      "united states": ["United States"],
      usa: ["United States"],
      us: ["United States"],
    },
    currentDomicile: {
      "united kingdom": ["United Kingdom, not otherwise specified"],
      uk: ["United Kingdom, not otherwise specified"],
      british: ["United Kingdom, not otherwise specified"],
      china: ["China (People's Republic of)"],
      chinese: ["China (People's Republic of)"],
      ireland: ["Irish Republic"],
      irish: ["Irish Republic"],
      american: ["United States"],
      "united states": ["United States"],
      usa: ["United States"],
      us: ["United States"],
    },
    funding: {
      "self funded": ["Self-financing"],
      "self funding": ["Self-financing"],
      "govt sponsored": ["Official government sponsorship"],
      "government sponsored": ["Official government sponsorship"],
    },
  },
  categoryAnswers: {
    englishTestType: {
      source: "englishTestName",
      rules: [
        ["ielts", "IELTS"],
        // Only a complete PTE Academic name takes the Academic option. Any other
        // Pearson or PTE name (PTE Core included) falls back to Other for staff.
        ["^\\s*(?:pearson test of english academic(?:\\s*\\(pte academic\\))?|pte academic)\\s*$", "Pearson Test of English Academic (PTE Academic)"],
      ],
      fallback: "Other",
    },
  },
  // Controls whose resting selection is the page default, not an answer: filling the CRM
  // value replaces it. A later option staff chose still wins through the normal path.
  unansweredDefaults: [
    "#GradeOrScore",
    "select#Gender",
    "#IsVisaRequired_1",
    "#PreviouslyStudidedInUK_1",
    "#ImmigrationRefused_1",
    "#OwnAPassport_1",
    "#DateType_0",
  ],
  revealingKeys: ["hasPassport", "englishTestType"],
  // Choosing the awarding body rebuilds the score list, so its resting first option in
  // the follow-up pass is proven untouched and may be replaced; without that rebuild
  // proof a resting first option counts as a populated score for the conflict gate.
  // Live check 2026-12-18: the score-list rebuild lands ~3.3s after the change; the
  // engine now polls rebuilt controls until their option lists settle (observed
  // empty phase plus stable signatures, ~5s cap; a preserved baseline selection
  // withholds rebuilt status) before the follow-up pass, so the copied score fills
  // on the settled rescan. See docs/portal-maps/lsbu.md.
  rebuiltBy: { englishTestType: ["overallScore", "testDate"] },
  // Split dates fill whole or not at all on this portal only (atomicSplitDates).
  atomicSplitDates: true,
  strictCountryOptions: true,
  // The revealed score takes only an exact option, and the test date and score fill
  // only while the awarding body shown matches the copied test (testBodyGate).
  exactOnlySelects: ["#GradeOrScore"],
  testBodyGate: {
    bodySelector: "#AwardingBody",
    keys: ["testDate", "overallScore", "otherEnglishLanguageExperience"],
  },
  // Passport number and expiry fill only when the valid-passport check passes
  // (possession evidence plus an unexpired expiry), even if the radio already says Yes,
  // and only when no number or expiry part already on the page belongs to a different
  // passport than the copied record.
  passportGateKeys: ["passportNumber", "passportExpiryDate"],
  // A date, score or Other English details value already on the page that conflicts
  // with the copied test blocks the whole English test group, as does a populated
  // value the copied record cannot match (no copied value for that key); a
  // conflicting qualification date also blocks the date type radio.
  conflictGates: [
    { keys: ["testDate", "overallScore", "otherEnglishLanguageExperience"], selectors: { testDate: "#LanguageTestDate", overallScore: "#GradeOrScore", otherEnglishLanguageExperience: "#OtherEnglishLanguage" } },
    { keys: ["endDate", "qualificationDateType"], selectors: { endDate: "#Date" } },
  ],
  postcodeUkOnly: true,
  // No dial-code control and no format hint requires the +44 prefix, so a +44 number fills
  // as national 0..., other country codes keep their + prefix.
  phoneKeepsDialPrefix: true,
  // Month/year text boxes verified live: placeholder mm-yyyy on both.
  textDateFormats: [
    { key: "testDate", selector: "#LanguageTestDate", format: "MM-YYYY" },
    { key: "endDate", selector: "#Date", format: "MM-YYYY" },
  ],
  // Split dates fill whole or not at all (engine atomic validation). The current-visa
  // expiry box has no split spec and stays manual. The passport expiry year list runs
  // 2026-2046 only, so an earlier CRM year leaves the date blank.
  splitDates: [
    { key: "dateOfBirth", page: "personaldetails", day: "#DateOfBirth_Day", month: "#DateOfBirth_Month", year: "#DateOfBirth_Year" },
    // Ids are spelled PasswordExpiryDate_* on the site (sic) for passport expiry.
    { key: "passportExpiryDate", page: "immigration", visibleOnly: true, requiresValidPassport: true, day: "#PasswordExpiryDate_Day", month: "#PasswordExpiryDate_Month", year: "#PasswordExpiryDate_Year" },
  ],
  blockedControls: [
    "input[type='password']",
    "button[type='submit']",
    "input[type='submit']",
    "input[type='file']",
    // Split-date selects: generic matching never touches them; fillSplitDates owns them.
    "#DateOfBirth_Day",
    "#DateOfBirth_Month",
    "#DateOfBirth_Year",
    "#VisaExpiryDate_Day",
    "#VisaExpiryDate_Month",
    "#VisaExpiryDate_Year",
    "#PasswordExpiryDate_Day",
    "#PasswordExpiryDate_Month",
    "#PasswordExpiryDate_Year",
    // Consent checkbox (engine never fills checkboxes; defence in depth)
    "#DataProtectionNotice",
    // Second phone has no separate CRM source (one CRM phone, mapped to Mobile Number)
    "#OtherContactNo",
    // UCAS and UKPASS application history (Yes reveals the PID number): LSBU-specific
    // application answers with no CRM source
    "#PreviouslyAppliedViaUCAS_0",
    "#PreviouslyAppliedViaUCAS_1",
    "#UCASPId",
    "#PreviouslyAppliedViaUKPass_0",
    "#PreviouslyAppliedViaUKPass_1",
    "#UKPASSId",
    // Disability needs are sensitive declarations
    "#DisabilityNeeds",
    "#SpecialDisabilityNeeds",
    // Previously applied to or studied at LSBU is an application answer; the generic
    // previously-applied CRM key covers any university and must not answer it
    "#PreviouslyAppliedOrStudied_0",
    "#PreviouslyAppliedOrStudied_1",
    "#PreviousStudentId",
    "#PreviouslyAppliedOrStudiedDetails",
    // The whole Erasmus block has no CRM source and appears only for Erasmus funding
    "[id^='Erasmus_']",
    // Add Qualification: exam board and institution country have no CRM source
    "#ExamBoard",
    "#Country",
    // Immigration: refusal account, pending appeal and dependants have no CRM source
    "#ImmigrationRefusedDetails",
    "#PendingImmigrationAppeal_0",
    "#PendingImmigrationAppeal_1",
    "#PendingImmigrationAppealDetails",
    "#HasDependants_0",
    "#HasDependants_1",
    "#NoofDependants",
    // Residential category vocabulary differs from CRM visa types
    "#ResidentialCategory",
    // TOEIC-in-UK radio and research supervisor free text have no CRM source
    "#TakenETSTOEICInUk_0",
    "#TakenETSTOEICInUk_1",
    "#ResearchSupervisor",
    // Course Finder is a search, not an application form: the course is chosen by staff
    "#SearchTerm",
    "#Level",
    "#course_search_submit",
    // Block-all: every other input, select or textarea stays manual. Mapped controls
    // above are the only exceptions.
    "input:not(#FirstName):not(#LastName):not(#EmailId):not(#MobileNo):not(#PassportNumber):not(#FamiliarName):not(#Address_Address1):not(#Address_Address2):not(#Address_Address3):not(#Address_Address4):not(#Address_Address5):not(#Address_PostCode):not(#LanguageTestDate):not(#InstitutionName):not(#Award):not(#Subject):not(#Grade):not(#Date):not(input[name='OwnAPassport']):not(input[name='IsVisaRequired']):not(input[name='PreviouslyStudidedInUK']):not(input[name='ImmigrationRefused']):not(input[name='DateType'])",
    "select:not(#NameTitle):not(#Gender):not(#CourseFunding):not(#Nationality):not(#CountryOfResidence):not(#CountryOfBirth):not(#AwardingBody):not(#GradeOrScore)",
    "textarea:not(#OtherEnglishLanguage)",
  ],
};
// Every other /app/<id>/ route is manual only: upload pages and course delete
// confirmations. The mapped config above matches first for its anchored sections
// (the engine takes the first match), so this entry only stops the generic fallback
// on the rest of the application subtree. Login and dashboard routes outside /app/
// keep generic matching.
const blockedAppConfig = {
  id: "lsbu-app-blocked",
  name: "London South Bank University",
  origins: ["https://apply-international.lsbu.ac.uk"],
  pageMatchers: [
    /^\/app\/[^/]+\//,
  ],
  selectorOverrides: {},
  splitDates: [],
  blockedControls: [
    "input",
    "select",
    "textarea",
  ],
};
const index = globalThis.SAMS_PORTALS.findIndex((portal) => portal.id === config.id);
if (index === -1) globalThis.SAMS_PORTALS.push(config);
else globalThis.SAMS_PORTALS[index] = config;
// The blocked entry is registered after the mapped config on purpose: the engine takes
// the first match, so mapped sections win and only unlisted /app/ routes fall through.
const blockedIndex = globalThis.SAMS_PORTALS.findIndex((portal) => portal.id === blockedAppConfig.id);
if (blockedIndex === -1) globalThis.SAMS_PORTALS.push(blockedAppConfig);
else globalThis.SAMS_PORTALS[blockedIndex] = blockedAppConfig;
}
