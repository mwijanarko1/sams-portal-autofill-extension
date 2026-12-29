# Trent University portal field map (inventory draft)

**Origin:** `https://discover.trentu.ca`
**Student login/apply route used:** password sign-in at `/account/login` → `/apply/` (Application Management) → existing draft opened → `/apply/frm?<page-id>` sections
**Inventory date:** 2026-12-15
**Config:** `config/portals/trent.js` (implemented 2026-12-15, live test pending; registered in `popup.js` PORTAL_FILES and `config/allowlist.js` portalOrigins)

## Full mapping (2026-12-16, later)

This section supersedes the Mapped markers and the Codex withdrawal note below. The Slate template UUIDs were re-confirmed live on 2026-12-16 against the 2026-12-15 inventory, so applicant fields map by exact id and a block-all selector closes every other control on the shared `/apply/frm` pathname. Fills: About You First, Middle, Last and Previous Last Name, Mobile Phone, Gender (valueMap), Country of Citizenship (strict-gated) and the atomic split date of birth (exact Month/Day/Year triple; a partial CRM date leaves the whole triple blank, and a populated triple is left alone). The Email Address box is account-held and readonly (verified live 2026-12-16), so email is deliberately unmapped there. Preferred First Name stays manual and blocked: no CRM preferred-name value is copied. The Add Address popup fills only under its own checked Permanent or Mailing kind radio (no kind checked, or both, fills nothing): street, city, postcode and country for the checked kind, plus the country-aware Region select for Mailing only on an exact option match. The Add Institution popup fills its manual-school branch only (School Name, Year Started, Year Graduated, Level of Study for clear high-school/bachelor degree names, Degree on an exact option match, and atomic split Start, End and Graduation dates revealed by staff), under a record guard keyed to the school search box, level, degree and date years, so a popup already holding another record stays manual whole. Manual under the block-all: Indigenous identity selects, Status in Canada (no CRM key; it also gates the programme list), First Language (no CRM key), Mobile Opt-In, the school autocomplete search and can't-find checkboxes, institution Country/City/Region/Postal/Website/CEEB, the English-instruction checkbox, all uploads, the whole programme cascade (Application Type, Academic Level, the three programme autocompletes and hidden backing selects, Campus, Specialization, Expected Start Term, Course Load), the Add Test popup (subtype is conditional on type and the five score boxes carry no id or name to address), the Release of Information popup (another person's fields; applicant values must never enter it), the agent question and agency text, the Signature legal-name box, and every hidden Slate field. Popup Save persistence for address and institution rows was not observed in the fresh inventory (rows were empty after reload); page-level About You selects did persist. The lead live run must recheck popup persistence before staff rely on it.

## Full-coverage pass (2026-12-18, re-inventoried live)

Password sign-in with the test account worked this pass (no email Temporary PIN was needed); the existing draft was walked read-only through every section tab, and the Address, Institution, Relation and Add Test popups were inventoried from their live widget HTML (200 responses) because the Slate dialog does not render in headless PinchTab - same fields, no Save pressed anywhere. Two sections the 2026-12-15 inventory did not record are live in this draft: **Additional Information** and **English Language Proficiency Tests** (`/apply/tes`, its own tab). Sequential Continue from Program Selection was never pressed; section tabs/direct `frm` links only.

Inventoried live (163 control instances): Instructions 1 hidden select; About You 17; Additional Information 4; Program Selection 50 (cascade + hidden plumbing, Program 1 already chosen on the draft); Signature 1; Education page 0 (table + Add Institution) with its popup widget at 19 controls; Add Address popup 10; Release of Information page 0 with Add Relation popup at 7; English page 0 (table + Add Test) with the Add Test widget at 54 controls (Type select, 4 subtype selects, shared Month/Day/Year triple, 46 score text boxes across 9 per-exam blocks). All About You, address-popup, education-popup and release-popup ids match the 2026-12-16 map exactly. The manual-school branch controls mapped in December (School Name, Year Started, Year Graduated, institution address) were **absent from the static widget HTML** this pass - they presumably render only after the can't-find toggle - so those config entries stay inert until a live popup render confirms them.

Newly mapped (config `trent.js`): Preferred First Name (`preferredGivenName`, only from an actual CRM preferred name - blank otherwise, never the given name); the Additional Information agency box stays manual (parent reversal 2026-12-18 on Codex review: revealed by a staff Yes that does not prove SAMS was the agent for this application; the hard-coded agency derivation is Manchester-scoped and was not extended); Add Test Type (`englishTestType` by leading-token category rules to exact option labels, no fallback), its date triple (`testDate`, atomic) and the visible block's Overall/Total box (`overallScore` on `input[name='total']`), the date and overall gated by `testBodyGate` on the Type select showing the copied test, with `englishTestType` a revealing key. Component scores were mapped in the round-2 pass below (exam-scoped selectors, now inside the sitting guard, so a populated component disagreeing with the copied test blocks the whole Add Test group). Everything else is explicit-blocked by the existing block-all (now excepting only the mapped controls and the exam-scoped score boxes, with DET components and Cambridge Use of English re-blocked explicitly).

Still manual, by reason: **no CRM source** - Indigenous identity selects (the readers copy no ethnicity/first-language value), First Language, Status in Canada (confirmed: nationality and CRM visa data cannot settle Citizen/Permanent Resident/Study Permit/Refugee/Visitor/No Status; it also gates the programme list), Mobile Opt-In, the agent Yes/No checkboxes, English-instruction checkbox, all subtype selects, Cambridge Use of English, and the Signature legal-name box. **No certain CRM meaning** - the DET block's eight component boxes (see the component-scores paragraph). **Control cannot be set** - Email Address (readonly again live, account-held), the programme cascade (staff picks: Application Type, Academic Level, the three program autocompletes with hidden 289-option backing selects, Campus, Specialization, Expected Start Term, Course Load - no approved term/load derivation exists). **Other person's fields** - the whole Release of Information popup. **Uploads** - the education popup's transcript and certificate file inputs (`#material_…` ×2) inventoried and blocked in fill; staff attach in the portal popup. **Save/Submit** - every Continue/Save button.

Component scores resolved (2026-12-18 round 2, live): the Add Test popup **did** render in headless PinchTab this pass (contrary to the note above), and each of the nine Types was probed in a clean cycle (reload `/apply/tes`, open popup, pick Type, read the revealed block, Cancel — never Save; the verify probe discarded by reload). Every Type reveals exactly one `tbody` block, and scoreN row labels were read in the live DOM: IELTS (`type_IELTS`) Listening/Reading/Writing/Speaking as score1..4; PTE (`type_PTE`) the same order — this corrects the December inventory note that had PTE starting at Reading; TOEFL (`subtype_TOEFL_IBT`, after the staff subtype pick) the same; LanguageCert (`type_LANGCERT`) the same; CAEL (`subtype_cael_CAEL`, after subtype) and Oxford ELLT (`type_OXFORD-ELLT`) Reading/Listening/Writing/Speaking as score1..4; Cambridge (`subtype_cambridge_CAE`, after subtype) Reading/Use of English/Writing/Listening/Speaking as score1..5; DET (`type_duolingo160`) Literacy/Conversation/Comprehension/Production as score1..4 plus Speaking/Writing/Reading/Listening as score5..8; LCA (`subtype_langcert_LC`, after subtype) overall-only. Block identity per Type is therefore certain, so component scores now map with exam-block-scoped selectors (7 blocks × Listening/Reading/Writing/Speaking = 28 selectors in `TRENT_TEST_COMPONENT_SELECTORS`), gated by `testBodyGate` like the date/overall and included in the Add Test record guard, so a populated component holding another sitting's score blocks the whole test group (the December accepted residual is closed). Each subtype select offers exactly one non-blank option (CAE/Advanced, CAEL/Online, LC, iBT), so the block a staff subtype pick reveals is still certain; nothing fills until staff pick the subtype — re-run Autofill after picking it (the `englishTestType` rescan alone cannot reveal it). Two sets stay manual by certainty, not by missing selectors: **DET all eight component boxes** (score1..4 have no CRM keys, and whether the CRM generic listening/reading/writing/speaking values mean DET score5..8 is not certain — explicitly blocked in config so no label heuristic can claim the Speaking/Writing/Reading/Listening-labelled boxes) and **Cambridge Use of English** (score2, no CRM source — explicitly blocked). Staff enter DET components and Use of English by hand after the overall fills.

Tests: `node --check config/portals/trent.js` passes. Direct-code probe (Trent only, discarded by reload): all 28 scoped selectors matched exactly 1 input each in the live popup, every matched row label equalled the component its key names, `element.matches()` on a scoped selector returned true (the override-grading path), and the DET block holds 8 score inputs / Cambridge score2 is 1 input (the two explicit blocks). No extension fill was run; the Copy/Autofill behaviour (preferred name, test-type gate, subtype reveal and rescan, component fills) is pending the operator `/build` live check. Nothing was saved or submitted; every popup cycle ended in Cancel or reload.

Slate (Technolutions) application. All form controls carry generated UUID ids (`form_<uuid>`, `name` = same value); page URLs are `/apply/frm?<uuid>` (uuid varies per page load - record only the path shape). Section tabs are links (`Home`, `Instructions`, `About You`, `Program Selection`, `Education`, `Release of Information`, `Signature`, `Review`); tabs navigate directly, but sequential `Continue` from Program Selection is gated (see Journey). Popup sub-forms (Address, Institution, Relation) open lazily via `FW.Lazy.Popup` links (`href=//`, `data-href=?id=<uuid>&cmd=detail`) and each has Save/Cancel buttons - inventory opened them and cancelled, never saved.

Generic-engine baseline (2026-12-14, first page About You): blank 10, filled 4, eligible-missed/still-blank 6.

## Add Address country guard (issue #20)

The Country select has no blank option and arrives preselected. Rule approved 2026-12-29:
with exactly one kind radio checked, one Autofill on a blank address form sets the copied
country for that kind, confirms it, then fills that kind's address parts.

A form counts as blank only when its own `div.header` reads `Address Information` above the
picker, and street, city, postal code and region are each in the same form, visible,
writable, required and empty. The title also covers other uses of the dialog, so it is not
treated as Add-only.

Every address part stays held, with the popup warning, when the form holds any address
value, when no country was copied, when the copied country does not name exactly one
option, or when the change cannot be confirmed. With no kind or two kinds checked, nothing
in the address form fills. A matching country fills as before. Autofill never saves.

Live Campora checks on development build `5fd4e03b`: one Autofill set Country and filled
street, city and postcode for Permanent with the default country untouched by the operator.
Those four values matched the copy and remained in the form after five seconds. A fresh
Mailing form filled the same four controls from the present address. Repeating Permanent,
switching kind on the populated form, and running with no kind selected all made zero writes.
A form holding a street and a mismatched country also made zero writes and showed the warning.
Fresh reopens showed no saved address rows. This build's SAMS CRM path was not tested.

## Journey / section shape

| Nav label | Path / route | Status |
|---|---|---|
| Application Management | `/apply/` | Inventoried (draft list; popup radio chooser → Open Application) |
| Instructions | `/apply/frm?<id>` | Inventoried (no visible form controls) |
| About You | `/apply/frm?<id>` (heading "Personal Background") | Inventoried |
| Program Selection | `/apply/frm?<id>` | Inventoried; sequential Continue blocked - program dropdowns collapse to "Select your Canadian status first" until Status in Canada (About You) is set |
| Education | `/apply/frm?<id>` (heading "School History") | Inventoried (table + Add Institution popup) |
| Release of Information | `/apply/frm?<id>` | Inventoried (table + Add Relation popup) |
| Signature | `/apply/frm?<id>` | Inventoried shape only (declaration; typed legal-name signature - not typed, Continue not pressed) |
| Review | `/apply/review` | Inventoried shape only (error/warning tables + Save for Later; no submit pressed, nothing saved) |

## Instructions (`/apply/frm`)

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `select#form_684b4254-0c2d-45e5-92a5-964c2a2d3876` | Application Source = Slate Application (hidden) | select (2: "", Slate Application), hidden | No | - | Hidden Slate plumbing; ignore |

## About You - Personal Background (`/apply/frm`)

Prefilled by account (values not recorded): First, Last, Email and DOB Month/Day/Year have values; all other visible controls blank. `*` = required as marked in the label (Slate marks required with `*` in label text; the native `required` attr is set only on the DOB selects and Country of Citizenship).

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#form_8c6d3c2f-f07a-438c-9820-fdc015090f27` | First * (If you do not have a First name please repeat your Last Name) | text | Yes (`*`) | `givenName` | Prefilled - Mapped (config implemented 2026-12-15, live test pending). |
| `#form_21b4043f-708d-4e39-9510-0f1e737f4eb3` | Middle (If you do not have a Middle name please leave this blank) | text | No | `middleName` | - Mapped (config implemented 2026-12-15, live test pending). |
| `#form_1cad9da7-22bb-4a21-9bfe-a53ccfe74581` | Last * (If you do not have a Last name please repeat your First Name) | text | Yes (`*`) | `familyName` | Prefilled - Mapped (config implemented 2026-12-15, live test pending). |
| `#form_cd7a32ef-0c5d-4ca0-8579-eee11ca972e2` | Preferred First Name (Trent University will interact with you using your preferred name where possible.) | text | No | - (no CRM key identified) | |
| `#form_e3e1a043-f1c0-40fd-ad1f-9a40da35a46` | Previous Last Name Used (ie. Maiden name) | text | No | `previousName` | - Mapped (config implemented 2026-12-15, live test pending). |
| `#form_5924440d-1354-4cf3-9508-00fa04378d4d` | Email Address | email | No | `email` | Prefilled - Mapped (config implemented 2026-12-15, live test pending). |
| `#form_3c7cbe28-6f32-489e-b1a3-8d424c9c1269` | Mobile Phone | tel, placeholder `###-###-####` | No | `phone` | North-American format placeholder - Mapped (config implemented 2026-12-15, live test pending). |
| `#form_f5e55f53-712d-4e85-8f82-3b5b2d39d44d_1` | Yes (group: Mobile Opt-In) | checkbox | No | - | Opt-in only; leave manual |
| `#form_27bae635-37e3-44f4-be9f-5615c2aa6f20` | Gender * | select (5: "", Female, Male, Other, Prefer not to answer) | Yes (`*`) | `gender` | Contains Male/Female - Mapped (config implemented 2026-12-15, live test pending). |
| `#form_273a934a-5a5c-4f67-b2b2-a81ff15e51d3_m` | Month | select (13: "", January…December) | Yes | `dateOfBirth` (split) | Split date with Day/Year below; all prefilled |
| `#form_273a934a-5a5c-4f67-b2b2-a81ff15e51d3_d` | Day | select (32: "", 1-31) | Yes | `dateOfBirth` (split) | |
| `#form_273a934a-5a5c-4f67-b2b2-a81ff15e51d3_y` | Year | select (128: "", 2026…1899 descending) | Yes | `dateOfBirth` (split) | |
| `#form_ff48ba97-f7e4-486b-a361-2fe4bd99e804` | Do you identify as an Indigenous Person? * | select (3: "", Yes, No) | Yes (`*`) | - | Application answer; reveals next row |
| `#form_5d146c21-c41f-4d35-85b2-a27f5462809a` | Please indicate your identity * | select (5: "", First Nations, Inuit, Metis, Aboriginal), hidden until Indigenous = Yes | Yes (`*`) | `ethnicity`? | Conditional reveal (present hidden in DOM) |
| `#form_ac4d6820-0831-4baf-b9fa-b01d5fbbedde` | Status in Canada (at time of applying) * | select (7: "", Canadian Citizen, Permanent Resident (Landed Immigrant), Study Permit, Convention Refugee, Visitor, No Status (International Student)) | Yes (`*`) | - (no direct CRM key; country-of-residence derived?) | Also gates Program Selection dropdowns |
| `#form_934dfc6b-cf23-47de-ba43-630b8a83598d` | Country of Citizenship * | select (258 incl. blank; first 8: "", Afghanistan, Aland Islands, Albania, Algeria, Andorra, Angola, Anguilla) | Yes | `nationality` | Contains United Kingdom and a British… label (probe match); >25 options so full list not recorded - Mapped (config implemented 2026-12-15, live test pending). |
| `#form_cd07682f-3896-49a6-b3e6-870b2460bfe7` | First Language * | select (4: "", English, French, Other) | Yes (`*`) | - (no first-language CRM key in vocabulary) | |

### About You - Add Address popup (Permanent/Mailing)

Opened via "Add Address" link (table columns: Address Type, Street Address, Location, Country). Cancelled unsaved. Address widget name suffixes `_country`, `_street`, `_city`, `_region`, `_postal` on base id `form_80014356-c9bd-4a50-98a1-dc6b07416f94`.

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `input[name='form_a406821f-6d33-461d-a8f8-8259ac9666d2']#…_1` | Permanent Address | radio | Yes (group) | - (address-kind choice) | Same group as Mailing |
| `input[name='form_a406821f-6d33-461d-a8f8-8259ac9666d2']#…_2` | Mailing Address | radio | Yes (group) | - | Review warns Temporary/Mailing address optional if living elsewhere |
| `#form_80014356-…_country` | Country | select (243, no blank first option; first 8: Afghanistan…Antigua and Barbuda) | Yes | `countryName` / `permanentCountry` by kind | Prefilled (selectedIndex > 0) |
| `#form_80014356-…_street` | Street | textarea | Yes | `location` / `permanentAddress` by kind | Single street block (no line split) |
| `#form_80014356-…_city` | City | text | Yes | `city` / `permanentCity` by kind | |
| `#form_80014356-…_region` | Province | select (14: Select Province, Alberta, British Columbia, Manitoba, New Brunswick, Newfoundland and Labrador, Northwest Territories, Nova Scotia, Nunavut, Ontario, Prince Edward Island, Quebec, Saskatchewan, Yukon) | Yes | `state`? (no CRM province key identified) | Canadian provinces list |
| `#form_80014356-…_postal` | Postal Code | text | Yes | `postcode` / `permanentPostcode` by kind | |

## Program Selection (`/apply/frm`)

Cascade: Application Type → Academic Level → three "Select Program" textboxes (autocomplete over hidden 431-option Program Dropdown selects). Each program block also carries hidden Campus Location / Specialization / Expected Start Term / Course Load selects that populate after a program is chosen. Choosing Application Type and Academic Level was done only to reveal the form. Sequential Continue then blocked: program dropdowns re-collapsed to one option "Select your Canadian status first" (Status in Canada on About You unset). Before that selection the Program Dropdown held 431 options (first 8: "", Accounting & Computer Science 2-Year Postgraduate Certificate (PGC) - Peterborough, Accounting 2-Year Post Graduate Certificate (PGC) - Peterborough, Anthropology, Specialization in Biological Anthroplogy (BSc) - Peterborough, Anthropology, Specialization in Biological Anthropology (BA) - Peterborough, Applied Artificial Intelligence & Financial Analytics 2-Year Post Graduate Certificate (PGC) - Durham, Applied Artificial Intelligence Postgraduate Certificate 1-Year Post Graduate Certificate (PGC) - Durham, Archaeology, Specialization in Bioarchaeology (BA) - Peterborough).

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#form_e3a21a53-c1fb-4ee9-aece-59b14c0a1360` | Application Type | select (2: "", Undergraduate (Bachelor)) | No (`*` appeared after selection) | `preferredLevel`? | Reveals Academic Level |
| `#form_ad34e0ee-3a49-4c84-aec7-aa7dbdf02957` | Academic Level | select (2: "", Undergraduate), hidden until Application Type chosen | No | `preferredLevel`? | Reveals the 3 program textboxes |
| `#form_e9ffacd5-913a-40db-97e5-8519a50a1825` | Select Program (Program 1) | text (autocomplete) | No | `preferredCourse` | Backed by hidden select `#form_61ea1126-9198-4ae7-87e3-10a1a89154db` (431 opts, see above) |
| `#form_c6439187-32f4-4263-8931-659197c05587` | Select Program (Program 2) | text (autocomplete) | No | `preferredCourse` | Backed by hidden select `#form_62aaccb0-f71c-4f9b-a078-c057ffa2ce32` (431 opts) |
| `#form_5fd658e3-f583-4995-9281-05e2be90c30d` | Select Program (Program 3) | text (autocomplete) | No | `preferredCourse` | Backed by hidden select `#form_4c83d857-3822-4043-8e61-35a86b676935` (431 opts) |
| `#form_42085457-ad61-40da-9866-1a42b179da3b` (+ repeats …964bda03…, …4bad1792… per program) | Campus Location | select (5: "", Peterborough, Durham GTA, Undecided/Both, Online), hidden | No | `preferredUniversity`? no - campus only; leave manual | Populates after program choice ("Select a program first" placeholder state observed) |
| `#form_25d3ab1e-1171-47a7-820e-3a99d86ac143` (+ repeats) | Specialization | select (86; first 8: "", Accounting, Accounting - Co-op, African Studies, Applied Indigenous Knowledge, Behavioural and Cognitive Neuroscience, Bioarchaeology, Biological Anthropology), hidden | No | `preferredDepartment`? | >25 options, partial list only |
| `#form_101bf3f2-11da-4844-86b1-0d94c3d130af` (+ repeats) | Expected Start Term | select (9: "", Unknown, Winter 2027, Summer 2027, Fall 2027, Winter 2028, Summer 2028, Fall 2028, Fall 2029), hidden | No | `preferredStartYear`/`preferredStartMonth` (combined term label) | |
| `#form_3e30a433-f14e-4a27-800f-d9e4ce4c35fd` (+ repeats) | Course Load | select (3: "", Full-Time, Part-Time), hidden | No | - | |

Hidden Slate plumbing per program block (ignore for mapping): Program Rank (1/2/3), Program Status = Applied, Application Source, Decision Date = Today, Row ID, Program Row Name / App-Scoped Program Field (+ `_id` hidden twins).

## Education - School History (`/apply/frm`)

Table (Institution | Degree or Level of Study | Dates Attended) + "Add Institution" popup. Popup opened and cancelled, never saved. Nothing prefilled in popup.

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#form_18f9df0e-a7ce-4da1-9896-181c1331bfbf` | Institution * | text (autocomplete school search) | Yes | `institutionName` | - Mapped (config implemented 2026-12-15, live test pending). |
| `#form_9301f7fe-e553-4993-88bc-40eac136d3ef_1` | I can't find my school | checkbox | No | - | Reveals manual-school branch below |
| `#form_94b1f0b7-e225-4f01-9170-509461bbba38_1` | I've tried the above and my school is still not listed | checkbox, hidden | No | - | Second manual branch |
| `#form_62a05c90-bcf2-4166-92c1-5ad94a4031f0` | School Name: | text, hidden | No | `institutionName` (manual branch) | Conditional on can't-find |
| `#form_f1a5b845-8748-4dcf-be16-43b027a849f0` | Year Started | text, hidden | No | `startDate` year-only? | Conditional |
| `#form_738ec96d-aaf1-4ccd-a090-b9a2bdca6f16` | Year Graduated/Anticipated Graduation Year | text, hidden | No | `graduationYear`? | Conditional |
| `#form_a45ee347-c15f-4344-a8cf-37e22a3aed29_country` | Country | select (243), hidden | No | - (institution country ≠ applicant residence) | Same address widget as About You (suffixes `_country/_city/_region/_postal`); prefilled selected |
| `#form_a45ee347-…_city` | City | text, hidden | No | - | Institution city |
| `#form_a45ee347-…_region` | Province | select (14), hidden | No | - | Same Province widget as About You address |
| `#form_a45ee347-…_postal` | Postal Code | text, hidden | No | - | |
| `#form_6607d567-9f68-410c-82d7-d37631767f28` | School Website: | text, hidden | No | - | |
| `#form_147c0cee-ac2f-4cf0-a1de-0f45de28f433` | CEEB Code (Hidden) | text, hidden | No | - | Slate plumbing |
| `#form_30f83c33-e4fd-4e09-af21-504b01f7c1da_m` / `_d` / `_y` | Start Date * | select Month (13) / Day (32) / Year (62: 2036 descending) | Yes | `startDate` (split) | Full m/d/y split |
| `#form_5c451b5e-4256-466a-98cd-9fa5e03f6c5c_m` / `_d` / `_y` | End Date or Estimated Graduation Date * | select Month (13) / Day (32) / Year (62) | Yes | `endDate` (split) | Full m/d/y split |
| `#form_189e8fa5-48b2-4581-bbb8-1727ca0f3eeb` | Level of Study * | select (6: "", High School, Undergraduate, College, Postgraduate, Graduate) | Yes | `degree`? | |
| `#form_a0d76fca-cacb-4404-b53c-1b621a641b6b` | Degree * | select (1 option initially), hidden | Yes (`*`) | `degree` / `qualificationTitle`? | Conditional - populates by level/institution; options not observed |
| `#form_ac3a84c5-67a1-43e7-858a-f5a7b3990ab4_m` / `_d` / `_y` | (qualification date - label not exposed; group follows Degree) | select Month (13) / Day (32) / Year (82: 1950 ascending), hidden | No | `qualificationAwardDate`? | Conditional reveal; year range ascending unlike start/end |
| `#form_ce114062-6fc0-4efc-af0b-5c33e268f541_1` | English is the primary language of instruction at this institution. | checkbox, hidden | No | - | Conditional |
| `#material_ea4a0af6-5807-4c5b-88f5-415d5ce682b0` | Upload PDF or Scanned Pages of Transcript (optional) | file | No | - | Manual upload |
| `#material_bd50fee0-b6a3-4c3c-aef0-3377d0d29ed8` | Upload proof of degree completion/graduation certificate if not indicated on the transcript itself. (optional) | file | No | - | Manual upload |

Popup footer: Save / Cancel. Page footer: Continue.

## Release of Information (`/apply/frm`)

Table (First Name | Last Name | Relation Type) + "Add Relation" popup, cancelled unsaved.

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#form_1724f17d-b277-4e4f-8e52-136dc3ba9df5` | Relationship Type * | select (11: "", Brother, Father, Friend, Legal Guardian, Mother, Other, Referee, Sister, Step-Father, Step-Mother) | Yes | `referenceSource`? relation only - leave manual | |
| `#form_af39bdcf-508a-4bb6-adee-c878562b2554` | First Name * | text | Yes | `referenceName` (partial) | |
| `#form_072994b9-7756-4828-8897-11474df44562` | Last Name * | text | Yes | `referenceName` (partial) | Join rule would be needed (cf. Greenwich approved rule) |
| `#form_abc72ac4-c15b-410d-b49c-63cbc21f56be` | Email | email | Yes | `referenceEmail` | |
| `#form_f1534d02-450d-467a-8436-2b77d8ad280c_m` / `_d` / `_y` | (date group, label not exposed in popup text) | select Month (13) / Day (32) / Year (128) | Yes | - | DOB of relation presumably; label unverified |

No phone field in this popup.

## Signature (`/apply/frm`) - declaration, shape only

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#form_e2473cea-bf28-42a2-b08b-a2fd339b17f6` | In place of your signature, please type your full legal name: | text | Yes | - (never autofill a signature) | Declaration text precedes it; do not type, do not press Continue |

## Review (`/apply/review`) - shape only

No form controls. "We have detected the following errors…" table (Section | Required Field or Error) listing every missing required item with a link back to its section, plus a warnings table (optional mailing address), plus a single `Save for Later` button (not pressed). Submit control does not render while errors exist; its shape when complete was not observed (nothing pressed).

## Explicitly not auto-filled (candidate blocks)

Signature textbox; Mobile Opt-In checkbox; Indigenous identity selects; Status in Canada (no CRM key; also gates programs); First Language (no CRM key); Preferred First Name; institution Country/City/Province/Postal/Website/CEEB in the manual-school branch; Degree select until its conditional options are understood; transcript/certificate file inputs; Release-of-information relationship popup (relation person's data, not applicant's); all hidden Slate plumbing (GUID, ranks, sources, row ids); Save/Continue/Save for Later buttons.

## Mapping risks

- **UUID ids**: every control id is a Slate `form_<uuid>`; config must use exact ids/names if they are stable per form template (verify on a second account/draft before trusting).
- **Split dates everywhere**: DOB, education start/end, hidden qualification date, relation date - all Month/Day/Year select triples with `(13)/(32)/(62-128)` options.
- **Conditional cascades**: Indigenous identity; can't-find-school branch; Degree by Level; Program Selection cascade (Application Type → Academic Level → program autocomplete → Campus/Specialization/Start Term/Course Load), and program list gated on Status in Canada.
- **Address shape**: single Street textarea + City + Province (Canadian list) + Postal, with Permanent/Mailing kind radio; education uses the same widget for the institution.
- **Program choice is 3× autocomplete textboxes** backed by hidden selects - `preferredCourse` matching needs the hidden select values, not the textbox text.

## Config implementation (2026-12-15)

Config created: `config/portals/trent.js`, registered in `popup.js` PORTAL_FILES and `config/allowlist.js` portalOrigins. Live test pending (build with `/build`, load `dist/chrome`, run Copy/Autofill on the live draft, never save). Mapped rows above carry the marker "Mapped (config implemented 2026-12-15, live test pending)".

- **Mapped by label/synonym (9 controls, no selectorOverrides):** First, Middle, Last and Previous Last Name, Email Address, Mobile Phone, Gender, Country of Citizenship (-> `nationality`), and the Education popup Institution. Every Slate id is a generated `form_<uuid>` (name = same value) whose stability per form template is unverified, so no UUID selector is hardcoded; filling relies on labels plus `extraSynonyms`. The First/Last parenthetical hints quote each other's name ("repeat your Last/First Name"), so the two distinctive full phrases are the disambiguating synonyms - verify live that the values land in the right boxes.
- **Split dates (0 specs):** DOB, education start/end and qualification triples (plus the release-popup date) stay manual. Their ids are UUIDs with `_m/_d/_y` suffixes and every section shares the `/apply/frm` pathname, so a suffix selector would fill the first triple on the page (the DOB value could land in the education start date). The selects are blocked from generic matching by the evidenced suffixes (`select[name$='_m']` etc.). **Engine-change-needed:** group split selects by their date-group label in portal mode, or verify template UUID stability on a second draft/account and pin ids then.
- **Blocked/manual:** address popup widget (suffixes `_street/_country/_city/_region/_postal`) - the Permanent/Mailing kind radio drives which address the popup edits and the engine cannot read it; Bangor's single-address fallback does not apply because Trent has two kinds (Approved Rules: never substitute one kind for the other). The same suffix block also keeps the education institution address manual. Programme cascade (Application Type -> Academic Level -> program autocomplete + hidden selects, gated on Status in Canada): no CRM key for the gate, and `preferredCourse` needs hidden-select values, not textbox text (inventory risk), so the whole cascade stays manual. Indigenous identity selects, Status in Canada, First Language, Preferred First Name (note: a global `givenName` synonym is "preferred first name"; if the account First name is prefilled with a different value the engine may fall through to this field - check live), Mobile Opt-In checkbox, transcript/certificate uploads, and all hidden Slate plumbing.
- **Unblockable-by-selector manual controls:** the Signature legal-name textbox (no mapped key matches its label and the `fullLegalName` derivation stays unmapped on purpose - never autofill a signature) and the Release-of-information popup, whose First/Last/Email fields share the applicant's labels with a *different person's* data; no popup-form selector is evidenced, so do not run Autofill with that popup open. **Engine-change-needed:** scope popup forms (e.g. by the lazy-popup container) so other-person popups can be blocked.
- `phoneKeepsDialPrefix: true` (no dial-code control inventoried).

Inventory anomalies noted while implementing (not coded around): Application Type offers a single non-blank option (Undergraduate (Bachelor)) in this draft, so graduate programme choice cannot be reached through it; Expected Start Term lists Fall 2029 with no Fall 2026/2027 entry in the observed options.

## Codex review withdrawal (2026-12-15)

Codex GPT-6.2-Sol review verdict FIX-FIRST (P0): Release-of-information popup fields remain eligible for heuristic matching (applicant data could be written into relation fields), and First/Last name hint text ties in engine scoring with fall-through risk to Preferred/Previous name controls; Country of Citizenship can take residence via shared `country` synonym. The implemented config is therefore DISABLED (unregistered in popup.js/allowlist, Mapped=FALSE in tracker) pending engine section-scoped writes and label-grouped split dates. Generic mode applies on Trent until revived with live test.
