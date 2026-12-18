{
globalThis.SAMS_PORTALS = globalThis.SAMS_PORTALS || [];
const config = {
  id: "huddersfield",
  name: "University of Huddersfield",
  // The applicant portal is uoh-onlineapps.hud.ac.uk (Main.aspx wizard). The
  // halo.hud.ac.uk generic login is a university network login (12-character
  // ID box, AD domain) that rejected the applicant test credentials live on
  // 2026-12-17, so only the online-applications origin is mapped here.
  origins: ["https://uoh-onlineapps.hud.ac.uk"],
  pageMatchers: ["Main.aspx", "login.aspx"],
  // Exact ids from live inventory 2026-12-17 on uoh-onlineapps.hud.ac.uk.
  // One ASP.NET form (form1) serves every tab by postback: Course Selection,
  // Personal Info, Passport/Visa Info and English Language (the last two only
  // for EU/International applicants), Contact Info, Education (establishment
  // entry, then a qualification sub-form), Employment, Personal Statement,
  // Fees, References, Data Protection and Review/Submit. Sign-in for the
  // inventory used the applicant login (test email + shared test password);
  // the generic halo network login did not accept them.
  selectorOverrides: {
    title: ["#ddlTab1Title"],
    givenName: ["#txtTab1Fnm1"],
    middleName: ["#txtTab1Fnm2"],
    familyName: ["#txtTab1Surname"],
    previousName: ["#txtTab1PrevName"],
    preferredGivenName: ["#txtTab1PrefName"],
    // Official Name (as on passport): the derived full legal name (Greenwich
    // pattern, given + middle + family in order, never invented parts).
    fullLegalName: ["#txtTab1OfficialName"],
    gender: ["#ddlTab1Sex"],
    // Inventoried on the UK/ROI draft; absent from the live International DOM
    // (Batch B retest). Kept for the UK/ROI variant: where the control does not
    // exist the key simply has no target. No selector is invented for it.
    ethnicity: ["#ddlTab1Ethnicity"],
    nationality: ["#ddlTab1Nationality"],
    // Explicit CRM birth country only, through the strict country picker; the
    // nationality fallback is not approved for Huddersfield (Batch A default).
    countryOfBirth: ["#ddlTab1Cob"],
    currentDomicile: ["#ddlTab1Cod"],
    // Home Address is the permanent address; Contact/Correspondence is the
    // present address (Manchester convention). Neither falls back to the other.
    permanentAddress: ["#txtTab4HAD1"],
    permanentAddressLine2: ["#txtTab4HAD2"],
    permanentCity: ["#txtTab4Town"],
    permanentPostcode: ["#txtTab4PostCode"],
    permanentCountry: ["#ddlTab4Country"],
    location: ["#txtTab5HAD1"],
    addressLine2: ["#txtTab5HAD2"],
    city: ["#txtTab5Town"],
    state: ["#txtTab5County"],
    countryName: ["#ddlTab5Country"],
    postcode: ["#txtTab5PostCode"],
    phone: ["#txtTab4Htel", "#txtTab4HomeMobile"],
    email: ["#txtTab4HomeEmail"],
    // Education establishment entry (saved first, then the qualification
    // sub-form appears). The establishment address has no CRM key (blocked).
    institutionName: ["#txtTab5EstName"],
    // Category answers (categoryAnswers below). Bachelor degrees stay manual:
    // this list splits them by UK/non-UK/EU awarding country, which the CRM
    // degree text cannot choose between (Brunel pattern), so they take the
    // Other fallback and the CRM degree fills the revealed name box. The
    // grade fills the result select for a named type, or the revealed
    // free-text grade box under Other; only one is ever visible.
    qualificationCategory: ["#ddlTab5QualificationType"],
    degree: ["#txtTab5StudyLevel"],
    subjectCategory: ["#ddlEsuSubjectList"],
    grade: ["#ddlTab5QualResult", "#txtTab5OtherQualResult"],
    cvCurrentJobTitle: ["#txtEmployTitle"],
    cvCurrentEmployer: ["#txtEmployName"],
    personalStatement: ["#txtPersonalStatement"],
    // Funding: only self-funded CRM values name one option here.
    funding: ["#ddlFeePayer"],
    // Referee 1, and Referee 2 under suffixed keys (multi-record round):
    // only the single-box name/phone/email the CRM holds as one value each
    // (Keele pattern). Referee 2 fills only when the reader emits the
    // suffixed referenceName2/referencePhone2/referenceEmail2 keys for a
    // second referee record (source verification tracked separately); until
    // then those keys are simply absent and the boxes stay blank. Referee
    // title/organisation/address boxes on both referees stay manual.
    referenceName: ["#txtRef1Name"],
    referencePhone: ["#txtRef1Telephone"],
    referenceEmail: ["#txtRef1Email"],
    referenceName2: ["#txtRef2Name"],
    referencePhone2: ["#txtRef2Telephone"],
    referenceEmail2: ["#txtRef2Email"],
    // Passport number (EU/International tab) fills only under the
    // valid-passport evidence gate below (passportGateKeys, Bradford pattern).
    passportNumber: ["#txtTab3PassportNum"],
    // English details (EU/International tab, after staff answer the two
    // preceding questions): type and scores fill only while the page's
    // selected test matches the copied test (engine testBodyGate below).
    // Live-verified 2026-12-18: IELTS and Pearson render the same txtIELTS*
    // score boxes and ddlIELTSQual* date; TOEFL instead renders the generic
    // block (Awarding Organisation / Award and Course Title / Results
    // (including Grade) / ddlEngLangQual* date). The TOEFL overall score
    // therefore also targets #txtEngLangResult. Award and Course Title
    // stays manual (parent review 2026-12-18: the CRM test name does not
    // settle that label and the box was not direct-code tested); the
    // organisation box has no CRM source
    // (blocked below) and TOEFL has no per-component boxes to map.
    englishTestType: ["#ddlEngLangSelect"],
    overallScore: ["#txtIELTSOverallScore", "#txtEngLangResult"],
    listeningScore: ["#txtIELTSListScore"],
    writingScore: ["#txtIELTSWriteScore"],
    readingScore: ["#txtIELTSReadScore"],
    speakingScore: ["#txtIELTSSpeakScore"],
  },
  valueMaps: {
    funding: {
      "self funded": ["Private finance"],
      "self funding": ["Private finance"],
    },
    // This demonym list's own UK option is "British Citizen" (there is no
    // "United Kingdom" option): an umbrella CRM nationality naming Britain
    // unambiguously is that option, unlike the constituent-only country lists
    // below where an umbrella value stays manual.
    nationality: {
      "united kingdom": ["British Citizen"],
      british: ["British Citizen"],
    },
  },
  passportGateKeys: ["passportNumber", "passportIssueDate", "passportExpiryDate"],
  // The result select and the subject catalogue take only an exact label match:
  // a merely similar option (a fuzzy DIST/PASS-style pick) stays for staff, beside
  // the Other-grade textbox which still takes the raw CRM grade verbatim.
  exactOnlySelects: ["#ddlFeePayer", "#ddlEsuSubjectList", "#ddlTab5QualResult"],
  // Every mapped select rests on a "Please Select" placeholder carrying a nonempty
  // sentinel value (live-verified 2026-12-17 retest): that resting placeholder is
  // not an answer, so fills proceed; any later staff selection still wins.
  selectPlaceholderIsUnanswered: true,
  // School-match gate (Batch B review): the qualification sub-form (type, degree
  // text, subject, grade and the split award date) fills only while the saved-school
  // echo select shows exactly the copied institution. With another school saved the
  // sub-form stays manual whole; the establishment entry box itself stays ungated.
  institutionGate: {
    keys: ["qualificationCategory", "degree", "subjectCategory", "grade", "qualificationAwardDate"],
    label: "University/College/School",
    valueControl: "#ddlTab5SchoolName",
  },
  // Employment must never mix records (Bradford/Keele pattern): once the form
  // holds a value the copied record does not match, job title, employer and
  // both split work dates stay manual whole.
  recordGroups: [
    {
      selectors: {
        cvCurrentJobTitle: "#txtEmployTitle",
        cvCurrentEmployer: "#txtEmployName",
        cvWorkStartDate: {
          day: "#ddlEmployStartDay",
          month: "#ddlEmployStartMonth",
          year: "#ddlEmployStartYear",
        },
        cvWorkEndDate: {
          day: "#ddlEmployEndDay",
          month: "#ddlEmployEndMonth",
          year: "#ddlEmployEndYear",
        },
      },
    },
    // English scores must never mix sittings (Batch B review): testBodyGate proves
    // only that the selected exam matches the copied test, so an existing score or
    // date from a different sitting of the same exam blocks the whole group. The
    // five score boxes and split date below serve IELTS and Pearson (live-verified
    // 2026-12-18 that Pearson renders these same controls); TOEFL renders the
    // generic block instead, guarded by the next group.
    {
      selectors: {
        overallScore: "#txtIELTSOverallScore",
        listeningScore: "#txtIELTSListScore",
        writingScore: "#txtIELTSWriteScore",
        readingScore: "#txtIELTSReadScore",
        speakingScore: "#txtIELTSSpeakScore",
        testDate: {
          day: "#ddlIELTSQualDay",
          month: "#ddlIELTSQualMonth",
          year: "#ddlIELTSQualYear",
        },
      },
    },
    // TOEFL generic block, same guard: a different sitting's result or
    // date on the page blocks the copied TOEFL details whole.
    {
      selectors: {
        overallScore: "#txtEngLangResult",
        testDate: {
          day: "#ddlEngLangQualDay",
          month: "#ddlEngLangQualMonth",
          year: "#ddlEngLangQualYear",
        },
      },
    },
    // Referee 2 must never mix records: a populated Ref2 box the copied
    // second referee record does not match leaves name/phone/email manual
    // whole (and with no suffixed record copied, any existing Ref2 values
    // simply stay staff's, untouched).
    {
      selectors: {
        referenceName2: "#txtRef2Name",
        referencePhone2: "#txtRef2Telephone",
        referenceEmail2: "#txtRef2Email",
      },
    },
  ],
  // Filling the qualification type rebuilds the grade result list.
  rebuiltBy: { qualificationCategory: ["grade"] },
  categoryAnswers: {
    qualificationCategory: {
      source: "degree",
      rules: [
        ["master of philosophy|\\bmphil\\b", "Master of Philosophy"],
        ["doctor of education|\\bedd\\b|doctorate in education", "Doctor of Education"],
        ["\\bphd\\b|dphil|doctor of philosophy", "Doctor of Philosophy"],
        ["master|\\bmba\\b", "Masters Degree eg MA/MSc"],
        // Explicit A-level wording only, including "Advanced Level" ("GCE
        // Advanced Level" matches); bare "GCE" also covers GCE O Level, which
        // must fall through to Other/free text, never "GCE A Level".
        ["\\b(?:a[- ]?levels?|advanced level)\\b", "GCE A Level"],
      ],
      fallback: "Other Qualification",
    },
    // Exact option texts only (127-option list inventoried live), and no
    // fallback: this portal's subject Other reveals no free-text box
    // (verified in the loaded sub-form DOM), so an unmatched major stays
    // blank for staff rather than taking an Other that loses it.
    subjectCategory: {
      source: "major",
      exact: [
        "Accounting and Finance", "Accounting", "Art & Design - 3D Studies", "Art & Design - Graphics", "Art & Design - Textiles", "American Studies",
        "Applied Law", "Archaeology", "Architecture", "Art", "Art and Crafts", "Art and Design",
        "Fine Art", "Art and Design - Fine Art", "Biochemistry", "Biomedical Science", "Human Biology", "Biology",
        "Biological Sciences", "Business Administration", "Business Management", "Business", "Business Studies", "Chemistry",
        "Childcare", "Chinese", "Classical Civilisation", "Computing", "Communication Studies", "Construction/Built Environment",
        "Computer Science", "Computer Studies", "Children's Play, Learning and Development", "Children's Play Learning & Dev (Early Years Education)", "Craft And Design", "Creative Digital Media Production",
        "Criminology", "Dance", "Design", "Design and Technology", "Creative Digital Media Production: Digital Games", "Drama and Theatre Studies",
        "Early Childhood Studies", "Early Years", "Economics", "Education", "Electronics", "English",
        "Engineering", "English Language", "English Literature", "English Language & Literature", "Mechanical Engineering", "Environmental Science",
        "Environmental Studies", "Fashion", "Fashion & Textiles", "Film Studies", "French", "Geography",
        "Geology", "German", "Graphic Communication", "Graphic Design", "Health and Community", "Health and Social Care",
        "Ancient History", "History", "Food & Nutrition", "Hospitality", "Info. and Comm. Technology", "Information Studies",
        "Information Systems", "Information Technology", "Information Tech & Business", "Journalism", "Law", "Further Mathematics",
        "MEI Mathematics", "Marketing", "Mathematics", "Media Studies", "Midwifery", "Music",
        "Music Technology", "Nursing", "Adult Nursing", "Child Nursing", "Learning Diabilities Nursing", "Mental Health Nursing",
        "Occupational Therapy", "Physical Education", "Performing Arts", "Pharmacy", "Philosophy", "Photography",
        "Physics", "Physics B (Advancing Physics)", "Physiology", "Physiotherapy", "Podiatry", "Politics",
        "Design & Tech. Product Design", "Psychology", "Religious Studies", "Applied Science", "Science", "Social Care",
        "Sociology", "Social Policy", "Social Science", "Social Work", "Spanish", "Sport (Development, Coaching and Fitness)",
        "Sports Exercise Science", "Sport, Health and Exercise", "Sport", "Sports Science", "Sports Studies", "Statistics",
        "Technology", "Theatre Studies", "Theology", "Management", "Zoology",
      ],
    },
    // Leading exam token only (Bradford tightening).
    englishTestType: {
      source: "englishTestName",
      rules: [
        ["^\\s*ielts\\b", "IELTS"],
        ["^\\s*pearson\\b|^\\s*pte\\b", "Pearson"],
        ["^\\s*toefl\\b", "TOEFL"],
      ],
    },
  },
  testBodyGate: {
    bodySelector: "#ddlEngLangSelect",
    keys: ["testDate", "overallScore", "listeningScore", "writingScore", "readingScore", "speakingScore"],
  },
  // Country lists are strict-gated, and birth country takes only an explicit
  // CRM value (derivedKeyExclusions, Batch A default). The 277-option birth,
  // domicile and address country lists split the UK (England/Ireland/
  // Scotland/Wales) with no umbrella option, so an umbrella CRM country
  // stays manual there.
  strictCountryOptions: true,
  derivedKeyExclusions: ["countryOfBirth"],
  phoneKeepsDialPrefix: true,
  phoneKeepsUkPrefix: true,
  revealingKeys: ["qualificationCategory", "englishTestType"],
  extraSynonyms: {
    title: ["title"],
    givenName: ["firstname 1"],
    middleName: ["firstname 2"],
    familyName: ["surname/family name"],
    previousName: ["previous name"],
    preferredGivenName: ["preferred name"],
    gender: ["sex"],
    ethnicity: ["ethnic origin"],
    nationality: ["nationality"],
    countryOfBirth: ["country of birth"],
    currentDomicile: ["country of domicile"],
    permanentCity: ["town/city"],
    location: ["address line 1"],
    postcode: ["postcode/zip code/area code", "postcode"],
    countryName: ["country"],
    phone: ["home telephone", "mobile telephone"],
    email: ["email address"],
    institutionName: ["name of university/college/school"],
    grade: ["grade/mark you achieved or expect to achieve"],
    cvCurrentEmployer: ["name of organisation"],
    cvCurrentJobTitle: ["job title"],
    funding: ["select fee payer"],
    referenceName: ["name"],
    referenceEmail: ["email address"],
    referencePhone: ["telephone"],
  },
  // Split specs anchor to the inventoried wizard path (escaped dot; the engine
  // tests pathname+search, so a query-string route still matches).
  splitDates: [
    {
      key: "dateOfBirth",
      page: "^/Main\\.aspx($|\\?)",
      visibleOnly: true,
      day: "#ddlDoBDay",
      month: "#ddlDoBMonth",
      year: "#ddlDoBYear",
    },
    {
      key: "startDate",
      page: "^/Main\\.aspx($|\\?)",
      visibleOnly: true,
      month: "#ddlTab5AttendFromMM",
      year: "#ddlTab5AttendFromYY",
    },
    {
      key: "endDate",
      page: "^/Main\\.aspx($|\\?)",
      visibleOnly: true,
      month: "#ddlTab5AttendToMM",
      year: "#ddlTab5AttendToYY",
    },
    {
      key: "qualificationAwardDate",
      page: "^/Main\\.aspx($|\\?)",
      visibleOnly: true,
      month: "#ddlTab5QualMonth",
      year: "#ddlTab5QualYear",
    },
    {
      key: "cvWorkStartDate",
      page: "^/Main\\.aspx($|\\?)",
      visibleOnly: true,
      day: "#ddlEmployStartDay",
      month: "#ddlEmployStartMonth",
      year: "#ddlEmployStartYear",
    },
    {
      key: "cvWorkEndDate",
      page: "^/Main\\.aspx($|\\?)",
      visibleOnly: true,
      day: "#ddlEmployEndDay",
      month: "#ddlEmployEndMonth",
      year: "#ddlEmployEndYear",
    },
    {
      key: "passportIssueDate",
      page: "^/Main\\.aspx($|\\?)",
      visibleOnly: true,
      requiresValidPassport: true,
      day: "#ddlPassportIssueDay",
      month: "#ddlPassportIssueMonth",
      year: "#ddlPassportIssueYear",
    },
    {
      key: "passportExpiryDate",
      page: "^/Main\\.aspx($|\\?)",
      visibleOnly: true,
      requiresValidPassport: true,
      day: "#ddlPassportExpiryDay",
      month: "#ddlPassportExpiryMonth",
      year: "#ddlPassportExpiryYear",
    },
    {
      key: "testDate",
      page: "^/Main\\.aspx($|\\?)",
      visibleOnly: true,
      day: "#ddlIELTSQualDay",
      month: "#ddlIELTSQualMonth",
      year: "#ddlIELTSQualYear",
    },
    {
      // TOEFL generic-block date (live-verified 2026-12-18); only the revealed
      // branch renders, and testBodyGate gates it like the scores above.
      key: "testDate",
      page: "^/Main\\.aspx($|\\?)",
      visibleOnly: true,
      day: "#ddlEngLangQualDay",
      month: "#ddlEngLangQualMonth",
      year: "#ddlEngLangQualYear",
    },
    // No graduationYear spec: the award year must not stand in for the
    // attendance end year on #ddlTab5AttendToYY (Batch A review).
  ],
  blockedControls: [
    // Auth (login page shares the matcher so these stay blocked there too)
    "#txtUserId",
    "#txtPassword",
    "input[type='password']",
    // Navigation, tab image buttons, help buttons and submits (draft-only:
    // the engine never clicks; staff navigate and save)
    "input[type='submit']",
    "input[type='image']",
    "input[type='button']",
    "button[type='submit']",
    // File uploads stay manual (Review page additional-files upload)
    "input[type='file']",
    // Course Selection tab: application choices have no CRM answer the
    // extension may pick (course, start, agent list)
    "#ddlApplicantType",
    "#ddlStudyLevel",
    "#ddlStudyMode",
    "#ddlCourseStartYear",
    "#ddlDegreeProg",
    "#ddlCourseStartMonth",
    "#ddlAgentList",
    // Personal Info extras: previous-student answer, third forename,
    // disability disclosure (sensitive), date first entered the UK
    "#ddlTab1PrevStudent",
    "#txtTab1Fnm3",
    "#ddlTab1Disabilities",
    "#ddlUkEntryDay",
    "#ddlUkEntryMonth",
    "#ddlUkEntryYear",
    // Contact: postcode search box and button (staff run the lookup), the
    // home county (CRM state is a present-address county), alternative and
    // correspondence emails/phones have no separate CRM source, and the
    // copy-home-to-correspondence button
    "#txtTab4SearchPcode",
    "#btnTab4SearchAddress",
    "#txtTab4County",
    "#txtTab4HomeAltEmail",
    "#txtTab5Htel",
    "#txtTab5HomeMobile",
    "#txtTab5HomeEmail",
    "#txtTab5HomeAltEmail",
    "#btnCadSameAsHad",
    // Education entry and sub-form extras: establishment address, study
    // mode, the saved-school echo select (never a fill target; the entry box
    // above is the single institution target, and the institutionGate above
    // reads this select to prove the sub-form belongs to the copied school),
    // the pending-results tick and the country of
    // study (no CRM study-country source; never the residence country)
    "#txtTab5EstAddress",
    "#ddlTab5StudyMode",
    "#ddlTab5SchoolName",
    "#btnPendingQuals",
    "#ddlTab5QualMonth",
    "#ddlTab5QualYear",
    // Employment extras
    "#ddlEmployMode",
    "#txtEmployDuties",
    // References: referee title/organisation/address boxes stay manual on
    // both referees (no CRM source beyond name/phone/email). Referee 2
    // name/telephone/email are mapped under suffixed keys above; its
    // remaining boxes stay blocked here.
    "#txtRef1JobTitle",
    "#txtRef1Organisation",
    "#txtRef1Address",
    "#txtRef1Town",
    "#txtRef1County",
    "#ddlRef1Country",
    "#txtRef1PostCode",
    "#txtRef2JobTitle",
    "#txtRef2Organisation",
    "#txtRef2Address",
    "#txtRef2Town",
    "#txtRef2County",
    "#ddlRef2Country",
    "#txtRef2PostCode",
    // Passport tab: visa-refusal counts by level stay manual (a count is
    // never derived from a single refusal record)
    "#ddlUGVisaNum",
    "#ddlUGVisaYears",
    "#ddlPGVisaNum",
    "#ddlPGVisaYears",
    "#ddlPhdVisaNum",
    "#ddlPhdVisaYears",
    // English tab: majority-language-national and first-degree-language
    // answers are not the CRM first-language question, the
    // achieved/pending answer is staff's, and the test reference number
    // has no CRM key. Scores/date fill only under testBodyGate above.
    "#ddlSpeakEnglish",
    "#ddlFirstDegreeLang",
    "#ddlIELTSPending",
    "#txtIELTSRefNum",
    // TOEFL generic block: the awarding-organisation box has no CRM source
    // (the passport issuing authority is a different fact) and Award and
    // Course Title does not match the CRM test name; Result and the
    // generic date are mapped above under testBodyGate + recordGroups.
    "#txtEngLangOrg",
    "#txtEngLangAward",
    // Data Protection agreement and Review submit stay manual whole
    "#chkDataProtAgreement",
    "#btnSubmit",
    // Split-date selects are split-date targets, never generic matches
    "#ddlDoBDay",
    "#ddlDoBMonth",
    "#ddlDoBYear",
    "#ddlTab5AttendFromMM",
    "#ddlTab5AttendFromYY",
    "#ddlTab5AttendToMM",
    "#ddlTab5AttendToYY",
    "#ddlEmployStartDay",
    "#ddlEmployStartMonth",
    "#ddlEmployStartYear",
    "#ddlEmployEndDay",
    "#ddlEmployEndMonth",
    "#ddlEmployEndYear",
    "#ddlPassportIssueDay",
    "#ddlPassportIssueMonth",
    "#ddlPassportIssueYear",
    "#ddlPassportExpiryDay",
    "#ddlPassportExpiryMonth",
    "#ddlPassportExpiryYear",
    "#ddlIELTSQualDay",
    "#ddlIELTSQualMonth",
    "#ddlIELTSQualYear",
    "#ddlEngLangQualDay",
    "#ddlEngLangQualMonth",
    "#ddlEngLangQualYear",
  ],
};
const index = globalThis.SAMS_PORTALS.findIndex((portal) => portal.id === config.id);
if (index === -1) globalThis.SAMS_PORTALS.push(config);
else globalThis.SAMS_PORTALS[index] = config;
}
