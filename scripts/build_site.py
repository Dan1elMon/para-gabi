"""Prepare the complete static gallery for GitHub Pages, without dependencies."""
import json
import shutil
from pathlib import Path
from html.parser import HTMLParser
ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "_site"
ASSETS = ["index.html", "styles.css", "app.js", "photos.js", "rcp.mp3", "robots.txt"]
def build():
    manifest = (ROOT / "photos.js").read_text(encoding="utf-8")
    prefix = "window.PHOTOS = "
    if not manifest.startswith(prefix):
        raise ValueError("Formato de photos.js no reconocido")
    photos = json.loads(manifest[len(prefix):].rstrip(";\n\r "))
    if len(photos) != 137 or len({photo["file"] for photo in photos}) != 137:
        raise ValueError("Se esperaban exactamente 137 fotos diferentes")
    paths = [Path(name) for name in ASSETS]
    for photo in photos:
        name = photo["file"]
        if Path(name).name != name or not name.lower().endswith(".jpg"):
            raise ValueError(f"Nombre de imagen no válido: {name}")
        paths.append(Path("imgs") / name)
    for path in paths:
        source = ROOT / path
        if not source.is_file() or source.stat().st_size == 0:
            raise FileNotFoundError(f"Falta un archivo necesario: {path}")
    class AudioCheck(HTMLParser):
        valid = False
        def handle_starttag(self, tag, attrs):
            attrs = dict(attrs)
            if tag == "audio" and attrs.get("id") == "soundtrack":
                self.valid = attrs.get("src") == "rcp.mp3" and "loop" in attrs
    audio = AudioCheck()
    audio.feed((ROOT / "index.html").read_text(encoding="utf-8"))
    if not audio.valid:
        raise ValueError("La canción local debe estar conectada y en bucle")
    for path in paths:
        destination = OUTPUT / path
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(ROOT / path, destination)
    (OUTPUT / ".nojekyll").touch()
    total = sum((OUTPUT / path).stat().st_size for path in paths)
    print(f"Web preparada: {len(photos)} fotos, canción incluida, {total / 1_000_000:.1f} MB")

if __name__ == "__main__":
    build()
