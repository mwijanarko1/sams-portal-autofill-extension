{
globalThis.SAMS_PORTALS = globalThis.SAMS_PORTALS || [];
// Live check 2026-11-04: the Permanent and Mailing pages both post to bwskaadr.P_ProcAppAddr1.
// Only the hidden wsct input differs (ADDR1 on Permanent, ADDR2 on Mailing), so it scopes each form.
const PERMANENT_FORM = "form[action*='bwskaadr.P_ProcAppAddr1']:has(input[name='wsct'][value='ADDR1'])";
const MAILING_FORM = "form[action*='bwskaadr.P_ProcAppAddr1']:has(input[name='wsct'][value='ADDR2'])";
// The UK address pages (bwskaadr.p_uk) keep #city and #zip read-only. Staff type the postcode into
// the search box, press Search Address, and pick the street. The search box sits in its own form,
// so the page's real address form (by its hidden wsct input) says which page it is.
// (:has cannot nest, so these repeat the form test without the :has in PERMANENT_FORM.)
const PERMANENT_PAGE = "body:has(form[action*='bwskaadr.P_ProcAppAddr1'] input[name='wsct'][value='ADDR1'])";
const MAILING_PAGE = "body:has(form[action*='bwskaadr.P_ProcAppAddr1'] input[name='wsct'][value='ADDR2'])";
// Qualifications is a 20 row grid (#ud91* to #ud110*). Row 1 takes the chosen or first education
// record. Rows 2 to 5 take records 2 to 5, only inside the Qualifications form.
const QUALS_FORM = "form[action*='bwskapcl.P_ProcQuals']";
const GRID_ROWS = [2, 3, 4, 5].map((record) => ({ record, id: 90 + record }));
const config = {
  id: "greenwich",
  name: "University of Greenwich",
  origins: ["https://nelson.gre.ac.uk"],
  pageMatchers: [
    "bwskalog",
    "bwskanam",
    "bwskaadr",
    "bwskapcl",
    "bwskapln",
    "bwskaess",
    "bwskaudf",
    "bwskaper",
    "bwskaedu",
    "bwskates",
    "P_DispNewApp",
    "P_DispChoices",
    "P_ProcIndex",
    "P_DispIndex",
  ],
  // Only selectors for applicant CRM fields. Split dates are filled only by splitDates;
  // generic matching never touches them. Applicant address ids are reused on Previous /
  // Current Education (institution address), so those controls are blocked by form action.
  selectorOverrides: {
    givenName: ["#fname"],
    middleName: ["#mname"],
    familyName: ["#lname"],
    previousName: ["#plname"],
    title: ["#pfx"],
    passportNumber: ["#ud135"],
    // Applicant email only (not referee #ud18)
    email: ["#email", "#dup_email"],
    gender: ["#gender"],
    nationality: ["#ud65"],
    countryOfBirth: ["#ud60"],
    ethnicity: ["#ethn"],
    // Applicant phones only (not referee #ud25)
    phone: ["#mobiletelno", "#hometelno"],
    // Permanent Address takes the CRM permanent address and Mailing Address takes the CRM present
    // address. Both pages reuse #addr1/#city/#zip/#natn and post to the same action, so the hidden
    // wsct input says which page it is (the URL still names the previous page after a save). Any
    // other form is blocked.
    permanentAddress: [`${PERMANENT_FORM} #addr1`],
    permanentAddressLine2: [`${PERMANENT_FORM} #addr2`],
    permanentAddressLine3: [`${PERMANENT_FORM} #addr3`],
    permanentCity: [`${PERMANENT_FORM} #city`],
    permanentPostcode: [`${PERMANENT_FORM} #zip`, `${PERMANENT_PAGE} #searchzip`],
    permanentCountry: [`${PERMANENT_FORM} #natn`],
    location: [`${MAILING_FORM} #addr1`],
    addressLine2: [`${MAILING_FORM} #addr2`],
    addressLine3: [`${MAILING_FORM} #addr3`],
    city: [`${MAILING_FORM} #city`],
    postcode: [`${MAILING_FORM} #zip`, `${MAILING_PAGE} #searchzip`],
    countryName: [`${MAILING_FORM} #natn`],
    // Derived answers (engine DERIVED_KEYS)
    fullLegalName: ["#ud50"],
    mailingSameAsPermanent: [`${PERMANENT_FORM} input[name='addrflag']`],
    // Referee name, e-mail, and telephone take only the CRM reference record
    referenceName: ["form[action*='bwskaudf.P_ProcAppUserDef'] #ud17"],
    referenceEmail: ["form[action*='bwskaudf.P_ProcAppUserDef'] #ud18"],
    referencePhone: ["form[action*='bwskaudf.P_ProcAppUserDef'] #ud25"],
    // Area of Permanent Residence: country names are among its options (country of residence)
    currentDomicile: ["#ud70"],
    institutionName: ["#col_name"],
    // CRM reader emits "degree" for Qualification / Academic Level
    degree: ["#ud91qualtype"],
    major: ["#ud91subject"],
    grade: ["#ud91grade"],
    ...Object.fromEntries(GRID_ROWS.flatMap(({ record, id }) => [
      [`degree${record}`, [`${QUALS_FORM} #ud${id}qualtype`]],
      [`major${record}`, [`${QUALS_FORM} #ud${id}subject`]],
      [`grade${record}`, [`${QUALS_FORM} #ud${id}grade`]],
    ])),
    preferredCourse: ["#p_program_code"],
    preferredRoute: ["#p_mode_poe"],
    cvCurrentEmployer: ["#ud11"],
    // Description of Job / Nature of Employment
    cvCurrentJobTitle: ["#ud16"],
    personalStatement: ["#p_sarstmt_desc"],
    funding: ["#ud35"],
  },
  // Grid rows take several education records at once on Qualifications only. Previous / Current
  // Education still takes the one record staff chose.
  suffixedSectionsByPage: true,
  // A grid row holding a value its record does not match stays manual whole, so records never mix.
  // The year is compared with graduationYear only when the record has no end date. graduationYear
  // lists no control of its own: it is only blocked with its row.
  recordGroups: [
    // Row 1 holding anything but the first record (a draft filled with a later one) keeps rows 2-5
    // manual, so that record is not entered twice. Row 1 itself is not blocked.
    {
      selectors: {
        degree: `${QUALS_FORM} #ud91qualtype`,
        major: `${QUALS_FORM} #ud91subject`,
        grade: `${QUALS_FORM} #ud91grade`,
        endDate: { month: `${QUALS_FORM} #ud91month`, year: `${QUALS_FORM} #ud91year` },
      },
      fallbacks: { endDate: "graduationYear" },
      blocks: GRID_ROWS.flatMap(({ record }) =>
        ["degree", "major", "grade", "endDate", "graduationYear"].map((key) => `${key}${record}`)),
    },
    ...GRID_ROWS.map(({ record, id }) => ({
      selectors: {
        [`degree${record}`]: `${QUALS_FORM} #ud${id}qualtype`,
        [`major${record}`]: `${QUALS_FORM} #ud${id}subject`,
        [`grade${record}`]: `${QUALS_FORM} #ud${id}grade`,
        [`endDate${record}`]: { month: `${QUALS_FORM} #ud${id}month`, year: `${QUALS_FORM} #ud${id}year` },
        [`graduationYear${record}`]: [],
      },
      fallbacks: { [`endDate${record}`]: `graduationYear${record}` },
    })),
  ],
  // No separate country-code field: phone values keep their dialling prefix.
  phoneKeepsDialPrefix: true,
  // Keep synonyms narrow; avoid generic "e-mail address" / "address line 1"
  // which match referee and education institution fields.
  extraSynonyms: {
    givenName: ["first name"],
    middleName: ["middle name"],
    familyName: ["family name", "last name"],
    previousName: [
      "previous name (first name + middle name + family name)",
    ],
    title: ["title"],
    passportNumber: ["passport number (non eu applicants only)"],
    email: ["verify e-mail address"],
    gender: ["gender"],
    nationality: ["nationality"],
    countryOfBirth: ["country of birth"],
    phone: ["mobile telephone no.", "home telephone no."],
    institutionName: ["institution name"],
    degree: ["level"],
    major: ["subject including modules or units"],
    grade: ["grade leave blank if pending"],
    preferredCourse: ["programme of study"],
    cvCurrentEmployer: ["name and address of employer"],
    personalStatement: ["personal statement (max 3950 characters)"],
    funding: ["who do you expect to pay your fees?"],
  },
  // Option text for CRM values. The fee-payer list has no clean equivalent for the other CRM
  // funding values, so only self-funded fills and the rest stay for staff.
  valueMaps: {
    funding: {
      "self funded": ["Entire cost of tuition fees is paid by private finance."],
      "self funding": ["Entire cost of tuition fees is paid by private finance."],
    },
  },
  // #bday_* is date of birth on Statistical Information but employment start on Employment.
  splitDates: [
    { key: "dateOfBirth", page: "bwskaper\\.P_DispAppPersonal", form: "bwskaper\\.P_ProcAppPersonal", day: "#bday_dd", month: "#bday_mm", year: "#bday_yyyy" },
    { key: "cvWorkStartDate", page: "bwskaess\\.P_DispAppEssay", form: "bwskaess\\.P_ProcAppEssay", day: "#bday_dd", month: "#bday_mm", year: "#bday_yyyy" },
    { key: "cvWorkEndDate", page: "bwskaess\\.P_DispAppEssay", form: "bwskaess\\.P_ProcAppEssay", day: "#bday_dd2", month: "#bday_mm2", year: "#bday_yyyy2" },
    { key: "startDate", page: "bwskapcl\\.P_DispAppPrvCollege", form: "bwskapcl\\.P_ProcAppPrvCollege", day: "#beg_date_dd", month: "#beg_date_mm", year: "#beg_date_yyyy" },
    { key: "endDate", page: "bwskapcl\\.P_DispAppPrvCollege", form: "bwskapcl\\.P_ProcAppPrvCollege", day: "#end_date_dd", month: "#end_date_mm", year: "#end_date_yyyy" },
    { key: "endDate", page: "bwskapcl\\.P_DispQuals", form: "bwskapcl\\.P_ProcQuals", month: "#ud91month", year: "#ud91year" },
    { key: "graduationYear", page: "bwskapcl\\.P_DispQuals", form: "bwskapcl\\.P_ProcQuals", year: "#ud91year" },
    ...GRID_ROWS.flatMap(({ record, id }) => {
      const spec = { page: "bwskapcl\\.P_DispQuals", form: "bwskapcl\\.P_ProcQuals", visibleOnly: true };
      const year = `${QUALS_FORM} #ud${id}year`;
      return [
        { ...spec, key: `endDate${record}`, month: `${QUALS_FORM} #ud${id}month`, year },
        { ...spec, key: `graduationYear${record}`, year },
      ];
    }),
    { key: "preferredIntake", page: "bwskapln\\.P_DispAppPlan", form: "bwskapln\\.P_ProcAppPlan", month: "#p_month", year: "#p_year" },
  ],
  blockedControls: [
    // Auth
    "#login_id",
    "#pin_id",
    "#verify_pin_id",
    "input[name='in_id']",
    "input[name='pin']",
    "input[name='newid']",
    "input[name='newpin']",
    "input[name='verifypin']",
    "input[name='submit_btn']",
    ".g-recaptcha",
    "textarea[name='g-recaptcha-response']",
    // Submits / navigation that must stay manual
    "input[type='submit']",
    "input[value='Continue']",
    "input[value='Submit']",
    "input[value='Fill Out Application']",
    "#search_btn",
    "a[href*='DispLogout']",
    "a[href*='P_DispLogout']",
    "a[href*='Signature']",
    // Signature agreements
    "#ud130",
    "#ud131",
    // Split DOB / employment date selects until section-aware split fill exists
    "#bday_dd",
    "#bday_mm",
    "#bday_yyyy",
    "#bday_dd2",
    "#bday_mm2",
    "#bday_yyyy2",
    // Institution address on Previous / Current Education (same #city/#zip as applicant address)
    "form[action*='P_ProcAppPrvCollege'] #city",
    "form[action*='P_ProcAppPrvCollege'] #zip",
    "form[action*='P_ProcAppPrvCollege'] #natn",
    // Referee Details: name, e-mail, and telephone map to the CRM reference record, and only in the
    // referee form. The rest (address, country, fax, organisation, relationship, reference text)
    // has no CRM source.
    "#ud17:not(form[action*='bwskaudf.P_ProcAppUserDef'] #ud17)",
    "#ud18:not(form[action*='bwskaudf.P_ProcAppUserDef'] #ud18)",
    "#ud25:not(form[action*='bwskaudf.P_ProcAppUserDef'] #ud25)",
    `input[name='addrflag']:not(${PERMANENT_FORM} input[name='addrflag'])`,
    "#ud19",
    "#ud20",
    "#ud21",
    "#ud22",
    "#ud23",
    "#ud24",
    "#ud26",
    "#ud27",
    "#ud28",
    "#ud29",
    "#ud30",
    // Name: fields with no CRM key (agent reference, previous student number, previous-apply)
    "#ud2",
    "#ud3",
    "input[name='ud1']",
    // Employment: full/part-time has no CRM key
    "#ud12",
    // Statistical Information: sensitive or application-specific answers
    "#medi",
    "#ud80",
    "input[name='ud4']",
    "input[name='ud5']",
    "#ud204",
    "input[name='ud204']",
    "#euk_dd",
    "#euk_mm",
    "#euk_yyyy",
    "#ud8",
    "#ud40",
    "#ud45",
    // Institution address must not take the applicant address
    "form[action*='P_ProcAppPrvCollege'] #addr1",
    // The shared address controls fill only inside the Permanent and Mailing address forms
    ...["addr1", "addr2", "addr3", "city", "zip", "natn"].map(
      (id) => `#${id}:not(${PERMANENT_FORM} #${id}):not(${MAILING_FORM} #${id})`
    ),
    // Qualification award date selects are split-date targets
    "#ud91month",
    "#ud91year",
    // Previous / Current Education attendance dates are split-date targets
    "#beg_date_dd",
    "#beg_date_mm",
    "#beg_date_yyyy",
    "#end_date_dd",
    "#end_date_mm",
    "#end_date_yyyy",
    // Programme entry month/year are split-date targets; teacher-training subject has no CRM key
    "#p_month",
    "#p_year",
    "#ud138",
    // Grid rows 2-5 fill only inside the Qualifications form; their dates are split-date targets.
    ...GRID_ROWS.flatMap(({ id }) => [
      ...["qualtype", "subject", "grade"].map((field) => `#ud${id}${field}:not(${QUALS_FORM} #ud${id}${field})`),
      `#ud${id}month`,
      `#ud${id}year`,
    ]),
    // Rows 6-20 (#ud96*..#ud110*): the readers copy at most five education records.
    ...Array.from({ length: 15 }, (_, i) =>
      ["qualtype", "subject", "grade", "month", "year"].map((field) => `#ud${96 + i}${field}`)
    ).flat(),
  ],
};
const index = globalThis.SAMS_PORTALS.findIndex((portal) => portal.id === config.id);
if (index === -1) globalThis.SAMS_PORTALS.push(config);
else globalThis.SAMS_PORTALS[index] = config;
}
