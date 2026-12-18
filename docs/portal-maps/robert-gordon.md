# Robert Gordon University portal field map (inventory draft — blocked)

**Origin:** `https://portal.rgu.ac.uk`
**Student login/apply route used:** SITS IPP sign-in at `/urd/sits.urd/run/siw_ipp_lgn.login` → `SIW_IPP_USR.start_url?<session-token>` (query value not recorded)
**Inventory date:** 2026-12-15
**Config:** planned `config/portals/robert-gordon.js` (not created yet)

Generic-engine baseline (2026-12-14): signed-in Y, form N, blank/filled/missed n/a; Blocked - needs-data-to-reach-form. Reproduced unchanged on 2026-12-15.

## Journey / section shape

| Nav label | Path / route | Status |
|---|---|---|
| IPP login screen | `/urd/sits.urd/run/siw_ipp_lgn.login` | Inventoried (sign-in only — never mapped) |
| User Redirect → IPP user details confirmation page | `/urd/sits.urd/run/SIW_IPP_LGN` → `/urd/sits.urd/run/SIW_IPP_USR.start_url` | Inventoried — confirmation dead end |
| Application form sections | — | **Blocked - needs-data-to-reach-form** (no course/application entry point on the signed-in confirmation page; a course deep link / application code would be needed, none in the tracker) |

## Page-by-page inventory

### IPP login screen (`siw_ipp_lgn.login`)

| Control | Label | Type | Required? | Likely CRM key (unverified hint) | Notes |
|---|---|---|---|---|---|
| `#MUA_CODE` (name `MUA_CODE.DUMMY.MENSYS.1`) | Email Address* | text | Yes | — | Login only, never mapped |
| `#PASSWORD` (name `PASSWORD.DUMMY.MENSYS.1`) | Password* | password | Yes | — | Login only, never mapped |
| `#loginBtn` (name `OK.DUMMY.MENSYS.1`) | Log in | submit | — | — | |

SITS hidden plumbing (50 hidden inputs, `.DUMMY.MENSYS.1` names, incl. `FORM_VERIFICATION_TOKEN`) — ignore.

### IPP user details confirmation page (`SIW_IPP_USR.start_url`)

Headings: "Application Details", "User Details". Visible controls: exactly one — the `Change Password` submit button (`#PASSWORD`, name `PASSWORD.DUM3.SRS.1`); not pressed (account-changing). Links: Logout (`../run/SIW_LGN_LOGOUT.start_url`), Privacy, Disclaimer, RGU Website, Contact Us. No application/course links, no form fields, nothing to inventory beyond this shape. (Dec 14 also recorded that a direct checklist route auto-logs-out; not retried — the signed-in session has no path into an application form without course codes.)

## Mapping risks

- The SITS IPP application form behind a course deep link is entirely unobserved: expect SITS `.DUMMY.`-suffixed names, `siw_ipp_app`-style checklist pages, and possibly iframe-free sequential posts — all unverified for RGU.
- Session-token URLs (`start_url?<token>`) change every sign-in; a future config must match on path only.
