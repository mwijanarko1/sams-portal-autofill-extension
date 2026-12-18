# University of Huddersfield portal field map

Mapping update: 2026-12-18 (multi-record round: Referee 2 name/telephone/email
mapped under suffixed `referenceName2`/`referencePhone2`/`referenceEmail2`
keys, gated by the reader emitting those keys — see References; Pearson
verified on the IELTS-style controls and the TOEFL generic block mapped under
the exam gate earlier in the day). First full map from a live inventory
2026-12-17.
**Origin:** `https://uoh-onlineapps.hud.ac.uk` (applicant online applications)
**Login used for inventory:** applicant login at `/login.aspx` (test email + shared test password)
**Inventory date:** 2026-12-17 (draft created in-session for MSc Computer Science; sections walked by tab jumps, establishment saved to reveal the qualification sub-form, no submit)
**Config:** `config/portals/huddersfield.js` (registered in `popup.js` PORTAL_FILES and `config/allowlist.js` portalOrigins; live Autofill test pending)
**Raw captures:** not in this repository. No credential values or applicant values are recorded here.

## Journey shape

ASP.NET "Online Applications" wizard: one form (`form1`) on `Main.aspx` serves
every tab by postback ("All fields marked in yellow are mandatory"). Sign-in
is the applicant login at `uoh-onlineapps.hud.ac.uk/login.aspx`. The generic
`halo.hud.ac.uk/silive/login.aspx` login is a university network login
(12-character User ID box, AD domain): the applicant test credentials were
rejected there live ("Invalid Login Details"), so halo is **not** mapped and
not in the allowlist — it is not the application host. Course Selection comes
first (applicant type x study level x mode x start year cascade to the course
list, then start month). Live finding 2026-12-17: for MSc Computer Science FT
the September 2026 and January 2026 intakes both answered "Applications are
now closed for this month"; the September 2027 intake accepted. The FT course
appeared in the United Kingdom and Republic of Ireland list (79 options); the
EU/International full-time list (14 options) did not contain it, while its
part-time list contained the distance-learning MSc. The inventory draft was
created under the UK/ROI FT filter with the September 2027 intake, then the
applicant-type filter was switched in-session (unsaved) to the
EU/International distance-learning MSc to reveal the Passport/Visa and
English Language tabs, which exist only for EU/International applicants.
No application was submitted; the Review page Submit button stayed disabled
(the wizard itself disables it until every section is complete).

Tab order (image-button navigation `btnPGR_*`, jumps work without completing
earlier tabs): Course Selection, Personal Info, Passport/Visa Info
(International only), Contact Info, Education, Employment, English Language
(International only), Personal Statement ("Further Information" on Review),
Fees, References, Data Protection, Review.

Batch B retest finding (2026-12-17): every mapped select rests on a
"Please Select" placeholder whose option carries a nonempty sentinel value,
which the engine counted as an existing answer and skipped. The portal now
declares `selectPlaceholderIsUnanswered`, so a resting placeholder counts as
unanswered and fills proceed; any later staff selection still wins. The flag
touches only that fill check (record-group and conflict reads are unchanged).

## Page-by-page inventory

### Personal Info (`txtTab1*` / `ddlTab1*`)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#ddlTab1PrevStudent` | Current/previous Huddersfield student? | select Yes/No **required** | — | Manual: narrower than the CRM previously-applied wording; no derivation |
| `#ddlTab1Title` | Title | select (16) | `title` | Mapped |
| `#txtTab1Fnm1` | Firstname 1 | text **required** | `givenName` | Mapped |
| `#txtTab1Fnm2` | Firstname 2 | text | `middleName` | Mapped |
| `#txtTab1Fnm3` | Firstname 3 | text | — | Manual: no CRM key |
| `#txtTab1Surname` | Surname/Family Name | text **required** | `familyName` | Mapped |
| `#txtTab1PrevName` | Previous Name (if any) | text | `previousName` | Mapped |
| `#txtTab1OfficialName` | Official Name (as on passport/nationality card) | text | `fullLegalName` | Mapped (derived given+middle+family, Greenwich pattern) |
| `#txtTab1PrefName` | Preferred Name | text | `preferredGivenName` | Mapped |
| `#ddlDoBDay`/`Month`/`Year` | Date of Birth | split selects | `dateOfBirth` | Split date (month options are full month names) |
| `#ddlTab1Sex` | Sex | select (5) **required** | `gender` | Mapped |
| `#ddlTab1Ethnicity` | Ethnic Origin | select (21) | `ethnicity` | Mapped on the UK/ROI variant (inventoried there); absent from the live International DOM (Batch B retest), where the key has no target. Mapping kept for UK/ROI; no selector invented for International |
| `#ddlTab1Nationality` | Nationality | demonym select (247) | `nationality` | Mapped through strict matching; the list's UK option is "British Citizen" — `valueMaps` pins umbrella CRM values ("United Kingdom"/"British") to it. There is no "United Kingdom" option |
| `#ddlTab1Cob` | Country of Birth | country select (277) | `countryOfBirth` | Mapped for an explicit CRM birth country only, strict matching (`derivedKeyExclusions`, Batch A default). List splits the UK with no umbrella option, so an umbrella CRM value stays manual |
| `#ddlTab1Cod` | Country of Domicile | country select (277) | `currentDomicile` | Mapped (same split-UK caveat) |
| `#ddlTab1Disabilities` | Disabilities? | select **required** | — | Manual: sensitive disclosure (blocked) |
| `#ddlUkEntryDay`/`Month`/`Year` | Date of first entry into the UK | split selects | — | Manual: no CRM key (division never takes a visa start date here) |

### Passport/Visa Info (EU/International applicants only, `txtTab3*`/`ddlPassport*`)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#txtTab3PassportNum` | Passport Number | text | `passportNumber` | Mapped only under the valid-passport evidence gate (`passportGateKeys`) |
| `#ddlPassportIssueDay`/`Month`/`Year` | Passport Date of Issue | split selects | `passportIssueDate` | Split date under the same gate |
| `#ddlPassportExpiryDay`/`Month`/`Year` | Passport Expiry Date | split selects | `passportExpiryDate` | Split date under the same gate |
| `#ddlUGVisaNum`/`Years`, `#ddlPGVisaNum`/`Years`, `#ddlPhdVisaNum`/`Years` | visa refusals (count and years since, by level) | selects 0–10 | — | Manual: refusal counts are never derived from a single record (Bangor pattern) |

There is no passport country-of-issue control on this tab. The tab does not
exist for UK/ROI applicants in the live wizard.

### Contact Info (`txtTab4*` home, `txtTab5*` correspondence)

Home Address is the permanent address; Contact/Correspondence Address is the
present address (Manchester convention, no fallback either way). A postcode
search box (`#txtTab4SearchPcode` + Search button) offers an address lookup;
staff run it if they want it — the address lines are directly editable, so the
search controls are blocked and only the real Postcode boxes map. The
"my contact address is the same as home" image button is blocked (a copy
action, not a field).

| Control | CRM key | Status |
|---|---|---|
| `#txtTab4HAD1` / `#txtTab4HAD2` | `permanentAddress` / `permanentAddressLine2` | Mapped |
| `#txtTab4Town` | `permanentCity` | Mapped |
| `#txtTab4County` | — | Manual: CRM state is a present-address county (Manchester pattern) |
| `#txtTab4PostCode` | `permanentPostcode` | Mapped |
| `#ddlTab4Country` (277) | `permanentCountry` | Mapped for exact-match values; split-UK list, umbrella CRM country stays manual |
| `#txtTab4Htel`, `#txtTab4HomeMobile` | `phone` | Mapped (both boxes) |
| `#txtTab4HomeEmail` | `email` | Mapped (prefilled with the account email) |
| `#txtTab4HomeAltEmail`, `#txtTab5Htel`, `#txtTab5HomeMobile`, `#txtTab5HomeEmail`, `#txtTab5HomeAltEmail` | — | Manual: no separate CRM source |
| `#txtTab5HAD1` / `#txtTab5HAD2` | `location` / `addressLine2` | Mapped |
| `#txtTab5Town` | `city` | Mapped |
| `#txtTab5County` | `state` | Mapped |
| `#txtTab5PostCode` | `postcode` | Mapped |
| `#ddlTab5Country` (277) | `countryName` | Mapped for exact-match values; same split-UK caveat |

There are no address lines 3–4 or county-of-permanent-residence controls beyond
the above on either block.

### Education (`txtTab5Est*`, then the qualification sub-form)

The tab first takes one establishment (name, address, attended from/to
month+year, study mode); its save button ("Add Qualifications") validates
progressively and then reveals the qualification sub-form for that school.
Saved in-session with test placeholders to reveal the sub-form (no submit); a
second establishment entry can be added the same way. Multi-record re-walk
(2026-12-18): at rest the tab carries only the single establishment entry
controls — no second-establishment or second-qualification controls exist in
the DOM, and revealing them needs the establishment Save, which the no-save
policy forbids clicking. Later education records therefore stay manual (the
sub-form above remains the single record-1 target under its school gate);
there are no suffixed education selectors to map on this portal.

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#txtTab5EstName` | Name of University/College/School | text | `institutionName` | Mapped |
| `#txtTab5EstAddress` | Address | textarea | — | Manual: no CRM institution-address key (blocked so "Address" cannot take the applicant's street line) |
| `#ddlTab5AttendFromMM`/`YY` | Attended From | split selects | `startDate` | Split date |
| `#ddlTab5AttendToMM`/`YY` | Attended To | split selects | `endDate` | Split date (no `graduationYear` spec, Batch A review) |
| `#ddlTab5StudyMode` | Study Mode | select | — | Manual: no CRM key |
| `#ddlTab5SchoolName` | University/College/School (saved echo) | select with the saved school(s) | — | Never a fill target (entry box above is the single institution target), but now checked: an `institutionGate` requires its selected text to equal the copied institution exactly before the qualification sub-form fills (Batch B review) |
| `#ddlTab5QualificationType` | Qualification | select (23) | `qualificationCategory` | Rules only where one option is settled: MPhil, EdD/Doctor of Education, PhD/DPhil, generic Masters, explicit A-level wording (incl. "Advanced Level"). Bachelor degrees stay manual: the list splits them UK/non-UK/EU by awarding country, which CRM degree text cannot choose (Brunel pattern) — they take the Other fallback |
| `#txtTab5StudyLevel` | Qualification name (revealed by Other) | text (hidden branch) | `degree` | Mapped |
| `#ddlEsuSubjectList` | Subject | select (127) | `subjectCategory` | Exact option texts only (full 125-subject list in config), **no fallback**: the sub-form DOM has no free-text subject box under Other (verified), so an unmatched major stays blank for staff rather than taking an Other that loses it. The select is also engine exact-only (Batch B): a merely similar option never fills |
| `#btnPendingQuals` | Results still pending tick | image toggle | — | Manual/blocked: pending classification stays staff's (no awarded/pending derivation trusted here) |
| `#ddlTab5QualResult` | Grade/Mark achieved or expected | select (rebuilt per qualification type; empty at rest) | `grade` | Mapped for named types (e.g. Masters: 1/2.1/2.2/3/DIST/MERIT/PASS/UNGRADED), exact-only (Batch B): only an exactly labelled option fills, so e.g. "Distinction" does not take "DIST". The engine's grade expansion is negation-aware — "Not Passed"/"Failed" never offers "Pass" (previously an exact wrong PASS hit) |
| `#txtTab5OtherQualResult` | Grade (revealed by Other type) | text (hidden branch) | `grade` | Mapped on the raw CRM grade verbatim (only one grade control is ever visible; unaffected by the result select's exact-only rule) |
| `#ddlTab5QualMonth`/`Year` | Month & Year achieved/expected | split selects | `qualificationAwardDate` | Split date (derived from the CRM end date when no passing year) |

`rebuiltBy` declares qualification-type fills rebuild the grade list. Live (2026-12-17): the type change AutoPostBacks, so the grade fills on the next Autofill pass after the rebuild settles (first pass when the type is already selected at rest) — staff press Autofill again after a type change.

### Employment (`txtEmploy*` / `ddlEmploy*`, one current role)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#txtEmployTitle` | Job Title | text | `cvCurrentJobTitle` | Mapped |
| `#txtEmployName` | Name of Organisation | text | `cvCurrentEmployer` | Mapped |
| `#ddlEmployMode` | Full or Part Time | select | — | Manual: no CRM key |
| `#ddlEmployStartDay`/`Month`/`Year` | Start Date | split selects | `cvWorkStartDate` | Split date |
| `#ddlEmployEndDay`/`Month`/`Year` | End Date | split selects | `cvWorkEndDate` | Split date |
| `#txtEmployDuties` | Job Responsibilities | textarea | — | Manual: no duties key in the copied profile |

The block carries a `recordGroups` guard (Bradford/Keele pattern): a
disagreeing existing employer/title/date leaves the whole block manual.
Multi-record re-walk (2026-12-18): the Employment DOM at rest holds only this
one role's controls — no second-role (E2+) controls are present, and a further
entry would at most appear after the tab's Save button, which the no-save
policy forbids clicking. Work records 2+ therefore stay manual on this
portal; no suffixed employment selectors were invented.

### English Language (EU/International only; staff answers reveal the test block)

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#ddlSpeakEnglish` | National of a majority-English-speaking country (UKVI)? | select Yes/No | — | Manual: not the CRM first-language question (Bradford wording pattern) |
| `#ddlFirstDegreeLang` | First degree taught in English? | select (revealed by No above) | — | Manual: no CRM medium-of-instruction key |
| `#ddlEngLangSelect` | Select Qualification Type | select (15 incl. IELTS, Pearson, TOEFL) (revealed by No above) | `englishTestType` | Leading-token rules only (IELTS / Pearson / TOEFL); other exam types stay manual |
| `#ddlIELTSPending` | Results achieved or pending? | select | — | Manual: staff classification (blocked) |
| `#ddlIELTSQualDay`/`Month`/`Year` | Date of Qualification | split selects (revealed by Results Achieved) | `testDate` | Split date gated by `testBodyGate` on the selected type |
| `#txtIELTSListScore`/`WriteScore`/`ReadScore`/`SpeakScore`/`OverallScore` | component + overall scores | text boxes (revealed branch) | `listeningScore`/`writingScore`/`readingScore`/`speakingScore`/`overallScore` | Mapped, gated by `testBodyGate` (the page's selected test must equal the copied test) |
| `#txtIELTSRefNum` | Test Reference Number | text | — | Manual: no CRM key |
| `#txtEngLangOrg` | Awarding Organisation (TOEFL branch) | text | — | Manual: no CRM source (the passport issuing authority is a different fact); blocked |
| `#txtEngLangAward` | Award and Course Title (TOEFL branch) | text | — | Manual: semantics differ (parent review 2026-12-18 reverted the `englishTestName` mapping — the CRM test name does not settle this label and the box was not direct-code tested); blocked |
| `#txtEngLangResult` | Results (including Grade) (TOEFL branch) | text | `overallScore` | Mapped (2026-12-18) as the TOEFL branch's single overall-result box, same gate/guard; TOEFL has no per-component boxes |
| `#ddlEngLangQualDay`/`Month`/`Year` | Date (TOEFL branch) | split selects | `testDate` | Split date (2026-12-18), same gate/guard |

Verified live chain: No -> No reveals the qualification-type select; IELTS
reveals achieved/pending; Results Achieved reveals date + score boxes.

Batch B guard: the five score boxes and the split test date carry a
`recordGroups` entry, so a populated score/date from a different sitting of
the same exam (which `testBodyGate` alone would pass) blocks the whole group
— copied scores never join another sitting's. Live-verified 2026-12-18:
Pearson renders these same `txtIELTS*` boxes and `ddlIELTSQual*` date (real
select postback), so the existing mapping already serves Pearson; TOEFL
renders the generic `txtEngLang*` block above instead (the type postback
alone kept the previous branch rendering until the pending postback
re-rendered it), now mapped under its own guard group. Other exam types in
the 15-option list (Cambridge 1119, GCE/IGCSE, IB, WAEC/NECO, …) have no
approved exact-name rule, so the gate leaves them manual.

### Personal Statement, Fees, References, Data Protection, Review

- **Personal Statement:** `#txtPersonalStatement` textarea maps
  `personalStatement` (dormant in the normal Copy flow — both readers leave it
  absent, Bradford note). No upload-mode question on this tab.
- **Fees:** `#ddlFeePayer` (14 options incl. "Private finance") maps `funding`
  for self-funded CRM values only (`valueMaps`, exact-only).
- **References:** Referee 1 Name (`#txtRef1Name`), Telephone
  (`#txtRef1Telephone`) and Email (`#txtRef1Email`) map
  `referenceName`/`referencePhone`/`referenceEmail` — single boxes taking the
  one full-name CRM value each (Keele pattern). Referee 2's Name
  (`#txtRef2Name`), Telephone (`#txtRef2Telephone`) and Email
  (`#txtRef2Email`) map the suffixed `referenceName2`/`referencePhone2`/
  `referenceEmail2` keys (multi-record round, 2026-12-18), under a
  `recordGroups` guard so a Referee 2 block holding values the copied second
  referee does not match stays manual whole. **This fill depends on the
  reader emitting suffixed reference keys** for a second referee record —
  source verification is tracked separately; until the reader supplies
  `referenceName2` etc., the boxes simply stay blank and nothing is taken
  from Referee 1. Job title, organisation and the whole address block on
  both referees stay manual (blocked).
- **Data Protection:** `#chkDataProtAgreement` agreement checkbox — manual.
- **Review:** additional-files upload (`#upldOtherFiles`), upload/delete
  buttons and the (disabled-until-complete) Submit button — manual whole;
  never clicked in this inventory. The Review summary lists sections as
  Course Selection, Personal Details, Contact Details, Qualifications,
  Employment, Funding/Fees, References, Data Protection, Further Information
  (the Personal Statement tab), matching the tabs above.

## Split dates

| CRM key | Controls |
|---|---|
| `dateOfBirth` | `#ddlDoBDay`/`Month`/`Year` (full month names) |
| `startDate` | `#ddlTab5AttendFromMM`/`YY` |
| `endDate` | `#ddlTab5AttendToMM`/`YY` (no `graduationYear` spec) |
| `qualificationAwardDate` | `#ddlTab5QualMonth`/`Year` |
| `cvWorkStartDate` | `#ddlEmployStartDay`/`Month`/`Year` |
| `cvWorkEndDate` | `#ddlEmployEndDay`/`Month`/`Year` |
| `passportIssueDate` | `#ddlPassportIssueDay`/`Month`/`Year` (valid-passport gate) |
| `passportExpiryDate` | `#ddlPassportExpiryDay`/`Month`/`Year` (valid-passport gate) |
| `testDate` | `#ddlIELTSQualDay`/`Month`/`Year` (`testBodyGate`); TOEFL branch `#ddlEngLangQualDay`/`Month`/`Year` (same gate) |

## Explicitly not auto-filled

| Control | Reason |
|---|---|
| Course Selection cascade + agent list | Application choices staff must make; agent picker has no safe CRM resolution |
| Halo network login | Not the applicant portal (rejected applicant credentials live); halo origin not allowlisted |
| Previous-student answer | Narrower than the CRM previously-applied wording |
| Third forename | No CRM key |
| Disability disclosure | Sensitive declaration |
| Date of first UK entry | No CRM key |
| Umbrella UK on birth/domicile/address country lists | 277-option lists split the UK; strict picker correctly refuses (no constituent guessing) |
| Home county, alternative/correspondence emails and phones | No separate CRM source (Manchester pattern) |
| Postcode search box/button, copy-address button | Staff lookup/copy actions, not fields |
| Establishment address, study mode, saved-school echo | No CRM key / echo select never filled (single institution target is the entry box); the echo is read by the school-match gate, so a mismatched saved school leaves the whole qualification sub-form manual |
| Bachelor qualification types split by awarding country | CRM degree text cannot choose UK/non-UK/EU (Brunel pattern); Other + degree text instead |
| Subject Other fallback | No free-text box exists under Other (verified), so unmatched subjects stay blank |
| Negated grade on the result select | "Not Passed"/"Failed" never offers PASS (engine negation-aware, Batch B); the result select is exact-only and the Other textbox takes the raw CRM grade |
| Pending-results tick | Staff classification, not derived here |
| Employment FT/PT and duties | No CRM key |
| Referee 1/2 organisation and address blocks | No single CRM source beyond name/phone/email (Referee 2 name/phone/email map only under suffixed keys, and only once the reader emits them — see References) |
| Second education establishment / qualification, second employment role | No such controls in the DOM at rest (2026-12-18 re-walk); they would require the tab Save buttons, which the no-save policy forbids — later records stay manual, no selectors invented |
| Visa-refusal counts by level | Counts are never derived (Bangor pattern) |
| Majority-language / first-degree-language answers, achieved-pending, test reference number, TOEFL awarding-organisation and Award-and-Course-Title boxes | Staff answers / no CRM key / semantics differ (test type, date and scores are the gated exception) |
| Data Protection agreement, Review upload/submit, every tab/save button | Declarations and draft-only policy |

## Tests and live checks

- **Multi-record live walk (2026-12-18, sams-inventory profile):** signed in
  on the applicant login; References, Employment and Education tabs walked by
  tab jumps (ids/counts only, no Save/Submit clicked). Referee 2 selectors
  re-confirmed in the DOM (Name/Telephone/Email plus title/organisation/
  address boxes, one element each). Direct-code probe: all three Referee 2
  boxes were set natively in-session, stuck, and cleared again (3 controls,
  direct-code only, discarded; tab jumps after the probe showed no saved
  values). Employment DOM at rest holds only the single role's controls and
  Education only the single establishment entry — no E2+/second-establishment
  controls exist to map (see those sections). No file inputs on the Reference
  (count 0), Employment (0) or Education (0) tabs; the Review additional-files
  upload inventory from 2026-12-17 is unchanged and stays manual for staff
  Attach. `node --check` passes on the config; popup-button verification of
  the Referee 2 fill (once the reader emits suffixed reference keys) is
  pending `/build`.
- **Live walk (2026-12-18):** signed in on the applicant login to the existing
  EU/International draft (Passport and English tabs present; ethnicity absent
  again on this variant, postcode search box/button absent from the
  International Contact DOM — the lines are directly editable, and the
  blocked search selectors are kept for the UK variant that inventoried
  them). Every tab walked by tab jumps (Course, Personal, Passport, Contact,
  Education entry, Employment, English, Statement, Fees, References, Data
  Protection; 100 data controls plus the English branch): referee 2 whole and
  referee 1 title/organisation/address re-confirmed at that time as having no
  CRM source beyond name/phone/email (CRM then copied referee 1 only;
  superseded for Referee 2 name/phone/email by the multi-record walk above);
  disability, previous-
  student (narrower than the CRM previously-applied wording), UK-entry date
  and the UG/PG/PhD visa-refusal counts likewise re-confirmed manual. The
  English reveal chain was walked with real select postbacks: Pearson renders
  the same `txtIELTS*`/`ddlIELTSQual*` controls as IELTS, TOEFL renders the
  generic `txtEngLang*` block (now mapped above); the TOEFL result box and
  date day were set natively in-session and cleared again (direct-code only,
  no Save/Submit clicked). Not re-reached this run: the Education
  qualification sub-form (needs the establishment "Add Qualifications" save;
  the 2026-12-17 sub-form inventory stands) and Review (tab jump is
  validation-gated on incomplete sections; the 2026-12-17 additional-files
  upload inventory stands, and no file inputs exist on any walked tab).
  Uploads: none on the walked tabs; Review's additional-files upload stays
  manual for staff Attach (popup pairs CRM/Campora document groups by
  label/context). Popup-button verification pending `/build`.
- **Live inventory (2026-12-17):** halo network login rejected the applicant
  credentials; sign-in succeeded on the applicant login. Course cascade
  walked (2026 intakes closed for MSc Computer Science FT; September 2027
  used), draft created, every tab inventoried by tab jumps. The establishment
  was saved with test placeholders (its form validates name, address, attended
  dates and mode before revealing the qualification sub-form) and the
  International filter was switched in-session to reveal the Passport and
  English tabs, whose reveal chain (No -> No -> IELTS -> Results Achieved) was
  walked in-session. No section values beyond the establishment placeholders
  were saved; nothing was submitted (Submit stayed disabled).
- **Not done:** a live Copy/Autofill run with the built extension through the
  real popup button (parent rebuild + retest pending). Post-build checks: the
  "British Citizen" nationality valueMap against a real umbrella CRM value;
  grade select fill after the type rebuild; subject exact-match fill; the
  English testBodyGate positive/negative cases; passport-gate cases; and
  whether the UK/ROI draft (no Passport/English tabs) behaves when the same
  config meets an International draft (same `Main.aspx` matcher).
- **Batch B retest cases (parent, after rebuild):** sentinel selects fill from
  "Please Select" at rest (title/sex/qualification type/subject); school gate
  — School B saved with a School A copy leaves type/subject/grade/award date
  blank, School A saved fills them; grade "Not Passed" never selects PASS
  (Other textbox takes it verbatim under Other; result select stays blank);
  English different-sitting scores on the page block copied scores/date;
  ethnicity has no target on International (no error, key unmatched).
