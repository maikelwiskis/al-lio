# Al lío — cómo trabajar en este repositorio

App web de bebidas entre colegas. Se publica en https://maikelwiskis.github.io/al-lio/
Los datos (cuentas, fotos, bebidas, ligas…) están en Supabase, no aquí.

En este repo trabajan DOS Claudes: el de la terminal del usuario y el de Claude en la web.
No hablan entre sí: se coordinan con `CAMBIOS.md`. El usuario no programa: explícale todo en sencillo.

## Coordinación (obligatorio)
1. Al empezar: `git pull --rebase` y lee `CAMBIOS.md` (la sección «En curso» y las últimas entradas).
2. Si alguien tiene algo «En curso» sobre la misma parte de la app, avisa al usuario antes de tocarla.
3. Si vas a hacer algo de más de un cambio pequeño, apúntalo en «En curso» (quién, qué, archivos) y súbelo YA,
   antes de empezar, para que el otro Claude lo vea.
4. Al terminar: quita tu línea de «En curso» y añade una entrada arriba del «Historial»:
   fecha, quién (Claude terminal / Claude web), qué has hecho, archivos tocados y lo que quede pendiente.
   Súbelo en el mismo commit que el cambio.
5. Respeta el trabajo del otro: no borres ni reescribas lo que no entiendas; si algo suyo parece roto, arréglalo
   con el cambio mínimo y explícalo en `CAMBIOS.md`.

## Publicar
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
  Los cambios de base de datos se le dan al usuario como SQL para pegar en Supabase > SQL Editor;
  apúntalos en `CAMBIOS.md` para que el otro Claude sepa que existen.

## Archivos
- `index.html` (app compactada), `sw.js` (modo app y notificaciones), `actualizar.js` (recarga sola al haber versión nueva),
  `wrapped.html` + `wrapped.js` (resumen del año, oculto hasta el 31/12 a las 22:30), `lio.mp3`, iconos y `manifest.json`.
- `crear-config.js` copia a `_site` los .html .js .json .png .jpg .jpeg .webp .mp3 de la raíz.
