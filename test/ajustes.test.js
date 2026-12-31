import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ajustesSanos, aCodigo, deCodigo } from '../js/almacen.js';
import { AJUSTES, nuevoViaje, papeles } from '../js/motor.js';

test('de serie salen los cuatro y Jaime nunca conduce', () => {
  assert.deepEqual(ajustesSanos(null), AJUSTES);
  assert.deepEqual(ajustesSanos({ nombres: ['', '', '', ''], conduce: [true, true, true, true] }), AJUSTES);
  for (let i = 0; i < 300; i++) for (const t of [0, 1, 2, 3]) assert.notEqual(papeles(nuevoViaje(i, ajustesSanos(null)), t).conduce, 3);
});
test('lo que se cambie a mano manda, también al pasarlo a otro móvil', () => {
  const a = { ...AJUSTES, nombres: ['Íñigo', 'Ale', '', 'Jaime'], conduce: [false, true, true, true], fuera: ['jaen'] };
  assert.deepEqual(ajustesSanos(a), a);
  assert.deepEqual(deCodigo(`https://x/#ajustes-${aCodigo(a)}`).ajustes, a);
});
