extends RefCounted

const LINES := {
	"veda": {
		"before": "El faro se tragó tres voces. Si oyes la mía allá arriba, apúrate. Yo todavía estoy aquí.",
		"ready": "Con esos tres ecos puedo encenderlo. La gente del otro lado verá dónde desembarcar.",
		"witness": "Te vi encender el faro. Dame la memoria y su luz guiará a los barcos.",
		"choice": "Dame la memoria. La usaré para que los barcos encuentren el camino.",
	},
	"taro": {
		"before": "Mi hermana vive en uno de esos ecos. Si repite mi nombre, no le contestes por mí.",
		"ready": "Acerca los ecos al faro. Luego vuelve. Hay algo que Veda y yo nunca pudimos acordar.",
		"witness": "¿Sonó la campana? Dame la memoria. Enterraré los nombres aquí para que nadie vuelva a venderlos.",
		"choice": "Dame la memoria. Enterraré los nombres aquí, donde nadie vuelva a ponerles precio.",
	},
}

const ENDINGS := {
	"veda": ["Una luz para volver", "Al alba, tres barcos vieron una luz donde sus mapas decían que no había nada."],
	"taro": ["Un lugar para escuchar", "Taro grabó los nombres en la piedra. Por primera vez, la marea bajó en silencio."],
}

static func line(actor: String, total: int, restored: bool, remembers: bool) -> String:
	var key := "before"
	if restored:
		key = "witness"
	elif total == 3:
		key = "ready"
	if key == "witness" and actor == "veda" and not remembers:
		key = "choice"
	return LINES[actor][key]
