shader_type spatial;
render_mode cull_disabled, diffuse_burley, specular_schlick_ggx;
uniform sampler2D strand_map : source_color, hint_default_white, filter_linear_mipmap;
uniform vec4 root_tint : source_color = vec4(0.09,0.05,0.035,1.0);
uniform vec4 tip_tint : source_color = vec4(0.28,0.14,0.07,1.0);
uniform float cutoff : hint_range(0.1,0.9) = 0.5;
uniform float roughness : hint_range(0.2,1.0) = 0.54;
void fragment() {
    vec4 strands = texture(strand_map,UV);
    if (strands.a < cutoff) { discard; }
    ALBEDO = strands.rgb * mix(root_tint.rgb,tip_tint.rgb,clamp(UV.y,0.0,1.0));
    ROUGHNESS = roughness;
    METALLIC = 0.0;
    SPECULAR = 0.45;
}
