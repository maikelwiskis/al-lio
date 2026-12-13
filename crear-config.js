// Monta la web en _site y crea config.js con las claves.
// En GitHub las coge de los Secrets; en tu ordenador, del archivo .env.
const fs = require("fs"), path = require("path");
for (const f of [".env", "al-lio.env"]) {
  if (!fs.existsSync(f)) continue;
  for (const linea of fs.readFileSync(f, "utf8").split(/\r?\n/)) {
    const m = linea.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}
const claves = ["SUPABASE_URL", "SUPABASE_KEY", "VAPID_PUBLIC"];
const faltan = claves.filter(k => !process.env[k]);
if (faltan.length) { console.error("Faltan claves: " + faltan.join(", ")); process.exit(1); }

const version = process.env.GITHUB_SHA || String(Date.now());
const semilla =11 + Math.floor(Math.random() * 190);
const ocultar = s => JSON.stringify([...s].map((c, i) => c.charCodeAt(0) ^ ((semilla + i * 31) & 255)));

fs.rmSync("_site", { recursive: true, force: true });
fs.mkdirSync("_site");
for (const f of fs.readdirSync(".")) {
  if (/\.(html|js|json|png|jpe?g|webp|mp3)$/.test(f) && !["crear-config.js", "config.js", "package.json"].includes(f)) {
    fs.copyFileSync(f, path.join("_site", f));
  }
}
fs.writeFileSync(path.join("_site", "config.js"),
  `function _q(a){return a.map((c,i)=>String.fromCharCode(c^((${semilla}+i*31)&255))).join("")}` +
  `const SUPABASE_URL=_q(${ocultar(process.env.SUPABASE_URL)}),` +
  `SUPABASE_KEY=_q(${ocultar(process.env.SUPABASE_KEY)}),` +
  `VAPID_KEY=_q(${ocultar(process.env.VAPID_PUBLIC)}),` +
  `APP_VERSION=${JSON.stringify(version)};`);
// actualizar.js compara esto con APP_VERSION para saber si hay versión nueva.
fs.writeFileSync(path.join("_site", "version.json"), JSON.stringify({ v: version }));
console.log("Web lista en _site");
