// Mira si hay una versión nueva publicada y recarga la app sola,
// para que todos los móviles conectados se pongan al día sin hacer nada.
(() => {
  if (typeof APP_VERSION === "undefined") return;
  let mirando = false;
  const escribiendo = () => {
    const a = document.activeElement;
    return !!a && (a.tagName === "TEXTAREA" || (a.tagName === "INPUT" && !/^(checkbox|radio|button|submit)$/.test(a.type))) && !!a.value;
  };
  async function mirar() {
    if (mirando || document.hidden || !navigator.onLine) return;
    mirando = true;
    try {
      const r = await fetch("version.json", { cache: "no-store" });
      if (!r.ok) return;
      const { v } = await r.json();
      // No recarga a media frase: lo reintenta en la siguiente pasada.
      if (!v || v === APP_VERSION || escribiendo()) return;
      // Una sola recarga por versión, para no entrar nunca en bucle.
      if (sessionStorage.getItem("recargadoPara") === v) return;
      sessionStorage.setItem("recargadoPara", v);
      // Refresca la caché del navegador antes de recargar, o volvería a salir la versión vieja.
      await Promise.all([location.href, "config.js", "actualizar.js"].map(u => fetch(u, { cache: "reload" }).catch(() => {})));
      location.reload();
    } catch (e) {
    } finally {
      mirando = false;
    }
  }
  document.addEventListener("visibilitychange", mirar);
  setInterval(mirar, 2 * 60e3);
  mirar();
})();
