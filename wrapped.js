// Wrapped de Al lío: resumen del año en 5 escenas, como unas stories, y un photocall al final.
// Con ?demo se puede elegir &mote=, &puesto=1..6, &fav=cerveza|cubata|vino|otro.chupito… y &tema=caja|cartas|futbol|estadio|feria
// Con ?demo (o abierto como archivo suelto, sin claves) usa datos inventados.
(() => {
  const YEAR = 2026;
  const H6 = 216e5; // el día de Al lío empieza a las 6:00, igual que en la app
  const TIPOS = ["cubata", "cerveza", "vino", "otro"];
  const VARS = { cubata: ["normal", "suave"], cerveza: ["cana", "pinta"], vino: ["copa"], otro: ["chupito", "otra", "sin"] };
  const PTS = { "cubata.normal": 4, "cubata.suave": 2, "cerveza.cana": 2, "cerveza.pinta": 3, "vino.copa": 1, "otro.chupito": 2, "otro.otra": 1, "otro.sin": 0 };
  // emoji, nombre largo, nombre corto y cómo se dice en «nadie ha bebido más ... que tú»
  const FAV = {
    cerveza: ["🍺", "La cerveza", "Cerveza", "cerveza"], cubata: ["🍹", "El cubata", "Cubata", "cubatas"], vino: ["🍷", "El vino", "Vino", "vino"],
    "otro.chupito": ["🥃", "Los chupitos", "Chupito", "chupitos"], "otro.otra": ["🥂", "Sidras, vermuts y demás", "Vermut y cía", "sidras y vermuts"],
    "otro.sin": ["🧃", "Lo sin alcohol", "Sin alcohol", "cosas sin alcohol"],
  };
  // La escena de la bebida favorita cambia según quién la abra (por su mote, sin tildes ni espacios):
  // sobre de cartas, sobre de fútbol, puertas del estadio o puerta de la feria. El resto rompe la caja.
  const TEMAS = [[/^calvo|^pablop/, "cartas"], [/^panzon/, "futbol"], [/^marcos?/, "estadio"], [/^javi/, "feria"]];
  const TEXTOS = {
    caja: ["¿Qué hay en la caja?", "Toca la pantalla para romperla"],
    cartas: ["Te ha tocado un sobre...", "Toca para abrirlo"],
    futbol: ["Un sobre de oro para ti...", "Toca para abrirlo"],
    estadio: ["Las puertas del Nuevo Colombino...", "Toca para abrirlas"],
    feria: ["La Puerta de Hierros de la Feria...", "Toca para abrirla"],
  };
  // Tu tipo de borracho: medalla (una de MED, dibujada a mano), título y frase.
  // Quien no esté en la lista recibe una dorada con el emoji de su bebida favorita.
  const MEDALLAS = [
    [/^pablop/, "fantasma", "La jiña de la curva", "El que no ha subio ni la mitad de lo que ha bebido"],
    [/^calvo/, "buho", "El búho de los cubatas", "Un etiliómetro tiembla al verte"],
    [/^marcos?/, "vino", "El sumiller de Fertiberia", "80 metros de torre y el cabrón solo sube a beber"],
    [/^javi/, "coco", "El etarra del malibú", "No le gusta la cerveza pero casi bebe más que Pablo"],
    [/^panzon/, "cerveza", "El gambrinus de Badajoz", "El Extretapas ha cerrado porque se hincó el barril entero de cerveza"],
  ];
  const MED_FAV = {
    cerveza: ["🍺", "Leyenda de terraza", "Tu segunda casa tiene toldo y sillas de aluminio"],
    cubata: ["🍹", "Criatura de la madrugada", "Hasta que no encienden las luces no te vas"],
    vino: ["🍷", "Paladar de bodega", "Dices que notas la madera. No notas nada."],
    "otro.chupito": ["🥃", "La última ronda eterna", "«El último y nos vamos», siete veces por noche"],
    "otro.otra": ["🥂", "Vermut de domingo", "Lo tuyo empieza a la una y acaba cuando acaba"],
    "otro.sin": ["🧃", "Chófer oficial del grupo", "Alguien tenía que acordarse de todo"],
    "": ["💧", "Agente infiltrado del agua", "No sabemos muy bien qué haces aquí"],
  };
  // Cada medalla tiene su forma (chapa de botellín, luna, señal de curva, engranaje, explosión), su cinta y su dibujo.
  // Van en un lienzo de 200×240 con el centro de la medalla en (100,142).
  const pico = (n, r1, r2) => { let d = ""; for (let i = 0; i < n * 2; i++) { const a = (Math.PI * i) / n - Math.PI / 2, r = i % 2 ? r2 : r1; d += (i ? "L" : "M") + (100 + r * Math.cos(a)).toFixed(1) + " " + (142 + r * Math.sin(a)).toFixed(1); } return d + "Z"; };
  const rueda = (n, r1, r2) => { let d = ""; const s = (Math.PI * 2) / n; for (let i = 0; i < n; i++) [[r1, -0.2], [r1, 0.2], [r2, 0.32], [r2, 0.68]].forEach(([r, f], k) => { const a = (i + f) * s - Math.PI / 2; d += (i || k ? "L" : "M") + (100 + r * Math.cos(a)).toFixed(1) + " " + (142 + r * Math.sin(a)).toFixed(1); }); return d + "Z"; };
  const MED = {
    oro: { cinta: ["#C2185B", "#3D5AFE"], metal: ["#FFF3B0", "#F2C230", "#A97708"], fondo: ["#FFE98A", "#E0A615"], tinta: "#6B4A00", forma: pico(40, 78, 74), texto: "TIPO DE BORRACHO" },
    cerveza: { cinta: ["#D32F2F", "#F9A825"], metal: ["#FFF3B0", "#F2C230", "#A97708"], fondo: ["#8E2A1C", "#3F0D08"], tinta: "#5E3F00", forma: pico(21, 80, 72), texto: "GAMBRINUS DE BADAJOZ",
      // el barril entero, coronado como el rey Gambrinus, con la espuma rebosando y el grifo abierto
      dibujo: '<g transform="translate(96 150)"><g fill="none" stroke="#F2C230" stroke-width="2.4" stroke-linecap="round"><path d="M-44 26Q-52-6-36-30"/><path d="M-45 14l-8-4M-47 2l-8-2M-45-10l-7 0M-41-21l-6 3"/><path d="M-43 14l6-7M-45 2l5-7M-43-10l5-6"/></g><path d="M-27-24Q-38 8-27 40H27Q38 8 27-24Z" fill="#A9642C" stroke="#5E3413" stroke-width="2.5" stroke-linejoin="round"/><path d="M-13-24Q-18 8-13 40M0-24V40M13-24Q18 8 13 40" fill="none" stroke="#7A4520" stroke-width="1.8"/><path d="M-30.500-10Q0-4 30.500-10M-30.500 26Q0 32 30.500 26" fill="none" stroke="#3A3F47" stroke-width="5.5"/><path d="M-30.500-11.500Q0-5.500 30.500-11.500M-30.500 24.500Q0 30.500 30.500 24.500" fill="none" stroke="#8E98A4" stroke-width="1.4"/><g fill="#fff"><circle cx="-20" cy="-27" r="9"/><circle cx="-5" cy="-31" r="11"/><circle cx="11" cy="-29" r="10"/><circle cx="23" cy="-25" r="7"/><rect x="-28" y="-28" width="56" height="9" rx="4.5"/><rect x="-25" y="-24" width="7" height="19" rx="3.5"/><rect x="16" y="-24" width="6" height="12" rx="3"/><circle cx="-21.500" cy="1" r="3.2"/></g><path d="M-17-37-20-54-9.500-46 0-58 9.500-46 20-54 17-37Z" fill="#FFD23F" stroke="#A97708" stroke-width="1.8" stroke-linejoin="round"/><g fill="#D32F2F"><circle cx="-20" cy="-55" r="2.6"/><circle cx="0" cy="-59" r="2.8"/><circle cx="20" cy="-55" r="2.6"/></g><rect x="-17" y="-41" width="34" height="5" rx="2" fill="#F2C230" stroke="#A97708" stroke-width="1.2"/><path d="M28 8h13v7h-6v6h-7Z" fill="#C9CED9" stroke="#5F6875" stroke-width="1.5" stroke-linejoin="round"/><path d="M36 2v6" stroke="#D32F2F" stroke-width="4" stroke-linecap="round"/><path d="M38 23Q41 30 38 33Q35 30 38 23Z" fill="#F5A81C"/><path d="M33 36h12l-1.500 14h-9Z" fill="#F5A81C" stroke="#FFF6DC" stroke-width="2" stroke-linejoin="round"/><rect x="31.500" y="33" width="15" height="5" rx="2.500" fill="#fff"/></g>' },
    buho: { cinta: ["#1B2A6B", "#C9CED9"], metal: ["#FFFFFF", "#B9C1D1", "#6F7890"], fondo: ["#27418F", "#0A1233"], tinta: "#2B3350", forma: pico(60, 79, 77), texto: "BÚHO DE LOS CUBATAS",
      dibujo: '<g transform="translate(96 146)"><g fill="#FFE9A8"><circle cx="-36" cy="-30" r="1.6"/><circle cx="-42" cy="4" r="1.2"/><circle cx="12" cy="-46" r="1.4"/><circle cx="44" cy="-14" r="1.3"/><path d="M36-44a13 13 0 1 0 12 18a10 10 0 1 1-12-18Z"/></g><path d="M-33-18-30-42-16-27ZM17-18 14-42 0-27Z" fill="#6B4022"/><ellipse cx="-8" cy="8" rx="29" ry="35" fill="#7A4B2A"/><ellipse cx="-8" cy="19" rx="17" ry="21" fill="#E0BE93"/><path d="M-16 12l4 4 4-4M-8 12l4 4 4-4M-12 22l4 4 4-4M-16 32l4 4 4-4M-8 32l4 4 4-4" fill="none" stroke="#B98F62" stroke-width="1.6" stroke-linecap="round"/><circle cx="-20" cy="-8" r="12" fill="#fff"/><circle cx="4" cy="-8" r="12" fill="#fff"/><circle cx="-17" cy="-6" r="5.2" fill="#1b1b1b"/><circle cx="1" cy="-5" r="5.2" fill="#1b1b1b"/><path d="M-32-8a12 12 0 0 1 24 0Z" fill="#5C3620"/><path d="M-8-10a12 12 0 0 1 23-3Z" fill="#5C3620"/><path d="M-12 1-8 10-4 1Z" fill="#F5A623"/><path d="M-18 42v5M-12 42v5M-4 42v5M2 42v5" stroke="#F5A623" stroke-width="2.4" stroke-linecap="round"/><path d="M24-6H46L43 30Q43 33 40 33H30Q27 33 27 30Z" fill="#DDF3FF" fill-opacity=".35" stroke="#EAF7FF" stroke-width="2"/><path d="M25.3 6H44.7L43 29Q43 31 41 31H29Q27 31 27 29Z" fill="#4A2412"/><rect x="29" y="9" width="6" height="6" rx="1" fill="#fff" opacity=".7" transform="rotate(12 32 12)"/><rect x="36" y="15" width="6" height="6" rx="1" fill="#fff" opacity=".55" transform="rotate(-14 39 18)"/><circle cx="46" cy="-6" r="6.5" fill="#FFE14D" stroke="#F2B600" stroke-width="1.5"/><path d="M33 28 38-18" stroke="#FF3B5C" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="19" cy="17" rx="8.5" ry="17" transform="rotate(-28 19 17)" fill="#5C3620"/></g>' },
    fantasma: { cinta: ["#1b1b1b", "#FFC400"], sinAro: true,
      forma: '<rect x="34" y="76" width="132" height="132" rx="15" transform="rotate(45 100 142)" fill="#FFC400" stroke="#1b1b1b" stroke-width="3"/><rect x="43.500" y="85.500" width="113" height="113" rx="9" transform="rotate(45 100 142)" fill="none" stroke="#1b1b1b" stroke-width="4"/>',
      dibujo: '<g transform="translate(100 142)"><path d="M-44 28Q-46-26-6-32V-45L22-26-6-7V-19Q-30-12-28 28Z" fill="#1b1b1b"/><path d="M-4 44V4a23 23 0 0 1 46 0V44l-7.700-7.500-7.600 7.500-7.700-7.500-7.700 7.500-7.600-7.500Z" fill="#fff" stroke="#1b1b1b" stroke-width="3.2" stroke-linejoin="round"/><ellipse cx="11" cy="2" rx="3.8" ry="5.4" fill="#1b1b1b"/><ellipse cx="27" cy="2" rx="3.8" ry="5.4" fill="#1b1b1b"/><ellipse cx="19" cy="16" rx="4.6" ry="5.6" fill="#1b1b1b"/><circle cx="4.500" cy="11" r="3" fill="#FF8FB6"/><circle cx="33.500" cy="11" r="3" fill="#FF8FB6"/><path d="M-5 24Q-16 22-16 11M-16 11l-4 3M-16 11l4 2" fill="none" stroke="#1b1b1b" stroke-width="7" stroke-linecap="round"/><path d="M-5 24Q-16 22-16 11" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><g fill="#7A4B2A" stroke="#1b1b1b" stroke-width="1.6"><ellipse cx="-36" cy="40" rx="11" ry="4.6"/><ellipse cx="-36" cy="34" rx="8" ry="4.2"/><ellipse cx="-36" cy="28.500" rx="5" ry="3.6"/></g></g>' },
    vino: { cinta: ["#5A1230", "#9AA3AD"], metal: ["#F2F5F9", "#AEB7C2", "#5F6875"], fondo: ["#F6E9CF", "#D9BF8F"], tinta: "#FFF6DC", banda: "#5A1230", forma: rueda(12, 82, 72), texto: "SUMILLER DE FERTIBERIA",
      dibujo: '<g transform="translate(50 91)"><g transform="rotate(-56 50 78)"><path d="M50 100V64" stroke="#8A5A2B" stroke-width="4.5" stroke-linecap="round"/><path d="M42.500 66H57.500V56Q57.500 47 50 45Q42.500 47 42.500 56Z" fill="#AEB7C2" stroke="#6E7783" stroke-width="1.2"/></g><g transform="rotate(56 50 78)"><path d="M50 100V52" stroke="#8A5A2B" stroke-width="4.5" stroke-linecap="round"/><path d="M31 61Q50 43 69 61" fill="none" stroke="#7B8591" stroke-width="5.5" stroke-linecap="round"/></g><path d="M41 30Q41 19 46.500 16.500V7H53.500V16.500Q59 19 59 30V58Q59 62 55 62H45Q41 62 41 58Z" fill="#5A1230"/><rect x="43.500" y="36" width="13" height="14" rx="1" fill="#F3E6C8"/><path d="M46 41h8M46 45h8" stroke="#5A1230" stroke-width="1"/><rect x="45.800" y="3.500" width="8.400" height="5" rx="1" fill="#C9A227"/><path d="M44.500 22V30" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" stroke-linecap="round"/></g>' },
    coco: { cinta: ["#009B48", "#D52B1E"], metal: ["#FFE98A", "#FF9F1C", "#D64510"], fondo: ["#D52B1E", "#D52B1E"], tinta: "#fff", banda: "#1b1b1b", forma: pico(16, 85, 72), texto: "ETARRA DEL MALIBÚ",
      // fondo de ikurriña y el coco-bomba con txapela
      dibujo: '<clipPath id="mdcococ"><circle cx="100" cy="142" r="55"/></clipPath><g clip-path="url(#mdcococ)"><path d="M40 82 160 202M160 82 40 202" stroke="#009B48" stroke-width="13"/><path d="M100 80V204M38 142H162" stroke="#fff" stroke-width="13"/></g><g transform="translate(51 88)"><path d="M63 35Q72 20 85 24" fill="none" stroke="#2B2B2B" stroke-width="3.6" stroke-linecap="round"/><path d="M85 24 88 14 91 21 99 18 94 25 100 31 92 30 90 38 87 31 79 33Z" fill="#FFE14D" stroke="#FF3D00" stroke-width="1.6" stroke-linejoin="round"/><circle cx="49" cy="63" r="30" fill="#6B3F1D" stroke="#2A1608" stroke-width="2"/><path d="M24 58Q25 74 33 84M70 86Q77 78 78 66M40 91Q50 94 60 91" fill="none" stroke="#8A5A2B" stroke-width="2.2" stroke-linecap="round"/><circle cx="40" cy="60" r="4.6" fill="#2A1608"/><circle cx="58" cy="60" r="4.6" fill="#2A1608"/><circle cx="49" cy="73" r="4.6" fill="#2A1608"/><path d="M15 44Q20 24 50 25Q80 26 83 42Q66 52 45 50Q25 49 15 44Z" fill="#161616" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><path d="M50 25V19" stroke="#161616" stroke-width="3.2" stroke-linecap="round"/><path d="M24 40Q40 33 62 34" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="2.6" stroke-linecap="round"/></g>' },
  };
  function medallaSVG(k) {
    const m = MED[k] || { ...MED.oro, dibujo: `<text x="100" y="164" text-anchor="middle" font-size="62">${k}</text>` }, id = "md" + (MED[k] ? k : "x");
    const letra = `font-family="Inter,Arial,Helvetica,sans-serif" font-weight="900" fill="${m.tinta}" text-anchor="middle"`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" width="400" height="480"><defs><linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${(m.metal || [])[0]}"/><stop offset=".5" stop-color="${(m.metal || [])[1]}"/><stop offset="1" stop-color="${(m.metal || [])[2]}"/></linearGradient><radialGradient id="${id}b" cx=".4" cy=".32" r=".85"><stop offset="0" stop-color="${(m.fondo || [])[0]}"/><stop offset="1" stop-color="${(m.fondo || [])[1]}"/></radialGradient><path id="${id}t" d="M${m.banda ? "40.200 142a59.800 59.800" : "38 142a62 62"} 0 0 1 ${m.banda ? 119.6 : 124} 0"/><path id="${id}u" d="M31.500 142a68.500 68.500 0 0 0 137 0"/></defs>
<path d="M56 0H97L121 78H84Z" fill="${m.cinta[0]}"/><path d="M144 0H103L79 78H116Z" fill="${m.cinta[1]}"/><path d="M84 78 100 53 116 78Z" fill="#000" fill-opacity=".28"/>
${m.sinAro ? m.forma : `<path d="${m.forma}" fill="url(#${id}a)" stroke="${m.metal[2]}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="100" cy="142" r="56" fill="url(#${id}b)" stroke="${m.metal[0]}" stroke-width="2.2"/><circle cx="100" cy="142" r="56" fill="none" stroke="${m.metal[2]}" stroke-width=".8"/>`}
${m.dibujo}
${m.banda ? `<circle cx="100" cy="142" r="63.300" fill="none" stroke="${m.banda}" stroke-width="13.400"/><circle cx="100" cy="142" r="56.600" fill="none" stroke="${m.metal[0]}" stroke-width="1.2"/>` : ""}
${m.texto ? `<text ${letra} font-size="${m.banda ? 10 : 9.3}" letter-spacing="${m.banda ? 1 : 0.7}"><textPath href="#${id}t" startOffset="50%">${m.texto}</textPath></text><text ${letra} font-size="8" letter-spacing="1.4"><textPath href="#${id}u" startOffset="50%">AL LÍO · ${YEAR}</textPath></text>` : ""}
${m.sinAro ? "" : '<path d="M52 118a52 52 0 0 1 60-26" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="5" stroke-linecap="round"/>'}</svg>`;
  }
  const NFOTOS = 10, PASO = 560; // pase de fotos: cuántas como mucho y cuánto dura cada una (ms)
  // Photocall: lo que se puede estar bebiendo y el apodo de cada uno (según su mote, sin tildes ni espacios).
  const BEBS = [["cubata", "normal", "🍹", "Cubata"], ["cerveza", "cana", "🍺", "Cerveza"], ["vino", "copa", "🍷", "Vino"], ["otro", "chupito", "🥃", "Chupito"], ["otro", "otra", "🥂", "Otra cosa"], ["otro", "sin", "🧃", "Sin alcohol"]];
  const APODOS = [
    [/^panzon/, "El borracho + judío"],
    [/^calvo/, "La primera bola de billar que bebe alcohol"],
    [/^marcos?/, "La cirrosis hecha persona, hígado destroyed"],
    [/^pablop/, "Nadie sabe a qué se refiere la P de su nombre"],
    [/^javi/, "El del medio de Los Chichos pero metrosexual"],
  ];
  const FOTOS = ["wrapped-foto.jpg", "wrapped-foto.jpeg", "wrapped-foto.png", "wrapped-foto.webp"];

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const app = $("#app");
  const num = n => n.toLocaleString("es-ES");
  const pts = n => (Math.round(2 * n) / 2).toLocaleString("es-ES");
  const rnd = (a, b) => a + Math.random() * (b - a);
  const limpio = s => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
  const fecha = d => new Date(d.getTime() - H6).toLocaleDateString("es-ES", { day: "numeric", month: "long" }); // «14 de agosto»
  const puntos = n => pts(n) + (n === 1 ? " punto" : " puntos");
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

  // ---------- Medallero: las mismas medallas que la app ----------
  // La lista está copiada de MEDS, en index.html: si allí cambia una medalla, hay que cambiarla también aquí.
  // clave, emoji, nivel (1 bronce, 2 plata, 3 oro, 4 diamante, 5 leyenda), nombre, dato que mira y cuánto hace falta
  const MEDS = [
    ["b1","🍼",1,"La primera del año","beb",1], ["b25","🥂",1,"Calentando","beb",25], ["b100","💯",2,"El centenario","beb",100],
    ["b200","🥴",3,"Doble centenario","beb",200], ["b350","🛢️",4,"El barril humano","beb",350], ["b500","🤵",4,"El favorito del bar","beb",500],
    ["b1000","👑",5,"Leyenda del Al lío","beb",1000], ["p100","⭐",1,"Cien puntetes","pts",100], ["p250","🌟",2,"Sumando fuerte","pts",250],
    ["p500","💪",3,"Vas con todo, ¿eh?","pts",500], ["p1000","⚠️",4,"Acho, ten cuidao","pts",1000], ["p2500","🏆",5,"El hígado de oro","pts",2500],
    ["r3","🎉",1,"Un buen finde","racha",3], ["r7","📅",2,"Semana grande","racha",7], ["r15","🥵",4,"Quincena salvaje","racha",15],
    ["r30","🫠",5,"Mes sin tregua","racha",30], ["n10","🌙",1,"Noctámbulo","noches",10], ["n25","🦉",2,"Rapaz nocturna","noches",25],
    ["n50","🐒",3,"Mono nocturno","noches",50], ["n100","🧛",5,"El señor de la noche","noches",100], ["t5","🖐️",1,"La manita","top",5],
    ["t10","✌️",2,"Doble dígito","top",10], ["t15","🤕",3,"Cuidado con la resaca mañana","top",15], ["t20","⚰️",4,"De esta no te levantas","top",20],
    ["t40","💊",5,"Ni el espidifen te salva","top",40], ["ce75","🌾",2,"Aprendiz de cervecero","cer",75], ["ce150","🍺",3,"Cervecero","cer",150], ["ce400","🍻",4,"Maestro cervecero","cer",400],
    ["cu60","🧊",2,"Aprendiz de cubatero","cub",60], ["cu150","🍹",3,"Cubatero","cub",150], ["cu300","🍸",4,"Rey del cubata","cub",300], ["vi75","🍾",2,"Aprendiz de sumiller","vin",75], ["vi150","🍷",3,"Sumiller","vin",150],
    ["vi400","svg:barrica",4,"Barrica de roble","vin",400], ["ch80","🍶",2,"Aprendiz de chupitero","chu",80], ["ch250","🥃",3,"Chupitero","chu",250], ["ch400","😈",4,"El vicioso","chu",400],
    ["sin1","🧃",1,"Conductor responsable","sin",1], ["l15","🧭",2,"Explorador","lug",15], ["l50","🗺️",3,"Trotamundos","lug",50],
    ["k25","❤️",1,"Querido","likes",25], ["k100","😍",3,"Influencer","likes",100], ["pu100","🚬",2,"Chimenea","puro",100],
    ["combo","🎰",3,"Póker","combo",1], ["buho","🦉",2,"Búho","buho",1], ["man","☀️",1,"A los buenos días","man",1],
    ["uvas","🍇",3,"Campanadas","uvas",1], ["pota1","🤮",1,"Pobrecino","pota",1], ["pota10","🚽",2,"No lo tomes por costumbre","pota",10],
    ["pota25","🪣",3,"Tienes que controlar más macho","pota",25],
    // Falta «La liga de los borrachos» (liga1000, 1000 puntos entre todos): aquí solo se cargan tus bebidas, no las de la liga.
  ];
  const MED_SVG = { barrica: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><path d=\"M17 5h30c7 15 7 39 0 54H17c-7-15-7-39 0-54z\" fill=\"#b9793a\" stroke=\"#5a3210\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/><path d=\"M25 6c-3 16-3 36 0 52M39 6c3 16 3 36 0 52M32 6v52\" fill=\"none\" stroke=\"#8a5523\" stroke-width=\"1.6\"/><path d=\"M14.600 14h34.800M12.700 23h38.600M12.700 41h38.600M14.600 50h34.800\" stroke=\"#4a4f57\" stroke-width=\"4\" stroke-linecap=\"round\"/><circle cx=\"32\" cy=\"30\" r=\"3.200\" fill=\"#4a2608\"/><path d=\"M32 32.500c2 2.800 2.800 4 2.800 5.300a2.800 2.800 0 0 1-5.600 0c0-1.300.8-2.500 2.800-5.300z\" fill=\"#b0123f\"/></svg>" };
  // Los puntos de las medallas se cuentan siempre con la tabla de la liga «La cabaña» (igual que medRules() en index.html).
  // MED_PTS es una copia por si quien mira no ve esa liga.
  const MED_LIGA = "4ef67c8a-40f6-4961-b301-c3307614a9c5";
  const MED_PTS = { "cubata.normal": 2.5, "cubata.suave": 1.5, "cerveza.cana": 1, "cerveza.pinta": 1.5, "vino.copa": 1, "otro.chupito": 1, "otro.otra": 0.5, "otro.sin": 0 };
  // Igual que medSt() en la app: con tus bebidas del año saca los datos que miran las medallas.
  function medStats(filas, likes, puros, reglas) {
    reglas = { ...PTS, ...(reglas || MED_PTS) };
    const st = { beb: 0, pts: 0, cub: 0, cer: 0, vin: 0, chu: 0, sin: 0, pota: 0, buho: 0, man: 0, uvas: 0, likes, top: 0, combo: 0, racha: 0, puro: puros };
    const dias = new Map(), sitios = new Set();
    for (const f of filas) {
      const tipo = TIPOS.includes(f.tipo) ? f.tipo : "otro", variante = VARS[tipo].includes(f.variante) ? f.variante : VARS[tipo][0];
      const n = Math.max(1, Math.min(20, parseInt(f.cantidad) || 1)), ts = new Date(f.creado).getTime(), d = new Date(ts), h = d.getHours();
      st.beb += n;
      st.pts += f.sin_puntos ? 0 : n * (reglas[tipo + "." + variante] || 0);
      if (tipo === "cubata") st.cub += n;
      if (tipo === "cerveza") st.cer += n;
      if (tipo === "vino") st.vin += n;
      if (tipo === "otro" && variante === "chupito") st.chu += n;
      if (tipo === "otro" && variante === "sin") st.sin += n;
      if (h >= 4 && h < 6) st.buho = 1;
      if (h >= 7 && h < 10) st.man = 1;
      if (!d.getMonth() && d.getDate() === 1 && h < 6) st.uvas = 1;
      if (f.lugar) sitios.add(String(f.lugar).trim().toLowerCase());
      const t = new Date(ts - H6), dia = Math.round(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5);
      if (!dias.has(dia)) dias.set(dia, { n: 0, t: new Set(), p: 0 });
      const reg = dias.get(dia);
      reg.n += n; reg.t.add(tipo);
      if (f.sin_puntos) reg.p = 1;
    }
    st.noches = dias.size; st.lug = sitios.size;
    let seguidos = 0, previo = null;
    for (const dia of [...dias.keys()].sort((p, q) => p - q)) {
      const reg = dias.get(dia);
      if (reg.n > st.top) st.top = reg.n;
      if (reg.t.size === 4) st.combo = 1;
      st.pota += reg.p;
      seguidos = previo !== null && dia === previo + 1 ? seguidos + 1 : 1;
      if (seguidos > st.racha) st.racha = seguidos;
      previo = dia;
    }
    return st;
  }
  const medGanadas = st => MEDS.filter(x => st[x[4]] >= x[5]);
  // Tus medallas del año. Si algo falla al pedir los datos, el wrapped sigue sin medallero (o con menos medallas).
  async function misMedallas(sb, yo, mote, reglas) {
    try {
      const a = new Date(YEAR, 0, 1).toISOString(), b = new Date(YEAR + 1, 0, 1).toISOString();
      let filas = [];
      for (let i = 0; ; i += 1000) {
        const q = sb.from("bebidas").select("*").gte("creado", a).lt("creado", b);
        const { data, error } = await (mote ? q.eq("quien", mote) : q.eq("user_id", yo)).order("creado").order("id").range(i, i + 999);
        if (error) throw error;
        filas = filas.concat(data || []);
        if (!data || data.length < 1000) break;
      }
      const cuenta = async q => { try { const { count, error } = await q; return error ? 0 : count || 0; } catch (e) { return 0; } };
      const ids = filas.map(f => f.id), trozos = [];
      for (let i = 0; i < ids.length; i += 100) trozos.push(ids.slice(i, i + 100));
      const [puros, ...likes] = await Promise.all([
        cuenta(sb.from("puritos").select("id", { count: "exact", head: true }).eq("user_id", yo).gte("creado", a).lt("creado", b)),
        ...trozos.map(t => cuenta(sb.from("likes").select("bebida_id", { count: "exact", head: true }).in("bebida_id", t))),
      ]);
      return medGanadas(medStats(filas, likes.reduce((x, y) => x + y, 0), puros, reglas));
    } catch (e) { console.error(e); return []; }
  }

  // ---------- Datos ----------
  // Con la lista de gente (bebidas y puntos de cada uno) saca todo lo que enseña el wrapped de «yo».
  const porCat = u => Object.fromEntries(Object.keys(FAV).map(k => [k, (k.includes(".") ? u.v[k] : u.t[k]) || 0]));
  function calcular(todos, yo, x) {
    const mio = todos.find(u => u.id === yo) || { total: 0, pts: 0, t: {}, v: {} };
    const gente = todos.filter(u => u.total > 0);
    const pos = 1 + gente.filter(u => u.total > mio.total).length;
    const mc = porCat(mio);
    const mejor = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0];
    let fav = null, podio = [], titulo = "";
    if (mio.total) {
      let [clave, n] = mejor(mio.t);
      if (clave === "otro") [clave, n] = mejor(Object.fromEntries(Object.entries(mio.v).filter(([k]) => k.startsWith("otro."))));
      fav = { clave, emoji: FAV[clave][0], nombre: FAV[clave][1], corto: FAV[clave][2], n };
      const resto = Object.entries(mc).filter(([k, c]) => c > 0 && k !== clave).sort((a, b) => b[1] - a[1]);
      podio = resto.slice(0, 2).map(([k, c]) => ({ emoji: FAV[k][0], nombre: FAV[k][2], n: c }));
      // ¿en qué manda en el grupo? primero se mira su favorita y luego el resto, de más a menos
      const lider = k => gente.map(u => ({ u, n: porCat(u)[k] })).sort((a, b) => b.n - a.n)[0];
      const suya = [clave, ...resto.map(r => r[0])].find(k => lider(k).n <= mc[k]);
      if (gente.length > 1 && suya) titulo = (suya === clave ? "👑 Nadie ha bebido más " : "👑 Y nadie ha bebido más ") + FAV[suya][3] + " que tú";
      else if (gente.length > 1) { const l = lider(clave); titulo = (l.u.nombre || "Alguien") + " te gana en esto: " + num(l.n); }
    }
    return {
      total: mio.total, pos, n: gente.length, top: mio.total > 0 && pos === 1, fav, podio, titulo,
      grupo: todos.reduce((s, u) => s + u.total, 0), cada: mio.total ? x.horas / mio.total : 0,
      mote: x.mote, ptsCubata: x.ptsCubata || 4, fotos: x.fotos || [], meds: x.meds || [],
      ranking: todos.filter(u => u.pts > 0).sort((a, b) => b.pts - a.pts).map(u => ({ nombre: u.nombre || "—", pts: u.pts, yo: u.id === yo })),
    };
  }

  function demo() {
    const puesto = Math.max(1, Math.min(6, parseInt(params.get("puesto")) || 3));
    const claves = Object.keys(FAV), fk = claves.includes(params.get("fav")) ? params.get("fav") : "cerveza";
    const mote = params.get("mote") || "Panzón";
    const base = [["Lucía", 402], ["Dani", 371], ["Marta", 312], ["Sergio", 255], ["Nuria", 198], ["Íker", 84]];
    const todos = base.map(([nombre, total], i) => {
      const yo = i === puesto - 1, u = { id: yo ? "yo" : "u" + i, nombre: yo ? mote : nombre, total: 0, pts: 0, t: {}, v: {} };
      const k0 = yo ? fk : claves[(i + 1) % 4], r = claves.filter(k => k !== k0);
      [[k0, 0.58], [r[0], 0.24], [r[1], 0.12], [r[2], 0.06]].forEach(([k, p]) => {
        const n = Math.round(total * p), tipo = k.split(".")[0], kk = k.includes(".") ? k : tipo + "." + VARS[tipo][0];
        u.total += n; u.pts += n * PTS[kk]; u.t[tipo] = (u.t[tipo] || 0) + n; u.v[kk] = (u.v[kk] || 0) + n;
      });
      return u;
    });
    // fotos inventadas para el pase
    const fotos = [];
    for (let i = 0; i < NFOTOS; i++) {
      const c = document.createElement("canvas"), g = c.getContext("2d"), h = (i * 47) % 360;
      c.width = c.height = 480;
      const gr = g.createLinearGradient(0, 0, 480, 480);
      gr.addColorStop(0, `hsl(${h} 75% 58%)`); gr.addColorStop(1, `hsl(${(h + 70) % 360} 75% 32%)`);
      g.fillStyle = gr; g.fillRect(0, 0, 480, 480);
      g.textAlign = "center"; g.font = "190px serif"; g.fillText(["🍻", "🍹", "🎉", "🍷", "🥳", "🍺", "🥃", "💃", "🥂", "🕺"][i % 10], 240, 290);
      g.font = "800 34px Inter,system-ui,sans-serif"; g.fillStyle = "#fff"; g.fillText("Foto de prueba " + (i + 1), 240, 420);
      fotos.push({ u: c.toDataURL("image/jpeg", 0.7), fecha: fecha(new Date(YEAR, Math.floor((i * 12) / NFOTOS), 3 + ((i * 7) % 25), 23)) });
    }
    // medallas inventadas, a partir de las bebidas de mentira
    const yo = todos[puesto - 1], c = k => yo.v[k] || 0;
    const meds = medGanadas({ beb: yo.total, pts: yo.pts, cub: yo.t.cubata || 0, cer: yo.t.cerveza || 0, vin: yo.t.vino || 0, chu: c("otro.chupito"), sin: c("otro.sin"),
      pota: 1, buho: 1, man: 0, uvas: 1, likes: 40, top: 12, combo: 1, racha: 8, puro: 0, noches: Math.round(yo.total / 6), lug: 18 });
    return calcular(todos, "yo", { mote, fotos, horas: 8300, ptsCubata: 4, meds: params.has("sinmedallas") ? [] : meds });
  }

  async function cargar() {
    if (!window.supabase) throw new Error("red");
    const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    const { data: { session } } = await sb.auth.getSession();
    if (!session) { const e = new Error("login"); e.login = true; throw e; }
    const yo = session.user.id;
    SB = sb; YO = yo;
    const cancion = buscarCancion(sb, yo); // se busca a la vez que los datos
    const desde = new Date(YEAR, 0, 1, 6).toISOString(), hasta = new Date(YEAR + 1, 0, 1, 6).toISOString();

    let filas = [], cols = "id,user_id,quien,tipo,variante,cantidad,creado,foto_url,sin_puntos";
    for (let i = 0; ; i += 1000) {
      const { data, error } = await sb.from("bebidas").select(cols)
        .gte("creado", desde).lt("creado", hasta).order("creado").order("id").range(i, i + 999);
      // Si la columna de «he potado» aún no existe en Supabase, se sigue sin ella.
      if (error && !i && cols.endsWith(",sin_puntos")) { cols = cols.slice(0, -11); i -= 1000; continue; }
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
    const miMote = motes.get(yo) || (session.user.user_metadata && session.user.user_metadata.mote) || "";
    const meds = misMedallas(sb, yo, miMote, (ligas.find(x => x.id === MED_LIGA) || {}).puntos); // se piden a la vez que lo demás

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
      u.pts += f.sin_puntos ? 0 : n * (reglas[k] ?? PTS[k] ?? 0);
      u.t[tipo] = (u.t[tipo] || 0) + n;
      u.v[k] = (u.v[k] || 0) + n;
    }
    MUSICA = await cancion;
    const ini = new Date(YEAR, 0, 1, 6).getTime(), fin = Math.min(Date.now(), new Date(YEAR + 1, 0, 1, 6).getTime());
    return calcular([...por.values()], yo, {
      mote: miMote, meds: await meds,
      ptsCubata: reglas["cubata.normal"], horas: Math.max(1, (fin - ini) / 36e5),
      fotos: await misFotos(sb, filas.filter(f => f.user_id === yo && f.foto_url)),
    });
  }

  // Tus fotos del año para el pase rápido: como mucho NFOTOS, repartidas por todo el año.
  // Son privadas: se abren con enlaces firmados, igual que en la app.
  async function misFotos(sb, filas) {
    try {
      const ruta = u => { const i = u.indexOf("/storage/v1/object/public/fotos/"); return i < 0 ? null : decodeURIComponent(u.slice(i + 32).split("?")[0]); };
      let con = filas.map(f => ({ r: ruta(f.foto_url), fecha: fecha(new Date(f.creado)) })).filter(f => f.r && !/\.(mp4|mov|webm)$/i.test(f.r));
      if (con.length > NFOTOS) con = Array.from({ length: NFOTOS }, (_, i) => con[Math.round((i * (con.length - 1)) / (NFOTOS - 1))]);
      if (!con.length) return [];
      const { data } = await sb.storage.from("fotos").createSignedUrls(con.map(f => f.r), 6 * 3600);
      const url = new Map((data || []).filter(d => d && d.signedUrl).map(d => [d.path, d.signedUrl]));
      return con.filter(f => url.has(f.r)).map(f => ({ u: url.get(f.r), fecha: f.fecha }));
    } catch (e) { return []; }
  }

  // ---------- Música: la canción de cada uno, que suena durante todo el wrapped ----------
  // Están en Supabase, en el almacén privado «canciones»: «<id de usuario>.mp3» y, para quien no tenga, «todos.mp3».
  // Cada uno solo puede abrir la suya (y la de todos), con un enlace firmado que caduca.
  // En local (sin claves) se puede probar con ?demo&cancion=archivo.mp3
  // Segundo en el que empieza la canción de cada uno (por mote, sin tildes ni espacios). El resto, desde el principio.
  // Solo vale para su propia canción, no para la de todos. Al acabarse, vuelve a ese mismo punto.
  const ARRANQUE = [[/^calvo/, 38], [/^javi/, 37], [/^marcos?/, 65]];
  let MUSICA = "", SUYA = false, audio = null;
  async function buscarCancion(sb, yo) {
    for (const f of [yo + ".mp3", "todos.mp3"]) {
      try {
        const { data } = await sb.storage.from("canciones").createSignedUrl(f, 6 * 3600);
        if (data && data.signedUrl) { SUYA = f !== "todos.mp3"; return data.signedUrl; }
      } catch (e) {}
    }
    return "";
  }
  // Devuelve false si el móvil no deja que suene sola: entonces hay que esperar a un toque.
  function sonar() {
    if (!MUSICA) return true;
    audio = new Audio();
    const m = limpio(D.mote), ini = SUYA ? (ARRANQUE.find(a => a[0].test(m)) || [])[1] || 0 : 0;
    audio.loop = !ini; audio.preload = "auto"; audio.src = MUSICA;
    if (ini) {
      const salta = () => { try { if (audio.currentTime < ini - 1) audio.currentTime = ini; } catch (e) {} };
      audio.addEventListener("loadedmetadata", salta);
      audio.addEventListener("ended", () => { audio.currentTime = ini; audio.play().catch(() => {}); });
      salta();
    }
    audio.onerror = () => { $("#mus").hidden = true; };
    $("#mus").hidden = false;
    const p = audio.play();
    if (!p) return true;
    return Promise.race([
      p.then(() => true, e => !(e && e.name === "NotAllowedError")),
      new Promise(r => setTimeout(() => r(true), 1500)), // aún cargando: empezará sola en cuanto pueda
    ]);
  }
  $("#mus").onclick = () => {
    if (!audio) return;
    audio.muted = !audio.muted;
    $("#mus").classList.toggle("muda", audio.muted);
    if (!audio.muted && audio.paused) audio.play().catch(() => {});
  };
  document.addEventListener("visibilitychange", () => {
    if (!audio || cur < 0) return;
    if (document.hidden) audio.pause(); else audio.play().catch(() => {});
  });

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

  let SB, YO;   // conexión y usuario, para subir la foto del photocall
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

    $("#hola").textContent = (D.mote ? D.mote + ", este " : "Este ") + YEAR + " hemos bebido mucho...";
    if (D.grupo > D.total) {
      const g = $("#grupo");
      g.append("Entre todos, ", el("b", null, num(D.grupo)), " bebidas");
      g.hidden = false;
    }

    // 2 · tu número (primero se apuesta cuántas; luego sale el de verdad)
    $("#unit").textContent = D.total === 1 ? "bebida" : "bebidas";
    $("#num").classList.toggle("long", String(D.total).length > 3);
    if (D.total > 900) gr.max = 3000;
    const sello = !D.total ? "Abstemio del año" : D.top ? "Eres el mayor borracho" : D.pos === D.n && D.n >= 3 ? "Aficionado"
      : D.pos === 2 ? "Subcampeón de barra" : D.pos === 3 ? "Bronce en cirrosis" : D.pos <= Math.ceil(D.n / 2) ? "Menudo borracho" : "Te falta fondo";
    $("#stamp").textContent = sello;
    D.sello = sello;
    if (D.cada) {
      const h = D.cada, c = h < 1 ? Math.max(1, Math.round(h * 60)) + " minutos" : h < 48 ? (Math.round(h) === 1 ? "hora" : Math.round(h) + " horas") : Math.round(h / 24) + " días";
      $("#cada").textContent = "Sale a una cada " + c + (h < 24 ? ", durmiendo incluido" : "");
      $("#cada").hidden = false;
    }
    $("#stamp").classList.toggle("top", D.top);
    $("#crown").hidden = !D.top;

    // 3 · la caja (o el sobre, o las puertas)
    const f = D.fav || { emoji: "💧", nombre: "El agua, por lo visto", corto: "Agua", n: 0 };
    const mm = limpio(D.mote), pide = DEMO && params.get("tema");
    tema = TEXTOS[pide] ? pide : (TEMAS.find(x => x[0].test(mm)) || [])[1] || "caja";
    vestir(f);
    for (const p of D.podio) { const s = el("span", null, p.emoji + " " + p.nombre + " "); s.append(el("b", null, num(p.n))); $("#podio").append(s); }
    $("#titulo").textContent = D.titulo;
    $("#emo").textContent = f.emoji;
    $("#favname").textContent = f.nombre;
    const fc = $("#favcount");
    if (f.n) { fc.textContent = "Te has tomado "; fc.append(el("b", null, num(f.n))); }
    else fc.textContent = "Este año no has apuntado ni una";

    // tu tipo de borracho
    const mx = MEDALLAS.find(x => x[0].test(mm));
    const md = mx ? mx.slice(1) : MED_FAV[D.fav ? D.fav.clave : ""] || MED_FAV[""];
    const svg = medallaSVG(md[0]);
    med = { titulo: md[1], frase: md[2], img: new Image() };
    med.img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); // para pintarla en la tarjeta final
    $("#emb").innerHTML = svg;
    $("#mt").textContent = md[1];
    $("#ms").textContent = "«" + md[2] + "»";

    // 4 · top de puntos (como mucho 9 filas; si no entras, sales al final)
    const lista = $("#rank"), MAX = 9;
    let filas = D.ranking.map((r, i) => ({ ...r, pos: i + 1 }));
    if (filas.length > MAX) {
      const mia = filas.find(r => r.yo);
      filas = filas.slice(0, mia && mia.pos > MAX ? MAX - 1 : MAX);
      if (mia && mia.pos > MAX) filas.push({ gap: true }, mia);
    }
    const reales = filas.filter(r => !r.gap).length;
    lista.style.setProperty("--rh", `calc(var(--u)*${Math.min(11, 80 / Math.max(reales, 1)).toFixed(2)})`);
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
    // el pique: lo que te ha faltado para pillar al de arriba (o lo que le sacas al segundo)
    const yi = D.ranking.findIndex(r => r.yo), R = D.ranking;
    let pq = "";
    if (yi < 0) pq = R.length ? "Tú no has sumado ni un punto. ¿A qué has venido?" : "";
    else if (!yi) pq = R[1] ? (R[0].pts > R[1].pts ? `Le has sacado ${puntos(R[0].pts - R[1].pts)} a ${R[1].nombre}. Intratable.` : `Empatas con ${R[1].nombre}: esto se decide a chupitos`) : "";
    else {
      const d = R[yi - 1].pts - R[yi].pts, c = Math.ceil(d / D.ptsCubata);
      pq = d > 0 ? `Te han faltado ${puntos(d)} para pillar a ${R[yi - 1].nombre}: ${c === 1 ? "un cubata" : c + " cubatas"}` : `Empatas con ${R[yi - 1].nombre}: esto se decide a chupitos`;
    }
    $("#pique").textContent = pq;
    $("#pique").style.setProperty("--dl", (1.5 + filas.length * 0.28 + 0.9).toFixed(2) + "s");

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
    $("#cap5").textContent = "Al lío · " + YEAR;
    // tus fotos del año se van cargando ya, para que el pase no tenga esperas
    for (const ft of D.fotos) { const im = new Image(); im.onload = () => { ft.ok = true; }; im.src = ft.u; }

    // 6 · photocall
    apodo = (APODOS.find(a => a[0].test(mm)) || [])[1] || "";
    $("#apodo").textContent = apodo;
    $("#apodo").hidden = !apodo;
    const fk = D.fav ? D.fav.clave : "";
    beb = BEBS.find(b => b[0] === fk || b[0] + "." + b[1] === fk) || BEBS[1];
    for (const b of BEBS) {
      const bt = el("button", b === beb ? "on" : "", b[2] + " " + b[3]);
      bt.type = "button";
      bt.onclick = () => { beb = b; $$("#bebs button").forEach(x => x.classList.toggle("on", x === bt)); };
      $("#bebs").append(bt);
    }

    // medallero de la tarjeta final: tus medallas, de más a menos nivel; salen elegidas las tres mejores
    medOrden = D.meds.map((x, i) => [x, i]).sort((p, q) => q[0][2] - p[0][2] || q[1] - p[1]).map(p => p[0]);
    elegidas = medOrden.slice(0, 3);
    for (const x of medOrden) {
      const bt = el("button", elegidas.includes(x) ? "on" : ""), m = el("span", "med t" + x[2]);
      bt.type = "button";
      bt.setAttribute("aria-pressed", elegidas.includes(x));
      if (x[1].startsWith("svg:")) m.innerHTML = MED_SVG[x[1].slice(4)]; else m.textContent = x[1];
      if (x[2] === 5) m.append(el("i", "wl"), el("i", "wr"));
      bt.append(m, el("small", null, x[3]));
      bt.onclick = () => {
        // como mucho tres: al elegir una cuarta, se cae la que más tiempo lleva elegida
        if (elegidas.includes(x)) elegidas = elegidas.filter(y => y !== x);
        else { elegidas.push(x); if (elegidas.length > 3) elegidas.shift(); }
        [...$("#meds").children].forEach((b, i) => { const on = elegidas.includes(medOrden[i]); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
        tarjeta();
      };
      $("#meds").append(bt);
    }
    $("#medQ").textContent = medOrden.length > 3 ? "Elige las 3 medallas que salen en tu resumen" : medOrden.length ? "Este es tu resumen del año, con tus medallas" : "Y este es tu resumen del año";

    durs = [8200, 10000, 0, 1500 + filas.length * 280 + (pq ? 7500 : 5000), 10000, 9000, 0];
  }

  // ---------- La bebida favorita, vestida según el tema ----------
  let tema = "caja", med = { titulo: "", frase: "", img: null };
  let medOrden = [], elegidas = []; // tus medallas de la app y las (hasta tres) que salen en la tarjeta final
  const medImg = {};                // los dibujos propios (la barrica), para pintarlos en la tarjeta
  for (const k in MED_SVG) { medImg[k] = new Image(); medImg[k].src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(MED_SVG[k]); }

  // ---------- Tu tipo de borracho: el profesor habla; un toque y deja la bola; otro toque y la bola se abre ----------
  let oakN = 0, oakT = 0, fase = 0, faseT = 0;
  function ponFase(n) {
    const s7 = $(".s7");
    fase = n; faseT = performance.now();
    s7.classList.remove("f1", "f2", "f3"); void s7.offsetWidth; s7.classList.add("f" + n);
    $("#mh").textContent = n === 1 ? "Toca para seguir" : n === 2 ? "Toca para abrirla" : "";
  }
  function profesor() {
    const mio = ++oakN, p = $("#dlgT"), txt = "Tu tipo de borracho ha sido...";
    clearInterval(oakT);
    p.textContent = "";
    ponFase(1);
    let i = 0;
    setTimeout(() => {
      if (mio !== oakN) return;
      oakT = setInterval(() => { if (mio !== oakN || fase !== 1 || i >= txt.length) return clearInterval(oakT); p.textContent = txt.slice(0, ++i); }, 55);
    }, 1100);
  }
  // un toque en esta pantalla: pasa el diálogo o abre la bola
  function tocaProfe() {
    if (performance.now() - faseT < (fase === 2 ? 1100 : 500)) return; // que un toque doble no se salte nada
    if (fase === 1) return ponFase(2);
    ponFase(3);
    pasado = 0;
    const mio = oakN;
    setTimeout(() => { try { mio === oakN && navigator.vibrate && navigator.vibrate([40, 40, 140]); } catch (e) {} }, 850);
  }

  // el escudo del Recre es una imagen (wrapped-recre.png)
  const ESCUDO = `<image href="wrapped-recre.png" x="19.9" y="-26.6" width="16.2" height="24.1"/>`;
  const FACHADAS = {
    estadio: `<svg class="fach" viewBox="-16 -27 88 83" aria-hidden="true"><defs><pattern id="alb" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><rect width="4" height="8" fill="#0B3A9C"/></pattern></defs>
      <g stroke="#dfe5f3" stroke-width="1"><path d="M-11-3V-21M67-3V-21"/></g>
      <g fill="#f4f7ff" stroke="#9fb0d6" stroke-width=".4"><rect x="-15.5" y="-26" width="9" height="6" rx="1"/><rect x="62.5" y="-26" width="9" height="6" rx="1"/></g>
      <g fill="#FFE98A"><circle cx="-13" cy="-24.3" r=".8"/><circle cx="-11" cy="-24.3" r=".8"/><circle cx="-9" cy="-24.3" r=".8"/><circle cx="-13" cy="-21.9" r=".8"/><circle cx="-11" cy="-21.9" r=".8"/><circle cx="-9" cy="-21.9" r=".8"/><circle cx="65" cy="-24.3" r=".8"/><circle cx="67" cy="-24.3" r=".8"/><circle cx="69" cy="-24.3" r=".8"/><circle cx="65" cy="-21.9" r=".8"/><circle cx="67" cy="-21.9" r=".8"/><circle cx="69" cy="-21.9" r=".8"/></g>
      <path d="M-16-8H72L70-4H-14Z" fill="#cdd3df"/><path d="M-16-8H72V-9.2H-16Z" fill="#eef1f7"/>
      <path fill-rule="evenodd" d="M-14-4H70V48H-14ZM6 8H50V48H6Z" fill="url(#alb)"/>
      <path d="M6 8H50V48H6Z" fill="none" stroke="#0B2D7E" stroke-width="1.2"/>
      <rect x="1" y="-1.5" width="54" height="8" rx="1.2" fill="#0B2D7E"/>
      <text x="28" y="4.1" text-anchor="middle" font-size="4" fill="#fff" textLength="47" lengthAdjust="spacingAndGlyphs">NUEVO COLOMBINO</text>
      ${ESCUDO}
      <rect x="-16" y="48" width="88" height="8" fill="#39415a"/><path d="M-16 48H72" stroke="#fff" stroke-opacity=".35" stroke-width=".5"/></svg>`,
    feria: `<svg class="fach" viewBox="-16 -27 88 83" aria-hidden="true">
      <path d="M-4-6-10 26M-4-6 2 26" stroke="#8d8fb5" stroke-width="1"/>
      <g class="noria"><circle cx="-4" cy="-6" r="13" fill="none" stroke="#FF5C8A" stroke-width=".9"/><circle cx="-4" cy="-6" r="9" fill="none" stroke="#7CF5D2" stroke-width=".5"/>
        <g stroke="#FFD75E" stroke-width=".5"><path d="M-17-6H9M-4-19V7M-13.2-15.2 5.2 3.2M-13.2 3.2 5.2-15.2"/></g>
        <g><circle cx="-17" cy="-6" r="1.7" fill="#FF5C8A"/><circle cx="9" cy="-6" r="1.7" fill="#7CF5D2"/><circle cx="-4" cy="-19" r="1.7" fill="#FFD75E"/><circle cx="-4" cy="7" r="1.7" fill="#6FB4FF"/><circle cx="-13.2" cy="-15.2" r="1.7" fill="#7CF5D2"/><circle cx="5.2" cy="3.2" r="1.7" fill="#FF5C8A"/><circle cx="-13.2" cy="3.2" r="1.7" fill="#FFD75E"/><circle cx="5.2" cy="-15.2" r="1.7" fill="#6FB4FF"/></g></g>
      <g fill="#E9C58C"><rect x="-16" y="25" width="17" height="23"/><rect x="55" y="25" width="17" height="23"/></g>
      <g fill="#B5532A"><path d="M-17 25-12 20H-2L2 25Z"/><path d="M54 25 58 20H68L73 25Z"/><path d="M-3-4 3-9H53L59-4Z"/><path d="M16.5-19 28-25.5 39.5-19Z"/></g>
      <g fill="#2a1508"><path d="M-12 48V38a4.5 4.5 0 0 1 9 0V48Z"/><path d="M59 48V38a4.5 4.5 0 0 1 9 0V48Z"/></g>
      <rect x="19" y="-19" width="18" height="10" fill="#F2D7A0"/><circle cx="28" cy="-14" r="2.6" fill="#FFD75E"/>
      <path fill-rule="evenodd" d="M0-4H56V48H0ZM8 48V28a20 20 0 0 1 40 0V48Z" fill="#F2D7A0"/>
      <path class="luz" d="M5.5 48V28a22.5 22.5 0 0 1 45 0V48"/>
      <path class="luz f" d="M-12 38a4.5 4.5 0 0 1 9 0M59 38a4.5 4.5 0 0 1 9 0M19-9V-19H37V-9"/>
      <text class="rot" x="28" y="2.4" text-anchor="middle" font-size="4.4" textLength="34" lengthAdjust="spacingAndGlyphs">ALBACETE</text>
      <text class="rot" x="-7.5" y="31.5" text-anchor="middle" font-size="3.6">FERIA</text><text class="rot" x="63.5" y="31.5" text-anchor="middle" font-size="3.6">${YEAR}</text>
      <rect x="-16" y="48" width="88" height="8" fill="#150f2b"/>
      <path d="M52.3 52 53.5 52 53.2-24 52.6-24Z" fill="#f2f2f2"/><circle cx="52.9" cy="-24.6" r="1.3" fill="#FF3B5C"/>
      <g class="luz f"><path d="M52.9-24Q14-21-16-25"/><path d="M52.9-24Q16-14-16-12"/><path d="M52.9-24Q22-6-16 2"/><path d="M52.9-24Q64-18 72-17"/><path d="M52.9-24Q63-10 72-5"/><path d="M52.9-24Q60 0 72 9"/></g></svg>`,
  };
  function vestir(f) {
    const s3 = $(".s3"), box = $("#box"), arena = $("#arena"), emo = $("#emo");
    s3.classList.add("t-" + tema);
    $("#s3h").textContent = TEXTOS[tema][1];
    if (tema === "caja") return;
    if (tema === "cartas" || tema === "futbol") {
      box.className = "box pack";
      box.innerHTML = `<div class="pk-top"></div><div class="pk-body"><span class="pk-logo">AL LÍO</span><span class="pk-ic">${tema === "futbol" ? "⚽" : "⚡"}</span><span class="pk-sub">Sobre ${YEAR}</span></div>`;
      const card = el("div", "card " + (tema === "futbol" ? "fut" : "mon"));
      if (tema === "futbol") {
        const r = Math.max(60, Math.min(99, 62 + Math.round(f.n / 6)));
        const top = el("div", "f-top"), rt = el("div", "f-rt", r), st = el("div", "f-st");
        rt.append(el("small", null, "BEB")); top.append(rt, emo);
        [["SED", r], ["AGU", Math.max(50, r - 3)], ["BAR", Math.max(50, r - 6)], ["RIT", Math.max(50, r - 9)], ["RES", 99], ["HÍG", 7]].forEach(([k, v]) => { const d = el("div"); d.append(el("b", null, v), k); st.append(d); });
        card.append(top, el("div", "f-nm", f.corto), st);
      } else {
        const dentro = el("div", "in"), h = el("div", "c-h", f.corto), ps = el("b"), art = el("div", "c-art");
        ps.append(el("small", null, "PS"), num(f.n)); h.append(ps); art.append(emo);
        const a1 = el("div", "c-at", "🍻 Otra ronda"), a2 = el("div", "c-at", "💥 Resacón");
        a1.append(el("b", null, "40")); a2.append(el("b", null, "120"));
        dentro.append(h, art, a1, a2, el("p", "c-fl", "Muy eficaz contra la sed. Débil contra los lunes."));
        card.append(dentro);
      }
      $(".fav").append(card);
      return;
    }
    box.className = "box gate";
    box.innerHTML = FACHADAS[tema] + '<div class="hojas"><div class="hoja l"></div><div class="hoja r"></div></div>';
    arena.prepend(el("div", "hueco"));
  }

  // ---------- Adivina cuántas llevas ----------
  const gr = $("#gr");
  let adivinado = false;
  const apuesta = () => { $("#gnum").textContent = num(+gr.value); };
  gr.oninput = apuesta;
  $("#gm").onclick = () => { gr.value = +gr.value - 1; apuesta(); };
  $("#gp").onclick = () => { gr.value = +gr.value + 1; apuesta(); };
  function revelar() {
    if (adivinado) return;
    adivinado = true;
    const g = +gr.value, d = D.total - g, a = Math.abs(d);
    $("#gres").textContent = !d ? "¡Clavado! Llevas la cuenta mejor que el hígado"
      : a <= Math.max(3, D.total * 0.05) ? `Decías ${num(g)}: casi lo clavas`
      : d > 0 ? `Decías ${num(g)}: te has quedado corto por ${num(a)}` : `Decías ${num(g)}: te has venido arriba por ${num(a)}`;
    $(".s2").classList.remove("q");
    pasado = 0;
    contar();
  }
  $("#gok").onclick = revelar;

  // ---------- Tus fotos del año: caen repartidas por toda la pantalla, unas sobre otras y con su fecha, ----------
  // ---------- y al final queda en el centro, más grande, la foto de todos ----------
  let paseT = 0, paseN = 0;
  function pase() {
    clearTimeout(paseT);
    const mio = ++paseN, s5 = $(".s5"), h = $("#s5t"), pila = $("#pila");
    const ok = D.fotos.filter(f => f.ok);
    pila.textContent = "";
    s5.classList.remove("fin");
    const fin = () => {
      if (mio !== paseN) return;
      s5.classList.add("fin");
      h.textContent = "";
      h.append("Por un ", el("em", null, YEAR + 1), " con mucha más bebida y rodeados de tus amigos");
      if (ok.length >= 3) { h.style.animation = "none"; void h.offsetWidth; h.style.animation = ""; }
    };
    durs[5] = 9000;
    if (ok.length < 3) return fin();
    durs[5] += 700 + ok.length * PASO + 600;
    h.textContent = "Tu " + YEAR + " en fotos";
    // dos columnas y las filas que hagan falta, con algo de desorden; se barajan para que no caigan en fila
    const nf = Math.ceil(ok.length / 2);
    const huecos = ok.map((_, i) => ({ x: (i % 2 ? 72 : 28) + rnd(-8, 8), y: (nf > 1 ? 15 + (Math.floor(i / 2) * 68) / (nf - 1) : 50) + rnd(-4, 4), k: Math.random() })).sort((p, q) => p.k - q.k);
    let i = 0;
    const sig = () => {
      if (mio !== paseN) return;
      if (i >= ok.length) return (paseT = setTimeout(fin, 600));
      const p = el("div", "pol"), im = new Image();
      im.alt = ""; im.src = ok[i].u;
      p.append(im, el("span", null, ok[i].fecha));
      p.style.cssText = `left:${huecos[i].x}%;top:${huecos[i].y}%;--r:${rnd(-13, 13).toFixed(1)}deg`;
      pila.append(p);
      i++;
      paseT = setTimeout(sig, PASO);
    };
    paseT = setTimeout(sig, 700);
  }

  // ---------- Reproducción ----------
  const escenas = $$(".sc"), barras = $$(".bars b");
  let cur = -1, pasado = 0, antes = 0, roto = false, golpes = 0, cuenta = 0;
  const GOLPES = 5, ULT = escenas.length - 1;

  function ir(i) {
    if (i < 0 || i >= escenas.length) return;
    if (cur === ULT && i !== ULT) parar();
    cur = i; pasado = 0;
    escenas.forEach(s => s.classList.remove("on"));
    void app.offsetWidth; // reinicia las animaciones
    escenas[i].classList.add("on");
    barras.forEach((b, j) => (b.style.transform = `scaleX(${j < i || i === ULT ? 1 : 0})`));
    cancelAnimationFrame(cuenta);
    paseN++; clearTimeout(paseT);
    if (i === 0) setTimeout(() => { try { cur === 0 && navigator.vibrate && navigator.vibrate([30, 40, 60]); } catch (e) {} }, 600);
    if (i === 1 && adivinado) contar();
    if (i === 2) prepararCaja();
    oakN++;
    if (i === 4) profesor();
    if (i === 5) pase();
    if (i === ULT) camara();
  }

  function paso(t) {
    const dt = Math.min(100, t - antes); antes = t;
    const d = (cur === 2 && !roto) || (cur === 1 && !adivinado) || (cur === 4 && fase < 3) ? 0 : durs[cur];
    if (d && !document.hidden) {
      pasado += dt;
      barras[cur].style.transform = `scaleX(${Math.min(1, pasado / d)})`;
      if (pasado >= d && cur < ULT - 1) ir(cur + 1); // la foto final espera al toque, que es el que abre la cámara
    }
    requestAnimationFrame(paso);
  }

  function contar() {
    const n = $("#num"), ini = performance.now() + 900, dur = 2000;
    cancelAnimationFrame(cuenta);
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
    $("#box").style.setProperty("--g", 0);
    $$(".cracks path").forEach(p => p.classList.remove("on"));
    $("#s3t").textContent = TEXTOS[tema][0];
    $$(".conf,.chip").forEach(e => e.remove());
  }

  function golpe(x, y) {
    const box = $("#box"), arena = $("#arena"), r = arena.getBoundingClientRect();
    golpes++;
    try { navigator.vibrate && navigator.vibrate(golpes >= GOLPES ? [40, 40, 120] : 25); } catch (e) {}
    const grieta = $$(".cracks path")[golpes - 1];
    if (grieta) grieta.classList.add("on");
    box.style.setProperty("--g", golpes);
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
    roto = true; pasado = 0; durs[2] = 9500;
    setTimeout(() => {
      box.classList.add("broken");
      $(".s3").classList.add("done");
      $("#s3t").textContent = "Tu bebida favorita";
      const colores = tema === "estadio" ? ["#fff", "#0B3A9C", "#fff", "#4f8fe6", "#FFC107"] : tema === "futbol" ? ["#FFE066", "#D4AF37", "#fff", "#F3D56B", "#B8860B"] : ["#FFE066", "#FF6FB5", "#fff", "#7CF5D2", "#FFB347"];
      for (let i = 0; i < 36; i++) {
        const c = el("span", "conf"), a = rnd(0, Math.PI * 2), d = rnd(90, 260);
        c.style.cssText = `background:${colores[i % 5]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d + 60}px;--r:${rnd(-700, 700)}deg;animation-delay:${rnd(0, 0.15)}s`;
        $(".s3").append(c); setTimeout(() => c.remove(), 1900);
      }
    }, 180);
  }

  // ---------- Photocall: cámara, foto con tu apodo y subida a Al lío como una bebida más ----------
  const s6 = $(".s6"), cam = $("#cam"), lienzo = $("#shot");
  let apodo = "", beb = BEBS[1], stream = null, frente = true, turno = 0;
  const estado = e => { s6.classList.remove("live", "taken", "sent", "busy"); s6.classList.add(e); };

  function parar() {
    turno++;
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null; cam.srcObject = null; cam.hidden = true;
  }

  async function camara() {
    parar(); estado("live");
    $("#send").textContent = "Subir a Al lío";
    const mio = turno, msg = $("#camMsg");
    msg.textContent = "Abriendo la cámara…";
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: frente ? "user" : "environment", width: { ideal: 1280 }, height: { ideal: 1280 } } });
      if (mio !== turno) return s.getTracks().forEach(t => t.stop());
      stream = s; cam.srcObject = s; cam.classList.toggle("mir", frente); cam.hidden = false;
      try { await cam.play(); } catch (e) {}
      msg.textContent = "";
    } catch (e) {
      // sin permiso o sin cámara en la página: el botón abre la cámara del móvil
      if (mio === turno) msg.textContent = "Dale al botón para hacer la foto";
    }
  }

  function pintar(src, w, h, espejo) {
    // 4:5, que es como enseña las fotos la app: así el texto sale entero en el feed
    const A = 1080, N = 1350, g = lienzo.getContext("2d"), z = Math.max(A / w, N / h), sw = A / z, sh = N / z;
    lienzo.width = A; lienzo.height = N;
    g.save();
    if (espejo) { g.translate(A, 0); g.scale(-1, 1); }
    g.drawImage(src, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, A, N);
    g.restore();
    const gr = g.createLinearGradient(0, N * 0.55, 0, N);
    gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.85)");
    g.fillStyle = gr; g.fillRect(0, N * 0.55, A, N * 0.45);
    g.textAlign = "center";
    g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 12;
    g.font = "800 38px Inter,system-ui,sans-serif"; g.fillStyle = "#FFE066";
    g.fillText("AL LÍO · " + YEAR, A / 2, N - 60);
    if (apodo) {
      g.font = "900 72px Inter,system-ui,sans-serif"; g.fillStyle = "#fff";
      const lineas = [];
      let linea = "";
      for (const p of apodo.split(" ")) {
        if (linea && g.measureText(linea + " " + p).width > A - 140) { lineas.push(linea); linea = p; }
        else linea = linea ? linea + " " + p : p;
      }
      lineas.push(linea);
      lineas.forEach((t, i) => g.fillText(t, A / 2, N - 140 - (lineas.length - 1 - i) * 84));
    }
    parar(); estado("taken");
  }

  $("#snap").onclick = () => {
    if (stream && cam.videoWidth) pintar(cam, cam.videoWidth, cam.videoHeight, frente);
    else $("#camFile").click();
  };
  $("#camFile").onchange = e => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    const u = URL.createObjectURL(f), im = new Image();
    im.onload = () => { pintar(im, im.naturalWidth, im.naturalHeight, false); URL.revokeObjectURL(u); };
    im.onerror = () => { URL.revokeObjectURL(u); $("#camMsg").textContent = "No se ha podido abrir la foto. Prueba otra vez."; };
    im.src = u;
  };
  $("#flip").onclick = () => { frente = !frente; camara(); };
  $("#retry").onclick = camara;
  $("#send").onclick = async () => {
    if (s6.classList.contains("busy")) return;
    s6.classList.add("busy");
    $("#send").textContent = "Subiendo…";
    try {
      const blob = await new Promise((ok, no) => lienzo.toBlob(b => (b ? ok(b) : no(new Error("foto"))), "image/jpeg", 0.85));
      if (DEMO) await new Promise(r => setTimeout(r, 900));
      else {
        // igual que al apuntar una bebida en la app: foto al almacén y fila en «bebidas»
        const ruta = `${YO}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
        const sub = await SB.storage.from("fotos").upload(ruta, blob, { contentType: "image/jpeg" });
        if (sub.error) throw sub.error;
        const { error } = await SB.from("bebidas").insert({
          quien: D.mote, tipo: beb[0], variante: beb[1], cantidad: 1, descripcion: "Photocall " + YEAR,
          foto_url: SB.storage.from("fotos").getPublicUrl(ruta).data.publicUrl,
        });
        if (error) throw error;
      }
      tarjeta();
      estado("sent");
    } catch (e) {
      console.error(e);
      s6.classList.remove("busy");
      $("#send").textContent = "No se pudo · Reintentar";
    }
  };
  // ---------- Medallas pintadas a mano en la tarjeta: mismas formas y colores que en la app ----------
  const MCOL = { 1: ["#edc39a", "#b0703a", "#6e3f17"], 2: ["#f4f6f9", "#a9b0bb", "#6b7280"], 3: ["#fbe38a", "#dba521", "#8f6208"], 4: ["#d9f7ff", "#5cb3f0", "#2f55b8"], 5: ["#ffd9a0", "#e5484d", "#7f1d1d"] };
  const TRI = [[37, 3], [63, 3], [100, 77], [88, 97], [12, 97], [0, 77]];
  const MFORMA = { 1: [[50, 0], [94, 25], [94, 75], [50, 100], [6, 75], [6, 25]], 3: TRI, 4: [[24, 6], [76, 6], [100, 36], [50, 100], [0, 36]], 5: TRI };
  const ALA = [[100, 22], [72, 5], [34, 0], [0, 5], [15, 19], [3, 30], [22, 41], [12, 54], [36, 61], [30, 75], [60, 78], [100, 100]];
  // x es una medalla de MEDS; cx es el centro, y el borde de arriba y s el tamaño
  function pintaMed(g, x, cx, y, s) {
    const nv = x[2], col = MCOL[nv], x0 = cx - s / 2;
    const poli = (pts, px, py, w, h, espejo) => { g.beginPath(); pts.forEach(([a, b], i) => g[i ? "lineTo" : "moveTo"](px + ((espejo ? 100 - a : a) / 100) * w, py + (b / 100) * h)); g.closePath(); };
    const forma = (px, py, t) => { if (MFORMA[nv]) poli(MFORMA[nv], px, py, t, t); else { g.beginPath(); g.arc(px + t / 2, py + t / 2, t / 2, 0, Math.PI * 2); } };
    g.save();
    if (nv === 5) for (const der of [false, true]) {
      const ax = der ? x0 + s * 0.64 : x0 - s * 0.18, ay = y + s * 0.04, aw = s * 0.54, ah = s * 0.6;
      const ga = g.createLinearGradient(ax, ay, ax + aw * 0.4, ay + ah);
      ga.addColorStop(0, "#fff8dc"); ga.addColorStop(0.7, "#f0b93a"); ga.addColorStop(1, "#c98a12");
      g.fillStyle = ga; poli(ALA, ax, ay, aw, ah, der); g.fill();
    }
    g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = s * 0.08; g.shadowOffsetY = s * 0.04;
    g.fillStyle = col[2]; forma(x0, y, s); g.fill();
    g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetY = 0;
    const m = s * 0.07, t = s - 2 * m, mx = x0 + m, my = y + m, c = t * 0.683;
    const gl = g.createLinearGradient(mx + t / 2 - c * 0.5, my + t / 2 - c * 0.866, mx + t / 2 + c * 0.5, my + t / 2 + c * 0.866);
    gl.addColorStop(0, col[0]); gl.addColorStop(1, col[1]);
    g.fillStyle = gl; forma(mx, my, t); g.fill();
    g.save(); g.clip();
    const bx = mx + t * 0.36, by = my + t * 0.3, gb = g.createRadialGradient(bx, by, t * 0.066, bx, by, t * 0.32);
    gb.addColorStop(0, "rgba(255,255,255,.7)"); gb.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gb; g.fillRect(mx, my, t, t);
    g.restore();
    // el dibujo: igual de grande y de descolocado que en la app según la forma
    const tam = s * (nv === 4 ? 0.36 : nv === 3 || nv === 5 ? 0.32 : 0.42), ey = y + s / 2 + s * (nv === 4 ? -0.08 : nv === 3 || nv === 5 ? 0.12 : 0);
    if (x[1].startsWith("svg:")) {
      const im = medImg[x[1].slice(4)], d = tam * 1.25;
      if (im && im.complete && im.naturalWidth) g.drawImage(im, cx - d / 2, ey - d / 2, d, d);
    } else {
      g.font = tam + "px " + "Inter,system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#000";
      g.fillText(x[1], cx, ey + tam * 0.06);
    }
    g.restore();
  }

  // ---------- Tarjeta final: la foto del photocall con el resumen del año, para guardar o compartir ----------
  // Todo va en una columna de 1000 de ancho (márgenes de 40) y con 30 de separación entre bloques.
  function tarjeta() {
    const c = $("#card"), g = c.getContext("2d"), W = 1080, H = 1920, F = "Inter,system-ui,sans-serif";
    c.width = W; c.height = H;
    const caja = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const cabe = (t, peso, tam, ancho) => { do g.font = peso + " " + tam + "px " + F; while (g.measureText(t).width > ancho && (tam -= 2) > 20); };
    const gr = g.createLinearGradient(0, 0, W * 0.5, H);
    gr.addColorStop(0, "#12062E"); gr.addColorStop(0.5, "#5B1FA6"); gr.addColorStop(1, "#FF5C8A");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.textAlign = "center"; g.textBaseline = "alphabetic";
    g.fillStyle = "#FFE066"; g.font = "800 38px " + F; g.fillText("MI " + YEAR + " EN AL LÍO", W / 2, 92);
    g.fillStyle = "#fff"; cabe(D.mote || "Al lío", 900, 86, 960); g.fillText(D.mote || "Al lío", W / 2, 184);
    // la foto, como una polaroid un poco torcida
    const fw = 480, fh = 600, fx = (W - fw) / 2, fy = 250;
    g.save();
    g.translate(W / 2, fy + fh / 2); g.rotate(-0.03); g.translate(-W / 2, -(fy + fh / 2));
    g.shadowColor = "rgba(0,0,0,.45)"; g.shadowBlur = 36; g.shadowOffsetY = 14;
    g.fillStyle = "#fff"; caja(fx - 20, fy - 20, fw + 40, fh + 40, 12); g.fill();
    g.shadowColor = "transparent";
    g.drawImage(lienzo, fx, fy, fw, fh);
    g.restore();
    // cuatro datos
    const yo = D.ranking.findIndex(r => r.yo), f = D.fav;
    const datos = [
      [num(D.total), D.total === 1 ? "bebida" : "bebidas"],
      f ? [f.emoji + " " + num(f.n), f.corto] : ["💧", "Agua, por lo visto"],
      D.total ? [D.pos + ".º de " + D.n, "en bebidas"] : ["—", "en bebidas"],
      yo < 0 ? ["0", "puntos"] : [pts(D.ranking[yo].pts), "puntos · " + (yo + 1) + ".º"],
    ];
    datos.forEach(([v, t], i) => {
      const x = 40 + (i % 2) * 515, y = 910 + Math.floor(i / 2) * 180;
      g.fillStyle = "rgba(255,255,255,.15)"; caja(x, y, 485, 150, 30); g.fill();
      g.fillStyle = "#fff"; cabe(v, 900, 68, 430); g.fillText(v, x + 242, y + 82);
      g.fillStyle = "rgba(255,255,255,.86)"; g.font = "600 29px " + F; g.fillText(t, x + 242, y + 125);
    });
    // el medallero: hasta tres medallas de la app, las que hayas elegido
    g.fillStyle = "rgba(255,255,255,.15)"; caja(40, 1270, 1000, 270, 30); g.fill();
    g.fillStyle = "#FFE066"; g.font = "800 30px " + F; g.fillText("MEDALLERO", W / 2, 1320);
    const ms = medOrden.filter(x => elegidas.includes(x));
    ms.forEach((x, i) => {
      const cx = W / 2 + (i - (ms.length - 1) / 2) * 320;
      pintaMed(g, x, cx, 1342, 128);
      g.textAlign = "center"; g.textBaseline = "alphabetic";
      g.fillStyle = "#fff"; cabe(x[3], 700, 30, 296); g.fillText(x[3], cx, 1513);
    });
    if (!ms.length) { g.fillStyle = "rgba(255,255,255,.86)"; g.font = "600 34px " + F; g.fillText(medOrden.length ? "Sin medallas elegidas" : "Este año, ni una medalla. Qué formal.", W / 2, 1430); }
    // tu tipo de borracho
    g.fillStyle = "#FFE066"; caja(40, 1570, 1000, 170, 36); g.fill();
    g.fillStyle = "#1E0A4A"; g.textAlign = "left";
    const hay = med.img && med.img.complete && med.img.naturalWidth;
    if (hay) g.drawImage(med.img, 60, 1550, 170, 204);
    const tx = hay ? 256 : 80, tw = 1000 - (tx - 40) - 36;
    g.font = "700 28px " + F; g.fillText("TIPO DE BORRACHO", tx, 1634);
    cabe(med.titulo, 900, 56, tw); g.fillText(med.titulo, tx, 1700);
    // el sello
    g.textAlign = "center";
    g.save(); g.translate(W / 2, 1830); g.rotate(-0.04);
    const s = (D.sello || "").toUpperCase(); cabe(s, 900, 50, 860);
    const sw = g.measureText(s).width + 80;
    g.strokeStyle = "#FFE066"; g.lineWidth = 7; caja(-sw / 2, -50, sw, 90, 22); g.stroke();
    g.fillStyle = "#FFE066"; g.fillText(s, 0, 13);
    g.restore();
  }
  $("#share").onclick = async () => {
    const blob = await new Promise(r => $("#card").toBlob(r, "image/jpeg", 0.9));
    if (!blob) return;
    const file = new File([blob], "al-lio-" + YEAR + ".jpg", { type: "image/jpeg" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    // si el móvil no deja compartir imágenes, se descarga
    const a = document.createElement("a"), u = URL.createObjectURL(blob);
    a.href = u; a.download = file.name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 10000);
  };

  document.addEventListener("visibilitychange", () => {
    if (cur !== ULT || !s6.classList.contains("live")) return;
    if (document.hidden) parar(); else camara();
  });

  // ---------- Controles: tocar a la derecha avanza, a la izquierda vuelve ----------
  app.addEventListener("pointerup", e => {
    if (cur < 0 || e.target.closest("a,button,input,#meds")) return;
    if (cur === 1 && !adivinado) return; // primero hay que apostar
    if (cur === 2 && !roto) return golpe(e.clientX, e.clientY);
    if (cur === 4 && fase < 3) return tocaProfe();
    const r = app.getBoundingClientRect();
    if (cur === ULT && s6.classList.contains("busy")) return;
    if (e.clientX - r.left < r.width * 0.3) ir(Math.max(0, cur - 1));
    else if (cur < ULT) ir(cur + 1);
  });
  addEventListener("keydown", e => {
    if (cur < 0 || e.target.closest("input")) return;
    if (e.key === "ArrowLeft") ir(Math.max(0, cur - 1));
    if (e.key === "ArrowRight" || e.key === " ") {
      if (cur === 1 && !adivinado) revelar();
      else if (cur === 4 && fase < 3) tocaProfe();
      else if (cur === 2 && !roto) { const r = $("#arena").getBoundingClientRect(); golpe(r.left + r.width / 2, r.top + r.height / 2); }
      else if (cur < ULT) ir(cur + 1);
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
    if (local && params.get("cancion")) { MUSICA = params.get("cancion"); SUYA = true; }
    if (!(await sonar())) {
      // El móvil no deja sonar sin un toque: se espera a ese toque para empezar, y así la música va desde el principio.
      const m = $("#msg");
      $("#msgT").textContent = "Toca para empezar";
      m.classList.add("toca");
      await new Promise(r => m.addEventListener("pointerup", e => { e.stopPropagation(); r(); }, { once: true }));
      audio.play().catch(() => {});
      m.classList.remove("toca");
    }
    $("#msg").hidden = true;
    ir(0);
    antes = performance.now();
    requestAnimationFrame(paso);
  })();
})();
