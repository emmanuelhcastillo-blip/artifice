shader_type spatial;
// Césped de los canteros en estilo cómic: verde apagado con zonas secas (color del vértice),
// trazos de hierba dibujados, calvas de tierra y la luz horneada del parque.
#include "res://shaders/comic.gdshaderinc"
#include "res://shaders/luz_horneada.gdshaderinc"

varying vec3 pm;
varying vec3 nw;

void vertex() {
	pm = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	nw = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
}

float hc(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float rc(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hc(i), hc(i + vec2(1.0, 0.0)), f.x), mix(hc(i + vec2(0.0, 1.0)), hc(i + vec2(1.0, 1.0)), f.x), f.y);
}

void fragment() {
	vec2 p = pm.xz;
	// verde de base: el del vértice (vivo o seco) bajado a un tono real de grama tropical
	vec3 c = COLOR.rgb * vec3(0.56, 0.6, 0.46);
	float grande = rc(p * 0.35) * 0.6 + rc(p * 1.1) * 0.4;
	c *= 0.82 + 0.3 * grande;
	// calvas de tierra donde la gente pisa
	float calva = smoothstep(0.7, 0.82, rc(p * 0.22 + 7.3) * 0.7 + rc(p * 2.3) * 0.3);
	c = mix(c, vec3(0.46, 0.37, 0.26), calva * 0.85);
	// trazos de hierba: rayitas cortas inclinadas, unas claras y otras oscuras
	vec2 q = vec2(p.x * 0.8 + p.y * 0.35, p.y * 0.9 - p.x * 0.3) * 9.0;
	vec2 celda = floor(q);
	vec2 f = fract(q) - 0.5;
	float h = hc(celda);
	float trazo = smoothstep(0.09, 0.0, abs(f.x + (f.y + 0.5) * (h - 0.5) * 0.6)) * smoothstep(0.5, 0.1, abs(f.y));
	c *= 1.0 + (h > 0.5 ? 0.22 : -0.25) * trazo * (1.0 - calva);
	ALBEDO = luz_horneada(c, pm, nw);
	ROUGHNESS = 1.0;
	SPECULAR = 0.0;
}
