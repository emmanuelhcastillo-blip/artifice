extends RefCounted
# Numeric rules from fuente/fusion.js. Geometry and fallback fuseOld are separate.
static func combine(mode: String, a: Dictionary, b: Dictionary) -> Dictionary:
	var ah := float(a.get("hp", 0))
	var bh := float(b.get("hp", 0))
	var av := float(a.get("spd", 0))
	var bv := float(b.get("spd", 0))
	var ad := float(a.get("dmg", 0))
	var bd := float(b.get("dmg", 0))
	var af := float(a.get("fly", 0))
	var bf := float(b.get("fly", 0))
	match mode:
		"evolve": # a is the larger original entity
			return {"hp": ah * 1.9 + 10, "spd": av * 1.1, "dmg": ad * 1.5 + 2, "fly": af}
		"people":
			return {"hp": maxf(ah,bh)+0.45*minf(ah,bh), "spd": (av+bv)/2+0.4, "dmg": maxf(ad,bd)+0.4*minf(ad,bd), "fly": maxf(af,bf)}
		"centaur": # a animal, b humanoid
			return {"hp": ah+0.6*bh, "spd": av*1.08, "dmg": maxf(ad,bd)+0.3*minf(ad,bd), "fly": af}
		"mecha": # a animal, b vehicle
			return {"hp": ah+0.7*bh, "spd": maxf(av,bv*0.8), "dmg": maxf(ad,bd)+0.3*minf(ad,bd), "fly": maxf(af,bf)}
		"blend":
			return {"hp": ah+0.6*bh, "spd": maxf(av,bv), "dmg": maxf(ad,bd)+0.4*minf(ad,bd), "fly": maxf(af,bf)}
	return {}
static func fusion_cost(a: float,b: float,evolution: bool) -> int:
	if evolution:
		return int(floor(clampf(15+(a+b)*0.35,18,58)+0.5))
	return int(floor(clampf(15+(a+b)*0.3,15,55)+0.5))
