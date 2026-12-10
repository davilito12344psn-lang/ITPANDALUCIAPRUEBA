# Security baseline — historical implementation record

> **Status notice (10 December 2026):** This document preserves the security implementation record that previously lived in `SECURITY.md`. It is a historical snapshot, not a live attestation. Some counts, versions, deployed function versions and advisor findings may have changed. Use the latest Supabase Security Advisor and GitHub Actions results for current status. In particular, the current Supabase scan reports leaked-password protection disabled and three authenticated-executable SECURITY DEFINER functions; these findings supersede older statements below.

# Security baseline — ITPRF Andalucía

## Implemented

- Static frontend remains hosted on GitHub Pages. No database service key or payment secret is shipped to the browser.
- Supabase Auth is the identity provider. The frontend SDK is pinned to `@supabase/supabase-js@2.120.0`.
- Password fields now request at least 12 characters in the UI. Server-side password policy and leaked-password checks must also be enabled in Supabase Auth settings.
- Database access uses Supabase/PostgREST query-builder operations (filters and JSON payloads), not SQL assembled by concatenating user input.
- Row Level Security remains enabled on the public application tables. Anonymous table privileges were revoked; authenticated grants were reduced to operations used by the app.
- Message and notification updates are restricted to the read timestamp columns. Users cannot update message bodies, sender IDs, recipients, notification content or the sender-rank snapshot. A database trigger records the sender’s role on each message; the client displays that server-generated rank.
- Premium/admin status is verified by the deployed `premium-access` Edge Function. The function requires a valid JWT at the gateway, calls Auth `getUser(token)` with the bearer token explicitly, and reads only the caller's profile under RLS. The frontend fails closed if this check fails.
- The advanced vehicle ITP calculator now sends its inputs to the `premium-itp-calculate` Edge Function. The gateway requires a JWT; the function independently validates the user, checks the caller's Premium/admin entitlement under RLS, validates bounded input, derives the Andalusian rate and taxable base on the server, and returns the result with no-store headers. The browser no longer determines the ITP rate or tax amount for this calculator.
- CSP and Referrer-Policy meta policies were added to HTML pages. Inline scripts are allow-listed by SHA-256 hash; inline event handlers were removed from the resources print control.
- Added indexes for foreign keys flagged by Supabase advisors.
- Tightened PostgreSQL default privileges for future public objects created by the migration role. An event trigger now enables RLS and revokes anonymous/authenticated table and owned-sequence privileges on every new public table; a second trigger revokes default client execution on newly created public functions and procedures. Any future API access must be explicitly granted.

## Architecture and technology

- Frontend: HTML, CSS and JavaScript.
- Backend: Supabase Edge Functions using TypeScript/Deno.
- Database: PostgreSQL with RLS and parameterized PostgREST operations.
- Authentication and password hashing: Supabase Auth. Do not store plaintext passwords or implement a custom password hashing scheme in browser code.
- Transport encryption: HTTPS/TLS between the browser, GitHub Pages and Supabase. Supabase manages database-at-rest encryption at the platform layer.
- No application-level encryption of permanent case documents has been implemented. The current private Storage bucket is only for short-lived calculator uploads and deletes extracted files; do not use it as a permanent identity-document repository or upload highly sensitive documents.

## Important limits / actions before production

1. GitHub Pages does not let this repository set arbitrary HTTP response headers. The CSP meta policy is useful but cannot replace response headers such as HSTS, X-Content-Type-Options, X-Frame-Options / frame-ancestors, Permissions-Policy and a header-delivered CSP. Move behind Cloudflare Pages, Netlify, Vercel or a reverse proxy with an explicit header policy before claiming full header hardening.
2. Premium calculations for vehicle and housing ITP, Models 130 and 303 (including REDA), Model 131, simplified VAT and annual modules, Corporation Tax, the Model 202 40.3 calculation, the limited 2025 salary-only IRPF scenario, and the ordinary Andalusian ISD scenario (Models 650/660/651) are handled by authenticated Edge Functions. All deployed user-facing Edge Functions now pass the bearer token explicitly to Auth `getUser(token)`; the ISD function enforces JWT, caller profile entitlement and AAL2 for administrators. Its 2022+ ordinary-case tariff, reductions and bonifications are bounded, applies the 2026 donation-formalisation rules by devengo date, and rejects disability and accumulated-donation cases. Public free calculators for ITP housing, IRPF salary-only 2025 and basic Corporation Tax run in the browser and are explicitly limited estimates. The Premium Model 200 calculator remains a simplified ordinary-case liquidator, not a complete reproduction of all Model 200 boxes or special regimes; the complete official open simulator is linked to AEAT Sociedades WEB Open. The company-startup estimator remains client-side and indicative. No authenticated browser or adversarial test has been performed.
3. The ITP housing page now includes a local, printable preparation sheet for the Modelo 600 (it does not file the return and does not store the entered data). The current €40/month cart is a placeholder. No payment provider, webhook, subscription lifecycle, cancellation flow or automatic entitlement activation is active. Never grant Premium based on a client-supplied flag.
4. Supabase Security Advisor currently reports leaked-password protection disabled. Enable it in Authentication > Settings > Password Security, alongside breached-password protection, email confirmation, appropriate password minimums, MFA for administrators (the database and Edge Functions now enforce AAL2 for privileged administrator access) and suitable Auth rate limits. This setting could not be changed through the connected database tools.
5. Review SSL enforcement, database network restrictions, Auth SMTP, backup/restore, audit logging, secret rotation and alerting in the Supabase Dashboard.
6. CSP is intentionally compatible with the current inline styling. Keep script hashes synchronized whenever an inline script changes. Do not add inline `onclick` handlers or third-party scripts without reviewing the policy.
7. Test in a real browser: signup, login, password recovery, account pages, client/admin RLS boundaries, Edge Function CORS, Premium fail-closed behavior, CSP console violations and all calculators. No browser penetration test has been performed.

## Security response

Do not publish service-role keys, database passwords, JWT signing secrets, payment secrets or encryption keys in GitHub, HTML, JavaScript or client-visible environment variables. Rotate any secret immediately if it is ever exposed.
## Latest hardening and automated checks

- Added a weekly GitHub CodeQL `security-extended` analysis for JavaScript/TypeScript, triggered on pushes, pull requests and manual dispatch. The CodeQL actions are pinned to a full commit SHA; results are uploaded to GitHub code scanning. This is complementary to the repository's custom static audit and unauthenticated Edge Function smoke tests.
- Hardened `premium-itp-calculate` (Edge Function version 5): every account with `es_admin = true` now requires an AAL2 MFA session, including administrators who also have Premium level. JWT verification remains enabled.
- `premium-itp-calculate` now requires AAL2 for every administrator, even when the administrator also has Premium level. The static audit contains a regression check for this condition.
- The 2026/2027 modules calculator received corrections for the 2026 general reduction, the quarterly timing of the Model 131 reduction, and the non-deductibility of amortization for forestry activities; these checks are included in the static audit.

- A restrictive CSP meta policy is present on all 32 user-facing HTML pages (the Google Search Console verification token file is excluded). SHA-256 hashes for every inline script were recomputed and checked against the exact script contents.
- A scan of those pages found no inline HTML event-handler attributes.
- A test-created table confirmed the automatic trigger enables RLS and denies anonymous/authenticated access; a test-created public function confirmed default execution is denied to those roles.
- The frontend bundle URL was cache-busted after the server-verified session and stale-session guard changes.
- Premium verification now rejects stale asynchronous responses when the active account changes during a request.
- The vehicle ITP calculator calls `premium-itp-calculate`; client-side tax-rate and tax-amount calculation was removed. The endpoint refuses unsupported vehicle categories and non-Andalusian, non-private-sale or non-sale scenarios instead of guessing.
- The owner account has a dedicated `propietario` rank. Only that account can designate administrators or change member ranks; the `owner-manage-member` Edge Function verifies the JWT, requires AAL2 MFA, checks a server-only owner registry and performs the update server-side. The owner registry grants no access to anonymous or authenticated clients. Administrators receive Premium-equivalent access after MFA. The `mi_rango` lookup is SECURITY INVOKER and reads only the caller’s RLS-protected profile.
- A private Storage bucket `premium-calculator-documents` is configured with a 10 MB cap and allowlist for PDF, TXT, CSV, DOCX and XLSX. RLS policies restrict every operation to the authenticated user’s own folder; upload additionally requires Premium or administrator status, with AAL2 MFA for administrators. Users can still read/delete their own leftover objects if membership expires. The extraction Edge Function verifies the JWT and role again, validates file signatures, applies ZIP expansion and page/text limits, extracts text in memory and attempts to delete the temporary object in a `finally` block. No OCR, external AI processing or database retention of extracted text is configured. Scanned PDFs without selectable text are not supported. The UI offers cautious field suggestions for selected calculators; users must approve each suggestion before applying it.
- Added `scripts/security-audit.mjs`, which checks CSP presence and inline-script hashes, blocks inline event handlers and unsafe dynamic code execution, scans source files for common secret patterns, and confirms that Premium checks use the server verification endpoint.
- Added GitHub Actions workflow `.github/workflows/security-audit.yml` to run static checks and live unauthenticated-request smoke tests against the Premium, notification, document-extraction and owner-management Edge Functions on pushes, pull requests and a daily scheduled run, plus weekly Dependabot checks for GitHub Actions.
- The automated GitHub Actions security audit is passing, including static checks and unauthenticated-request smoke tests for the deployed Edge Functions. CodeQL `security-extended` is enabled on pushes, pull requests and a weekly schedule, with results uploaded to GitHub code scanning. Review current alerts rather than assuming a clean scan. Authenticated browser tests and a penetration test remain pending.

The latest Supabase Security Advisor run reports no SECURITY DEFINER warnings. The only remaining warning is leaked-password protection disabled in Supabase Auth; enable it in the dashboard before production.

The audit is static. It is not a penetration test, does not test the live website in a browser, and cannot prove that all business logic or third-party services are secure. The email-notification function is deployed but requires `RESEND_API_KEY` and `RESEND_FROM_EMAIL` as Supabase Edge Function secrets. A real authenticated end-to-end email delivery test has not yet been completed. The website-contact form and privacy notice remain provisional until the site owner completes the legal controller details and provider configuration.


## Email notifications and CI security alerts

A GitHub Actions workflow `.github/workflows/security-alert-email.yml` now sends an email to the site owner when the `Security audit` workflow fails on `main`. It requires repository Actions secrets `RESEND_API_KEY` and `RESEND_FROM_EMAIL`; without them it logs a warning and does not send. The authenticated contact form uses the `notify-owner` Edge Function and requires the same Resend secrets to be configured in Supabase Edge Function Secrets. Setup steps are in [`EMAIL-AND-SECURITY-ALERT-SETUP.md`](EMAIL-AND-SECURITY-ALERT-SETUP.md).


## Latest database checks

The latest direct database audit confirmed RLS enabled on all 9 tables in the exposed `public` schema (0 tables without RLS), no public-schema views, and 3 private Storage policies for Premium document uploads, own-file reads and own-file deletion. Storage upload authorization checks Premium status or administrator status with AAL2. The Supabase issue scan reports no critical security, performance or health findings; the remaining warning is leaked-password protection disabled in Auth.


## Current audit addendum — 10 December 2026

- GitHub PR #55 adds a full-history Gitleaks scan, Dependabot updates for GitHub Actions and a vulnerability-reporting policy. Its Secret scanning, Security audit and CodeQL workflows completed successfully for the PR commit.
- Current Supabase inventory shows 24 active Edge Functions. The reviewed privileged calculation and account functions require JWT; three monitor endpoints and the public assistant intentionally use their own server-side authentication controls. Review the current function inventory before changing this policy.
- Current Supabase security findings include: leaked-password protection disabled; three SECURITY DEFINER RPCs executable by authenticated users but containing internal role/ownership checks; and six RLS-enabled tables with no policies. No anonymous execution was found for the three RPCs. The no-policy tables deny access through RLS unless privileged server-side access is used.
- Do not interpret a successful static scan as a penetration test or authenticated end-to-end verification.
