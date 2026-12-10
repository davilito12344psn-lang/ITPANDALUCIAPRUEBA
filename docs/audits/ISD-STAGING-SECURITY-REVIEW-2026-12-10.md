# ISD STAGING security review — 2026-12-10

## Scope and safety boundary

- Environment reviewed: Supabase project `ITP-ANDALUCIA-STAGING-ISD` (`yfshrpzfvmrrpwscjhjz`), status `ACTIVE_HEALTHY`.
- Production project was not queried for writes or modified.
- No production deployment, merge, or data copy was performed.
- Review was read-only. No schema, policy, permission, or function changes were made during this review.

## Verified controls

- Edge Function `premium-isd-calculate` is ACTIVE, version 1, with `verify_jwt=true`.
- The handler requires a Bearer token, validates it with Supabase Auth `getUser`, and loads only the caller's own `perfiles` row.
- Premium entitlement is checked server-side. Admin access additionally requires MFA assurance level `aal2`.
- `public.perfiles` has RLS enabled and one SELECT policy limited to `auth.uid() = id`.
- The `anon` role has no SELECT/INSERT privilege on `public.perfiles`; authenticated users have SELECT but no INSERT privilege.
- `private` and `engine_control` schemas have no USAGE for `anon` or `authenticated`; their tables have no direct SELECT/INSERT grants to those roles.
- Security-definer functions in `public` are not executable by `anon` or `authenticated`; the inspected service-role-only functions remain service-role-only.
- Supabase security checks completed with five informational `rls_enabled_no_policy` findings on internal tables. These are not treated as exposed vulnerabilities because the inspected schemas are not usable by client roles and the tables have no client grants.
- Health checks returned no findings. Performance checks returned one informational unused-index notice for `private.itprf_assistant_rate_limits_expires_idx`; no automatic deletion was performed.

## Automated verification

GitHub Actions run `48510932878` for commit `db0829316846321a3480448ea74f8192489c8cf5` completed successfully. The job `Deno unit tests (ISD only)` passed:
- Browser JavaScript syntax validation
- Premium Edge Function type-check
- ISD unit tests

## Remaining verification

- Authenticated end-to-end Premium request/response has not been exercised because STAGING currently has no Auth user.
- Browser-level interaction tests for the Article 35/36 forms have not been independently demonstrated by this review.
- Legal eligibility and valuation inputs for Articles 35/36 still require documentary review by the taxpayer/adviser; the simulator cannot verify source documents or independently determine the qualifying net value.
- The informational RLS findings should be rechecked if schemas, grants, or API exposure settings change.

## Conclusion

The reviewed STAGING access boundaries show no direct client-role access to the internal schemas or the profile write path. The ISD CI suite passed. This is a scoped review, not a penetration test or certification, and it does not establish that the authenticated Premium flow works end-to-end.
