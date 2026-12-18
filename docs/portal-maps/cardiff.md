# Cardiff University portal field map

Mapping update: 2026-12-18 round 2 (multi-record: qualification blocks 2-5 mapped with suffixed CRM keys, per-block recordGroups and the same grade/award gates as block 1; English/Visa re-checked unreachable without Continue). Earlier 2026-12-18 (supervised follow-up: Continue walk on the designated test draft, Professional-bodies step inventoried live, Professional gate and gender Other mapped; English/Visa steps absent from this draft). Earlier 2026-12-18 full-coverage recheck mapped the block-1 grade gate. First full map from a live inventory (2026-12-17).
**Origin:** `https://sims.cf.ac.uk`
**Login used for inventory:** course-coded route (Advanced Computer Science (MSc) course page Apply form) -> Start Application -> Your Details (test email + date of birth identification, no password)
**Inventory date:** 2026-12-17 (existing test-account draft for MSc Advanced Computer Science, September 2027; every menu section walked, section saves only as needed to advance, no submit)
**Config:** `config/portals/cardiff.js` (registered in `popup.js` PORTAL_FILES and `config/allowlist.js` portalOrigins; live Autofill test pending)
**Raw captures:** not in this repository. No credential values, session tokens or applicant values are recorded here.

## Journey shape

SITS IPP wizard (`siw_ipp_cgi.start`, form `#app_form`), reached only through
a course-coded link: the plain `SIW_IPP_LGN` deep link answers a System Message
error page (verified live, matching the tracker note). The working route is
the course page Apply form (`siw_ipp_lgn.login?process=siw_ipp_app` with public
course and option codes) -> "Start Application" -> **Your Details**
(identification screen: email, title, names, date-of-birth text box — no
password step; submitting details that match the existing test account lands
on the application menu, `SIW_IPP_USR.start_url`). That screen is the sign-in
method: there is no credential form, so no `CARDIFF_*` credentials exist or are
needed. The extension does **not** map the login/Your Details screens. The
Your Details screen is held manual whole by a `blockedWhenPresent` guard on
its IPU_DOB box (nothing on that document fills; no identification
form/container selector is recorded in source, so none is invented), plus
exact and `IPU_` family blocks — it fills application sections, it does not
identify/sign in.

Menu sections (each Edit opens a step wizard; Continue saves the step):
Personal Information (steps: Name, Date of Birth, Educational Advisor/Agent,
Address, Residence, Nationality, Passport), Qualifications (5 blocks on one
page), Professional experience (its wizard continues into a Professional
bodies step — not a separate menu section), Personal statement, Personal
Information and Marketing (demographics, then marketing steps). When a
section is complete its menu button becomes Review, which simply re-opens
the wizard at the first step. No funding or referee section exists in this
wizard. English-test and visa sections were absent from the inventoried
draft, but a live retest draft served them (Batch B review): heuristic
fills landed there wrongly (`degree`/`overallScore`/`testDate` on the
English step, `institutionName` on the visa step), so both stay blocked
manual staff-complete whole by family prefix (see below).

**Supervised Continue walk (2026-12-18 follow-up):** under a supervised
exception limited to the designated test draft and stored test persona,
Continue was pressed to complete Personal Information (Name → Passport),
Professional experience + its Professional bodies step, and Marketing
(demographics → source → social → feedback), re-inventorying every control
live (see Tests below). The English and Visa steps still did not appear:
not on the menu, not in any walked wizard sequence, and not in the
Qualifications page DOM. Completing Qualifications itself remains blocked
without inventing data (Continue requires at least one qualification's
required fields; the stored test persona holds no qualification record,
and the professional-experience-only checkbox path was tried in-session
and restored unticked), so any English/Visa step that sits behind a
completed Qualifications section stays UNREACHABLE on this draft. The
Personal statement step likewise cannot complete on stored persona data
alone (empty statement fails validation; no statement text is stored).
The final overall Review/Submit page was **not**
reached (Qualifications/Professional/Statement sections incomplete in the test
draft, and submission is out of scope regardless); submit-type controls are
blocked generically.

## Page-by-page inventory

### Personal Information — Name step

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPR_TITL` | Title | select (29) | `title` | Mapped |
| `#IPR_FNM1` / `#IPR_FNM2` / `#IPR_FNM3` | Forename/Given name 1/2/3 | text | `givenName` / `middleName` / — | Mapped / Mapped / Manual: no CRM key for the third |
| `#IPR_SURN` | Last name / Family name | text **required** | `familyName` | Mapped |
| `#IPQ_APPPRVS` | Previous surname / Maiden name | text | `previousName` | Mapped |
| `#IPR_FUSD` | Known as | text **required** | `preferredGivenName` | Mapped |

### Personal Information — Date of Birth step

`#IPQ_DOBDD` / `#IPQ_DOBMM` / `#IPQ_DOBYY` split selects (day/month/year,
prefilled from registration) → `dateOfBirth` split date, visible only.

### Personal Information — Educational Advisor / Agent step (manual whole)

Applying-with-advisor radios (`IPQ_APPAG1`), registered-advisor select
(`#IPQ_APPAG2`, hidden until Yes), authorise-someone radios (`IPQ_BEHALF`) and
authorised-person name/relationship/email boxes (`#IPQ_APNAME`, `#IPQ_APRELN`,
`#IPQ_APEMAD`) — no CRM source settles the registered-advisor picker or the
authorisation answers. All blocked. (Walked by answering No in-session;
no save of consequence.)

### Personal Information — Address step

Home Address is the permanent address; the correspondence question reveals the
present-address block. Home has five plain lines (no city/county/country
controls — country is asked on the Residence step).

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPR_HAD1`–`#IPR_HAD4` | Address line 1–4 (1, 2 required) | text | `permanentAddress` / `Line2` / `Line3` / `Line4` | Mapped |
| `#IPR_HAD5` | Address line 5 | text | — | Manual: no CRM key for a fifth line (Brunel pattern) |
| `#IPR_HAPC` | Postcode | text | `permanentPostcode` | Mapped |
| `#IPR_HAT3` | Phone number | text **required** | `phone` | Mapped |
| `#IPR_HAEM` | Personal Email | text **required** | `email` | Mapped |
| `input[name='IPQ_CONTAD']` | Separate correspondence address? | radios N/Y | `addCorrespondenceAddress` | Mapped (derived: complete equal addresses → No, demonstrably different → Yes; revealing rescans) |
| `#IPQ_APPCAD1`–`#IPQ_APPCAD4` | Correspondence lines 1–4 | text (hidden until Yes) | `location` / `addressLine2` / `Line3` / `Line4` | Mapped |
| `#IPQ_APPCAD5` | Correspondence line 5 | text | — | Manual (as HAD5) |
| `#IPQ_APPCADPC` | Correspondence Postcode | text | `postcode` | Mapped |

No city/county/country controls exist on either address block in this wizard.

### Personal Information — Residence step

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPQ_APPCOD` | Country of permanent residence | select (253) **required** | `permanentCountry` | Mapped through strict matching. The list has no umbrella "United Kingdom" option (England present), so an umbrella CRM value stays blank for staff to pick (live-proven, Batch B); an exact constituent value (England/Scotland/Wales) fills its option |
| `input[name='IPQ_LIVEBIR']` | Lived here since birth? | radios **required** | — | Manual: birth country equalling residence country does not prove residence since birth |
| `#IPQ_BIRMM` / `#IPQ_BIRYY` | When did you move here? | split selects (hidden until No) | — | Manual: no CRM key |
| `#IPQ_APPCOB` | Where were you born? | select (269, hidden until the since-birth answer) | `countryOfBirth` | Mapped for an explicit CRM birth country only, strict matching (`derivedKeyExclusions`, Batch A default). The list's only UK wording is the qualified "United Kingdom (more specific country not known)", which is NOT auto-filled for umbrella or explicit-UK values (live-proven blank, Batch B; staff pick); other exact countries fill normally |

### Personal Information — Nationality step

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPQ_APPNAT` | Nationality as on passport | canonical country select (229) **required** | `nationality` | Mapped through strict matching (exact umbrella "United Kingdom" option present) |
| `#IPQ_APPNAT2` | Dual nationality | select (229) | — | Manual: must not take the first nationality |

### Personal Information — Passport step

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#IPQ_PPT_CODE` | Passport/National Identity Card number | text | `passportNumber` | Mapped only under the valid-passport evidence gate (`passportGateKeys`) |
| `#IPQ_PASSSDD`/`MM`/`YY` | Passport start date | split selects | `passportIssueDate` | Split date under the same gate |
| `#IPQ_PASSEDD`/`MM`/`YY` | Passport end date | split selects | `passportExpiryDate` | Split date under the same gate |
| passport upload | scan of photo page | file | — | Manual |

There is no passport country-of-issue control in this wizard. Continue from
this step returns to the application menu with Personal Information complete.

### Qualifications (one page, blocks 1–5; all five mapped, blocks 2–5 suffixed since round 2)

Each block: awarded? radios, bachelor's-degree? radios, Title of qualification,
Institution or Awarding Body, Country of study select, Grade achieved,
Expected Date of award (month/year), certificate upload. Blocks sit hidden in
the DOM until their "Add Qualification" button is pressed; buttons are blocked
(engine never clicks — staff add the block, then a further Autofill pass fills
it). `#IPQ_NOQUAL` ("applying solely on professional experience") is manual.

| Control (block 1) | Type | CRM key | Status |
|---|---|---|---|
| `#IPQ_SQE_APPAQU1` awarded? radios (`A` awarded / `P` pending, live-verified labels 2026-12-18; a hidden empty-value radio also sits in the group) | radios **required** | — | Manual: staff classification (blocked) |
| `#IPQ_SQE_DEG1` bachelor's? radios (`Y`/`N`, in DOM but not visible on this draft's awarded branch) | radios **required** | — | Manual: the degree text does not settle the portal's bachelor classification for staff (blocked) |
| `#IPQ_SQE_NAME1` Title of qualification | text **required** | `qualificationTitle` | Mapped (derived level-in-subject, Brunel pattern) |
| `#IPQ_SQE_AWDB1` Institution or Awarding Body | text **required** | `institutionName` | Mapped |
| `#IPQ_SQE_CTRY1` Country of study | select (229) **required** | — | Manual: no CRM study-country source in the copied profile; never the residence country (Bangor pattern) |
| `#IPQ_SQE_CLASS1` Grade achieved | text **required** | `grade` | Mapped (2026-12-18) under the `obtainedQualification` control gate: fills only when the CRM end date is definitely past, so a pending record's grade never lands on the shared grid; pending fills no grade (the Cardiff Metropolitan pending grid has no grade control); also requires the awarded (A) radio checked (Codex fix 2026-12-18). Also in the block-1 `recordGroups` guard |
| `#IPQ_DOA1MM`/`YY` Expected Date of award | split selects **required** | `qualificationAwardDate` | Mapped (2026-12-18 parent integration; Codex rounds 2–3): `qualificationAwardDate` split spec with engine `branchGate: "obtainedQualification"` + awarded-radio `requiresChecked` — fills month/year from the derived award date (CRM end date, blank when a passing year is held) only while the end date is definitely past and staff selected awarded (A); selects stay generic-blocked as split targets. Live popup verification pending `/build` |
| blocks 2–5 (…2/…3/…4/…5 ids: `#IPQ_SQE_NAME2`..`5`, `#IPQ_SQE_AWDB2`..`5`, `#IPQ_SQE_CLASS2`..`5`, `#IPQ_DOA2MM/YY`..`5`, radios `IPQ_SQE_APPAQU2`..`5`/`IPQ_SQE_DEG2`..`5`, `#IPQ_SQE_CTRY2`..`5`) | all of the above, suffixed | `qualificationTitle2`..`5` / `institutionName2`..`5` / `grade2`..`5` / `qualificationAwardDate2`..`5` | Mapped (round 2, 2026-12-18): title and institution fill on either branch; grade and award date under the same per-block gates as block 1 (`obtainedQualification` condition plus that block's awarded-radio `requiresChecked` on `IPQ_SQE_APPAQU<n>` = A); per-block suffixed `recordGroups` guard each block whole (a disagreeing existing title/institution/grade/award in block n keeps block n manual). Awarded/bachelor radios and country of study stay blocked per block (staff classifications / no CRM study-country source, as block 1). Engine note: the gate condition still evaluates the plain `endDate` for every block — see ENGINE-BLOCKER below. Popup stepper suppression applies (suffixed mappings exist), so block 1 is never re-aimed at a later record beside simultaneous fills |
| uploads (one per block, in DOM) | files (generic "File uploader / Browse / Upload" widget, `accept` empty) | — | Manual, inventory only (re-verified live 2026-12-18) |

One grid serves both awarded and pending branches (the radios classify, the
fields are the same), so the Cardiff Metropolitan two-grid routing does not
transfer directly. Title and institution fill on either branch under a
`recordGroups` guard (a disagreeing existing title/institution/grade leaves
them manual). Grade fills only under the `obtainedQualification` control gate plus the
awarded-radio check (2026-12-18, Codex review fix): the copied end date must
be definitely past AND staff must have selected awarded (A) — the branch
evidence Batch B lacked — a future/pending end date fills no grade on either
branch, matching the pending grid having no grade at Cardiff Metropolitan.
The award date fills month/year under the same obtained gate via the
branchGate split spec (parent integration 2026-12-18; Codex review then
added the awarded-radio check). The awarded/bachelor radios stay staff
answers: grade and award date also require the awarded (A) radio checked
(`requiresChecked`, Codex review fix 2026-12-18), so a staff branch choice
that disagrees with a definitely-past end date leaves both blank rather
than wrong. Live-verified 2026-12-18 (direct-code probe with the real
engine on the revealed block-1 grid, sentinel values never saved): a
definitely-past end date fills the grade (and title/institution beside
it); a future end date and a missing end date each fill no grade. The engine branchGate/requiresChecked split gates landed with the parent
integration above; live popup confirmation still pending `/build`.

### Professional experience (gate radio + current-role fields)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `input[name='IPQ_PROEYN']` | Add latest professional experience? (`Y` Yes / `N` No, live-verified 2026-12-18) | radios **required** | `hasWorkExperience` | Mapped under `valueMaps` (Yes→Y, No→N): the CRM reader sets the flag from its checked flag radio, which settles the gate, and `revealingKeys` rescans so the revealed role fields fill in the same pass (direct-code probe-verified 2026-12-18: Yes+record fills gate/employer/title/split dates together; No fills the gate only; absent flag leaves the gate untouched). The Campora reader filters `hasWorkExperience` out, so Campora fills leave the gate for staff to answer first |
| `#IPQ_SQE_PEPOS1` | Role title | text (hidden until Yes) | `cvCurrentJobTitle` | Mapped |
| `#IPQ_SQE_PENAT1` | Nature of work | text | — | Manual: no duties key in either reader (CRM work table is Company/Designation/Duration only; Campora output keys likewise) |
| `#IPQ_SQE_PEEMP1` | Employer Name | text | `cvCurrentEmployer` | Mapped |
| `#IPQ_PEBMM`/`YY` | Start Date | split selects | `cvWorkStartDate` | Split date |
| `#IPQ_PEEMM`/`YY` | End Date | split selects | `cvWorkEndDate` | Split date |
| CV upload | file | — | Manual |

`recordGroups` guard on employer/title/both dates (Bradford pattern).

### Personal statement

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `input[name='IPQ_STTYPE']` | Submit by upload or text editor? | radios **required** | — | Manual: staff answer first (blocked) |
| `#IPQ_APPPS` | Personal statement text | textarea max 3000 (hidden until text mode) | `personalStatement` | Mapped; fills on a further pass. Dormant in the normal Copy flow (both readers leave it absent) |
| statement upload | file | — | Manual |

### Professional bodies step (live-inventoried 2026-12-18; manual whole)

Reached by Continuing from Professional experience (it is that wizard's
next step, not a menu section). Gate radios `IPQ_PROFYN` (`Y` "Yes, I am a
member" / `N` "No, I am not a member", heading asks about membership of a
body relevant to the application, e.g. GMC/ACCA/CIMA/BCS/BPS); Yes reveals:

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `input[name='IPQ_PROFYN']` | Membership gate | radios **required** | — | Manual: no CRM/Campora source for professional-body membership (NO-SOURCE; blocked by the `IPQ_PROF*` prefix) |
| `#IPQ_SQE_PBNAM1` | Name of professional body | text (hidden until Yes) | — | Manual: no source |
| `#IPQ_SQE_PBREG1` | Membership number | text (hidden until Yes) | — | Manual: no source |
| `#IPQ_SQE_PBLEV1` | Level of membership | text (hidden until Yes) | — | Manual: no source |
| `#IPQ_PBBMM`/`#IPQ_PBBYY` | Joining date | split selects (month/year) | — | Manual: no source |
| `#IPQ_PBEMM`/`#IPQ_PBEYY` | Expiry Date (if applicable) | split selects (month/year) | — | Manual: no source |
| file upload (generic File uploader widget, `accept` empty) | — | file | — | Manual, inventory only |

The body fields were not covered by the earlier `IPQ_PROF*` prefixes (their
ids start `IPQ_SQE_PB*`/`IPQ_PBB*`/`IPQ_PBE*`), so they are now enumerated
in `blockedControls` exactly. Nothing on this step maps.

### English language and Visa steps (Batch B variant; UNREACHABLE on this draft)

Absent from the inventoried draft, these sections exist in the live retest
variant and took heuristic fills wrongly (English step: `degree` →
`IPQ_SQE_PEND2`, `overallScore` → `IPQ_SQE_APELOST1`, `testDate` →
`IPQ_IELTSNOA`; visa step: `institutionName` → `IPQ_APPVISAA`). All stay
blocked manual staff-complete whole by control-family prefixes
(`IPQ_IELTS*`, `IPQ_SQE_PEND*`, `IPQ_SQE_APELOST*`, `IPQ_APPVISA*`, by id
and name; verified against the mapped selectors — no mapped control
shares them). The supervised Continue walk (2026-12-18) reached the
Personal steps, Qualifications page, Professional experience + bodies,
Personal statement and every Marketing step on the designated test draft:
no English or Visa step or control (`IPQ_IELTS*`, `IPQ_SQE_PEND*`,
`IPQ_SQE_APELOST*`, `IPQ_APPVISA*` — zero matches in the walked DOMs)
appeared anywhere. They remain UNREACHABLE-BLOCKER on this draft (any
route behind a completed Qualifications section cannot be walked without
qualification data the stored test persona does not hold); mapping them
needs a draft variant that actually serves them.

### Personal Information and Marketing (demographics + marketing steps)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `input[name='IPR_GEND']` | Gender | radios M/F/O/N **required** | `gender` | Mapped by exact declared codes only (`valueMaps`: Male→M, Female→F, M→M, F→F, Other→O; Bangor/LSBU pattern). All four labels live-verified 2026-12-18 (M Male, F Female, O Other, N Prefer not to say) and Other→O probe-verified with the real engine. N stays manual (no reader value evidenced to mean "Prefer not to say" certainly): probe-verified that Non-binary and Prefer-not-to-say CRM values fill no radio |
| `#IPQ_APPDSB` | Disability / long-term condition | select (13) **required** | — | Manual: sensitive disclosure (blocked) |
| `#IPQ_APPETH` | Ethnic origin | select (17) **required** | `ethnicity` | Mapped |
| `input[name='IPQ_VET']` | Serving/veteran of UK armed forces? (`Y` veteran / `N` currently serving / `X` never served / `P` prefer not to say, live-verified labels 2026-12-18) | radios | — | Manual: no CRM key |
| `input[name='IPQ_HEAR']` | How did you hear about the University? (`R` Recommendation / `O` Open day / `G` Google / `N` Newspaper / `A` Advertisment / `F` Recruitment fair / `S` Social media / `Z` From an agent / `T` Other, live-verified 2026-12-18) | radios **required** | — | Manual: heard-about source stays manual (Chester pattern). The CRM `channel` measures lead source in its own vocabulary (Digital Marketing, Facebook, …) and Campora does not supply it for fill — semantics differ, never derived |
| `input[id^='IPQ_SOC']` | Social channels used most (12 checkboxes `IPQ_SOCFAC/SOCTWI/SOCTIK/SOCYOU/SOCSNA/SOCLIN/SOCPIN/SOCINS/SOCWHA/SOCSIN/SOCWEC/SOCOTH`, each value `Y`, live-verified 2026-12-18) | checkboxes | — | Manual (blocked by prefix; the engine never fills checkboxes) |
| `#IPQ_WECHATID` | WeChat ID (optional) | text | — | Manual: no CRM key |
| `input[name='IPQ_ERATE']` (`V` Very good / `G` Good / `A` Adequate / `P` Poor / `R` Very poor), `#IPQ_IMP` (textarea, max 1000) | Application-experience rating + improvement text | radios/textarea | — | Manual: feedback, not application data |

Walked in-session with test answers only where the wizard required them to
advance (gender/ethnicity/disability selects); no marketing answers were
submitted as applicant data beyond advancing the test draft. No-source
confirmations (2026-12-18, against CRM-LEAD-PROFILE/CAMPORA key lists):
disability, veteran status, heard-about source, social channels (incl.
WeChat ID — neither CRM nor Campora readers produce a WeChat/app channel
value) and experience feedback have no source anywhere, so they stay manual
under the full-coverage rule. The same applies to lived-since-birth/move
dates (birth/residence countries measure something else) and dual
nationality (CRM holds one nationality; the first must never fill the dual
box).

## Split dates

| CRM key | Controls |
|---|---|
| `dateOfBirth` | `#IPQ_DOBDD`/`MM`/`YY` (visible only) |
| `passportIssueDate` | `#IPQ_PASSSDD`/`MM`/`YY` (valid-passport gate) |
| `passportExpiryDate` | `#IPQ_PASSEDD`/`MM`/`YY` (valid-passport gate) |
| `cvWorkStartDate` | `#IPQ_PEBMM`/`YY` |
| `cvWorkEndDate` | `#IPQ_PEEMM`/`YY` |

The `#IPQ_DOA1MM`/`YY` award-date split spec exists (table above), mirrored for blocks 2–5 as `qualificationAwardDate2`..`5` specs on `#IPQ_DOA2MM/YY`..`5` with the same `branchGate` + per-block awarded-radio `requiresChecked`:
branch-gated on the derived `qualificationAwardDate` plus the awarded (A)
radio; the grade beside them fills under the same two gates. The block-1
`recordGroups` guard already reads the award-date selects, so a conflicting
existing award date keeps the whole block manual. Cardiff declares the opt-in
`splitDateConflictGuard` (Batch B): split defaults sit prefilled at rest
(date of birth), so a conflicting existing component skips the whole group
rather than mixing a copied part with a prefilled one. All split selectors
are visible-only; split fill bypasses `blockedControls` by design, so the
split ids are also listed there against generic matching.

## Explicitly not auto-filled

| Control | Reason |
|---|---|
| IPP login screen, Your Details identification screen (all `IPU_*` fields, Singpass button) | Sign-in/identification, not application sections; no credential form exists in this flow. Whole screen held by `blockedWhenPresent` on the IPU_DOB box plus exact/`IPU_` family blocks (Batch B) |
| Every wizard button (Back/Menu/Save/Continue/Add Qualification/Help), menu Edit/Review buttons | Navigation — engine never clicks |
| Third forename, address line 5s | No CRM key |
| Agent/authorised-person branch | No CRM source; registered-advisor picker is staff's choice |
| Lived-since-birth answer and move date | Not settled by birth/residence countries |
| Umbrella United Kingdom on permanent-residence list | No umbrella option in the 253-option list (strict refusal stands) |
| Birth country from nationality | No nationality fallback (Batch A default); qualified-UK wording on the born list may keep umbrella values manual |
| Dual nationality | Must not take the first nationality |
| Awarded/bachelor gate radios, country of study, professional-experience-only checkbox | Staff classifications / no CRM study-country source |
| Block-1 award date (`#IPQ_DOA1MM`/`YY`) | Mapped via branch-gated split spec (above, parent integration 2026-12-18). Grade beside it fills under the same obtained gate |
| English language and Visa steps (whole) | UNREACHABLE-BLOCKER on the designated test draft (supervised walk 2026-12-18): steps exist in a live retest variant and took wrong heuristic fills, but appear nowhere in this draft's menu or walked wizard sequences. Blocked manual staff-complete whole by control-family prefix; mapping needs a draft variant that serves them |
| Professional bodies step (whole: gate, body name/number/level, joining/expiry splits) | No CRM/Campora source for membership (NO-SOURCE). Gate blocked by `IPQ_PROF*` prefix, fields enumerated exactly (live inventory 2026-12-18) |
| Qualification blocks 2–5 radios and country of study | Staff classifications / no CRM study-country source (as block 1). Title, institution, grade and award date in blocks 2–5 are mapped with suffixed keys (round 2); the remaining ENGINE-BLOCKER is gate dating: `controlGateBlocks` and the split-date `branchGate` read only the plain `endDate`, never `endDate2`..`5`, so a suffixed block's date gate judges record 1 (spec below) |
| Nature-of-work box | No duties key in either reader. (The gate above it now maps from `hasWorkExperience`; role/employer/dates fill after a Yes — including a Campora fill once staff answer the gate) |
| Statement upload/text mode answer | Staff first (Manchester/Bradford pattern) |
| Gender Prefer-not-to-say (`N`) and Non-binary/unlisted values | Labels live-verified 2026-12-18, but no reader value is evidenced to mean `N` certainly, and the portal has no Non-binary option; engine value-map gate fills no radio (probe-verified). Other→`O` maps since 2026-12-18 |
| Disability, veteran status, heard-about source, social channels, experience feedback | Sensitive/contextual/manual answers |
| File uploads (passport, certificates ×5 blocks, professional-experience CV, professional-bodies, statement) | Draft-only policy; staff attach via the popup. All are the generic File uploader widget with empty `accept` (inventoried live 2026-12-18) |
| Final overall Review/Submit page | Not reached live (incomplete test sections); submit controls blocked generically — parent live-test check if the page is ever reached supervised, without submitting |

## Tests and live checks

- **Live inventory (2026-12-17):** plain login deep link confirmed dead-end
  (System Message error); course-coded route reconstructed from the public
  Advanced Computer Science (MSc) course page Apply form. Your Details
  identification (test email + date of birth, no password) landed on the
  application menu for the existing draft. Every menu section walked:
  Personal Information steps in order (address step advanced by filling the
  test persona's address/phone/email; residence by persona countries with an
  in-session England pick for the umbrella-less permanent-residence list —
  test-draft placeholder only, not a mapping decision), Qualifications
  (all five blocks in DOM), Professional experience (Yes reveal verified),
  Personal statement, demographics + marketing steps to the menu. No submit
  click anywhere; Review for a completed section just re-opens its wizard.
- **Not done:** a live Copy/Autofill run with the built extension through the
  real popup button (parent rebuild + retest pending). Post-build checks:
  correspondence reveal + rescan after the derived answer,
  qualification/professional record-group guards, and the passport-gate
  cases. The final submit page remains uninventoried — record it then if a
  supervised walk ever completes every section (without submitting).
- **Batch B retest cases (parent, after rebuild):** gender — Male fills M
  (live-verified), Female fills F, Other fills O (labels + Other probe-
  verified 2026-12-18), Non-binary/Prefer-not-to-say fill no radio; UK
  pinning — umbrella CRM values leave permanent-residence and
  birth-country blank (qualified born option not taken), exact constituents
  fill; shared grid — title/institution fill, grade fills only under the
  obtained gate, award date fills month/year under the branch gate; identification
  screen fills nothing anywhere;
  English/Visa steps take no fills (staff-complete) and Professional bodies
  takes no fills (no source); anchored matchers still match the
  course-coded login, menu and wizard steps (including query-string routes).
- **2026-12-18 full-coverage recheck (this run):** signed in through the
  course-coded route (public MSc Advanced Computer Science Apply form →
  Start Application → Your Details with the stored test username; typing the
  email by keystrokes passed its async validation where a scripted fill left
  it hanging). Menu showed only Personal Information (later sections unlock
  after it completes); Edit opened the Name step, whose controls matched the
  2026-12-17 inventory exactly (27 controls in DOM). No Continue/Save/Submit
  was pressed, so steps after Name and the English/Visa/Professional-bodies
  sections are UNREACHABLE-BLOCKER this run (see Journey). Direct-code
  in-page fill on the Name step (no save): 6 scanned fields, 0 filled, 3
  existing-wins (title, givenName, familyName override targets) — the step is
  prefilled from registration. Config change this round: block-1 grade mapped
  under the `obtainedQualification` gate plus record-group membership (live
  popup confirmation pending `/build`); award date now fills via the branch-gated split spec (parent integration 2026-12-18).
  Post-build checks: on Qualifications, a definitely-past end date fills
  grade+award (with A selected); a future end date or P selected fills
  neither; a disagreeing existing title/institution/grade/award date keeps
  the block manual whole.
- **Supervised follow-up (2026-12-18, this run):** signed in via the
  course-coded route with the stored test account (keystroke email entry).
  Under the supervised test-draft exception, Continue completed: Personal
  Information (Name, Date of Birth, Agent answered No/No in-session,
  Address with stored persona address/city/postcode/phone and the
  correspondence block revealed then filled with the same persona parts,
  Residence with an in-session England pick for the umbrella-less list and
  lived-since-birth Yes, Nationality United Kingdom pick for the persona
  demonym, Passport left blank — all placeholders test-draft only), then
  Professional experience (gate No) continuing into the Professional
  bodies step (gate No; Yes reveal inventoried first), and Marketing
  (demographics: persona gender, Prefer-not-to-say placeholders for
  disability/ethnicity/veteran; source Other; social/feedback left blank).
  Personal statement could not complete (empty statement fails validation;
  no statement text stored) and Qualifications could not complete (needs a
  full qualification; none stored — the professional-experience-only
  checkbox was ticked in-session as a probe, Continue still refused, then
  unticked and restored). No English/Visa step appeared in any walked
  sequence or DOM (prefix control counts all zero). Uploads inventoried on
  every step (passport 1, qualifications 5, professional experience 1,
  professional bodies 1, statement 1; generic File uploader, empty accept).
  Direct-code probes with the real engine and current config (sentinels,
  in-page only, cleaned before any further post; a later fresh sign-in
  confirmed no sentinel values persisted on the draft): grade gate —
  past end date fills grade, future/missing fill none; Professional gate
  (new mapping) — Yes+record fills gate Y with employer/title/split dates
  in one pass, No fills gate N only, absent flag fills nothing; gender —
  Other fills O, Non-binary and Prefer-not-to-say fill nothing. Live popup
  confirmation still pending parent `/build`.

## Round 2 multi-record check (2026-12-18, later run)

- **Sign-in:** course-coded route (public MSc Advanced Computer Science Apply form → Start Application → Your Details with the stored test account: keystroke email entry passed async validation, then title/forename/surname/DOB from the same stored test persona and Continue on the identification form only) landed on the application menu (`SIW_IPP_USR.start_url`). PinchTab `sams-inventory` profile only; no credential or applicant values recorded.
- **Sections reachable without Continue:** the menu shows only Personal Information (Edit opens the Name step — reached live this run via the Edit submit; no Continue/Save was pressed anywhere this round). Qualifications, English language and Visa sections have no menu link or tab jump on this draft, and the English/Visa control-family prefixes (`IPQ_IELTS*`, `IPQ_SQE_PEND*`, `IPQ_SQE_APELOST*`, `IPQ_APPVISA*`) match zero controls in the menu and Name-step DOMs. English/Visa therefore remain **UNREACHABLE-BLOCKER** this round (any route sits behind completing Personal Information/Qualifications, which needs Continue); their family-prefix blocks stay. The Qualifications page itself was likewise not re-walked this round (unreachable without Continue), so blocks 2–5 ids rest on the 2026-12-17/18 live inventory already enumerated in this doc and in `blockedControls`, plus the direct-code counts below.
- **Config (direct-code counts, `node --check` clean):** 12 new suffixed `selectorOverrides` (`qualificationTitle2`..`5`, `institutionName2`..`5`, `grade2`..`5`); `controlGates` 1→5 (per-block obtained + awarded-radio for blocks 2–5); `recordGroups` 2→6 qualification/work groups (four suffixed qualification groups incl. grade and award-date parts); `splitDates` 6→10 (four suffixed `qualificationAwardDate2`..`5` branch-gated specs); blocks 2–5 title/institution/grade ids removed from `blockedControls` (radios, country selects and award split selects stay blocked, mirroring block 1). No live popup fill this run (popup confirmation pending parent `/build`); the suffixed derivation path and gate behaviour were probe-verified on the sister Cardiff Metropolitan grids with the real engine (see that doc's round-2 probe) — the same engine code paths serve Cardiff.
- **ENGINE-BLOCKER (gate dating, spec for parent):** `controlGateBlocks` (`src/engine/engine.js`) and the split-date `branchGate` in `fillSplitDates` both call `validatedGridDateParts(fieldMap.endDate)` — the plain record-1 end date — for every gated control/spec. Suffixed derivations (`qualificationTitle2` from `degree2`+`major2`, `qualificationAwardDate2` from `endDate2`) and the per-block `recordGroups`/`requiresChecked` halves are per-record correct, but the obtained/pending date half is not: with record 1 definitely past and a later record pending, that later block's grade/award date gate passes on record 1's date (Cardiff grade additionally requires staff to have selected awarded (A) on that block, which bounds the wrong-fill to a staff/CRM contradiction). Fix spec: let a gate/spec declare its record date key (e.g. `dateKey: "endDate2"` on the suffixed `controlGates` entries and split specs, falling back to `endDate`), evaluated per block. Until that lands, staff must check suffixed grade/award fills against each record's own end date (APPROVED-RULES full-coverage certainty bar).
