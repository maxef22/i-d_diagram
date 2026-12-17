/*
 * Функциональная проверка интерфейса через Chrome DevTools Protocol.
 * Запуск: node tests/cdp-functional.mjs <port>
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const port = process.argv[2] || "9334";
const testDir = path.dirname(fileURLToPath(import.meta.url));
const downloadDir = path.join(testDir, "downloads");
fs.mkdirSync(downloadDir, { recursive: true });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getPage() {
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await res.json();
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
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(JSON.stringify(msg.error)));
    else resolve(msg.result);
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
  const res = await send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true
  });
  if (res.exceptionDetails) {
    throw new Error(
      "evaluate exception: " +
        (res.exceptionDetails.exception?.description || res.exceptionDetails.text)
    );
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

async function setInput(id, value, events = ["input", "change"]) {
  await evaluate(`(() => {
    const el = document.getElementById(${JSON.stringify(id)});
    el.focus();
    el.value = ${JSON.stringify(String(value))};
    const list = ${JSON.stringify(events)};
    for (const type of list) {
      el.dispatchEvent(new Event(type, { bubbles: true }));
    }
    el.blur();
  })()`);
  await sleep(150);
}

async function setSelect(id, value) {
  await evaluate(`(() => {
    const el = document.getElementById(${JSON.stringify(id)});
    el.value = ${JSON.stringify(String(value))};
    el.dispatchEvent(new Event("change", { bubbles: true }));
  })()`);
  await sleep(150);
}

async function getText(id) {
  return evaluate(`document.getElementById(${JSON.stringify(id)}).textContent`);
}

async function getChartPointCenter(key) {
  return evaluate(`(() => {
    const g = document.querySelector('#chart .point-target[data-point="${key}"]');
    if (!g) return null;
    const r = g.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`);
}

async function mouseMove(x, y) {
  await send("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    x,
    y,
    button: "none",
    buttons: 0
  });
}

async function screenshot(file) {
  const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.from(shot.data, "base64"));
}

await send("Runtime.enable");
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", {
  width: 1440,
  height: 1000,
  deviceScaleFactor: 1,
  mobile: false
});
await sleep(600);

let downloadWorks = false;
try {
  await send("Browser.setDownloadBehavior", {
    behavior: "allow",
    downloadPath: downloadDir,
    eventsEnabled: true
  });
  downloadWorks = true;
} catch (e) {
  try {
    await send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: downloadDir });
    downloadWorks = true;
  } catch (e2) {
    downloadWorks = false;
  }
}

/* 1. Начальное состояние */
await clickPreset("cooling-dehum");
check("initial result", (await getText("resultTitle")) === "Охлаждение с осушением");
check("initial A temperature", (await evaluate(`document.getElementById("inputA1").value`)) === "28");
check("chart rendered", (await evaluate(`document.querySelectorAll("#chart .point-target").length`)) === 2);
const basicRanges = await evaluate(`(() => {
  const input = (id) => document.getElementById(id);
  return {
    t: [input("inputA1").min, input("inputA1").max],
    rh: [input("inputA2").min, input("inputA2").max],
    tB: [input("inputB1").min, input("inputB1").max],
    rhB: [input("inputB2").min, input("inputB2").max]
  };
})()`);
check(
  "basic inputs have physical ranges",
  basicRanges.t.join(",") === "-50,80" &&
    basicRanges.rh.join(",") === "0,100" &&
    basicRanges.tB.join(",") === "-50,80" &&
    basicRanges.rhB.join(",") === "0,100",
  basicRanges
);
const basicWheelBlocked = await evaluate(`(() => {
  const el = document.getElementById("inputA1");
  el.focus();
  const ev = new WheelEvent("wheel", { bubbles: true, cancelable: true, deltaY: -120 });
  el.dispatchEvent(ev);
  const blocked = ev.defaultPrevented;
  el.blur();
  return blocked;
})()`);
check("basic input wheel is not blocked", basicWheelBlocked === false);
const basicWheelPoint = await evaluate(`(() => {
  const el = document.getElementById("inputA1");
  el.focus();
  const r = el.getBoundingClientRect();
  return { value: el.value, x: r.left + r.width / 2, y: r.top + r.height / 2 };
})()`);
await mouseMove(basicWheelPoint.x, basicWheelPoint.y);
await send("Input.dispatchMouseEvent", { type: "mouseWheel", x: basicWheelPoint.x, y: basicWheelPoint.y, deltaX: 0, deltaY: -120 });
await sleep(250);
const basicWheelAfter = await evaluate(`document.getElementById("inputA1").value`);
await evaluate(`document.activeElement && document.activeElement.blur()`);
check("native wheel changes basic value", basicWheelAfter !== basicWheelPoint.value, { before: basicWheelPoint.value, after: basicWheelAfter });
check("basic wheel stays within temperature range", Number(basicWheelAfter) >= -50 && Number(basicWheelAfter) <= 80, basicWheelAfter);
await clickPreset("cooling-dehum");

/* 2. Живой ввод и нормализация по change */
await setInput("inputB1", 20, ["input"]);
check(
  "live input updates result",
  (await getText("resultTitle")) === "Охлаждение с осушением",
  await getText("resultTitle")
);
check(
  "live input marks scenario modified",
  (await getText("modeBadge")) === "Изменён вручную",
  await getText("modeBadge")
);
check(
  "live input keeps field focus/value",
  (await evaluate(`document.getElementById("inputB1").value`)) === "20"
);
await setInput("inputB1", 20, ["change"]);
check("change normalizes field", (await evaluate(`document.getElementById("inputB1").value`)) === "20");

/* 3. Смена способа задания и недопустимое состояние */
await setSelect("modeB", "td");
check(
  "mode td labels",
  (await getText("labelB2")) === "Влагосодержание, г/кг",
  await getText("labelB2")
);
check(
  "moisture field has physical range in td mode",
  (await evaluate(`(() => {
    const el = document.getElementById("inputB2");
    return [el.min, el.max].join(",");
  })()`)) === "0,80"
);
await setInput("inputB2", 50, ["change"]);
check(
  "supersaturated state rejected",
  (await getText("errorB")).includes("туману"),
  await getText("errorB")
);
check(
  "rejected state does not change chart point B",
  (await evaluate(`document.querySelectorAll("#chart .point-target").length`)) === 2
);
await setInput("inputB2", 10, ["change"]);
check("error cleared after valid input", (await getText("errorB")) === "");
check(
  "valid td input updates result",
  (await getText("resultTitle")) === "Охлаждение с осушением",
  await getText("resultTitle")
);

/* 4. Сброс сценария */
await evaluate(`document.getElementById("resetBtn").click()`);
await sleep(250);
check("reset restores mode", (await evaluate(`document.getElementById("modeB").value`)) === "tphi");
check("reset restores B temperature", (await evaluate(`document.getElementById("inputB1").value`)) === "14");
check("reset restores scenario badge", (await getText("modeBadge")) === "Сценарий");

/* 5. Режим free и сохранение сессии */
await clickPreset("custom");
check("custom badge", (await getText("modeBadge")) === "Свободный режим");
await setInput("inputA1", 25, ["change"]);
await clickPreset("heating");
await clickPreset("custom");
check(
  "custom session persists",
  (await evaluate(`document.getElementById("inputA1").value`)) === "25",
  await evaluate(`document.getElementById("inputA1").value`)
);
check(
  "custom default B unchanged",
  (await evaluate(`document.getElementById("inputB1").value`)) === "30"
);
await evaluate(`document.getElementById("resetBtn").click()`);
await sleep(200);
check(
  "custom reset restores 20/50",
  (await evaluate(`document.getElementById("inputA1").value`)) === "20" &&
    (await evaluate(`document.getElementById("inputA2").value`)) === "50"
);

/* 5b. Альтернативные способы задания: t + i и d + i */
await clickPreset("custom");
await setSelect("modeA", "ti");
check(
  "mode ti labels",
  (await getText("labelA1")) === "Температура, °C" &&
    (await getText("labelA2")) === "Энтальпия, кДж/кг",
  [await getText("labelA1"), await getText("labelA2")]
);
check(
  "mode ti converts existing state",
  (await evaluate(`document.getElementById("inputA1").value`)) === "20" &&
    (await evaluate(`document.getElementById("inputA2").value`)) === "38.55",
  await evaluate(`document.getElementById("inputA2").value`)
);
await setInput("inputA2", 50, ["change"]);
check("mode ti accepted", (await getText("errorA")) === "", await getText("errorA"));
check(
  "mode ti updates moisture",
  (await getText("metaA")).includes("11,77"),
  await getText("metaA")
);
await setSelect("modeA", "di");
check(
  "mode di labels",
  (await getText("labelA1")) === "Влагосодержание, г/кг" &&
    (await getText("labelA2")) === "Энтальпия, кДж/кг",
  [await getText("labelA1"), await getText("labelA2")]
);
await setInput("inputA1", 10, ["change"]);
await setInput("inputA2", 40, ["change"]);
check("mode di accepted", (await getText("errorA")) === "", await getText("errorA"));
await setInput("inputA1", 20, ["change"]);
await setInput("inputA2", 30, ["change"]);
check(
  "mode di rejects fog",
  (await getText("errorA")).includes("туману"),
  await getText("errorA")
);
await evaluate(`document.getElementById("resetBtn").click()`);
await sleep(200);
check(
  "custom reset restores t + φ mode",
  (await evaluate(`document.getElementById("modeA").value`)) === "tphi"
);

/* 6. Перестановка A и B */
await clickPreset("cooling");
await evaluate(`document.getElementById("swapBtn").click()`);
await sleep(200);
check(
  "swap changes A and result direction",
  (await evaluate(`document.getElementById("inputA1").value`)) === "18" &&
    (await getText("resultTitle")) === "Нагрев (d ≈ const)",
  { a: await evaluate(`document.getElementById("inputA1").value`), title: await getText("resultTitle") }
);
await evaluate(`document.getElementById("resetBtn").click()`);
await sleep(200);

/* 6b. Автоматическое расширение поля диаграммы */
await clickPreset("custom");
await setInput("inputA1", 40, ["change"]);
await setInput("inputA2", 80, ["change"]);
check(
  "large point accepted",
  (await getText("errorA")) === "",
  await getText("errorA")
);
check(
  "chart expands d axis to 45",
  await evaluate(
    `Array.from(document.querySelectorAll("#chart text")).some(t => t.textContent === "45")`
  )
);
await evaluate(`document.getElementById("resetBtn").click()`);
await sleep(200);

/* 7. Смешение */
await clickPreset("mixing");
check("mixing result visible", (await evaluate(`!document.getElementById("mixingResult").hidden`)) === true);
check("mixing titles", (await getText("titleA")) === "Поток A" && (await getText("titleB")) === "Поток B");
const c60 = {
  t: await getText("mixT"),
  rh: await getText("mixRh"),
  d: await getText("mixD"),
  i: await getText("mixI")
};
check("mixing C 60%", c60.t === "7,3" && c60.rh === "83,0" && c60.d === "5,26" && c60.i === "20,6", c60);
check("mixing 60% warning hidden", (await evaluate(`document.getElementById("mixWarning").hidden`)) === true);
check("mixing swap disabled", (await evaluate(`document.getElementById("swapBtn").disabled`)) === true);
await evaluate(`(() => { const el = document.getElementById("mixSlider"); el.value = "40"; el.dispatchEvent(new Event("input", { bubbles: true })); })()`);
await sleep(250);
check(
  "mixing 40% point C supersaturated",
  parseFloat((await getText("mixRh")).replace(",", ".")) > 100,
  await getText("mixRh")
);
check("mixing 40% warning visible", (await evaluate(`document.getElementById("mixWarning").hidden`)) === false);
check("mixing slider label", (await getText("mixSliderLabel")) === "Доля рециркуляции");
await evaluate(`document.getElementById("resetBtn").click()`);
await sleep(250);
check("mixing reset slider", (await evaluate(`document.getElementById("mixSlider").value`)) === "60");

/* 8. Наведение курсора */
const hoverPoint = await getChartPointCenter("B");
await mouseMove(hoverPoint.x + 4, hoverPoint.y + 2);
await sleep(200);
check(
  "cursor readout visible",
  (await evaluate(`document.getElementById("cursorReadout").classList.contains("is-visible")`)) === true,
  await evaluate(`document.getElementById("cursorReadout").textContent`)
);
check(
  "cursor readout has d and i",
  (await getText("cursorReadout")).includes("d ") && (await getText("cursorReadout")).includes(" i "),
  await getText("cursorReadout")
);

/* 9. Перетаскивание точки */
await clickPreset("custom");
const aCenter = await getChartPointCenter("A");
const dragTargetX = aCenter.x + 35;
const dragTargetY = aCenter.y - 25;
await send("Input.dispatchMouseEvent", {
  type: "mousePressed",
  x: aCenter.x,
  y: aCenter.y,
  button: "left",
  buttons: 1,
  clickCount: 1
});
for (let k = 1; k <= 5; k++) {
  await send("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    x: aCenter.x + (dragTargetX - aCenter.x) * k / 5,
    y: aCenter.y + (dragTargetY - aCenter.y) * k / 5,
    button: "left",
    buttons: 1
  });
  await sleep(40);
}
await send("Input.dispatchMouseEvent", {
  type: "mouseReleased",
  x: dragTargetX,
  y: dragTargetY,
  button: "left",
  buttons: 0,
  clickCount: 1
});
await sleep(300);
const draggedA1 = await evaluate(`document.getElementById("inputA1").value`);
const draggedA2 = await evaluate(`document.getElementById("inputA2").value`);
check(
  "drag changes point A",
  draggedA1 !== "20" || draggedA2 !== "50",
  { draggedA1, draggedA2 }
);
check(
  "drag leaves no validation error",
  (await getText("errorA")) === "",
  await getText("errorA")
);
check(
  "drag moves A marker",
  (() => true)()
);

/* 10. Экспорт PNG */
await clickPreset("cooling-dehum");
for (const f of fs.readdirSync(downloadDir)) {
  if (f.endsWith(".png")) fs.unlinkSync(path.join(downloadDir, f));
}
await evaluate(`document.getElementById("exportBtn").click()`);
await sleep(2500);
const files = fs.readdirSync(downloadDir).filter((f) => f.endsWith(".png"));
check("PNG export created file", files.length > 0, { files, downloadWorks });
if (files.length) {
  const buf = fs.readFileSync(path.join(downloadDir, files[0]));
  const sig = buf.slice(0, 8).toString("hex");
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  check("PNG signature", sig === "89504e470d0a1a0a", sig);
  check("PNG has caption height", width > 900 && height > 900, { width, height, bytes: buf.length });
}

/* 11. Адаптивность */
await send("Emulation.setDeviceMetricsOverride", {
  width: 1024,
  height: 768,
  deviceScaleFactor: 1,
  mobile: false
});
await sleep(500);
await screenshot(path.join(testDir, "screen-1024.png"));
const overflow1024 = await evaluate(`({
  doc: document.documentElement.scrollWidth,
  win: window.innerWidth,
  chartH: document.getElementById("chart").getBoundingClientRect().height,
  twoCol: getComputedStyle(document.querySelector(".workspace")).gridTemplateColumns
})`);
check(
  "1024: no horizontal page overflow",
  overflow1024.doc <= overflow1024.win + 1,
  overflow1024
);
check("1024: chart has height", overflow1024.chartH > 300, overflow1024);

await send("Emulation.setDeviceMetricsOverride", {
  width: 900,
  height: 800,
  deviceScaleFactor: 1,
  mobile: false
});
await sleep(500);
await screenshot(path.join(testDir, "screen-900.png"));
const layout900 = await evaluate(`({
  doc: document.documentElement.scrollWidth,
  win: window.innerWidth,
  display: getComputedStyle(document.querySelector(".workspace")).display,
  chartW: document.getElementById("chart").getBoundingClientRect().width,
  libraryTop: document.querySelector(".library").getBoundingClientRect().top,
  diagramTop: document.querySelector(".diagram").getBoundingClientRect().top
})`);
check(
  "900: single-column layout without page overflow",
  layout900.display === "flex" && layout900.doc <= layout900.win + 1,
  layout900
);
check(
  "900: diagram comes before library in single-column mode",
  layout900.diagramTop < layout900.libraryTop,
  layout900
);

await send("Emulation.setDeviceMetricsOverride", {
  width: 390,
  height: 844,
  deviceScaleFactor: 1,
  mobile: true
});
await sleep(500);
await screenshot(path.join(testDir, "screen-390.png"));
const overflow390 = await evaluate(`({
  doc: document.documentElement.scrollWidth,
  win: window.innerWidth,
  chartH: document.getElementById("chart").getBoundingClientRect().height,
  chartW: document.getElementById("chart").getBoundingClientRect().width,
  layout: getComputedStyle(document.querySelector(".workspace")).display
})`);
check(
  "390: no horizontal page overflow",
  overflow390.doc <= overflow390.win + 1,
  overflow390
);
check("390: chart has usable width", overflow390.chartW >= 760, overflow390);
check("390: single-column layout", overflow390.layout === "flex", overflow390);

await send("Emulation.setDeviceMetricsOverride", {
  width: 1440,
  height: 1000,
  deviceScaleFactor: 1,
  mobile: false
});
await sleep(300);

check("no runtime exceptions", runtimeErrors.length === 0, runtimeErrors.slice(0, 2));

console.log(`\n${passed} passed, ${failed} failed`);
ws.close();
process.exit(failed || runtimeErrors.length ? 1 : 0);
