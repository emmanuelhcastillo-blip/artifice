'use strict';

const MISIONES = [
  { titulo: 'Palabras a la defensa', clase: 'weapon', modelo: 'rifle', modificador: 'de fuego', tipo: 'defensa', meta: 3 },
  { titulo: 'Ruta del Verbo', clase: 'vehicle', modelo: 'auto', modificador: 'de hielo', tipo: 'ruta', destino: { x: 66, z: 22, radio: 9 }, meta: 2 },
];

class MisionCoop {
  constructor(sala, limpiar) {
    this.sala = sala;
    this.limpiar = limpiar;
    this.numero = 0;
    this.nueva();
  }

  nueva() {
    if (this.objeto) this.sala.obj.delete(this.objeto);
    this.plantilla = MISIONES[this.numero++ % MISIONES.length];
    this.id = this.sala.id();
    this.fase = 'ideas';
    this.aportes = new Map();
    this.forja = null;
    this.objeto = null;
    this.progreso = 0;
  }

  estado() {
    return {
      ...this.plantilla, id: this.id, numero: this.numero, fase: this.fase,
      aportes: [...this.aportes.entries()].map(([id, texto]) => ({ id, nombre: this.sala.jug.get(id)?.nombre || '', texto })),
      progreso: this.progreso, objeto: this.objeto, intento: this.forja?.id ?? null,
      ...(this.plantilla.tipo === 'ruta' && this.fase === 'objetivo'
        ? { meta: Math.max(2, this.sala.jug.size), conVehiculo: this.conVehiculo } : {}),
    };
  }

  publicar() { this.sala.ev({ t: 'misionCoop', estado: this.estado() }); }
  avisar(j, txt) { this.sala.enviar(j, { t: 'aviso', txt }); }

  comando(j, m) {
    if (!j.vivo || m.mision !== this.id) return;
    if (m.accion === 'siguiente' && this.fase === 'completa') {
      this.nueva();
      this.publicar();
    } else if (m.accion === 'recuperar' && this.fase === 'objetivo' && this.sala.t >= (j.recuperarCoop || 0)) {
      const o = this.sala.obj.get(this.objeto);
      if (o) {
        j.recuperarCoop = this.sala.t + 3;
        this.sala.enviar(j, { t: 'recuperarCoop', o });
      }
    } else if (m.accion === 'aporte' && this.fase === 'ideas') {
      this.aportar(j, m.texto);
    } else if (m.accion === 'forjar' && this.fase === 'ideas') {
      this.iniciarForja(j);
    } else if (m.accion === 'cancelar' && this.intento(j, m.intento)) {
      this.fallar(j, 'Ajusten las palabras y vuelvan a intentar la creación.');
    }
  }

  aportar(j, texto) {
    if (typeof texto !== 'string') return;
    const aporte = this.limpiar(texto, 34).replace(/\s+/g, ' ');
    const otros = [...this.aportes].filter(([id]) => id !== j.id).map(([, s]) => s);
    if ([...otros, aporte].filter(Boolean).join(' ').length > 70) {
      return this.avisar(j, 'La frase conjunta admite hasta 70 caracteres. Acorten un aporte.');
    }
    if (aporte) this.aportes.set(j.id, aporte);
    else this.aportes.delete(j.id);
    this.publicar();
  }

  iniciarForja(j) {
    if (this.aportes.size < 2 || !this.aportes.has(j.id)) {
      return this.avisar(j, 'Para forjar, aporta palabras y espera el aporte de otra persona.');
    }
    const texto = [...this.aportes.values()].join(' ');
    this.forja = { id: this.sala.id(), jugador: j.id, vence: this.sala.t + 20, texto };
    this.fase = 'forjando';
    this.publicar();
    this.sala.enviar(j, { t: 'forjaCoop', mision: this.id, intento: this.forja.id, texto, clase: this.plantilla.clase });
  }

  intento(j, id) {
    return this.fase === 'forjando' && this.forja?.jugador === j.id && this.forja.id === id;
  }

  fallar(j, texto) {
    this.forja = null;
    this.fase = 'ideas';
    this.publicar();
    if (j) this.avisar(j, texto);
  }

  recibir(j, m) {
    if (!this.intento(j, m.forja)) return;
    const o = m.obj, texto = this.forja.texto;
    if (!j.vivo || !o || o.kind !== this.plantilla.clase || !Array.isArray(o.parts) || !o.parts.length ||
      o.parts.some(p => !p || !Array.isArray(p.boxes)) || (o.kind === 'weapon' && !(o.gun?.dmg > 0 && !['build', 'portal'].includes(o.gun.proj))) ||
      JSON.stringify(o).length > 60000) {
      return this.fallar(j, 'El resultado no cumple el objetivo de esta misión. Revisen la frase.');
    }
    this.objeto = this.sala.guardarCreacion(j, { obj: o, texto, x: j.x, y: j.y, z: j.z }, this.id).id;
    this.forja = null;
    this.fase = 'objetivo';
    this.conVehiculo = false;
    if (this.plantilla.tipo === 'defensa') this.patrulla();
    this.publicar();
  }

  salir(j) {
    const cambio = this.aportes.delete(j.id);
    if (this.fase === 'forjando' && (cambio || this.forja.jugador === j.id)) this.fallar();
    else if (cambio || this.fase === 'objetivo') this.publicar();
  }

  patrulla() {
    const plaza = { x: 22, z: 22 };
    if (![...this.sala.jug.values()].some(j => j.vivo && Math.hypot(j.x - 22, j.z - 22) < 60)) return;
    const activos = [...this.sala.npc.values()].filter(n => n.misionCoop === this.id).length;
    for (let i = activos; i < this.plantilla.meta - this.progreso; i++) {
      const n = this.sala.npcNuevo(plaza, 'zombi');
      Object.assign(n, { x: 22, z: 6 - i * 4, hp: 40, max: 40, misionCoop: this.id });
    }
  }

  baja(npc, arma) {
    if (this.fase !== 'objetivo' || this.plantilla.tipo !== 'defensa' || npc.misionCoop !== this.id || arma !== this.objeto) return;
    this.progreso++;
    if (this.progreso >= this.plantilla.meta) this.completar();
    else this.publicar();
  }

  completar() {
    this.fase = 'completa';
    for (const j of this.sala.jug.values()) j.pts += 100;
    this.publicar();
  }

  paso() {
    if (this.fase === 'forjando' && this.sala.t > this.forja.vence) {
      this.fallar(this.sala.jug.get(this.forja.jugador), 'La creación tardó demasiado. Pueden intentar otra vez.');
      return;
    }
    if (this.fase !== 'objetivo') return;
    if (this.plantilla.tipo === 'defensa') { this.patrulla(); return; }
    const d = this.plantilla.destino;
    const cerca = [...this.sala.jug.values()].filter(j => j.vivo && Math.hypot(j.x - d.x, j.z - d.z) < d.radio);
    const conVehiculo = cerca.some(j => j.veh && j.vehCoop === this.objeto);
    const cambio = this.progreso !== cerca.length || this.conVehiculo !== conVehiculo;
    this.progreso = cerca.length;
    this.conVehiculo = conVehiculo;
    if (cerca.length >= 2 && cerca.length === this.sala.jug.size && conVehiculo) this.completar();
    else if (cambio) this.publicar();
  }
}

module.exports = { MisionCoop };
