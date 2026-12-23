/*
 * Термодинамика влажного воздуха для учебной i–d диаграммы.
 * Давление по умолчанию — 101 325 Па (стандартное атмосферное).
 *
 * Основные соотношения:
 *   d  = 0,621945 · p_пара / (P − p_пара)          [кг/кг сух. возд.]
 *   i  = 1,006·t + (d/1000)·(2501 + 1,86·t)       [кДж/кг сух. возд.]
 *   p_пара = φ · p_нас(t)
 *
 * Давление насыщенного пара — по Hyland–Wexler (ASHRAE Handbook),
 * ниже 0 °C — надо льдом. Это даёт согласованную картину для учебных задач.
 */
(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.Psychro = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const P0 = 101325;            // Па
  const EPS = 0.621945;         // отношение молекулярных масс сухого воздуха и воды
  const C_PA = 1.006;           // кДж/(кг·К), теплоёмкость сухого воздуха
  const C_PV = 1.86;            // кДж/(кг·К), теплоёмкость водяного пара
  const R0 = 2501;              // кДж/кг, теплота парообразования при 0 °C
  const C_WATER = 4.186;        // кДж/(кг·К), теплоёмкость жидкой воды
  const K_SHEAR = 2.501;        // кДж/кг на 1 г/кг: сдвиг осей i–d диаграммы

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  /** Давление насыщенного водяного пара, Па. t — в °C. */
  function satPressure(t) {
    const T = t + 273.15;
    if (!Number.isFinite(T) || T <= 0) return NaN;

    if (T <= 273.15) {
      // Над льдом (173,15…273,15 K)
      const ln = -5.6745359e3 / T
        + 6.3925247
        - 9.677843e-3 * T
        + 6.2215701e-7 * T * T
        + 2.0747825e-9 * T * T * T
        - 9.484024e-13 * T * T * T * T
        + 4.1635019 * Math.log(T);
      return Math.exp(ln);
    }

    // Над жидкой водой (273,15…473,15 K)
    const ln = -5.8002206e3 / T
      + 1.3914993
      - 4.8640239e-2 * T
      + 4.1764768e-5 * T * T
      - 1.4452093e-8 * T * T * T
      + 6.5459673 * Math.log(T);
    return Math.exp(ln);
  }

  /** Влагосодержание, г/кг сухого воздуха, по t и φ (%). */
  function humidityRatio(t, rh, P) {
    P = P || P0;
    const ps = satPressure(t);
    const phi = clamp(rh / 100, 0, 1);
    const pv = phi * ps;
    const denom = P - pv;
    if (!(denom > 0)) return NaN;
    return 1000 * EPS * pv / denom;
  }

  /** Влагосодержание насыщенного воздуха, г/кг. */
  function satHumidity(t, P) {
    return humidityRatio(t, 100, P);
  }

  /** Относительная влажность, %. Не ограничивается сверху: значение >100 означает туман. */
  function relativeHumidity(t, d, P) {
    P = P || P0;
    const ps = satPressure(t);
    const w = Math.max(0, d) / 1000;
    const pv = P * w / (EPS + w);
    return 100 * pv / ps;
  }

  /** Удельная энтальпия влажного воздуха, кДж/кг сухого воздуха. */
  function enthalpy(t, d) {
    return C_PA * t + (d / 1000) * (R0 + C_PV * t);
  }

  /** Удельный объём влажного воздуха, м³/кг сухого воздуха. */
  function specificVolume(t, d, P) {
    P = P || P0;
    return 287.05 * (t + 273.15) * (1 + 1.6078 * (d / 1000)) / P;
  }

  /** Температура по d и i: обращение формулы энтальпии. */
  function temperatureFromDI(d, i) {
    return (i - (d / 1000) * R0) / (C_PA + (d / 1000) * C_PV);
  }

  /** Влагосодержание по t и i, г/кг. */
  function humidityFromTI(t, i) {
    const denom = R0 + C_PV * t;
    return 1000 * (i - C_PA * t) / denom;
  }

  /** Точка росы, °C. Решает d_нас(t) = d. */
  function dewPoint(d, P) {
    P = P || P0;
    if (!(d > 0)) return -90;
    let lo = -90;
    let hi = 100;
    for (let k = 0; k < 100; k++) {
      const mid = (lo + hi) / 2;
      if (satHumidity(mid, P) < d) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }

  /** Температура мокрого термометра (адиабатического насыщения), °C. */
  function wetBulb(t, d, P) {
    P = P || P0;
    const wsAtT = satHumidity(t, P);
    if (!(wsAtT > d + 1e-7)) return t;

    const h0 = enthalpy(t, d);
    const f = (tw) => {
      const ws = satHumidity(tw, P);
      return enthalpy(tw, ws) - h0 - ((ws - d) / 1000) * C_WATER * tw;
    };

    let lo = Math.min(dewPoint(d, P), t);
    let hi = t;
    for (let k = 0; k < 80; k++) {
      const mid = (lo + hi) / 2;
      if (f(mid) > 0) hi = mid;
      else lo = mid;
    }
    return (lo + hi) / 2;
  }

  /** Состояние по t и φ. */
  function stateFromTRh(t, rh, P) {
    const d = humidityRatio(t, rh, P);
    return { t, d, i: enthalpy(t, d), rh };
  }

  /** Состояние по t и d. */
  function stateFromTD(t, d, P) {
    return { t, d, i: enthalpy(t, d), rh: relativeHumidity(t, d, P) };
  }

  /**
   * Адиабатическое смешение двух потоков.
   * share B — доля потока B по сухой массе (0…1).
   * Возвращает точку на прямой A–B в координатах d–i.
   */
  function mixStates(a, b, shareB, P) {
    const f = clamp(shareB, 0, 1);
    const d = (1 - f) * a.d + f * b.d;
    const i = (1 - f) * a.i + f * b.i;
    const t = temperatureFromDI(d, i);
    return { t, d, i, rh: relativeHumidity(t, d, P), shareB: f };
  }

  /**
   * Максимальная относительная влажность на отрезке смешения A–B.
   * Нужна, чтобы предупредить о возможной конденсации в зоне тумана.
   */
  function maxRhOnSegment(a, b, P, steps) {
    steps = steps || 40;
    let maxRh = 0;
    for (let k = 0; k <= steps; k++) {
      const p = mixStates(a, b, k / steps, P);
      if (p.rh > maxRh) maxRh = p.rh;
    }
    return maxRh;
  }

  /**
   * Конечное состояние адиабатического увлажнения при заданной φ.
   * i = const. Возвращает точку или null.
   */
  function adiabaticEndpoint(a, targetRh, P) {
    const target = clamp(targetRh, 0, 100);
    let lo = -80;
    let hi = 120;
    for (let k = 0; k < 100; k++) {
      const mid = (lo + hi) / 2;
      const d = humidityRatio(mid, target, P);
      if (enthalpy(mid, d) < a.i) lo = mid;
      else hi = mid;
    }
    const t = (lo + hi) / 2;
    const d = humidityRatio(t, target, P);
    return { t, d, i: enthalpy(t, d), rh: target };
  }

  /**
   * Конечное состояние парового увлажнения при заданной φ.
   * steamEnthalpy — кДж/кг добавленного пара (насыщенный пар 100 °C — около 2676).
   * Баланс: i_B = i_A + (d_B − d_A)/1000 · h_пара.
   */
  function steamEndpoint(a, targetRh, steamEnthalpy, P) {
    const target = clamp(targetRh, 0, 100);
    const hSteam = steamEnthalpy || 2676;
    let lo = -80;
    let hi = 120;
    const f = (t) => {
      const d = humidityRatio(t, target, P);
      return enthalpy(t, d) - a.i - ((d - a.d) / 1000) * hSteam;
    };
    // f монотонно растёт с температурой на рабочем участке
    for (let k = 0; k < 100; k++) {
      const mid = (lo + hi) / 2;
      if (f(mid) < 0) lo = mid;
      else hi = mid;
    }
    const t = (lo + hi) / 2;
    const d = humidityRatio(t, target, P);
    return { t, d, i: enthalpy(t, d), rh: target };
  }

  return {
    P0,
    EPS,
    C_PA,
    C_PV,
    R0,
    C_WATER,
    K_SHEAR,
    clamp,
    satPressure,
    humidityRatio,
    satHumidity,
    relativeHumidity,
    enthalpy,
    specificVolume,
    temperatureFromDI,
    humidityFromTI,
    dewPoint,
    wetBulb,
    stateFromTRh,
    stateFromTD,
    mixStates,
    maxRhOnSegment,
    adiabaticEndpoint,
    steamEndpoint
  };
});
