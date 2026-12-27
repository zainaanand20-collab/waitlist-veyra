"""Strip validated duplicate meshes, animations, and unused PNGs into clean single-mesh GLBs."""
import json
import os
import struct
from pathlib import Path

ROOT = Path.cwd()
OUT_DIR = ROOT / "public" / "assets" / "models"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def write_glb(out_path: Path, gltf_json: dict, bin_bytes: bytes) -> None:
    j = json.dumps(gltf_json, separators=(",", ":")).encode("utf-8")
    j += b" " * ((4 - len(j) % 4) % 4)
    bin_bytes += b"\x00" * ((4 - len(bin_bytes) % 4) % 4)
    total = 12 + 8 + len(j) + 8 + len(bin_bytes)
    with open(out_path, "wb") as f:
        f.write(struct.pack("<4sII", b"glTF", 2, total))
        f.write(struct.pack("<II", len(j), 0x4E4F534A))
        f.write(j)
        f.write(struct.pack("<II", len(bin_bytes), 0x004E4942))
        f.write(bin_bytes)


def extract_single_mesh(src: Path, dst: Path, mesh_index: int, keep_attrs: list[str]) -> None:
    with open(src, "rb") as f:
        f.read(12)
        jl, _ = struct.unpack("<II", f.read(8))
        g = json.loads(f.read(jl).decode("utf-8"))
        bl, _ = struct.unpack("<II", f.read(8))
        b = f.read(bl)

    prim = g["meshes"][mesh_index]["primitives"][0]
    new_bvs: list[dict] = []
    new_accs: list[dict] = []
    out_bin = bytearray()
    comp_sizes = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}
    type_counts = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}

    def copy_accessor(old_idx: int) -> int:
        acc = dict(g["accessors"][old_idx])
        bv = g["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        length = acc["count"] * comp_sizes[acc["componentType"]] * type_counts[acc["type"]]
        raw = b[off : off + length]
        out_bin.extend(b"\x00" * ((4 - len(out_bin) % 4) % 4))
        new_off = len(out_bin)
        out_bin.extend(raw)
        bv_entry = {"buffer": 0, "byteOffset": new_off, "byteLength": length}
        if "target" in bv:
            bv_entry["target"] = bv["target"]
        new_bvs.append(bv_entry)
        acc["bufferView"] = len(new_bvs) - 1
        acc.pop("byteOffset", None)
        new_accs.append(acc)
        return len(new_accs) - 1

    new_attrs = {}
    for k in keep_attrs:
        if k in prim["attributes"]:
            new_attrs[k] = copy_accessor(prim["attributes"][k])

    new_prim = {"attributes": new_attrs, "material": 0, "mode": prim.get("mode", 4)}
    if "indices" in prim:
        new_prim["indices"] = copy_accessor(prim["indices"])

    out_g = {
        "asset": {"version": "2.0", "generator": "VEYRA-AssetPipeline"},
        "scene": 0,
        "scenes": [{"nodes": [0]}],
        "nodes": [{"mesh": 0, "name": dst.stem}],
        "meshes": [{"primitives": [new_prim]}],
        "materials": [
            {
                "name": "VeyraBase",
                "doubleSided": True,
                "pbrMetallicRoughness": {
                    "baseColorFactor": [0.788, 0.663, 0.420, 1.0],
                    "metallicFactor": 0.88,
                    "roughnessFactor": 0.34,
                },
            }
        ],
        "accessors": new_accs,
        "bufferViews": new_bvs,
        "buffers": [{"byteLength": len(out_bin)}],
    }
    write_glb(dst, out_g, bytes(out_bin))
    print(f"[STRIP] {dst.name}: {os.path.getsize(dst)/1024:.1f} KB")


if __name__ == "__main__":
    extract_single_mesh(
        ROOT / "assets-source/models/quantum_knot.glb",
        OUT_DIR / "_tmp_quantum_single.glb",
        0,
        ["POSITION", "NORMAL"],
    )
    extract_single_mesh(
        ROOT / "assets-source/models/torus_knot_free_download.glb",
        OUT_DIR / "_tmp_torus_single.glb",
        0,
        ["POSITION", "NORMAL"],
    )
