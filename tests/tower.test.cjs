/* Проверка модели градирни. Запуск: node tests/tower.test.cjs */
"use strict";

const assert = require("node:assert/strict");
const P = require("../psychro.js");
const T = require("../tower.js");

let passed = 0;
function near(actual, expected, tol, name) {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    name + ": " + actual + " vs " + expected + " (tol " + tol + ")"
  );
  passed++;
}

const input = { ...T.DEFAULTS };
const r = T.solve(input);
assert.equal(r.ok, true, r.error || "default tower calculation");
assert.equal(r.warnings.length, 0, "default calculation has no warnings");
assert.equal(r.airOut.rh, 100, "tower outlet is saturated");

near(r.wetBulbIn, 15.1434, 0.01, "inlet wet bulb");
near(r.airIn.d, 8.7345, 0.01, "inlet moisture");
near(r.airIn.i, 42.2899, 0.02, "inlet enthalpy");
near(r.airKgS, 9.8954, 0.01, "dry air mass flow");
near(r.waterKgS, 27.7778, 0.01, "water mass flow");
near(r.qKw, 581.3889, 0.1, "heat rejection");
near(r.airOut.t, 30.2498, 0.01, "outlet saturation temperature");
near(r.airOut.d, 27.6124, 0.02, "outlet moisture");
near(r.airOut.i, r.airIn.i + r.qKw / r.airKgS, 0.001, "air enthalpy balance");
near(r.evaporationKgS, 0.1868, 0.001, "evaporation mass flow");
near(r.evaporationPercent, 0.6725, 0.005, "evaporation percent");
near(r.approachK, 14.8566, 0.01, "cold water approach");
near(r.lgRatio, 2.8072, 0.01, "L/G ratio");
near(r.airWaterVolumeRatio, 300, 0.1, "air/water volume ratio");
near(r.waterOutKgS, r.waterKgS - r.evaporationKgS, 1e-9, "water mass balance");
near(T.WATER_FLOW_UNITS.m3h.toKgS(100), 27.7778, 0.001, "m3/h water to kg/s");
near(T.WATER_FLOW_UNITS.ls.toKgS(27.7778), 27.7778, 0.001, "l/s water to kg/s");
near(P.specificVolume(20, 0, P.P0), 0.8305, 0.001, "dry air specific volume");
near(P.specificVolume(input.airT, r.airIn.d, P.P0), 0.8421, 0.001, "moist inlet specific volume");
near(
  T.AIR_FLOW_UNITS.m3h.fromKgS(r.airKgS, P.specificVolume(input.airT, r.airIn.d, P.P0)),
  30000,
  0.01,
  "air volume flow roundtrip"
);
near(
  T.AIR_FLOW_UNITS.ls.fromKgS(r.airKgS, P.specificVolume(input.airT, r.airIn.d, P.P0)),
  8333.3333,
  0.01,
  "air volume flow in l/s"
);

/* Параметры, меняющие расход воздуха, меняют точку насыщения */
const moreAir = T.solve({ ...input, airFlow: 40000 });
assert.equal(moreAir.ok, true);
assert.ok(moreAir.airOut.t < r.airOut.t, "more air gives a lower saturated outlet temperature");
passed += 1;
near(moreAir.qKw, r.qKw, 0.001, "water heat unchanged by air flow");

/* Вода должна охлаждаться, а не нагреваться */
const reverseRange = T.solve({ ...input, waterIn: 30, waterOut: 35 });
assert.equal(reverseRange.ok, false);
assert.match(reverseRange.error, /на выходе должна быть ниже/);
passed += 2;

/* Предел охлаждения — мокрый термометр */
const belowWetBulb = T.solve({ ...input, waterIn: 20, waterOut: 10 });
assert.equal(belowWetBulb.ok, false);
assert.match(belowWetBulb.error, /мокрого термометра/);
passed += 2;

const zeroWater = T.solve({ ...input, waterFlow: 0 });
assert.equal(zeroWater.ok, false);
assert.match(zeroWater.error, /Расход воды/);
passed += 2;

const zeroAir = T.solve({ ...input, airFlow: 0 });
assert.equal(zeroAir.ok, false);
assert.match(zeroAir.error, /Расход воздуха/);
passed += 2;

const badRh = T.solve({ ...input, airRh: 101 });
assert.equal(badRh.ok, false);
assert.match(badRh.error, /относительная влажность|Относительная влажность/);
passed += 2;

const badAirT = T.solve({ ...input, airT: -60 });
assert.equal(badAirT.ok, false);
assert.match(badAirT.error, /Температура входящего/);
passed += 2;

const tooLittleAir = T.solve({ ...input, airFlow: 10 });
assert.equal(tooLittleAir.ok, false);
assert.match(tooLittleAir.error, /не получается/);
passed += 2;

const tinyRange = T.solve({ ...input, waterIn: 20, waterOut: 15.3 });
assert.equal(tinyRange.ok, true);
assert.ok(tinyRange.warnings.some((warning) => warning.includes("0,5 K")));
passed += 2;

const coolBelowCold = T.solve({ ...input, waterIn: 37, waterOut: 32 });
assert.equal(coolBelowCold.ok, true);
assert.ok(coolBelowCold.warnings.some((warning) => warning.includes("ниже температуры холодной воды")));
passed += 2;

console.log("OK: " + passed + " checks passed");
