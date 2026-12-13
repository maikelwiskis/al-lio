# Diario de cambios — Al lío

Lo escriben los dos Claudes (terminal y web). Léelo antes de empezar y apunta aquí lo que hagas.

## En curso
- Claude terminal (13/12): mejoras del wrapped (saludo, adivinar el número, sellos, sobres/puertas por persona, pique en el ranking, pase de fotos). Archivos: `wrapped.html`, `wrapped.js`, `.gitignore`.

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
