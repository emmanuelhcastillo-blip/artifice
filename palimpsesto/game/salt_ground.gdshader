shader_type spatial;
render_mode diffuse_burley;

varying vec3 world;
varying vec3 world_normal;

void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	world_normal = normalize(MODEL_NORMAL_MATRIX * NORMAL);
}

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(23.17, 93.71))) * 43126.72);
}

float noise(vec2 p) {
	vec2 f = fract(p);
	vec2 i = floor(p);
	vec2 s = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), s.x),
		mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), s.x), s.y);
}

void fragment() {
	vec2 p = world.xz;
	float broad = noise(p * 0.20);
	float detail = noise(p * 4.0);
	float path = abs(world.x - sin(world.z * 0.27) * 1.5);
	vec3 sand = vec3(0.51, 0.44, 0.32);
	vec3 moss = mix(vec3(0.16, 0.29, 0.245), vec3(0.37, 0.46, 0.31), broad);
	vec3 basin = mix(moss, sand, 1.0 - smoothstep(1.4, 2.9, path + broad));
	float shore = 1.0 - smoothstep(-0.7, 0.75, world.y + broad * 0.50);
	basin = mix(basin, vec3(0.54, 0.49, 0.38), shore * 0.88);
	basin = mix(basin, vec3(0.29, 0.31, 0.30), smoothstep(0.11, 0.48, 1.0 - world_normal.y));
	ALBEDO = basin * (0.87 + detail * 0.29);
	ROUGHNESS = 0.91;
}
