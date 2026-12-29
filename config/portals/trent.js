{
globalThis.SAMS_PORTALS = globalThis.SAMS_PORTALS || [];
// Add Test popup component boxes, scoped to their exam block container (verified live
// 2026-12-18 round 2: each Type reveals exactly its tbody block below, and each scoreN
// row label was read in the live DOM; a selector count check then showed every selector
// here matching exactly one input). The same lists key the record guard further down, so
// a populated component box holding another sitting's score blocks the whole test group.
const TRENT_TEST_COMPONENT_SELECTORS = {
  listeningScore: [
    "tbody[class~='type_block'][class~='type_IELTS'] input[name='score1']",
    "tbody[class~='type_block'][class~='type_PTE'] input[name='score1']",
    "tbody[class~='type_block'][class~='type_LANGCERT'] input[name='score1']",
    "tbody[class~='subtype_block'][class~='subtype_TOEFL_IBT'] input[name='score1']",
    "tbody[class~='subtype_block'][class~='subtype_cael_CAEL'] input[name='score2']",
    "tbody[class~='type_block'][class~='type_OXFORD-ELLT'] input[name='score2']",
    "tbody[class~='subtype_block'][class~='subtype_cambridge_CAE'] input[name='score4']",
  ],
  readingScore: [
    "tbody[class~='type_block'][class~='type_IELTS'] input[name='score2']",
    "tbody[class~='type_block'][class~='type_PTE'] input[name='score2']",
    "tbody[class~='type_block'][class~='type_LANGCERT'] input[name='score2']",
    "tbody[class~='subtype_block'][class~='subtype_TOEFL_IBT'] input[name='score2']",
    "tbody[class~='subtype_block'][class~='subtype_cael_CAEL'] input[name='score1']",
    "tbody[class~='type_block'][class~='type_OXFORD-ELLT'] input[name='score1']",
    "tbody[class~='subtype_block'][class~='subtype_cambridge_CAE'] input[name='score1']",
  ],
  writingScore: [
    "tbody[class~='type_block'][class~='type_IELTS'] input[name='score3']",
    "tbody[class~='type_block'][class~='type_PTE'] input[name='score3']",
    "tbody[class~='type_block'][class~='type_LANGCERT'] input[name='score3']",
    "tbody[class~='subtype_block'][class~='subtype_TOEFL_IBT'] input[name='score3']",
    "tbody[class~='subtype_block'][class~='subtype_cael_CAEL'] input[name='score3']",
    "tbody[class~='type_block'][class~='type_OXFORD-ELLT'] input[name='score3']",
    "tbody[class~='subtype_block'][class~='subtype_cambridge_CAE'] input[name='score3']",
  ],
  speakingScore: [
    "tbody[class~='type_block'][class~='type_IELTS'] input[name='score4']",
    "tbody[class~='type_block'][class~='type_PTE'] input[name='score4']",
    "tbody[class~='type_block'][class~='type_LANGCERT'] input[name='score4']",
    "tbody[class~='subtype_block'][class~='subtype_TOEFL_IBT'] input[name='score4']",
    "tbody[class~='subtype_block'][class~='subtype_cael_CAEL'] input[name='score4']",
    "tbody[class~='type_block'][class~='type_OXFORD-ELLT'] input[name='score4']",
    "tbody[class~='subtype_block'][class~='subtype_cambridge_CAE'] input[name='score5']",
  ],
};
const config = {
  id: "trent",
  name: "Trent University",
  origins: ["https://discover.trentu.ca"],
  // Slate (Technolutions) sections all live under /apply/ (frm?<page-id> per section,
  // review at /apply/review); the page-id query varies per load, so the path is the matcher.
  // Login / account routes stay generic, never portal-mapped.
  // Full mapping (2026-12-16): every Slate control id below was re-confirmed live across
  // drafts (form_<uuid>, name equals id), so applicant fields map by exact id and a
  // block-all closes every other control on the shared /apply/frm pathname. That block-all
  // is what keeps the release-of-information popup (another person's fields), the programme
  // cascade, agent and identity answers, uploads and every hidden Slate field manual. The address popup fills only
  // under its checked Permanent/Mailing kind radio, read by the engine modal scope; with
  // no kind checked it fills nothing. Split dates are exact-id triples, atomic: a partial
  // CRM date leaves the whole triple blank.
  // Full-coverage pass (2026-12-18, re-inventoried live): Preferred First Name maps from
  // the CRM preferred given name only (no such value, no fill; never the given name), and
  // the Additional Information agent box maps the derived agency name (SAMS Global) - it
  // is hidden until staff tick the agent Yes box, so it fills only once revealed. The
  // English Proficiency Tests section (/apply/tes) Add Test popup maps the test type by
  // leading-token category rules to exact option labels, the shared test date triple, and
  // the visible block's Overall/Total score box, all gated on the staff-picked type
  // matching the copied test (testBodyGate). Component scores map exam-scoped since the
  // 2026-12-18 round-2 live check: every Type reveals exactly one tbody block and each
  // scoreN row label was read live (IELTS/PTE/LanguageCert/TOEFL-iBT are
  // Listening/Reading/Writing/Speaking as score1..4; CAEL and Oxford ELLT start at
  // Reading; Cambridge CAE has Reading/Use of English/Writing/Listening/Speaking as
  // score1..5), so the scoped selectors above are certain per block and hidden blocks
  // never fill. Two component sets stay manual: the DET block's eight boxes (its
  // Literacy/Conversation/Comprehension/Production set has no CRM keys, and whether the
  // CRM generic Listening/Reading/Writing/Speaking values mean DET score5..8 is not
  // certain) and Cambridge Use of English (score2, no CRM key). Subtype selects have no
  // CRM source and stay manual; each offers exactly one non-blank option, so the block
  // a subtype pick reveals is still certain, and no component fills until staff pick it.
  pageMatchers: [
    "/apply/",
  ],
  selectorOverrides: {
    givenName: ["#form_8c6d3c2f-f07a-438c-9820-fdc015090f27"],
    middleName: ["#form_21b4043f-708d-4e39-9510-0f1e737f4eb3"],
    familyName: ["#form_1cad9da7-22bb-4a21-9bfe-a53ccfe74581"],
    previousName: ["#form_e3e1a043-f1c0-40fd-ad1f-9a40da35a466"],
    // Preferred First Name fills only from an actual CRM preferred given name (the reader
    // copies it only when the CRM holds one); with none copied the box stays blank rather
    // than taking the given name.
    preferredGivenName: ["#form_cd7a32ef-0c5d-4ca0-8579-eee11ca972e2"],
    // Email Address is an account-held readonly box (verified live 2026-12-16 and again
    // 2026-12-18), so it is deliberately unmapped and blocked by the block-all below.
    phone: ["#form_3c7cbe28-6f32-489e-b1a3-8d424c9c1269"],
    // Additional Information: "Please indicate the agency" box, revealed only when staff
    // tick Yes to using an official Trent agent, stays manual (Codex review 2026-12-18:
    // the box does not prove SAMS was that agent; the hard-coded agency derivation is
    // Manchester-scoped in APPROVED-RULES). Covered by the block-all below.
    // English test popup (Add Test on /apply/tes): the Type select takes only a category
    // answer below, and the Overall/Total box is the one visible exam block's total input
    // (the nine blocks share name=total; hidden blocks never fill, and testBodyGate keeps
    // the date and overall manual until the picked type matches the copied test).
    englishTestType: ["#type"],
    overallScore: ["input[name='total']"],
    // Component scores: exam-block-scoped selectors (see the const above). Only the
    // revealed block's boxes are fillable, and testBodyGate below keeps every component
    // manual until the picked Type matches the copied test.
    listeningScore: TRENT_TEST_COMPONENT_SELECTORS.listeningScore,
    readingScore: TRENT_TEST_COMPONENT_SELECTORS.readingScore,
    writingScore: TRENT_TEST_COMPONENT_SELECTORS.writingScore,
    speakingScore: TRENT_TEST_COMPONENT_SELECTORS.speakingScore,
    gender: ["#form_27bae635-37e3-44f4-be9f-5615c2aa6f20"],
    nationality: ["#form_934dfc6b-cf23-47de-ba43-630b8a83598d"],
    // Education popup, manual-school branch (revealed by staff unticking the search gate):
    // the autocomplete school search itself is a staff catalogue pick and stays unmapped.
    institutionName: ["#form_62a05c90-bcf2-4166-92c1-5ad94a4031f0"],
    studyStartYear: ["#form_f1a5b845-8748-4dcf-be16-43b027a849f0"],
    graduationYear: ["#form_738ec96d-aaf1-4ccd-a090-b9a2bdca6f16"],
    levelOfStudy: ["#form_189e8fa5-48b2-4581-bbb8-1727ca0f3eeb"],
    degree: ["#form_a0d76fca-cacb-4404-b53c-1b621a641b6b"],
  },
  // Address popup kinds, read from the popup's own checked kind radio only. A kind the
  // active radio does not name (including the state-less permanent region) returns the
  // engine manual sentinel inside this popup, never the other kind's values.
  modalKindScopes: [
    {
      contains: "#form_80014356-c9bd-4a50-98a1-dc6b07416f94_street",
      kindRadios: [
        { selector: "#form_a406821f-6d33-461d-a8f8-8259ac9666d2_1", kind: "permanent" },
        { selector: "#form_a406821f-6d33-461d-a8f8-8259ac9666d2_2", kind: "mailing" },
      ],
      // When the popup country select already shows a preselected country that
      // disagrees with the copied address country for the checked kind, no address
      // part fills (engine modalCountryBlockedKeys), except on a blank address form:
      // there Autofill first sets the copied country (engine replaceBlankAddressCountry).
      countryGate: {
        selector: "#form_80014356-c9bd-4a50-98a1-dc6b07416f94_country",
        countryKeys: { permanent: "permanentCountry", mailing: "countryName" },
        // Read live 2026-12-29: the title sits in a header that is a direct child of the
        // picker's form, and a fresh form holds these required controls empty. The title
        // is not Add-only; the empty required controls are what show a blank address.
        blankForm: {
          header: "div.header",
          title: "Address Information",
          required: [
            "#form_80014356-c9bd-4a50-98a1-dc6b07416f94_street",
            "#form_80014356-c9bd-4a50-98a1-dc6b07416f94_city",
            "#form_80014356-c9bd-4a50-98a1-dc6b07416f94_postal",
          ],
          // The region list belongs to the country, so it is not re-checked after the change.
          dependent: ["#form_80014356-c9bd-4a50-98a1-dc6b07416f94_region"],
        },
      },
      kinds: {
        permanent: {
          permanentAddress: ["#form_80014356-c9bd-4a50-98a1-dc6b07416f94_street"],
          permanentCity: ["#form_80014356-c9bd-4a50-98a1-dc6b07416f94_city"],
          permanentPostcode: ["#form_80014356-c9bd-4a50-98a1-dc6b07416f94_postal"],
          permanentCountry: ["#form_80014356-c9bd-4a50-98a1-dc6b07416f94_country"],
        },
        mailing: {
          location: ["#form_80014356-c9bd-4a50-98a1-dc6b07416f94_street"],
          city: ["#form_80014356-c9bd-4a50-98a1-dc6b07416f94_city"],
          postcode: ["#form_80014356-c9bd-4a50-98a1-dc6b07416f94_postal"],
          countryName: ["#form_80014356-c9bd-4a50-98a1-dc6b07416f94_country"],
          state: ["#form_80014356-c9bd-4a50-98a1-dc6b07416f94_region"],
        },
      },
    },
  ],
  valueMaps: {
    gender: {
      male: ["Male"],
      female: ["Female"],
      m: ["Male"],
      f: ["Female"],
      other: ["Other"],
      "prefer not to say": ["Prefer not to answer"],
      "prefer not to answer": ["Prefer not to answer"],
    },
  },
  categoryAnswers: {
    // Level of study answers only for a clear high-school or bachelor degree name in the
    // CRM degree text. Postgraduate and graduate are separate portal options the CRM
    // degree text cannot choose between, so those stay blank for staff.
    levelOfStudy: {
      source: "degree",
      rules: [
        ["high school|secondary school", "High School"],
        ["bachelors?|\\bb\\.?\\s?(?:sc|a|eng|com|ed|tech)\\b|\\bllb\\b|first degree|undergraduate degree", "Undergraduate"],
      ],
    },
    // English test type answers only for a clear leading exam name, to the exact portal
    // option label. Leading token only, so "TOEFL (IELTS equivalent)" never reads as
    // IELTS. PTE answers only for a complete PTE Academic / Pearson Test of English name
    // (the LSBU certainty pattern); a bare PTE or any other test stays blank for staff.
    // No fallback: Trent has no Other option.
    englishTestType: {
      source: "englishTestName",
      rules: [
        ["^\\s*ielts\\b", "IELTS"],
        ["^\\s*toefl\\b", "TOEFL"],
        ["^\\s*(?:pearson test of english academic(?:\\s*\\(pte academic\\))?|pte academic)\\s*$", "Pearson Test of English - PTE"],
        ["^\\s*pearson test of english\\s*$", "Pearson Test of English - PTE"],
        ["^\\s*(?:cae\\b|fce\\b|c1 advanced\\b|b2 first\\b|cambridge english\\s*:\\s*(?:advanced|c1|c2|b2|first)\\b|cambridge (?:c1|c2|b2)\\b)", "Cambridge English"],
        ["^\\s*(?:cael\\b|canadian academic english language)", "Canadian Academic English Language (CAEL)"],
        ["^\\s*duolingo\\b", "Duolingo English Test - DET | Undergrad & Post-Grad Cert Only"],
        ["^\\s*(?:languages?cert academic\\b|languages?cert\\s*-?\\s*lca\\b)", "LanguagesCert Academic - LCA | Undergrad & Post-Grad Cert Only"],
        ["^\\s*languages?cert\\b", "LanguageCert"],
        ["^\\s*(?:oxford ellt\\b|ellt\\b)", "Oxford ELLT | Undergrad & Post-Grad Cert Only"],
      ],
    },
  },
  strictCountryOptions: true,
  atomicSplitDates: true,
  // The Degree list is populated per level and institution, and the address Region list
  // per country. Both take only an exact label match.
  exactOnlySelects: [
    "#form_a0d76fca-cacb-4404-b53c-1b621a641b6b",
    "#form_80014356-c9bd-4a50-98a1-dc6b07416f94_region",
    "#type",
  ],
  // Choosing a level reveals the Degree list and graduation date in the popup, so the
  // engine rescans after those answers. Choosing the English test type reveals that
  // exam's score block, so the gated overall score fills on the rescan.
  revealingKeys: ["levelOfStudy", "degree", "englishTestType"],
  // The Add Test date and overall score fill only while the Type select shows the copied
  // test (the staff pick first, or the englishTestType answer just set on the rescan).
  testBodyGate: {
    bodySelector: "#type",
    keys: ["testDate", "overallScore", "listeningScore", "readingScore", "writingScore", "speakingScore"],
  },
  // The education popup must never mix two records: when the school search box or
  // the manual school name, the year text fields, level, degree or any populated
  // date part already on the popup disagrees with the copied record, the whole
  // popup record (text, selects and split dates) stays manual.
  recordGroups: [
    {
      selectors: {
        institutionName: [
          "#form_18f9df0e-a7ce-4da1-9896-181c1331bfbf",
          "#form_62a05c90-bcf2-4166-92c1-5ad94a4031f0",
        ],
        studyStartYear: "#form_f1a5b845-8748-4dcf-be16-43b027a849f0",
        graduationYear: "#form_738ec96d-aaf1-4ccd-a090-b9a2bdca6f16",
        levelOfStudy: "#form_189e8fa5-48b2-4581-bbb8-1727ca0f3eeb",
        degree: "#form_a0d76fca-cacb-4404-b53c-1b621a641b6b",
        startDate: {
          day: "#form_30f83c33-e4fd-4e09-af21-504b01f7c1da_d",
          month: "#form_30f83c33-e4fd-4e09-af21-504b01f7c1da_m",
          year: "#form_30f83c33-e4fd-4e09-af21-504b01f7c1da_y",
        },
        endDate: {
          day: "#form_5c451b5e-4256-466a-98cd-9fa5e03f6c5c_d",
          month: "#form_5c451b5e-4256-466a-98cd-9fa5e03f6c5c_m",
          year: "#form_5c451b5e-4256-466a-98cd-9fa5e03f6c5c_y",
        },
        qualificationAwardDate: {
          day: "#form_ac3a84c5-67a1-43e7-858a-f5a7b3990ab4_d",
          month: "#form_ac3a84c5-67a1-43e7-858a-f5a7b3990ab4_m",
          year: "#form_ac3a84c5-67a1-43e7-858a-f5a7b3990ab4_y",
        },
      },
    },
    {
      // Add Test popup must never mix sittings: a populated date, overall or component
      // box from a different sitting blocks the copied test whole (Codex review). The
      // component selectors are exam-scoped, so each populated box is compared against
      // the copied component it names; the DET and Use of English boxes are not compared
      // (they have no copied counterpart and are blocked manual below regardless).
      selectors: {
        testDate: { day: "#date_d", month: "#date_m", year: "#date_y" },
        overallScore: "input[name='total']",
        listeningScore: TRENT_TEST_COMPONENT_SELECTORS.listeningScore,
        readingScore: TRENT_TEST_COMPONENT_SELECTORS.readingScore,
        writingScore: TRENT_TEST_COMPONENT_SELECTORS.writingScore,
        speakingScore: TRENT_TEST_COMPONENT_SELECTORS.speakingScore,
      },
    },
  ],
  // No dial-code control is inventoried on this portal, so phone values keep their prefix.
  phoneKeepsDialPrefix: true,
  splitDates: [
    { key: "dateOfBirth", page: "^/apply/", anyPage: true, month: "#form_273a934a-5a5c-4f67-b2b2-a81ff15e51d3_m", day: "#form_273a934a-5a5c-4f67-b2b2-a81ff15e51d3_d", year: "#form_273a934a-5a5c-4f67-b2b2-a81ff15e51d3_y" },
    { key: "startDate", page: "^/apply/", anyPage: true, visibleOnly: true, month: "#form_30f83c33-e4fd-4e09-af21-504b01f7c1da_m", day: "#form_30f83c33-e4fd-4e09-af21-504b01f7c1da_d", year: "#form_30f83c33-e4fd-4e09-af21-504b01f7c1da_y" },
    { key: "endDate", page: "^/apply/", anyPage: true, visibleOnly: true, month: "#form_5c451b5e-4256-466a-98cd-9fa5e03f6c5c_m", day: "#form_5c451b5e-4256-466a-98cd-9fa5e03f6c5c_d", year: "#form_5c451b5e-4256-466a-98cd-9fa5e03f6c5c_y" },
    // Graduation follows the CRM end date unless the CRM holds a passing year (derived).
    { key: "qualificationAwardDate", page: "^/apply/", anyPage: true, visibleOnly: true, month: "#form_ac3a84c5-67a1-43e7-858a-f5a7b3990ab4_m", day: "#form_ac3a84c5-67a1-43e7-858a-f5a7b3990ab4_d", year: "#form_ac3a84c5-67a1-43e7-858a-f5a7b3990ab4_y" },
    // Add Test popup date: one shared triple for whichever exam block is shown, atomic
    // like every Trent date and gated on the picked type above.
    { key: "testDate", page: "^/apply/", anyPage: true, visibleOnly: true, month: "#date_m", day: "#date_d", year: "#date_y" },
  ],
  blockedControls: [
    // Sign-in never autofills (login routes are outside pageMatchers; defence in depth)
    "input[type='password']",
    // Submits stay manual (Continue / Save / Save for Later)
    "button[type='submit']",
    "input[type='submit']",
    // Block-all: every control not named as mapped above stays manual on every Slate
    // section, including the release-of-information popup, the programme cascade and its
    // hidden twin selects, the English-test subtype selects, institution address fields,
    // the manual-branch extras and all hidden Slate plumbing. Mapped controls above (and
    // the split-date triples, which only the split filler writes) are the only
    // exceptions. The name=total exception admits only the visible exam block's overall
    // box (testBodyGate above). The name^=score exception admits only the exam-scoped
    // component boxes mapped above; the two unmapped component sets are re-blocked
    // explicitly below so no label heuristic can claim them (DET Speaking/Writing/
    // Reading/Listening boxes, and Cambridge Use of English).
    "input:not(#form_8c6d3c2f-f07a-438c-9820-fdc015090f27):not(#form_21b4043f-708d-4e39-9510-0f1e737f4eb3):not(#form_1cad9da7-22bb-4a21-9bfe-a53ccfe74581):not(#form_e3e1a043-f1c0-40fd-ad1f-9a40da35a466):not(#form_cd7a32ef-0c5d-4ca0-8579-eee11ca972e2):not(#form_3c7cbe28-6f32-489e-b1a3-8d424c9c1269):not(#form_80014356-c9bd-4a50-98a1-dc6b07416f94_city):not(#form_80014356-c9bd-4a50-98a1-dc6b07416f94_postal):not(#form_62a05c90-bcf2-4166-92c1-5ad94a4031f0):not(#form_f1a5b845-8748-4dcf-be16-43b027a849f0):not(#form_738ec96d-aaf1-4ccd-a090-b9a2bdca6f16):not([name='total']):not([name^='score'])",
    // DET component boxes stay manual whole (see the header): eight boxes across two
    // score sets, neither certainly the CRM generic component values.
    "tbody[class~='type_block'][class~='type_duolingo160'] input[name^='score']",
    // Cambridge Use of English (score2) has no CRM source key.
    "tbody[class~='subtype_block'][class~='subtype_cambridge_CAE'] input[name='score2']",
    "select:not(#form_27bae635-37e3-44f4-be9f-5615c2aa6f20):not(#form_934dfc6b-cf23-47de-ba43-630b8a83598d):not(#form_80014356-c9bd-4a50-98a1-dc6b07416f94_country):not(#form_80014356-c9bd-4a50-98a1-dc6b07416f94_region):not(#form_189e8fa5-48b2-4581-bbb8-1727ca0f3eeb):not(#form_a0d76fca-cacb-4404-b53c-1b621a641b6b):not(#type)",
    "textarea:not(#form_80014356-c9bd-4a50-98a1-dc6b07416f94_street)",
  ],
};
const index = globalThis.SAMS_PORTALS.findIndex((portal) => portal.id === config.id);
if (index === -1) globalThis.SAMS_PORTALS.push(config);
else globalThis.SAMS_PORTALS[index] = config;
}
