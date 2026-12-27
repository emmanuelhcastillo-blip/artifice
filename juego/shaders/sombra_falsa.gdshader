shader_type spatial;
// Sombra de contacto barata: un óvalo oscuro de bordes suaves pegado al suelo. Sustituye a las
// sombras en tiempo real, que en el teléfono de Emmanuel bajaban de 21 a 12 FPS.
render_mode unshaded, blend_mix, depth_draw_never, cull_disabled, shadows_disabled;

uniform float fuerza = 0.42;
global uniform sampler2D luz_suelo;
global uniform vec4 luz_rect;
varying vec3 wp;

void vertex() {
	wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	vec2 q = UV * 2.0 - 1.0;
	// óvalo (color r = 1) o rectángulo de esquinas redondas (r = 0); g = 0 deja el centro macizo
	float rect = pow(pow(abs(q.x), 5.0) + pow(abs(q.y), 5.0), 0.2);
	float r = mix(rect, length(q), COLOR.r);
	float a = 1.0 - smoothstep(mix(0.62, 0.35, COLOR.g), 1.0, r);
	ALBEDO = vec3(0.05, 0.07, 0.12);
	ALPHA = a * a * fuerza * COLOR.a;
	// color b < 1: sombra del sol proyectada; donde ya hay sombra horneada (copa, edificio) no se suma
	if (COLOR.b < 0.99) {
		vec2 uv = (wp.xz - luz_rect.xy) / (luz_rect.zw - luz_rect.xy);
		float ya = (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) ? 0.0 : texture(luz_suelo, uv).r;
		ALPHA *= 1.0 - smoothstep(0.25, 0.7, ya);
	}
}
