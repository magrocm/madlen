// Motor de azar. Todo sale de una semilla: misma semilla y mismos pasos, mismo resultado.
// Así nadie puede recargar la página para cambiar su suerte.
import { CARRETERAS, DESTINOS, PRUEBAS, CARTAS, PLANES_COMODIN, CASTIGOS, SECRETAS, VIAJE } from './datos.js';

export const AJUSTES = {
  nombres: ['Adrian', 'Ale', 'Carlos', 'Jaime'],
  conduce: [true, true, true, false], // Jaime no tiene carnet
  gasto: 1, // 0 apretado, 1 normal, 2 alegre
  fuera: [], // destinos descartados
  sinPruebas: [], // pruebas descartadas
};

export const ETAPAS = [
  { id: 'salida', n: 'Carretera', momento: 'Sábado, primera hora' },
  { id: 'parada', n: 'Desayuno', momento: 'En ruta', donde: 'coche', premio: 'dónde desayunáis' },
  { id: 'destino', n: 'Destino', momento: 'En el desayuno', donde: 'bar', premio: 'las pistas del destino' },
  { id: 'cama', n: 'Cama', momento: 'De camino', donde: 'coche', premio: 'dónde dormís', mazo: 'cama' },
  { id: 'comida', n: 'Comida', momento: 'Al llegar', donde: 'llegada', premio: 'dónde coméis', mazo: 'comida' },
  { id: 'tarde', n: 'Tarde', momento: 'Después de comer', premio: 'el plan de la tarde', mazo: 'tarde' },
  { id: 'cena', n: 'Cena', momento: 'Al caer el sol', donde: 'atardecer', premio: 'dónde cenáis', mazo: 'comida' },
  { id: 'noche', n: 'Noche', momento: 'Durante la cena', donde: 'mesa', premio: 'el plan de la noche', mazo: 'noche' },
  { id: 'manana', n: 'Mañana', momento: 'Domingo, al levantarse', donde: 'manana', premio: 'el plan de la mañana', mazo: 'manana' },
  { id: 'final', n: 'Última comida', momento: 'Domingo, antes de comer', donde: 'final', premio: 'la última comida', mazo: 'comida' },
  { id: 'vuelta', n: 'Vuelta', momento: 'Domingo, después de comer' },
];

export const carretera = id => CARRETERAS.find(c => c.id === id);
export const destino = id => DESTINOS.find(d => d.id === id);
export const prueba = id => PRUEBAS.find(p => p.id === id);
const limita = (v, a, b) => Math.min(b, Math.max(a, v));

// ——— Azar con semilla (xmur3 + mulberry32)
export function dado(semilla, clave) {
  const s = `${semilla}|${clave}`;
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16;
  let t = (h + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export function elige(lista, peso, r) {
  const total = lista.reduce((s, x) => s + peso(x), 0);
  let q = r * total;
  for (const x of lista) { q -= peso(x); if (q < 0) return x; }
  return lista[lista.length - 1];
}
export function baraja(lista, semilla, clave) {
  return lista.map((x, i) => [dado(semilla, `${clave}#${i}`), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
}

// ——— Probabilidades. El único truco: más papeletas si hay fiesta, menos si está muy lejos.
export function pesoDestino(d) {
  const lejos = d.min > 180 ? 0.8 : 1;
  return lejos * (d.ev ? d.ev.peso : 1);
}
export function probabilidades(aj = AJUSTES) {
  const vivos = DESTINOS.filter(d => !aj.fuera.includes(d.id));
  const lista = vivos.length ? vivos : DESTINOS;
  const vias = CARRETERAS.filter(c => lista.some(d => d.c === c.id));
  return vias.map(c => {
    const ds = lista.filter(d => d.c === c.id);
    const total = ds.reduce((s, d) => s + pesoDestino(d), 0);
    return { id: c.id, p: 1 / vias.length, destinos: ds.map(d => ({ id: d.id, p: pesoDestino(d) / total / vias.length, enVia: pesoDestino(d) / total })) };
  });
}

// ——— Viaje
export function nuevoViaje(semilla, aj = AJUSTES) {
  const secretas = baraja(SECRETAS, semilla, 'secretas').slice(0, 4).map(s => s.id);
  return { v: 1, semilla: String(semilla), etapa: 0, suerte: 5, vetos: 1, puntos: [0, 0, 0, 0], r: {}, secretas, ajustes: structuredClone(aj), via: null, destino: null };
}
export function tiraCarretera(v, n = 0) {
  const ps = probabilidades(v.ajustes);
  return elige(ps, x => x.p, dado(v.semilla, `via${n}`)).id;
}
export function tiraDestino(v, via = v.via) {
  const ps = probabilidades(v.ajustes).find(x => x.id === via);
  return elige(ps.destinos, x => x.enVia, dado(v.semilla, 'destino')).id;
}
export function tiraPrueba(v, etapa, n = 0) {
  const e = ETAPAS.find(x => x.id === etapa);
  if (!e.donde) return null;
  const usadas = Object.entries(v.r).filter(([k]) => k !== etapa).map(([, x]) => x.pr);
  const todas = PRUEBAS.filter(p => p.donde === e.donde && !usadas.includes(p.id));
  const vivas = todas.filter(p => !v.ajustes.sinPruebas.includes(p.id));
  const lista = vivas.length ? vivas : todas;
  return baraja(lista, v.semilla, `prueba-${etapa}`)[n % lista.length].id;
}

// ——— Mazos
const PESO_NIVEL = (nivel, suerte, gasto) => {
  const s = limita(suerte, 0, 10) - 5;
  if (nivel === 2) return Math.max(0.1, 1 + s * 0.18) * [0.45, 1, 1.7][gasto];
  if (nivel === 0) return Math.max(0.1, 1 - s * 0.15) * [1.5, 1, 0.65][gasto];
  return 1;
};
const comioBien = v => ['comida', 'cena'].some(k => CARTAS.comida.find(c => c.id === v.r[k]?.carta)?.nivel === 2);

export function mazo(v, etapa) {
  const e = ETAPAS.find(x => x.id === etapa), d = destino(v.destino);
  const { gasto } = v.ajustes;
  if (e.mazo === 'comida' || e.mazo === 'cama') {
    const salidas = ['comida', 'cena', 'final'].filter(k => k !== etapa).map(k => v.r[k]?.carta);
    return CARTAS[e.mazo].filter(c => !salidas.includes(c.id)).map(c => {
      let peso = PESO_NIVEL(c.nivel, v.suerte, gasto);
      if (etapa === 'final' && c.nivel === 2 && !comioBien(v)) peso *= 2.5;
      return { ...c, d: rellena(c.d, d), peso };
    });
  }
  if (e.mazo === 'tarde') return [
    ...d.planes.map((p, i) => ({ id: `plan${i}`, n: p, d: '', peso: 2, busca: p })),
    ...PLANES_COMODIN.map(p => ({ ...p, peso: 0.6 })),
  ];
  if (e.mazo === 'manana') return [
    { id: 'dom', n: d.dom, d: 'La última visita, sin prisa: hay que estar comiendo a las dos.', peso: d.ev?.cuando === 'domingo' ? 0 : 3, busca: d.dom },
    ...(d.ev?.cuando === 'domingo' ? [evento(d)] : []),
    ...PLANES_COMODIN.map(p => ({ ...p, peso: d.ev?.cuando === 'domingo' ? 0 : 0.6 })),
  ].filter(c => c.peso > 0);
  if (d.ev?.cuando === 'noche') return [evento(d)];
  return CARTAS.noche.map(c => ({ ...c, peso: 1 }));
}
const evento = d => ({ id: 'evento', n: d.ev.n, d: d.ev.d, peso: 1, fijo: true, busca: d.ev.n });
const rellena = (t, d) => t.replace(/\{(plato|top|humilde)\}/g, (_, k) => d[k]);

// hueco: cuál de las tres cartas boca abajo se ha tocado. n: vetos gastados en esta etapa.
export function tiraCarta(v, etapa, hueco = 0, n = 0, vetada = null) {
  const m = mazo(v, etapa);
  const lista = m.length > 1 ? m.filter(c => c.id !== vetada) : m;
  return elige(lista, c => c.peso, dado(v.semilla, `carta-${etapa}-${n}-${hueco}`)).id;
}
export const carta = (v, etapa, id = v.r[etapa]?.carta) => (etapa === 'navegar' ? CARTAS.navegar : mazo(v, etapa)).find(c => c.id === id);
export const tiraNavegar = v => baraja(CARTAS.navegar, v.semilla, 'navegar')[0].id;
export const tiraCastigo = (v, etapa) => baraja(CASTIGOS, v.semilla, 'castigos')[ETAPAS.findIndex(e => e.id === etapa) % CASTIGOS.length];

// ——— Papeles del coche, distintos en cada tramo
export function papeles(v, tramo) {
  const todos = [0, 1, 2, 3], pueden = todos.filter(i => v.ajustes.conduce[i]);
  const orden = baraja(pueden.length ? pueden : todos, v.semilla, 'conductores');
  const conduce = orden[tramo % orden.length];
  const resto = baraja(todos.filter(i => i !== conduce), v.semilla, `papeles${tramo}`);
  return { conduce, copiloto: resto[0], dj: resto[1], tesorero: baraja(todos, v.semilla, 'tesorero')[0] };
}

// ——— Cambios de marcador
export function puntua(v, { ok, t, gana }) {
  // La suerte es del grupo: los duelos reparten puntos, pero no la mueven.
  if (t !== 'duelo') v.suerte = limita(v.suerte + (ok ? 1 : -1), 0, 10);
  if (ok && t === 'duelo' && gana >= 0) v.puntos[gana] += 2;
  if (ok && t !== 'duelo') v.puntos = v.puntos.map(p => p + 1);
}
export function premiaPistas(v, vistas, acierto) {
  if (!acierto) return;
  v.suerte = limita(v.suerte + (vistas === 1 ? 2 : 1), 0, 10);
  if (vistas === 1) v.vetos += 1;
}
export const clasificacion = v => [0, 1, 2, 3].sort((a, b) => v.puntos[b] - v.puntos[a]);

// ——— Horario orientativo
export const hora = m => `${Math.floor(m / 60) % 24}:${String(Math.round(m) % 60).padStart(2, '0')}`;
const cinco = m => Math.round(m / 5) * 5;
export function horario(via, d) {
  const p = VIAJE.salida + via.min, sale = p + 60, llega = sale + Math.max(20, d.min - via.min);
  return { salida: hora(VIAJE.salida), parada: hora(cinco(p)), destino: hora(cinco(sale - 15)), cama: hora(cinco(sale + 20)), llega: hora(cinco(llega)), comida: hora(Math.max(14 * 60, cinco(llega + 30))), tarde: '16:30', cena: '21:00', noche: '22:30', manana: '10:00', final: '14:00', vuelta: '16:00' };
}

// ——— Simulador: juega un viaje entero solo y explica cada decisión
export function simula(semilla, aj = AJUSTES, forzado = null) {
  const v = nuevoViaje(`ejemplo-${semilla}`, aj);
  const pc = x => `${Math.round(x * 100)} %`;
  const ps = probabilidades(aj);
  const f = destino(forzado);
  v.via = f ? f.c : tiraCarretera(v);
  const pasos = [];
  const c = carretera(v.via);
  const juega = etapa => {
    const id = tiraPrueba(v, etapa);
    const antes = v.suerte;
    const mis = etapa === 'tarde';
    const p = mis ? { id: 'misterio', n: 'Misterio local', t: 'grupo', d: destino(v.destino).mis.q } : prueba(id);
    const ok = p.t === 'duelo' || dado(v.semilla, `ok-${etapa}`) < 0.7;
    const gana = p.t === 'duelo' ? Math.floor(dado(v.semilla, `gana-${etapa}`) * 4) : -1;
    puntua(v, { ok, t: p.t, gana });
    v.r[etapa] = { pr: p.id, ok, gana };
    return { n: p.n, d: p.d, t: p.t, ok, gana, antes, ahora: v.suerte, castigo: ok ? null : tiraCastigo(v, etapa) };
  };
  pasos.push({ etapa: 'salida', titulo: v.via, texto: `Dirección ${c.rumbo}.`, papeles: papeles(v, 0),
    porque: f ? 'Carretera forzada por vosotros para esta simulación.' : `Ruleta limpia: cada carretera tenía ${pc(1 / ps.length)}.` });
  let pr = juega('parada');
  pasos.push({ etapa: 'parada', titulo: c.parada, texto: c.nota, prueba: pr, porque: `La parada es fija en la ${v.via}: desde aquí se llega a todos sus destinos sin dar rodeos.` });
  pr = juega('destino');
  v.destino = f ? f.id : tiraDestino(v);
  const d = destino(v.destino), enVia = ps.find(x => x.id === v.via)?.destinos.find(x => x.id === d.id)?.enVia;
  const vistas = 1 + Math.floor(dado(v.semilla, 'pistas') * 3), acierto = dado(v.semilla, 'acierto') < 0.5;
  premiaPistas(v, vistas, acierto);
  const razones = [f ? 'Destino forzado por vosotros.' : `Salió con ${pc(enVia)} dentro de su carretera.`];
  if (d.ev) razones.push(`Llevaba papeletas extra (×${String(d.ev.peso).replace('.', ',')}) por «${d.ev.n}».`);
  if (d.min > 180) razones.push('Llevaba alguna menos por estar a más de tres horas.');
  razones.push(acierto ? `Lo adivinaron con ${vistas} ${vistas === 1 ? 'pista: ganan un veto extra' : 'pistas'}.` : 'No lo adivinaron con las pistas.');
  pasos.push({ etapa: 'destino', titulo: d.n, texto: d.por, prueba: pr, pistas: d.pistas, porque: razones.join(' ') });
  v.r.navegar = { carta: tiraNavegar(v) };
  const h = horario(c, d);
  for (const e of ETAPAS.filter(x => x.mazo)) {
    pr = juega(e.id);
    const m = mazo(v, e.id), total = m.reduce((s, x) => s + x.peso, 0);
    const id = tiraCarta(v, e.id, Math.floor(dado(v.semilla, `hueco-${e.id}`) * 3));
    v.r[e.id].carta = id;
    const k = m.find(x => x.id === id);
    let porque = k.fijo ? 'Es fijo: si el destino tiene fiesta ese día, no se sortea.' : `Tenía ${pc(k.peso / total)} de salir`;
    if (!k.fijo && k.nivel !== undefined) porque += ` con la suerte en ${v.suerte} de 10`;
    if (!k.fijo) porque += '.';
    if (e.id === 'final' && k.nivel === 2) porque += ' El domingo pesa más comer bien si el sábado no tocó.';
    pasos.push({ etapa: e.id, titulo: k.n, texto: k.d, prueba: pr, porque });
  }
  const orden = clasificacion(v);
  pasos.push({ etapa: 'vuelta', titulo: 'Veredicto y a casa', texto: `Unas ${duracion(d.min)} de vuelta.`, porque: 'Se destapan las misiones secretas y se cierra la clasificación.', orden, papeles: papeles(v, 3) });
  return { v, via: c, d, pasos: pasos.map(p => ({ ...p, hora: h[p.etapa] })), llega: h.llega };
}
export const duracion = m => { const q = Math.round(m / 5) * 5, h = Math.floor(q / 60), r = q % 60; return `${h} h${r ? ` ${r} min` : ''}`; };
