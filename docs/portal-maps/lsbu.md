# London South Bank University portal field map (inventory draft)

**Origin:** `https://apply-international.lsbu.ac.uk`
**Student login/apply route used:** password sign-in at `/signin` → `/dashboard` → application `/app/<appId>/courses`
**Inventory date:** 2026-12-15
**Config:** `config/portals/lsbu.js` (implemented 2026-12-16, registered in `popup.js` PORTAL_FILES and `config/allowlist.js` portalOrigins; live test pending). Selectors re-confirmed live 2026-12-16; see the config header for what stays manual and why. Review fixes 2026-12-16: anchored `/app/<id>/<section>` matchers with a blocked entry for every other `/app/` route (Add Qualification included); block-all for every unmapped control; English score, UK-refusal radios, visa expiry spec, the three 472-option country selects, split house/street lines and the UK-only postcode are manual; awarding body answers IELTS/PTE families only; passport expiry split date is visibleOnly. Block counts rechecked live (Personal Details 10 fillable of 30 visible fields, Qualifications 1 of 5, Immigration 0 of 16, Add Qualification 0 of 9). Full mapping (2026-12-16, later the same day): every control with a CRM source now fills; see the Full mapping section below. Where earlier text differs, the config and that section win.

## Full mapping (2026-12-16)

Now fills: Personal title, names (including preferred/Familiar name when the CRM holds one), email, gender (page default replaced), split date of birth (whole or not at all on this portal only), mobile, house number and street name (leading number token only), city, county/state, free-text country, UK postcode (UK postcodes only), nationality, country of residence and country of birth (strict-gated 472-option lists with declared UK, China, Ireland and US labels; birth country derived from nationality), self-funded and government-sponsored fee payer. Qualifications: awarding body from the CRM test name (IELTS named, PTE takes the inventoried Pearson Test of English Academic (PTE Academic) option exactly, any other test takes Other and fills the Other English details box from that same test record), revealed score (page default replaced, exact options only), month/year test date. The test date and score fill only while the awarding body shown matches the copied test, and fill neither when a date or score already on the page conflicts with the copied test. Add Qualification popup: institution, award, subject, grade, month/year date, and date type from that same end date at month precision (manual when the CRM holds none, and manual when the date already on the popup conflicts with the copied end date). Immigration: visa-required answers No only for a United Kingdom national and stays manual otherwise, previously-studied-in-UK only when the structured previous-study destination resolves to the United Kingdom, and the general any-refusal answer fills Yes only from the refusal flag or any refusal record field (No is never written), valid-passport answer only with a known future expiry parsed by the same date parser that fills the split selects (manual when the expiry is past or unknown), revealed passport number and split passport expiry only when that valid-passport check passes even when the radio already shows Yes (whole or not at all; year lists cover 2026 to 2046 only). The current-visa expiry box stays manual with no split spec.

Stays manual: consent checkbox; second phone; UCAS and UKPASS history and PID numbers; disability declarations; previously applied to or studied at LSBU and its student id; the Erasmus block (no CRM source); exam board and institution country on Add Qualification; refusal details text; pending appeal and dependants answers (no CRM source is copied for them); residential category (vocabulary differs from CRM visa types); TOEIC-in-UK radio and research supervisor; Course Finder search; all uploads; Save and Next and Submit.

Live verification (2026-12-16, PinchTab sams-inventory, fake in-page values on the test draft, reload discarded): Personal, Qualifications (score reveal), Immigration (passport reveal) and Add Qualification fills checked control by control. The portal does not autosave on change (verified by reload). Real CRM Copy to LSBU fill remains for the lead to run.

## Coverage pass (2026-12-18)

Full-coverage recheck (operator rule 2026-12-18): every asked field on every reachable route inventoried live (PinchTab `sams-inventory`, test draft, nothing saved; direct-code engine fills with invented values in-page only, discarded by reload). No config mapping changed this pass: the 2026-12-16 full map already covers every control with a matching source, and the remaining items are source-less, wrong-source, staff-pick, declaration, or engine-blocked (below).

Pages walked (visible controls / total controls in DOM): Dashboard 0; Courses 0 (chosen course row with Delete / Add another course / Continue links); Course Finder 3 (`#SearchTerm`, `#Level` 5 options: All, Undergraduate/Postgraduate × Full/Part time, Go submit - staff search pick, and CRM level alone cannot settle full/part time, so both stay manual); Personal Details 32 visible / 46 total; Qualifications 6 visible / 10 total (score list and Other textarea hidden until a body is chosen); Add Qualification 10 visible / 11 total; Immigration 17 visible / 25 total; Summary 1 (disabled Submit, no declaration); Register (`/account/register`, reached while signed in) 5 visible (First/Last/User-email/password/confirm - sign-up stays generic and manual, account creation is a staff step).

Uploads (all under the blocked `/app/` entry, inventoried only, nothing attached): seven routes, each the same shape - `#DocumentName` text prefilled by the portal with the document kind (blank on Reference), a visible `#UploadFile` file input, `#upload-submit` disabled until a file is chosen: `upload/EnglishLanguage`, `upload/PersonalStatement`, `upload/Reference`, `upload/ResearchProposal` (from Qualifications), `upload/UkVisa` (visible on Immigration), `upload/Passport` and `upload/ImmigrationRefusal` (both hidden links on Immigration until their radios answer Yes). The popup Attach list enumerates every enabled file input regardless of portal blocks, so staff open each upload page and pick the document there; the field label reads empty (the input is named only "Upload File"), so the popup numbers it and staff choose the pairing themselves.

Course delete route: `/app/<id>/course/<courseId>/delete` has **no confirmation page** - a direct visit deletes the chosen course immediately and lands back on Courses with no course chosen (observed on the test draft this pass; staff re-add the course in Course Finder). Nothing was submitted; the route stays manual whole under the blocked `/app/` entry.

472-option lists re-confirmed live: `#Nationality`, `#CountryOfResidence`, `#CountryOfBirth` (and `#Country` on Add Qualification) each still carry 472 options led by `select`, strict-gated with the declared United Kingdom / China (People's Republic of) / Irish Republic / United States labels present exactly as mapped. Institution country (`#Country`) and exam board (`#ExamBoard`) stay manual: the CRM education record carries no institution country and no exam-board value anywhere (institution, subject, result, duration only).

Second education record: supported sequentially by the popup Education-history stepper, which re-aims the mapped Add Qualification controls (`#InstitutionName`, `#Award`, `#Subject`, `#Grade`, `#Date`, `#DateType`) at the chosen record - staff fill record 1, save the popup themselves, step the popup to record 2, reopen Add Qualification and Autofill again. No simultaneous multi-record fill is needed for this one-at-a-time popup flow.

English test live results (direct-code, invented values): IELTS filled the awarding body and the month/year test date in one pass at that time (date+score now defer together when the body changes — see resolution below). The revealed score does **not** fill when the copied score differs from the resting `4.0`: choosing a body rebuilds the score list by AJAX ~3.3s after the change (measured live: options still empty at 3.3s, 11 options with `4.0` resting-first right after), past the engine's then-300ms follow-up rescan, and on a later pass the resting `4.0` counts as a populated conflicting score under the conflict gate (by design: a resting first option cannot prove staff did not choose it). Engine settle polling landed 2026-12-18 (see resolution below); the resting-first-option ambiguity itself remains and the conflict gate still guards it. The Other branch filled its details textarea and test date on a second Autofill pass then (date+score now defer together when the body changes; with Other already selected the date fills directly — see resolution). The conflict gate stays: removing it would overwrite a staff-chosen `4.0`.

**Resolved in engine (2026-12-18, Codex rounds):** follow-up passes now poll `rebuiltBy` controls until their option lists settle (observed empty phase plus stable signatures, ~5s cap; a synchronous rebuild finished before polling never settles and stays manual) and only then treat rebuilt keys as rebuilt; unsettled rebuilds keep existing values respected; a selection beyond the resting option appearing/changing during polling withholds rebuilt status (picking the resting option itself during polling is indistinguishable from untouched — accepted residual). Staff still run Autofill (body fills first pass, date+score deferred together; score fills on the settled rescan unless the baseline selection was preserved or the baseline list was already empty, in which case it stays manual for staff to confirm or clear in the portal — a further click does not override a visible score) and should confirm the score before saving.

Passport gate live results (direct-code, invented passport): a future expiry (2030-05-20) fills the Yes radio, passport number and the split expiry (day/month/year indexes for 20 / May / 2030 in the 2026-2046 lists). A past expiry (2020-05-20) fills nothing - the radio stays on its No default and number/expiry stay blank. An out-of-list future year (2047) fills the radio and number (the valid-passport check passes at parse level) but leaves the split expiry blank whole (atomic), for staff to complete as the portal allows.

**Round 2 (2026-12-18, multi-record): suffixed mappings deliberately NOT added - verified.** The engine now fills several suffixed records simultaneously on portals that declare suffixed mappings, and suppresses the popup stepper for those sections (`pageSuffixedSections`). LSBU must not declare any: the Add Qualification popup holds one record at a time, so suffixed mappings to the same popup selectors would compete with the plain keys and suppress the Education-history stepper that re-aims them. Verified live (PinchTab `sams-inventory`, test draft, direct-code with invented values, reload discarded; the course deleted last round was not re-added - the section nav links reach every form without a chosen course, and the delete route was never visited): with `institutionName2`/`degree2`/`major2`/`grade2`/`endDate2` present in the fake map beside the plain record, the popup filled exactly the six plain controls (`#InstitutionName`, `#Award`, `#Subject`, `#Grade`, `#Date` as `06-2024`, `#DateType` Data Obtained for the past end date), the suffixed values went nowhere, `#ExamBoard` stayed blank and `#Country` stayed on its resting option, and `pageSuffixedSections` returned no titles for Education history (stepper intact). Page counts re-confirmed (input/select/textarea only; fillable = engine fill-mode scan): Personal Details 32 visible / 46 total, 17 fillable; Qualifications 5 visible / 9 total, 2 fillable with the score/Other controls hidden; Add Qualification popup over Qualifications 15 visible / 20 total, 9 fillable combined; Immigration 17 visible / 25 total, 8 fillable. Remaining asked fields re-checked against every CRM/Campora source and still correctly manual: `#ResidentialCategory` (23 options live - immigration-category vocabulary the CRM visa types and nationality/residence cannot settle), `#ExamBoard` and institution `#Country` (472 options live - the CRM education record carries institution/subject/grade/dates only, no exam board and no institution country; `previousStudyCountryVisa` belongs to the previous-study record), current-visa expiry split (approved-manual, no split spec), refusal details text (composite reason/dates/location no single CRM field settles), TOEIC-in-UK radio (CRM holds a test name but no test location), second phone, UCAS/UKPASS history and PIDs, disability declaration, LSBU-specific previous application/study and student id, the Erasmus block, pending appeal and dependants (no CRM source copied for them), research supervisor, and the Course Finder search (staff search pick; CRM level alone cannot settle level × full/part time). No LSBU config change this round; real popup Copy/Autofill remains pending a `/build`.

ASP.NET-style long-page sections with semantic ids (`#FirstName`, `#DateOfBirth_Day`…). Section nav links: Courses, Personal Details, Qualifications, Immigration, Summary. Every section ends in `Save and Next` (never pressed). Numeric `<appId>`/`<courseId>` path segments omitted below.

Generic-engine baseline (2026-12-14, first page Personal Details): blank 22, filled 0, eligible-missed 22 (extension host permission was missing; browser inventory unaffected).

## Journey / section shape

| Nav label | Path | Status |
|---|---|---|
| Dashboard | `/dashboard` | Inventoried (single application link) |
| Courses | `/app/<appId>/courses` | Inventoried (1 chosen course; Delete / Add another course / Continue links - none pressed) |
| Course Finder | `/app/<appId>/course-finder` ("Add another course") | Inventoried shape only (search + paginated course list; no course chosen) |
| Personal Details | `/app/<appId>/personaldetails` | Inventoried |
| Qualifications | `/app/<appId>/qualifications` (+ `qualificationslist/add` popup page, upload links) | Inventoried |
| Immigration | `/app/<appId>/immigration` (+ upload links) | Inventoried |
| Summary | `/app/<appId>/summary` | Inventoried shape only (Submit button; not pressed) |

## Courses (`/app/<appId>/courses`)

No form controls. Shows the already-chosen course (1 entry) with `Delete` (`/app/<appId>/course/<courseId>/delete`), `Add another course` → `/app/<appId>/course-finder`, and `Continue with your application` → Personal Details. (Chosen-course label values not recorded.)

### Course Finder (`/app/<appId>/course-finder`) - shape only

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#SearchTerm` | (placeholder "E.g. engineering, media, nursing") | text | No | `preferredCourse` (search text only) | Search box, not a select |
| `#Level` | (no label) | select (5: All, Undergraduate Full time, Postgraduate Full time, Undergraduate Part time, Postgraduate Part time) | No | `preferredLevel`? | |
| `#course_search_submit` | Go | submit | - | - | Results are paginated links (`#collapse_course_<id>` anchors, pages 2…8/Last); expanding/choosing a course was not done |

## Personal Details (`/app/<appId>/personaldetails`)

One long page. `*` in label = required. Prefilled by account (values not recorded): First Name, Last Name, Email Address (3 text) and the three "No" radios below checked. Title and Gender selects sit on their first option (Title first option is the literal `select`; Gender has no blank option so `Male` is default-selected) - treat as unanswered.

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#DataProtectionNotice` | (adjacent "Data Protection Notice" link) | checkbox | No | - | Consent-style checkbox; leave manual |
| `#NameTitle` | Title* | select (7: select, Dr, Mr, Mrs, Miss, Ms, Mx) | Yes | `title` | |
| `#FirstName` | First Name* | text, placeholder `forename / given name` | Yes | `givenName` | Prefilled |
| `#LastName` | Last Name* | text, placeholder `surname / family name` | Yes | `familyName` | Prefilled |
| `#FamiliarName` | Familiar Name | text, placeholder `if different to first name above` | No | - (preferred name; no CRM key) | |
| `#EmailId` | Email Address* | text | Yes | `email` | Prefilled |
| `#Gender` | Gender* | select (3: Male, Female, Other) - no blank option | Yes | `gender` | First option default-selected |
| `#DateOfBirth_Day` (name `DateOfBirth.Day`) | Date of birth (group) | select (32: "", 1-31) | Yes (group) | `dateOfBirth` (split) | Split date; group label not exposed to assistive tech |
| `#DateOfBirth_Month` (name `DateOfBirth.Month`) | Date of birth (group) | select (13: "", Jan…Dec) | Yes (group) | `dateOfBirth` (split) | Abbreviated month names |
| `#DateOfBirth_Year` (name `DateOfBirth.Year`) | Date of birth (group) | select (84: "", 1941 ascending…) | Yes (group) | `dateOfBirth` (split) | |
| `#MobileNo` | Mobile Number* | text | Yes | `phone` | |
| `#OtherContactNo` | Other Contact Number | text | No | - (second phone; no CRM key) | |
| `#Address_Address1` | House/Building number* | text | Yes | `location` (street part 1) | **Both Address1 and Address2 are required** |
| `#Address_Address2` | Street Name* | text | Yes | `location` (street part 2) | Split rule needed: CRM comma-split must skip into line 1+2 |
| `#Address_Address3` | City or Town* | text | Yes | `city` | Address3 is the city here, not street line 3 |
| `#Address_Address4` | County or State | text | No | `state`? (no CRM county key identified) | Free text |
| `#Address_Address5` | Country* | text (not a select) | Yes | `countryName` | Free-text country |
| `#Address_PostCode` | UK Postcode only | text | No | `postcode` | Label stresses UK-only |
| `#Nationality` | Nationality* | select (472 incl. `select`; first 8: Abu Dhabi, Abyssinia, Aden, Afars and Issas Territory, Afghanistan, Africa, not otherwise specified, Ajman) | Yes | `nationality` | Contains `United Kingdom` and `…British…` labels (probe); archaic/historical country names present - matching must be exact-label based |
| `#CountryOfResidence` | Country Of Residence* | select (472, same list) | Yes | `countryOfResidence` | |
| `#CountryOfBirth` | Country Of Birth* | select (472, same list) | Yes | `countryOfBirth` | |
| `#PreviouslyAppliedViaUCAS_0/_1` | Yes / No (group label: previously applied via UCAS) | radio | No | - | No checked by account; Yes reveals UCAS PID |
| `#UCASPId` | please enter your UCAS PID number if known | text, placeholder `this is a 10 digit number`, hidden until UCAS = Yes | No | - | Conditional reveal confirmed by toggling |
| `#PreviouslyAppliedViaUKPass_0/_1` | Yes / No (previously applied via UKPASS) | radio | No | - | No checked; Yes reveals UKPASS PID |
| `#UKPASSId` | please enter your UKPASS PID number if known | text, placeholder `this is a 10 digit number`, hidden until UKPASS = Yes | No | - | Conditional reveal confirmed |
| `#DisabilityNeeds` | London South Bank welcomes students with disabilities and special needs. Is there anything you would like to make us aware of to fully accommodate you? Please select… | select (11: No Known Disability, You have two or more impairments and/or disabling medical conditions, You have a specific learning difficulty such as dyslexia, dyspraxia or A D( H) D, You have a social/communication impairment such as Asperger's syndrome/other autistic spectrum disorder, You have a long standing illness or health condition such as cancer, H I V, diabetes, chronic heart disease, or epilepsy, You have a mental health condition, such as depression, schizophrenia or anxiety disorder, You have physical impairment or mobility issues, such as difficulty using your arms or using a wheelchair or crutches, You are deaf or have a serious hearing impairment, You are blind or have a serious visual impairment uncorrected by glasses, You have a disability, impairment or medical condition that is not listed above, Prefer not to say) | No | - | Sensitive; leave manual |
| `#SpecialDisabilityNeeds` | Please state any special needs or support required as a consequence of any disability or medical condition. | textarea | No | - | |
| `#PreviouslyAppliedOrStudied_0/_1` | Yes / No (previously applied to/studied at LSBU) | radio | No | - | No checked; Yes reveals student id |
| `#PreviousStudentId` | please enter your 7 digit LSBU student id if known | text, placeholder `this is a 7 digit number`, hidden until Yes | No | - | Conditional reveal confirmed |
| `#PreviouslyAppliedOrStudiedDetails` | If YES please state for which course, when and the outcome. | textarea (visible even when No) | No | - | |
| `#CourseFunding` | How will your fees be paid? (Erasmus students, select Erasmus from the drop down menu)* | select (19: select, Self-financing, Family (parents or relatives), Official government sponsorship, Other, U S Loans, Veterans Affairs funding, Canadian Loans, Institutional Exchange Student, Erasmus student, Commonwealth Shared Scholarship, Full scholarship from L S B U, U K Government Student Loan, Non - U K Student Loan, Full Scholarship - other, T W I I - L S B U funded, Part employer - part L S B U funded, Full Scholarship R C U K, Employer) | Yes | `funding` | `Erasmus student` reveals Erasmus block |
| `#Erasmus_SubjectArea` | Please select your subject area* | select (13: select, Arts and Media, English Literature, Psychology, Law, Social Science, Travel, Tourism and Hospitality, Architecture, Town Planning/ Urban Planning, Business, Informatics/ Computing, Engineering, Health), hidden until funding = Erasmus student | Yes* (block) | - | Conditional reveal confirmed |
| `#Erasmus_NameOfInstitution` | Name of Institution * | text, hidden (Erasmus block) | Yes* | - (home institution, not `institutionName`) | |
| `#Erasmus_Coordinator` | Coordinator Name * | text, hidden | Yes* | - | |
| `#Erasmus_CoordinatorTelephone` | Coordinator Telephone * | text, hidden | Yes* | - | |
| `#Erasmus_CoordinatorEmail` | Coordinator Email * | text, hidden | Yes* | - | |
| `#Erasmus_Address` | Address * | textarea, hidden | Yes* | - | |
| `#Erasmus_NameofCurrentProgramme` | Name of the current programme * | text, hidden | Yes* | - | |
| `#Erasmus_CurrentYearofStudy` | Current Year of Study * | text, hidden | Yes* | - | |

Footer: `Save and Next` submit (not pressed).

## Qualifications (`/app/<appId>/qualifications`)

Sections: English Language / Qualifications * / Personal Statement * / References and CV * / Your Research Proposal. `Save and Next` at foot (not pressed).

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#AwardingBody` | Awarding body | select (25 incl. `select`: Other, IELTS, Pearson Test of English Academic (PTE Academic), GCSE/O-Level English Language (Edexcel/Cambridge Overseas exam boards), IGCSE English as a Second Language (Cambridge Assessment), International Baccalaureat - English at Higher Level, University of Cambridge ESOL Examinations - Cambridge Advanced, Indian Standard XII English - ICSE, Indian Standard XII English - CBSE, Indian Standard XII English - Maharashtra, Indian Standard XII English - other exam boards, West African Senior School Certificate English - WAEC, West African Senior School Certificate English - NECO, Kenya Certificate of Secondary Education (KCSE) English subject, Uganda Certificate of Education (UCE), East African Certificate of Education (EACE), City & Guilds International ESOL (IESOL) Diploma, Integrated Skills - Trinity College, Malaysia SPM English language III9, Hong Kong HKDSE core English, Cambridge Overseas School Certificate, GCE Advance Level English subject, Trinity, To Be Taken/ Undecided) | No | `englishTestName` | Selecting a body reveals Grade or Score (or the Other textarea) |
| `#GradeOrScore` | Grade or Score | select, hidden until body chosen; for IELTS: (11: 4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0) | No | `overallScore` | Options depend on awarding body (only IELTS branch observed) |
| `#OtherEnglishLanguage` | Other English Language (Please give details) | textarea, hidden until body = Other | No | `englishTestName` (free text)? | Conditional swap with GradeOrScore confirmed |
| `#LanguageTestDate` | Language test date (month & year only) | text, placeholder `mm-yyyy` | No | `testDate` | Month/year text, not split selects |
| `#TakenETSTOEICInUk_0/_1` | Yes / No (taken ETS TOEIC in UK) | radio | No | - | No checked |
| link `Upload English Language Certificate` | - | link → `/app/<appId>/upload/…` | - | - | Manual upload page (not opened) |
| link `Add Qualification` | - | link → `/app/<appId>/qualificationslist/add` | - | - | Table columns: Institution Name & Country / Exam Board (Award) / Subject / Grade / Exam Date / Action |
| link `Upload Personal Statement` | - | link | - | - | Manual upload (not opened) |
| link `Upload Reference and CV/Resumé` | - | link | - | - | Manual upload (not opened) |
| link `Upload Research Proposal` (+ `Course Finder page` link) | - | link | - | - | Manual upload (not opened) |
| `#ResearchSupervisor` | Have you already made contact with potential supervisor? if so, who? | textarea | No | - | |

### Add Qualification (`/app/<appId>/qualificationslist/add`, modal-style page)

Opened and closed via Close; Save not pressed. Nothing prefilled.

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#InstitutionName` | Institution Name | text | No | `institutionName` | |
| `#Country` | Country | select (472, same nationality list) | No | - (institution country ≠ residence) | |
| `#ExamBoard` | Exam Board | text | No | - | |
| `#Award` | Award | text | No | `qualificationTitle`? | |
| `#Subject` | Subject | text | No | `major` | |
| `#Grade` | Grade | text | No | `grade` | |
| `#Date` | Date | text, placeholder `mm-yyyy` | No | `qualificationAwardDate` / `graduationYear` | Month/year free text |
| `#DateType_0/_1` | Data Obtained / Expected Result Date | radio | No | - | Data Obtained default-checked |

## Immigration (`/app/<appId>/immigration`)

`Save and Next` at foot (not pressed). Radio groups have no `*`; details textareas are `*`-labelled but hidden until their Yes.

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#IsVisaRequired_0/_1` | Are you an international student that holds or requires a Student visa to study in the UK? | radio Yes/No | No | `visaType`? / derived (see Approved Rules) | No checked |
| link `Upload` (UK Visa) | Please upload a scanned copy of your UK Visa if you have one… | link → `/app/<appId>/upload/UkVisa` | - | - | Manual upload; expiry group below is visible regardless of the visa radio |
| `#VisaExpiryDate_Day` (name `VisaExpiryDate.Day`) | Please enter the expiry date of your current visa (if applicable). | select (32: "", 1-31) | No | `visaEndDate` (split) | Split date |
| `#VisaExpiryDate_Month` | (same group) | select (13: "", Jan…Dec) | No | `visaEndDate` (split) | |
| `#VisaExpiryDate_Year` | (same group) | select (22: "", 2026-2046 ascending) | No | `visaEndDate` (split) | Future-only years |
| `#PreviouslyStudidedInUK_0/_1` (id sic) | Have you previously studied in the UK? | radio Yes/No | No | - | No checked |
| `#ImmigrationRefused_0/_1` | Have you ever received an immigration/visa refusal? | radio Yes/No | No | `hasVisaRefusal` (general flag only) | No checked; country-specific approved rule needs CRM refusal country |
| `#ImmigrationRefusedDetails` | please give details (e.g. reason, dates, location of appliction)* | textarea, hidden until refused = Yes | Yes* | - | Conditional |
| `#PendingImmigrationAppeal_0/_1` | Do you currently have a pending immigration application or appeal? | radio Yes/No | No | - | No checked |
| `#PendingImmigrationAppealDetails` | please give details* | textarea, hidden until appeal = Yes | Yes* | - | Conditional |
| `#HasDependants_0/_1` | Have you got any dependants…? | radio Yes/No | No | - | No checked |
| `#NoofDependants` | If Yes, how many? | text, hidden until dependants = Yes | No | - | Conditional |
| `#OwnAPassport_0/_1` | Do you currently have a valid passport? | radio Yes/No | No | `hasPassport` | No checked |
| `#PassportNumber` | Please enter your passport number* | text, hidden until passport = Yes | Yes* | `passportNumber` | Conditional |
| `#PasswordExpiryDate_Day/_Month/_Year` (ids sic - "Password", not Passport) | (passport expiry group, label not exposed) | select Day (32) / Month (13: Jan…) / Year (22: 2026-2046), hidden until passport = Yes | No | `passportExpiryDate` (split) | **Site typos the passport-expiry ids as `PasswordExpiryDate_*`** |
| link `Upload` (Passport) | - | link → `/app/<appId>/upload/Passport` | - | - | Second Upload link on the page (passport section) |
| `#ResidentialCategory` | What is your Residential Category? | select (23 incl. `select`: EU National, UK Citizen, EEA or Swiss National, Child of a Turkish Worker, Refugee, Humanitarian Protection or similar, Settled in the UK, EEA visa, Tier 1 visa, Tier 2 visa, Tier 4 Student Visa, Tier 5 visa, Indefinite Leave to Remain, Spouse Visa, Tourist Visa, Short Term Student Visa, Short Term Visitor Visa, Dependant Visa, Leave To Remain - other, EU Settled status, EU pre-settled status, Other) | No | `visaType`? (category vocabulary differs from CRM visa types - likely manual) | |

## Summary (`/app/<appId>/summary`) - shape only

No controls except a `Submit` button (not pressed). No declaration/checkbox observed on this page.

## Explicitly not auto-filled (candidate blocks)

Data Protection Notice checkbox; Familiar Name; Other Contact Number; House/Building number and Street Name split lines and UK Postcode (manual per review fix 2026-12-16); Nationality, Country Of Residence and Country Of Birth 472-option selects (country of birth is not derived from nationality); GradeOrScore (score scale depends on the awarding body); ImmigrationRefused radios (page pre-checks No, so a UK refusal would never be applied) and VisaExpiryDate selects (no split spec); UCAS/UKPASS PID fields and their radios; DisabilityNeeds + SpecialDisabilityNeeds; PreviousStudentId + details textarea; whole Erasmus block; County-or-State free text; institution Country (Add Qualification); Exam Board; DateType radio; TakenETSTOEICInUk radio; ResearchSupervisor; all Upload links (UK Visa, Passport, English certificate, Personal Statement, References/CV, Research Proposal); PreviouslyStudidedInUK / PendingImmigrationAppeal / HasDependants radios and their detail fields; ImmigrationRefusedDetails (free-text refusal account); ResidentialCategory (until a CRM mapping is approved); Course Finder search controls; Save and Next / Submit / Delete buttons.

## Missing from portal surface

- No applicant date-of-birth group label exposed (selects are unlabelled; mapping must use ids/names).
- No separate city line: city is Address3, country is free text (Address5).
- No English-test sub-scores (only overall GradeOrScore by awarding body).
- No referee name/email/phone fields (References is an upload link only).

## Mapping risks

- **Split dates**: DOB (abbreviated months, years ascending from 1941), visa expiry and passport expiry (years 2026-2046 only).
- **Conditional reveals**: UCAS PID, UKPASS PID, previous-student id (all radio-gated), Erasmus block (funding-gated), GradeOrScore vs Other-details (awarding-body-gated), refusal/appeal/dependants/passport details (radio-gated).
- **Id typos**: `PreviouslyStudidedInUK`, `PasswordExpiryDate_*` for passport expiry - config must copy these exactly.
- **Address shape**: two required street lines (number + street), city in Address3, country as free text, UK-only postcode label.
- **472-option nationality list** includes historical names (Aden, Abyssinia…) - exact-label matching only; `United Kingdom` and British-demonym labels both exist.
- **Gender has no blank option** (Male default-selected) and Title's first option is the literal word `select` - "still on placeholder" checks must special-case these.
