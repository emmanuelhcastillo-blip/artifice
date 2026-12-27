shader_type spatial;
// Sombra de contacto barata: un óvalo oscuro de bordes suaves pegado al suelo. Sustituye a las
// sombras en tiempo real, que en el teléfono de Emmanuel bajaban de 21 a 12 FPS.
render_mode unshaded, blend_mix, depth_draw_never, cull_disabled, shadows_disabled;

uniform float fuerza = 0.42;

void fragment() {
	vec2 q = UV * 2.0 - 1.0;
	float r = length(q);
	float a = 1.0 - smoothstep(0.35, 1.0, r);
	ALBEDO = vec3(0.05, 0.07, 0.12);
	ALPHA = a * a * fuerza * COLOR.a;
}
