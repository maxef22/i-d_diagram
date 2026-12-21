/*
 * Проверка режима «Цепочка» через Chrome DevTools Protocol.
 * Запуск: node tests/cdp-chain.mjs <port>
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const port = process.argv[2] || "9335";
const testDir = path.dirname(fileURLToPath(import.meta.url));
const downloadDir = path.join(testDir, "downloads");
fs.mkdirSync(downloadDir, { recursive: true });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getPage() {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((p) => p.type === "page");
      if (page && page.webSocketDebuggerUrl) return page;
    } catch (e) {}
    await sleep(250);
  }
  throw new Error("DevTools page not found");
}

const page = await getPage();
const ws = new WebSocket(page.webSocketDebuggerUrl);
let nextId = 1;
const pending = new Map();
const runtimeErrors = [];
ws.addEventListener("message", (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    const p = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result);
  } else if (msg.method === "Runtime.exceptionThrown") {
    runtimeErrors.push(msg.params.exceptionDetails);
  }
});
await new Promise((resolve, reject) => {
  ws.addEventListener("open", resolve, { once: true });
  ws.addEventListener("error", reject, { once: true });
});
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const res = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (res.exceptionDetails) {
    throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
  }
  return res.result.value;
}
let passed = 0;
let failed = 0;
function check(name, condition, detail) {
  if (condition) {
    passed++;
    console.log("PASS", name);
  } else {
    failed++;
    console.log("FAIL", name, detail === undefined ? "" : JSON.stringify(detail));
  }
}
async function clickPreset(id) {
  await evaluate(`document.querySelector('[data-preset-id="${id}"]').click()`);
  await sleep(250);
}
async function getText(id) {
  return evaluate(`document.getElementById(${JSON.stringify(id)}).textContent`);
}
async function setInput(id, value, events = ["input", "change"]) {
  await evaluate(`(() => {
    const el = document.getElementById(${JSON.stringify(id)});
    el.focus();
    el.value = ${JSON.stringify(String(value))};
    for (const type of ${JSON.stringify(events)}) el.dispatchEvent(new Event(type, { bubbles: true }));
    el.blur();
  })()`);
  await sleep(180);
}
async function setStageField(stageIndex, value, events = ["input", "change"]) {
  await evaluate(`(() => {
    const card = document.querySelector('.chain-stage-card[data-stage-index="${stageIndex}"]');
    const el = card.querySelector('[data-stage-field]');
    el.focus();
    el.value = ${JSON.stringify(String(value))};
    for (const type of ${JSON.stringify(events)}) el.dispatchEvent(new Event(type, { bubbles: true }));
    el.blur();
  })()`);
  await sleep(180);
}
async function setStageFieldNamed(stageIndex, field, value, events = ["input", "change"]) {
  await evaluate(`(() => {
    const card = document.querySelector('.chain-stage-card[data-stage-index="${stageIndex}"]');
    const el = card.querySelector('[data-stage-field="${field}"]');
    el.focus();
    el.value = ${JSON.stringify(String(value))};
    for (const type of ${JSON.stringify(events)}) el.dispatchEvent(new Event(type, { bubbles: true }));
    el.blur();
  })()`);
  await sleep(180);
}
async function setStageMode(stageIndex, value) {
  await evaluate(`(() => {
    const card = document.querySelector('.chain-stage-card[data-stage-index="${stageIndex}"]');
    const el = card.querySelector('[data-stage-mode]');
    el.value = ${JSON.stringify(String(value))};
    el.dispatchEvent(new Event("change", { bubbles: true }));
  })()`);
  await sleep(220);
}
async function screenshot(name) {
  const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(testDir, name), Buffer.from(shot.data, "base64"));
}
async function dragChainPoint(letter, dx, dy) {
  const info = await evaluate(`(() => {
    const el = document.querySelector('#chart .point-target[data-point="${letter}"]');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`);
  if (!info) return false;
  await evaluate(`(() => {
    const el = document.querySelector('#chart .point-target[data-point="${letter}"]');
    const x = ${info.x}, y = ${info.y};
    el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: x, clientY: y, button: 0, pointerType: "mouse" }));
    window.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: x + ${dx}, clientY: y + ${dy}, button: 0, pointerType: "mouse" }));
  })()`);
  await sleep(180);
  await evaluate(`window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, clientX: ${info.x + dx}, clientY: ${info.y + dy}, button: 0, pointerType: "mouse" }))`);
  await sleep(300);
  return true;
}
async function wheelInput(selector, deltaY) {
  const info = await evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    el.focus();
    const r = el.getBoundingClientRect();
    return { value: el.value, x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`);
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: info.x, y: info.y, button: "none", buttons: 0 });
  await send("Input.dispatchMouseEvent", { type: "mouseWheel", x: info.x, y: info.y, deltaX: 0, deltaY });
  await sleep(250);
  const after = await evaluate(`document.querySelector(${JSON.stringify(selector)}).value`);
  await evaluate(`document.activeElement && document.activeElement.blur()`);
  return { before: info.value, after };
}

await send("Runtime.enable");
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(600);

/* Исходные данные базового режима, чтобы проверить сохранение при переключении */
await clickPreset("custom");
await setInput("inputA1", 25);
const basicMarker = {
  a: await evaluate(`document.getElementById("inputA1").value`),
  title: await getText("resultTitle")
};

/* Переход в цепочку */
await evaluate(`document.getElementById("modeChainBtn").click()`);
await sleep(500);
check("chain tab active", (await evaluate(`document.getElementById("modeChainBtn").classList.contains("is-active")`)) === true);
check("library title chain", (await getText("libraryTitle")) === "Библиотека цепочек");
check("filters hidden", (await evaluate(`document.getElementById("filters").hidden`)) === true);
check("chain library has 4 scenarios", (await evaluate(`document.querySelectorAll("#presetList .preset-card").length`)) === 4);
check(
  "chain cards have no category label",
  (await evaluate(`Array.from(document.querySelectorAll("#presetList .preset-card")).every(card => {
    const meta = card.querySelector(".preset-card__meta");
    return !meta || meta.textContent.trim() !== "Цепочка";
  })`)) === true
);
check(
  "merged steam chain title",
  (await evaluate(`document.querySelector('[data-preset-id="chain-heat-steam"] .preset-card__title').textContent`)) === "Нагрев → паровое увлажнение"
);
check("chain start visible", (await evaluate(`document.getElementById("chainStartSection").hidden`)) === false);
check("basic points hidden", (await evaluate(`document.getElementById("pointsSection").hidden`)) === true && (await evaluate(`document.getElementById("resultSection").hidden`)) === true);
check("export label chain", (await getText("exportBtnLabel")) === "Скачать отчёт");
check("chain points are draggable", (await evaluate(`document.querySelectorAll("#chart .point-target").length`)) >= 4);
check("chain points rendered", (await evaluate(`document.querySelectorAll("#chart g > title").length`)) >= 4);

/* Первый сценарий */
await clickPreset("chain-adiabatic-reheat");
check("chain title pill", (await getText("processPillText")) === "Первичный нагрев → Адиабатическое увлажнение → Повторный нагрев");
check("chain stages count", (await evaluate(`document.querySelectorAll(".chain-stage-card").length`)) === 3);
check("chain legend count", (await evaluate(`document.querySelectorAll("#chainLegend .chain-legend__item").length`)) === 3);
check("chain table rows", (await evaluate(`document.querySelectorAll("#chainSummary tbody tr").length`)) === 4);
check("chain final D", (await getText("chainSummary")).includes("ИтогD") || (await getText("chainSummary")).includes("D · t 22,0"));
check("chain error hidden", (await evaluate(`document.getElementById("chainError").hidden`)) === true);
check("chain legend maps stages", (await getText("chainLegend")).includes("A→B") && (await getText("chainLegend")).includes("B→C"));
check("chain summary values", (await getText("chainSummary")).includes("46,1") && (await getText("chainSummary")).includes("5,43"));
const chainRanges = await evaluate(`(() => {
  const input = (selector) => document.querySelector(selector);
  return {
    startT: [input("#chainStartT").min, input("#chainStartT").max],
    startRh: [input("#chainStartRh").min, input("#chainStartRh").max],
    stageT: [
      input('.chain-stage-card[data-stage-index="0"] [data-stage-field="targetT"]').min,
      input('.chain-stage-card[data-stage-index="0"] [data-stage-field="targetT"]').max
    ],
    stageRh: [
      input('.chain-stage-card[data-stage-index="1"] [data-stage-field="targetRh"]').min,
      input('.chain-stage-card[data-stage-index="1"] [data-stage-field="targetRh"]').max
    ]
  };
})()`);
check(
  "chain inputs have physical ranges",
  chainRanges.startT.join(",") === "-50,80" &&
    chainRanges.startRh.join(",") === "0,100" &&
    chainRanges.stageT.join(",") === "-50,80" &&
    chainRanges.stageRh.join(",") === "0,100",
  chainRanges
);
const chainWheelBlocked = await evaluate(`(() => {
  const el = document.querySelector('.chain-stage-card[data-stage-index="0"] [data-stage-field="targetT"]');
  el.focus();
  const ev = new WheelEvent("wheel", { bubbles: true, cancelable: true, deltaY: -120 });
  el.dispatchEvent(ev);
  const blocked = ev.defaultPrevented;
  el.blur();
  return blocked;
})()`);
check("chain stage wheel is not blocked", chainWheelBlocked === false);
const chainWheel = await wheelInput('.chain-stage-card[data-stage-index="0"] [data-stage-field="targetT"]', -120);
check("native wheel changes chain stage value", chainWheel.after !== chainWheel.before, chainWheel);
check("wheel stays within temperature range", Number(chainWheel.after) >= -50 && Number(chainWheel.after) <= 80, chainWheel);
await evaluate(`document.getElementById("resetBtn").click()`);
await sleep(250);
await screenshot("screen-chain-adiabatic.png");

/* Колесо не выходит за границы полей */
await setInput("chainStartT", -50, ["change"]);
const tLimit = await wheelInput("#chainStartT", 120);
check("start temperature wheel stays at minimum", tLimit.before === "-50" && tLimit.after === "-50", tLimit);
await evaluate(`document.getElementById("resetBtn").click()`);
await sleep(250);
await setInput("chainStartRh", 100, ["change"]);
const rhLimit = await wheelInput("#chainStartRh", -120);
check("start humidity wheel stays at maximum", rhLimit.before === "100" && rhLimit.after === "100", rhLimit);
await evaluate(`document.getElementById("resetBtn").click()`);
await sleep(250);

/* Перетаскивание точек цепочки: A меняет вход, B — параметр этапа */
const dragB = await dragChainPoint("B", 0, 30);
check("chain stage point dragged", dragB === true);
check(
  "chain point drag updates stage target",
  Number(await evaluate(`document.querySelector('.chain-stage-card[data-stage-index="0"] [data-stage-field]').value`)) !== 25
);
await evaluate(`document.getElementById("resetBtn").click()`);
await sleep(250);
const dragA = await dragChainPoint("A", 20, 30);
check("chain start point dragged", dragA === true);
check(
  "chain start point drag updates initial state",
  (await evaluate(`document.getElementById("chainStartT").value`)) !== "-10"
);
await evaluate(`document.getElementById("resetBtn").click()`);
await sleep(250);

/* Редактирование этапа и живой пересчёт */
await setStageField(0, 30);
check("stage edit marks modified", (await getText("modeBadge")) === "Изменена вручную");
check("stage edit updates result", (await getText("chainSummary")).includes("B") && (await getText("chainSummary")).includes("30,0"));
check("stage edit updates library marker", (await evaluate(`document.querySelector('[data-preset-id="chain-adiabatic-reheat"] .preset-card__modified') !== null`)) === true);
check("stage edit updates chart", (await evaluate(`document.getElementById("chart").textContent.includes("Точка B")`)) === true);
await setStageField(0, -20);
check(
  "invalid heating target shows stage error",
  (await getText("chainStages")).length > 0 &&
    (await evaluate(`Array.from(document.querySelectorAll('[data-stage-error]')).some(e => e.textContent.includes("выше температуры"))`)) === true
);
check("invalid chain error visible", (await evaluate(`document.getElementById("chainError").hidden`)) === false);
await evaluate(`document.getElementById("resetBtn").click()`);
await sleep(250);
check("chain reset restores target", (await evaluate(`document.querySelector('.chain-stage-card[data-stage-index="0"] [data-stage-field]').value`)) === "25");
check("chain reset clears modification", (await getText("modeBadge")) === "Цепочка");
check("chain reset clears error", (await evaluate(`document.getElementById("chainError").hidden`)) === true);

/* Начальное состояние */
const startMetaBefore = await getText("chainStartMeta");
await setInput("chainStartT", 15, ["input"]);
check("start live edit updates meta", (await getText("chainStartMeta")) !== startMetaBefore);
await setInput("chainStartT", 15, ["change"]);
check("start edit marks modified", (await getText("modeBadge")) === "Изменена вручную");
await setInput("chainStartT", 100, ["change"]);
check("invalid start rejected", (await getText("chainStartError")).length > 0);
await evaluate(`document.getElementById("resetBtn").click()`);
await sleep(250);
check("start reset", (await evaluate(`document.getElementById("chainStartT").value`)) === "-10");

/* Восстановленная цепочка — идеальное охлаждение с осушением */
await clickPreset("chain-cool-dehum-reheat");
check("ideal cooling chain restored", (await getText("processPillText")) === "Охлаждение с осушением → Повторный нагрев");
check("ideal cooling chain has two stages", (await evaluate(`document.querySelectorAll(".chain-stage-card").length`)) === 2);
check("ideal cooling chain keeps saturated outlet", (await getText("chainSummary")).includes("10,0") && (await getText("chainSummary")).includes("100,0"));
check("ideal cooling chain condensate", (await getText("chainSummary")).includes("8,41"));
check("ideal cooling chain final", (await getText("chainSummary")).includes("C") && (await getText("chainSummary")).includes("46,4"));

/* Третий сценарий — поверхностный охладитель и догрев */
await clickPreset("chain-surface-cooler-reheat");
check("surface cooler chain selected", (await getText("processPillText")) === "Поверхностный охладитель → Повторный нагрев");
check("surface cooler stage count", (await evaluate(`document.querySelectorAll(".chain-stage-card").length`)) === 2);
check(
  "surface cooler has ADP and CF fields",
  (await evaluate(`document.querySelectorAll('.chain-stage-card[data-stage-index="0"] [data-stage-field]').length`)) === 2
);
check(
  "surface cooler defaults",
  (await evaluate(`document.querySelector('.chain-stage-card[data-stage-index="0"] [data-stage-field="adp"]').value`)) === "10" &&
    (await evaluate(`document.querySelector('.chain-stage-card[data-stage-index="0"] [data-stage-field="cf"]').value`)) === "0.8"
);
check("surface cooler table includes condensate", (await getText("chainSummary")).includes("6,73"));
check("surface cooler final", (await getText("chainSummary")).includes("C") && (await getText("chainSummary")).includes("56,5"));
await dragChainPoint("B", -18, 0);
check(
  "dragging cooler outlet adjusts CF",
  Number(await evaluate(`document.querySelector('.chain-stage-card[data-stage-index="0"] [data-stage-field="cf"]').value`)) !== 0.8
);
await evaluate(`document.getElementById("resetBtn").click()`);
await sleep(250);
await screenshot("screen-chain-cool-dehum.png");
await setStageFieldNamed(0, "cf", 1);
check("CF=1 gives saturated outlet and more condensate", (await getText("chainSummary")).includes("8,41") && (await getText("chainSummary")).includes("46,4"));
await evaluate(`document.getElementById("resetBtn").click()`);
await sleep(250);
check("surface cooler reset restores CF", (await evaluate(`document.querySelector('.chain-stage-card[data-stage-index="0"] [data-stage-field="cf"]').value`)) === "0.8");

/* Паровое увлажнение: целевая φ и переключение на расход пара */
await clickPreset("chain-heat-steam");
check("steam chain labels", (await evaluate(`document.querySelectorAll("[data-stage-mode]").length`)) === 1);
check("steam rh mode", (await evaluate(`document.querySelector("[data-stage-mode]").value`)) === "rh");
check("steam target label", (await evaluate(`document.querySelector('.chain-stage-card[data-stage-index="1"] [data-stage-field]').closest('.field').querySelector('.field-label').textContent`)) === "Целевая φ, %");
check("steam output target", (await getText("chainSummary")).includes("21,0"));
await setStageMode(1, "dd");
check("steam mode switch works", (await evaluate(`document.querySelector("[data-stage-mode]").value`)) === "dd");
check("steam mode switch label", (await evaluate(`document.querySelector('.chain-stage-card[data-stage-index="1"] [data-stage-field]').closest('.field').querySelector('.field-label').textContent`)) === "Добавка пара, г/кг");
check("steam dd value inherited", (await evaluate(`document.querySelector('.chain-stage-card[data-stage-index="1"] [data-stage-field]').value`)) === "6");
await screenshot("screen-chain-steam-dd.png");
await setStageField(1, 40);
check("too much steam rejected", (await evaluate(`Array.from(document.querySelectorAll('[data-stage-error]')).some(e => e.textContent.length > 0)`)) === true);
await evaluate(`document.getElementById("resetBtn").click()`);
await sleep(250);
check("steam preset reset after mode switch", (await evaluate(`document.querySelector("[data-stage-mode]").value`)) === "rh");

await setStageMode(1, "dd");
check("steam chain can switch to dd after reset", (await evaluate(`document.querySelector("[data-stage-mode]").value`)) === "dd");
check("steam dd summary", (await getText("chainSummary")).includes("47,7"));

/* Сохранение базового режима и возврат */
await evaluate(`document.getElementById("modeBasicBtn").click()`);
await sleep(400);
check("basic tab active after back", (await evaluate(`document.getElementById("modeBasicBtn").classList.contains("is-active")`)) === true);
check("basic state preserved", (await evaluate(`document.getElementById("inputA1").value`)) === basicMarker.a && (await getText("resultTitle")) === basicMarker.title, basicMarker);
check("basic filters visible again", (await evaluate(`document.getElementById("filters").hidden`)) === false);
check("basic export label restored", (await getText("exportBtnLabel")) === "Скачать PNG");
check("basic chart targets back", (await evaluate(`document.querySelectorAll("#chart .point-target").length`)) === 2);

/* Переход обратно в цепочку сохраняет цепочечный сценарий */
await evaluate(`document.getElementById("modeChainBtn").click()`);
await sleep(400);
check("chain state preserved", (await evaluate(`document.querySelector("[data-stage-mode]").value`)) === "dd");

/* Экспорт отчёта */
let downloadWorks = false;
try {
  await send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: downloadDir, eventsEnabled: true });
  downloadWorks = true;
} catch (e) {
  try {
    await send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: downloadDir });
    downloadWorks = true;
  } catch (e2) {
    downloadWorks = false;
  }
}
for (const f of fs.readdirSync(downloadDir)) {
  if (f.endsWith(".png") || f.endsWith(".crdownload")) fs.unlinkSync(path.join(downloadDir, f));
}
await evaluate(`document.getElementById("exportBtn").click()`);
await sleep(2800);
const files = fs.readdirSync(downloadDir).filter((f) => f.endsWith(".png"));
check("chain report file created", files.length > 0, { files, downloadWorks });
if (files.length) {
  const buf = fs.readFileSync(path.join(downloadDir, files[0]));
  check("chain report PNG signature", buf.slice(0, 8).toString("hex") === "89504e470d0a1a0a");
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  check("chain report has table area", height > width * 1.15, { width, height, bytes: buf.length });
}

/* Адаптивность цепочки */
await send("Emulation.setDeviceMetricsOverride", { width: 900, height: 800, deviceScaleFactor: 1, mobile: false });
await sleep(500);
await screenshot("screen-chain-900.png");
const mobileChain = await evaluate(`({
  doc: document.documentElement.scrollWidth,
  win: window.innerWidth,
  tabsVisible: document.querySelector(".app-mode-switch").getBoundingClientRect().width > 100,
  stageCards: document.querySelectorAll(".chain-stage-card").length
})`);
check("chain 900: no horizontal page overflow", mobileChain.doc <= mobileChain.win + 1, mobileChain);
check("chain 900: mode tabs visible", mobileChain.tabsVisible && mobileChain.stageCards > 0, mobileChain);

await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await sleep(500);
await screenshot("screen-chain-390.png");
const mobile390 = await evaluate(`({
  doc: document.documentElement.scrollWidth,
  win: window.innerWidth,
  tabsVisible: document.querySelector(".app-mode-switch").getBoundingClientRect().width > 100
})`);
check("chain 390: no horizontal page overflow", mobile390.doc <= mobile390.win + 1, mobile390);
check("chain 390: mode tabs visible", mobile390.tabsVisible, mobile390);

await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(300);
check("no runtime exceptions in chain", runtimeErrors.length === 0, runtimeErrors.slice(0, 2));

console.log(`\n${passed} passed, ${failed} failed`);
ws.close();
process.exit(failed || runtimeErrors.length ? 1 : 0);
