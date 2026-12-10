import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("Premium Modelo 303 sends the joint-territory confirmation to the server", async () => {
  const html = await readFile(new URL("../calculadora-303.html", import.meta.url), "utf8");
  const client = await readFile(new URL("../calculadora-303-server.js", import.meta.url), "utf8");
  assert.match(html, /id="jointTerritory"/);
  assert.match(client, /jointTerritory:\s*checked\("jointTerritory"\)/);
});

test("Premium Modelo 303 still sends the territory percentage", async () => {
  const client = await readFile(new URL("../calculadora-303-server.js", import.meta.url), "utf8");
  assert.match(client, /territoryPercent:\s*n\("territoryPercent"\)/);
});
