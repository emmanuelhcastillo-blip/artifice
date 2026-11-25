"""Prepare the Android media from the pinned Artifice asset studio artifacts."""
import argparse
import hashlib
import io
import json
import struct
import zipfile
from pathlib import Path

from PIL import Image


def digest(data):
    return hashlib.sha256(data).hexdigest()


def glb(data):
    magic, version, total, jslen, kind = struct.unpack_from("<5I", data)
    if (magic, version, total, kind) != (0x46546C67, 2, len(data), 0x4E4F534A):
        raise ValueError("Expected glTF binary version 2")
    length, signature = struct.unpack_from("<2I", data, 20 + jslen)
    if signature != 0x004E4942:
        raise ValueError("Asset has no binary chunk")
    return json.loads(data[20:20 + jslen]), bytearray(data[28 + jslen:28 + jslen + length])


def pack(scene, data):
    while len(data) % 4:
        data.append(0)
    scene["buffers"][0]["byteLength"] = len(data)
    header = json.dumps(scene, separators=(",", ":")).encode()
    header += b" " * (-len(header) % 4)
    return (struct.pack("<5I", 0x46546C67, 2, 28 + len(header) + len(data), len(header), 0x4E4F534A)
            + header + struct.pack("<2I", len(data), 0x004E4942) + data)


def resize(data, size, fmt):
    with Image.open(io.BytesIO(data)) as image:
        image.thumbnail((size, size), Image.Resampling.LANCZOS)
        if fmt == "JPEG":
            image = image.convert("RGB")
        memory = io.BytesIO()
        image.save(memory, format=fmt, quality=89, optimize=True)
        return memory.getvalue()


def fit_hair(scene, binary):
    hair = next(mesh for mesh in scene["meshes"] if mesh["name"] == "short01_original")
    for primitive in hair["primitives"]:
        accessor = scene["accessors"][primitive["attributes"]["POSITION"]]
        view = scene["bufferViews"][accessor["bufferView"]]
        origin = view.get("byteOffset", 0) + accessor.get("byteOffset", 0)
        stride = view.get("byteStride", 12)
        low, high = [float("inf")] * 3, [-float("inf")] * 3
        for index in range(accessor["count"]):
            offset = origin + index * stride
            x, y, z = struct.unpack_from("<3f", binary, offset)
            fitted = (x * 0.98, y - 0.074, z + 0.027)
            struct.pack_into("<3f", binary, offset, *fitted)
            low = [min(a, b) for a, b in zip(low, fitted)]
            high = [max(a, b) for a, b in zip(high, fitted)]
        accessor["min"], accessor["max"] = low, high


def outfit_skin(scene, binary):
    """Remove covered anatomy so it cannot intersect the animated outfit."""
    body = next(mesh for mesh in scene["meshes"] if mesh["name"] == "MPFB_original_body")
    skin = next(prim for prim in body["primitives"] if prim["material"] == 0)
    original_parts = list(body["primitives"])
    coords = {}
    for part in original_parts:
        a = scene["accessors"][part["attributes"]["POSITION"]]
        view = scene["bufferViews"][a["bufferView"]]
        offset = view.get("byteOffset", 0) + a.get("byteOffset", 0)
        stride = view.get("byteStride", 12)
        coords[a["bufferView"]] = [struct.unpack_from("<3f", binary, offset + i * stride) for i in range(a["count"])]

    def collect(part, select):
        a = scene["accessors"][part["indices"]]
        view = scene["bufferViews"][a["bufferView"]]
        offset = view.get("byteOffset", 0) + a.get("byteOffset", 0)
        unit = "H" if a["componentType"] == 5123 else "I"
        raw = struct.unpack_from("<" + unit * a["count"], binary, offset)
        pos = scene["accessors"][part["attributes"]["POSITION"]]
        points = coords[pos["bufferView"]]
        matches = []
        for i in range(0, len(raw), 3):
            tri = raw[i:i + 3]
            center = [sum(points[n][k] for n in tri) / 3 for k in range(3)]
            if select(center):
                matches.extend(tri)
        payload = struct.pack("<" + unit * len(matches), *matches)
        binary.extend(b"\0" * (-len(binary) % 4))
        ref = len(scene["bufferViews"])
        scene["bufferViews"].append({"buffer": 0, "byteOffset": len(binary), "byteLength": len(payload), "target": 34963})
        binary.extend(payload)
        index = len(scene["accessors"])
        scene["accessors"].append({"bufferView": ref, "componentType": a["componentType"], "count": len(matches), "type": "SCALAR"})
        return dict(part, indices=index) if matches else None

    visible = collect(skin, lambda xyz: (xyz[1] > 1.377 and abs(xyz[0]) < 0.138)
                      or (abs(xyz[0]) > 0.391 and 0.91 < xyz[1] < 1.12))
    body["primitives"] = [visible]


def character(data):
    scene, original = glb(data)
    if len(scene["skins"][0]["joints"]) != 53:
        raise ValueError("Unexpected Artifice armature")
    fit_hair(scene, original)
    outfit_skin(scene, original)
    scene.pop("animations", None)
    alpha = {scene["textures"][4]["source"]}
    replacements = {}
    for index, source in enumerate(scene["images"]):
        original_view = scene["bufferViews"][source["bufferView"]]
        start = original_view.get("byteOffset", 0)
        fmt = "PNG" if index in alpha else "JPEG"
        replacements[source["bufferView"]] = resize(original[start:start + original_view["byteLength"]], 1024, fmt)
        source["mimeType"] = "image/png" if fmt == "PNG" else "image/jpeg"
    scene["materials"][4].update(alphaMode="MASK", alphaCutoff=0.43)
    scene["materials"][2].pop("alphaMode", None)
    result = bytearray()
    for index, view in enumerate(scene["bufferViews"]):
        offset = view.get("byteOffset", 0)
        chunk = replacements.get(index, original[offset:offset + view["byteLength"]])
        result.extend(b"\0" * (-len(result) % 4))
        view["byteOffset"], view["byteLength"] = len(result), len(chunk)
        result.extend(chunk)
    return pack(scene, result)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("character", type=Path)
    parser.add_argument("world", type=Path)
    parser.add_argument("output", type=Path)
    opts = parser.parse_args()
    opts.output.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(opts.character) as archive:
        body = archive.read("dressed-human.glb")
        (opts.output / "siltwalker.glb").write_bytes(character(body))
    with zipfile.ZipFile(opts.world) as archive:
        names = set(archive.namelist())
        terrain = json.loads(archive.read("terrain-assets/manifest.json"))
        for item in terrain:
            raw = archive.read("terrain-assets/" + item["file"])
            if digest(raw) != item["sha256"]:
                raise ValueError("Terrain checksum mismatch")
            if "-rough" not in item["file"]:
                (opts.output / item["file"]).write_bytes(resize(raw, 1024, "JPEG"))
        for folder, prefix in (("fort", "world-assets/fort/"), ("crate", "world-assets/crate/"), ("shrub", "world-assets/tree/")):
            out = opts.output / folder
            out.mkdir(exist_ok=True)
            for path in sorted(names):
                if path.startswith(prefix) and not path.endswith("/"):
                    name = Path(path).relative_to(prefix)
                    if name == Path("manifest.json") or (folder == "shrub" and name != Path("lod.glb")):
                        continue
                    dest = out / name
                    dest.parent.mkdir(parents=True, exist_ok=True)
                    dest.write_bytes(archive.read(path))
    print("ARTIFICE_MEDIA_READY", digest(body))


if __name__ == "__main__":
    main()
