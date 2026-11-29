# Reanudación de TRÍADA INFINITY

1. Ejecuta `python3 tools/engineering_xp.py check` y `python3 tools/triad_plan.py --limit 8` desde `triad-infinity/program`. El SHA esperado de esta rama después de este ciclo figura en el commit que contiene este archivo.
2. Revisa [Artífice PR #7](https://github.com/emmanuelhcastillo-blip/artifice/pull/7) en `efcf868ef9a5d0b8fcdcb5a9e19bf41544c9ad53`. Reproduce:
   ```sh
   python3 palimpsesto/tools/check_asset_provenance.py
   python3 -m unittest discover -s palimpsesto/tests -p 'test_*.py' -v
   godot --headless --path palimpsesto --editor --import
   godot --headless --path palimpsesto --fixed-fps 60 --script tests/playthrough.gd -- --qa --touch
   bash palimpsesto/tools/check_profile.sh
   ```
3. Siguiente tarea: T00-07. Parte de los SHA de PR registrados en [la evidencia](docs/evidence/2026-11-29.md). Genera una matriz mecánicamente comprobable con cabeza, base, divergencia, suite local disponible, estado de CI y riesgo de apilamiento. No hagas rebase, merge ni force-push.
4. Si T00-07 revela conflicto real, registra el par exacto y prueba el conflicto sobre un árbol temporal. Si no, continúa con T01-05 en ramas nuevas de Mythos y Artífice.
5. No registres XP por el inventario ni por la matriz. Solo añade una entrada al ledger si existe ejecución acreditable conforme al validador. Android físico, FrameTimeline, PSS y temperatura continúan como evidencia separada.
