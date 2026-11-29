"""Repackage the public NASA Stardust GLB and NASA PDS Wild 2 plate table.

Run with Python 3, optionally supplying --craft and --shape for offline inputs.
The two output GLBs can be rebuilt without a 3-D editor or third-party packages.
"""

import argparse
import hashlib
import json
from pathlib import Path
import struct
from urllib.request import urlopen


CRAFT_URL = "https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/stardust/Stardust.glb"
PDS_URL = "https://pdssbn.astro.umd.edu/holdings/sdu-c-navcam-5-wild2-shape-model-v2.1/data/wild2_cart_full.tab"
CRAFT_HASH = "1293ce064d66ae0ae288a4278ec2801b22a1a8e4858fe881382c6b1451ab9741"
PDS_HASH = "e3950d0afae8b0c1ede31f64197ec68c215d9814bb41c101158912edbaa61e80"
OUTPUT = Path(__file__).resolve().parents[1] / "public/assets/data/missions/stardust"


def verified_input(filename, url, expected):
    if filename:
        data = filename.read_bytes()
    else:
        with urlopen(url, timeout=60) as response:
            data = response.read()
    if hashlib.sha256(data).hexdigest() != expected:
        raise ValueError(f"Source SHA-256 differs from the published build input: {url}")
    return data


def align(data, padding):
    return data + padding * (-len(data) % 4)


def write_glb(doc, blocks):
    views = doc["bufferViews"]
    binary = bytearray()
    for view, data in zip(views, blocks, strict=True):
        view.update(buffer=0, byteOffset=len(binary), byteLength=len(data))
        binary.extend(align(data, b"\0"))
    doc["buffers"] = [{"byteLength": len(binary)}]
    metadata = align(json.dumps(doc, separators=(",", ":")).encode(), b" ")
    return (struct.pack("<4sIIII", b"glTF", 2, 28 + len(metadata) + len(binary),
                        len(metadata), 0x4E4F534A) + metadata
            + struct.pack("<I4s", len(binary), b"BIN\0") + binary)


def repack_spacecraft(data):
    json_end = 20 + struct.unpack_from("<I", data, 12)[0]
    doc = json.loads(data[20:json_end])
    binary = memoryview(data)[json_end + 8:]
    old_views = doc["bufferViews"]
    old_images = doc["images"]
    doc["bufferViews"], doc["images"], blocks = [], [], []

    def copy_view(index):
        view = old_views[index]
        offset = view.get("byteOffset", 0)
        blocks.append(bytes(binary[offset:offset + view["byteLength"]]))
        doc["bufferViews"].append({})
        return len(blocks) - 1

    for mesh in doc["meshes"]:
        for primitive in mesh["primitives"]:
            draco = primitive["extensions"]["KHR_draco_mesh_compression"]
            draco["bufferView"] = copy_view(draco["bufferView"])
    image_map, textures = {}, {}
    for texture in doc["textures"]:
        webp = texture["extensions"]["EXT_texture_webp"]
        old_index = webp["source"]
        if old_index not in image_map:
            source = old_images[old_index].copy()
            assert source["mimeType"] == "image/webp"
            view = old_views[source.pop("bufferView")]
            offset = view["byteOffset"]
            # Local image URLs work with the site's same-origin connect-src policy.
            source["uri"] = source["name"].lower() + ".webp"
            textures[source["uri"]] = bytes(binary[offset:offset + view["byteLength"]])
            image_map[old_index] = len(doc["images"])
            doc["images"].append(source)
        webp["source"] = image_map[old_index]
        del texture["source"]  # Original PNG fallback for the same texture.
    doc["extensionsRequired"].append("EXT_texture_webp")
    return write_glb(doc, blocks), textures


def build_nucleus(table):
    rows = table.decode("ascii").splitlines()
    vertex_count, face_count = map(int, rows[0].split())
    vertices = [list(map(float, row.split())) for row in rows[1:1 + vertex_count]]
    plates = [list(map(int, row.split())) for row in rows[1 + vertex_count:]]
    assert len(plates) == face_count
    coordinates = [vertex[:3] for vertex in vertices]
    position_bytes = b"".join(struct.pack("<3f", *xyz) for xyz in coordinates)
    classes = [bytearray(), bytearray(), bytearray()]
    for a, b, c, flag in plates:
        # Offsets in the PDS PLATE_TABLE are already zero-based.
        measured = sum(vertices[i][3] == 0 for i in (a, b, c))
        assert flag == (0 if measured == 3 else 1 if measured == 0 else 2)
        classes[flag].extend(struct.pack("<3H", a, b, c))
    names = ["Wild2_observed", "Wild2_ellipsoid", "Wild2_join"]
    # Linear RGB factors for warm grey, slate blue and a slightly darker slate seam.
    colours = [[0.41, 0.37, 0.32, 1], [0.13, 0.21, 0.27, 1], [0.11, 0.17, 0.21, 1]]
    doc = {
        "asset": {"version": "2.0", "generator": "build-stardust-models.py",
                  "extras": {"source": PDS_URL, "sourceUnits": "metres",
                             "frame": "PDS body-fixed XYZ"}},
        "scene": 0, "scenes": [{"nodes": [0, 1, 2]}],
        "nodes": [], "meshes": [], "materials": [],
        "bufferViews": [{"target": 34962}],
        "accessors": [{"bufferView": 0, "componentType": 5126,
                       "count": vertex_count, "type": "VEC3",
                       "min": [min(axis) for axis in zip(*coordinates)],
                       "max": [max(axis) for axis in zip(*coordinates)]}],
    }
    for flag, (name, indices, colour) in enumerate(zip(names, classes, colours)):
        doc["nodes"].append({"name": name, "mesh": flag, "extras": {"pdsPlateFlag": flag}})
        doc["meshes"].append({"name": name, "primitives": [{
            "attributes": {"POSITION": 0}, "indices": flag + 1, "material": flag}]})
        doc["materials"].append({"name": name, "pbrMetallicRoughness": {
            "baseColorFactor": colour, "metallicFactor": 0, "roughnessFactor": 1}})
        doc["bufferViews"].append({"target": 34963})
        doc["accessors"].append({"bufferView": flag + 1, "componentType": 5123,
                                 "count": len(indices) // 2, "type": "SCALAR"})
    return write_glb(doc, [position_bytes, *classes])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--craft", type=Path, help="NASA Stardust.glb")
    parser.add_argument("--shape", type=Path, help="PDS wild2_cart_full.tab")
    args = parser.parse_args()
    craft, textures = repack_spacecraft(verified_input(args.craft, CRAFT_URL, CRAFT_HASH))
    nucleus = build_nucleus(verified_input(args.shape, PDS_URL, PDS_HASH))
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for name, data in [("stardust.glb", craft), ("wild2.glb", nucleus), *textures.items()]:
        (OUTPUT / name).write_bytes(data)
        print(f"{name}: {len(data):,} bytes, SHA-256 {hashlib.sha256(data).hexdigest()}")
