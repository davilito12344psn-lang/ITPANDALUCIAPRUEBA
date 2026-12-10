import { hasPremiumFunctionAccess } from "./admin-access.ts";

function assertEquals(actual: boolean, expected: boolean, label: string) {
  if (actual !== expected) throw new Error(`${label}: expected ${expected}, received ${actual}`);
}

Deno.test("admin Premium at AAL1 is denied", () => assertEquals(hasPremiumFunctionAccess({ es_admin: true, nivel: "premium" }, false), false, "admin Premium AAL1"));
Deno.test("admin Premium at AAL2 is allowed", () => assertEquals(hasPremiumFunctionAccess({ es_admin: true, nivel: "premium" }, true), true, "admin Premium AAL2"));
Deno.test("admin free at AAL1 is denied", () => assertEquals(hasPremiumFunctionAccess({ es_admin: true, nivel: "free" }, false), false, "admin free AAL1"));
Deno.test("admin free at AAL2 is allowed", () => assertEquals(hasPremiumFunctionAccess({ es_admin: true, nivel: "free" }, true), true, "admin free AAL2"));
Deno.test("non-admin Premium is allowed", () => assertEquals(hasPremiumFunctionAccess({ es_admin: false, nivel: "premium" }, false), true, "user Premium"));
Deno.test("non-admin free is denied", () => assertEquals(hasPremiumFunctionAccess({ es_admin: false, nivel: "free" }, true), false, "user free"));
