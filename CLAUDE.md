# Al lío — cómo trabajar en este repositorio

App web de bebidas entre colegas. Se publica en https://maikelwiskis.github.io/al-lio/
Los datos (cuentas, fotos, bebidas, ligas…) están en Supabase, no aquí.

## Publicar
- Antes de tocar nada: `git pull --rebase` (en este repo también suben cambios desde Claude en la web).
- Para publicar basta con hacer commit y `git push` a `main`: GitHub Actions (`.github/workflows/publicar.yml`)
  ejecuta `node crear-config.js` y publica `_site` en unos 20 segundos.
- Después de publicar, comprueba en la pestaña Actions que sale ✓ y abre la web para ver que carga.

## Seguridad (no romper)
- Nunca subas claves: van en los Secrets de GitHub (SUPABASE_URL, SUPABASE_KEY, VAPID_PUBLIC) y en el `.env`
  local, que está en `.gitignore`. `crear-config.js` las mete en `config.js` al publicar.
- `index.html` lleva una Content-Security-Policy con huellas sha256 de sus scripts en línea.
  No hace falta tocarlas: `crear-config.js` las recalcula al publicar en todas las páginas `.html`.
  Si pruebas en local, usa `node crear-config.js` y sirve la carpeta `_site`, no la raíz.
- Las reglas de acceso (quién ve qué) están en Supabase. Fotos privadas: se abren con enlaces firmados.

## Archivos
- `index.html` (app compactada), `sw.js` (modo app y notificaciones), `actualizar.js` (recarga sola al haber versión nueva),
  `wrapped.html` + `wrapped.js` (resumen del año, oculto hasta el 31/12 a las 22:30), `lio.mp3`, iconos y `manifest.json`.
- `crear-config.js` copia a `_site` los .html .js .json .png .jpg .jpeg .webp .mp3 de la raíz.
