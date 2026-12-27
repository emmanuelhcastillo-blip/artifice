shader_type spatial;
// Fachadas de Matanzas: yeso pintado y gastado, zócalo, cornisa, puertas altas de persianas,
// ventanas con rejas y balcones en los pisos altos. Todo se dibuja aquí, sin geometría extra.
// Cada casa sale distinta de su semilla: material de pared (yeso, ladrillo a la vista, piedra
// coralina), color de molduras, tipo de puerta (persianas, tablones, cortina de hierro, medio
// punto de vidrios de colores), barrotes de madera o rejas, pilastras,
// zócalo, pretil con balaustres o tejaroz. Los edificios altos alternan rejilla, paneles
// prefabricados con celosía y balcones corridos pintados.
// UV  = (metros a lo largo de la pared, metros sobre la base del edificio)
// UV2 = (largo de la pared, alto del edificio)
// COLOR.rgb = color de la pintura; COLOR.a = semilla (ver tesela.gd)

uniform sampler2D t_yeso : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D n_yeso : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_gastado : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_persiana : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D n_persiana : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
// piedra coralina (mitad izquierda) y ladrillo a la vista (mitad derecha) en una sola textura:
// en los teléfonos solo hay unas pocas unidades de textura libres para el material
uniform sampler2D t_piedra_ladrillo : source_color, filter_linear_mipmap_anisotropic, repeat_enable;

const vec3 PUERTAS[8] = vec3[8](vec3(0.18, 0.36, 0.26), vec3(0.2, 0.32, 0.5), vec3(0.42, 0.27, 0.16),
	vec3(0.85, 0.83, 0.78), vec3(0.55, 0.42, 0.2), vec3(0.32, 0.5, 0.48), vec3(0.62, 0.2, 0.16),
	vec3(0.25, 0.42, 0.62));
const vec3 MOLDURAS[6] = vec3[6](vec3(0.95, 0.93, 0.88), vec3(0.99, 0.99, 0.97), vec3(0.64, 0.8, 0.9),
	vec3(0.95, 0.84, 0.56), vec3(0.74, 0.87, 0.76), vec3(0.96, 0.8, 0.74));
const vec3 VIDRIOS[4] = vec3[4](vec3(0.85, 0.15, 0.12), vec3(0.15, 0.35, 0.85), vec3(0.95, 0.75, 0.15),
	vec3(0.2, 0.65, 0.3));

// flat: el color y la semilla son iguales en toda la pared; interpolados, el ruido de la
// interpolación se multiplicaba en los hash y salían rayas verticales al mirar de lado
varying flat vec4 tinte;
varying flat vec2 pared;

#include "res://shaders/comic.gdshaderinc"
#include "res://shaders/luz_horneada.gdshaderinc"
varying vec3 fpm;
varying vec3 fnw;

float h11(float n) { return fract(sin(n * 127.1 + 3.7) * 43758.5453); }

vec3 atlas(vec2 q, float mitad) {
	vec2 a = vec2(fract(q.x) * 0.5 + mitad * 0.5, fract(q.y));
	return textureGrad(t_piedra_ladrillo, a, dFdx(q) * vec2(0.5, 1.0), dFdy(q) * vec2(0.5, 1.0)).rgb;
}

void vertex() {
	fpm = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	fnw = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
	tinte = COLOR;
	pared = UV2;
}

// línea de tinta con borde suave: d es la distancia al borde, w el grosor
float linea(float d, float w, float fw) {
	return 1.0 - smoothstep(w - fw * 0.75, w + fw * 0.75, d);
}

void fragment() {
	float u = UV.x;
	float v = UV.y;
	float largo = pared.x;
	float alto = pared.y;
	float alfa = floor(tinte.a * 255.0 + 0.5) / 255.0;
	bool ind = alfa >= 0.5;
	bool colonial = !ind && alfa >= 0.335;
	bool arcos = !ind && alfa >= 0.425;
	float semilla = ind ? fract(alfa * 2.0) : (colonial ? fract(alfa * 37.0) : alfa / 0.33);
	vec3 base = tinte.rgb;
	bool comun = !ind && !colonial;

	// rasgos de esta casa
	float e1 = h11(semilla * 53.0 + 1.0);
	float e2 = h11(semilla * 71.0 + 2.0);
	float e3 = h11(semilla * 29.0 + 3.0);
	float e4 = h11(semilla * 17.0 + 4.0);
	float e5 = h11(semilla * 61.0 + 5.0);
	float e6 = h11(semilla * 83.0 + 6.0);
	vec3 moldura = MOLDURAS[0];
	if (comun) {
		int im = int(e2 * 9.99);
		moldura = im < 6 ? MOLDURAS[im] : (im < 8 ? MOLDURAS[0] : base * 0.78 + 0.06);
	}

	vec2 tuv = vec2(u, v) / (2.2 + e1 * 1.4);
	vec3 yeso = texture(t_yeso, tuv).rgb;
	vec3 nm = texture(n_yeso, tuv).rgb;
	vec3 roto = texture(t_gastado, tuv * 0.8 + semilla * 5.0).rgb;
	float mancha = texture(t_gastado, vec2(u, v) / 11.0 + semilla * 3.0).g;
	float chorreo = texture(t_gastado, vec2(u * 0.11 + semilla * 7.0, v * 0.06)).g;
	vec2 puv = vec2(u, v) / 1.25;
	vec3 pers = texture(t_persiana, puv).rgb;
	vec3 npers = texture(n_persiana, puv).rgb;
	vec2 luv = vec2(u, v) / 2.0;
	vec3 ladr = atlas(luv, 1.0);
	vec2 cuv = vec2(u, v) / 2.6 + semilla;
	vec3 coral = atlas(cuv, 0.0) * vec3(1.08, 1.04, 0.95);

	// estilo cómic: color plano con un poco de textura, y contornos de tinta (abajo)
	yeso = mix(vec3(0.9), yeso, 0.4);
	vec3 c = base * yeso * 1.12;
	vec3 nfin = mix(vec3(0.5, 0.5, 1.0), nm, 0.35);
	float fw = max(fwidth(u), fwidth(v));
	float w = max(0.035, fw * 1.1);
	float tinta = 0.0;
	// ladrillo a la vista donde se cayó el repello: mucho más en unas casas que en otras
	bool ladrillera = comun && e1 < 0.16 && alto < 9.5;
	float umbral = ladrillera ? 0.38 : 0.5;
	float desg = smoothstep(umbral, umbral + 0.2, mancha) * (0.35 + semilla * 0.65);
	if (ladrillera) {
		float hueco = smoothstep(0.5, 0.56, mancha + (roto.r - 0.5) * 0.25);
		c = mix(c, ladr * 1.05, hueco);
		nfin = mix(nm, vec3(0.5, 0.5, 1.0), hueco * 0.5);
	} else {
		c = mix(c, roto * mix(vec3(1.0), base, 0.4), desg * 0.3);
	}
	// casa de piedra coralina sin repellar (pocas)
	bool piedra = comun && e1 >= 0.16 && e1 < 0.22 && alto < 9.5;
	if (piedra) {
		c = coral;
		nfin = mix(nm, vec3(0.5, 0.5, 1.0), 0.3);
	}
	float rug = 0.93;
	float ao = 1.0;
	bool en_vano = false;

	if (v > alto + 4.0) {
		// remate del pretil
		c = vec3(0.6, 0.58, 0.55) * yeso;
	} else if (ind) {
		c = base * yeso * (0.92 + 0.08 * sin(u * 26.0));
		if (v > alto - 1.7 && v < alto - 0.8 && fract(u / 4.0) < 0.62) {
			c = vec3(0.1, 0.12, 0.13);
			rug = 0.3;
		}
	} else if (alto >= 9.5 && !colonial) {
		// edificio de varios pisos: tres maneras que se ven en Matanzas
		float fy = mod(v, 2.8);
		float pisoN = floor(v / 2.8);
		if (e1 < 0.36) {
			// repello con rejilla de ventanas
			c = base * yeso * (0.95 + 0.05 * step(0.97, fract(v / 2.8)));
			float cw = largo / max(1.0, floor(largo / 3.0));
			float bx = mod(u, cw) - cw * 0.5;
			if (v > 0.6 && v < alto - 0.5) {
				if (abs(bx) < 0.68 && fy > 0.9 && fy < 2.25) {
					float k = floor(u / cw) + pisoN * 17.0;
					// vidrio con el cielo reflejado arriba y la habitación oscura abajo
					c = mix(vec3(0.1, 0.12, 0.14), vec3(0.42, 0.52, 0.6), smoothstep(1.2, 2.2, fy) * (0.5 + 0.5 * h11(k + semilla)));
					if (abs(bx) < 0.02 || abs(fy - 1.75) < 0.02) {
						c = vec3(0.8, 0.8, 0.78);   // carpintería de la ventana
					}
					if (h11(k * 1.7 + semilla) < 0.35) {
						c = pers * PUERTAS[int(h11(k + 3.0) * 7.99)] * 1.5;
					}
					ao = mix(0.5, 1.0, smoothstep(0.0, 0.22, 2.25 - fy)) * mix(0.72, 1.0, smoothstep(0.0, 0.08, bx + 0.68));
					rug = 0.25;
					en_vano = true;
				} else if (abs(bx) < 0.82 && fy > 0.8 && fy < 2.35) {
					c = moldura * 0.92;
					tinta = max(tinta, linea(min(0.82 - abs(bx), min(fy - 0.8, 2.35 - fy)), w, fw));
					if (fy < 0.9) {
						c *= 1.08;   // repisa
					}
				} else if (abs(bx) < 0.82 && fy > 0.62 && fy < 0.8) {
					c *= 0.7;    // sombra bajo la repisa
				}
			}
		} else if (e1 < 0.7) {
			// paneles prefabricados (Gran Panel): juntas, ventanas anchas, celosía de la escalera
			vec3 pan = vec3(0.62, 0.61, 0.58) * yeso * (0.9 + 0.2 * h11(floor(u / 3.6) + floor(v / 2.8) * 7.0));
			c = mix(pan * 1.2, base * yeso, 0.4);
			float cw = 3.6;
			float k = floor(u / cw);
			float bx = mod(u, cw) - cw * 0.5;
			bool junta = abs(bx) > cw * 0.5 - 0.03 || fy < 0.03;
			float centro = largo * 0.5;
			if (v > 0.4 && v < alto - 0.4) {
				if (abs(u - centro) < 0.9) {
					// celosía de bloques calados
					vec2 q = fract(vec2(u - centro, v) / vec2(0.3, 0.3));
					c = (q.x > 0.18 && q.y > 0.18) ? vec3(0.08, 0.08, 0.09) : vec3(0.82, 0.8, 0.76) * yeso;
				} else if (abs(bx) < 1.05 && fy > 0.95 && fy < 2.2) {
					float kk = k + pisoN * 13.0;
					c = mix(vec3(0.07, 0.09, 0.1), vec3(0.3, 0.36, 0.4), h11(kk + semilla) * 0.5);
					if (abs(bx) < 0.025 || abs(fy - 1.6) < 0.02) {
						c = vec3(0.75, 0.75, 0.72);
					}
					rug = 0.25;
					en_vano = true;
				} else if (junta) {
					c *= 0.55;
				}
			}
		} else {
			// balcones corridos: losa clara, baranda, y cada apartamento pintado a su gusto
			float cw = largo / max(1.0, floor(largo / 4.2));
			float k = floor(u / cw);
			float bx = mod(u, cw) - cw * 0.5;
			vec3 otro = PUERTAS[int(h11(k * 3.0 + pisoN * 7.0 + semilla) * 7.99)] + 0.35;
			vec3 apto = mix(base, otro, 0.35 * step(0.55, h11(k + pisoN * 5.0)));
			c = apto * yeso * 1.1;
			if (v > 2.8 && v < alto - 0.5) {
				if (fy < 0.18) {
					c = vec3(0.86, 0.84, 0.8) * yeso;
				} else if (fy < 1.1) {
					if (fract(u / 0.13) < 0.22 || fy > 1.03) {
						c = vec3(0.08, 0.08, 0.085);
						rug = 0.5;
					}
				} else if (abs(bx) < 0.8 && fy > 1.1 && fy < 2.4) {
					c = pers * PUERTAS[int(h11(k * 5.0 + pisoN) * 7.99)] * 1.5;
					// hueco hundido: sombra del dintel arriba y de la jamba a un lado
					ao = mix(0.5, 1.0, smoothstep(0.0, 0.3, 2.4 - fy)) * mix(0.7, 1.0, smoothstep(0.0, 0.1, bx + 0.8));
					if (abs(bx) < 0.02) {
						c *= 0.4;   // junta entre las dos hojas
					}
					en_vano = true;
				} else if (abs(bx) < 0.94 && fy > 1.0 && fy < 2.54) {
					// marco de moldura alrededor de la puerta del balcón, con su línea de tinta
					c = moldura * yeso * 1.02;
					tinta = max(tinta, linea(min(0.94 - abs(bx), 2.54 - fy), w, fw));
				}
				// la losa del balcón de arriba sombrea la pared justo debajo
				if (fy > 2.4) {
					c *= mix(1.0, 0.6, smoothstep(2.4, 2.8, fy));
				}
				if (fy < 0.05) {
					c *= 0.78;   // canto de la losa
				}
			} else if (v <= 2.8 && abs(bx) < 1.14 && v > 0.1 && v < 2.64) {
				float r = h11(k * 2.3 + semilla * 5.0);
				if (abs(bx) > 1.0 || v > 2.5) {
					// marco del local
					c = moldura * yeso * 0.95;
					tinta = max(tinta, linea(min(1.14 - abs(bx), 2.64 - v), w, fw));
				} else if (r < 0.4) {
					// cortina de hierro bajada
					c = vec3(0.5, 0.52, 0.53) * (0.8 + 0.2 * step(0.45, fract(v / 0.09))) * mix(vec3(1.0), roto, 0.25);
				} else if (r < 0.7) {
					// local abierto (cafetería, mipyme): estantes con productos de colores, mostrador,
					// tubo de luz en el techo y la pared del fondo pintada
					c = mix(vec3(0.62, 0.6, 0.52), vec3(0.42, 0.44, 0.4), smoothstep(0.2, 2.4, v)) * mix(vec3(1.0), base, 0.3);
					float est = fract((v - 1.1) / 0.32);
					if (v > 1.1 && v < 2.25 && abs(bx) < 0.95) {
						float prod = h11(floor(bx / 0.07) + floor(v / 0.32) * 13.0 + semilla * 3.0);
						c = est < 0.12 ? vec3(0.3, 0.25, 0.2) : (prod > 0.35 ? VIDRIOS[int(prod * 3.99)] * 0.7 + 0.15 : c);
					}
					if (v < 1.05 && abs(bx) < 0.85) {
						c = vec3(0.55, 0.38, 0.24) * (0.85 + 0.15 * step(0.92, fract(v / 0.2)));   // mostrador
					}
					if (v > 2.32 && v < 2.38 && abs(bx) < 0.6) {
						c = vec3(1.25, 1.25, 1.15);   // tubo de luz
					}
					ao = mix(0.62, 1.0, smoothstep(0.0, 0.4, 2.5 - v));
				} else {
					// puerta de persianas de madera
					c = pers * PUERTAS[int(h11(k * 7.0 + semilla) * 7.99)] * 1.5;
					ao = mix(0.55, 1.0, smoothstep(0.0, 0.3, 2.5 - v));
				}
				en_vano = true;
			}
		}
		// manchas de lluvia que bajan de las ventanas
		c *= 1.0 - 0.12 * smoothstep(0.6, 0.85, chorreo);
	} else if (largo >= 2.4) {
		float hp = colonial ? clamp(alto * 0.45, 3.8, 6.0) : (alto >= 7.0 ? clamp(alto * 0.52, 3.8, 4.8) : alto);
		float nb = max(1.0, floor(largo / (comun ? 3.0 + e4 * 1.4 : 3.6)));
		float bw = largo / nb;
		float k = floor(u / bw);
		float bx = u - (k + 0.5) * bw;
		float rk = h11(k * 7.13 + semilla * 91.0);
		vec3 pc = PUERTAS[int(h11(semilla * 41.0) * 7.99)];
		float ow = 1.2;
		float y0 = 0.95;
		float y1 = 2.9;
		bool puerta = false;
		bool baja = v < hp;
		float piso = 0.0;
		// tipo de puerta de la casa: persianas, tablones, cortina de hierro o medio punto
		int tipo = comun ? (e3 < 0.42 ? 0 : (e3 < 0.74 ? 1 : (e3 < 0.84 ? 2 : 3))) : 0;
		if (baja) {
			puerta = rk > 0.3 || arcos;
			ow = puerta ? 1.35 + 0.3 * h11(semilla * 13.0) : 1.2;
			if (puerta && tipo == 2) {
				ow = min(bw - 0.6, 2.6);
			}
			y0 = puerta ? 0.05 : 0.95;
			y1 = min(hp - 0.7, puerta ? 3.2 + (comun && hp > 4.6 ? 0.5 : 0.0) : 2.9);
		} else {
			float f = floor((v - hp) / 3.5);
			piso = hp + f * 3.5;
			ow = 1.15;
			y0 = piso + 0.12;
			y1 = piso + 2.65;
			if (colonial) {
				// planta noble alta: un solo piso arriba con ventanas de piso a techo
				piso = hp;
				y0 = piso + 0.1;
				y1 = piso + clamp(alto - piso - 1.25, 2.2, 3.9);
			} else if (alto - piso < 2.9) {
				y1 = -1.0;
			}
		}
		float ax = abs(bx);
		bool dentro = ax < ow * 0.5 && v > y0 && v < y1;
		bool medio = baja && puerta && tipo == 3;
		bool vitral = false;
		if ((arcos || medio) && dentro) {
			float rr = ow * 0.5;
			float yc = y1 - rr;
			if (v > yc) {
				if ((v - yc) * (v - yc) + bx * bx > rr * rr) {
					dentro = false;
				} else if (medio) {
					vitral = true;
				}
			}
		}
		bool marco = ax < ow * 0.5 + 0.17 && v > y0 - (puerta ? 0.0 : 0.12) && v < y1 + 0.2;
		if (dentro) {
			en_vano = true;
			float e = min(ow * 0.5 - ax, min(v - y0, y1 - v));
			tinta = max(tinta, linea(e, w * 1.3, fw));
			ao = mix(0.5, 1.0, smoothstep(0.0, 0.14, e));
			rug = 0.7;
			if (vitral) {
				// medio punto de vidrios de colores, típico de las casas cubanas
				float yc = y1 - ow * 0.5;
				float ang = atan(v - yc, bx);
				float dr = length(vec2(bx, v - yc));
				float sec = floor(ang / 0.3927);
				c = VIDRIOS[int(mod(sec + floor(dr / 0.22), 4.0))] * 0.75 + 0.1;
				if (fract(ang / 0.3927) < 0.12 || fract(dr / 0.22) < 0.14 || dr < 0.12) {
					c = pc * 0.8;
				}
				rug = 0.2;
			} else if (h11(k * 3.1 + floor(v / 3.5) * 5.3 + semilla * 7.0) < 0.1) {
				// puerta abierta: se ve la sala, con el piso más claro y una pared del fondo
				float fondo = smoothstep(y0, y0 + (y1 - y0) * 0.35, v);
				c = mix(vec3(0.42, 0.34, 0.26), base * 0.55 + vec3(0.06), fondo);
				if (abs(v - (y0 + (y1 - y0) * 0.35)) < w * 0.6) {
					c *= 0.5;
				}
			} else if (baja && puerta && tipo == 1) {
				// puerta de tablones de dos hojas con cuarterones
				float tabla = floor(bx / 0.14);
				float veta = 0.9 + 0.1 * sin(v * 23.0 + tabla * 5.0 + sin(v * 3.0 + tabla) * 2.0);
				c = pc * 1.35 * (0.82 + 0.22 * h11(tabla + semilla * 9.0)) * veta * mix(vec3(1.0), roto * 1.2, 0.2);
				if (fract(bx / 0.14) < 0.06) {
					c *= 0.55;
				}
				float qx = abs(ax - ow * 0.25);
				float alto_p = y1 - y0;
				float fq = fract((v - y0) / (alto_p / 3.0));
				if (ax < 0.02) {
					c *= 0.3;
				} else if (qx > ow * 0.25 - 0.09 || fq < 0.07 || fq > 0.93) {
					c *= 1.12;
				} else if (qx > ow * 0.25 - 0.13 || fq < 0.1 || fq > 0.9) {
					c *= 0.6;
				}
			} else if (baja && puerta && tipo == 2) {
				// cortina de hierro de una bodega o un timbiriche
				c = vec3(0.5, 0.52, 0.53) * (0.82 + 0.18 * step(0.45, fract(v / 0.09)));
				c = mix(c, roto * 0.6, 0.25);
				rug = 0.45;
			} else {
				// persianas francesas: dos hojas con bastidor, travesaño y lamas que se leen de lejos,
				// cada lama clara arriba y con su sombra abajo; pintura gastada en los bordes
				float lama = fract(v / 0.075);
				float luz_l = mix(0.62, 1.12, smoothstep(0.0, 0.55, lama)) * (1.0 - 0.45 * smoothstep(0.85, 1.0, lama));
				c = pers * pc * 1.55 * luz_l;
				float hoja = mod(ax, ow * 0.5);
				float alto_p = y1 - y0;
				bool bastidor = hoja < 0.06 || hoja > ow * 0.5 - 0.06 || v < y0 + 0.08 || v > y1 - 0.08 || abs(v - (y0 + alto_p * 0.42)) < 0.05;
				if (bastidor) {
					c = pc * 1.5 * (0.9 + 0.1 * roto.r);
					if (abs(v - (y0 + alto_p * 0.42)) < 0.05 && v < y0 + alto_p * 0.42 - 0.03) {
						c *= 0.7;
					}
				}
				c = mix(c, roto * 0.9, smoothstep(0.62, 0.8, mancha) * 0.35);
				if (ax < 0.022) {
					c *= 0.35;
				}
			}
			if (!puerta && !vitral) {
				if (comun && e6 < 0.45) {
					// barrotes de madera torneados
					float fb = fract(bx / 0.16);
					if (fb < 0.32) {
						float bulto = sin(fb / 0.32 * 3.14159);
						c = pc * 1.2 * (0.55 + 0.45 * bulto);
						rug = 0.6;
					}
				} else if (baja) {
					if (fract(bx / 0.14) < 0.17 || abs(v - (y0 + 0.35)) < 0.025 || abs(v - (y1 - 0.35)) < 0.025) {
						c = vec3(0.06, 0.06, 0.065);
						rug = 0.5;
					}
				}
			}
		} else if (marco) {
			c = mix(c, moldura * yeso, 0.75);
			tinta = max(tinta, linea(min(ow * 0.5 + 0.17 - ax, y1 + 0.2 - v), w, fw));
		} else if (ax < ow * 0.5 + 0.32 && v > y1 + 0.2 && v < y1 + 0.34) {
			c = moldura * yeso;
		} else if (ax < ow * 0.5 + 0.32 && v > y1 + 0.34 && v < y1 + 0.42) {
			c *= 0.75;
		} else if (comun && !piedra && largo >= 5.5 && e4 > 0.5 && u > 0.6 && u < largo - 0.6
				&& abs(ax - bw * 0.5) < 0.24) {
			// pilastras entre vanos (no en las esquinas: las casas van pegadas unas a otras
			// y una pilastra en el borde se vería como una raya en la pared del vecino)
			c = moldura * yeso * 1.02;
			if (abs(ax - bw * 0.5) > 0.2) {
				c *= 0.8;
			}
		}
		if (!baja && y1 > 0.0) {
			// balcón con baranda de hierro
			float bal = ow * 0.5 + 0.45;
			if (ax < bal && v > piso - 0.02 && v < piso + 0.13) {
				c = vec3(0.7, 0.68, 0.64) * yeso;
				en_vano = false;
			} else if (ax < bal && v > piso + 0.13 && v < piso + 1.05) {
				if (fract(bx / 0.12) < 0.2 || v > piso + 0.99 || v < piso + 0.19) {
					c = vec3(0.07, 0.07, 0.075);
					rug = 0.5;
					en_vano = false;
				}
			}
		}
		if (alto >= 7.0 && v > hp - 0.28 && v < hp) {
			c = mix(c, moldura * yeso, 0.6);
		}
		// zócalo: piedra coralina, pintura oscura o el color de la casa más oscuro
		bool zcoral = comun && e4 < 0.28;
		float zh = zcoral ? 1.05 : 0.85;
		if (v < zh && !dentro) {
			if (zcoral) {
				c = coral * 0.9;
				nfin = mix(nm, vec3(0.5, 0.5, 1.0), 0.3);
			} else if (comun && e4 > 0.75) {
				c = moldura * yeso * 0.62;
			} else {
				c = base * yeso * 0.7;
			}
		} else if (v < zh + 0.07 && !dentro) {
			c *= 0.78;
		}
		if (!dentro) {
			tinta = max(tinta, linea(abs(v - zh), w * 0.6, fw));
		}
	}
	if (!ind && v < alto + 4.0) {
		bool baja_casa = comun && alto < 9.5;
		bool teja = baja_casa && e5 >= 0.24 && e5 < 0.44;
		if (baja_casa && e5 < 0.24 && v > alto - 0.12 && v < alto + 0.5) {
			// pretil de balaustres
			float fb = fract(u / 0.24);
			if (v > alto + 0.38 || v < alto + 0.02) {
				c = moldura * yeso;
			} else if (fb > 0.2 && fb < 0.8) {
				float perfil = 0.7 + 0.3 * sin((fb - 0.2) / 0.6 * 3.14159);
				c = moldura * yeso * perfil;
			} else {
				c = base * yeso * 0.35;
			}
		} else if (teja && v > alto - 0.8 && v < alto - 0.2) {
			// tejaroz: alero de tejas criollas sobre la fachada
			float fu = fract(u / 0.21);
			float fila = floor((v - (alto - 0.8)) / 0.2);
			float curva = 0.62 + 0.38 * sin(fu * 3.14159);
			vec3 barro = vec3(0.66, 0.32, 0.2) * (0.85 + 0.3 * h11(floor(u / 0.21) + fila * 11.0));
			c = barro * curva * mix(vec3(1.0), roto * 1.3, 0.3);
			if (fract((v - (alto - 0.8)) / 0.2) < 0.18) {
				c *= 0.55;
			}
			rug = 0.6;
		} else if (teja && v > alto - 0.95 && v <= alto - 0.8) {
			c *= 0.45;
		} else if (v > alto - 0.45 && v < alto - 0.1) {
			c = mix(c, moldura * yeso, 0.6);
		} else if (v > alto - 0.62 && v <= alto - 0.45) {
			c *= 0.72;
		} else if (comun && e5 > 0.8 && v > alto - 0.95 && v < alto - 0.8) {
			c = mix(c, moldura * yeso, 0.5);
		}
		// humedad que sube del suelo y chorreones bajo la cornisa
		float hum = smoothstep(1.3, 0.1, v + (mancha - 0.5) * 0.9);
		c *= 1.0 - 0.22 * hum;
		c *= 1.0 - 0.08 * smoothstep(0.62, 0.85, chorreo) * smoothstep(alto - 1.4, alto - 0.6, v);
	}
	if (!ind && v < alto + 4.0) {
		float dc = min(min(abs(v - (alto - 0.45)), abs(v - (alto - 0.1))), max(alto + 0.5 - v, 0.0) * 1.66);
		tinta = max(tinta, linea(dc, w * 0.6, fw));
	} else if (ind && v < alto + 4.0) {
		tinta = max(tinta, linea(max(alto + 0.15 - v, 0.0), w, fw));
	}
	if (v < alto + 4.0 && largo >= 1.0) {
		tinta = max(tinta, linea(min(u, largo - u), w, fw));
	}
	if (alto >= 9.5 && !colonial && !ind && v > 2.8 && v < alto - 0.5) {
		float m = mod(v, 2.8);
		tinta = max(tinta, linea(min(m, 2.8 - m), w * 0.5, fw));
	}
	c *= mix(0.8, 1.0, smoothstep(-0.2, 1.7, v));
	c = mix(c, vec3(0.07, 0.06, 0.08), tinta * 0.9);
	// desgaste de Matanzas sobre cualquier pared: pintura desconchada con su borde, humedad que
	// sube desde la acera con su línea de salitre, y más en unas casas que en otras
	if (!en_vano && !ind && v < alto + 3.9) {
		float viejo = 0.35 + 0.65 * h11(semilla * 97.0 + 8.0);
		float pz = texture(t_gastado, vec2(u, v) / 3.4 + semilla * 9.0).r * 0.62 + texture(t_gastado, vec2(u, v) / 0.85 + semilla * 4.0).g * 0.38;
		float umbral_d = 0.74 - 0.08 * viejo;
		float desc = smoothstep(umbral_d, umbral_d + 0.015, pz);
		float borde = smoothstep(umbral_d - 0.035, umbral_d, pz) - desc;
		vec3 debajo = e4 > 0.55 ? ladr * 0.95 : mix(vec3(0.8, 0.76, 0.68), base, 0.25) * yeso;
		c = mix(c, debajo, desc * 0.9);
		c *= 1.0 - 0.38 * borde;
		nfin = mix(nfin, vec3(0.5, 0.42, 0.95), borde * 0.6);   // el borde del desconchado tiene relieve
		float h_hum = 0.45 + 0.8 * viejo * texture(t_gastado, vec2(u * 0.18 + semilla, 0.37)).g;
		float hum = 1.0 - smoothstep(h_hum - 0.3, h_hum, v);
		float salitre = smoothstep(0.05, 0.0, abs(v - h_hum + 0.04)) * 0.6;
		c = mix(c, c * vec3(0.6, 0.62, 0.55), hum * 0.55 * viejo);
		c = mix(c, c * 1.15 + vec3(0.04), salitre * viejo);
	}
	// los blancos no se queman con el sol de mediodía: el canal más alto se queda en 0,84
	c *= min(1.0, 0.84 / max(max(c.r, c.g), max(c.b, 0.001)));
	ALBEDO = luz_horneada(c * ao, fpm, fnw);
	NORMAL_MAP = en_vano ? npers : nfin;
	ROUGHNESS = rug;
	SPECULAR = 0.0;
}
