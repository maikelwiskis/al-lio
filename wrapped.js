// Wrapped de Al lío: resumen del año en 5 escenas, como unas stories.
// Con ?demo (o abierto como archivo suelto, sin claves) usa datos inventados.
(() => {
  const YEAR = 2026;
  const H6 = 216e5; // el día de Al lío empieza a las 6:00, igual que en la app
  const TIPOS = ["cubata", "cerveza", "vino", "otro"];
  const VARS = { cubata: ["normal", "suave"], cerveza: ["cana", "pinta"], vino: ["copa"], otro: ["chupito", "otra", "sin"] };
  const PTS = { "cubata.normal": 4, "cubata.suave": 2, "cerveza.cana": 2, "cerveza.pinta": 3, "vino.copa": 1, "otro.chupito": 2, "otro.otra": 1, "otro.sin": 0 };
  const FAV = {
    cerveza: ["🍺", "La cerveza"], cubata: ["🍹", "El cubata"], vino: ["🍷", "El vino"],
    "otro.chupito": ["🥃", "Los chupitos"], "otro.otra": ["🥂", "Sidras, vermuts y demás"], "otro.sin": ["🧃", "Lo sin alcohol"],
  };
  const FOTOS = ["wrapped-foto.jpg", "wrapped-foto.jpeg", "wrapped-foto.png", "wrapped-foto.webp"];

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const app = $("#app");
  const num = n => n.toLocaleString("es-ES");
  const pts = n => (Math.round(2 * n) / 2).toLocaleString("es-ES");
  const rnd = (a, b) => a + Math.random() * (b - a);
  const params = new URLSearchParams(location.search);
  const sinClaves = typeof SUPABASE_URL === "undefined";
  // Sorpresa: hasta el 31 de diciembre a las 22:30 (hora peninsular) esta página no existe para nadie.
  // Solo se puede ver antes con la clave de prueba (?prueba=...), que es la que llevan los avisos de prueba.
  const ABRE = Date.parse(YEAR + "-12-31T21:30:00Z");
  const CLAVE = "uqQVlvIHh6te";
  const local = location.protocol === "file:" || sinClaves;
  if (!local && Date.now() < ABRE && params.get("prueba") !== CLAVE) { location.replace("./"); return; }
  const DEMO = params.has("demo") || local;
  document.title = "Tu wrapped · Al lío";
  document.querySelector("#msgT").textContent = "Preparando tu wrapped…";
  document.querySelector("#msg").hidden = false;

  // ---------- Tamaño: todo va en unidades --u (1% del ancho útil) ----------
  function medir() {
    const r = app.getBoundingClientRect();
    app.style.setProperty("--u", Math.min(r.width, r.height * 0.56) / 100 + "px");
  }
  addEventListener("resize", medir);
  medir();

  // ---------- Datos ----------
  function demo() {
    const mayor = params.get("demo") === "mayor";
    const gente = [["Javi", 1240, 402], ["Lucía", 1105, 371], ["Tú", 980, 312], ["Dani", 760.5, 255], ["Marta", 540, 198], ["Sergio", 215, 84]];
    if (mayor) { gente[2][1] = 1310; gente[2][2] = 431; }
    const yo = gente[2];
    return {
      total: yo[2], top: mayor,
      fav: { emoji: "🍺", nombre: "La cerveza", n: Math.round(yo[2] * 0.6) },
      ranking: gente.map(g => ({ nombre: g[0], pts: g[1], yo: g === yo })).sort((a, b) => b.pts - a.pts),
    };
  }

  async function cargar() {
    if (!window.supabase) throw new Error("red");
    const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    const { data: { session } } = await sb.auth.getSession();
    if (!session) { const e = new Error("login"); e.login = true; throw e; }
    const yo = session.user.id;
    const desde = new Date(YEAR, 0, 1, 6).toISOString(), hasta = new Date(YEAR + 1, 0, 1, 6).toISOString();

    let filas = [];
    for (let i = 0; ; i += 1000) {
      const { data, error } = await sb.from("bebidas").select("id,user_id,quien,tipo,variante,cantidad,creado")
        .gte("creado", desde).lt("creado", hasta).order("creado").order("id").range(i, i + 999);
      if (error) throw error;
      filas = filas.concat(data || []);
      if (!data || data.length < 1000) break;
    }
    const [p, l, m] = await Promise.all([
      sb.from("perfiles").select("id,mote"), sb.from("ligas").select("*"), sb.from("miembros").select("liga_id,user_id"),
    ]);
    const motes = new Map((p.data || []).map(x => [x.id, x.mote]));
    const ligas = l.error || m.error ? [] : (l.data || []).sort((a, b) => (a.creada < b.creada ? -1 : 1));

    // Igual que la app en «todas las ligas»: cuentan tus compañeros de liga y tú.
    const dentro = new Set([yo]);
    if (ligas.length) for (const x of m.data || []) dentro.add(x.user_id);
    let reglasId = null;
    try { reglasId = localStorage.getItem("allio_reglas"); } catch (e) {}
    const liga = ligas.find(x => x.id === reglasId) || ligas[0] || null;
    const reglas = { ...PTS, ...((liga && liga.puntos) || {}) };

    const por = new Map();
    for (const f of filas) {
      if (!dentro.has(f.user_id)) continue;
      const tipo = TIPOS.includes(f.tipo) ? f.tipo : "otro";
      const variante = VARS[tipo].includes(f.variante) ? f.variante : VARS[tipo][0];
      const n = Math.max(1, Math.min(20, parseInt(f.cantidad) || 1));
      const k = tipo + "." + variante;
      let u = por.get(f.user_id);
      if (!u) por.set(f.user_id, (u = { id: f.user_id, nombre: f.quien, total: 0, pts: 0, t: {}, v: {} }));
      u.nombre = motes.get(f.user_id) || f.quien || u.nombre;
      u.total += n;
      u.pts += n * (reglas[k] ?? PTS[k] ?? 0);
      u.t[tipo] = (u.t[tipo] || 0) + n;
      u.v[k] = (u.v[k] || 0) + n;
    }
    const todos = [...por.values()];
    const mio = por.get(yo) || { total: 0, t: {}, v: {} };
    const max = Math.max(0, ...todos.map(u => u.total));

    let fav = null;
    const mejor = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0];
    if (mio.total) {
      let [clave, n] = mejor(mio.t);
      if (clave === "otro") [clave, n] = mejor(Object.fromEntries(Object.entries(mio.v).filter(([k]) => k.startsWith("otro."))));
      fav = { emoji: FAV[clave][0], nombre: FAV[clave][1], n };
    }
    return {
      total: mio.total, top: mio.total > 0 && mio.total >= max, fav,
      ranking: todos.filter(u => u.pts > 0).sort((a, b) => b.pts - a.pts).map(u => ({ nombre: u.nombre || "—", pts: u.pts, yo: u.id === yo })),
    };
  }

  // ---------- Montaje de las escenas ----------
  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  const SVGNS = "http://www.w3.org/2000/svg";
  function corazon(cls) {
    const s = document.createElementNS(SVGNS, "svg"), u = document.createElementNS(SVGNS, "use");
    s.setAttribute("class", cls); u.setAttribute("href", "#heart"); s.append(u);
    return s;
  }

  let D;        // datos
  let durs;     // duración de cada escena en ms (0 = espera al usuario)
  function montar() {
    $$(".y").forEach(e => (e.textContent = YEAR));
    $$(".y1").forEach(e => (e.textContent = YEAR + 1));
    $("#tag").hidden = !DEMO;

    // 1 · burbujas y salpicón del brindis
    const s1 = $(".s1");
    for (let i = 0; i < 16; i++) {
      const b = el("span", "bub"), t = rnd(1.5, 5);
      b.style.cssText = `left:${rnd(0, 100)}%;width:calc(var(--u)*${t});height:calc(var(--u)*${t});--dx:${rnd(-30, 30)}px;animation-duration:${rnd(5, 11)}s;animation-delay:${-rnd(0, 11)}s`;
      s1.prepend(b);
    }
    const clink = $("#clink");
    for (let i = 0; i < 12; i++) { const d = el("i"); d.style.cssText = `--a:${rnd(-80, 80)}deg;--d:${rnd(12, 30)}`; clink.append(d); }
    for (let i = 0; i < 7; i++) { const r = el("s"); r.style.setProperty("--a", -75 + i * 25 + "deg"); clink.append(r); }

    // 2 · tu número
    $("#unit").textContent = D.total === 1 ? "bebida" : "bebidas";
    $("#num").classList.toggle("long", String(D.total).length > 3);
    $("#stamp").textContent = D.top ? "Eres el mayor borracho" : "Menudo borracho";
    $("#stamp").classList.toggle("top", D.top);
    $("#crown").hidden = !D.top;

    // 3 · la caja
    const f = D.fav || { emoji: "💧", nombre: "El agua, por lo visto", n: 0 };
    $("#emo").textContent = f.emoji;
    $("#favname").textContent = f.nombre;
    const fc = $("#favcount");
    if (f.n) { fc.textContent = "Te has tomado "; fc.append(el("b", null, num(f.n))); }
    else fc.textContent = "Este año no has apuntado ni una";

    // 4 · top de puntos (como mucho 9 filas; si no entras, sales al final)
    const lista = $("#rank"), MAX = 9;
    let filas = D.ranking.map((r, i) => ({ ...r, pos: i + 1 }));
    if (filas.length > MAX) {
      const mia = filas.find(r => r.yo);
      filas = filas.slice(0, mia && mia.pos > MAX ? MAX - 1 : MAX);
      if (mia && mia.pos > MAX) filas.push({ gap: true }, mia);
    }
    const reales = filas.filter(r => !r.gap).length;
    lista.style.setProperty("--rh", `calc(var(--u)*${Math.min(11, 92 / Math.max(reales, 1)).toFixed(2)})`);
    const tope = D.ranking.length ? D.ranking[0].pts : 1;
    filas.forEach((r, i) => {
      // aparecen de abajo arriba, para dejar al primero para el final
      const dl = (1.5 + (filas.length - 1 - i) * 0.28).toFixed(2) + "s";
      if (r.gap) { const g = el("li", "gap", "···"); g.style.setProperty("--dl", dl); return lista.append(g); }
      const li = el("li", (r.yo ? "me " : "") + (r.pos <= 3 ? "m" : ""));
      li.style.setProperty("--dl", dl);
      const bar = el("i", "bar"); bar.style.setProperty("--w", Math.max(6, (r.pts / tope) * 100) + "%");
      const pt = el("span", "pt", pts(r.pts)); pt.append(el("small", null, "pts"));
      li.append(bar, el("span", "pos", ["🥇", "🥈", "🥉"][r.pos - 1] || r.pos), el("span", "nm", r.nombre), pt);
      lista.append(li);
    });
    if (!filas.length) lista.replaceWith(el("p", "vacio", "Este año nadie ha sumado puntos. Qué formales."));

    // 5 · corazones flotando y la foto (si aún no está subida, se queda el hueco)
    const s5 = $(".s5");
    for (let i = 0; i < 14; i++) {
      const h = corazon("fh"), t = rnd(3, 8);
      h.style.cssText = `left:${rnd(0, 95)}%;width:calc(var(--u)*${t});height:calc(var(--u)*${t});--dx:${rnd(-40, 40)}px;animation-duration:${rnd(6, 12)}s;animation-delay:${-rnd(0, 12)}s`;
      s5.prepend(h);
    }
    const img = $("#foto");
    let k = 0;
    img.onload = () => (img.hidden = false);
    img.onerror = () => { if (++k < FOTOS.length) img.src = FOTOS[k]; };
    img.src = FOTOS[0];

    durs = [6500, 7500, 0, 1500 + filas.length * 280 + 5000, 9000];
  }

  // ---------- Reproducción ----------
  const escenas = $$(".sc"), barras = $$(".bars b");
  let cur = -1, pasado = 0, antes = 0, roto = false, golpes = 0, cuenta = 0;
  const GOLPES = 5;

  function ir(i) {
    if (i < 0 || i >= escenas.length) return;
    cur = i; pasado = 0;
    escenas.forEach(s => s.classList.remove("on"));
    void app.offsetWidth; // reinicia las animaciones
    escenas[i].classList.add("on");
    barras.forEach((b, j) => (b.style.transform = `scaleX(${j < i ? 1 : 0})`));
    cancelAnimationFrame(cuenta);
    if (i === 1) contar();
    if (i === 2) prepararCaja();
  }

  function paso(t) {
    const dt = Math.min(100, t - antes); antes = t;
    const d = cur === 2 && !roto ? 0 : durs[cur];
    if (d && !document.hidden) {
      pasado += dt;
      barras[cur].style.transform = `scaleX(${Math.min(1, pasado / d)})`;
      if (pasado >= d && cur < escenas.length - 1) ir(cur + 1);
    }
    requestAnimationFrame(paso);
  }

  function contar() {
    const n = $("#num"), ini = performance.now() + 900, dur = 2000;
    n.textContent = "0";
    const f = t => {
      const x = Math.max(0, Math.min(1, (t - ini) / dur));
      n.textContent = num(Math.round(D.total * (1 - Math.pow(1 - x, 3))));
      if (x < 1) cuenta = requestAnimationFrame(f);
    };
    cuenta = requestAnimationFrame(f);
  }

  // ---------- La caja ----------
  function prepararCaja() {
    roto = false; golpes = 0;
    $(".s3").classList.remove("done");
    $("#box").classList.remove("broken", "hit");
    $$(".cracks path").forEach(p => p.classList.remove("on"));
    $("#s3t").textContent = "¿Qué hay en la caja?";
    $$(".conf,.chip").forEach(e => e.remove());
  }

  function golpe(x, y) {
    const box = $("#box"), arena = $("#arena"), r = arena.getBoundingClientRect();
    golpes++;
    try { navigator.vibrate && navigator.vibrate(golpes >= GOLPES ? [40, 40, 120] : 25); } catch (e) {}
    $$(".cracks path")[golpes - 1].classList.add("on");
    box.classList.remove("hit"); void box.offsetWidth; box.classList.add("hit");
    // astillas desde donde se toca (o desde el centro de la caja si se toca fuera)
    const dentro = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    const cx = dentro ? x - r.left : r.width / 2, cy = dentro ? y - r.top : r.height / 2;
    for (let i = 0; i < 7; i++) {
      const c = el("span", "chip");
      c.style.cssText = `left:${cx}px;top:${cy}px;--x:${rnd(-90, 90)}px;--y:${rnd(-110, 60)}px;--r:${rnd(-400, 400)}deg`;
      arena.append(c); setTimeout(() => c.remove(), 750);
    }
    if (golpes < GOLPES) return;
    roto = true; pasado = 0; durs[2] = 7000;
    setTimeout(() => {
      box.classList.add("broken");
      $(".s3").classList.add("done");
      $("#s3t").textContent = "Tu bebida favorita";
      const colores = ["#FFE066", "#FF6FB5", "#fff", "#7CF5D2", "#FFB347"];
      for (let i = 0; i < 36; i++) {
        const c = el("span", "conf"), a = rnd(0, Math.PI * 2), d = rnd(90, 260);
        c.style.cssText = `background:${colores[i % 5]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d + 60}px;--r:${rnd(-700, 700)}deg;animation-delay:${rnd(0, 0.15)}s`;
        $(".s3").append(c); setTimeout(() => c.remove(), 1900);
      }
    }, 180);
  }

  // ---------- Controles: tocar a la derecha avanza, a la izquierda vuelve ----------
  app.addEventListener("pointerup", e => {
    if (cur < 0 || e.target.closest("a,button")) return;
    if (cur === 2 && !roto) return golpe(e.clientX, e.clientY);
    const r = app.getBoundingClientRect();
    if (e.clientX - r.left < r.width * 0.3) ir(Math.max(0, cur - 1));
    else if (cur < escenas.length - 1) ir(cur + 1);
  });
  addEventListener("keydown", e => {
    if (cur < 0) return;
    if (e.key === "ArrowLeft") ir(Math.max(0, cur - 1));
    if (e.key === "ArrowRight" || e.key === " ") {
      if (cur === 2 && !roto) { const r = $("#arena").getBoundingClientRect(); golpe(r.left + r.width / 2, r.top + r.height / 2); }
      else if (cur < escenas.length - 1) ir(cur + 1);
    }
  });
  $("#again").onclick = () => ir(0);

  // ---------- Arranque ----------
  (async () => {
    try {
      D = DEMO ? demo() : await cargar();
    } catch (e) {
      console.error(e);
      $("#msgT").textContent = e && e.login ? "Entra en Al lío con tu cuenta y vuelve a abrir el wrapped." : "No se ha podido cargar tu wrapped. Revisa la conexión y prueba otra vez.";
      $("#msgA").hidden = false;
      return;
    }
    montar();
    medir();
    $("#msg").hidden = true;
    ir(0);
    antes = performance.now();
    requestAnimationFrame(paso);
  })();
})();
