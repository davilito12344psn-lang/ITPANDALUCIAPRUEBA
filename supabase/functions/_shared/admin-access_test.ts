import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { hasPremiumFunctionAccess } from "./admin-access.ts";

Deno.test("admin Premium at AAL1 is denied", () => assertEquals(hasPremiumFunctionAccess({ es_admin: true, nivel: "premium" }, false), false));
Deno.test("admin Premium at AAL2 is allowed", () => assertEquals(hasPremiumFunctionAccess({ es_admin: true, nivel: "premium" }, true), true));
Deno.test("admin free at AAL1 is denied", () => assertEquals(hasPremiumFunctionAccess({ es_admin: true, nivel: "free" }, false), false));
Deno.test("admin free at AAL2 is allowed", () => assertEquals(hasPremiumFunctionAccess({ es_admin: true, nivel: "free" }, true), true));
Deno.test("non-admin Premium is allowed", () => assertEquals(hasPremiumFunctionAccess({ es_admin: false, nivel: "premium" }, false), true));
Deno.test("non-admin free is denied", () => assertEquals(hasPremiumFunctionAccess({ es_admin: false, nivel: "free" }, true), false));
