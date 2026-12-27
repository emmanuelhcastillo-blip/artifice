shader_type spatial;
#include "res://shaders/luz_horneada.gdshaderinc"
// Material común en estilo cómic: textura opcional suavizada, color de vértice y color fijo,
// coordenadas normales o del mundo (triplanar sencillo), luz de cómic de dos tonos.
// Versión del asfalto: los baches de verdad se recortan aquí (discard) y debajo hay una malla
// con el hueco, su borde roto y su fondo (ver MtzCarros._baches).
#include "res://shaders/comic.gdshaderinc"

uniform sampler2D textura : source_color, hint_default_white, filter_linear_mipmap_anisotropic, repeat_enable;
uniform vec4 color : source_color = vec4(1.0);
uniform float metros = 1.0;
uniform bool del_mundo = false;
uniform bool color_vertice = true;
uniform float textura_fuerza : hint_range(0.0, 1.0) = 0.45;

uniform vec4 baches[16];   // x, z del mundo, radio, semilla
uniform int n_baches = 0;

varying vec3 pm;
varying vec3 nm;

void vertex() {
	pm = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	nm = abs(normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz));
}

float radio_bache(vec4 b, vec2 d) {
	float a = atan(d.y, d.x);
	return b.z * (1.0 + 0.22 * sin(a * 3.0 + b.w) + 0.12 * sin(a * 5.0 + b.w * 2.3) + 0.06 * sin(a * 9.0 + b.w * 4.1));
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

void fragment() {
	for (int k = 0; k < n_baches; k++) {
		vec2 d = pm.xz - baches[k].xy;
		if (dot(d, d) < baches[k].z * baches[k].z * 2.0 && length(d) < radio_bache(baches[k], d)) {
			discard;
		}
	}
	vec3 t;
	vec3 media;
	if (del_mundo) {
		vec3 b = nm / max(nm.x + nm.y + nm.z, 0.001);
		t = texture(textura, pm.zy / metros).rgb * b.x + texture(textura, pm.xz / metros).rgb * b.y
			+ texture(textura, pm.xy / metros).rgb * b.z;
		media = textureLod(textura, pm.xz / metros, 12.0).rgb;
	} else {
		t = texture(textura, UV / metros).rgb;
		media = textureLod(textura, UV / metros, 12.0).rgb;
	}
	// cómic: se queda el color medio de la textura y solo un poco de su detalle
	t = mix(media, t, textura_fuerza);
	vec3 c = color.rgb * t;
	if (color_vertice) {
		c *= COLOR.rgb;
	}
	ALBEDO = con_sombra_edif(c, pm.xz);
	ROUGHNESS = 1.0;
	SPECULAR = 0.0;
}
