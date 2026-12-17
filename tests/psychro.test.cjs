/* Проверка термодинамического ядра и сценариев. Запуск: node tests/psychro.test.cjs */
"use strict";

const assert = require("node:assert/strict");
const P = require("../psychro.js");
const S = require("../scenarios.js");

let passed = 0;
function near(actual, expected, tol, name) {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    name + ": " + actual + " vs " + expected + " (tol " + tol + ")"
  );
  passed++;
}

/* Давление насыщения (ASHRAE) */
near(P.satPressure(0), 611.15, 0.1, "pws(0)");
near(P.satPressure(20), 2338.8, 0.5, "pws(20)");
near(P.satPressure(50), 12349.9, 1, "pws(50)");
near(P.satPressure(-10), 259.9, 0.3, "pws(-10)");

/* Точка 20 °C / 50 % */
const room = P.stateFromTRh(20, 50, P.P0);
near(room.d, 7.262, 0.01, "d(20/50)");
near(room.i, 38.55, 0.02, "i(20/50)");
near(P.dewPoint(room.d, P.P0), 9.272, 0.01, "dew(20/50)");
near(P.wetBulb(20, room.d, P.P0), 13.78, 0.02, "wet bulb(20/50)");
near(P.relativeHumidity(20, room.d, P.P0), 50, 0.01, "rh roundtrip");

/* Обращение формул */
const tBack = P.temperatureFromDI(room.d, room.i);
near(tBack, 20, 0.03, "temperatureFromDI roundtrip");
near(P.humidityFromTI(20, P.enthalpy(20, 12.5)), 12.5, 1e-9, "humidityFromTI roundtrip");

/* Точка росы для насыщенного состояния и сухого воздуха */
near(P.dewPoint(P.satHumidity(15, P.P0), P.P0), 15, 0.02, "dew saturation");
near(P.wetBulb(20, 0, P.P0), 5.84, 0.2, "wet bulb dry air");
near(P.wetBulb(20, P.satHumidity(20, P.P0), P.P0), 20, 0.01, "wet bulb saturated");

/* Адиабатическое увлажнение */
const aAd = P.stateFromTRh(24, 25, P.P0);
const bAd = P.adiabaticEndpoint(aAd, 80, P.P0);
near(P.enthalpy(bAd.t, bAd.d), P.enthalpy(aAd.t, aAd.d), 0.002, "adiabatic endpoint i = const");
near(P.relativeHumidity(bAd.t, bAd.d, P.P0), 80, 1e-6, "adiabatic endpoint phi");

/* Паровое увлажнение: баланс энтальпии с паром 2676 кДж/кг */
const aSt = P.stateFromTRh(20, 30, P.P0);
const bSt = P.steamEndpoint(aSt, 60, 2676, P.P0);
near(
  P.enthalpy(bSt.t, bSt.d) - P.enthalpy(aSt.t, aSt.d),
  ((bSt.d - aSt.d) / 1000) * 2676,
  1e-6,
  "steam energy balance"
);
near(P.relativeHumidity(bSt.t, bSt.d, P.P0), 60, 1e-6, "steam endpoint phi");

/* Смешение */
const aMix = P.stateFromTRh(-15, 80, P.P0);
const bMix = P.stateFromTRh(22, 50, P.P0);
const cMix = P.mixStates(aMix, bMix, 0.6, P.P0);
near(cMix.d, 0.4 * aMix.d + 0.6 * bMix.d, 1e-9, "mixing d");
near(cMix.i, 0.4 * P.enthalpy(aMix.t, aMix.d) + 0.6 * P.enthalpy(bMix.t, bMix.d), 1e-9, "mixing i");
const c0 = P.mixStates(aMix, bMix, 0, P.P0);
const c1 = P.mixStates(aMix, bMix, 1, P.P0);
near(c0.t, aMix.t, 1e-9, "mixing f=0");
near(c1.t, bMix.t, 1e-9, "mixing f=1");
assert.ok(P.maxRhOnSegment(aMix, bMix, P.P0) > 100, "mixing line reaches fog");
passed++;

/* Сценарии */
const expected = {
  heating: "heating",
  "heat-humidify": "heat-humidify",
  cooling: "cooling",
  "cooling-dehum": "cool-dehumidify",
  adiabatic: "adiabatic",
  steam: "humidify",
  sorption: "dehumidify-heat"
};

for (const scenario of S.PRESETS) {
  const a = P.stateFromTD(scenario.a.t, scenario.a.d, P.P0);
  const b = P.stateFromTD(scenario.b.t, scenario.b.d, P.P0);
  assert.ok(a.rh <= 100.000001 && b.rh <= 100.000001, scenario.id + " must be unsaturated");
  assert.ok(a.d >= 0 && b.d >= 0, scenario.id + " d >= 0");
  assert.ok(a.d <= 35 && b.d <= 35, scenario.id + " fits default d range");
  assert.ok(a.t >= -30 && a.t <= 50 && b.t >= -30 && b.t <= 50, scenario.id + " fits default t range");

  if (scenario.mix) {
    const c = P.mixStates(a, b, scenario.mix.share, P.P0);
    assert.ok(c.rh <= 100.000001, scenario.id + " default mixture must be unsaturated");
    passed++;
  } else {
    const info = S.classify(a, b);
    assert.equal(info.key, expected[scenario.id], scenario.id + " classification");
    passed++;
  }

  assert.ok(scenario.description.length > 80, scenario.id + " has an educational description");
  assert.ok(scenario.practice.length > 20, scenario.id + " has a practice hint");
  passed++;
}

/* Свободный процесс */
const customA = P.stateFromTD(S.CUSTOM_SCENARIO.a.t, S.CUSTOM_SCENARIO.a.d, P.P0);
const customB = P.stateFromTD(S.CUSTOM_SCENARIO.b.t, S.CUSTOM_SCENARIO.b.d, P.P0);
assert.equal(S.classify(customA, customB).key, "heat-humidify");
passed++;

console.log("OK: " + passed + " checks passed");
