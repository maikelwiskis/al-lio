// Monta la web en _site y crea config.js con las claves.
// En GitHub las coge de los Secrets; en tu ordenador, del archivo .env.
const fs = require("fs"), path = require("path"), crypto = require("crypto");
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
const semilla = 11 + Math.floor(Math.random() * 190);
const ocultar = s => JSON.stringify([...s].map((c, i) => c.charCodeAt(0) ^ ((semilla + i * 31) & 255)));

// Recalcula las huellas (sha256) de los scripts de cada página en su política de seguridad.
// Sin esto, si alguien cambia el código de la app, el navegador se niega a ejecutarla y se queda en blanco.
function arreglarHuellas(archivo) {
  let html = fs.readFileSync(archivo, "utf8");
  const scripts = [...html.matchAll(/<script(?![^>]*\bsrc\s*=)[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]).filter(s => s.trim());
  const huellas = scripts.map(s => "'sha256-" + crypto.createHash("sha256").update(s, "utf8").digest("base64") + "'");
  let tocado = false;
  html = html.replace(/(<meta[^>]*http-equiv=["']?Content-Security-Policy["']?[^>]*content=")([^"]*)(")/i, (todo, antes, csp, despues) => {
    tocado = true;
    const directivas = csp.split(";").map(d => d.trim()).filter(Boolean).map(d => {
      if (!/^script-src\b/i.test(d)) return d;
      return [...d.split(/\s+/).filter(x => !/^'sha256-/.test(x)), ...huellas].join(" ");
    });
    return antes + directivas.join("; ") + despues;
  });
  if (tocado) { fs.writeFileSync(archivo, html); console.log(`Huellas de ${path.basename(archivo)}: ${huellas.length}`); }
}

fs.rmSync("_site", { recursive: true, force: true });
fs.mkdirSync("_site");
for (const f of fs.readdirSync(".")) {
  if (/\.(html|js|json|png|jpe?g|webp|mp3)$/.test(f) && !["crear-config.js", "config.js", "package.json"].includes(f)) {
    fs.copyFileSync(f, path.join("_site", f));
  }
}
for (const f of fs.readdirSync("_site")) if (f.endsWith(".html")) arreglarHuellas(path.join("_site", f));
fs.writeFileSync(path.join("_site", "config.js"),
  `function _q(a){return a.map((c,i)=>String.fromCharCode(c^((${semilla}+i*31)&255))).join("")}` +
  `const SUPABASE_URL=_q(${ocultar(process.env.SUPABASE_URL)}),` +
  `SUPABASE_KEY=_q(${ocultar(process.env.SUPABASE_KEY)}),` +
  `VAPID_KEY=_q(${ocultar(process.env.VAPID_PUBLIC)}),` +
  `APP_VERSION=${JSON.stringify(version)};`);
// actualizar.js compara esto con APP_VERSION para saber si hay versión nueva.
fs.writeFileSync(path.join("_site", "version.json"), JSON.stringify({ v: version }));
console.log("Web lista en _site");
