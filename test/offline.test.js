import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { lista, version, sellada } from '../herramientas/sella.js';
const raiz = new URL('../', import.meta.url);

test('todo lo que usa la app está en la lista sin conexión', () => {
  const l = lista();
  for (const f of l) assert.ok(existsSync(new URL(f, raiz)), f);
  for (const d of ['js', 'fuentes']) for (const f of readdirSync(new URL(d, raiz))) if (!f.endsWith('.txt')) assert.ok(l.includes(`${d}/${f}`), `${d}/${f}`);
});
test('la app no carga nada de otras webs', () => {
  for (const f of ['index.html', 'estilo.css']) assert.doesNotMatch(readFileSync(new URL(f, raiz), 'utf8'), /https?:\/\//, f);
});
test('sw.js está sellado (si falla: npm run sella)', () => assert.equal(sellada(), version()));
