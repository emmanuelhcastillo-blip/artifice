# ARTÍFICE TITAN — Plan maestro v2
Fecha: 2026-11-24. Sustituye el plan operativo v1, que permanece archivado. Alcance: exclusivamente ARTÍFICE, con interoperabilidad obligatoria con PRISM y MYTHOS.
## Meta máxima
Construir un motor 3D profesional, extensible, Android-first, capaz de competir y superar a Godot en escenarios equivalentes y métricas definidas: creación de seres, calidad visual escalable, simulación, animación y rendimiento móvil. A largo plazo competir con motores generalistas en tooling, editor, extensibilidad y estabilidad. No confundir aspiración con superioridad demostrada ni prometer calendario. 
## Ecosistema inseparable
ARTÍFICE posee render, activos, rig, morphs, animación, física, navegación ejecutiva, input y runtime. PRISM posee reglas, mundos lógicos, progresión, inventario, habilidades y combate como regla. MYTHOS posee lore, narrativa, diálogos, estados y consecuencias de historia. Nexus usa contratos versionados y no dependencias circulares: JSON/GLTF, metros Y-up, Euler radianes XYZ, SHA256, licencias, IDs estables, ticks, comandos, eventos, capabilities y errores. No evaluar scripts remotos. Inspeccionar APIs reales de los otros repos antes de adoptar formatos; no editar los repos hermanos desde aquí. Integración unilateral no equivale a integración verificada.
## Base comprobada
V4.3, SHA b2a135c68d5ab1764d4ece0240cd60087fc6afcc, run 45517324166: 10 jobs verdes, 19 unitarias, 84 llamadas potenciales agrupadas, personaje de 53 huesos y 47.278 triángulos. Sin certificación física ni paridad HTML autónoma. APK estable intacta.
## Hitos
### A0 — Fundación estable
Depende de: base existente. Aceptación: Paridad HTML local/servido, pruebas prolongadas y Android físico, ninguna regresión crítica.

### A1 — Núcleo y laboratorio
Depende de: A0. Aceptación: Runtime modular, medición real, integridad de activos y replay por ticks.

### A2 — Nexus: integración de los tres motores
Depende de: A1. Aceptación: Un proyecto de PRISM y una historia MYTHOS ejecutados en ARTÍFICE; persistencia y prueba bilateral.

### A3 — Genesis: anatomía y personajes
Depende de: A1. Aceptación: Humanos, razas, criaturas, morfología, atuendos, cabello y exportación interoperable.

### A4 — Kinesis y Dynamics
Depende de: A1, A3. Aceptación: Movimiento profesional, IK, contacto, combate, cuerpos articulados, ropa y cabello estable.

### A5 — Cognition y World Core
Depende de: A2, A4. Aceptación: Mundos sectorizados, navegación, rutinas, percepción, multitudes, interiores y biomas.

### A6 — Render Core
Depende de: A1. Aceptación: Render avanzado, iluminación, materiales, postprocesado, compresión, LOD y presupuestos.

### A7 — Mobile Runtime
Depende de: A1, A6. Aceptación: Backend decidido por benchmark, Android ARM64, memoria, energía, temperatura y ciclo de vida.

### A8 — Forge Studio
Depende de: A2, A3, A4, A5, A6. Aceptación: Editor profesional extensible, herramientas, SDK, importación y exportación.

### A9 — Tres juegos demostradores
Depende de: A5, A7, A8. Aceptación: RPG, simulador de seres y aventura narrativa creados sin bifurcar el núcleo.

### A10 — Competencia verificable
Depende de: A9. Aceptación: Comparación reproducible con Godot, documentación, distribución y compatibilidad.

### A11 — Motor de referencia de nueva generación
Depende de: A10. Aceptación: Escalar mundos, personajes y proyectos externos según mediciones; mantenimiento del ecosistema.
## 58 paquetes de trabajo
Fuente operativa: titan-roadmap.json. Orden topológico, estados y dependencias. Trabajo aislado de investigación puede realizarse en paralelo con excepción documentada; no saltar compuertas de publicación.
- **BASE** (A0/QA): Congelar base verde V4.3. Dep: ninguna. Aceptación: 10 jobs, SHA y artefactos reproducibles. Estado: verified.
- **OFFLINE** (A0/PIPE): HTML autónomo y paridad. Dep: BASE. Aceptación: Abrir file:// sin red; texturas, físicas, controles y escena equivalentes. Estado: proposed.
- **DEVICE** (A0/MOBILE): Prueba Android física. Dep: OFFLINE. Aceptación: 15 minutos, hardware identificado, cero crashes y recuperaciones. Estado: proposed.
- **SOAK** (A0/QA): Estrés y regresión. Dep: BASE. Aceptación: 100 ciclos de agarre, lanzamiento, salto y combate; cero NaN. Estado: proposed.
- **TELEM** (A1/GPU): Telemetría de fotogramas. Dep: BASE. Aceptación: JSON acotado, p95/p99 y tiempos CPU separados del tiempo GPU. Estado: implemented_unverified.
- **BENCH** (A1/QA): Escenas de referencia. Dep: TELEM. Aceptación: Hash de escena, cámara y calidad reproducibles. Estado: proposed.
- **MODULE** (A1/LEAD): Runtime modular. Dep: BASE. Aceptación: Importable sin DOM; ciclo de vida, APIs públicas y tests. Estado: proposed.
- **CLOCK** (A1/PHYS): Reloj y replay. Dep: MODULE. Aceptación: Entrada por tick, semilla, registro de tiempo perdido. Estado: proposed.
- **HASH** (A1/PIPE): Integridad de activos. Dep: MODULE. Aceptación: SHA256 verificado, rutas seguras, licencias y dependencias glTF. Estado: proposed.
- **MEM** (A1/GPU): Presupuesto de memoria. Dep: TELEM. Aceptación: Memoria nativa medida y estimación de textura diferenciadas. Estado: proposed.
- **ABI** (A2/NEXUS): ABI v1. Dep: BASE. Aceptación: Manifiestos, comandos, eventos, permisos y versión. Estado: implemented_unverified.
- **PORT** (A2/NEXUS): Adaptador runtime. Dep: ABI, MODULE. Aceptación: PRISM controla actor; MYTHOS emite diálogo; retornan eventos. Estado: proposed.
- **PEERS** (A2/NEXUS): Compatibilidad bilateral. Dep: PORT. Aceptación: Inspección de APIs reales y fixtures compartidos con ambos repos. Estado: proposed.
- **SAVE** (A2/NEXUS): Persistencia interoperable. Dep: PORT, CLOCK. Aceptación: Migraciones, IDs estables, rollback y estado de tres dominios. Estado: proposed.
- **E2E** (A2/NEXUS): Quest integrada. Dep: PEERS, SAVE. Aceptación: PRISM regla, ARTÍFICE acción, MYTHOS consecuencia y save/load. Estado: proposed.
- **HUMAN** (A3/BIO): Humano editable existente. Dep: BASE. Aceptación: 53 huesos, ropa, cabello, ojos, morphs y locomoción. Estado: verified.
- **MORPH** (A3/BIO): Morfología avanzada. Dep: HUMAN, HASH. Aceptación: Proporciones, rostro y cuerpo sin artefactos críticos. Estado: proposed.
- **RACES** (A3/BIO): Razas y criaturas. Dep: MORPH. Aceptación: 3 anatomías no humanas, rigs, perfiles y LOD. Estado: proposed.
- **FIT** (A3/BIO): Ropa y accesorios. Dep: MORPH. Aceptación: Ajuste por morph, ocultación y prueba de clipping. Estado: proposed.
- **HAIR** (A3/BIO): Cabello, piel y ojos. Dep: HUMAN. Aceptación: Hair cards y materiales escalables. Estado: proposed.
- **LIB** (A3/ART): Biblioteca de arte. Dep: HASH. Aceptación: Licencias, armas ficticias, arquitectura, criaturas, UV/PBR/LOD. Estado: proposed.
- **GENEXPORT** (A3/BIO): Exportar seres. Dep: RACES, FIT, HAIR. Aceptación: glTF, rig, morphs, perfil y materiales reimportables. Estado: proposed.
- **CLIPS** (A4/ANIM): Clips de calidad. Dep: HUMAN, HASH. Aceptación: Fuentes licenciadas, catálogo y retarget verificable. Estado: proposed.
- **GRAPH** (A4/ANIM): Grafo de animación. Dep: CLIPS, MODULE. Aceptación: Blend trees, transiciones, eventos y root motion. Estado: proposed.
- **IK** (A4/ANIM): IK manos y pies. Dep: GRAPH. Aceptación: Error de contacto menor de 5 cm en fixtures. Estado: proposed.
- **CONTACT** (A4/PHYS): Física y consultas. Dep: CLOCK. Aceptación: Sweep, CCD, sensores, grupos y colisiones compuestas. Estado: proposed.
- **CARRY** (A4/PHYS): Agarre y lanzamiento robustos. Dep: CONTACT, IK. Aceptación: 100 ciclos, pared, velocidad acotada y cero recuperación. Estado: proposed.
- **FIGHT** (A4/ANIM): Combos y reacciones. Dep: GRAPH, IK, CONTACT. Aceptación: Eventos de impacto, respuesta esquelética y pruebas de alcance. Estado: proposed.
- **RAG** (A4/PHYS): Ragdoll. Dep: CONTACT, GRAPH. Aceptación: Límites, estabilidad y recuperación a animación. Estado: proposed.
- **CLOTH** (A4/PHYS): Ropa y cabello físicos. Dep: RAG, FIT, HAIR. Aceptación: XPBD o alternativa medida, restricciones, LOD y estrés. Estado: proposed.
- **SCENE** (A5/WORLD): Escena serializable. Dep: PORT, HASH. Aceptación: Jerarquía, componentes, triggers, persistencia. Estado: proposed.
- **TERRAIN** (A5/WORLD): Terreno y biomas. Dep: SCENE. Aceptación: 3 biomas, altura, material y collider sincronizados. Estado: proposed.
- **NAV** (A5/AI): Navegación. Dep: CONTACT, SCENE. Aceptación: Navmesh, replan y obstáculos. Estado: proposed.
- **BEHAVE** (A5/AI): NPC con objetivos. Dep: NAV, E2E. Aceptación: Percepción, rutinas, diálogo, combate y estado. Estado: proposed.
- **CHUNK** (A5/WORLD): Streaming sectorial. Dep: TERRAIN, NAV. Aceptación: Escenario de 1 km², sin fugas al cargar/descargar. Estado: proposed.
- **CROWD** (A5/AI): Multitudes. Dep: BEHAVE, CHUNK. Aceptación: 8 humanos detallados cercanos y 24 NPC simulados, medir escala. Estado: proposed.
- **LOD** (A6/GPU): LOD y culling. Dep: LIB, BENCH. Aceptación: Geometría visible, draws y calidad medidos. Estado: proposed.
- **COMPRESS** (A6/GPU): Compresión. Dep: HASH, MEM. Aceptación: KTX2/Basis, meshopt y fallback. Estado: proposed.
- **GRAPHICS** (A6/GPU): Render graph. Dep: MODULE, BENCH. Aceptación: Pases instrumentados y recursos gestionados. Estado: proposed.
- **LIGHT** (A6/GPU): Iluminación escalable. Dep: GRAPHICS. Aceptación: PBR, probes/lightmaps y sombras. Estado: proposed.
- **FX** (A6/GPU): FX y atmósfera. Dep: LIGHT. Aceptación: Agua, clima, partículas, niebla y presupuesto. Estado: proposed.
- **SKIN** (A6/GPU): Render de seres. Dep: LIGHT, GENEXPORT. Aceptación: Piel, cabello, ojos y materiales por perfil. Estado: proposed.
- **BACKEND** (A7/MOBILE): Decisión de backend. Dep: GRAPHICS, BENCH, DEVICE. Aceptación: ADR WebGL2 vs Vulkan/WebGPU con prototipo medido. Estado: proposed.
- **NATIVE** (A7/MOBILE): Runtime Android. Dep: BACKEND. Aceptación: ARM64, lifecycle, térmica, recuperación y offline. Estado: proposed.
- **INPUT** (A7/MOBILE): Entrada adaptable. Dep: NATIVE. Aceptación: Táctil, mando, accesibilidad y reasignación. Estado: proposed.
- **PERF** (A7/MOBILE): Rendimiento físico. Dep: NATIVE, LOD, COMPRESS. Aceptación: 30 FPS básico y 60 FPS medio, p95 y 15 min. Estado: proposed.
- **EDITOR** (A8/UX): Editor de escenas. Dep: SCENE, GENEXPORT, GRAPHICS. Aceptación: Inspector, transformaciones, undo/redo y exportación. Estado: proposed.
- **ANIMEDIT** (A8/UX): Editor de animación. Dep: EDITOR, GRAPH, IK. Aceptación: Timeline, clips, retarget y preview. Estado: proposed.
- **CHARACTER** (A8/UX): Editor de seres. Dep: EDITOR, GENEXPORT. Aceptación: Razas, morphs, ropa, cabello y presets. Estado: proposed.
- **SDK** (A8/PIPE): SDK y extensiones. Dep: EDITOR, PEERS. Aceptación: Plugins aislados, semver, ejemplos y documentación. Estado: proposed.
- **BUILD** (A8/QA): Construcción reproducible. Dep: SDK, NATIVE. Aceptación: HTML/APK, hashes, SBOM, licencias. Estado: proposed.
- **RPG** (A9/GAME): Demo RPG abierto. Dep: CHUNK, BEHAVE, FIGHT, E2E, BUILD. Aceptación: Quest ramificada, combate, exploración, inventario. Estado: proposed.
- **SIM** (A9/GAME): Demo simulador. Dep: CHARACTER, CLOTH, CROWD, BUILD. Aceptación: Seres, rutinas, relaciones con PRISM/MYTHOS. Estado: proposed.
- **STORY** (A9/GAME): Demo aventura narrativa. Dep: E2E, ANIMEDIT, BUILD. Aceptación: Diálogo, cámaras, decisiones y consecuencias. Estado: proposed.
- **COMPARE** (A10/QA): Benchmark contra Godot. Dep: RPG, SIM, STORY, PERF. Aceptación: Mismo hardware, escena, resolución, calidad y duración. Estado: proposed.
- **RELEASE** (A10/PIPE): Candidato de publicación. Dep: COMPARE, SDK. Aceptación: Regresión, licencias, docs, rollback y feedback físico. Estado: proposed.
- **SCALE** (A11/LEAD): Escala siguiente generación. Dep: RELEASE. Aceptación: Más entidades y superficie según evidencia, no promesas. Estado: proposed.
- **ECOSYSTEM** (A11/LEAD): Ecosistema mantenible. Dep: RELEASE. Aceptación: Dos proyectos externos reproducibles, compatibilidad y SDK. Estado: proposed.
## Presupuestos y pruebas
Android básico ARM64 4 GB, Adreno 610-class: 30 fps objetivo, p95 <=40ms, <=450 MiB RSS, <=128 MiB texturas decodificadas estimadas, <=200 draws y <=300k triángulos visibles del pass principal como presupuesto inicial, 8 humanos detallados cercanos y 24 NPC simulados. Medio 6GB: 60fps p95 <=22ms objetivo; alto 8GB escala gráfica. Prueba física de 15 min tras calentamiento; 1% low, p99, memoria, energía, temperatura, crashes y pérdida de ticks. Comparar igual hardware/escena/calidad/resolución. CPU submit no es tiempo GPU y software rasterizer no es Android. Cero penetraciones críticas y recuperaciones en pruebas normales.
## Gobierno de ejecución
Leer este plan y JSON, consultar HEAD/CI, seleccionar tarea habilitada, implementar, probar, registrar SHA/run/artifact/métricas y limitaciones; actualizar estado a verified solo con evidencia. Bloquear release ante fallos. Feedback físico invalida un verde insuficiente. Guardar última revisión verde, no tocar main/APK estable sin autorización. Assets con licencias y atribución; no gasto ni agentes autónomos ficticios. Decisiones de arquitectura mediante ADR y benchmark. Compatibilidad Nexus en cada cambio de contrato.
## Prioridad inmediata
OFFLINE, TELEM, SOAK y DEVICE; MODULE y CLOCK; después PORT, PEERS, SAVE y E2E. No ofrecer otra demo certificada hasta cumplir la compuerta pertinente.