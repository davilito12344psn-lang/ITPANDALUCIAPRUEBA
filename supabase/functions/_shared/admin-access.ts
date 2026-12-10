export type PremiumFunctionProfile = { nivel?: unknown; es_admin?: unknown };

/** Administrators must satisfy AAL2 even when their profile also has Premium. */
export function hasPremiumFunctionAccess(
  profile: PremiumFunctionProfile,
  adminMfaVerified: boolean,
): boolean {
  return profile.es_admin === true
    ? adminMfaVerified
    : profile.nivel === "premium";
}
