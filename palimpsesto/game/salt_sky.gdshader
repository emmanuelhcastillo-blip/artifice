shader_type sky;

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(37.6, 77.3))) * 43758.54);
}

float noise(vec2 p) {
	vec2 cell = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(cell), hash(cell + vec2(1, 0)), f.x),
		mix(hash(cell + vec2(0, 1)), hash(cell + 1.0), f.x), f.y);
}

void sky() {
	vec3 direction = EYEDIR;
	float h = max(direction.y, 0.0);
	vec3 twilight = vec3(0.66, 0.62, 0.49);
	vec3 zenith = vec3(0.109, 0.24, 0.31);
	vec3 color = mix(twilight, zenith, pow(clamp(h * 1.9, 0.0, 1.0), 0.56));
	vec3 sun_dir = normalize(vec3(0.46, 0.23, -0.86));
	float sun = dot(direction, sun_dir);
	color += vec3(0.39, 0.21, 0.09) * pow(max(sun, 0.0), 12.0);
	color = mix(color, vec3(1.0, 0.78, 0.49), smoothstep(0.9983, 0.9992, sun));
	if (h > 0.01) {
		vec2 p = direction.xz / (h + 0.17);
		p = vec2(p.x * 2.0, p.y * 6.5);
		float cloud = noise(p) * 0.56 + noise(p * 2.18 + 23.0) * 0.28 + noise(p * 5.08) * 0.16;
		float cover = smoothstep(0.47, 0.73, cloud) * smoothstep(0.015, 0.10, h);
		vec3 tinge = mix(vec3(0.42, 0.53, 0.56), vec3(0.91, 0.67, 0.44), pow(max(sun, 0.0), 5.0));
		color = mix(color, tinge, cover * 0.62);
	}
	COLOR = mix(color, vec3(0.26, 0.45, 0.46), smoothstep(0.0, 0.45, -direction.y));
}
