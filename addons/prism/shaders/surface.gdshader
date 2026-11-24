shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
uniform vec4 base_color : source_color = vec4(0.66, 0.42, 0.28, 1.0);
uniform sampler2D albedo_map : source_color, filter_linear_mipmap, hint_default_white;
uniform sampler2D normal_map : hint_normal, filter_linear_mipmap;
uniform sampler2D orm_map : filter_linear_mipmap, hint_default_white;
uniform bool use_normal = false;
uniform bool use_orm = false;
uniform float roughness : hint_range(0.04, 1.0) = 0.55;
uniform float metallic : hint_range(0.0, 1.0) = 0.0;
void fragment() {
    ALBEDO = texture(albedo_map, UV).rgb * base_color.rgb;
    ROUGHNESS = roughness;
    METALLIC = metallic;
    if (use_normal) { NORMAL_MAP = texture(normal_map, UV).rgb; }
    if (use_orm) {
        vec3 orm = texture(orm_map, UV).rgb;
        AO = orm.r;
        ROUGHNESS = clamp(orm.g * roughness, 0.04, 1.0);
        METALLIC = orm.b * metallic;
    }
}
