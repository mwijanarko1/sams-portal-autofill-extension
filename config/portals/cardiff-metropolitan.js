{
globalThis.SAMS_PORTALS = globalThis.SAMS_PORTALS || [];
const config = {
  id: "cardiff-metropolitan",
  name: "Cardiff Metropolitan University",
  origins: ["https://cis.cardiffmet.ac.uk"],
  // Single MVC wizard at /IOOA/Application/Create (all nine panels ship in one DOM; hidden
  // panels are skipped by the engine fillable check). Login and the applications home carry
  // no applicant form, so they stay generic.
  // Full mapping (2026-12-16): every control with a CRM source fills. Text dates use the
  // live-verified D/M/YYYY input shape (passport issue/expiry added 2026-12-18: live
  // probe showed the identical datepicker widget and parse behaviour as the tested
  // boxes, and the engine writes the same D/M/YYYY text). The obtained and pending qualification grids are gated
  // controls: the copied record fills only the grid its end date settles (definitely past
  // is obtained; month precision and not past is pending; anything else fills neither).
  // Round 2 (2026-12-18): added grid rows carry suffixed record keys (record 2
  // to row 1 ... record 5 to row 4) in the qualification, English, work and
  // previous-UK-studies grids, addressed by MVC name selectors (live-verified:
  // JS-added rows have single-underscore ids, one with a typo, but stable
  // names). ENGINE NOTE: the obtained/pending and previousStudyInUk gate
  // conditions still evaluate the plain record's dates, so a suffixed row's
  // grid routing judges record 1 in a mixed record set; spec in the portal doc.
  // COURSE and ETHNICITY are exact-only selects. Country lists are strict gated, with the
  // domicile list's long United Kingdom label named in valueMaps. The free-text address
  // blocks take street, city, postcode and country across lines 1 to 4 (line 5 manual);
  // the correspondence block is hidden while the same-as-permanent box is ticked, so the
  // fillable check skips it in that state and staff choose ticked or unticked themselves.
  pageMatchers: [
    "/IOOA/Application/Create",
    // A saved draft reopens through VIEW on the Details route with the same wizard form.
    "/IOOA/Application/Details",
  ],
  // Exact ids from live inventory (docs/portal-maps/cardiff-metropolitan.md, re-verified
  // 2026-12-16). ASP.NET naming is stable: id intApp_<field> pairs with name intApp.<field>.
  selectorOverrides: {
    preferredLevel: ["#ddlLOE"],
    preferredCourse: ["#ddlProg"],
    title: ["#intApp_title"],
    gender: ["#intApp_gender"],
    givenName: ["#intApp_forename"],
    familyName: ["#intApp_surname"],
    dateOfBirth: ["#intApp_dob"],
    nationality: ["#intApp_nationalityId"],
    // Country of domicile takes the current residence country (derived from the present
    // address country when the CRM holds no domicile value of its own).
    currentDomicile: ["#intApp_domicileId"],
    passportNumber: ["#txtPassportNo"],
    passportIssueDate: ["#intApp_issueDt"],
    passportExpiryDate: ["#intApp_expiryDt"],
    // Permanent block (addresses[0]): street, city, postcode, country on lines 1 to 4.
    permanentAddress: ["#intApp_addresses_0__line1"],
    permanentCity: ["#intApp_addresses_0__line2"],
    permanentPostcode: ["#intApp_addresses_0__line3"],
    permanentCountry: ["#intApp_addresses_0__line4"],
    // Correspondence block (addresses[1]) takes the present address the same way. It is
    // hidden while the same-as-permanent checkbox is ticked, and then never fills.
    location: ["#intApp_addresses_1__line1"],
    city: ["#intApp_addresses_1__line2"],
    postcode: ["#intApp_addresses_1__line3"],
    countryName: ["#intApp_addresses_1__line4"],
    // One CRM phone: the permanent-address telephone and the mobile field (engine multi-fill).
    // The correspondence telephone stays manual (blocked below).
    phone: ["#intApp_addresses_0__telNo", "#intApp_mobileNo"],
    email: ["#intApp_personalEmail"],
    // Qualification grids (row 0, plus suffixed rows 1-4 below). controlGates
    // below route each key to the grid the copied end date settles.
    major: ["#intApp_qualsObtained_0__subject"],
    qualificationTitle: ["#intApp_qualsObtained_0__title", "#intApp_pendQuals_0__title"],
    institutionName: ["#intApp_qualsObtained_0__instName", "#intApp_pendQuals_0__instName"],
    endDate: ["#intApp_qualsObtained_0__resultDt", "#intApp_pendQuals_0__resultDt"],
    grade: ["#intApp_qualsObtained_0__grade"],
    major2: ["[name='intApp.qualsObtained[1].subject']"],
    qualificationTitle2: ["[name='intApp.qualsObtained[1].title']", "[name='intApp.pendQuals[1].title']"],
    institutionName2: ["[name='intApp.qualsObtained[1].instName']", "[name='intApp.pendQuals[1].instName']"],
    endDate2: ["[name='intApp.qualsObtained[1].resultDt']", "[name='intApp.pendQuals[1].resultDt']"],
    grade2: ["[name='intApp.qualsObtained[1].grade']"],
    englishTestName2: ["[name='intApp.engQuals[1].testType']"],
    testDate2: ["[name='intApp.engQuals[1].testDt']"],
    overallScore2: ["[name='intApp.engQuals[1].result']"],
    cvCurrentEmployer2: ["[name='intApp.workExps[1].employer']"],
    cvWorkStartDate2: ["[name='intApp.workExps[1].empFromDt']"],
    cvWorkEndDate2: ["[name='intApp.workExps[1].empToDt']"],
    previousSubject2: ["[name='intApp.prevUKStudies[1].courseTitle']"],
    previousInstitution2: ["[name='intApp.prevUKStudies[1].instName']"],
    previousStudyVisaType2: ["[name='intApp.prevUKStudies[1].visaType']"],
    major3: ["[name='intApp.qualsObtained[2].subject']"],
    qualificationTitle3: ["[name='intApp.qualsObtained[2].title']", "[name='intApp.pendQuals[2].title']"],
    institutionName3: ["[name='intApp.qualsObtained[2].instName']", "[name='intApp.pendQuals[2].instName']"],
    endDate3: ["[name='intApp.qualsObtained[2].resultDt']", "[name='intApp.pendQuals[2].resultDt']"],
    grade3: ["[name='intApp.qualsObtained[2].grade']"],
    englishTestName3: ["[name='intApp.engQuals[2].testType']"],
    testDate3: ["[name='intApp.engQuals[2].testDt']"],
    overallScore3: ["[name='intApp.engQuals[2].result']"],
    cvCurrentEmployer3: ["[name='intApp.workExps[2].employer']"],
    cvWorkStartDate3: ["[name='intApp.workExps[2].empFromDt']"],
    cvWorkEndDate3: ["[name='intApp.workExps[2].empToDt']"],
    previousSubject3: ["[name='intApp.prevUKStudies[2].courseTitle']"],
    previousInstitution3: ["[name='intApp.prevUKStudies[2].instName']"],
    previousStudyVisaType3: ["[name='intApp.prevUKStudies[2].visaType']"],
    major4: ["[name='intApp.qualsObtained[3].subject']"],
    qualificationTitle4: ["[name='intApp.qualsObtained[3].title']", "[name='intApp.pendQuals[3].title']"],
    institutionName4: ["[name='intApp.qualsObtained[3].instName']", "[name='intApp.pendQuals[3].instName']"],
    endDate4: ["[name='intApp.qualsObtained[3].resultDt']", "[name='intApp.pendQuals[3].resultDt']"],
    grade4: ["[name='intApp.qualsObtained[3].grade']"],
    englishTestName4: ["[name='intApp.engQuals[3].testType']"],
    testDate4: ["[name='intApp.engQuals[3].testDt']"],
    overallScore4: ["[name='intApp.engQuals[3].result']"],
    cvCurrentEmployer4: ["[name='intApp.workExps[3].employer']"],
    cvWorkStartDate4: ["[name='intApp.workExps[3].empFromDt']"],
    cvWorkEndDate4: ["[name='intApp.workExps[3].empToDt']"],
    previousSubject4: ["[name='intApp.prevUKStudies[3].courseTitle']"],
    previousInstitution4: ["[name='intApp.prevUKStudies[3].instName']"],
    previousStudyVisaType4: ["[name='intApp.prevUKStudies[3].visaType']"],
    major5: ["[name='intApp.qualsObtained[4].subject']"],
    qualificationTitle5: ["[name='intApp.qualsObtained[4].title']", "[name='intApp.pendQuals[4].title']"],
    institutionName5: ["[name='intApp.qualsObtained[4].instName']", "[name='intApp.pendQuals[4].instName']"],
    endDate5: ["[name='intApp.qualsObtained[4].resultDt']", "[name='intApp.pendQuals[4].resultDt']"],
    grade5: ["[name='intApp.qualsObtained[4].grade']"],
    englishTestName5: ["[name='intApp.engQuals[4].testType']"],
    testDate5: ["[name='intApp.engQuals[4].testDt']"],
    overallScore5: ["[name='intApp.engQuals[4].result']"],
    cvCurrentEmployer5: ["[name='intApp.workExps[4].employer']"],
    cvWorkStartDate5: ["[name='intApp.workExps[4].empFromDt']"],
    cvWorkEndDate5: ["[name='intApp.workExps[4].empToDt']"],
    previousSubject5: ["[name='intApp.prevUKStudies[4].courseTitle']"],
    previousInstitution5: ["[name='intApp.prevUKStudies[4].instName']"],
    previousStudyVisaType5: ["[name='intApp.prevUKStudies[4].visaType']"],
    englishTestName: ["#intApp_engQuals_0__testType"],
    testDate: ["#intApp_engQuals_0__testDt"],
    overallScore: ["#intApp_engQuals_0__result"],
    cvCurrentEmployer: ["#intApp_workExps_0__employer"],
    cvWorkStartDate: ["#intApp_workExps_0__empFromDt"],
    cvWorkEndDate: ["#intApp_workExps_0__empToDt"],
    // Tuition-fee payer radios, pinned by valueMaps to the two portal options.
    funding: ["#sponsorType1", "#sponsorType2"],
    ethnicity: ["#intApp_ethnicityId"],
    // Derived answers (engine DERIVED_KEYS, Approved Rules). The UK-refusal radio is Yes
    // only for a UK refusal and No only for an explicit no-refusal flag. Previous UK study
    // is Yes only when the structured previous-study destination is the United Kingdom.
    ukVisaRefusal: ["#intApp_visaRefusedYn"],
    previousUkStudy: ["#intApp_ukStudiedYn"],
    previousSubject: ["#intApp_prevUKStudies_0__courseTitle"],
    previousInstitution: ["#intApp_prevUKStudies_0__instName"],
    previousStudyVisaType: ["#intApp_prevUKStudies_0__visaType"],
  },
  // Filling LEVEL OF ENTRY rebuilds COURSE, and the previous-study answer reveals its
  // grid, so the engine rescans after those answers in the same Autofill action.
  revealingKeys: ["preferredLevel", "previousUkStudy"],
  rebuiltBy: { preferredLevel: ["preferredCourse"] },
  strictCountryOptions: true,
  // COURSE (121 options) and ETHNICITY (UCAS sub-options) take only an exact label match.
  exactOnlySelects: ["#ddlProg", "#intApp_ethnicityId"],
  // Grid routing by the copied end date (see header). The previous-studies grid fills
  // only under the same destination-UK derivation that answers its radio.
  controlGates: [
    { selector: "#intApp_qualsObtained_0__subject", condition: "obtainedQualification" },
    { selector: "#intApp_qualsObtained_0__title", condition: "obtainedQualification" },
    { selector: "#intApp_qualsObtained_0__instName", condition: "obtainedQualification" },
    { selector: "#intApp_qualsObtained_0__resultDt", condition: "obtainedQualification" },
    { selector: "#intApp_qualsObtained_0__grade", condition: "obtainedQualification" },
    { selector: "#intApp_pendQuals_0__title", condition: "pendingQualification" },
    { selector: "#intApp_pendQuals_0__instName", condition: "pendingQualification" },
    { selector: "#intApp_pendQuals_0__resultDt", condition: "pendingQualification" },
    { selector: "#intApp_prevUKStudies_0__courseTitle", condition: "previousStudyInUk" },
    { selector: "#intApp_prevUKStudies_0__instName", condition: "previousStudyInUk" },
    { selector: "#intApp_prevUKStudies_0__visaType", condition: "previousStudyInUk" },
    { selector: "[name='intApp.qualsObtained[1].subject']", condition: "obtainedQualification", dateKey: "endDate2" },
    { selector: "[name='intApp.qualsObtained[1].title']", condition: "obtainedQualification", dateKey: "endDate2" },
    { selector: "[name='intApp.qualsObtained[1].instName']", condition: "obtainedQualification", dateKey: "endDate2" },
    { selector: "[name='intApp.qualsObtained[1].resultDt']", condition: "obtainedQualification", dateKey: "endDate2" },
    { selector: "[name='intApp.qualsObtained[1].grade']", condition: "obtainedQualification", dateKey: "endDate2" },
    { selector: "[name='intApp.pendQuals[1].title']", condition: "pendingQualification", dateKey: "endDate2" },
    { selector: "[name='intApp.pendQuals[1].instName']", condition: "pendingQualification", dateKey: "endDate2" },
    { selector: "[name='intApp.pendQuals[1].resultDt']", condition: "pendingQualification", dateKey: "endDate2" },
    { selector: "[name='intApp.prevUKStudies[1].courseTitle']", condition: "previousStudyInUk", dateKey: "previousStudyDestination2" },
    { selector: "[name='intApp.prevUKStudies[1].instName']", condition: "previousStudyInUk", dateKey: "previousStudyDestination2" },
    { selector: "[name='intApp.prevUKStudies[1].visaType']", condition: "previousStudyInUk", dateKey: "previousStudyDestination2" },
    { selector: "[name='intApp.qualsObtained[2].subject']", condition: "obtainedQualification", dateKey: "endDate3" },
    { selector: "[name='intApp.qualsObtained[2].title']", condition: "obtainedQualification", dateKey: "endDate3" },
    { selector: "[name='intApp.qualsObtained[2].instName']", condition: "obtainedQualification", dateKey: "endDate3" },
    { selector: "[name='intApp.qualsObtained[2].resultDt']", condition: "obtainedQualification", dateKey: "endDate3" },
    { selector: "[name='intApp.qualsObtained[2].grade']", condition: "obtainedQualification", dateKey: "endDate3" },
    { selector: "[name='intApp.pendQuals[2].title']", condition: "pendingQualification", dateKey: "endDate3" },
    { selector: "[name='intApp.pendQuals[2].instName']", condition: "pendingQualification", dateKey: "endDate3" },
    { selector: "[name='intApp.pendQuals[2].resultDt']", condition: "pendingQualification", dateKey: "endDate3" },
    { selector: "[name='intApp.prevUKStudies[2].courseTitle']", condition: "previousStudyInUk", dateKey: "previousStudyDestination3" },
    { selector: "[name='intApp.prevUKStudies[2].instName']", condition: "previousStudyInUk", dateKey: "previousStudyDestination3" },
    { selector: "[name='intApp.prevUKStudies[2].visaType']", condition: "previousStudyInUk", dateKey: "previousStudyDestination3" },
    { selector: "[name='intApp.qualsObtained[3].subject']", condition: "obtainedQualification", dateKey: "endDate4" },
    { selector: "[name='intApp.qualsObtained[3].title']", condition: "obtainedQualification", dateKey: "endDate4" },
    { selector: "[name='intApp.qualsObtained[3].instName']", condition: "obtainedQualification", dateKey: "endDate4" },
    { selector: "[name='intApp.qualsObtained[3].resultDt']", condition: "obtainedQualification", dateKey: "endDate4" },
    { selector: "[name='intApp.qualsObtained[3].grade']", condition: "obtainedQualification", dateKey: "endDate4" },
    { selector: "[name='intApp.pendQuals[3].title']", condition: "pendingQualification", dateKey: "endDate4" },
    { selector: "[name='intApp.pendQuals[3].instName']", condition: "pendingQualification", dateKey: "endDate4" },
    { selector: "[name='intApp.pendQuals[3].resultDt']", condition: "pendingQualification", dateKey: "endDate4" },
    { selector: "[name='intApp.prevUKStudies[3].courseTitle']", condition: "previousStudyInUk", dateKey: "previousStudyDestination4" },
    { selector: "[name='intApp.prevUKStudies[3].instName']", condition: "previousStudyInUk", dateKey: "previousStudyDestination4" },
    { selector: "[name='intApp.prevUKStudies[3].visaType']", condition: "previousStudyInUk", dateKey: "previousStudyDestination4" },
    { selector: "[name='intApp.qualsObtained[4].subject']", condition: "obtainedQualification", dateKey: "endDate5" },
    { selector: "[name='intApp.qualsObtained[4].title']", condition: "obtainedQualification", dateKey: "endDate5" },
    { selector: "[name='intApp.qualsObtained[4].instName']", condition: "obtainedQualification", dateKey: "endDate5" },
    { selector: "[name='intApp.qualsObtained[4].resultDt']", condition: "obtainedQualification", dateKey: "endDate5" },
    { selector: "[name='intApp.qualsObtained[4].grade']", condition: "obtainedQualification", dateKey: "endDate5" },
    { selector: "[name='intApp.pendQuals[4].title']", condition: "pendingQualification", dateKey: "endDate5" },
    { selector: "[name='intApp.pendQuals[4].instName']", condition: "pendingQualification", dateKey: "endDate5" },
    { selector: "[name='intApp.pendQuals[4].resultDt']", condition: "pendingQualification", dateKey: "endDate5" },
    { selector: "[name='intApp.prevUKStudies[4].courseTitle']", condition: "previousStudyInUk", dateKey: "previousStudyDestination5" },
    { selector: "[name='intApp.prevUKStudies[4].instName']", condition: "previousStudyInUk", dateKey: "previousStudyDestination5" },
    { selector: "[name='intApp.prevUKStudies[4].visaType']", condition: "previousStudyInUk", dateKey: "previousStudyDestination5" },
  ],
  // A record block already holding a value this record does not match stays manual whole:
  // each qualification grid, the work row, each address block and the previous-studies row.
  recordGroups: [
    {
      selectors: {
        major: "#intApp_qualsObtained_0__subject",
        qualificationTitle: "#intApp_qualsObtained_0__title",
        institutionName: "#intApp_qualsObtained_0__instName",
        grade: "#intApp_qualsObtained_0__grade",
        endDate: "#intApp_qualsObtained_0__resultDt",
      },
    },
    {
      selectors: {
        qualificationTitle: "#intApp_pendQuals_0__title",
        institutionName: "#intApp_pendQuals_0__instName",
        endDate: "#intApp_pendQuals_0__resultDt",
      },
    },
    {
      selectors: {
        cvCurrentEmployer: "#intApp_workExps_0__employer",
        cvWorkStartDate: "#intApp_workExps_0__empFromDt",
        cvWorkEndDate: "#intApp_workExps_0__empToDt",
      },
    },
    {
      selectors: {
        permanentAddress: "#intApp_addresses_0__line1",
        permanentCity: "#intApp_addresses_0__line2",
        permanentPostcode: "#intApp_addresses_0__line3",
        permanentCountry: "#intApp_addresses_0__line4",
      },
    },
    {
      selectors: {
        location: "#intApp_addresses_1__line1",
        city: "#intApp_addresses_1__line2",
        postcode: "#intApp_addresses_1__line3",
        countryName: "#intApp_addresses_1__line4",
      },
    },
    {
      selectors: {
        previousSubject: "#intApp_prevUKStudies_0__courseTitle",
        previousInstitution: "#intApp_prevUKStudies_0__instName",
        previousStudyVisaType: "#intApp_prevUKStudies_0__visaType",
      },
    },
    {
      selectors: {
        major2: "[name='intApp.qualsObtained[1].subject']",
        qualificationTitle2: "[name='intApp.qualsObtained[1].title']",
        institutionName2: "[name='intApp.qualsObtained[1].instName']",
        grade2: "[name='intApp.qualsObtained[1].grade']",
        endDate2: "[name='intApp.qualsObtained[1].resultDt']",
      },
    },
    {
      selectors: {
        qualificationTitle2: "[name='intApp.pendQuals[1].title']",
        institutionName2: "[name='intApp.pendQuals[1].instName']",
        endDate2: "[name='intApp.pendQuals[1].resultDt']",
      },
    },
    {
      selectors: {
        cvCurrentEmployer2: "[name='intApp.workExps[1].employer']",
        cvWorkStartDate2: "[name='intApp.workExps[1].empFromDt']",
        cvWorkEndDate2: "[name='intApp.workExps[1].empToDt']",
      },
    },
    {
      selectors: {
        previousSubject2: "[name='intApp.prevUKStudies[1].courseTitle']",
        previousInstitution2: "[name='intApp.prevUKStudies[1].instName']",
        previousStudyVisaType2: "[name='intApp.prevUKStudies[1].visaType']",
      },
    },
    {
      selectors: {
        major3: "[name='intApp.qualsObtained[2].subject']",
        qualificationTitle3: "[name='intApp.qualsObtained[2].title']",
        institutionName3: "[name='intApp.qualsObtained[2].instName']",
        grade3: "[name='intApp.qualsObtained[2].grade']",
        endDate3: "[name='intApp.qualsObtained[2].resultDt']",
      },
    },
    {
      selectors: {
        qualificationTitle3: "[name='intApp.pendQuals[2].title']",
        institutionName3: "[name='intApp.pendQuals[2].instName']",
        endDate3: "[name='intApp.pendQuals[2].resultDt']",
      },
    },
    {
      selectors: {
        cvCurrentEmployer3: "[name='intApp.workExps[2].employer']",
        cvWorkStartDate3: "[name='intApp.workExps[2].empFromDt']",
        cvWorkEndDate3: "[name='intApp.workExps[2].empToDt']",
      },
    },
    {
      selectors: {
        previousSubject3: "[name='intApp.prevUKStudies[2].courseTitle']",
        previousInstitution3: "[name='intApp.prevUKStudies[2].instName']",
        previousStudyVisaType3: "[name='intApp.prevUKStudies[2].visaType']",
      },
    },
    {
      selectors: {
        major4: "[name='intApp.qualsObtained[3].subject']",
        qualificationTitle4: "[name='intApp.qualsObtained[3].title']",
        institutionName4: "[name='intApp.qualsObtained[3].instName']",
        grade4: "[name='intApp.qualsObtained[3].grade']",
        endDate4: "[name='intApp.qualsObtained[3].resultDt']",
      },
    },
    {
      selectors: {
        qualificationTitle4: "[name='intApp.pendQuals[3].title']",
        institutionName4: "[name='intApp.pendQuals[3].instName']",
        endDate4: "[name='intApp.pendQuals[3].resultDt']",
      },
    },
    {
      selectors: {
        cvCurrentEmployer4: "[name='intApp.workExps[3].employer']",
        cvWorkStartDate4: "[name='intApp.workExps[3].empFromDt']",
        cvWorkEndDate4: "[name='intApp.workExps[3].empToDt']",
      },
    },
    {
      selectors: {
        previousSubject4: "[name='intApp.prevUKStudies[3].courseTitle']",
        previousInstitution4: "[name='intApp.prevUKStudies[3].instName']",
        previousStudyVisaType4: "[name='intApp.prevUKStudies[3].visaType']",
      },
    },
    {
      selectors: {
        major5: "[name='intApp.qualsObtained[4].subject']",
        qualificationTitle5: "[name='intApp.qualsObtained[4].title']",
        institutionName5: "[name='intApp.qualsObtained[4].instName']",
        grade5: "[name='intApp.qualsObtained[4].grade']",
        endDate5: "[name='intApp.qualsObtained[4].resultDt']",
      },
    },
    {
      selectors: {
        qualificationTitle5: "[name='intApp.pendQuals[4].title']",
        institutionName5: "[name='intApp.pendQuals[4].instName']",
        endDate5: "[name='intApp.pendQuals[4].resultDt']",
      },
    },
    {
      selectors: {
        cvCurrentEmployer5: "[name='intApp.workExps[4].employer']",
        cvWorkStartDate5: "[name='intApp.workExps[4].empFromDt']",
        cvWorkEndDate5: "[name='intApp.workExps[4].empToDt']",
      },
    },
    {
      selectors: {
        previousSubject5: "[name='intApp.prevUKStudies[4].courseTitle']",
        previousInstitution5: "[name='intApp.prevUKStudies[4].instName']",
        previousStudyVisaType5: "[name='intApp.prevUKStudies[4].visaType']",
      },
    },
  ],
  // An English test box or passport box already holding a different record's value blocks
  // its whole group: test type, date and score together; passport number and expiry date.
  conflictGates: [
    {
      keys: ["englishTestName", "testDate", "overallScore"],
      selectors: {
        englishTestName: "#intApp_engQuals_0__testType",
        testDate: "#intApp_engQuals_0__testDt",
        overallScore: "#intApp_engQuals_0__result",
      },
    },
    {
      keys: ["passportNumber", "passportIssueDate", "passportExpiryDate"],
      selectors: {
        passportNumber: "#txtPassportNo",
        passportIssueDate: "#intApp_issueDt",
        passportExpiryDate: "#intApp_expiryDt",
      },
    },
    {
      keys: ["englishTestName2", "testDate2", "overallScore2"],
      selectors: {
        englishTestName2: "[name='intApp.engQuals[1].testType']",
        testDate2: "[name='intApp.engQuals[1].testDt']",
        overallScore2: "[name='intApp.engQuals[1].result']",
      },
    },
    {
      keys: ["englishTestName3", "testDate3", "overallScore3"],
      selectors: {
        englishTestName3: "[name='intApp.engQuals[2].testType']",
        testDate3: "[name='intApp.engQuals[2].testDt']",
        overallScore3: "[name='intApp.engQuals[2].result']",
      },
    },
    {
      keys: ["englishTestName4", "testDate4", "overallScore4"],
      selectors: {
        englishTestName4: "[name='intApp.engQuals[3].testType']",
        testDate4: "[name='intApp.engQuals[3].testDt']",
        overallScore4: "[name='intApp.engQuals[3].result']",
      },
    },
    {
      keys: ["englishTestName5", "testDate5", "overallScore5"],
      selectors: {
        englishTestName5: "[name='intApp.engQuals[4].testType']",
        testDate5: "[name='intApp.engQuals[4].testDt']",
        overallScore5: "[name='intApp.engQuals[4].result']",
      },
    },
  ],
  valueMaps: {
    preferredLevel: {
      bachelor: ["Bachelors"],
      bachelors: ["Bachelors"],
      master: ["Masters"],
      masters: ["Masters"],
      foundation: ["Foundation"],
      research: ["Research"],
      pgce: ["PGCE - Post Graduate Certificate of Education"],
      "pgce post graduate certificate of education": ["PGCE - Post Graduate Certificate of Education"],
      exchange: ["Exchange Courses - Global Engagement"],
      "exchange courses global engagement": ["Exchange Courses - Global Engagement"],
    },
    title: {
      mr: ["Mr"],
      mrs: ["Mrs"],
      miss: ["Miss"],
      ms: ["Ms"],
      dr: ["Doctor"],
      doctor: ["Doctor"],
      professor: ["Professor"],
      reverend: ["Reverend"],
      sir: ["Sir"],
      lord: ["Lord"],
      lady: ["Lady"],
      mx: ["Mx"],
    },
    gender: {
      male: ["Male"],
      female: ["Female"],
      m: ["Male"],
      f: ["Female"],
    },
    // The domicile list names the UK by its long label; the nationality list also holds
    // the plain label, which the strict picker prefers as the canonical exact match.
    nationality: {
      british: ["United Kingdom, not otherwise specified"],
      "united kingdom": ["United Kingdom, not otherwise specified"],
      uk: ["United Kingdom, not otherwise specified"],
    },
    currentDomicile: {
      british: ["United Kingdom, not otherwise specified"],
      "united kingdom": ["United Kingdom, not otherwise specified"],
      uk: ["United Kingdom, not otherwise specified"],
    },
    funding: {
      "self funded": ["Self Funded / Family"],
      "self funding": ["Self Funded / Family"],
      "govt sponsored": ["Scholarship / Sponsorship"],
      "government sponsored": ["Scholarship / Sponsorship"],
      scholarship: ["Scholarship / Sponsorship"],
    },
  },
  // No dial-code control is inventoried on this portal, so phone values keep their prefix.
  phoneKeepsDialPrefix: true,
  extraSynonyms: {
    preferredLevel: ["level of entry"],
    title: ["title"],
    givenName: ["first name"],
    familyName: ["last name"],
    gender: ["gender"],
    nationality: ["nationality"],
    currentDomicile: ["country of domicile"],
    passportNumber: ["passport number"],
    phone: ["telephone number", "mobile number"],
    email: ["email address"],
    institutionName: ["institution name"],
    qualificationTitle: ["title of qualification"],
    major: ["subject"],
    grade: ["mark / grade"],
    englishTestName: ["type of test"],
    overallScore: ["result"],
    cvCurrentEmployer: ["employer"],
    funding: ["who will pay your tuition fees?"],
    ethnicity: ["ethnicity"],
  },
  splitDates: [],
  // The verified date boxes are readonly jQuery datepicker inputs (type datetime) on
  // this portal, so only these declared boxes pass the fillable check; every other
  // readonly control stays excluded. Passport issue/expiry joined 2026-12-18 after
  // the live widget/format probe recorded in cardiff-metropolitan.md.
  fillableReadonlySelectors: [
    "#intApp_dob",
    "#intApp_issueDt",
    "#intApp_expiryDt",
    "#intApp_qualsObtained_0__resultDt",
    "#intApp_pendQuals_0__resultDt",
    "#intApp_engQuals_0__testDt",
    "#intApp_workExps_0__empFromDt",
    "#intApp_workExps_0__empToDt",
    "[name='intApp.qualsObtained[1].resultDt']",
    "[name='intApp.pendQuals[1].resultDt']",
    "[name='intApp.engQuals[1].testDt']",
    "[name='intApp.workExps[1].empFromDt']",
    "[name='intApp.workExps[1].empToDt']",
    "[name='intApp.qualsObtained[2].resultDt']",
    "[name='intApp.pendQuals[2].resultDt']",
    "[name='intApp.engQuals[2].testDt']",
    "[name='intApp.workExps[2].empFromDt']",
    "[name='intApp.workExps[2].empToDt']",
    "[name='intApp.qualsObtained[3].resultDt']",
    "[name='intApp.pendQuals[3].resultDt']",
    "[name='intApp.engQuals[3].testDt']",
    "[name='intApp.workExps[3].empFromDt']",
    "[name='intApp.workExps[3].empToDt']",
    "[name='intApp.qualsObtained[4].resultDt']",
    "[name='intApp.pendQuals[4].resultDt']",
    "[name='intApp.engQuals[4].testDt']",
    "[name='intApp.workExps[4].empFromDt']",
    "[name='intApp.workExps[4].empToDt']",
  ],
  // D/M/YYYY text input verified live on DATE OF BIRTH, both RESULTS DATEs, DATE OF TEST
  // and work FROM/TO (2026-12-16); passport ISSUE/EXPIRY verified equivalent 2026-12-18
  // (same widget and parse behaviour in the live probe). A CRM date without a day
  // fills none of these boxes.
  textDateFormats: [
    { key: "dateOfBirth", selector: "#intApp_dob", format: "D/M/YYYY" },
    { key: "passportIssueDate", selector: "#intApp_issueDt", format: "D/M/YYYY" },
    { key: "passportExpiryDate", selector: "#intApp_expiryDt", format: "D/M/YYYY" },
    { key: "endDate", selector: "#intApp_qualsObtained_0__resultDt", format: "D/M/YYYY" },
    { key: "endDate", selector: "#intApp_pendQuals_0__resultDt", format: "D/M/YYYY" },
    { key: "testDate", selector: "#intApp_engQuals_0__testDt", format: "D/M/YYYY" },
    { key: "cvWorkStartDate", selector: "#intApp_workExps_0__empFromDt", format: "D/M/YYYY" },
    { key: "cvWorkEndDate", selector: "#intApp_workExps_0__empToDt", format: "D/M/YYYY" },
    { key: "endDate2", selector: "[name='intApp.qualsObtained[1].resultDt']", format: "D/M/YYYY" },
    { key: "endDate2", selector: "[name='intApp.pendQuals[1].resultDt']", format: "D/M/YYYY" },
    { key: "testDate2", selector: "[name='intApp.engQuals[1].testDt']", format: "D/M/YYYY" },
    { key: "cvWorkStartDate2", selector: "[name='intApp.workExps[1].empFromDt']", format: "D/M/YYYY" },
    { key: "cvWorkEndDate2", selector: "[name='intApp.workExps[1].empToDt']", format: "D/M/YYYY" },
    { key: "endDate3", selector: "[name='intApp.qualsObtained[2].resultDt']", format: "D/M/YYYY" },
    { key: "endDate3", selector: "[name='intApp.pendQuals[2].resultDt']", format: "D/M/YYYY" },
    { key: "testDate3", selector: "[name='intApp.engQuals[2].testDt']", format: "D/M/YYYY" },
    { key: "cvWorkStartDate3", selector: "[name='intApp.workExps[2].empFromDt']", format: "D/M/YYYY" },
    { key: "cvWorkEndDate3", selector: "[name='intApp.workExps[2].empToDt']", format: "D/M/YYYY" },
    { key: "endDate4", selector: "[name='intApp.qualsObtained[3].resultDt']", format: "D/M/YYYY" },
    { key: "endDate4", selector: "[name='intApp.pendQuals[3].resultDt']", format: "D/M/YYYY" },
    { key: "testDate4", selector: "[name='intApp.engQuals[3].testDt']", format: "D/M/YYYY" },
    { key: "cvWorkStartDate4", selector: "[name='intApp.workExps[3].empFromDt']", format: "D/M/YYYY" },
    { key: "cvWorkEndDate4", selector: "[name='intApp.workExps[3].empToDt']", format: "D/M/YYYY" },
    { key: "endDate5", selector: "[name='intApp.qualsObtained[4].resultDt']", format: "D/M/YYYY" },
    { key: "endDate5", selector: "[name='intApp.pendQuals[4].resultDt']", format: "D/M/YYYY" },
    { key: "testDate5", selector: "[name='intApp.engQuals[4].testDt']", format: "D/M/YYYY" },
    { key: "cvWorkStartDate5", selector: "[name='intApp.workExps[4].empFromDt']", format: "D/M/YYYY" },
    { key: "cvWorkEndDate5", selector: "[name='intApp.workExps[4].empToDt']", format: "D/M/YYYY" },
  ],
  blockedControls: [
    // Sign-in never autofills (login routes are outside pageMatchers; defence in depth)
    "input[type='password']",
    // Save / Submit stay manual (draft-only policy); Next/Previous are JS links the engine
    // click guard already refuses.
    "button[type='submit']",
    "input[type='submit']",
    "#btnSave",
    "#btnSave2",
    "#btnSubmit",
    "#btnSubmit2",
    // File uploads stay manual (passport copy, transcripts, certificates, CV, statement,
    // attestation, references, visa copies, additional documents)
    "input[type='file']",
    "#fuDocType",
    // Alternate-course second choice stays manual (no second CRM course is copied)
    "#ddlAltLOE",
    "#ddlAltProg",
    // INTAKE / YEAR OF ENTRY combines entry point, mode and term in one label
    // ("Year 1 Full Time September 2027"); the CRM holds no exact equivalent.
    "#ddlIntake",
    // Passport issue/expiry date boxes are mapped above (2026-12-18 probe);
    // they take part in the passport conflict gate above.
    // Correspondence-same-as-permanent checkbox: the engine never fills checkboxes, and
    // ticking it stays a staff choice. While ticked the correspondence block is hidden
    // and cannot fill; while unticked it fills the present address above.
    "#cbCorrSame",
    "input[name='intApp.permCorrSame']",
    // Address line 5 in both blocks stays manual (lines 1 to 4 are mapped above)
    "#intApp_addresses_0__line5",
    "#intApp_addresses_1__line5",
    // Correspondence telephone has no separate CRM source (one CRM phone, mapped above)
    "#intApp_addresses_1__telNo",
    // Agent details must never take applicant contact data
    "#intApp_agencyDetails",
    "#intApp_agentEmail",
    // English-test PENDING? checkbox stays manual (engine never fills checkboxes)
    "#intApp_engQuals_0__pending",
    // Job description has no CRM reader key
    "#intApp_workExps_0__jobDesc",
    // Sponsor name has no CRM source (the funding radio answers the payer category only)
    "#intApp_sponsor",
    // Sensitive declarations stay manual
    "#intApp_disabilityYn",
    "input[name='intApp.disabilityYn']",
    "#intApp_disabilityId",
    "#intApp_disabilityDetails",
    "#intApp_crimConvYn",
    "#intApp_religBlfId",
    // Previous-studies LEVEL and START/END have no CRM source in tested form (the grid
    // course, institution and visa type fill under the gate above)
    "#intApp_prevUKStudies_0__studyLevel",
    "#intApp_prevUKStudies_0__startDt",
    "#intApp_prevUKStudies_0__endDt",
    // Refusal free text stays evidence-manual; the derived UK-refusal radio above is the
    // only refusal answer mapped (Approved Rules: count and details stay manual)
    "#intApp_refuseRsn",
    // Non-UK refusal and overstay answers have no approved derivation
    "#intApp_visaRefusedOtherYn",
    "[name*='visaRefusals']",
    "[id*='visaRefusals']",
    "#intApp_overstayVISAYn",
    "#intApp_overstayRsn",
    // Additional-documents type select held only the placeholder, even on a saved draft
    "#ddlDocType",
    // Declaration checkbox: never tick
    "#agreeTerms",
    // Rows 5 and beyond in every mapped grid stay manual (the reader copies
    // at most five records, so suffixed mappings cover rows 1-4 above):
    // row-independent patterns (both underscore id spellings and bracket
    // name spellings).
    ...Array.from({ length: 15 }, (_, i) => i + 5).flatMap((n) => [
      `[id*='qualsObtained_${n}_']`,
      `[id*='pendQuals_${n}_']`,
      `[id*='engQuals_${n}_']`,
      `[id*='workExps_${n}_']`,
      `[id*='prevUKStudies_${n}_']`,
      `[name*='qualsObtained[${n}]']`,
      `[name*='pendQuals[${n}]']`,
      `[name*='engQuals[${n}]']`,
      `[name*='workExps[${n}]']`,
      `[name*='prevUKStudies[${n}]']`,
    ]),
  ],
};
const index = globalThis.SAMS_PORTALS.findIndex((portal) => portal.id === config.id);
if (index === -1) globalThis.SAMS_PORTALS.push(config);
else globalThis.SAMS_PORTALS[index] = config;
}
