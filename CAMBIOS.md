# Diario de cambios — Al lío

Lo escriben los dos Claudes (terminal y web). Léelo antes de empezar y apunta aquí lo que hagas.

## En curso
- **Claude terminal (13/12)** — Evento de Navidad: nieve y decoración, apartado de bebidas navideñas (cava, anís),
  cartas navideñas en Picantes/Yo nunca y avisos de campanadas (31/12 23:45 y 1/1 00:01).
  Archivos: `index.html` (bebidas, juegos, estilos) y avisos programados en Supabase. No tocar esas partes mientras tanto.

## Pendiente / ideas
- Evento de Navidad: propuestas hechas (nieve, Copa de Navidad, bebidas navideñas, doble punto 24 y 31,
  campanadas, retos de Adviento, cartas navideñas en Picantes/Yo nunca). El usuario aún no ha elegido.
- Botón «¿Has olvidado tu contraseña?» con código que da el admin: propuesto, sin hacer.
  Mientras tanto, las contraseñas se resetean con SQL (contraseñas temporales) en Supabase.
  El usuario ha dicho (13/12) que de momento no lo quiere: no hacerlo hasta que lo pida.

## Historial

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
