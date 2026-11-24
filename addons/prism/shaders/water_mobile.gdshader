shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
uniform vec4 deep_color : source_color = vec4(0.04,0.22,0.28,1.0);
uniform vec4 shallow_color : source_color = vec4(0.12,0.52,0.49,1.0);
uniform float wave_height : hint_range(0.0,0.3) = 0.07;
uniform float speed : hint_range(0.0,4.0) = 1.2;
varying float wave;
void vertex() {
    float a = VERTEX.x*1.8+VERTEX.z*0.9+TIME*speed;
    float b = VERTEX.z*2.1-VERTEX.x*0.5-TIME*speed*0.7;
    wave = sin(a)+0.5*sin(b);
    VERTEX.y += wave_height*wave;
    float dx = wave_height*(1.8*cos(a)-0.25*cos(b));
    float dz = wave_height*(0.9*cos(a)+1.05*cos(b));
    NORMAL = normalize(vec3(-dx,1.0,-dz));
}
void fragment() {
    float fresnel = pow(1.0-clamp(dot(normalize(NORMAL),normalize(VIEW)),0.0,1.0),4.0);
    ALBEDO = mix(deep_color.rgb,shallow_color.rgb,clamp(0.25+wave*0.12+fresnel*0.5,0.0,1.0));
    ROUGHNESS = 0.19;
    SPECULAR = 0.65;
}
