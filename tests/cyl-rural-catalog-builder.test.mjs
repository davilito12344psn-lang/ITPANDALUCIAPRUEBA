import test from "node:test";
import assert from "node:assert/strict";
import { buildCandidateCatalog, haversineKm } from "../scripts/build-cyl-rural-catalog-candidate.mjs";

const provinces = `COD_PROV;PROVINCIA;COD_CA;COMUNIDAD AUTÓNOMA;CAPITAL
09;Burgos;07;Castilla y León;Burgos`;
const municipalities = `COD_INE;COD_PROV;PROVINCIA;NOMBRE_ACTUAL;POBLACION_MUNI;LONGITUD_ETRS89/REGCAN95;LATITUD_ETRS89/REGCAN95
09059;09;Burgos;Burgos;178733;-3.696;42.344
09001;09;Burgos;Pueblo A;2000;-3.700;42.350
09002;09;Burgos;Pueblo B;5000;-3.700;42.360
09003;09;Burgos;Pueblo C;9000;-3.200;42.344`;

test("Haversine returns zero for same point and plausible one-degree distance", () => {
  assert.equal(haversineKm(42, -3, 42, -3), 0);
  assert.ok(haversineKm(0, 0, 0, 1) > 111 && haversineKm(0, 0, 0, 1) < 112);
});

test("builder creates candidate municipal catalogue with transparent unverified status", () => {
  const result = buildCandidateCatalog(municipalities, provinces, { provinceCodes: ["09"] });
  assert.equal(result.recordCount, 4);
  assert.equal(result.candidateCount, 2);
  assert.equal(result.populationEffectiveFrom, "2025-12-31");
  assert.equal(result.populationEffectiveTo, "2026-12-30");
  assert.equal(result.distanceLegalStatus, "pending-legal-interpretation");
  assert.equal(result.coverage, "municipalities-only; EATIM/local entities not yet incorporated");
  assert.ok(result.records.every(r => r.verified === false));
  assert.equal(result.records.find(r => r.ineCode === "09001").candidateRural, true);
  assert.equal(result.records.find(r => r.ineCode === "09002").candidateRural, false);
  assert.equal(result.records.find(r => r.ineCode === "09003").candidateRural, true);
});

test("builder refuses missing provincial capital instead of inventing a distance", () => {
  const withoutCapital = municipalities.replace("09059;09;Burgos;Burgos;178733;-3.696;42.344\n", "");
  assert.throws(() => buildCandidateCatalog(withoutCapital, provinces, { provinceCodes: ["09"] }), /No se localiza el municipio capital/);
});

test("builder agrega población de entidades INE asociadas a una EATIM",()=>{
 const entitiesCsv = `CODIGOINE;NOMBRE;COD_PROV;PROVINCIA;POBLACION;INEMUNI;SUPRIMIDA_INE;DISCREPANTE_INE
09059000001;Núcleo uno;09;Burgos;1000;09059;false;false
09059000002;Núcleo dos;09;Burgos;500;09059;false;false`;
 const eatimsCsv = `CODINSCRIP;CODPROV;NOMBREPROV;CODAUTON;NOMBREAUTON;DENOMINACION;CODINE;INEMUNICIPIO;LONGITUD_ETRS89_REGCAN95;LATITUD_ETRS89_REGCAN95
EATIM-1;09;Burgos;07;Castilla y León;Entidad local menor;09059000001,09059000002;09059;-3.700;42.350`;
 const result = buildCandidateCatalog(municipalities,provinces,{provinceCodes:["09"]},{entitiesCsv,eatimsCsv});
 const eatim = result.records.find(r=>r.entityType==="EATIM");
 assert.equal(result.eatimCount,1);
 assert.equal(eatim.population,1500);
 assert.equal(eatim.candidateRural,true);
 assert.equal(eatim.verified,false);
});
test("EATIM con código INE ausente queda en revisión y nunca se marca candidata",()=>{
 const entitiesCsv = `CODIGOINE;POBLACION;SUPRIMIDA_INE;DISCREPANTE_INE
09059000001;1000;false;false`;
 const eatimsCsv = `CODINSCRIP;CODPROV;DENOMINACION;CODINE;INEMUNICIPIO;LONGITUD_ETRS89_REGCAN95;LATITUD_ETRS89_REGCAN95
EATIM-2;09;EATIM incompleta;09059000001,09059000002;09059;-3.700;42.350`;
 const result = buildCandidateCatalog(municipalities,provinces,{provinceCodes:["09"]},{entitiesCsv,eatimsCsv});
 const eatim = result.records.find(r=>r.entityType==="EATIM");
 assert.equal(eatim.verificationStatus,"eatim-population-mapping-review");
 assert.equal(eatim.candidateRural,false);
 assert.equal(eatim.population,null);
});

test("builder rechaza códigos municipales duplicados",()=>{
 const duplicated = municipalities + "\\n09001;09;Burgos;Pueblo duplicado;1000;-3.701;42.351";
 assert.throws(() => buildCandidateCatalog(duplicated,provinces,{provinceCodes:["09"]}),/Registro municipal incompleto/);
});
test("EATIM con entidades asociadas a otro municipio queda en revisión",()=>{
 const entitiesCsv = `CODIGOINE;NOMBRE;POBLACION;INEMUNI;SUPRIMIDA_INE;DISCREPANTE_INE
09059000001;Núcleo;1000;09001;false;false`;
 const eatimsCsv = `CODINSCRIP;CODPROV;DENOMINACION;CODINE;INEMUNICIPIO;LONGITUD_ETRS89_REGCAN95;LATITUD_ETRS89_REGCAN95
EATIM-3;09;EATIM ajena;09059000001;09059;-3.700;42.350`;
 const result = buildCandidateCatalog(municipalities,provinces,{provinceCodes:["09"]},{entitiesCsv,eatimsCsv});
 const eatim = result.records.find(r=>r.entityType==="EATIM");
 assert.equal(eatim.candidateRural,false);
 assert.equal(eatim.verificationStatus,"eatim-population-mapping-review");
});
