# ISD Article 34 recipient-group interpretation — 2026-12-10

## Legal clarification

The Junta de Andalucía's DGT clarification report on Ley 5/2021 (20 December 2021, section on Articles 34 and 35) expressly explains that the references in those provisions to the "donante" being in Groups I, II or III must be understood as references to the "donatario", because the donee is the taxpayer who must satisfy the relationship requirement. This avoids applying the statutory drafting error literally.

## Implementation correction

- Renamed the Article 34 engine input from `donorRelationshipGroup` to `recipientGroup`.
- Updated the Premium Edge Function mapping to pass the donee's relationship group.
- Updated the client-side calculator mapping and validation message.
- Corrected the form guidance to say that the donee must belong to Groups I, II or III (or be an equivalent person), rather than the donor.
- Kept Group IV excluded from Article 34, consistent with the clarified requirement.
- Article 35 remains separately implemented with the special Group IV employee/manager route under its paragraph 3.

## Verification

- GitHub Actions run: `48514387647`.
- Job: `Deno unit tests (ISD only)`.
- Result: success.
- Successful steps: browser JavaScript syntax, Premium Edge Function type-check, ISD unit tests.
- Supabase STAGING `premium-isd-calculate` deployed as version 3 with `verify_jwt=true`.

## Safety boundary

- Changes are on `audit/isd-legal-and-engine-fixes` only.
- Only Supabase STAGING project `yfshrpzfvmrrpwscjhjz` was updated.
- No production deployment, merge, or production data modification was performed.
- Authenticated Premium end-to-end testing remains pending due to the absence of a STAGING Auth test user.

## Official reference

Junta de Andalucía, Dirección General de Tributos, "Informe DGT Aclaración Ley 5/2021", section Fourth, pages 6–7, explaining the interpretation of Articles 34 and 35 as referring to the donee rather than the donor.
