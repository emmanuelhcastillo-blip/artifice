// Luz de cómic para todo el mundo de ARTÍFICE: dos tonos con borde nítido (luz y sombra),
// sombras de color frío y sin brillo especular, como una viñeta pintada a mano.
const vec3 SOMBRA_COMIC = vec3(0.44, 0.48, 0.74);

void light() {
	float nl = dot(NORMAL, LIGHT);
	float l = clamp(nl, 0.0, 1.0) * ATTENUATION;
	float tono = smoothstep(0.06, 0.11, l) * 0.35 + smoothstep(0.3, 0.36, l) * 0.65;
	DIFFUSE_LIGHT += mix(SOMBRA_COMIC * 0.25, vec3(0.95), tono) * LIGHT_COLOR / PI;
}
