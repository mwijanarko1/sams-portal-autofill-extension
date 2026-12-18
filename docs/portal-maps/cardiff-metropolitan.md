# Cardiff Metropolitan University portal field map (inventory draft)

**Origin:** `https://cis.cardiffmet.ac.uk/IOOA`
**Student login/apply route used:** `/IOOA/Account/Login` → "I am an applicant" → `/IOOA/Account/UserLogin?userType=Applicant` → `/IOOA/` (Applications) → New Application → `/IOOA/Application/Create`
**Inventory date:** 2026-12-15
**Config:** `config/portals/cardiff-metropolitan.js` (implemented 2026-12-15, live test pending; registered in `popup.js` PORTAL_FILES and `config/allowlist.js` portalOrigins)

## Full mapping (2026-12-16, later)

This section supersedes the Mapped/UNVERIFIED-FORMAT markers below. Fills: LEVEL OF ENTRY (valueMap), COURSE (exact-only), TITLE, GENDER, names, DATE OF BIRTH in the live-verified D/M/YYYY text shape, NATIONALITY and COUNTRY OF DOMICILE (strict-gated; domicile's long United Kingdom label named in valueMaps), PASSPORT NUMBER, ISSUE DATE and EXPIRY DATE (all three blocked whole together when any already holds a different record's value; dates in D/M/YYYY — live probe 2026-12-18 below), both address blocks across free lines 1-4 (permanent street/city/postcode/country and correspondence street/city/postcode/country; line 5 and the correspondence telephone manual), permanent TELEPHONE and MOBILE, EMAIL, the obtained-qualifications grid only when the CRM end date is definitely past and the pending grid only at month precision when it is not (subject, derived title, institution, grade and results date in the obtained grid; title, institution and results date in the pending grid; both grids under record guards; round 2 (2026-12-18) adds suffixed rows 1–4 in both qualification grids plus the English, work and previous-UK-studies grids — record 2 fills row 1, record 3 row 2, record 4 row 3, record 5 row 4 — addressed by MVC `name` selectors, each row under its own record guard and conflict gate where row 0 has one; rows 5+ stay blocked), TYPE OF TEST, DATE OF TEST and RESULT as one conflict-gated group, work EMPLOYER FROM TO under a record guard, tuition payer radios by valueMap, ETHNICITY exact-only, the derived UK-refusal radio, and previous-UK-study Yes only from a structured UK destination with its course/institution/visa-type row under the same gate. D/M/YYYY was verified live on DATE OF BIRTH, both RESULTS DATEs, DATE OF TEST and work FROM/TO. Manual: INTAKE (combined entry/mode/term label; CRM month/year cannot choose Year 1/2/3 or Full Time/Sandwich), alternate course, same-as checkbox (staff choice; the correspondence block is hidden while ticked — re-verified 2026-12-18, so correspondence line 1 fills only while unticked, as mapped), agent fields, sponsor name, disability, criminal convictions, religion, previous-studies LEVEL and START/END (no CRM source: the Previous Study Abroad record carries institution/subject/country+visa only), refusal details and the other-country refusal grid (ENGINE-BLOCKER: no UK/non-UK gate condition exists for text boxes, so a refusal reason/country cannot be routed to the right grid without risking a wrong-grid fill), overstay (no source), DOCUMENT TYPE, declaration, Save/Submit and every upload; grid rows beyond row 4 (the reader copies at most five records). Upload groups inventoried live 2026-12-18: passport (`passportUpload`), edu (pending transcript; obtained certificate + affidavit), eng_test (English certificate), cv (`cvUpload`), additional (statement, attestation, scholarship letter, additional-document file), reference (`referenceUploads[0]`), visa_history (previous-study visa copy), visa_refusal (refusal notice, other-country refusal note). English has a single RESULT box only — no sub-score controls exist to map (overall score mapped).

Single MVC form (`intApp.*` names, ASP.NET verification token) presenting a 9-step wizard whose panels are **all in the DOM at once** (later panels hidden, navigated by JS `Next >` / `< Previous` links with empty hrefs - nothing was pressed; Save/Submit never pressed). Steps: Course Details → Personal Details → Contact Details → Qualifications → Experience → Important Information → Previous Studies → Additional Documents → Declaration and Submission. Grid blocks (qualifications, work, previous studies…) are column-header grids with `Add Row`; only row `[0]` exists initially. Required is marked `*` in label text (no native `required` attrs observed). Upload limit note at top of form: max 10MB, types .pdf/.doc/.docx/.jpg/.jpeg/.png/.ppt/.gif.

Generic-engine baseline (2026-12-14): signed-in Y, form N (course choice only, Next not pressed), blank/filled/missed n/a; Blocked - needs-data-to-reach-form. This inventory reached every panel in the DOM without pressing Next or Save.

## Journey / section shape

| Nav label | Path / route | Status |
|---|---|---|
| Login | `/IOOA/Account/Login` → `/IOOA/Account/UserLogin?userType=Applicant` | Inventoried (chooser + sign-in only) |
| Applications home | `/IOOA/` | Inventoried (empty list; columns LAST UPDATED / STATUS / APPLICANT ID / PROGRAMME TITLE; New Application link) |
| Course Details | `/IOOA/Application/Create` (panel 1) | Inventoried |
| Personal Details | panel 2 (hidden in DOM) | Inventoried |
| Contact Details | panel 3 | Inventoried |
| Qualifications | panel 4 | Inventoried |
| Experience | panel 5 | Inventoried |
| Important Information | panel 6 | Inventoried |
| Previous Studies | panel 7 | Inventoried |
| Additional Documents | panel 8 | Inventoried |
| Declaration and Submission | panel 9 | Inventoried shape only (declaration checkbox + Submit; not pressed) |

## Course Details (panel 1, visible)

Cascade LEVEL OF ENTRY → COURSE → INTAKE/YEAR OF ENTRY. Selecting LOE = Bachelors (reveal-only, unsaved) populated COURSE with 121 options (first: BA (Hons) Accounting…); selecting that programme (reveal-only, unsaved) populated INTAKE with 5 options: "", Year 1 Full Time September 2027, Year 1 Sandwich September 2027, Year 2 Full Time September 2027, Year 3 Full Time September 2027. Before selection COURSE and INTAKE held 0 options.

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#ddlLOE` (name `intApp.loeId`) | LEVEL OF ENTRY * | select (7: "", Foundation, Bachelors, Masters, Research, Exchange Courses - Global Engagement, PGCE - Post Graduate Certificate of Education) | Yes | `preferredLevel` | Reveals COURSE - Mapped (config implemented 2026-12-15, live test pending). |
| `#ddlProg` (name `intApp.aosCode`) | COURSE * | select (0 until LOE chosen; 121 for Bachelors) | Yes | `preferredCourse` | Reveals INTAKE - Mapped (config implemented 2026-12-15, live test pending). |
| `#ddlIntake` (name `intApp.intake`) | INTAKE / YEAR OF ENTRY | select (0 until COURSE chosen; 5 for the test programme, above) | No `*` seen | `preferredStartYear`/`preferredStartMonth` (combined entry-point+term label) | |
| `#ddlAltLOE` (name `intApp.altLOEId`) | LEVEL OF ENTRY (Alternate Course) | select (7, same list) | No | - (second choice) | Alternate Course block |
| `#ddlAltProg` (name `intApp.altAosCode`) | COURSE (Alternate Course) | select (0 until alt LOE chosen) | No | - (second choice) | No alternate intake select exists |

Buttons: `Save` `#btnSave`/`#btnSave2` (name `Command`), hidden Submit `#btnSubmit`/`#btnSubmit2` (Declaration panel submit), JS `Next >` links per panel.

## Personal Details (panel 2)

Prefilled by account (values not recorded): FIRST NAME, LAST NAME, EMAIL ADDRESS (in Contact panel below). All dates are single text inputs (no placeholder/format shown).

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#intApp_title` (name `intApp.title`) | TITLE * | select (17: - - Please select - -, Mr, Mrs, Miss, Ms, Doctor, Professor, Reverend, Sir, Earl, Frau, Herr, HRH, Lady, Sheikh, Mx, Lord) | Yes | `title` | - Mapped (config implemented 2026-12-15, live test pending). |
| `#intApp_gender` (name `intApp.gender`) | GENDER | select (3: - - Please select - -, Female, Male) | not marked | `gender` | No Other/Prefer-not-to-say option - Mapped (config implemented 2026-12-15, live test pending). |
| `#intApp_dob` (name `intApp.dob`) | DATE OF BIRTH | text | not marked | `dateOfBirth` | Single text, not split |
| `#intApp_forename` | FIRST NAME | text | not marked | `givenName` | Prefilled - Mapped (config implemented 2026-12-15, live test pending). |
| `#intApp_surname` | LAST NAME | text | not marked | `familyName` | Prefilled - Mapped (config implemented 2026-12-15, live test pending). |
| `#intApp_nationalityId` | NATIONALITY | select (229; first 8: - - Please select - -, Afghanistan, Albania, Algeria, American Samoa, Andorra, Angola, Anguilla) | not marked | `nationality` | Contains exact `United Kingdom` and a British… label (probes) - Mapped (config implemented 2026-12-15, live test pending). |
| `#intApp_domicileId` | COUNTRY OF DOMICILE | select (263; first 8: - - Please select - -, Afghanistan, Africa, not otherwise specified, Aland Islands {Ahvenamaa}, Albania, Algeria, American Samoa, Andorra) | not marked | `countryOfResidence`? | No exact `United Kingdom` label (probe false); British… labels present - Mapped (config implemented 2026-12-15, live test pending). |
| `#txtPassportNo` (name `intApp.passportNo`) | PASSPORT NUMBER | text | not marked | `passportNumber` | - Mapped (config implemented 2026-12-15, live test pending). |
| `#intApp_issueDt` | PASSPORT ISSUE DATE | text (readonly datepicker) | not marked | `passportIssueDate` | Mapped 2026-12-18 (D/M/YYYY, see Full mapping) |
| `#intApp_expiryDt` | PASSPORT EXPIRY DATE | text (readonly datepicker) | not marked | `passportExpiryDate` | Mapped 2026-12-18 (D/M/YYYY, see Full mapping) |
| `#passportUpload` | COPY OF PASSPORT * | file | Yes | - | Manual upload |

## Contact Details (panel 3)

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#cbCorrSame` (name `intApp.permCorrSame`) | Correspondence Address same as Permanent Address | checkbox | No | derived same-address answer (Approved Rules style) | Unticked; correspondence block below is separate DOM |
| `#intApp_addresses_0__line1`…`line5` (names `intApp.addresses[0].line1…5`) | PERMANENT ADDRESS * (group; lines individually unlabelled) | text ×5 | Yes (group) | `location` split across lines + `city`? | **No structured city/postcode/country fields exist** - five free-text lines only - Mapped (line 1 only; config implemented 2026-12-15, live test pending). |
| `#intApp_addresses_0__telNo` | TELEPHONE NUMBER * | text | Yes | `phone`? | Permanent-address phone - Mapped (config implemented 2026-12-15, live test pending). |
| `#intApp_addresses_1__line1`…`line5` | CORRESPONDENCE ADDRESS * (group) | text ×5 | Yes (group) | `permanentAddress`-side keys if reversed - verify | Second address block - Mapped (line 1 only; config implemented 2026-12-15, live test pending). |
| `#intApp_addresses_1__telNo` | TELEPHONE NUMBER * | text | Yes | `phone`? | |
| `#intApp_personalEmail` | EMAIL ADDRESS | email | not marked | `email` | Prefilled - Mapped (config implemented 2026-12-15, live test pending). |
| `#intApp_mobileNo` | MOBILE NUMBER | text | not marked | `phone` | - Mapped (config implemented 2026-12-15, live test pending). |
| `#intApp_agencyDetails` | AGENT | text | not marked | - (agent name; leave manual) | |
| `#intApp_agentEmail` | AGENT'S EMAIL ADDRESS | email | not marked | - (agent email; never applicant email) | |

## Qualifications (panel 4)

Three grids, each one row + Add Row. Column headers are the labels. **Round-2 row counters (live re-verified 2026-12-18 on the test draft):** the draft already carries server rows 0–1 in the obtained, English and work grids (ids `intApp_<grid>_<n>__<field>`, double underscore); clicking a grid's Add Row appends the next counter (obtained → `_2_`, pending → `_1_`, English/work likewise) but JS-added rows use **single-underscore ids for most fields** (`intApp_pendQuals_1_title`, `intApp_engQuals_2_testType`, `intApp_workExps_3_employer`) and the JS obtained template even misspells one id (`intApp_qualsObtain**eds**_2_instName`) — while every row's `name` stays the stable MVC form `intApp.<grid>[<n>].<field>`. Suffixed mappings therefore target the `name` selectors, which match server and JS rows alike. Previous-studies and other-country-refusal Add Rows verified the same way (rows 0–1).

Pending qualifications (header: TITLE OF QUALIFICATION | RESULTS DATE | INSTITUTION NAME | TRANSCRIPT):

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#intApp_pendQuals_0__title` | TITLE OF QUALIFICATION | text | not marked | `qualificationTitle` | |
| `#intApp_pendQuals_0__resultDt` | RESULTS DATE | text | not marked | `endDate`? | |
| `#intApp_pendQuals_0__instName` | INSTITUTION NAME | text | not marked | `institutionName` | |
| `#intApp_pendQuals_0__certFile` | TRANSCRIPT | file | No | - | Manual upload |

Obtained qualifications (header: SUBJECT | TITLE OF QUALIFICATION | INSTITUTION NAME | RESULTS DATE | MARK / GRADE | CERTIFICATE / TRANSCRIPT AFFIDAVIT):

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#intApp_qualsObtained_0__subject` | SUBJECT | text | not marked | `major` | - Mapped (config implemented 2026-12-15, live test pending). |
| `#intApp_qualsObtained_0__title` | TITLE OF QUALIFICATION | text | not marked | `qualificationTitle` | - Mapped (config implemented 2026-12-15, live test pending). |
| `#intApp_qualsObtained_0__instName` | INSTITUTION NAME | text | not marked | `institutionName` | - Mapped (config implemented 2026-12-15, live test pending). |
| `#intApp_qualsObtained_0__resultDt` | RESULTS DATE | text | not marked | `endDate` / `qualificationAwardDate` | |
| `#intApp_qualsObtained_0__grade` | MARK / GRADE | text | not marked | `grade` | - Mapped (config implemented 2026-12-15, live test pending). |
| `#intApp_qualsObtained_0__certFile` + `__affFile` | CERTIFICATE / TRANSCRIPT AFFIDAVIT | file ×2 | No | - | Two file inputs under one header |

English qualifications (header: TYPE OF TEST | DATE OF TEST | RESULT | CERTIFICATE | PENDING?):

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#intApp_engQuals_0__testType` | TYPE OF TEST | text (not a select) | not marked | `englishTestName` | Free text - Mapped (config implemented 2026-12-15, live test pending). |
| `#intApp_engQuals_0__testDt` | DATE OF TEST | text | not marked | `testDate` | |
| `#intApp_engQuals_0__result` | RESULT | text | not marked | `overallScore` | No sub-score fields - Mapped (config implemented 2026-12-15, live test pending). |
| `#intApp_engQuals_0__certFile` | CERTIFICATE | file | No | - | |
| `#intApp_engQuals_0__pending` | PENDING? | checkbox | No | - | |

## Experience (panel 5)

Work grid (header: EMPLOYER | JOB DESCRIPTION | FROM | TO), then Statements uploads.

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#intApp_workExps_0__employer` | EMPLOYER | text | not marked | `cvCurrentEmployer` | - Mapped (config implemented 2026-12-15, live test pending). |
| `#intApp_workExps_0__jobDesc` | JOB DESCRIPTION | text | not marked | - (responsibilities; no CRM key) | |
| `#intApp_workExps_0__empFromDt` | FROM | text | not marked | `cvWorkStartDate` | |
| `#intApp_workExps_0__empToDt` | TO | text | not marked | `cvWorkEndDate` | |
| `#cvUpload` | CV | file | No | - | Manual upload |
| `#statementUpload` | PERSONAL STATEMENT * | file | Yes | - | File upload, not a textarea |
| `#attestationUpload` | LETTER OF ATTESTATION | file | No | - | |
| `#referenceUploads_0_` (name `referenceUploads[0]`) | REFERENCE(S) (+ Add Reference) | file | No | - | |

## Important Information (panel 6)

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#sponsorType1` (name `intApp.sponsorTypeId`) | Self Funded / Family (group: WHO WILL PAY YOUR TUITION FEES?) | radio | not marked | `funding` (coarse: self/family) | Two-option group with next row - Mapped (config implemented 2026-12-15, live test pending). |
| `#sponsorType2` | Scholarship / Sponsorship | radio | not marked | `funding` (coarse) | - Mapped (config implemented 2026-12-15, live test pending). |
| `#intApp_sponsor` | SPONSOR NAME * | text | Yes | - | Visible in DOM regardless of radio (conditional not verified) |
| `#scholLetterUpload` | SCHOLARSHIP LETTER | file | No | - | |
| `#intApp_disabilityYn` (name `intApp.disabilityYn`) | DO YOU HAVE A DISABILITY, IMPAIRMENT, SPECIFIC LEARNING DIFFICULTY (DYSLEXIA, ETC.), AUTISM SPECTRUM CONDITION, MENTAL HEALTH ISSUE OR MEDICAL CONDITION? | radio ×2 (Yes/No) | not marked | - | Sensitive; manual |
| `#intApp_disabilityId` | DISABILITY DETAILS | select (10: - - Please select - -, You Have Two Or More Impairments And/or Disabling Medical Conditions, You have a specific learning difficulty such as dyslexia, dyspraxia or AD(H)D, You have a social/communication impairment such as Asperger's syndrome/other autistic spectrum disorder, You have a long standing illness or health condition such as cancer, HIV, diabetes, chronic heart disease, or epilepsy, You have a mental health condition, such as depression, schizophrenia or anxiety disorder, You have physical impairment or mobility issues, such as difficulty using your arms or using a wheelchair or crutches, You are deaf or have a serious hearing impairment, You are blind or have a serious visual impairment uncorrected by glasses, You have a disability, impairment or medical condition that is not listed above) | not marked | - | |
| `#intApp_disabilityDetails` | FURTHER INFO | text | not marked | - | |
| `#intApp_crimConvYn` | CRIMINAL CONVICTIONS? | radio ×2 | not marked | - | Sensitive; manual |
| `#intApp_ethnicityId` | ETHNICITY | select (36; first 8: - - Please select - -, White, [Removed 2019/20]: White - Irish, [Removed 2019/20]: White - English, Welsh, Scottish, Northern Irish, British, White - Scottish, Irish Traveller, Gypsy or Traveller, White - Other British) | not marked | `ethnicity` | UCAS-style list incl. removed 2019/20 codes; British-labelled options present - Mapped (config implemented 2026-12-15, live test pending). |
| `#intApp_religBlfId` | RELIGION / BELIEFS | select (19: - - Please select - -, No religion, Buddhist, Christian, Christian - Church of Scotland, Christian - Roman Catholic, Christian - Presbyterian Church in Ireland, Christian - Church of Ireland, Christian - Methodist Church in Ireland, Christian - Other denomination, Hindu, Jewish, Muslim, Sikh, Spiritual, Pagan, Any other religion or belief, Information refused, Not known) | not marked | - (no CRM key) | |

## Previous Studies (panel 7)

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#intApp_ukStudiedYn` | HAVE YOU EVER PREVIOUSLY STUDIED IN THE UK? | radio ×2 | not marked | - | Grid below presumably conditional |
| `#intApp_prevUKStudies_0__courseTitle` | COURSE TITLE (header: COURSE TITLE | LEVEL | INSTITUTION | START | END | UK VISA TYPE | COPY OF VISA) | text | not marked | `previousSubject`? | |
| `#intApp_prevUKStudies_0__studyLevel` | LEVEL | text | not marked | - | |
| `#intApp_prevUKStudies_0__instName` | INSTITUTION | text | not marked | `previousInstitution` | |
| `#intApp_prevUKStudies_0__startDt` / `__endDt` | START / END | text | not marked | - (previous-study dates; no direct key) | |
| `#intApp_prevUKStudies_0__visaType` | UK VISA TYPE | text | not marked | `previousStudyVisaType`? | Free text |
| `#intApp_prevUKStudies_0__visaFile` | COPY OF VISA | file | No | - | |
| `#intApp_visaRefusedYn` | HAVE YOU EVER HAD A UK VISA APPLICATION REFUSED? | radio ×2 | not marked | `hasVisaRefusal` + Approved-Rules UK-refusal derivation | - Mapped (config implemented 2026-12-15, live test pending). |
| `#intApp_refuseRsn` | REFUSAL DETAILS * | text | Yes | `refusalReason` | |
| `#refNoticeUpload` | COPY OF NOTICE | file | No | - | |
| `#intApp_visaRefusedOtherYn` | HAVE YOU EVER HAD A VISA REFUSED FOR ANOTHER COUNTRY? | radio ×2 | not marked | - | |
| `#intApp_visaRefusals_0__country` | COUNTRY (header: COUNTRY | REFUSAL DETAILS | COPY OF NOTE) | text | not marked | `visaRefusalCountry` | |
| `#intApp_visaRefusals_0__refuseRsn` | REFUSAL DETAILS | text | not marked | `refusalReason` | |
| `#intApp_visaRefusals_0__refusalFile` | COPY OF NOTE | file | No | - | |
| `#intApp_overstayVISAYn` | HAVE YOU EVER OVERSTAYED THE TIME GRANTED ON YOUR UK VISA? | radio ×2 | not marked | - | |
| `#intApp_overstayRsn` | OVERSTAY DETAILS | text | not marked | - | |

## Additional Documents (panel 8)

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#ddlDocType` (name `uploadedDocs[0].docTypeId`) | DOCUMENT TYPE | select (0 options observed - populates server-side/by script; unverified) | not marked | - | |
| `#fuDocType` (name `uploadedDocs[0].docFile`) | DOCUMENT (+ Add File) | file | No | - | |

## Declaration and Submission (panel 9) - shape only

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#agreeTerms` | By ticking this box, I confirm that the information given on this form is true, complete and accurate and no information requested or other information has been omitted. I understand that this application or any subsequent university place offered may be withdrawn by Cardi… (truncated in capture) | checkbox | - | - | Declaration; never tick |
| `#btnSubmit` / `#btnSubmit2` (name `Command`) | Submit (text not exposed; panel submit buttons) | submit | - | - | Not pressed |

## Explicitly not auto-filled (candidate blocks)

Alternate-course LOE/COURSE; AGENT name/email; disabilityYn/Id/Details; CRIMINAL CONVICTIONS; religion; sponsor name + scholarship letter; previous-UK-studies grid (pending product decision); refusal details free text + notice upload (country/reason have CRM hints but stay evidence-manual); overstay radio/details; all file uploads (passport, transcripts, certificates, CV, statement, attestation, references, visa copies, additional documents); declaration checkbox; Save/Next/Submit buttons; hidden plumbing (verification token, hidDel* ids, applicant/qual/work row ids).

## Missing from portal surface

- No structured city/postcode/country in either address block (5 free-text lines + telephone only).
- No middle-name field; no previous-name field.
- No email-confirmation field.
- No English-test sub-scores (single RESULT text per test).

## Mapping risks

- **Single-page wizard DOM**: all panels ship together; an autofill engine must scope by panel/step or it will fill hidden panels' controls too. Several `name`s repeat per panel (`Command` buttons, two TELEPHONE NUMBER fields).
- **Text dates everywhere**: DOB, passport issue/expiry, results dates, test date, work FROM/TO - all single text inputs with no format hint observed; formats unverified (values withheld).
- **Cascade**: LOE→COURSE (121 opts for Bachelors)→INTAKE; alternate course has LOE+COURSE only. Course/intake vocabularies will differ per LOE.
- **Address shape**: permanent + correspondence 5-line blocks with a same-as checkbox, no city/postcode/country split - the Manchester/Greenwich address rules don't transfer directly.
- **Gender select has only Female/Male** (+placeholder): CRM `gender` values outside those two cannot be represented.
- **Grid row-0 only**: qualifications/work/previous-studies/refusals/documents grids expose labels only via column headers; Add Row creates further rows config must handle or block.

## Config implementation (2026-12-15)

Config created: `config/portals/cardiff-metropolitan.js`, registered in `popup.js` PORTAL_FILES and `config/allowlist.js` portalOrigins. Live test pending (build with `/build`, load `dist/chrome`, run Copy/Autofill on a live application, never press Save/Next/Submit). Mapped rows above carry the marker "Mapped (config implemented 2026-12-15, live test pending)".

- **Mapped (23 CRM keys / 25 controls via stable `#intApp_*` / `#ddl*` selectors):** LEVEL OF ENTRY (`preferredLevel`), COURSE (`preferredCourse`; `revealingKeys` rescan covers the LOE -> COURSE cascade repopulation), TITLE, GENDER, FIRST/LAST NAME, NATIONALITY, COUNTRY OF DOMICILE (`currentDomicile` - the list has no exact United Kingdom label, so a UK residence stays blank under the engine country guard rather than taking a British-labelled other option), PASSPORT NUMBER, address line 1 of each block (PERMANENT block <- CRM permanent street; CORRESPONDENCE block <- CRM present street), TELEPHONE (permanent block) + MOBILE NUMBER (`phone`, engine multi-fill), EMAIL ADDRESS, obtained-qualifications row 0 (SUBJECT `major`, TITLE OF QUALIFICATION `qualificationTitle` derived, INSTITUTION NAME, MARK/GRADE), English test TYPE OF TEST + RESULT (no sub-scores exist), work EMPLOYER, the tuition-fee payer radios (`funding`, pinned by `valueMaps` to Self Funded / Family for CRM self-funded values and Scholarship / Sponsorship for scholarship; all other CRM funding values stay blank), ETHNICITY, and the UK visa-refusal radio (derived `ukVisaRefusal` per Approved Rules). `phoneKeepsDialPrefix: true` (no dial-code control).
- **UNVERIFIED-FORMAT (blocked, manual):** every single-text date control - DATE OF BIRTH, PASSPORT ISSUE/EXPIRY DATE, both RESULTS DATEs, DATE OF TEST, work FROM/TO, previous-studies START/END. The inventory observed no placeholder or format hint, so no format is assumed and no parser invented; verify the accepted format on a live form (each value typed by hand, never saved) before mapping any of them.
- **Blocked/manual:** correspondence-same-as checkbox `#cbCorrSame` (engine never fills checkboxes; ticking it is a staff choice - **engine-change-needed** for checkbox/same-address behaviour, and until then correspondence lines 2-5 plus the correspondence telephone also stay manual so a ticked same-as box cannot disagree with half-filled fields); address lines 2-5 in both blocks; INTAKE/YEAR OF ENTRY (combined entry-point + mode + term label; the derived `preferredIntake` cannot choose between Year 1/2/3 September options); alternate-course LOE/COURSE; agent name/email; the whole pending-qualifications grid (the CRM holds one qualification and cannot say pending vs obtained - filling the first grid would assert the wrong one; staff copy it into the right grid by hand); English PENDING? checkbox; work JOB DESCRIPTION (no CRM reader key); SPONSOR NAME; disability/criminal/religion controls; the previous-UK-studies grid and visa-copy upload (pending product decision per inventory); REFUSAL DETAILS free text and the other-country refusal grid + overstay (only the derived UK-refusal radio is mapped; details/counts stay manual per Approved Rules); DOCUMENT TYPE select (0 observed options); declaration checkbox and all Save/Submit buttons; every file upload.
- Hidden wizard panels: the engine's fillable check skips `display:none` panels, so a run fills only the visible panel - confirm live that Next navigation is never triggered by a fill.

Inventory anomalies noted while implementing (not coded around): COUNTRY OF DOMICILE has no exact `United Kingdom` label while NATIONALITY does; SPONSOR NAME is visible in the DOM regardless of the payer radio (conditional reveal not verified in inventory); ETHNICITY still lists `[Removed 2019/20]` UCAS codes; INTAKE options were observed only for the one test programme.

## Codex review fixes (2026-12-15)

Codex GPT-6.2-Sol review FIX-FIRST items addressed in config: obtained-qualifications grid fully manual (completion unknown - Approved Rules gate); correspondence line 1 manual pending same-as-checkbox engine skip; preferredCourse override removed (exact-course enforcement needed), rebuiltBy added for the level cascade; row-independent blocks for added grid rows (prevUKStudies/visaRefusals/pendQuals substrings, _1__ eng/work rows); visa-refusal selector reduced to evidenced ID only. Engine: nationality added to country-key guard with demonym resolution. Live test pending after /build.

## Full-coverage recheck (2026-12-18)

Live walk on the existing test draft (`/IOOA/Application/Details`, 139 controls inventoried in the single-page DOM; panels walked with the JS Next links, nothing saved). Findings:

- **Passport dates mapped.** `#intApp_issueDt` / `#intApp_expiryDt` carry the identical readonly jQuery datepicker widget (`dd MM yy` settings) as the six already-mapped date boxes. Live probe (in-page only, cleared after, never saved): a `D/M/YYYY` text write behaves identically on the passport boxes and on a mapped box (the widget does not re-parse numeric text; the engine-written `D/M/YYYY` shape is the server-accepted format proven on DATE OF BIRTH etc.), and the widget's own long-format parse round-trips on both. Both boxes joined `fillableReadonlySelectors` + `textDateFormats` (`D/M/YYYY`) and the passport conflict gate now covers number + issue + expiry together.
- **Obtained-grid grade / correspondence line 1 rechecked:** both already mapped under gates in config (grade under `obtainedQualification`; correspondence lines fill only while the same-as box is unticked — the draft had it ticked, and the correspondence block stayed hidden/skipped live). No change needed.
- **English:** single RESULT box confirmed live; no sub-score controls exist. Overall score remains the only English result mapping.
- **Direct-code in-page fills** (engine injected, probe persona, existing draft — existing values win, nothing saved; page reloaded afterwards to discard probes): Course Details 2 scanned / 0 filled (level+course existing); Personal Details 10 / 4 filled (title, passport number, **passport issue date, passport expiry date** — the two new mappings on their exact selectors); Contact Details 7 / 0 (permanent block + email existing; correspondence hidden while same-as ticked); Qualifications 11 / 0 (obtained grid existing under its record guard; pending gate closed for a past end date); Experience 3 / 0 (existing); Important Information 3 / 1 (ethnicity filled; funding existing); Previous Studies 4 / 0 (derived radios existing; grid hidden behind the existing answer); Additional Documents 0 / 0; Declaration 0 / 0. A future-end-date run on Qualifications also filled 0: the obtained grid's existing values trip the per-key record-group block, which masks the pending grid's shared keys (by design).
- **Popup confirmation pending `/build`** (operator build; `dist/chrome` not rebuilt this run): after build, confirm on Personal Details that passport issue/expiry fill in `D/M/YYYY` and stay blank when the CRM date lacks a day or conflicts with a populated box.

## Round 2 multi-record mapping (2026-12-18)

- **Sign-in:** PinchTab `sams-inventory` profile only; applicant login with the stored Cardiff Metropolitan test credentials (literal `.env.local` parse, values never printed) landed on the Applications home; VIEW opened the existing test draft (`/IOOA/Application/Details`, 138 inputs). No Save/Next-submit was pressed; panel walks used the JS Next links only, and every probe change was discarded by reload (post-reload sentinel sweep clean, input count back to 138).
- **Suffixed mappings added (direct-code counts, `node --check` clean):** 56 new `selectorOverrides` — per record 2–5 (rows 1–4): `major<n>`, `qualificationTitle<n>` (derived from `degree<n>`+`major<n>`), `institutionName<n>`, `endDate<n>`, `grade<n>`, `englishTestName<n>`, `testDate<n>`, `overallScore<n>`, `cvCurrentEmployer<n>`, `cvWorkStartDate<n>`, `cvWorkEndDate<n>`, `previousSubject<n>`, `previousInstitution<n>`, `previousStudyVisaType<n>` — all addressed by MVC `name` selectors (`intApp.qualsObtained[<row>].subject` etc., see the row-counter note above). Guards mirror row 0 per row: `controlGates` 11→55 (obtained/pending routing per qualification row, `previousStudyInUk` per previous-studies row), `recordGroups` 6→22 (per-row qualification/work/previous-studies groups on suffixed keys — the guard reads each row's own suffixed candidate, so it is per-record correct), `conflictGates` 2→6 (per-row English groups), `textDateFormats` 8→28 and `fillableReadonlySelectors` 8→28 (suffixed `D/M/YYYY` date boxes by name). Blocked added-row patterns now start at row 5 (reader copies at most five records). Popup stepper suppression applies per section (suffixed mappings exist for Education, Test score, Work and Previous study abroad), so row 0 is never re-aimed beside simultaneous fills. Live popup confirmation pending parent `/build`.
- **Still manual:** rows 5+ in every grid (no sixth record exists in Copy); the other-country refusal grid at every row (`visaRefusals` names/ids stay blocked whole — ENGINE-BLOCKER spec: no UK/non-UK gate condition exists for text boxes, so a refusal country/reason cannot be routed to the UK-refusal details box (`#intApp_refuseRsn`, also manual) versus the other-country grid without risking a wrong-grid fill; routing needs an engine gate keyed on the refusal record's country, e.g. a `refusalCountryIsUk`/`refusalCountryIsNotUk` control-gate condition reading `visaRefusalCountry<n>` per row — do not invent it in config); previous-studies LEVEL/START/END (no source at any row); uploads at every row.
- **Direct-code probe (real engine + current config injected into the live draft, sentinel values, in-page only):** Qualifications panel walked visible, Add Row clicked per grid (obtained rows 0–2, pending 0–1, English 0–2, work 0–2). Mixed record set (record 1 end date definitely past; records 2–3 future-dated): 13 fills — suffixed derived titles, subjects, grades and results dates landed in obtained rows 1–2, English record 3 filled English row 2 (type/date/result) under its conflict gate. A second pass on the Experience panel filled work record 3 into work row 2 (employer + both `D/M/YYYY` dates); work row 1 kept its existing draft value. **Probe-proven flaw:** the future-dated records 2–3 filled the *obtained* grid, not pending — the obtained/pending `controlGates` condition evaluates only the plain `endDate` (record 1) for every row, and pending rows stayed empty. Homogeneous record sets (all past or all pending) route correctly; mixed sets misroute suffixed rows.
- **ENGINE-BLOCKER (gate dating, spec for parent):** same root as Cardiff — `controlGateBlocks` reads `fieldMap.endDate` regardless of row/record. Fix spec: per-gate record date key (e.g. `dateKey: "endDate2"` on suffixed-row gates, falling back to `endDate` for row 0; likewise `previousStudyInUk` should read `previousStudyDestination<n>` for suffixed previous-studies rows). Until that lands, staff must check each suffixed row landed in the grid its own record's end date settles. Second-order note: even with per-record gate dates, suffixed keys map by overall record number to the same row number in *each* grid, so a mixed ordering (obtained, pending, obtained) leaves a gap row in the obtained grid — acceptable (values still land in the right grid), staff re-check row order before saving.
