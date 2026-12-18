# University of Windsor portal field map (inventory draft)

**Origin:** `https://student.uwindsor.ca`
**Student login/apply route used:** PeopleSoft signon `…/CTF_MENU.CTF_C_SIGNON.GBL?Page=CTF_C_SIGNON&CTF_ID=UW_GRAD_ADM_APP` → Previous Applications (`CTF_C_RETURN_USER`) → Open → application tiles (`CTF_C_ADM_APPL.GBL`)
**Inventory date:** 2026-12-15
**Config:** `config/portals/windsor.js` (implemented 2026-12-16, registered in `popup.js` PORTAL_FILES and `config/allowlist.js` portalOrigins; live test pending). Personal Information selectors re-confirmed live 2026-12-16; see the config header for what stays manual and why. Review fixes 2026-12-16: citizenship country select is manual (261-option long list, unverified fill events, renders only after the Canadian-citizen answer); gender answers exact Male/Female CRM values only; block-all on the ADM_APPL config so every other control on every section page and inside every modal stays manual. Live check: address, phone and college-search modal frames all load on the same `CTF_C_ADM_APPL.GBL` pathname, so the portal config (not generic matching) governs them; counts were Personal Information 5 fillable of 8 visible fields, Citizenship sub-tab 0 of 1, Contact hub 0, address modal 0 of 1 (country select blocked), phone modal 0 of 1 (telephone blocked). The SIGNON component is not matched, so sign-up and registration keep generic matching. Full mapping (2026-12-16, later the same day): Personal, Citizenship, Contact modals and the education details modal now fill under the engine modal-kind scopes; see the Full mapping section below. Where earlier text differs, the config and that section win.

## Full mapping (2026-12-16)

Now fills: Personal Information names, date of birth (MM/DD/YYYY, format verified live), gender, marital status, former-name flag (Yes only when the CRM holds a previous name) and the revealed previous first, middle and last names (a particle surname after a given name such as de la Cruz stays whole as the last name; a previous name that starts with a particle token stays manual). Citizenship: Canadian-citizen answer from nationality, Status in Canada manual, and the citizenship country (strict-gated) after a No answer. Contact modals, each filled in its own frame document: Home address from the permanent address and Mailing address from the present address (country first; the postback reveal needs a second Autofill pass), Personal email only. The modal kind is read from its own kind control (the Address Type or Email Type value) and compared as a complete normalized value; a modal whose kind control is unreadable or whose complete value is not exactly a declared kind fills nothing. Education details modal: from and to dates (MM/DD/YYYY, so month/year-only CRM education dates stay blank) and the degree catalogue on an exact subject match only, and only when the modal's own School Name control value equals the copied institution as a complete normalized value (a school name that only contains the copied institution is not a match).

Stays manual: attended-Windsor select; Date of Entry into Canada; ethnicity checkboxes and specify text; province/state selects (no CRM province source); phone modal (Cell and Home kinds are indistinguishable inside the modal, verified live); UWin email (university-issued address); preferred-phone star; all Agent Information fields (generic grid ids repeat across pages and the agency catalogue presence is unverified); programme selection, admit term and priority (staff pick the programme row; selecting one persists on postback); college search filters and the institution pick itself; graduation date box (CRM holds no full date for it); payment, acknowledgment and submit.

Live verification (2026-12-16, PinchTab sams-inventory, fake in-page values, reloads discarded; this portal does not persist on-change edits across a reload): Personal and former-name two-pass fill, Citizenship two-pass fill (country Nigeria and Student Visa status from fake CRM values), Home and Mailing address modal two-pass fills with kind-correct addresses, Personal email filled and UWin email and phone modals left blank, education details modal degree exact-match fill after a staff catalogue pick (modal cancelled, never saved). Postback selects (former-name flag, citizenship question, address country) replace the document on change, so staff run Autofill once for the revealing answer and again for the revealed controls. Real CRM Copy to Windsor fill remains for the lead to run.

## Coverage pass (2026-12-18)

Full-coverage recheck (operator rule 2026-12-18): every ADM_APPL page and modal reachable without saving inventoried live (PinchTab `sams-inventory`, test draft, nothing saved; direct-code engine fills with invented values in-page only). New mappings this pass: Referee 1 email (scoped, below), mailing Province exact-only, programme Priority exact-only, education Graduation Date. Everything else keeps its 2026-12-16 verdict, re-confirmed below unless stated. No upload/file field exists on any inventoried Windsor page or modal (file-input count 0 everywhere), so there is nothing to attach.

**Referee Information (newly inventoried, previously missed).** There is no Referee tile. The page sits between Program Selection and Education History in the sequential flow (Program's Continue button is titled "Referee Information"; Education's Back button likewise) and was reached by Back navigation from Education History with no edits made - Back was never treated as Save/Continue. It is a sub-page of the `CTF_C_ACAD_HISTORY` component with Academic Interest / Referee Information tab buttons (`#CTF_C_LN_LNK_WK_CTF_PB1` / `#…PB2`). Body text: "Please enter details for two referees below." Ten generic grid boxes in DOM order (label span `#CTF_Q_FIELDLABEL$n` immediately precedes box `$n`): Referee 1 - Email `$0`, First Name `$1`, Last Name `$2`, Organization Name `$3`, Title `$4`; Referee 2 - Email `$5`, First `$6`, Last `$7`, Organization `$8`, Title `$9`. There is no phone field. Now fills: **Referee 1 Email only** (`referenceEmail`), under a document scope whose probe is that box itself (`#A_EDITBOX$0`, which exists only on this page) with the Referee tab button (`#CTF_C_LN_LNK_WK_CTF_PB2`, value "Referee Information") as kind control; the blanket `[id^='A_EDITBOX']` block became explicit `$2/$3/$4` (Agent) + `$17` (ethnicity specify) blocks. Live-verified both ways: a fake map with applicant email/phone, referee name/phone and a sub-agent value filled only `$0`; the same map on Agent Information filled nothing there (agent name/number/email boxes blank, all three dropdowns untouched). Stays manual: First/Last names - the CRM holds one referee name and no engine derivation splits it (**ENGINE-BLOCKER:** add `referenceFirstName`/`referenceLastName` derivations from `referenceName`, e.g. reusing the previous-name token split with the final-token surname rule, or a reader-side split like `emergencyFirstName`; the boxes are already scoped-ready by id); Organization Name - CRM `referenceSource` measures where the reference comes from, not the organisation's name (source semantics differ); Title - no source; all of Referee 2 - the reader copies the first reference record only, and the popup stepper re-aiming the primary boxes cannot target the second grid simultaneously (**ENGINE-BLOCKER:** second-record offsets for simultaneous blocks, plus suffixed second-reference keys from the reader).

**Round 2 (2026-12-18, multi-record): referee names and Referee 2 now fill.** Both engine-blockers above are resolved: the engine derives `referenceFirstName`/`referenceLastName` from `referenceName` (first token; the remainder stays whole as the surname, a single token stays whole as the last name with no first name), and the readers copy a second reference record as suffixed keys (`referenceName2`, `referenceEmail2`, `referencePhone2`), from which the suffixed first/last derivations are built. The referee scope now maps six boxes: Referee 1 Email `$0` (`referenceEmail`), First `$1` (`referenceFirstName`), Last `$2` (`referenceLastName`); Referee 2 Email `$5` (`referenceEmail2`), First `$6` (`referenceFirstName2`), Last `$7` (`referenceLastName2`). There is still no phone box anywhere on the page (phone-box count 0 live), so `referencePhone`/`referencePhone2` map nowhere here. Each referee grid carries a `recordGroups` guard: a populated box that disagrees with the copied referee holds that whole grid manual. Because the popup has no second-record stepper for this page, `pageSuffixedSections` names `References` (verified live), so the stepper no longer re-aims the plain keys and both grids fill simultaneously in one pass. The explicit `#A_EDITBOX$2` block is gone (that id is Referee 1 Last Name here and Agent Name on Agent Information): the Agent page instead stays manual whole via `blockedWhenPresent` on the agency catalogue select `#A_DROPDOWN$1` (713 options, present only there - count 1 live on Agent Information, 0 on the referee page, the Academic Interest tab, and the Education hub), and the scope probe `#A_EDITBOX$0` exists only on the referee page (the Academic Interest tab carries zero editboxes, verified live). Organisation (`$3`/`$8`, wrong source) and Title (`$4`/`$9`, no source) stay manual for both referees. Direct-code (fresh config injected in-page, invented values, reloads discarded; this portal does not persist on-change edits): referee page scan 6 fillable, filled exactly `$0/$1/$2/$5/$6/$7` with no applicant email/phone and no reference source in any box; with Referee 2 First prefilled in-page to a different name, only Referee 1 filled (3) and the Referee 2 grid stayed whole; a single-token referee name left First blank and put the token whole in Last; the same fake map on Agent Information filled 0 of 0 fillable (agent boxes blank, agency select resting on its blank first option). Education stays sequential: the hub carries only Add Institution ("To add multiple institutions, click the Add Institution button multiple times", re-verified live) and the details modal inventoried in 2026-12-15/18 holds one From/To/Graduation/Degree set, so no suffixed education mappings are declared - they would compete for the same modal selectors and suppress the Education stepper that re-aims the modal records. The details modal itself could not be re-opened this pass (Add Institution postbacks returned to the hub with no modal frame); the single-set inventory stands unverified-changed. The phone modal is unchanged CANT-SET (no kind shown inside it): staff type the number in the modal they opened.

Re-confirmed live otherwise: Personal sub-tabs (former-name Yes reveals the three previous-name boxes; a particle surname split - "Mary de la Cruz" → first Mary, middle blank, last `de la Cruz` whole - passes); Citizenship No reveals Status in Canada (3 options, still manual: no approved derivation) and Country of Citizenship (261 options; a Nigerian nationality filled Nigeria strict-gated with Status left blank); Date of Entry (`#A_DATE$0`, no source) and the 16 ethnicity checkboxes + specify box (no CRM ethnicity source) stay manual; attended-Windsor (`#A_DROPDOWN$0` on Personal) has no source. Contact modals re-verified: Address kind spans read Home/Mailing, country-first reveal confirmed, `#STATE` is the chosen country's subdivision list (Canada: 15 options - blank + 13 provinces/territories + Beyond the limits; United Kingdom: 123 county/district options, label "State"). **Mailing Province now fills** from the present-address state segment (the engine peel) on an exact option match only - live: `…Toronto, Ontario, M4B 1B3` filled Province Ontario, City Toronto and street `1 Test Street` (peel trimmed correctly). **Home Province stays manual**: no permanent-state key exists, so the home kind scope returns the manual sentinel for `#STATE` (live-verified: Home country pass filled United Kingdom, second pass filled the permanent street/city/postcode lines and left Province blank with its 123 UK options present). Phone modals for both Cell/Mobile and Home show only "Telephone" with no kind text anywhere (CANT-SET, unchanged: staff type the number in the modal they opened). Email kind spans read Personal / UWin Email; only Personal fills.

Agent Information re-verified: contracted-services dropdown, agency catalogue (713 options; no option text contains "SAMS", so even an exact catalogue match for the agency itself is not available under that name), agent name/number/email boxes, release-consent dropdown - all stay manual. Reasons: the CRM sub-agent/referral value describes the lead source, not the applicant's contracted authorised agent (semantics differ); no CRM source holds the agent person's name, number or email (counsellor and applicant contacts must never substitute); release consent is a declaration with no settling source.

Program Selection: the draft already carries a selected programme (Admit Term locked to the single option Fall 2027; Priority resting on `1`), so the Search modal could not be re-opened without removing the checked programme - its 2026-12-15 inventory (term select, name-contains search, row-select buttons) stands, and the row pick stays a staff step. **Priority now fills** the CRM enrollment priority on a literal exact match only, after the staff programme pick: the blank option carries value `0` (verified live), so the select is also declared in `unansweredDefaults` or the resting blank reads as populated. Live: `1` filled, `High` stayed blank. Admit Term stays manual (CRM intake month/year does not name the portal's Fall / Inter-Summer terms).

Education History: hub carries only Add Institution. The catalogue modal ("SCHOOL SEARCH") holds Country (261) / State (1 option until a country postbacks, then 14 for Canada) / City / Institution-name-contains / Search / Back, with side buttons "Int'l School Not in List" and "Add Secondary Education" that keep the same form and filters - search filters and the catalogue pick itself stay staff steps (CANT-SET workaround: staff search and select the institution, then the gated details fill). A Canada + "University" search returned 85 rows with per-row Select buttons. The details modal after a row pick shows School Name as a span (`#CTF_C_AH_CL_WRK_SCHOOL_NAME`, first row live: Acadia University), From/To dates, **Graduation Date now fills too** - the same copied end date via declared multi-fill with To Date, format-gated so a month/year CRM end date invents no day (live with a full date: both boxes filled `06/15/24` as the portal masks MM/DD/YYYY; a mismatched School Name held dates, graduation date and degree all blank under the institution gate), and Degree (121 options, exact-only; Accounting live-filled on an exact match). The earlier "Not in List" variant shows School Name as a text input the staff member completes; the same gate control id serves both shapes.

Review & Submit: Payment sub-tab (Pay button, never pressed) and the Review sub-tab were both reached live - acknowledgment checkbox `#CTF_C_SUBMIT_ACKN_FLG` (unchecked) and Submit button stay manual (declaration + submit). The Instructions tile could not be opened this pass (nav postbacks repeatedly timed out); it is a text page per the 2026-12-15 shape inventory with no controls expected. SIGNON Create New User registration inventoried shape-only (first/middle/last name, birthdate, email + confirm, password + confirm, three security question/answer pairs, Return/Register - 16 visible controls, nothing filled or submitted): the SIGNON component stays generic by design and account creation remains a staff step.

PeopleSoft (single `PSForm`, no content iframe for tiles; sub-forms open as modal iframes `ptModFrame_<n>` whose ids increment per opening). Every section page carries `BACK` / `SAVE` / `CONTINUE` (`#CTF_HOME_WRK_BACK_PB` / `#CTF_HOME_WRK_SAVE_PB` / `#CTF_HOME_WRK_CONTINUE_PB`) - SAVE was never pressed. Section pages post back on select changes (reveals are server round-trips). Required fields are `*`-marked in labels ("Fields prefixed with an asterisk * are required fields").

Two disclosures: (1) a programme was selected during inventory purely to reveal the selection UI (Fall 2027) - PeopleSoft persists that selection on postback, so the test draft now shows a selected programme/priority despite SAVE never being pressed; (2) a stray header link once landed on the iApply User Profile component, which returns "not authorized (40,20)" for this account - no data there.

Generic-engine baseline (2026-12-14, first page Personal Information): blank 4, filled 0, eligible-missed 4 (extension host permission missing; browser inventory unaffected). Tested N.

## Journey / section shape

| Nav label | Path / route | Status |
|---|---|---|
| Signon | `CTF_C_SIGNON.GBL?Page=CTF_C_SIGNON` | Inventoried (sign-in only) |
| Previous Applications | `?Page=CTF_C_RETURN_USER` | Inventoried (1 Graduate Application, Open/Delete/Create New) |
| Application tiles (Home) | `CTF_C_ADM_APPL.GBL?Page=CTF_C_HOME` | Inventoried |
| Instructions | tile link | Not opened (text page; no controls expected) |
| Personal Information | `?Page=CTF_C_PERSONAL` (+ 3 sub-tabs) | Inventoried |
| Contact Information | `?Page=CTF_C_CONTACT` (+ address/phone/email modals) | Inventoried |
| Agent Information | `?Page=CTF_C_MYQ` | Inventoried |
| Program Selection | `?Page=CTF_C_ACADEMIC_INT` (+ Search modal) | Inventoried |
| Referee Information | sub-page of `?Page=CTF_C_ACAD_HISTORY` (PB2 tab; reached by Back from Education History, no tile) | Inventoried 2026-12-18 |
| Education History | `?Page=CTF_C_ACAD_HISTORY` (+ College Search modal + details modal) | Inventoried |
| Review & Submit | `?Page=CTF_C_PAYMENT` → Review sub-page | Inventoried shape only (payment + acknowledgment/submit; nothing pressed) |
| Start Application | tile link | Not followed (sequential start path; tiles already reach every section) |

URL query values (application id, timestamps) omitted throughout - match on `Page=` only.

## Personal Information (`CTF_C_PERSONAL`)

Sub-tab buttons: Personal `#CTF_C_LN_LNK_WK_CTF_PB1`, Citizenship `#…PB2`, Date of Entry into Canada `#…PB3`. Prefilled (values not recorded): First, Last, Date of Birth, Marital Status (a value selected).

### Personal sub-tab

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#CTF_C_NAME_FIRST_NAME` | First | text | Yes | `givenName` | Prefilled |
| `#CTF_C_NAME_MIDDLE_NAME` | Middle | text | No | `middleName` | |
| `#CTF_C_NAME_LAST_NAME` | Last | text | Yes | `familyName` | Prefilled |
| `#CTF_C_NAME_CTF_FORMER_NM_FLAG` | Have you had a change in name? | select (3: "", No, Yes) | No | - | Former-name fields not observed (selecting Yes unwalked) |
| `#CTF_C_CONSTIT_BIRTHDATE` (+ calendar button) | Date of Birth | text (date picker) | Yes | `dateOfBirth` | Single text, not split; prefilled |
| `#CTF_C_PDE_SEX` | Gender | select (13: "", Agender, Another Gender Identity, Female, Genderqueer/Gender Non-Binary, Male, Not Reported, Prefer not to answer, Transgender Man, Transgender Person, Transgender Woman, Two-Spirit, Unknown) | Yes | `gender` | Contains exact Male/Female |
| `#CTF_C_PDE_MAR_STATUS` | Marital Status | select (5: "", Married, Other, Single, Unknown) | No | `maritalStatus` | Prefilled selection |
| `#A_DROPDOWN$0` | Please indicate below if you have ever attended the University of Windsor, even if you withdrew. | select (3: "", No, Yes) | No | - | Generic PeopleSoft grid id |

### Citizenship sub-tab

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#CTF_C_CTZN_CTF_CTZN_Q` | Are you a Canadian Citizen | select (3: "", No, Yes) | Yes | derived from `nationality`/`countryOfResidence` | No → reveals both rows below; Yes → reveals nothing (Canada implied) |
| `#CTF_C_VISPMTD_VISA_PERMIT_TYPE` | Status in Canada | select (3: "", Permanent Resident, Student Visa), hidden until Q = No | Yes | - (no direct CRM key) | Conditional reveal confirmed |
| `#CTF_C_CTZN_CITIZEN_COUNTRY` | *Country of Citizenship | select (261; first 8: "", Afghanistan, Aland Islands, Albania, Algeria, American Samoa, Andorra, Angola), hidden until Q = No | Yes (`*` in label) | `nationality` | Contains `United Kingdom` and British… labels (probes) |

### Date of Entry into Canada sub-tab

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#A_DATE$0` | Date of Entry into Canada (if not born in Canada…) | text (date) | No | - | Generic grid id |
| `#A_CHECKBOX$1`…`#A_CHECKBOX$16` | Ethnicity categories (multi-select, optional): Arab (e.g., Middle Eastern, North African) / Black (e.g., African, African-American, African-Canadian, Caribbean) / Central Asian (e.g., Kazakhstan, Kyrgyzstan, Tajikistan) / Chinese / Filipinix / First Nations (non-status, non-treaty, and non-registered) / First Nations (status, treaty, or registered) / Inuit / Japanese / Korean / Latin, Central, or South American (e.g. Brazilian, Chilean, Columbian, Mexican) / Metis / Prefer not to identify / South Asian (e.g., Indian, Pakistani, Sri Lankan, Indo-Caribbean) / Southeast Asian (e.g., Vietnamese, Cambodian, Laotian, Thai) / West Asian (e.g., Iranian, Afghan) | checkbox ×16 | No | `ethnicity`? (multi-select vs single CRM value - likely manual) | Id↔category by DOM order as listed |
| `#A_EDITBOX$17` | I would like to specify an identity in addition to selecting from the list | text | No | - | |

## Contact Information (`CTF_C_CONTACT`)

Hub page: help text per group (Canadian postal `N9B 3P4`; phone formats `506/999-9999` CA / country-code international, no special characters; preferred-phone star). Type buttons select the kind, then an `Add`/`Add Address`/`Add Email` link opens a PeopleSoft modal iframe (`ptModFrame_<n>`, title varies). Only Home-address, Mailing-address (type label), Cell/Mobile-phone and Personal-email modals were opened; Home-phone/UWin-email variants are the same forms with a different type label (inferred, not opened). All modals cancelled - Apply never pressed. No address/phone/email existed on the account yet (no preferred-star state observed).

### Address modal ("Add Address", type = Home or Mailing)

Initially **only Country is visible**; choosing a country (Canada used, reveal-only) postbacks and reveals the rest:

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#COUNTRY` | Country | select (261; first 8: "", Afghanistan…) | not marked | `permanentCountry` (Home) / `countryName` (Mailing) by kind | Contains `United Kingdom` (probe via Citizenship list - same 261 list) |
| `#ADDRESS1` | Address 1 | text, hidden until country chosen | not marked | `location` lines by kind (see below) | |
| `#ADDRESS2` | Address 2 | text, hidden | not marked | `location` | |
| `#ADDRESS21` | Address 3 | text, hidden | not marked | `location`/`city`? | Id suffix does not match label number - copy exactly |
| `#ADDRESS22` | Address 4 | text, hidden | not marked | `location` | |
| `#CITY` | City | text, hidden | not marked | `city` / `permanentCity` by kind | |
| `#ZIP` | Postal | text, hidden | not marked | `postcode` / `permanentPostcode` by kind | Canadian format guidance on hub |
| `#STATE` | Province | select (15 for Canada: "", Alberta, Beyond the limits of any Prov., British Columbia, Manitoba, New Brunswick, Newfoundland (NL), Northwest Territories, Nova Scotia, Nunavut (NU), Ontario, Prince Edward Island, Quebec, Saskatchewan, Yukon), hidden | not marked | `state`? (no CRM province source) | Options depend on country (1 option before country chosen) |
| `#CTF_C_ADDR_WRK_CANCEL_PB` / `#CTF_C_ADDR_WRK_APPLY_PB` | Cancel / Apply | button | - | - | Back/cancel in modal header too |

Hub type buttons: Home `#CTF_V_ADDR_A_DESCR$0`, Mailing `#CTF_V_ADDR_A_DESCR$1`.

### Phone modal ("Add Phone")

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#PHONE` | Telephone | text | not marked | `phone` | Single field; hub types: Cell/Mobile `#CTF_V_PHONE_A_DESCR$0`, Home `#CTF_V_PHONE_A_DESCR$1` (only Cell/Mobile opened) |
| `#CANCEL_BTN` / `#APPLY_BTN` | Cancel / Apply | button | - | - | |

### Email modal ("Add Email")

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#EMAIL_ADDRESS` | Email Address (Email Type Personal) | text | not marked | `email` | Hub types: Personal `#CTF_V_EMAIL_A_DESCR$0`, UWin Email `#CTF_V_EMAIL_A_DESCR$1` (only Personal opened) |
| `#CANCEL_BTN` / `#APPLY_BTN` | Cancel / Apply | button | - | - | |

## Agent Information (`CTF_C_MYQ`)

Generic PeopleSoft ids (labels are grid-row text, not `<label for>`):

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#A_DROPDOWN$0` | Have you contracted the services of a UWindsor Authorized Academic Agent? (Y/N) | select (3: "", No, Yes) | No | - | |
| `#A_DROPDOWN$1` | Agency Name | select (713; first 8: "", 1010559293 (EP STUDY ABROAD), 1742971 Ontario Limited (DBA CareerPathIntelligence.com and MyPath.Global), 1ST CRT MANAGEMENT SERVICES, 22025931 (DBA First Global Education Ltd), 3AG Global Resource Ltd, 3M OVERSEASEDUCATION ADVISORY CENTRE, 3RA Group Student Exchange LTD…) | No | `subAgentReferral`? - agency must exist in this 713 list; presence of any particular agency unverified | Catalogue labels |
| `#A_EDITBOX$2` | Name of Agent | text | No | - | Agent person name; never applicant name |
| `#A_EDITBOX$3` | Agent Number | text | No | - | |
| `#A_EDITBOX$4` | Agent's Email Address | text | No | - | Never applicant `email` |
| `#A_DROPDOWN$5` | Do you agree to allow the University to release your application status to the agent (Y/N)? | select (3: "", No, Yes) | No | - | Consent; manual |

## Program Selection (`CTF_C_ACADEMIC_INT`)

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#CTF_C_ASRCH_WRK_ADMIT_TERM` | Admit Term | select (3: "", Fall 2027, Inter/Summer 2027) | No | `preferredStartYear`/`preferredStartMonth` (combined term label) | Becomes disabled/single-option once a programme is selected |
| `#CTF_C_ASRCH_WRK_SEARCH_PB` | Search For Program | button → modal | - | - | One choice per application ("You may select one choice per application") |
| `#CTF_C_ADM_APPL_PRIORITY$0` | (programme rank; label not exposed) | select (2: "", 1), appears per selected programme | No | `preferredPriority` | Only after selection |

Search modal ("Search & Select Program", `ptModFrame_<n>`): Admit Term select (same id), `Program/Plan name contains` text `#CTF_C_ASRCH_WRK_SEARCH_STRING`, Search `#CTF_C_ASRCH_WRK_SEARCH_BUTTON`, Back. Blank search returns no rows (a name fragment is needed - typing a generic fragment such as "Accounting" was used reveal-only). Results grid columns `Select Program | Campus`; each row has a select button `#CTF_C_ASRCH_WRK_CONTINUE_PB$<n>` with programme span `#DESCR100$<n>` and campus `#CAMPUS$<n>`. Selecting a row posts back, closes the modal, shows the chosen programme as read-only text with a `Remove Checked Areas of Study` link, locks Admit Term, and adds the Priority select. No SAVE was pressed, but the selection persisted in the draft (see disclosure above).

## Education History (`CTF_C_ACAD_HISTORY`)

Hub text: provide all post-secondary institutions even if no degree completed; multiple via Add Institution repeatedly. Empty list initially.

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#CTF_C_AH_CL_WRK_ADD_PB` | Add Institution | button → College Search modal | - | - | |

College Search modal ("College Search"): `#CTF_C_CSRCH_WRK_COUNTRY` Country* select (261), `#CTF_C_CSRCH_WRK_STATE` State select (1 option until country chosen; 14 for Canada = blank + 13 provinces/territories), `#CTF_C_CSRCH_WRK_CITY` City text, `#CTF_C_CSRCH_WRK_DESCR` Institution name contains text, Search `#CTF_C_CSRCH_WRK_SEARCH_PB`, Back `#CTF_C_CSRCH_WRK_BACK_PB`; side buttons `#CTF_C_AH_CL_WRK_CTF_INT_SEC_SCHOOL` (secondary-school search) and `#CTF_C_AH_CL_WRK_ADD_SECONDARY_EDU` (add secondary - neither opened). Search (Canada + fragment "University", reveal-only) returned 85 results: columns Select / Institution / City / State/Province / Country, per-row `#CTF_C_CSRCH_WRK_SELECT_PB$<n>`.

Education details modal ("Add College Education Details", after selecting an institution; cancelled unsaved):

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| (display text) | School Name | - | - | `institutionName` (chosen from search results) | Institution is picked from the PeopleSoft catalogue, not free text - a CRM institution with no catalogue match cannot be entered this way ("Not in List" path mentioned in hub text, unobserved) |
| `#CTF_C_AH_CL_WRK_FROM_DATE` | From Date | text | not marked | `startDate` | Format unverified |
| `#CTF_C_AH_CL_WRK_TO_DATE` | To Date | text | not marked | `endDate` | |
| `#CTF_C_AH_CL_WRK_GRAD_DT` | Graduation Date | text | not marked | `graduationYear` / `qualificationAwardDate` | |
| `#CTF_C_AH_CL_WRK_DEGREE` | Degree | select (121; first 8: "", Accounting, Actuarial Science, Administrative Studies, Aeronautics, Agricultural Engineering, Agriculture, Agriculture Technology) | not marked | `major`? (list is subject disciplines) | |
| `#CTF_C_AH_CL_WRK_SAVE_PB` / `#CTF_C_AH_CL_WRK_CANCEL_PB` | Save / Cancel | button | - | - | Cancel used |

## Review & Submit (`CTF_C_PAYMENT`)

Sub-buttons: Payment `#CTF_C_LN_LNK_WK_CTF_PB1`, Review & Submit `#…PB2`.

Payment sub-page: "Payment: (Non-Refundable)… $125.00 … Payment Status Pending", button `Pay Application Fee` `#CTF_C_PAY_WRK_CTF_PAY_BTN` - never pressed (payment).

Review & Submit sub-page (shape only): FIPPA Notice of Disclosure link, acknowledgment checkbox `#CTF_C_SUBMIT_ACKN_FLG` ("I acknowledge that information provided in the application is correct as per my knowledge."), `Submit Application` `#CTF_C_SUBMIT_SUBMIT_PB` (never pressed), BACK. No SAVE/CONTINUE on this sub-page. Overall tile progress showed 34% complete with required sections outstanding.

## Explicitly not auto-filled (candidate blocks)

Change-of-name flag; attended-UWindsor select; Canadian-citizen/status selects and the citizenship country select (derived-answer candidates only under approved rules; country manual per review fix 2026-12-16); DOB-entry-in-Canada date; ethnicity checkbox grid + specify text; Province/State selects (no CRM source); preferred-phone star (hub, unobserved state); all Agent Information fields (agency catalogue select, agent name/number/email, release consent); programme Priority select; Remove link; institution search criteria fields (Country/State/City/name-contains are search filters, not stored values); secondary-school path (unobserved); payment button; acknowledgment checkbox; BACK/SAVE/CONTINUE/SUBMIT buttons; modal Apply buttons.

## Missing from portal surface

- No previous/former name fields observed (flag only, detail unwalked).
- No passport number/expiry, visa, funding, referee, personal-statement or English-test fields anywhere in the inventoried tiles.
- No employment history section.
- No country-of-birth field (citizenship country only, and only when not a Canadian citizen).

## Mapping risks

- **Modal iframes** (`ptModFrame_<n>`, incrementing ids): PeopleSoft modals for address/phone/email/programme-search/college-search/education-details all render in a same-origin iframe - an engine using top-document queries will miss every one of them; frame-document handling is mandatory.
- **Generic grid ids** (`A_DROPDOWN$0`, `A_EDITBOX$2`, `A_DATE$0`, `A_CHECKBOX$n`): labels live in separate grid rows (no `<label for>`), and the same id pattern repeats across pages with different meanings - config must be page-scoped (`Page=` param) and label-position aware.
- **Postback-on-change**: selects (citizenship Q, country in address modal, admit term) submit immediately; filling a cascade in the wrong order can reset later selects (cf. Manchester title reset issue in Approved Rules).
- **Catalogue-bound fields**: Agency Name (713), institution (PeopleSoft school catalogue, 85 hits for one fragment), Degree disciplines (121), programme search (name-contains + row select) - CRM free text must match catalogue entries or stay manual.
- **Address shape**: Home vs Mailing kinds use the same modal; country-first cascade reveals ADDRESS1/2/21/22 + City + Postal + Province/state. Permanent↔Home / present↔Mailing assignment needs the Approved-Rules address mapping with these ids.
- **Programme selection persists on select** (no SAVE needed from the portal's perspective) - an autofill that clicks a programme row writes to the draft.
