---
last_verified: 2026-10-25
---

# Campora APPLY CRM source

Reader update: 2026-10-28. Home Address, reference contacts and refusal evidence now have consumers in the [approved portal rules](APPROVED-RULES.md). The original inventory and live result below are historical, not a new acceptance run.

Source-pull update: 2026-12-18. The reader also GETs the read-only address edit fragment for structured city/postcode/country components (see Mapped keys and the 2026-12-18 section below). The statement hunt found no statement text field on Campora or in the CRM, so no `personalStatement` text is emitted by either reader.

Supervised first-pass inventory of Campora APPLY as a second Copy source. This records the
origin, profile route, DOM map and deliberate omissions. It is not live CRM-to-portal
acceptance.

## Access and origin

- Origin: `https://v-sams-backend.samsapply.co.uk`
- Login: `/` (email and password form posts to `/applyuser/login`)
- Credentials: ignored `.env.local` keys `CAMPORA_USERNAME`, `CAMPORA_PASSWORD` and
  `CAMPORA_WEBSITE_LINK`. Never commit them.
- Profile route: `/applyuser/show/<apply_id>/profile`
- The page is a tabbed application. The **Application** tab is server-rendered. The
  **Profile** tab loads `sub-content/crm_profile?lead_id=<lead_id>&apply_id=<apply_id>`
  into `#crm_profile_div` when `.load_profile_all_data` is clicked. The reader opens that
  tab itself, waits for the summary and for the education, work, reference, passport and
  visa placeholders to finish loading, reads the summary and record tables, then restores
  the tab that was active before Copy.
- `config/allowlist.js` lists this exact origin in `camporaOrigins`. `crmOrigins()` merges
  it with the SAMS CRM origin, so the popup's existing Copy guard accepts it.

## Profile DOM map

### Read-only summary

| Block | Rows |
|---|---|
| `.single_part_primary_info` | Name (combined), Gender, Date of Birth, Nationality, Marital Status |
| `.single_part_funding_info` | Funding, Status, Student Quality |
| `.single_part_visa_info` | Visa Needed, Visa Type, Country of App, Visa History, Prev Visa Refusal, Passport Expiry |
| `.single_part_contact_info` | Contact No, Email |
| `.single_part_emr_contact_info` | Emergency contact, Name, Contact, Email, Relation |
| `.single_part_address_info` | Home Address, Present Address (label row, then value row) |

### Record tables

Each `table.list_table` follows its section's `.main_title`.

| Section | Columns used |
|---|---|
| Education History | Institution (`strong`) plus degree badge, Subject, Result, Duration |
| Test Score | `.test_score_level` plus the score/`Overall` cell |
| Work Experience | Company Name, Designation, Duration (start and end dates; open-ended records keep start only) |
| Passport Details | Passport Number, Duration (issue and expiry only) |
| References | Name, Phone, Email; saved records are suffixed from the second record on (see Limitations) |
| Visa Refusal | Country from a recognised, visible section table when available; summary Yes/No alone is not UK-specific evidence |
| Visa History | Not read: a prior visa type is not the current visa type |

Study Gap and Previous Study Abroad expose Yes/No radios in the sampled record; their flags
have no consumer and are not read.

### Application tab

The visible application header uses `#tabsApplication .tbl-cell` blocks. Course Title sits
in a second header row outside `.enrollment_header`:

| Campora display | Read as |
|---|---|
| University (`b`) | `preferredUniversity` |
| Start Date | `preferredIntake`, plus `preferredStartMonth` and `preferredStartYear` |
| Course Title | `preferredCourse` |
| Campora Ref | `studentId` |

The Level badge, Application Status, Agent and University Ref are visible but not consumed.

The reader filters its output through `CAMPORA_OUTPUT_KEYS` so Campora-only values cannot
enter the fill engine's heuristic matching.

## Mapped canonical keys

| Campora label | Key | Notes |
|---|---|---|
| Name | `givenName`, `familyName` | Split on the final token; middle names stay in `givenName` |
| Gender | `gender` | `title` is derived from gender when the CRM has no salutation |
| Date of Birth | `dateOfBirth` | Normalised to ISO |
| Nationality | `nationality` | |
| Marital Status | `maritalStatus` | |
| Funding | `funding` | |
| Visa Type | `visaType` | Summary value only |
| Prev Visa Refusal | `hasVisaRefusal` | Summary Yes/No; Yes alone cannot answer the UK question |
| Visa Refusal table | `visaRefusalCountry` | Read only when a recognised visible table supplies the country |
| References table | `referenceName`, `referencePhone`, `referenceEmail` | Referee contacts, never applicant contacts; further saved referees are suffixed (`referenceName2`, `referencePhone2`, `referenceEmail2`, …) up to record 5 |
| Contact No | `phone` | Dial code and number are joined |
| Email | `email` | |
| Emergency contact rows | `emergencyName`, `emergencyPhone`, `emergencyEmail`, `emergencyRelationship` | Scoped to the emergency block |
| Emergency contact name | `emergencyFirstName`, `emergencyLastName` | Derived from `emergencyName` |
| Present Address | `location` | Free text from the summary, plus structured present components below |
| Home Address | `permanentAddress` | Separate free text from the summary, plus structured permanent components below. The Copy step keeps it whole apart from the shared permanent-tail strip in `finalizeProfile`; at fill time the engine also peels a trailing country, postcode and city off any address text (see CRM-LEAD-PROFILE.md, "Address text at fill time") |
| Address edit fragment, Present | `city`, `postcode`, `countryName` | Read-only GET of `sub-content/apply_profile_address_info_edit`; labels `City (Present)`, `Zip Code (Present)`, `Country (Present)` (country is a select; the selected option text is copied) |
| Address edit fragment, Permanent | `permanentCity`, `permanentPostcode`, `permanentCountry` | Same GET; labels `City (Permanent)`, `Zip Code (Permanent)`, `Country (Permanent)` (country is a select) |
| Education History | `institutionName`, `degree`, `major`, `grade`, `studyDates`, `startDate`, `endDate`, `studyStartYear`, `studyEndYear` | Records beyond the first carry the record number (`institutionName2`, `degree2`, …) up to record 5 |
| Test Score | `englishTestName`, `testDate`, `overallScore`, `listeningScore`, `readingScore`, `writingScore`, `speakingScore` | Saved tests beyond the first carry the record number (`englishTestName2`, `overallScore2`, …) up to record 5 |
| Work Experience | `cvCurrentEmployer`, `cvCurrentJobTitle`, `cvWorkStartDate`, `cvWorkEndDate` | Records beyond the first are suffixed up to record 5; open-ended `- N/A` keeps the start date |
| Passport Details | `passportNumber`, `passportIssueDate`, `passportExpiryDate` | Dates come from the record table; records beyond the first are suffixed up to record 5 |
| Application header | `preferredUniversity`, `preferredCourse`, `preferredIntake`, `preferredStartMonth`, `preferredStartYear` | |
| Campora Ref | `studentId` | Falls back to the apply id in the URL |

## Deliberately unmapped

Only canonical keys the fill engine or a portal map consumes are copied. These Campora
values are intentionally left alone:

- Funding **Status**: ambiguous between sponsor status and self-funded status.
- **Country of App**: the applicant's country, not a study destination.
- **Visa Needed** and **Visa History**: no direct portal consumer. The current visa type remains the summary `visaType`; a prior visa must not replace it. **Prev Visa Refusal** now feeds the approved UK-refusal rule.
- Summary **Passport Expiry**: a relative string such as `11 months 1 day Left`, not a date.
  The Passport Details table supplies the real issue and expiry dates.
- **Student Quality**, **Level badge** and the per-section Yes/No radios: visible but not
  consumed.
- **City, postcode and country in the visible summary**: not shown there, and never guessed
  from the free-text address. Since the 2026-12-18 source-pull round they are instead read
  from the read-only address edit fragment (`apply_profile_address_info_edit`, a GET like the
  documents reader's sub-content fragments) when that fragment carries all six evidenced
  structured controls; any failure degrades to the free-text summary addresses.
- **Reference organisation/address/text**, **passport Comments/Status**, raw work duration text and prior-visa history tables: no consumer or unsupported semantics. Reference name, phone and email and the Home Address now have explicit consumers.
- Application Status, University Ref, Student Decision, Agent, document statuses, tasks,
  remarks, timelines and uploaded documents.
- Campora documents: `src/crm-documents.js` lists the Documents tab from
  `/applyuser/sub-content/full_profile_*` (HTML fragments; lead id from `input[name=lead_id]`,
  apply id from the path) and keeps label, extension badge and the same-origin
  `/applyuser/download-media/<id>/<slug>` link. Live check 2026-11-06 on lead 33621: a newly
  uploaded file reads as a real PDF through that link, so Copy and Attach work. Older uploads on
  the test backend redirect to the app's `/error` page (or return 500), so the extension refuses
  them with "Campora did not return this file" and staff attach those manually. The preview
  iframe points at a private S3 bucket (403, no CORS) and is not used.

## Limitations

- The combined Name is split on the final token. Suffixes and compound family names need
  manual review.
- Education, test, work, passport and reference records are read through the shared
  `readRecords` machinery (`MAX_RECORDS = 5`): the first record keeps the plain keys and
  records 2 to 5 are stored suffixed (`institutionName2`, `referenceName2`, …). The Campora
  output filter keeps a suffixed key only when its plain base key is a consumed key, so
  unsupported suffixed fields (for example a second reference's source) stay dropped.
- Structured address components are copied only when the address edit fragment returns the
  evidenced six-control shape; otherwise Copy keeps the free-text summary addresses and
  structured components stay absent, so no same-address answer is inferred from an
  incomplete pair. Refusal-table support is source-shape based; the recorded Campora fixture has no saved refusal and therefore proves only its explicit No path. No new live refusal record was inspected.
- A lead with several applications must have the intended application open; the Application
  tab values belong to the current `apply_id`.
- Only one live Campora run is recorded (see "Live result"). It does not cover Greenwich, Manchester, several samples, or a field-by-field value check.
- The host is the SAMS APPLY deployment. Confirm it is still the intended production origin
  before a release build.

## Live result (2026-10-25)

One supervised run without saving, with the real loaded extension in a visible Chromium browser:

- **Source.** Campora APPLY profile route `/applyuser/show/<id>/profile`.
- **Target.** The existing Bangor application draft.
- **Copy.** It returned 30 fields: summary, contact, education, work, test score, passport, and the application header.
- **Fill.** Bangor education filled 3 controls, employment 4, and finance 1. Personal, contact, and language fields kept their existing values.
- **Safety.** Existing and blocked values were kept. There were zero blocked writes. The cache was cleared. Nothing was saved or submitted.

This is one application, one portal, and one draft. The runner does not check that the existing draft belongs to the selected Campora applicant. Treat it as a smoke test of field filling without saving.

## Source-pull expansion (2026-12-18, read-only probes on the designated test applicant)

Evidence shapes only; no applicant values were recorded. All probes were GET/DOM reads via
PinchTab on the `sams-inventory` profile; nothing was submitted or saved.

- **Structured address.** `GET /applyuser/sub-content/apply_profile_address_info_edit?lead_id=<lead>&apply_id=<apply>`
  returned 200 HTML carrying, besides hidden `_token`/`lead_id` fields and the two address
  textareas (`permanent_address` labelled Home Address, `present_address` labelled Present
  Address), six prefilled structured controls: text inputs `city` (City (Present)),
  `zip_code_present` (Zip Code (Present)) and `permanentcity` (City (Permanent)),
  `zip_code_permanent` (Zip Code (Permanent)), plus country selects `nationality_present`
  (Country (Present)) and `nationality_permanent` (Country (Permanent)) with 251 options
  each and a non-placeholder option selected. The reader now parses exactly those six
  controls (by control name, falling back to the evidenced labels) into `city`, `postcode`,
  `countryName`, `permanentCity`, `permanentPostcode`, `permanentCountry`, keeping the
  summary free-text `location`/`permanentAddress`. The whole structured pass is skipped
  unless all six marker controls are present, and any fetch/parse failure (including the
  8-second timeout) degrades to the free-text behaviour. The fragment's own form action is
  a POST endpoint and is never submitted. The primary-info edit fragment was also probed:
  its `Current City` duplicates the present city already carried by the address fragment,
  so it is not fetched.
- **Statement hunt (negative).** The loaded Profile summary/sections and the Application
  pane were scanned for controls or labels matching statement / purpose / motivation: no
  hits and no textareas in either surface. Campora therefore produces no statement text and
  the reader emits no `personalStatement` from Campora; a statement file, if uploaded in
  Campora, is a document (the documents reader's `additional` group), not copied text.
- **Second referee / further records.** On the designated test applicant the Campora
  references section rendered only its Yes/No radios (no saved reference table), and the
  education and passport `list_table`s each had one visible body row, so multi-row values
  were not live-observed on that lead. The emission path itself is the shared headed-table
  `readRecords` machinery already used for education/passport on this page: a references
  table with the evidenced Name/Phone/Email headers would emit `referenceName2` /
  `referencePhone2` / `referenceEmail2` for a second saved referee (and likewise suffixed
  education, work, test and passport records up to record 5). No reader change was needed
  for suffixed records beyond adding the structured address keys to the Campora output
  allow-list.

## Read-only section endpoints

Observed while mapping; all were GET requests with the staff session. The reader itself now
GETs `apply_profile_address_info_edit` (with `lead_id`/`apply_id`, same pattern as the
documents reader) for the structured address components above; it never posts to that
form's action:

```text
sub-content/crm_profile
sub-content/crm_education_history
sub-content/crm_education_gap
sub-content/crm_prev_study_abroad
sub-content/crm_english_requirement
sub-content/crm_work_experience
sub-content/crm_reference
sub-content/crm_passport_details
sub-content/crm_visa_history
sub-content/crm_visa_refusal
sub-content/apply_profile_primary_info_edit
sub-content/apply_profile_contact_info_edit
sub-content/apply_profile_address_info_edit
sub-content/apply_profile_emergency_contact_info_edit
sub-content/apply_profile_funding_info_edit
```

## Tests

- Synthetic fixture: `test/fixtures/campora-profile.html`.
- Regression tests in `test/crm-reader.browser.test.js` cover these cases: a mapped profile with an exact permitted-key check, a double Copy with tab restoration, the non-profile-path guard, a closed work range, a full test-score breakdown, an already-open Profile pane, a prior-visa exclusion, and a delayed section load. `test/config.test.js` tests the real Campora route expression.
- `npm run test:e2e:live` with `SAMS_E2E_CRM=campora` ran the live result above.
- Live inventory: browser-driven, 2026-10-25. This document records no credentials and no applicant values.
