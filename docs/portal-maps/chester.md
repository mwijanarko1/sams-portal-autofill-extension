# University of Chester portal field map (inventory draft)

**Origin:** `https://flow.chester.ac.uk`
**Student login/apply route used:** AIMS Flow entry `/tkflow_U/Flow.aspx?f=appform1I.kdt` → branch "previously registered?" → Login to AIMS → Access existing → application picker → Overview
**Inventory date:** 2026-12-15
**Config:** `config/portals/chester.js` (implemented 2026-12-16, registered in `popup.js` PORTAL_FILES and `config/allowlist.js` portalOrigins; live test pending). Section A/C/E names re-confirmed live 2026-12-16; see the config header for what stays manual and why. Review fixes 2026-12-16: anchored Flow matcher; block-all on the shared pathname (covers unwalked B/F pages); nationality, birth and domicile long selects manual (country of birth is not derived from nationality); whole Section C and E blocks manual including block 1 (two Copy clicks can mix two CRM records, and the derived qualification title asserts a finished award for unfinished study); personal-statement block corrected to the textarea control. Live counts: Section A 9 fillable of 17 visible fields, Sections C/E/D/B/F page 1 all 0 fillable. Full mapping (2026-12-16, later the same day): Section A in full, Section B page 1, and Sections C and E block 1 now fill; see the Full mapping section below. Where earlier text differs, the config and that section win.

## Full mapping (2026-12-16)

Now fills: Section A title, gender, names, previous surname, date of birth (DD/MM/YYYY, format verified live), email (the login page sharing this pathname and email name never fills: a password box on the page blocks the whole page), mobile phone, EU-national and British-or-Irish-citizen derivations from nationality, nationality (demonym list, strict-gated), country of birth (derived from nationality, strict-gated uppercase list) and country of domicile (strict-gated), and passport number. Section B page 1: expected age on enrolment derived from date of birth and preferred intake (blank when the birthday falls in the intake month). Section B pages 2 to 5 (later 2026-12-16): B10 level by exact valueMap, B20 programme exact-only, B30 intake exact-only, B30A finance radios by exact valueMap. See the Section B paragraph below the manual list. Section C block 1: qualification title ("level in subject"), subject, institution and grade, plus start and end dates when the CRM holds full dates (month/year-only CRM education dates stay blank). Section E block 1: organisation, job title and DD/MM/YYYY start and end dates. Blocks 1 fill under record-group guards: a block already holding another record's values stays manual whole, so two Copy clicks cannot mix records.

Stays manual: Home Phone (one CRM phone, mobile only); branch radios, application picker and Previous/Save-Continue navigation; attendance mode selects; Sections C block 2 and E blocks 2 and 3 (the CRM copy holds one record per section); personal statement textarea (applicant-written); job outline textareas (no CRM key); Section F upload and further-copies radio; declaration and submit. Section F beyond page 1 is unreachable without a file upload (the required upload on F20C blocks it).

Section B pages 2 to 5 (mapped 2026-12-16, later, from the fresh live inventory in `.pstack/inventory-ten-chester.md`, which supersedes the unreachable note above): B10 level of study fills only where the CRM level names exactly one of the six portal options (valueMap in the config); a research or postgraduate-certificate level has no exact option and stays blank. B20 programme filling is exact-label only among the 120 programme options, and its options exist only after staff choose a level and press Save/Continue to the next step. B30 intake fills only on an exact match with the derived preferred intake ("Month Year"); the award confirm (derived from the programme choice), Proposed Year/Level of entry (combined entry-point label), transfer-credits select and details, heard-about source and other-text stay manual. B30A finance radios fill only where the CRM funding value names one portal option exactly (Yourself/Self Finance, Government Sponsorship, Education Loan, Scholarship); the scholarship details textarea, the scholarship consent checkbox and the UKVI-requirements radios stay manual. Staff press every Save/Continue themselves; the engine never presses one.

Live verification (2026-12-16, PinchTab sams-inventory, fake in-page values, reloads discarded; no Save/Continue pressed anywhere): Section A in full (including DD/MM/YYYY date of birth), Section B page 1 derived age, Section C block 1 (block 2 untouched), Section E block 1 with DD/MM/YYYY work dates (block 2 untouched), and the login page filling nothing. Real CRM Copy to Chester fill remains for the lead to run.

## Round 2 multi-record (2026-12-18)

Section C block 2 and Section E blocks 2/3 now fill simultaneously from suffixed CRM record keys, superseding the ENGINE-BLOCKER notes in the recheck below. This round's mapping is **inventory-based only**: live sign-in stayed blocked (below), so no Section C/E page was re-walked and the new selectors are unverified-live until sign-in works again.

**Live sign-in this round: BLOCKED (2 submissions maximum, then stopped).** PinchTab `sams-inventory`, headless: the Flow entry and the "previously registered?" branch were reached live, landing on Login to AIMS (`CRM_contact_emailaddress2` + `CRM_contact_nickname` password boxes, `#btn_continue`; no CAPTCHA or MFA prompt shown). Submission 1 went out with the fields unpopulated (the fill API call failed with an auth error before any value was set; values never printed). Submission 2 filled both fields from `.env.local` (`PORTAL_CHESTER_*`, parsed literally; filled state confirmed by field length only) and pressed Save/Continue — still on Login to AIMS, no picker, no error text, no CAPTCHA. No further attempts were made (round maximum reached), no application Save/Continue was pressed anywhere, and nothing was saved. Blocker unchanged from the 2026-12-18 recheck: the Chester test sign-in does not advance; the operator should confirm or reset the Chester test credentials, then re-walk.

Mapping added from the inventoried CRM_* names in the Section C/E tables below (block suffixes 2, and 2/3 for employment):

- **Section C block 2:** `qualificationTitle2` (derived per record from `degree2` + `major2` by the engine suffixed derivations, as block 1), `major2`, `institutionName2`, `grade2`, `startDate2`, `endDate2` on the exact `…2` names (`CRM_py3_pgapplication_py3_qualification2`, `…qualificationsubjects2`, `…qualificationinstitution2`, `…qualificationclassorgrade2`, `…qualificationstartdate2`, `…qualificationenddate2`), with `DD/MM/YYYY` text dates at block-1 parity (month/year-only CRM education dates still stay blank, never an invented day).
- **Section E blocks 2/3:** `cvCurrentEmployer2/3`, `cvCurrentJobTitle2/3`, `cvWorkStartDate2/3`, `cvWorkEndDate2/3` on the `…employmenthistoryorganisationN / jobtitleN / startdateN / enddateN` names, with `DD/MM/YYYY` text dates.

Guards: one `recordGroups` entry per block (Section C blocks 1-2, Section E blocks 1-3), each keyed on that block's suffixed CRM keys, so a block already holding another record's values stays manual whole. The explicit block-2/3 blocks were removed and the block-all input exceptions extended to the suffixed names. The popup stepper is suppressed for Education history and Work experience on this portal by the engine suffixed-section check, so block 1 keeps record 1 in the same Autofill.

Still manual, unchanged: Section C attendance selects in both blocks (no CRM key; the `qualificationfulltimeorparttime` / `qualificationattendance` blocks cover block 2 as well as block 1), Section E job-outline textareas in all three blocks (no CRM description column), Section D personal statement, Section F uploads and further-copies radio, and every Section B/F gate (never clicked). Section C block 2's attendance select and Section E blocks 2/3 have no source beyond the inventoried names above.

Pending after the operator `/build` and a working Chester sign-in: re-walk Sections C and E counting the suffixed controls live, then a real CRM Copy → Chester Autofill on the test draft with a multi-record applicant. Until then the suffixed selectors rest on the 2026-12-15 inventory names alone.

## Full-coverage recheck (2026-12-18)

Operator rule applied: a field the portal asks with a matching pullable CRM/Campora source is mapped; manual only for no source, different semantics, an unsettable control, or Save/Submit. Certainty guards (exact-only programme/intake, strict country lists, record-group guards) and existing-values-win unchanged. Where earlier text above differs, this section and the config win.

**Live re-walk: BLOCKED at sign-in this round.** The Flow entry and the "previously registered?" branch were reached live (PinchTab `sams-inventory`, headless), landing on Login to AIMS. Three sign-in attempts with the test credentials from `.env.local` (`PORTAL_CHESTER_*`, parsed literally, values never printed) — filled fields + Save/Continue, keystroke entry + Save/Continue, focus + Enter — all remained on Login to AIMS with no error text, CAPTCHA or MFA prompt shown. No application page was walked, no application Save/Continue was pressed (login advances only), and nothing was saved. Blocker: the Chester test sign-in no longer advances (expired/rotated credentials or a locked test account cannot be distinguished from here); the operator should confirm or reset the Chester test credentials, then re-walk. No further login attempts were made. Because there is no fresh live evidence, **no selector changed this round**; the 2026-12-16 live-verified mapping stands, re-audited against source pullability below.

Field-by-field source audit (code evidence; reader = `src/crm-reader.js` + `config/crm-source.js`, derivations = engine `DERIVED_KEYS`):

- **Section A — mapped:** title (text), gender (Male/Female valueMap only), first/middle/family names, date of birth (DD/MM/YYYY), email, mobile phone, passport number, EU-national and British-or-Irish derivations (strict from nationality), nationality (demonym list, strict-gated), country of birth (strict, nationality fallback), country of domicile (strict, from residence country). **Manual:** Home Phone (one CRM `phone` must not be asserted as both numbers; mobile only). **Inert mapping:** Previous Surname is mapped to `previousName`, but the reader never emits that key today (no previous-name label in `config/crm-source.js`) — SOURCE-BLOCKER (shared spec: only if the CRM ever shows a previous-name field, add its label first; the Chester override is already in place and harmless while empty).
- **Section B — mapped:** expected age on enrolment (derived; blank when the birthday falls in the intake month), B10 level (exact valueMap + course-level gate), B20 programme (exact label only), B30 intake (exact only), B30A finance radios (exact valueMap). **Manual, no settling source:** award-confirm select (follows the staff programme choice), year/level of entry (combined entry-point labels; options beyond page 1 were not re-inventoried this round), transfer-credits select + details, heard-about source + other-text (the CRM reference source is a different question), scholarship details textarea. **Manual always:** scholarship consent checkbox, UKVI-requirements radios.
- **Section C — block 1 mapped** (qualification title, subject, institution, grade, full dates only) under its record-group guard. **Manual:** attendance mode selects (no CRM key, both blocks). **ENGINE-BLOCKER — block 2:** ~~the engine cannot fill simultaneous record offsets~~ **Superseded by Round 2 (see the Round 2 section above):** block 2 is mapped from suffixed record-2 keys under its own record-group guard, inventory-based (sign-in blocked), pending live re-walk.
- **Section D — manual:** personal statement textarea (applicant-written; no reader source supplies statement text).
- **Section E — block 1 mapped** (organisation, job title, DD/MM/YYYY dates) under its record-group guard. **Manual:** job-outline textareas ×3 (the CRM Work Experience table has no description/responsibilities column — no source). **ENGINE-BLOCKER — blocks 2/3:** ~~same record-offset gap as Section C block 2~~ **Superseded by Round 2 (see above):** blocks 2/3 are mapped from suffixed work-record keys under their own record-group guards, inventory-based (sign-in blocked), pending live re-walk.
- **Section F — uploads inventory only, never attached live:** page 1 file input (`DocumentId`; .doc/.docx/.pdf, max 4mb per the 2026-12-15 inventory) and the further-copies radio stay manual in the config (`input[type='file']` blocked; popup Attach remains the staff-confirmed path). **UNREACHABLE-BLOCKER — Section F beyond page 1:** the required upload gates advance, and Continue was not clicked (operator rule); pages beyond p.1 stay uninventoried unless directly reachable without Continue, which could not be tested while signed out this round. **UNREACHABLE this round — Section B beyond page 1:** sign-in blocker above; the 2026-12-16 inventory/derivation in the Full mapping section stands unverified-live until the next signed-in walk.
- **Newly mapped this round: none; nothing unmapped.** Every reachable asked field with a pullable matching source is already mapped in the config; the gaps are the sign-in blocker, the two ENGINE-BLOCKER record offsets, the inert previous-name source, and the unreachable Section F pages.

Pending after the operator `/build` and a working Chester sign-in: re-walk Sections A–F (counts per page), then a real CRM Copy → Chester Autofill on the test draft.

AIMS (CRM-style) Flow wizard: every step is a `Flow.aspx` node (`uniquenodeident=…&nextnode=…&action=nxt`); navigation is by branch radios (checking a radio advances immediately), `Previous` (`#btn_previous`) and `Save/Continue` (`#btn_continue`, never pressed except the login/picker advances and one blank Continue probe in Section B). Controls use positional ids `input_0`, `input_1`, … per page with stable CRM `name`s (`CRM_contact_*`, `CRM_py3_pgapplication_*`) - map by name, not id. All sections were "Not Started" on the overview.

Generic-engine baseline (2026-12-14, first page A10): blank 11, filled 0, eligible-missed 11 (extension host permission missing; browser inventory unaffected).

## Journey / section shape

| Nav label | Path / route | Status |
|---|---|---|
| Flow entry (bare) | `/tkflow_U/Flow.aspx` | Inventoried - "did not know how to handle the request" system message |
| Entry branch | `Flow.aspx?f=appform1I.kdt` ("previously registered…?") | Inventoried |
| Login to AIMS | branch node | Inventoried (sign-in only) |
| Access/Create choice | branch node | Inventoried |
| Application picker (L20) | combobox page | Inventoried shape (2 existing applications; labels not recorded) |
| Review/Return/Overview choice (L30) | branch node | Inventoried |
| Application Overview | branch node (Section A-F radios + SUBMIT) | Inventoried |
| Section A - Personal Details (A10…) | overview branch_11 | Inventoried |
| Section B - Course Details | overview branch_13 | Inventoried p.1 only; **further pages blocked** - Save/Continue validates required expected-age and stays |
| Section C - Education | overview branch_6 | Inventoried |
| Section D - Personal Statement (D10) | overview branch_17 | Inventoried |
| Section E - Employment | overview branch_15 → E10 branch → form | Inventoried |
| Section F - Document Upload (F20C…) | overview branch_20 | Inventoried p.1 only; **further upload pages blocked** - first page requires a file upload to advance (none uploaded) |
| SUBMIT Application | overview branch_105 | Inventoried shape - lands on "Application incomplete!" (no submit reachable until all sections complete; nothing pressed) |

## Entry flow pages

| Page | Controls | Notes |
|---|---|---|
| Previously registered? | radios `name=decision`: `#branch_1803` Yes / `#branch_1920` No | Yes → Login to AIMS |
| Login to AIMS | `#input_0` (name `CRM_contact_emailaddress2`, label "L10 Please enter your Email Address", email), `#input_1` (name `CRM_contact_nickname`, Password), `#btn_continue` Save/Continue | Login only, never mapped |
| Access/Create | `#branch_362` Access an existing application / `#branch_1882` Create a new application | |
| Application picker (L20) | `select#input_0` (3 options incl. blank; 2 applications exist) + paired textbox, both pre-selected on first application | Option labels are timestamped application references - not recorded |
| Review/Return/Overview (L30) | `#branch_49` Review all saved answers / `#branch_274` Return to latest section / `#branch_1901` Application Form Overview | |
| Overview | `#branch_11` A / `#branch_13` B / `#branch_6` C / `#branch_17` D / `#branch_15` E / `#branch_20` F / `#branch_105` SUBMIT Application; heading "Application Overview … Application Status: Not yet submitted"; Previous button only | Selecting SUBMIT never advances to a real submit while incomplete |

Hidden plumbing on branch pages: `nextnode`, `choice`, `uniquenodeident`, `_backflag` - ignore.

## Section A - Personal Details (A10 Applicant Name + Applicant Personal Details)

Prefilled by account (values not recorded): First Name, Surname, Date of Birth, E-mail Address (4 text). Required = native `required` attr (most selects/texts; First Name notably not marked required in DOM).

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#input_0` (name `CRM_contact_salutation`) | Title (Mr/Mrs/Miss/Ms/Dr etc) | text, placeholder `Please enter a value` | Yes | `title` | Free text, not a select |
| `#input_1` (name `CRM_contact_gendercode`) | Gender | select (8: "", Female, Male, Non-Binary, Not Specified, Other, Prefer not to say, Transgender) | Yes | `gender` | Contains Male/Female |
| `#input_2` (name `CRM_contact_firstname`) | First Name | text | No (DOM) | `givenName` | Prefilled |
| `#input_3` (name `CRM_contact_middlename`) | Other Forename(s) | text | No | `middleName` | |
| `#input_4` (name `CRM_contact_lastname`) | Surname | text | Yes | `familyName` | Prefilled |
| `#input_5` (name `CRM_contact_py3_previoussurname`) | Previous Surname | text | No | `previousName` | |
| `#input_6` (name `CRM_contact_birthdate`) | Date of Birth | text (single line, no placeholder) | No (DOM) | `dateOfBirth` | **Not split**; text format not recorded (value withheld) |
| `#input_7` (name `CRM_contact_emailaddress2`) | E-mail Address | email | Yes | `email` | Prefilled |
| `#input_8` (name `CRM_contact_telephone2`) | Home Phone | text | Yes | `phone`? | Both phones required - mapping choice risk (see Risks) |
| `#input_9` (name `CRM_contact_mobilephone`) | Mobile Phone | text | Yes | `phone` | |
| `#input_10_option1/_option2` (name `CRM_py3_pgapplication_py3_ukcitizen`) | No / Yes - "Are you a British Citizen or Republic of Ireland…" (group) | radio | Yes (group) | derived from `nationality` (British/Irish) | Application answer; approved-rule style derivation candidate |
| `#input_11` (name `CRM_contact_py3_euresident`) | Are you a EU national? | select (3: "", No, Yes) | Yes | derived from `nationality` (EU member states) | |
| `#input_12` (name `nationality1`) | Nationality | select (259 incl. blank; demonyms: "", Afghan, Albanian, Alderney, Algerian, American Samoan, Andorran, Angolan…) | Yes | `nationality` | **Demonym list**: contains `British` (and e.g. `Welsh`); no `United Kingdom` label observed - matching must map country→demonym |
| `#input_13` (name `CRM_py3_pgapplication_py3_nid1`) | Country of Birth | select (240 incl. blank; UPPERCASE country names: "", AFGHANISTAN, ALBANIA…) | Yes | `countryOfBirth` | Contains `UNITED KINGDOM` label (probe); case differs from CRM values |
| `#input_14` (name `CRM_py3_pgapplication_py3_countryofdomicile`) | Country of Domicile | select (240, same uppercase list) | Yes | `countryOfResidence`? | Domicile ≈ residence; unverified |
| `#input_15` (name `CRM_py3_pgapplication_py3_idrc`) | Please enter your passport number | text | No | `passportNumber` | |

## Section B - Course Details (p.1)

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#input_0` (name `CRM_py3_pgapplication_py3_agoe`) | Please enter your expected age on enrolment | text | Yes | - (no CRM key; derivable from `dateOfBirth` only by calculation - not a copied key) | Save/Continue on blank → "Please enter a value", page stays: **rest of Section B blocked** (course/programme pages beyond this are unobserved) |

## Section C - Education (Applicant Education History 1 & 2)

One page, two qualification blocks; block 1 required, block 2 optional. All dates are single text inputs with no placeholder (format unverified).

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#input_1` (`…py3_qualification1`) | Applicant's Most Recent, highest Qualification | text | Yes | `qualificationTitle` | |
| `#input_2` (`…py3_qualificationsubjects1`) | Subject Studied | text | Yes | `major` | |
| `#input_3` (`…py3_qualificationinstitution1`) | Name of Institution | text | Yes | `institutionName` | No institution country field on this page |
| `#input_4` (`…py3_qualificationclassorgrade1`) | Class or Grade | text | Yes | `grade` | |
| `#input_5` (`…py3_qualificationfulltimeorparttime1`) | Attendance | select (3: "", Full Time, Part Time) | Yes | `degree`? no - study mode; leave manual | |
| `#input_6` (`…py3_qualificationstartdate1`) | Qualification Start Date 1 | text | No | `startDate` | Text date, format unverified |
| `#input_7` (`…py3_qualificationenddate1`) | Qualification End Date 1 | text | No | `endDate` | |
| `#input_8`-`#input_14` (`…2` suffixes) | Qualification / Subject Studied / Name of Institution / Class or Grade / Attendance (select 3) / Start Date / End Date | text×6 + select | No (block 2) | same keys as block 1 (second record) | CRM copy holds one education record - block 2 mapping is a product decision |

## Section D - Personal Statement (D10)

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#input_0` (name `CRM_py3_pgapplication_py3_personalstatement`) | Please complete a personal statement… (minimum 500 words…) | textarea | Yes | - | Manual only |

## Section E - Employment (E10 branch + form)

E10: "Do you have work experience?" radios `#branch_4` Yes / `#branch_241` No (`name=decision`). Yes → one form page with three employer blocks (block 1 "Most Recent Employer", blocks 2-3 previous employers); only Organisation1 is required. No → skips the form (branch target not followed; nothing saved either way).

| Control (×3 blocks, suffix 1/2/3) | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#input_0/5/10` (`…employmenthistoryorganisationN`) | Employment History OrganisationN | text | Yes (block 1 only) | `cvCurrentEmployer` | Hint text: enter "N/A" if not applicable |
| `#input_1/6/11` (`…employmenthistoryjobtitleN`) | Employment History Job TitleN | text | No | `cvCurrentJobTitle` | |
| `#input_2/7/12` (`…employmenthistorydescriptionN`) | Employment History Job Outline N | textarea | No | - (responsibilities; no CRM key) | |
| `#input_3/8/13` (`…employmenthistorystartdateN`) | Employment History Start DateN | text | No | `cvWorkStartDate` | Text date, format unverified |
| `#input_4/9/14` (`…employmenthistoryenddateN`) | Employment History End DateN | text | No | `cvWorkEndDate` | |

## Section F - Document Upload (F20C, p.1)

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#input_1` (name `DocumentId`) | Select a document to upload. Please note that the maximum file upload size is 4mb | file | Yes | - | Manual upload; page: "Transcripts/Certifications Documentation Upload" (.doc/.docx/.pdf) |
| `#input_2_option1/_option2` (name `additionaltranscript`) | Yes / No - upload this document then move to the next section ("further copies…?") | radio | No | - | Further F pages (other document types) unreachable without uploading - **blocked beyond p.1** |

## SUBMIT branch - shape only

Selecting `#branch_105` SUBMIT Application on the overview lands on "Application incomplete!" - "Sorry, you must complete ALL sections of the application before you can submit." Buttons: Previous, Save/Continue (return to overview). No declaration or submit control exists on this page; the genuine submit step is unreachable until every section is complete. Nothing submitted.

## Explicitly not auto-filled (candidate blocks)

Expected-age (Section B p.1) and all unobserved Section B pages; Nationality, Country of Birth and Country of Domicile selects (review fix 2026-12-16, country of birth not derived from nationality); Attendance selects; Section C block 1 and Section E block 1 (review fix 2026-12-16: two Copy clicks can mix two CRM records in a block, and the derived qualification title asserts completion for unfinished study); both phones ambiguity (see Risks - one of Home/Mobile must stay manual or a rule must pick); UK-citizen/EU-national answers unless an approved derivation is adopted; personal statement textarea; job-outline textareas; employment/education blocks 2-3 (second/third CRM records are not copied); document upload + further-copies radio; application picker; all branch radios; Previous/SaveContinue buttons.

## Missing from portal surface

- No address fields anywhere in Sections A-F as inventoried (no street/city/postcode/country-of-residence address block - Country of Domicile select only).
- No referee fields, no English-test fields, no funding select observed (Section B beyond p.1 is blocked, so course/funding controls may live there).
- No marital-status field.

## Mapping risks

- **Positional ids**: `input_N` ids are per-page positions; the stable mapping surface is the `name` attribute (CRM field names). Config must key on name.
- **Sequential validation gates**: Section B blocks on required expected-age (blank Continue fails), Section F blocks on required file - later pages in both sections are unmapped until a draft with data exists.
- **Date shapes**: DOB, education and employment dates are all single text inputs (formats unverified - values withheld); no split-date selects on this portal.
- **Nationality is a demonym list** (British/Welsh…) while birth/domicile are UPPERCASE country lists containing UNITED KINGDOM - three different vocabularies for country-ish keys.
- **Two required phone fields** (Home + Mobile) but one CRM `phone` key.
- **Branch-radio navigation**: checking radios navigates instantly (and the check action itself errors post-navigation); an autofill config must never check branch/`decision` radios.
