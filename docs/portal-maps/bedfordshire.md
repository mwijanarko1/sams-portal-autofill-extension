# University of Bedfordshire portal field map

Mapping update: 2026-12-18 (multi-record round: qualification blocks 2–10 and
past-employment sections 2–4 mapped under suffixed CRM keys with suffixed
split dates and per-block `recordGroups`; see Qualifications/Experience.
English scores were mapped under the exam gate earlier the same day.) First
full map from a live inventory 2026-12-17.
**Origin:** `https://evision.beds.ac.uk`
**Login used for inventory:** applicant login at `/urd/sits.urd/run/siw_lgn` (Email Address + Password), then My Applications -> Continue Application Form
**Inventory date:** 2026-12-17 (existing test-account draft reached from the portal home; panels walked in full, no section saves)
**Config:** `config/portals/bedfordshire.js` (registered in `popup.js` PORTAL_FILES and `config/allowlist.js` portalOrigins; live Autofill test pending)
**Raw captures:** not in this repository; this document records the inventory by result. No credential values, session tokens or applicant values are recorded here.

## Journey shape

SITS e:Vision, OLAF form (`SIW_YGSL.start_url`, form `#s3-olaf-form`): all
sections are `page-X…` panels in one document, switched by the checklist tabs.
The generic `siw_lgn` login's Applicant tab (email + password) signs in; the
course-page Apply route lands on the same application. Panels: Personal
Details (`X000001`), Contact Details (`X000002`), Qualifications (`X000003`),
Experience (`X000004`), Personal Statement (`X000005`), Residency Details
(`X000006`), Referees (`X000007`), Submission (`X000008`), Agent (`X000009`),
Funding (`X000010`), Research Proposal (`X000014`), Additional Information
(`X000015`), Apprentice Applicants (`X000016`), Non Medical Prescribing
Courses (`X000018`). Every mapped selector is scoped to its panel and the
engine's opt-in `allowedContainers` guard refuses controls outside the nine
allowed panels (PD/CD/QU/EX/PS/RE/RF/FD/AD), so Submission and the other
manual panels stay manual whole even if they reuse a mapped id. The five
panels outside that set (Agent, Research Proposal, Non Medical Prescribing,
Apprentice Applicants, Submission) are manual by exclusion; manual branches
inside the nine allowed panels (Residency history branches, sensitive
Additional Information answers, and similar) are blocked separately by
enumeration and per-panel block-all lines. Qualification blocks 2–10 and
past-employment sections 2–4 sit inside the allowed Qualifications/Experience
panels and are mapped under suffixed keys (multi-record round below); their
sections are `display:none` until the preceding block is completed, so the
suffixed split dates are visible-only like block 1's. Note: the
draft reached from My Applications displayed a January 2027 business course
title on the portal home, although the account was created through the Adult
Nursing MSc course-page route on 2026-12-17; the OLAF section template
inventoried here is the one the signed-in draft served. Course-specific
panels (Research Proposal, Non Medical Prescribing) were inventoried and stay
manual whole, so a course variant carrying different panels should be
re-inventoried before staff rely on it.

## Page-by-page inventory

### Personal Details (`#page-X000001`)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPR_TITL` | Title | select (15) **required** | `title` | Mapped |
| `#IPR_FNM1` | Given Name/Forename 1 | text **required** | `givenName` | Mapped |
| `#IPR_FNM2` | Given Name/Forename 2 | text | `middleName` | Mapped |
| `#IPR_FNM3` | Given Name/Forename 3 | text | — | Manual: no CRM key |
| `#IPR_SURN` | Last Name/Surname/Family Name | text **required** | `familyName` | Mapped |
| `#IPQ_000000123` | Previous Last Name/Surname/Family Name(s) | text | `previousName` | Mapped |
| `#IPR_FUSD` | Preferred Given/Forename | text **required** | `preferredGivenName` | Mapped |
| `#SPLITDATE_D/M/Y_IPR_DOB` | Date of Birth | split selects **required** | `dateOfBirth` | Split date (panel-scoped, visible only) |
| `#IPR_GEND` | Gender | select (5) **required** | `gender` | Mapped |

### Contact Details (`#page-X000002`)

Home Address is the permanent address; Term Time Address (revealed by
`#IPQ_000000017`, mapped to the derived `addCorrespondenceAddress`) is the
present address. After a country is picked in the chosen widget, the UK branch
reveals Postcode (`#IPQ_000000079` + Lookup button) and the non-UK branch
shows Post/Zip Code (`#IPQ_000000391`); both boxes are mapped for
`permanentPostcode` and only the revealed one is fillable. The country selects
are hidden chosen.js widgets the scanner excludes on a mapped portal, so staff
pick the country first and the engine fills after. Each address block is also
under a declared country-agreement gate (Batch B review): the lines and
postcode fill only when the hidden backing select's chosen country resolves
to the copied address country (`permanentCountry` for Home, `countryName`
for Term Time). A different staff-selected country — or no confirmable
country — leaves that block manual, so CRM address parts never land beside
another country's pick. An umbrella CRM country against a constituent staff
pick fills (live-proven 2026-12-17): the constituent resolves inside the umbrella canonical country and staff made the specific pick; only a pick outside the umbrella leaves the block manual. The 253-option country
lists split the UK with no umbrella option, so an umbrella CRM country stays
manual there. There is no city/ county control on either block — lines 1–4 only.

| Control | CRM key | Status |
|---|---|---|
| `#IPR_HAD1`–`#IPR_HAD4` | `permanentAddress` / `permanentAddressLine2` / `Line3` / `Line4` | Mapped (revealed after country pick) |
| `#IPQ_000000391`, `#IPQ_000000079` | `permanentPostcode` | Mapped (revealed branch only); Lookup buttons blocked |
| `#IPR_CODC` | `permanentCountry` | Mapped (hidden chosen select; staff pick first) |
| `#IPR_CAD1`–`#IPR_CAD4` | `location` / `addressLine2` / `Line3` / `Line4` | Mapped (Term Time block) |
| `#IPQ_000000400`, `#IPQ_000000399` | `postcode` | Mapped (revealed branch only) |
| `#IPR_COD2` | `countryName` | Mapped (hidden chosen select) |
| `#IPQ_000000017` | `addCorrespondenceAddress` | Mapped (derived; complete addresses only) |
| `#IPR_HTEL`, `#IPR_HAT3` | `phone` | Mapped |
| `#IPR_HAEM` | `email` | Mapped |
| `#IPR_CAT1` | — | Manual: term-time telephone has no source |

### Residency Details (`#page-X000006`, 300+ controls in DOM, most in hidden branches)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPQ_000000291` | Country of birth (as stated on passport/ID) | hidden chosen select (266) **required** | `countryOfBirth` | Mapped for an explicit CRM birth country only, through strict matching (`strictCountryOptions` + `derivedKeyExclusions`, Batch A default: no nationality fallback). The list carries an exact "United Kingdom" option |
| `#IPQ_000000307` | Country of permanent residence | hidden chosen select (253) **required** | — | Manual/blocked: twin of `#IPR_CODC`, which is the single mapped target (ARU Batch A r4 lesson) |
| `#IPQ_000000308` | Nationality (as stated on passport) | hidden chosen select (244 demonyms) **required** | `nationality` | Mapped (staff pick in widget first; scanner excludes hidden chosen selects) |
| `#IPQ_000000456` | Additional Nationality | hidden chosen select | — | Manual: must not take the first nationality |
| `#IPQ_000000515` | Do you require a visa to study in the UK? | select Yes/No **required** | — | Manual: no approved Bedfordshire derivation (LSBU No-only rule is LSBU-scoped; Batch A default) |
| `#IPQ_000000105` | Passport number | text **required** | `passportNumber` | Mapped only under the valid-passport evidence gate (`passportGateKeys`) |
| `#SPLITDATE_*_IPQ_000000104` | Passport issue date | split selects **required** | `passportIssueDate` | Split date under the same gate |
| `#SPLITDATE_*_IPQ_000000103` | Passport expiry date | split selects **required** | `passportExpiryDate` | Split date under the same gate |
| passport upload | — | file | — | Manual |
| `#IPQ_000000298` | Have you been to the United Kingdom before? | select **required** | — | Manual: previous-UK-study evidence does not prove having been to the UK |
| `#IPQ_000000311` | Are you currently living in the UK? | select (hidden branch) **required** | `applyingFromWithinUk` | Mapped (derived from CRM residence country, Brunel pattern; fills when the branch is revealed) |
| `#IPQ_000000344`, `#IPQ_000000393` | Current UK status; share code | hidden branch | — | Manual: status answers with no CRM key |
| immigration-history entries 1–6 (`#multi-section-IPQ_000000313`) | Visa type/number/dates, departure, reason, cancellation | selects/texts/splits | — | Manual whole: multi-record history the single copied visa record cannot settle |
| previous-study-in-UK blocks (`#multi-section-IPQ_000000541`) | Institution, qualification, NQF level, dates, award | texts/selects/splits | — | Manual whole (same reason) |
| `#IPQ_000000346` | Ever refused a visa to the UK or any other country? | select **required** | `anyVisaRefusal` | Mapped: Yes only from a refusal flag/record, No never written (LSBU derivation reused for this any-country wording) |
| visa-refusal entries (`#multi-section-IPQ_000000592`) | Date/type/country/reason ×3 | selects/textareas | — | Manual whole |
| `#IPQ_000000608` | Ever refused entry at the border? | select **required** | — | Manual: a visa refusal is not a border refusal |
| border-refusal entries (`#multi-section-IPQ_000000609`) | Date/country/reason ×3 | selects/texts | — | Manual whole |
| `#IPQ_000000654`, `#IPQ_000000655` | Identity Document Type / Number | hidden branch | — | Manual: an identity document is not necessarily the passport |

### Qualifications (`#page-X000003`, blocks 1–10 in DOM)

Blocks 1–10 (sections `#section-IPQ_000000214-1`…`-10`) repeat the same seven
data controls plus the month/year split date. Block 1 (table below) keeps the
plain CRM keys; blocks 2–10 take the suffixed record keys (`institutionName2`,
`degree2`, `major2`, `grade2`, `endDate2`, … `…10`) with the same category,
completed and grade answers derived per record by the engine's suffixed
derivations, a per-block `rebuiltBy` pair (`qualificationCategoryN` →
`gradeCategoryN`), suffixed `revealingKeys`, and a per-block `recordGroups`
guard (institution/subject/degree/grade/end-date; a disagreeing existing
value leaves that block manual whole, Manchester row-2 pattern). Subject is a
free-text box here (no subject category list). Block control ids (trailing
digits after `#IPQ_000000`; verified live 2026-12-18, sections 2–10 hidden at
rest): qualification select 154/156–163/155, qualification name
164/166–173/165, subject 174/176–183/175, institution 219/221–228/220,
completed 134/136–143/135, grade select 194/196–203/195, grade text
204/206–213/205, split end date 144/146–153/145 (block 10 wraps to block 1 + 1
throughout). Two limits stay manual by reason: the CRM reader currently emits
records 2–5 only, so blocks 6–10 have no source record yet and stay blank
until the reader widens; and block 10's two-digit suffix is outside the
engine's single-digit suffixed derivations, so its category/completed/grade-
category answers are not derived (staff pick them; direct suffixed fields
still map). The English-test branch below sits outside the ten blocks and
keeps its single plain test record.

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPQ_000000154` | Select Qualification | select (55) **required** | `qualificationCategory` | Category answer: clear master/bachelor degree texts and explicit A-level wording only (incl. "Advanced Level"); otherwise Other, revealing `#IPQ_000000164` → `degree` |
| `#IPQ_000000174` | Subject | text **required** | `major` | Mapped |
| `#IPQ_000000219` | School/College/University/Organisation | text **required** | `institutionName` | Mapped |
| `#IPQ_000000134` | Completed? | select Yes/No **required** | `qualificationCompleted` | Yes only when the CRM end date is definitely past |
| `#IPQ_000000194` / `#IPQ_000000204` | Select Grade / Grade | select (Other only) / text (hidden branch) | `gradeCategory` / `grade` | Falls back to Other, revealing the grade box |
| `#SPLITDATE_M/Y_IPQ_000000144` | Date completed/Expected completion | split selects (month/year) | `endDate` (`endDate2`–`endDate10` in blocks 2–10) | Split date (visible-only per block; no `graduationYear` spec, Batch A review) |
| `#IPQ_000000458` | Exemption from units/stage? | select **required** | — | Manual: no CRM key |
| `#IPQ_000000460`, `#IPQ_000000462`, `#IPQ_000000407`, `#IPQ_000000408` | English qualification held / Level 2 branches | selects/text (hidden branch) | — | Manual: no approved derivation for these wordings |
| `#IPQ_000000465` | English test in the past 2 years? | select **required** | — | Manual: a CRM test name does not settle the two-year window |
| `#IPQ_000000466` | Select the English test completed | select (5: IELTS, NECO, Pearson…, TOEFL…, UoB TELA) (hidden branch) | `englishTestType` | Leading-token rules only (IELTS/Pearson/TOEFL/TELA); fills after staff answer the preceding question |
| `#SPLITDATE_*_IPQ_000000467` / `…474` / `…480` / `…486` | IELTS / Pearson / UoB / TOEFL test dates | split selects (hidden branches) | `testDate` | Split dates, each gated by `testBodyGate` on the selected test type |
| IELTS scores `#IPQ_000000468`–`…472` (Listening/Writing/Reading/Speaking/Total) | IELTS component/total scores | selects (14: Please Select, B2, 9.0–3.5) | `listeningScore`/`writingScore`/`readingScore`/`speakingScore`/`overallScore` | Mapped (2026-12-18): exact-only selects under `testBodyGate`, with a per-branch `recordGroups` guard against mixing sittings |
| Pearson scores `#IPQ_000000475`–`…479` | Pearson component/total scores | selects (100-point list rebuilt on reveal) | same keys | Mapped (2026-12-18), same gate/guard: only a CRM score naming a list option exactly fills |
| UoB TELA scores `#IPQ_000000481`–`…485` | UoB English Language component/total scores | selects (13 bands, no B2) | same keys | Mapped (2026-12-18), same gate/guard; the TELA category rule takes a leading `TELA`/`University of Bedfordshire English` CRM test name |
| TOEFL scores `#IPQ_000000487`–`…491` | TOEFL component/total scores | selects (100-point list rebuilt on reveal) | same keys | Mapped (2026-12-18), same gate/guard |
| NECO branch | — | none | — | No score/date controls exist for NECO (live-verified 2026-12-18); nothing to map |

### Experience (`#page-X000004`, current role in section 1, past roles in sections 2–4)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPQ_000000020` | Employer name and address | textarea | `cvCurrentEmployer` | Mapped |
| `#IPQ_000000023` | Job title and main duties | textarea | `cvCurrentJobTitle` | Mapped |
| `#SPLITDATE_*_IPQ_000000019` | Date of appointment | split selects | `cvWorkStartDate` | Split date |
| `#SPLITDATE_*_IPQ_000000021` | End date | split selects | `cvWorkEndDate` | Split date |
| `#IPQ_000000024` | Full time / Part time | select | — | Manual: no CRM key |
| `#IPQ_000000302` | Considered on work-experience basis? | select **required** | — | Manual: no CRM key |
| sections 2–4 (`#section-IPQ_000000036-2`…`-4`) | past roles | textareas/split selects | `cvCurrentEmployer2`–`4`, `cvCurrentJobTitle2`–`4`, `cvWorkStartDate2`–`4`, `cvWorkEndDate2`–`4` | Mapped (2026-12-18 multi-record round): section 2 employer `#IPQ_000000110`/job `#IPQ_000000116`/start `…107`/end `…113`, section 3 `111`/`117`/`108`/`114`, section 4 `112`/`118`/`109`/`115`; Full/Part-time selects (`119`/`120`/`121`) stay manual (no CRM key) |

Block 1 and each past-role section carry a `recordGroups` guard
(Bradford/Keele pattern): a disagreeing existing value leaves employer, job
title and both split work dates manual whole for that section. A fifth work
record has no portal section and stays manual (no source block).

### Personal Statement (`#page-X000005`)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPQ_000000125` | Personal statement to upload? | select **required** | — | Manual (staff first; blocked) |
| `#IPQ_000000124` | Type your personal statement in the box | textarea (hidden until answered No) | `personalStatement` | Mapped; fills on a further pass after staff answer. Dormant in the normal Copy flow (both readers leave it absent, Bradford note) |
| statement upload | — | file | — | Manual |

### Referees (`#page-X000007`)

Only the referee email has a single CRM source. Type (`#IPQ_000000267`), referee
Title (`#IPQ_000000266`), split Forename/Family Name (`#IPQ_000000261`/`…265` —
the CRM holds one full-name value, never split here), Position/Relationship
(`#IPQ_000000264`), Institution/Company (`#IPQ_000000262`) and the
contact-permission checkbox (`#IPQ_000000388`) stay manual. `#IPQ_0000001RE`
(Email address) maps to `referenceEmail`.

### Funding (`#page-X000010`)

`#IPQ_000000283` "Who is expected to pay your fees?" (12 options incl. "Private
finance") maps `funding` for self-funded CRM values only (`valueMaps` →
"Private finance", exact-only). Specify box, previous Student Finance answers
and the studentship branch stay manual.

### Additional Information (`#page-X000015`)

Only `#IPQ_000000623` Ethnicity (22) maps (`ethnicity`). Disability and its
checkbox list, estranged/carer/parent/armed-forces/free-school-meals/care
questions, previous-student and employed-by-Bedfordshire branches, convictions
and partner-institute answers stay manual (blocked whole by enumeration plus
the panel block-all).

### Agent, Research Proposal, Non Medical Prescribing, Apprentice Applicants, Submission — manual whole

Outside `allowedContainers` and blocked whole by panel id (plus enumerated ids
for Agent/Research). Agent holds the applying-via-agent answer, a 159-option
registered-agent picker and agent name/city/email boxes — no CRM key settles
the picker choice, so nothing is mapped. Submission holds the
who-is-completing-this-form select and declaration checkboxes. Non Medical
Prescribing holds NMC/HCPC registration and placement confirmations.

## Split dates

| CRM key | Controls |
|---|---|
| `dateOfBirth` | `#SPLITDATE_*_IPR_DOB` (Personal panel-scoped, visible only) |
| `passportIssueDate` | `#SPLITDATE_*_IPQ_000000104` (valid-passport gate) |
| `passportExpiryDate` | `#SPLITDATE_*_IPQ_000000103` (valid-passport gate) |
| `endDate` | `#SPLITDATE_M/Y_IPQ_000000144` (block 1 visible only; whole-group conflict guard opt-in on this portal) |
| `endDate2`–`endDate10` | `#SPLITDATE_M/Y_IPQ_000000146`–`…153` / `…145` (blocks 2–10, visible only, same conflict guard) |
| `testDate` | `#SPLITDATE_*_IPQ_000000467` / `…474` / `…480` / `…486` (visible branch only, `testBodyGate`) |
| `cvWorkStartDate` | `#SPLITDATE_*_IPQ_000000019` |
| `cvWorkEndDate` | `#SPLITDATE_*_IPQ_000000021` |
| `cvWorkStartDate2`–`4` / `cvWorkEndDate2`–`4` | `#SPLITDATE_*_IPQ_000000107`/`…113`, `…108`/`…114`, `…109`/`…115` (past-role sections 2–4, visible only) |

No `graduationYear` spec (Batch A review). Split-date fill bypasses
`blockedControls` by design (Bradford pattern), so every split selector is
panel-scoped and visible-only.

## Explicitly not auto-filled

| Control | Reason |
|---|---|
| Third given name | No CRM key |
| Chosen search/filter boxes (all panels) | Widgets, not data boxes |
| Term-time telephone | No separate CRM source |
| `#IPQ_000000307` permanent-residence twin | Single mapped target is `#IPR_CODC` (Batch A r4) |
| Additional nationality | Must not take the first nationality |
| Visa-required answer | No approved Bedfordshire derivation (LSBU rule is LSBU-scoped) |
| Been-to-UK answer, immigration-history entries, previous-study blocks, visa/border refusal entry blocks, identity documents | Multi-record branches the single copied record cannot settle |
| Umbrella "United Kingdom" on `#IPR_CODC`/`#IPR_COD2` | 253-option lists split the UK with no umbrella option |
| Address lines/postcode beside a staff-picked different country | Country-agreement gates: each block fills only when its backing country select names the copied address country (Batch B review) |
| Birth country from nationality | No nationality fallback for Bedfordshire (Batch A default) |
| Qualification blocks 6–10 (in practice) | Mapped under suffixed keys, but the CRM reader emits records 2–5 only — no source record exists for blocks 6–10 yet; block 10's derived category/completed answers also stay manual (two-digit suffix outside the engine's suffixed derivations) |
| Past roles 2–4 Full/Part-time selects; a fifth work record | No CRM key / no fifth portal section |
| Per-block hidden metadata inputs in qualification blocks 2–10 | Portal bookkeeping controls, blocked by the panel input block-all; never record data |
| Majority/Level-2 branches, past-two-years answer | No approved derivation for these wordings (see Qualifications); the per-exam score selects are mapped under the exam gate above |
| Referee type/title/split name/position/institution, contact consent | No single CRM source (email only) |
| Disability and Additional Information sensitive answers | Sensitive/contextual declarations |
| Agent picker and boxes, Research Proposal, Non Medical Prescribing, Apprentice, Submission | Course/application choices and declarations with no CRM key; panels outside `allowedContainers` |
| File uploads, Save/Continue/Submit buttons | Draft-only policy. Upload inventory (2026-12-18): 29 plupload file widgets with unstable generated ids, all under "Upload New File" headings — Residency ×20 (passport plus immigration/visa-history entries), Qualifications ×4, Experience ×2, Personal Statement ×1, Referees ×1, Research Proposal ×1. All stay `input[type=file]`-blocked for staff Attach; the popup pairs CRM/Campora document groups (passport, education, english test, visa history/refusal, reference, work history, CV, additional) by panel label/context |

## Tests and live checks

- **Multi-record live inventory (2026-12-18, sams-inventory profile):**
  signed in again (applicant login) and inventoried the Qualifications and
  Experience sections in the DOM (ids/labels/display only; **no value was
  set on this form this round** — fills were skipped per the autosave-on-change
  brief, and no Save/Continue was clicked). Blocks 2–10 and past-role sections
  2–4 are present in the DOM with the ids recorded above, all
  `display:none` at rest until the preceding block completes; the English
  branch sits outside the ten blocks. Direct-code DOM probe against the
  updated config: all 198 mapped selectors (overrides + split parts, block 1
  included) match exactly one element live, all 147 blocked selectors parse,
  and the panel block-all lines do not match any mapped suffixed control
  (they still catch the Full/Part-time selects, split selects and per-block
  hidden inputs). Upload inventory re-counted and **unchanged**: 29 file
  inputs in total (Residency ×20, Qualifications ×4, Experience ×2, Personal
  Statement ×1, Referees ×1, Research Proposal ×1) — no upload was attached.
  Popup-button verification of the suffixed fills is pending `/build`
  (operator); `node --check` passes on the config.
- **Live walk (2026-12-18):** signed in (applicant login) and re-walked the
  existing draft without saving (in-session changes discarded by reload).
  All fourteen panels inventoried (583 non-hidden controls in the DOM,
  counts/ids only). English reveal chain walked live: answering the
  past-two-years question, then each test type in `#IPQ_000000466`, revealed
  only that branch — IELTS scores with 14 band options, Pearson and TOEFL
  scores rebuilt to 100-point lists, TELA with 13 band options, NECO with no
  score branch. One overall-score select per variant was set natively
  in-session and stuck (direct-code only, no save), proving the selects are
  extension-settable; the mapping above was then added (exact-only +
  `testBodyGate` + per-branch `recordGroups`). Country selects re-confirmed
  hidden (`display:none`) behind the chosen widget, so the staff-pick-first
  flow and country-agreement gates stand; `personalStatement` remains
  dormant (no reader supplies it). The five manual panels were re-confirmed
  field by field: Agent (applying-via-agent + 159-option picker + agent
  name/city/email), Research Proposal (title/abstract/discussed-with),
  Non Medical Prescribing (NMC/HCPC PIN, register years, DBS, placement and
  supervisor confirmations), Apprentice (employer-agreement checkbox),
  Submission (who-is-completing select + declarations) — none has a CRM
  source that settles it. Popup-button verification pending `/build`.
- **Live inventory (2026-12-17):** sign-in via the applicant login, existing
  test-account draft opened from My Applications, all fourteen panels
  inventoried (ids/counts/labels only). No section saves were made; the
  in-session country pick on Contact Details (to reveal the address block) was
  discarded by navigation, not saved.
- **Pre-existing values note:** the draft already held registration values
  (names, date of birth, phones, a passport number and issue date), so several
  split groups are prefilled at rest — hence the opt-in
  `splitDateConflictGuard` on this portal. (Resolved 2026-12-18: the score
  selects do populate per branch after a test-type pick — see the live walk
  above — and are now mapped under the exam gate.)
- **Not done:** a live Copy/Autofill run with the built extension through the
  real popup button (parent rebuild + retest pending). Post-build checks: the
  chosen-widget country picks (staff-first flow), the revealed address-branch
  fills, passport-gate positive/negative cases, the English test-date gate
  after staff answer the preceding questions, and the multi-record fills —
  block 2 revealing after block 1 completes (its suffixed category/grade/
  completed answers and split end date), a past-role section 2 fill, and a
  disagreeing pre-filled block 2 staying manual whole under its recordGroup.
- **Batch B retest cases (parent, after rebuild):** country-agreement gates —
  staff pick matching the CRM country (Home and Term Time each fill), staff
  pick a different country (that block's lines/postcode stay blank, the other
  block unaffected), umbrella CRM country with a constituent staff pick
  (block fills — constituent inside umbrella, live-proven). Confirm no other portal's address fills changed
  (gates are Bedfordshire-only).
