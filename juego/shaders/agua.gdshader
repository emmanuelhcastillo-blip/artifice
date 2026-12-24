shader_type spatial;
render_mode cull_disabled;
// Agua del mar, la bahía y los ríos: olas suaves calculadas, sin texturas.
uniform vec3 profundo : source_color = vec3(0.03, 0.2, 0.27);
uniform vec3 claro : source_color = vec3(0.12, 0.42, 0.46);
varying vec3 pw;

void vertex() {
	pw = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

vec2 ola(vec2 p, vec2 d, float f, float a, float v) {
	float fase = dot(p, d) * f + TIME * v;
	return d * cos(fase) * a * f;
}

void fragment() {
	vec2 p = pw.xz;
	vec2 g = ola(p, vec2(0.8, 0.6), 0.31, 0.32, 1.2)
		+ ola(p, vec2(-0.45, 0.89), 0.73, 0.12, 1.9)
		+ ola(p, vec2(0.98, -0.2), 1.9, 0.035, 2.7)
		+ ola(p, vec2(-0.7, -0.71), 4.1, 0.012, 3.9);
	vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
	NORMAL = normalize((VIEW_MATRIX * vec4(n, 0.0)).xyz);
	float fres = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 4.0);
	ALBEDO = mix(profundo, claro, 0.35 + g.x * 0.4);
	ROUGHNESS = 0.06;
	SPECULAR = 0.5 + fres * 0.5;
	METALLIC = 0.0;
}
