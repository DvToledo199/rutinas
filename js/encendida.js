// Mantiene la pantalla encendida mientras entrenas.

export const sePuede = () => 'wakeLock' in navigator;

let [quiero, permiso, pidiendo] = [false, null, false];

async function pedir() {
  if (!quiero || permiso || pidiendo || !sePuede() || document.visibilityState !== 'visible') return;
  pidiendo = true;
  try {
    const nuevo = await navigator.wakeLock.request('screen');
    nuevo.addEventListener('release', () => { if (permiso === nuevo) permiso = null; });
    if (quiero) permiso = nuevo;
    else nuevo.release();
  } catch {
    // Batería baja o sin toque previo: se vuelve a intentar en el próximo toque.
  } finally {
    pidiendo = false;
  }
}

export function pantallaEncendida(si) {
  quiero = si;
  if (si) return pedir();
  permiso?.release();
  permiso = null;
}

// El móvil la suelta al cambiar de app: se recupera al volver.
document.addEventListener('visibilitychange', pedir);
document.addEventListener('pointerup', pedir);
