shader_type sky;
// Cielo de día con cúmulos blancos, como en las fotos de mayo de 2026 en la Catedral: azul arriba,
// blanco cálido en el horizonte y nubes de algodón. Ruido de valor barato (4 octavas), sin TIME.
uniform vec3 arriba : source_color = vec3(0.16, 0.46, 0.95);
uniform vec3 horizonte : source_color = vec3(0.74, 0.84, 0.95);
uniform vec3 suelo : source_color = vec3(0.5, 0.52, 0.5);
uniform float cobertura = 0.48;

float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p) {
	vec2 i = floor(p); vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
	float s = 0.0; float a = 0.5;
	for (int k = 0; k < 4; k++) { s += a * ruido(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
	return s;
}
void sky() {
	vec3 d = EYEDIR;
	if (d.y < 0.0) {
		COLOR = mix(horizonte, suelo, clamp(-d.y * 3.0, 0.0, 1.0));
	} else {
		float t = pow(clamp(d.y, 0.0, 1.0), 0.45);
		vec3 c = mix(horizonte, arriba, t);
		// proyección en un techo plano: las nubes se achican hacia el horizonte
		vec2 uv = d.xz / (d.y + 0.12) * 1.6;
		float n = fbm(uv + vec2(3.1, 7.4));
		float nube = smoothstep(cobertura, cobertura + 0.16, n);
		float borde = smoothstep(cobertura + 0.02, cobertura + 0.3, fbm(uv * 1.9 + 4.0));
		vec3 blanco = mix(vec3(0.82, 0.85, 0.9), vec3(1.0, 0.99, 0.97), borde);
		nube *= smoothstep(0.0, 0.12, d.y);
		c = mix(c, blanco, nube * 0.95);
		// sol
		float s = max(dot(d, -LIGHT0_DIRECTION), 0.0);
		c += vec3(1.0, 0.92, 0.75) * pow(s, 400.0) * 2.0;
		COLOR = c;
	}
}
