# Brunel University London portal field map

Mapping update: 2026-12-18 (round 2, multi-record). Full map implemented from a live inventory of all seven tabs, re-walked live 2026-12-18; suffixed blocks 2-5 (QU), 2-3 (EX) and PI rows 2-5 mapped simultaneously and direct-code verified live the same day.
**Origin:** `https://evision.brunel.ac.uk`
**Login used for inventory:** test applicant account (`PORTAL_BRUNEL_USERNAME`) at `/urd/sits.urd/run/siw_ipp_lgn.login`
**Inventory date:** 2026-12-17 (signed in via the Accounting and Business Management MSc Apply route); re-walked 2026-12-18 on the same test draft
**Config:** `config/portals/brunel.js` (registered in `popup.js` PORTAL_FILES and `config/allowlist.js` portalOrigins; panel-scoped overrides with `allowedContainers` since 2026-12-18; popup-button test pending the operator's `/build`)
**Raw captures:** not in this repository; this document records the inventory by result.

## Journey shape

Classic SITS e:Vision IPP (same family as Greater Manchester, different tab set). After
sign-in: user-details confirmation → View Applications → draft list → Edit → Checklist →
Start Application. Tabs load lazily into the one `SIW_IPP_IPR` document:

| Tab | Panel | Contents |
|---|---|---|
| About You | `#TAB-MAIN-PD` | Names, split date of birth, living-in-UK, agent route, entry year/month, Permanent Home Address, Contact Address |
| Previous Study | `#TAB-MAIN-PI` | Previous Brunel student, other-HEI enrolment, UK/Irish passport, immigration branch (UK visa refusal / held / overstayed, previous UK study), passport upload |
| Fee Status | `#TAB-MAIN-FD` | Nationality (demonym list), country of birth, country of permanent residence, first UK entry date, UK student visa, EEA residence branch, fee classification, payment of fees |
| Qualifications | `#TAB-MAIN-QU` | Qualification blocks 1–5 in the DOM (level, award and subject, institution, years, split dates, result), English branch (type, split date, overall and component scores), pre-sessional and GMAT branches, document uploads |
| Statements | `#TAB-MAIN-PS` | Personal statement file upload only (plus hidden research/creative-writing branches) |
| Employment | `#TAB-MAIN-EX` | CV upload, employment blocks (job title, organisation, full/part-time, split dates) |
| References | `#TAB-MAIN-RF` | Referee contacts. Empty on 2026-12-18; six first-referee controls visible on a later draft (read-only inventory 2026-12-28, see References) |
| Disclose and Submit | `#TAB-MAIN-SU` | Disability, criminal convictions, disclosure/third-party consents, declaration (panel outside `allowedContainers`: manual whole) |

There are no gender, ethnicity or previous-surname controls on this portal, and no
applicant email on About You beyond the home-address block email.

## Page-by-page inventory

Required controls are marked **required**. "Manual" means the extension deliberately
leaves the control alone; the reason is given in the last column.

### About You (`SIW_IPP_IPR`)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPR_TITL` | Title | select (27) **required** | `title` | Mapped |
| `#IPR_FNM1` | First Name(s) | text | `givenName` | Mapped |
| `#IPR_FNM2` | (second forename) | text | `middleName` | Mapped |
| `#IPR_FNM3` | (third forename) | text | — | Manual: no CRM key |
| `#IPR_SURN` | Surname (Family Name) | text **required** | `familyName` | Mapped |
| `#IPR_DOB_DAY/MONTH/YEAR` | Date of birth | selects **required** | `dateOfBirth` | Split date |
| `#OA_RESUK` | Are you currently living in the UK? | select Yes/No **required** | `applyingFromWithinUk` | Derived from the CRM current residence country |
| `#IPQ_OA_AYR` | Academic year of entry | select **required** | — | Manual: occurrence choice already made |
| `#IPQ_OA_MTH` | Month of entry | select **required** | — | Manual: occurrence choice |
| `#OA_AGENT` | Are you applying through an Agent? | select Yes/No **required** | — | Manual: no CRM agent flag; the revealed agent is a 1,010-option registered-agent list (`#IPQ_OA_AGNNAM`) plus a specify-name box (`#IPQ_OA_AGOTHER`), both blocked |

Permanent Home Address and Contact Address each carry: postcode (`#IPR_HAPC` / `#IPR_CAPC`),
address lines 1-5 (`#IPR_HAD1`-`5` / `#IPR_CAD1`-`5`), country (`#IPR_CODC` / `#IPR_COD2`,
272 options), mobile (`#IPR_HAT3` / `#IPR_CAT3`), telephone (`#IPR_HTEL` / `#IPR_CAT1`),
email (`#IPR_HAEM` / `#IPR_CAEM`).

| Control | CRM key | Status |
|---|---|---|
| `#IPR_HAD1`-`4` | `permanentAddress` + lines 2-4 | Mapped (split at commas; line 5 `#IPR_HAD5` manual, no CRM key) |
| `#IPR_HAPC` | `permanentPostcode` | Mapped |
| `#IPR_CODC` | `permanentCountry` | Mapped |
| `#IPR_CAD1`-`4` | `location` + lines 2-4 | Mapped (line 5 manual) |
| `#IPR_CAPC` | `postcode` | Mapped |
| `#IPR_COD2` | `countryName` | Mapped |
| `#IPR_HAT3`, `#IPR_HTEL` | `phone` | Mapped (Manchester pattern) |
| `#IPR_HAEM` | `email` | Mapped |
| `#IPR_CAT3`, `#IPR_CAT1`, `#IPR_CAEM` | — | Manual: correspondence contacts have no separate CRM source |

There is no city or county control in either address block on this portal. The hidden
currently-studying and partner-institution branches (`#OA_PRESTYPE`, `#OA_VRINS`,
`#OA_VRAWD`, `#OA_VREND_*`, `#OA_COLLINK`, `#OA_HINST` and their Nomination Form /
Learning Agreement / BPC offer-letter uploads) stay manual whole: the CRM institution
is the attended institution, not a current enrolment or partner nomination.

### Previous Study

Answering the passport question "No" reveals the immigration branch below it (staff
answer, or the gated passport fill itself answering No, reveals it; live-verified
2026-12-18). The extension never answers the application-only questions.

| Control | Question | Status |
|---|---|---|
| `#OA_BRUSTU` | Are you or have you ever been a student at Brunel University London? | Manual — NO-SOURCE: application answer; its student-number box (`#OA_BRUSTUC`) likewise |
| `#OA_HEI` | Enrolled at, or intending to enrol at, another HEI while studying at Brunel? | Manual — NO-SOURCE: application answer, with its course/institution/level/completion branch (`#OA_HEICRS`, `#OA_HEIADD`, `#OA_HEILEV`, `#OA_HEICOM_*`, `#OA_PACRS`, `#OA_PACOM`, `#IPQ_OA_PACOM`) |
| `#OA_PPT` | Do you have a UK/Irish passport? | Mapped (2026-12-18 full-coverage round) via `holdsUkOrIrishPassport` under `passportPillRequiresEvidence`: Yes only for a UK/Irish national with passport possession evidence (passport number or a Yes flag), No only for an explicit CRM "no passport" (never Yes), blank otherwise. Citizenship alone never answers; a recognised issuing place outside UK/Ireland vetoes Yes (blank/unresolved place permits the UK/Irish-nationality+evidence answer — accepted tradeoff, Codex rounds) |
| `#OA_VISAREF` | Have you ever had an application for a visa to enter or remain in the UK refused? (visitor visas excluded) | Mapped via `ukVisaRefusal` (Bangor UK-specific rule): Yes only for a UK refusal record, No only for an explicit no-refusal history, blank otherwise; fills only when the copied refusal type is a known eligible non-visitor type (`refusalTypeEligible` gate). Its details box (`#IPQ_OA_VISAREFD`) stays manual free text |
| `#OA_VISA` | Do you or have you ever held a UK Visa of any type? | Mapped via `everHeldUkVisa`: Yes only when the CRM visa country resolves to the United Kingdom, No only for an explicit no-visa-history flag, blank otherwise |
| `#OA_VISAOS` (+ `#IPQ_OA_VISAOSDET`) | Have you ever remained in the UK after your visa expired (overstayed)? | Manual — NO-SOURCE |
| `#OA_UKSTUDY` | Have you ever studied in the UK before? | Mapped via `previousUkStudy`: Yes only when the structured previous-study destination resolves to the United Kingdom, blank otherwise |
| `#OA_INSNAM1` / `#OA_CRSNAM1` | Previous-UK-study institution / course title (row 1) | Mapped (`previousInstitution` / `previousSubject`) only under the same UK-destination condition (`controlGates` `previousStudyInUk`) |
| `#OA_CRSLEV1`, `#OA_CRSSTRT1_*`, `#OA_CRSEND1_*` | Previous-UK-study level and split dates (row 1) | Manual — NO-SOURCE: CRM previous-study record carries no level or dates |
| `#OA_WRKENG` | Do you have the right to work in England? | Manual — NO-SOURCE |
| `#OA_EEACITZN` | Are you a citizen of a country within the EEA (including bilateral-agreement countries)? | Manual — SEMANTICS-DIFFER: the EU-member derivation would answer Switzerland (EEA, non-EU) wrongly |
| `#OA_NONEEA` | Non-EEA citizen with UK permission to live here (not for education), ordinarily resident? | Manual — NO-SOURCE |
| previous-UK-study rows 2–5 (`#OA_INSNAM2`–`5`, `#OA_CRSNAM2`–`5`) | Same as row 1 | Mapped (2026-12-18 round 2) via `previousInstitution<n>` / `previousSubject<n>` only under the same UK-destination condition (`controlGates` `previousStudyInUk`, plus a per-row `recordGroups` guard). Level (`#OA_CRSLEV<n>`) and split dates stay manual — NO-SOURCE: the CRM previous-study record carries no level or dates |
| passport upload (`#OA_DOCPPT_COUNT` + file) | Please upload a copy of your passport | Manual attach; expected CRM group `passport` |
| visa-refusal letter upload (`#OA_DOCVISREF_COUNT` + file, branch) | Please upload a copy of your visa refusal letter | Manual attach; expected group `visa_refusal` |

### Fee Status

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPQ_OA_NAT` | Nationality (as stated on your passport) | demonym select (243) **required** | `nationality` | Mapped (engine country matching resolves demonyms) |
| `#IPQ_OA_COB` | Country of birth | select (272) **required** | `countryOfBirth` | Mapped for an explicit CRM birth country only, through the strict country picker; the nationality fallback is excluded for Brunel (`derivedKeyExclusions`, Batch A review) |
| `#IPQ_OA_CODRES` | Country of permanent residence | select (264) **required** | `permanentCountry` | Mapped for CRM values naming a list option exactly. Live follow-up 2026-12-17: this 264-option list splits the UK into England/Scotland/Wales/Northern Ireland and has no "United Kingdom" umbrella option (unlike `#IPR_CODC`, 272 options, which does and fills), so the umbrella CRM permanent country proved unfillable here and stays manual — no single option unambiguously is that country, so no valueMap was added |
| `#OA_UKDATE_DAY/MONTH/YEAR` | Date of first entry to live in the UK | split selects | — | Manual: no CRM key; blocked from generic matching |
| `#OA_UKVISA` | Will you be applying for a UK student visa? | select Yes/No/Already have one **required** | `requiresUkVisa` | Mapped (2026-12-18 full-coverage round): No only for a UK national (the LSBU derivation); a non-UK national needs a visa decision the CRM record does not settle, so Yes/Already-have-one stays blank for staff |
| `#OA_EEA` | Lived within the EEA including the UK for the past 3 years? | select Yes/No **required** | — | Manual: residence history, no CRM source |
| `#IPQ_OA_FEESTAT` | Home (UK), European or Overseas for fee purposes? | select **required** | — | Manual: fee classification has no approved derivation |
| `#OA_FINSUP1` | Who will pay your tuition fees? | select (Myself/Relative/Employer/Sponsor/Part Sponsor) **required** | `funding` | Mapped for self-funded CRM values only (`valueMaps`); the rest stays manual |

The EEA branch revealed by the EEA-residence answer (`#IPQ_OA_RCAT` residential
category, `#IPQ_OA_RCAT_EU`, `#OA_EEAEDU`, `#IPQ_OA_COD`, `#OA_EEADATE_*`) and the
funding branch revealed by a non-self payer (`#IPQ_OA_OTHPAY`, `#OA_FUNDTYPE`,
`#IPQ_OA_SPNSTITL`) have no CRM source and stay manual. Uploads on this tab are manual
attach: BRP copy (`#OA_DOCVIS_COUNT`, kinds expecting `visa_history` documents),
other leave evidence (`#OA_DOCVISELR_COUNT`, `visa_history`), funding/sponsor evidence
(`#OA_DOCFINSUP_COUNT`, `additional`).

### Qualifications (block 1)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPQ_OA_QTYP1` | Qualification Level | select (17) **required** | — | Manual — SEMANTICS-DIFFER: every degree level is duplicated UK/Non-UK (`DEGREE` vs `OSDEG`, `UKMSTRS`/`PGTEQUIV` vs `OSMSTRS`, `PHD` vs `OSDOC`), and the CRM education record holds no institution country, so even an unmistakable bachelor/master/doctorate name cannot settle the variant. Diplomas would stay manual in any case |
| `#IPQ_OA_QDESC1` | Award Name and Subject | text **required** | `qualificationTitle` | Derived "Level in Subject" from CRM `degree` and `major` |
| `#IPQ_OA_QUINS1` | Institution Attended | text **required** | `institutionName` | Mapped |
| `#IPQ_OA_QLEN1` | Years studied | select **required** | — | Manual — NO-SOURCE: no CRM duration key; deriving whole years from month-precision start/end dates has no approved rounding rule (ENGINE-BLOCKER spec in Tests) |
| `#IPQ_OA_QBEGD1_DAY/MONTH/YEAR` | Course start date | split selects **required** | `startDate` | Split date |
| `#IPQ_OA_QENDD1_DAY/MONTH/YEAR` | Course end date | split selects **required** | `endDate` | Split date (no `graduationYear` spec: the award year must not stand in for the attendance end year, Batch A review) |
| `#IPQ_OA_QGRDN1` | Result | text **required** | `grade` | Mapped |
| transcript/certificate uploads | — | file | — | Manual |

Blocks 2–5 are present in the DOM (live-verified 2026-12-18, hidden until staff click
`#add-b-2`–`#add-b-5` "Add Qualification") and share the same ids with suffixes 2–5.
Since the 2026-12-18 round-2 engine support they map simultaneously from suffixed CRM
keys: `institutionName<n>` → `#IPQ_OA_QUINS<n>`, `qualificationTitle<n>` (derived from
`degree<n>`+`major<n>`) → `#IPQ_OA_QDESC<n>`, `grade<n>` → `#IPQ_OA_QGRDN<n>`, and
suffixed split-date specs `startDate<n>`/`endDate<n>` → `#IPQ_OA_QBEGD<n>_*` /
`#IPQ_OA_QENDD<n>_*`, each block under its own `recordGroups` guard. Level
(`#IPQ_OA_QTYP<n>`) and years (`#IPQ_OA_QLEN<n>`) stay manual for the block-1 reasons;
upload caption boxes and the `#add-b-*`/`#rem-b-*` block buttons stay blocked (staff
reveal actions).

English branch (revealed when staff answer `#OA_ENGCOMP` Yes; mapped 2026-12-18
following the Bradford/LSBU test-body pattern):

| Control | Question | CRM key | Status |
|---|---|---|---|
| `#OA_ENGCOMP` | Completed an English Language qualification within the last 2 years? | — | Manual — SEMANTICS-DIFFER: the derived test-taken answer (Yes whenever a test name exists) would answer an older test Yes; no derivation settles the two-year window. Staff answer it first |
| `#OA_ENGTYPE` | English test type | `englishTestType` | Mapped via `categoryAnswers`: leading-token IELTS/PTE/TOEFL rules, fallback Other |
| `#IPQ_OA_ENGDATE_*` | Test date | `testDate` | Split date, fills only under `testBodyGate` |
| `#IPQ_OA_ENGGRADE` | Overall Score/Grade | `overallScore` | Mapped, gated |
| `#OA_IELTSLIST`/`READ`/`WRIT`/`SPEA`, `#OA_PTELIST`/`READ`/`WRIT`/`SPEA`, `#OA_TOEFLLIST`/`READ`/`WRIT`/`SPEA` | Component scores per test family | `listeningScore`/`readingScore`/`writingScore`/`speakingScore` | Mapped, gated, `exactOnlySelects` (only the shown family's selects are fillable); a band the list does not carry stays blank |
| `#IPQ_OA_ENGOTH` | Other test name ("Please specify") | `otherEnglishLanguageExperience` | Mapped (CRM test name) only when the type answer is the Other fallback, gated |
| `#IPQ_OA_IELTSNUM`, `#IPQ_OA_PTENUM`, `#IPQ_OA_TOEFLNUM` | Test registration/TRF numbers | — | Manual — NO-SOURCE |
| `#OA_PRESESS` (+ `#OA_ENGTYPE_P`, `#OA_ENGDATE_P_*`, `#OA_ENGGRAD_P`, certificate upload) | Assessed for a Brunel Pre-Sessional English course? | — | Manual — SEMANTICS-DIFFER: a Brunel assessment result, not the CRM external test record |
| `#OA_GMAT` / `#OA_GMATSCR` | GMAT taken / score | — | Manual — NO-SOURCE |

Qualification uploads (manual attach): transcript and certificate per block
(`#OA_DOCTRAN<n>_COUNT` / `#OA_DOCCERT<n>_COUNT` for blocks 1–5, expected group
`edu`), English certificate (`#OA_DOCENG_COUNT`, `eng_test`), IMechE form and
Academic Assessment confirmation email (hidden branch, `additional`), pre-sessional
certificate (`#OA_DOCCERTP_COUNT`, branch, `additional`).

### Statements

Personal statement is a file upload only (`#OA_DOCPS_COUNT` + file input, expected
group `additional`). Manual attach. There is no statement text box on this portal.
Hidden branches inventoried 2026-12-18 stay manual whole: a second personal-statement
upload (`#OA_PAPPS_COUNT`, `additional`), a creative-writing sample upload
(`#OA_DOCCW_COUNT`, `additional`), and the research branch (project title, keyword
selects, area description, advertised-project controls and research-statement upload
`#OA_DOCRP_COUNT`) — no CRM source for any of them.

### Employment (block 1)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#OA_EMTTL1` | Job Title/Training | text | `cvCurrentJobTitle` | Mapped |
| `#OA_EMORG1` | Organisation Name | text | `cvCurrentEmployer` | Mapped |
| `#OA_QMOA1` | Full or Part-Time? | select FT/PT | — | Manual: no CRM key (the block-2 copy reuses this id and is blocked with it) |
| `#IPQ_OA_EMBEG1_DAY/MONTH/YEAR` | Date From | split selects | `cvWorkStartDate` | Split date |
| `#IPQ_OA_EMEND1_DAY/MONTH/YEAR` | Date To | split selects | `cvWorkEndDate` | Split date |
| CV upload (`#OA_DOCCV_COUNT` + file) | — | file | — | Manual attach; expected group `cv` |

Blocks 2 and 3 share the same ids with suffix 2/3 (live-verified 2026-12-18 round 2:
block 3 hidden until staff click `#add-b-3`) and map simultaneously from suffixed keys
`cvCurrentEmployer<n>` → `#OA_EMORG<n>`, `cvCurrentJobTitle<n>` → `#OA_EMTTL<n>` and
suffixed split-date specs `cvWorkStartDate<n>`/`cvWorkEndDate<n>` →
`#IPQ_OA_EMBEG<n>_*` / `#IPQ_OA_EMEND<n>_*`, each under its own `recordGroups` guard.
The full/part-time id `#OA_QMOA1` is reused by every block (3 live copies), so no
block's mode answer can be mapped safely even for block 1.

### References

Read-only inventory 2026-12-28. A live Campora retest on build `69b862fb` filled and verified all three first-referee contacts. A second Autofill preserved the three values. The unrelated manual fields and the hidden second block stayed unchanged, and a fresh reopen matched the draft baseline.

| Control | Label | Extension |
|---|---|---|
| `#IPQ_OA_REF1NME` | Name (full) | `referenceName` |
| `#IPQ_REF_EMAIL1` | Email | `referenceEmail` |
| `#IPQ_REF_TEL1` | Telephone | `referencePhone` |
| `#IPQ_OA_REF1POS` | Job Title | Manual: no CRM source |
| `#IPQ_OA_REF1INS` | Organisation | Manual: no CRM source |
| `#IPQ_OA_REF1REL` | Relationship | Manual: no CRM source |
| `#IPQ_OA_REF2NME`, `#IPQ_REF_EMAIL2`, `#IPQ_REF_TEL2` | Second referee | `referenceName2`, `referenceEmail2`, `referencePhone2`; only while visible |
| `#IPQ_OA_REF2POS`, `#IPQ_OA_REF2INS`, `#IPQ_OA_REF2REL` | Second referee | Manual: no CRM source |
| `#IPQ_OA_RF_VAL`, `#IPQ_OA_RF_VALTXT`, `#activetabs` | Hidden plumbing | Blocked |

The second block had no rendered area on the tested draft, with no toggle in the panel. It stayed blank even though the Campora record supplied both referee groups. A visible second block, a conflicting prefilled referee, and a SAMS CRM source with referee data still need live checks. Each block has its own record guard that leaves all three boxes manual if an existing name, email or telephone disagrees with the copied referee.

### Disclose and Submit

| Control | Status |
|---|---|
| `#IPQ_OA_DISAB` disability statement select (13) | Manual: sensitive declaration |
| `#IPQ_OA_CC` criminal convictions select (hidden section) | Manual: sensitive declaration |
| `#OA_ACPRT` disclose-to-partners consent | Manual: consent |
| `#OA_TPS` + `#OA_TPSNME`/`#OA_TPSREL` third-party nomination | Manual: third-party details |
| `#IPQ_OA_AGREE` consent checkbox | Manual: declaration |
| `#but_fake_submit` | Never touched: the submit control stays manual on every SITS portal |

## Split dates

Filled only against the blank placeholder; an existing value is never replaced.

| CRM key | Controls |
|---|---|
| `dateOfBirth` | `#IPR_DOB_DAY`, `#IPR_DOB_MONTH`, `#IPR_DOB_YEAR` |
| `startDate` | `#IPQ_OA_QBEGD1_DAY/MONTH/YEAR` (block 1, visible only) |
| `endDate` | `#IPQ_OA_QENDD1_DAY/MONTH/YEAR` (whole group skipped if any existing component conflicts with the copied date, including a disabled populated component, under this portal's opt-in `splitDateConflictGuard` — Batch A r3; option comparison on the selected option itself, r4 semantics, with live duplicate codes remaining a live-test verification) |
| `startDate<n>` / `endDate<n>` (n=2–5) | `#IPQ_OA_QBEGD<n>_DAY/MONTH/YEAR` / `#IPQ_OA_QENDD<n>_DAY/MONTH/YEAR` (round 2, visible only; same conflict guard) |
| `cvWorkStartDate` | `#IPQ_OA_EMBEG1_DAY/MONTH/YEAR` |
| `cvWorkEndDate` | `#IPQ_OA_EMEND1_DAY/MONTH/YEAR` |
| `cvWorkStartDate<n>` / `cvWorkEndDate<n>` (n=2–3) | `#IPQ_OA_EMBEG<n>_DAY/MONTH/YEAR` / `#IPQ_OA_EMEND<n>_DAY/MONTH/YEAR` (round 2, visible only) |
| `testDate` | `#IPQ_OA_ENGDATE_DAY/MONTH/YEAR` (English branch only, under `testBodyGate`) |

No split-date spec exists for the first-UK-entry date (`#OA_UKDATE_*`); those selects
are blocked so generic matching can never write a date into them.

## Explicitly not auto-filled

| Control | Reason |
|---|---|
| Entry academic year/month (`#IPQ_OA_AYR`, `#IPQ_OA_MTH`, `#IPQ_OA_YEAR`) | Occurrence choices for the draft already started |
| Agent Yes/No, registered-agent list and specify-name box | No CRM agent flag; staff pick their registered agent |
| Previous Brunel / other-HEI enrolment, EEA 3-year residence, fee classification | Application answers with no CRM source or approved derivation |
| UK/Irish passport possession (`#OA_PPT`) | Mapped 2026-12-18 only under the evidence gate (UK nationality + passport evidence, or explicit CRM No); Irish-national cases answer via `holdsUkOrIrishPassport` (parent integration 2026-12-18) |
| UK student visa (`#OA_UKVISA`) | Mapped 2026-12-18 No-only for a UK national; every other case stays blank |
| Right-to-work, EEA-citizen and non-EEA-residence questions | No UK-specific CRM derivation (the EU derivation misanswers EEA wording). Ever-held-UK-visa (`#OA_VISA`) maps since round 2 via `everHeldUkVisa` — but note its block-all select exception was missing until round 2, so the override alone never filled; it is now excepted and live-verified |
| Birth country from nationality | Batch A review: no fallback for Brunel; only an explicit CRM birth country fills, through strict country matching |
| Qualification Level and years of study | Level list splits by UK/non-UK origin and the CRM record holds no institution country; years have no CRM duration key or approved rounding derivation |
| English qualification within 2 years (`#OA_ENGCOMP`), pre-sessional assessment, GMAT | Window/assessment answers the CRM test record does not settle; the revealed English branch itself fills under `testBodyGate` once staff answer |
| Qualification/employment level, years and mode in suffixed blocks; previous-study level/dates in rows 2–5 | Same block-1 reasons: no institution country for the level variant, no duration key, reused mode id, no level/date source in the previous-study record |
| Block reveal buttons (`#add-b-*`, `#rem-b-*`) | Staff reveal actions; the extension fills revealed blocks on the next pass but never clicks them |
| Third forename, address line 5 (both blocks) | No CRM key / no engine line-5 derivation |
| Correspondence phones and email | No separate CRM source |
| Disability, criminal convictions, disclosure and third-party consents, declaration | Sensitive declarations |
| File uploads and upload caption boxes | Manual upload / CRM document attach |
| Save, Save and Continue, Start Application, submit | Draft-only policy |

## Tests and live checks

- **Live inventory (2026-12-17).** All seven tabs walked on the signed-in test draft
  (Accounting and Business Management MSc). Qualification and employment block 2/3 ids
  verified by adding blocks in the page and discarding by reload without saving.
  Nothing was saved on any tab (tab switches carried validation warnings only).
- **Batch A fix round (2026-12-17).** Independent review narrowed this map: passport
  possession and UK-visa answers manual, birth country explicit-only (strict), no
  award-year-as-end-date split spec, and the engine split-date conflict guard. See
  APPROVED-RULES.md, "Batch A fix round".
- **Batch A r3 fix round (2026-12-17).** The split-date conflict guard is now an
  explicit per-portal opt-in (`splitDateConflictGuard`) declared only by Bradford
  and Brunel, so other portals keep their previous per-component split fills;
  disabled populated components count in the check on opt-in portals, and option
  comparison on the selected option itself (Batch A r4) remains to be verified
  against live duplicate codes.
- **Follow-up (2026-12-17, direct-code path on `dist/chrome`, no saves).** Country
  diagnosis: `#IPQ_OA_CODRES` (264 options) has no "United Kingdom" umbrella option
  (England/Scotland/Wales/Northern Ireland only), while `#IPR_CODC` (272) does —
  that wording difference is the whole miss cause; the umbrella CRM permanent
  country stays manual on CODRES and no config change was made. References tab:
  the `#TAB-RF` anchor exists with the `hide_tab` class and `#TAB-MAIN-RF` is
  empty (0 controls); the tab has no layout so it cannot be clicked, and forcing
  the tabs widget to activate it loaded nothing. Recorded unverified: there are
  no reachable controls to map or block, and the panel stays manual whole while
  the portal hides it. If a future course/draft shows the tab, inventory it live
  before mapping any referee contacts.
- **Not done.** A live Copy/Autofill run with the built extension (needs `/build` first),
  and any save of test values (not needed to reach any section). Post-build
  live-test checklist (not provable from source): split-date option comparisons
  on the selected option (r4 semantics), including a conflicting disabled year
  beside copied editable month/day; option codes and resting defaults on the
  mapped selects.
- **Full-coverage round (2026-12-18, live re-walk + direct-code path on source files,
  in-page fills only, nothing saved; fills discarded by re-entering the draft).**
  All seven tabs plus hidden branches walked (367-control-class DOM: PD 66, PI 87,
  FD 30, QU 129, PS 26, EX 39, SU 14 inventoried controls; RF re-confirmed hidden
  with 0 controls). Direct-code counts per panel: PD 0 fills (draft fully
  pre-populated; existing wins, split-DOB conflict guard held); PI passport gate —
  UK+evidence filled `OA_PPT`=Yes, non-UK+evidence stayed blank, explicit No filled
  No; PI branch after staff PPT=No revealed it — 4 fills (previousUkStudy Yes,
  ukVisaRefusal No, previous institution, previous course title); FD — 2 fills
  (permanent residence exact constituent on `CODRES`, UK-visa No for a UK national;
  non-UK national stayed blank); QU English — 9 fills after staff ENGCOMP=Yes
  (type, split date ×3 parts, overall, 4 IELTS components), and 0 detail fills when
  the page type was preset to IELTS against a copied TOEFL (gate held); QU block 1
  and EX block 1 — 0 fills (pre-populated; split-date conflict guard held on the
  employment dates). SITS reloads land on a `SITS_BROWSER_NO_INPUTS` error page, so
  fills were discarded by re-entering the draft through the login journey instead.
- **Round 2 (2026-12-18, live re-walk + direct-code path on source files, in-page
  fills only, nothing saved; fills discarded by closing the tab without saving).**
  Sign-in OK. DOM counts: QU blocks 1–5 all ids present (suffix 6 absent), PI rows
  1–5 (suffix 6 absent; `#OA_VISA` is a 3-option select), EX blocks 1–3 only (suffix
  4 absent; `#OA_QMOA1` ×3). Direct-code fills with invented probe values: QU blocks
  2–5 after staff-style `#add-b-*` reveals — 24 reported fills (grade, derived
  qualification title, start/end month+year per block) plus the 4
  `institutionName<n>` values verified in the DOM (28 controls); PI rows 2–5 after a
  staff-simulated Passport=No and add-row reveals — 10 fills (8 row boxes,
  `previousUkStudy`, `everHeldUkVisa` → `#OA_VISA`=Yes); EX block 2 — 6 fills, block 3
  — 6 fills after its add-row reveal. Month-precision CRM dates fill month+year
  only (no invented day), as block 1.
- **ENGINE-BLOCKER specs remaining (need engine/reader support; do not fake in
  config).** Simultaneous record offsets landed in round 2 (suffixed derivations,
  suffixed split specs, popup stepper suppression via `pageSuffixedSections`), as did
  the ever-held-UK-visa derivation. Landed since: (1) suffix-aware
  `previousStudyInUk` gates via per-gate `dateKey`
  (`previousStudyDestination<n>`, parent integration 2026-12-18); (2) UK-or-Irish
  passport derivation (`holdsUkOrIrishPassport`, pill swapped to it);
  (2) a UK-or-Irish passport derivation joining nationality ∈ {United Kingdom,
  Ireland} to possession evidence. Still open: (1) an institution-country source for the qualification record (the
  CRM education record carries none) before the UK/Non-UK level variant can ever be
  derived; and an approved whole-years derivation from start/end dates.
- **Still pending.** Popup-button test with the built extension (operator `/build`
  first): panel-scoped slug fills on a blank draft, the PPT=No reveal chain in one
  Autofill click, the English branch after a staff ENGCOMP answer, and simultaneous
  suffixed fills (QU 2–5 / EX 2–3 / PI 2–5) in one Autofill click after staff reveal
  the blocks.
