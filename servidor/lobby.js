'use strict';
/* ===== ARTÍFICE · lobby: salas, emparejamiento y protocolo de mensajes =====
   Sin dependencias de Node: lo usa el servidor (server.js) y también el juego en el navegador cuando un teléfono hace de anfitrión (modo "con amigos").
   Un "socket" es cualquier objeto con send(texto), readyState (1 = abierto) y close(). */
const { Sala, MODOS } = require('./sim');
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function crearLobby(op = {}) {
  const salas = new Map(), maxSalas = op.maxSalas || 50, permitirCodigo = !!op.permitirCodigo;
  const codigoNuevo = () => { let c; do { c = ''; for (let i = 0; i < 4; i++) c += LETRAS[(Math.random() * LETRAS.length) | 0] } while (salas.has(c)); return c };
  function conectar(sock) {
    let sala = null, j = null, cuenta = 0, ventana = Date.now();
    const enviar = m => { try { sock.send(JSON.stringify(m)) } catch (e) { } };
    return {
      mensaje(raw) {
        const now = Date.now(); if (now - ventana > 1000) { ventana = now; cuenta = 0 } if (++cuenta > 60) return; // anti-inundación
        let m; try { m = JSON.parse(raw) } catch (e) { return }
        if (!m || typeof m.t !== 'string') return;
        if (!j) {
          if (m.t !== 'hola') return;
          if (m.v !== 1) return enviar({ t: 'error', txt: 'Versión distinta: actualiza el juego' });
          const modo = MODOS[m.modo] ? m.modo : 'coop';
          if (m.accion === 'volver') { // reconexión con el token que dio la bienvenida
            sala = salas.get(String(m.sala || '').toUpperCase().trim());
            j = sala ? sala.volver(sock, String(m.token || '')) : null;
            if (!j) { sala = null; return enviar({ t: 'error', txt: 'La partida ya terminó', fin: 1 }) }
            return enviar(Object.assign(sala.bienvenida(j), { reconectado: true }));
          }
          if (m.accion === 'unir') {
            sala = salas.get(String(m.sala || '').toUpperCase().trim());
            if (!sala) return enviar({ t: 'error', txt: 'No existe la sala ' + String(m.sala || '').slice(0, 6) });
          } else if (m.accion === 'crear' && permitirCodigo && salas.has(String(m.sala || ''))) {
            return enviar({ t: 'error', txt: 'Ese código ya está en uso, inténtalo otra vez' });
          } else if (m.accion === 'buscar') {
            sala = [...salas.values()].find(s => s.publica && s.modo === modo && !s.lleno() && !s.fin) || null;
          }
          if (!sala) {
            if (salas.size >= maxSalas) return enviar({ t: 'error', txt: 'Servidor lleno, prueba más tarde' });
            const cod = permitirCodigo && /^[A-Z2-9]{4}$/.test(String(m.sala || '')) && !salas.has(m.sala) ? m.sala : codigoNuevo();
            sala = new Sala(cod, modo, { publica: m.privada !== true, max: Math.min(16, Math.max(2, m.max | 0 || 8)) }); salas.set(sala.codigo, sala);
          }
          if (sala.lleno()) return enviar({ t: 'error', txt: 'La sala está llena' });
          j = sala.unir(sock, m); enviar(sala.bienvenida(j)); return;
        }
        switch (m.t) {
          case 'in': sala.entrada(j, m); break;
          case 'tiro': sala.disparo(j, m); break;
          case 'crear': sala.crear(j, m); break;
          case 'misionCoop': sala.coop?.comando(j, m); break;
          case 'bloque': sala.bloque(j, m); break;
          case 'chat': sala.chat(j, m); break;
          case 'adios': sala.salir(j); j = null; try { sock.close() } catch (e) { } break;
          case 'ping': enviar({ t: 'pong', c: m.c }); if (+m.rtt >= 0) j.ping = Math.min(1000, +m.rtt); break;
        }
      },
      cerrar() { if (sala && j) { if (j.sock === sock) sala.desconectar(j); j = null } }
    };
  }
  let ult = Date.now();
  function paso() { const now = Date.now(), dt = Math.min(.2, (now - ult) / 1000); ult = now; for (const s of salas.values()) { if (s.jug.size) s.paso(dt); else if (s.vacioDesde && now - s.vacioDesde > 60000) salas.delete(s.codigo) } }
  return { salas, conectar, paso };
}
module.exports = { crearLobby };
