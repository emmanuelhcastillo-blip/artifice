shader_type spatial;
render_mode cull_disabled;
#include "res://shaders/comic.gdshaderinc"
// Palmas reales y árboles: hojas recortadas en el shader (sin texturas) y viento suave.
// COLOR.a: 1 = tronco, 0 = penca de palma, 0.5 = racimo de hojas.
varying float modo;
varying vec3 col;
varying vec3 nv;

void vertex() {
	modo = COLOR.a;
	col = COLOR.rgb;
	vec3 base = (MODEL_MATRIX * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
	float f = modo > 0.9 ? 0.25 : 1.0;
	float h = max(VERTEX.y, 0.0);
	VERTEX.x += sin(TIME * 1.3 + base.x * 0.31 + VERTEX.y * 0.15) * 0.012 * h * f;
	VERTEX.z += cos(TIME * 1.05 + base.z * 0.27 + VERTEX.y * 0.1) * 0.01 * h * f;
	nv = (MODELVIEW_MATRIX * vec4(NORMAL, 0.0)).xyz;
}

float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y);
}

void fragment() {
	vec3 c = col;
	if (modo < 0.25) {
		float x = UV.x * 2.0 - 1.0;
		float y = UV.y;
		float largo = sin(clamp(y * 1.05, 0.0, 1.0) * 3.14159) * 0.97 + 0.03;
		float hoja = fract(y * 38.0 + abs(x) * 2.2);
		if (abs(x) > largo || (hoja < 0.46 && abs(x) > 0.05)) {
			discard;
		}
		c *= 0.78 + 0.35 * abs(x) + (h21(vec2(floor(y * 38.0), sign(x))) - 0.5) * 0.18;
	} else if (modo < 0.75) {
		vec2 q = UV * 2.0 - 1.0;
		float r = dot(q, q);
		float n = ruido(UV * 6.0 + col.r * 31.0) * 0.55 + ruido(UV * 15.0 + col.g * 17.0) * 0.45;
		if (n < 0.3 + r * 0.42) {
			discard;
		}
		c *= 0.7 + n * 0.55;
	} else {
		// tronco liso de palma real: anillos finos y suaves, manchas grandes de humedad abajo,
		// sin el ruido vertical que lo hacía parecer tela arrugada
		float anillo = smoothstep(0.82, 0.95, fract(UV.y * 24.0)) * 0.12;
		float mancha = ruido(vec2(UV.x * 2.0, UV.y * 1.5)) * 0.12;
		c *= (0.95 - anillo - mancha) * mix(0.82, 1.0, smoothstep(0.0, 0.8, UV.y));
	}
	NORMAL = normalize(nv);
	ALBEDO = c;
	ROUGHNESS = 0.85;
}
