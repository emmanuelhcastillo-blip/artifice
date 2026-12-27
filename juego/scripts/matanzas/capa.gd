class_name MtzCapa
extends RefCounted
## Acumula vértices de una malla (se llena en un hilo y se convierte en ArrayMesh en el hilo principal).

var v := PackedVector3Array()
var n := PackedVector3Array()
var c := PackedColorArray()
var uv := PackedVector2Array()
var uv2 := PackedVector2Array()
var i := PackedInt32Array()
var con_uv2 := false


func vacia() -> bool:
	return i.is_empty()


func punto(p: Vector3, nor: Vector3, col: Color, t: Vector2, t2 := Vector2.ZERO) -> int:
	v.append(p)
	n.append(nor)
	c.append(col)
	uv.append(t)
	uv2.append(t2)
	return v.size() - 1


func tri(a: int, b: int, d: int) -> void:
	i.append(a)
	i.append(b)
	i.append(d)


## Cuadrilátero a-b-c-d en orden horario visto desde la cara (en Godot esa es la cara delantera).
func quad(a: int, b: int, cc: int, d: int) -> void:
	i.append(a)
	i.append(b)
	i.append(cc)
	i.append(a)
	i.append(cc)
	i.append(d)


func arrays() -> Array:
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = v
	a[Mesh.ARRAY_NORMAL] = n
	a[Mesh.ARRAY_COLOR] = c
	a[Mesh.ARRAY_TEX_UV] = uv
	if con_uv2:
		a[Mesh.ARRAY_TEX_UV2] = uv2
	a[Mesh.ARRAY_INDEX] = i
	return a


## Triángulos sueltos para una forma de colisión cóncava.
func caras() -> PackedVector3Array:
	var f := PackedVector3Array()
	f.resize(i.size())
	for k in i.size():
		f[k] = v[i[k]]
	return f


## Como quad(), pero corrige el orden para que la cara mire hacia `nor`.
func quad_n(a: int, b: int, cc: int, d: int, nor: Vector3) -> void:
	if (v[cc] - v[a]).cross(v[b] - v[a]).dot(nor) < 0.0:
		quad(a, d, cc, b)
	else:
		quad(a, b, cc, d)


func tri_n(a: int, b: int, d: int, nor: Vector3) -> void:
	if (v[d] - v[a]).cross(v[b] - v[a]).dot(nor) < 0.0:
		tri(a, d, b)
	else:
		tri(a, b, d)


## Desde el vértice «desde» en adelante, sin desconchado ni humedad (interiores, puertas, escenarios):
## el sombreador lo lee en el alfa del color.
func sin_desgaste(desde: int) -> void:
	for k in range(desde, c.size()):
		c[k].a = 0.98
