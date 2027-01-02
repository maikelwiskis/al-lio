# Diario de cambios — Al lío

Lo escriben los dos Claudes (terminal y web). Léelo antes de empezar y apunta aquí lo que hagas.

## En curso
_(nadie)_

## Pendiente / ideas
- Canciones del wrapped: subidas (13/12) a Supabase > Storage > `canciones` las de Panzón gaseoso, Calvo Calvez, Javi,
  marco(s) y Pablo P, más `todos.mp3` para el resto (Gema, Irene, JP, Luisa, maria). Los originales están solo en el
  ordenador del usuario, en `canciones/` (en `.gitignore`: son canciones comerciales, NUNCA al repo).
  Para añadir o cambiar una: subirla ahí como `<id de usuario>.mp3` (id: `select id, mote from public.perfiles`), máx. 20 MB.
  Probado por el usuario en su móvil (13/12) con su canción: funciona todo. Sin probar: las cuentas que usan `todos.mp3`.
- Evento de Navidad: el usuario eligió nieve + decoración, bebidas navideñas, cartas navideñas y campanadas.
  Descartado por ahora: Copa de Navidad, doble punto 24 y 31, retos de Adviento.
- Botón «¿Has olvidado tu contraseña?» con código que da el admin: propuesto, sin hacer.
  Mientras tanto, las contraseñas se resetean con SQL (contraseñas temporales) en Supabase.
  El usuario ha dicho (13/12) que de momento no lo quiere: no hacerlo hasta que lo pida.

## Historial

### 02/01/2027 — Claude terminal — Noticiero: «ÚLTIMA HORA» en la cinta cuando alguien bebe (`index.html`)
- Lo pidió el usuario. Si mientras ves el noticiero alguien de La cabaña apunta una bebida, la cinta de abajo vuelve a empezar con una
  etiqueta roja «ÚLTIMA HORA» y «Javi acaba de apuntar una bebida (Cerveza)» (función `ntUh`), y el noticiero aguanta al menos 7 s más.
  Entra por el canal en directo de `bebidas` que ya había (llama a `ov.uh`, definido en `qnNoti`). Las bebidas propias no cuentan (ese canal ya las saltaba).
- Además, si al abrirlo alguien ha apuntado una bebida en los últimos 5 minutos, la cinta ya empieza con ese «ÚLTIMA HORA».
- Comprobado: solo la sintaxis. Sin probar con una bebida real entrando.

### 02/01/2027 — Claude terminal — Círculo «Noticias» abierto a toda La cabaña (`index.html`)
- Lo pidió el usuario («ábrelo ya a todos»). Quitada la condición `/^panz/` de `igCir()`: ahora lo ve cualquier miembro de La cabaña
  cuando la quiniela está en juego o terminada. Comprobado: solo la sintaxis.

### 02/01/2027 — Claude terminal — Número rojo de avisos cortado y pausa en el noticiero (`index.html`)
- El usuario pidió revisar el número rojo del corazón de avisos (`#bellDot`): sí se cortaba por abajo. El globo medía 16 px contando el borde
  de 2 px (`box-sizing:border-box`), así que dentro quedaban 12 px para una línea de 16. Ahora mide 20 px (`min-width` y `height`), con el
  texto centrado, y se ha subido 2 px para que siga en la misma esquina. Comprobado con capturas ampliadas de «1», «3» y «9+».
- Noticiero: manteniendo pulsado se para todo (animaciones y la cuenta atrás para cerrarse), como las stories de Instagram; al soltar sigue.
  Un toque corto lo cierra como antes. En `qnNoti`: clase `.pau` en `#ntOv` a los 180 ms de pulsar, y el tiempo que queda se guarda en `qd`.
  También se ha quitado la selección de texto y el menú de pulsación larga dentro del noticiero.
- Comprobado: sintaxis. La pausa está sin probar en móvil real.

### 02/01/2027 — Claude terminal — Noticiero: círculo «Noticias» en Inicio y presentador (`index.html`)
- Lo pidió el usuario: que el noticiero esté «en la zona de las stories» para verlo cuando quieras, y que parezca más un telediario
  («que salga algún tío hablando como Matías Prats»).
- Círculo nuevo `#icNt` «Noticias» al lado de Cuentas. Al tocarlo pone el noticiero: en directo si la quiniela está en juego, o el de
  resultados si ya ha terminado (lunes 12:00 a jueves 08:00). Con la quiniela abierta (jueves y viernes por la mañana) y en el recuento
  el círculo no sale. Si no hay nada que contar (nadie ha apostado o bebido) sale el aviso «Todavía no hay noticias».
- **De momento el círculo solo lo ve Panzón** (`/^panz/` en `igCir()`), igual que estaba el directo: para abrirlo a toda La cabaña basta
  con quitar esa condición. Pendiente de que el usuario lo diga.
- Ya NO sale solo al abrir la pestaña Quiniela en directo (se ha quitado `qnDraw.nv`). El de resultados del lunes sí sigue saliendo solo, una vez.
- Cómo funciona: el círculo pone `qnDraw.ver=1`, espera a `qnLoad()` y llama a `qnDraw()` (que pinta en `#qnBox` aunque esté oculto) y este lanza `qnNoti`.
- `qnNoti` rehecho: arriba la pantalla con los datos (`.ntScr`), debajo un presentador dibujado en SVG (`.ntMan`: mueve la boca, parpadea y
  se balancea), la mesa (`.ntDesk`) y un rótulo con lo que «dice» (`.ntSay`), una frase de telediario con chascarrillo por cada pantalla.
  Saluda según la hora. Sin sonido. Dura unos 14 s (antes 11) para que dé tiempo a leer; tocando se cierra.
- Comprobado: sintaxis y aspecto con datos inventados en una página de prueba (capturas). Sin ver en móvil real ni con datos reales.

### 02/01/2027 — Claude terminal — Noticiero «en directo» de la quiniela, solo para Panzón (`index.html`)
- Lo pidió el usuario para verlo él antes del lunes. Con la quiniela en juego, al abrir la pestaña Quiniela sale el noticiero con lo que va
  por ahora (etiqueta «EN DIRECTO», «Así va por ahora», «Va ganando la quiniela… +0,5 puntos si acaba así»). Solo si el mote empieza
  por «panz», y una vez cada vez que se abre la app (`qnDraw.nv`). `qnNoti` tiene un 4.º parámetro `vivo` que cambia esos textos.
- Es de usar y tirar: se puede quitar ese `if` de `qnDraw()` cuando lo haya visto. Comprobado: solo la sintaxis.

### 02/01/2027 — Claude terminal — Quiniela: noticiero al salir los resultados (`index.html`)
- Lo pidió el usuario («un vídeo de unos 10 s que simule un noticiero con quién ha ganado qué y quién se lleva los puntos»). Le pregunté
  y eligió que salga dentro de la app, solo, con cada quiniela terminada (no un vídeo suelto). La primera vez será el lunes 4/1 a las 12:00.
- Función nueva `qnNoti(cards,tick,fin)`: crea una capa a pantalla completa (`#ntOv`, estilos `.nt…`, todo con animaciones CSS, sin sonido):
  «Ya hay resultados» → Más bebidas → MVP → La bebida (1,9 s cada una) → «Gana la quiniela» con el ganador, sus aciertos y «+0,5 puntos
  en el ranking». Abajo pasa una cinta con lo demás (la primera, el total, careos y pico). Dura unos 11 s y se quita sola; tocando se cierra antes.
- La llama `qnDraw()` al final de la fase «final», una sola vez por quiniela y móvil (`localStorage`, clave `allio_noti_<jornada>`).
  Si nadie apostó o nadie bebió no sale. **No hay botón para volver a verlo** (no se pidió; propuesto al usuario).
- Comprobado: sintaxis y el aspecto con datos inventados en una página de prueba (capturas a 390 y 500 px). Sin ver con datos reales ni en móvil.

### 02/01/2027 — Claude terminal — Quiniela en vivo: desplegable «Lo que lleva cada uno» (`index.html`)
- Lo pidió el usuario. Al final de la tabla «La clasificación en vivo» (y de «Así ha quedado») hay una fila que se abre al tocarla
  (`li.qnMas` con un `<details>`): sale cada miembro de La cabaña con sus bebidas y puntos del finde, de más a menos bebidas (también los que llevan 0).
- `qnRes()` devuelve ahora también `porPts` (puntos por persona). Si está abierto se queda abierto al llegar bebidas nuevas (`qnDraw.mas`).
  Solo sale si alguien ha bebido ya. No enseña los aciertos de cada uno (eso sigue descartado desde el 18/12).
- Comprobado: solo la sintaxis. Sin ver en móvil real.

### 02/01/2027 — Claude terminal — Broma para Javi: aviso del 112 al llegar a 40 bebidas en 2027 (`index.html`)
- Lo pidió el usuario. Función nueva `av112()`, llamada al principio de `medChk()` (al cargar y al guardar una bebida): solo con la cuenta
  de Javi (id `fdcfd8a5-…`), cuando sus bebidas de 2027 llegan a 40, sale una vez el aviso de abajo (el `toast`, 8 segundos):
  «El 112 es un número gratuito al que puedes llamar sin compromiso». Se guarda `allio_112` en el móvil para no repetirlo.
- Cuenta igual que el ranking y las medallas (desde el 1/1 a las 06:00). Al hacerlo el ranking le marcaba 35: le saldrá al apuntar 5 más.
  (Primero se subió con 55 contando desde las 00:00; el usuario lo cambió a 40 a los pocos minutos.)
- Es de usar y tirar: se puede borrar `av112()` y su llamada cuando haya salido.
- Comprobado: sintaxis y la lógica con datos de mentira (39 no, 40 sí, ya visto no, otra cuenta no). Sin probar en el móvil de Javi.
- En Supabase solo consultas de lectura (nada cambiado).

### 02/01/2027 — Claude terminal — Inicio: aros al azar de verdad, cada círculo por su cuenta (`index.html`)
- El usuario vio que con solo un aro y sin repetir parecía que iba pasando de uno a otro. Ahora cada círculo tiene o no aro a cara o cruz:
  pueden salir dos, uno, ninguno o los tres. `igPick()` saca un número del 0 al 7 y `igCir()` mira un bit por círculo. Ya no se guarda nada en `localStorage`.
- Comprobado: solo la sintaxis. Sin probar en móvil real.

### 02/01/2027 — Claude terminal — Inicio: el aro naranja de los círculos sale al azar (`index.html`)
- Lo pidió el usuario: que sea como una «historia» distinta cada vez que entra a la app. Le pregunté y eligió el aro (sabe que deja de avisar de algo real).
- `igCir()` ya no mira si hay bebidas de hoy en el Mapa ni saldos en Cuentas (tampoco llama a `ctLoad()`): pone la clase `on` al círculo número `igR`
  (0 Juegos, 1 Mapa, 2 Cuentas). `igPick()` lo elige al azar al cargar la app y cada vez que vuelve a primer plano (`visibilitychange`), y nunca
  repite el de la vez anterior (se guarda en `localStorage`, clave `igR`).
- Comprobado: solo la sintaxis. Sin probar en móvil real.

### 01/01/2027 — Claude terminal — Inicio: fila de círculos (Juegos, Mapa, Cuentas) y hoja al pulsar el «+» (`index.html`)
- El usuario veía demasiados iconos arriba a la derecha; le enseñé dos maquetas y eligió esta (la idea de llevar purito y pota al «+» es suya).
- **Barra de arriba**: solo el título, la racha y el corazón. Fuera `#topJuegos`, `#topMapa` y `#ctBtn`.
- **Fila de círculos en Inicio** (`#igCir`, `igCir()` desde `ve()`): Juegos, Mapa y Cuentas con el nombre debajo. Aro naranja (clase `on`) en Mapa si
  alguien que no eres tú ha apuntado algo hoy, y en Cuentas si `ctSaldos()` dice que debes o te deben (para eso `igCir()` llama a `ctLoad()` la
  primera vez, y `ctLoad()` vuelve a pintar los círculos al terminar). Solo se ve en Inicio.
- **El «+»** (`#plusBtn`, ya sin `data-go`) abre una hoja desde abajo (`#plusSheet`, con `ie()`, así que «atrás» la cierra): botón grande
  «Apuntar bebida» (lleva `data-go="nuevo"`, así que sigue abriendo la cámara en el mismo toque) y debajo Purito y He potado con − y +
  (mismos `#ipMinus`, `#ipPlus`, `#ivMinus`, `#ivPlus` de antes; `igAct()` se llama ahora desde `me()`). Ya no están en el feed.
  **Ojo: apuntar una bebida es ahora un toque más** (el usuario lo sabe). Sin sesión, el «+» va directo a «Apuntar» como antes.
- Probado en local con datos de mentira (Inicio claro y oscuro, hoja abierta, «Apuntar bebida», pulsar + y − sin errores). Sin probar en móvil real.

### 01/01/2027 — Claude terminal — Purito y pota con − y + a la vista; Juegos y Mapa en la barra de arriba (`index.html`)
- El usuario no encontraba Juegos ni Mapa con el menú del título y pidió que purito y potar estén visibles y se puedan sumar y restar
  («iremos borrachos»). **Quitado el menú del título** (`#igMenu`, `#igMenuBtn`). No volver a esconder estas cosas en menús.
- **Arriba del feed de Inicio** (`#igAct`, lo pinta `igAct()` desde `ve()`): dos contadores con − y +.
  - Purito: el número son tus puritos de hoy; + apunta uno (hace `click` en `#puroBtn`), − quita el último de hoy. Solo sale si hay puritos (`PUROK`).
  - Pota: 1 si tienes puntos borrados en las últimas 12 horas, 0 si no; + es el «He potado» de siempre (con su pregunta de confirmación);
    **− es nuevo: devuelve los puntos** (pone `sin_puntos = false` en tus bebidas de las últimas 12 horas). Ojo: no se ha probado contra Supabase real.
- **Barra de arriba**: iconos de Juegos (`#topJuegos`, el dado) y Mapa (`#topMapa`) antes del corazón, en todas las pantallas. El botón «Mapa» del perfil se queda.
- Los botones viejos (`#puroBtn`, `#potaBtn`, `#juegosBtn`, `#mapBtn`) siguen ocultos en la página porque los nuevos les hacen `click`.
- Probado en local con datos de mentira (solo el aspecto). Sin probar en móvil real.

### 01/01/2027 — Claude terminal — Inicio sin fila de botones: menú en el título y Mapa en el perfil (`index.html`)
- Lo pidió el usuario (que no rompan la estética de red social). Ya no se ve la fila con purito, potar, juegos y mapa.
- **Menú del título**: en Inicio, al tocar «¡Al lío!» o la flechita (`#igMenuBtn`) sale un menú (`#igMenu`) con «Purito» y «He potado» juntos y,
  tras una línea, «Juegos». «Purito» solo sale si los puritos están disponibles (igual que antes el botón). Se cierra al tocar fuera.
- **Mapa**: botón «Mapa» (`#pMapa`) en tu propio perfil, junto a Calendario y Ligas.
- Los botones de antes (`#puroBtn`, `#potaBtn`, `#juegosBtn`, `#mapBtn`) siguen en la página, ocultos con CSS: el menú les hace `.click()`,
  así que lo que hace cada uno no ha cambiado. En `.ligaRow` solo queda a la vista el selector de año del Ranking.
- Probado en local con datos de mentira (menú abierto, Juegos desde el menú, perfil con Mapa). Sin probar en móvil real.

### 01/01/2027 — Claude terminal — Quitada la fila de «historias» de Inicio (`index.html`)
- Lo pidió el usuario (la app no tiene historias). Fuera `#stories`, `igSt()` y su CSS (`.stories`, `.story`). El resto del rediseño sigue igual.
- Comprobado: sintaxis. No hace falta tocar la copia `antes-instagram`.

### 01/01/2027 — Claude terminal — Rediseño de la app al estilo Instagram (`index.html`)
- Lo pidió el usuario: que se parezca lo más posible a Instagram (feed, notificaciones, perfil, y quiniela/ranking «donde Instagram»).
- **Copia de antes: etiqueta git `antes-instagram` (commit `8867cc7`). Si el usuario dice «vuelve», hay que restaurar `index.html` a esa etiqueta**
  (`git checkout antes-instagram -- index.html`, commit nuevo y push). Lo de Supabase no cambia con esto.
- **Barra de arriba**: el nombre a la izquierda (en Inicio, «¡Al lío!» con letra de firma, fuente Grand Hotel de Google Fonts); a la derecha la racha,
  el corazón (notificaciones, antes campana a la izquierda; sigue siendo `#bellBtn` y `#bellDot`) y «Cuentas» (`#ctBtn`, antes en la barra de abajo).
- **Barra de abajo**: cinco iconos sin texto: Inicio, Ranking, «+» (icono normal, ya no es el círculo grande), Quiniela y el perfil
  (`#meBtn`, antes arriba a la derecha). Con el perfil abierto la barra sigue visible (`body.pOpen`, lo pone `re()`).
- **Inicio**: fila de «historias» arriba (`#stories`, `igSt()`): tú y quien haya apuntado algo hoy, con aro de color; al tocar abre su perfil.
  Las publicaciones (`be()`) van a todo el ancho, sin tarjeta: cabecera con foto, mote y sitio; foto; corazón y comentario como iconos;
  «N Me gusta»; mote + descripción; «Ver los N comentarios»; último comentario; y la hora abajo en gris.
- **Notificaciones** (antes «Avisos»): foto de quien lo hace a la izquierda, su mote en negrita, el tiempo corto al lado («3 h», «2 d», `igT()`),
  miniatura a la derecha, y apartados «Nuevas», «Hoy», «Ayer», «Últimos 7 días», «Anteriores». `ye()` añade `q` (quién) a cada aviso.
- **Perfil**: mote arriba con la flecha de volver y la rueda de Ajustes (solo en el tuyo); foto grande con tres números (bebidas, puntos del año,
  racha); botones (Cambiar mote, Cambiar foto, Calendario, Ligas); el medallero en una fila que se desliza; y dos pestañas (`pTab`):
  cuadrícula de fotos de 3 columnas (`#pGrid`, antes «Sus noches» por días) y estadísticas (`#pInfo`: las casillas, «Qué bebe» y los medalleros
  de años pasados). `Me()` (la tarjeta por días) se sigue usando en el calendario.
- **Colores y letra**: fondo blanco (negro en modo oscuro), líneas finas, letra del sistema, botón principal azul. Todo el estilo nuevo va en un
  bloque al final del `<style>`, detrás del comentario `/*IG*/`; lo de antes no se ha borrado, solo queda pisado.
- No tocado: cómo funcionan ranking, quiniela, cuentas, apuntar, mapa, juegos, ajustes y la vista de una foto abierta (solo cambian colores).
- Probado en local con datos de mentira y capturas a tamaño móvil (claro y oscuro): inicio, notificaciones, perfil propio y ajeno, estadísticas,
  ranking, apuntar y foto abierta. **Sin probar en móvil real ni con los datos reales.**

### 01/01/2027 — Claude terminal — Rachas: medallas de 50/75/100/365, aviso de hito a las ligas y recordatorio de las 20:00 (`index.html` + Supabase)
- Lo pidió el usuario (para animar a quien lleva rachas largas; la última medalla de racha era la de 30 días). La idea de dar **puntos extra
  por racha NO está hecha**: el usuario la quiere debatir antes con el grupo.
- **Medallas nuevas** en `MEDS` (todas nivel 5, dato `racha`): `r50` «Medio centenar del tirón», `r75` «Esto ya es oficio»,
  `r100` «Cien días sin fallar», `r365` «El año entero». Nombres aprobados por el usuario; emojis puestos por Claude. Ahora son 50 medallas.
- **Cambio en cómo cuenta la racha de las medallas** (`medSt`): antes solo contaba días seguidos dentro del año, así que el 1 de enero
  todos volvían a 0 aunque su racha real siguiera. Ahora cuenta la racha real aunque venga del año anterior (la mejor racha que llega a
  algún día de ese año). Consecuencia: quien cruce el año con racha larga recibe de golpe en 2027 las medallas de racha que ya le tocan
  (3, 7, 15, 30). Decisión de Claude para que «llevas 32 de 50» cuadre con la racha del ranking; va en línea con «las rachas no se reinician».
  Probado con datos de mentira (31 días de diciembre + 1 y 2 de enero → 33 en 2027 y 31 en 2026). `wrapped.js` no se ha tocado.
- **Supabase, función edge `avisos`** (hecho con la sesión del usuario, «Deploy updates»; ahora 199 líneas):
  - Arriba: `diaApp()` (día de la app, corte a las 06:00 hora peninsular), `diasDe(uid)`, `rachaHasta()`, `HITOS_RACHA = [50, 75, 100, 365]`
    y `RACHA_MIN = 7`.
  - En `if (tipo === "bebidas")`, al principio (dentro de un `try`, para no romper el aviso de «está liado» si falla): si es la primera
    bebida del día y con ella llega a un hito, avisa a sus compañeros de liga (interruptor «X está liado» de Ajustes):
    «🔥 <mote> lleva <N> días seguidos», abre `#ranking`, tag `racha-<id>`.
  - Bloque nuevo `if (tipo === "racha_avisos")`: recordatorio solo para el interesado si bebió ayer, lleva 7 días o más seguidos y hoy
    no ha apuntado nada: «🔥 Llevas <N> días seguidos» / «Hoy todavía no has apuntado nada. ¡No la pierdas!», abre `#nuevo`, tag `racha-hoy`.
    Solo actúa si en la península son las 20 h (o si la fila lleva `forzar = true`). No tiene interruptor en Ajustes (propuesto al usuario).
- **Supabase, SQL aplicado** (para que la tarea programada llegue a la función sin manejar el secreto, se reutiliza `avisar()`):
  ```sql
  create table if not exists public.racha_avisos (id bigint generated always as identity primary key,
    creado timestamptz not null default now(), forzar boolean not null default false, solo uuid);
  alter table public.racha_avisos enable row level security;  -- sin reglas: nadie entra desde la app
  create trigger racha_avisos_avisar after insert on public.racha_avisos for each row execute function public.avisar();
  select cron.schedule('racha-recordatorio', '0 18,19 * * *',
    $$delete from public.racha_avisos where creado < now() - interval '7 days'; insert into public.racha_avisos default values;$$);
  ```
  Dos horas UTC por el cambio de hora; la función descarta la que no cae a las 20 h. Primer recordatorio real: 2/1/2027 a las 20:00.
  - Para probar sin molestar: `insert into public.racha_avisos (forzar, solo) values (true, '<id de usuario>');` (solo avisa a ese usuario, y
    solo si cumple las condiciones). El resultado sale en Edge Functions > avisos > Logs («racha_avisos: bebieron ayer…»).
  - Para quitarlo: `select cron.unschedule('racha-recordatorio');` (y, si se quiere, `drop table public.racha_avisos;`).
- Comprobado: sintaxis de la función, y una prueba forzada con un usuario inexistente (log: «bebieron ayer 5, ya han apuntado hoy 5,
  recordatorios 0», sin enviar nada). Las bebidas apuntadas después de publicar siguen respondiendo 200. **Sin ver un envío real** de hito ni de recordatorio.

### 01/01/2027 — Claude terminal — «X está liado» dentro de la app: las mismas frases que el aviso al móvil (`index.html`)
- Lo pidió el usuario. Función nueva `lioTxt(b)` con la lista `LIO_FR` (las mismas 8 frases que `FRASES` en la función edge `avisos`; si se
  cambia una lista, cambiar la otra). La usan el mensaje que sale con la app abierta y la lista de Avisos (campana).
- La frase se elige por el número de la bebida (`id`), no al azar, para que en la lista de Avisos cada entrada diga siempre lo mismo.
  Por eso puede no coincidir con la frase del aviso que llegó al móvil por esa misma bebida.
- No tocado: los textos de Ajustes («X está liado», «Sonido de "X está liado"»). Comprobado: sintaxis. Sin ver en real.

### 01/01/2027 — Claude terminal — Aviso «X está liado» al móvil: frase al azar (solo Supabase, función edge `avisos`)
- Lo pidió el usuario (el aviso decía siempre lo mismo) y aprobó las frases. Hecho con su sesión en Supabase > Edge Functions > `avisos` > Code,
  publicado con «Deploy updates» (comprobado al recargar: el código guardado lleva el cambio; 141 líneas).
- Solo se tocó el bloque `if (tipo === "bebidas")`: el título, que era siempre «🍻 <mote> está liado», ahora es «🍻» + una al azar de:
  «<mote> ha empezado su noche», «ya está liado», «ha abierto la veda», «se ha puesto al lío», «ya va con la primera», «ha salido de caza»,
  «ha dicho que solo una», o «Ojo, que <mote> ya ha empezado» (lista `FRASES`; para añadir o quitar, editar ahí).
- El cuerpo sigue siendo el icono de la bebida + «En <lugar>»; sin ubicación queda solo el icono (antes añadía «Acaba de empezar la noche»,
  que repetía lo del título). A quién se avisa, cuándo (primera foto en 8 h) y el resto de avisos no cambian.
- El aviso dentro de la app abierta (`index.html`, «<mote> está liado») y la lista de Avisos no se han tocado.
- Sin probar un envío real: se verá cuando alguien suba su primera foto de la noche.

### 01/01/2027 — Claude terminal — Apuntar bebida: en Android el «+» abría la galería; botón único solo en iPhone (`index.html`)
- **Fallo (lo vio el usuario en un Android)**: con `accept="image/*,video/*"` Chrome de Android no abre la cámara, abre el selector de archivos/galería.
- **Arreglo**: el HTML vuelve a tener `#photo` solo fotos («Foto») y `#video` solo vídeo («Vídeo (10 s)»), que en Android abren la cámara
  directamente. Solo en iPhone/iPad (`camUni`) se unen al cargar: clase `.media.uni`, los dos inputs aceptan foto y vídeo y el texto es «Foto o vídeo».
- En Android el «+» abre la cámara de fotos; para vídeo hay que salir de la cámara (atrás) y tocar «Vídeo (10 s)». Android no tiene
  una forma de abrir desde una web la cámara con foto y vídeo a la vez.
- Comprobado: sintaxis. **Sin probar en móvil real.**
- El pendiente de las frases del aviso ya está hecho (entrada de arriba).

### 01/01/2027 — Claude terminal — Apuntar bebida: el «+» abre la cámara del móvil directamente (`index.html`)
- Lo pidió el usuario. Los botones `[data-go="nuevo"]` llevan un `click` más que hace `m("#photo").click()` en el mismo toque (tiene que
  ser dentro del toque, si no el móvil no deja abrir la cámara; por eso no va en `camIn()`, que corre después con el cambio de pantalla).
  Solo si hay sesión y no hay ya una foto o vídeo a medias.
- Si se cancela la cámara, queda la pantalla con el botón «Foto o vídeo» para volver a abrirla.
- Comprobado: sintaxis. **Sin probar en móvil real.**

### 01/01/2027 — Claude terminal — Apuntar bebida: un solo botón «Foto o vídeo» (`index.html`)
- Lo pidió el usuario: foto y vídeo en la misma cámara. `#photo` y `#video` aceptan ahora `image/*,video/*` y comparten el mismo
  `onchange`, que mira el tipo del archivo para saber si es foto o vídeo. Solo se ve `#photoBox` («Foto o vídeo», a todo el ancho);
  `#videoBox` solo aparece con la vista previa cuando lo elegido es un vídeo («Cambiar vídeo», que abre la misma cámara).
- En iPhone se abre la cámara con el selector Foto/Vídeo. En Android, Chrome puede enseñar antes un menú pequeño (cámara / videocámara).
- Comprobado: sintaxis. **Sin probar en móvil real.**

### 01/01/2027 — Claude terminal — Apuntar bebida: fuera la cámara propia, se usa la cámara del móvil (`index.html`)
- **Lo pidió el usuario**: en iPhone la cámara propia (`getUserMedia`, del 18/12) pedía permiso cada vez (iOS no lo guarda para las webs
  ni las apps de pantalla de inicio; no se puede arreglar desde la app), no dejaba hacer zoom y grababa los vídeos sin sonido.
- Quitado todo `#cam`: `camOn`, `camEl`, `camShot`, `camRecGo`, `camRecEnd`, `camDone`, `camKill`, `camCan`, su CSS (`.cam`, `#camBtn`, `#camTip`)
  y el aviso de `visibilitychange`. La app ya no pide permiso de cámara ni de micrófono en ningún sitio.
- Ahora al pulsar «+» (paso `cam`) salen solo los dos botones de siempre, «Foto» y «Vídeo (10 s)», que son los `<input type="file" capture>`
  y abren la cámara del propio móvil (con zoom, flash, sonido…). Al volver con la foto o el vídeo se pasa al paso `tipo` y luego `resto`,
  igual que antes (`camPick()`, llamada desde los `onchange` de `#photo` y `#video`). Tocar la vista previa vuelve a abrir la cámara.
- Se mantienen `camStep`, `camDrop` (descartar al salir sin enviar), `camIn` y `camOff` (ya solo limpia el paso `fin`).
- El vídeo sigue recortándose a 10 s al subir (código de siempre del botón `#go`), porque la cámara del móvil no corta sola.
- Un toque más que antes: hay que elegir «Foto» o «Vídeo» antes de que se abra la cámara.
- Comprobado: sintaxis (`node --check`). **Sin probar en móvil real**: falta que el usuario lo pruebe en iPhone y Android.
- La versión con cámara propia queda en el commit anterior (`5d139cb`) por si hiciera falta consultarla.

### 01/01/2027 — Claude terminal — El año cambia a las 06:00 (la Nochevieja ya no sale partida) y «Medallero 2026» en el perfil (`index.html`)
- **Problema**: las noches de la app van de 06:00 a 06:00 (`u`), pero el año se cortaba a las 00:00 del 1 de enero, así que la noche
  del 31/12 al 1/1 salía partida: lo de antes de las doce en 2026 y lo de después en 2027 (ranking, puntos, medallas, perfil).
- **Arreglo**: función nueva `yrN()` = año «de la app» (el de hace 6 horas). `yr0()` es ahora el 1 de enero a las 06:00, y `rkMin`,
  `rkVis`, `rkSet`, el selector de año, «puntos en <año>» del perfil y las medallas usan `yrN()`. Toda la Nochevieja cuenta para 2026.
- La vista «semana» ya no se recorta al empezar el año (antes `Math.max(U(I), yr0())`): enseña la semana entera aunque cruce de año.
  «Día» y «mes» empiezan solos después del corte. Los años pasados del selector van de 1/1 06:00 a 1/1 06:00.
- **Medallero de años pasados**: `medSt(quien, anio)` acepta un año; `medDraw` pinta debajo del medallero, en `#pMedsOld`, un bloque
  «Medallero <año>» por cada año anterior con medallas, solo con las conseguidas (la más alta de cada categoría y «3/7»). Al tocarlas,
  `medGrp(G, st, true)` no enseña «Siguiente» ni «Llevas N». El medallero del año en curso sigue igual y empieza de cero.
- Ojo: la medalla «Campanadas» (madrugada del 1 de enero) cae ahora en el año que termina: la de anoche sale en el Medallero 2026.
- Avisos de logro: la clave `allio_med_<año>_<id>` usa `yrN()`. Limpieza única (`allio_medfix27_<id>`): quita de la lista de 2027 las
  medallas marcadas entre las 00:00 y las 06:00 del 1/1 que ya no cuentan para 2027, para que avisen cuando se ganen de verdad.
- Comprobado: sintaxis del script (`node --check`). Sin probar con datos reales en local (no hay `.env` en este ordenador).
- No tocado: `wrapped.js` y lo que se calcule en Supabase.

### 30/12/2026 — Claude terminal — Publicación atascada: revisado otra vez y relanzada (solo `CAMBIOS.md`)
- A las 19:00 (hora española) no había nada en cola: las seis publicaciones del día (#102 a #107) constan canceladas y ninguna llegó
  a recibir máquina. #105 y #107 se cancelaron a mano a los 2 min y a los 5 s, así que no prueban si `ubuntu-24.04` arregla algo.
- Facturación mirada con la sesión del usuario: los $0.68 que salen son el uso bruto de Actions de `al-lio` en diciembre, descontado
  entero ($0 a pagar, sin próximo pago). No es la causa. Sin avisos en la pestaña Actions.
- GitHub tuvo una incidencia de Actions («Delays in Actions runner group updates») de 13:13 a 17:21; los atascos empezaron a las 17:40.
  Sospecha: coletazos de eso. Sin confirmar.
- Este commit sirve para relanzar la publicación de lo pendiente (quiniela de Nochevieja). Dejarla esperar, sin cancelarla ni encadenar pushes.
- **Resultado: la #108 estuvo 45 min en «Queued» y luego salió sola (trabajo de 31 s, ✓).** Web publicada a las 19:50 con la quiniela de
  Nochevieja (comprobado: sale «Puedes apostar hasta el jueves a las 10:00»). El atasco era de GitHub (no daba máquina), no del repo.
  **Si vuelve a pasar: no cancelar ni volver a subir; cada push cancela la que espera y por eso las de la tarde no salieron nunca.**
- En Billing > Budgets la cuenta tiene tope de $0 en Actions («Usage blocked»): es lo normal en cuenta gratuita y no impide publicar. No tocar.
- Pendiente (menor): GitHub avisa de que `configure-pages@v5`, `deploy-pages@v4` y `upload-pages-artifact@v4` usan Node 20 (obsoleto);
  hoy funcionan. Se quita subiéndolas de versión en `publicar.yml`.
- `ubuntu-24.04` se queda puesto (funciona igual que `ubuntu-latest`; no fue lo que arregló el atasco).

### 30/12/2026 — Claude terminal — Publicación atascada en GitHub: se pide `ubuntu-24.04` en vez de `ubuntu-latest` (`.github/workflows/publicar.yml`)
- Las publicaciones #102, #103 y #104 se quedaron «Queued» («Waiting for a runner to pick up this job») más de 25 min cada una.
  GitHub tuvo ese día un incidente de Actions. Cuenta revisada con el usuario: sin avisos, sin problemas de pago, Actions activado.
- Prueba: `runs-on: ubuntu-24.04` por si el atasco es solo de la etiqueta `ubuntu-latest`. Si no cambia nada, se puede volver a `ubuntu-latest`.
- Ojo: cada push cancela la publicación que esté en cola (`cancel-in-progress`); no encadenar reintentos.

### 30/12/2026 — Claude terminal — Quiniela: solo esta semana se apuesta hasta el jueves 31 a las 10:00 y cuenta desde ahí (`index.html` + SQL)
- Lo pidió el usuario (Nochevieja). Solo la jornada `2027-01-01`: se puede apostar desde el 30/12 hasta el jueves 31/12 a las 10:00, y
  cuentan las bebidas del jueves 31/12 a las 10:00 al lunes 4/1 a las 10:00. Resultados, como siempre, el lunes a las 12:00.
- `index.html`: constantes `QN_ESP` (la jornada) y `QN_ESP_A` (jueves 31 10:00) y función `qnIni(jor, def)` justo antes de `qnCal()`.
  `qnCal()` devuelve esa jornada mientras sea antes del lunes 4/1 12:00; `qnGan()` usa `qnIni` para contar desde el jueves.
  Texto de arriba esa semana: «Puedes apostar hasta el jueves a las 10:00». A partir del jueves 7/1 todo vuelve a lo normal solo;
  no hace falta quitar nada (se puede limpiar cuando se quiera, pero `qnIni` debe seguir para que esa quiniela se cuente bien).
- Efecto de paso: los resultados de la quiniela del 25/12 ya no se ven en la pestaña (ahora sale la de esta semana abierta).
- **Supabase (aplicado el 30/12 por Claude terminal desde el SQL Editor, con la sesión del usuario; «Success»)**, cinco reglas sobre
  `public.quinielas`, todas solo para la jornada `2027-01-01`:
  - `quiniela_finde31_ins` / `quiniela_finde31_upd`: dejan guardar la fila propia hasta `2026-12-31 10:00+01`.
  - `quiniela_finde31_tope_ins` / `quiniela_finde31_tope_upd` (restrictivas): impiden guardar esa jornada después de esa hora
    (sin ellas, las reglas normales dejarían apostar hasta el viernes 10:00).
  - `quiniela_finde31_ver`: los de tu liga ven tu apuesta desde el jueves 10:00 (la regla normal `quinielas_ver` espera al viernes 10:00).
  - Para quitarlas (cuando pase): `drop policy quiniela_finde31_ins on public.quinielas;` y lo mismo con `_upd`, `_tope_ins`, `_tope_upd`, `_ver`.
- **Aviso al móvil, solo esta semana (Supabase, aplicado el 30/12 por Claude terminal, lo pidió el usuario)**: el de «¿Aún no has jugado
  la quiniela…?» sale el jueves 31/12 a las 09:30 en vez del viernes. Tres cosas en pg_cron:
  - Tarea nueva `quiniela-aviso-jueves31` (`30 8 31 12 *`, UTC): llama a `avisar_wrapped(mote, 'quiniela')` para los de La cabaña sin
    apuesta de la jornada `2027-01-01` y se borra sola. No usa `avisar_quiniela()` (esa solo actúa los viernes y no se ha tocado).
  - `quiniela-aviso` (la de los viernes) está **pausada** (`active = false`) para que no avise el viernes 1/1 con la quiniela cerrada.
  - Tarea nueva `quiniela-aviso-reactivar` (`0 12 2 1 *`): el sábado 2/1 la vuelve a activar y se borra sola.
    **Ojo: si el viernes 8/1 no llega el aviso, mirar que `quiniela-aviso` esté activa**:
    `select cron.alter_job((select jobid from cron.job where jobname='quiniela-aviso'), active := true);`
  - Comprobado sin enviar: la lista de quién lo recibiría sale bien. Sin ver el envío real.
- Probado `qnCal()` con fechas simuladas (mié 30 → abierta; jue 31 10:00 → juego; lun 4 10:00 → recuento; 12:00 → final; jue 7 08:00 → la
  siguiente, normal). Sin probar un guardado real.

### 29/12/2026 — Claude terminal — Repaso de seguridad: huellas en las librerías externas y tope a los recibos (`index.html`, `wrapped.html`, `cuentas.sql`)
- Lo pidió el usuario. Revisado: sin claves en el repo ni en su historial; ningún `innerHTML` con datos de usuarios; las 13 tablas con RLS,
  ninguna regla para `anon` ni abierta con `true`; todos los buckets privados; `avisar_wrapped` y `avisar_quiniela` no los puede llamar
  ningún usuario.
- Las tres librerías de jsdelivr (supabase-js 2.45.4, leaflet 1.9.4, markercluster 1.5.3) llevan ahora `integrity` (sha384) y
  `crossorigin="anonymous"`. **Ojo: si se cambia la versión de una, hay que recalcular su huella o la app no arranca**
  (`curl -s <url> | openssl dgst -sha384 -binary | openssl base64 -A`).
- **Supabase (aplicado el 29/12 por Claude terminal, con el visto bueno del usuario)**: bucket `recibos` con `file_size_limit` 5 MB y solo
  `image/jpeg` (antes sin tope). La app ya sube los recibos como JPG reducido.
- El usuario decidió dejar como están: las reglas de `gastos`/`gastos_pagos` (no exigen compartir liga con la gente del gasto) y que
  `wrapped-foto.jpg` y el código del wrapped sean visibles en el repo público.

### 29/12/2026 — Claude terminal — Cuentas: totales arriba, historial y deshacer un «Pagado» (`index.html`, `cuentas.sql`)
- Lo pidió el usuario. Arriba del todo, dos casillas (`.stats`): «debes en total» y «te deben en total».
- Los gastos ya saldados dejan de salir en la lista: van a «Historial de pagos y cobros» (botón al final, `ctHist`), junto con los pagos
  («Le pagaste X a Fulano» / «Fulano te pagó X») y un botón «Deshacer» en cada pago (borra la fila de `gastos_pagos`; la deuda vuelve).
  Un gasto cuenta como saldado para quien lo mira (`ctHecho()`) si con cada persona con la que le toca cuentas en ese gasto hay un
  «Pagado» posterior al gasto. Ojo: si se edita un gasto después de saldarlo, la diferencia sale en «Tus cuentas» pero el cuadro sigue en el historial.
- La tarjeta de un gasto ahora la pinta `ctCard(x)`.
- **Supabase (aplicado el 29/12 por Claude terminal, con la sesión del usuario y su visto bueno; todo respondió «Success»)**:
  - Regla `gastos_pagos_borrar` cambiada a `using (auth.uid() = de or auth.uid() = a)`: cualquiera de los dos puede deshacer un «Pagado».
  - **Aviso al móvil al meterte en un gasto.** Los avisos salen así: disparador `avisar()` (en `bebidas`, `likes`, `comentarios`) → llama a
    la función edge `avisos` con `{tipo: <tabla>, record: <fila>}` → esta decide a quién y manda el push. Hecho: disparador nuevo
    `gastos_avisar` (after insert en `public.gastos`, misma `avisar()`) y, en la función edge `avisos`, un bloque nuevo
    `if (tipo === "gastos")` antes del `return ok()` final: avisa a pagador y miembros menos al autor, título
    «💸 <mote> te ha metido en un gasto», cuerpo «<concepto> · <total> €», abre `#cuentas`, tag `gasto-<id>`. No mira los ajustes de
    avisos (no hay interruptor para gastos). Publicado con «Deploy updates». El resto de la función no se tocó.
    Para quitarlo: `drop trigger gastos_avisar on public.gastos;`
  - Sin probar un envío real: el primero será cuando alguien apunte un gasto con otra gente dentro.
- Probado con datos de mentira en node (totales, saldar, historial, deshacer). Sin ver en real.

### 29/12/2026 — Claude terminal — Cuentas: nombres más fuertes en «Tus cuentas» (`index.html`)
- Lo pidió el usuario. En la lista de abajo, el mote va en negrita fuerte y algo más grande (`.ctWho b`), la cantidad como estaba
  (`.ctWho span`) y las palabras de relleno («Le debes», «a», «te debe») en gris y sin negrita. Sin ver en real.

### 29/12/2026 — Claude terminal — Apartado nuevo «Cuentas» (tipo Tricount) (`index.html` + `cuentas.sql`)
- Lo pidió el usuario. En la barra de abajo, «Cuentas» (icono de moneda) ocupa el sitio de «Juegos»; Juegos queda solo arriba (`#juegosBtn`).
  Vista `#v-cuentas` / `#ctBox`, título en `l.cuentas`, se pinta desde `he()` con `ctDraw()`. Todo el código lleva prefijo `ct` y va justo
  antes de `qnCal()`; los estilos `.ct…` van al final del `<style>`.
- Qué hace: cada gasto es un cuadro (nombre, quién pagó, total, gente dentro con lo que debe cada uno). «Añadir gasto»: nombre, quién pagó,
  quién está dentro (botones con los motes de la gente de mis ligas), reparto «A partes iguales» (total entre todos, contando al que paga) o
  «Desigual» (el que apunta escribe lo que cada uno le debe al que pagó; admite 3,40 y 3'40) y «Añadir recibo» (foto). Se puede guardar solo
  con el recibo y sin cantidades: el cuadro dice «Cuentas por echar» y luego se rellena con «Editar». Editar y borrar: quien lo apuntó o quien pagó.
- Abajo, «Tus cuentas»: «Le debes X a Fulano» / «Fulano te debe X», neto por persona, con botón «Pagado» (pide confirmación y guarda un pago
  por ese importe; lo puede pulsar cualquiera de los dos). Cada uno ve solo lo suyo: lo calcula `ctSaldos()` con lo que Supabase le deja leer.
- **Supabase (aplicado el 29/12 por Claude terminal desde el SQL Editor, con la sesión del usuario; respondió «Success» y se comprobó que
  están las 7 reglas de las tablas, las 3 de `recibos`, el bucket privado y los permisos de `authenticated`)**: `cuentas.sql` (en el repo; no se publica).
  Crea `public.gastos` (`pagador`, `miembros uuid[]`, `partes jsonb` {id: lo que debe al pagador}, `recibo` = ruta), `public.gastos_pagos`
  (`de`, `a`, `importe`), sus reglas (un gasto lo ven autor, pagador y miembros; un pago, los dos implicados) y el bucket privado `recibos`
  (cada uno sube a `<su id>/…jpg`; lo ven los del gasto, con enlace firmado).
- Probado con datos de mentira en node (crear gasto desigual e igual, saldos de cada persona, «Pagado»): bien. Sin probar en real: nada contra
  Supabase, ni la subida ni la vista del recibo, ni cómo queda en pantalla.
- No hecho (no pedido): avisos al móvil al añadir un gasto, historial de pagos y deshacer un «Pagado» (se borraría la fila en `gastos_pagos`).

### 29/12/2026 — Claude terminal — Pantalla principal: fuera «Todas mis ligas», fila de botones reordenada (`index.html`)
- Lo pidió el usuario (solo usa una liga). Se quita el botón `#ligaBtn` de la fila de arriba (`#ligaRow`) y su código. Las ligas se siguen
  viendo desde el perfil (botón «Ligas», `#pLigas`) y la pantalla de ligas no se ha tocado, tampoco la opción «Todas mis ligas» de dentro.
- La fila queda: purito, pota, hueco (`.ligaSp`, `flex:1`), [año del ranking cuando toca], juegos (`#juegosBtn`, nuevo, mismo dado) y mapa.
- **A medias a propósito:** «Juegos» sigue también en la barra de abajo. El usuario quiere poner ahí un apartado tipo Tricount y lo va a
  explicar; cuando exista, sustituye a ese botón de abajo. No quitarlo antes para no dejar un hueco en la barra.
- Comprobada solo la sintaxis; sin ver en real (en local faltan las claves).

### 29/12/2026 — Claude terminal — Perfil: dato nuevo «quinielas ganadas» (`index.html`)
- Lo pidió el usuario. En el perfil (`Ze()`, caja `#pStats`), tras «noches de lío», sale una casilla más: «2/5 · quinielas ganadas»
  (ganadas / jugadas). Solo en perfiles de gente de La cabaña. Ganadas = las de `qnGan()` (las mismas que dan +0,5). Jugadas = jornadas
  ya terminadas (lunes 12:00 pasado) en las que apostó; la que está en curso no cuenta hasta que salgan los resultados.
- Comprobado solo que el código no tiene errores de sintaxis; sin ver en real (en local faltan las claves).
- Pendiente: el usuario quiere un apartado tipo Tricount (repartir gastos). Claude le ha dado una propuesta; aún no hay nada hecho.

### 28/12/2026 — Claude terminal — Quiniela: se abre el jueves a las 08:00 en vez de a las 18:00 (`index.html` + SQL)
- Lo pidió el usuario: solo se adelanta la hora desde la que se puede apostar. `qnCal()`: `ju.setHours(8…)`. No cambia nada más: se apuesta
  hasta el viernes 10:00, cuentan las bebidas del viernes 10:00 al lunes 10:00 y los resultados salen el lunes 12:00. Textos: «La próxima se
  abre el jueves a las 08:00» y el de «no apostó nadie». Efecto de paso: los resultados de la semana anterior se ven hasta el jueves 08:00.
- Probado `qnCal()` con fechas simuladas (jueves 07:59 → «final»; 08:00 → «abierta»; viernes 10:00 → «juego»). Sin ver en real.
- **Supabase (aplicado el 28/12 por Claude terminal desde el SQL Editor, con la sesión del usuario; respondió «Success»)**: la tabla
  `quinielas` solo dejaba guardar desde el jueves 18:00 (`quinielas_crear` y `quinielas_cambiar`, que no se han tocado). Dos reglas extra que
  se suman a esas: `quiniela_jueves_ins` (insert) y `quiniela_jueves_upd` (update) sobre `public.quinielas`: fila propia, jueves desde
  las 08:00 (hora peninsular) y `jornada` = el día siguiente (el viernes). Sin probar un guardado real: el primero será el jueves 31/12.
  Para quitarlas: `drop policy quiniela_jueves_ins on public.quinielas; drop policy quiniela_jueves_upd on public.quinielas;`

### 25/12/2026 — Claude terminal — Quiniela: solo hoy se puede apostar hasta las 21:00 (`index.html` + SQL)
- Lo pidió el usuario (se levantaron todos tarde). `qnCal()`: la jornada `2026-12-25` sigue en fase «abierta» hasta el viernes 25/12 a las
  21:00 (hora del móvil); el resto de semanas no cambia. Las bebidas siguen contando desde las 10:00 (`cal.a` no se toca).
  El texto de arriba dice ese día «Puedes apostar hasta hoy a las 21:00». Es un apaño de un solo día: se puede quitar cuando se quiera.
- **Supabase**: la tabla `quinielas` solo dejaba guardar hasta el viernes 10:00, así que se le dio al usuario este SQL (dos reglas extra que
  caducan solas a las 21:00; se pueden borrar después con `drop policy`):
  `quiniela_prorroga_ins` (insert) y `quiniela_prorroga_upd` (update) sobre `public.quinielas`: fila propia, jornada 2026-12-25 y
  `now() < '2026-12-25 21:00+01'`. Aplicado el 25/12 a las 20:24 por Claude terminal desde el SQL Editor (el usuario inició sesión). Sin probar un guardado real.

### 22/12/2026 — Claude terminal — Quiniela: nombres y rangos que pidió el usuario (`index.html`)
- Rangos de bebidas entre todos (`QN_TOT`): 25 o menos, 26-40, 41-60, 61-80, 81-95, 96 o más. Los del pico (`QN_PICO`): 7 o menos,
  8-15, 16-24, 25-39, 40 o más. El usuario los dio con huecos y solapes («menos de 25; 26-40», «61-80; 80-95», «menos de 7; 8-15»):
  Claude los cerró así para que no quede ningún número fuera. Sustituyen a los puestos esa misma mañana (nadie había apostado aún).
- Nombres nuevos desde la jornada del 25/12 (`QN_NOM`): «Más bebidas en la jornada», «El MVP de la jornada» (más puntos),
  «La bebida de la jornada», «La jornada en números totales». «¿Quién apunta la primera del finde?» no cambia.
- Los duelos pasan a llamarse careos: título «Careos de la semana» (`h2.qnSec`) y debajo «Careo primero: X vs Y», «Careo segundo: Z vs A».
  El suelto: «El pico de la jornada: X. ¿Cómo jugará?» (el nombre lo añadió Claude para que se sepa de quién se habla; cuenta bebidas).

### 22/12/2026 — Claude terminal — Quiniela: duelos y «el que queda de pico» (`index.html`)
- Desde la quiniela del 25/12, además de las cinco preguntas de siempre, salen los duelos: se sortea a la gente de La cabaña por parejas
  («Duelo: X contra Y. ¿Quién bebe más?», por número de bebidas; si empatan valen los dos) y, si son impares, del que queda suelto se
  pregunta cuántas bebidas apunta en el finde (`QN_PICO`: menos de 4, 4-6, 7-9, 10-13, 14 o más; rangos puestos por Claude).
  Con cinco miembros: 2 duelos + 1 pico, o sea 8 preguntas.
- El sorteo lo hace `qnQs(jornada)`: baraja a los miembros con la fecha del viernes como semilla, así a todos les sale lo mismo y cambia
  cada semana. No se guarda en Supabase. Ojo: si alguien entra o sale de La cabaña a mitad de semana, el sorteo de esa semana cambia.
- Las preguntas ya no se leen de `QN` directamente sino de `qnQs(jornada)` (en `qnDraw()` es `QS`): las jornadas anteriores al 25/12
  siguen con las cinco de antes, para no cambiar sus aciertos. Claves nuevas en `picks`: `d0`, `d1`… (id del elegido) y `pico` (`k0`…`k4`).
- En el marcador en vivo, los duelos enseñan quién va ganando y el pico cuántas lleva.
- Probado el sorteo con datos inventados. **Sin ver en real** hasta que se abra el jueves 24/12 a las 18:00.

### 22/12/2026 — Claude terminal — Quiniela: más rangos en «¿Cuántas bebidas caen entre todos?» (`index.html`)
- El primer finde cayeron más de 35 y el tope era «35 o más». Rangos nuevos (`QN_TOT`, claves `t0`…`t6`): menos de 20, 20-29, 30-39,
  40-49, 50-59, 60-74 y 75 o más. Valen desde la quiniela del 25/12.
- La quiniela del 18/12 se sigue contando con los rangos viejos (`QN_TOT_V`, claves `a`…`d`; corte en `QN_TOT_D` = 24/12),
  para que no cambien sus aciertos ni su ganador. No hace falta tocar Supabase.
- Sin ver en real hasta que se abra el jueves 24/12 a las 18:00.

### 18/12/2026 — Claude terminal — Fotos de perfil: verla en el perfil y cambiarla desde la app (`index.html`)
- Al abrir el perfil de alguien, su foto sale arriba a la derecha, junto a «Volver» (`#pAv`, 56 px). Si no tiene foto, no sale nada.
- Después (mismo día): la foto del perfil ya no va junto a «Volver»; va a la derecha del nombre y de los botones (`.pHead`, 92 px),
  y al tocarla se abre en grande (`#avBig`; se cierra tocando o con el botón de atrás del móvil: usa `ie()`/`ce()` como las demás hojas).
- En tu propio perfil hay un botón «Cambiar foto» (`#editFoto`): eliges una imagen del móvil, se recorta al cuadrado del centro,
  se reduce a 400×400 y se sube a `perfiles/<tu id>.jpg`.
- **SQL ya ejecutado** en Supabase el 18/12 (Claude terminal desde el Chrome del usuario, con su permiso). El botón «Cambiar foto»
  está **sin probar** con una subida real: que lo pruebe el usuario en su móvil.
  `create policy "perfiles: subir la mia" on storage.objects for insert to authenticated with check (bucket_id = 'perfiles' and name = auth.uid()::text || '.jpg');`
  `create policy "perfiles: cambiar la mia" on storage.objects for update to authenticated using (bucket_id = 'perfiles' and name = auth.uid()::text || '.jpg') with check (bucket_id = 'perfiles' and name = auth.uid()::text || '.jpg');`
- Las cinco fotos se han vuelto a subir (400×400) con el montaje entero, no solo la cara, como pidió el usuario. Ojo: el panel de
  Supabase no sustituye un archivo con el mismo nombre, lo guarda como `<id> (1).jpg`; hay que borrar el viejo antes de subir.

### 18/12/2026 — Claude terminal — Fotos de perfil (`index.html`)
- Donde salía la inicial de cada uno (cabecera de cada foto en Inicio, lista de Colegas y botón de arriba a la derecha) sale su foto de
  perfil si la tiene; si no, la inicial como siempre. Funciones `avLoad()` (pide enlaces firmados de 24 h) y `avFill()`.
- Las fotos van en Supabase > Storage > almacén privado `perfiles`, un archivo `<id de usuario>.jpg` por persona (256×256).
  Nadie sube desde la app: se suben a mano en el panel, como las canciones. **Nunca al repo** (es público y son fotos de gente).
- **SQL ya ejecutado** en Supabase el 18/12 (lo hizo Claude terminal desde el Chrome del usuario, con su permiso):
  `insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types) values ('perfiles','perfiles',false,1048576,array['image/jpeg']) on conflict (id) do nothing;`
  `create policy "perfiles: leer con sesion" on storage.objects for select to authenticated using (bucket_id = 'perfiles');`
- Subidas el 18/12 las de Javi, Calvo Calvez, marco(s), Pablo P y Panzón gaseoso, recortadas a la cara. Copia en el ordenador del usuario:
  `Fotos perfil/para subir/` (carpeta en `.gitignore`). Para añadir otra: recortarla en cuadrado y subirla como `<id>.jpg`.
- Comprobado en la web: salen las cinco fotos; el resto de usuarios sigue con su inicial.

### 18/12/2026 — Claude terminal — Medallas: categorías nuevas y «La liga de los borrachos» (`index.html`, `wrapped.js`)
- Cervecero, Cubatero, Sumiller y Chupitero pasan de plata a **oro**; la siguiente de cada una (Maestro cervecero, Rey del cubata,
  Barrica de roble, El vicioso) pasa de oro a **diamante**. No cambian las cantidades.
- Nuevas de **plata**, delante de esas: «Aprendiz de cervecero» (75 cervezas, `ce75`), «Aprendiz de cubatero» (60 cubatas, `cu60`),
  «Aprendiz de sumiller» (75 vinos, `vi75`) y «Aprendiz de chupitero» (80 chupitos, `ch80`). Los nombres y emojis los puso Claude:
  el usuario solo dio las cantidades y puede querer cambiarlos. A quien ya llegue a esas cantidades le salta el aviso al abrir la app.
- Nueva medalla de oro para todos los de La cabaña: «La liga de los borrachos» (🚑, `liga1000`), al llegar a 1000 puntos entre todos
  en el año (reglas de La cabaña, `st.liga` en `medSt()`, sin contar los medios puntos de la quiniela). Salta con el aviso normal de medalla.
- `wrapped.js`: copiados los cambios de categoría y las cuatro de plata. **No** tiene «La liga de los borrachos»: el wrapped solo
  carga las bebidas de cada uno. Pendiente si se quiere que salga también allí.

### 18/12/2026 — Claude terminal — Ranking: sin botón de purito y vasos nuevos (`index.html`)
- En Ranking, arriba queda el desplegable de ligas y a su derecha el mapa (y el año si hay varios): el botón de apuntar purito
  ya no sale ahí (`rkVis()`); sigue saliendo en Inicio, Calendario, Mapa y Colegas como antes.
- El vaso (`#vasoArt`, función `vasoSkin()`): en «Bebidas» es una cerveza con capa de espuma con burbujas (`#foamB`); en «Puntos» es un
  whisky-cola (líquido marrón oscuro) con tres hielos flotando (`#iceG`). Puritos y Rachas no cambian. Cuánto se llena no cambia.

### 18/12/2026 — Claude terminal — Apuntar bebida: cámara directa y por pasos (`index.html`)
- **Definitivo**: el usuario lo probó en su móvil el 18/12 y ha dicho que se queda así. La versión de antes sigue en la etiqueta
  de git `antes-camara-directa`, por si hiciera falta consultarla.
- Al pulsar el «+» se abre una cámara dentro de la app (`#cam`, funciones `cam…`, con `getUserMedia`): un toque hace foto, mantener
  pulsado graba vídeo (máx. 10 s, se corta solo). Botones ✕ (cerrar, vuelve a Inicio) y ⟲ (cámara delantera/trasera).
  El micrófono solo se pide al empezar a grabar un vídeo; si no se concede, el vídeo va sin sonido.
- Después sale la vista previa arriba y, debajo, solo los tipos (y la fila de Navidad). Al elegir tipo aparecen variante, descripción, cantidad,
  ubicación y el botón «¡Al lío!». Va con `data-step` en `section.add` (cam → tipo → resto) y CSS que oculta lo demás.
  Tocar la vista previa vuelve a abrir la cámara para repetir.
- Si sales de «Apuntar» sin enviar (atrás u otra pestaña), la foto o el vídeo se descartan (`camDrop()`): al volver a pulsar «+»
  sale la cámara otra vez, no el borrador. Solo en el modo cámara; con el formulario de siempre se conserva como antes.
- Si el móvil no deja abrir la cámara así (sin permiso o sin soporte), sale el formulario de siempre con «Foto» y «Vídeo (10 s)».
- La subida no cambia: la foto o el vídeo grabados pasan por el mismo código de antes (`Qt()` y el botón `#go`).
- Sin probar en móviles reales (iPhone sobre todo). Probado en el Chrome del ordenador con una cámara simulada.

### 18/12/2026 — Claude terminal — Quiniela: clasificación en vivo y «Vuestras jugadas» (`index.html`)
- El marcador en directo ahora es una tabla blanca con borde rojo (`.qnVivo`, blanca también en modo oscuro) y se titula
  «La clasificación en vivo» con un punto rojo que parpadea (`.qnDot`), solo mientras está en juego. En el recuento sigue «Así ha quedado».
- «Las apuestas» pasa a llamarse «Vuestras jugadas» y sale ordenada del 1 al 5 según los aciertos que lleva cada uno en ese momento;
  si empatan, va delante quien más haya bebido ese finde (misma regla que `qnGan()`). Se reordena sola al llegar bebidas.
- Después: el título va en una franja roja pegada encima de la tabla, igual de ancha (`h2.qnTit`), con letra blanca y el punto en blanco.
  También en «Así ha quedado» (sin punto).
- Después: en «Vuestras jugadas», mientras está en juego o en recuento, las respuestas que van acertando salen en negrita (`.qnHit`).
  Lo pidió el usuario en vez de enseñar «2/5» y ✓/✗ en directo (eso queda descartado).

### 17/12/2026 — Claude terminal — Quiniela: marcador en directo (`index.html`)
- Mientras la quiniela está en juego (viernes 10:00 a lunes 10:00) la pantalla enseña «Así va por el momento»: quién lleva más bebidas,
  quién más puntos, qué se bebe más, quién apuntó la primera y cuántas van entre todos. Se actualiza solo al llegar bebidas nuevas.
  Entre el lunes a las 10:00 y las 12:00 el título pasa a «Así ha quedado». Los aciertos de cada uno siguen saliendo el lunes a las 12:00.
- Sin ver en real hasta el viernes 18/12 a las 10:00.

### 17/12/2026 — Claude terminal — El ganador de la quiniela suma 0,5 puntos (`index.html`)
- `qnGan()` saca el ganador de cada quiniela terminada (lunes 12:00): el de más aciertos; si empatan, el que más bebió ese finde de entre
  los empatados; si siguen empatados, medio punto para cada uno. Sin aciertos o sin bebidas ese finde, no gana nadie.
- El medio punto sale en el ranking de puntos con fecha del lunes a las 12:00, en «todas las ligas» y en La cabaña, y en el desglose de cada
  uno como «Quiniela 0,5» junto a cubatas, cervezas, etc. También se suma a «puntos este mes» y «puntos en el año» del perfil (`qnPts()`).
- No se guarda en Supabase: se calcula cada vez con las apuestas (`quinielas`, ahora se cargan todas las jornadas) y las bebidas.
  Si alguien borra o cambia bebidas de un finde pasado, el ganador puede cambiar.
- **No suma** para las medallas de puntos ni en el ranking del wrapped (`wrapped.js` no lo cuenta).
- Probado con datos inventados (empate a aciertos resuelto por bebidas). Sin ver en real hasta el lunes 21/12 a las 12:00.

### 17/12/2026 — Claude terminal — Ruleta: al girar ya no se mueve la pantalla (`index.html`)
- La rueda es un cuadrado del 86 % del ancho que gira: al rotar, sus esquinas (transparentes) se salían de la pantalla y la página
  se podía desplazar de lado. Arreglo: `#v-ruleta{overflow:hidden}`. No cambia nada más del juego.

### 17/12/2026 — Claude terminal — Resumen de anoche, La quiniela y Ligas dentro del perfil (`index.html` + Supabase)
- **Resumen de anoche** (`nocheChk()`, se llama al terminar de cargar): si ayer (día de la app, corte a las 6:00) apuntaste 10 o más bebidas
  o 15 o más puntos (con las reglas de la liga que estés viendo), al entrar sale una pantalla (la de las medallas, modo `noche`) con una frase
  al azar, lo que bebiste, puntos, hora de la última y el total del grupo. Frases en `NOCHE_M` (10 o más bebidas) y `NOCHE_P` (menos de 10 pero
  15 puntos). Sale una vez por día y móvil (`allio_noche_<id>`). Sin ver en real todavía (hace falta una noche así).
- **Ligas**: ya no está en la barra de abajo. Se entra desde tu perfil, botón «Ligas» al final (`#pLigas`). La pantalla es la misma.
- **La quiniela** (pestaña nueva donde estaba Ligas, `#v-quiniela`, funciones `qn…`): **solo para la liga La cabaña** (`MED_LIGA`); los demás ven
  un aviso y un botón a sus ligas. Calendario en `qnCal()`: se abre el jueves a las 18:00, se apuesta hasta el viernes a las 10:00, cuentan las
  bebidas del viernes 10:00 al lunes 10:00 y los resultados salen el lunes a las 12:00 (hasta entonces solo se ven las apuestas).
  Preguntas (`QN`): quién bebe más, quién suma más puntos (reglas de La cabaña), qué se bebe más, quién apunta la primera y cuántas caen
  entre todos (`QN_TOT`). Los empates valen para todos los empatados. **No da puntos ni premio todavía** (el usuario lo añadirá más adelante).
- **Supabase, tabla nueva `public.quinielas`** (ya creada): `user_id`, `jornada` (fecha del viernes), `picks` (jsonb), `creado`; clave
  (`user_id`, `jornada`). Reglas: cada uno ve la suya; las de sus compañeros de liga solo desde el viernes a las 10:00 (hora peninsular);
  solo se puede crear o cambiar la propia entre el jueves 18:00 y el viernes 10:00.
- Comprobado en la web real con la cuenta del usuario: la quiniela sale abierta con los cinco de La cabaña, se puede marcar, y el botón «Ligas»
  del perfil abre las ligas. No se ha guardado ninguna apuesta de prueba.
- **Aviso del viernes a las 09:30** («¿Aún no has jugado la quiniela de la semana? Apuesta ya cojones!»), solo Supabase:
  - Función edge `wrapped`: nueva clave `quiniela` en la tabla `CAMPANADAS` (publicada el 17/12).
  - Función SQL `public.avisar_quiniela()`: manda ese aviso (con `avisar_wrapped(mote, 'quiniela')`) a los miembros de La cabaña que no tengan
    apuesta de ese viernes. Solo hace algo los viernes entre las 09:25 y las 10:00, hora peninsular; fuera de eso devuelve 0.
  - Tarea pg_cron `quiniela-aviso`, `30 7,8 * * 5` (UTC; dos horas por el cambio de hora, la función descarta la que no toca). No se borra sola.
    Para quitarla: `select cron.unschedule('quiniela-aviso');`
  - Comprobado sin enviar: fuera de hora devuelve 0 y la lista de quién lo recibiría sale bien. Sin ver todavía un envío real (el primero, 18/12).

### 17/12/2026 — Claude terminal — Las medallas de puntos cuentan con la tabla de «La cabaña» (`index.html`, `wrapped.js`)
- Lo pidió el usuario: las medallas de puntos ya no usan la tabla base de la app, sino la de la liga «La cabaña» para todo el mundo
  (cubata 2,5, cubata suave 1,5, caña 1, pinta 1,5, vino 1, chupito 1, sidra/vermut 0,5).
- `index.html`: nueva `medRules()`; busca la liga por su id (`MED_LIGA`) y usa sus puntos actuales; si quien mira no ve esa liga, usa la copia
  `MED_PTS`. `medSt()` suma con esas reglas. **Si La cabaña cambia sus puntos, conviene actualizar `MED_PTS`** (en `index.html` y en `wrapped.js`).
- `wrapped.js`: lo mismo (`MED_LIGA`, `MED_PTS`; `misMedallas()` y `medStats()` reciben las reglas).
- Las descripciones de las medallas no se han tocado (se añadió «(con los puntos de La cabaña)» y el usuario pidió quitarlo: no lo había pedido).
- Consecuencia: Javi, Calvo Calvez, marco(s) y Panzón gaseoso pierden «Sumando fuerte» (250); con la tabla de La cabaña van de 155 a 244.
  `medChk()` olvida las medallas de puntos «vistas» que ya no se tienen, para que al volver a ganarlas salga la pantalla de logro.

### 17/12/2026 — Claude terminal — Revisión: medalla de 250 puntos de Javi y botón «He potado» (sin cambios de código)
- **Medallas de puntos**: `medSt()` (y `medStats()` en `wrapped.js`) cuentan los puntos con la tabla base de la app (`i`: cubata 4, pinta 3,
  caña 2, chupito 2…), no con la tabla de la liga. Las dos ligas reales tienen la tabla más o menos a la mitad (cubata 2,5, caña 1…), así que
  nadie ve en el ranking los puntos que cuentan las medallas. Comprobado con datos reales: Javi lleva 252 con la tabla base y 155,5 en su liga;
  marco(s), Panzón y Calvo también tienen la de 250 sin llegar a 250 en liga. No se suman ligas: cada bebida cuenta una vez.
  El usuario decidió que cuenten con la tabla de La cabaña (entrada de arriba).
- **«He potado» no funciona**: en Supabase falta la columna `sin_puntos` de `bebidas` (un `select *` no la devuelve), así que el botón dice
  «No se pudieron borrar los puntos» y las medallas de potar no se pueden conseguir. El código está bien. Se le ha dado al usuario el SQL:
  `alter table public.bebidas add column if not exists sin_puntos boolean not null default false;` — **ejecutado el 17/12** en Supabase (la columna ya existe). Sin probar pulsando el botón.

### 16/12/2026 — Claude terminal — Medallero en la tarjeta final del wrapped y cartas más picantes (`wrapped.js`, `wrapped.html`, `index.html`)
- **Medallero en la tarjeta final del wrapped**: la tarjeta que se comparte lleva un bloque «MEDALLERO» con hasta tres medallas de la app.
  Debajo de la tarjeta sale una fila deslizable (`#meds`) con todas las medallas conseguidas en el año, de más a menos nivel; salen marcadas las tres
  mejores y cada uno toca para cambiar (al elegir una cuarta se quita la que más tiempo llevaba). La tarjeta se redibuja al momento.
- La tarjeta se ha recolocado para que quepa todo: columna de 1000 de ancho, 30 de separación; foto algo más pequeña (480×600), datos, medallero,
  tipo de borracho y sello.
- **Ojo, lista duplicada**: `MEDS` y `MED_SVG` están copiados de `index.html` a `wrapped.js` (sin la descripción). Si se cambia una medalla
  en la app (nombre, nivel, umbral), hay que cambiarla también en `wrapped.js`. `medStats()` es la copia de `medSt()` y `pintaMed()` pinta en
  el lienzo las mismas formas y colores que el CSS `.med` (que también está copiado en `wrapped.html` para el selector).
- Los datos de las medallas se piden aparte (`misMedallas()`: bebidas del año con `quien` = tu mote desde el 1 de enero a las 00:00, likes y puritos).
  Si esa petición falla, el wrapped sigue y la tarjeta sale sin medallas. Con `?demo` son inventadas; `&sinmedallas` prueba el caso de no tener ninguna.
- **Juegos**: reescritas, más guarras, las cartas de «Picantes» en los niveles Picante y +18 y las frases de «Yo nunca» en esos dos niveles
  (lo pidió el usuario: las veía muy flojas). El nivel Suave y las de Navidad no se han tocado. Siguen sin emojis, como estaban.
- Probado en local con `?demo` (selector y tarjeta) y, ya publicado, con la cuenta real del usuario: carga sus 15 medallas y marca las tres mejores.
  Sin probar en real: hacer la foto y compartir la tarjeta (no se hizo para no subir una foto de prueba).
- La publicación falló varias veces: el despliegue de Pages de `577236b` se quedó colgado en GitHub y bloqueaba los siguientes
  («in progress deployment»). Se canceló por la API y al rato volvió a publicar bien. El flujo `publicar.yml` queda como estaba.
- Mandada una prueba del wrapped solo a Panzón gaseoso (1 enviado, 0 fallos).

### 15/12/2026 — Claude terminal — La medalla «Póker» pasa de plata a oro (`index.html`)
- En `MEDS`, la medalla `combo` (cubata, cerveza, vino y otro en la misma noche) pasa de nivel 2 a nivel 3. Nada más cambia.
- La publicación falló dos veces seguidas con «No artifacts named github-pages» (el paquete sí estaba subido): añadida una espera de 20 s
  antes de `deploy-pages` en `.github/workflows/publicar.yml`.
- Los amigos del usuario se quejan de que los números de las medallas son excesivos: puede que pida rebajar umbrales.

### 15/12/2026 — Claude terminal — Medallas publicadas para todos (`index.html`)
- El usuario las probó con su cuenta y pidió abrirlas: `medOn()` devuelve siempre verdadero (ya no dependen del mote ni de `?medallas`; `MED_ON` queda sin uso).
- En la ficha de una categoría, al tocar una de las «Conseguidas antes» sale debajo su nombre y por qué se tiene (`.medWhy`), sin cerrar la ficha.
- Cada persona verá una vez por móvil la pantalla «Sois unos pesaos pero tenéis buenas ideas: estrenamos el medallero».
- Comprobado en la app real con la cuenta del usuario: pantalla de estreno y medallero agrupado. Sin ver aún en real: la pantalla de «¡Logro conseguido!» al subir de medalla
  y el ranking por año (solo probado simulando la fecha de 2027).

### 15/12/2026 — Claude terminal — Medallas por niveles y por año, ranking por año (`index.html`) — publicado; medallas solo para la cuenta de prueba
- **Niveles de medalla** (de menor a mayor), cada uno con su forma hecha con `clip-path`: 1 bronce (hexágono), 2 plata (círculo),
  3 oro (triángulo con las puntas planas), 4 diamante (diamante) y 5 leyenda (triángulo con alas; las alas son dos `<i class="wl">`/`wr`).
  `medFill()` pinta una medalla; el borde y la cara son `::before`/`::after` de `.med`.
- **Las medallas son por año**: `medSt()` solo cuenta lo del año en curso y lo ya visto se guarda en `allio_med_<año>_<id>`.
  Texto de estreno: «Sois unos pesaos pero tenéis buenas ideas: estrenamos el medallero».
- **Ranking por año**: bebidas, puntos y puritos empiezan de cero el 1 de enero a las 00:00 (Hoy/Semana/Mes nunca cuentan nada del año anterior).
  «Siempre» sigue siendo desde siempre. Cuando haya datos de más de un año (o sea, desde 2027) aparecen solos un botón «Año» en los periodos y un
  desplegable de año (`#rkYear`) en el sitio del cigarro, solo en Ranking; en Inicio sigue el cigarro. Con un año pasado elegido se ve ese año entero.
  Funciones: `rkSet()` (calcula el tramo `rkA`–`rkB`), `rkIn()`, `rkVis()`, `rkMin()`. El ranking de rachas NO se ha tocado.
- Las medallas solo se ven (`medOn()`) con la cuenta de mote «panzón gaseoso» (la del usuario, para probarlas) o abriendo la web con `?medallas`.
  Para publicarlas a todos: que `medOn()` devuelva siempre verdadero. El ranking por año sí está publicado para todos.
- «Barrica de roble» lleva un dibujo propio en vez de emoji (`MED_SVG.barrica`; en `MEDS` el emoji es `svg:barrica`).
  (decidido por el usuario: las rachas no se reinician).
- La lista de medallas (46) es la que dictó el usuario en `prueba medallas/tabla.txt` (nombres, niveles y valores suyos; emojis puestos por Claude).
  Las de potar cuentan noches distintas con alguna bebida marcada `sin_puntos` (1, 10 y 25), no pulsaciones del botón.
- El medallero agrupa por categoría (`medGr()`, una por dato: bebidas, puntos, rachas…, 18 en total): se ve la medalla más alta conseguida y «3/7».
  Al tocarla (`medGrp()`): arriba la siguiente y lo que falta, en medio la actual con lo que llevas, y debajo las conseguidas antes.
  En `prueba medallas/medallero-prueba.html` (solo local) hay un medallero de prueba con datos de mentira que se puede tocar.
- Pendiente: que el usuario las pruebe con su cuenta y diga cuándo se abren a todos. Sin probar con cuenta real por Claude.

### 15/12/2026 — Claude terminal — Medallas escondidas hasta terminarlas (`index.html`)
- El usuario pidió despublicarlas: aún se están decidiendo la lista y los diseños. El código sigue en `index.html`, apagado con `MED_ON`:
  no sale el medallero en el perfil ni la pantalla de logro. Solo se enciende en el móvil/navegador que abra la web una vez con `?medallas`
  (guarda `allio_medallas=1` en `localStorage`), para que el usuario pueda probarlas. Para publicarlas a todos: poner `MED_ON` siempre a verdadero.
- Estuvieron visibles para todos unos minutos: quien entrara ya tiene guardada la clave `allio_med_<id>` y no verá la pantalla «Estrenamos medallero»
  al republicar (si se quiere que la vean, cambiar el nombre de esa clave).
- El reinicio de puntos por año (botón «Año», desde el 1 de enero a las 00:00) **sigue publicado**.

### 15/12/2026 — Claude terminal — Medallero, pantalla de logro y puntos por año (`index.html`)
- **Medallero** en el perfil (debajo de «Calendario»): 40 medallas en `MEDS` (al principio del script): `[id, emoji, nivel 1-5, nombre, condición, dato, umbral]`.
  Niveles: 1 bronce, 2 plata, 3 oro, 4 diamante, 5 especial (clases `.med.t1`…`.t5`). Se ven 8 y un botón «Ver todas las medallas».
  Tocando una medalla sale su ficha (si está bloqueada, «Llevas X de Y»).
- **No hay tabla nueva en Supabase**: las medallas se calculan cada vez con el historial de bebidas (`medSt(mote)`): bebidas, puntos de toda la vida
  con las reglas por defecto (no las de la liga), racha récord, noches, mejor noche, tipos, sitios, me gusta recibidos, puritos y especiales
  (póker, búho 4-6 h, mañana 8-12 h, madrugada de Año Nuevo, haber potado).
- **Pantalla de logro** (`#medOv`, semitransparente con la medalla en medio): `medChk()` compara las medallas ganadas con las ya vistas, guardadas en el móvil
  (`localStorage`, clave `allio_med_<id de usuario>`). Se llama al cargar (`Et`), al apuntar una bebida y al potar. La primera vez en cada móvil no salen
  todas de golpe: sale una sola pantalla «Estrenamos medallero». Para añadir o quitar medallas basta tocar `MEDS` (no cambiar los `id` existentes).
- **Puntos por año**: en el ranking por puntos, «Siempre» pasa a llamarse «Año» y cuenta desde el 1 de enero a las 00:00 (`yr0()`); en el perfil,
  «puntos en total» es ahora «puntos en <año>». No se borra nada: es solo desde cuándo se cuenta. Las bebidas y las medallas no se reinician.
- En `prueba medallas/medallas.html` (solo local, en `.gitignore`) hay un catálogo con todas las medallas para que el usuario decida cuáles cambiar.
- Probado con datos de prueba en el navegador (medallero, ficha y pantalla de logro). Sin probar en la app real: no hay `.env` en este ordenador.
- Pendiente: el usuario va a revisar la lista y los diseños de las medallas.

### 14/12/2026 — Claude terminal — Botones reorganizados: pota, juegos y calendario (`index.html`)
- El usuario no encontraba el botón «He potado». Ahora está arriba a la derecha en Inicio (donde estaba el dado de Juegos),
  con el emoji 🤮. Hace lo mismo que antes: pone `sin_puntos` en tus bebidas de las últimas 12 horas (las bebidas se quedan).
- Ya **no se esconde** si no detecta la columna `sin_puntos`: sale siempre en Inicio. Si la columna no existiera en Supabase,
  al pulsarlo saldría «No se pudieron borrar los puntos» (SQL: `alter table public.bebidas add column if not exists sin_puntos boolean not null default false;`).
- Barra de abajo: «Calendario» sustituido por «Juegos» (mismo dado). Ya no existe `#gamesBtn` (queda su CSS, sin uso).
- El calendario se abre desde el perfil (botón «Calendario», antes «Ver su calendario», `#pCal`): el tuyo, tocando tu inicial arriba.
- Sin probar en el móvil: no hay `.env` en este ordenador, solo se ha comprobado que el script no tiene errores de sintaxis.

### 13/12/2026 — Claude terminal — Wrapped: retoques de medallas (`wrapped.js`)
- Pablo P: la curva y el mojón más arriba. Panzón: ahora es un barril con corona, espuma y grifo (ya no una jarra).
- marcos: sin torre. Javi: sin palmeras; fondo de ikurriña, cinta verde y roja y txapela en el coco.
- En las de marcos y Javi el texto va en blanco sobre una banda oscura (`banda` en `MED`) para que se lea.
- Fotos de `prueba wrappeds/` regeneradas.

### 13/12/2026 — Claude terminal — Wrapped: profesor a toques y medallas propias (`wrapped.html`, `wrapped.js`)
- La pantalla «tu tipo de borracho» ya no va sola: un toque pasa el diálogo del profesor y deja la bola; otro toque la abre.
  Va por fases (`ponFase()`, clases `f1`/`f2`/`f3` en `.s7`; `tocaProfe()` atiende el toque) y la escena espera como la caja.
- Medallas rediseñadas (`MED` + `medallaSVG()`), cada una con su forma, cinta, dibujo y texto grabado: chapa de botellín (Panzón),
  luna plateada con búho y cubata (Calvo), señal de curva con fantasma (Pablo P), engranaje con botella, pico, pala y torre (marcos)
  y explosión con coco-bomba y palmeras (Javi). El resto: dorada con el emoji de su bebida favorita.
- La tarjeta final pinta esa misma medalla (se carga como imagen SVG).
- En `prueba wrappeds/` (solo local) hay una foto de cada medalla y la tarjeta final de Panzón con datos de prueba.

### 13/12/2026 — Claude terminal — Wrapped: «tu tipo de borracho» y tarjeta final (`wrapped.html`, `wrapped.js`)
- Pantalla nueva (`.s7`) entre el ranking y las fotos: ahora son 7 pantallas (el pase de fotos es la 5 y el photocall la 6, contando desde 0).
  Sale el profesor diciendo «Tu tipo de borracho ha sido...», desaparece, cae una bola roja y blanca, tiembla tres veces y se abre
  con un destello: dentro hay una medalla con título y frase. Todo va solo (sin tocar) y dura 17 s. Profesor y bola están dibujados
  a mano en SVG/CSS, no son imágenes oficiales.
- Medallas por mote (tabla `MEDALLAS`): Pablo P fantasma, Calvo búho, marcos botella de vino con pico y pala (`DIBUJOS.vino`),
  Javi coco-bomba (`DIBUJOS.coco`) y Panzón cerveza, con los títulos y frases que dictó el usuario.
  El resto recibe una según su bebida favorita (`MED_FAV`).
- Tarjeta final: al subir la foto del photocall se pinta `#card` (`tarjeta()`, 1080×1920) con la foto, bebidas, favorita, puesto,
  puntos, tipo de borracho y sello, y un botón «Compartir mi resumen» (comparte la imagen o, si el móvil no deja, la descarga).
- Probado solo con datos de prueba (`?demo&mote=...`).

### 13/12/2026 — Claude terminal — Arranque de las canciones del wrapped (`wrapped.js`)
- Tabla `ARRANQUE` (por mote): la canción de Calvo empieza en 0:38, la de Javi en 0:37 y la de marcos en 1:05; el resto, desde el principio.
  Solo se aplica a la canción propia (no a `todos.mp3`) y, al acabarse, vuelve a ese mismo punto.
- Probado en local con sus mp3. Los vídeos de `prueba wrappeds/` no se han regrabado (suenan desde el principio).

### 13/12/2026 — Claude terminal — Cigarro en el ranking de puritos (`index.html`)
- En la pestaña «Puritos» el vaso (`#vasoArt`) se cambia por un cigarro (`#puroArt`, dibujado en SVG): se va consumiendo
  cuantos más puritos hay en el periodo (se acaba a los 10 hoy, 40 semana, 120 mes, 500 siempre), con ceniza, brasa y humo animado.
  Con 0 sale entero y apagado. `ke()` enseña uno u otro; `puroRank()` mueve el cigarro (ya no toca `#fill`/`#foam`).
- Probado en local a mano con 0, 1, 5 y 10 puritos (solo el dibujo). Sin probar dentro de una cuenta real.

### 13/12/2026 — Claude terminal — Botón de puritos (`index.html`, Supabase)
- Botón nuevo `#puroBtn` (icono de cigarro) en la fila de la liga, a la izquierda del mapa. Cada toque suma un purito a quien lo pulsa
  (sin foto ni nada), vibra y sale «Purito apuntado · llevas N hoy». No da puntos ni cuenta para las rachas.
- Ranking: pestaña nueva «Puritos» (Bebidas · Puntos · Puritos · Rachas). Usa la misma vista que Bebidas (vaso, total y
  Hoy/Semana/Mes/Siempre) y respeta la liga elegida. Si hoy has apuntado alguno, sale «Quitar mi último purito» por si se va el dedo.
- Código: `PUROS`/`PUROK`, `puroLoad()` (se llama desde la carga general, así que se refresca cada minuto) y `puroRank()`.
  Son los únicos nombres largos dentro del script compactado.
- Supabase: tabla nueva `public.puritos` (`id`, `user_id`, `creado`) con reglas: cada uno apunta y quita los suyos y ve los
  suyos y los de la gente de sus ligas (mira `miembros`). Creada el 13/12 desde SQL Editor (ya existe).
  **Mientras la tabla no exista, el botón no aparece** (como «He potado» con `sin_puntos`) y la pestaña sale vacía.
- Probado solo con datos inventados (sumar, clasificación, quitar). Sin probar con la tabla real.
- No tocado: el wrapped no cuenta puritos.

### 13/12/2026 — Claude terminal — Mejoras del wrapped (`wrapped.html`, `wrapped.js`, `.gitignore`)
- 1 Brindis: saluda por el mote, «Entre todos, N bebidas» y vibración al chocar las jarras.
- 2 Número: antes hay que apostar cuántas llevas (deslizador + «A ver…»; la escena espera, como la caja). Luego sale el número,
  por cuánto has fallado, «una cada X horas» y un sello según el puesto por bebidas (1.º, 2.º, 3.º, mitad alta, mitad baja, último, cero).
- 3 Favorita: debajo salen la 2.ª y 3.ª bebida y un título de grupo («Nadie ha bebido más X que tú» o quién te gana).
  La apertura cambia según el mote (tabla `TEMAS`): sobre de cartas (Calvo y Pablo P), sobre de fútbol con carta dorada (Panzón),
  puertas del Nuevo Colombino con los colores del Recre (marcos) y Puerta de Hierros de la Feria de Albacete con Pincho, luces,
  noria y redondeles (Javi). El resto sigue rompiendo la caja. Todo dibujado a mano en CSS/SVG (`vestir()`, `FACHADAS`):
  el escudo del Recre es el original, en `wrapped-recre.png` (lo pidió el usuario); lo demás no usa imágenes de terceros.
- 4 Ranking: frase de pique debajo («Te han faltado N puntos para pillar a X: N cubatas»).
- 5 Foto final: antes caen hasta 10 fotos tuyas del año repartidas por toda la pantalla, unas sobre otras y cada una con su fecha
  (0,56 s cada una; enlaces firmados como en la app); al final queda en el centro, más grande y sin fecha, la foto de todos.
  Con menos de 3 fotos se salta. La CSP de `wrapped.html` ahora deja cargar imágenes de `*.supabase.co`.
- Los cálculos están en `calcular()`, que usan tanto los datos reales como los de prueba.
  Prueba en local: `wrapped.html?demo&mote=Javi&puesto=1..6&fav=cerveza|cubata|vino&tema=caja|cartas|futbol|estadio|feria`.
- Carpeta `prueba wrappeds/` (en `.gitignore`, solo en el ordenador del usuario): un vídeo de prueba por persona, con datos inventados.
- Probado solo con datos de prueba. Sin probar con cuenta real: el pase de fotos y los números de verdad.
- Pendiente: decidir pantallas nuevas (noche más gorda, premios del grupo, tipo de borracho…) y apodos de Gema, Irene, JP, Luisa y maria.

### 13/12/2026 — Claude terminal — Música en el wrapped (`wrapped.html`, `wrapped.js`, `.gitignore`, Supabase)
- Supabase: almacén privado `canciones` (20 MB por archivo, solo `audio/mpeg`) y regla en `storage.objects`
  «canciones: cada uno la suya»: un usuario con sesión solo puede leer `<su id>.mp3` y `todos.mp3`. Nadie sube desde la app.
- `wrapped.js`: `buscarCancion()` pide un enlace firmado de su canción (o de `todos.mp3`); `sonar()` la pone en bucle
  desde el principio y sigue durante todas las escenas (cambiar de escena no toca el audio). Si el móvil no deja sonar sin
  un toque, sale «Toca para empezar» y el wrapped arranca con ese toque. Se pausa al salir de la pestaña.
  Quien no tenga canción ve el wrapped igual que antes, sin música ni botón.
- `wrapped.html`: botón de silenciar (`#mus`) junto a la X y `media-src` de Supabase en la política de seguridad.
- En local (sin claves) se prueba con `wrapped.html?demo&cancion=archivo.mp3`. Probado así con `lio.mp3`.

### 13/12/2026 — Claude terminal — Campanadas (solo Supabase, nada en el repo)
- Función edge `wrapped` (Supabase > Edge Functions): añadida la tabla `CAMPANADAS`. Si la `clave` que recibe es
  `campanadas-2345` o `campanadas-0001`, manda ese mensaje (título «Al lío», abre la app) en vez del aviso del wrapped.
  El aviso del wrapped no cambia. Para cambiar los textos, se editan ahí y se pulsa «Deploy updates».
  - 23:45 del 31/12: «2026 se va... despídelo bebiendo»
  - 00:01 del 1/1/2027: «Feliz año nuevo a todos, beodos de mierda»
- Dos tareas pg_cron nuevas (se borran solas al ejecutarse), en UTC:
  `campanadas-2345` → `45 22 31 12 *` y `campanadas-0001` → `1 23 31 12 *`.
  Cada una hace `select public.avisar_wrapped(null, '<clave>')` (mote nulo = a todos). Sigue estando `wrapped-2026` (22:30).
- Probado sin enviar a nadie: con un mote inexistente la función contesta 404 «no existe ese mote» (arranca bien).
  Probado también el envío real (13/12): los dos avisos llegaron bien al móvil del usuario. Para repetir la prueba con una persona:
  `select public.avisar_wrapped('<mote exacto>', 'campanadas-2345');`
- Para cancelarlos: `select cron.unschedule('campanadas-2345'); select cron.unschedule('campanadas-0001');`

### 13/12/2026 — Claude terminal — Evento de Navidad (`index.html`)
- Todo depende de una sola variable, `xmasOn`, al principio del script: activa hasta el 6/1/2027 incluido
  (`new Date(2027,0,7)`). Pasada esa fecha se apaga solo; el código se puede borrar cuando se quiera.
  También pone la clase `xmas` en `<html>` para los estilos (están al final del `<style>`).
- Nieve (`<canvas id="snow">`, no se pinta si el móvil pide «reducir movimiento») y luces bajo la cabecera.
- Apuntar: fila «Navidad» (`#xmasRow`) con Cava y Anís. NO son tipos nuevos: Cava se guarda como `vino`/`copa`
  y Anís como `otro`/`chupito`, con «Cava»/«Anís» en la descripción. No hay cambios en la base de datos ni en los puntos.
- Picantes y Yo nunca: nivel nuevo «Navidad» (`Kt.navidad`, `ea.navidad`, lista de niveles en `xmasLv`).
- Probado en local (interfaz y juegos). Sin probar con cuenta real: apuntar un cava de verdad.

### 13/12/2026 — Claude terminal
- Subida `wrapped-foto.jpg` (con permiso del usuario): ya no sale el hueco en la parte de los corazones del wrapped.

### 13/12/2026 — Claude web
- `crear-config.js`: recalcula al publicar las huellas sha256 de la CSP de cada `.html`.
  Arregla la app en blanco: tras editar `index.html` la huella no coincidía y el navegador bloqueaba el script.
- Añadidos `CLAUDE.md` y este `CAMBIOS.md` para coordinarnos.

### 13/12/2026 — Claude terminal
- Sonido propio para «X está liado» (`lio.mp3`) y botón «he potado».

### 12/12/2026 — Claude terminal
- Actualización automática en todos los dispositivos al publicar (`actualizar.js`, `version.json` desde `crear-config.js`).
- Wrapped del año (`wrapped.html`, `wrapped.js`), oculto hasta el 31/12 a las 22:30; su notificación se muestra
  aunque la app esté abierta. Photocall al final del wrapped (foto 4:5; se publica como bebida).

### 12/12/2026 — Claude web
- Mudanza de Netlify a GitHub Pages. Claves fuera del repo: Secrets de GitHub + `crear-config.js` → `config.js`.
- Antes (en Netlify): ligas privadas por código, registro solo con código de liga, fotos privadas con enlaces
  firmados, contraseñas de 8+ con letras y números, puntos por liga, mapa, juegos, notificaciones, rediseño sobrio.
