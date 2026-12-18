# University of Bradford portal field map

Mapping update: 2026-12-18 round 2 (multi-record): past employment roles 2-4
fill from the suffixed work records, qualification blocks 2-5 fill from the
suffixed education records (each under a per-block `recordGroups` guard), and
the IELTS score selects map under the existing `testBodyGate` after the
Qualifications panel loaded live this round and the score labels/options were
verified. Earlier 2026-12-18 follow-up: Personal Details re-inventoried live incl.
country-list re-check; Passport-panel visa derivations mapped evidence-gated;
Contact/Qualifications/Statement/Passport/Submission panels hung server-side all
day and keep their 2026-12-17 inventory. The remaining panels were inventoried live
after they started loading again (see Journey shape); Experience, Personal Statement,
Passport and Visa and Funding are now mapped, Submission stays manual whole.
**Origins:** `https://evision.bradford.ac.uk` (course Apply route) and
`https://evision.brad.ac.uk` (generic login alias; same SITS application)
**Login used for inventory:** test account at `/urd/sits.urd/run/siw_ipp_lgn.login?process=siw_ipp_app_crs`
**Inventory date:** 2026-12-17 (draft created in-session for Part-time MSc Advanced Dementia Studies (Distance Learning), September 2027 occurrence)
**Config:** `config/portals/bradford.js` (registered in `popup.js` PORTAL_FILES and `config/allowlist.js` portalOrigins; live Autofill test pending)
**Raw captures:** not in this repository; this document records the inventory by result.

## Journey shape

Classic SITS e:Vision IPP (same family as Greater Manchester). The course Apply link
(`process=siw_ipp_app_crs`, no course codes) lands on login, then a user-actions page.
With no draft it offers Course Search; an occurrence Apply creates the draft and lands
on the Checklist (`SIW_IPP_CRSO`). Tabs: Checklist, Personal Details, Contact Details,
Qualifications, Experience, Personal Statement, Passport and Visa, Funding, Submission.
All panels load into the one document. On 2026-12-17 the first three loaded but
Experience onward hung at the spinner (over two minutes, two sessions); a same-day
follow-up found every panel loading within seconds (the server is intermittent —
later loads in the same session hung again, and one reload produced a chrome-error
page before a fresh sign-in recovered). The follow-up inventoried EX, PS, PA, FD
and SU in full. Panel containers `#TAB-MAIN-PD`/`-CD`/`-QU`/`-EX`/`-PS`/`-PA`/`-FD`/
`-SU` were verified live for Bradford in the follow-up; every mapped selector
(ordinary and split-date) is scoped to its panel container and the engine's opt-in
`allowedContainers` guard refuses controls outside PD/CD/QU/EX/PS/PA/FD, so the
Submission panel stays manual whole even if it reuses a mapped id.

Note the middle-name input repeats the first-name id in the DOM (`id=IPR_FNM1`,
`name=IPR_FNM2`); the config's name selectors are name-qualified for that reason.

2026-12-18 re-walk: Personal Details loaded (41 controls, table below re-confirmed
including two previously unlisted controls now blocked: `#IPQ_OA_ALDETS` UB number
and `#IPQ_OA_SPDETS` disability details), Experience loaded (current-role block
visible set re-confirmed) and Funding loaded (18 controls, sources 1–3, no file
input). Contact Details, Qualifications, Personal Statement, Passport and Visa and
Submission hung server-side across repeated attempts (polls to 72s, one reload
deadline, fresh sign-in recovery in between); their tables below keep the
2026-12-17 live inventory. Five further empty containers exist in the DOM
(`TAB-MAIN-AS/AG/PI/RP/RF`) with no tab links on this draft, so they are not
reachable panels here.

## Page-by-page inventory

### Personal Details

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPR_TITL` | Title | select (28) **required** | `title` | Mapped |
| `input[name='IPR_FNM1']` | First Name | text | `givenName` | Mapped |
| `input[name='IPR_FNM2']` | (middle names; duplicate id in DOM) | text | `middleName` | Mapped |
| `#IPR_FNM3` | Other Middle Names | text | — | Manual: no CRM key |
| `#IPR_SURN` | Surname / Family Name | text **required** | `familyName` | Mapped |
| `#IPR_DOB_DAY/MONTH/YEAR` | Date of birth | selects **required** | `dateOfBirth` | Split date |
| `#IPR_FUSD` | Known as | text | — | Manual: no CRM key (Manchester pattern) |
| `#IPQ_OA_PRVSURN` | Previous surname | text | `previousName` | Mapped |
| `#IPR_GEND` | Gender | select (5) **required** | `gender` | Mapped |
| `#IPQ_OA_COB` | Country of birth | select (269) **required** | `countryOfBirth` | Mapped for an explicit CRM birth country only, through strict country matching (`strictCountryOptions` + `derivedKeyExclusions`, Batch A review: no nationality fallback for Bradford) |
| `#IPQ_OA_NAT` | Legal nationality | demonym select (251) **required** | `nationality` | Mapped |
| `#IPQ_OA_NAT1` | Dual nationality | select | — | Manual: blocked so it cannot take `nationality` |
| `#IPQ_OA_COD` | Country of residence | select (269) **required** | `currentDomicile` | Mapped (derived from the present address country). Live follow-up 2026-12-17: this list splits the UK into England/Scotland/Wales/Northern Ireland and has no "United Kingdom" umbrella option, so an umbrella CRM residence country has no single exact option and stays manual here (the birth-country list below does carry the umbrella option). Re-confirmed live 2026-12-18: 269 options, no "United Kingdom" option, "England" present — umbrella values stay blank under strict matching; exact constituents fill |
| `#IPQ_OA_ALDETS` | University of Bradford ID number (UB number), revealed by the previously-applied answer | text (hidden) | — | Manual (2026-12-18): no CRM key holds a UB number; blocked |
| `#IPQ_OA_SPDETS` | Disability details (revealed by the disability answer) | textarea (hidden) | — | Manual: sensitive details with no CRM source; blocked |
| `#IPQ_OA_ETH` | Ethnic background | select (20) | `ethnicity` | Mapped when the CRM exposes it |
| `#IPQ_OA_ALUM` | Have you previously applied to or studied with us? | select Yes/No | `previouslyApplied` | Mapped |
| `#IPQ_OA_NOMCYN` + `#IPQ_OA_NOMCNAME`/`NOMCREL`/`NOMCEMAIL` | Do you have a nominated contact? (+ revealed boxes) | select/texts | — | Manual: no CRM source |
| `#IPQ_OA_DISAB` | Disability (if you would like us to be aware) | select (13) **required** | — | Manual: sensitive declaration |

### Contact Details

Home Address is the permanent address; Correspondence Address (revealed by
`#IPQ_OA_CORADD` "Do you want to add a different correspondence address?" →
`addCorrespondenceAddress`, Manchester derivation) is the present address. The postcode
boxes (`#IPR_HAPC`, `#IPR_CAPC`) are postcode-lookup search boxes ("Enter your address
or postcode and choose the correct entry from the list", with `#PCOD_HA`/`#PCOD_CA`
lookup buttons, blocked); they are mapped like the Greenwich search box.

| Control | CRM key | Status |
|---|---|---|
| `#IPR_HAD1` / `#IPR_HAD2` | `permanentAddress` / `permanentAddressLine2` | Mapped |
| `#IPR_HAD3` | `permanentCity` | Mapped ("City/Town") |
| `#IPR_HAD4` | — | Manual: CRM state is a present-address county (Manchester pattern) |
| `#IPR_HAPC` | `permanentPostcode` | Mapped (lookup search box) |
| `#IPR_CODC` | `permanentCountry` | Mapped for CRM values naming a list option exactly. Live follow-up 2026-12-17: the 271-option list (same wording as `#IPQ_OA_COD` and `#IPR_COD2`) has England/Scotland/Wales/Northern Ireland but no "United Kingdom" umbrella option, so the umbrella CRM permanent country proved unfillable here and stays manual — no single option unambiguously is that country, so no valueMap was added |
| `#IPR_HAT3`, `#IPR_HTEL` | `phone` | Mapped |
| `#IPR_CAD1` / `#IPR_CAD2` | `location` / `addressLine2` | Mapped |
| `#IPR_CAD3` / `#IPR_CAD4` | `city` / `state` | Mapped |
| `#IPR_CAPC` | `postcode` | Mapped (lookup search box) |
| `#IPR_COD2` | `countryName` | Mapped for exact-match values; same 271-option split-UK list as `#IPR_CODC`, so an umbrella CRM present country stays manual for the same reason |
| `#IPR_CAT3`, `#IPR_CAT1` | — | Manual: correspondence phones have no separate source |
| `#IPR_CAEM` | `email` | Mapped (only email control on the inventoried form) |

### Qualifications (block 1; same category structure as Greater Manchester)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPQ_OA_QUINS1` | Institution / School / College | text **required** | `institutionName` | Mapped |
| `#IPQ_OA_QTYP1` | Type of qualification | select Academic/Professional **required** | — | Manual (Batch A review): any nonempty CRM degree answered Academic, including professional qualifications; no reliable source chooses, so the control is blocked |
| `#IPQ_OA_QEQEC1` | Select qualification | select (161) **required** | `qualificationCategory` | Category answer for clear MSc/MA/MBA/BSc/BA/BEng degree texts and explicit A-level wording only, including "Advanced Level" ("GCE Advanced Level" matches A Level; "GCE O Level" falls through to Other/free text, never A Level, Batch A review + r3); otherwise Other, revealing `#IPQ_OA_QEQEN1` → `degree` |
| `#IPQ_OA_QESUC1` | Select subject | select (300) **required** | `subjectCategory` | Exact subject names only; otherwise Other, revealing `#IPQ_OA_QESUN1` → `major` |
| `#IPQ_OA_QGRD1` | Select grade | select (Other only) | `gradeCategory` | Falls back to Other, revealing `#IPQ_OA_QGRDN1` → `grade` |
| `#IPQ_OA_QCOM1` | Completed? | select Yes/No **required** | `qualificationCompleted` | Yes only when the CRM end date is definitely past |
| `#IPQ_OA_QENDD1_DAY/MONTH/YEAR` | Course end date | split selects | `endDate` | Split date (visible block 1 only; no `graduationYear` spec, Batch A review) |
| uploads | transcript/certificate | file | — | Manual |

No course start-date controls exist on this tab (verified in the loaded block-1 DOM).
Blocks 2-8 exist in the DOM (`#IPQ_OA_QUINS2`-`8`; the live reveal buttons are
`#add-b-2`-`8` "Add Qualification", staff-revealed first). Round 2: blocks 2-5
fill simultaneously from the suffixed education records (`institutionName{2..5}`,
`qualificationCategory{2..5}`, `degree{2..5}`, `subjectCategory{2..5}`,
`major{2..5}`, `qualificationCompleted{2..5}`, `gradeCategory{2..5}`, `grade{2..5}`,
split `endDate{2..5}`) under per-block `recordGroups` guards and suffixed
`rebuiltBy` entries; blocks 6-8 exceed the reader's five copied records and stay
blocked by the panel block-all lines. Type of qualification stays manual on
every block. Block ids are from the 2026-12-17 live inventory; the panel hung
server-side on every return visit this round, so the blocks 2-5 fill is
config-only until the post-build retest (see Tests).

English Language Qualifications (hidden branch in the same DOM):

| Control | Status |
|---|---|
| `#IPQ_OA_ENGLANGT` test-taken answer | `englishTestTaken` (Yes from a CRM test record) |
| `#IPQ_OA_ENGTYPE` test type (20 options incl. "IELTS English Language") | `englishTestType`: IELTS only when the copied test name's leading exam token is IELTS, Manchester pattern tightened (Batch A r3) — a later IELTS mention such as "TOEFL (IELTS equivalent)" does not classify as IELTS |
| `#IPQ_OA_IELTSDATE_DAY/MONTH/YEAR` | `testDate` split date (visible only, and only while the selected test type matches the copied IELTS test — engine `testBodyGate` now also applies to split dates, Batch A review) |
| `#IPQ_OA_IELTSTOT` / `#IPQ_OA_IELTSLIST` / `#IPQ_OA_IELTSREAD` / `#IPQ_OA_IELTSSPEA` / `#IPQ_OA_IELTSWRIT` | IELTS Total / Listening / Reading / Speaking / Writing score selects (14 options each: the band values themselves; labels re-verified live 2026-12-18 when the panel loaded) → `overallScore` / `listeningScore` / `readingScore` / `speakingScore` / `writingScore`, mapped round 2 under the same `testBodyGate` as the date (direct-code verified live: all five bands fill beside the gated date). The TRF number box (`#IPQ_OA_IELTSNUM`) stays manual: no CRM key |
| `#IPQ_OA_ENGFIRST` "national from a majority English speaking country" | Manual: not the CRM first-language question (wording differs from Manchester's); staff answer it first, which reveals the branch above |
| `#IPQ_OA_ENGDEGR`, TOEFL/MELAB score and date controls, `MALENGTOT`/`TANENGTOT`/`UGNENGTOT`, `#IPQ_OA_ENGTYPN` | Manual: blocked (only the IELTS type/date/scores have a CRM category answer; every other branch stays manual) |

### Experience (follow-up inventory 2026-12-17; 54 non-hidden controls in `#TAB-MAIN-EX`)

Manchester-pattern current-role block plus three past-role blocks in the DOM:

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPQ_OA_CREMP` | Employer name and address | textarea (max 250) | `cvCurrentEmployer` | Mapped |
| `#IPQ_OA_CRJOB` | Job title and main duties | textarea (max 250) | `cvCurrentJobTitle` | Mapped |
| `#IPQ_OA_CRAPPD_DAY/MONTH/YEAR` | Date of appointment | split selects | `cvWorkStartDate` | Split date (panel-scoped, visible only) |
| `#IPQ_OA_CRENDD_DAY/MONTH/YEAR` | End date (if applicable) | split selects | `cvWorkEndDate` | Split date (panel-scoped, visible only) |
| `#IPQ_OA_CRMOA` | Full time / Part time | select (3) | — | Manual: no CRM key (Manchester pattern) |
| `#IPQ_OA_VOL` + `#IPQ_OA_VOLDET` | Other relevant work experience? (+ details) | select (3) / textarea | — | Manual: no CRM key |
| `#IPQ_OA_PRON` | Registered with a Professional Body? | select (8) | — | Manual: no CRM source |
| `#IPQ_OA_PRONO1`/`2`/`3` | Registration numbers (NMC/GMC variants) | text (max 50) | — | Manual: no CRM key |
| `#IPQ_OA_PREMP1`-`3`, `#IPQ_OA_PRJOB1`-`3`, `#IPQ_OA_PRMOA1`-`3`, `#IPQ_OA_PRAPPD1`-`3_*`, `#IPQ_OA_PRENDD1`-`3_*`, `#add-b-2`-`4` | Past roles 2-4 (each behind its "Add Another Role" button, staff-revealed first) | textareas/selects/splits (panel-scoped, visible only) | `cvCurrentEmployer2`…/`cvCurrentJobTitle2`…/`cvWorkStartDate2`…/`cvWorkEndDate2`… (reader suffixed keys; record 2 -> PRE*1, record 3 -> PRE*2, record 4 -> PRE*3) | Mapped round 2 (2026-12-18): suffixed `selectorOverrides` + suffixed split specs + per-block `recordGroups` guards (the round-1 ENGINE-BLOCKER spec, now closed by the engine's suffixed support and the stepper suppression). Direct-code verified live: current role plus all three past roles fill simultaneously (employer, job title, both split dates each), and a mismatched preset employer leaves that role's other fields manual. FT/PT (`PRMOA*`) stays manual (no source) |
| CV upload | Documents | file | — | Manual |

Experience block 1 carries a `recordGroups` guard (Keele pattern, consolidated
round 2026-12-17), adapted to Bradford's split work dates as `{day, month, year}`
part selectors: a block value the copied record does not match (or a populated
value where the copied record has none) leaves employer, job title and both
work dates manual whole, so a repeat fill cannot attach a second job's end
date to the first job's employer, title or start date.

### Personal Statement (follow-up inventory; `#TAB-MAIN-PS`)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPQ_OA_PS_NEEDED` | Do you have a personal statement to upload? | select (3) **required** | — | Manual (Manchester pattern): staff answer it; blocked |
| `#IPQ_OA_PS` | Please type your personal statement in the box | textarea **required** (hidden until the answer above) | `personalStatement` | Mapped; fills on a further pass after staff answer the mode question. Currently dormant in the normal Copy flow: both readers (`crm-source.js`/`crm-reader.js`) leave `personalStatement` absent, so there is nothing to fill — this mapping fills only if a future reader supplies it (consolidated round, 2026-12-17) |
| statement upload | Documents | file | — | Manual |

Conditional statement-mode risk (consolidated round, 2026-12-17; mapping kept
unchanged): Manchester gates its statement the same way — there is no
verified-answer engine mechanism for a mode select, only the scanner's
hidden-control exclusion (`isFillable` refuses a hidden textarea while a portal
is active). Live evidence: Bradford's textarea is hidden in blank mode and
fills after staff set `#IPQ_OA_PS_NEEDED=No`. If the textarea were ever editable
in blank/upload mode, the mapping (and its panel-qualified block-all exception)
could fill it against this staff-first design. No supported mechanism exists
without new engine surface (`controlGates` conditions cover only obtained/
pending qualifications and previous study in the UK; unknown conditions never
block), so no engine feature was invented for this alone; the residual risk
stands as stated here.

### Passport and Visa (follow-up inventory; 26 non-hidden controls in `#TAB-MAIN-PA`)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPQ_OA_PPTNUM` | Passport number | text (max 35) | `passportNumber` | Mapped only under the valid-passport evidence gate (`passportGateKeys`: possession evidence plus an unexpired expiry known to month precision, and no conflicting passport value on the page — number, populated issue country, and populated issue/expiry parts, consolidated round 2026-12-17; a populated value the copied record cannot confirm is a conflict) |
| `#IPQ_OA_PPTISSD_DAY/MONTH/YEAR` | Date of issue | split selects | `passportIssueDate` | Split date under the same gate (`requiresValidPassport`) |
| `#IPQ_OA_PPTEXPD_DAY/MONTH/YEAR` | Date of expiry | split selects | `passportExpiryDate` | Split date under the same gate |
| `#IPQ_OA_TPPTCTY` | Country of issue | select (269, canonical names) | `passportIssueNation` | Mapped under the same gate; derived from nationality through strict country matching (approved assumption) |
| passport upload | Documents | file | — | Manual |
| `#IPQ_OA_UKNAT` | Are you a UK National? | select (3) **required** | — | Manual: no approved Bradford derivation for this nationality-status answer (`holdsBritishPassport` is possession, a different question); blocked. ENGINE-BLOCKER (2026-12-18): a dedicated `ukNational` derived key (Yes when the resolved nationality country is United Kingdom, No when it is any other recognised country, blank when unresolved) would settle this control; adding it is an engine change for the operator to approve |
| `#IPQ_OA_UKNA_DATA` | I consent to the above use of my data | select (2) | — | Manual: consent; blocked |
| `#IPQ_OA_VISA` | Do you require a visa to study in the UK? | select (3) **required** | `requiresUkVisa` | Mapped (2026-12-18, evidence-gated derivation only): No only for a United Kingdom national, blank otherwise; declared exact-only so no fuzzy label substitutes. Option texts were not re-verified live on 2026-12-18 (panel hung; see Tests) — with exact-only, a non-matching option wording simply leaves the control blank |
| `#IPQ_OA_UKSTUDY` (+ revealed `#IPQ_OA_UKPLENG`, `#IPQ_OA_UKPVISA`, `#IPQ_OA_UKPENTD_*`, `#IPQ_OA_UKPHIGH`, `#IPQ_OA_UKPROG`) | Previous UK study branch | selects/text/textarea | `previousUkStudy` | Answer mapped (2026-12-18): Yes only when the structured previous-study destination resolves to the United Kingdom (LSBU/Cardiff pattern), exact-only; revealed branch fields stay manual/blocked (no CRM keys) |

### Funding (follow-up inventory; `#TAB-MAIN-FD`)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPQ_OA_TFINSUP1` | What is your likely source of funding? | select (13 incl. "Self or Family", "Sponsor") **required** | `funding` | Mapped for self-funded CRM values only (`valueMaps` → "Self or Family"); loan/sponsor/scholarship splits stay manual |
| `#IPQ_OA_FINDET1` | Please specify | text (hidden) | — | Manual: no CRM key |
| `#IPQ_OA_FINPER1` | Percentage from this source | text (max 3) | — | Manual: no CRM key |
| `#IPQ_OA_TFINSUP2`/`3`, `#IPQ_OA_FINDET2`/`3`, `#IPQ_OA_FINPER2`/`3`, `#add-s-2`/`3` | Sources 2-3 | selects/texts | — | Manual: one funding source only; blocked |

### Submission (follow-up inventory; loads, declaration-only)

Only five non-hidden controls in `#TAB-MAIN-SU`: `#IPQ_OA_SOIC` "How did you find
out about the course?" select (38, **required**, manual — no CRM key), its
`#IPQ_OA_SOICDET` specify box (manual), `#IPQ_OA_AGREE` declaration checkbox
(manual), and the fake/submit buttons (never touched). The panel stays outside
`allowedContainers` and all three fields are blocked explicitly, so Submission
remains manual whole by panel scoping plus enumeration.

## Uploads

File inputs stay manual (staff attach in the portal UI; the popup suggests a
CRM/Campora document group from the field context). By panel, from the 2026-12-17
inventory and today's loads: Qualifications — transcript/certificate uploads
(expected group: edu); Experience — CV upload (1 file input re-confirmed
2026-12-18; cv group); Personal Statement — statement upload (additional group;
the typed statement itself has no reader source yet, see its table);
Passport and Visa — passport upload (passport group). Funding has no file input
(re-confirmed 2026-12-18, 18 controls, none a file). Personal/Contact Details and
Submission carry none in their inventories. Visa-history/refusal, English-test and
reference groups have no Bradford upload field unless a later panel load shows one
(the hung panels above were not re-verifiable on 2026-12-18).

## Split dates

| CRM key | Controls |
|---|---|
| `dateOfBirth` | `#IPR_DOB_DAY`, `#IPR_DOB_MONTH`, `#IPR_DOB_YEAR` (Personal panel-scoped, visible only, no `anyPage`, Batch A review) |
| `endDate` | `#IPQ_OA_QENDD1_*` (block 1 visible only, Qualifications panel-scoped; whole group skipped when any existing component conflicts with the copied date, including a disabled populated component, under this portal's opt-in `splitDateConflictGuard` — Batch A r3; selected-option comparison (Batch A r4: the selected option itself is tested against the lookup values, so duplicate options for the same part agree; live duplicate codes remain a live-test verification)) |
| `testDate` | `#IPQ_OA_IELTSDATE_*` (visible only, panel-scoped, gated by the selected test type) |
| `cvWorkStartDate` | `#IPQ_OA_CRAPPD_*` (Experience panel-scoped, visible only) |
| `cvWorkEndDate` | `#IPQ_OA_CRENDD_*` (Experience panel-scoped, visible only) |
| `cvWorkStartDate{2,3,4}` / `cvWorkEndDate{2,3,4}` | `#IPQ_OA_PRAPPD{1,2,3}_*` / `#IPQ_OA_PRENDD{1,2,3}_*` (round 2; Experience panel-scoped, visible only, whole-group conflict guard applies) |
| `endDate{2,3,4,5}` | `#IPQ_OA_QENDD{2,3,4,5}_*` (round 2; Qualifications panel-scoped, visible only, whole-group conflict guard applies; no `graduationYear` spec on any block) |
| `passportIssueDate` | `#IPQ_OA_PPTISSD_*` (Passport panel-scoped, visible only, valid-passport gate) |
| `passportExpiryDate` | `#IPQ_OA_PPTEXPD_*` (Passport panel-scoped, visible only, valid-passport gate) |

## Explicitly not auto-filled

| Control | Reason |
|---|---|
| Other Middle Names, Known-as name | No CRM key |
| Dual nationality | Must not take the first nationality |
| Nominated-contact answer and its name/relationship/email boxes | No CRM source |
| Disability select | Sensitive declaration |
| Home county | CRM state is a present-address county |
| Correspondence phones | No separate CRM source |
| Majority-English-speaking-country answer, degree-in-English extras, TOEFL/MELAB score/date widgets, IELTS TRF number | No single CRM target (the IELTS type, split date and five score selects fill under the gate, round 2) |
| Everything on Submission; unmapped controls on Experience/Personal Statement/Passport and Visa/Funding (FT/PT on every role incl. past roles, voluntary experience, professional registration, upload-mode and UK-national/consent/visa/previous-UK-study answers, funding sources 2-3, specify/percentage boxes); qualification blocks 6-8 | Submission is declaration-only, outside `allowedContainers` and blocked whole as `#TAB-MAIN-SU`; block-all lines are panel-qualified per allowed panel (consolidated round, 2026-12-17), so a reused mapped id in another allowed panel matches that panel's block-all; the rest are enumerated blocks from the 2026-12-17 follow-up inventory (panel codes PD/CD/QU/EX/PS/PA/FD verified live). Past roles 2-4 and qualification blocks 2-5 fill from the suffixed records (round 2); blocks 6-8 have no source beyond the reader's five records |
| Umbrella "United Kingdom" on `#IPR_CODC`, `#IPR_COD2` and `#IPQ_OA_COD` | Their 271-option lists split the UK into England/Scotland/Wales/Northern Ireland with no umbrella option; no single option unambiguously is that country (follow-up 2026-12-17) |
| Type of qualification (`#IPQ_OA_QTYP1`) | No reliable Academic/Professional source (Batch A review) |
| Birth country from nationality, award year as attendance end year | No nationality fallback for Bradford; no `graduationYear` split spec (Batch A review) |
| File uploads, Save / Save and Continue | Draft-only policy |

## Tests and live checks

- **Live inventory (2026-12-17).** Personal Details, Contact Details and Qualifications
  walked in full on a test draft created in-session (Part-time MSc Advanced Dementia
  Studies (Distance Learning), September 2027). The remaining five panels' loads hung
  server-side across two sessions and are flagged above rather than guessed.
- **Test-draft data saved:** the draft itself was created (course/occurrence choice only);
  no section values were saved. One Save and Continue click on Qualifications during the
  walk saved that (still empty) section.
- **Batch A fix round (2026-12-17).** Independent review narrowed this map: panel-scoped
  selectors + `allowedContainers` (codes unverified live for Bradford), Type of
  qualification manual, explicit A-level wording only, birth country explicit-only
  (strict), IELTS test date gated by the selected test type, no award-year split spec,
  DOB split scoped without `anyPage`. See APPROVED-RULES.md, "Batch A fix round".
- **Batch A r3 fix round (2026-12-17).** IELTS classification takes the leading
  exam token only ("TOEFL (IELTS equivalent)" no longer classifies as IELTS);
  "Advanced Level" wording matches A Level while "GCE O Level" still falls
  through; the split-date conflict guard is this portal's explicit opt-in
  (`splitDateConflictGuard`, shared only with Brunel), disabled populated
  components included, with option comparison on the selected option itself
  (Batch A r4: duplicate options for the same part agree; whether the live lists
  carry duplicate codes remains a live-test verification).
- **Follow-up (2026-12-17, direct-code path on `dist/chrome`, no popup-button claim).**
  EX/PS/PA/FD/SU inventoried live (counts/ids above; server intermittently hung or
  errored, recovered by fresh sign-in). Country diagnosis: `#IPR_CODC`, `#IPR_COD2`
  and `#IPQ_OA_COD` share the 271-option split-UK list with no umbrella option, so
  the umbrella CRM values stay manual; no config change (no valueMap) was made for
  them. English branch (4b): the branch hides behind the manual
  `#IPQ_OA_ENGFIRST` answer — with it blank, test-taken/type/date controls are
  hidden and skipped, which is the original miss cause, not a valueMap fault.
  With staff setting ENGFIRST=No manually, the engine filled test-taken, then type
  (IELTS English Language), revealing the IELTS date, which the gated split spec
  filled in the same action. Split dates on dist (4a): empty end-date group filled;
  a preset conflicting month left the whole group untouched; the DOB spec matches
  the live page — at rest the DOB selects are pre-populated and were left alone,
  and with them transiently blanked the spec filled all three parts (reload-discard,
  no saves). The new EX/PS/PA/FD mappings are config-only and were **not** in dist
  for this run (parent rebuild pending); a source-config injected check of the new
  panels was attempted but the panels hung server-side before it could run, so the
  new mappings are inventoried-but-live-unverified until the rebuild retest.
- **Full-coverage round (2026-12-18).** Signed in with the test account (existing
  draft). Panels loaded today: Personal Details (41 controls; country lists
  re-checked — residence list still has no United Kingdom umbrella, birth list
  does), Experience (current-role visible set: employer, job title, FT/PT select,
  split appointment/end dates, add-role button, voluntary-work answer,
  professional-body select; 1 file input) and Funding (18 controls, no file
  input). Contact Details, Qualifications, Personal Statement, Passport and Visa
  and Submission hung server-side on every attempt (repeated tab clicks with
  24–72s polls, one reload deadline, fresh sign-in in between) — UNREACHABLE today;
  those tables keep the 2026-12-17 live inventory and no values were saved at any
  point. Config changes shipped source-only (live-unverified due the hangs):
  `requiresUkVisa`/`previousUkStudy` mapped exact-only on the Passport panel
  (derivations proven on LSBU/Cardiff; Bradford option texts unverified — exact-only
  leaves the control blank if the wording differs), `#IPQ_OA_ALDETS` and
  `#IPQ_OA_SPDETS` blocked from today's PD inventory. Still manual whole groups:
  NO-SOURCE (FT/PT, voluntary work + details, professional registration + numbers,
  Qualification Type Academic/Professional, taste of funding sources 2–3
  specify/percentage, nominated contact, UB number, disability + details, statement
  text — mapped but dormant, no reader source exists yet), SEMANTICS-DIFFER
  (UK-national status — ENGINE-BLOCKER spec in its row; majority-English-speaking
  answer; home county; umbrella residence country), SUBMIT-STEP (Submission whole,
  declaration/agree), ENGINE-BLOCKER (past roles 2–4 simultaneous fill — spec in
  the Experience table), UNREACHABLE-BLOCKER (English score boxes under the exam
  gate — needs a live Qualifications load to verify labels).
- **Round 2 multi-record (2026-12-18, direct-code path on source configs, no
  saves).** Signed in with the test account (existing draft). The Qualifications
  panel loaded on the first attempt today (304 controls in DOM): the English
  branch was re-verified live (ENGFIRST gate, IELTS type/date, and the five
  score selects with band-value options), and a direct-code probe with the
  branch staff-revealed filled test-taken, IELTS type, all five score bands and
  the split date in one action; block 1's category/completed/end-date filled
  beside a pre-existing institution (existing value wins). The Experience panel
  loaded on a fresh-tab sign-in: past-role blocks confirmed behind the "Add
  Another Role" buttons, and a direct-code probe filled the current role and
  past roles 2-4 simultaneously (employer, job title and both split dates per
  role; 32 fills), with a mismatched preset employer leaving that role's job
  title manual. Qualification blocks 2-5 positive fill is **not** live-verified:
  the panel hung server-side on every return visit (reloads and fresh sign-in
  recovered it twice, for the block-1/English and Experience probes above, but
  it hung again before the blocks probe; the live reveal buttons are
  `#add-b-2`-`8`, and a preset-mismatch run did leave block 2 manual whole
  under its new guard). Block 2-5 ids rest on the 2026-12-17 inventory.
  All probe values were synthetic in-page fills, discarded by reload/navigation;
  no section values were saved at any point.
- **Not done.** A live Copy/Autofill run with the built extension through the real
  popup button (needs `/build` first, then the parent rebuild retest of the new
  EX/PS/PA/FD mappings, including the passport evidence gate positive/negative
  cases and the statement two-pass flow).
  Post-build live-test checklist (not provable from source): Bradford's own
  `#TAB-MAIN-*` container codes are now verified live (follow-up); still to check
  after rebuild — option codes and resting defaults on the new mapped selects; split-date
  option comparisons on the selected option (r4 semantics, including a disabled
  populated year beside copied editable parts); "GCE Advanced Level" → A Level and
  "GCE O Level" → Other; a CRM name like "TOEFL (IELTS equivalent)" must not
  select IELTS.
