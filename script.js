from pathlib import Path
import zipfile

src = Path("/mnt/data/script-zoom-out-updated.js")
folder = Path("/mnt/data/updated-scriptjs")
folder.mkdir(exist_ok=True)
dest_js = folder / "script.js"
dest_js.write_text(src.read_text(encoding="utf-8"), encoding="utf-8")

zip_path = Path("/mnt/data/updated-scriptjs.zip")
with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as z:
    z.write(dest_js, arcname="script.js")

print(f"ZIP তৈরি হয়েছে: {zip_path} | আকার: {zip_path.stat().st_size} bytes")
