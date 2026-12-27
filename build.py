from pathlib import Path
import hashlib, io, shutil, zipfile

out = Path("dist")
shutil.copytree("site", out, dirs_exist_ok=True)
for name in ("common", "veyron"):
    parts = sorted(Path("packs").glob(name + ".[0-9][0-9][0-9]"))
    data = b"".join(part.read_bytes() for part in parts)
    if hashlib.sha256(data).hexdigest() != Path(f"packs/{name}.sha256").read_text().strip():
        raise ValueError(f"Pacote incompleto: {name}")
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        archive.extractall(out)
for car in ("porsche", "bugatti", "ferrari"):
    folder = out / "assets" / "cars" / car
    model = (folder / "model.glb").read_bytes()
    if model[:4] != b"glTF" or int.from_bytes(model[8:12], "little") != len(model):
        raise ValueError(car)
    for size in ("l", "v"):
        for i in range(36):
            if (folder / f"{size}{i:02d}.webp").read_bytes()[8:12] != b"WEBP":
                raise ValueError(car)
    print(car, len(model), "bytes, 36 vistas em duas resoluções")
