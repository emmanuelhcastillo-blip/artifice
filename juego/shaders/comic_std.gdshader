shader_type spatial;
// Material común en estilo cómic: textura opcional suavizada, color de vértice y color fijo,
// coordenadas normales o del mundo (triplanar sencillo), luz de cómic de dos tonos.
#include "res://shaders/comic.gdshaderinc"
#include "res://shaders/luz_horneada.gdshaderinc"

uniform sampler2D textura : source_color, hint_default_white, filter_linear_mipmap_anisotropic, repeat_enable;
uniform vec4 color : source_color = vec4(1.0);
uniform float metros = 1.0;
uniform bool del_mundo = false;
uniform bool color_vertice = true;
uniform float textura_fuerza : hint_range(0.0, 1.0) = 0.45;
// paredes viejas: manchas de humedad, chorreones bajo cornisas y suciedad abajo (0 = nada)
uniform float manchas : hint_range(0.0, 1.0) = 0.0;
// luz rebotada: paredes blancas que en las fotos siguen claras a la sombra (callejón de la Sacristía)
uniform float relleno : hint_range(0.0, 1.0) = 0.0;

varying vec3 pm;
varying vec3 nm;
varying vec3 nw;

void vertex() {
	pm = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	nw = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
	nm = abs(nw);
}

float h21m(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float ruidom(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h21m(i), h21m(i + vec2(1.0, 0.0)), f.x), mix(h21m(i + vec2(0.0, 1.0)), h21m(i + vec2(1.0, 1.0)), f.x), f.y);
}

void fragment() {
	vec3 t;
	vec3 media;
	if (del_mundo && calidad_sh < 0.5) {
		// barato: una sola muestra, la del eje que más mira la cara
		vec2 q = nm.y > max(nm.x, nm.z) ? pm.xz : (nm.x > nm.z ? pm.zy : pm.xy);
		t = texture(textura, q / metros).rgb;
		media = textureLod(textura, pm.xz / metros, 12.0).rgb;
	} else if (del_mundo) {
		vec3 b = nm / max(nm.x + nm.y + nm.z, 0.001);
		t = texture(textura, pm.zy / metros).rgb * b.x + texture(textura, pm.xz / metros).rgb * b.y
			+ texture(textura, pm.xy / metros).rgb * b.z;
		media = textureLod(textura, pm.xz / metros, 12.0).rgb;
	} else {
		t = texture(textura, UV / metros).rgb;
		media = textureLod(textura, UV / metros, 12.0).rgb;
	}
	// cómic: se queda el color medio de la textura y solo un poco de su detalle
	t = mix(media, t, textura_fuerza);
	vec3 c = color.rgb * t;
	if (color_vertice) {
		c *= COLOR.rgb;
	}
	if (manchas > 0.0 && nm.y < 0.5 && (!color_vertice || COLOR.a > 0.99) && calidad_sh < 0.5) {
		// barato: humedad, chorreones de la piedra vieja y humedad que sube, con tres ruidos en vez de diez
		float hz = nm.x > nm.z ? pm.z : pm.x;
		float hum = smoothstep(0.5, 0.8, ruidom(vec2(hz * 0.35, pm.y * 0.5)));
		float viejo = (color_vertice && COLOR.a > 2.0) ? 1.0 : 0.0;
		float chorreo = smoothstep(0.55, 0.9, ruidom(vec2(hz * (2.2 + viejo), pm.y * 0.1))) * (0.5 + 0.5 * viejo);
		vec3 sucio = c * mix(vec3(0.72, 0.7, 0.66), vec3(0.42, 0.42, 0.4), viejo);
		c = mix(c, sucio, clamp((hum * 0.55 + chorreo * 0.4) * (1.0 + 0.7 * viejo), 0.0, 1.0) * manchas);
		float alto_s = pm.y - luz_suelo_y;
		c = mix(c, c * vec3(0.62, 0.64, 0.57), (1.0 - smoothstep(0.5, 1.0, alto_s)) * 0.55 * manchas);
	} else if (manchas > 0.0 && nm.y < 0.5 && (!color_vertice || COLOR.a > 0.99)) {
		// coordenada horizontal a lo largo de la pared y altura del mundo
		float hz = nm.x > nm.z ? pm.z : pm.x;
		float y = pm.y;
		float hum = smoothstep(0.5, 0.8, ruidom(vec2(hz * 0.35, y * 0.5)) * 0.65 + ruidom(vec2(hz * 1.4, y * 1.2)) * 0.35);
		float chorreo = smoothstep(0.62, 0.9, ruidom(vec2(hz * 2.2, y * 0.12))) * smoothstep(0.2, 0.9, fract(y / 3.2));
		// piedra vieja (alfa del vértice > 2): más negra y con chorreones más largos, como la Catedral
		float viejo = (color_vertice && COLOR.a > 2.0) ? 1.0 : 0.0;
		chorreo = max(chorreo, viejo * smoothstep(0.5, 0.85, ruidom(vec2(hz * 3.1, y * 0.08))));
		vec3 sucio = c * mix(vec3(0.72, 0.7, 0.66), vec3(0.42, 0.42, 0.4), viejo);
		c = mix(c, sucio, clamp((hum * 0.55 + chorreo * 0.4) * (1.0 + 0.7 * viejo), 0.0, 1.0) * manchas);
		// grano fino del repello
		c *= 0.94 + 0.12 * ruidom(vec2(hz, y) * 18.0) * manchas;
		// desconchado: la pintura se cae a parches y deja ver el repello de debajo, con su borde oscuro
		float pz = ruidom(vec2(hz, y) * 3.4) * 0.6 + ruidom(vec2(hz, y) * 9.5) * 0.4;
		float desc = smoothstep(0.8, 0.812, pz);
		float borde = smoothstep(0.78, 0.8, pz) - desc;
		c = mix(c, vec3(0.74, 0.7, 0.62) * (0.9 + 0.2 * ruidom(vec2(hz, y) * 9.0)), desc * manchas);
		c *= 1.0 - 0.35 * borde * manchas;
		// humedad que sube del suelo (alto sobre el suelo del parque)
		float alto_s = y - luz_suelo_y;
		float h_hum = 0.5 + 0.6 * ruidom(vec2(hz * 0.25, 1.7));
		c = mix(c, c * vec3(0.62, 0.64, 0.57), (1.0 - smoothstep(h_hum - 0.3, h_hum, alto_s)) * 0.55 * manchas);
	}
	c *= min(1.0, 0.84 / max(max(c.r, c.g), max(c.b, 0.001)));
	ALBEDO = luz_horneada(c, pm, nw);
	EMISSION = ALBEDO * relleno;
	ROUGHNESS = 1.0;
	SPECULAR = 0.0;
}
