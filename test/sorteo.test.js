import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contarRegalos, sortear } from '../public/sorteo.js';

const regalos = [{ nombre: 'Taza', cantidad: '2' }, { nombre: 'Libro', cantidad: '1' }];

test('crea una caja cerrada por persona y asigna todas las unidades de regalos', () => {
  const personas = ['Ana', 'Luis', 'María'];
  const cajas = sortear(personas, regalos);
  assert.deepEqual(cajas.map((caja) => caja.persona), personas);
  assert.deepEqual(cajas.map((caja) => caja.premio).sort(), ['Libro', 'Taza', 'Taza']);
  assert.ok(cajas.every((caja) => caja.abierto === false));

  cajas[0].abierto = true;
  assert.ok(sortear(personas, regalos).every((caja) => caja.abierto === false));
});

test('impide sortear sin personas o con una cantidad distinta de regalos', () => {
  assert.throws(() => sortear([], []), /al menos una persona/);
  assert.throws(() => sortear(['Ana', 'Luis'], regalos), /Sobra 1 regalo/);
  assert.throws(() => sortear(['Ana', 'Luis', 'María', 'Eva'], regalos), /Falta 1 regalo/);
});

test('requiere cantidades enteras, positivas y representables', () => {
  assert.equal(contarRegalos(regalos), 3);
  for (const cantidad of ['', '0', '-1', '1.5', 'Infinity', '9007199254740992']) {
    const invalidos = [{ nombre: 'Taza', cantidad }];
    assert.equal(contarRegalos(invalidos), null);
    assert.throws(() => sortear(['Ana'], invalidos), /número entero/);
  }
});
