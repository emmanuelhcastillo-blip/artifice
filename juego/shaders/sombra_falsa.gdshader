shader_type spatial;
// Sombra de contacto barata: un óvalo oscuro de bordes suaves pegado al suelo. Sustituye a las
// sombras en tiempo real, que en el teléfono de Emmanuel bajaban de 21 a 12 FPS.
render_mode unshaded, blend_mix, depth_draw_never, cull_disabled, shadows_disabled;

uniform float fuerza = 0.42;

void fragment() {
	vec2 q = UV * 2.0 - 1.0;
	// óvalo (color r = 1) o rectángulo de esquinas redondas (r = 0); g = 0 deja el centro macizo
	float rect = pow(pow(abs(q.x), 5.0) + pow(abs(q.y), 5.0), 0.2);
	float r = mix(rect, length(q), COLOR.r);
	float a = 1.0 - smoothstep(mix(0.62, 0.35, COLOR.g), 1.0, r);
	ALBEDO = vec3(0.05, 0.07, 0.12);
	ALPHA = a * a * fuerza * COLOR.a;
}
