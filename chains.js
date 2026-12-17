/*
 * Составные процессы (цепочки аппаратов) для учебного i–d Практикума.
 *
 * Этап цепочки получает состояние воздуха на входе и возвращает состояние
 * на выходе, траекторию этапа и энергетические/влажностные показатели.
 * Все расчёты — на 1 кг сухого воздуха при 101 325 Па.
 */
(function (root, factory) {
  "use strict";
  const Psychro = typeof module === "object" && module.exports && !root.Psychro
    ? require("./psychro.js")
    : root.Psychro;
  const api = factory(Psychro);
  if (typeof module === "object" && module.exports) module.exports = api;
  root.Chains = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (Psychro) {
  "use strict";

  const P = Psychro;
  const P0 = P.P0;
  const HARD = { tMin: -50, tMax: 80, dMax: 80 };
  const STEAM_ENTHALPY = 2676;

  const STAGE_TYPES = {
    heating: { label: "Нагрев" },
    "cooling-dehum": { label: "Охлаждение с осушением" },
    "surface-cooler": { label: "Поверхностный охладитель" },
    adiabatic: { label: "Адиабатическое увлажнение" },
    steam: { label: "Паровое увлажнение" }
  };

  function userError(message) {
    const error = new Error(message);
    error.userMessage = message;
    return error;
  }

  function point(t, rh, label) {
    const d = P.humidityRatio(t, rh, P0);
    return { t, d, label: label || "" };
  }

  function makeState(t, d) {
    return {
      t,
      d,
      i: P.enthalpy(t, d),
      rh: P.relativeHumidity(t, d, P0)
    };
  }

  function stateFromPoint(value) {
    if (!value || !Number.isFinite(value.t) || !Number.isFinite(value.d)) {
      throw userError("Начальное состояние задано некорректно.");
    }
    const s = makeState(value.t, value.d);
    if (s.t < HARD.tMin || s.t > HARD.tMax) {
      throw userError("Температура начального воздуха должна быть в пределах −50…80 °C.");
    }
    if (s.d < 0 || s.d > HARD.dMax) {
      throw userError("Влагосодержание начального воздуха должно быть от 0 до 80 г/кг.");
    }
    if (s.rh > 100.0001) {
      throw userError("Начальное состояние попадает в зону тумана (φ > 100 %).");
    }
    return s;
  }

  function ensureState(t, d) {
    if (!Number.isFinite(t) || !Number.isFinite(d)) {
      throw userError("Не удалось рассчитать состояние этапа.");
    }
    if (t < HARD.tMin || t > HARD.tMax) {
      throw userError("Температура после этапа выходит за пределы −50…80 °C.");
    }
    if (d < -1e-7 || d > HARD.dMax) {
      throw userError("Влагосодержание после этапа выходит за пределы 0…80 г/кг.");
    }
    const s = makeState(t, d);
    if (s.rh > 100.05) {
      throw userError("Состояние после этапа попадает в зону тумана (φ > 100 %).");
    }
    return s;
  }

  function validateRh(value, stageLabel) {
    if (!Number.isFinite(value)) {
      throw userError("Задайте целевую относительную влажность для этапа «" + (stageLabel || "увлажнение") + "».");
    }
    if (value <= 0 || value > 100) {
      throw userError("Относительная влажность после этапа должна быть от 0 до 100 %.");
    }
  }

  function validateTemperature(value, stageLabel) {
    if (!Number.isFinite(value)) {
      throw userError("Задайте температуру для этапа «" + (stageLabel || "обработка") + "».");
    }
    if (value < HARD.tMin || value > HARD.tMax) {
      throw userError("Температура этапа должна быть в пределах −50…80 °C.");
    }
  }

  function stepHeating(from, stage) {
    const targetT = stage.targetT;
    validateTemperature(targetT, stage.name);
    if (targetT <= from.t + 0.02) {
      throw userError("Температура нагрева должна быть выше температуры на входе этапа (" + from.t.toFixed(1) + " °C).");
    }
    const to = ensureState(targetT, from.d);
    return {
      type: "heating",
      name: stage.name || STAGE_TYPES.heating.label,
      from,
      to,
      path: [from, to],
      deltaT: to.t - from.t,
      deltaD: 0,
      deltaI: to.i - from.i,
      heat: to.i - from.i,
      waterAdded: 0,
      condensate: 0,
      warning: null
    };
  }

  function stepCoolingDehum(from, stage) {
    const targetT = stage.targetT;
    validateTemperature(targetT, stage.name);
    if (targetT >= from.t - 0.02) {
      throw userError("Температура после охладителя должна быть ниже температуры на входе этапа (" + from.t.toFixed(1) + " °C).");
    }

    const dSatTarget = P.satHumidity(targetT, P0);
    const toD = Math.min(from.d, dSatTarget);
    const to = ensureState(targetT, toD);
    const dewT = P.dewPoint(from.d, P0);
    let path;
    let warning = null;

    if (toD < from.d - 1e-6) {
      path = [from];
      if (dewT < from.t - 0.01) {
        path.push(ensureState(dewT, from.d));
      }
      const startSatT = Math.min(dewT, from.t - 0.001);
      const steps = Math.max(4, Math.ceil(Math.abs(targetT - startSatT) / 0.5));
      for (let k = 1; k <= steps; k++) {
        const t = startSatT + (targetT - startSatT) * k / steps;
        path.push(makeState(t, P.satHumidity(t, P0)));
      }
    } else {
      path = [from, to];
      warning = "Целевая температура выше точки росы — осушения на этом этапе не будет.";
    }

    return {
      type: "cooling-dehum",
      name: stage.name || STAGE_TYPES["cooling-dehum"].label,
      from,
      to,
      path,
      deltaT: to.t - from.t,
      deltaD: to.d - from.d,
      deltaI: to.i - from.i,
      heat: to.i - from.i,
      waterAdded: 0,
      condensate: Math.max(0, from.d - to.d),
      warning
    };
  }

  /**
   * Поверхностный охладитель.
   * adp — эффективная температура смоченной поверхности (АДТ), °C.
   * cf  — коэффициент контакта (1 − доля байпаса), 0…1.
   *
   * Если АДТ ниже точки росы входящего воздуха, охладитель влажный:
   * конечная точка лежит на прямой A–АДТ. Часть воздуха проходит мимо
   * поверхности и смешивается с охлаждённым.
   *
   * Если АДТ не ниже точки росы, конденсации нет: воздух охлаждается
   * при постоянном влагосодержании, а CF задаёт долю воздуха, дошедшую
   * до поверхности (сухой режим).
   */
  function stepSurfaceCooler(from, stage) {
    const adp = stage.adp;
    const cf = stage.cf;

    if (!Number.isFinite(adp)) {
      throw userError("Задайте АДТ (температуру смоченной поверхности) для этапа «" + (stage.name || STAGE_TYPES["surface-cooler"].label) + "».");
    }
    if (adp < HARD.tMin || adp > HARD.tMax) {
      throw userError("АДТ должна быть в пределах −50…80 °C.");
    }
    if (!Number.isFinite(cf)) {
      throw userError("Задайте коэффициент контакта CF.");
    }
    if (cf <= 0 || cf > 1) {
      throw userError("CF должен быть больше 0 и не больше 1.");
    }
    if (adp >= from.t - 0.02) {
      throw userError("АДТ должна быть ниже температуры воздуха на входе этапа (" + from.t.toFixed(1) + " °C).");
    }

    const dewT = P.dewPoint(from.d, P0);
    const wet = adp < dewT - 0.02;

    if (wet) {
      const adpState = makeState(adp, P.satHumidity(adp, P0));
      const toD = from.d - cf * (from.d - adpState.d);
      const toI = from.i - cf * (from.i - adpState.i);
      const toT = P.temperatureFromDI(toD, toI);
      const to = ensureState(toT, toD);

      return {
        type: "surface-cooler",
        name: stage.name || STAGE_TYPES["surface-cooler"].label,
        from,
        to,
        path: [from, to],
        adp: adpState,
        coilMode: "wet",
        cf,
        deltaT: to.t - from.t,
        deltaD: to.d - from.d,
        deltaI: to.i - from.i,
        heat: to.i - from.i,
        waterAdded: 0,
        condensate: Math.max(0, from.d - to.d),
        warning: null
      };
    }

    const toT = from.t - cf * (from.t - adp);
    const to = ensureState(toT, from.d);
    return {
      type: "surface-cooler",
      name: stage.name || STAGE_TYPES["surface-cooler"].label,
      from,
      to,
      path: [from, to],
      adp: null,
      adpTemp: adp,
      coilMode: "dry",
      cf,
      deltaT: to.t - from.t,
      deltaD: 0,
      deltaI: to.i - from.i,
      heat: to.i - from.i,
      waterAdded: 0,
      condensate: 0,
      warning: "АДТ не ниже точки росы входящего воздуха — конденсации нет, охладитель работает в сухом режиме."
    };
  }

  function stepAdiabatic(from, stage) {
    const targetRh = stage.targetRh;
    validateRh(targetRh, stage.name);
    if (targetRh <= from.rh + 0.05) {
      throw userError("Целевая влажность должна быть выше входной (" + from.rh.toFixed(1) + " %).");
    }

    const end = P.adiabaticEndpoint({ i: from.i }, targetRh, P0);
    const to = ensureState(end.t, end.d);
    const deltaI = Math.abs(to.i - from.i) < 1e-6 ? 0 : to.i - from.i;
    return {
      type: "adiabatic",
      name: stage.name || STAGE_TYPES.adiabatic.label,
      from,
      to,
      path: [from, to],
      deltaT: to.t - from.t,
      deltaD: to.d - from.d,
      deltaI,
      heat: deltaI,
      waterAdded: to.d - from.d,
      condensate: 0,
      warning: null
    };
  }

  function stepSteam(from, stage) {
    const mode = stage.mode === "dd" ? "dd" : "rh";
    let to;

    if (mode === "rh") {
      const targetRh = stage.targetRh;
      validateRh(targetRh, stage.name);
      if (targetRh <= from.rh + 0.05) {
        throw userError("Целевая влажность должна быть выше входной (" + from.rh.toFixed(1) + " %).");
      }
      const end = P.steamEndpoint({ i: from.i, d: from.d, t: from.t }, targetRh, STEAM_ENTHALPY, P0);
      to = ensureState(end.t, end.d);
    } else {
      const deltaD = stage.targetDeltaD;
      if (!Number.isFinite(deltaD) || deltaD <= 0) {
        throw userError("Задайте добавку влаги паром больше нуля, г/кг.");
      }
      const toD = from.d + deltaD;
      if (toD > HARD.dMax) {
        throw userError("После увлажнения влагосодержание выходит за пределы 80 г/кг.");
      }
      const toI = from.i + (deltaD / 1000) * STEAM_ENTHALPY;
      const toT = P.temperatureFromDI(toD, toI);
      to = ensureState(toT, toD);
    }

    return {
      type: "steam",
      name: stage.name || STAGE_TYPES.steam.label,
      from,
      to,
      path: [from, to],
      deltaT: to.t - from.t,
      deltaD: to.d - from.d,
      deltaI: to.i - from.i,
      heat: to.i - from.i,
      waterAdded: to.d - from.d,
      condensate: 0,
      warning: null
    };
  }

  function solveStage(from, stage) {
    if (!stage || !stage.type) throw userError("Этап не задан.");
    if (stage.type === "heating") return stepHeating(from, stage);
    if (stage.type === "cooling-dehum") return stepCoolingDehum(from, stage);
    if (stage.type === "surface-cooler") return stepSurfaceCooler(from, stage);
    if (stage.type === "adiabatic") return stepAdiabatic(from, stage);
    if (stage.type === "steam") return stepSteam(from, stage);
    throw userError("Неизвестный тип этапа: " + stage.type + ".");
  }

  /**
   * Решает цепочку этапов.
   * Возвращает все промежуточные состояния, результаты этапов и итоговые суммы.
   */
  function solveChain(start, stages) {
    const initial = stateFromPoint(start);
    const states = [initial];
    const results = [];
    let prev = initial;
    let failed = false;
    let error = null;

    for (let i = 0; i < stages.length; i++) {
      const stage = stages[i];
      if (failed) {
        results.push({
          type: stage.type,
          name: stage.name,
          from: prev,
          to: null,
          path: [],
          error: "Не рассчитано из-за ошибки на предыдущем этапе."
        });
        continue;
      }

      try {
        const result = solveStage(prev, stage);
        results.push(result);
        states.push(result.to);
        prev = result.to;
      } catch (err) {
        failed = true;
        error = err.userMessage || err.message;
        results.push({
          type: stage.type,
          name: stage.name,
          from: prev,
          to: null,
          path: [],
          error
        });
      }
    }

    let heatIn = 0;
    let heatOut = 0;
    let waterAdded = 0;
    let condensate = 0;

    results.forEach((result) => {
      if (!result.to) return;
      if (result.heat > 0) heatIn += result.heat;
      else heatOut += Math.abs(result.heat);
      waterAdded += result.waterAdded || 0;
      condensate += result.condensate || 0;
    });

    const finalState = states[states.length - 1];

    return {
      ok: !failed,
      error,
      states,
      stages: results,
      initial,
      final: finalState,
      totals: {
        heatIn,
        heatOut,
        netDeltaI: finalState.i - initial.i,
        waterAdded,
        condensate,
        netDeltaD: finalState.d - initial.d
      }
    };
  }

  /* ---------------------------------------------------------------------- */
  /*  Учебные цепочки                                                       */
  /* ---------------------------------------------------------------------- */

  const CHAINS = [
    {
      id: "chain-adiabatic-reheat",
      category: "chain",
      title: "Нагрев → адиабатическое увлажнение → повторный нагрев",
      tag: "Испарительное охлаждение",
      initial: point(-10, 80, "Наружный зимний воздух"),
      stages: [
        { type: "heating", name: "Первичный нагрев", targetT: 25 },
        { type: "adiabatic", name: "Адиабатическое увлажнение", targetRh: 80 },
        { type: "heating", name: "Повторный нагрев", targetT: 22 }
      ],
      description:
        "Классическая схема с испарительным увлажнением. Сначала воздух нагревают, чтобы он мог принять больше влаги, затем в адиабатическом увлажнителе он охлаждается и увлажняется при почти постоянной энтальпии, а повторный нагрев доводит температуру до требуемой. Первичный нагрев компенсирует испарительное охлаждение, поэтому итоговая температура воздуха получается умеренной.",
      practice:
        "Измените целевую φ после увлажнителя или температуру первичного нагрева. Сравните, как перераспределяются нагрузки на первичный и повторный нагрев и как меняется итоговая влажность."
    },
    {
      id: "chain-cool-dehum-reheat",
      category: "chain",
      title: "Охлаждение с осушением → повторный нагрев",
      tag: "Осушение и догрев",
      initial: point(30, 60, "Тёплый влажный воздух"),
      stages: [
        { type: "cooling-dehum", name: "Охлаждение с осушением", targetT: 10 },
        { type: "heating", name: "Повторный нагрев", targetT: 22 }
      ],
      description:
        "Воздух охлаждается ниже точки росы: влага конденсируется, и в упрощённой модели воздух становится насыщенным при температуре охладителя. Затем его повторно нагревают до приточной температуры. Это типичная схема центрального кондиционера: охладитель осушает, а догрев снижает относительную влажность до комфортной. Количество конденсата равно разности влагосодержаний до и после охладителя.",
      practice:
        "Понизьте температуру после охладителя и посмотрите, как растут количество конденсата и последующая нагрузка на догрев. Для учёта байпаса откройте соседнюю цепочку с поверхностным охладителем."
    },
    {
      id: "chain-surface-cooler-reheat",
      category: "chain",
      title: "Поверхностный охладитель → повторный нагрев",
      tag: "CF и АДТ",
      initial: point(30, 60, "Тёплый влажный воздух"),
      stages: [
        { type: "surface-cooler", name: "Поверхностный охладитель", adp: 10, cf: 0.8 },
        { type: "heating", name: "Повторный нагрев", targetT: 22 }
      ],
      description:
        "Воздух проходит через поверхностный охладитель с аппаратной точкой росы 10 °C и коэффициентом контакта CF = 0,8. Не весь воздух доходит до холодной поверхности: часть байпасируется и смешивается с охлаждённым, поэтому на выходе получается не насыщенное состояние, а точка около 14 °C и 93 % при влагосодержании 9,3 г/кг. Конденсат составляет около 6,7 г/кг. Затем воздух повторно нагревают до 22 °C: относительная влажность снижается примерно до 56 %. Если увеличить CF до 1, выход приблизится к насыщению при 10 °C и конденсата станет больше; при уменьшении CF — наоборот.",
      practice:
        "Измените CF и АДТ. Уменьшите CF до 0,5 — конечная точка сместится к начальной; увеличьте до 1 — охладитель станет идеально насыщающим. Следите за количеством конденсата и нагрузкой на повторный нагрев."
    },
    {
      id: "chain-heat-steam",
      category: "chain",
      title: "Нагрев → паровое увлажнение",
      tag: "Пар: φ / Δd",
      initial: point(-10, 80, "Наружный зимний воздух"),
      stages: [
        { type: "heating", name: "Нагрев", targetT: 20 },
        { type: "steam", name: "Паровое увлажнение", mode: "rh", targetRh: 55, targetDeltaD: 6 }
      ],
      description:
        "Зимний воздух нагревается, после чего в него подаётся насыщенный пар. В отличие от адиабатического увлажнения, пар вносит и влагу, и теплоту: температура немного растёт, а энтальпия увеличивается. В этапе «Паровое увлажнение» способ задания переключается: можно задать целевую относительную влажность («до φ») или количество добавляемой влаги («по Δd»). При задании по φ конечная точка лежит на выбранной кривой влажности, при задании по Δd добавляется указанное количество пара с учётом его энтальпии.",
      practice:
        "Переключите способ задания на «по Δd» и подберите расход пара так, чтобы получить примерно ту же итоговую влажность, что и при целевой φ = 55 %. Ориентир — около 6 г/кг."
    }
  ];

  return {
    HARD,
    STEAM_ENTHALPY,
    STAGE_TYPES,
    CHAINS,
    solveChain,
    makeState,
    stateFromPoint,
    point
  };
});
