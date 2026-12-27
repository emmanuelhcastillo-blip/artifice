shader_type spatial;
// Solo para hornear: pinta la altura sobre el suelo (0 a 32 m) en gris, para sacar del juego
// el mapa de alturas visto desde arriba y desde abajo (herramientas/hornear_luz.py).
render_mode unshaded, cull_disabled, shadows_disabled, fog_disabled;

uniform sampler2D suelo : filter_linear;
uniform vec4 rect;
varying vec3 wp;

void vertex() {
	wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	vec2 uv = (wp.xz - rect.xy) / (rect.zw - rect.xy);
	float h = wp.y - texture(suelo, uv).r;
	if (h < 0.5) {
		discard;
	}
	float v = clamp(h / 32.0, 0.0, 1.0);
	// la imagen sale en sRGB: se compensa para leer el valor lineal tal cual
	ALBEDO = vec3(pow((v + 0.055) / 1.055, 2.4));
}
