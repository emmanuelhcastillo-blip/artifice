# Matanzas en ARTÍFICE: API para modelar hitos

Núcleo: `fuente/matanzas.js`. Cada hito va en su propio archivo (`fuente/mtz_*.js`), que `fuente/build.py` ya incluye después de `matanzas.js`.

## Mapa (sector = 44 m; manzana de 32×32 m centrada en cx=i·44, cz=j·44)
- El este (+x) es la bahía. `i=5` es el malecón y `i≥6` es el mar.
- El norte (−z) es Versalles. El río Yumurí corre por la fila `j=-4` y Versalles queda en `j≤-5`.
- El sur (+z) es Pueblo Nuevo. El río San Juan corre por la fila `j=2`, con el Paseo de Narváez en su orilla norte, y Pueblo Nuevo queda en `j≥3`.
- El centro histórico ocupa `j` de −3 a 1.
- La Calle del Medio es la calle entre las filas `j=-1` y `j=0`, en z de −28 a −16.
- El mundo va de −7 a 7 en i y en j (OPENHALF=8).
- Cada sector dibuja su manzana (x de cx−16 a cx+16, z de cz−16 a cz+16) más la mitad de la acera. Le pertenecen la calle de su lado +x (x de cx+16 a cx+28) y la de su lado +z (z de cz+16 a cz+28).
- La acera llega a ±17. Los coches circulan por las calles, así que no hay que poner nada sólido en la calzada.

| Sector (i,j) | Archivo | Hito |
|---|---|---|
| (0,0) y vecinos (−1,0), (1,0), (0,−1), (0,1) | mtz_libertad.js | Parque de la Libertad (Martí y la Libertad), Museo Farmacéutico Triolet, Palacio de Gobierno, Casino Español, Hotel Velasco |
| (2,1), (3,1), (4,1), (3,0), (4,0) | mtz_vigia.js | Plaza de la Vigía: Teatro Sauto, Palacio de Junco, Parque de Bomberos, Ediciones Vigía, monumento al Soldado Desconocido |
| (2,0), (−5,−6), (4,−6), (−2,−6) | mtz_iglesias.js | Catedral de San Carlos Borromeo, Ermita de Monserrate (en loma), Castillo de San Severino, Iglesia de San Pedro (Versalles) |
| filas de río j=2 y j=−4 | mtz_puentes.js | Puentes con nombre (Calixto García de hierro, La Concordia, etc.), mejoras del Paseo de Narváez y de los ríos |

## Mapa real (OpenStreetMap)
`tools/osm/matanzas-centro.osm` contiene los datos de OSM (ODbL) del recuadro -81.595..-81.560 × 23.030..23.062. `fuente/mtz_mapa.js`, que genera el agente cartógrafo, define:

```js
MTZ_MAPA={half, celdas:{"i,j":"manzana"|"parque"|"plaza"|"rio_ew"|"rio_ns"|"mar"|"malecon"|"campo"|"loma"|"hito"},
  hitos:{sauto:[i,j], ...}, puentes:[{i,j,calle:'x'|'z',nombre,tipo:'hierro'|'piedra'|'moderno'}], alturas:{"i,j":metros}, nombres:{"i,j":"Calle..."}}
```

Los hitos se registran **por nombre**, sin coordenadas: el mapa decide en qué sector caen.
```js
mtzHito('sauto', C=>{...})
```
El núcleo llama a la función en el sector `MTZ_MAPA.hitos.sauto`. Mientras el mapa no exista, se usa la tabla de abajo como respaldo.

Nombres de hitos:
- Parque y alrededores: `libertad`, `farmacia_triolet`, `palacio_gobierno`, `casino_espanol`, `hotel_velasco`.
- Plaza de la Vigía: `vigia_plaza`, `sauto`, `junco`, `bomberos`, `ediciones_vigia`.
- Iglesias y fortificaciones: `catedral`, `monserrate`, `san_severino`, `san_pedro`.
- Otros: `estacion_tren`, `paseo_marti`.

Los puentes se registran con `mtzPuenteTipo('nombre', (C,xb0,xb1,z0,z1,eje)=>{...})`, que dibuja un puente en la calle indicada.

## Registrar un hito (respaldo con coordenadas fijas)
```js
mtzReg(i,j,C=>{ /* dibujar */ });
```
`C = {i,j,cx,cz,WG,PG,boxes,r,dd,bi}`:
- `PG` es el GB donde se dibuja todo.
- `boxes` son las colisiones `{x0,x1,z0,z1,h}`.
- `r()` es el aleatorio determinista del sector.

## Herramientas
- `mtzSuelo(C,col)`: acera y bordillo de la manzana. Llámala casi siempre.
- `mtzEdif(C,x,z,w,d,h,col,()=>{dibujo})`: edificio destructible, con colisión, vida y escombros. Úsala en cada edificio grande, siempre en el mismo orden.
- `mtzCasona(C,x,z,W,D,cara,o)`: casona en hilera.
  - `cara` es la dirección a la que mira la fachada: 's' (+z), 'n' (−z), 'e' (+x) u 'o' (−x).
  - Opciones de `o`: `{pisos:1-3, col, tienda:'farmacia'|..., portal, balcon, teja, balaustre, almacen}`.
- `mtzManzana(C,'centro')` y `mtzPlazuela(C)`: manzana o plazuela genérica.
- `mtzRio(C)`: río estándar. Un hito de río puede llamarla y luego añadir encima.
- Piezas cacheadas, que se colocan con `putGB(C.PG, pieza, x, y, z, yaw, escala)`:
  - `mtzColumna(h,col)`, `mtzBaranda()` (1 m), `mtzFarolPared()`, `mtzBanco()`, `mtzPalmaReal()`, `mtzFlamboyan()`, `mtzFarola()`;
  - `lampPost(PG,x,z,yaw)`.
- Primitivas del motor (`G` es un GB):
  - `box(G,x0,y0,z0,x1,y1,z1,col,{lo})`, `mtzB(...)` (lo mismo con sombreado suave), `pb(G,x,y,z,w,h,d,col)` (caja centrada en la base);
  - `latheG(G,[[r,y],...],col,lados,ox,oz)` (torno), `tubeG(G,[[x,y,z],...],radio|[radios],col,lados)`, `ellG(G,cx,cy,cz,rx,ry,rz,col,seg,anillos)`;
  - `ribG(G,pts,anchos,col)`, `mtzSlope(G,a,b,c,d,col)` (cuadrilátero libre, útil para tejados);
  - `scu('clave',G=>{...})` cachea una pieza y `shade(col,k)` oscurece un color.
- Para construir en coordenadas locales: `const g=new GB(); ...; putGB(C.PG,g,x,0,z,yaw,1)`. Con `yaw=0` el +z local queda en +z del mundo y con `yaw=PI/2` el +z local pasa a +x.
- El suelo de la acera está en y=.16.

## Estilo
- Es un cómic de los 70: el posprocesado ya pone la tinta, las tramas y la posterización.
- La geometría debe tener **siluetas claras y mucho detalle de relieve**: cornisas, molduras, pilastras, columnas, balaustradas, frontones, escalinatas, rejas y estatuas.
- Colores pastel cubanos, con molduras blanco hueso (`MTZ.trim`) y hierro oscuro (`MTZ.hierro`).
- Nada de texto ni de marcas.

## Presupuesto
- Como mucho unos 25 000 triángulos por sector.
- Usa `scu` para las piezas repetidas (columnas, balaustres) y `latheG` con pocos lados (6–10).

## Probar sin pisar a otros
```
tools/qa/mtz-aislado.sh NOMBRE '["vista",x,z,yaw,pitch,y]' ...
```
- Construye en /tmp/mtz-NOMBRE y deja las capturas en docs/matanzas/NOMBRE/.
- yaw=0 mira hacia −z (norte) y yaw=π/2 mira hacia −x (oeste). Hay que comprobarlo con capturas.
- y>0 sirve para una vista aérea.
- Escribe `errores []` y los triángulos.
