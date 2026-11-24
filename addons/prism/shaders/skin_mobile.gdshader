shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
uniform sampler2D skin_albedo : source_color, hint_default_white, filter_linear_mipmap;
uniform sampler2D skin_normal : hint_normal, filter_linear_mipmap;
uniform sampler2D region_mask : hint_default_black, filter_linear_mipmap;
uniform vec4 skin_tint : source_color = vec4(0.78,0.53,0.40,1.0);
uniform vec4 warm_tint : source_color = vec4(0.95,0.38,0.30,1.0);
uniform float roughness : hint_range(0.2,0.95) = 0.53;
uniform float normal_strength : hint_range(0.0,1.0) = 0.5;
uniform float warmth : hint_range(0.0,0.5) = 0.16;
uniform bool use_normal = false;
void fragment() {
    vec3 base = texture(skin_albedo,UV).rgb * skin_tint.rgb;
    vec2 mask = texture(region_mask,UV).rg;
    ALBEDO = mix(base,base * warm_tint.rgb,mask.r * warmth);
    ROUGHNESS = clamp(roughness - mask.g*0.12,0.2,0.95);
    METALLIC = 0.0;
    SPECULAR = 0.35;
    if (use_normal) {
        NORMAL_MAP = texture(skin_normal,UV).rgb;
        NORMAL_MAP_DEPTH = normal_strength;
    }
}
