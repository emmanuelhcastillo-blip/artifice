shader_type spatial;
// Personas en estilo cómic sobre el maniquí CC0 de Quaternius: cada vértice trae en el color
// la parte del cuerpo (piel, camisa, pantalón, pantorrilla, zapatos, pelo, antebrazo) y cada
// persona pone sus propios colores.
#define LUZ_SUAVE
#include "res://shaders/comic.gdshaderinc"

uniform vec4 piel : source_color = vec4(0.62, 0.42, 0.3, 1.0);
uniform vec4 camisa : source_color = vec4(0.9, 0.9, 0.9, 1.0);
uniform vec4 pantalon : source_color = vec4(0.2, 0.25, 0.4, 1.0);
uniform vec4 zapatos : source_color = vec4(0.12, 0.12, 0.12, 1.0);
uniform vec4 pelo : source_color = vec4(0.08, 0.06, 0.05, 1.0);
uniform bool short = false;      // pantorrilla al aire
uniform bool manga_larga = false;
uniform int estampado = 0;        // 0 lisa, 1 rayas, 2 cuadros, 3 rayas finas de pie, 4 lunares, 5 pullover con letrero
uniform vec4 camisa2 : source_color = vec4(0.95, 0.95, 0.95, 1.0);

// la parte del cuerpo va sin interpolar: entre dos partes no aparecen colores intermedios
varying flat float parte;
// posición de reposo del vértice (x en el color g; y, z en UV2): con ella se dibuja la cara y la
// cara se mueve con la cabeza porque va pegada a la piel, no a la pantalla
varying vec3 reposo;
uniform vec4 boca : source_color = vec4(0.45, 0.18, 0.16, 1.0);
uniform float cejas_alto = 0.0;   // cada persona levanta o baja un poco las cejas
uniform float sonrisa = 0.5;      // 0 seria, 1 sonriente
uniform float ojos_abiertos = 0.7; // 0 párpado bajo (cansado), 1 bien abiertos
uniform float ceja_grosor = 0.0024;
uniform float ceja_angulo = 0.0;  // -1 caída por fuera, 1 levantada por fuera
uniform float raya = 0.0;         // -1 / 1: el flequillo cae más de un lado
// cuerpos de MakeHuman: cuello, cintura y pelo ya son piezas modeladas, no se dibujan por píxel
uniform bool piezas = false;
uniform float pelo_largo = 0.0;   // 0 corto; 1 por los hombros (mujeres)
uniform bool calvo = false;       // coronilla sin pelo (algunos viejos)
uniform bool gorro = false;       // lleva sombrero, boina o gorra: el pelo de arriba no asoma
// corte: 0 normal, 1 degradado (lados rapados), 2 trenzas pegadas, 3 rapado entero, 4 afro
uniform int peinado = 0;
varying flat float pieza;         // 0 piel, 1 camisa, 2 pantalón, 4 zapato, 5 pelo
varying float tira;               // 1 en la tira del cuello de la camisa

void vertex() {
	parte = floor(COLOR.r * 8.0);
	reposo = vec3(COLOR.g * 0.3 - 0.15, UV2.x, UV2.y);
	pieza = 0.0;
	tira = COLOR.b;
	if (piezas) {
		reposo.x = COLOR.g * 1.6 - 0.8;
		pieza = floor(COLOR.a * 8.0);
	}
}

// 1 dentro de la elipse, con borde suavizado al tamaño del píxel
float elipse(vec2 p, vec2 c, vec2 r) {
	vec2 q = (p - c) / r;
	float d = length(q) - 1.0;
	float w = fwidth(d) + 0.0001;
	return 1.0 - smoothstep(-w, w, d);
}

// trazo de grosor g a lo largo del segmento a-b
float trazo(vec2 p, vec2 a, vec2 b, float g) {
	vec2 pa = p - a;
	vec2 ba = b - a;
	float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
	float d = length(pa - ba * h) - g;
	float w = fwidth(d) + 0.0001;
	return 1.0 - smoothstep(-w, w, d);
}

// ojos, cejas, nariz y boca dibujados sobre la piel de la cara, en estilo de tinta
vec3 cara(vec3 c) {
	if (reposo.z < 0.055 || reposo.y < 1.555 || reposo.y > 1.715 || abs(reposo.x) > 0.075) {
		return c;
	}
	vec2 p = vec2(abs(reposo.x), reposo.y);   // la cara es simétrica
	vec3 tinta = vec3(0.07, 0.05, 0.05);
	// blanco del ojo, iris oscuro y su brillo
	// el párpado de arriba tapa más o menos el ojo: cada persona mira distinto
	float tapa = 1.6575 + 0.0075 * ojos_abiertos;
	float blanco = elipse(p, vec2(0.031, 1.656), vec2(0.0128, 0.0095)) * step(p.y, tapa);
	float iris = elipse(p, vec2(0.029, 1.6555), vec2(0.0066, 0.0082)) * step(p.y, tapa);
	float brillo = elipse(p, vec2(0.0272, 1.6585), vec2(0.0018, 0.0018));
	c = mix(c, vec3(0.96, 0.95, 0.92), blanco);
	c = mix(c, vec3(0.16, 0.1, 0.07), iris);
	c = mix(c, vec3(1.0), brillo * iris);
	// párpado: línea de tinta encima del ojo, a la altura de la tapa
	float parpado = trazo(p, vec2(0.019, tapa - 0.001), vec2(0.044, tapa + 0.0002), 0.0013) * step(1.6565, p.y);
	c = mix(c, tinta, parpado);
	// cejas: altura, grosor e inclinación propias de cada uno
	float ce = cejas_alto * 0.004;
	// incl > 0 baja la ceja por dentro (ceño): casi todos la llevan relajada, más alta por dentro al sonreír
	float incl = -(sonrisa - 0.35) * 0.003 + ceja_angulo * 0.003;
	float ceja = trazo(p, vec2(0.016, 1.6815 + ce - incl * 0.5), vec2(0.047, 1.6825 + ce * 0.5 + incl), ceja_grosor);
	c = mix(c, mix(pelo.rgb, tinta, 0.4), ceja);
	// nariz: un trazo corto de sombra
	float nariz = trazo(vec2(reposo.x, reposo.y), vec2(0.004, 1.629), vec2(0.009, 1.613), 0.0016);
	c = mix(c, c * 0.62, nariz * (piezas ? 0.0 : 1.0));
	// boca: arco, más curvo cuanto más sonríe
	float ax = abs(reposo.x);
	float curva = 1.586 + (ax * ax) * (8.0 * sonrisa);
	float d = abs(reposo.y - curva) - 0.0019;
	float w = fwidth(d) + 0.0001;
	float labio = (1.0 - smoothstep(-w, w, d)) * (1.0 - smoothstep(0.018, 0.021, ax));
	c = mix(c, mix(boca.rgb, tinta, 0.35), labio * (piezas ? 0.0 : 1.0));
	return c;
}

void fragment() {
	int r = int(parte + 0.5);
	if (piezas) {
		// cada cáscara se recorta por píxel: bordes rectos, sin dientes de triángulo
		int pz = int(pieza + 0.5);
		float ax = abs(reposo.x);
		if (pz == 0) {
			// cuero cabelludo de los rapados y degradados: piel con la sombra del pelo cortito
			if (r == 0 && peinado != 0 && peinado != 4 && reposo.y > 1.6) {
				float fz = smoothstep(0.0, 0.07, reposo.z);
				float hl0 = mix(1.63, 1.712, fz);
				if (reposo.y > hl0) {
					r = 8;
				}
			}
			// la piel de debajo toma el color de lo que la cubre, por si asoma en un pliegue
			if (r == 1 && ax > (manga_larga ? 0.70 : 0.33)) {
				r = 0;
			} else if (r == 2 && short && reposo.y < 0.56) {
				r = 0;
			}
		} else if (pz == 1) {
			// el escote ya viene cortado en la malla (herramientas/blender/humanos.py)
			if (ax > (manga_larga ? 0.70 : 0.33) || reposo.y < 0.93) {
				discard;
			}
			r = 1;
		} else if (pz == 2) {
			if (reposo.y < (short ? 0.56 : 0.09)) {
				discard;
			}
			r = 2;
		} else if (pz == 4) {
			r = 4;
		} else {
			float f = smoothstep(0.0, 0.07, reposo.z);
			// flequillo en mechones de largo distinto, con puntas, y caído hacia un lado: no un tazón
			float ang = atan(reposo.x, reposo.z);
			// línea de nacimiento natural: curva suave, más alta en las sienes, con la raya a un
			// lado; sin flecos en punta (parecía un tazón con flequillo recortado)
			float sien = smoothstep(0.018, 0.058, abs(reposo.x));
			float pico = 0.006 + 0.012 * sien + raya * reposo.x * 0.12 + 0.0025 * sin(reposo.x * 140.0);
			float hl = mix(1.63 - 0.2 * pelo_largo + 0.008 * sin(reposo.x * 70.0), 1.712 + pico, f);
			if (reposo.y < hl || (calvo && reposo.y > 1.79 && reposo.z > -0.07) || (gorro && reposo.y > 1.755)) {
				discard;
			}
			// degradado: solo queda el pelo de arriba; rapado: nada de cáscara
			if (peinado == 3 || (peinado == 1 && reposo.y < 1.728 + 0.018 * smoothstep(-0.05, 0.08, reposo.z))) {
				discard;
			}
			r = 5;
		}
	}
	// borde de la camisa en la cintura, recto y sin picos
	if (!piezas && (r == 1 || r == 2) && reposo.y > 0.85 && reposo.y < 1.1 && abs(reposo.x) < 0.2) {
		r = reposo.y > 0.968 ? 1 : 2;
	}
	// cuello de la camisa dibujado por píxel: escote en V delante, más alto detrás y cubriendo hombros
	if (!piezas && (r == 0 || r == 1) && reposo.y > 1.38 && reposo.y < 1.6 && abs(reposo.x) < 0.2) {
		float ax = abs(reposo.x);
		float delante = smoothstep(-0.02, 0.05, reposo.z);
		float base = mix(1.505, 1.478 - 0.05 * (1.0 - smoothstep(0.0, 0.055, ax)), delante);
		float cuello = mix(base, 1.62, smoothstep(0.062, 0.088, ax));
		r = reposo.y < cuello ? 1 : 0;
	}
	// línea del pelo dibujada por píxel: el reparto por vértices dejaba picos en la frente
	if (!piezas && (r == 0 || r == 5) && reposo.y > 1.56 && reposo.y < 1.9) {
		float f = smoothstep(0.0, 0.07, reposo.z);
		float hl = mix(1.63, 1.722 + 0.005 * sin(reposo.x * 95.0), f);
		r = reposo.y > hl ? 5 : 0;
	}
	vec3 c = piel.rgb;
	if (r == 1 || (r == 6 && manga_larga)) {
		c = camisa.rgb;
		vec2 q = reposo.xy;
		float m = 0.0;
		if (estampado == 1) {
			m = step(0.5, fract(q.y * 14.0));
		} else if (estampado == 2) {
			m = max(step(0.6, fract(q.y * 11.0)), step(0.6, fract((q.x + reposo.z) * 11.0))) * 0.7;
		} else if (estampado == 3) {
			m = step(0.78, fract((q.x + reposo.z * 0.5) * 30.0));
		} else if (estampado == 4) {
			vec2 g = fract(vec2(q.x * 18.0 + reposo.z * 18.0, q.y * 18.0)) - 0.5;
			m = 1.0 - step(0.18, length(g));
		} else if (estampado == 5) {
			// franja de letrero en el pecho
			m = step(1.24, q.y) * step(q.y, 1.32) * step(abs(q.x), 0.09) * step(0.0, reposo.z);
		}
		c = mix(c, camisa2.rgb, m);
		if (piezas && pieza > 0.5 && pieza < 1.5) {
			// tira del cuello: tela doblada, un poco más oscura, con su costura
			c = mix(c, c * 0.8, smoothstep(0.3, 0.7, tira));
			c = mix(c, c * 0.65, smoothstep(0.42, 0.5, tira) * (1.0 - smoothstep(0.5, 0.58, tira)));
		}
		if (r == 6) {
			r = 1;
		}
	} else if (r == 2) {
		c = pantalon.rgb;
	} else if (r == 3) {
		c = short ? piel.rgb : pantalon.rgb;
	} else if (r == 4) {
		c = zapatos.rgb;
	} else if (r == 5) {
		c = pelo.rgb;
		if (piezas) {
			// mechones: surcos que bajan desde la coronilla, un brillo en la parte alta y las
			// puntas más oscuras; así el pelo deja de ser un casco liso
			float ang = atan(reposo.x, reposo.z);
			// mechones anchos y desiguales, de borde oscuro y centro claro, con hebras finas
			// dentro; el brillo se parte mechón a mechón. Sin rayas parejas de casco.
			// pocos volúmenes grandes, como en un cómic: cada lóbulo es casi plano, con su luz arriba
			// y una sola línea de tinta donde se junta con el de al lado
			float qx = ang * 3.0 / 6.2832 * 6.0 + 0.7 / 6.2832 * 6.0;
			float id = floor(qx + 0.5 * sin(reposo.y * 9.0));
			float fx = fract(qx + 0.5 * sin(reposo.y * 9.0));
			float hh = fract(sin(id * 12.9898 + 3.7) * 43758.5453);
			float centro = smoothstep(0.0, 0.45, fx) * smoothstep(1.0, 0.55, fx);
			float raya_t = 1.0 - smoothstep(0.0, 0.035, min(fx, 1.0 - fx));
			float oscuro = 1.0 - smoothstep(0.05, 0.3, max(pelo.r, max(pelo.g, pelo.b)));
			float lado = smoothstep(-0.02, 0.06, reposo.y - 1.66);
			// mate: color plano por lóbulo, casi sin variación, y la línea de tinta solo arriba; sin
			// brillo (con él el pelo negro parecía de plástico)
			c *= mix(0.9, 1.0, centro) * (0.97 + 0.05 * hh);
			c *= 1.0 - 0.18 * raya_t * lado;
			c = max(c, vec3(0.055, 0.05, 0.048));   // el negro no llega a negro puro: se lee como pelo
			// pelo rizo: grano de rizos pequeños en vez de superficie lisa
			float rizo = fract(sin(dot(floor(vec2(ang * 40.0, reposo.y * 220.0)), vec2(12.9, 78.2))) * 43758.5);
			c *= 0.93 + 0.1 * rizo;
			c *= mix(0.8, 1.0, smoothstep(1.6, 1.72, reposo.y));
		}
	} else if (r == 6) {
		c = manga_larga ? camisa.rgb : piel.rgb;
	}
	if (r == 8) {
		// pelo al rape: piel moteada con el color del pelo
		float punto = fract(sin(dot(floor(vec2(atan(reposo.x, reposo.z) * 60.0, reposo.y * 300.0)), vec2(12.9, 78.2))) * 43758.5);
		c = mix(piel.rgb, pelo.rgb, 0.55 + 0.2 * punto);
		r = 5;
	}
	if (r == 5 && peinado == 2) {
		// trenzas pegadas: surcos de delante hacia atrás, con el cuero entre ellas
		float carril = abs(fract(reposo.x * 38.0) - 0.5);
		float tejido = fract(reposo.z * 60.0 + reposo.y * 30.0 + step(0.25, carril) * 0.5);
		c = carril > 0.42 ? mix(piel.rgb, pelo.rgb, 0.4) : pelo.rgb * (0.7 + 0.5 * tejido);
	}
	// r == 7: las manos, siempre piel, con un trazo de sombra entre los dedos
	if (r == 7) {
		c = piel.rgb * (0.92 + 0.08 * sin(reposo.z * 260.0));
	}
	if (r == 0) {
		c = cara(c);
	}
	ALBEDO = c;
	ROUGHNESS = 1.0;
	SPECULAR = 0.0;
}
