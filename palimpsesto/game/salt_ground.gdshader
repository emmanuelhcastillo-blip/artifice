shader_type spatial;
render_mode diffuse_burley;

uniform sampler2D meadow : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D trail : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D salt : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D meadow_normal : hint_normal, filter_linear_mipmap, repeat_enable;
uniform sampler2D trail_normal : hint_normal, filter_linear_mipmap, repeat_enable;
uniform sampler2D salt_normal : hint_normal, filter_linear_mipmap, repeat_enable;

varying vec3 world;
varying vec3 world_normal;

void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	world_normal = normalize(MODEL_NORMAL_MATRIX * NORMAL);
}
void fragment() {
	vec2 p = world.xz;
	vec2 uv = p * 0.63;
	float broad = sin(p.x * 0.17) * sin(p.y * 0.23) * 0.50 + cos(p.x * 0.53 + p.y * 0.12) * 0.29;
	float path = abs(world.x - sin(world.z * 0.27) * 1.5);
	float worn = 1.0 - smoothstep(0.8, 2.50, path + broad);
	float coastline = 1.0 - smoothstep(-0.60, 0.39, world.y + broad);
	float ruins = (1.0 - smoothstep(3.3, 10.0, length(p - vec2(-16.0, -10.0)))) * 0.8;
	float exposed = max(coastline, max(ruins, smoothstep(0.15, 0.40, 1.0 - world_normal.y)));
	vec3 grass = texture(meadow, uv).rgb * vec3(0.65, 0.84, 0.80);
	vec3 road = texture(trail, uv * 0.85).rgb * vec3(0.89, 0.78, 0.66);
	vec3 rock = texture(salt, uv * 1.09).rgb * vec3(0.77, 0.76, 0.70);
	ALBEDO = mix(mix(grass, road, worn), rock, exposed) * (0.98 + broad * 0.17);
	vec3 base_normal = mix(texture(meadow_normal, uv).rgb, texture(trail_normal, uv * 0.85).rgb, worn);
	NORMAL_MAP = mix(base_normal, texture(salt_normal, uv * 1.09).rgb, exposed);
	NORMAL_MAP_DEPTH = 0.42;
	ROUGHNESS = 0.84;
}
