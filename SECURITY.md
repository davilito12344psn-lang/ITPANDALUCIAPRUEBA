# Security baseline — ITPRF Andalucía

## Implemented

- Static frontend remains hosted on GitHub Pages. No database service key or payment secret is shipped to the browser.
- Supabase Auth is the identity provider. The frontend SDK is pinned to `@supabase/supabase-js@2.120.0`.
- Password fields now request at least 12 characters in the UI. Server-side password policy and leaked-password checks must also be enabled in Supabase Auth settings.
- Database access uses Supabase/PostgREST query-builder operations (filters and JSON payloads), not SQL assembled by concatenating user input.
- Row Level Security remains enabled on the public application tables. Anonymous table privileges were revoked; authenticated grants were reduced to operations used by the app.
- Message and notification updates are restricted to the read timestamp columns. Users cannot update message bodies, sender IDs, recipients or notification content.
- Premium/admin status is verified by the deployed `premium-access` Edge Function. The function requires a valid JWT at the gateway, calls Auth `getUser()`, and reads only the caller's profile under RLS. The frontend fails closed if this check fails.
- CSP and Referrer-Policy meta policies were added to HTML pages. Inline scripts are allow-listed by SHA-256 hash; inline event handlers were removed from the resources print control.
- Added indexes for foreign keys flagged by Supabase advisors.

## Architecture and technology

- Frontend: HTML, CSS and JavaScript.
- Backend: Supabase Edge Functions using TypeScript/Deno.
- Database: PostgreSQL with RLS and parameterized PostgREST operations.
- Authentication and password hashing: Supabase Auth. Do not store plaintext passwords or implement a custom password hashing scheme in browser code.
- Transport encryption: HTTPS/TLS between the browser, GitHub Pages and Supabase. Supabase manages database-at-rest encryption at the platform layer.
- No application-level encryption of personal case data has been implemented. Do not store identity documents or highly sensitive attachments until a private Storage bucket, per-user policies, retention rules and server-side encryption/key management have been designed.

## Important limits / actions before production

1. GitHub Pages does not let this repository set arbitrary HTTP response headers. The CSP meta policy is useful but cannot replace response headers such as HSTS, X-Content-Type-Options, X-Frame-Options / frame-ancestors, Permissions-Policy and a header-delivered CSP. Move behind Cloudflare Pages, Netlify, Vercel or a reverse proxy with an explicit header policy before claiming full header hardening.
2. Premium calculator source files are static assets. A client-side lock is not DRM: users can download public HTML/JS. The Edge Function verifies entitlements for the interface, but sensitive calculations and paid data must move to authenticated backend endpoints or private storage before paid access can be considered strongly enforced.
3. The current €40/month cart is a placeholder. No payment provider, webhook, subscription lifecycle, cancellation flow or automatic entitlement activation is active. Never grant Premium based on a client-supplied flag.
4. Supabase Security Advisor currently reports leaked-password protection disabled. Enable it in Authentication > Settings > Password Security, alongside breached-password protection, email confirmation, appropriate password minimums, MFA for administrators and suitable Auth rate limits. This setting could not be changed through the connected database tools.
5. Review SSL enforcement, database network restrictions, Auth SMTP, backup/restore, audit logging, secret rotation and alerting in the Supabase Dashboard.
6. CSP is intentionally compatible with the current inline styling. Keep script hashes synchronized whenever an inline script changes. Do not add inline `onclick` handlers or third-party scripts without reviewing the policy.
7. Test in a real browser: signup, login, password recovery, account pages, client/admin RLS boundaries, Edge Function CORS, Premium fail-closed behavior, CSP console violations and all calculators. No browser penetration test has been performed.

## Security response

Do not publish service-role keys, database passwords, JWT signing secrets, payment secrets or encryption keys in GitHub, HTML, JavaScript or client-visible environment variables. Rotate any secret immediately if it is ever exposed.