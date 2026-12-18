# Anglia Ruskin University portal field map

Mapping update: 2026-12-18 round 2 (multi-record): education blocks 2-5,
employment blocks 2-5, previous-UK-study institution/Other-subject texts in
blocks 1-5 and passport block 2 now fill simultaneously from the suffixed
reader records under per-block `recordGroups` guards (see the rows below and
Tests). Earlier 2026-12-18 follow-up: the Personal Details page's hidden visa,
immigration and passport branches inventoried live and mapped where the CRM settles
the answer; the English test date mapped under its gate after live format checks.
Full map implemented from a live inventory of all sections.
**Origin:** `https://e-vision.anglia.ac.uk`
**Login used for inventory:** test account (email username) via the Accounting and Finance MSc (Chelmsford) Apply deep link
**Inventory date:** 2026-12-17
**Config:** `config/portals/aru.js` (registered in `popup.js` PORTAL_FILES and `config/allowlist.js` portalOrigins; live Autofill test pending)
**Raw captures:** not in this repository; this document records the inventory by result.

## Journey shape

Themed SITS e:Vision IPP. Personal Details is `SIW_IPP_USR`; every later section is
`siw_ipp_cgi.start` (verified live: one pathname, section title changes). Sections in
order: Personal Details → Education → Experience → Personal Statement → Fee Details →
Referees → Checklist and Declarations. Section links only activate after a Save;
"proceed to …" links and Next/Previous buttons move between sections. Long lists are
chosen.js widgets (hidden select plus search box); the hidden selects are excluded
by the scanner, so the qualification and subject lists stay manual/blocked until an
exact visible label can be required (Batch A review) — the engine does not fill
through the hidden select. The English test-type select is a hidden chosen select
of the same kind (consolidated round, 2026-12-17): staff must pick the test type
in the chosen widget first; the engine cannot set it live and fills scores/name
only, gated on that staff selection (see the English table below).

Reaching the draft: a plain returning-applicant login lands on a user-details
confirmation page with no route onward. The course Apply deep link (with its
`code1`/`code2` occurrence parameters) must be used; after login the confirmation page
then shows "Proceed to Current Application". (2026-12-18: a plain login instead
landed on User Actions with an Edit button for the existing MSc Accounting and
Finance draft, which opened Personal Details directly.)

Personal Details also carries hidden branches the section walk does not reveal
(inventoried live 2026-12-18; the page DOM holds 188 controls, 36 visible):
`#passportVisa` (passport blocks and upload) shows only when the twin residence
country `#IPQ_ADAPF01URC01` holds a non-UK-constituent value; the student-visa
function shows `#prev_visas` + `#prev_studies` (previous-UK-study block) when
`#IPQ_ADAPF01TFV01` is Yes, `#immig_status` (current immigration status) when it is
No, and hides all three (clearing their values) when it is blank. Changing
`#IPR_CODC` also populates the twin via a dialog asking whether the permanent
residence country is the same as the home-address country.

## Page-by-page inventory

### Personal Details (`SIW_IPP_USR`)

Account-held names and the date of birth are not editable boxes here; instead the form
asks correctness confirmations about them (`#IPQ_ADAPF01SNC01` surname, `#IPQ_ADAPF01FNC01`
given names, `#IPQ_ADAPF01DOB01` date of birth, `#IPQ_ADAPF01EAD01` email). Their Yes/No
option values are inverted (Y=No, N=Yes) and stay manual, as does the living-at-permanent
answer `#IPQ_ADAPF01ADS01` (same inversion; answering No reveals the contact-address
block). The editable name boxes exist hidden in the DOM (`#IPR_FNM1`, `#IPR_FNM2`,
`#IPR_SURN`) and are mapped for when they are shown.

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPR_TITL` | Title | select (15) **required** | `title` | Mapped |
| `#IPR_FNM1` / `#IPR_FNM2` / `#IPR_SURN` | First name / Middle name / Surname (hidden) | text | `givenName` / `middleName` / `familyName` | Mapped |
| `#IPR_FNM3` | Second middle name (hidden) | text | — | Manual: no CRM key |
| `#IPQ_ADAPF01PRV01` | Previous surname at 16th birthday | text | `previousName` | Mapped |
| `#IPQ_ADAPF01PRF01` | Preferred first name | text | `preferredGivenName` | Mapped |
| `#IPQ_ADAPF01GEN01` | Gender | select (Male/Female/Other) **required** | `gender` | Mapped |
| `#IPQ_ADAPF01SNC01/FNC01/DOB01/EAD01/ADS01` | Correctness and living-at confirmations | selects **required** | — | Manual: inverted Yes/No values; staff confirm |
| `#IPR_CODC` | Country (permanent home) | select (251) **required** | `permanentCountry` | Mapped (single target only, Batch A r4: the twin `#IPQ_ADAPF01URC01` below is manual/blocked — paired filling could contradict a locked/disabled twin holding a different country). Live follow-up 2026-12-17: this 251-option list splits the UK into England/Scotland/Wales/Northern Ireland with no "United Kingdom" umbrella option, so the umbrella CRM permanent country stays manual here while a CRM value naming a list option exactly fills (verified live with an exact-match invented country; no valueMap was added) |
| `#IPR_HAD1` | House name/number and street | text **required** | `permanentAddress` | Mapped |
| `#IPR_HAD2` | Address line 2 | text | `permanentAddressLine2` | Mapped |
| `#IPR_HAD3` | City/town | text **required** | `permanentCity` | Mapped |
| `#IPR_HAD4` | County/state/province | text **required** | — | Manual: no permanent-county CRM source |
| `#IPR_HAPC` | Postal code (hidden) | text | `permanentPostcode` | Mapped |
| `#IPR_HTEL` | Primary contact number | text **required** | `phone` | Mapped |
| `#IPR_HAT3` | Alternative phone number | text | — | Manual: no second CRM phone |
| Contact block: `#IPR_CAD1`-`4`, `#IPR_COD2`, `#IPR_CAT1` (revealed by the living-at answer) | House/street, line 2, city, county, country, phone | text/selects | `location`, `addressLine2`, `city`, `state`, `countryName` | Mapped except `#IPR_CAT1` contact phone (manual) |
| `#IPR_HAEM` | Email address (hidden) | email | `email` | Mapped |
| `#IPQ_ADAPF01DSB01` | Disability/special needs | select (12) **required** | — | Manual: sensitive declaration |
| `#IPQ_ADAPF01ETH01` | Ethnic origin | select (22) **required** | `ethnicity` | Mapped when the CRM exposes it |
| `#IPQ_ADAPF01STU01` | Previously studied/currently studying at ARU? | select Yes/No **required** | `previouslyApplied` | Mapped |
| `#IPQ_ADAPF01AGS01` | Education agent supporting you? | select Yes/No **required** | — | Manual: no CRM agent flag; the revealed agent picker is an id-less chosen search box, blocked by aria-label |
| `#IPQ_ADAPF01NAT01` | Nationality | demonym select (223) **required** | `nationality` | Mapped |
| `#IPQ_ADAPF01NAT02` | Dual nationality | select | — | Manual: no second-nationality CRM source; blocked so it cannot take `nationality` |
| `#IPQ_ADAPF01COB01` | Country of birth | select (253) **required** | `countryOfBirth` | Mapped for an explicit CRM birth country only, through strict country matching (`strictCountryOptions` + `derivedKeyExclusions`, Batch A review: no nationality fallback for ARU) |
| `#IPQ_ADAPF01URC01` | Country of permanent residence | select (251) **required** | `permanentCountry` | Manual: blocked (Batch A r4) — paired fill-together removed after review found a locked/disabled twin path; revisit only with a direct-read conflict guard after live inventory of both selects' locked states/defaults. Live states 2026-12-18: both `#IPR_CODC` and `#IPQ_ADAPF01URC01` visible and enabled, both resting on England on the test draft (in agreement); changing `#IPR_CODC` populates the twin through a confirmation dialog, so a CODC-only fill can still leave the twin beside a staff-confirmed different country |
| `#IPQ_ADAPF01TFV01` | Do you require a student visa to study in the UK? | select Yes/No **required** | `requiresUkVisa` | Mapped (2026-12-18): No only for a United Kingdom national (engine derivation, LSBU pattern); every other case stays blank. Yes reveals the visa-history and previous-study blocks; No reveals the immigration-status block |
| `#IPQ_ADAPF01CIS01` / `#IPQ_ADAPF01CIS02` | Current immigration status in the UK / its expiry date (dd/mm/yyyy) | select (26) / text (revealed by TFV01=No) | — | Manual: CRM visa history measures a past visa, not this status list or a current expiry; blocked |
| `#IPQ_ADAPF01RUK03` | Date of entry to the UK | text **required** | — | Manual: no CRM source; blocked |
| `#IPQ_ADAPF01UKR01` / `#IPQ_ADAPF01RUK02` / `#IPQ_ADAPF01EUP01` | Permanently resident in UK/EU for 3 years / settled or pre-settled status / pending EU Settlement Scheme application | selects **required** | — | Manual: immigration-status answers with no CRM source; blocked |
| Passport block 1: `#IPQ_ADAPF01PSN01` / `PST01` / `PSI01` / `PSD01` / `PSE01` | Passport number / name on passport / place of issue / issue date (dd/mm/yyyy) / expiry date (dd/mm/yyyy) (revealed when URC01 is non-UK) | texts | `passportNumber` / `fullLegalName` / `passportPlaceOfIssue` / `passportIssueDate` / `passportExpiryDate` | Mapped (2026-12-18) only under the valid-passport gate (`passportGateKeys`: possession evidence plus unexpired month-precision expiry, no conflicting number on page); direct-code verified live (valid fills all five, expired fills none). Block 2 (`…02` ids, revealed by `#addPassport`) mapped round 2 from `passportNumber2` / `fullLegalName2` / `passportPlaceOfIssue2` / `passportIssueDate2` / `passportExpiryDate2` under the suffixed gate keys and a block-2 `recordGroups` guard (direct-code verified: number, place and both dates fill; the name box stays blank because no suffixed name source exists — see Tests for the record-1 gate caveat); supporting-documents upload -> passport documents |
| `#IPQ_ADAPF01VUK01` + `#IPQ_ADAPF01VUK02` | Previously granted any UK visas? (+ type/dates textarea) | select/text (revealed by TFV01=Yes) | — | Manual: no UK-specific granted-visa derivation; blocked |
| `#IPQ_ADAPF01VRF01` + `#IPQ_ADAPF01VRF02` | Ever been refused a UK visa? (+ type/date textarea) | select/textarea (revealed by TFV01=Yes) | `ukVisaRefusal` | Radio mapped (2026-12-18, Bangor UK-specific rule: Yes only from a UK refusal record, No only from an explicit no-refusal value); detail textarea manual/blocked |
| `#IPQ_ADAPF01VPD01` + `#IPQ_ADAPF01VPD02`, `#IPQ_ADAPF01VRO01` + `#IPQ_ADAPF01RES02` | Pending UK visa application? / refused a visa for another country? (+ detail textareas) | selects/texts (revealed by TFV01=Yes) | — | Manual: no CRM source for pending/other-country detail; blocked |
| `#IPQ_ADAPF01PUK01` + qualification block (`CWS01`…`VAT01`, blocks 2–5 in DOM) | Have you studied/are you studying courses in the UK? (+ UK qualification details: constituent country, chosen qualification/subject, institution, dates, grade, certificate, expected date, visa category, upload) | select/texts (revealed by TFV01=Yes; block revealed by PUK01=Yes) | `previousUkStudy` | Radio mapped (2026-12-18): Yes only when the structured previous-study destination resolves to the United Kingdom. Round 2 (2026-12-18, fields re-inventoried live): the institution text `#IPQ_ADAPF01QSN01`–`05` and the Other-subject text `#IPQ_ADAPF01QLO01`–`05` fill from `previousInstitution{,2..5}` / `previousSubject{,2..5}` under per-block `recordGroups` guards (block 1 direct-code verified; blocks 2–5 fill when staff reveal them). Everything else stays manual/blocked: constituent-only country list the umbrella value cannot name, chosen qualification/subject lists (hidden chosen selects), qualification title text (no previous-title key), course dates and grade (previous-study records carry no dates/grade key — inventoried, no source), certificate answer, expected date, and visa category (no key naming the 30-option list) |
| `#IPQ_ADAPF01RUK01` | Residence category (EEA/Swiss, refugee, settled, …) | select (14) **required** | — | Manual: immigration category, no CRM source |
| `#IPQ_ADAPF01PRM01` | Professional/regulatory body membership | select Yes/No **required** | — | Manual: application answer |
| `#IPQ_ADAPF01STU02` | ARU Student ID number (revealed by STU01=Yes) | text (hidden) | — | Manual (2026-12-18): no CRM key holds an ARU student id; blocked |
| `#IPQ_ADAPF01AGN01` / `#IPQ_ADAPF01AGN02` | Agent chosen search (591) / agency name and office location (revealed by AGS01=Yes) | chosen select / text | — | Manual: staff pick the registered agent in the chosen widget; the free text asks name *and* office location, which no CRM value settles; blocked |
| `#IPQ_ADAPF01PRB01` / `#IPQ_ADAPF01PRN01` | Professional/regulatory body name / registration number (revealed by PRM01=Yes) | texts | — | Manual: no CRM source; blocked |
| `#IPQ_ADAPF01RTE01` | Please retype your email address (hidden) | text (hidden) | — | Manual: staff retype confirmation; blocked |

### Education (`siw_ipp_cgi.start`, qualification block 1)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPQ_ADAPF01QUC01` | Country where studied | chosen select (251) **required** | — | Manual: institution country is not the residence country; the CRM emits no study-country key |
| `#IPQ_ADAPF01QUA01` | Qualification | chosen select (293) **required** | — | Manual (Batch A review 2026-12-17): hidden chosen select excluded by the scanner, so no exact visible label can be required yet; blocked |
| `#IPQ_ADAPF01SUB01` | Subject | chosen select (544) **required** | — | Manual (Batch A review): same chosen-widget reason; blocked |
| `#IPQ_ADAPF01QUS01` | Institution/school name | text **required** | `institutionName` | Mapped |
| `#IPQ_ADAPF01QUB01` | Course start date (dd/mm/yyyy) | text **required** | `startDate` | `textDateFormats` DD/MM/YYYY; month-precision CRM dates stay blank for staff |
| `#IPQ_ADAPF01QUE01` | Course end date (dd/mm/yyyy) | text **required** | `endDate` | As above |
| `#IPQ_ADAPF01GRU01` | Final/predicted grade | text **required** | `grade` | Mapped |
| `#IPQ_ADAPF01GRD01` | Grade-type select (hidden, rebuilt by qualification) | select | — | Manual: blocked |
| `#IPQ_ADAPF01QCM01` | Received final certificate/transcript? | select Yes/No **required** | — | Manual (Batch A review 2026-12-17): a past course end date does not prove the final certificate/transcript was received while results may be pending; blocked |
| uploads, clone/remove qualification buttons | — | file/button | — | Manual |
| `#IPQ_ADAPF01HQY01` | Tick to confirm highest qualification listed | checkbox **required** | — | Manual: declaration checkbox |
| `#IPQ_ADAPF01LEI01` (+ revealed `#IPQ_ADAPF01WUI01`, `#IPQ_ADAPF01HEP01`, `#IPQ_ADAPF01WHE01`) | Last-institution type / which UK institution | selects **required** | — | Manual: no CRM source |
| `#IPQ_ADAPF01ULN01` | Unique Learner Number | text | — | Manual: no CRM key |
| `#IPQ_ADAPF01APL01` | Admission with credit consideration | select **required** | — | Manual: application answer |
| `#IPQ_ADAPF01PRE01` | Pre-sessional English consideration | select **required** | — | Manual: application wish |

Blocks 2-10 share the same id pattern in the DOM (re-verified live 2026-12-18).
Round 2: blocks 2-5 fill simultaneously from `institutionName{2..5}` /
`grade{2..5}` / `startDate{2..5}` / `endDate{2..5}` (text dates) under per-block
`recordGroups` guards, revealed by the clone button; blocks 6-10 stay blocked
(the reader copies at most five education records). The qualification, subject
and study-country chosen lists, grade-type select and certificate answer stay
manual on every block.

English Language Qualifications (revealed by `#IPQ_ADAPF01ELT01` "Do you have an English
language test/exam result?" → `englishTestTaken`):

| Control | Label | CRM key | Status |
|---|---|---|---|
| `#IPQ_ADAPF01ELP01` | Test/exam | `englishTestType` | Manual (staff-picked, consolidated round 2026-12-17): hidden chosen select excluded by the scanner while ARU is active, so the engine cannot set it live — verified live that a staff/widget preset is required for the gate and the scores then fill. The category answer (exact IELTS Academic / bare IELTS / PTE Academic / TOEFL iBT / bare TOEFL names only; anything else "Other English qualification/test") is still derived for `testBodyGatePasses`, and the `selectorOverrides` entry is kept inert as a fill target for exactly that reason: `withDerivedKeys` derives `englishTestType` from `englishTestName` only when the key is mapped, so removing the entry would leave the gate with no expected exam and the scores/name would never fill. The engine fills scores/name only, gated on the staff-picked selection |
| `#IPQ_ADAPF01NOT01` | Name of test/exam (revealed by Other) | `otherEnglishLanguageExperience` | Mapped (CRM test name) only under the selected Other option and only when the Other-name box is blank or already names the copied exam (Unicode-aware whole-name comparison from a readable name box, Batch A r4); it never fills beside pre-existing populated scores while the name box is blank (`testBodyGate` + `otherNameSelector`, Batch A r3). The engine treats ARU's declared fallback wording as the Other answer it selects |
| `#IPQ_ADAPF01EOS01` | Overall Score/Grade | `overallScore` | Mapped only while the selected test type matches the copied test; for a copied exam resolving to Other, only when the Other-name box is blank or names the copied exam (Unicode-aware whole-name comparison, Batch A r4) — the shared Other option alone does not prove identity (`testBodyGate` + `otherNameSelector`, Batch A r3) |
| `#IPQ_ADAPF01ELS01/ELR01/ELL01/ELW01` | Speaking/Reading/Listening/Writing scores | `speakingScore` / `readingScore` / `listeningScore` / `writingScore` | Mapped only under the matching selected test type, with the same Other-name identity guard as the overall score (Batch A r3) |
| `#IPQ_ADAPF01ELD01` | Date of test/exam result | `testDate` | Mapped (2026-12-18) under the same `testBodyGate` as the scores: the label carries no format hint, but live the box runs the portal datepicker (`dd/M/yy`, read from the widget itself — the same widget as the (dd/mm/yyyy)-labelled boxes), and a direct-code fill written `15/01/2026` was accepted and redisplayed `15/Jan/2026`. Declared DD/MM/YYYY in `textDateFormats`; month-precision CRM test dates stay blank |
| `#IPQ_ADAPF01ETN01`, `#IPQ_ADAPF01ELC01` | Test report number, country where taken | — | Manual: no CRM key |
| `#IPQ_ADAPF01ELE01`, `#IPQ_ADAPF01ECT01`, `#IPQ_ADAPF01EEP01` | Booked/planned-test branch | — | Manual: blocked |

### Experience (employment block 1)

| Control | Label | CRM key | Status |
|---|---|---|---|
| `#IPQ_ADAPF01EMN01` | Organisation Name | `cvCurrentEmployer` | Mapped |
| `#IPQ_ADAPF01EMT01` | Job Title | `cvCurrentJobTitle` | Mapped |
| `#IPQ_ADAPF01EMB01` / `#IPQ_ADAPF01EME01` | Start/End Date (dd/mm/yyyy) | `cvWorkStartDate` / `cvWorkEndDate` | `textDateFormats`; month-precision CRM dates stay blank |
| `#IPQ_ADAPF01EMR01` | Responsibilities (max 249 chars) | — | Manual: no CRM duties key |
| `#IPQ_ADAPF01EMA01` | Employer Address | — | Manual: no CRM source |
| `#IPQ_ADAPF01EMC01` | Country (employer country) | — | Manual: bare "Country" label must not take the residence country; the CRM emits no employment-country key |
| `#IPQ_ADAPF01EOE01` | Other relevant experience | — | Manual: free text |
| CV upload | — | — | Manual |

Blocks 2-5 in the DOM (2026-12-17 live inventory) fill from
`cvCurrentEmployer{2..5}` / `cvCurrentJobTitle{2..5}` / `cvWorkStartDate{2..5}` /
`cvWorkEndDate{2..5}` (round 2) under per-block `recordGroups` guards;
responsibilities, employer address and employer country stay manual on every
block (no CRM source). The Experience page did not load this round (section
validation), so the block 2-5 fill is config-only until the post-build retest
— their ids are the inventoried block-1 pattern with the block number.

### Personal Statement

`#IPQ_ADAPF01STM01` "Personal Statement (maximum 2000 words)" textarea → `personalStatement`.
Mapped. (Walking past this required section used a clearly-labelled test placeholder
statement in the test draft; see Tests below.)

### Fee Details

| Control | Label | CRM key | Status |
|---|---|---|---|
| `#IPQ_ADAPF01WPF01` | Who will be paying your fees? (12 options incl. Yourself/ Family, Employer / Sponsor / Government Sponsor, Student Finance Direct) | `funding` | Self-funded and government-sponsored CRM values only (`valueMaps`); loan/bursary/employer splits stay manual |
| `#IPQ_ADAPF01EPP01` | Partner-institution free text | — | Manual |

### Referees (one referee block)

| Control | Label | CRM key | Status |
|---|---|---|---|
| `#IPQ_ADAPF01RON01` | Name | `referenceName` | Mapped (single full-name box; reference record only) |
| `#IPQ_REF_EMAIL1` | Official Email | `referenceEmail` | Mapped |
| `#IPQ_ADAPF01ROT01` | Telephone | `referencePhone` | Mapped |
| `#IPQ_ADAPF01ROP01`, `#IPQ_ADAPF01ROL01` | Position, Relationship to applicant | — | Manual: no CRM source |
| `#IPQ_ADAPF01ROA01`-`05`, `#IPQ_ADAPF01ROC01` | Referee address lines and country | — | Manual: no CRM source |

### Checklist and Declarations

`#IPQ_ADAPF01UAS01` and `#IPQ_ADAPF01IPC01` declaration checkboxes and
`#submitbutton`: manual, never touched.

## Text dates

Qualification and employment date boxes carry `(dd/mm/yyyy)` in their own labels;
`textDateFormats` declares DD/MM/YYYY for those four boxes. CRM education/work dates
are month precision, so they stay blank for staff (no invented day). The English test
date box (`#IPQ_ADAPF01ELD01`) showed no format hint or placeholder at inventory; on
2026-12-18 its live datepicker format was read from the widget (`dd/M/yy`, identical
to the labelled boxes' widget) and a direct-code DD/MM/YYYY write was accepted and
redisplayed in picker format, so the test date is mapped under `testBodyGate` with
DD/MM/YYYY declared. Passport issue/expiry boxes (`#IPQ_ADAPF01PSD01`/`PSE01`) carry
`(dd/mm/yyyy)` in their labels and are declared the same way under the passport gate.

## Uploads

File inputs are plupload widgets (hidden inputs the extension never fills live;
staff attach in the portal UI, where the popup suggests a CRM/Campora document group
from the field context for staff to confirm). Inventoried live 2026-12-18 by section:
Personal Details 2 — "Supporting documents - Passport and immigration details"
(passport group) and "Supporting documents - UK Qualifications and Courses" (edu
group); Education 3 (qualification supporting documents, edu group); Experience 1
(CV upload, cv group); Personal Statement 1 (statement upload, additional group).
Fee Details, Referees and Checklist carry none.

## Explicitly not auto-filled

| Control | Reason |
|---|---|
| Name/date-of-birth/email correctness confirms, living-at-permanent answer | Inverted Yes/No values; staff confirm the account values |
| Disability, residence category, professional-body membership | Sensitive/application answers |
| Dual nationality | Must never take the first nationality |
| Agent answer and agent picker | No CRM agent flag |
| Study country, grade-type select, last-institution type, ULN, admission-with-credit, pre-sessional | No CRM source |
| Qualification and subject chosen lists (`#IPQ_ADAPF01QUA01`/`SUB01`) | Batch A review: hidden chosen selects, no exact visible label requirement yet |
| Received final certificate/transcript | Batch A review: past end date cannot prove receipt |
| Birth country from nationality | Batch A review: no fallback for ARU; explicit CRM birth country only (strict) |
| Test scores / Other-test name under a mismatched selected exam, and under Other when the Other-name box names a different exam (or, for the name, beside pre-existing populated scores with a blank name box) | Batch A r3: `testBodyGate` + `otherNameSelector` compares exam identity beyond the shared Other option; a mismatched identity stays manual |
| Test-type chosen select (`#IPQ_ADAPF01ELP01`) | Consolidated round 2026-12-17: hidden chosen select excluded by the scanner while ARU is active, so staff pick the test type in the widget first; the engine cannot set it live (its mapping is retained inert for the gate derivation — see the English table) |
| Test report number, test country, booked-test branch | No CRM key (the test date is now mapped under its gate, above) |
| UK entry date, 3-year residence, settled/pending EU statuses, current immigration status and expiry, granted/pending/other-country visa details, previous-UK-study block fields other than institution/Other-subject texts (country, chosen lists, title, dates, grade, certificate, expected date, visa category), ARU student id, agent picker/agency text, professional-body name/number, email retype | 2026-12-18: no settling CRM source (or a staff chosen pick); blocked explicitly so revealed branches cannot take generic fills. Passport block 2 and the previous-UK-study institution/Other-subject texts now fill from their own records (round 2) |
| Responsibilities, employer address/country, other-experience text | No CRM source |
| Partner-institution free text | No CRM source |
| Referee position/relationship/address | No CRM source |
| Declaration checkboxes, submit, Save/Next navigation buttons | Draft-only policy |
| Qualification blocks 6-10 (blocks 2-5 fill from the suffixed records, round 2) | The reader copies at most five education records, so no source exists for blocks 6-10 |
| Employment responsibilities/address/country on every block | No CRM source (employer/title/dates fill blocks 1-5, round 2) |

## Tests and live checks

- **Live inventory (2026-12-17).** All seven sections walked on the signed-in test draft
  (Accounting and Finance MSc, Chelmsford). Conditional reveals verified transiently
  (contact address, agent picker, English test block and its Other name box) and restored.
- **Test-draft data saved:** a placeholder personal statement ("Test statement placeholder
  for portal mapping inventory - to be replaced.") was saved to pass the required
  statement section, and "Yourself/ Family" was saved as the fee payer to reach Referees.
  No other section values were saved; nothing was submitted.
- **Batch A fix round (2026-12-17).** Independent review narrowed this map: qualification
  and subject chosen lists manual, certificate-received answer manual, birth country
  explicit-only (strict), test scores/name gated by the selected exam matching the
  copied test (with the Other-identity guard below), the permanent-country twin
  select manual (see r4 below), and the Other-test name now follows
  the declared fallback wording. See APPROVED-RULES.md, "Batch A fix round".
- **Batch A r3 fix round (2026-12-17).** Exam identity beyond the option: for a
  copied exam resolving to Other, scores and the Other name fill only when the
  Other-name box is blank or names the copied exam, and the name does not fill
  beside pre-existing populated scores while the name box is blank
  (`testBodyGate.otherNameSelector`; comparison hardened in r4 below).
  Permanent-country pairing was superseded in r4 below (single target only).
- **Batch A r4 parent fixes (2026-12-17).** Other-name comparison is now
  Unicode-aware whole-name equality from a readable name box (fail-closed when
  the matched control has no readable string value), so punctuation variants
  match while distinguishing characters survive. Permanent-country paired
  filling removed: only `#IPR_CODC` fills; `#IPQ_ADAPF01URC01` is
  manual/blocked after review showed a visible disabled/locked twin could be
  contradicted. Split-date conflict comparison now tests the selected option
  itself (duplicate options for the same part agree).
- **Follow-up (2026-12-17, direct-code path on `dist/chrome` via the reconstructed
  public Apply deep link, no saves).** IPR-route regression (4c): on Personal
  Details the mapped config engaged — only mapped keys filled, the inverted
  confirmations (`#IPQ_ADAPF01SNC01/FNC01/DOB01/EAD01/ADS01`) and the twin
  `#IPQ_ADAPF01URC01` stayed blank/untouched, and no generic guesses were made.
  `#IPR_CODC` filled for an invented CRM value naming a list option exactly, but
  the test persona's umbrella permanent country did **not** fill: the 251-option
  list splits the UK (England/Scotland/Wales/Northern Ireland, no umbrella
  option), the same proven cause as Bradford/Brunel/Keele residence lists, so it
  stays manual for that value with no config change. Note the live Personal
  Details pathname is `SIW_IPP_USR` (the added `SIW_IPP_IPR` matcher is in dist
  but no `SIW_IPP_IPR` page was reachable on this route). English mapped-mode
  cases (4d): **not run** — Education is unreachable from Personal Details
  without a section-save form POST to `siw_ipp_cgi.start` (section links post
  the current section; a direct GET to `siw_ipp_cgi.start` returns a System
  error page), and saving solely to retest was out of bounds for this run. The
  five gate cases (named exam; Other blank/differing/matching name; blank name
  beside populated scores) remain for a future walk that may save section
  movement, or a parent-run retest.
- **Consolidated round (2026-12-17, live finding).** `#IPQ_ADAPF01ELP01` verified as a
  hidden chosen select excluded from the scanner while ARU is active, so the engine
  cannot set `englishTestType` live: a staff/widget preset of the test type is
  required for the gate, and the scores then fill. The mapping is kept inert (it is
  load-bearing for the `categoryAnswers` derivation `testBodyGatePasses` reads —
  removing it would stop that derivation and the gate would never pass), and the
  docs now state the staff-first step instead of claiming the engine sets the type.
- **Full-coverage round (2026-12-18).** Signed in with the test account; walked
  Personal Details (188 DOM controls incl. hidden branches), Education, Experience,
  Personal Statement, Fee Details, Referees and Checklist (section-link navigation
  on pristine loaded forms only; every transient reveal was discarded by navigating
  away unsaved — nothing was saved or submitted by this round). Newly mapped:
  `requiresUkVisa`, `ukVisaRefusal`, `previousUkStudy`, passport block 1 under
  `passportGateKeys`, and the English test date under `testBodyGate`; the new manual
  branches are blocked explicitly. Direct-code checks (engine+configs injected,
  in-page only): E1 engine alone cannot set the hidden chosen test-type select
  (scores/date stay blank — staff-pick-first confirmed); E2 with IELTS Academic
  preset, all five scores fill and the test date writes and redisplays in picker
  format; E3 TOEFL preset beside an IELTS record fills nothing. Passport: valid
  record fills number/name/place/issue/expiry, expired record fills none. Derivations:
  British nationality fills visa-required No; with visa-required preset Yes, previous
  UK study fills Yes (UK destination) and UK refusal fills No (explicit no-refusal).
  Twin country live states: both selects visible/enabled and agreeing (England).
  Still manual whole groups: NO-SOURCE (disability, residence category, UK entry/
  status dates, visa-history details, student id, agency text, professional body,
  ULN, credit/pre-sessional wishes, employer address/country, duties, referee
  position/relationship/address, partner text), SEMANTICS-DIFFER (study country,
  certificate-received, employment country, permanent county, dual nationality,
  inverted account confirmations and living-at answer), CANT-SET (qualification,
  subject and study-country chosen lists; test-type chosen select — staff pick
  first, gates then apply), SUBMIT-STEP (declarations, submit and navigation).
  Qualification blocks 2–10 and employment blocks 2–5 remain one-record manual
  (simultaneous multi-record fill unproven; see Bradford's ENGINE-BLOCKER spec).
- **Round 2 multi-record (2026-12-18, direct-code path on source configs, no
  saves beyond section navigation).** Signed in with the test account; Personal
  Details and Education loaded and were re-inventoried (previous-UK-study fields
  and labels, passport block 2, education blocks 1-10; Experience could not be
  reached — its section link validates Education's required answers, which stay
  blank on the test draft — so employment blocks 2-5 rest on the 2026-12-17
  inventory). Reaching Education used the section-link POST after transiently
  setting four placeholder answers in-page; that POST saved those four test-draft
  answers (test draft only, no applicant data). Direct-code probes (source
  engine+config injected in-page, discarded by reload/navigation):
  Education blocks 1-3 filled simultaneously (12 controls: institution, grade and
  both dates per block, dates redisplayed in picker format), block 4 stayed blank
  with no record-4 source and block 6 (`institutionName6`) never filled; a
  mismatched preset institution in block 2 left the whole block manual.
  Passport blocks 1+2 filled together (block 1 all five; block 2 number, place
  and both dates — the suffixed dates only fill with the new pinned
  `selectorOverrides` entries, since suffixed keys match no label synonym);
  block-2 name stayed blank (no suffixed name source: `fullLegalName2` derives
  from a suffixed name view the reader does not supply). Previous-UK block 1
  institution filled; its Other-subject text stayed hidden under every reveal
  tried (PUK=Yes, Other-qualification pick — there is no exact "Other" subject
  option), so `previousSubject` mapping rests on the staff-reveal-then-fill
  pattern, and blocks 2-5 stayed hidden (staff reveal first). Engine caveat,
  recorded as a spec for the operator: the suffixed passport gate still
  evaluates record 1's validity — a probe with a valid record 1 beside an
  expired record 2 filled the expired block-2 dates/number (per-record validity
  needs an engine change; `withDerivedKeys` already derives `hasPassport2`).
- **Not done.** A live Copy/Autofill run with the built extension (needs `/build` first).
  Post-build live-test checklist (r3 cases, not provable from source): named-exam
  gate with the test type staff-picked in the chosen widget first (IELTS
  Academic/PTE Academic/TOEFL iBT), scores filling only under that selection; Other with blank name and blank
  scores fills both; Other with an existing different name blocks scores and name;
  Other with a blank name beside pre-existing populated scores blocks the name;
  Other with a matching existing name allows blank scores. Country: only
  `#IPR_CODC` fills; confirm `#IPQ_ADAPF01URC01` stays blank/manual and record
  both selects' locked states and resting defaults live.
- **Chosen-list fills** are no longer claimed: the qualification/subject hidden
  selects are excluded by the scanner, so they stay manual until an exact visible
  label can be required.
