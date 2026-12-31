// Guardado. Siempre en este móvil; si la página corre como artefacto de Claude, también en su base de datos,
// para que los dos organizadores compartan ajustes y el viaje sobreviva a un cambio de móvil.
import { carretera, destino, ETAPAS, AJUSTES } from './motor.js';
import { DESTINOS, PRUEBAS, SECRETAS } from './datos.js';

const CLAVE = 'madlen.';
export const estado = { nube: 'no' }; // 'no' | 'si' | 'lectura'
let db = null, avisa = () => {};
const memoria = {}, pendiente = {}, ocupado = {};

export function lee(k) {
  try { return JSON.parse(localStorage.getItem(CLAVE + k)) ?? memoria[k] ?? null; } catch { return memoria[k] ?? null; }
}
function local(k, paquete) {
  memoria[k] = paquete;
  try { localStorage.setItem(CLAVE + k, JSON.stringify(paquete)); } catch { /* sin almacenamiento: queda en memoria */ }
}
// paquete = { t: cuándo, x: contenido o null }
export function guarda(k, x, enNube = true) {
  const paquete = { t: Date.now(), x };
  local(k, paquete);
  if (enNube) sube(k, paquete);
}
async function sube(k, paquete) {
  if (!db) return;
  pendiente[k] = paquete;
  if (ocupado[k]) return;
  ocupado[k] = true;
  try {
    while (pendiente[k]) {
      const p = pendiente[k]; pendiente[k] = null;
      await db.doc(`madlen/${k}`).set({ t: p.t, j: JSON.stringify(p.x) });
      estado.nube = 'si';
    }
  } catch { estado.nube = 'lectura'; }
  ocupado[k] = false;
}

export async function conecta(claves, alCambiar) {
  avisa = alCambiar;
  let base = null;
  try { base = await window.claude?.use?.('db'); } catch { /* sin nube */ }
  if (!base) return;
  db = base; estado.nube = 'si';
  for (const k of claves) {
    db.doc(`madlen/${k}`).onSnapshot(s => {
      const mio = lee(k);
      if (!s.exists) { if (!s.metadata?.fromCache && mio?.x) sube(k, mio); return; }
      const d = s.data(), t = Number(d.t) || 0;
      if (mio && mio.t >= t) { if (mio.t > t && !s.metadata?.fromCache) sube(k, mio); return; }
      let x = null; try { x = JSON.parse(d.j); } catch { return; }
      local(k, { t, x }); avisa(k);
    }, () => { estado.nube = 'no'; });
  }
}

// ——— Nada de lo que llega de fuera se usa sin revisar
const num = (x, a, b, def) => (Number.isFinite(+x) ? Math.min(b, Math.max(a, +x)) : def);
export function ajustesSanos(a) {
  a = a && typeof a === 'object' ? a : {};
  const lista = x => (Array.isArray(x) ? x : []);
  const nombres = [0, 1, 2, 3].map(i => String(lista(a.nombres)[i] ?? '').slice(0, 18));
  const sinTocar = !nombres.some(n => n.trim()); // nadie ha escrito nombres: valen los de serie
  return {
    nombres: sinTocar ? [...AJUSTES.nombres] : nombres,
    conduce: [0, 1, 2, 3].map(i => (sinTocar ? AJUSTES.conduce[i] : lista(a.conduce)[i] !== false)),
    gasto: Math.round(num(a.gasto, 0, 2, AJUSTES.gasto)),
    fuera: DESTINOS.map(d => d.id).filter(id => lista(a.fuera).includes(id)),
    sinPruebas: PRUEBAS.map(p => p.id).filter(id => lista(a.sinPruebas).includes(id)),
  };
}
export function viajeSano(v) {
  if (!v || v.v !== 1 || typeof v.r !== 'object' || !v.r) return null;
  const etapa = Math.round(num(v.etapa, 0, ETAPAS.length - 1, 0));
  const via = carretera(v.via)?.id ?? null, dest = destino(v.destino)?.id ?? null;
  if ((etapa > 0 && !via) || (etapa > 2 && !dest)) return null;
  const secretas = (Array.isArray(v.secretas) ? v.secretas : []).filter(id => SECRETAS.some(s => s.id === id)).slice(0, 4);
  if (secretas.length < 4) return null;
  const r = {};
  for (const k of [...ETAPAS.map(e => e.id), 'navegar']) if (v.r[k] && typeof v.r[k] === 'object') r[k] = v.r[k];
  return { v: 1, semilla: String(v.semilla), etapa, suerte: num(v.suerte, 0, 10, 5), vetos: num(v.vetos, 0, 9, 0),
    puntos: [0, 1, 2, 3].map(i => num(v.puntos?.[i], 0, 999, 0)), r, secretas, ajustes: ajustesSanos(v.ajustes), via, destino: dest };
}
// Códigos para pasar cosas de un móvil a otro: base64 apto para enlaces.
export const aCodigo = x => btoa(unescape(encodeURIComponent(JSON.stringify(x)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
// Acepta una partida, unos ajustes o el enlace que los lleva dentro. Devuelve { viaje } o { ajustes }.
export function deCodigo(t) {
  try {
    const x = JSON.parse(decodeURIComponent(escape(atob(t.trim().replace(/^.*#ajustes-/s, '').replace(/-/g, '+').replace(/_/g, '/')))));
    if (Array.isArray(x?.nombres)) return { ajustes: ajustesSanos(x) };
    const viaje = viajeSano(x);
    return viaje && { viaje };
  } catch { return null; }
}
