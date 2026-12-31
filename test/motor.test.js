import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../js/motor.js';
import { CARRETERAS, DESTINOS, PRUEBAS, CARTAS, SECRETAS } from '../js/datos.js';

test('los datos están completos y ningún destino pasa de 3 h 20', () => {
  assert.equal(new Set(DESTINOS.map(d => d.id)).size, DESTINOS.length);
  assert.equal(new Set(PRUEBAS.map(p => p.id)).size, PRUEBAS.length);
  for (const d of DESTINOS) {
    const c = M.carretera(d.c);
    assert.ok(c, d.id);
    assert.ok(d.min <= 200 && d.min > c.min, `${d.id}: ${d.min} min`);
    assert.equal(d.pistas.length, 3, d.id);
    assert.equal(d.planes.length, 2, d.id);
    for (const k of ['por', 'plato', 'top', 'humilde', 'dom']) assert.ok(d[k], `${d.id}.${k}`);
    assert.ok(d.mis.q && d.mis.a, d.id);
    for (const p of d.pistas) assert.ok(!p.includes(d.n), `${d.id}: la pista dice el nombre`);
  }
  for (const c of CARRETERAS) assert.ok(DESTINOS.some(d => d.c === c.id));
  assert.ok(SECRETAS.length >= 4);
});

test('las probabilidades suman 1 y respetan los descartes', () => {
  const suma = ps => ps.flatMap(x => x.destinos).reduce((s, d) => s + d.p, 0);
  assert.ok(Math.abs(suma(M.probabilidades()) - 1) < 1e-9);
  const fuera = DESTINOS.filter(d => d.c === 'A-1').map(d => d.id);
  const ps = M.probabilidades({ ...M.AJUSTES, fuera });
  assert.equal(ps.length, 5);
  assert.ok(Math.abs(suma(ps) - 1) < 1e-9);
  assert.equal(M.probabilidades({ ...M.AJUSTES, fuera: DESTINOS.map(d => d.id) }).length, 6);
});

test('3000 simulaciones salen enteras, sin repetir pruebas ni comidas, y siguen las probabilidades', () => {
  const N = 3000, vias = {}, dest = {};
  for (let i = 0; i < N; i++) {
    const s = M.simula(i);
    assert.equal(s.pasos.length, M.ETAPAS.length);
    for (const p of s.pasos) assert.ok(p.titulo && p.porque && p.hora && !/undefined|NaN|\{/.test(JSON.stringify([p.titulo, p.texto, p.porque, p.hora])), JSON.stringify(p));
    const prs = Object.values(s.v.r).map(x => x.pr).filter(Boolean);
    assert.equal(new Set(prs).size, prs.length);
    const com = ['comida', 'cena', 'final'].map(k => s.v.r[k].carta);
    assert.equal(new Set(com).size, 3);
    if (s.d.ev?.cuando === 'noche') assert.equal(s.v.r.noche.carta, 'evento');
    if (s.d.ev?.cuando === 'domingo') assert.equal(s.v.r.manana.carta, 'evento');
    assert.ok(s.v.suerte >= 0 && s.v.suerte <= 10);
    vias[s.via.id] = (vias[s.via.id] || 0) + 1; dest[s.d.id] = (dest[s.d.id] || 0) + 1;
  }
  for (const via of M.probabilidades()) {
    assert.ok(Math.abs(vias[via.id] / N - via.p) < 0.03, via.id);
    for (const d of via.destinos) assert.ok(Math.abs((dest[d.id] || 0) / N - d.p) < 0.025, d.id);
  }
});

test('misma semilla, mismo viaje; otra semilla, otro', () => {
  assert.deepEqual(M.simula(7), M.simula(7));
  assert.notDeepEqual(M.simula(7).pasos, M.simula(8).pasos);
});

test('más suerte sube la probabilidad de comer a lo grande', () => {
  const p = suerte => {
    const v = M.nuevoViaje('x'); v.destino = 'soria'; v.suerte = suerte;
    const m = M.mazo(v, 'comida'), t = m.reduce((s, c) => s + c.peso, 0);
    return m.filter(c => c.nivel === 2).reduce((s, c) => s + c.peso, 0) / t;
  };
  assert.ok(p(0) < p(5) && p(5) < p(10));
});

test('el veto nunca devuelve la misma carta y las tres cartas no son siempre iguales', () => {
  let distintas = 0;
  for (let i = 0; i < 300; i++) {
    const v = M.nuevoViaje(i); v.destino = 'soria';
    const a = M.tiraCarta(v, 'comida', 0);
    assert.notEqual(M.tiraCarta(v, 'comida', 1, 1, a), a);
    if (new Set([0, 1, 2].map(h => M.tiraCarta(v, 'comida', h))).size > 1) distintas++;
  }
  assert.ok(distintas > 200);
});

test('solo conducen quienes pueden', () => {
  for (let i = 0; i < 100; i++) {
    const v = M.nuevoViaje(i, { ...M.AJUSTES, conduce: [false, true, false, true] });
    for (const t of [0, 1, 2, 3]) {
      const p = M.papeles(v, t);
      assert.ok([1, 3].includes(p.conduce));
      assert.equal(new Set([p.conduce, p.copiloto, p.dj]).size, 3);
    }
  }
});
