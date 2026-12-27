shader_type spatial;
// Piso del Parque de la Libertad en estilo cómic, dibujado sin texturas:
// modo 0: adoquín gris en cesta (como el que rodea los canteros en las fotos de nov. 2026)
// modo 1: losas claras rosadas y crema en hileras (senderos)
// Las juntas son líneas de tinta suaves que se desvanecen de lejos para que no tiemblen.
#include "res://shaders/comic.gdshaderinc"

uniform int modo = 0;

varying vec3 pm;

void vertex() {
	pm = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

float h21(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float junta(float d, float w, float fw) {
	return 1.0 - smoothstep(w - fw, w + fw, d);
}

void fragment() {
	vec2 p = pm.xz;
	vec3 c;
	float d;
	float fw;
	if (modo == 0) {
		// adoquines de 0,24 x 0,12 m en cesta: cada celda de 0,24 m lleva dos piezas
		vec2 q = p / 0.12;
		vec2 celda = floor(q / 2.0);
		vec2 l = q - celda * 2.0;
		bool par = mod(celda.x + celda.y, 2.0) < 1.0;
		vec2 m = par ? l : l.yx;
		d = min(min(fract(m.y), 1.0 - fract(m.y)), min(m.x, 2.0 - m.x)) * 0.12;
		vec2 pieza = celda * 2.0 + (par ? vec2(0.0, floor(l.y)) : vec2(floor(l.x), 0.0));
		float r = h21(pieza);
		c = mix(vec3(0.66, 0.65, 0.63), vec3(0.74, 0.73, 0.7), r);
		fw = fwidth(p.x) + fwidth(p.y);
	} else {
		// losas de 0,9 x 0,45 m a matajunta
		vec2 q = p / vec2(0.9, 0.45);
		q.x += mod(floor(q.y), 2.0) * 0.5;
		vec2 f = fract(q);
		d = min(min(f.x, 1.0 - f.x) * 0.9, min(f.y, 1.0 - f.y) * 0.45);
		float r = h21(floor(q));
		c = r < 0.5 ? vec3(0.9, 0.78, 0.72) : vec3(0.91, 0.86, 0.78);
		c *= 0.94 + 0.06 * h21(floor(q) + 7.0);
		fw = fwidth(p.x) + fwidth(p.y);
	}
	// la junta se ve de cerca y se funde con el color medio de lejos
	float lejos = smoothstep(0.02, 0.06, fw);
	float j = junta(d, 0.012, fw) * (1.0 - lejos);
	c = mix(c, c * 0.55, j);
	ALBEDO = c * COLOR.rgb;
	ROUGHNESS = 1.0;
	SPECULAR = 0.0;
}
