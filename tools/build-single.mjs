/*
 * Сборка автономного однофайлового приложения.
 *
 * Исходники остаются раздельными (index.html, styles.css, app.js и т.д.);
 * этот скрипт встраивает CSS и JS в один HTML для релиза.
 *
 * Запуск из корня проекта:
 *   node tools/build-single.mjs
 * Результат:
 *   dist/i-d-praktikum.html
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const version = fs.readFileSync(path.join(root, "VERSION"), "utf8").trim();
const outputDir = path.join(root, "dist");
const outputFile = path.join(outputDir, "i-d-praktikum.html");

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8");
}

function replaceOnce(source, search, replacement, description) {
  if (!source.includes(search)) {
    throw new Error("Не найден фрагмент для встраивания: " + description);
  }
  return source.replace(search, replacement);
}

let html = read("index.html");

const css = read("styles.css").replace(/<\/style/gi, "<\\/style");
html = replaceOnce(
  html,
  '<link rel="stylesheet" href="styles.css">',
  "<style>\n" + css + "\n</style>",
  "styles.css"
);

for (const script of ["psychro.js", "scenarios.js", "chains.js", "tower.js", "app.js"]) {
  const source = read(script).replace(/<\/script/gi, "<\\/script");
  html = replaceOnce(
    html,
    '<script src="' + script + '"></script>',
    "<script>\n" + source + "\n</script>",
    script
  );
}

if (/<script[^>]+src=["']/i.test(html) || /<link[^>]+rel=["']stylesheet["']/i.test(html)) {
  throw new Error("В итоговом HTML остались внешние ссылки на стили или скрипты.");
}

const banner =
  "<!-- i–d Практикум, версия " + version +
  ". Однофайловая сборка из исходников; не редактируйте этот файл вручную. -->\n";
html = html.replace("<!doctype html>\n", "<!doctype html>\n" + banner);

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(outputFile, html, "utf8");

const outputSize = Buffer.byteLength(html, "utf8");
console.log("Собрано: " + path.relative(root, outputFile));
console.log("Версия: " + version + " · размер: " + outputSize + " байт");
