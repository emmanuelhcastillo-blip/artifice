shader_type spatial;
// Carros: misma luz de cómic de dos tonos que el resto del mundo, más brillo especular nítido y un
// reflejo falso del cielo y del suelo para el cromo, los cristales y la pintura. Sin sondas ni
// mapas de entorno, para que siga barato en el teléfono.
// COLOR.rgb = color de la pieza; COLOR.a = brillo (1 cromo, ~0.6 cristal, ~0.4 pintura, 0 mate).
const vec3 SOMBRA_COMIC = vec3(0.44, 0.48, 0.74);
const vec3 CIELO_ALTO = vec3(0.42, 0.62, 0.95);
const vec3 CIELO_HORIZONTE = vec3(0.9, 0.93, 0.97);
const vec3 SUELO = vec3(0.5, 0.48, 0.45);

void fragment() {
	float brillo = COLOR.a;
	vec3 r = (INV_VIEW_MATRIX * vec4(reflect(-VIEW, NORMAL), 0.0)).xyz;
	float h = r.y;
	vec3 entorno = h > 0.0 ? mix(CIELO_HORIZONTE, CIELO_ALTO, smoothstep(0.0, 0.6, h))
			: mix(CIELO_HORIZONTE * 0.8, SUELO, smoothstep(0.0, 0.15, -h));
	// borde nítido entre cielo y suelo, como el cromo dibujado en los cómics
	entorno = mix(entorno, entorno * 0.55, smoothstep(-0.02, 0.0, -h) * step(h, 0.02) * 0.6);
	float fresnel = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 3.0);
	float cromo = smoothstep(0.85, 0.95, brillo);
	float refl = mix(fresnel * brillo * 0.7, 0.85, cromo);
	ALBEDO = COLOR.rgb * mix(1.0, 0.35, cromo) * (1.0 - refl * 0.4);
	EMISSION = entorno * refl * mix(0.55, 1.0, cromo);
	ROUGHNESS = 1.0 - brillo;
	SPECULAR = 0.0;
}

void light() {
	float nl = dot(NORMAL, LIGHT);
	float l = clamp(nl, 0.0, 1.0) * ATTENUATION;
	float tono = smoothstep(0.06, 0.11, l) * 0.35 + smoothstep(0.3, 0.36, l) * 0.65;
	DIFFUSE_LIGHT += mix(SOMBRA_COMIC * 0.25, vec3(0.95), tono) * LIGHT_COLOR / PI;
	float b = 1.0 - ROUGHNESS;
	if (b > 0.05) {
		vec3 hv = normalize(LIGHT + VIEW);
		float e = pow(clamp(dot(NORMAL, hv), 0.0, 1.0), mix(18.0, 90.0, b));
		SPECULAR_LIGHT += smoothstep(0.4, 0.7, e) * b * LIGHT_COLOR * ATTENUATION * (b > 0.85 ? 0.9 : 0.3);
	}
}
