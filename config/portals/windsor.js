{
globalThis.SAMS_PORTALS = globalThis.SAMS_PORTALS || [];
const config = {
  id: "windsor",
  name: "University of Windsor",
  origins: ["https://student.uwindsor.ca"],
  // PeopleSoft: every application section is the ADM_APPL component (Page= query differs per
  // section, which the engine cannot match on). The pathname still separates the application
  // component from signon and Previous Applications (the SIGNON component), so match on it.
  // Full mapping (2026-12-16): the popup already injects the engine into every same-origin
  // frame, so PeopleSoft modal iframes are filled in their own document. Modal kind scope:
  // the address and email modals display their type ("Address Type Mailing", "Email Type
  // Personal", verified live), and modalKindScopes maps each kind separately; an unmapped
  // kind (UWin email) returns the engine manual sentinel. The phone modal displays no kind
  // (Cell and Home are indistinguishable inside it, verified live), so it stays manual.
  // Coverage pass (2026-12-18): the Referee Information sub-page (reached by Back from
  // Education History; no tile - verified live) fills Referee 1's email only, under a
  // document scope whose probe is that box itself plus the Referee tab button as the kind
  // control, so the generic A_EDITBOX ids keep their other meanings manual everywhere
  // else. Round 2 (2026-12-18): that scope now also fills both referees' name boxes.
  // The engine derives referenceFirstName/referenceLastName from referenceName (first
  // token, remainder whole as the surname) and the suffixed copies from referenceName2,
  // and the reader copies second reference records as suffixed keys (referenceName2,
  // referenceEmail2), so Referee 2 fills simultaneously in the same pass and the popup
  // stepper no longer re-aims the plain keys (pageSuffixedSections). Referee Phone has
  // no box on this page, so referencePhone2 is never mapped here. Organisation measures
  // something else than the CRM reference source and Title has no source: both stay
  // manual for both referees. The reused A_EDITBOX$2 id is the Agent Name box on the
  // Agent Information page, so that page stays manual whole via blockedWhenPresent on
  // the agency catalogue select (#A_DROPDOWN$1, present only there). Education details
  // stay sequential: the modal holds one institution at a time, so no suffixed education
  // mappings are declared (they would compete for the same selectors and suppress the
  // Education stepper that re-aims the modal records). The mailing address Province takes the present
  // address state on an exact option match only (the Home kind has no permanent-state
  // source and keeps the scope sentinel); programme Priority takes only a literal
  // exact match once staff have picked the programme; Graduation Date takes the same
  // education end date as To Date, format-gated to a full CRM date.
  // Selects that post back (citizenship question, former-name flag, address country)
  // reload the page on change: the first Autofill pass fills the revealing answer, staff
  // run Autofill again on the reloaded page to fill what it revealed. This portal does not
  // persist on-change edits across a reload (verified live), so filling never autosaves.
  pageMatchers: [
    "CTF_C_ADM_APPL",
  ],
  selectorOverrides: {
    givenName: ["#CTF_C_NAME_FIRST_NAME"],
    middleName: ["#CTF_C_NAME_MIDDLE_NAME"],
    familyName: ["#CTF_C_NAME_LAST_NAME"],
    dateOfBirth: ["#CTF_C_CONSTIT_BIRTHDATE"],
    gender: ["#CTF_C_PDE_SEX"],
    maritalStatus: ["#CTF_C_PDE_MAR_STATUS"],
    // Former name: the flag answers Yes only when the CRM holds a previous name (never an
    // invented No); the revealed first/middle/last boxes split that name by tokens.
    hasFormerName: ["#CTF_C_NAME_CTF_FORMER_NM_FLAG"],
    previousFirstName: ["#CTF_C_NAME_PREV_FIRST_NAME"],
    previousMiddleName: ["#CTF_C_NAME_PREV_MIDDLE_NAME"],
    previousLastName: ["#CTF_C_NAME_PREV_LAST_NAME"],
    // Citizenship: the Canadian-citizen answer and the country follow nationality (engine
    // derivations). Status in Canada stays manual: no CRM record settles it certainly.
    // The country list is strict-gated; it renders only after a No answer above.
    canadianCitizen: ["#CTF_C_CTZN_CTF_CTZN_Q"],
    nationality: ["#CTF_C_CTZN_CITIZEN_COUNTRY"],
    // Education details modal (reached after staff pick an institution in the catalogue
    // search; the search itself is a staff pick the engine never clicks). Dates use the
    // same MM/DD/YYYY format verified on the date-of-birth box; the degree catalogue
    // takes only an exact subject match (exactOnlySelects). Graduation Date takes the
    // same end date: the format gate needs a full date, so a month/year CRM end date
    // leaves it blank instead of inventing a day.
    startDate: ["#CTF_C_AH_CL_WRK_FROM_DATE"],
    endDate: ["#CTF_C_AH_CL_WRK_TO_DATE", "#CTF_C_AH_CL_WRK_GRAD_DT"],
    major: ["#CTF_C_AH_CL_WRK_DEGREE"],
    // Programme Priority appears only after staff pick the programme (the search row
    // pick stays manual). The CRM enrollment priority fills only on a literal exact
    // option match (exactOnlySelects); any other CRM wording stays blank.
    preferredPriority: ["#CTF_C_ADM_APPL_PRIORITY\\$0"],
  },
  modalKindScopes: [
    {
      contains: "#COUNTRY",
      kindLabel: "Address Type",
      // Verified live: the kind span paired with win9divADDRESS_TYPElbl.
      kindControl: "#ADDRESS_TYPE",
      kinds: {
        home: {
          permanentAddress: ["#ADDRESS1"],
          permanentAddressLine2: ["#ADDRESS2"],
          permanentAddressLine3: ["#ADDRESS21"],
          permanentAddressLine4: ["#ADDRESS22"],
          permanentCity: ["#CITY"],
          permanentPostcode: ["#ZIP"],
          permanentCountry: ["#COUNTRY"],
        },
        mailing: {
          location: ["#ADDRESS1"],
          addressLine2: ["#ADDRESS2"],
          addressLine3: ["#ADDRESS21"],
          addressLine4: ["#ADDRESS22"],
          city: ["#CITY"],
          postcode: ["#ZIP"],
          countryName: ["#COUNTRY"],
          // Present-address state only, exact option only: the Home kind declares no
          // state key, so #STATE there returns the scope manual sentinel. The CRM
          // holds no separate province field; this is the county/state segment the
          // engine peels from the present address text, matched against the chosen
          // country's own subdivision list.
          state: ["#STATE"],
        },
      },
    },
    {
      contains: "#EMAIL_ADDRESS",
      kindLabel: "Email Type",
      // Verified live: the kind span paired with win9divEMAIL_TYPElbl.
      kindControl: "#EMAIL_TYPE",
      kinds: {
        personal: {
          email: ["#EMAIL_ADDRESS"],
        },
        "uwin email": {},
      },
    },
    // Referee Information sub-page (not a modal; the scope probe is the Referee 1
    // email box itself, which exists only on that page verified live, and the kind
    // control is the Referee tab button naming the page). Grid order verified live
    // 2026-12-18: Referee 1 Email $0, First $1, Last $2, Organization $3, Title $4;
    // Referee 2 Email $5, First $6, Last $7, Organization $8, Title $9. Names fill
    // from the engine referenceFirstName/referenceLastName derivations (suffixed
    // copies derive from referenceName2); emails fill from referenceEmail and its
    // suffixed copy. There is no phone box, so no referencePhone keys map here.
    // Organisation ($3/$8) and Title ($4/$9) stay manual below.
    {
      contains: "#A_EDITBOX\\$0",
      kindLabel: "Referee Information",
      kindControl: "#CTF_C_LN_LNK_WK_CTF_PB2",
      kinds: {
        "referee information": {
          referenceEmail: ["#A_EDITBOX\\$0"],
          referenceFirstName: ["#A_EDITBOX\\$1"],
          referenceLastName: ["#A_EDITBOX\\$2"],
          referenceEmail2: ["#A_EDITBOX\\$5"],
          referenceFirstName2: ["#A_EDITBOX\\$6"],
          referenceLastName2: ["#A_EDITBOX\\$7"],
        },
      },
    },
  ],
  // Gender answers only an exact Male or Female CRM value (or its M/F code). Any other CRM
  // gender word stays blank instead of taking the nearest of the 13 options (for example a
  // transgender option for the word Man).
  valueMaps: {
    gender: {
      male: ["Male"],
      female: ["Female"],
      m: ["Male"],
      f: ["Female"],
    },
    // Exact labels only: "Unmarried" would otherwise substring-match Married.
    maritalStatus: {
      married: ["Married"],
      single: ["Single"],
    },
  },
  // Answers that post back and reveal more controls: the engine rescans when it can, and
  // staff run Autofill again on the reloaded page when the postback replaced the document.
  revealingKeys: ["hasFormerName", "canadianCitizen"],
  // The education end date answers both To Date and Graduation Date in the details
  // modal; declared multi-fill writes both together and holds the whole key manual
  // when a visible target already holds a different date.
  multiFillKeys: ["endDate"],
  atomicSplitDates: true,
  // Education details (dates and degree) fill only when the institution staff picked
  // in the catalogue is the CRM institution named on the modal ("School Name").
  institutionGate: {
    keys: ["startDate", "endDate", "major"],
    label: "School Name",
    // Verified live: the school-name span paired with win9divCTF_C_AH_CL_WRK_SCHOOL_NAMElbl.
    valueControl: "#CTF_C_AH_CL_WRK_SCHOOL_NAME",
  },
  // Each referee grid is one record: a populated box that disagrees with the copied
  // referee (or stands where the copied record has no value) holds the whole grid
  // manual, so two referees never mix into one block.
  recordGroups: [
    {
      selectors: {
        referenceEmail: ["#A_EDITBOX\\$0"],
        referenceFirstName: ["#A_EDITBOX\\$1"],
        referenceLastName: ["#A_EDITBOX\\$2"],
      },
    },
    {
      selectors: {
        referenceEmail2: ["#A_EDITBOX\\$5"],
        referenceFirstName2: ["#A_EDITBOX\\$6"],
        referenceLastName2: ["#A_EDITBOX\\$7"],
      },
    },
  ],
  // Agent Information stays manual whole: its agency catalogue select exists only on
  // that page, and holding the page manual there keeps the reused grid ids (notably
  // A_EDITBOX$2, the Agent Name box there and Referee 1 Last Name on the referee page)
  // from ever filling under their referee meanings.
  blockedWhenPresent: ["#A_DROPDOWN\\$1"],
  strictCountryOptions: true,
  exactOnlySelects: ["#CTF_C_AH_CL_WRK_DEGREE", "#STATE", "#CTF_C_ADM_APPL_PRIORITY\\$0"],
  // The priority blank option carries the literal value "0" (verified live), so the
  // resting blank reads as populated unless declared a page default here.
  unansweredDefaults: ["#CTF_C_ADM_APPL_PRIORITY\\$0"],
  textDateFormats: [
    { key: "dateOfBirth", selector: "#CTF_C_CONSTIT_BIRTHDATE", format: "MM/DD/YYYY" },
    { key: "startDate", selector: "#CTF_C_AH_CL_WRK_FROM_DATE", format: "MM/DD/YYYY" },
    { key: "endDate", selector: "#CTF_C_AH_CL_WRK_TO_DATE", format: "MM/DD/YYYY" },
    { key: "endDate", selector: "#CTF_C_AH_CL_WRK_GRAD_DT", format: "MM/DD/YYYY" },
  ],
  splitDates: [],
  blockedControls: [
    // Sign-in never autofills (signon routes are outside pageMatchers; defence in depth)
    "#USERNAME",
    "#CTF_C_SIGN_WRK_PASSWORD",
    "input[type='password']",
    // Navigation and save buttons stay manual (buttons are outside the scan; defence in depth)
    "button[type='submit']",
    "input[type='submit']",
    "#CTF_HOME_WRK_BACK_PB",
    "#CTF_HOME_WRK_SAVE_PB",
    "#CTF_HOME_WRK_CONTINUE_PB",
    // Generic PeopleSoft grid controls repeat across pages with different meanings (this same
    // id pattern is the attended-Windsor select on Personal and the whole Agent Information
    // section on its page). Block the pattern everywhere so no page-local meaning is assumed:
    // attended-Windsor, Date of Entry into Canada, ethnicity checkboxes and specify text,
    // agency catalogue select, agent name/number/email, and release consent all stay manual.
    "[id^='A_DROPDOWN']",
    // Agent Information name/number/email boxes and the ethnicity specify box. The
    // blanket editbox pattern gave way to explicit ids so the scoped referee boxes
    // ($0/$1/$2/$5/$6/$7, see modalKindScopes) can fill on the referee page only.
    // $2 is no longer blocked by id here: on the Agent page it holds the Agent Name
    // and that page is manual whole via blockedWhenPresent above. $3/$4 (and $8/$9
    // via the block-all) are Referee Organization/Title on the referee page and stay
    // manual for their own reasons (wrong-source organisation, no title source).
    "#A_EDITBOX\\$3",
    "#A_EDITBOX\\$4",
    "#A_EDITBOX\\$17",
    "[id^='A_DATE']",
    "[id^='A_CHECKBOX']",
    // Address modal province (#STATE) is no longer blocked outright: the mailing
    // kind maps it exact-only and the home kind returns the scope manual sentinel.
    // Options are the chosen country's own subdivisions (verified live: Canadian
    // provinces for Canada, UK counties for United Kingdom).
    // Phone modal: the same form serves Cell/Mobile and Home phone kinds and the modal
    // displays no kind, so the applicant phone must not enter either (verified live).
    "#PHONE",
    // Program Selection: combined admit term and the search modal stay manual. The
    // programme itself is picked by clicking a search result row, which the engine
    // never does. Priority ($0, the only row: one choice per application) is mapped
    // exact-only above; any further priority row stays held by the block-all below.
    "#CTF_C_ASRCH_WRK_ADMIT_TERM",
    "#CTF_C_ASRCH_WRK_SEARCH_STRING",
    "#CTF_C_ASRCH_WRK_SEARCH_BUTTON",
    // Education History college search: filters are search criteria, not stored values, and
    // the institution itself is picked from the PeopleSoft catalogue by staff.
    "#CTF_C_CSRCH_WRK_COUNTRY",
    "#CTF_C_CSRCH_WRK_STATE",
    "#CTF_C_CSRCH_WRK_CITY",
    "#CTF_C_CSRCH_WRK_DESCR",
    // (Graduation Date is mapped above under the same full-date format gate as the
    // education To Date; a month/year CRM end date leaves it blank.)
    // Review and Submit: payment button and the acknowledgment checkbox stay manual
    "#CTF_C_PAY_WRK_CTF_PAY_BTN",
    "#CTF_C_SUBMIT_ACKN_FLG",
    "#CTF_C_SUBMIT_SUBMIT_PB",
    // Block-all: every other input, select or textarea stays manual, on every ADM_APPL
    // page and inside every modal. Mapped controls above (including the modal-kind scoped
    // address and email controls) are the only exceptions. The SIGNON component is
    // deliberately not matched: sign-up and registration pages keep generic matching.
    "input:not(#CTF_C_NAME_FIRST_NAME):not(#CTF_C_NAME_MIDDLE_NAME):not(#CTF_C_NAME_LAST_NAME):not(#CTF_C_CONSTIT_BIRTHDATE):not(#CTF_C_NAME_PREV_FIRST_NAME):not(#CTF_C_NAME_PREV_MIDDLE_NAME):not(#CTF_C_NAME_PREV_LAST_NAME):not(#CTF_C_AH_CL_WRK_FROM_DATE):not(#CTF_C_AH_CL_WRK_TO_DATE):not(#CTF_C_AH_CL_WRK_GRAD_DT):not(#ADDRESS1):not(#ADDRESS2):not(#ADDRESS21):not(#ADDRESS22):not(#CITY):not(#ZIP):not(#EMAIL_ADDRESS):not(#A_EDITBOX\\$0):not(#A_EDITBOX\\$1):not(#A_EDITBOX\\$2):not(#A_EDITBOX\\$5):not(#A_EDITBOX\\$6):not(#A_EDITBOX\\$7)",
    "select:not(#CTF_C_PDE_SEX):not(#CTF_C_PDE_MAR_STATUS):not(#CTF_C_NAME_CTF_FORMER_NM_FLAG):not(#CTF_C_CTZN_CTF_CTZN_Q):not(#CTF_C_CTZN_CITIZEN_COUNTRY):not(#CTF_C_AH_CL_WRK_DEGREE):not(#COUNTRY):not(#STATE):not(#CTF_C_ADM_APPL_PRIORITY\\$0)",
    "textarea",
  ],
};
const index = globalThis.SAMS_PORTALS.findIndex((portal) => portal.id === config.id);
if (index === -1) globalThis.SAMS_PORTALS.push(config);
else globalThis.SAMS_PORTALS[index] = config;

// Any other PeopleSoft component (for example a programme search frame) is manual only, so
// label matching cannot write into it. The mapped config above matches first. The SIGNON
// component keeps generic sign-up autofill.
const blockedConfig = {
  id: "windsor-blocked",
  name: "University of Windsor",
  origins: ["https://student.uwindsor.ca"],
  pageMatchers: [
    /^\/ps[cp]\/(?!.*CTF_C_SIGNON)/,
  ],
  selectorOverrides: {},
  splitDates: [],
  blockedControls: [
    "input",
    "select",
    "textarea",
  ],
};
const blockedIndex = globalThis.SAMS_PORTALS.findIndex((portal) => portal.id === blockedConfig.id);
if (blockedIndex === -1) globalThis.SAMS_PORTALS.push(blockedConfig);
else globalThis.SAMS_PORTALS[blockedIndex] = blockedConfig;
}
