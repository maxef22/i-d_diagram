/* ==========================================================================
   i–d Практикум — интерфейс, SVG-диаграмма и сценарии
   ========================================================================== */
(function () {
  "use strict";

  const P = window.Psychro;
  const S = window.Scenarios;
  const C = window.Chains;
  const T = window.Tower;
  const P0 = P.P0;

  const NS = "http://www.w3.org/2000/svg";
  const HARD = { tMin: -50, tMax: 80, dMax: 80 };
  const CHART = {
    w: 1000,
    h: 720,
    left: 62,
    right: 934,
    top: 22,
    bottom: 660,
    pw: 872,
    ph: 638
  };

  const $ = (id) => document.getElementById(id);

  const els = {
    workspace: $("workspace"),
    resetBtn: $("resetBtn"),
    exportBtn: $("exportBtn"),
    exportBtnLabel: $("exportBtnLabel"),
    modeBasicBtn: $("modeBasicBtn"),
    modeChainBtn: $("modeChainBtn"),
    modeTowerBtn: $("modeTowerBtn"),
    filters: $("filters"),
    presetList: $("presetList"),
    libraryEyebrow: $("libraryEyebrow"),
    libraryTitle: $("libraryTitle"),
    librarySubtitle: $("librarySubtitle"),
    libraryFootnote: $("libraryFootnote"),
    libraryFootnoteWrap: $("libraryFootnoteWrap"),
    towerInfo: $("towerInfo"),
    processPill: $("processPill"),
    processPillText: $("processPillText"),
    statusLabel: $("statusLabel"),
    chartFootHint: $("chartFootHint"),
    chartFootHintText: $("chartFootHintText"),
    chartWrap: $("chartWrap"),
    chartScroll: $("chartScroll"),
    chart: $("chart"),
    cursorReadout: $("cursorReadout"),
    chartLoading: $("chartLoading"),
    modeBadge: $("modeBadge"),
    inspectorTitle: $("inspectorTitle"),
    pointsSection: $("pointsSection"),
    resultSection: $("resultSection"),
    chainStartSection: $("chainStartSection"),
    chainStagesSection: $("chainStagesSection"),
    chainSummarySection: $("chainSummarySection"),
    chainStartCaption: $("chainStartCaption"),
    chainStartT: $("chainStartT"),
    chainStartRh: $("chainStartRh"),
    chainStartError: $("chainStartError"),
    chainStartMeta: $("chainStartMeta"),
    chainStages: $("chainStages"),
    chainStagesNote: $("chainStagesNote"),
    chainError: $("chainError"),
    chainSummary: $("chainSummary"),
    chainLegend: $("chainLegend"),
    towerLegend: $("towerLegend"),
    towerAirSection: $("towerAirSection"),
    towerWaterSection: $("towerWaterSection"),
    towerResultSection: $("towerResultSection"),
    towerAirT: $("towerAirT"),
    towerAirRh: $("towerAirRh"),
    towerAirFlow: $("towerAirFlow"),
    towerAirFlowUnit: $("towerAirFlowUnit"),
    towerAirMeta: $("towerAirMeta"),
    towerWaterInT: $("towerWaterInT"),
    towerWaterOutT: $("towerWaterOutT"),
    towerWaterFlow: $("towerWaterFlow"),
    towerWaterFlowUnit: $("towerWaterFlowUnit"),
    towerWaterMeta: $("towerWaterMeta"),
    towerError: $("towerError"),
    towerSummary: $("towerSummary"),
    towerWarning: $("towerWarning"),
    commentarySection: $("commentarySection"),
    swapBtn: $("swapBtn"),
    titleA: $("titleA"),
    titleB: $("titleB"),
    captionA: $("captionA"),
    captionB: $("captionB"),
    modeA: $("modeA"),
    modeB: $("modeB"),
    labelA1: $("labelA1"),
    labelA2: $("labelA2"),
    labelB1: $("labelB1"),
    labelB2: $("labelB2"),
    inputA1: $("inputA1"),
    inputA2: $("inputA2"),
    inputB1: $("inputB1"),
    inputB2: $("inputB2"),
    errorA: $("errorA"),
    errorB: $("errorB"),
    metaA: $("metaA"),
    metaB: $("metaB"),
    processResult: $("processResult"),
    mixingResult: $("mixingResult"),
    mixIcon: $("mixIcon"),
    resultIcon: $("resultIcon"),
    resultTitle: $("resultTitle"),
    resultHint: $("resultHint"),
    metricDt: $("metricDt"),
    metricDd: $("metricDd"),
    metricDi: $("metricDi"),
    resultNote: $("resultNote"),
    mixSlider: $("mixSlider"),
    mixSliderLabel: $("mixSliderLabel"),
    mixShareValue: $("mixShareValue"),
    mixT: $("mixT"),
    mixRh: $("mixRh"),
    mixD: $("mixD"),
    mixI: $("mixI"),
    mixNote: $("mixNote"),
    mixWarning: $("mixWarning"),
    resultScopeNote: $("resultScopeNote"),
    commentCategory: $("commentCategory"),
    commentTitle: $("commentTitle"),
    commentText: $("commentText"),
    commentPractice: $("commentPractice"),
    toast: $("toast")
  };

  /* ------------------------------------------------------------------------
     Иконки
     ------------------------------------------------------------------------ */

  const ICONS = {
    flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12.4 3.2c.8 2.4 1.5 3.9 3 5.4 1.4 1.5 2.3 3 2.3 5.1a5.7 5.7 0 0 1-11.4 0c0-1.8.7-3.1 1.8-4.3.3 1.1.8 1.9 1.6 2.4.2-3.2.8-5.7 2.7-8.6Z"/><path d="M12 16.2c1.1 0 1.9-.7 2.2-1.7"/></svg>',
    snowflake: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2 3.8 16.8"/><path d="m9.4 4.4 2.6 1.6 2.6-1.6M9.4 19.6 12 18l2.6 1.6"/></svg>',
    droplet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2c2.8 3.5 4.6 5.9 4.6 8.6a4.6 4.6 0 0 1-9.2 0c0-2.7 1.8-5.1 4.6-8.6Z"/><path d="M9.7 14.2c.3 1.1 1.2 1.8 2.2 1.9"/></svg>',
    dehumidify: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.6c2.5 3.2 4.2 5.4 4.2 7.9a4.2 4.2 0 0 1-8.4 0c0-2.5 1.7-4.7 4.2-7.9Z"/><path d="M17.4 5.2 6.6 18.8"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h4c4 0 5 8 9 8h3M4 16h4c1.7 0 3-1.5 4-3.3M15.4 8H20m0 0-2.3-2.3M20 8l-2.3 2.3M17 16l2.6-2.4M17 16l2.6 2.4"/></svg>',
    blend: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.2" cy="12" r="5.4"/><circle cx="14.8" cy="12" r="5.4"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h5m4 0h7M4 17h7m4 0h5"/><circle cx="11" cy="7" r="2.2" fill="#fff"/><circle cx="13" cy="17" r="2.2" fill="#fff"/></svg>'
  };

  const CAT_STYLE = {
    heating: { color: "#d96b1c", bg: "#fff2e5", icon: "flame" },
    cooling: { color: "#256fcf", bg: "#eaf3ff", icon: "snowflake" },
    humidify: { color: "#0c8e9b", bg: "#e8f8f9", icon: "droplet" },
    dehumidify: { color: "#6f54c7", bg: "#f1edfc", icon: "dehumidify" },
    mixing: { color: "#178a5e", bg: "#e9f7f0", icon: "shuffle" },
    combined: { color: "#b8731b", bg: "#fff6e5", icon: "blend" },
    chain: { color: "#0f766e", bg: "#e7f6f2", icon: "blend" },
    custom: { color: "#667c91", bg: "#eff4f8", icon: "sliders" }
  };

  const STAGE_STYLE = {
    heating: { color: "#d96b1c", bg: "#fff2e5", icon: "flame", label: "Нагрев" },
    "cooling-dehum": { color: "#256fcf", bg: "#eaf3ff", icon: "snowflake", label: "Охлаждение с осушением" },
    "surface-cooler": { color: "#256fcf", bg: "#eaf3ff", icon: "snowflake", label: "Поверхностный охладитель" },
    adiabatic: { color: "#0c8e9b", bg: "#e8f8f9", icon: "droplet", label: "Адиабатическое увлажнение" },
    steam: { color: "#7a57c9", bg: "#f1edfc", icon: "droplet", label: "Паровое увлажнение" }
  };

  const TONE_ICON = {
    heating: "flame",
    cooling: "snowflake",
    humidify: "droplet",
    dehumidify: "dehumidify",
    mixing: "shuffle",
    combined: "blend",
    chain: "blend",
    custom: "sliders"
  };

  const MODE_LABELS = {
    tphi: ["Температура, °C", "φ, %"],
    td: ["Температура, °C", "Влагосодержание, г/кг"],
    ti: ["Температура, °C", "Энтальпия, кДж/кг"],
    di: ["Влагосодержание, г/кг", "Энтальпия, кДж/кг"]
  };

  /* ------------------------------------------------------------------------
     Состояние приложения
     ------------------------------------------------------------------------ */

  const state = {
    appMode: "basic",
    presetId: "cooling-dehum",
    modified: false,
    mixing: false,
    mixF: 0.6,
    mixMeta: null,
    filter: "all",
    A: null,
    B: null,
    view: null,
    dragging: null,
    custom: null,
    chain: null,
    tower: null
  };

  const drag = {
    key: null,
    index: null,
    x: 0,
    y: 0,
    startX: 0,
    startY: 0,
    moved: false,
    raf: null
  };

  let toastTimer = null;

  /* ------------------------------------------------------------------------
     Форматирование и мелкие помощники
     ------------------------------------------------------------------------ */

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function roundTo(value, digits) {
    const p = Math.pow(10, digits);
    return Math.round((value + Number.EPSILON) * p) / p;
  }

  function fmt(value, digits) {
    if (!Number.isFinite(value)) return "—";
    const rounded = roundTo(value, digits === undefined ? 1 : digits);
    const abs = Math.abs(rounded).toFixed(digits === undefined ? 1 : digits).replace(".", ",");
    if (rounded < 0) return "−" + abs;
    return abs;
  }

  function fmtSigned(value, digits) {
    const rounded = roundTo(value, digits === undefined ? 1 : digits);
    if (Math.abs(rounded) < 0.5 * Math.pow(10, -(digits === undefined ? 1 : digits))) {
      return (0).toFixed(digits === undefined ? 1 : digits).replace(".", ",");
    }
    return (rounded > 0 ? "+" : "−") + Math.abs(rounded).toFixed(digits === undefined ? 1 : digits).replace(".", ",");
  }

  function fmtCompact(value, digits) {
    if (!Number.isFinite(value)) return "—";
    return fmt(value, digits).replace(/(,\d*?)0+$/, "$1").replace(/,$/, "");
  }

  function toInputNumber(value, digits) {
    return String(Number(roundTo(value, digits).toFixed(digits)));
  }

  function parseNumber(raw) {
    if (raw === null || raw === undefined) return NaN;
    const s = String(raw).trim().replace(",", ".");
    if (!s) return NaN;
    const value = Number(s);
    return Number.isFinite(value) ? value : NaN;
  }

  function clonePoint(point) {
    return {
      t: point.t,
      d: point.d,
      mode: point.mode || "tphi",
      label: point.label || ""
    };
  }

  function cloneDefaultCustom() {
    return {
      A: clonePoint(S.CUSTOM_SCENARIO.a),
      B: clonePoint(S.CUSTOM_SCENARIO.b)
    };
  }

  function cloneStage(stage) {
    return { ...stage };
  }

  function cloneStages(stages) {
    return (stages || []).map(cloneStage);
  }

  function fullState(point) {
    return {
      t: point.t,
      d: point.d,
      i: P.enthalpy(point.t, point.d),
      rh: P.relativeHumidity(point.t, point.d, P0)
    };
  }

  function categoryLabel(id) {
    if (id === "chain") return "Цепочка";
    const category = S.CATEGORIES.find((c) => c.id === id);
    return category ? category.label : id;
  }

  function categoryStyle(id) {
    return CAT_STYLE[id] || CAT_STYLE.custom;
  }

  function currentScenario() {
    if (state.appMode === "chain") {
      return currentChainScenario();
    }
    if (state.presetId === "custom") return S.CUSTOM_SCENARIO;
    return S.PRESETS.find((p) => p.id === state.presetId) || S.CUSTOM_SCENARIO;
  }

  function currentChainScenario() {
    return C.CHAINS.find((chain) => chain.id === state.chain.presetId) || C.CHAINS[0];
  }

  function chainDisplayTitle() {
    if (!state.chain || !state.chain.stages || !state.chain.stages.length) return "Цепочка";
    return state.chain.stages.map(function (stage) {
      return stage.name || (C.STAGE_TYPES[stage.type] && C.STAGE_TYPES[stage.type].label) || stage.type;
    }).join(" → ");
  }

  function recomputeChain() {
    state.chain.result = C.solveChain(
      { t: state.chain.start.t, d: state.chain.start.d },
      state.chain.stages
    );
    return state.chain.result;
  }

  function initChainSession() {
    const scenario = C.CHAINS[0];
    state.chain = {
      presetId: scenario.id,
      modified: false,
      start: clonePoint(scenario.initial),
      stages: cloneStages(scenario.stages),
      result: null
    };
    recomputeChain();
  }

  function loadChainScenario(id) {
    const scenario = C.CHAINS.find((chain) => chain.id === id);
    if (!scenario) return;

    state.chain.presetId = id;
    state.chain.modified = false;
    state.chain.start = clonePoint(scenario.initial);
    state.chain.stages = cloneStages(scenario.stages);
    recomputeChain();

    if (state.appMode !== "chain") return;

    clearChainStartError();
    state.view = computeViewBounds(state.chain.result.states);
    renderChainStartForm();
    renderChainStages();
    renderChainSummary();
    renderChainLegend();
    renderModeBadge();
    renderHeaderStatus();
    renderCommentary();
    renderChart();
    renderLibrary();
    syncResultScopeNote();
  }

  function recomputeTower() {
    if (!state.tower) return null;
    state.tower.result = T.solve(state.tower);
    return state.tower.result;
  }

  function initTowerSession() {
    state.tower = Object.assign({}, T.DEFAULTS, { result: null });
    recomputeTower();
  }

  function resetTowerSession() {
    state.tower = Object.assign({}, T.DEFAULTS, { result: null });
    recomputeTower();
  }

  function towerInletState() {
    if (!state.tower) return null;
    const airT = Number(state.tower.airT);
    const airRh = Number(state.tower.airRh);
    if (!Number.isFinite(airT) || !Number.isFinite(airRh)) return null;
    if (airT < HARD.tMin || airT > HARD.tMax || airRh < 0 || airRh > 100) return null;
    const airIn = P.stateFromTRh(airT, airRh, P0);
    if (!Number.isFinite(airIn.d) || airIn.d > HARD.dMax) return null;
    return airIn;
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => {
      els.toast.classList.remove("is-visible");
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     Загрузка сценариев и работа с точками
     ------------------------------------------------------------------------ */

  function loadScenario(id) {
    const isCustom = id === "custom";
    const scenario = isCustom ? S.CUSTOM_SCENARIO : S.PRESETS.find((p) => p.id === id);
    if (!scenario) return;

    state.presetId = id;
    state.modified = false;

    if (isCustom) {
      state.A = clonePoint(state.custom.A);
      state.B = clonePoint(state.custom.B);
      state.mixing = false;
      state.mixMeta = null;
      state.mixF = 0.6;
    } else {
      state.A = clonePoint(scenario.a);
      state.B = clonePoint(scenario.b);
      state.mixing = !!scenario.mix;
      state.mixMeta = scenario.mix ? { ...scenario.mix } : null;
      state.mixF = scenario.mix ? scenario.mix.share : 0.6;
    }

    clearAllErrors();
    state.view = computeViewBounds([state.A, state.B]);
    state.dragging = null;
    hideCursorReadout();

    renderPointForm("A");
    renderPointForm("B");
    renderModeBadge();
    renderHeaderStatus();
    renderResultBlocks();
    renderCommentary();
    renderChart();
    renderLibrary();
    syncSwapButton();
    syncResultScopeNote();

    els.chartLoading.classList.add("is-hidden");
  }

  function rememberCustom() {
    if (state.presetId !== "custom") return;
    state.custom = {
      A: clonePoint(state.A),
      B: clonePoint(state.B)
    };
  }

  function markModified() {
    if (state.presetId === "custom") {
      rememberCustom();
      return false;
    }
    if (!state.modified) {
      state.modified = true;
      return true;
    }
    return false;
  }

  function computeViewBounds(points) {
    let list = (points && points.length ? points : [state.A, state.B]).filter(
      (p) => p && Number.isFinite(p.t) && Number.isFinite(p.d)
    );
    if (!list.length) list = [{ t: 20, d: 5 }];

    const ts = list.map((p) => p.t);
    const ds = list.map((p) => p.d);

    let tMin = Math.min(-30, Math.floor(Math.min.apply(null, ts) / 10) * 10);
    let tMax = Math.max(50, Math.ceil(Math.max.apply(null, ts) / 10) * 10);
    let dMax = Math.max(35, Math.ceil((Math.max.apply(null, ds) + 2) / 5) * 5);

    tMin = Math.max(HARD.tMin, tMin);
    tMax = Math.min(HARD.tMax, tMax);
    dMax = Math.min(HARD.dMax, dMax);

    const K = P.K_SHEAR;
    const yMaxData = Math.max(
      P.enthalpy(tMax, 0),
      P.enthalpy(tMax, dMax) - K * dMax
    );
    const yMinData = Math.min(
      P.enthalpy(tMin, 0),
      P.enthalpy(tMin, dMax) - K * dMax
    );

    return {
      tMin,
      tMax,
      dMax,
      yMin: yMinData - 2.6,
      yMax: yMaxData + 2.0
    };
  }

  function currentViewPoints() {
    if (state.appMode === "chain") {
      const states = state.chain && state.chain.result ? state.chain.result.states : [];
      return states.length ? states : [state.chain.start];
    }
    if (state.appMode === "tower") {
      const points = [];
      const airIn = towerInletState();
      if (airIn) points.push(airIn);
      if (state.tower && state.tower.result && state.tower.result.ok) {
        points.push(state.tower.result.airOut);
      }
      return points.length ? points : [{ t: 20, d: 5 }];
    }
    return [state.A, state.B];
  }

  function modeFieldValues(point) {
    const mode = point.mode || "tphi";
    const rh = P.relativeHumidity(point.t, point.d, P0);
    const i = P.enthalpy(point.t, point.d);

    if (mode === "td") return [toInputNumber(point.t, 1), toInputNumber(point.d, 2)];
    if (mode === "ti") return [toInputNumber(point.t, 1), toInputNumber(i, 2)];
    if (mode === "di") return [toInputNumber(point.d, 2), toInputNumber(i, 2)];
    return [toInputNumber(point.t, 1), toInputNumber(rh, 1)];
  }

  function renderPointForm(key) {
    const point = state[key];
    const mode = point.mode || "tphi";
    const prefix = "input" + key;
    const labelEls = key === "A" ? [els.labelA1, els.labelA2] : [els.labelB1, els.labelB2];
    const inputs = key === "A" ? [els.inputA1, els.inputA2] : [els.inputB1, els.inputB2];
    const labels = MODE_LABELS[mode] || MODE_LABELS.tphi;
    const values = modeFieldValues(point);

    els["title" + key].textContent = state.mixing ? "Поток " + key : "Точка " + key;
    els["caption" + key].textContent = point.label || "";
    els["mode" + key].value = mode;

    labelEls.forEach((label, index) => {
      label.textContent = labels[index];
    });
    inputs.forEach((input, index) => {
      input.value = values[index];
      input.classList.remove("is-invalid");
      const label = labels[index] || "";
      if (label.indexOf("Температура") === 0) {
        input.min = String(HARD.tMin);
        input.max = String(HARD.tMax);
      } else if (label.indexOf("φ") === 0) {
        input.min = "0";
        input.max = "100";
      } else if (label.indexOf("Влагосодержание") === 0) {
        input.min = "0";
        input.max = String(HARD.dMax);
      } else if (label.indexOf("Энтальпия") === 0) {
        input.min = String(Math.floor(P.enthalpy(HARD.tMin, 0) * 10) / 10);
        input.max = String(Math.ceil(P.enthalpy(HARD.tMax, HARD.dMax) * 10) / 10);
      } else {
        input.removeAttribute("min");
        input.removeAttribute("max");
      }
    });

    clearError(key);
    renderPointMeta(key);
    els[prefix + "1"].setAttribute(
      "aria-label",
      (state.mixing ? "Поток " : "Точка ") + key + ": " + labels[0]
    );
    els[prefix + "2"].setAttribute(
      "aria-label",
      (state.mixing ? "Поток " : "Точка ") + key + ": " + labels[1]
    );
  }

  function renderPointMeta(key) {
    const point = state[key];
    const d = point.d;
    const i = P.enthalpy(point.t, d);
    const td = d > 1e-7 ? fmt(P.dewPoint(d, P0), 1) : "—";
    const tm = P.wetBulb(point.t, d, P0);
    const metaEl = key === "A" ? els.metaA : els.metaB;

    metaEl.innerHTML =
      'd <b>' + fmt(d, 2) + "</b> · i <b>" + fmt(i, 2) +
      "</b> · t<sub>р</sub> <b>" + td +
      "</b> · t<sub>м</sub> <b>" + fmt(tm, 1) + "</b>";
    metaEl.title = "d — влагосодержание, г/кг; i — энтальпия, кДж/кг; tр — точка росы, °C; tм — температура мокрого термометра, °C";
  }

  function clearError(key) {
    const errorEl = key === "A" ? els.errorA : els.errorB;
    const inputs = key === "A" ? [els.inputA1, els.inputA2] : [els.inputB1, els.inputB2];
    errorEl.textContent = "";
    inputs.forEach((input) => input.classList.remove("is-invalid"));
  }

  function clearAllErrors() {
    clearError("A");
    clearError("B");
  }

  function showError(key, message) {
    const errorEl = key === "A" ? els.errorA : els.errorB;
    const inputs = key === "A" ? [els.inputA1, els.inputA2] : [els.inputB1, els.inputB2];
    errorEl.textContent = message;
    inputs.forEach((input) => input.classList.add("is-invalid"));
  }

  /**
   * Переводит введённые поля в (t, d). Возвращает { t, d } или { error }.
   * Точка обязана лежать в области ненасыщенного воздуха.
   */
  function convertFields(mode, values) {
    const a = values[0];
    const b = values[1];

    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      return { error: "Введите оба значения числами." };
    }

    if (mode === "tphi") {
      const t = a;
      const rh = b;
      if (t < HARD.tMin || t > HARD.tMax) {
        return { error: "Температура должна быть в пределах −50…80 °C." };
      }
      if (rh < 0 || rh > 100) {
        return { error: "Относительная влажность должна быть от 0 до 100 %." };
      }
      const d = P.humidityRatio(t, rh, P0);
      if (!Number.isFinite(d)) {
        return { error: "При таких параметрах влагосодержание не определено." };
      }
      if (d > HARD.dMax) {
        return { error: "Влагосодержание превышает 80 г/кг — точка вне поля диаграммы." };
      }
      return { t, d };
    }

    if (mode === "td") {
      const t = a;
      const d = b;
      if (t < HARD.tMin || t > HARD.tMax) {
        return { error: "Температура должна быть в пределах −50…80 °C." };
      }
      if (d < 0 || d > HARD.dMax) {
        return { error: "Влагосодержание должно быть от 0 до 80 г/кг." };
      }
      const ds = P.satHumidity(t, P0);
      if (d > ds + 1e-7) {
        return { error: "При этой температуре такое d соответствует туману (φ > 100 %). Увеличьте t или уменьшите d." };
      }
      return { t, d };
    }

    if (mode === "ti") {
      const t = a;
      const i = b;
      if (t < HARD.tMin || t > HARD.tMax) {
        return { error: "Температура должна быть в пределах −50…80 °C." };
      }
      const d = P.humidityFromTI(t, i);
      if (!Number.isFinite(d)) {
        return { error: "Энтальпия должна быть числом." };
      }
      if (d < 0) {
        return { error: "Энтальпия ниже, чем у сухого воздуха при этой температуре." };
      }
      if (d > HARD.dMax) {
        return { error: "Влагосодержание превышает 80 г/кг — точка вне поля диаграммы." };
      }
      const ds = P.satHumidity(t, P0);
      if (d > ds + 1e-7) {
        return { error: "При этой температуре такое d соответствует туману (φ > 100 %)." };
      }
      return { t, d };
    }

    // di
    const d = a;
    const i = b;
    if (d < 0 || d > HARD.dMax) {
      return { error: "Влагосодержание должно быть от 0 до 80 г/кг." };
    }
    const t = P.temperatureFromDI(d, i);
    if (!Number.isFinite(t)) {
      return { error: "Энтальпия должна быть числом." };
    }
    if (t < HARD.tMin || t > HARD.tMax) {
      return { error: "Температура по заданным d и i выходит за пределы −50…80 °C." };
    }
    const ds = P.satHumidity(t, P0);
    if (d > ds + 1e-7) {
      return { error: "При этой температуре такое d соответствует туману (φ > 100 %)." };
    }
    return { t, d };
  }

  function commitPointInput(key) {
    const mode = state[key].mode || "tphi";
    const inputs = key === "A" ? [els.inputA1, els.inputA2] : [els.inputB1, els.inputB2];
    const values = inputs.map((input) => parseNumber(input.value));
    const converted = convertFields(mode, values);

    if (converted.error) {
      showError(key, converted.error);
      return;
    }

    const before = state.modified;
    state[key].t = converted.t;
    state[key].d = converted.d;

    clearError(key);
    state.view = computeViewBounds([state.A, state.B]);

    if (state.presetId === "custom") {
      rememberCustom();
    } else if (!state.modified) {
      state.modified = true;
    }

    renderPointForm(key);
    renderAfterPointEdit(key, state.modified !== before);
  }

  /**
   * Живое обновление во время набора. Поля не перезаписываются, чтобы
   * не сбивать курсор; окончательная нормализация происходит по change.
   */
  function previewPointInput(key) {
    const mode = state[key].mode || "tphi";
    const inputs = key === "A" ? [els.inputA1, els.inputA2] : [els.inputB1, els.inputB2];
    const values = inputs.map((input) => parseNumber(input.value));
    const converted = convertFields(mode, values);
    if (converted.error) return;

    if (
      Math.abs(state[key].t - converted.t) < 1e-9 &&
      Math.abs(state[key].d - converted.d) < 1e-9
    ) {
      return;
    }

    const before = state.modified;
    state[key].t = converted.t;
    state[key].d = converted.d;
    clearError(key);
    state.view = computeViewBounds([state.A, state.B]);

    if (state.presetId === "custom") {
      rememberCustom();
    } else if (!state.modified) {
      state.modified = true;
    }

    renderModeBadge();
    syncSwapButton();
    renderHeaderStatus();
    renderResultBlocks();
    renderChart();
    renderPointMeta(key);

    if (state.modified !== before && state.presetId !== "custom") renderLibrary();
  }

  function renderAfterPointEdit(key, libraryChanged) {
    renderModeBadge();
    syncSwapButton();
    renderHeaderStatus();
    renderResultBlocks();
    renderChart();
    if (libraryChanged) renderLibrary();
    renderPointForm(key);
  }

  function handlePointMode(key) {
    const mode = els["mode" + key].value;
    if (!MODE_LABELS[mode]) return;

    state[key].mode = mode;
    clearError(key);
    if (state.presetId === "custom") rememberCustom();
    renderPointForm(key);
  }

  function swapPoints() {
    if (state.mixing) return;

    const before = state.modified;
    const tmp = state.A;
    state.A = state.B;
    state.B = tmp;

    if (state.presetId === "custom") {
      rememberCustom();
    } else if (!state.modified) {
      state.modified = true;
    }

    clearAllErrors();
    state.view = computeViewBounds([state.A, state.B]);

    renderPointForm("A");
    renderPointForm("B");
    renderModeBadge();
    syncSwapButton();
    renderHeaderStatus();
    renderResultBlocks();
    renderChart();
    syncResultScopeNote();

    if (state.modified !== before) renderLibrary();
  }

  function syncSwapButton() {
    els.swapBtn.disabled = state.mixing;
    els.swapBtn.title = state.mixing
      ? "В режиме смешения A и B — это два входящих потока"
      : "Поменять точки A и B местами";
    els.swapBtn.setAttribute("aria-label", els.swapBtn.title);
  }

  function syncResultScopeNote() {
    els.resultScopeNote.textContent = state.mixing ? "параметры точки смеси" : "на 1 кг сухого воздуха";
  }

  /* ------------------------------------------------------------------------
     Шапка и пояснения
     ------------------------------------------------------------------------ */

  function processInfo() {
    if (state.appMode === "chain") {
      return {
        title: chainDisplayTitle(),
        tone: "chain",
        hint: "Последовательность этапов обработки воздуха."
      };
    }
    if (state.appMode === "tower") {
      return {
        title: "Градирня · насыщенный выход",
        tone: "tower",
        hint: "Вода охлаждается, воздух нагревается и увлажняется."
      };
    }
    if (state.mixing) {
      return {
        title: "Смешение потоков",
        tone: "mixing",
        hint: "Точка C лежит на прямой A–B."
      };
    }
    const info = S.classify(fullState(state.A), fullState(state.B));
    return info;
  }

  function renderModeBadge() {
    let text = "Сценарий";
    let cls = "mode-badge";

    if (state.appMode === "tower") {
      els.modeBadge.className = "mode-badge";
      els.modeBadge.textContent = "Градирня";
      return;
    }

    if (state.appMode === "chain") {
      text = state.chain.modified ? "Изменена вручную" : "Цепочка";
      if (state.chain.modified) cls += " is-modified";
      els.modeBadge.className = cls;
      els.modeBadge.textContent = text;
      return;
    }

    if (state.presetId === "custom") {
      text = "Свободный режим";
      cls += " is-custom";
    } else if (state.modified) {
      text = "Изменён вручную";
      cls += " is-modified";
    }

    els.modeBadge.className = cls;
    els.modeBadge.textContent = text;
  }

  function renderHeaderStatus() {
    const info = processInfo();
    els.processPill.dataset.tone = info.tone;
    els.processPillText.textContent = info.title;
    if (state.appMode === "tower") {
      els.statusLabel.textContent = "Текущий расчёт";
      els.chart.setAttribute(
        "aria-label",
        "i–d диаграмма влажного воздуха. Градирня. A — воздух на входе, B — насыщенный воздух на выходе."
      );
    } else if (state.appMode === "chain") {
      els.statusLabel.textContent = "Текущая цепочка";
      els.chart.setAttribute(
        "aria-label",
        "i–d диаграмма влажного воздуха. Цепочка: " + info.title + "."
      );
    } else {
      els.statusLabel.textContent = "Текущий процесс";
      els.chart.setAttribute(
        "aria-label",
        "i–d диаграмма влажного воздуха. " + info.title + ". " + state.A.label + " и " + state.B.label + "."
      );
    }
  }

  function renderCommentary() {
    const scenario = currentScenario();
    els.commentTitle.textContent = scenario.title;
    els.commentText.textContent = scenario.description;
    els.commentPractice.textContent = scenario.practice;
    els.commentCategory.textContent = categoryLabel(scenario.category);
  }

  /* ------------------------------------------------------------------------
     Результат процесса и смешение
     ------------------------------------------------------------------------ */

  function applyMetricClass(el, value, tol) {
    el.classList.remove("is-positive", "is-negative");
    if (value > (tol || 0.0001)) el.classList.add("is-positive");
    else if (value < -(tol || 0.0001)) el.classList.add("is-negative");
  }

  function renderResultBlocks() {
    syncResultScopeNote();

    if (state.mixing) {
    els.processResult.hidden = true;
      els.mixingResult.hidden = false;
      els.mixIcon.dataset.tone = "mixing";
      els.mixIcon.innerHTML = ICONS.shuffle;
      renderMixingResult();
    } else {
      els.mixingResult.hidden = true;
      els.processResult.hidden = false;
      renderProcessResult();
    }
  }

  function renderProcessResult() {
    const a = fullState(state.A);
    const b = fullState(state.B);
    const info = S.classify(a, b);
    const dt = b.t - a.t;
    const dd = b.d - a.d;
    const di = b.i - a.i;

    els.resultIcon.dataset.tone = info.tone;
    els.resultIcon.innerHTML = ICONS[TONE_ICON[info.tone] || "sliders"];
    els.resultTitle.textContent = info.title;
    els.resultHint.textContent = info.hint;

    els.metricDt.textContent = fmtSigned(dt, 1);
    els.metricDd.textContent = fmtSigned(dd, 2);
    els.metricDi.textContent = fmtSigned(di, 1);

    applyMetricClass(els.metricDt, dt, 0.05);
    applyMetricClass(els.metricDd, dd, 0.005);
    applyMetricClass(els.metricDi, di, 0.05);

    const notes = [];
    if (dd > 0.2) {
      notes.push("Добавляется влага: <b>" + fmt(dd, 2) + " г/кг</b>.");
    } else if (dd < -0.2) {
      notes.push(
        "Удаляется влага: <b>" + fmt(Math.abs(dd), 2) + " г/кг</b>" +
        (info.key === "cool-dehumidify" ? " (конденсат)" : "") + "."
      );
    }

    if (info.key === "adiabatic") {
      notes.push("Энтальпия практически не меняется (i ≈ const).");
    } else if (info.key === "dehumidify-heat") {
      notes.push("Энтальпия растёт за счёт теплоты сорбции.");
    } else if (Math.abs(di) < 0.45) {
      notes.push("Энтальпия практически не меняется.");
    } else if (di > 0) {
      notes.push("Энтальпия растёт — теплота подводится.");
    } else {
      notes.push("Энтальпия снижается — теплота отводится.");
    }

    els.resultNote.innerHTML = notes.join(" ");
  }

  function renderMixingResult() {
    const a = fullState(state.A);
    const b = fullState(state.B);
    const c = P.mixStates(a, b, state.mixF, P0);
    const maxRh = P.maxRhOnSegment(a, b, P0, 80);
    const percent = Math.round(state.mixF * 100);

    els.mixSlider.value = String(percent);
    els.mixSlider.style.setProperty("--fill", percent + "%");
    els.mixSliderLabel.textContent = state.mixMeta && state.mixMeta.shareLabel
      ? state.mixMeta.shareLabel
      : "Доля потока B";
    els.mixShareValue.textContent = percent + " %";

    els.mixT.textContent = fmt(c.t, 1);
    els.mixRh.textContent = fmt(c.rh, 1);
    els.mixD.textContent = fmt(c.d, 2);
    els.mixI.textContent = fmt(c.i, 1);

    els.mixRh.classList.toggle("is-negative", c.rh > 100.05);

    let note = "Адиабатическое смешение: d<sub>C</sub> = (1 − f)·d<sub>A</sub> + f·d<sub>B</sub>, i<sub>C</sub> = (1 − f)·i<sub>A</sub> + f·i<sub>B</sub>, где f — доля потока B.";
    if (c.rh <= 100.05 && maxRh > 100.05) {
      note += " При некоторых долях линия смешения заходит в зону тумана — возможна конденсация.";
    }
    els.mixNote.innerHTML = note;

    if (c.rh > 100.05) {
      els.mixWarning.hidden = false;
      els.mixWarning.textContent =
        "Точка C лежит в зоне тумана (φ > 100 %). Часть влаги сконденсируется; расчёт без конденсации даёт лишь оценку. Измените долю смеси или параметры потоков.";
    } else {
      els.mixWarning.hidden = true;
      els.mixWarning.textContent = "";
    }
  }

  /* ------------------------------------------------------------------------
     Цепочка этапов
     ------------------------------------------------------------------------ */

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function letterForIndex(index) {
    return index >= 0 && index < 26 ? String.fromCharCode(65 + index) : "?";
  }

  function stageStyle(type) {
    return STAGE_STYLE[type] || { color: "#667d92", bg: "#eff4f8", icon: "blend", label: type };
  }

  function pluralRu(value, one, few, many) {
    const n = Math.abs(value) % 100;
    const n1 = n % 10;
    if (n > 10 && n < 20) return many;
    if (n1 > 1 && n1 < 5) return few;
    if (n1 === 1) return one;
    return many;
  }

  function clearChainStartError() {
    els.chainStartError.textContent = "";
    els.chainStartT.classList.remove("is-invalid");
    els.chainStartRh.classList.remove("is-invalid");
  }

  function showChainStartError(message) {
    els.chainStartError.textContent = message;
    els.chainStartT.classList.add("is-invalid");
    els.chainStartRh.classList.add("is-invalid");
  }

  function renderChainStartMeta() {
    const start = state.chain.start;
    const i = P.enthalpy(start.t, start.d);
    const td = start.d > 1e-7 ? fmt(P.dewPoint(start.d, P0), 1) : "—";
    const tm = P.wetBulb(start.t, start.d, P0);
    els.chainStartMeta.innerHTML =
      "d <b>" + fmt(start.d, 2) + "</b> · i <b>" + fmt(i, 2) +
      "</b> · t<sub>р</sub> <b>" + td +
      "</b> · t<sub>м</sub> <b>" + fmt(tm, 1) + "</b>";
    els.chainStartMeta.title = "d — влагосодержание, г/кг; i — энтальпия, кДж/кг; tр — точка росы, °C; tм — температура мокрого термометра, °C";
  }

  function renderChainStartForm() {
    const start = state.chain.start;
    els.chainStartCaption.textContent = start.label || "";
    els.chainStartT.value = toInputNumber(start.t, 1);
    els.chainStartRh.value = toInputNumber(P.relativeHumidity(start.t, start.d, P0), 1);
    clearChainStartError();
    renderChainStartMeta();
  }

  function stageInputsHtml(stage, index) {
    if (stage.type === "surface-cooler") {
      return (
        '<div class="stage-controls stage-controls--coil">' +
          '<label class="field">' +
            '<span class="field-label">АДТ, °C</span>' +
            '<input class="num-input stage-input" type="number" step="any" inputmode="decimal" autocomplete="off" spellcheck="false" ' +
              'min="-50" max="80" ' +
              'data-stage-field="adp" value="' + escapeHtml(toInputNumber(stage.adp, 1)) + '" ' +
              'title="Аппаратная точка росы — эффективная температура смоченной поверхности охладителя">' +
          "</label>" +
          '<label class="field">' +
            '<span class="field-label">CF</span>' +
            '<input class="num-input stage-input" type="number" step="0.05" min="0.01" max="1" inputmode="decimal" autocomplete="off" spellcheck="false" ' +
              'data-stage-field="cf" value="' + escapeHtml(toInputNumber(stage.cf, 2)) + '" ' +
              'title="Коэффициент контакта: доля воздуха, дошедшая до поверхности; 1 − доля байпаса">' +
          "</label>" +
        "</div>"
      );
    }

    if (stage.type === "steam") {
      const mode = stage.mode === "dd" ? "dd" : "rh";
      const field = mode === "dd" ? "targetDeltaD" : "targetRh";
      const label = mode === "dd" ? "Добавка пара, г/кг" : "Целевая φ, %";
      const value = mode === "dd" ? stage.targetDeltaD : stage.targetRh;
      const bounds = mode === "dd" ? 'min="0.01" max="80"' : 'min="0" max="100"';
      return (
        '<div class="stage-controls stage-controls--steam">' +
          '<label class="field">' +
            '<span class="field-label">Способ задания</span>' +
            '<select class="mode-select stage-select" data-stage-mode="' + index + '" aria-label="Способ задания парового увлажнения">' +
              '<option value="rh"' + (mode === "rh" ? " selected" : "") + ">до φ</option>" +
              '<option value="dd"' + (mode === "dd" ? " selected" : "") + ">по Δd</option>" +
            "</select>" +
          "</label>" +
          '<label class="field">' +
            '<span class="field-label">' + label + "</span>" +
            '<input class="num-input stage-input" type="number" step="any" inputmode="decimal" autocomplete="off" spellcheck="false" ' +
              bounds + " " +
              'data-stage-field="' + field + '" value="' + escapeHtml(toInputNumber(value, 1)) + '">' +
          "</label>" +
        "</div>"
      );
    }

    const specs = {
      heating: { label: "Температура, °C", field: "targetT", digits: 1, bounds: 'min="-50" max="80"' },
      "cooling-dehum": { label: "Температура, °C", field: "targetT", digits: 1, bounds: 'min="-50" max="80"' },
      adiabatic: { label: "Целевая φ, %", field: "targetRh", digits: 1, bounds: 'min="0" max="100"' }
    };
    const spec = specs[stage.type] || { label: "Значение", field: "targetT", digits: 1, bounds: "" };
    return (
      '<div class="stage-controls">' +
        '<label class="field">' +
          '<span class="field-label">' + spec.label + "</span>" +
          '<input class="num-input stage-input" type="number" step="any" inputmode="decimal" autocomplete="off" spellcheck="false" ' +
            spec.bounds + " " +
            'data-stage-field="' + spec.field + '" value="' + escapeHtml(toInputNumber(stage[spec.field], spec.digits)) + '">' +
        "</label>" +
      "</div>"
    );
  }

  function renderChainStagesNote() {
    const count = state.chain.stages.length;
    els.chainStagesNote.textContent =
      count + " " + pluralRu(count, "этап", "этапа", "этапов");
  }

  function renderChainStages() {
    const count = state.chain.stages.length;
    els.chainStagesNote.textContent = count + " " + pluralRu(count, "этап", "этапа", "этапов");
    els.chainStages.innerHTML = state.chain.stages.map(function (stage, index) {
      const style = stageStyle(stage.type);
      const typeLabel = (C.STAGE_TYPES[stage.type] && C.STAGE_TYPES[stage.type].label) || stage.type;
      const extra = stage.type === "steam" ? " · пар 100 °C" : "";
      return (
        '<article class="chain-stage-card" data-stage-index="' + index + '">' +
          '<div class="chain-stage-head">' +
            '<span class="stage-number" style="--stage-color:' + style.color + '">' + (index + 1) + "</span>" +
            '<div class="stage-title">' +
              '<div class="stage-name">' + escapeHtml(stage.name || typeLabel) + "</div>" +
              '<div class="stage-type">' + escapeHtml(typeLabel + extra) + "</div>" +
            "</div>" +
          "</div>" +
          stageInputsHtml(stage, index) +
          '<div class="stage-result" data-stage-result></div>' +
          '<div class="state-error" data-stage-error role="alert"></div>' +
        "</article>"
      );
    }).join("");
    renderChainStageOutputs();
  }

  function renderChainStageOutputs() {
    const result = state.chain.result;
    const cards = els.chainStages.querySelectorAll(".chain-stage-card");

    cards.forEach(function (card, index) {
      const stageResult = result.stages[index];
      const resultEl = card.querySelector("[data-stage-result]");
      const errorEl = card.querySelector("[data-stage-error]");
      if (!stageResult) {
        resultEl.innerHTML = "";
        errorEl.textContent = "";
        return;
      }
      if (stageResult.error) {
        resultEl.innerHTML = "";
        errorEl.textContent = stageResult.error;
        return;
      }

      errorEl.textContent = "";
      const to = stageResult.to;
      const toLetter = letterForIndex(index + 1);
      let waterText = "Δd 0";
      if (stageResult.waterAdded > 0.005) {
        waterText = "влага +" + fmt(stageResult.waterAdded, 2) + " г/кг";
      } else if (stageResult.condensate > 0.005) {
        waterText = "конденсат " + fmt(stageResult.condensate, 2) + " г/кг";
      }

      let html =
        "<b>" + toLetter + "</b> " + fmt(to.t, 1) + " °C · φ " + fmt(to.rh, 1) +
        " % · d " + fmt(to.d, 2) + " г/кг<br>" +
        "Δi " + fmtSigned(stageResult.deltaI, 1) + " кДж/кг · " + waterText;

      if (stageResult.warning) {
        html += '<br><span class="stage-result__warn">' + escapeHtml(stageResult.warning) + "</span>";
      }
      resultEl.innerHTML = html;
    });

    els.chainError.hidden = result.ok;
    els.chainError.textContent = result.ok
      ? ""
      : "Цепочка рассчитана не полностью: " + (result.error || "проверьте параметры этапов.");
    renderChainStagesNote();
  }

  function getChainReportRows() {
    const result = state.chain.result;
    const rows = [];
    if (!result) return rows;

    rows.push({
      letter: "A",
      name: "Начальное состояние",
      initial: true,
      t: result.initial.t,
      rh: result.initial.rh,
      d: result.initial.d,
      deltaI: null,
      water: null
    });

    result.stages.forEach(function (stage, index) {
      const letter = letterForIndex(index + 1);
      if (stage.to && !stage.error) {
        let water = 0;
        if (stage.waterAdded > 0.005) water = stage.waterAdded;
        else if (stage.condensate > 0.005) water = -stage.condensate;
        rows.push({
          letter: letter,
          name: stage.name,
          initial: false,
          t: stage.to.t,
          rh: stage.to.rh,
          d: stage.to.d,
          deltaI: stage.deltaI,
          water: water
        });
      } else {
        rows.push({
          letter: letter,
          name: stage.name,
          initial: false,
          error: stage.error || "Не рассчитано"
        });
      }
    });
    return rows;
  }

  function renderChainSummary() {
    const result = state.chain.result;
    if (!result) {
      els.chainSummary.innerHTML = "";
      return;
    }

    const finalLetter = letterForIndex(result.states.length - 1);
    const finalState = result.final;
    const finalHtml =
      '<span class="chain-final__label">Итог</span>' +
      "<b>" + finalLetter + "</b>" +
      " · t <b>" + fmt(finalState.t, 1) + "</b> °C" +
      " · φ <b>" + fmt(finalState.rh, 1) + "</b> %" +
      " · d <b>" + fmt(finalState.d, 2) + "</b> г/кг" +
      " · i <b>" + fmt(finalState.i, 1) + "</b> кДж/кг" +
      (result.ok ? "" : " · расчёт не завершён");

    const totalsHtml =
      '<div class="metric-grid chain-totals">' +
        '<div class="metric"><span class="metric__label">Подведено теплоты, кДж/кг</span><strong class="metric__value">' + fmt(result.totals.heatIn, 1) + "</strong></div>" +
        '<div class="metric"><span class="metric__label">Отведено теплоты, кДж/кг</span><strong class="metric__value">' + fmt(result.totals.heatOut, 1) + "</strong></div>" +
        '<div class="metric"><span class="metric__label">Добавлено воды, г/кг</span><strong class="metric__value">' + fmt(result.totals.waterAdded, 2) + "</strong></div>" +
        '<div class="metric"><span class="metric__label">Конденсат, г/кг</span><strong class="metric__value">' + fmt(result.totals.condensate, 2) + "</strong></div>" +
      "</div>";

    const rows = getChainReportRows();
    const body = rows.map(function (row) {
      const point = '<span class="cell-point">' + row.letter + "</span>";
      if (row.error) {
        return (
          "<tr>" +
            "<td>" + point + escapeHtml(row.name) + "</td>" +
            '<td class="cell-empty">—</td>' +
            '<td class="cell-empty">—</td>' +
            '<td class="cell-empty">—</td>' +
            '<td class="cell-empty">—</td>' +
          "</tr>"
        );
      }
      const tPair =
        '<td class="cell-mono"><span>' + fmt(row.t, 1) + '</span><span class="cell-sub">' + fmt(row.rh, 1) + "</span></td>";
      const dCell = '<td class="cell-mono">' + fmt(row.d, 2) + "</td>";
      const deltaCell = row.initial
        ? '<td class="cell-empty">—</td>'
        : '<td class="cell-mono">' + fmtSigned(row.deltaI, 1) + "</td>";
      const waterCell = row.initial
        ? '<td class="cell-empty">—</td>'
        : '<td class="cell-mono">' + (Math.abs(row.water) < 0.005 ? fmt(0, 2) : fmtSigned(row.water, 2)) + "</td>";
      return (
        "<tr>" +
          "<td>" + point + escapeHtml(row.name) + "</td>" +
          tPair + dCell + deltaCell + waterCell +
        "</tr>"
      );
    }).join("");

    const tableHtml =
      '<div class="chain-table-wrap">' +
        '<table class="chain-table">' +
          '<colgroup><col style="width:34%"><col style="width:18%"><col style="width:15%"><col style="width:17%"><col style="width:16%"></colgroup>' +
          "<thead><tr>" +
            "<th>Этап / точка</th>" +
            "<th>t, °C<br>φ, %</th>" +
            "<th>d,<br>г/кг</th>" +
            "<th>Δi,<br>кДж/кг</th>" +
            "<th>Влага,<br>г/кг</th>" +
          "</tr></thead>" +
          "<tbody>" + body + "</tbody>" +
        "</table>" +
      "</div>";

    els.chainSummary.innerHTML =
      '<div class="chain-final">' + finalHtml + "</div>" +
      totalsHtml +
      tableHtml;
  }

  function renderChainLegend() {
    if (state.appMode !== "chain" || !state.chain.result) {
      els.chainLegend.hidden = true;
      els.chainLegend.innerHTML = "";
      return;
    }

    const result = state.chain.result;
    const items = [];
    result.stages.forEach(function (stage, index) {
      if (!stage.to || stage.error) return;
      const style = stageStyle(stage.type);
      items.push(
        '<span class="chain-legend__item">' +
          '<span class="chain-legend__num" style="--stage-color:' + style.color + '">' + (index + 1) + "</span>" +
          '<span class="chain-legend__path">' + letterForIndex(index) + "→" + letterForIndex(index + 1) + "</span>" +
          '<span class="chain-legend__name">' + escapeHtml(stage.name) + "</span>" +
        "</span>"
      );
    });

    els.chainLegend.hidden = items.length === 0;
    els.chainLegend.innerHTML = items.join('<span class="chain-legend__sep">·</span>');
  }

  function markChainModified() {
    if (!state.chain.modified) {
      state.chain.modified = true;
      return true;
    }
    return false;
  }

  function chainAfterEdit(libraryChanged) {
    renderChainStageOutputs();
    renderChainSummary();
    renderChainLegend();
    renderModeBadge();
    renderHeaderStatus();
    renderChart();
    if (libraryChanged) renderLibrary();
  }

  function previewChainStart() {
    if (state.appMode !== "chain") return;
    const values = [parseNumber(els.chainStartT.value), parseNumber(els.chainStartRh.value)];
    const converted = convertFields("tphi", values);
    if (converted.error) return;
    if (
      Math.abs(state.chain.start.t - converted.t) < 1e-9 &&
      Math.abs(state.chain.start.d - converted.d) < 1e-9
    ) {
      return;
    }

    const before = state.chain.modified;
    state.chain.start.t = converted.t;
    state.chain.start.d = converted.d;
    clearChainStartError();
    recomputeChain();
    state.view = computeViewBounds(state.chain.result.states);
    markChainModified();
    renderChainStartMeta();
    chainAfterEdit(state.chain.modified !== before);
  }

  function commitChainStart() {
    if (state.appMode !== "chain") return;
    const values = [parseNumber(els.chainStartT.value), parseNumber(els.chainStartRh.value)];
    const converted = convertFields("tphi", values);
    if (converted.error) {
      showChainStartError(converted.error);
      return;
    }

    const before = state.chain.modified;
    state.chain.start.t = converted.t;
    state.chain.start.d = converted.d;
    clearChainStartError();
    recomputeChain();
    state.view = computeViewBounds(state.chain.result.states);
    markChainModified();
    renderChainStartForm();
    chainAfterEdit(state.chain.modified !== before);
  }

  function handleChainStageInput(event, commit) {
    const input = event.target.closest ? event.target.closest("[data-stage-field]") : null;
    if (!input) return;
    const card = input.closest(".chain-stage-card");
    if (!card) return;
    const index = Number(card.getAttribute("data-stage-index"));
    const field = input.getAttribute("data-stage-field");
    const stage = state.chain.stages[index];
    if (!stage) return;

    const value = parseNumber(input.value);
    if (!Number.isFinite(value)) {
      if (commit) {
        input.classList.add("is-invalid");
        const errorEl = card.querySelector("[data-stage-error]");
        if (errorEl) errorEl.textContent = "Введите число.";
      }
      return;
    }

    input.classList.remove("is-invalid");
    if (stage[field] === value) {
      if (commit) chainAfterEdit(false);
      return;
    }
    stage[field] = value;
    const before = state.chain.modified;
    markChainModified();
    recomputeChain();
    state.view = computeViewBounds(state.chain.result.states);
    chainAfterEdit(state.chain.modified !== before);
  }

  function handleChainStageModeChange(event) {
    const select = event.target.closest ? event.target.closest("[data-stage-mode]") : null;
    if (!select) return;
    const card = select.closest(".chain-stage-card");
    if (!card) return;
    const index = Number(card.getAttribute("data-stage-index"));
    const stage = state.chain.stages[index];
    if (!stage || stage.type !== "steam") return;
    const mode = select.value === "dd" ? "dd" : "rh";
    if (stage.mode === mode) return;

    const before = state.chain.modified;
    stage.mode = mode;
    markChainModified();
    recomputeChain();
    state.view = computeViewBounds(state.chain.result.states);
    renderChainStages();
    renderChainSummary();
    renderChainLegend();
    renderModeBadge();
    renderHeaderStatus();
    renderChart();
    if (state.chain.modified !== before) renderLibrary();
  }

  /* ------------------------------------------------------------------------
     Градирня: ввод, пересчёт и результат
     ------------------------------------------------------------------------ */

  function clearTowerInvalid() {
    [els.towerAirT, els.towerAirRh, els.towerAirFlow, els.towerWaterInT,
     els.towerWaterOutT, els.towerWaterFlow].forEach(function (input) {
      input.classList.remove("is-invalid");
    });
  }

  function renderTowerAirMeta() {
    if (!state.tower) return;
    const airIn = towerInletState();
    if (!airIn) {
      els.towerAirMeta.innerHTML = "—";
      return;
    }
    const td = airIn.d > 1e-7 ? fmt(P.dewPoint(airIn.d, P0), 1) : "—";
    const tm = fmt(P.wetBulb(airIn.t, airIn.d, P0), 1);
    els.towerAirMeta.innerHTML =
      '<span class="tower-meta-item">d <b>' + fmt(airIn.d, 2) + "</b>&nbsp;г/кг</span>" +
      '<span class="tower-meta-item">i <b>' + fmt(airIn.i, 2) + "</b>&nbsp;кДж/кг</span>" +
      '<span class="tower-meta-item">t<sub>р</sub> <b>' + td + "</b>&nbsp;°C</span>" +
      '<span class="tower-meta-item">t<sub>м</sub> <b>' + tm + "</b>&nbsp;°C</span>";
    els.towerAirMeta.title =
      "d — влагосодержание; i — энтальпия; tр — точка росы; tм — температура мокрого термометра. Расход воздуха задан при параметрах входа.";
  }

  function renderTowerWaterMeta() {
    if (!state.tower) return;
    const unit = T.WATER_FLOW_UNITS[state.tower.waterFlowUnit];
    const mass = unit ? unit.toKgS(Number(state.tower.waterFlow)) : NaN;
    const waterIn = Number(state.tower.waterIn);
    const waterOut = Number(state.tower.waterOut);
    if (!unit || !(mass > 0) || !Number.isFinite(waterIn) || !Number.isFinite(waterOut) || !(waterIn > waterOut)) {
      els.towerWaterMeta.textContent = "—";
      return;
    }
    const q = mass * P.C_WATER * (waterIn - waterOut);
    els.towerWaterMeta.innerHTML =
      "масса <b>" + fmt(mass, 2) + "</b> кг/с · Q<sub>воды</sub> <b>" +
      fmt(q, 1) + "</b> кВт";
  }

  function renderTowerForm() {
    if (!state.tower) return;
    const t = state.tower;
    els.towerAirT.value = toInputNumber(t.airT, 1);
    els.towerAirRh.value = toInputNumber(t.airRh, 1);
    els.towerAirFlow.value = toInputNumber(t.airFlow, 2);
    els.towerAirFlowUnit.value = t.airFlowUnit;
    els.towerWaterInT.value = toInputNumber(t.waterIn, 1);
    els.towerWaterOutT.value = toInputNumber(t.waterOut, 1);
    els.towerWaterFlow.value = toInputNumber(t.waterFlow, 2);
    els.towerWaterFlowUnit.value = t.waterFlowUnit;
    clearTowerInvalid();
    renderTowerAirMeta();
    renderTowerWaterMeta();
  }

  function towerAfterEdit() {
    recomputeTower();
    state.view = computeViewBounds(currentViewPoints());
    renderTowerAirMeta();
    renderTowerWaterMeta();
    renderTowerResult();
    renderModeBadge();
    renderHeaderStatus();
    renderChart();
  }

  function handleTowerInput(event, commit) {
    if (state.appMode !== "tower") return;
    const input = event.target.closest ? event.target.closest("[data-tower-field]") : null;
    if (!input) return;
    const field = input.getAttribute("data-tower-field");
    const value = parseNumber(input.value);
    if (!Number.isFinite(value)) {
      if (commit) {
        input.classList.add("is-invalid");
        els.towerError.hidden = false;
        els.towerError.textContent = "Введите число.";
      }
      return;
    }

    input.classList.remove("is-invalid");
    if (state.tower[field] !== value) {
      state.tower[field] = value;
      if (!commit) {
        towerAfterEdit();
        return;
      }
    }
    if (commit) {
      renderTowerForm();
      towerAfterEdit();
    }
  }

  function swapTowerFlowUnit(select, kind) {
    if (!state.tower) return;
    if (kind === "air") {
      const oldUnit = state.tower.airFlowUnit;
      const newUnit = select.value;
      const oldDef = T.AIR_FLOW_UNITS[oldUnit];
      const newDef = T.AIR_FLOW_UNITS[newUnit];
      if (!oldDef || !newDef) return;
      const air = towerInletState();
      if (air) {
        const v = P.specificVolume(air.t, air.d, P0);
        const mass = oldDef.toKgS(state.tower.airFlow, v);
        state.tower.airFlow = newDef.fromKgS(mass, v);
      }
      state.tower.airFlowUnit = newUnit;
      return;
    }

    const oldUnit = state.tower.waterFlowUnit;
    const newUnit = select.value;
    const oldDef = T.WATER_FLOW_UNITS[oldUnit];
    const newDef = T.WATER_FLOW_UNITS[newUnit];
    if (!oldDef || !newDef) return;
    const mass = oldDef.toKgS(state.tower.waterFlow);
    state.tower.waterFlow = newDef.fromKgS(mass);
    state.tower.waterFlowUnit = newUnit;
  }

  function handleTowerUnitChange(event) {
    if (state.appMode !== "tower") return;
    const select = event.target.closest ? event.target.closest("select") : null;
    if (!select) return;
    if (select === els.towerAirFlowUnit) {
      swapTowerFlowUnit(select, "air");
    } else if (select === els.towerWaterFlowUnit) {
      swapTowerFlowUnit(select, "water");
    } else {
      return;
    }
    renderTowerForm();
    towerAfterEdit();
  }

  function renderTowerResult() {
    if (!state.tower) return;
    const result = state.tower.result;
    if (!result) {
      els.towerError.hidden = true;
      els.towerSummary.innerHTML = "";
      els.towerWarning.hidden = true;
      return;
    }
    if (!result.ok) {
      els.towerError.hidden = false;
      els.towerError.textContent = result.error || "Не удалось рассчитать градирню.";
      els.towerSummary.innerHTML = "";
      els.towerWarning.hidden = true;
      return;
    }

    els.towerError.hidden = true;
    els.towerError.textContent = "";
    const air = result.airOut;
    const waterUnit = T.WATER_FLOW_UNITS[state.tower.waterFlowUnit] || T.WATER_FLOW_UNITS.m3h;
    const waterOut = waterUnit.fromKgS(result.waterOutKgS);
    const evap = waterUnit.fromKgS(result.evaporationKgS);
    const unitLabel = waterUnit.label;

    const finalHtml =
      '<span class="chain-final__label">Выход</span>' +
      "<b>B</b>" +
      " · t <b>" + fmt(air.t, 1) + "</b> °C" +
      " · φ <b>" + fmt(air.rh, 1) + "</b> %" +
      " · d <b>" + fmt(air.d, 2) + "</b> г/кг" +
      " · i <b>" + fmt(air.i, 1) + "</b> кДж/кг";

    const totalsHtml =
      '<div class="metric-grid chain-totals">' +
        '<div class="metric"><span class="metric__label">Тепловая мощность, кВт</span><strong class="metric__value">' + fmt(result.qKw, 1) + "</strong></div>" +
        '<div class="metric"><span class="metric__label">Испарение, % воды</span><strong class="metric__value">' + fmt(result.evaporationPercent, 2) + "</strong></div>" +
        '<div class="metric"><span class="metric__label">Вода на выходе, ' + escapeHtml(unitLabel) + '</span><strong class="metric__value">' + fmt(waterOut, 2) + "</strong></div>" +
        '<div class="metric"><span class="metric__label">Приближение к tм, K</span><strong class="metric__value">' + fmt(result.approachK, 1) + "</strong></div>" +
      "</div>";

    const rows = [
      ["Расход сухого воздуха", fmt(result.airKgS, 2) + " кг/с"],
      ["L/G — вода / воздух", fmt(result.lgRatio, 2) + " кг/кг"],
      ["Объёмное отношение воздух / вода", fmt(result.airWaterVolumeRatio, 1) + " м³/м³"],
      ["Расход воды на входе", fmt(result.waterKgS, 2) + " кг/с"],
      ["Испарение", fmt(evap, 2) + " " + unitLabel],
      ["Температура мокрого термометра на входе", fmt(result.wetBulbIn, 1) + " °C"]
    ];
    const body = rows.map(function (row) {
      return "<tr><td>" + escapeHtml(row[0]) + '</td><td class="cell-mono">' + escapeHtml(row[1]) + "</td></tr>";
    }).join("");

    const tableHtml =
      '<div class="chain-table-wrap">' +
        '<table class="chain-table tower-table">' +
          '<colgroup><col style="width:58%"><col style="width:42%"></colgroup>' +
          "<thead><tr><th>Показатель</th><th>Значение</th></tr></thead>" +
          "<tbody>" + body + "</tbody>" +
        "</table>" +
      "</div>";

    els.towerSummary.innerHTML =
      '<div class="chain-final">' + finalHtml + "</div>" +
      totalsHtml +
      tableHtml +
      '<div class="result-note">Упрощённый баланс: Q = G<sub>в</sub> · c<sub>в</sub> · (t<sub>вх</sub> − t<sub>вых</sub>); ' +
      "испарение учитывается отдельно по разности влагосодержаний. Воздух на выходе принят насыщенным.</div>";

    if (result.warnings && result.warnings.length) {
      els.towerWarning.hidden = false;
      els.towerWarning.innerHTML = result.warnings.map(function (warning) {
        return "<div>" + escapeHtml(warning) + "</div>";
      }).join("");
    } else {
      els.towerWarning.hidden = true;
      els.towerWarning.innerHTML = "";
    }
  }

  function syncModeLayout() {
    const mode = state.appMode;
    const chainMode = mode === "chain";
    const towerMode = mode === "tower";
    const basicMode = mode === "basic";
    const basicBtn = els.modeBasicBtn;
    const chainBtn = els.modeChainBtn;
    const towerBtn = els.modeTowerBtn;

    basicBtn.classList.toggle("is-active", basicMode);
    chainBtn.classList.toggle("is-active", chainMode);
    towerBtn.classList.toggle("is-active", towerMode);
    basicBtn.setAttribute("aria-selected", String(basicMode));
    chainBtn.setAttribute("aria-selected", String(chainMode));
    towerBtn.setAttribute("aria-selected", String(towerMode));

    els.libraryEyebrow.textContent = towerMode
      ? "Инженерная модель"
      : chainMode ? "Составные процессы" : "Учебные сценарии";
    els.libraryTitle.textContent = towerMode
      ? "Градирня"
      : chainMode ? "Библиотека цепочек" : "Библиотека процессов";
    els.librarySubtitle.textContent = towerMode
      ? "Охлаждение воды воздухом: баланс теплоты и влаги"
      : chainMode
        ? "Последовательности аппаратов с промежуточными точками"
        : "Готовые примеры с типовыми условиями и пояснениями";
    els.filters.hidden = chainMode || towerMode;
    els.presetList.hidden = towerMode;
    els.libraryFootnoteWrap.hidden = towerMode;
    els.towerInfo.hidden = !towerMode;
    els.workspace.classList.toggle("is-tower", towerMode);

    els.inspectorTitle.textContent = towerMode
      ? "Параметры градирни"
      : chainMode ? "Параметры цепочки" : "Параметры процесса";
    els.pointsSection.hidden = chainMode || towerMode;
    els.resultSection.hidden = chainMode || towerMode;
    els.chainStartSection.hidden = !chainMode;
    els.chainStagesSection.hidden = !chainMode;
    els.chainSummarySection.hidden = !chainMode;
    els.towerAirSection.hidden = !towerMode;
    els.towerWaterSection.hidden = !towerMode;
    els.towerResultSection.hidden = !towerMode;
    els.commentarySection.hidden = towerMode;
    if (!chainMode) els.chainLegend.hidden = true;
    els.towerLegend.hidden = !towerMode;

    els.resetBtn.title = towerMode
      ? "Вернуть исходные параметры градирни"
      : chainMode ? "Вернуть исходные параметры выбранной цепочки" : "Вернуть исходные параметры выбранного сценария";
    els.resetBtn.setAttribute(
      "aria-label",
      towerMode ? "Сбросить параметры градирни" : chainMode ? "Сбросить параметры цепочки" : "Сбросить параметры сценария"
    );

    els.exportBtnLabel.textContent = chainMode || towerMode ? "Скачать отчёт" : "Скачать PNG";
    els.exportBtn.title = towerMode
      ? "Скачать отчёт с диаграммой и параметрами градирни в PNG"
      : chainMode
        ? "Скачать отчёт с диаграммой и таблицей этапов в PNG"
        : "Скачать диаграмму с подписью в PNG";
    els.exportBtn.setAttribute(
      "aria-label",
      towerMode ? "Скачать отчёт градирни в PNG" : chainMode ? "Скачать отчёт в PNG" : "Скачать диаграмму в PNG"
    );

    els.chartFootHintText.textContent = towerMode
      ? "наведите курсор для считывания"
      : "тяните точки · наведите курсор для считывания";
    els.chartFootHint.querySelectorAll(".point-chip").forEach(function (chip) {
      chip.hidden = chainMode || towerMode;
    });
  }

  function setAppMode(mode) {
    if ((mode !== "basic" && mode !== "chain" && mode !== "tower") || state.appMode === mode) return;
    if (state.dragging) endDrag();

    state.appMode = mode;
    hideCursorReadout();

    if (mode === "chain") {
      recomputeChain();
      state.view = computeViewBounds(state.chain.result.states);
    } else if (mode === "tower") {
      recomputeTower();
      state.view = computeViewBounds(currentViewPoints());
    } else {
      state.view = computeViewBounds([state.A, state.B]);
    }

    syncModeLayout();

    if (mode === "chain") {
      renderChainStartForm();
      renderChainStages();
      renderChainSummary();
      renderChainLegend();
      renderModeBadge();
      renderHeaderStatus();
      renderCommentary();
      renderChart();
      renderLibrary();
    } else if (mode === "tower") {
      renderTowerForm();
      renderTowerResult();
      renderModeBadge();
      renderHeaderStatus();
      renderChart();
    } else {
      renderPointForm("A");
      renderPointForm("B");
      renderModeBadge();
      syncSwapButton();
      renderHeaderStatus();
      renderResultBlocks();
      renderCommentary();
      renderChainLegend();
      renderChart();
      renderLibrary();
      syncResultScopeNote();
    }
  }

  /* ------------------------------------------------------------------------
     Библиотека сценариев
     ------------------------------------------------------------------------ */

  function renderFilters() {
    els.filters.innerHTML = S.CATEGORIES.map((category) => {
      const active = category.id === state.filter ? " is-active" : "";
      return '<button type="button" class="filter-chip' + active + '" data-filter="' +
        category.id + '" aria-pressed="' + (category.id === state.filter) + '">' +
        category.label + "</button>";
    }).join("");
  }

  function cardSummary(scenario) {
    if (scenario.id === "custom") return "Любые точки A → B";
    const a = fullState(scenario.a);
    const b = fullState(scenario.b);
    const first = fmtShort(a.t) + " °C · " + fmtShort(a.rh, 0) + " %";
    const second = fmtShort(b.t) + " °C · " + fmtShort(b.rh, 0) + " %";
    return first + (scenario.mix ? " + " : " → ") + second;
  }

  function chainCardSummary(chain) {
    const result = C.solveChain(chain.initial, chain.stages);
    const count = chain.stages.length;
    const suffix = count + " " + pluralRu(count, "этап", "этапа", "этапов");
    if (!result.ok) return suffix + " · проверьте исходные данные";
    const finalLetter = letterForIndex(result.states.length - 1);
    const finalState = result.states[result.states.length - 1];
    return (
      "A " + fmtShort(chain.initial.t, 0) + " °C → " + finalLetter + " " +
      fmtShort(finalState.t, 0) + " °C · φ " + fmtShort(finalState.rh, 0) +
      " % · " + suffix
    );
  }

  function fmtShort(value, digits) {
    const d = digits === undefined ? 1 : digits;
    const rounded = roundTo(value, d);
    if (Math.abs(rounded - Math.round(rounded)) < 0.05) {
      return fmt(rounded, 0);
    }
    return fmt(value, d);
  }

  function presetCardHtml(scenario, selected, modified) {
    const isChain = scenario.category === "chain";
    const style = categoryStyle(scenario.category);
    const cat = categoryLabel(scenario.category);
    const icon = ICONS[style.icon] || ICONS.sliders;
    const isCustom = scenario.id === "custom";
    const categoryText = isCustom ? "Свободный" : (isChain ? "" : cat);
    const modifiedHtml = modified
      ? '<span class="preset-card__modified">изменён</span>'
      : "";
    const metaHtml = categoryText || modifiedHtml
      ? '<span class="preset-card__meta">' + categoryText + modifiedHtml + "</span>"
      : "";
    const tag = !isCustom && scenario.tag
      ? '<span class="preset-card__tag">' + scenario.tag + "</span>"
      : "";
    const summary = isChain ? chainCardSummary(scenario) : cardSummary(scenario);

    return (
      '<button type="button" class="preset-card' + (selected ? " is-selected" : "") +
      (isCustom ? " preset-card--custom" : "") +
      '" data-preset-id="' + scenario.id + '" aria-pressed="' + selected +
      '" style="--card-color:' + style.color + ";--card-bg:" + style.bg + '">' +
        '<span class="preset-card__row">' +
          '<span class="preset-icon" aria-hidden="true">' + icon + "</span>" +
          '<span class="preset-card__body">' +
            metaHtml +
            '<span class="preset-card__title">' + scenario.title + "</span>" +
            '<span class="preset-card__states">' + summary + "</span>" +
            tag +
          "</span>" +
        "</span>" +
      "</button>"
    );
  }

  function renderLibrary(resetScroll) {
    const list = els.presetList;
    const scrollTop = resetScroll ? 0 : list.scrollTop;

    if (state.appMode === "chain") {
      const cards = C.CHAINS.map((chain) =>
        presetCardHtml(
          chain,
          chain.id === state.chain.presetId,
          chain.id === state.chain.presetId && state.chain.modified
        )
      ).join("");
      list.innerHTML = cards;
      list.scrollTop = scrollTop;
      return;
    }

    const custom = presetCardHtml(
      S.CUSTOM_SCENARIO,
      state.presetId === "custom",
      false
    );

    const scenarios = S.PRESETS.filter((p) => state.filter === "all" || p.category === state.filter);
    const cards = scenarios.map((p) =>
      presetCardHtml(p, p.id === state.presetId, p.id === state.presetId && state.modified)
    ).join("");

    list.innerHTML = custom + cards;
    list.scrollTop = scrollTop;
  }

  /* ------------------------------------------------------------------------
     SVG-диаграмма
     ------------------------------------------------------------------------ */

  function hideCursorReadout() {
    if (!els.cursorReadout) return;
    els.cursorReadout.classList.remove("is-visible");
    els.cursorReadout.innerHTML = "";
    const layer = els.chart.querySelector("#cursorLayer");
    if (layer) layer.setAttribute("opacity", "0");
  }

  function svgN(value) {
    return Number(value.toFixed(2));
  }

  function configureChartSize(width, height) {
    const w = Math.max(320, Math.round(width));
    const h = Math.max(240, Math.round(height));
    const compact = w < 520;
    const left = compact ? 48 : 62;
    const rightMargin = compact ? 52 : 66;
    const top = 22;
    const bottomMargin = 60;

    CHART.w = w;
    CHART.h = h;
    CHART.left = left;
    CHART.top = top;
    CHART.right = w - rightMargin;
    CHART.bottom = h - bottomMargin;
    CHART.pw = CHART.right - CHART.left;
    CHART.ph = CHART.bottom - CHART.top;
  }

  function buildChartMarkup() {
    const view = state.view || computeViewBounds(currentViewPoints());
    const K = P.K_SHEAR;
    const tMin = view.tMin;
    const tMax = view.tMax;
    const dMax = view.dMax;
    const yMin = view.yMin;
    const yMax = view.yMax;
    const left = CHART.left;
    const top = CHART.top;
    const right = CHART.right;
    const bottom = CHART.bottom;
    const pw = CHART.pw;
    const ph = CHART.ph;

    const X = (d) => left + (d / dMax) * pw;
    const Y = (y) => top + ph - ((y - yMin) / (yMax - yMin)) * ph;
    const iOf = (t, d) => P.enthalpy(t, d);
    const yOf = (t, d) => iOf(t, d) - K * d;
    const dsat = (t) => P.satHumidity(t, P0);

    let processModel;
    if (state.appMode === "chain") {
      let result = state.chain.result;
      if (!result) result = recomputeChain();
      const states = result.states;
      const points = states.map(function (st, index) {
        let letter = letterForIndex(index);
        let color = "#0e8c95";
        if (index === 0) color = "#1d6fe0";
        else if (index === states.length - 1) color = "#cf3563";
        return {
          letter,
          state: st,
          color,
          index,
          draggable: true,
          title: "Точка " + letter,
          dragHint: index === 0
            ? "перетащите, чтобы изменить начальное состояние"
            : "перетащите, чтобы изменить параметр этапа"
        };
      });
      const paths = [];
      result.stages.forEach(function (stage) {
        if (!stage.to || !stage.path || stage.path.length < 2) return;
        paths.push({
          states: stage.path,
          style: "process",
          arrow: true,
          stage: true
        });
      });
      processModel = { points, paths };
    } else if (state.appMode === "tower") {
      const result = state.tower ? state.tower.result : null;
      const airIn = towerInletState();
      const points = [];
      const paths = [];
      if (airIn) {
        points.push({
          letter: "A",
          state: airIn,
          color: "#1d6fe0",
          draggable: false,
          title: "Воздух на входе"
        });
      }
      if (result && result.ok && result.airOut) {
        points.push({
          letter: "B",
          state: result.airOut,
          color: "#cf3563",
          draggable: false,
          title: "Насыщенный воздух на выходе"
        });
        if (airIn) {
          paths.push({
            states: [airIn, result.airOut],
            style: "process",
            arrow: true,
            stage: false
          });
        }
      }
      processModel = { points, paths };
    } else {
      const A = fullState(state.A);
      const B = fullState(state.B);
      const role = state.mixing ? "Поток" : "Точка";
      const points = [
        { letter: "A", state: A, color: "#1d6fe0", draggable: true, title: role + " A" },
        { letter: "B", state: B, color: "#cf3563", draggable: true, title: role + " B" }
      ];
      if (state.mixing && state.mixF > 0.015 && state.mixF < 0.985) {
        const C = P.mixStates(A, B, state.mixF, P0);
        points.push({
          letter: "C",
          state: C,
          color: "#178a5e",
          draggable: false,
          title: "Точка смеси C"
        });
      }
      processModel = {
        points,
        paths: [{
          states: [A, B],
          style: state.mixing ? "mixing" : "process",
          arrow: !state.mixing,
          stage: false
        }]
      };
    }

    processModel.points.forEach(function (point) {
      point.pt = {
        x: X(point.state.d),
        y: Y(point.state.i - K * point.state.d)
      };
    });
    processModel.paths.forEach(function (path) {
      path.screen = path.states.map(function (st) {
        return { x: X(st.d), y: Y(st.i - K * st.d) };
      });
    });

    const obstacleSegments = [];
    processModel.paths.forEach(function (path) {
      for (let k = 0; k < path.screen.length - 1; k++) {
        obstacleSegments.push({ a: path.screen[k], b: path.screen[k + 1] });
      }
    });
    const obstaclePoints = processModel.points.map(function (point) {
      return { x: point.pt.x, y: point.pt.y, r: point.letter === "C" && state.mixing ? 13 : 11 };
    });

    const labelBoxes = [];

    function labelBox(x, baseline, text, fontSize) {
      const width = text.length * fontSize * 0.62 + 2;
      const height = fontSize * 1.12;
      return {
        x,
        y: baseline - fontSize * 0.84,
        w: width,
        h: height
      };
    }

    function boxesOverlap(a, b, pad) {
      const p = pad || 0;
      return !(
        a.x + a.w + p < b.x ||
        b.x + b.w + p < a.x ||
        a.y + a.h + p < b.y ||
        b.y + b.h + p < a.y
      );
    }

    function boxHitsSegment(box, p1, p2) {
      for (let k = 0; k <= 32; k++) {
        const f = k / 32;
        const px = p1.x + (p2.x - p1.x) * f;
        const py = p1.y + (p2.y - p1.y) * f;
        if (
          px >= box.x - 3 &&
          px <= box.x + box.w + 3 &&
          py >= box.y - 3 &&
          py <= box.y + box.h + 3
        ) {
          return true;
        }
      }
      return false;
    }

    function boxHitsPoint(box, point, radius) {
      const nx = clamp(point.x, box.x, box.x + box.w);
      const ny = clamp(point.y, box.y, box.y + box.h);
      return Math.hypot(point.x - nx, point.y - ny) < radius + 5;
    }

    const parts = [];

    /* --- определения ---------------------------------------------------- */
    parts.push(
      '<defs>' +
        '<clipPath id="plotClip"><rect x="' + left + '" y="' + top + '" width="' + pw + '" height="' + ph + '"/></clipPath>' +
        '<pattern id="fogHatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(135)">' +
          '<rect width="9" height="9" fill="#f5f9fc"/>' +
          '<line x1="0" y1="0" x2="0" y2="9" stroke="#dfe9f2" stroke-width="1.1"/>' +
        "</pattern>" +
      "</defs>"
    );

    /* --- фон ------------------------------------------------------------ */
    parts.push(
      '<rect x="' + left + '" y="' + top + '" width="' + pw + '" height="' + ph +
      '" fill="#ffffff" stroke="#d9e3ee" stroke-width="1"/>'
    );

    /* --- кривая насыщения и зона тумана --------------------------------- */
    let tExit = tMax;
    if (dsat(tMax) > dMax) {
      let lo = tMin;
      let hi = tMax;
      for (let k = 0; k < 60; k++) {
        const mid = (lo + hi) / 2;
        if (dsat(mid) < dMax) lo = mid;
        else hi = mid;
      }
      tExit = (lo + hi) / 2;
    }

    const satPoints = [];
    const satN = 160;
    for (let k = 0; k <= satN; k++) {
      const t = tMin + (tExit - tMin) * k / satN;
      const d = dsat(t);
      satPoints.push({ t, d, y: yOf(t, d) });
    }

    const satPath = satPoints.map((p, k) =>
      (k === 0 ? "M" : "L") + svgN(X(p.d)) + " " + svgN(Y(p.y))
    ).join(" ");

    const fogPolygon = satPoints.map((p) => [X(p.d), Y(p.y)]);
    const lastSat = satPoints[satPoints.length - 1];
    if (lastSat && lastSat.d < dMax - 1e-6) {
      fogPolygon.push([X(dMax), Y(yOf(tMax, dMax))]);
    }
    fogPolygon.push([X(dMax), Y(yMin)]);
    fogPolygon.push([X(0), Y(yMin)]);
    const fogPath = fogPolygon.map((pt, k) =>
      (k === 0 ? "M" : "L") + svgN(pt[0]) + " " + svgN(pt[1])
    ).join(" ") + " Z";

    parts.push('<path d="' + fogPath + '" fill="#f5f9fc"/>');

    /* --- сетка влагосодержания и энтальпии ------------------------------ */
    const grid = [];
    for (let d = 0; d <= dMax + 1e-9; d += 5) {
      const x = X(d);
      grid.push('<line x1="' + svgN(x) + '" y1="' + top + '" x2="' + svgN(x) + '" y2="' + bottom + '" stroke="#e9eff6" stroke-width="1"/>');
    }

    const iMinLine = Math.ceil(yMin / 20) * 20;
    const iMaxLine = yMax + K * dMax;
    for (let iv = iMinLine; iv <= iMaxLine + 1e-9; iv += 20) {
      const x1 = X(0);
      const y1 = Y(iv);
      const x2 = X(dMax);
      const y2 = Y(iv - K * dMax);
      grid.push(
        '<line x1="' + svgN(x1) + '" y1="' + svgN(y1) + '" x2="' + svgN(x2) + '" y2="' + svgN(y2) +
        '" stroke="#dcb878" stroke-width="0.95" stroke-dasharray="5 4" opacity="0.8"/>'
      );
    }

    parts.push('<g clip-path="url(#plotClip)">' + grid.join("") + "</g>");

    /* --- штриховка зоны тумана поверх сетки ----------------------------- */
    parts.push('<path d="' + fogPath + '" fill="url(#fogHatch)" opacity="0.82"/>');

    /* --- изотермы ------------------------------------------------------- */
    const isothermParts = [];
    const isoLabels = [];
    for (let t = Math.ceil(tMin / 10) * 10; t <= tMax + 1e-9; t += 10) {
      const dEnd = Math.min(dsat(t), dMax);
      if (!(dEnd > 0)) continue;

      const y0 = yOf(t, 0);
      const y1 = yOf(t, dEnd);

      isothermParts.push(
        '<line x1="' + svgN(X(0)) + '" y1="' + svgN(Y(y0)) + '" x2="' + svgN(X(dEnd)) + '" y2="' + svgN(Y(y1)) +
        '" stroke="#b5c3d3" stroke-width="1.05" opacity="0.9"/>'
      );

      const dLabel = Math.max(0, dEnd * 0.62);
      const lx = X(dLabel) + 3;
      const ly = Y(yOf(t, dLabel)) - 5;
      const labelText = fmt(t, 0) + "°";
      const box = labelBox(lx, ly, labelText, 11);
      labelBoxes.push(box);
      isoLabels.push(
        '<text x="' + svgN(lx) + '" y="' + svgN(ly) + '" fill="#788b9e" font-size="11" font-style="italic" ' +
        'paint-order="stroke" stroke="#ffffff" stroke-width="4" stroke-linejoin="round">' +
        labelText + "</text>"
      );
    }
    parts.push('<g clip-path="url(#plotClip)">' + isothermParts.join("") + "</g>");
    parts.push('<g>' + isoLabels.join("") + "</g>");

    /* --- кривые относительной влажности --------------------------------- */
    const rhCurves = [];
    const rhLabels = [];
    const phiValues = [5, 10, 20, 30, 40, 50, 60, 70, 80, 90];

    phiValues.forEach((phi) => {
      const points = [];
      const steps = 180;
      for (let k = 0; k <= steps; k++) {
        const t = tMin + (tMax - tMin) * k / steps;
        const d = P.humidityRatio(t, phi, P0);
        if (d > dMax + 1e-9) {
          if (points.length) break;
          continue;
        }
        points.push([X(d), Y(yOf(t, d))]);
      }
      if (points.length < 2) return;

      const path = points.map((p, idx) =>
        (idx === 0 ? "M" : "L") + svgN(p[0]) + " " + svgN(p[1])
      ).join(" ");
      rhCurves.push(
        '<path d="' + path + '" fill="none" stroke="#4f83bd" stroke-width="' +
        (phi >= 50 ? "1.05" : "0.95") + '" opacity="' + (phi >= 50 ? "0.77" : "0.62") + '"/>'
      );
    });

    phiValues.concat(100).forEach((phi) => {
      const isSat = phi === 100;
      const fontSize = 10.5;
      const text = phi + "%";
      const candidates = phi === 5
        ? [36, 32, 40, 28, 25, 42, 20, 15]
        : [25, 30, 20, 35, 40, 15, 10, 45, 5];
      let chosen = null;

      for (let c = 0; c < candidates.length; c++) {
        const labelT = candidates[c];
        if (labelT < tMin + 2 || labelT > tMax - 2) continue;
        const d = P.humidityRatio(labelT, phi, P0);
        if (d > dMax - 0.05) continue;

        const x = X(d) + 2;
        const y = Y(yOf(labelT, d)) - 5;
        const box = labelBox(x, y, text, fontSize);

        if (box.x < left + 2 || box.x + box.w > right - 2) continue;
        if (box.y < top + 3 || box.y + box.h > bottom - 2) continue;
        if (labelBoxes.some((other) => boxesOverlap(box, other, 2))) continue;
        if (obstacleSegments.some((segment) => boxHitsSegment(box, segment.a, segment.b))) continue;
        if (obstaclePoints.some((point) => boxHitsPoint(box, point, point.r))) continue;

        chosen = { t: labelT, d, x, y, box };
        break;
      }

      if (!chosen) {
        const labelT = 25;
        const d = P.humidityRatio(labelT, phi, P0);
        const x = X(d) + 2;
        const y = Y(yOf(labelT, d)) - 5;
        chosen = { t: labelT, d, x, y, box: labelBox(x, y, text, fontSize) };
      }

      labelBoxes.push(chosen.box);
      rhLabels.push(
        '<text x="' + svgN(chosen.x) + '" y="' + svgN(chosen.y) + '" fill="' +
        (isSat ? "#1f4f94" : "#4779b3") + '" font-size="10.5" font-weight="' +
        (isSat ? "700" : "600") + '" paint-order="stroke" stroke="#ffffff" stroke-width="4" stroke-linejoin="round">' +
        text + "</text>"
      );
    });

    parts.push('<g clip-path="url(#plotClip)">' + rhCurves.join("") + "</g>");
    parts.push('<g>' + rhLabels.join("") + "</g>");

    /* --- линия насыщения ------------------------------------------------ */
    parts.push(
      '<path d="' + satPath + '" fill="none" stroke="#1e4f94" stroke-width="2.5" stroke-linecap="round"/>'
    );

    /* --- подпись зоны тумана -------------------------------------------- */
    const fogLabelX = left + pw * 0.66;
    const fogLabelY = top + ph * 0.79;
    parts.push(
      '<text x="' + svgN(fogLabelX) + '" y="' + svgN(fogLabelY) + '" text-anchor="middle" ' +
      'fill="#9badc0" font-size="11.5" font-weight="700" letter-spacing="2">ЗОНА ТУМАНА</text>' +
      '<text x="' + svgN(fogLabelX) + '" y="' + svgN(fogLabelY + 14) + '" text-anchor="middle" ' +
      'fill="#a8b8c8" font-size="10.5">φ &gt; 100 %</text>'
    );

    /* --- оси и подписи -------------------------------------------------- */
    const axes = [];

    for (let d = 0; d <= dMax + 1e-9; d += 5) {
      const x = X(d);
      axes.push(
        '<line x1="' + svgN(x) + '" y1="' + bottom + '" x2="' + svgN(x) + '" y2="' + (bottom + 5) +
        '" stroke="#a9bacb" stroke-width="1"/>' +
        '<text x="' + svgN(x) + '" y="' + (bottom + 19) + '" text-anchor="middle" fill="#7f92a5" font-size="11">' + d + "</text>"
      );
    }

    for (let iv = Math.ceil(yMin / 20) * 20; iv <= yMax + 1e-9; iv += 20) {
      const y = Y(iv);
      axes.push(
        '<line x1="' + (left - 5) + '" y1="' + svgN(y) + '" x2="' + left + '" y2="' + svgN(y) +
        '" stroke="#a9bacb" stroke-width="1"/>' +
        '<text x="' + (left - 9) + '" y="' + svgN(y + 3.8) + '" text-anchor="end" fill="#7f92a5" font-size="11">' + fmt(iv, 0) + "</text>"
      );
    }

    axes.push(
      '<line x1="' + left + '" y1="' + top + '" x2="' + left + '" y2="' + bottom + '" stroke="#93a6b9" stroke-width="1.2"/>' +
      '<line x1="' + left + '" y1="' + bottom + '" x2="' + right + '" y2="' + bottom + '" stroke="#93a6b9" stroke-width="1.2"/>' +
      '<text x="' + (left + pw / 2) + '" y="' + (bottom + 43) + '" text-anchor="middle" fill="#526a80" font-size="12.5">d, г/кг сухого воздуха</text>' +
      '<text x="18" y="' + (top + ph / 2) + '" text-anchor="middle" fill="#526a80" font-size="12.5" transform="rotate(-90 18 ' + (top + ph / 2) + ')">i, кДж/кг сухого воздуха</text>'
    );

    const rightLabels = [];
    for (let iv = iMinLine; iv <= iMaxLine + 1e-9; iv += 20) {
      const yRight = iv - K * dMax;
      if (yRight < yMin - 0.001 || yRight > yMax + 0.001) continue;
      rightLabels.push(
        '<text x="' + (right + 9) + '" y="' + svgN(Y(yRight) + 3.8) + '" fill="#9c7538" font-size="10.5" font-style="italic">i ' + fmt(iv, 0) + "</text>"
      );
    }

    parts.push('<g>' + axes.join("") + "</g>");
    parts.push('<g>' + rightLabels.join("") + "</g>");

    /* --- процесс и точки ------------------------------------------------ */
    const proc = [];

    function polylineLength(points) {
      let total = 0;
      for (let i = 0; i < points.length - 1; i++) {
        total += Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
      }
      return total;
    }

    function pathArrow(points, fraction) {
      const total = polylineLength(points);
      if (total < 36) return "";
      const target = total * fraction;
      let acc = 0;

      for (let i = 0; i < points.length - 1; i++) {
        const p1 = points[i];
        const p2 = points[i + 1];
        const segLen = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        if (segLen < 0.01) continue;
        if (target <= acc + segLen || i === points.length - 2) {
          const f = clamp((target - acc) / segLen, 0, 1);
          const ux = (p2.x - p1.x) / segLen;
          const uy = (p2.y - p1.y) / segLen;
          const ax = p1.x + (p2.x - p1.x) * f;
          const ay = p1.y + (p2.y - p1.y) * f;
          const size = 6.2;
          const tipX = ax + ux * size * 1.45;
          const tipY = ay + uy * size * 1.45;
          const leftX = ax - uy * size;
          const leftY = ay + ux * size;
          const rightX = ax + uy * size;
          const rightY = ay - ux * size;
          return (
            '<path d="M' + svgN(tipX) + " " + svgN(tipY) +
            " L" + svgN(leftX) + " " + svgN(leftY) +
            " L" + svgN(rightX) + " " + svgN(rightY) +
            ' Z" fill="#f0641f" stroke="#ffffff" stroke-width="1.3" stroke-linejoin="round"/>'
          );
        }
        acc += segLen;
      }
      return "";
    }

    processModel.paths.forEach(function (path) {
      const pts = path.screen;
      if (!pts || pts.length < 2) return;
      const length = polylineLength(pts);
      if (length < 2) return;
      const d = pts.map(function (p, idx) {
        return (idx === 0 ? "M" : "L") + svgN(p.x) + " " + svgN(p.y);
      }).join(" ");

      if (path.style === "mixing") {
        proc.push(
          '<path d="' + d + '" fill="none" stroke="#ffffff" stroke-width="7" stroke-linejoin="round" opacity="0.9"/>' +
          '<path d="' + d + '" fill="none" stroke="#7f93a8" stroke-width="1.7" stroke-dasharray="5 5" stroke-linejoin="round" opacity="0.9"/>'
        );
      } else {
        proc.push(
          '<path d="' + d + '" fill="none" stroke="#ffffff" stroke-width="8" stroke-linejoin="round" opacity="0.9"/>' +
          '<path d="' + d + '" fill="none" stroke="#f0641f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'
        );
        if (path.arrow) {
          proc.push(pathArrow(pts, path.stage ? 0.52 : 0.58));
        }
      }
    });

    const labels = [];
    processModel.points.forEach(function (point) {
      addPointBadge(labels, point.letter, point.color, point.pt, point.letter);
    });
    proc.push(labels.join(""));

    processModel.points.forEach(function (point) {
      const x = point.pt.x;
      const y = point.pt.y;
      const st = point.state;
      const isMixC = state.mixing && point.letter === "C";
      const haloR = isMixC ? 12.5 : 12;
      const mainR = isMixC ? 7.1 : 6.3;
      const title =
        point.title + " · t " + fmt(st.t, 1) + " °C, φ " + fmt(st.rh, 0) + " %" +
        (point.dragHint ? " · " + point.dragHint : "");
      const marker =
        '<circle cx="' + svgN(x) + '" cy="' + svgN(y) + '" r="' + haloR + '" fill="#ffffff" opacity="0.96"/>' +
        '<circle cx="' + svgN(x) + '" cy="' + svgN(y) + '" r="' + mainR + '" fill="' + point.color + '" stroke="#ffffff" stroke-width="2"/>' +
        (isMixC ? '<circle cx="' + svgN(x) + '" cy="' + svgN(y) + '" r="11.5" fill="none" stroke="#178a5e" stroke-width="1" opacity="0.25"/>' : "") +
        "<title>" + escapeHtml(title) + "</title>";

      if (point.draggable) {
        proc.push(
          '<g class="point-target" data-point="' + point.letter + '"' +
            (point.index !== undefined ? ' data-point-index="' + point.index + '"' : "") + ">" +
            marker +
            '<circle cx="' + svgN(x) + '" cy="' + svgN(y) + '" r="18" fill="transparent"/>' +
          "</g>"
        );
      } else {
        proc.push("<g>" + marker + "</g>");
      }
    });

    parts.push('<g>' + proc.join("") + "</g>");

    /* --- слой курсора --------------------------------------------------- */
    parts.push(
      '<g id="cursorLayer" opacity="0" pointer-events="none">' +
        '<line id="crosshairV" x1="' + left + '" y1="' + top + '" x2="' + left + '" y2="' + bottom + '" stroke="#7e94a9" stroke-width="1" stroke-dasharray="3 4"/>' +
        '<line id="crosshairH" x1="' + left + '" y1="' + top + '" x2="' + right + '" y2="' + top + '" stroke="#7e94a9" stroke-width="1" stroke-dasharray="3 4"/>' +
      "</g>"
    );

    return parts.join("");
  }

  function addPointBadge(list, letter, color, point, otherKey) {
    const view = state.view;
    const offsets = {
      A: [[-29, -29], [-33, 27], [31, -29], [31, 27]],
      B: [[31, -29], [35, 27], [-31, -29], [-31, 27]],
      C: [[28, 29], [-28, 29], [-28, -29], [28, -29]],
      D: [[-31, 27], [33, 27], [-31, -29], [33, -29]]
    };
    const candidates = offsets[letter] || offsets.C;
    const placed = list._placed || [];
    let best = null;

    for (let i = 0; i < candidates.length; i++) {
      const cx = clamp(point.x + candidates[i][0], CHART.left + 15, CHART.right - 15);
      const cy = clamp(point.y + candidates[i][1], CHART.top + 15, CHART.bottom - 15);
      const collides = placed.some((p) => Math.hypot(p.x - cx, p.y - cy) < 29);
      if (!collides) {
        best = { x: cx, y: cy };
        break;
      }
    }
    if (!best) {
      best = {
        x: clamp(point.x + candidates[0][0], CHART.left + 15, CHART.right - 15),
        y: clamp(point.y + candidates[0][1], CHART.top + 15, CHART.bottom - 15)
      };
    }

    if (!list._placed) list._placed = [];
    list._placed.push(best);

    list.push(
      '<g transform="translate(' + svgN(best.x) + " " + svgN(best.y) + ')" aria-hidden="true">' +
        '<rect x="-11" y="-11" width="22" height="22" rx="7" fill="#ffffff" stroke="' + color + '" stroke-opacity="0.32" stroke-width="1"/>' +
        '<text x="0" y="4.1" text-anchor="middle" fill="' + color + '" font-size="11.5" font-weight="800">' + letter + "</text>" +
      "</g>"
    );
  }

  function renderChart() {
    const view = state.view || computeViewBounds(currentViewPoints());
    state.view = view;

    const rect = els.chart.getBoundingClientRect();
    let width = rect.width;
    let height = rect.height;
    if (!width || !height) {
      width = Math.max(420, els.chartScroll.clientWidth || 760);
      height = Math.max(360, els.chartScroll.clientHeight || 520);
    }
    configureChartSize(width, height);

    els.chart.setAttribute("viewBox", "0 0 " + CHART.w + " " + CHART.h);
    els.chart.setAttribute("font-family", "Segoe UI, Arial, sans-serif");
    els.chart.innerHTML = buildChartMarkup();

    const cursorLayer = els.chart.querySelector("#cursorLayer");
    if (cursorLayer) cursorLayer.setAttribute("opacity", "0");
    els.cursorReadout.classList.remove("is-visible");
  }

  /* ------------------------------------------------------------------------
     Указатель: считывание и перетаскивание
     ------------------------------------------------------------------------ */

  function clientToSvg(clientX, clientY) {
    const svg = els.chart;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const transformed = pt.matrixTransform(ctm.inverse());
    return { x: transformed.x, y: transformed.y };
  }

  function svgPointToState(px, py, clampToView) {
    const view = state.view;
    if (!view) return null;

    if (px < CHART.left || px > CHART.right || py < CHART.top || py > CHART.bottom) return null;

    let d = (px - CHART.left) / CHART.pw * view.dMax;
    const y = view.yMin + (CHART.bottom - py) / CHART.ph * (view.yMax - view.yMin);
    let t = P.temperatureFromDI(d, y + P.K_SHEAR * d);

    if (clampToView) {
      d = clamp(d, 0, view.dMax);
      t = clamp(t, view.tMin, view.tMax);
      let rh = P.relativeHumidity(t, d, P0);
      if (rh > 100) d = Math.min(d, P.satHumidity(t, P0));
      rh = P.relativeHumidity(t, d, P0);
      if (rh > 100) d = P.satHumidity(t, P0);
    }

    return {
      t,
      d,
      i: P.enthalpy(t, d),
      rh: P.relativeHumidity(t, d, P0)
    };
  }

  function updateHoverReadout(event) {
    if (state.dragging) return;
    if (event.pointerType === "touch") return;
    const svgPoint = clientToSvg(event.clientX, event.clientY);
    if (!svgPoint) return;
    if (
      svgPoint.x < CHART.left || svgPoint.x > CHART.right ||
      svgPoint.y < CHART.top || svgPoint.y > CHART.bottom
    ) {
      hideCursorReadout();
      return;
    }

    const point = svgPointToState(svgPoint.x, svgPoint.y, false);
    if (!point || point.t < state.view.tMin - 0.3 || point.t > state.view.tMax + 0.3) {
      hideCursorReadout();
      return;
    }

    const layer = els.chart.querySelector("#cursorLayer");
    const lineV = els.chart.querySelector("#crosshairV");
    const lineH = els.chart.querySelector("#crosshairH");
    if (!layer || !lineV || !lineH) return;

    lineV.setAttribute("x1", svgN(svgPoint.x));
    lineV.setAttribute("x2", svgN(svgPoint.x));
    lineH.setAttribute("y1", svgN(svgPoint.y));
    lineH.setAttribute("y2", svgN(svgPoint.y));
    layer.setAttribute("opacity", "1");

    const isFog = point.rh > 100.05;
    let text;
    if (isFog) {
      text = "d " + fmt(point.d, 2) + " · i " + fmt(point.i, 1) + " · зона тумана";
    } else {
      text =
        "d " + fmt(point.d, 2) + " · i " + fmt(point.i, 1) +
        " · t " + fmt(point.t, 1) + " °C · φ " + fmt(point.rh, 0) + " %";
    }

    els.cursorReadout.innerHTML =
      '<span class="cursor-readout__caption">курсор</span><span>' + text + "</span>";
    els.cursorReadout.classList.add("is-visible");
  }

  function beginDrag(event) {
    if (event.button !== undefined && event.button !== 0) return;
    const target = event.target.closest ? event.target.closest(".point-target") : null;
    if (!target) return;

    const key = target.getAttribute("data-point");
    let index = target.getAttribute("data-point-index");
    if (state.appMode === "basic") {
      if (key !== "A" && key !== "B") return;
      index = null;
    } else {
      if (index === null) return;
      index = Number(index);
      if (!Number.isFinite(index) || index < 0) return;
    }

    state.dragging = key;
    drag.key = key;
    drag.index = index;
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.startX = event.clientX;
    drag.startY = event.clientY;
    drag.moved = false;

    els.chart.classList.add("is-dragging");
    hideCursorReadout();
    event.preventDefault();
  }

  function scheduleDragUpdate() {
    if (drag.raf !== null) return;
    drag.raf = window.requestAnimationFrame(() => {
      drag.raf = null;
      applyDragUpdate();
    });
  }

  function applyChainPointDrag(svgPoint) {
    if (!state.chain || drag.index === null) return;
    const pointer = svgPointToState(svgPoint.x, svgPoint.y, true);
    if (!pointer) return;

    if (drag.index === 0) {
      const beforeStart = state.chain.modified;
      state.chain.start.t = pointer.t;
      state.chain.start.d = pointer.d;
      clearChainStartError();
      recomputeChain();
      markChainModified();
      renderChainStartForm();
      chainAfterEdit(state.chain.modified !== beforeStart);
      return;
    }

    const index = drag.index;
    const stageIndex = index - 1;
    const stage = state.chain.stages[stageIndex];
    const from = state.chain.result && state.chain.result.states
      ? state.chain.result.states[stageIndex]
      : null;
    if (!stage || !from) return;

    const oldStage = Object.assign({}, stage);
    const beforeStage = state.chain.modified;
    let changed = false;

    if (stage.type === "heating") {
      const targetT = clamp(pointer.t, from.t + 0.05, C.HARD.tMax);
      if (Math.abs(targetT - stage.targetT) > 1e-4) {
        stage.targetT = targetT;
        changed = true;
      }
    } else if (stage.type === "cooling-dehum") {
      const targetT = clamp(pointer.t, C.HARD.tMin, from.t - 0.05);
      if (Math.abs(targetT - stage.targetT) > 1e-4) {
        stage.targetT = targetT;
        changed = true;
      }
    } else if (stage.type === "adiabatic" || (stage.type === "steam" && stage.mode !== "dd")) {
      const targetRh = clamp(pointer.rh, Math.min(from.rh + 0.05, 100), 100);
      if (Math.abs(targetRh - stage.targetRh) > 1e-4) {
        stage.targetRh = targetRh;
        changed = true;
      }
    } else if (stage.type === "steam") {
      const targetDeltaD = pointer.d - from.d;
      if (targetDeltaD > 0.01 && Math.abs(targetDeltaD - stage.targetDeltaD) > 1e-4) {
        stage.targetDeltaD = targetDeltaD;
        changed = true;
      }
    } else if (stage.type === "surface-cooler") {
      const dewT = P.dewPoint(from.d, P0);
      if (stage.adp < dewT - 0.02) {
        const adpD = P.satHumidity(stage.adp, P0);
        if (from.d > adpD + 1e-6) {
          const targetCf = clamp((from.d - pointer.d) / (from.d - adpD), 0.01, 1);
          if (Math.abs(targetCf - stage.cf) > 1e-4) {
            stage.cf = targetCf;
            changed = true;
          }
        }
      } else if (from.t > stage.adp + 1e-6) {
        const targetCf = clamp((from.t - pointer.t) / (from.t - stage.adp), 0.01, 1);
        if (Math.abs(targetCf - stage.cf) > 1e-4) {
          stage.cf = targetCf;
          changed = true;
        }
      }
    }

    if (!changed) return;
    recomputeChain();
    const stageResult = state.chain.result.stages[stageIndex];
    if (!stageResult || stageResult.error || !stageResult.to) {
      Object.keys(stage).forEach(function (key) { delete stage[key]; });
      Object.assign(stage, oldStage);
      recomputeChain();
      return;
    }

    markChainModified();
    renderChainStages();
    chainAfterEdit(state.chain.modified !== beforeStage);
  }

  function applyDragUpdate() {
    if (!state.dragging) return;
    const svgPoint = clientToSvg(drag.x, drag.y);
    if (!svgPoint) return;
    if (state.appMode === "chain") {
      applyChainPointDrag(svgPoint);
      return;
    }
    const point = svgPointToState(svgPoint.x, svgPoint.y, true);
    if (!point) return;

    const key = state.dragging;
    const before = state.modified;

    state[key].t = point.t;
    state[key].d = point.d;
    clearError(key);

    if (state.presetId === "custom") {
      rememberCustom();
    } else if (!state.modified) {
      state.modified = true;
    }

    renderAfterPointEdit(key, state.modified !== before && state.presetId !== "custom");
  }

  function endDrag() {
    if (!state.dragging) return;
    if (drag.raf !== null) {
      window.cancelAnimationFrame(drag.raf);
      drag.raf = null;
    }
    if (drag.moved) applyDragUpdate();
    state.dragging = null;
    drag.key = null;
    drag.index = null;
    drag.moved = false;
    els.chart.classList.remove("is-dragging");

    if (state.appMode === "chain" && state.chain && state.chain.result) {
      state.view = computeViewBounds(state.chain.result.states);
      renderChart();
    }
  }

  /* ------------------------------------------------------------------------
     Экспорт PNG
     ------------------------------------------------------------------------ */

  function exportChainReport() {
    const svg = els.chart;
    const clone = svg.cloneNode(true);
    const cursorLayer = clone.querySelector("#cursorLayer");
    if (cursorLayer) cursorLayer.remove();

    clone.setAttribute("xmlns", NS);
    clone.setAttribute("width", String(CHART.w));
    clone.setAttribute("height", String(CHART.h));
    clone.setAttribute("font-family", "Segoe UI, Arial, sans-serif");

    const bg = document.createElementNS(NS, "rect");
    bg.setAttribute("x", "0");
    bg.setAttribute("y", "0");
    bg.setAttribute("width", String(CHART.w));
    bg.setAttribute("height", String(CHART.h));
    bg.setAttribute("fill", "#ffffff");
    clone.insertBefore(bg, clone.firstChild);

    const serialized = new XMLSerializer().serializeToString(clone);
    const svgBlob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const image = new Image();
    const scenario = currentScenario();
    const result = state.chain.result;
    const rows = getChainReportRows();
    const scale = 2;
    const imgW = CHART.w;
    const imgH = CHART.h;
    const outW = imgW * scale;
    const chartOutH = imgH * scale;
    const k = clamp(outW / 1500, 0.72, 1.2);
    const margin = 56 * k;
    const innerW = outW - margin * 2;
    const headerH = 42 * k;
    const rowH = 32 * k;
    const tableTopOffset = 94 * k;
    const totalsGap = 30 * k;
    const lineGap = 28 * k;
    const footerGap = 38 * k;
    const bottomPad = 24 * k;
    const captionHeight =
      tableTopOffset + headerH + rows.length * rowH + totalsGap + lineGap + footerGap + bottomPad;
    const outH = chartOutH + captionHeight;

    els.exportBtn.disabled = true;
    showToast("Готовим отчёт…");

    image.onload = function () {
      URL.revokeObjectURL(url);
      try {
        const canvas = document.createElement("canvas");
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext("2d");

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, outW, outH);
        ctx.drawImage(image, 0, 0, imgW * scale, imgH * scale);

        const top = chartOutH;
        const ruleY = top + 26 * k;
        const titleY = top + 64 * k;
        const tableTop = top + tableTopOffset;

        ctx.strokeStyle = "#e1e9f1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(margin, ruleY);
        ctx.lineTo(outW - margin, ruleY);
        ctx.stroke();

        let titleFont = 38 * k;
        const title = "I–d диаграмма · " + chainDisplayTitle();
        ctx.font = "700 " + titleFont + "px Segoe UI, Arial, sans-serif";
        while (ctx.measureText(title).width > innerW && titleFont > 22 * k) {
          titleFont -= 2 * k;
          ctx.font = "700 " + titleFont + "px Segoe UI, Arial, sans-serif";
        }
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = "#172e44";
        ctx.fillText(title, margin, titleY);

        const colFracs = [0.34, 0.17, 0.14, 0.18, 0.17];
        const colWidths = colFracs.map(function (f) { return innerW * f; });
        const colX = [margin];
        for (let i = 0; i < colWidths.length - 1; i++) {
          colX.push(colX[colX.length - 1] + colWidths[i]);
        }
        const tableH = headerH + rows.length * rowH;

        ctx.fillStyle = "#f6fafc";
        ctx.fillRect(margin, tableTop, innerW, headerH);
        ctx.strokeStyle = "#dfe8f1";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(margin, tableTop, innerW, tableH);
        ctx.beginPath();
        ctx.moveTo(margin, tableTop + headerH);
        ctx.lineTo(outW - margin, tableTop + headerH);
        ctx.stroke();

        const headers = ["Этап / точка", "t, °C / φ, %", "d, г/кг", "Δi, кДж/кг", "Влага, г/кг"];
        ctx.fillStyle = "#7f93a7";
        ctx.font = "700 " + (16.5 * k) + "px Segoe UI, Arial, sans-serif";
        ctx.textBaseline = "middle";
        headers.forEach(function (header, index) {
          if (index === 0) {
            ctx.textAlign = "left";
            ctx.fillText(header, colX[index] + 10 * k, tableTop + headerH / 2);
          } else {
            ctx.textAlign = "right";
            ctx.fillText(header, colX[index] + colWidths[index] - 10 * k, tableTop + headerH / 2);
          }
        });

        rows.forEach(function (row, rowIndex) {
          const rowY = tableTop + headerH + rowIndex * rowH;
          const centerY = rowY + rowH / 2;
          ctx.strokeStyle = "#e7eff6";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(margin, rowY);
          ctx.lineTo(outW - margin, rowY);
          ctx.stroke();

          const firstText = row.letter + " · " + row.name;
          const values = row.error
            ? ["—", "—", "—", "—"]
            : [
                fmt(row.t, 1) + " / " + fmt(row.rh, 1),
                fmt(row.d, 2),
                row.initial ? "—" : fmtSigned(row.deltaI, 1),
                row.initial
                  ? "—"
                  : Math.abs(row.water) < 0.005
                    ? fmt(0, 2)
                    : fmtSigned(row.water, 2)
              ];

          ctx.font = "600 " + (18.5 * k) + "px Segoe UI, Arial, sans-serif";
          ctx.fillStyle = "#213c53";
          ctx.textAlign = "left";
          ctx.fillText(firstText, colX[0] + 10 * k, centerY);

          ctx.font = "400 " + (18.5 * k) + "px Segoe UI, Arial, sans-serif";
          ctx.fillStyle = "#49627a";
          ctx.textAlign = "right";
          values.forEach(function (value, index) {
            const visualIndex = index + 1;
            ctx.fillText(
              value,
              colX[visualIndex] + colWidths[visualIndex] - 10 * k,
              centerY
            );
          });
        });

        const afterTable = tableTop + tableH;
        const totals1Y = afterTable + totalsGap;
        const totals2Y = totals1Y + lineGap;
        const footerY = totals2Y + footerGap;

        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = "#4f667c";
        ctx.font = "600 " + (18.5 * k) + "px Segoe UI, Arial, sans-serif";
        ctx.fillText(
          "Теплота: подведено " + fmt(result.totals.heatIn, 1) +
          " кДж/кг · отведено " + fmt(result.totals.heatOut, 1) + " кДж/кг",
          margin,
          totals1Y
        );
        ctx.fillText(
          "Влага: добавлено " + fmt(result.totals.waterAdded, 2) +
          " г/кг · конденсат " + fmt(result.totals.condensate, 2) + " г/кг",
          margin,
          totals2Y
        );

        ctx.fillStyle = "#7c90a4";
        ctx.font = "600 " + (17.5 * k) + "px Segoe UI, Arial, sans-serif";
        const footer = (result.ok ? "Цепочка" : "Цепочка · расчёт не завершён") +
          " · P = 101,325 кПа · учебная модель";
        ctx.fillText(footer, margin, footerY);

        canvas.toBlob(function (blob) {
          if (!blob) {
            els.exportBtn.disabled = false;
            showToast("Не удалось сохранить отчёт.");
            return;
          }
          const link = document.createElement("a");
          const now = new Date();
          const pad = function (n) { return String(n).padStart(2, "0"); };
          const name = "i-d-chain-report_" + now.getFullYear() + pad(now.getMonth() + 1) +
            pad(now.getDate()) + "_" + pad(now.getHours()) + pad(now.getMinutes()) + ".png";
          link.href = URL.createObjectURL(blob);
          link.download = name;
          document.body.appendChild(link);
          link.click();
          link.remove();
          window.setTimeout(function () { URL.revokeObjectURL(link.href); }, 4000);
          els.exportBtn.disabled = false;
          showToast("Отчёт сохранён.");
        }, "image/png");
      } catch (err) {
        els.exportBtn.disabled = false;
        showToast("Не удалось сохранить отчёт.");
      }
    };

    image.onerror = function () {
      URL.revokeObjectURL(url);
      els.exportBtn.disabled = false;
      showToast("Не удалось сохранить отчёт.");
    };

    image.src = url;
  }

  function exportCaptionPng(title, lines, footer, fileNamePrefix) {
    const svg = els.chart;
    const clone = svg.cloneNode(true);
    const cursorLayer = clone.querySelector("#cursorLayer");
    if (cursorLayer) cursorLayer.remove();

    clone.setAttribute("xmlns", NS);
    clone.setAttribute("width", String(CHART.w));
    clone.setAttribute("height", String(CHART.h));
    clone.setAttribute("font-family", "Segoe UI, Arial, sans-serif");

    const bg = document.createElementNS(NS, "rect");
    bg.setAttribute("x", "0");
    bg.setAttribute("y", "0");
    bg.setAttribute("width", String(CHART.w));
    bg.setAttribute("height", String(CHART.h));
    bg.setAttribute("fill", "#ffffff");
    clone.insertBefore(bg, clone.firstChild);

    const serialized = new XMLSerializer().serializeToString(clone);
    const svgBlob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const image = new Image();
    const scale = 2;
    const imgW = CHART.w;
    const imgH = CHART.h;
    const captionHeight = 96 + lines.length * 32 + 14;
    const outW = imgW * scale;
    const outH = (imgH + captionHeight) * scale;

    els.exportBtn.disabled = true;
    showToast("Готовим отчёт…");

    image.onload = function () {
      URL.revokeObjectURL(url);
      try {
        const canvas = document.createElement("canvas");
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext("2d");

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, outW, outH);
        ctx.drawImage(image, 0, 0, imgW * scale, imgH * scale);

        const captionY = imgH * scale;
        ctx.strokeStyle = "#e1e9f1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(60, captionY + 22);
        ctx.lineTo(outW - 60, captionY + 22);
        ctx.stroke();

        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = "#172e44";
        ctx.font = "700 38px Segoe UI, Arial, sans-serif";
        ctx.fillText(title, 60, captionY + 78);

        ctx.font = "400 23px Segoe UI, Arial, sans-serif";
        ctx.fillStyle = "#4f667c";
        lines.forEach(function (line, index) {
          ctx.fillText(line, 60, captionY + 126 + index * 32);
        });

        const footerY = captionY + 34 + 58 + (lines.length + 1) * 32 + 22;
        ctx.font = "600 22px Segoe UI, Arial, sans-serif";
        ctx.fillStyle = "#7c90a4";
        ctx.fillText(footer, 60, Math.min(footerY, outH - 30));

        canvas.toBlob(function (blob) {
          els.exportBtn.disabled = false;
          if (!blob) {
            showToast("Не удалось сохранить отчёт.");
            return;
          }
          const link = document.createElement("a");
          const now = new Date();
          const pad = function (n) { return String(n).padStart(2, "0"); };
          link.href = URL.createObjectURL(blob);
          link.download = fileNamePrefix + "_" + now.getFullYear() + pad(now.getMonth() + 1) +
            pad(now.getDate()) + "_" + pad(now.getHours()) + pad(now.getMinutes()) + ".png";
          document.body.appendChild(link);
          link.click();
          link.remove();
          window.setTimeout(function () { URL.revokeObjectURL(link.href); }, 4000);
          showToast("Отчёт сохранён.");
        }, "image/png");
      } catch (err) {
        els.exportBtn.disabled = false;
        showToast("Не удалось сохранить отчёт.");
      }
    };

    image.onerror = function () {
      URL.revokeObjectURL(url);
      els.exportBtn.disabled = false;
      showToast("Не удалось сохранить отчёт.");
    };

    image.src = url;
  }

  function exportTowerReport() {
    const result = state.tower && state.tower.result;
    if (!result || !result.ok) {
      showToast("Сначала получите корректный расчёт градирни.");
      return;
    }
    const t = state.tower;
    const wUnit = T.WATER_FLOW_UNITS[t.waterFlowUnit] || T.WATER_FLOW_UNITS.m3h;
    const aUnit = T.AIR_FLOW_UNITS[t.airFlowUnit] || T.AIR_FLOW_UNITS.m3h;
    const air = result.airOut;
    const lines = [
      "A · воздух на входе: t = " + fmt(result.airIn.t, 1) + " °C, φ = " + fmt(result.airIn.rh, 1) +
        " %, d = " + fmt(result.airIn.d, 2) + " г/кг, i = " + fmt(result.airIn.i, 1) + " кДж/кг",
      "B · насыщенный воздух: t = " + fmt(air.t, 1) + " °C, φ = " + fmt(air.rh, 1) +
        " %, d = " + fmt(air.d, 2) + " г/кг, i = " + fmt(air.i, 1) + " кДж/кг",
      "Вода: " + fmt(t.waterIn, 1) + " → " + fmt(t.waterOut, 1) + " °C, расход " +
        fmtCompact(t.waterFlow, 2) + " " + wUnit.label + " · воздух " + fmtCompact(t.airFlow, 2) + " " + aUnit.label,
      "Q = " + fmt(result.qKw, 1) + " кВт · испарение " + fmt(result.evaporationPercent, 2) +
        " % · приближение к tм " + fmt(result.approachK, 1) + " K",
      "L/G = " + fmt(result.lgRatio, 2) + " кг/кг · воздух/вода = " +
        fmt(result.airWaterVolumeRatio, 1) + " м³/м³ · сухой воздух " + fmt(result.airKgS, 2) + " кг/с"
    ];
    exportCaptionPng(
      "I–d диаграмма · Градирня",
      lines,
      "Градирня · P = 101,325 кПа · учебная модель",
      "i-d-tower-report"
    );
  }

  function exportPng() {
    if (state.appMode === "tower") {
      exportTowerReport();
      return;
    }
    if (state.appMode === "chain") {
      exportChainReport();
      return;
    }

    const svg = els.chart;
    const clone = svg.cloneNode(true);
    const cursorLayer = clone.querySelector("#cursorLayer");
    if (cursorLayer) cursorLayer.remove();

    clone.setAttribute("xmlns", NS);
    clone.setAttribute("width", String(CHART.w));
    clone.setAttribute("height", String(CHART.h));
    clone.setAttribute("font-family", "Segoe UI, Arial, sans-serif");

    const bg = document.createElementNS(NS, "rect");
    bg.setAttribute("x", "0");
    bg.setAttribute("y", "0");
    bg.setAttribute("width", String(CHART.w));
    bg.setAttribute("height", String(CHART.h));
    bg.setAttribute("fill", "#ffffff");
    clone.insertBefore(bg, clone.firstChild);

    const serialized = new XMLSerializer().serializeToString(clone);
    const svgBlob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const image = new Image();

    const scenario = currentScenario();
    const info = processInfo();
    const a = fullState(state.A);
    const b = fullState(state.B);

    const lines = [
      "A: t = " + fmt(a.t, 1) + " °C, φ = " + fmt(a.rh, 1) + " %, d = " + fmt(a.d, 2) + " г/кг, i = " + fmt(a.i, 1) + " кДж/кг",
      "B: t = " + fmt(b.t, 1) + " °C, φ = " + fmt(b.rh, 1) + " %, d = " + fmt(b.d, 2) + " г/кг, i = " + fmt(b.i, 1) + " кДж/кг"
    ];
    if (state.mixing) {
      const c = P.mixStates(a, b, state.mixF, P0);
      lines.push(
        "C: t = " + fmt(c.t, 1) + " °C, φ = " + fmt(c.rh, 1) + " %, d = " + fmt(c.d, 2) +
        " г/кг, i = " + fmt(c.i, 1) + " кДж/кг · доля B = " + Math.round(state.mixF * 100) + " %"
      );
    }

    const scale = 2;
    const captionFont = 24;
    const captionTopPad = 34;
    const captionHeight = 96 + lines.length * 32 + 14;

    const imgW = CHART.w;
    const imgH = CHART.h;
    const outW = imgW * scale;
    const outH = (imgH + captionHeight) * scale;

    els.exportBtn.disabled = true;
    showToast("Готовим PNG…");

    image.onload = function () {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext("2d");

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, outW, outH);
        ctx.drawImage(image, 0, 0, imgW * scale, imgH * scale);

        const captionY = imgH * scale;

        ctx.strokeStyle = "#e1e9f1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(60, captionY + 22);
        ctx.lineTo(outW - 60, captionY + 22);
        ctx.stroke();

        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = "#172e44";
        ctx.font = "700 38px Segoe UI, Arial, sans-serif";
        ctx.fillText("I–d диаграмма · " + scenario.title, 60, captionY + 78);

        ctx.font = "400 23px Segoe UI, Arial, sans-serif";
        ctx.fillStyle = "#4f667c";
        lines.forEach((line, index) => {
          ctx.fillText(line, 60, captionY + 126 + index * 32);
        });

        const footerY = captionY + captionTopPad + 58 + (lines.length + 1) * 32 + 22;
        ctx.font = "600 22px Segoe UI, Arial, sans-serif";
        ctx.fillStyle = "#7c90a4";
        ctx.fillText(
          info.title + " · P = 101,325 кПа · учебная модель",
          60,
          Math.min(footerY, outH - 30)
        );

        canvas.toBlob((blob) => {
          if (!blob) {
            showToast("Не удалось сохранить PNG.");
            els.exportBtn.disabled = false;
            return;
          }
          const link = document.createElement("a");
          const now = new Date();
          const pad = (n) => String(n).padStart(2, "0");
          const name = "i-d-diagram_" + now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate()) +
            "_" + pad(now.getHours()) + pad(now.getMinutes()) + ".png";
          link.href = URL.createObjectURL(blob);
          link.download = name;
          document.body.appendChild(link);
          link.click();
          link.remove();
          window.setTimeout(() => URL.revokeObjectURL(link.href), 4000);
          els.exportBtn.disabled = false;
          showToast("PNG сохранён.");
        }, "image/png");
      } catch (err) {
        els.exportBtn.disabled = false;
        showToast("Не удалось сохранить PNG.");
      }
    };

    image.onerror = function () {
      URL.revokeObjectURL(url);
      els.exportBtn.disabled = false;
      showToast("Не удалось сохранить PNG.");
    };

    image.src = url;

    image.addEventListener("load", function once() {
      URL.revokeObjectURL(url);
      image.removeEventListener("load", once);
    });
  }

  /* ------------------------------------------------------------------------
     События
     ------------------------------------------------------------------------ */

  function handleReset() {
    if (state.appMode === "tower") {
      resetTowerSession();
      state.view = computeViewBounds(currentViewPoints());
      renderTowerForm();
      towerAfterEdit();
      showToast("Параметры градирни восстановлены.");
      return;
    }
    if (state.appMode === "chain") {
      loadChainScenario(state.chain.presetId);
      showToast("Параметры цепочки восстановлены.");
      return;
    }
    if (state.presetId === "custom") {
      state.custom = cloneDefaultCustom();
      loadScenario("custom");
    } else {
      loadScenario(state.presetId);
    }
    showToast("Параметры сценария восстановлены.");
  }

  function handleFilterClick(event) {
    const chip = event.target.closest ? event.target.closest("[data-filter]") : null;
    if (!chip) return;
    state.filter = chip.getAttribute("data-filter");
    renderFilters();
    renderLibrary(true);
  }

  function handlePresetClick(event) {
    const card = event.target.closest ? event.target.closest("[data-preset-id]") : null;
    if (!card) return;
    if (state.appMode === "tower") return;
    if (state.appMode === "chain") {
      loadChainScenario(card.getAttribute("data-preset-id"));
    } else {
      loadScenario(card.getAttribute("data-preset-id"));
    }
  }

  function bindEvents() {
    els.modeBasicBtn.addEventListener("click", () => setAppMode("basic"));
    els.modeChainBtn.addEventListener("click", () => setAppMode("chain"));
    els.modeTowerBtn.addEventListener("click", () => setAppMode("tower"));

    els.filters.addEventListener("click", handleFilterClick);
    els.presetList.addEventListener("click", handlePresetClick);

    els.chainStartT.addEventListener("input", previewChainStart);
    els.chainStartRh.addEventListener("input", previewChainStart);
    els.chainStartT.addEventListener("change", commitChainStart);
    els.chainStartRh.addEventListener("change", commitChainStart);
    els.chainStartT.addEventListener("keydown", handleInputKeydown);
    els.chainStartRh.addEventListener("keydown", handleInputKeydown);

    els.chainStages.addEventListener("input", function (event) {
      handleChainStageInput(event, false);
    });
    els.chainStages.addEventListener("change", function (event) {
      if (event.target.closest && event.target.closest("[data-stage-mode]")) {
        handleChainStageModeChange(event);
        return;
      }
      handleChainStageInput(event, true);
    });

    els.modeA.addEventListener("change", () => handlePointMode("A"));
    els.modeB.addEventListener("change", () => handlePointMode("B"));

    els.inputA1.addEventListener("change", () => commitPointInput("A"));
    els.inputA2.addEventListener("change", () => commitPointInput("A"));
    els.inputB1.addEventListener("change", () => commitPointInput("B"));
    els.inputB2.addEventListener("change", () => commitPointInput("B"));

    els.inputA1.addEventListener("input", () => previewPointInput("A"));
    els.inputA2.addEventListener("input", () => previewPointInput("A"));
    els.inputB1.addEventListener("input", () => previewPointInput("B"));
    els.inputB2.addEventListener("input", () => previewPointInput("B"));

    els.inputA1.addEventListener("keydown", handleInputKeydown);
    els.inputA2.addEventListener("keydown", handleInputKeydown);
    els.inputB1.addEventListener("keydown", handleInputKeydown);
    els.inputB2.addEventListener("keydown", handleInputKeydown);

    [els.towerAirT, els.towerAirRh, els.towerAirFlow,
     els.towerWaterInT, els.towerWaterOutT, els.towerWaterFlow].forEach(function (input) {
      input.addEventListener("input", function (event) {
        handleTowerInput(event, false);
      });
      input.addEventListener("change", function (event) {
        handleTowerInput(event, true);
      });
      input.addEventListener("keydown", handleInputKeydown);
    });
    els.towerAirFlowUnit.addEventListener("change", handleTowerUnitChange);
    els.towerWaterFlowUnit.addEventListener("change", handleTowerUnitChange);


    els.swapBtn.addEventListener("click", swapPoints);
    els.resetBtn.addEventListener("click", handleReset);
    els.exportBtn.addEventListener("click", exportPng);

    els.mixSlider.addEventListener("input", function () {
      state.mixF = clamp(parseNumber(els.mixSlider.value) / 100, 0, 1);
      const before = state.modified;
      if (state.presetId !== "custom" && !state.modified) state.modified = true;

      renderModeBadge();
      renderHeaderStatus();
      renderResultBlocks();
      renderChart();

      if (state.presetId === "custom") {
        rememberCustom();
      }
      if (state.modified !== before && state.presetId !== "custom") renderLibrary();
    });

    els.chartWrap.addEventListener("pointermove", updateHoverReadout);
    els.chartWrap.addEventListener("pointerleave", hideCursorReadout);
    els.chartWrap.addEventListener("pointerdown", beginDrag);

    window.addEventListener("pointermove", function (event) {
      if (!state.dragging) return;
      drag.x = event.clientX;
      drag.y = event.clientY;
      if (!drag.moved && Math.hypot(drag.x - drag.startX, drag.y - drag.startY) < 3) return;
      drag.moved = true;
      scheduleDragUpdate();
    });

    window.addEventListener("pointerup", function () {
      if (state.dragging) endDrag();
    });

    window.addEventListener("pointercancel", function () {
      if (state.dragging) endDrag();
    });
  }

  function handleInputKeydown(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      event.currentTarget.blur();
    }
  }

  /* ------------------------------------------------------------------------
     Старт
     ------------------------------------------------------------------------ */

  function init() {
    state.custom = cloneDefaultCustom();
    initChainSession();
    initTowerSession();
    bindEvents();
    renderFilters();
    syncModeLayout();
    loadScenario("cooling-dehum");

    let resizeRaf = null;
    const scheduleChartLayout = function () {
      if (resizeRaf !== null) return;
      resizeRaf = window.requestAnimationFrame(function () {
        resizeRaf = null;
        if (state.A && state.B) renderChart();
      });
    };

    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(scheduleChartLayout).observe(els.chartScroll);
    }
    window.addEventListener("resize", scheduleChartLayout);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
