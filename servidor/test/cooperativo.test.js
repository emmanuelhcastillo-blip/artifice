'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Sala } = require('../sim');

const peer = () => ({ readyState: 1, send() {} });
const arma = { kind: 'weapon', name: 'Espada de fuego', gun: { proj: 'melee', dmg: 30 }, parts: [{ boxes: [[0]] }] };
const auto = { kind: 'vehicle', name: 'Auto de hielo', parts: [{ boxes: [[0]] }] };

function equipo() {
  const sala = new Sala('TEST', 'coop');
  const a = sala.unir(peer(), { nombre: 'Ana' });
  const b = sala.unir(peer(), { nombre: 'Beto' });
  const m = sala.coop;
  const mandar = (j, accion, datos = {}) => m.comando(j, { mision: m.id, accion, ...datos });
  const aportar = (x, y) => {
    mandar(a, 'aporte', { texto: x });
    mandar(b, 'aporte', { texto: y });
  };
  return { sala, a, b, m, mandar, aportar };
}

test('la sala une los aportes, conserva el intento y entrega una sola creación', () => {
  const { sala, a, b, m, mandar, aportar } = equipo();
  mandar(a, 'aporte', { texto: 'espada' });
  mandar(a, 'forjar');
  assert.equal(m.fase, 'ideas');
  aportar('espada', 'de fuego');
  mandar(a, 'forjar');
  const id = m.forja.id;
  assert.equal(m.forja.texto, 'espada de fuego');
  sala.crear(b, { forja: id, obj: arma });
  assert.equal(m.fase, 'forjando');
  sala.crear(a, { forja: id, obj: arma });
  sala.crear(a, { forja: id, obj: arma });
  assert.equal(m.fase, 'objetivo');
  assert.equal(sala.obj.size, 1);
  assert.equal(sala.bienvenida(b).objetos[0].texto, 'espada de fuego');
  assert.equal(sala.bienvenida(b).misionCoop.objeto, m.objeto);
});

test('una forja incorrecta o interrumpida devuelve la misión a los aportes', () => {
  const { sala, a, b, m, mandar, aportar } = equipo();
  aportar('auto', 'de hielo');
  mandar(a, 'forjar');
  sala.crear(a, { forja: m.forja.id, obj: auto });
  assert.equal(m.fase, 'ideas');
  assert.equal(m.aportes.size, 2);
  mandar(a, 'forjar');
  sala.salir(a);
  assert.equal(m.fase, 'ideas');
  assert.equal(m.aportes.get(b.id), 'de hielo');
});

test('la defensa exige el arma compartida y la ruta exige dos jugadores y el vehículo creado', () => {
  const { sala, a, b, m, mandar, aportar } = equipo();
  aportar('espada', 'de fuego');
  mandar(a, 'forjar');
  sala.crear(a, { forja: m.forja.id, obj: arma });
  const patrulla = () => [...sala.npc.values()].filter(n => n.misionCoop === m.id);
  sala.danar(patrulla()[0], 100, a, 0);
  assert.equal(m.progreso, 0);
  m.paso();
  assert.equal(patrulla().length, 3);
  for (const n of patrulla()) sala.danar(n, 100, a, m.objeto);
  assert.equal(m.fase, 'completa');
  assert.equal(b.pts, 100);
  mandar(b, 'siguiente');
  aportar('auto', 'de hielo');
  mandar(b, 'forjar');
  sala.crear(b, { forja: m.forja.id, obj: auto });
  Object.assign(a, { x: 66, z: 22, veh: 1, vehCoop: m.objeto });
  m.paso();
  assert.equal(m.progreso, 1);
  Object.assign(b, { x: 66, z: 22 });
  m.paso();
  assert.equal(m.fase, 'completa');
  assert.equal(b.pts, 200);
});
