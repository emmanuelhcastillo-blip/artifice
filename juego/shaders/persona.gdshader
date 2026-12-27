shader_type spatial;
// Personas en estilo cómic sobre el maniquí CC0 de Quaternius: cada vértice trae en el color
// la parte del cuerpo (piel, camisa, pantalón, pantorrilla, zapatos, pelo, antebrazo) y cada
// persona pone sus propios colores.
#include "res://shaders/comic.gdshaderinc"

uniform vec4 piel : source_color = vec4(0.62, 0.42, 0.3, 1.0);
uniform vec4 camisa : source_color = vec4(0.9, 0.9, 0.9, 1.0);
uniform vec4 pantalon : source_color = vec4(0.2, 0.25, 0.4, 1.0);
uniform vec4 zapatos : source_color = vec4(0.12, 0.12, 0.12, 1.0);
uniform vec4 pelo : source_color = vec4(0.08, 0.06, 0.05, 1.0);
uniform bool short = false;      // pantorrilla al aire
uniform bool manga_larga = false;

// la parte del cuerpo va sin interpolar: entre dos partes no aparecen colores intermedios
varying flat float parte;

void vertex() {
	parte = floor(COLOR.r * 8.0);
}

void fragment() {
	int r = int(parte + 0.5);
	vec3 c = piel.rgb;
	if (r == 1) {
		c = camisa.rgb;
	} else if (r == 2) {
		c = pantalon.rgb;
	} else if (r == 3) {
		c = short ? piel.rgb : pantalon.rgb;
	} else if (r == 4) {
		c = zapatos.rgb;
	} else if (r == 5) {
		c = pelo.rgb;
	} else if (r == 6) {
		c = manga_larga ? camisa.rgb : piel.rgb;
	}
	ALBEDO = c;
	ROUGHNESS = 1.0;
	SPECULAR = 0.0;
}
