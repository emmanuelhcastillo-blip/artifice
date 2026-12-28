// Luz horneada del parque (herramientas/hornear_luz.py): r = sombra del sol, g = oclusión
// ambiental. En lo horizontal y bajo (césped, bancos, canteros) pone sombra y oclusión como en el
// suelo; en las paredes oscurece el pie, donde se junta la pared con el suelo.
global uniform sampler2D luz_suelo;
global uniform vec4 luz_rect;
global uniform float luz_fuerza;
global uniform float luz_suelo_y;
// 1 = sombreado completo; 0 = versión barata para teléfonos de gama media (calidad baja y mínima)
global uniform float calidad_sh;

float luz_h21(vec2 q) {
	return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453);
}

float luz_ruido(vec2 q) {
	vec2 i = floor(q);
	vec2 f = fract(q);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(luz_h21(i), luz_h21(i + vec2(1.0, 0.0)), f.x), mix(luz_h21(i + vec2(0.0, 1.0)), luz_h21(i + vec2(1.0, 1.0)), f.x), f.y);
}

// sombra en el suelo con claros de sol bajo las copas (manchas de luz entre las hojas)
vec3 luz_suelo_aplicar(vec3 c, vec2 xz, vec3 t, float fuerza) {
	float claro = calidad_sh > 0.5 ? smoothstep(0.62, 0.78, luz_ruido(xz * 1.3) * 0.65 + luz_ruido(xz * 4.1) * 0.35)
		: smoothstep(0.55, 0.75, luz_ruido(xz * 1.3));
	float copa = smoothstep(0.25, 0.6, t.g);          // bajo copas y portales la sombra es entera
	// la sombra larga horneada es de sol bajo; con el sol de mediodía de las fotos de 2026 dejaba
	// en el asfalto rombos claros entre sombras que no existen: solo queda un velo suave
	// sin sombras en vivo (calidad baja y mínima) la sombra horneada de los edificios es la única:
	// va más fuerte; con sombras en vivo queda solo el velo, para no sumar dos sombras
	float base_s = calidad_sh > 0.5 ? 0.22 : 0.62;
	float s = t.r * (base_s + (1.0 - base_s) * copa) * (1.0 - claro * 0.7 * copa);
	c = mix(c, c * vec3(0.5, 0.53, 0.7), s * fuerza);
	// oclusión: en calidad baja un poco más marcada, porque no hay sombras en vivo que den volumen
	return c * (1.0 - (calidad_sh > 0.5 ? 0.38 : 0.5) * min(t.g, 0.75) * fuerza);
}

vec3 luz_horneada(vec3 c, vec3 p, vec3 n) {
	if (luz_fuerza <= 0.0) {
		return c;
	}
	float alto = p.y - luz_suelo_y;
	bool vertical = abs(n.y) < 0.5;
	vec2 xz = p.xz + (vertical ? normalize(n.xz + vec2(0.0001)) * 0.35 : vec2(0.0));
	vec2 uv = (xz - luz_rect.xy) / (luz_rect.zw - luz_rect.xy);
	if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0 || alto > 3.0) {
		return c;
	}
	vec3 t = texture(luz_suelo, uv).rgb;
	if (!vertical && n.y > 0.0 && alto < 1.2) {
		c = luz_suelo_aplicar(c, p.xz, t, luz_fuerza);
	} else if (vertical) {
		c *= 1.0 - (calidad_sh > 0.5 ? 0.5 : 0.62) * t.g * (1.0 - smoothstep(0.0, calidad_sh > 0.5 ? 1.4 : 2.0, alto)) * luz_fuerza;
	}
	return c;
}
