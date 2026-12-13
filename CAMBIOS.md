# Diario de cambios — Al lío

Lo escriben los dos Claudes (terminal y web). Léelo antes de empezar y apunta aquí lo que hagas.

## En curso
_(nadie)_

## Pendiente / ideas
- Evento de Navidad: el usuario eligió nieve + decoración, bebidas navideñas, cartas navideñas y campanadas.
  Descartado por ahora: Copa de Navidad, doble punto 24 y 31, retos de Adviento.
- Campanadas SIN HACER (13/12, Claude terminal). El usuario quiere dos avisos a todos:
  31/12 a las 23:45 «2026 se va...despídelo bebiendo» y 1/1/2027 a las 00:01 «Feliz año nuevo a todos, beodos de mierda»
  (hora peninsular = 22:45 y 23:01 UTC del 31/12). Lo que hay en Supabase: `public.avisar()` (sin argumentos, llama a la
  función edge `avisos`), `public.avisar_wrapped(p_mote, p_clave)` (llama a la función edge `wrapped`, mensaje fijo) y la
  tarea pg_cron `wrapped-2026` (`30 21 31 12 *`). No hay todavía forma de mandar un texto libre a todos: hace falta
  una función edge que acepte título y texto, más dos tareas pg_cron. Pendiente de que el usuario decida cómo hacerlo.
- Botón «¿Has olvidado tu contraseña?» con código que da el admin: propuesto, sin hacer.
  Mientras tanto, las contraseñas se resetean con SQL (contraseñas temporales) en Supabase.
  El usuario ha dicho (13/12) que de momento no lo quiere: no hacerlo hasta que lo pida.

## Historial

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
