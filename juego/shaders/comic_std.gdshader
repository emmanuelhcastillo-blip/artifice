shader_type spatial;
// Material común en estilo cómic: textura opcional suavizada, color de vértice y color fijo,
// coordenadas normales o del mundo (triplanar sencillo), luz de cómic de dos tonos.
#include "res://shaders/comic.gdshaderinc"

uniform sampler2D textura : source_color, hint_default_white, filter_linear_mipmap_anisotropic, repeat_enable;
uniform vec4 color : source_color = vec4(1.0);
uniform float metros = 1.0;
uniform bool del_mundo = false;
uniform bool color_vertice = true;
uniform float textura_fuerza : hint_range(0.0, 1.0) = 0.45;

varying vec3 pm;
varying vec3 nm;

void vertex() {
	pm = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	nm = abs(normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz));
}

void fragment() {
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
	ALBEDO = c;
	ROUGHNESS = 1.0;
	SPECULAR = 0.0;
}
