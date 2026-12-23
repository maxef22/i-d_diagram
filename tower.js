/*
 * Учебная модель градирни.
 *
 * Дано:
 *   - воздух на входе: t, φ, объёмный (или массовый) расход;
 *   - вода: температуры на входе и выходе, объёмный (или массовый) расход.
 *
 * Допущения:
 *   - давление 101 325 Па;
 *   - воздух на выходе насыщен (φ = 100 %);
 *   - плотность воды 1000 кг/м³;
 *   - унос капель, продувка и нагрев от вентилятора не учитываются;
 *   - тепловой баланс упрощённый: Q = Gводы · cводы · (tвх − tвых),
 *     испарение учитывается в массовом балансе воды.
 *
 * Воздух на выходе определяется из
 *   hB = hA + Q / Gсух.возд.
 * и условия φB = 100 %. Влагосодержание B находится по температуре насыщения.
 */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./psychro.js"));
  } else {
    root.Tower = factory(root.Psychro);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (P) {
  "use strict";

  const P0 = P.P0;
  const WATER_DENSITY = 1000; // кг/м³
  const WATER_T_MIN = 0.1;
  const WATER_T_MAX = 80;
  const T_MIN = -50;
  const T_MAX = 80;
  const D_MAX = 80;

  const DEFAULTS = {
    airT: 20,
    airRh: 60,
    airFlow: 30000,
    airFlowUnit: "m3h",
    waterIn: 35,
    waterOut: 30,
    waterFlow: 100,
    waterFlowUnit: "m3h"
  };

  const WATER_FLOW_UNITS = {
    m3h: {
      label: "м³/ч",
      toKgS: function (value) { return value * WATER_DENSITY / 3600; },
      fromKgS: function (mass) { return mass * 3600 / WATER_DENSITY; }
    },
    ls: {
      label: "л/с",
      toKgS: function (value) { return value; },
      fromKgS: function (mass) { return mass; }
    },
    m3s: {
      label: "м³/с",
      toKgS: function (value) { return value * WATER_DENSITY; },
      fromKgS: function (mass) { return mass / WATER_DENSITY; }
    },
    th: {
      label: "т/ч",
      toKgS: function (value) { return value * WATER_DENSITY / 3600; },
      fromKgS: function (mass) { return mass * 3600 / WATER_DENSITY; }
    },
    kgs: {
      label: "кг/с",
      toKgS: function (value) { return value; },
      fromKgS: function (mass) { return mass; }
    }
  };

  const AIR_FLOW_UNITS = {
    m3h: {
      label: "м³/ч",
      toKgS: function (value, vSpec) { return value / 3600 / vSpec; },
      fromKgS: function (mass, vSpec) { return mass * vSpec * 3600; }
    },
    ls: {
      label: "л/с",
      toKgS: function (value, vSpec) { return value / 1000 / vSpec; },
      fromKgS: function (mass, vSpec) { return mass * vSpec * 1000; }
    },
    m3s: {
      label: "м³/с",
      toKgS: function (value, vSpec) { return value / vSpec; },
      fromKgS: function (mass, vSpec) { return mass * vSpec; }
    },
    kgs: {
      label: "кг сух.возд./с",
      toKgS: function (value) { return value; },
      fromKgS: function (mass) { return mass; }
    }
  };

  function fail(message) {
    return { ok: false, error: message, warnings: [] };
  }

  function satisfySaturation(hTarget) {
    const hi = T_MAX;
    const lo = T_MIN;
    const hLo = P.enthalpy(lo, P.satHumidity(lo, P0));
    const hHi = P.enthalpy(hi, P.satHumidity(hi, P0));
    if (!(hTarget >= hLo) || !(hTarget <= hHi)) return null;

    let a = lo;
    let b = hi;
    for (let i = 0; i < 90; i++) {
      const mid = (a + b) / 2;
      const hMid = P.enthalpy(mid, P.satHumidity(mid, P0));
      if (hMid < hTarget) a = mid;
      else b = mid;
    }
    const t = (a + b) / 2;
    const d = P.satHumidity(t, P0);
    return {
      t,
      d,
      i: P.enthalpy(t, d),
      rh: 100
    };
  }

  /**
   * Расчёт градирни.
   * @param {object} input
   * @param {number} input.airT — температура входящего воздуха, °C
   * @param {number} input.airRh — относительная влажность, %
   * @param {number} input.airFlow — расход воздуха в единицах airFlowUnit
   * @param {string} input.airFlowUnit — m3h | ls | m3s | kgs
   * @param {number} input.waterIn — температура воды на входе, °C
   * @param {number} input.waterOut — температура воды на выходе, °C
   * @param {number} input.waterFlow — расход воды в единицах waterFlowUnit
   * @param {string} input.waterFlowUnit — m3h | ls | m3s | th | kgs
   */
  function solve(input) {
    const airT = Number(input.airT);
    const airRh = Number(input.airRh);
    const airFlow = Number(input.airFlow);
    const waterIn = Number(input.waterIn);
    const waterOut = Number(input.waterOut);
    const waterFlow = Number(input.waterFlow);

    if (![airT, airRh, airFlow, waterIn, waterOut, waterFlow].every(Number.isFinite)) {
      return fail("Заполните все поля градирни числовыми значениями.");
    }

    const airUnit = AIR_FLOW_UNITS[input.airFlowUnit];
    const waterUnit = WATER_FLOW_UNITS[input.waterFlowUnit];
    if (!airUnit) return fail("Неизвестные единицы расхода воздуха.");
    if (!waterUnit) return fail("Неизвестные единицы расхода воды.");

    if (airT < T_MIN || airT > T_MAX) {
      return fail("Температура входящего воздуха должна быть в пределах −50…80 °C.");
    }
    if (airRh < 0 || airRh > 100) {
      return fail("Относительная влажность входящего воздуха должна быть от 0 до 100 %.");
    }
    if (!(airFlow > 0)) return fail("Расход воздуха должен быть больше нуля.");
    if (!(waterFlow > 0)) return fail("Расход воды должен быть больше нуля.");
    if (waterIn < WATER_T_MIN || waterIn > WATER_T_MAX || waterOut < WATER_T_MIN || waterOut > WATER_T_MAX) {
      return fail("Температуры воды должны быть в пределах 0,1…80 °C.");
    }
    if (!(waterOut < waterIn)) {
      return fail("Температура воды на выходе должна быть ниже температуры воды на входе.");
    }

    const airIn = P.stateFromTRh(airT, airRh, P0);
    if (!Number.isFinite(airIn.d) || airIn.d < 0) {
      return fail("Не удалось определить состояние входящего воздуха.");
    }
    if (airIn.d > D_MAX) {
      return fail("Входной воздух выходит за поле диаграммы: d > 80 г/кг.");
    }

    const vIn = P.specificVolume(airT, airIn.d, P0);
    if (!(vIn > 0)) return fail("Не удалось определить удельный объём входящего воздуха.");

    const airKgS = airUnit.toKgS(airFlow, vIn);
    const waterKgS = waterUnit.toKgS(waterFlow);
    if (!(airKgS > 0)) return fail("Расход воздуха должен быть больше нуля.");
    if (!(waterKgS > 0)) return fail("Расход воды должен быть больше нуля.");

    const wetBulbIn = P.wetBulb(airT, airIn.d, P0);
    if (waterOut < wetBulbIn - 0.05) {
      return fail(
        "Температура воды на выходе не может быть ниже температуры мокрого термометра входящего воздуха (" +
        wetBulbIn.toFixed(1).replace(".", ",") + " °C): это предел охлаждения испарением."
      );
    }

    const qKw = waterKgS * P.C_WATER * (waterIn - waterOut);
    const targetH = airIn.i + qKw / airKgS;
    const airOut = satisfySaturation(targetH);
    if (!airOut) {
      return fail(
        "При таком расходе воздуха и тепловой нагрузке насыщенный воздух не получается в пределах −50…80 °C. Проверьте расход воздуха и перепад температур воды."
      );
    }

    const evaporationKgS = airKgS * (airOut.d - airIn.d) / 1000;
    if (!(evaporationKgS > 1e-9)) {
      return fail("Воздух при данных параметрах не увлажняется — проверьте температуры и расходы.");
    }
    if (!(evaporationKgS < waterKgS)) {
      return fail("Расчётное испарение превышает расход воды — проверьте исходные данные.");
    }

    const waterOutKgS = waterKgS - evaporationKgS;
    const approachK = waterOut - wetBulbIn;
    const warnings = [];
    if (approachK < 0.5) {
      warnings.push("Приближение холодной воды к мокрому термометру меньше 0,5 K — практически недостижимо.");
    }
    if (airOut.t < waterOut - 0.5) {
      warnings.push("Расчётная температура воздуха на выходе ниже температуры холодной воды — проверьте расход воздуха и перепад температур.");
    }
    if (airOut.t > waterIn + 0.5) {
      warnings.push("Расчётная температура воздуха на выходе выше температуры горячей воды — проверьте расход воздуха.");
    }
    if (evaporationKgS / waterKgS > 0.05) {
      warnings.push("Испарение превышает 5 % расхода воды — это необычно много, проверьте исходные данные.");
    }

    const evaporationPercent = evaporationKgS / waterKgS * 100;
    const airVolumeM3h = airKgS * vIn * 3600;
    const waterVolumeM3h = waterKgS / WATER_DENSITY * 3600;

    return {
      ok: true,
      error: null,
      warnings,
      airIn,
      airOut,
      airKgS,
      waterKgS,
      waterOutKgS,
      vIn,
      wetBulbIn,
      qKw,
      targetH,
      evaporationKgS,
      evaporationPercent,
      approachK,
      rangeK: waterIn - waterOut,
      lgRatio: waterKgS / airKgS,
      airWaterVolumeRatio: airVolumeM3h / waterVolumeM3h,
      airVolumeM3h,
      waterVolumeM3h
    };
  }

  return {
    DEFAULTS,
    WATER_FLOW_UNITS,
    AIR_FLOW_UNITS,
    WATER_DENSITY,
    solve
  };
});
