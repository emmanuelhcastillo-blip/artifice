shader_type spatial;
// Fachadas de Matanzas: yeso pintado y gastado, zócalo, cornisa, puertas altas de persianas,
// ventanas con rejas y balcones en los pisos altos. Todo se dibuja aquí, sin geometría extra.
// UV  = (metros a lo largo de la pared, metros sobre la base del edificio)
// UV2 = (largo de la pared, alto del edificio)
// COLOR.rgb = color de la pintura; COLOR.a = semilla*0.49 (+0.5 si es nave industrial)

uniform sampler2D t_yeso : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D n_yeso : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_gastado : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_persiana : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D n_persiana : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;

const vec3 PUERTAS[6] = vec3[6](vec3(0.18, 0.36, 0.26), vec3(0.2, 0.32, 0.5), vec3(0.42, 0.27, 0.16),
	vec3(0.85, 0.83, 0.78), vec3(0.55, 0.42, 0.2), vec3(0.32, 0.5, 0.48));

varying vec4 tinte;
varying vec2 pared;

float h11(float n) { return fract(sin(n * 127.1 + 3.7) * 43758.5453); }

void vertex() {
	tinte = COLOR;
	pared = UV2;
}

void fragment() {
	float u = UV.x;
	float v = UV.y;
	float largo = pared.x;
	float alto = pared.y;
	bool ind = tinte.a >= 0.5;
	bool colonial = !ind && tinte.a >= 0.335;
	bool arcos = !ind && tinte.a >= 0.425;
	float semilla = ind ? fract(tinte.a * 2.0) : (colonial ? fract(tinte.a * 37.0) : tinte.a / 0.33);
	vec3 base = tinte.rgb;

	vec2 tuv = vec2(u, v) / 2.6;
	vec3 yeso = texture(t_yeso, tuv).rgb;
	vec3 nm = texture(n_yeso, tuv).rgb;
	vec3 roto = texture(t_gastado, tuv * 0.8 + semilla * 5.0).rgb;
	float mancha = texture(t_gastado, vec2(u, v) / 11.0 + semilla * 3.0).g;
	vec2 puv = vec2(u, v) / 1.25;
	vec3 pers = texture(t_persiana, puv).rgb;
	vec3 npers = texture(n_persiana, puv).rgb;

	vec3 c = base * yeso * 1.12;
	float desg = smoothstep(0.5, 0.72, mancha) * (0.35 + semilla * 0.65);
	c = mix(c, roto * mix(vec3(1.0), base, 0.4), desg * 0.55);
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
		// edificio de varios pisos (microbrigada): paneles y rejilla de ventanas
		c = base * yeso * (0.95 + 0.05 * step(0.97, fract(v / 2.8)));
		float cw = largo / max(1.0, floor(largo / 3.0));
		float bx = mod(u, cw) - cw * 0.5;
		float fy = mod(v, 2.8);
		if (v > 0.6 && v < alto - 0.5) {
			if (abs(bx) < 0.68 && fy > 0.9 && fy < 2.25) {
				float k = floor(u / cw) + floor(v / 2.8) * 17.0;
				c = mix(vec3(0.08, 0.1, 0.12), vec3(0.32, 0.4, 0.45), h11(k + semilla) * 0.6);
				rug = 0.25;
				en_vano = true;
			} else if (abs(bx) < 0.82 && fy > 0.8 && fy < 2.35) {
				c = vec3(0.86, 0.85, 0.82);
			}
		}
	} else if (largo >= 2.4) {
		float hp = colonial ? clamp(alto * 0.45, 3.8, 6.0) : (alto >= 7.0 ? clamp(alto * 0.52, 3.8, 4.8) : alto);
		float nb = max(1.0, floor(largo / 3.6));
		float bw = largo / nb;
		float k = floor(u / bw);
		float bx = u - (k + 0.5) * bw;
		float rk = h11(k * 7.13 + semilla * 91.0);
		vec3 pc = PUERTAS[int(h11(semilla * 41.0) * 5.99)];
		float ow = 1.2;
		float y0 = 0.95;
		float y1 = 2.9;
		bool puerta = false;
		bool baja = v < hp;
		float piso = 0.0;
		if (baja) {
			puerta = rk > 0.3 || arcos;
			ow = puerta ? 1.35 + 0.3 * h11(semilla * 13.0) : 1.2;
			y0 = puerta ? 0.05 : 0.95;
			y1 = min(hp - 0.7, puerta ? 3.2 : 2.9);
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
		if (arcos && dentro) {
			float rr = ow * 0.5;
			float yc = y1 - rr;
			if (v > yc && (v - yc) * (v - yc) + bx * bx > rr * rr) {
				dentro = false;
			}
		}
		bool marco = ax < ow * 0.5 + 0.17 && v > y0 - (puerta ? 0.0 : 0.12) && v < y1 + 0.2;
		if (dentro) {
			en_vano = true;
			float e = min(ow * 0.5 - ax, min(v - y0, y1 - v));
			ao = mix(0.5, 1.0, smoothstep(0.0, 0.14, e));
			if (h11(k * 3.1 + floor(v / 3.5) * 5.3 + semilla * 7.0) < 0.14) {
				c = vec3(0.06, 0.05, 0.045);
			} else {
				c = pers * pc * 1.7;
				if (ax < 0.022) {
					c *= 0.35;
				}
			}
			rug = 0.7;
			if (baja && !puerta) {
				if (fract(bx / 0.14) < 0.17 || abs(v - (y0 + 0.35)) < 0.025 || abs(v - (y1 - 0.35)) < 0.025) {
					c = vec3(0.06, 0.06, 0.065);
					rug = 0.5;
				}
			}
		} else if (marco) {
			c = mix(c, vec3(0.94, 0.92, 0.87) * yeso, 0.75);
		} else if (ax < ow * 0.5 + 0.32 && v > y1 + 0.2 && v < y1 + 0.34) {
			c = vec3(0.95, 0.93, 0.88) * yeso;
		} else if (ax < ow * 0.5 + 0.32 && v > y1 + 0.34 && v < y1 + 0.42) {
			c *= 0.75;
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
			c = mix(c, vec3(0.94, 0.92, 0.87) * yeso, 0.6);
		}
		if (v < 0.85 && !dentro) {
			c = base * yeso * 0.7;
		} else if (v < 0.92 && !dentro) {
			c *= 0.78;
		}
	}
	if (!ind && v < alto + 4.0) {
		if (v > alto - 0.45 && v < alto - 0.1) {
			c = mix(c, vec3(0.95, 0.93, 0.88) * yeso, 0.6);
		} else if (v > alto - 0.62 && v <= alto - 0.45) {
			c *= 0.72;
		}
	}
	c *= mix(0.72, 1.0, smoothstep(-0.2, 1.7, v));
	ALBEDO = c * ao;
	NORMAL_MAP = en_vano ? npers : nm;
	ROUGHNESS = rug;
}
