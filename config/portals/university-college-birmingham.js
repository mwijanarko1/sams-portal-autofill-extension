{
globalThis.SAMS_PORTALS = globalThis.SAMS_PORTALS || [];
const config = {
  id: "university-college-birmingham",
  name: "University College Birmingham",
  origins: ["https://portal.ucb.ac.uk"],
  // React SPA: the application is the hash route #/admissions/direct-application/...,
  // whose pathname is "/". The engine now evaluates hashMatchers at scan and fill time
  // (refreshActivePortal), so this mapper is active only on the application hash route.
  // Every other UCB page falls through to the manual-only entry registered after this
  // one below, never to generic matching, so account Profile, registration and sign-in
  // pages cannot take application values.
  pageMatchers: [
    "/",
  ],
  hashMatchers: [
    /^#\/admissions\/direct-application\//,
  ],
  // Text/select controls carry generated UUID ids with empty names that regenerate per
  // load (re-confirmed 2026-12-18: every UUID changed on reload), so they are NOT
  // hardcoded here; they fill by exact label synonyms (extraSynonyms below) and, for the
  // three selects whose option lists invite substring picks, by valueMaps that name only
  // complete portal option labels. The radio pill groups have stable semantic names and
  // map by name. No name, date of birth, email, nationality, funding or course controls
  // exist on the application form.
  // Full-coverage pass (2026-12-18, re-inventoried live read-only): answering the
  // lives-in-UK and British-passport pills reveals further About-you controls the first
  // inventory never reached without toggling autosaving pills. Of those, City, Postcode
  // and Passport number now map by label (exact CRM sources), and "Have you previously
  // had a visa refused?" maps the approved any-visa-refusal derivation (Yes only, from
  // the general refusal flag or a refusal record; No is never written). House
  // number/name and Street map by label from the engine split of the CRM street line
  // (labelDerivedKeys below, parent-activated 2026-12-18; the full street line must not
  // land in either box whole, so location stays label-blocked below). Round-2 live
  // re-check (2026-12-18) re-read the exact labels in the revealed draft read-only; no
  // fill was run (autosave), so the split fill itself is pending the operator /build
  // live check. The address Country and passport-country datalists stay manual: the
  // engine datalist guard commits only a country-of-birth pick, so no other key can set
  // them yet (staff pick from the list; engine-blocker spec in the portal map). Date
  // entered/will enter the UK, the UKVI share code, Pronouns and the countries-lived-in
  // select have no settling CRM source and stay manual. The four widening-participation
  // pill groups seen in the second test draft (parents attended university, time in
  // care/estranged, caring or parenting responsibilities, free school meals) likewise
  // have no CRM source and are blocked manual below.
  // The portal autosaves on change: no live fill was run for this pass (inventory only);
  // every mapping below still needs its /build live check with values cleared after.
  // The British passport pill autosaves on change and cannot be cleared, so it
  // answers only what the CRM passport record establishes (engine gate below):
  // no passport flag answers No, and Yes needs UK nationality plus possession
  // evidence. Nationality alone never answers it on this portal.
  passportPillRequiresEvidence: true,
  // Mobile beside the staff-set UK/International prefix: the number fills only
  // when its format verifies against the selected mode (engine phoneModeGate).
  phoneModeGate: true,
  // House number/street split derives from the CRM address line for label-matched
  // UUID controls (engine labelDerivedKeys opt-in, 2026-12-18): the split follows
  // the approved leading-number-token rule, otherwise house stays blank.
  labelDerivedKeys: ["houseNumber", "streetName"],
  // Deliberately unmapped education keys never claim the education block by label
  // matching on this portal (engine labelBlockedKeys in matchScore).
  labelBlockedKeys: [
    "institutionName",
    "studyStartYear",
    "studyEndYear",
    "startDate",
    "endDate",
    "graduationYear",
    "studyCountry",
    // The revealed address block has House number/name and Street boxes filled from the
    // engine split (labelDerivedKeys): the whole CRM street line must not claim either
    // box by label. City and Postcode beside them still fill.
    "location",
    // The present-address country must not claim the "Which countries have you lived
    // in, outside of the UK" select by label: current residence does not settle a
    // lived-in history, and the address Country datalist cannot be set yet anyway.
    "countryName",
  ],
  selectorOverrides: {
    // Derived answers (engine DERIVED_KEYS, Approved Rules): lives-in-UK follows the
    // current residence country, and country of birth follows nationality when the CRM
    // holds no country of birth. Unsettlable data leaves blank. The passport pill uses
    // the evidence gate above, not nationality alone.
    holdsBritishPassport: ["input[name='hasUkPassportPills']"],
    applyingFromWithinUk: ["input[name='livesInUkPills']"],
    // "Have you previously had a visa refused?" asks about any visa refusal, which is
    // exactly the approved any-visa-refusal derivation (Yes only from the general flag
    // or any refusal record field; No is never written, the page default stands).
    anyVisaRefusal: ["input[name='visaPreviouslyRefusedPills']"],
    // Country of birth is a search input over a datalist. The same selector also names
    // the education Country datalist, whose label has no birth question, so the engine
    // datalist guard rejects every pick there and nothing can enter it by this mapping.
    countryOfBirth: ["input[list]"],
  },
  // The country-of-birth datalist commits only an exact datalist option (see the engine
  // datalistInputs handling); typed text matching no option is cleared by the engine and
  // counts as not filled. The same guard keeps every other search box on this portal,
  // including the education Country datalist, manual for every other key.
  datalistInputs: true,
  // The education year selects rest on a "Select..." placeholder whose value is that
  // literal text, so the placeholder counts as unanswered here (verified live).
  selectPlaceholderIsUnanswered: true,
  valueMaps: {
    title: {
      mr: ["Mr"],
      mrs: ["Mrs"],
      miss: ["Miss"],
      ms: ["Ms"],
    },
    gender: {
      male: ["Male"],
      female: ["Female"],
      m: ["Male"],
      f: ["Female"],
      "non binary": ["Non Binary"],
      nonbinary: ["Non Binary"],
    },
    // Ethnic origin options only, as complete labels. A broader CRM ethnicity word with
    // no exact option (for example a plain continental label) stays blank for staff to
    // choose the specific option themselves.
    ethnicity: {
      arab: ["Arab"],
      "asian bangladeshi": ["Asian - Bangladeshi"],
      "asian chinese": ["Asian - Chinese"],
      "asian indian": ["Asian - Indian"],
      "asian other": ["Asian - Other"],
      "asian pakistani": ["Asian - Pakistani"],
      "black african": ["Black - African"],
      "black caribbean": ["Black - Caribbean"],
      "black other": ["Black - Other"],
      gypsy: ["Gypsy"],
      "traveller or irish traveller": ["Gypsy, Traveller or Irish Traveller"],
      "gypsy traveller or irish traveller": ["Gypsy, Traveller or Irish Traveller"],
      "gypsy or traveller": ["Gypsy, Traveller or Irish Traveller"],
      traveller: ["Gypsy, Traveller or Irish Traveller"],
      "irish traveller": ["Gypsy, Traveller or Irish Traveller"],
      other: ["Other"],
      "other mixed": ["Other Mixed"],
      "prefer not to say": ["Prefer not to say"],
      "prefer not to answer": ["Prefer not to say"],
      white: ["White"],
      "white and asian": ["White and Asian"],
      "white black african": ["White/Black African"],
      "white black caribbean": ["White/Black Caribbean"],
    },
  },
  // No phoneKeepsDialPrefix: the Mobile phone field sits beside a UK/International prefix
  // select (staff-set, never mapped). The phoneModeGate above writes a number only when
  // its format verifies against the selected mode, so a foreign number can never land
  // in a UK-mode box. Staff still set the prefix to match before checking the fill.
  extraSynonyms: {
    title: ["title"],
    gender: ["gender"],
    ethnicity: ["ethnic origin"],
    phone: ["mobile phone"],
    countryOfBirth: ["what is your country of birth?"],
    // Revealed address/passport block (2026-12-18): exact labels, one box each on the
    // application route. House number/name and Street take the engine split of the CRM
    // street line via labelDerivedKeys above (approved leading-number-token rule; the
    // global synonyms already name these labels, declared here so the label-derived
    // intent is explicit). The Country datalist beside them stays manual (header).
    houseNumber: ["house number/name"],
    streetName: ["street"],
    city: ["city"],
    postcode: ["postcode"],
    passportNumber: ["passport number"],
    // Institution name and the start/end year selects are deliberately unmapped: the
    // education block does not save them on change (verified live 2026-12-16, twice,
    // including with the education Country committed), so a fill would report success
    // and then vanish on reload. They stay manual for staff to enter by hand.
  },
  // No split dates and no date inputs on the application form (date of birth is
  // account-held, shown read-only in the panel header).
  splitDates: [],
  blockedControls: [
    // Sign-in and account actions never autofill
    "input[type='password']",
    "input[type='file']",
    "button[type='submit']",
    "input[type='submit']",
    // Fee-status category has no approved derivation and no funding select exists here
    "input[name='feeStatusPills']",
    // Last place of study asks about the last place specifically, which no CRM key or
    // approved derivation answers. The education block below it is revealed by staff.
    "input[name='isLastPlaceOfStudyInUkPills']",
    "input[name='currentlyStudyingPills']",
    // Widening-participation questions (second test draft, 2026-12-18 round 2): no CRM
    // source reads parents' university attendance, time in care/estrangement, caring or
    // parenting responsibilities, or free-school-meal eligibility. Manual whole.
    "input[name='parentsAttendedUniPills']",
    "input[name='timeInCarePills']",
    "input[name='caringResponsibilitiesPills']",
    "input[name='hadFreeSchoolMealsPills']",
    // Sensitive declarations and consent stay manual
    "input[name='hasHealthConditionPills']",
    "input[name='hasCriminalConvictionsPills']",
    "input[name='hasStatementOfSpecialEducationNeedsOrEhcpPills']",
    "input[name='communicationConsentPills']",
    "input[name='marketingConsentPills']",
    "input[id$='-switch']",
    // Account Management Profile tab (stable ids evidenced in inventory): mapping it
    // mutates the account, not a draft application, and is a separate product decision.
    // Defence in depth only: the hash matcher plus the manual-only entry below already
    // keep this page out of portal mode.
    "#titleInput",
    "#forenameInput",
    "#surnameInput",
    "#mobileInput",
    "#housenumberInput",
    "#addressLineInput",
    "#cityInput",
    "#postcodeInput",
  ],
};
const index = globalThis.SAMS_PORTALS.findIndex((portal) => portal.id === config.id);
if (index === -1) globalThis.SAMS_PORTALS.push(config);
else globalThis.SAMS_PORTALS[index] = config;

// Every other UCB page (account management, registration, sign-in) is manual only, so
// generic matching can never write application values into account fields. The mapped
// config above is registered first and wins on the application hash route.
const blockedConfig = {
  id: "university-college-birmingham-blocked",
  name: "University College Birmingham",
  origins: ["https://portal.ucb.ac.uk"],
  pageMatchers: [
    "/",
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
