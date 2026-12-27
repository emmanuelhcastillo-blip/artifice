// Luz de cómic para todo el mundo de ARTÍFICE: dos tonos con borde nítido (luz y sombra),
// sombras de color frío y sin brillo especular, como una viñeta pintada a mano.
const vec3 SOMBRA_COMIC = vec3(0.44, 0.48, 0.74);

void light() {
	float nl = dot(NORMAL, LIGHT);
	float l = clamp(nl, 0.0, 1.0) * ATTENUATION;
#ifdef LUZ_SUAVE
	// gente: tres tonos con bordes anchos, para que las caras modeladas no se partan en planos,
	// y un poco de luz cálida que atraviesa la piel en el borde de la sombra
	float tono = smoothstep(-0.05, 0.25, l) * 0.45 + smoothstep(0.25, 0.6, l) * 0.55;
	float borde = clamp(1.0 - abs(nl) * 3.0, 0.0, 1.0) * ATTENUATION;
	DIFFUSE_LIGHT += (mix(SOMBRA_COMIC * 0.3, vec3(0.95), tono) + vec3(0.18, 0.07, 0.04) * borde) * LIGHT_COLOR / PI;
#else
	float tono = smoothstep(0.06, 0.11, l) * 0.35 + smoothstep(0.3, 0.36, l) * 0.65;
	DIFFUSE_LIGHT += mix(SOMBRA_COMIC * 0.25, vec3(0.95), tono) * LIGHT_COLOR / PI;
#endif
}
