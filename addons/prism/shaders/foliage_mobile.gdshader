shader_type spatial;
render_mode cull_disabled, diffuse_burley;
uniform sampler2D leaves : source_color, hint_default_white, filter_linear_mipmap;
uniform vec4 tint : source_color = vec4(0.55,0.75,0.42,1.0);
uniform float wind_strength : hint_range(0.0,0.25) = 0.06;
uniform float wind_speed : hint_range(0.0,5.0) = 1.2;
uniform float cutoff : hint_range(0.1,0.9) = 0.45;
void vertex() {
    float phase = TIME*wind_speed + MODEL_MATRIX[3].x*0.37 + MODEL_MATRIX[3].z*0.21;
    VERTEX.x += sin(phase+VERTEX.y*1.2)*wind_strength*COLOR.r;
    VERTEX.z += cos(phase*0.8)*wind_strength*0.45*COLOR.r;
}
void fragment() {
    vec4 tex = texture(leaves,UV);
    if (tex.a < cutoff) { discard; }
    ALBEDO = tex.rgb*tint.rgb;
    ROUGHNESS = 0.86;
}
