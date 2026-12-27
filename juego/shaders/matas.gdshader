shader_type spatial;
// Matas de hierba en tarjetas cruzadas: hojas finas recortadas en el shader y viento suave.
render_mode cull_disabled;
#include "res://shaders/comic.gdshaderinc"
#include "res://shaders/luz_horneada.gdshaderinc"

varying vec3 pm;

void vertex() {
	vec3 base = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	float h = UV.y;
	VERTEX.x += sin(TIME * 1.7 + base.x * 0.9 + base.z * 0.4) * 0.03 * h;
	VERTEX.z += cos(TIME * 1.3 + base.z * 0.8) * 0.025 * h;
	pm = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

float hm(float x) { return fract(sin(x * 91.7) * 43758.5); }

void fragment() {
	// cada tarjeta tiene 9 hojas de alto distinto que se afinan hacia la punta
	float x = UV.x * 9.0;
	float k = floor(x);
	float alto = 0.45 + 0.55 * hm(k + COLOR.a * 13.0);
	float centro = 0.5 + (hm(k + 3.1) - 0.5) * 0.5 + (UV.y) * (hm(k + 7.0) - 0.5) * 0.8;
	float ancho = 0.42 * (1.0 - UV.y / alto);
	if (UV.y > alto || abs(fract(x) - centro) > ancho) {
		discard;
	}
	vec3 c = COLOR.rgb * mix(0.55, 1.15, UV.y / alto) * (0.85 + 0.3 * hm(k + 1.7));
	ALBEDO = luz_horneada(c, vec3(pm.x, pm.y - UV.y * 0.3, pm.z), vec3(0.0, 1.0, 0.0));
	ROUGHNESS = 1.0;
	SPECULAR = 0.0;
}
