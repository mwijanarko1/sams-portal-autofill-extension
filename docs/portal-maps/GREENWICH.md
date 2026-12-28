# University of Greenwich portal field map

Mapping update: 2026-10-28. See [approved answer rules](APPROVED-RULES.md) for legal name, referee contacts and permanent/mailing address changes. Historical inventory and live-check dates below are unchanged. The new rules have synthetic extension coverage, not a new live run.

**Origin:** `https://nelson.gre.ac.uk`
**System:** Ellucian Banner Self-Service Admissions RELEASE 8.7.2
**Login used for inventory:** Admissions Login at
`/pls/prod/bwskalog.P_DispLoginNon` (Login ID + PIN)
**Inventory date:** 2026-10-23 (full re-inventory; supersedes the 2026-09 inventory)
**Config:** `config/portals/greenwich.js`
**Raw captures:** not in this repository (they can contain applicant-like data); this document records the inventory by result.

## Journey shape

After sign-in the application checklist is
`/pls/prod/bwskalog.P_DispIndex?appno=1`. The checklist links to ten sections:

| Section | Path (relative to `/pls/prod/`) | Controls |
|---|---|---|
| Name | `bwskanam.P_DispAppName?appno=1&wsct=NAME` | 10 |
| Employment / Supporting Info. | `bwskaess.P_DispAppEssay?appno=1&wsct=ESSAY` | 10 |
| Permanent Address | `bwskaadr.P_DispAppAddr1?appno=1&wsct=ADDR1` | 9 |
| Referee Details | `bwskaudf.P_DispAppUserDef?appno=1&wsct=ADDITIONAL` | 14 |
| Mailing Address | `bwskaadr.P_DispAppAddr2?appno=1&wsct=ADDR2` | 7 |
| Qualifications | `bwskapcl.P_DispQuals?appno=1&wsct=QUALS` | 100 |
| Statistical Information | `bwskaper.P_DispAppPersonal?appno=1&wsct=PERSONAL` | 22 |
| Previous / Current Education | `bwskapcl.P_DispAppPrvCollege?appno=1&wsct=PRVCOLLEGE` | 13 |
| Programme Information | `bwskapln.P_DispAppPlan?appno=1&wsct=PLAN` | 5 |
| Signature | `bwskanam.P_Signature?appno=1&wsct=SIGNATURE` | 2 |

Staff must sign in manually. The extension never fills Login ID/PIN, CAPTCHA, or clicks
Continue / Submit / Application is Complete / Signature.

The Permanent Address form is now **plain text** (`#addr1`, `#addr2`, `#addr3`, `#zip`,
`#city`, `#natn`, `#hometelno`, `#mobiletelno`, `#addrflag`). The older postcode-search
controls (`#searchzip`, `#search_btn`, address picker) no longer exist on this form.

## Page-by-page inventory

Required controls are marked **required** in the source inventory. "Blocked" means the
control is in `blockedControls` and is never written, even when a synonym matches its label.

### Name

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#pfx` | Title | select (8) | `title` | Mapped |
| `#fname` | First Name | text | `givenName` | Mapped |
| `#mname` | Middle Name | text | `middleName` | Mapped |
| `#lname` | Family Name | text | `familyName` | Mapped |
| `#plname` | Previous Name (first + middle + family) | text | `previousName` | Mapped |
| `#ud50` | Full Legal Name | text | `fullLegalName` | Joins available given, middle and family names |
| `#ud135` | Passport Number (Non EU applicants only) | text | `passportNumber` | Mapped |
| `input[name='ud1']` | Previously applied to Greenwich? | radio (Y/N) | — | Blocked: application answer |
| `#ud2` | Previous 9 digit ID / student number | text | — | Blocked: no CRM key |
| `#ud3` | International Agent 9 digit ID | text | — | Blocked: no CRM key (contains "state" in its label) |

### Employment / Supporting Info.

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#ud11` | Name and Address of Employer | textarea | `cvCurrentEmployer` | Mapped |
| `#ud16` | Description of Job / Nature of Employment | text | `cvCurrentJobTitle` | Mapped |
| `#ud12` | Full or Part Time? | radio (Y/N) | — | Blocked: application answer |
| `#bday_dd` | Employment Start Date | select | `cvWorkStartDate` | Split date |
| `#bday_mm` | Employment Start Date | select | `cvWorkStartDate` | Split date |
| `#bday_yyyy` | Employment Start Date | select | `cvWorkStartDate` | Split date |
| `#bday_dd2` | Employment End Date | select | `cvWorkEndDate` | Split date |
| `#bday_mm2` | Employment End Date | select | `cvWorkEndDate` | Split date |
| `#bday_yyyy2` | Employment End Date | select | `cvWorkEndDate` | Split date |
| `#p_sarstmt_desc` | Personal Statement (max 3950 characters) | textarea | `personalStatement` | Mapped |

### Permanent Address

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#addr1` | Address Line 1 | text | `permanentAddress` | Mapped on the permanent form only |
| `#addr2` | Address Line 2 | text | `permanentAddressLine2` | Mapped on the Permanent form only |
| `#addr3` | Address Line 3 | text | `permanentAddressLine3` | Mapped on the Permanent form only |
| `#zip` | Postcode / Zipcode | text | `permanentPostcode` | Mapped on the permanent form only |
| `#city` | City / Town | text | `permanentCity` | Mapped on the permanent form only |
| `#natn` | Country | select (249) | `permanentCountry` | Mapped on the permanent form only |
| `#hometelno` | Home Telephone No. | text | `phone` | Mapped |
| `#mobiletelno` | Mobile Telephone No. | text | `phone` | Mapped |
| `#addrflag` | Mailing address same as permanent? | radio (Y/N) | `mailingSameAsPermanent` | Derived only from two complete addresses; permanent form only |

### Referee Details

Three contacts now map to the CRM reference person on the referee form: `#ud17` uses `referenceName`, `#ud18` uses `referenceEmail`, and `#ud25` uses `referencePhone`. Applicant details never substitute for missing reference details. The other 11 controls remain blocked. All reference contacts stay blocked outside the expected form.

| Control | Label |
|---|---|
| `#ud17` | Name of Referee |
| `#ud18` | E-mail Address |
| `#ud19` | Address Line 1 |
| `#ud20` | Address Line 2 |
| `#ud21` | Address Line 3 |
| `#ud22` | City |
| `#ud23` | Postcode |
| `#ud24` | Country (select, 249) |
| `#ud25` | Telephone Number |
| `#ud26` | Fax Number |
| `#ud27` | Organisation Name |
| `#ud28` | Post / Occupation / Relationship to Applicant |
| `#ud29` | How long have you known this applicant / referee? |
| `#ud30` | Reference text (max 2000) |

### Mailing Address

The present-address keys below apply only to the Mailing form. A live check on 2026-11-04 showed that the Mailing page posts to `bwskaadr.P_ProcAppAddr1`, the same action as Permanent, so the action cannot tell them apart. The hidden `wsct` input does: `ADDR1` on Permanent, `ADDR2` on Mailing. The current URL can still name the previous page. An unknown form stays manual. It never falls back to permanent address data.

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#addr1` | Address Line 1 | text | `location` | Mapped |
| `#addr2` | Address Line 2 | text | `addressLine2` | Mapped on the Mailing form only |
| `#addr3` | Address Line 3 | text | `addressLine3` | Mapped on the Mailing form only |
| `#zip` | Postcode / Zipcode | text | `postcode` | Mapped |
| `#city` | City / Town | text | `city` | Mapped |
| `#natn` | Country | select (249) | `countryName` | Mapped |
| `#hometelno` | Home Telephone No. | text | `phone` | Mapped |

### Qualifications

Twenty identical rows. Each row has five controls:
`#ud<N>qualtype` (Level), `#ud<N>subject` (Subject including Modules or Units),
`#ud<N>grade` (Grade leave blank if pending), `#ud<N>month` and `#ud<N>year`
(Date Awarded / Expected), where `<N>` runs from 91 to 110.

| Row | Controls | CRM key | Status |
|---|---|---|---|
| Row 1 (`#ud91*`) | Level, Subject, Grade | `degree`, `major`, `grade` | Mapped |
| Row 1 date (`#ud91month`, `#ud91year`) | Date Awarded / Expected | `endDate`; `graduationYear` fallback | Split date |
| Rows 2-5 (`#ud92*`..`#ud95*`) | Level, Subject, Grade | `degreeN`, `majorN`, `gradeN` | Mapped inside the Qualifications form only; not yet verified live |
| Rows 2-5 dates | Date Awarded / Expected | `endDateN`; `graduationYearN` fallback | Split date, visible selects only; not yet verified live |
| Rows 6-20 (`#ud96*`..`#ud110*`) | Level, Subject, Grade, Month, Year | None | Blocked: the readers copy at most five education records |

Row N takes education record N. A row from 2 to 5 that holds a value its record does not match stays manual whole. This includes a select whose option text differs from the CRM text, so a row the extension filled can stay untouched, and unlisted, on a second Autofill. Rows 2 to 5 also stay manual while row 1 holds anything that does not match the first record, so a draft that already has a later record in row 1 does not get it twice. A record with no end date is compared by its graduation year. While rows 2 to 5 are on the page, the popup record choice does not move records into row 1. Previous / Current Education still uses the chosen record.

### Statistical Information

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#email` | E-mail Address | text | `email` | Mapped |
| `#dup_email` | Verify e-mail address | text | `email` | Mapped |
| `#gender` | Gender | select (3) | `gender` | Mapped |
| `#bday_dd` | Date of Birth | select | `dateOfBirth` | Split date |
| `#bday_mm` | Date of Birth | select | `dateOfBirth` | Split date |
| `#bday_yyyy` | Date of Birth | select | `dateOfBirth` | Split date |
| `#ethn` | Ethnicity | select (20) | `ethnicity` | Mapped |
| `#medi` | Disability / Special Needs | select (10, multi) | — | Blocked: sensitive |
| `#ud80` | Other disability details | text | — | Blocked: sensitive |
| `#ud4` | Have you been in care? | radio | — | Blocked: sensitive |
| `#ud5` | Parents attended Higher Education? | radio | — | Blocked: application answer |
| `#ud204` | First UK entry is date of birth? | checkbox | — | Blocked (never filled) |
| `#euk_dd` | Date of First Entry to the UK | select | — | Blocked: not the same value as DOB |
| `#euk_mm` | Date of First Entry to the UK | select | — | Blocked |
| `#euk_yyyy` | Date of First Entry to the UK | select | — | Blocked |
| `#ud60` | Country of Birth | select (256) | `countryOfBirth` | Mapped |
| `#ud65` | Nationality | select (253) | `nationality` | Mapped |
| `#ud70` | Area of Permanent Residence | select (513) | `currentDomicile` | Mapped; derived from the CRM address country, fills only when a live option matches |
| `#ud35` | Who do you expect to pay your fees? | select (13) | `funding` | Mapped through `valueMaps`: only self-funded fills ("Entire cost of tuition fees is paid by private finance."); other CRM funding values stay for staff |
| `#ud8` | Dates unavailable for interview | text | — | Blocked: contains "State" in its label |
| `#ud40` | Confidential Contact Name | text | — | Blocked: nominated access |
| `#ud45` | Confidential Contact Password | text | — | Blocked: nominated access |

### Previous / Current Education

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#col_name` | Institution Name | text | `institutionName` | Mapped |
| `#addr1` | Street1 | text | — | Blocked: institution address |
| `#addr2` | Street2 | text | — | Blocked |
| `#addr3` | Street3 | text | — | Blocked |
| `#city` | City | text | — | Blocked: institution address |
| `#zip` | Postcode | text | — | Blocked: institution address |
| `#natn` | Country | select (249) | — | Blocked: institution address |
| `#beg_date_dd` | Attended From | select | `startDate` | Split date |
| `#beg_date_mm` | Attended From | select | `startDate` | Split date |
| `#beg_date_yyyy` | Attended From | select | `startDate` | Split date |
| `#end_date_dd` | Attended To | select | `endDate` | Split date |
| `#end_date_mm` | Attended To | select | `endDate` | Split date |
| `#end_date_yyyy` | Attended To | select | `endDate` | Split date |

The CRM supplies education dates as month/year (for example `September 2016`). Month and year
fill; the day select stays manual because the CRM has no day.

### Programme Information

| Control | Label | Type | CRM key | Status |
|---|---|---|---|---|
| `#p_month` | Month/Year of Entry (month) | select (12) | `preferredIntake` | Split date; intake is derived from the CRM start month and year |
| `#p_year` | Month/Year of Entry (year) | select (2026-2028) | `preferredIntake` | Split date |
| `#p_program_code` | Programme of Study | select (237 after intake) | `preferredCourse` | Mapped |
| `#p_mode_poe` | Mode/Point of Entry | select (14 after programme) | `preferredRoute` | Mapped |
| `#ud138` | Teacher-training subject(s) | text | — | Blocked: no CRM key |

The CRM sends a start month and a start year, never an intake. The engine joins them (`September 2027`) when the portal maps `preferredIntake`.

Programme is a three-step cascade and fills over successive Autofill passes:

1. Pass 1 fills Month/Year of Entry (`preferredIntake`). The Programme select now loads 237 options.
2. Pass 2 fills Programme (`preferredCourse`). The Mode/PoE select now loads 14 options.
3. Pass 3 fills Mode/Point of Entry (`preferredRoute`).

Verified live on 2026-10-23. Each pass is a draft-only UI change; the extension never saves.

### Signature

| Control | Label | Type | Status |
|---|---|---|---|
| `#ud130` | I agree to the Terms and Conditions | checkbox | Blocked |
| `#ud131` | I have read the Guidance Notes | checkbox | Blocked |

## Split dates

| CRM key | Page | Controls |
|---|---|---|
| `dateOfBirth` | `bwskaper.P_DispAppPersonal` | `#bday_dd`, `#bday_mm`, `#bday_yyyy` |
| `cvWorkStartDate` | `bwskaess.P_DispAppEssay` | `#bday_dd`, `#bday_mm`, `#bday_yyyy` |
| `cvWorkEndDate` | `bwskaess.P_DispAppEssay` | `#bday_dd2`, `#bday_mm2`, `#bday_yyyy2` |
| `startDate` | `bwskapcl.P_DispAppPrvCollege` | `#beg_date_dd`, `#beg_date_mm`, `#beg_date_yyyy` |
| `endDate` | `bwskapcl.P_DispAppPrvCollege` | `#end_date_dd`, `#end_date_mm`, `#end_date_yyyy` |
| `endDate` | `bwskapcl.P_DispQuals` | `#ud91month`, `#ud91year` |
| `graduationYear` | `bwskapcl.P_DispQuals` | `#ud91year` |
| `endDate2`..`endDate5` | `bwskapcl.P_DispQuals` | `#ud92month`/`year` to `#ud95month`/`year` |
| `graduationYear2`..`graduationYear5` | `bwskapcl.P_DispQuals` | `#ud92year` to `#ud95year` |
| `preferredIntake` | `bwskapln.P_DispAppPlan` | `#p_month`, `#p_year` |

`#bday_*` is Date of Birth on Statistical Information but Employment Start Date on
Employment / Supporting Info. The page and form patterns keep the two uses apart.

## Explicitly not auto-filled

| Control | Reason |
|---|---|
| Previous student number, agent ID | No matching university/agency source |
| Address Line 2/3 outside the Permanent and Mailing forms | Blocked: institution address |
| Full/Part Time | Application answer |
| Unsupported referee fields | No reference address, organisation, fax or reference-text source |
| Disability, care status, parents' HE, UK entry dates | Sensitive or application-specific |
| Confidential contact name/password | Nominated access |
| Qualification rows 6-20 | The readers copy at most five education records |
| Institution address on Previous Education | Must not take the applicant address |
| Teacher-training subject | No CRM key |
| Signature checkboxes, Continue/Submit | Draft-only policy |

## Blocked controls found in live checks

The live run showed four mis-fills in an earlier config. The config now blocks or scopes these controls:

| Field | Earlier behaviour | Now |
|---|---|---|
| `#ud3` agent 9-digit ID | Filled with the CRM county, because its label contains "state" | Blocked |
| `#addr2` address line 2 | Filled with the full address when line 1 already had a value | `location` is scoped to `#addr1`. `#addr2` and `#addr3` are blocked. |
| `#ud8` interview dates | Filled with the CRM county, because its label starts "State any dates…" | Blocked |
| `#ud138` teacher-training subject | Filled with the CRM major | Blocked |

Qualification award month and year and the education attendance dates used to stay blank or receive an unsplit month-year string in a day select. Both now use split-date specs.

A screenshot audit on 2026-10-23 added two more selector fixes. The mailing-same radios are blocked by `input[name='addrflag']`. The "From Birth" checkbox is blocked by `input[name='ud204']`, because the live control has no ID. Both were checked live as blocked.

## Tests and live checks

- **Live inventory.** An authenticated session, all ten sections, on 2026-10-23, including the populated values of the existing application.
- **Live engine run (synthetic CRM map, 2026-10-23).**
  - Name filled middle and previous name. Existing title, names, and passport were kept. The agent-ID mis-fill is gone.
  - Employment filled employer, personal statement, and work start month and year.
  - Permanent and Mailing Address matched only line 1, city, postcode, country, and phone. Address lines 2 and 3 stayed untouched.
  - Statistical filled gender, nationality, birth country, ethnicity, the email pair, funding, and the split date of birth. `#ud70` matched only when the residence option exists.
  - Qualifications filled row 1 and the award month and year. Rows 2 to 20 stayed empty.
  - Previous Education filled the institution and both attendance month and year ranges.
  - Programme filled intake, then programme, then mode, in three passes.
- **Automated tests.** `test/greenwich.test.js`, and the Greenwich cases in `npm run test:e2e`.
- **Not done.** A live CRM Copy to Autofill run with a real profile. Sanitized HTML fixtures of the real pages.
