/* Shared matching configuration. Loaded before the engine. */
if (!globalThis.SAMS_SYNONYMS) {
// ─── Common stopwords excluded from word-overlap scoring ─────────────

const STOPWORDS = new Set([
  "a", "an", "the", "in", "on", "at", "to", "of", "for", "by", "or",
  "and", "is", "if", "as", "it", "be", "no", "not", "do", "up",
  "name", "date", "number", "no", "nbr", "type", "id", "code", "ref",
  "info", "details", "desc", "description", "other", "please",
  "enter", "select", "choose", "add", "new", "your", "our",
  "field", "value", "label", "text",
  "application", "form", "section", "page", "required", "optional",
]);

// ─── Synonym map (CRM key → human-readable label patterns) ──────────
// Each key maps to an array of label text patterns that might appear on
// portal forms. Patterns are normalized for comparison.
// Includes common UK admissions / e:Vision / Salesforce agent-portal labels.

const SYNONYM_MAP = {
  // ── Name ──────────────────────────────────────────────────────────
  givenName: [
    "first name", "firstname", "forename", "forenames", "given name",
    "given names", "first/given name", "legal first name",
    "first given name", "applicant first name", "student first name",
    "preferred first name", "christian name",
    // Salesforce API names (Sunderland Online Applications)
    "firstname", "first_name", "givenname",
  ],
  familyName: [
    "last name", "lastname", "surname", "family name",
    "surname/family/last name", "legal last name", "family/surname",
    "applicant surname", "student surname", "applicant last name",
    "lastname", "last_name", "surname",
  ],
  middleName: [
    "middle name", "middle initial", "middle", "middle names",
    "middle name(s)", "middlename", "middle_name",
  ],
  // ── Personal ──────────────────────────────────────────────────────
  dateOfBirth: [
    "date of birth", "dob", "birth date", "birthdate",
    "birth day", "birthday", "date of birth (dob)",
    "applicant date of birth", "date of birth dd/mm/yyyy",
    "birth date", "dateofbirth", "date_of_birth",
  ],
  gender: [
    "gender", "sex", "gender identity", "legal gender",
    // Ulster University QA (apply.qahighereducation.com) live label / API name
    "sex identifier", "sex_identifier", "sexidentifier",
  ],
  maritalStatus: ["marital status", "marriage status", "civil status"],
  nationality: [
    "nationality", "citizenship", "country of citizenship",
    "country of origin", "country of nationality",
    "nationality / citizenship", "passport nationality",
  ],
  // Ulster QA Personal Details (live audit 2026-07-31)
  ethnicity: [
    "ethnicity", "ethnic origin", "ethnic background",
    "ethnic group", "ethnicity / ethnic origin",
  ],
  dependants: [
    "dependants", "dependents", "number of dependants",
    "do you have dependants", "dependent children",
  ],
  currentDomicile: [
    "current domicile", "domicile", "country of domicile",
    "permanent domicile", "current_domicile",
  ],
  previouslyApplied: [
    "previously applied", "have you previously applied",
    "previously applied for or enrolled",
    "applied for or enrolled onto a course with ulster",
    "qahe partner", "previous application",
  ],
  previousName: [
    "previously been known by any other name",
    "known by any other name", "previous name",
    "other name", "former name", "alias",
  ],
  holdsUkOrIrishPassport: [
    "uk/irish passport", "uk or irish passport", "british or irish passport",
    "do you have a uk/irish passport",
  ],
  everHeldUkVisa: [
    "ever held a uk visa", "held a uk visa", "have you ever held a uk visa",
    "uk visa of any type", "ever held a uk visa of any type",
  ],
  ukNational: [
    "uk national", "british national", "are you a uk national",
  ],
  referenceFirstName: [
    "referee first name", "reference first name", "referee given name",
  ],
  referenceLastName: [
    "referee last name", "reference last name", "referee surname", "reference surname",
  ],
  houseNumber: [
    "house number", "house name", "house number/name", "building number",
  ],
  streetName: [
    "street", "street name",
  ],
  // ── Contact ───────────────────────────────────────────────────────
  location: [
    "location", "address", "street address", "current address",
    "permanent address", "residence", "home address",
    "mailing address", "postal address", "correspondence address",
    "address line 1", "address line1", "line 1", "line1",
    "residential address", "permanent residence",
    "house/flat number and street", "house flat number and street",
    "mailingstreet", "mailing street", "street",
  ],
  city: [
    "city", "town", "city/town", "city name", "town/city",
    "town or city", "mailingcity", "mailing city",
  ],
  state: [
    "state", "province", "region", "state/province",
    "county", "territory", "county/state",
  ],
  postcode: [
    "postcode", "zip code", "zip", "postal code",
    "post code", "zip/postal code", "uk postcode",
    "mailingpostalcode", "mailing postal code", "mailing postcode",
  ],
  countryName: [
    "country", "nation", "country of residence",
    "country code", "country of permanent residence",
    "home country", "residence country", "mailing country",
  ],
  phone: [
    "phone number", "telephone number", "mobile number",
    "contact number", "phone", "telephone", "mobile",
    "cell", "tel", "cell phone", "mobile phone",
    "mobile telephone", "home telephone", "contact telephone",
    "primary phone", "daytime telephone", "mobilephone", "mobile_phone",
    // Ulster QA: national number fields (country code is separate combobox)
    // exact "phone" / "mobile" labels handled carefully in matchScore
  ],
  email: [
    "email address", "e-mail address", "email", "e-mail",
    "contact email", "primary email", "applicant email",
    "student email",
  ],
  funding: [
    // Main funding combobox only, NOT "Other funding source" free-text
    // (that field is Otherfundingsource__c and must stay empty for Self-Funding)
    "how are you intending to fund this programme",
    "how are you intending to fund this program",
    "how are you intending to fund",
    "intend to fund",
    "programme funding",
    "program funding",
    "tuition funding",
    "funding source",
    "fundingsource",
    // bare "funding" is OK for exact label; guarded against "other funding" below
    "funding",
    // Ulster QA live radio group (ego-browser 2026-07-31)
    "fee payment method", "fee_payment_method", "feepaymentmethod",
  ],
  phoneCountryCode: [
    "phone country code", "mobile country code",
    "telephone country code", "country code phone",
    "dialling code", "dialing code", "intl dial code",
  ],
    // Only used when funding type is Other, leave empty for Self-Funding demos
  otherFundingSource: [
    "other funding source",
    "otherfundingsource",
    "otherfundingsource__c",
    "other source of funding",
    "please specify funding",
  ],
  // ── Sunderland / Salesforce-specific helpers ──────────────────────
  title: [
    // Do NOT use bare "title", it steals Employment "Job Title" (fills "Mr").
    // Exact label "Title" is handled via matchScore special-case below.
    "title/salutation", "salutation", "honorific",
    "mr/mrs", "name title", "title mr", "title mrs", "title miss",
    "applicant title", "personal title",
  ],
  highestQualification: [
    // Step 1 "Your details" only, do NOT include bare "qualification level"
    // (that label is Academic History and maps to qualificationLevel → Higher Education)
    "highest qualification", "highest education", "highest award",
    "uk masters degree", "highest academic qualification",
  ],
  hasUniversityDegree: [
    "do you have a university degree", "university degree",
    "have a degree", "hold a degree",
  ],
  hasTwoYearsWorkExperience: [
    "minimum of two years work experience",
    "two years work experience", "2 years work experience",
    "minimum two years",
  ],
  emergencyName: [
    "emergency contact", "emergency contact name", "emergency name",
    "emergency person", "next of kin", "next of kin name",
    "emergency contact full name", "nominated contact name",
  ],
  // Ulster QA NEW NOMINATED CONTACT modal (live 2026-07-31): First + Last, not full name
  emergencyFirstName: [
    "new contact first name", "new_contact_first_name",
    "emergency first name", "nominated first name",
    "contact first name", "emergency contact first name",
  ],
  emergencyLastName: [
    "new contact last name", "new_contact_last_name",
    "emergency last name", "nominated last name",
    "contact last name", "emergency contact last name",
  ],
  emergencyPhone: [
    "emergency phone", "emergency contact phone", "emergency telephone",
    "emergency contact number", "next of kin telephone",
    "nominated phone", "nominated contact phone",
  ],
  // Ulster modal label is "Phone Country Dialing Code" (not main "Phone Country Code")
  emergencyPhoneCountryCode: [
    "phone country dialing code", "country dialing code",
    "emergency phone country code", "nominated phone country code",
    "emergency dialing code", "phone country dialling code",
    "country dialling code",
  ],
  // ── Education (incl. Sunderland Academic History) ─────────────────
  institutionName: [
    "institution name", "school name", "college name", "university name",
    "institution", "school", "university", "college",
    "previous institution", "educational institution",
    "name of institution", "name of school", "name of university",
    "school attended", "attended institution",
    "institution attended", "alma mater",
    // Sunderland academic "Organisation" (university)
    "organisation", "organization", "academic organisation",
    "academic organization", "awarding institution",
    "awarding body", "place of study",
    // Ulster QA NEW EDUCATION HISTORY
    "education institution", "education institution name",
  ],
  degree: [
    "degree", "qualification", "degree qualification",
    "qualification name", "education level",
    "level of education", "highest qualification",
    "highest education", "level of study", "study level",
    "degree name", "degree awarded",
  ],
  qualificationLevel: [
    "qualification level", "level of qualification",
    "academic level", "he level",
    "nqf level", "rqf level",
    // avoid bare "education level" / "study level", those collide with other fields
  ],
  qualificationType: [
    "qualification type", "type of qualification",
    "award type", "degree type", "type of degree",
  ],
  major: [
    "major", "field of study", "area of study", "subject area",
    "major subject", "course of study", "study field",
    "academic program", "program of study", "discipline",
    "concentration", "specialization", "specialisation",
    // Sunderland
    "program title/subject", "program title", "programme title",
    "programme title/subject", "subject", "course title",
    "program title subject",
  ],
  grade: [
    // Prefer specific phrases, bare "class"/"result" over-match other fields
    "grade", "degree class", "degree classification",
    "classification", "final grade", "overall grade",
    "award class", "honours class", "honors class",
    "overall classification", "class of degree",
  ],
  awardStatus: [
    "award status", "status of award", "completion status",
    "qualification status", "degree status", "awarded",
    "completed", "result status",
    // Ulster Results radios: Completed | In Progress
    "results", "picklist results",
  ],
  studyCountry: [
    "country you studied in", "country of study",
    "study country", "country of education",
    "country studied", "studied in",
    // Ulster education modal: bare *Country (picklist_Country)
    "picklist country", "education country",
  ],
  studyDates: [
    "study dates", "study period", "dates of attendance",
    "education dates", "attendance dates", "study timeline",
    "date range",
  ],
  startDate: [
    "start date", "from date", "begin date",
    "commencement date", "enrollment date", "enrolment date",
    "date from", "month year from", "from month year",
    "start month year", "date started", "study from month year",
    // avoid bare "start", steals unrelated fields
  ],
  endDate: [
    "end date", "to date", "completion date",
    "finish date", "date ended", "date to", "graduation date",
    "month year to", "to month year", "end month year",
    "date finished", "study to month year",
  ],
  // Ulster QA year-only picklists (not full dates)
  studyStartYear: [
    "start year", "study start year", "education start year",
    "year started", "year from", "pickist start year", "picklist start year",
    "academic start year",
  ],
  studyEndYear: [
    "end year", "study end year", "education end year",
    "year ended", "year to", "picklist end year",
    "predicted end year", "end year or predicted",
    "end year (or predicted end year if in progress)",
    "academic end year",
  ],
  studyFromMonthYear: [
    "month year from", "from month year", "study from",
    "attendance from", "education from",
  ],
  studyToMonthYear: [
    "month year to", "to month year", "study to",
    "attendance to", "education to",
  ],
  graduationYear: [
    "graduation year", "year of graduation", "passing year",
    "year of passing", "completion year", "year completed",
    "year of completion",
  ],
  gpa: ["gpa", "grade point average", "gpa grade", "gpa score"],
  previousEducation: [
    "previous education", "prior education",
    "previous study", "past education",
  ],
  englishFirstLanguage: [
    "is english your first language", "english first language",
    "first language english", "native english",
    "english as first language",
  ],
  otherEnglishLanguageExperience: [
    // Prefer exact Sunderland label / API name, avoid bare "english" / "experience"
    // (those steal Job Title history "experience" or nationality autocomplete language)
    "other english language experience",
    "otherenglishlanguageexperience",
    "otherenglishlanguageexperience__c",
    "other english language evidence",
    "english language evidence",
    "english proficiency details",
  ],
  // ── Passport / Identity ───────────────────────────────────────────
  passportNumber: [
    "passport number", "passport no", "passport",
    // Ulster QA / Salesforce identity docs often label passport as Document Number
    "document number", "document no", "document #",
    "passport document number", "identity document number",
  ],
  passportIssueDate: [
    "passport issue date", "date of issue", "issue date",
    "document issue date", "date of issue of document",
  ],
  passportExpiryDate: [
    "passport expiry date", "expiry date", "date of expiry",
    "expiration date", "passport expiration",
    "document expiry date", "document expiry", "date of expiry of document",
  ],
  issuingAuthority: [
    "issuing authority", "issued by",
    "document issuing authority", "passport issuing authority",
  ],
  // ── English test ───────────────────────────────────────────────────
  englishTestName: [
    "english test name", "english proficiency", "english test",
    "proficiency test", "test name", "test type",
  ],
  overallScore: [
    "overall score", "total score", "overall band",
    "overall result",
  ],
  listeningScore: ["listening score", "listening band"],
  readingScore: ["reading score", "reading band"],
  writingScore: ["writing score", "writing band"],
  speakingScore: ["speaking score", "speaking band"],
  testDate: ["test date", "exam date", "date of test"],
  // ── Visa / Authorisation ───────────────────────────────────────────
  visaType: ["visa type", "visa category"],
  visaCountry: ["visa country", "country of visa"],
  visaStatus: ["visa status", "current visa status"],
  visaStartDate: ["visa start date", "visa valid from", "visa begins"],
  visaEndDate: ["visa end date", "visa valid until", "visa expires"],
  refusalReason: ["refusal reason", "refusal details", "reason for refusal"],
  workAuthorization: [
    "work authorization", "work permit", "sponsorship",
    "visa status", "authorization to work",
    "work eligibility", "right to work",
    "employment authorization",
  ],
  // ── CV / Employment (incl. Sunderland Employment History) ──────────
  cvEmploymentStatus: [
    "employment status", "current employment status",
  ],
  cvCurrentJobTitle: [
    "current job title", "job title", "position",
    "position title", "current position",
    "jobtitle", "jobtitle__c", "role title", "job role",
    // Sunderland Employment History label
    "*job title", "job title *",
  ],
  // Ulster QA NEW EMPLOYMENT HISTORY: *Employment Occupation (SOC combobox)
  occupation: [
    "employment occupation", "occupation", "job occupation",
    "occupational title", "soc occupation", "occupation title",
  ],
  cvCurrentEmployer: [
    "current employer", "employer", "company name",
    "organization", "company", "employer name",
    // Sunderland employment "Organisation" (employer)
    "organisation", "employing organisation", "employer organisation",
    "organisation__c", "workplace", "place of work",
    // Ulster Add New modal
    "new company name", "new_company_name",
  ],
    // Ulster optional: Employer's Name (contact person, not company)
  employerContactName: [
    "employer s name", "employers name", "employer's name",
    "new employer", "new_employer", "employer contact name",
    "manager name", "line manager",
  ],
  employerContactEmail: [
    "employer s email", "employers email", "employer's email",
    "employer email", "text employer email", "text_employer_email",
  ],
  employerContactPhone: [
    "employer s phone", "employers phone", "employer's phone number",
    "employer phone", "employer telephone", "employer contact phone",
  ],
  employmentCountry: [
    "employment country", "country of employment",
    "work country", "country of work", "employer country",
  ],
  cvWorkStartDate: [
    "work start date", "employment start date", "job start date",
    "started work", "employment from", "work from",
    "month year from", "from month year",
    "new start date", "new_start_date",
  ],
  cvWorkEndDate: [
    "work end date", "employment end date", "job end date",
    "ended work", "employment to", "work to",
    "month year to", "to month year",
    "new end date", "new_end_date",
  ],
  presentEmployment: [
    "present employment", "current employment", "currently employed",
    "still employed", "i currently work here", "present",
    "present__c",
    // Ulster checkbox
    "this is my current employment", "new this is my current employment",
  ],
  // Ulster *My Job Description (textarea)
  cvJobDescription: [
    "my job description", "job description", "role description",
    "position description", "description of role", "job duties summary",
  ],
    // Ulster *My Main Responsibilities (textarea), separate from job description
  mainResponsibilities: [
    "my main responsibilities", "main responsibilities",
    "key responsibilities", "main duties", "job responsibilities",
    "principal responsibilities", "responsibilities",
  ],
  cvYearsExperience: [
    "years of experience", "years experience", "work experience",
    "total experience",
  ],
  cvProfessionalSummary: [
    "professional summary", "summary", "profile summary",
    "personal statement",
  ],
  cvReferee1Name: [
    "referee name", "referee 1 name", "reference name",
    "referee", "reference contact",
  ],
  cvReferee1Email: [
    "referee email", "referee 1 email", "reference email",
  ],
  cvReferee1Phone: [
    "referee phone", "referee 1 phone", "reference phone",
  ],
  employerName: [
    "employer", "employer name", "company name",
    "organization", "current employer",
    "workplace",
  ],
  jobTitle: [
    "job title", "position", "position title",
    "current position", "current job title",
    "job position",
  ],
  // ── ATS / Portal ──────────────────────────────────────────────────
  linkedinUrl: [
    "linkedin", "linkedin url", "linkedin profile",
    "linkedin address", "linkedin link",
  ],
  portfolioUrl: [
    "portfolio", "portfolio url", "portfolio website",
    "personal website", "website url", "web portfolio",
  ],
  resumeCv: [
    "resume", "cv", "curriculum vitae",
    "upload resume", "upload cv", "attach resume",
    "attach cv", "resume/cv",
  ],
  coverLetter: [
    "cover letter", "cover letter text", "cover note",
  ],
  salaryExpectation: [
    "salary expectation", "expected salary", "desired salary",
    "salary requirement",
  ],
  availabilityDate: [
    "availability date", "available from", "start availability",
    "earliest start date",
  ],
  // ── Admission preferences ──────────────────────────────────────────
  preferredUniversity: [
    "preferred university", "university preference",
    "target university", "chosen university",
    "university choice",
  ],
  preferredCourse: [
    // Avoid bare "programme"/"program"/"course", steals funding question
    // ("How are you intending to fund this programme?")
    "preferred course", "preferred subject",
    "course of interest", "course title", "programme title",
    "program title", "programme of study", "program of study",
    "course applied for", "intended course", "preferred programme",
    "preferred program", "fml_programname", "fml_programname__c",
  ],
  preferredIntake: [
    "preferred intake", "intake", "start date", "semester", "term",
    "enrollment term", "admission term", "entry point",
    "intended start date", "proposed start date", "intake date",
    "year of entry", "entry year",
  ],
  preferredRoute: [
    "preferred route", "route", "study route", "study level",
    "route type", "mode of study", "level of study",
  ],
  // Ulster QA Personal Statement free text
  personalStatement: [
    "personal statement", "statement of purpose", "sop",
    "supporting statement", "motivation letter",
  ],
    // Ulster QA NEW NOMINATED CONTACT (Add New modal), live 2026-07-31
  emergencyRelationship: [
    "relationship to you", "relationship to you?",
    "new relationship to you", "new_relationship_to_you",
    "relationship", "relationship to applicant",
    "emergency relationship", "contact relationship",
    "nominated relationship",
  ],
  emergencyEmail: [
    "new text contact email", "new_text_contact_email",
    "emergency email", "emergency contact email",
    "next of kin email", "nominated contact email",
    "nominated email", "contact email emergency",
  ],
  // Required on Ulster nominated modal (label *Date of Birth, API New_u18_Date_of_Birth)
  emergencyDateOfBirth: [
    "new u18 date of birth", "new_u18_date_of_birth",
    "emergency date of birth", "nominated date of birth",
    "contact date of birth", "emergency contact date of birth",
  ],
  emergencySpecialInstructions: [
    "special instructions", "special_instructions",
    "emergency special instructions", "nominated special instructions",
  ],
};

// ─── Autocomplete attribute → CRM key mapping ─────────────────────────
// HTML autocomplete purposes that mean exactly one applicant CRM value. Purposes that are
// only part of a value (address-line2, bday-day, tel-extension), describe another person
// (cc-name), or mean a different value (name, nickname, organization) are left out.

const AUTOCOMPLETE_KEY_MAP = {
  "honorific-prefix": "title",
  "given-name": "givenName",
  "additional-name": "middleName",
  "family-name": "familyName",
  "bday": "dateOfBirth",
  "sex": "gender",
  "email": "email",
  "tel": "phone",
  "street-address": "location",
  "address-line1": "location",
  "address-line2": "addressLine2",
  "address-line3": "addressLine3",
  "address-level2": "city",
  "address-level1": "state",
  "postal-code": "postcode",
  "country": "countryName",
  "country-name": "countryName",
};

// Every autocomplete field purpose in the HTML standard. A recognised purpose missing from the
// map above keeps the control manual: its label cannot override what the page declared.
const AUTOCOMPLETE_PURPOSES = new Set([
  "name", "honorific-prefix", "given-name", "additional-name", "family-name", "honorific-suffix",
  "nickname", "username", "new-password", "current-password", "one-time-code", "organization-title",
  "organization", "street-address", "address-line1", "address-line2", "address-line3",
  "address-level4", "address-level3", "address-level2", "address-level1", "country", "country-name",
  "postal-code", "cc-name", "cc-given-name", "cc-additional-name", "cc-family-name", "cc-number",
  "cc-exp", "cc-exp-month", "cc-exp-year", "cc-csc", "cc-type", "transaction-currency",
  "transaction-amount", "language", "bday", "bday-day", "bday-month", "bday-year", "sex", "url",
  "photo", "tel", "tel-country-code", "tel-national", "tel-area-code", "tel-local",
  "tel-local-prefix", "tel-local-suffix", "tel-extension", "email", "impp",
]);

// ─── Generic matching for portals without a saved mapping ─────────────
// Labels, names and ids are compared as whole lowercase words after punctuation and
// bracketed hints are removed ("Middle name(s) *" is "middle name"). Only these exact
// phrases count. Controls lists the control kinds each value may be written into.

const GENERIC_FIELDS = {
  title: { aliases: ["title", "salutation", "honorific", "title salutation"], controls: ["select"] },
  givenName: {
    aliases: ["first name", "firstname", "fname", "given name", "given names", "givenname", "forename", "forenames", "legal first name",
      "first name given name", "first given name", "given name forename 1"],
    controls: ["text"],
  },
  middleName: { aliases: ["middle name", "middle names", "middlename"], controls: ["text"] },
  // An explicitly preferred given name. A bare nickname, display name or login name is not one.
  // With no copied preferred name it takes the CRM's stored given name unchanged (fallbackKey).
  preferredGivenName: {
    aliases: ["preferred given forename", "preferred given name", "preferred forename", "preferred first name"],
    controls: ["text"],
    fallbackKey: "givenName",
  },
  familyName: {
    aliases: ["last name", "lastname", "lname", "surname", "family name", "familyname", "family name surname", "surname family name", "legal last name",
      "last name surname family name"],
    controls: ["text"],
  },
  dateOfBirth: { aliases: ["date of birth", "dob", "birth date", "birthdate", "dateofbirth"], controls: ["text", "date"] },
  gender: { aliases: ["gender", "sex", "legal sex"], controls: ["select", "text"] },
  nationality: { aliases: ["nationality", "citizenship", "country of citizenship", "country of nationality"], controls: ["select", "text"] },
  email: {
    aliases: ["email", "email address", "e mail", "e mail address", "emailaddress",
      "applicant email", "applicant email address", "applicant e mail", "applicant e mail address",
      "applicant s email", "applicant s email address", "applicants email", "applicants email address",
      "student email", "student email address", "student e mail", "student e mail address",
      "personal email", "personal email address", "personal e mail", "personal e mail address",
      "primary email", "primary email address", "primary e mail", "primary e mail address",
      "preferred email", "preferred email address", "contact email", "contact email address",
      "your e mail", "your e mail address"],
    controls: ["text"],
  },
  phone: {
    aliases: ["phone", "phone number", "phonenumber", "telephone", "telephone number", "mobile", "mobile number",
      "mobile phone", "mobile phone number", "mobile telephone", "mobile telephone number", "contact number",
      "personal mobile"],
    controls: ["text"],
    repeatable: true,
  },
  location: {
    aliases: ["address", "address line 1", "address 1", "address line one", "address line1", "street address", "street address line 1",
      "street", "street name", "first line of address", "address first line", "house number and street", "house no and street",
      "street and house number", "home address"],
    controls: ["text"],
  },
  // Further street lines. The CRM keeps one comma-joined street line; the engine splits it across
  // the lines the page offers (see genericAddressMap).
  addressLine2: { aliases: ["address line 2", "address 2", "address line two", "address line2", "street address line 2", "second line of address", "address second line"], controls: ["text"] },
  addressLine3: { aliases: ["address line 3", "address 3", "address line three", "address line3", "street address line 3", "third line of address"], controls: ["text"] },
  addressLine4: { aliases: ["address line 4", "address 4", "address line four", "address line4", "fourth line of address"], controls: ["text"] },
  city: { aliases: ["city", "town", "town city", "city town", "town or city", "city or town", "postal town"], controls: ["text"] },
  state: { aliases: ["county", "state", "province", "region", "county state", "state province"], controls: ["select", "text"] },
  postcode: {
    aliases: ["postcode", "post code", "postal code", "zip", "zip code", "zipcode", "postcode zip", "zip postcode", "zip postal code", "post zip code"],
    controls: ["text"],
  },
  countryName: { aliases: ["country", "country of residence", "home country", "country region", "country or region", "country or territory", "country territory", "current country", "country of current residence"], controls: ["select", "text"] },
  permanentCountry: { aliases: ["country of permanent residence", "permanent country", "permanent residence country", "country of permanent address"], controls: ["select", "text"] },
  passportNumber: { aliases: ["passport number", "passport no", "passport", "please enter your passport number"], controls: ["text"] },
};

// Words that put a control outside the applicant's own details. FIELD is checked against the
// control's own label, name, id, placeholder, description and autocomplete; SECTION against its
// enclosing legends, outline headings and embedding frame titles; FORM against form-level
// auth/recovery semantics (aria-label, action, instructions, submit labels). Form OWN metadata
// (aria-label, aria-labelledby, title, name, id) is also checked with SECTION for third-party
// purpose without scanning unrelated inner section text.
const GENERIC_BLOCKED = {
  field: /\b(password|passcode|passphrase|pin|otp|one time|verification|security|username|user name|user id|login|log in|logon|sign in|signin|sign up|signup|register|registration|account|recovery|captcha|memorable|secret|card|credit|debit|cvv|cvc|iban|swift|bic|sort code|bank|billing|shipping|payment|cardholder|expiry|expiration|declare|declaration|consent|agree|agreement|signature|sign|terms|privacy|confirm|accept|authori[sz]e|acknowledge|referee|reference|recommender|employer|employment|emergency|next of kin|kin|guardian|parent|sponsor|agent|agency|counsell?or|advis[eo]r|nominated|spouse|partner|mother|father)\b/,
  section: /\b(sign in|log in|login|sign up|create an account|create account|register|registration|password|payment|billing|bank|card details|declaration|consent|signature|terms|privacy|referee|referees|reference|references|recommender|employer|employment|work experience|work history|emergency|next of kin|guardian|parent|sponsor|agent details|agent contact|agent information|agency|representative|education|qualification|qualifications|academic history|academic background|nominated|spouse|partner|dependants?|children)\b/,
  form: /\b(reset password|password reset|forgot password|recover(?:y|ing)?|send reset|sign in|log in|login|create an account|create account|register|registration|one time|otp|verification code)\b/,
};

// A sign-up form takes the applicant's own details even beside a password box or "Register"
// wording, so these words stop blocking inside one. Recovery and payment forms are never sign-up forms.
const GENERIC_SIGN_UP_WORDS = /\b(register|registration|sign up|signup|create (an |a |your )?(new )?account)\b/g;
const GENERIC_NOT_SIGN_UP = /\b(reset (your |my |the )?password|password reset|forgot|forgotten|recover(?:y|ing)?|send reset|one time|otp|verification code|pay now|payment|checkout|check out|billing)\b/;

// Controls a best guess never fills, whatever the CRM holds: credentials, payment, declarations and
// consent, plus labels that name a different record than the applicant's own ("Previous surname").
// A guess also never lands in a form with a password field or an auth/recovery purpose.
const GENERIC_NEVER_GUESS = /\b(password|passcode|passphrase|pin|otp|one time|verification|security|username|user name|user id|login|log in|logon|sign in|signin|sign up|signup|captcha|memorable|secret|card|credit|debit|cvv|cvc|iban|swift|bic|sort code|bank|billing|shipping|payment|cardholder|declare|declaration|consent|agree|agreement|signature|sign|terms|privacy|confirm|accept|authori[sz]e|acknowledge)\b/;

// A visible label naming another record of the same kind ("Previous surname", "Address line 2").
const GENERIC_OTHER_RECORD = /\b(previous|former|maiden|alternative|alternate|other|additional|second|third|secondary|dual)\b/;

// Day, month and year controls that make up one date, by the date's own label.
const GENERIC_DATE_GROUPS = {
  dateOfBirth: ["date of birth", "dob", "birth date", "birthdate", "your date of birth"],
  passportIssueDate: ["passport issue date", "passport date of issue", "date of issue", "issue date", "passport issued", "date of passport issue", "date issued"],
  passportExpiryDate: ["passport expiry date", "passport expiry", "passport expiration date", "date of expiry", "expiry date", "expiration date", "date of passport expiry", "valid until", "passport valid until"],
  testDate: ["test date", "date of test", "english test date", "date taken", "date of english test"],
  visaStartDate: ["visa start date", "visa issue date", "visa valid from"],
  visaEndDate: ["visa end date", "visa expiry date", "visa expiry", "visa valid until"],
};

// Phrases for CRM keys with no synonyms of their own. A mapped portal brings these in per portal;
// an unmapped page gets them here, so questions like "What is your country of birth?" can be read.
const GENERIC_EXTRA_SYNONYMS = {
  countryOfBirth: ["country of birth", "birth country", "country you were born in", "country where you were born", "born in"],
  permanentCountry: ["country of permanent residence", "permanent residence country", "permanent country", "country of permanent address"],
  passportIssueNation: ["passport country of issue", "passport issuing country", "country that issued your passport", "passport issued by", "country of issue"],
};

// Dates inside a record section (a qualification, a job), by the section and the date's own label.
const GENERIC_SECTION_DATES = {
  academic: {
    studyStartYear: ["start date", "date started", "date from", "from", "study start date", "course start date", "start"],
    studyEndYear: ["end date", "date to", "to", "date completed", "date completed expected completion", "completion date", "date of completion",
      "expected completion date", "date awarded", "date of award", "finish date", "study end date", "course end date", "date finished", "completed"],
  },
  employment: {
    cvWorkStartDate: ["start date", "date started", "date from", "from", "employment start date", "job start date", "start"],
    cvWorkEndDate: ["end date", "date to", "to", "date left", "date finished", "employment end date", "job end date", "finish date", "leaving date", "end"],
  },
};
// A CRM key the record lacks takes the first listed key that it has.
const GENERIC_DATE_FALLBACK = {
  studyEndYear: ["graduationYear"],
};

// A control that asks about someone other than the applicant takes only that person's CRM keys.
// null means no CRM key answers it.
const GENERIC_THIRD_PARTY = [
  { field: /\b(referee|referees|reference|references|recommender)\b/, keys: /^cvReferee/ },
  { field: /\b(emergency|next of kin|kin|nominated)\b/, keys: /^emergency/ },
  { field: /\b(employer|employers)\b/, keys: /^(employer|cvCurrentEmployer)/ },
  { field: /\b(guardian|parent|sponsor|agent|agency|counsell?or|advis[eo]r|spouse|partner|mother|father)\b/, keys: null },
];

// Exact normalized select aliases only (never fuzzy/substring). Each inner list is one meaning.
const GENERIC_SELECT_EQUIV = {
  gender: [
    ["female", "f", "woman", "girl"],
    ["male", "m", "man", "boy"],
    // Exact Other only. Non-binary hyphen/spacing is lexical, not categorical. X stays distinct.
    ["other"],
    ["non binary", "nonbinary"],
    ["x"],
    ["prefer not to say", "information refused", "undisclosed"],
  ],
  title: [
    ["ms", "ms."],
    ["mr", "mr."],
    ["mrs", "mrs."],
    ["miss"],
    ["dr", "dr."],
    ["mx"],
  ],
  countryName: [
    ["united kingdom", "uk", "great britain", "britain"],
    ["united states", "usa", "us", "united states of america"],
    ["united arab emirates", "uae"],
  ],
};

// The permanent country answers a country list the same way the present one does.
GENERIC_SELECT_EQUIV.permanentCountry = GENERIC_SELECT_EQUIV.countryName;

// Countries for portal answers derived from nationality or residence. Each row is
// "name|demonyms|other names", comma separated. A name or demonym shared by two rows
// ("Dominican", "Congolese") resolves to no country, so it never guesses.
const COUNTRIES = [
  "Afghanistan|Afghan",
  "Albania|Albanian",
  "Algeria|Algerian",
  "Andorra|Andorran",
  "Angola|Angolan",
  "Antigua and Barbuda|Antiguan,Barbudan|Antigua",
  "Argentina|Argentine,Argentinian,Argentinean",
  "Armenia|Armenian",
  "Australia|Australian",
  "Austria|Austrian",
  "Azerbaijan|Azerbaijani,Azeri",
  "Bahamas|Bahamian|The Bahamas",
  "Bahrain|Bahraini",
  "Bangladesh|Bangladeshi",
  "Barbados|Barbadian,Bajan",
  "Belarus|Belarusian,Belarussian",
  "Belgium|Belgian",
  "Belize|Belizean",
  "Benin|Beninese,Beninois",
  "Bhutan|Bhutanese",
  "Bolivia|Bolivian",
  "Bosnia and Herzegovina|Bosnian,Herzegovinian,Bosnian and Herzegovinian|Bosnia",
  "Botswana|Motswana,Batswana",
  "Brazil|Brazilian",
  "Brunei|Bruneian|Brunei Darussalam",
  "Bulgaria|Bulgarian",
  "Burkina Faso|Burkinabe",
  "Burundi|Burundian",
  "Cabo Verde|Cape Verdean,Cabo Verdean|Cape Verde",
  "Cambodia|Cambodian,Khmer",
  "Cameroon|Cameroonian",
  "Canada|Canadian",
  "Central African Republic|Central African",
  "Chad|Chadian",
  "Chile|Chilean",
  "China|Chinese|People's Republic of China",
  "Colombia|Colombian",
  "Comoros|Comorian,Comoran",
  "Congo|Congolese|Republic of the Congo,Congo-Brazzaville,Congo Brazzaville",
  "Democratic Republic of the Congo|Congolese|Congo,DR Congo,DRC,Congo Kinshasa,Democratic Republic of Congo,Congo (Democratic Republic),Congo Democratic Republic",
  "Costa Rica|Costa Rican",
  "Croatia|Croatian",
  "Cuba|Cuban",
  "Cyprus|Cypriot",
  "Czechia|Czech|Czech Republic",
  "Denmark|Danish,Dane",
  "Djibouti|Djiboutian",
  "Dominica|Dominican",
  "Dominican Republic|Dominican",
  "Ecuador|Ecuadorian,Ecuadorean",
  "Egypt|Egyptian",
  "El Salvador|Salvadoran,Salvadorean,Salvadorian",
  "Equatorial Guinea|Equatorial Guinean,Equatoguinean",
  "Eritrea|Eritrean",
  "Estonia|Estonian",
  "Eswatini|Swazi|Swaziland",
  "Ethiopia|Ethiopian",
  "Fiji|Fijian",
  "Finland|Finnish,Finn",
  "France|French",
  "Gabon|Gabonese",
  "Gambia|Gambian|The Gambia",
  "Georgia|Georgian",
  "Germany|German",
  "Ghana|Ghanaian",
  "Greece|Greek",
  "Grenada|Grenadian",
  "Guatemala|Guatemalan",
  "Guinea|Guinean",
  "Guinea-Bissau|Bissau-Guinean,Bissau Guinean|Guinea Bissau",
  "Guyana|Guyanese",
  "Haiti|Haitian",
  "Honduras|Honduran",
  "Hungary|Hungarian",
  "Iceland|Icelandic,Icelander",
  "India|Indian",
  "Indonesia|Indonesian",
  "Iran|Iranian,Persian|Islamic Republic of Iran,Iran Islamic Republic of",
  "Iraq|Iraqi",
  "Ireland|Irish|Republic of Ireland,Eire",
  "Israel|Israeli",
  "Italy|Italian",
  "Ivory Coast|Ivorian|Cote d'Ivoire",
  "Jamaica|Jamaican",
  "Japan|Japanese",
  "Jordan|Jordanian",
  "Kazakhstan|Kazakh,Kazakhstani",
  "Kenya|Kenyan",
  "Kiribati|I-Kiribati",
  "Kosovo|Kosovar,Kosovan",
  "Kuwait|Kuwaiti",
  "Kyrgyzstan|Kyrgyz,Kyrgyzstani|Kyrgyz Republic",
  "Laos|Lao,Laotian|Lao People's Democratic Republic",
  "Latvia|Latvian",
  "Lebanon|Lebanese",
  "Lesotho|Basotho,Mosotho",
  "Liberia|Liberian",
  "Libya|Libyan",
  "Liechtenstein|Liechtensteiner",
  "Lithuania|Lithuanian",
  "Luxembourg|Luxembourgish,Luxembourger",
  "Madagascar|Malagasy",
  "Malawi|Malawian",
  "Malaysia|Malaysian",
  "Maldives|Maldivian",
  "Mali|Malian",
  "Malta|Maltese",
  "Marshall Islands|Marshallese",
  "Mauritania|Mauritanian",
  "Mauritius|Mauritian",
  "Mexico|Mexican",
  "Micronesia|Micronesian|Federated States of Micronesia",
  "Moldova|Moldovan|Republic of Moldova",
  "Monaco|Monegasque,Monacan",
  "Mongolia|Mongolian",
  "Montenegro|Montenegrin",
  "Morocco|Moroccan",
  "Mozambique|Mozambican",
  "Myanmar|Burmese|Burma",
  "Namibia|Namibian",
  "Nauru|Nauruan",
  "Nepal|Nepali,Nepalese",
  "Netherlands|Dutch,Netherlander|Holland,The Netherlands",
  "New Zealand|New Zealander,Kiwi",
  "Nicaragua|Nicaraguan",
  "Niger|Nigerien",
  "Nigeria|Nigerian",
  "North Korea|North Korean|Democratic People's Republic of Korea,Korea North,DPRK",
  "North Macedonia|Macedonian,North Macedonian|Macedonia",
  "Norway|Norwegian",
  "Oman|Omani",
  "Pakistan|Pakistani",
  "Palau|Palauan",
  "Palestine|Palestinian|State of Palestine",
  "Panama|Panamanian",
  "Papua New Guinea|Papua New Guinean",
  "Paraguay|Paraguayan",
  "Peru|Peruvian",
  "Philippines|Filipino,Filipina",
  "Poland|Polish,Pole",
  "Portugal|Portuguese",
  "Qatar|Qatari",
  "Romania|Romanian",
  "Russia|Russian|Russian Federation",
  "Rwanda|Rwandan,Rwandese",
  "Saint Kitts and Nevis|Kittitian,Nevisian|St Kitts and Nevis",
  "Saint Lucia|Saint Lucian|St Lucia",
  "Saint Vincent and the Grenadines|Vincentian|St Vincent and the Grenadines",
  "Samoa|Samoan",
  "San Marino|Sammarinese",
  "Sao Tome and Principe|Sao Tomean",
  "Saudi Arabia|Saudi,Saudi Arabian",
  "Senegal|Senegalese",
  "Serbia|Serbian",
  "Seychelles|Seychellois",
  "Sierra Leone|Sierra Leonean",
  "Singapore|Singaporean",
  "Slovakia|Slovak,Slovakian|Slovak Republic",
  "Slovenia|Slovenian,Slovene",
  "Solomon Islands|Solomon Islander",
  "Somalia|Somali",
  "South Africa|South African",
  "South Korea|South Korean|Republic of Korea,Korea South,Korea Republic of",
  "South Sudan|South Sudanese",
  "Spain|Spanish",
  "Sri Lanka|Sri Lankan",
  "Sudan|Sudanese",
  "Suriname|Surinamese",
  "Sweden|Swedish,Swede",
  "Switzerland|Swiss",
  "Syria|Syrian|Syrian Arab Republic",
  "Taiwan|Taiwanese",
  "Tajikistan|Tajik,Tajikistani",
  "Tanzania|Tanzanian|United Republic of Tanzania",
  "Thailand|Thai",
  "Timor-Leste|Timorese,East Timorese|East Timor,Timor Leste",
  "Togo|Togolese",
  "Tonga|Tongan",
  "Trinidad and Tobago|Trinidadian,Tobagonian,Trinbagonian|Trinidad",
  "Tunisia|Tunisian",
  "Turkey|Turkish,Turk|Turkiye",
  "Turkmenistan|Turkmen",
  "Tuvalu|Tuvaluan",
  "Uganda|Ugandan",
  "Ukraine|Ukrainian",
  "United Arab Emirates|Emirati,Emirian|UAE",
  "United Kingdom|British,English,Scottish,Welsh,Northern Irish,Briton|UK,Great Britain,Britain,England,Scotland,Wales,Northern Ireland,United Kingdom of Great Britain and Northern Ireland",
  "United States|American|USA,US,United States of America",
  "Uruguay|Uruguayan",
  "Uzbekistan|Uzbek,Uzbekistani",
  "Vanuatu|Ni-Vanuatu,Vanuatuan",
  "Venezuela|Venezuelan",
  "Vietnam|Vietnamese|Viet Nam",
  "Yemen|Yemeni",
  "Zambia|Zambian",
  "Zimbabwe|Zimbabwean",
];

// Member states of the European Union. The United Kingdom, the EEA and Switzerland are not on it.
const EU_COUNTRIES = [
  "Austria", "Belgium", "Bulgaria", "Croatia", "Cyprus", "Czechia", "Denmark", "Estonia",
  "Finland", "France", "Germany", "Greece", "Hungary", "Ireland", "Italy", "Latvia",
  "Lithuania", "Luxembourg", "Malta", "Netherlands", "Poland", "Portugal", "Romania",
  "Slovakia", "Slovenia", "Spain", "Sweden",
];

globalThis.SAMS_SYNONYMS = {
  STOPWORDS, SYNONYM_MAP, AUTOCOMPLETE_KEY_MAP, AUTOCOMPLETE_PURPOSES,
  GENERIC_FIELDS, GENERIC_BLOCKED, GENERIC_NEVER_GUESS, GENERIC_OTHER_RECORD, GENERIC_DATE_GROUPS, GENERIC_SECTION_DATES, GENERIC_DATE_FALLBACK, GENERIC_EXTRA_SYNONYMS, GENERIC_THIRD_PARTY, GENERIC_SELECT_EQUIV, COUNTRIES, EU_COUNTRIES, GENERIC_SIGN_UP_WORDS, GENERIC_NOT_SIGN_UP,
};
}
