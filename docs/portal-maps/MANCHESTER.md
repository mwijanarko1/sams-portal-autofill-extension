# University of Greater Manchester portal field map

Mapping update: 2026-10-28. See [approved rules](APPROVED-RULES.md). The inventory and historical live checks below retain their original dates. New answers have synthetic loaded-extension coverage, not a new live run.

Full-coverage update: 2026-12-18. The English branch now maps every remaining test answer (TOEFL/MELAB/PTE/Other scores and split test dates, plus the Other-test name) under the exam gate in `config/portals/manchester.js`; Known as maps to `preferredGivenName` and Previously studied in the UK to the `previousUkStudy` derivation; several stale "Blocked" rows below are corrected to match the long-standing category config. **Live blocker:** sign-in works, but the test draft (0994-D/0010) was cancelled by an earlier test click — the hub reads "Application has been cancelled", so no pane could be re-walked or direct-coded on 2026-12-18. The draft needs a Bolton admissions reset; until then the English option labels on `#IPQ_OA_ENGTYPE` (TOEFL/PTE/MELAB/Other) are unverified live. See Tests.

Multi-record update: 2026-12-18 (second round). Qualification row 2 and prior employment rows 1–3 are now mapped from the suffixed CRM records (row 2 ← education record 2; prior rows 1–3 ← work records 2–4, the current-employment block keeping record 1), with suffixed split dates and a per-block suffixed `recordGroups` guard each. The draft was still cancelled on recheck the same day (sign-in reached the hub; no `#TAB-MAIN-*` pane renders), so this mapping is inventory-based from the 2026-10-23 selectors, verified only by an in-page direct-code probe (54 fills including every suffixed block; see Tests). The English branch labels remain unverified live and unchanged this round.

**Origin:** `https://evision.bolton.ac.uk`
**Login used for inventory:** agent IPP login at
`/urd/sits.urd/run/siw_ipp_lgn.login?process=siw_ipp_app&code1=0994-D&code2=0010`
**Inventory date:** 2026-10-23 (full re-inventory; supersedes 2026-10-15)
**Config:** `config/portals/manchester.js`
**Course sample:** MBA Global Healthcare Management STV (`0994-D` / seq `0010`, start Sep 2027)
**Raw captures:** not in this repository (they can contain applicant-like data); this document records the inventory by result.

## Journey shape

Tribal SITS e:Vision IPP application. After sign-in the checklist is
`/urd/sits.urd/run/SIW_IPP_USR.start_url?...`. The hub shows **Status - Unsubmitted**
and a checklist of links; clicking a link calls `ul_click_tab('<code>')`, which loads that
pane's content asynchronously into `#TAB-MAIN-<code>` (typically 5-25 seconds). The pane is
re-created on each tab switch, so the engine only sees the currently active tab.

| Tab | Code | Status on this course |
|---|---|---|
| Checklist | AS | Hub only (Print / Preview button) |
| Personal Details | PD | Inventoried (21 controls) |
| Contact Details | CD | Inventoried (20 controls) |
| Spare Tab | AG | Empty shell |
| Other Information | PI | Inventoried (criminal conviction only) |
| Qualifications | QU | Inventoried (90 controls incl. English branch) |
| Experience | EX | Inventoried (49 controls incl. prior rows) |
| Personal Statement | PS | Inventoried (3 controls) |
| Research Proposal | RP | Empty / hidden on this course |
| Passport | PA | Inventoried (15 controls incl. helper buttons) |
| Referees | RF | Empty / hidden on this course |
| Funding | FD | Empty / hidden on this course |
| Submission | SU | Inventoried (5 controls) |

Staff must sign in manually. The extension never fills email/password or clicks
Save / Save and Continue / Submit.

## Page-by-page inventory

Required controls are marked **required** in the source inventory. "Blocked" means the
control is in `blockedControls` and is never written, even when it matches a synonym.

### Personal Details (PD)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPR_TITL` | Title | select (15) | `title` | Mapped |
| `#IPR_FNM1` | Forename | text | `givenName` | Mapped |
| `#IPR_FNM2` | Second forename | text | `middleName` | Mapped |
| `#IPR_FNM3` | Third forename | text | — | Blocked: no CRM key |
| `#IPR_SURN` | Surname | text | `familyName` | Mapped |
| `#IPR_DOB_DAY` | Date of birth | select | `dateOfBirth` | Split date |
| `#IPR_DOB_MONTH` | Date of birth | select | `dateOfBirth` | Split date |
| `#IPR_DOB_YEAR` | Date of birth | select | `dateOfBirth` | Split date |
| `#IPR_FUSD` | Known as | text | `preferredGivenName` | Mapped (2026-12-18): the CRM preferred given forename only |
| `#IPQ_OA_PRVSURN` | Previous surname | text | `previousName` | Mapped |
| `#IPR_GEND` | Gender | select | `gender` | Mapped |
| `#IPQ_OA_COB` | Country of birth | select (273) | `countryOfBirth` | Mapped |
| `#IPQ_OA_COD` | Country of residence | select (257) | `currentDomicile` | Mapped; derived from the CRM address country (`countryName`) |
| `#IPQ_OA_ETH` | Ethnic Background | select (20) | `ethnicity` | Mapped |
| `#IPQ_OA_ALUM` | Previously applied to or studied with us? | select (3) | `previouslyApplied` | Mapped |
| `#IPQ_OA_STUN` | UoB Student Number | text | — | Blocked: CRM internal id is not a UoB student number |
| `#IPQ_OA_CARE` | Ever been in care? | select (4) | — | Blocked: sensitive |
| `#IPQ_OA_CAREDUR` | How long in care? | select (7) | — | Blocked: conditional/sensitive |
| `#IPQ_OA_DISYN` | Do you have a disability? | select (3) | — | Blocked: sensitive |
| `#IPQ_OA_DISAB` | Disability list | select (11) | — | Blocked: conditional/sensitive |
| `#IPQ_OA_SPDETS` | Disability details | text | — | Blocked: conditional/sensitive |

### Contact Details (CD)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPR_CODC` | Country | select (257) | `permanentCountry` | Mapped |
| `#IPR_HAPC` | Postcode | text | `permanentPostcode` | Mapped |
| `#PCOD_HA` | Postcode lookup | button | — | Blocked (button) |
| `#IPR_HAD1` | Address Line 1 | text | `permanentAddress` | Mapped |
| `#IPR_HAD2` | Address Line 2 | text | `permanentAddressLine2` | Mapped: split from `permanentAddress` at commas |
| `#IPR_HAD3` | City | text | `permanentCity` | Mapped |
| `#IPR_HAD4` | County | text | None | Blocked: no permanent-county source |
| `#IPR_HAT3` | Mobile | text | `phone` | Mapped |
| `#IPR_HTEL` | Home Telephone | text | `phone` | Mapped (second ranked target) |
| `#IPQ_OA_CORADD` | Add a correspondence address? | select (3) | `addCorrespondenceAddress` | Derived only from two complete addresses |
| `#IPR_COD2` | Correspondence Country | select (257) | `countryName` | Mapped: present country |
| `#IPR_CAPC` | Correspondence Postcode | text | `postcode` | Mapped: present postcode |
| `#PCOD_CA` | Correspondence postcode lookup | button | — | Blocked (button) |
| `#IPR_CAD1` | Correspondence Address Line 1 | text | `location` | Mapped: present address |
| `#IPR_CAD2` | Correspondence Address Line 2 | text | `addressLine2` | Mapped: split from `location` at commas |
| `#IPR_CAD3` | Correspondence City | text | `city` | Mapped: present city |
| `#IPR_CAD4` | Correspondence County | text | `state` | Mapped only if present county is copied |
| `#IPR_CAT3` | Correspondence Mobile | text | — | Blocked |
| `#IPR_CAT1` | Correspondence Home Telephone | text | — | Blocked |
| `#IPR_CAEM` | Correspondence Email | email | `email` | Mapped when the correspondence block is shown |

There is no visible applicant email control on this course. `#IPR_CAEM` only appears after
"add a correspondence address?" is set to Yes.

### Other Information (PI)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPQ_OA_CRIMCON` | Any unspent criminal convictions? | select (3) | — | Blocked: sensitive declaration |

### Qualifications (QU)

Row 1:

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPQ_OA_QUINS1` | Institution / School / College | text | `institutionName` | Mapped |
| `#IPQ_OA_QTYP1` | Type of qualification | select (3) | `qualificationType` | Mapped: Academic when the CRM holds a degree, blank otherwise (existing approved derivation; staff must still check professional qualifications) |
| `#IPQ_OA_QEQEC1` | Select Qualification | select (26) | `qualificationCategory` | Mapped: category answer from the CRM degree (see Category answers); Other reveals the free-text name box |
| `#IPQ_OA_QEQEN1` | Qualification Name | text | `degree` | Mapped; revealed by Select Qualification = Other |
| `#IPQ_OA_QESUC1` | Select Subject | select (24) | `subjectCategory` | Mapped: exact list subject from the CRM subject, otherwise Other (then `#IPQ_OA_QESUN1` fills) |
| `#IPQ_OA_QESUN1` | Subject | text | `major` | Mapped; revealed by Select Subject = Other |
| `#IPQ_OA_QCOM1` | Completed | select (3) | `qualificationCompleted` | Yes only for a definitely past education end date |
| `#IPQ_OA_QGRD1` | Select Grade | select (2, Other only) | `gradeCategory` | Mapped: Other when the CRM holds a grade (then `#IPQ_OA_QGRDN1` fills); revealed only when Completed = Yes |
| `#IPQ_OA_QGRDN1` | Grade | text | `grade` | Mapped; revealed by Select Grade = Other |
| `#IPQ_OA_QENDD1_DAY` | Expected Completion Date | select | `endDate` | Split date |
| `#IPQ_OA_QENDD1_MONTH` | Expected Completion Date | select | `endDate` | Split date |
| `#IPQ_OA_QENDD1_YEAR` | Expected Completion Date | select | `endDate` / `graduationYear` | Split date |
| certificate upload | Please upload your certificates | file | — | Manual: document attach |
| transcript upload | Please upload your transcript | file | — | Manual: document attach |

Row 2 repeats the same controls for the second CRM education record (suffixed keys, mapped
2026-12-18):
`#IPQ_OA_QUINS2` ← `institutionName2`, `#IPQ_OA_QTYP2` ← `qualificationType2`,
`#IPQ_OA_QEQEC2` ← `qualificationCategory2`, `#IPQ_OA_QEQEN2` ← `degree2`,
`#IPQ_OA_QESUC2` ← `subjectCategory2`, `#IPQ_OA_QESUN2` ← `major2`,
`#IPQ_OA_QCOM2` ← `qualificationCompleted2`, `#IPQ_OA_QGRD2` ← `gradeCategory2`,
`#IPQ_OA_QGRDN2` ← `grade2`, `#IPQ_OA_QENDD2_DAY/MONTH/YEAR` ← `endDate2` split date
(plus the row-1-style `graduationYear2` year spec). The derived answers come from record 2
alone (the engine's suffixed-record view), under the same certainty rules as row 1:
Academic only when record 2 holds a degree, the category/subject answers by the same
rules/fallbacks, Completed Yes only for a definitely-past record-2 end date. Row 2 carries
its own `recordGroups` guard and `rebuiltBy`/`revealingKeys` suffixed entries, so a block
holding another record's values stays manual whole and the chained reveals behave as row 1.
Row 2's uploads stay manual (document attach) and `#add-q-2` stays staff-only.

The live page has only two qualification rows. `Add Qualification` reveals row 2; there is no
row 3+ markup or JavaScript, so no further row blocks are needed.

APEL and English branch:

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#OA_APEL` | Credits for APL? | select (3) | — | Blocked: no CRM key |
| `#IPQ_OA_APLDET` | APL details | textarea | — | Blocked: conditional |
| `#IPQ_OA_ENGFIRST` | Is English your first language? | select (3) | `englishFirstLanguage` | Mapped |
| `#IPQ_OA_ENGLANG` | What is your first language? | text | — | Blocked: no CRM source for a free-text language name (the CRM first-language value answers the Yes/No question above; writing it here would put a Yes/No value in a name box) |
| `#IPQ_OA_ENGST` | Taught in English? | select (3) | — | Blocked: conditional, no CRM source for medium of instruction |
| `#IPQ_OA_ENGSTYRS` | For how many years? | select (11) | — | Blocked: conditional, no CRM source |
| `#IPQ_OA_ENGUKVI` | Majority English-speaking country national? | select (3) | — | Blocked: conditional, no approved derivation from nationality (UKVI list is not in the CRM) |
| `#IPQ_OA_ENGDEGR` | UK-equivalent degree taught in English? | select (3) | — | Blocked: conditional, no CRM medium-of-instruction source |
| `#IPQ_OA_ENGLANGT` | Sat an English language test? | select (3) | `englishTestTaken` | Mapped: Yes when the CRM holds a test name |
| `#IPQ_OA_ENGTYPE` | Type of Qualification | select (3) | `englishTestType` | Mapped (2026-12-18): leading exam token — IELTS / TOEFL / PTE (Pearson) / MELAB (Michigan English), otherwise Other. The exact option texts for TOEFL/PTE/MELAB/Other are unverified live (cancelled test draft); the exam gate below keeps a mismatched branch manual until they are confirmed |
| TOEFL branch scores `#IPQ_OA_TOEFLLIST/WRIT/READ/SPEA/TOT` | Listening / Writing / Reading / Speaking / Total | selects | `listeningScore` / `writingScore` / `readingScore` / `speakingScore` / `overallScore` | Mapped (2026-12-18) under the exam gate, exact option only |
| TOEFL branch date `#IPQ_OA_TOEFLDAT_DAY/MONTH/YEAR` | Test date | selects | `testDate` | Split date under the exam gate |
| MELAB branch scores `#IPQ_OA_MELABLIST/WRIT/READ/SPEA/TOT` | Listening / Writing / Reading / Speaking / Total | selects | scores as above | Mapped under the exam gate, exact option only |
| MELAB branch date `#IPQ_OA_MELABDATE_*` | Test date | selects | `testDate` | Split date under the exam gate |
| PTE branch scores `#IPQ_OA_PTELIST/WRIT/READ/SPEA`, overall `#IPQ_OA_PTESCORE` | Listening / Writing / Reading / Speaking / Score | selects | scores as above | Mapped under the exam gate, exact option only |
| PTE branch date `#IPQ_OA_PTEDATE_*` | Test date | selects | `testDate` | Split date under the exam gate |
| Other branch scores `#IPQ_OA_OTHELIST/WRIT/READ/SPEA/OTHESCORE` | Listening / Writing / Reading / Speaking / Score | selects | scores as above | Mapped under the exam gate, exact option only |
| Other branch date `#IPQ_OA_OTHEDATE_*` | Test date | selects | `testDate` | Split date under the exam gate |
| `#IPQ_OA_OTHENAM` | Other test name | text | `otherEnglishLanguageExperience` | Mapped under the exam gate with the Other-name identity guard: the CRM test name fills only when the copied exam took the Other answer and the name box is blank or already names that exam |
| IELTS branch `#IPQ_OA_IELTSNUM`, `#IPQ_OA_IELTSDATE_*` | Registration number / test date | text / selects | `testDate` (date only) | Date is a split date under the exam gate; registration number stays manual: no CRM source |

The English score widgets have **zero options** until a test type is chosen, so
they cannot be scored or filled safely until the branch is revealed. From
2026-12-18 the revealed branch fills under the exam gate: scores take exact
options only, each branch's scores/date are record-grouped so a different
sitting's values block the whole branch, and the Other branch additionally
requires the Other-name identity guard. Registration numbers stay manual on
every branch (no CRM source). Live verification of the branch option labels
and score lists waits for the admissions reset (see Tests).

### Professional Experience (EX)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| CV upload | Upload your CV | file | — | Manual: document attach |
| `#IPQ_OA_CREMP` | Employer name and address | textarea | `cvCurrentEmployer` | Mapped |
| `#IPQ_OA_CRJOB` | Job title and main duties | textarea | `cvCurrentJobTitle` | Mapped |
| `#IPQ_OA_CRMOA` | Full time / Part time | select (3) | — | Blocked: no CRM key |
| `#IPQ_OA_CRAPPD_DAY` | Date of Appointment | select | `cvWorkStartDate` | Split date |
| `#IPQ_OA_CRAPPD_MONTH` | Date of Appointment | select | `cvWorkStartDate` | Split date |
| `#IPQ_OA_CRAPPD_YEAR` | Date of Appointment | select | `cvWorkStartDate` | Split date |
| `#IPQ_OA_CRENDD_DAY` | End date (if applicable) | select | `cvWorkEndDate` | Split date |
| `#IPQ_OA_CRENDD_MONTH` | End date (if applicable) | select | `cvWorkEndDate` | Split date |
| `#IPQ_OA_CRENDD_YEAR` | End date (if applicable) | select | `cvWorkEndDate` | Split date |
| `#IPQ_OA_VOL` | Other relevant work experience? | select (3) | — | Blocked: application answer |
| `#IPQ_OA_VOLDET` | Experience details | textarea | — | Blocked: conditional |
| `#IPQ_OA_PRONO1` | Professional registration number | text | — | Blocked: no CRM key |

Prior employment rows 1–3 take CRM work records 2–4 under suffixed keys (mapped 2026-12-18;
the current-employment block above keeps work record 1):
row 1 `#IPQ_OA_PREMP1` ← `cvCurrentEmployer2`, `#IPQ_OA_PRJOB1` ← `cvCurrentJobTitle2`,
`#IPQ_OA_PRAPPD1_*` ← `cvWorkStartDate2`, `#IPQ_OA_PRENDD1_*` ← `cvWorkEndDate2`;
row 2 the `…2` controls ← the `…3` keys; row 3 the `…3` controls ← the `…4` keys.
Each prior row carries its own suffixed `recordGroups` guard, and its split dates are
`visibleOnly` (staff reveal the row with its Add button first). The FT/PT selects
`#IPQ_OA_PRMOA1/2/3` have no CRM source and stay blocked, as do the Add buttons
`#add-e-2/3/4` (staff clicks).

### Personal Statement (PS)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPQ_OA_PS_NEEDED` | Do you have a personal statement to upload? | select (3) | — | Blocked: application answer |
| upload | Upload | file | — | Manual |
| `#IPQ_OA_PS` | Please type your personal statement | textarea | `personalStatement` | Mapped; revealed when upload = No |

### Passport and Visa (PA)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPQ_OA_UKPPT` | Do you hold a British passport? | select (4) | `holdsBritishPassport` | Approved nationality assumption; unknown stays manual |
| `#IPQ_OA_RESIDENCE` | Lived outside the UK in the last 3 years? | select (3) | — | Blocked: conditional |
| `#IPQ_OA_EUPPT` | Citizen of an EU country? | select (3) | `holdsEuPassport` | Derived from recognised nationality; UK is not EU |
| `#IPQ_OA_AGNAGL` | Agent group | select (5) | — | Blocked: agency attribution |
| `#IPQ_OA_AGNAGL2` | Agent | select (26) | — | Blocked: agency attribution |
| `#IPQ_OA_AGNNAM` | Agency Name | text | `agencyName` | Fixed SAMS Global; existing value stays |
| `#IPQ_OA_AGNCIT` | Agency City | text | — | Blocked: agency attribution |
| `#IPQ_OA_AGNEML` | Agency Email | email | — | Blocked: agency attribution |
| `#IPQ_OA_INUK` | Applying from within the UK? | select (3) | `applyingFromWithinUk` | Derived from current residence, not nationality |
| `#IPQ_OA_CURRVISA` | Immigration documents | select (5) | — | Blocked: no CRM key for this wording |
| `#IPQ_OA_OTHVISA` | Please specify | text | — | Blocked: conditional |
| `#IPQ_OA_UKPREV` | Previously studied in the UK? | select (3) | `previousUkStudy` | Mapped (2026-12-18): Yes only when the structured previous-study destination resolves to the United Kingdom; every other case stays blank |

This course has **no passport number field**. CRM `passportNumber` has no target on PA.

### Submission (SU)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPQ_OA_SOIC` | How did you find out about the course? | select (14) | — | Blocked: marketing source |
| `#IPQ_OA_SOICDET` | Please specify | text | — | Blocked: conditional |
| `#IPQ_OA_AGREE` | Declaration checkbox | checkbox | — | Blocked: declaration |
| `#but_fake_submit` | (validation trigger) | button | — | Blocked (button) |
| `#but_submit` | Submit | submit | — | Blocked: submission |

### Empty tabs

`AS` (checklist) contains only `#print_preview`. `AG` (Spare Tab), `RP` (Research Proposal),
`RF` (Referees) and `FD` (Funding) render no form controls on this course.

## Conditional two-pass workflow

Several mapped controls are revealed only after a category dropdown is chosen. They are hidden
during the first scan, so they fill on a second Autofill pass:

1. Qualifications: choose **Other** in `#IPQ_OA_QEQEC1` (Select Qualification) and
   `#IPQ_OA_QESUC1` (Select Subject), and set `#IPQ_OA_QCOM1` (Completed) to **Yes**, then
   choose **Other** in `#IPQ_OA_QGRD1`. Run Autofill again; `#IPQ_OA_QEQEN1`, `#IPQ_OA_QESUN1`
   and `#IPQ_OA_QGRDN1` then fill from `degree`, `major` and `grade`.
2. Personal Statement: set `#IPQ_OA_PS_NEEDED` to **No**, then run Autofill again to fill
   `#IPQ_OA_PS`.
3. Correspondence address: two complete addresses now determine `#IPQ_OA_CORADD`. A one-time rescan fills revealed present-address controls, including `#IPR_CAEM`. Incomplete addresses or slowly loaded controls can still require a manual answer and another Autofill pass.

Verified live on 2026-10-23: after choosing those options, a second Autofill filled
`degree` → `#IPQ_OA_QEQEN1`, `major` → `#IPQ_OA_QESUN1`, `grade` → `#IPQ_OA_QGRDN1`.
Qualification row 2 follows the same chain with its suffixed keys (`qualificationCategory2`,
`subjectCategory2`, `qualificationCompleted2`, `gradeCategory2` are revealing keys, and
`qualificationCategory2` rebuilds `gradeCategory2`), and each prior-employment row must be
revealed with its Add button before its suffixed dates can fill (`visibleOnly`).

## Category answers from CRM data

The first qualification row answers its category lists from the CRM education record. A CRM value that no list option names selects the portal's own **Other**, which reveals the free-text box that the CRM value then fills. The engine follows up to three rescan passes, because each answer can reveal the next.

| Control | CRM source | Answer |
|---|---|---|
| `#IPQ_OA_QTYP1` | `degree` present | Academic |
| `#IPQ_OA_QEQEC1` | `degree` | First Degree for bachelor terms, GCE A-Level for A-level terms, otherwise Other (then `#IPQ_OA_QEQEN1` fills) |
| `#IPQ_OA_QESUC1` | `major` | The list subject the CRM text equals, otherwise Other (then `#IPQ_OA_QESUN1` fills) |
| `#IPQ_OA_QGRD1` | `grade` present | Other (then `#IPQ_OA_QGRDN1` fills). The page picks its own default after the qualification changes, and the next pass replaces it |
| `#IPQ_OA_ENGLANGT` | `englishTestName` present | Yes. Visible only after "Is English your first language?" is No |
| `#IPQ_OA_ENGTYPE` | `englishTestName` | Leading exam token only: IELTS, TOEFL, PTE (Pearson/PTE), MELAB (Michigan English); anything else takes Other (then the Other-test name box fills under its identity guard). A name that merely mentions an exam later (for example "TOEFL (IELTS equivalent)") classifies by its leading token. `testDate` fills the visible branch's date selects under the exam gate |

English detail fill (2026-12-18): branch component/total scores, the Other-test name and every branch split test date fill only while the test type selected on the page matches the copied test (`testBodyGate` on `#IPQ_OA_ENGTYPE`, with `otherNameSelector` on `#IPQ_OA_OTHENAM` for the Other identity check). Score selects take exact options only, and each branch is record-grouped so values from a different sitting block that branch whole. Because the TOEFL/PTE/MELAB/Other option texts on `#IPQ_OA_ENGTYPE` are not yet live-verified (cancelled test draft), a branch whose label differs from the leading token simply stays manual — staff pick the type, and the gate keeps scores blank until the labels are confirmed and the rules updated to the exact texts.

The qualification end date fills only once the Completed answer has revealed it. Bolton has no dial-code control, so a `+44` number keeps `+44` like every other country code.

## Split dates

| CRM key | Controls |
|---|---|
| `dateOfBirth` | `#IPR_DOB_DAY`, `#IPR_DOB_MONTH`, `#IPR_DOB_YEAR` |
| `cvWorkStartDate` | `#IPQ_OA_CRAPPD_DAY`, `_MONTH`, `_YEAR` |
| `cvWorkEndDate` | `#IPQ_OA_CRENDD_DAY`, `_MONTH`, `_YEAR` |
| `cvWorkStartDate2` / `cvWorkEndDate2` | `#IPQ_OA_PRAPPD1_DAY/_MONTH/_YEAR`, `#IPQ_OA_PRENDD1_DAY/_MONTH/_YEAR` (prior row 1, visibleOnly) |
| `cvWorkStartDate3` / `cvWorkEndDate3` | `#IPQ_OA_PRAPPD2_*`, `#IPQ_OA_PRENDD2_*` (prior row 2, visibleOnly) |
| `cvWorkStartDate4` / `cvWorkEndDate4` | `#IPQ_OA_PRAPPD3_*`, `#IPQ_OA_PRENDD3_*` (prior row 3, visibleOnly) |
| `endDate` | `#IPQ_OA_QENDD1_DAY`, `_MONTH`, `_YEAR` |
| `endDate2` | `#IPQ_OA_QENDD2_DAY`, `_MONTH`, `_YEAR` |
| `graduationYear` | `#IPQ_OA_QENDD1_YEAR` |
| `graduationYear2` | `#IPQ_OA_QENDD2_YEAR` |
| `testDate` | `#IPQ_OA_IELTSDATE_*`, `#IPQ_OA_TOEFLDAT_*`, `#IPQ_OA_MELABDATE_*`, `#IPQ_OA_PTEDATE_*`, `#IPQ_OA_OTHEDATE_*` (one visible branch only, under the exam gate) |

## Uploads (2026-12-18)

Every file input stays manual in the portal UI (the engine blocks `input[type='file']`); staff attach documents themselves, and the popup suggests a CRM/Campora document group from the field label. From the 2026-10-23 inventory (not re-walkable on 2026-12-18 — cancelled draft):

| Pane | File control | Label | Expected CRM/Campora group |
|---|---|---|---|
| Qualifications (QU) row 1 | certificate upload | Please upload your certificates | `edu` |
| Qualifications (QU) row 1 | transcript upload | Please upload your transcript | `edu` |
| Qualifications (QU) row 2 | row-2 uploads | Certificates / transcript (row 2) | `edu` |
| Experience (EX) | CV upload | Upload your CV | `cv` |
| Personal Statement (PS) | upload | Upload | `additional` |

No file control is inventoried on Personal Details, Contact Details, Other Information, Passport and Visa, or Submission, and the English branch has no test-evidence upload. Groups with no Manchester upload target on this course: `passport` (this course has no passport upload or number field), `eng_test`, `visa_history`, `visa_refusal`, `reference` (Referees tab hidden/empty here) and `work_history` (prior-employment rows carry no file controls).

## Explicitly not auto-filled

| Control | Reason |
|---|---|
| Third forename | No CRM key (Known as is mapped to `preferredGivenName` since 2026-12-18) |
| Home County (`#IPR_HAD4`) | No permanent-county source; present `state` belongs to correspondence |
| Care, disability, criminal conviction | Sensitive declarations with no CRM source |
| Full-time / Part-time / APL / voluntary work | Application answers with no CRM key |
| English registration numbers (every branch) | No CRM source. Branch scores/dates and the Other-test name are mapped under the exam gate since 2026-12-18 (labels unverified live until the admissions reset) |
| Remaining passport, visa, residence-history and agent fields | No approved source or rule; approved exceptions are listed above |
| Unsupported correspondence telephone fields | No separate correspondence source; never substitute home data |
| Qualification row 2, prior employment rows | Mapped to suffixed records 2–4 since 2026-12-18 (record-group guarded); only their FT/PT selects, uploads and Add buttons stay manual |
| File uploads | Manual / CRM document attach |
| Save, Save and continue, Submit, declaration | Draft-only / submission policy |

## Full-coverage accounting (2026-12-18)

Inventory basis: the 2026-10-23 full walk (Personal 21, Contact 20, Other Information 1, Qualifications 90 incl. the English branch, Experience 49 incl. prior rows, Personal Statement 3, Passport 15 incl. helper buttons, Submission 5; AS/AG/RP/RF/FD empty or hidden on this course). The 2026-12-18 sign-in reached only the hub (cancelled draft), so no pane was re-counted live.

- **Explicitly mapped:** every mapped control has an explicit `selectorOverrides` entry, a `categoryAnswers` rule, a derived key or a `splitDates` spec in `config/portals/manchester.js`. This older portal declares no `allowedContainers` panel guard; protection for inventoried manual controls is the explicit `blockedControls` enumeration instead. Generic label matching is only the engine fallback for controls outside the inventory, and the blocked list keeps it away from every inventoried manual control above.
- **Newly mapped (2026-12-18):** Known as ← `preferredGivenName`; Previously studied in the UK ← `previousUkStudy` (Yes only); English branch detail under the exam gate — TOEFL/MELAB/PTE/Other component and total scores (20 inputs), the Other-test name, and the TOEFL/MELAB/PTE/Other split test dates (12 inputs) — with per-branch record groups, exact-only score selects and the Other-name identity guard. The IELTS test-type rule was also tightened to the leading exam token.
- **Newly mapped, multi-record (2026-12-18):** qualification row 2 ← education record 2 (`institutionName2`, `degree2`, `major2`, `grade2`, derived `qualificationType2`/`qualificationCategory2`/`subjectCategory2`/`gradeCategory2`/`qualificationCompleted2`, split `endDate2` + `graduationYear2`); prior employment rows 1–3 ← work records 2–4 (`cvCurrentEmployer2/3/4`, `cvCurrentJobTitle2/3/4`, split `cvWorkStartDate2/3/4` + `cvWorkEndDate2/3/4`). Each further block carries its own suffixed `recordGroups` guard; row 2 also carries suffixed `rebuiltBy` (`qualificationCategory2` → `gradeCategory2`) and revealing keys. Inventory-based: the draft was still cancelled on the 2026-12-18 recheck, so live reveal behaviour (Add Qualification / `#add-e-*`) and row-2 option lists are unverified.
- **Still manual, by reason:** *no source* — third forename, first-language name, taught-in-English answers and years, UKVI majority-country and degree-in-English answers, all English registration numbers, full/part-time (current and prior rows), voluntary work and details, professional registration number, APL answers/details, agency group/agent/city/email, lived-outside-UK residence history, source-of-information and its specify box, home county (present county belongs to correspondence), correspondence telephones (no separate source; never substituted); *source measures something else* — UoB student number (CRM id is internal), immigration-documents select (CRM visa type does not settle its category wording), statement upload-mode answer (staff choice; the statement text itself is mapped but dormant — no reader source supplies `personalStatement` yet); *sensitive/declaration* — care, disability, criminal conviction, submission declaration; *Save/Submit* itself. (The former record-offset limit for row 2/prior rows is closed by the suffixed mapping above.)
- **Live verification pending:** `#IPQ_OA_ENGTYPE` option texts for TOEFL/PTE/MELAB/Other, whether each branch reveals as inventoried (the Other block was historically nested inside the IELTS block), score-list contents per branch, the Known-as / previously-studied fills, and the row-2/prior-row reveals and option lists — all after the admissions reset restores the test draft.

## Missing from inventoried surface

- No applicant primary email on Personal Details; only the conditional correspondence email.
- No passport number field on Passport for this MBA course.
- No programme/course picker (course fixed by the IPP `code1` / `code2` entry URL).
- Referees, Funding and Research Proposal tabs are hidden (`sv-hidden`) for this course.

## Tests and live checks

- **Live inventory.** An authenticated session, all tabs loaded through `ul_click_tab`, on 2026-10-23.
- **Live engine run (synthetic CRM map, 2026-10-23).**
  - PD filled middle name, previous surname, country of residence, ethnicity, and previously-applied. Existing name, gender, and birth-country values were kept.
  - CD filled county. Existing address, city, postcode, country, and mobile were kept.
  - QU filled `englishFirstLanguage`, the expected completion month and year, and (after the reveal workflow) the qualification name, subject, and grade.
  - EX filled employer, job title, and appointment month and year.
  - PS, PA, and SU reported no writable CRM targets.
- **Automated tests.** `test/manchester.test.js`.
- **Synthetic Personal Details test.** The fixture is `e2e/fixtures/manchester-personal-mapping.html`. CRM Copy uses `e2e/fixtures/crm-portal-mapping.html`. The loaded-extension E2E test checks that birth country comes from nationality, that residence comes from the address country, that an existing residence stays, that a repeat Autofill changes nothing, and that the cached CRM fields stay unchanged. This does not cover every Manchester tab. It does not replace a sanitized replay of the live form.
- **Not done.** A live CRM Copy to Autofill run with a real profile. A sanitized live-form replay. Fixtures for the other Manchester tabs.
- **Full-coverage attempt (2026-12-18, no save).** Sign-in through PinchTab (`sams-inventory`) succeeded to the application hub, which reads "Application has been cancelled" with a note that the application was cancelled or removed and admissions should be contacted — matching the tracker note that a test click cancelled the 0994-D/0010 draft on 2026-12-16. No checklist tabs render, so PD/CD/PI/QU/EX/PS/PA/SU could not be walked and no direct-code fill was possible (0 panes). **Blocker: Bolton admissions reset of the test draft.** After the reset, verify live: `#IPQ_OA_ENGTYPE` option texts per branch (update the leading-token rules to exact labels if needed), branch reveal behaviour incl. the historically nested Other block, score-list options, Known as and Previously-studied fills, and one gated English fill per branch with existing values preserved. Config syntax was checked with `node --check`; popup verification waits for the operator `/build`.
- **Multi-record round (2026-12-18, no save).** Sign-in rechecked: the hub still reads cancelled and no `#TAB-MAIN-*` pane renders (0 panes), so the suffixed mapping rests on the 2026-10-23 inventory selectors and the English branch labels stay unverified. Direct-code probe (in-page only on the hub route, DOM replaced with the inventoried QU/EX ids and representative options, invented probe records 1–4, tab closed, nothing saved): 54 fills in the first pass, including all suffixed text/category/completed controls (row 2 institution/degree/major/grade, type Academic, category fallback, subject exact match, Completed Yes from a past record-2 end date) and every suffixed split date (`endDate2` ×3 parts; prior-row work starts/ends ×18 parts), with records 1–4 landing in separate blocks and all four FT/PT selects left blank. Row 2's grade category landed as Other on the follow-up pass per the suffixed `rebuiltBy`. Phase 2 (prior row 1 employer prefilled with a different employer, its job/dates cleared): the suffixed record-group guard left that whole block manual (0 fills into it), as designed. Live verification after the admissions reset must still confirm: Add Qualification reveals row 2 as inventoried, each `#add-e-*` reveals its prior row, and the row-2/prior option lists (category, subject, grade, FT/PT, split-date options) match the assumptions above. Config syntax checked with `node --check`; popup verification waits for the operator `/build`.

### Popup and live runner

The popup offers page-by-page Autofill only. Staff move between tabs, answer conditional questions, and save or submit themselves. The portal can still autosave on input.

`npm run test:e2e:live` can target `greater-manchester` with its own credentials and an existing draft. It opens only PD, CD, QU, and EX. It waits for the controls of each pane, checks existing and blocked fields, repeats Autofill, and clears the cache. After login it blocks all requests except GET and HEAD, including tab-loading POST requests. A blocked request or an unavailable draft is reported as blocked, not passed. This restriction belongs to the test runner. The deployed extension does not have it. See the [live smoke instructions](../../e2e/README.md#live-random-sample-smoke-test). No live Manchester result is recorded.
