# University College Birmingham portal field map (inventory draft)

**Origin:** `https://portal.ucb.ac.uk`
**Student login/apply route used:** persisted SSO session → `https://portal.ucb.ac.uk/#/` (Account Management) → Applications tab → Resume → `/#/admissions/direct-application/about-you/<appId>`
**Inventory date:** 2026-12-15
**Config:** `config/portals/university-college-birmingham.js` (implemented 2026-12-15, live test pending; registered in `popup.js` PORTAL_FILES and `config/allowlist.js` portalOrigins)

## Full mapping (2026-12-16, later)

This section supersedes the Mapped markers and the Codex withdrawal note below. The engine now evaluates hash matchers at scan and fill time, so this mapper is active only on the `#/admissions/direct-application/` hash route; a manual-only companion entry (registered after it) makes every other UCB page manual-only instead of generic, so the account Profile tab, registration and sign-in can never take application values. Fills: Title, Gender and Ethnic origin only where the CRM value names a complete portal option (valueMaps; a broader or unlisted word stays blank), Mobile phone as national digits beside the staff-set UK/International prefix (never mapped; staff set the prefix to match), What is your country of birth? as an exact datalist option only (country of birth follows nationality when the CRM holds none; typed text matching no option commits nothing and is cleared), the derived lives-in-UK and British-passport pills, Manual: Pronouns (no CRM key), the phone prefix select, fee-status pills (no approved derivation), last-place-of-study and currently-studying pills, Study type (no CRM key), the education Country datalist (institution country is not applicant residence and no CRM institution country is copied), Institution name and the Start and End year selects (the education block does not save them on change, verified live twice on 2026-12-16 including with Country committed, so a fill would vanish on reload; staff enter them by hand), all health switches and declaration pills (sensitive), every Communications checkbox and consent pill group, Submit, the Profile tab and its Save (account mutation), Documents upload, Delete Application and sign-in/registration fields. The portal autosaves on change: every value a live check puts here must be cleared and confirmed cleared after reload.

## Full-coverage pass (2026-12-18, re-inventoried live read-only)

SSO sign-in with the test account worked this pass (slow ADFS post, then the Account Management home). The existing pending application was opened read-only: **no control was touched**, because the form autosaves on change - every fill path below is therefore *skipped-autosave* until the operator `/build` live check, with any test values cleared and confirmed cleared after reload. UUID ids on text/select controls changed on every reload (re-confirmed), so all new mappings are by exact label, never by id.

The December inventory stopped at the first-level panels. With the test draft's lives-in-UK and British-passport pills already answered, the About-you panel now also shows revealed blocks (43 application controls in DOM this pass, vs the thinner December form): an **Address** block (House number/name, Street, City, Country datalist, Postcode), a **countries-lived-in outside the UK** select (250 options), and a passport block (passport-country datalist, Passport number, Date you entered/will enter the UK, UKVI share code - optional). The Declarations panel also carries a **"Have you previously had a visa refused?"** pill group (`visaPreviouslyRefusedPills`) the December map did not record. The education block's institution/year controls were **not in the DOM** in this draft state (they render only in the revealed state, which cannot be reached without toggling the autosaving last-place pill) - the December stance stands: those keys stay label-blocked and manual because the block does not save on change. `currentlyStudyingPills` was likewise absent in this state; its block entry stays as defence in depth.

Newly mapped (config `university-college-birmingham.js`): **City** and **Postcode** by exact label (present-address sources); **Passport number** by exact label (revealed international-passport block; existing staff value wins); **anyVisaRefusal** on `visaPreviouslyRefusedPills` - the question asks about any visa refusal, which is exactly the approved Yes-only derivation (general refusal flag or any refusal record field; No never written). Title, Gender, Ethnic origin, Mobile phone (mode-gated), country of birth (exact datalist pick, verified present), lives-in-UK and British-passport pills were re-verified present with the same shapes as December.

Still manual, by reason: **no source / semantics differ** - Pronouns; the countries-lived-in select (present country does not settle a lived-in history; `countryName` is label-blocked on this portal so it cannot claim the select); Date entered/will enter the UK (a visa start date is not an entry date); UKVI share code (issued credential, never copied); fee-status pills, last-place-of-study pill and currently-studying pill (see DERIVE-BLOCKERs below); the four widening-participation pill groups (`parentsAttendedUniPills` "Did your parents attend university?", `timeInCarePills` "Have you spent time in care or are you estranged from your parents?", `caringResponsibilitiesPills` "Do you have caring or parenting responsibilities?", `hadFreeSchoolMealsPills` "Did you qualify for free school meals?" - all Yes/No/Prefer-not-to-say, no CRM source reads any of them, now explicitly blocked in config); health/criminal/SEN-EHCP declarations, communications checkboxes and both consent groups; Study type has no control on this route. **Control cannot be set yet (engine blocker)** - the address Country and passport-country datalists: the engine datalist guard commits only a country-of-birth pick whose label says "birth", so `countryName`/`passportIssueNation` cannot set them. Workaround: staff pick the country from the list first; City/Postcode (and passport number) then fill beside it. **Derived split (resolved in the engine, parent-activated 2026-12-18)** - House number/name + Street: the engine now counts `labelDerivedKeys` as mapped in `withDerivedKeys`, and this config declares `labelDerivedKeys: ["houseNumber", "streetName"]` (round-2 re-verification below); `location` stays label-blocked so the whole street line cannot land in either box while the split fills them. **Account routes** - Profile tab fields re-verified (same stable ids, blocked config still manual-only there); Documents tab inventoried read-only: `#formFile` upload plus Document type (Qualification/SEN/Identity/Tuition Fee/HE Credits/Supporting/Documentation/Other) and Sub type selects. They sit on the account route, not the application hash route, and the portal cannot be scoped to the Documents panel without also enabling Profile (account mutation), so uploads stay staff-operated in the portal UI; no file was attached.

DERIVE-BLOCKERs for the operator (proposed, none implemented): (1) **Last place of study in UK** - reuse the approved `previousUkStudy` derivation (Yes only when the structured previous-study destination resolves to the United Kingdom; blank otherwise) mapped to `isLastPlaceOfStudyInUkPills`; needs the same approval LSBU/Cardiff Met already have. (2) **Fee status (Home/International)** - no derivation proposed: home fee status turns on nationality plus ordinary-residence history the CRM does not hold, and lives-in-UK/nationality together do not settle it certainly. (3) **Currently studying** - no derivation proposed: a future education end date does not prove current enrolment. (4) **Countries lived in outside the UK** - a possible narrow derivation (present country resolves to a recognised non-UK country, answering that one country) is *not* proposed for implementation until the select's single/multiple semantics are inventoried live; a lived-in history is not the present address.

Round-2 re-check (2026-12-18, read-only, autosave-skip — no control touched, no fill run): both test drafts were opened read-only and their rendered state differs by draft. The draft resumed at `about-you` shows the thinner form plus the four widening-participation pill groups above (and no `visaPreviouslyRefusedPills`); the draft resumed at `your-education` shows the revealed state the December pass recorded — Address block with exact labels **House number/name** (text), **Street** (text), **City** (text), **Country** (search input + 251-option datalist), **Postcode** (text), the countries-lived-in select (250 options), the passport block (**Which country do you hold a passport for?** search + datalist, **Passport number**, **Date you entered/will enter the UK**, **UKVI share code - optional**), three 251-option datalists in total (country of birth, address Country, passport country), and `visaPreviouslyRefusedPills` present. House/Street label-derived fills verified **conceptually** against this live label set and the engine: `labelDerivedKeys` puts `houseNumber`/`streetName` into the derived map (`withDerivedKeys`), the derivations split the peeled present street line (`normalizeAddressText` with `everything=true` peels a recognisable city/postcode/country tail before the split, so a joined CRM/Campora line still splits at its first comma part), they answer only under the approved rule (first part starts with a number token, otherwise house stays blank and the whole line is the street name), the exact live labels match the declared synonyms (`house number/name`, `street`), and `location` is label-blocked so the unsplit line cannot claim either box. No live fill tested it (autosave — a wrong test value could not be cleared from the passport-type pills, and every value here autosaves on change); the split fill, like every mapping on this page, is pending the operator `/build` live check with values cleared after. Engine-blocker spec unchanged for the two non-birth datalists (address Country ← `countryName`, passport country ← `passportIssueNation` from nationality): generalise the engine datalist guard beyond country-of-birth labels (commit only an exact datalist option, keyed on the datalist input the portal maps for that key) — parent engine work, not invented in config; staff pick those two countries from the lists by hand meanwhile.

Tests: `node --check` passes on the config. No fill test was run (autosave skip, above); the popup/direct fill of every mapping on this page is pending the operator `/build` live check, and the already-mapped pills/selects from December remain live-test pending from that earlier pass.

React SPA: all application panels exist in one DOM (inactive panels `display:none`); section rail buttons (About you / Your course / Your education / Declarations / Communications) switch panels without leaving the route. Most text/select controls have generated UUID ids and empty `name`s (unstable - mapping risk); radio "pill" groups have stable semantic names (`livesInUkPills`, …). No native-required markers observed on the application form. An existing draft was resumed and left unsaved; panel toggles were not saved.

Generic-engine baseline (2026-12-14, first page About you): blank 8, filled 2, eligible-missed/still-blank 5 (popup: manual review 5, skipped prefilled 1, not matched 44). Tested already TRUE before this inventory.

## Journey / section shape

| Nav label | Path / route | Status |
|---|---|---|
| Account Management (Home/Profile/Applications/Documents tabs) | `/#/` | Inventoried (Profile tab shape included - name/address live there) |
| Applications list | `/#/` Applications tab | Inventoried (2 pending University Applications with Resume/Delete) |
| About you | `/admissions/direct-application/about-you/<appId>` panel | Inventoried |
| Your course | same route, panel | Inventoried |
| Your education | same route, panel | Inventoried |
| Declarations | same route, panel | Inventoried |
| Communications | same route, panel | Inventoried |
| Submit | same route, submit button | Shape only (never pressed) |

## About you (panel 1)

Header summary line shows account name/DOB/email read-only ("If your name is misspelt, you can change it in account management") - **there are no name/DOB/email inputs on the application form** (they live on the Profile tab / registration). Prefilled: Title (a value selected), Mobile phone (text has value).

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `select` (UUID id, no name) | Title | select (5: Select…, Mr, Mrs, Miss, Ms) | not marked | `title` | Prefilled selection; different option set from Profile tab Title (8) - Mapped (config implemented 2026-12-15, live test pending). |
| `select` (no id/name) | (phone prefix) | select (2: UK, International) | not marked | `phone` country prefix | Sits beside Mobile phone; first option (UK) default |
| `input` (UUID id, no name) | Mobile phone | text | not marked | `phone` | Prefilled; validation text "Please enter a valid phone number" under field - Mapped (config implemented 2026-12-15, live test pending). |
| `select` (UUID id) | Gender | select (5: Select…, Male, Female, Non Binary, Not Specified) | not marked | `gender` | - Mapped (config implemented 2026-12-15, live test pending). |
| `select` (UUID id) | Pronouns | select (4: Select…, He/Him, She/Her, They/Them) | not marked | - | No CRM key |
| `input[type=search]` (UUID id) | What is your country of birth? | search (autocomplete country listbox; list begins United Kingdom, Afghanistan, Aland Islands…) | not marked | `countryOfBirth` | Long list (~250 entries incl. historical names e.g. USSR (not otherwise specified), Burma (Myanmar)); exact count not recorded (not a `<select>`) |
| `input[name=livesInUkPills]` (`#livesInUkPills-0/_1`) | Do you currently live in the UK? | radio Yes/No (pills) | not marked | derived current-residence (Approved Rules style) | - Mapped (config implemented 2026-12-15, live test pending). |
| `select` (UUID id) | Ethnic origin | select (18: Select…, Arab, Asian - Bangladeshi, Asian - Chinese, Asian - Indian, Asian - Other, Asian - Pakistani, Black - African, Black - Caribbean, Black - Other, Gypsy, Traveller or Irish Traveller, Other, Other Mixed, Prefer not to say, White, White and Asian, White/Black African, White/Black Caribbean) | not marked | `ethnicity` | - Mapped (config implemented 2026-12-15, live test pending). |
| `input[name=hasUkPassportPills]` | Do you have a British passport? | radio Yes/No | not marked | derived from `nationality` (Approved Rules passport assumption) | Application answer - Mapped (config implemented 2026-12-15, live test pending). |

## Your course (panel 2)

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `input[name=feeStatusPills]` (`#feeStatusPills-0/_1`) | Are you a UK (Home) student or international student? (+ "What is this?" help link) | radio Home/International | not marked | `funding`? no - fee-status category; likely manual/derived | **No course/programme select exists in this panel** - the course is chosen during the Apply-now creation flow (unobserved), not on the form |

## Your education (panel 3)

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `input[name=isLastPlaceOfStudyInUkPills]` | Was the last place you studied in the UK? | radio Yes/No | not marked | - | Only control in the panel; toggling Yes (unsaved) reveals nothing further - **no institution/subject/grade/date fields exist on this form** |

## Declarations (panel 4)

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `input[name=hasHealthConditionPills]` | Do you have any physical or mental health needs and/or disabilities? | radio Yes/No | not marked | - | Sensitive; manual. No details field follows |
| `input[name=hasCriminalConvictionsPills]` | Do you have any spent or unspent criminal convictions? | radio Yes/No | not marked | - | Sensitive; manual |
| `input[name=hasStatementOfSpecialEducationNeedsOrEhcpPills]` | Do you have a statement of Special Education Needs or an Education, Health and Care Plan (EHCP)? | radio Yes/No (+ EHCP explainer text) | not marked | - | Manual |

## Communications (panel 5)

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `input` ×5 (UUID ids, no names) | WhatsApp/WeChat, Phone, Email, Text, Post ("please select your preferred method(s)") | checkbox ×5 | not marked | - | Preference toggles; manual |
| `input[name=communicationConsentPills]` | We will need to contact you regarding your application… / consent texts (two Yes/No questions on panel: "Do you want to receive information on courses that may interest you?" and "I am happy for you to share my data with third parties for ad measurement, remarketing and personalisation purposes") | radio Yes/No | not marked | - | Pairing of the two named groups to the two questions unverified; consent - manual |
| `input[name=marketingConsentPills]` | (second consent group, see above) | radio Yes/No | not marked | - | |

Footer note: confirmation email goes to "the email address you supplied" (account email). `Submit` button (never pressed).

## Account Management - Profile tab (context; not the application form)

Tabs: Home / Profile / Applications / Documents. Profile form (`Save` submit, never pressed): Title `select#titleInput[name=title]` (8: "", Mr, Mrs, Miss, Ms, Dr, Mx, Other), Forename(s) `#forenameInput[name=forenames]` (prefilled), Surname `#surnameInput[name=surname]` (prefilled), Mobile `#mobileInput[name=phoneNumber]` (prefilled), House Number/Name `#housenumberInput[name=houseNumber]`, 1st Line of Address `#addressLineInput[name=firstLineOfAddress]`, City `#cityInput[name=city]`, Postcode `#postcodeInput[name=postcode]`; buttons Change Password / Change Email Address. **No country, county, DOB or email-address inputs on Profile** (DOB/email shown read-only in the application header). Likely CRM keys: forename(s)→`givenName` (+`middleName` joined?), surname→`familyName`, mobile→`phone`, house/1st-line→`location` split, city→`city`, postcode→`postcode`. Mapping the Profile tab is a product decision (it mutates the account, not a draft application).

## Explicitly not auto-filled (candidate blocks)

Pronouns; lives-in-UK / British-passport / fee-status answers unless an approved derivation is adopted; health/criminal/SEN-EHCP declaration radios; last-place-of-study radio; all communications checkboxes and both consent groups; Submit; Profile-tab Save/Change Password/Change Email (account mutation, separate decision); Delete Application buttons (never pressed).

## Missing from portal surface (application form)

- No name, DOB or email inputs (account-held, read-only header).
- No address fields at all on the application (address lives only on Profile tab, without country).
- No nationality select (only country-of-birth search + British-passport radio).
- No education history fields (institution/subject/grade/dates), no employment, no English test, no referee, no funding select, no personal statement.
- No course/programme control (chosen at Apply-now creation, unobserved).

## Mapping risks

- **UUID ids + empty names** on all selects/texts in the application panels: ids may regenerate per draft/session; config would need structural selectors (labelledby/aria) rather than `#uuid`. Radio pill names are the stable exception.
- **Thin form**: most Bangor-style sections simply don't exist here - an engine expecting education/employment/address on the application will find none; the only mappable application fields are Title, phone (+UK/Intl prefix), Gender, country of birth, ethnic origin (+derived radios).
- **Two Title selects** with different vocabularies (application 5 vs Profile 8 incl. Dr/Mx/Other).
- **SPA panel DOM**: inactive panels remain in the DOM hidden - scoping by visible panel is required, same caution as Cardiff Met.
- **Country-of-birth is a search input** over a long historical-names list (United Kingdom first), not a `<select>` - engine select logic won't apply directly.

## Config implementation (2026-12-15)

Config created: `config/portals/university-college-birmingham.js`, registered in `popup.js` PORTAL_FILES and `config/allowlist.js` portalOrigins. Live test pending (build with `/build`, load `dist/chrome`, run Copy/Autofill on a live draft, never press Submit). Mapped rows above carry the marker "Mapped (config implemented 2026-12-15, live test pending)".

- **Mapped (6 controls):** the two derived radio pills via their stable names - "Do you have a British passport?" (`holdsBritishPassport` from nationality) and "Do you currently live in the UK?" (`applyingFromWithinUk` from current residence), both per Approved Rules - plus Title, Mobile phone, Gender and Ethnic origin by label/synonym matching (their ids are generated UUIDs with empty names, so no UUID selector is hardcoded; if the labels change, matching simply stops). The phone prefix select (UK/International, no id/name) is staff-set by hand; numbers fill as national digits (`phoneKeepsDialPrefix` deliberately unset). Pronouns has no CRM key and no blockable selector (UUID select with no name) - its label matches no synonym, so it stays in manual review.
- **Route shape:** the inventoried application route is the hash route `#/admissions/direct-application/about-you/<appId>` with pathname `/`; the engine matches `pageMatchers` against pathname only, so the config matcher is `/` and the Profile tab (same pathname) is contained by blocking its eight stable-id controls. **Engine-change-needed:** hash-aware page matchers, so the application route can be matched exactly and the Account Management pages excluded instead.
- **Blocked/manual:** country-of-birth search input (`input[type='search']` - a React listbox, not a select; **engine-change-needed** for search/listbox option picking before `countryOfBirth` can map); fee-status pills (no approved derivation; there is no funding select on this form); last-place-of-study pill; the three sensitive declaration pill groups (health, criminal, SEN/EHCP); both communications-consent pill groups and the five preference checkboxes (engine never fills checkboxes); Submit button; and the entire Profile tab (`#titleInput`, `#forenameInput`, `#surnameInput`, `#mobileInput`, `#housenumberInput`, `#addressLineInput`, `#cityInput`, `#postcodeInput`) - name/address live there, not on the application, and mapping it mutates the account rather than a draft application: separate product decision, inventoried above but deliberately unmapped.
- **Absent on the application (not mapped, per task):** nationality select, education history, employment, funding select, address fields, DOB and email inputs - none exist on the form (account-held header, read-only).
- No split dates: the application has no date controls.

Inventory anomalies noted while implementing (not coded around): two Title vocabularies (application select has no Dr/Mx/Other that the Profile select has); the country-of-birth listbox leads with United Kingdom then mixes historical names (USSR, Burma (Myanmar)); the pairing of the two named consent pill groups to the two consent questions is unverified in inventory - both are blocked either way.

## Codex review withdrawal (2026-12-15)

Codex GPT-6.2-Sol review verdict FIX-FIRST (P0): the `/` pathname matcher activates this mapper on account/registration pages as well as the application hash route, and the engine selects the portal once per document, so hash-aware matching must be evaluated at fill time. The implemented config is therefore DISABLED (unregistered in popup.js/allowlist, Mapped=FALSE in tracker) pending that engine support. Generic mode applies on UCB until revived with live test. Phone also left manual in the dormant config pending mode/format verification together.
