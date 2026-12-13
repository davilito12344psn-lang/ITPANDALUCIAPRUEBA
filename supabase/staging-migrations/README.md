# Staging-only database scripts

These scripts are for the isolated Supabase staging project only.

**Never copy these files into `supabase/migrations/` and never apply them to production.**

The staging database intentionally has no user profiles or production purchase catalogue. These minimal functions exist only to let the deployed Premium Edge Functions exercise the same module-entitlement RPC contract during isolated tests:

- Active Premium profiles may pass the module gate.
- Administrators must present AAL2 MFA.
- The RPC uses `SECURITY INVOKER`, so the own-profile RLS policy remains in force.
- Anonymous and service-role execution are revoked; only `authenticated` can call it.
- The allowlist is limited to the module keys used by the Premium endpoints under test.

This is not a replacement for production entitlement logic. Production must continue using the full plan-entitlement, suspension, owner/admin, and verified one-time-purchase implementation under `supabase/migrations/`.

A positive authenticated end-to-end calculation remains unverified until a dedicated staging Premium test account exists.
