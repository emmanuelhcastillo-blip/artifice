shader_type spatial;
#include "res://shaders/comic.gdshaderinc"
// Suelo real de Matanzas: mezcla hierba, tierra, pavimento y arena según el área (color del vértice) y la pendiente.
uniform sampler2D t_hierba : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D n_hierba : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_tierra : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D n_tierra : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_pav : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D n_pav : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_arena : source_color, filter_linear_mipmap_anisotropic, repeat_enable;

varying vec4 peso;
varying vec3 nw;

void vertex() {
	peso = COLOR;
	nw = (MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz;
}

void fragment() {
	vec2 uv = UV;
	vec4 w = peso;
	float pend = 1.0 - normalize(nw).y;
	float macro = texture(t_tierra, uv / 128.0).g;
	// en la ciudad la pendiente no destapa tierra: las lomas de Matanzas están pavimentadas
	w.g += (smoothstep(0.18, 0.42, pend) * 2.5 + (macro - 0.45) * 0.6) * (w.r + w.g);
	w = max(w, vec4(0.0));
	w /= max(w.r + w.g + w.b + w.a, 0.001);
	vec3 c = texture(t_hierba, uv / 8.0).rgb * w.r * vec3(0.95, 1.0, 0.85)
		+ texture(t_tierra, uv / 4.0).rgb * w.g
		+ texture(t_pav, uv / 2.0).rgb * w.b
		+ texture(t_arena, uv / 8.0).rgb * w.a;
	vec3 nm = texture(n_hierba, uv / 8.0).rgb * w.r
		+ texture(n_tierra, uv / 4.0).rgb * w.g
		+ texture(n_pav, uv / 2.0).rgb * (w.b + w.a);
	ALBEDO = c * (0.88 + macro * 0.25);
	NORMAL_MAP = nm;
	ROUGHNESS = 0.95;
}
