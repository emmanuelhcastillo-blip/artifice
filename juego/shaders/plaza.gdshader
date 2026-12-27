shader_type spatial;
#include "res://shaders/luz_horneada.gdshaderinc"
// Piso del Parque de la Libertad en estilo cómic, dibujado sin texturas:
// modo 0: adoquín gris en cesta (como el que rodea los canteros en las fotos de nov. 2026)
// modo 1: losas claras rosadas y crema en hileras (senderos)
// modo 2: losas grandes de hormigón gris, gastadas, con manchas, grietas y juntas sucias, como en
//         el video «Cuba en 360» del parque (dic. 2026); cada losa algo inclinada y de otro tono
// Las juntas son líneas de tinta suaves que se desvanecen de lejos para que no tiemblen.
#include "res://shaders/comic.gdshaderinc"

uniform int modo = 0;

varying vec3 pm;

void vertex() {
	pm = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}


// sombras largas de los edificios con el sol bajo de la tarde, horneadas en una imagen desde
// la planta de cada edificio y su altura (herramientas: recursos/mundo/sombras_parque.png)
uniform sampler2D sombra_edif : hint_default_black, filter_linear, repeat_disable;
uniform vec4 sombra_rect = vec4(-200.0, -60.0, 20.0, 140.0);
uniform float sombra_fuerza = 0.0;
vec3 con_sombra_edif(vec3 c, vec2 xz) {
	if (sombra_fuerza <= 0.0) { return c; }
	vec2 uv = (xz - sombra_rect.xy) / (sombra_rect.zw - sombra_rect.xy);
	if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) { return c; }
	// r: sombra del sol; g: oclusión ambiental (pie de paredes, esquinas, bajo copas y portales)
	return luz_suelo_aplicar(c, xz, texture(sombra_edif, uv).rgb, sombra_fuerza);
}

float h21(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float ruido(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
}

float junta(float d, float w, float fw) {
	return 1.0 - smoothstep(w - fw, w + fw, d);
}

void fragment() {
	vec2 p = pm.xz;
	vec3 c;
	float d;
	float fw;
	float jw = 0.012;
	float jo = 0.55;
	float lejos_max = 1.0;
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
	} else if (modo == 2) {
		// losas de 0,9 m en cuadrícula; de vez en cuando una partida en dos
		vec2 q = p / 0.9;
		vec2 id = floor(q);
		vec2 f = fract(q);
		float r = h21(id);
		float rr = h21(id + 13.0);
		d = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)) * 0.9;
		if (rr < 0.18) {
			d = min(d, abs(f.x - 0.5) * 0.9);
		}
		c = mix(vec3(0.6, 0.6, 0.58), vec3(0.74, 0.73, 0.7), r);
		// grano del hormigón, manchas grandes de humedad y suciedad, desgaste
		float g = ruido(p * 9.0) * 0.5 + ruido(p * 23.0) * 0.5;
		float mancha = smoothstep(0.55, 0.85, ruido(p * 0.35 + 3.0)) * 0.22 + smoothstep(0.6, 0.9, ruido(p * 1.3 + 9.0)) * 0.12;
		c *= 0.9 + 0.16 * g;
		c *= 1.0 - mancha;
		// grieta fina en algunas losas
		if (rr > 0.86) {
			vec2 a = vec2(h21(id + 3.0), 0.0);
			vec2 b = vec2(h21(id + 5.0), 1.0);
			vec2 pa = f - a;
			vec2 ba = b - a;
			float t = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
			float dg = length(pa - ba * t) + (ruido(f * 12.0 + id) - 0.5) * 0.03;
			c *= 1.0 - (1.0 - smoothstep(0.004, 0.012, abs(dg))) * 0.45 * (1.0 - smoothstep(0.02, 0.05, fwidth(p.x) + fwidth(p.y)));
		}
		// cada losa algo inclinada: cambia un poco la luz entre losas vecinas
		vec3 inc = vec3(h21(id + 21.0) - 0.5, 0.0, h21(id + 31.0) - 0.5) * 0.12;
		NORMAL = normalize(NORMAL + (VIEW_MATRIX * vec4(inc, 0.0)).xyz);
		fw = fwidth(p.x) + fwidth(p.y);
		jw = 0.018;
		jo = 0.42;
		lejos_max = 0.3;
	} else if (modo == 3) {
		// lajas irregulares de piedra gris oscura, como en el parque de la Rueda (fotos de 2026):
		// celdas de Voronoi de unos 0,6 m; la junta es la distancia al borde de la celda
		vec2 q = p / 0.5;
		vec2 iq = floor(q);
		vec2 fq = fract(q);
		float d1 = 8.0;
		float d2 = 8.0;
		vec2 id1 = vec2(0.0);
		for (int y = -1; y <= 1; y++) {
			for (int x = -1; x <= 1; x++) {
				vec2 g = vec2(float(x), float(y));
				vec2 o = vec2(h21(iq + g), h21(iq + g + 17.0)) * 0.85 + 0.075;
				float dd = length(g + o - fq);
				if (dd < d1) { d2 = d1; d1 = dd; id1 = iq + g; } else if (dd < d2) { d2 = dd; }
			}
		}
		d = (d2 - d1) * 0.5 * 0.5;
		float r = h21(id1);
		c = mix(vec3(0.27, 0.27, 0.27), vec3(0.42, 0.41, 0.39), r);
		float g = ruido(p * 11.0) * 0.5 + ruido(p * 27.0) * 0.5;
		c *= 0.88 + 0.2 * g;
		c *= 1.0 - smoothstep(0.55, 0.85, ruido(p * 0.4 + 5.0)) * 0.18;
		fw = fwidth(p.x) + fwidth(p.y);
		jw = 0.022;
		jo = 1.7;
		lejos_max = 0.4;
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
	float lejos = smoothstep(0.02, 0.06, fw) * lejos_max;
	float j = junta(d, jw, fw) * (1.0 - lejos);
	c = mix(c, c * jo, j);
	ALBEDO = con_sombra_edif(c * COLOR.rgb, pm.xz);
	ROUGHNESS = 1.0;
	SPECULAR = 0.0;
}
