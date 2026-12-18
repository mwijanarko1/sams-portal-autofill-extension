# Keele University portal field map

Mapping update: 2026-12-18 (round 2, multi-record). Full map implemented from a live inventory of all nine tabs, re-walked live 2026-12-18; suffixed blocks Q2–Q10, E2–E5, finance rows 2–4 and referee split names (R1+R2) mapped simultaneously and direct-code verified live the same day.
**Origin:** `https://scims.keele.ac.uk`
**Login used for inventory:** test account (email username) at `/urd/sits.urd/run/siw_ipp_lgn.login`
**Inventory date:** 2026-12-17 (signed in via the Accounting and Financial Management MSc Apply route); re-walked 2026-12-18 on the same test draft (367 non-hidden controls in the one DOM)
**Config:** `config/portals/keele.js` (registered in `popup.js` PORTAL_FILES and `config/allowlist.js` portalOrigins; panel-scoped overrides with `allowedContainers` since 2026-12-18; popup-button test pending the operator's `/build`)
**Raw captures:** not in this repository; this document records the inventory by result.

## Journey shape

Themed SITS e:Vision IPP ("My Keele Application"). One document (`SIW_IPP_IPR`) holds all
nine tabs (1. Personal, 2. Course, 3. Qualifications, 4. Employment, 5. Statement,
6. Finance, 7. Referees, 8. Additional, 9. Declaration); tabs switch panels without
leaving the page. A "Save and return later" button (`#navBarSaveButton`) persists the
draft. Dates are single text boxes in `dd/mm/yyyy` (verified by placeholder and by the
account date-of-birth value), not split selects.

## Page-by-page inventory

### 1. Personal

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPR_TITL` | Title | select (18) | `title` | Mapped |
| `#IPR_FNM1` | Forename | text | `givenName` | Mapped |
| `#IPR_FNM2` | Forename (2) | text | `middleName` | Mapped |
| `#IPR_FNM3` | Forename (3) | text | — | Manual: no CRM key |
| `#IPR_FUSD` | Known as | text | — | Manual: no CRM preferred-name wording match (kept blocked as on Manchester) |
| `#IPR_SURN` | Surname | text | `familyName` | Mapped |
| `#IPQ_OLA_PREV_SNA` | Previous Surname | text | `previousName` | Mapped |
| `#IPR_GEND` | Gender | select (5) | `gender` | Mapped |
| `#IPR_DOB` | Date of Birth | text `dd/mm/yyyy` | `dateOfBirth` | Mapped via `textDateFormats` |
| `#IPQ_OLA_PRS_CODE` | Staff Reference Number | text | — | Manual: no CRM key |
| `#IPQ_OLA_FEE_STAT` | Fee Classification (UK/International) | select | — | Manual: fee classification has no approved derivation |
| `#IPQ_OLA_ENTRYDAT` | Date first came to live in the UK (born outside UK) | text date | — | Manual: no CRM key |
| `#IPQ_OLA_NAT` | Nationality | country select (226) | `nationality` | Mapped |
| `#IPQ_OLA_NO_PPORT` | I do not have a current passport | checkbox | — | Manual: assent checkbox; the engine never fills checkboxes |
| passport upload button | Upload Passport | button/file | — | Manual |
| `#IPQ_OLA_COB` | Country of Birth | select (278) | `countryOfBirth` | Mapped for an explicit CRM birth country only, through strict country matching (`strictCountryOptions` + `derivedKeyExclusions`, Batch A review: no nationality fallback for Keele) |
| `#IPQ_OLA_COD` | Country of Domicile | select (251) | `currentDomicile` | Derived from the CRM present address country. Live follow-up 2026-12-17: this 251-option list splits the UK into England/Scotland/Wales/Northern Ireland with no "United Kingdom" umbrella option (the 278-option birth-country list does carry it), so an umbrella CRM domicile country has no single exact option and stays manual here |
| `IPQ_OLA_PREVAPP` radios | Have you previously applied to/studied at Keele University? | radios Yes/No | `previouslyApplied` | Mapped (institution-specific wording, Manchester pattern); revealed `#IPQ_OLA_PRVSTID` student-number box blocked |
| `IPQ_OLA_PRVUCAS` radios | Have you applied via UCAS? | radios Yes/No | — | Manual: no CRM key; revealed `#IPQ_OLA_PRVUCID` blocked |
| `IPQ_OLA_NEEDVISA` radios (hidden immigration branch) | Do you require a visa to enter or remain in the UK? | radios Yes/No | `requiresUkVisa` | Mapped 2026-12-18: No only for a UK national, blank otherwise. Branch did not reveal on the 2026-12-18 test draft (nationality/domicile changes and the visa upload popover tried), so the fill is inventory-mapped but live-unverified |
| `IPQ_OLA_UKENTRY` radios (hidden branch) | Have you ever been refused entry or leave to remain in the UK? | radios Yes/No | `ukVisaRefusal` | Mapped 2026-12-18 (Bangor UK-specific rule); same unrevealed-branch caveat |
| `IPQ_OLA_PRESTUDY` radios (hidden branch) | Have you ever previously studied in the UK? | radios Yes/No | `previousUkStudy` | Mapped 2026-12-18: Yes only when the structured previous-study destination is the UK; same caveat |
| `IPQ_OLA_PENDVISA`, `IPQ_OLA_CURRVISA`, `IPQ_OLA_APPUKEU` radios (hidden branch) | Current/pending UK visa application? Currently has a UK study visa? Ever applied to enter/remain in the UK/EU? | radios | — | Manual — NO-SOURCE (no derivation settles current/pending status or an ever-applied history) |
| `#IPQ_OLA_NINO` (hidden branch) | National Insurance Number | text | — | Manual — NO-SOURCE (sensitive identifier; no CRM key) |
| passport/visa uploads (hidden branch buttons) | Upload Passport / Previous Visa / Visa | buttons + files | — | Manual attach; expected groups `passport`, `visa_history` |

Home address (permanent) and contact address (present) each carry five lines, a country
select (251 options each) and, for the contact block, a postcode. The home postcode
(`#IPR_HAPC`) is revealed by the "Is this a UK address?" radio; there is no city control
in either block.

| Control | CRM key | Status |
|---|---|---|
| `#IPR_HAD1`-`4` | `permanentAddress` + lines 2-4 | Mapped (line 5 manual) |
| `#IPR_HAPC` | `permanentPostcode` | Mapped (revealed by the UK-address radio; two passes) |
| `#IPR_CODC` | `permanentCountry` | Mapped for exact-match values; same 251-option split-UK list as `#IPQ_OLA_COD`/`#IPR_COD2`, so the umbrella CRM permanent country stays manual (follow-up 2026-12-17; no valueMap exists that can name it safely) |
| `#IPR_CAD1`-`4` | `location` + lines 2-4 | Mapped (line 5 manual) |
| `#IPR_CAPC` | `postcode` | Mapped |
| `#IPR_COD2` | `countryName` | Mapped for exact-match values; same 251-option split-UK list as `#IPR_CODC`, so an umbrella CRM present country stays manual for the same reason (follow-up 2026-12-17) |
| `#IPR_HAT3`, `#IPR_HTEL` | `phone` | Mapped |
| `#IPR_HAEM` | `email` | Mapped |
| `#IPR_CAT1`, `#IPR_CAT3`, `#IPR_CAEM` | — | Manual: correspondence contacts have no separate CRM source |
| `IPQ_OLA_SAMEHOME` checkbox, `IPQ_OLA_HADD_UK_*`, `IPQ_OLA_CADD_UK_*` radios | — | Manual: assent/UK-address answers stay for staff (no approved derivation in the engine) |

### 2. Course

Read-only selected-course displays (`#facultyName`, `#schoolName`, `#progName`,
`#crsName`, `#intAwdName`, `#crsLength`) are blocked so the programme display can never
take a CRM course value. `#IPQ_OLA_MOA` (Mode of Attendance) and `#IPQ_OLA_STARTMTH`
(Start Date) are occurrence choices for the draft already started: manual. The rest of
the panel (specific start date, apprenticeship-studentship radios, topic reference,
CPD/emergency contact and registration number) stays manual whole: the panel sits
outside `allowedContainers` since 2026-12-18.

### 3. Qualifications (block 1 of 10 in the DOM)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `IPQ_OLA_Q1_AORP` radios | Type of Qualification (Academic/Professional) | radios | — | Manual (Batch A review 2026-12-17): any nonempty CRM degree answered Academic, including professional qualifications; blocked |
| `#IPQ_OLA_Q1_BODY` | Awarding Body | text | — | Manual: names the awarding university; the CRM institution field does not settle it (LSBU exam-board precedent) |
| `#IPQ_OLA_Q1_EQEN` | Qualification | text | `degree` | Mapped |
| `IPQ_OLA_Q1_OUTC` radios | Qualification Outcome Known? / completed? | radios Yes/No | — | Manual (Batch A review 2026-12-17): a definitely-past end date does not prove the outcome is known while results may be pending; blocked |
| `#IPQ_OLA_Q1_RES` | Grade/Class/GPA/Final Result Awarded | text (revealed by Outcome=Yes) | `grade` | Mapped 2026-12-18 under the `obtainedQualification` control gate: fills only when the CRM end date is definitely in the past, so a predicted grade (future/unsettled end date) stays blank. Staff still answer Outcome Known themselves; the revealed box then fills on the next pass (direct-code verified both ways, see Tests). A Q1 record guard (degree/subject/year/dates must match the copied record) was added 2026-12-18; a stale predicted grade remains possible if staff answers Outcome Known while results are pending — CRM carries no finality marker (accepted residual, Codex re-review) |
| `#IPQ_OLA_Q1_YEAR` | Year Awarded | text | `graduationYear` | Mapped |
| `#IPQ_OLA_Q1_MOA` | Mode of Attendance | select FT/PT | — | Manual: no CRM key |
| `#IPQ_OLA_Q1_SDAT` / `#IPQ_OLA_Q1_EDAT` | Start Date / End Date | text `dd/mm/yyyy` | `startDate` / `endDate` | Mapped via `textDateFormats`; month-precision CRM dates stay blank for staff (Chester pattern) |
| `#IPQ_OLA_Q1_SUBJ` | Subject | text | `major` | Mapped |
| `#IPQ_OLA_Q1_UNIT` | Units Taken | text | — | Manual: no CRM key |
| `#IPQ_OLA_Q1_QNUM` | Professional Registration Number (hidden until Professional) | text | — | Manual: no CRM key |
| `IPQ_OLA_FST_LANG` radios | Is English your first language? | radios Yes/No | `englishFirstLanguage` | Mapped (CRM rarely emits it; Manchester pattern). A No answer reveals the English branch below, so the key is declared in `revealingKeys` |
| `IPQ_OLA_EL_HEQ` radios | Do you have an English Language qualification? | radios Yes/No | `englishTestTaken` | Mapped 2026-12-18 (Yes only when the CRM holds a test record); its Yes reveals the type/date/score boxes |
| `#IPQ_OLA_EL_QUAL` | Qualification (English test type) | select (12) | `englishTestType` | Mapped via `categoryAnswers`: leading-token IELTS/PTE/TOEFL/GCSE/iGCSE rules, CAE by token, fallback Other |
| `#IPQ_OLA_EL_DOA` | Date of award | text `dd/mm/yyyy` | `testDate` | Mapped via `textDateFormats` (labelled by the award; synonym added), fills only under `testBodyGate`; month-precision CRM dates stay blank |
| `#IPQ_OLA_EL_GRADE` / `#IPQ_OLA_EL_READ` / `#IPQ_OLA_EL_WRITE` / `#IPQ_OLA_EL_LIST` / `#IPQ_OLA_EL_SPEAK` | Overall / Reading / Writing / Listening / Speaking | text | `overallScore` / `readingScore` / `writingScore` / `listeningScore` / `speakingScore` | Mapped, gated by `testBodyGate` and a `recordGroups` sitting guard (a populated value from another sitting leaves the whole branch manual) |
| `#IPQ_OLA_EL_QUOTH` | Other qualification | text | `otherEnglishLanguageExperience` | Mapped only when the type answer is the Other fallback, gated |
| `#IPQ_OLA_ELAREF` | Test Reference Number | text | — | Manual — NO-SOURCE |
| `IPQ_OLA_EL_TAKE` branch (`#IPQ_OLA_EL_QTTK`, `#IPQ_OLA_EL_TKDT`, `#IPQ_OLA_EL_QTOTH`) | Planning to take an English qualification? | — | — | Manual — SEMANTICS-DIFFER: a future intention, not the taken-test record |
| `IPQ_OLA_TOEIC` (+ `#IPQ_OLA_TOEIC_DT`) | Ever taken a TOEIC examination? | radios + date | — | Manual — NO-SOURCE: no derivation answers a TOEIC-specific history |
| `IPQ_OLA_EL_APPLY` radios | Wish to apply for a pre-sessional English course? | radios | — | Manual — NO-SOURCE: application wish |

There is no institution-attended box in the qualification block. Blocks 2-10 share the
same ids with suffix Q2-Q10 in the DOM (live-verified 2026-12-18 round 2; Q11 absent)
and map simultaneously from suffixed CRM keys: `degree<n>` → `#IPQ_OLA_Q<n>_EQEN`,
`major<n>` → `#IPQ_OLA_Q<n>_SUBJ`, `graduationYear<n>` → `#IPQ_OLA_Q<n>_YEAR`,
`startDate<n>`/`endDate<n>` → `#IPQ_OLA_Q<n>_SDAT`/`_EDAT` (suffixed `textDateFormats`,
same month-precision rule as block 1) and `grade<n>` → `#IPQ_OLA_Q<n>_RES` under the
same `obtainedQualification` gate as block 1 plus a per-block `recordGroups` guard.
The reader copies at most five education records, so blocks 6-10 stay blank until it
copies more (their mappings are in place). The Add Qualification button (`#addQual`,
staff reveal) stays blocked. Qualification-evidence upload ("Please upload evidence
of your qualifications") is manual attach, expected group `edu` (English certificate
upload in the branch: `eng_test`).

### 4. Employment (block 1 of 5 in the DOM)

Revealed by the manual `IPQ_OLA_WORKEXP` ("Have you got any work experience?") radios;
staff answer first, then Autofill fills block 1 in a second pass. Batch A review
(2026-12-17): block 1 is guarded by an engine `recordGroups` entry — once staff open
it, any populated existing value that disagrees with the copied record (employer,
job title or either date), or that the copied record lacks, leaves the whole block
manual. When every populated existing value matches the copied record the empty
fields may still fill — so a second job for the same employer can pass when the
employer is the only populated field and matches the copied employer. The guard
compares the values already on the page against the copied record; it does not by
itself prove the existing block belongs to the same employment episode.

| Control | Label | CRM key | Status |
|---|---|---|---|
| `#IPQ_OLA_E1_ORG` | Name of employer | `cvCurrentEmployer` | Mapped |
| `#IPQ_OLA_E1_TITLE` | Job Title | `cvCurrentJobTitle` | Mapped |
| `#IPQ_OLA_E1_SDAT` / `#IPQ_OLA_E1_EDAT` | Start Date / End Date (`dd/mm/yyyy`; end date revealed when "current employer" is No) | `cvWorkStartDate` / `cvWorkEndDate` | Mapped via `textDateFormats` (month-precision CRM dates stay blank) |
| `IPQ_OLA_E1_CUREP` radios | Is this your current employer? | — | Manual: no CRM key settles it; also gates the end-date box |
| `#IPQ_OLA_E1_DESC` | Brief description of duties | — | Manual: no CRM duties key |

Blocks 2-5 (`#IPQ_OLA_E2_*` … `#IPQ_OLA_E5_*`, live-verified 2026-12-18 round 2; E6
absent) map simultaneously from suffixed keys `cvCurrentEmployer<n>` →
`#IPQ_OLA_E<n>_ORG`, `cvCurrentJobTitle<n>` → `#IPQ_OLA_E<n>_TITLE` and
`cvWorkStartDate<n>`/`cvWorkEndDate<n>` → `#IPQ_OLA_E<n>_SDAT`/`_EDAT` (suffixed
`textDateFormats`), each under the same per-block `recordGroups` guard as block 1.
Duties text stays manual — NO-SOURCE: the CRM work record carries employer,
designation and dates only, no duties key on either reader. CV upload ("Please upload
your curriculum vitae") is manual attach, expected group `cv`.

### 5. Statement

`#IPQ_OLA_PER_STMT` "Personal Statement" textarea → `personalStatement`. Mapped. The
reasons-for-studying and interests boxes (`#IPQ_OLA_STYRSNS`, `#IPQ_OLA_INT_LSR`) and
the home-institution box stay manual (different texts; panel-allowed only for the
statement box). The statement-panel upload shown on the draft is a research proposal
(manual attach, expected group `additional`), not the statement textarea's document.

### 6. Finance

`#IPQ_OLA_F1_FIN` "How will your studies be financed?" (Yourself, Student Loan Company,
Education Loan, Career Development Loan, Employer, Sponsor, Degree Apprenticeship
Employer Funded) → `funding`, self-funded CRM values only via `valueMaps`. The loan
options stay manual because one CRM loan value cannot choose between them. Row 1's
sponsor branch (sponsor name, invoice-to, split/percentage and studentship boxes)
stays manual — no CRM source. Rows 2-4 (`#IPQ_OLA_F2_FIN`-`F4_FIN`, live-verified
2026-12-18 round 2; F5 absent) map from suffixed keys `funding2`-`funding4` under the
same self-funded-only `valueMaps`; their sponsor boxes stay manual and the reader
copies one funding value today, so the rows stay blank until a further funding source
is copied (direct-code verified: a `funding2`/`funding3` probe fills Yourself). The
Add Source button (`#addFinance`, staff reveal) stays blocked. Each row's
employer/sponsor-letter upload is manual attach, expected group `additional` (one
per row).

### 7. Referees

Referee 1 email (`#IPQ_OLA_R1_EMAIL`) and telephone (`#IPQ_OLA_R1_TEL`) take only the
CRM reference record (Approved Rules). Since round 2 (2026-12-18) the split name
boxes also fill from that record: `referenceFirstName` → `#IPQ_OLA_R1_FNAME` and
`referenceLastName` → `#IPQ_OLA_R1_SNAME` via the engine split derivations (a
single-token name fills only the surname box). Referee 2 maps the same way from the
suffixed second reference record: `referenceEmail2`/`referencePhone2` →
`#IPQ_OLA_R2_EMAIL`/`#IPQ_OLA_R2_TEL` and `referenceFirstName2`/`referenceLastName2`
→ `#IPQ_OLA_R2_FNAME`/`#IPQ_OLA_R2_SNAME` (all ids live-verified 2026-12-18 round 2).
Title, job, relationship and address boxes stay manual: neither reader supplies a
referee title, job or address, and `referenceSource`'s meaning is not settled as the
relationship text, so it stays unmapped.

### 8. Additional

Manual whole (panel outside `allowedContainers`): `#IPQ_OLA_HRABTK` heard-about-Keele
select, `IPQ_OLA_DISABLED` radios and `#IPQ_OLA_DSBC` impairment description (source
choice with no CRM key; sensitive disability disclosure), plus the unique learner
number, NMC pin, GTA case and Keele-contact boxes, the care-experienced questions and
duration — none has a CRM source. File uploads manual attach: employers reference
(expected group `reference`) and further documentation (`additional`).

### 9. Declaration

`#IPQ_OLA_RD_STMT` and `#IPQ_OLA_CONTACT` checkboxes, `#submitButton`: manual, never
touched. The hidden questionnaire boxes (`#IPQ_OLA_Q1_QNUM`-`Q10_QNUM` professional
registration numbers already counted under Qualifications, `#IPQ_OLA_HOMEINST`,
`#IPQ_OLA_CPD_RNUM`) are blocked.

## Text dates

All Keele date boxes are `dd/mm/yyyy` text (placeholder-verified, including the
English date-of-award box confirmed 2026-12-18). `textDateFormats`
declares that format for date of birth, qualification start/end, the English
date of award and employment start/end. CRM education/work/test dates arrive at
month precision, so those boxes stay
blank for staff to complete rather than inventing a day; date of birth (day precision
in the CRM) fills.

## Explicitly not auto-filled

| Control | Reason |
|---|---|
| Known-as name, third forename, staff reference number | No CRM key |
| Fee classification, UK-address radios, same-as-home checkbox, no-passport checkbox | No approved engine derivation; assent answers stay manual |
| First-live-in-UK date, previous-UCAS answer/number, student-number box | No CRM key |
| Course displays, mode of attendance, start month | Read-only displays and occurrence choices |
| Awarding body, units taken, professional registration number, mode of attendance (qualifications) | No CRM source for these qualification fields |
| Type of Qualification, Outcome Known (qualifications block 1) | Batch A review stands: degree text cannot prove Academic vs Professional, and a past end date cannot prove the outcome is known; both manual. The final grade now fills under the obtainedQualification gate (definitely-past end date) once staff answer Outcome Known |
| Birth country from nationality | Batch A review: no fallback for Keele; explicit CRM birth country only (strict) |
| Qualification blocks 6-10 | Mapped from suffixed keys since round 2, but the reader copies at most five education records, so they stay blank until it copies more |
| Finance rows 2-4 | Mapped from `funding2`-`funding4` since round 2, but the reader copies one funding value today, so they stay blank until a further funding source is copied |
| Type-of-Qualification / Outcome-Known radios, mode, units, registration (every qualification block); current-employer radios, duties (every employment block) | Same block-1 reasons: degree text cannot prove Academic vs Professional, a past end date cannot prove outcome-known, and no CRM key settles the rest |
| Planned English qualification, TOEIC history, pre-sessional wish, test reference number | Future-intention/TOEIC/wish answers and an identifier with no CRM derivation; the taken-test branch itself fills gated (see Qualifications) |
| Work-experience and current-employer radios, duties description | Gate answers and free text with no CRM key |
| Referee title/job/relationship/address (R1 and R2) | No CRM source on either reader; split names now fill via the round-2 derivations, and referee 2 maps from the suffixed second record |
| Heard-about source, disability answers | Source choice; sensitive declaration |
| Declaration checkboxes, Submit Application, Save and return later | Draft-only policy |

## Tests and live checks

- **Live inventory (2026-12-17).** All nine tabs walked on the signed-in test draft
  (Accounting and Financial Management MSc). Conditional reveals verified transiently in
  the page (previous-application/UCAS number boxes, home postcode, outcome grade box,
  employment block and its end date) and restored; nothing was saved.
- **Batch A fix round (2026-12-17).** Independent review narrowed this map: Type of
  Qualification, Outcome Known and the final grade manual, birth country explicit-only
  (strict), and employment block 1 guarded by a `recordGroups` record-match guard.
  See APPROVED-RULES.md, "Batch A fix round".
- **Follow-up (2026-12-17, live option-list read, no saves).** Country diagnosis:
  `#IPR_CODC`, `#IPR_COD2` and `#IPQ_OLA_COD` are the same 251-option list with
  England/Scotland/Wales/Northern Ireland and no "United Kingdom" umbrella option,
  so the umbrella CRM values for `permanentCountry`, `countryName` and the derived
  `currentDomicile` all stay manual on Keele; no config change was made (no single
  option unambiguously is that country). The 278-option country-of-birth list does
  carry the umbrella option.
- **Full-coverage round (2026-12-18, live re-walk + direct-code path on source files,
  in-page fills only, nothing saved; fills discarded by reload — a transient
  no-passport check did not persist, confirming there is no autosave-on-change).**
  Direct-code counts: Personal 2 fills (nationality, birth country into blank
  selects; split-list domicile/permanent/present countries correctly blank for the
  umbrella value, permanent postcode waits on the staff UK-address radio);
  Qualifications grade gate — past end date filled the grade (1), future end date
  left it blank (0); English branch — one engine-only Autofill click filled 9
  controls through the first-language → qualification-held → type reveal chain
  (radios, type, date, overall and four component scores); Employment — prefilled
  mismatched block 1 stayed manual whole under `recordGroups` (0), cleared block
  filled 4 (employer, title, both dates); Finance F1 filled funding (1); Referees
  R1 kept its prefilled email/telephone (existing wins). The hidden Personal
  immigration branch (visa-required / refused-entry / previous-UK-study) never
  revealed on this draft under nationality, domicile or popover attempts, so those
  three mappings are inventory-mapped but live-unverified; they fill only when the
  portal shows the branch.
- **Round 2 (2026-12-18, live re-walk + direct-code path on source files, in-page
  fills only, nothing saved; fills discarded by closing the tab without saving).**
  Sign-in OK. DOM counts: Q1–Q10 all six ids each (Q11 absent), E1–E5 (E6 absent),
  F1–F4 (F5 absent), R1/R2 name+email+telephone boxes all present. Direct-code fills
  with invented probe values (reveals simulated staff-style, discarded): Q2/Q3 after
  `#addQual` reveals — 10 fills (degree, subject, year, start/end as dd/mm/yyyy);
  `grade2` — 1 fill after Outcome=Yes with the matching Q2 record and a past
  record-1 end date (a grade-only probe correctly stays blank under the Q2 record
  guard); E2/E3 after work-experience=Yes and `#addEmp` reveals — 6 fills (employer,
  title, start date per block; end dates wait on the staff current-employer answer,
  as E1); finance rows 2–3 after `#addFinance` reveals — 2 fills (Yourself via
  `funding2`/`funding3`); referees — 6 fills (R1 split names from `referenceName`,
  R2 split names + email + telephone from the suffixed second record).
- **ENGINE-BLOCKER specs remaining.** Simultaneous record offsets and the
  referee-name split derivations landed in round 2, as did the suffix-aware
  `obtainedQualification` gate via per-gate `dateKey` (`endDate<n>`, parent
  integration 2026-12-18). Still open: (1) reader records beyond five education records (for
  Q6–Q10) and a second funding source (for finance rows 2–4); (3) settled sources
  for referee title/job/relationship/address — none exists on either reader.
- **Not done.** A live Copy/Autofill run with the built extension (needs `/build` first).
