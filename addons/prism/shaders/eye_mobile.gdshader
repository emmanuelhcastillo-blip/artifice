shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
uniform sampler2D eye_map : source_color, hint_default_white, filter_linear_mipmap;
uniform sampler2D iris_mask : hint_default_black, filter_linear_mipmap;
uniform vec4 iris_tint : source_color = vec4(0.28,0.55,0.44,1.0);
uniform float roughness : hint_range(0.06,0.4) = 0.16;
void fragment() {
    vec3 base = texture(eye_map,UV).rgb;
    float iris = texture(iris_mask,UV).r;
    ALBEDO = mix(base,base*iris_tint.rgb,iris);
    METALLIC = 0.0;
    ROUGHNESS = roughness;
    SPECULAR = 0.65;
}
