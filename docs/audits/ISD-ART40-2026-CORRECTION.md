# ISD Article 40 temporal correction — 2026-12-10

## Finding

The prior `donationBonusEligible` implementation applied the EUR 5,000 documentary exception to donation events dated before 1 January 2026. That was incorrect: the exception was introduced by the 2026 Andalusian Budget Law and applies from 1 January 2026. The prior regression test incorrectly asserted identical treatment on 31 December 2025 and 1 January 2026.

The 2026 amendment also adds a specific single-public-deed requirement for cash gifts with a predetermined total amount paid in deferred instalments. The implementation previously allowed such deferred gifts below EUR 5,000 to bypass the deed requirement.

## Correction implemented

- The EUR 5,000 exception is now effective only when the taxable event date is on or after `2026-01-01`.
- Pre-2026 donations retain the former documentary requirements, including a public deed for cash and Article 12 assets and the applicable timing/source-of-funds requirements.
- Deferred cash donations dated from 2026 require one public deed covering all instalments, with the first delivery simultaneous with the deed or the deed within the permitted one-month period. The ordinary EUR 5,000 exception does not bypass this specific deferred-instalment rule.
- Added regression cases for 31 December 2025 versus 1 January 2026, the EUR 5,000 threshold, missing source-of-funds evidence, and deferred cash instalments below the threshold.

## Verification

- GitHub Actions run: `48514187817`.
- Job: `Deno unit tests (ISD only)`.
- Result: success.
- Steps confirmed successful: browser JavaScript syntax, Premium Edge Function type-check, ISD unit tests.
- Supabase STAGING Edge Function `premium-isd-calculate` deployed as version 2 with `verify_jwt=true`.
- Retrieved deployed source and confirmed the temporal gate and deferred-instalment deed requirement are present.

## Safety boundary

- Changes were committed only to `audit/isd-legal-and-engine-fixes`.
- Deployment was made only to Supabase STAGING project `yfshrpzfvmrrpwscjhjz`.
- No production deployment, merge, or production data modification was performed.
- Authenticated Premium end-to-end testing remains pending because STAGING has no test Auth user.

## Legal references reviewed

- Ley 8/2025, de 22 de diciembre, del Presupuesto de la Comunidad Autónoma de Andalucía para 2026, disposición final novena, modification of Article 40 of Ley 5/2021, effective 1 January 2026.
- BOE reference: BOE-A-2026-945.
- Junta de Andalucía, Consulta 1-2026, explaining the amended Article 40 and confirming that the donation of money need not have a specified purpose for the 99% bonus, subject to statutory requirements.
