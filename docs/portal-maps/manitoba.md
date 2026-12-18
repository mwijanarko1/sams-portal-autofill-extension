# University of Manitoba portal field map (inventory draft — blocked)

**Origin:** `https://apply.umanitoba.ca`
**Student login/apply route used:** password sign-in at `/account/login` → `/portal/ug_app` (Undergraduate Applications)
**Inventory date:** 2026-12-15
**Config:** planned `config/portals/manitoba.js` (not created yet)

Generic-engine baseline (2026-12-14): signed-in Y, form N, blank/filled/missed n/a; Blocked - needs-data-to-reach-form. Reproduced unchanged on 2026-12-15.

## Journey / section shape

| Nav label | Path / route | Status |
|---|---|---|
| Login | `/account/login` | Inventoried (sign-in only; Email Address `#email`, Password `#password` — never mapped) |
| Undergraduate Applications (portal home) | `/portal/ug_app` (also the redirect target of `/apply/`) | Inventoried — no application started, no draft exists on this account |
| Start New Undergraduate Application | button, JS `window.location.href` → `https://umanitoba.ca/explore/undergraduate-admissions/requirements` | **Blocked - needs-data-to-reach-form** |
| Micro-Credential Applications | link → `https://umanitoba.ca/explore/programs-of-study/graduate` | Blocked — leaves the portal the same way |
| Application form sections (`/apply/frm` Slate pages) | — | **Not reachable** (no draft exists; Start leaves the portal before any form) |

## Page-by-page inventory

### Portal home (`/portal/ug_app`)

No form controls. Headings: "University of Manitoba Undergraduate Applications", "Undergraduate Applications", "Micro-Credential Applications". Empty-state texts: "You have not yet started an Undergraduate Application with this account" / "…Micro-Credential Application…". Buttons: `Start New Undergraduate Application` (submit-type button with inline JS redirect off-portal, see above), `Withdraw In-Progress Application`. Logout link → `/account/logout`.

### Off-portal redirect target (not the application portal)

`https://umanitoba.ca/explore/undergraduate-admissions/requirements` — marketing "Explore UM" page containing a "Program Information Portal" iframe (faculty/college search select, entry-term and Status-in-Canada filter checkboxes). This is a program finder, not an application form; no Slate `/apply/frm` form was reachable from the signed-in account. Reaching an actual application form appears to require programme-selection data handled outside the signed-in portal home (Dec 14 classification: Blocked - needs-data-to-reach-form), so no field inventory was possible this phase and nothing was typed anywhere.

## Mapping risks

- The real Slate application form (if/when a draft can be started) is entirely unobserved: expect Trent-like UUID `form_<uuid>` ids, split Month/Day/Year date selects, and popup sub-forms — all unverified for Manitoba.
- Entry into the form is gated off-portal (explore/programme selection), so a future mapping run needs a started draft on the test account first.
