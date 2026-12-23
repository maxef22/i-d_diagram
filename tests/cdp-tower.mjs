/*
 * Проверка режима «Градирня» через Chrome DevTools Protocol.
 * Запуск: node tests/cdp-tower.mjs <port>
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const port = process.argv[2] || "9336";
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
async function setSelect(id, value) {
  await evaluate(`(() => {
    const el = document.getElementById(${JSON.stringify(id)});
    el.value = ${JSON.stringify(String(value))};
    el.dispatchEvent(new Event("change", { bubbles: true }));
  })()`);
  await sleep(200);
}
async function clickId(id) {
  await evaluate(`document.getElementById(${JSON.stringify(id)}).click()`);
  await sleep(220);
}
async function screenshot(name) {
  const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.writeFileSync(path.join(testDir, name), Buffer.from(shot.data, "base64"));
}

await send("Runtime.enable");
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(600);

/* Сохраняем базовое состояние, чтобы проверить его при возврате */
await evaluate(`document.querySelector('[data-preset-id="custom"]').click()`);
await setInput("inputA1", 25);
const basicMarker = await evaluate(`document.getElementById("inputA1").value`);

await clickId("modeTowerBtn");
check("tower tab active", (await evaluate(`document.getElementById("modeTowerBtn").classList.contains("is-active")`)) === true);
check("basic tab inactive", (await evaluate(`document.getElementById("modeBasicBtn").classList.contains("is-active")`)) === false);
check("inspector title tower", (await getText("inspectorTitle")) === "Параметры градирни");
check("mode badge tower", (await getText("modeBadge")) === "Градирня");
check("library title tower", (await getText("libraryTitle")) === "Градирня");
check("tower info visible", (await evaluate(`document.getElementById("towerInfo").hidden`)) === false);
check("tower filters hidden", (await evaluate(`document.getElementById("filters").hidden`)) === true);
check("tower preset list hidden", (await evaluate(`document.getElementById("presetList").hidden`)) === true);
check("tower footnote hidden", (await evaluate(`document.getElementById("libraryFootnoteWrap").hidden`)) === true);
check(
  "basic sections hidden",
  (await evaluate(`document.getElementById("pointsSection").hidden`)) === true &&
    (await evaluate(`document.getElementById("resultSection").hidden`)) === true
);
check(
  "chain sections hidden",
  (await evaluate(`document.getElementById("chainStartSection").hidden`)) === true &&
    (await evaluate(`document.getElementById("chainStagesSection").hidden`)) === true &&
    (await evaluate(`document.getElementById("chainSummarySection").hidden`)) === true
);
check(
  "tower sections visible",
  (await evaluate(`document.getElementById("towerAirSection").hidden`)) === false &&
    (await evaluate(`document.getElementById("towerWaterSection").hidden`)) === false &&
    (await evaluate(`document.getElementById("towerResultSection").hidden`)) === false
);
check("commentary hidden in tower", (await evaluate(`document.getElementById("commentarySection").hidden`)) === true);
check("tower export label", (await getText("exportBtnLabel")) === "Скачать отчёт");
check("tower process pill", (await getText("processPillText")) === "Градирня · насыщенный выход");
check("tower legend visible", (await evaluate(`document.getElementById("towerLegend").hidden`)) === false);
check("chain legend hidden in tower", (await evaluate(`document.getElementById("chainLegend").hidden`)) === true);
check("tower footer hint", (await getText("chartFootHintText")) === "наведите курсор для считывания");
check("tower points not draggable", (await evaluate(`document.querySelectorAll("#chart .point-target").length`)) === 0);
check("tower chart labels", (await evaluate(`document.getElementById("chart").textContent.includes("Воздух на входе") && document.getElementById("chart").textContent.includes("Насыщенный воздух на выходе")`)) === true);
check(
  "tower defaults",
  (await evaluate(`document.getElementById("towerAirT").value`)) === "20" &&
    (await evaluate(`document.getElementById("towerAirRh").value`)) === "60" &&
    (await evaluate(`document.getElementById("towerAirFlow").value`)) === "30000" &&
    (await evaluate(`document.getElementById("towerWaterInT").value`)) === "35" &&
    (await evaluate(`document.getElementById("towerWaterOutT").value`)) === "30" &&
    (await evaluate(`document.getElementById("towerWaterFlow").value`)) === "100"
);
check(
  "tower result default",
  (await getText("towerSummary")).includes("30,2") &&
    (await getText("towerSummary")).includes("100,0") &&
    (await getText("towerSummary")).includes("581,4")
);
check("tower error hidden", (await evaluate(`document.getElementById("towerError").hidden`)) === true);
check("tower warning hidden", (await evaluate(`document.getElementById("towerWarning").hidden`)) === true);
await screenshot("screen-tower.png");

/* Изменение расхода воздуха меняет конечное состояние */
await setInput("towerAirFlow", 40000);
check("tower air flow updates result", (await getText("towerSummary")).includes("27,3"));
check("tower air flow keeps power", (await getText("towerSummary")).includes("581,4"));

/* Переключение единиц сохраняет физический расход */
await setSelect("towerAirFlowUnit", "ls");
check(
  "air flow unit conversion",
  Math.abs(Number(await evaluate(`document.getElementById("towerAirFlow").value`)) - 11111.11) < 0.02
);
await setSelect("towerWaterFlowUnit", "ls");
check(
  "water flow unit conversion",
  Math.abs(Number(await evaluate(`document.getElementById("towerWaterFlow").value`)) - 27.78) < 0.02
);
check("unit conversion keeps result", (await getText("towerSummary")).includes("27,3"));
await setSelect("towerAirFlowUnit", "m3h");
await setSelect("towerWaterFlowUnit", "m3h");

/* Ошибка: вода на выходе теплее, чем на входе */
await setInput("towerWaterInT", 30);
await setInput("towerWaterOutT", 35);
check("reverse water range rejected", (await evaluate(`document.getElementById("towerError").hidden`)) === false);
check("reverse water range message", (await getText("towerError")).includes("на выходе должна быть ниже"));
check("error clears result", (await getText("towerSummary")).length === 0);
await clickId("resetBtn");
check("tower reset restores air flow", (await evaluate(`document.getElementById("towerAirFlow").value`)) === "30000");
check("tower reset restores water range", (await evaluate(`document.getElementById("towerWaterInT").value`)) === "35" && (await evaluate(`document.getElementById("towerWaterOutT").value`)) === "30");
check("tower reset clears error", (await evaluate(`document.getElementById("towerError").hidden`)) === true);

/* Ниже мокрого термометра — физически невозможно */
await setInput("towerWaterInT", 20);
await setInput("towerWaterOutT", 10);
check("below wet bulb rejected", (await getText("towerError")).includes("мокрого термометра"));
await clickId("resetBtn");

/* Предупреждение при нереалистичном положении выходной точки */
await setInput("towerWaterInT", 37);
await setInput("towerWaterOutT", 32);
check("tower warning visible", (await evaluate(`document.getElementById("towerWarning").hidden`)) === false);
check("tower warning text", (await getText("towerWarning")).includes("ниже температуры холодной воды"));
await clickId("resetBtn");

/* Пустое поле */
await setInput("towerAirFlow", "", ["change"]);
check("empty tower field message", (await getText("towerError")).includes("Введите число"));
check("empty tower field marked", (await evaluate(`document.getElementById("towerAirFlow").classList.contains("is-invalid")`)) === true);
await clickId("resetBtn");

/* Сохранение состояния при переключении режимов */
await setInput("towerAirT", 25);
await setInput("towerAirRh", 50);
await clickId("modeBasicBtn");
check("basic mode returns after tower", (await evaluate(`document.getElementById("modeBasicBtn").classList.contains("is-active")`)) === true);
check("basic state preserved from tower", (await evaluate(`document.getElementById("inputA1").value`)) === basicMarker);
await clickId("modeChainBtn");
check("chain mode accessible after tower", (await getText("libraryTitle")) === "Библиотека цепочек");
await clickId("modeTowerBtn");
check("tower state preserved", (await evaluate(`document.getElementById("towerAirT").value`)) === "25" && (await evaluate(`document.getElementById("towerAirRh").value`)) === "50");
await clickId("resetBtn");

/* Экспорт отчёта градирни */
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
await clickId("exportBtn");
await sleep(2800);
const files = fs.readdirSync(downloadDir).filter((f) => f.endsWith(".png"));
check("tower report file created", files.length > 0, { files, downloadWorks });
if (files.length) {
  const buf = fs.readFileSync(path.join(downloadDir, files[0]));
  check("tower report PNG signature", buf.slice(0, 8).toString("hex") === "89504e470d0a1a0a");
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  check("tower report has caption", height > width, { width, height, bytes: buf.length });
}

/* Адаптивность */
await send("Emulation.setDeviceMetricsOverride", { width: 900, height: 800, deviceScaleFactor: 1, mobile: false });
await sleep(500);
const tablet = await evaluate(`({
  doc: document.documentElement.scrollWidth,
  win: window.innerWidth,
  tabsVisible: document.querySelector(".app-mode-switch").getBoundingClientRect().width > 100,
  inspectorBeforeLibrary: document.querySelector(".inspector").getBoundingClientRect().top < document.querySelector(".library").getBoundingClientRect().top
})`);
check("tower 900: no horizontal overflow", tablet.doc <= tablet.win + 1, tablet);
check("tower 900: mode tabs visible", tablet.tabsVisible, tablet);
check("tower 900: inspector before library", tablet.inspectorBeforeLibrary, tablet);
await screenshot("screen-tower-900.png");

await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await sleep(500);
const phone = await evaluate(`({
  doc: document.documentElement.scrollWidth,
  win: window.innerWidth,
  tabsVisible: document.querySelector(".app-mode-switch").getBoundingClientRect().width > 100
})`);
check("tower 390: no horizontal overflow", phone.doc <= phone.win + 1, phone);
check("tower 390: mode tabs visible", phone.tabsVisible, phone);
await screenshot("screen-tower-390.png");

await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(300);
check("no runtime exceptions in tower", runtimeErrors.length === 0, runtimeErrors.slice(0, 2));

console.log("\n" + passed + " passed, " + failed + " failed");
ws.close();
process.exit(failed ? 1 : 0);
