# TRÍADA INFINITY

Lee [el plan](docs/TRIADA-INFINITY.md), el último [punto de reanudación](docs/TRIADA-HANDOFF.md) y el AGENTS.md del repositorio donde trabajarás. El anfitrión Artífice decide la simulación, Mythos decide el estado narrativo y Prism resuelve la presentación. Conserva los formatos de partida y contratos compartidos.

1. Ejecuta `python3 tools/triad_plan.py --limit 5`. Revisa el estado de los PR abiertos y la rama base antes de elegir una tarea.
2. Verifica qué cambió desde el último punto. Trabaja sobre una rama nueva si otro colaborador posee la anterior. Nunca fuerces una actualización de rama ni borres datos ajenos.
3. Inspecciona llamadas reales y prueba primero la regresión o la medición que decidirá si el parche sirve. Fija las dependencias por SHA. Antes de importar código o arte, guarda procedencia y condiciones de redistribución.
4. Ejecuta la ruta normal de la función y deja la evidencia con revisión, comando, entorno y resultado. Conserva por separado ejecución lógica, visual, emulador y Android físico.
5. Publica el cambio reversible en GitHub, actualiza el estado de su tarea y deja un comando concreto para la siguiente sesión. Si no hay tiempo para otro ciclo entero, conserva el punto verificado y la tarea siguiente.

Completa tareas por evidencia. Un release puede tener gates pendientes aunque tenga build firmado. Usa minutos de CI con alcance definido, sin servicios de pago, compras, publicación externa o cambios de visibilidad sin autorización.

## Continuidad y TRÍADA XP

- Lee [STATUS.md](STATUS.md), [ROADMAP.md](ROADMAP.md) y [HANDOFF.md](HANDOFF.md) al iniciar. Actualízalos con los resultados de cada ciclo verificable.
- Registra una entrada única por resultado acreditado en `ENGINEERING_LEDGER.json`. Ejecuta `python3 tools/engineering_xp.py check` y conserva la prueba, métrica y revisión exactas. La documentación, el volumen de código y el trabajo pendiente no generan XP.
- Consolida el registro en `triad-infinity/program` con un avance rápido desde su SHA leído. Publica los cambios de motor en ramas de trabajo o PR borrador. Mantén las pruebas locales como opción predeterminada.
