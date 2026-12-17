/* Проверка расчёта цепочек этапов. Запуск: node tests/chains.test.cjs */
"use strict";

const assert = require("node:assert/strict");
const P = require("../psychro.js");
const C = require("../chains.js");

let passed = 0;
function near(actual, expected, tol, name) {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    name + ": " + actual + " vs " + expected + " (tol " + tol + ")"
  );
  passed++;
}
function findChain(id) {
  const chain = C.CHAINS.find((item) => item.id === id);
  assert.ok(chain, "chain " + id + " exists");
  return chain;
}

/* Все пресеты рассчитываются и не выходят из области ненасыщенного воздуха */
for (const chain of C.CHAINS) {
  const result = C.solveChain(chain.initial, chain.stages);
  assert.equal(result.ok, true, chain.id + " must solve");
  assert.equal(result.states.length, chain.stages.length + 1, chain.id + " state count");
  result.states.forEach(function (state) {
    assert.ok(state.rh <= 100.05, chain.id + " state must be unsaturated");
    assert.ok(state.t >= -50 && state.t <= 80, chain.id + " t range");
    assert.ok(state.d >= 0 && state.d <= 80, chain.id + " d range");
  });
  passed++;
}

/* Первая цепочка: первичный нагрев — адиабатическое увлажнение — догрев */
const chain1 = findChain("chain-adiabatic-reheat");
const r1 = C.solveChain(chain1.initial, chain1.stages);
near(r1.states[1].t, 25, 0.01, "chain1 B temperature");
near(r1.states[1].rh, 6.6, 0.1, "chain1 B humidity");
near(r1.states[2].t, 11.43, 0.05, "chain1 C temperature");
near(r1.states[2].rh, 80, 0.01, "chain1 C humidity");
near(r1.states[2].i, r1.states[1].i, 0.001, "chain1 adiabatic i const");
near(r1.states[3].t, 22, 0.01, "chain1 final temperature");
near(r1.states[3].rh, 40.9, 0.1, "chain1 final humidity");
near(r1.totals.heatIn, 46.06, 0.05, "chain1 heat input");
near(r1.totals.waterAdded, 5.43, 0.02, "chain1 water added");
near(r1.stages[1].deltaI, 0, 0.001, "chain1 adiabatic heat zero");

/* Вторая цепочка: идеальное охлаждение с осушением — догрев */
const chainCoolDehum = findChain("chain-cool-dehum-reheat");
const rCoolDehum = C.solveChain(chainCoolDehum.initial, chainCoolDehum.stages);
assert.equal(rCoolDehum.stages[0].type, "cooling-dehum");
near(rCoolDehum.states[1].t, 10, 0.01, "cool-dehum B temperature");
near(rCoolDehum.states[1].rh, 100, 0.01, "cool-dehum B saturated");
near(rCoolDehum.states[1].d, 7.63, 0.02, "cool-dehum B moisture");
near(rCoolDehum.stages[0].condensate, 8.41, 0.02, "cool-dehum condensate");
assert.ok(rCoolDehum.stages[0].path.length > 2, "cool-dehum path has saturation curve");
near(rCoolDehum.states[2].rh, 46.4, 0.1, "cool-dehum final humidity");
near(rCoolDehum.totals.heatOut, 41.91, 0.05, "cool-dehum heat removed");
near(rCoolDehum.totals.heatIn, 12.24, 0.05, "cool-dehum reheat");

/* Третья цепочка: поверхностный охладитель — догрев */
const chainCooler = findChain("chain-surface-cooler-reheat");
const r2 = C.solveChain(chainCooler.initial, chainCooler.stages);
near(r2.states[1].t, 14.05, 0.05, "chain2 B temperature with CF=0.8");
near(r2.states[1].rh, 93.2, 0.2, "chain2 B humidity with CF=0.8");
near(r2.states[1].d, 9.31, 0.02, "chain2 B moisture with CF=0.8");
near(r2.stages[0].condensate, 6.73, 0.02, "chain2 condensate with CF=0.8");
assert.equal(r2.stages[0].type, "surface-cooler");
assert.equal(r2.stages[0].coilMode, "wet");
near(r2.stages[0].adp.t, 10, 0.001, "chain2 apparatus dew point");
assert.equal(r2.stages[0].path.length, 2, "surface cooler path is a straight segment");
assert.ok(r2.stages[0].deltaI < 0, "chain2 cooling heat negative");
near(r2.states[2].t, 22, 0.01, "chain2 final temperature");
near(r2.states[2].rh, 56.5, 0.2, "chain2 final humidity");
near(r2.totals.heatOut, 33.53, 0.05, "chain2 heat removed");
near(r2.totals.heatIn, 8.14, 0.05, "chain2 reheat");
near(r2.totals.netDeltaD, -6.73, 0.02, "chain2 net moisture");

/* Поверхностный охладитель: CF=1, сухой режим и проверка параметров */
const coilStagesCf1 = chainCooler.stages.map(function (stage) { return { ...stage }; });
coilStagesCf1[0].cf = 1;
const rCoil1 = C.solveChain(chainCooler.initial, coilStagesCf1);
near(rCoil1.states[1].t, 10, 0.01, "coil CF=1 leaves saturated at ADP");
near(rCoil1.states[1].rh, 100, 0.01, "coil CF=1 saturated");
near(rCoil1.stages[0].condensate, 8.41, 0.02, "coil CF=1 condensate");

const dryCoil = C.solveChain(chainCooler.initial, [
  { type: "surface-cooler", name: "Поверхностный охладитель", adp: 25, cf: 0.8 }
]);
assert.equal(dryCoil.ok, true, "dry coil is valid");
near(dryCoil.states[1].t, 26, 0.01, "dry coil outlet temperature");
near(dryCoil.states[1].d, dryCoil.initial.d, 1e-9, "dry coil moisture constant");
near(dryCoil.stages[0].condensate, 0, 1e-9, "dry coil no condensate");
assert.match(dryCoil.stages[0].warning, /сухом режиме/);
passed += 5;

const badCoilCf0 = C.solveChain(chainCooler.initial, [
  { type: "surface-cooler", name: "ПО", adp: 10, cf: 0 }
]);
assert.equal(badCoilCf0.ok, false);
assert.match(badCoilCf0.error, /CF должен быть больше 0/);
passed += 2;

const badCoilAdp = C.solveChain(chainCooler.initial, [
  { type: "surface-cooler", name: "ПО", adp: 35, cf: 0.8 }
]);
assert.equal(badCoilAdp.ok, false);
assert.match(badCoilAdp.error, /АДТ должна быть ниже температуры/);
passed += 2;

/* Паровое увлажнение: задание по φ и по расходу пара */
const chainSteam = findChain("chain-heat-steam");
assert.equal(C.CHAINS.length, 4, "four chain presets: ideal and surface-cooler cooling plus steam");
assert.equal(chainSteam.stages[1].mode, "rh", "merged steam chain defaults to target phi");
const rSteam = C.solveChain(chainSteam.initial, chainSteam.stages);
near(rSteam.states[1].t, 20, 0.01, "chain steam preheat");
near(rSteam.states[2].rh, 55, 0.01, "chain steam target rh");
near(rSteam.states[2].t, 20.97, 0.05, "chain steam temperature");
near(rSteam.stages[1].waterAdded, 7.22, 0.02, "chain steam water");
near(rSteam.stages[1].deltaI, 19.32, 0.05, "chain steam enthalpy");

/* Тот же этап, переключённый на задание по расходу пара */
const ddStages = chainSteam.stages.map(function (stage) {
  return { ...stage };
});
ddStages[1].mode = "dd";
const rSteamDd = C.solveChain(chainSteam.initial, ddStages);
near(rSteamDd.stages[1].waterAdded, 6, 0.001, "steam dd chain amount");
near(rSteamDd.states[2].t, 20.81, 0.05, "steam dd chain final temperature");
near(rSteamDd.states[2].rh, 47.7, 0.1, "steam dd chain final humidity");
near(
  rSteamDd.stages[1].deltaI,
  (6 / 1000) * C.STEAM_ENTHALPY,
  0.001,
  "steam dd chain energy balance"
);

/* Охлаждение выше точки росы не даёт конденсата, но должно предупредить */
const dryStart = { t: 20, d: P.humidityRatio(20, 30, P.P0) };
const noCond = C.solveChain(dryStart, [
  { type: "cooling-dehum", name: "Охлаждение", targetT: 15 }
]);
assert.equal(noCond.ok, true, "cooling above dew point is valid");
near(noCond.stages[0].condensate, 0, 0.001, "no condensate above dew point");
assert.ok(noCond.stages[0].warning, "warning about no dehumidification");
passed += 2;

/* Ошибки этапов */
const badHeat = C.solveChain({ t: 20, d: 5 }, [
  { type: "heating", name: "Нагрев", targetT: 15 }
]);
assert.equal(badHeat.ok, false, "heating below input must fail");
assert.match(badHeat.error, /выше температуры/);
assert.equal(badHeat.states.length, 1, "failed first stage leaves only initial state");
assert.equal(badHeat.stages[0].to, null);
passed += 2;

const badCool = C.solveChain({ t: 20, d: 5 }, [
  { type: "cooling-dehum", name: "Охлаждение", targetT: 25 }
]);
assert.equal(badCool.ok, false, "cooling above input must fail");
assert.match(badCool.error, /ниже температуры/);
passed += 2;

const badAd = C.solveChain({ t: 20, d: 10 }, [
  { type: "adiabatic", name: "Увлажнение", targetRh: 50 }
]);
assert.equal(badAd.ok, false, "adiabatic target below input humidity must fail");
assert.match(badAd.error, /выше входной/);
passed += 2;

const badSteam = C.solveChain({ t: 20, d: 10 }, [
  { type: "steam", name: "Пар", mode: "dd", targetDeltaD: 30 }
]);
assert.equal(badSteam.ok, false, "too much steam must fail");
assert.match(badSteam.error, /тумана|80 г\/кг/);
passed += 2;

const cascade = C.solveChain({ t: 20, d: 5 }, [
  { type: "heating", name: "Нагрев", targetT: 15 },
  { type: "adiabatic", name: "Увлажнение", targetRh: 60 }
]);
assert.equal(cascade.ok, false);
assert.equal(cascade.stages.length, 2);
assert.ok(cascade.stages[1].error, "following stage marked as not calculated");
passed += 2;

/* Режимы парового этапа используют соответствующие поля */
const steamRh = C.solveChain({ t: 20, d: 4.5 }, [
  { type: "steam", name: "Пар", mode: "rh", targetRh: 60, targetDeltaD: 99 }
]);
const steamDd = C.solveChain({ t: 20, d: 4.5 }, [
  { type: "steam", name: "Пар", mode: "dd", targetRh: 99, targetDeltaD: 3 }
]);
near(steamRh.stages[0].to.rh, 60, 0.01, "steam rh mode uses targetRh");
near(steamDd.stages[0].waterAdded, 3, 0.001, "steam dd mode uses targetDeltaD");
passed += 2;

console.log("OK: " + passed + " checks passed");
