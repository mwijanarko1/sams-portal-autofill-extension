{
globalThis.SAMS_PORTALS = globalThis.SAMS_PORTALS || [];
const config = {
  id: "cardiff",
  name: "Cardiff University",
  origins: ["https://sims.cf.ac.uk"],
  // Verified live URL casings: the plain SIW_IPP_LGN deep link answers only a
  // System Message error; the working route is course-coded
  // (siw_ipp_lgn.login?process=siw_ipp_app&code1=<course>&code2=<option>) ->
  // Start Application -> Your Details (email + date of birth identification,
  // no password step) -> SIW_IPP_USR menu -> siw_ipp_cgi wizard steps.
  // Matchers anchor to those inventoried path segments (the engine tests the
  // pathname only, so query-string wizard routes are unaffected; an inventoried
  // dot suffix such as .start stays allowed).
  pageMatchers: [
    /(^|\/)SIW_IPP_LGN(\.|$)/,
    /(^|\/)siw_ipp_lgn\.login(\.|$)/,
    /(^|\/)SIW_IPP_USR(\.|$)/,
    /(^|\/)siw_ipp_cgi(\.|$)/,
  ],
  // Exact ids from live inventory 2026-12-17 on sims.cf.ac.uk (MSc Advanced
  // Computer Science draft, September 2027). The wizard menu sections are
  // Personal Information (Name, Date of Birth, Educational Advisor/Agent,
  // Address, Residence, Nationality, Passport steps), Qualifications,
  // Professional experience, Personal statement, and Personal Information
  // and Marketing (demographics, source, social channels, feedback). No
  // funding or referee step exists in this wizard. English-test, visa and
  // professional-bodies sections were absent from the inventoried draft but a
  // live retest draft served them (Batch B): they stay manual whole, blocked
  // below. Supervised walk 2026-12-18 reached the professional-bodies step
  // (after Professional experience) and inventoried it — no CRM source for
  // any field, so manual whole stands with enumerated blocks; the English
  // and Visa steps never appeared on the designated test draft (still
  // unreachable there) and keep their family-prefix blocks. Home Address is the permanent address and the
  // revealed Correspondence Address is the present address (Manchester
  // convention); Home has five lines and no city/county/country controls.
  // The Your Details identification screen and the IPP login screen stay
  // manual whole (blocked below): this extension fills application sections,
  // it does not sign staff or applicants in.
  selectorOverrides: {
    title: ["#IPR_TITL"],
    givenName: ["#IPR_FNM1"],
    middleName: ["#IPR_FNM2"],
    familyName: ["#IPR_SURN"],
    previousName: ["#IPQ_APPPRVS"],
    preferredGivenName: ["#IPR_FUSD"],
    permanentAddress: ["#IPR_HAD1"],
    permanentAddressLine2: ["#IPR_HAD2"],
    permanentAddressLine3: ["#IPR_HAD3"],
    permanentAddressLine4: ["#IPR_HAD4"],
    permanentPostcode: ["#IPR_HAPC"],
    phone: ["#IPR_HAT3"],
    email: ["#IPR_HAEM"],
    // Derived (engine DERIVED_KEYS): No when both CRM addresses are complete
    // and equal, Yes when they demonstrably differ (Manchester pattern).
    // Answering Yes reveals the correspondence block, then a rescan fills it.
    addCorrespondenceAddress: ["input[name='IPQ_CONTAD']"],
    location: ["#IPQ_APPCAD1"],
    addressLine2: ["#IPQ_APPCAD2"],
    addressLine3: ["#IPQ_APPCAD3"],
    addressLine4: ["#IPQ_APPCAD4"],
    postcode: ["#IPQ_APPCADPC"],
    // Permanent-residence country and explicit CRM birth country only,
    // through the strict country picker (Batch A default: no nationality
    // fallback for birth country). Intended behaviour, live-proven (Batch B):
    // the 253-option permanent-residence list has no umbrella United Kingdom
    // option, so an umbrella CRM value stays blank there (staff pick) while an
    // exact constituent value (England/Scotland/Wales) fills; the 269-option
    // born list's qualified "United Kingdom (more specific country not known)"
    // option is NOT auto-filled for umbrella or explicit-UK values (staff
    // pick). No config change: live proof showed no wrong fill.
    permanentCountry: ["#IPQ_APPCOD"],
    countryOfBirth: ["#IPQ_APPCOB"],
    nationality: ["#IPQ_APPNAT"],
    // Passport data fills only under the valid-passport evidence gate below
    // (passportGateKeys, Bradford pattern). There is no passport country of
    // issue control in this wizard.
    passportNumber: ["#IPQ_PPT_CODE"],
    // Qualification blocks 1-5 (2026-12-18 round 2: blocks 2-5 take suffixed
    // record keys qualificationTitle2-5/institutionName2-5/grade2-5 and the
    // suffixed award-date split specs below; per-block recordGroups guard
    // each block). One grid serves both the awarded and pending branches
    // (the awarded/bachelor radios are staff answers, blocked below). Title
    // and institution fill on either branch. Grade fills only under the
    // obtainedQualification control gate below (2026-12-18 full-coverage):
    // the copied end date must be definitely past, so a pending record's
    // grade never lands as an unclassified answer on a blank awarded row,
    // and a future end date fills no grade on either branch (the pending
    // branch takes no grade, matching the Cardiff Metropolitan pending
    // grid, which has no grade control). The award date fills month/year
    // under the same obtained gate via the branch-gated split specs below.
    // ENGINE NOTE (round 2): the obtained/pending gate condition still
    // evaluates the plain endDate for every block (no per-record date key
    // yet), so in a mixed past/pending record set the date half of a
    // suffixed block's grade/award gate judges record 1; the per-block
    // awarded-radio requiresChecked half is exact. Spec in cardiff.md.
    // The recordGroups guards below keep a disagreeing existing
    // title/institution/grade/award manual per block.
    qualificationTitle: ["#IPQ_SQE_NAME1"],
    institutionName: ["#IPQ_SQE_AWDB1"],
    grade: ["#IPQ_SQE_CLASS1"],
    qualificationTitle2: ["#IPQ_SQE_NAME2"],
    institutionName2: ["#IPQ_SQE_AWDB2"],
    grade2: ["#IPQ_SQE_CLASS2"],
    qualificationTitle3: ["#IPQ_SQE_NAME3"],
    institutionName3: ["#IPQ_SQE_AWDB3"],
    grade3: ["#IPQ_SQE_CLASS3"],
    qualificationTitle4: ["#IPQ_SQE_NAME4"],
    institutionName4: ["#IPQ_SQE_AWDB4"],
    grade4: ["#IPQ_SQE_CLASS4"],
    qualificationTitle5: ["#IPQ_SQE_NAME5"],
    institutionName5: ["#IPQ_SQE_AWDB5"],
    grade5: ["#IPQ_SQE_CLASS5"],
    // Professional experience gate (live-verified 2026-12-18: radios Y/N under
    // "Do you want to add details of your latest professional experience?").
    // The CRM reader sets hasWorkExperience from its checked flag radio
    // (Yes/No), which settles the gate; valueMaps pin it to the declared
    // codes and revealingKeys rescans so the revealed role fields fill in
    // the same pass. The Campora reader filters this key out, so a Campora
    // fill leaves the gate for staff (they answer Yes, then the fields fill).
    hasWorkExperience: ["input[name='IPQ_PROEYN']"],
    cvCurrentJobTitle: ["#IPQ_SQE_PEPOS1"],
    cvCurrentEmployer: ["#IPQ_SQE_PEEMP1"],
    personalStatement: ["#IPQ_APPPS"],
    gender: ["input[name='IPR_GEND']"],
    ethnicity: ["#IPQ_APPETH"],
  },
  passportGateKeys: ["passportNumber", "passportIssueDate", "passportExpiryDate"],
  // The shared awarded/pending qualification grid takes a grade only when the
  // copied end date is definitely past (the obtainedQualification gate the
  // Cardiff Metropolitan grids use; a pending record fills no grade here).
  controlGates: [
    {
      selector: "#IPQ_SQE_CLASS1",
      condition: "obtainedQualification",
      // Shared grid: grade lands only on the awarded branch staff selected (A),
      // never beside a pending (P) selection (Codex review 2026-12-18).
      requiresChecked: { selector: "input[name='IPQ_SQE_APPAQU1'], #IPQ_SQE_APPAQU1", value: "A" },
    },
    {
      selector: "#IPQ_SQE_CLASS2",
      condition: "obtainedQualification",
      dateKey: "endDate2",
      requiresChecked: { selector: "input[name='IPQ_SQE_APPAQU2'], #IPQ_SQE_APPAQU2", value: "A" },
    },
    {
      selector: "#IPQ_SQE_CLASS3",
      condition: "obtainedQualification",
      dateKey: "endDate3",
      requiresChecked: { selector: "input[name='IPQ_SQE_APPAQU3'], #IPQ_SQE_APPAQU3", value: "A" },
    },
    {
      selector: "#IPQ_SQE_CLASS4",
      condition: "obtainedQualification",
      dateKey: "endDate4",
      requiresChecked: { selector: "input[name='IPQ_SQE_APPAQU4'], #IPQ_SQE_APPAQU4", value: "A" },
    },
    {
      selector: "#IPQ_SQE_CLASS5",
      condition: "obtainedQualification",
      dateKey: "endDate5",
      requiresChecked: { selector: "input[name='IPQ_SQE_APPAQU5'], #IPQ_SQE_APPAQU5", value: "A" },
    },
  ],
  // Gender radios take only the declared codes (Batch B review): the engine's
  // value-map gate restricts radio candidates to these, so Non-binary /
  // unlisted CRM values fill no radio at all instead of fuzzy-matching a
  // one-letter value. All four labels live-verified 2026-12-18 (M Male,
  // F Female, O Other, N Prefer not to say); O joins the map on that proof
  // (LSBU pattern). N stays manual: no reader value is evidenced to mean
  // "Prefer not to say" certainly enough to answer it automatically.
  valueMaps: {
    gender: {
      male: ["M"],
      female: ["F"],
      m: ["M"],
      f: ["F"],
      other: ["O"],
    },
    // Professional-experience gate codes (live-verified Y/N above): only the
    // CRM flag values Yes/No (and Y/N spellings) ever answer it.
    hasWorkExperience: {
      yes: ["Y"],
      no: ["N"],
      y: ["Y"],
      n: ["N"],
    },
  },
  // Whole-group split-date conflict guard (opt-in, Bradford/Brunel/Bedfordshire
  // pattern): split defaults sit prefilled at rest (date of birth), so a
  // conflicting existing component skips the whole group.
  splitDateConflictGuard: true,
  // Qualification block 1 and Professional experience must never mix records
  // (Cardiff Metropolitan/Bradford pattern): a block value the copied record
  // does not match leaves that block manual whole.
  recordGroups: [
    {
      selectors: {
        qualificationTitle: "#IPQ_SQE_NAME1",
        institutionName: "#IPQ_SQE_AWDB1",
        grade: "#IPQ_SQE_CLASS1",
        qualificationAwardDate: {
          month: "#IPQ_DOA1MM",
          year: "#IPQ_DOA1YY",
        },
      },
    },
    {
      selectors: {
        qualificationTitle2: "#IPQ_SQE_NAME2",
        institutionName2: "#IPQ_SQE_AWDB2",
        grade2: "#IPQ_SQE_CLASS2",
        qualificationAwardDate2: {
          month: "#IPQ_DOA2MM",
          year: "#IPQ_DOA2YY",
        },
      },
    },
    {
      selectors: {
        qualificationTitle3: "#IPQ_SQE_NAME3",
        institutionName3: "#IPQ_SQE_AWDB3",
        grade3: "#IPQ_SQE_CLASS3",
        qualificationAwardDate3: {
          month: "#IPQ_DOA3MM",
          year: "#IPQ_DOA3YY",
        },
      },
    },
    {
      selectors: {
        qualificationTitle4: "#IPQ_SQE_NAME4",
        institutionName4: "#IPQ_SQE_AWDB4",
        grade4: "#IPQ_SQE_CLASS4",
        qualificationAwardDate4: {
          month: "#IPQ_DOA4MM",
          year: "#IPQ_DOA4YY",
        },
      },
    },
    {
      selectors: {
        qualificationTitle5: "#IPQ_SQE_NAME5",
        institutionName5: "#IPQ_SQE_AWDB5",
        grade5: "#IPQ_SQE_CLASS5",
        qualificationAwardDate5: {
          month: "#IPQ_DOA5MM",
          year: "#IPQ_DOA5YY",
        },
      },
    },
    {
      selectors: {
        cvCurrentJobTitle: "#IPQ_SQE_PEPOS1",
        cvCurrentEmployer: "#IPQ_SQE_PEEMP1",
        cvWorkStartDate: {
          month: "#IPQ_PEBMM",
          year: "#IPQ_PEBYY",
        },
        cvWorkEndDate: {
          month: "#IPQ_PEEMM",
          year: "#IPQ_PEEYY",
        },
      },
    },
  ],
  strictCountryOptions: true,
  derivedKeyExclusions: ["countryOfBirth"],
  phoneKeepsDialPrefix: true,
  phoneKeepsUkPrefix: true,
  revealingKeys: ["addCorrespondenceAddress", "hasWorkExperience"],
  extraSynonyms: {
    title: ["title"],
    givenName: ["forename / given name 1"],
    middleName: ["forename / given name 2"],
    familyName: ["last name / family name"],
    previousName: ["previous surname / maiden name"],
    gender: ["gender"],
    countryOfBirth: ["where were you born?"],
    nationality: ["nationality, as it appears on your passport"],
    permanentCountry: ["country of permanent residence"],
    location: ["address line 1"],
    postcode: ["postcode"],
    phone: ["phone number"],
    email: ["personal email"],
    institutionName: ["institution or awarding body"],
    qualificationTitle: ["title of qualification"],
    cvCurrentEmployer: ["employer name"],
    cvCurrentJobTitle: ["role title"],
    hasWorkExperience: ["do you want to add details of your latest professional experience?"],
    personalStatement: ["personal statement"],
    passportNumber: ["passport/national identity card number"],
    ethnicity: ["ethnic origin"],
  },
  splitDates: [
    {
      key: "dateOfBirth",
      page: "siw_ipp_cgi",
      visibleOnly: true,
      day: "#IPQ_DOBDD",
      month: "#IPQ_DOBMM",
      year: "#IPQ_DOBYY",
    },
    {
      key: "passportIssueDate",
      page: "siw_ipp_cgi",
      visibleOnly: true,
      requiresValidPassport: true,
      day: "#IPQ_PASSSDD",
      month: "#IPQ_PASSSMM",
      year: "#IPQ_PASSSYY",
    },
    {
      key: "passportExpiryDate",
      page: "siw_ipp_cgi",
      visibleOnly: true,
      requiresValidPassport: true,
      day: "#IPQ_PASSEDD",
      month: "#IPQ_PASSEMM",
      year: "#IPQ_PASSEYY",
    },
    {
      key: "cvWorkStartDate",
      page: "siw_ipp_cgi",
      visibleOnly: true,
      month: "#IPQ_PEBMM",
      year: "#IPQ_PEBYY",
    },
    {
      key: "cvWorkEndDate",
      page: "siw_ipp_cgi",
      visibleOnly: true,
      month: "#IPQ_PEEMM",
      year: "#IPQ_PEEYY",
    },
    {
      // Block-1 award date (month/year only): fills from the derived
      // qualificationAwardDate (the CRM end date, blank when a passing year
      // is held) only while the obtained branch + awarded-radio gates hold.
      key: "qualificationAwardDate",
      page: "siw_ipp_cgi",
      visibleOnly: true,
      branchGate: "obtainedQualification",
      requiresChecked: { selector: "input[name='IPQ_SQE_APPAQU1'], #IPQ_SQE_APPAQU1", value: "A" },
      month: "#IPQ_DOA1MM",
      year: "#IPQ_DOA1YY",
    },
    {
      // Block-2 award date (month/year only), mirroring block 1 above.
      key: "qualificationAwardDate2",
      page: "siw_ipp_cgi",
      visibleOnly: true,
      branchGate: "obtainedQualification",
      dateKey: "endDate2",
      requiresChecked: { selector: "input[name='IPQ_SQE_APPAQU2'], #IPQ_SQE_APPAQU2", value: "A" },
      month: "#IPQ_DOA2MM",
      year: "#IPQ_DOA2YY",
    },
    {
      // Block-3 award date (month/year only), mirroring block 1 above.
      key: "qualificationAwardDate3",
      page: "siw_ipp_cgi",
      visibleOnly: true,
      branchGate: "obtainedQualification",
      dateKey: "endDate3",
      requiresChecked: { selector: "input[name='IPQ_SQE_APPAQU3'], #IPQ_SQE_APPAQU3", value: "A" },
      month: "#IPQ_DOA3MM",
      year: "#IPQ_DOA3YY",
    },
    {
      // Block-4 award date (month/year only), mirroring block 1 above.
      key: "qualificationAwardDate4",
      page: "siw_ipp_cgi",
      visibleOnly: true,
      branchGate: "obtainedQualification",
      dateKey: "endDate4",
      requiresChecked: { selector: "input[name='IPQ_SQE_APPAQU4'], #IPQ_SQE_APPAQU4", value: "A" },
      month: "#IPQ_DOA4MM",
      year: "#IPQ_DOA4YY",
    },
    {
      // Block-5 award date (month/year only), mirroring block 1 above.
      key: "qualificationAwardDate5",
      page: "siw_ipp_cgi",
      visibleOnly: true,
      branchGate: "obtainedQualification",
      dateKey: "endDate5",
      requiresChecked: { selector: "input[name='IPQ_SQE_APPAQU5'], #IPQ_SQE_APPAQU5", value: "A" },
      month: "#IPQ_DOA5MM",
      year: "#IPQ_DOA5YY",
    },
  ],
  // Whole-screen identification guard (Batch B review): while the Your Details
  // screen's DOB box is present, nothing on that document fills (the screen is
  // its own page; wizard pages never carry the IPU_DOB control). No
  // identification form/container selector is recorded in source, so the guard
  // keys on the inventoried IPU_DOB control itself instead of inventing one.
  blockedWhenPresent: ["input[name='IPU_DOB.IPU.SRS.1']"],
  blockedControls: [
    // Navigation buttons (Back/Menu/Save/Continue, Add Qualification, Help):
    // the engine never clicks; staff walk the wizard. Blocking every button
    // element also covers the menu Edit/Review/Save buttons.
    "button",
    "button[type='submit']",
    "input[type='submit']",
    "input[name='nextbutton']",
    "input[type='file']",
    "input[type='password']",
    // IPP login + Your Details identification screen (manual whole)
    "#NEW_USER",
    "#HID_USR",
    "#HID_PWD",
    "#singpassMyInfoButton",
    "input[name='IPU_HAEM.IPU.SRS.1']",
    "select[name='TITLE.IPU.SRS.1']",
    "input[name='IPU_FNM1.IPU.SRS.1']",
    "input[name='IPU_FNM2.IPU.SRS.1']",
    "input[name='IPU_FNM3.IPU.SRS.1']",
    "input[name='IPU_SURN.IPU.SRS.1']",
    "input[name='IPU_DOB.IPU.SRS.1']",
    "input[name='USERCODE.IPU.SRS.1']",
    "input[name='PASSWORD1.IPU.SRS.1']",
    "input[name='PASSWORD2.IPU.SRS.1']",
    // Any unlisted IPU auth control on that screen (family cover; the screen
    // itself is held whole by blockedWhenPresent above, exact IPU_DOB kept)
    "[name^='IPU_']",
    "[id^='IPU_']",
    // Personal extras: third forename, address line 5s (no CRM key, Brunel
    // pattern), agent/authorised-person branch (no CRM source; the agent
    // picker is a registered-advisor list staff choose from)
    "#IPR_FNM3",
    "#IPR_HAD5",
    "#IPQ_APPCAD5",
    "input[name='IPQ_APPAG1']",
    "#IPQ_APPAG2",
    "input[name='IPQ_BEHALF']",
    "#IPQ_APNAME",
    "#IPQ_APRELN",
    "#IPQ_APEMAD",
    // Residence: lived-since-birth answer and move month/year (a birth
    // country equal to the residence country does not prove residence
    // since birth)
    "input[name='IPQ_LIVEBIR']",
    "#IPQ_BIRMM",
    "#IPQ_BIRYY",
    // Dual nationality must not take the first nationality
    "#IPQ_APPNAT2",
    // Qualifications: professional-experience-only checkbox, awarded and
    // bachelor gate radios per block, country of study per block (no CRM
    // study-country source; never the residence country), and the award-date
    // split selects in every block (split targets under the
    // branchGate+awarded-radio specs above, see cardiff.md). Blocks 2-5
    // title, institution and grade boxes are mapped above under the same
    // gates as block 1 (round 2 suffixed records); their radios and country
    // selects stay blocked here.
    "#IPQ_NOQUAL",
    "input[name='IPQ_SQE_APPAQU1']",
    "input[name='IPQ_SQE_DEG1']",
    "#IPQ_SQE_CTRY1",
    "input[name='IPQ_SQE_APPAQU2']",
    "input[name='IPQ_SQE_DEG2']",
    "#IPQ_SQE_CTRY2",
    "#IPQ_DOA2MM",
    "#IPQ_DOA2YY",
    "input[name='IPQ_SQE_APPAQU3']",
    "input[name='IPQ_SQE_DEG3']",
    "#IPQ_SQE_CTRY3",
    "#IPQ_DOA3MM",
    "#IPQ_DOA3YY",
    "input[name='IPQ_SQE_APPAQU4']",
    "input[name='IPQ_SQE_DEG4']",
    "#IPQ_SQE_CTRY4",
    "#IPQ_DOA4MM",
    "#IPQ_DOA4YY",
    "input[name='IPQ_SQE_APPAQU5']",
    "input[name='IPQ_SQE_DEG5']",
    "#IPQ_SQE_CTRY5",
    "#IPQ_DOA5MM",
    "#IPQ_DOA5YY",
    // Nature-of-work box (no duties key in either reader). The gate radio
    // above it is mapped (hasWorkExperience, valueMaps Y/N).
    "#IPQ_SQE_PENAT1",
    // Live-proven unmapped sections, manual staff-complete whole (Batch B
    // retest: heuristic fills landed here contrary to the inventory draft).
    // English step (degree/scores/test-date reached IPQ_SQE_PEND2,
    // IPQ_SQE_APELOST1, IPQ_IELTSNOA), visa step (institution reached
    // IPQ_APPVISAA) and professional-bodies step (institution reached
    // IPQ_PROFYN). Prefixes cover each observed family by id and name; no
    // mapped Qualifications/Professional control shares them (mapped
    // IPQ_SQE_PE*/IPQ_PEB*/IPQ_PEEM* and the IPQ_PROEYN gate name differ).
    // Supervised walk 2026-12-18: the professional-bodies step WAS reached
    // (it follows Professional experience in the same wizard) and is
    // inventoried in cardiff.md; nothing on it has a CRM source, so it
    // stays manual whole (gate prefix plus the enumerated body fields
    // below). The English and Visa steps did not appear anywhere in the
    // designated test draft's walked sequences (menu, Personal steps,
    // Qualifications page, Professional+bodies, Statement, Marketing
    // steps) and stay unreachable-blocked whole by these prefixes.
    "[id^='IPQ_IELTS']",
    "input[name^='IPQ_IELTS']",
    "[id^='IPQ_SQE_PEND']",
    "input[name^='IPQ_SQE_PEND']",
    "[id^='IPQ_SQE_APELOST']",
    "input[name^='IPQ_SQE_APELOST']",
    "[id^='IPQ_APPVISA']",
    "input[name^='IPQ_APPVISA']",
    "[id^='IPQ_PROF']",
    "input[name^='IPQ_PROF']",
    // Professional-bodies fields revealed by its Yes gate (live inventory
    // 2026-12-18): body name, membership number, level and the joining /
    // expiry month-year splits have no CRM source. Enumerated exactly;
    // the IPQ_PROF* prefixes above cover the gate radio itself.
    "#IPQ_SQE_PBNAM1",
    "#IPQ_SQE_PBREG1",
    "#IPQ_SQE_PBLEV1",
    "#IPQ_PBBMM",
    "#IPQ_PBBYY",
    "#IPQ_PBEMM",
    "#IPQ_PBEYY",
    // Personal Statement upload/text mode answer (staff first, then the
    // textarea fills on a further pass)
    "input[name='IPQ_STTYPE']",
    // Demographics and marketing: disability (sensitive), veteran status,
    // heard-about source, social channels and feedback stay manual
    "#IPQ_APPDSB",
    "input[name='IPQ_VET']",
    "input[name='IPQ_HEAR']",
    "[id^='IPQ_SOC']",
    "#IPQ_WECHATID",
    "input[name='IPQ_ERATE']",
    "#IPQ_IMP",
    // Split-date selects are split-date targets, never generic matches
    "#IPQ_DOBDD",
    "#IPQ_DOBMM",
    "#IPQ_DOBYY",
    "#IPQ_PASSSDD",
    "#IPQ_PASSSMM",
    "#IPQ_PASSSYY",
    "#IPQ_PASSEDD",
    "#IPQ_PASSEMM",
    "#IPQ_PASSEYY",
    // Block-1 award date split selects: split-date targets (branchGate spec
    // above, engine 2026-12-18), never generic matches; the recordGroups
    // guard still reads these selects for conflicts.
    "#IPQ_DOA1MM",
    "#IPQ_DOA1YY",
    "#IPQ_PEBMM",
    "#IPQ_PEBYY",
    "#IPQ_PEEMM",
    "#IPQ_PEEYY",
  ],
};
const index = globalThis.SAMS_PORTALS.findIndex((portal) => portal.id === config.id);
if (index === -1) globalThis.SAMS_PORTALS.push(config);
else globalThis.SAMS_PORTALS[index] = config;
}
