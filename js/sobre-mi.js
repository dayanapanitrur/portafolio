/* =====================================================================
   sobre-mi.js — monta la caja de CD en 3D de la sección "sobre mí"
   Usa el modelo final cd-case-con-foto.glb (los diseños ya vienen impresos).
   Desktop: se abre con hover y se cierra al sacar el mouse.
   Mobile: se abre y se cierra con un toque.
   Para que la página parta liviana, el modelo y three.js no se cargan al
   entrar: se descargan al empezar a interactuar y el CD se arma recién
   cuando la sección aparece (los avisos los manda interactuemos.js).
   ===================================================================== */
const contenedor = document.getElementById('cd-3d');
const seccion = document.getElementById('sobre-mi');

// Ruta al modelo, calculada desde este archivo para que funcione en GitHub Pages
const MODELO = new URL('../modelos-3d/cd-case-con-foto.glb', import.meta.url).href;

let descarga = null;

// Descarga (una sola vez) el código 3D y el modelo
function preparar() {
  descarga ??= Promise.all([
    import('../modelos-3d/cd-case.js'),
    fetch(MODELO).then((r) => {
      if (!r.ok) throw new Error(`Modelo del CD: ${r.status}`);
      return r.blob();
    }),
  ]);
  descarga.catch(() => {}); // el error se maneja en montar()
  return descarga;
}

async function montar() {
  const respaldo = contenedor.querySelector('.cd__respaldo');
  if (respaldo) respaldo.hidden = true;  // no se ve mientras carga
  try {
    const [{ mountCDCase }, modelo] = await preparar();
    const url = URL.createObjectURL(modelo);
    await mountCDCase(contenedor, {
      url,
      // Sin girar con el mouse: así en mobile se puede seguir haciendo scroll sobre el CD
      controls: false,
    });
    URL.revokeObjectURL(url);
    respaldo?.remove();
  } catch (error) {
    // Si el 3D no carga, se muestra el texto de respaldo
    console.error('No se pudo cargar el modelo 3D del CD:', error);
    contenedor.querySelector('canvas')?.remove();
    if (respaldo) respaldo.hidden = false;
  }
}

if (contenedor) {
  if (seccion.hidden) {
    window.addEventListener('interactuemos:preparar', preparar, { once: true });
    window.addEventListener('interactuemos:revelado', montar, { once: true });
  } else {
    montar();
  }
}
