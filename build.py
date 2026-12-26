"""Pack the small ES modules and score in one offline playable page."""
from base64 import b64encode
from pathlib import Path
import re

root = Path(__file__).resolve().parent
scripts = []
for name in ["rules", "pools", "paint", "game"]:
    source = (root / f"src/{name}.mjs").read_text()
    scripts.append(re.sub(r"^import .+$|^export ", "", source, flags=re.MULTILINE))

page = (root / "game.template").read_text()
for key, value in [
    ("STYLE", (root / "src/reef.css").read_text()),
    ("AUDIO", b64encode((root / "assets/current.mp3").read_bytes()).decode()),
    ("SCRIPT", "\n".join(scripts)),
]:
    page = page.replace(f"@@{key}@@", value)
(root / "index.html").write_text(page)

