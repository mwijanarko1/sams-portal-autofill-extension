# University of Bristol portal field map (inventory draft)

**Origin:** `https://online-applications.bristol.ac.uk`
**Student login/apply route used:** persisted DreamApply session (0 password attempts this phase) → `/applicant/applications` → Edit application `/application/edit/id/<id>` (SPA hash steps `#/3`…`#/21`)
**Inventory date:** 2026-12-15
**Config:** `config/portals/bristol.js` (implemented 2026-12-16, registered in `popup.js` PORTAL_FILES and `config/allowlist.js` portalOrigins; live test pending). Text selectors re-confirmed live 2026-12-16; see the config header for what stays manual and why. Review fixes 2026-12-16: anchored edit-page matcher; block-all on every panel including the nameless `input.search` boxes of the custom dropdowns (the hidden value inputs were never scanned); mobile phone manual (the `da-phone` box sits beside a staff-set dial selector); passport/ID number fills only while the Passport value of `profile-extras_extra@18` is checked and is blocked in the ID and neither states (radio values Passport/ID verified live; counts checked with the checked property toggled transiently, then restored, no save). Live counts: Profile 3 fillable of 13 visible fields (4 with Passport checked), Contacts 3 of 5, nationality dropdown open 3 of 14 with its search box blocked. Full mapping (2026-12-16, later the same day): custom dropdowns, ISO text dates, Contacts, the education block, Languages, Employment and Other panels now fill; see the Full mapping section below. Where earlier text differs, the config and that section win.

## Full mapping (2026-12-16)

Now fills, by panel: Profile names, preferred name, date of birth (YYYY-MM-DD), passport or ID issue and expiry dates (YYYY-MM-DD), passport country of issue and passport number, each only while the Passport radio is checked; salutation, gender (M/F/X codes), nationality, citizenship, residence and birth country through the custom dropdown filler (strict country gating; citizenship derived from nationality, birth country from the CRM country of birth with nationality only when absent, passport country of issue from nationality; the country widgets render their long item lists as anchor items with no data-value, the hidden input holding a code, and the filler counts the fill only when the strict-picked item shows exactly in the display and the hidden code changed for that item). Contacts: house number and street name (leading number token only), city, postcode, country dropdown, and mobile national part only when the CRM number's country code matches the dial code shown in the field. Education block 1: institution, programme name, awarded qualification, graduation month/year (YYYY-MM) and level dropdown code only for a clear bachelor, master or doctoral degree name (a diploma or any other qualification name stays manual), under a record-group guard that treats a stored YYYY-MM and a CRM Month YYYY as the same date (the template clone and later blocks never fill). Languages: English qualification radio only for exact exam names (IELTS, TOEFL, B2 First/FCE, C1 Advanced/CAE); every other test name, including Trinity, stays manual. Employment: LinkedIn URL. Other: funding radios for self-funded and student-loan CRM values only, and UK immigration status derived from residence plus nationality, with passport evidence required for either answer that claims a passport.

Stays manual: Priorities programme choice; passport-or-ID type radio (staff answer first); previously-studied radio and student id; first-language radio (the CRM copy holds no first-language key); exemption checkboxes; motivation letter (per-programme applicant writing, never the CRM statement); UKVI share code and disability disclosure (sensitive); education country and language-of-instruction dropdowns (no CRM source); checklist uploads; Save as a draft and Submit. The mobile box also stays blank when the shown dial code differs from the CRM number's country code, until staff set the dial selector.

Live verification (2026-12-16, PinchTab sams-inventory, fake in-page values on the test draft, reloads discarded): Profile custom dropdowns and ISO dates, Contacts address, Education block 1 (template untouched), Languages, Other and Employment panels all checked control by control. The mobile box was prefilled on the test draft, so its national-part fill was not exercised live. Real CRM Copy to Bristol fill remains for the lead to run.

Autofill stays enabled on Bristol by user decision (2026-12-16), even though this portal autosaves drafts: a fill left sitting on the page for some minutes autosaved to the test draft in live testing, so check fills promptly and reload to discard test fills. No code change follows from this note; the user keeps Autofill on for Bristol with that autosave behaviour accepted.

Repair round 3 (2026-12-16): the country dropdown regression (nationality, birth country, passport issue country and citizenship blank after the round 2 repair) was traced live to two round 2 changes in the custom dropdown filler: item clicks went through the link guard, which refuses anchor items, and the Bristol country lists render as anchor items; and the fill verification required the hidden value to equal the item text or data-value, while these items carry no data-value and the hidden input holds a country code. Both are fixed in the engine (anchor dropdown items are options, and a changed code verifies when the display shows the picked item) with strict country picking unchanged. Verified live with the real popup Copy and Autofill on the same Campora record as the retest fingerprint: nationality, birth country and passport issue country filled the strict-picked item, and citizenship filled the same item after its prefilled draft value was cleared with the widget eraser. Discard note: a prompt reload discards fills, but a fill left on the page for some minutes autosaved to the test draft this round, so reload promptly after checking. The filled widgets and dates were cleared again afterwards and confirmed blank after reload.

## Round 2 multi-record (2026-12-18)

Education blocks 2 and 3 now fill simultaneously from suffixed CRM record keys, superseding the ENGINE-BLOCKER note in the recheck below. Live evidence (PinchTab `sams-inventory`, headless, test draft only; persisted session, no password attempt needed; panel buttons only, never Previous/Next/Save/Submit):

- Sign-in: OK (persisted DreamApply session on the test draft).
- Reveal-only inserts on the Education panel (`#/9`): starting DOM held only the template clone (8 `template_` controls). Inserting blocks one by one gave, per real block, 8 controls: `:N_#`, `:N_level`, `:N_institution`, `:N_programme_name`, `:N_programme_award`, `:N_graduation_date-short` (placeholder `YYYY-MM` in every block), `:N_country`, `:N_language`, for N = 1, 2, 3. Template clone stayed at 8 throughout.
- Direct-code probe with fake values: filling the four text boxes of blocks 2 and 3 (`Probe`) set only those controls (block 2 and block 3 arrays each showed the four text fields populated); block 1 and the template clone stayed empty. Reloaded promptly afterwards (this portal autosaves): back to template-clone only, all inserted blocks and probe values discarded.
- Config-selector probe (selectors generated from the edited `config/portals/bristol.js`): with blocks 1-3 revealed, every suffixed selector matched exactly 1 control — `institutionName2/3`, `major2/3`, `degree2/3`, `endDate2/3` (text overrides), `qualificationLevelCode2/3` (level dropdowns) — while `_country` inputs numbered 4 (blocks 1-3 plus template) and `_language` inputs 4, all kept blocked. Reloaded promptly again; template only afterwards.

Mapping added: `institutionName2/3`, `major2/3`, `degree2/3`, `endDate2/3` text overrides (`:2_` / `:3_` name patterns), `qualificationLevelCode2/3` custom dropdowns (level code derived per record from that record's `degree2`/`degree3` by the engine suffixed derivations), `endDate2/3` `YYYY-MM` text dates, and one `recordGroups` guard per block keyed on the suffixed keys (a block holding another record's values stays manual whole). The generic `:2_` / `:3_` blocks were removed; the template-clone block (`[name*='template_']`, never mapped), the index (`:N_#`, caught by the block-all), and the country/language blocks remain. The popup stepper is suppressed for Education history on this portal by the engine suffixed-section check, so block 1 keeps record 1 in the same Autofill.

Still manual on Education: institution country and language-of-instruction dropdowns in every block (no CRM source; the Previous Study Abroad country is a different record), and the `:#` index controls (portal bookkeeping, block-all). Everything else in the recheck below stands unchanged.

Pending after the operator `/build`: real CRM Copy → Bristol Autofill with a multi-record applicant, confirming blocks 1-3 fill in one pass and the level codes derive per record.

## Full-coverage recheck (2026-12-18)

Operator rule applied: a field the portal asks with a matching pullable CRM/Campora source is mapped; manual only for no source, different semantics, an unsettable control, or Save/Submit. Certainty guards and existing-values-win unchanged. Where earlier text above differs, this section and the config win.

Live walk (PinchTab `sams-inventory`, headless, test draft only, nothing saved/submitted; panel buttons only, never Previous/Next/Save/Submit): sign-in OK via the DreamID email step then the test password (no one-time email link was needed). Panels walked: Priorities, Profile (`#/3`), Contacts (`#/5`), Education (`#/9`), Languages (`#/11`), Employment (`#/12`), Motivation (`#/16`), Other (`#/20`), Checklist (`#/21`), Documents (`#/19`). Counts below are direct PinchTab control counts on the active panel (inactive panels render no controls in this walk). One education block was inserted reveal-only to count its fields, then discarded by immediate reload (this portal autosaves; reload promptly). No values are recorded here.

- **Profile: 18 asked control groups; 15 mapped, 3 manual.** Mapped: salutation, given, middle, family, gender, nationality, citizenship, residence, date of birth, birth country (custom dropdowns/text as in the config), preferred name, and passport number / issue date / expiry / issue country while the Passport radio state is checked. Manual: passport-or-ID type radio (staff answer first; the scoped fills key off it), previously-studied radio, previous Bristol student ID (no CRM key; the SAMS lead id is a different identifier and must never be written there). Direct counts on Profile: each named text/hidden control = 1 (passport-type radio name = 2 options, previously-studied name = 2 options), `input.search` = 7 (the seven dropdown widgets).
- **Contacts: 6 asked fields; all 6 mapped.** Street, house number, city, postcode, country dropdown, mobile. Mobile confirmed staff-set dial selector: only the national `da-phone` box is mapped, gated on the CRM number's country code matching the dial code shown in the field, and the hidden paired mobile value stays blocked (the widget syncs from the visible box). Email is an account link, not a form field: nothing to map. Direct counts on Contacts: each address control = 1, `input.da-phone` = 1, hidden mobile paired input = 1.
- **Education block 1: 7 asked fields; 5 mapped, 2 manual.** Mapped: institution, programme name, awarded qualification, graduation month/year, level dropdown (degree-name derivation only). Manual: institution country dropdown and language-of-instruction dropdown (no CRM source: Education History carries no country/language column, and the Previous Study Abroad country is a different record that must not be reused). Direct counts on the revealed block: each `:1_` control = 1, template-clone controls = 12, `:2_` / `:3_` controls = 0 until staff insert further blocks.
- **Languages: first-language radio manual** (the reader never emits `englishFirstLanguage`; the CRM Profile holds no first-language row today — SOURCE-BLOCKER below), **English qualification choice mapped** (exact exam-name derivation only), **3 exemption checkboxes manual** (attestations; the engine never fills checkboxes).
- **Employment: LinkedIn box now MANUAL (changed this round).** SOURCE-BLOCKER verified: no reader emits `linkedinUrl` today — `config/crm-source.js` has social labels for Skype/WhatsApp/Facebook/Instagram/Telegram/Twitter etc. but no LinkedIn label, and Campora's output keys exclude it. The override was removed and the box blocked explicitly; it fills nothing today. Spec (shared edit, not made here): add a LinkedIn label mapping to `linkedinUrl` in `config/crm-source.js` if/when the CRM social-contact form shows that label, add `linkedinUrl` to `CAMPORA_OUTPUT_KEYS` in `src/crm-reader.js` only if Campora exposes it, then restore the Bristol override `linkedinUrl: ["input[name='career-extras_extra@11']"]`, drop its block line and restore its block-all exception. **Parent integration (2026-12-18, same day):** spec applied in part — LinkedIn labels added to `config/crm-source.js` only (CRM-only source: Campora has no LinkedIn producer, so no Campora output key), Bristol LinkedIn override restored (explicit block dropped, block-all exception restored). **Codex review correction (2026-12-18):** the previousName/first-language label additions made alongside were reverted (full-name vs surname provenance merge; first-language value shape unverified), and no Campora output keys were ultimately added. Live LinkedIn pull remains unverified until a real CRM Copy shows a LinkedIn field; `previousName` (Chester) and `englishFirstLanguage` (Bristol/Keele radios stay blocked until their option values are live-recorded) are not force-unblocked by this.
- **Motivation: manual, no source.** The per-programme motivation textarea inventoried 2026-12-15 (`motivation_course=…`) was absent from the DOM in this walk (direct count: `textarea` = 0, motivation selector = 0 on `#/16`); its block line is retained. No reader supplies statement text, and the CRM statement must never be substituted.
- **Other: funding radios mapped-gated, UK immigration status derived; UKVI share code and disability disclosure manual (sensitive, no settling source).** These controls were also absent from the DOM in this walk (each inventoried `misc-extras_extra@…` selector = 0 on `#/20`, after wait and scroll); the 2026-12-16 live-verified selectors and derivations are retained unchanged. Re-verify live at the next real Copy run.
- **Uploads: inventory only.** Direct count `input[type='file']` = 0 on every panel walked. Checklist upload tasks (5 blocking tasks per the 2026-12-15 inventory) and the Documents panel expose no file input to map; staff upload in the portal UI. Nothing was attached or opened.
- **Newly mapped this round: none at walk time.** The 2026-12-16 full mapping already covers every asked field with a pullable source except LinkedIn, which moved mapped → manual on the failed source check above (net −1 at walk time; parent integration same day restored it after adding the CRM LinkedIn label, CRM-only source — see above).
- **ENGINE-BLOCKER — education blocks 2/3:** ~~the reader copies suffixed record keys (`institutionName2`, `major2`, `degree2`, dates, up to 5 records) and the popup stepper can re-aim block 1 at a chosen record, but the engine has no simultaneous record-offset fill~~ **Superseded by Round 2 (see the Round 2 section above):** simultaneous suffixed fill is mapped and live-probed; blocks 2/3 are unblocked under per-block record-group guards, and the template clone still never fills.
- **SOURCE-BLOCKER — first language:** if the CRM ever shows a first-language value, the shared reader must emit `englishFirstLanguage` first; Bristol would then map `languages-extras_extra@8` after a live check of its radio values (not yet recorded). Until then it stays blocked/manual.

Pending after the operator `/build`: real CRM Copy → Bristol Autofill on the test draft (the 2026-12-16 live checks used fake in-page values; the mobile national-part fill and the Other-panel controls still have no live Copy evidence).

DreamApply: one application form at `/application/edit/id/<id>` whose sections are hash-routed panels (Priorities, Profile, Contacts, Education, Languages, Employment, Motivation, Other, Checklist, Documents); panel DOM for all steps ships together (inactive panels hidden - scope by visible panel). Dropdowns are Semantic-UI Vue search-selects: a visible text/display div plus a **hidden input carrying the value** (`name` is the field key; `id` is empty). Required is shown by a `` icon suffix in labels (not `*`). Previous/Next/Save as a draft/Submit buttons appear top and bottom of every panel - none pressed.

Generic-engine baseline (2026-12-14, first page Profile): blank 16, filled 0, eligible-missed 16 (extension host permission missing; browser inventory unaffected). Session persisted on 2026-12-15 exactly as on 2026-12-14.

## Journey / section shape

| Nav label | Path / route | Status |
|---|---|---|
| Front page / My applications | `/` → `/applicant/applications` | Inventoried (1 application, programme preselected; Edit/View/Delete links - Delete not pressed) |
| Priorities | panel (initial) | Inventoried shape (chosen programme row, move/remove, Add more choices; at limit) |
| Profile | `#/3` | Inventoried |
| Contacts | `#/5` | Inventoried |
| Education | `#/9` (+ insert-block form) | Inventoried (one empty block inserted to reveal fields; draft-save buttons never pressed) |
| Languages | `#/11` | Inventoried |
| Employment | `#/12` | Inventoried |
| Motivation | `#/16` | Inventoried |
| Other | `#/20` | Inventoried |
| Checklist | `#/21` | Inventoried shape (5 blocking upload tasks; no controls) |
| Documents | `#/19` | Inventoried shape (empty-state text only) |
| Submit | button on every panel | Shape only (never pressed) |

## Priorities (panel 1)

No form controls. Shows the chosen programme (deadline text) with move up/down + remove; `Add more choices` link; text "You have reached the limit. If you want to change your priorities, you need to remove some choices from the list." Programme choice itself happens in the course catalogue (`/courses/course/<slug>`), not here.

## Profile (`#/3`)

Prefilled (values not recorded): Given name, Family name (text), Citizenship dropdown (hidden value set). Blank: salutation, middle name, gender, nationality, residence, date of birth, birth country, all passport/ID fields. Panels warns: name exactly as passport; avoid special characters `,./';[=-!“£$%^&()_+-=` in fields.

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| hidden `input[name=profile_name_salutation]` + `.ui.dropdown` | Salutation | search-dropdown (5: Mr, Ms, Mrs, Dr, Miss - item text "Mr Mr." style value+label) | not marked | `title` | Custom widget, not `<select>` |
| `input[name=profile_name_given]` | Given name  | text | Yes (icon) | `givenName` | Prefilled |
| `input[name=profile_name_middle]` | Middle name | text | No | `middleName` | |
| `input[name=profile_name_family]` | Family name  | text | Yes (icon) | `familyName` | Prefilled |
| hidden `input[name=profile_gender]` + dropdown | Gender | search-dropdown (3: M Male, F Female, X Other) | not marked | `gender` | Stored values are M/F/X codes |
| hidden `input[name=profile_nationality]` + dropdown | Nationality | search-dropdown (218 items; first 8: Afghanistan, Åland Islands, Albania, Algeria, American Samoa, Andorra, Angola, Anguilla) | not marked | `nationality` | Contains `United Kingdom` and British… labels (probes) |
| hidden `input[name=profile_citizenship]` + dropdown | Citizenship | search-dropdown (prefilled; count not opened) | not marked | `nationality`? (second country field - mapping decision needed) | Prefilled value present (not recorded) |
| hidden `input[name=profile_residence]` + dropdown | Country of residence | search-dropdown (250 items) | not marked | `countryOfResidence` | Items render async (text empty at first paint) |
| `input[name=profile_birth_date]` | Date of birth  | text, placeholder `YYYY-MM-DD` | Yes (icon) | `dateOfBirth` | ISO text, not split |
| hidden `input[name=profile_birth_country]` + dropdown | Country of birth | search-dropdown (250 items, first: United Kingdom, Afghanistan, Åland Islands…) | not marked | `countryOfBirth` | |
| `input[name=profile-extras_extra@18]` (`#ef-32-0/_1`) | Which form of ID are you providing? Passport / ID | radio | No | - | "Mandatory to provide full details of either Passport or Official ID" |
| `input[name=profile-extras_extra@23]` | Preferred Name if different from what is stated on Passport or ID | text | No | - (preferred name) | |
| `input[name=profile-extras_extra@26]` | Passport or ID Number  | text | Yes (icon) | `passportNumber` | |
| `input[name=profile-extras_extra@27]` | Passport or ID Date of Issue  | text, placeholder `YYYY-MM-DD` | Yes (icon) | `passportIssueDate` | |
| `input[name=profile-extras_extra@28]` | Passport or ID Expiry Date  | text, placeholder `YYYY-MM-DD` | Yes (icon) | `passportExpiryDate` | |
| hidden `input[name=profile-extras_extra@29]` + dropdown | Passport or ID Country of Issue | search-dropdown (not opened) | not marked | - | |
| `input[name=profile-extras_extra@30]` (`#ef-37-0/_1`) | Have you previously studied with the University of Bristol? No/Yes | radio | No | - | |
| `input[name=profile-extras_extra@31]` | If you have answered yes… previous University of Bristol Student ID (if applicable). | text | No | - | Visible regardless of radio |

## Contacts (`#/5`)

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `textarea[name=contact_address_street]` (id `contact_address_street`) | Street address | textarea | not marked | `location` (street part) | Order in DOM: street before house number |
| `input[name=contact_address_house]` | House number | text | not marked | `location` (house-number part) | Separate from street - join/split decision needed |
| `textarea[name=contact_address_city]` | City, town, village | textarea | not marked | `city` | Textarea, not text |
| `input[name=contact_address_postalcode]` | Postal code | text | not marked | `postcode` | |
| hidden `input[name=contact_address_country]` + dropdown | Country | search-dropdown (not counted on this panel; same country widget family as Profile's 250) | not marked | `countryName` / `permanentCountry` | |
| text input (paired with hidden `contact_telephone_mobile`) | Mobile | text | not marked | `phone` | Prefilled (hidden value set) |

No second/permanent-vs-correspondence address block, no email field (account email used), no county/state field.

## Education (`#/9`)

Empty list + `insert new block` button. Inserting (done reveal-only, no save button pressed) shows one block:

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `input[name=education_step=1145:1_institution]` | Official name of school / university / institution | text | not marked | `institutionName` | Block index `1` in name; step id `1145` in name |
| `input[name=education_step=1145:1_programme_name]` | Programme name | text | not marked | `major`? | |
| `input[name=education_step=1145:1_programme_award]` | Awarded qualification / degree | text | not marked | `qualificationTitle` / `degree`? | Free text (not the level dropdown) |
| text `…1145:1_graduation_date-short` | (Expected) graduation | text, placeholder `YYYY-MM` | not marked | `graduationYear` / `qualificationAwardDate` | Month/year text |
| hidden `…1145:1_level` + dropdown | (Level - label not exposed) | search-dropdown (5: BA Bachelor degree, MA Master degree, PD Doctoral degree, OQ Other qualification, NQ No qualifications - applying on basis of Work Experience) | not marked | `degree` (code-valued) | |
| hidden `…1145:1_country` + dropdown | (Country) | search-dropdown (not opened) | not marked | - (institution country) | |
| hidden `…1145:1_language` + dropdown | (Language of instruction) | search-dropdown (638 items; first 8: English, French, German, Gujarati, Polish, Punjabi, Scots, Spanish) | not marked | - | Multi-select displayed "Multiple languages" after interaction |

## Languages (`#/11`)

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `input[name=…]` radios `#ef-56-0/_1` | Is English your First Language? Yes/No | radio | not marked | - (no CRM first-language key) | |
| radios `#ef-57-0…4` | If you are not a native English speaker, do you have any of the following English language qualifications? IELTS / TOEFL / B2 First/FCE Cambridge English qualification / C1 Advanced Exam (CAE) Cambridge English qualification / No, I do not have any of the above | radio ×5 | not marked | `englishTestName` (test choice only) | No score/date fields on form |
| checkboxes `#ef-58-0…2` | I have completed a formal higher educational or professional qualification in English / I have completed at least 3 years of high school in an English-speaking country with English as an exam subject / I have been working in English for a number of years | checkbox ×3 | not marked | - | Exemption claims; manual |

## Employment (`#/12`)

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `input[name=career-extras_extra@11]` | Use this section to provide a link to your LinkedIn profile. If you prefer to upload a CV, you can do so in the Checklist section. | text | not marked | `linkedinUrl` | Mapped (CRM-only source; parent integration 2026-12-18). Only field; `insert new block` button present but adds no further visible fields (only this LinkedIn field observed). **No employer/title/dates/responsibilities fields** |

## Motivation (`#/16`)

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `textarea[name=motivation_course=11_general]` (id `motivation_course=11_general`) | Motivation letter (per-programme; word counter; 300-500 words) | textarea | not marked in DOM (word-count enforced in text) | - | Manual only; id embeds course id `11` |

## Other (`#/20`)

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| radios `#ef-77-0…4` | How do you plan to fund your studies? I am paying the tuition fees myself / I am applying for a student loan / I am being sponsored by my company / A friend or family member is paying my tuition fees / I don't know how I will pay the tuition fees | radio ×5 | not marked | `funding` (vocabulary differs from CRM funding list - mapping decision) | |
| radios `#ef-78-0…2` | UK Immigration Status: I live in the UK and have a British Passport / I do not live in the UK / I live in the UK and have an International Passport | radio ×3 | not marked | derived (residence + passport) | Application answer |
| `input[name=misc-extras_extra@33]` | Provide your UKVI share code beginning with an 'S' (for UK Residents who are International Passport Holders) | text | not marked | - | Sensitive; manual |
| hidden `input[name=misc-extras_extra@12]` + dropdown | Disability disclosure (intro: "You can use this section to disclose information about a disability.") | search-dropdown (11: A=No disability, B=Autistic spectrum disorder / asperges, C=Blind/partial sight, D=Deaf/partial hearing, E=Unseen disability, F=Mental health, G=Learning difficulty, H=Wheelchair/mobility, I=Other disability, J=Multiple disabilities, N=Not Known) | not marked | - | UCAS-style letter codes; sensitive; manual |

## Checklist (`#/21`) and Documents (`#/19`) - shapes only

Checklist: five tasks, each "blocks application": Proof of English language proficiency ("I have NOT yet taken a language test"), Entry qualification documents ("I have finished my undergraduate studies… final certificate with supplements"), Translation of documents, Passport or ID card, CV or LinkedIn profile. No form controls on the panel (uploads happen via tasks, not opened). Documents: "No documents have been uploaded… find the relevant tasks in the checklist to upload documents." No file inputs on either panel.

## Explicitly not auto-filled (candidate blocks)

Priorities move/remove/Add choices; Citizenship-vs-Nationality second country (until a rule decides); Passport/ID type radio + Country of Issue; Passport or ID Number unless the Passport radio is checked (review fix 2026-12-16); Mobile phone box and hidden mobile value (staff-set dial selector cannot be verified); every dropdown search box (`input.search`); previously-studied radio + previous student ID; instruction-language dropdown (638); level/country dropdowns in education block (codes/catalogues); first-language radio; English-qualification radio + exemption checkboxes; motivation textarea; funding radios (vocabulary mapping undecided); UK-immigration-status radios; UKVI share code; disability dropdown; checklist task uploads; Save as a draft / Submit buttons. (Parent integration 2026-12-18: funding, English qualification, scoped passport number and LinkedIn named above are now mapped — see the recheck section at the head of this doc, which wins where they differ.)

## Missing from portal surface

- No email/phone on Profile (mobile only on Contacts); no email field anywhere on the form.
- No separate permanent/correspondence addresses (single Contacts block).
- No referee fields, no employment-history fields (LinkedIn only), no English-test scores/dates.
- No middle-name issue: middle name exists here (unlike Cardiff Met).
- No funding amount/sponsor name fields.

## Mapping risks

- **Custom dropdowns, not `<select>`**: values live in hidden inputs (`profile_*`, `contact_*`, `education_step=*` names; element `id`s are empty - the earlier extract "ids" were names). Opening a dropdown renders `.item` rows asynchronously (country lists at 250 items); an engine must click-open, search, and click items, and must read the hidden input to verify.
- **All panels in one DOM**: inactive steps are hidden but present (30 controls on Profile alone incl. hidden pairs); scoping must be by visible panel hash step.
- **Name-embedded block ids**: education fields are `education_step=1145:1_*` (step id + block index in the name) and motivation is `motivation_course=11_general` (course id in name) - both vary per application/programme.
- **Two country-ish fields on Profile** (Nationality 218-list vs Citizenship prefilled) plus Residence (250) and Birth country (250, UK-first) - four distinct vocabularies/behaviours for country-derived CRM keys.
- **Icon-required markers** (`` font glyph) instead of `required` attrs or `*`.
- **Address order**: Street (textarea) precedes House number in DOM; city is a textarea; no county/state or second address.
