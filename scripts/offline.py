"""Bundle the static app into an HTML file that can open with file://."""
import json
from pathlib import Path
import sys

dist = Path(__file__).resolve().parents[1] / "dist"
output = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("Orbital-Studio.html")
names = ["model", "formats", "render", "templates", "icons", "app"]
sources = {name: (dist / f"{name}.js").read_text() for name in names}
encoded = json.dumps(sources, ensure_ascii=False).replace("</", "<\\/")
bootstrap = r"""<script type="module">
const sources = SOURCES;
const urls = {};
for (const [name, source] of Object.entries(sources)) {
  const resolved = source.replace(/(['"])\.\/([a-z]+)\.js\1/g,
    (match, quote, dependency) => urls[dependency] ? quote + urls[dependency] + quote : match);
  urls[name] = URL.createObjectURL(new Blob([resolved], {type:'text/javascript'}));
}
try {
  await import(urls.app);
} finally {
  for (const url of Object.values(urls)) URL.revokeObjectURL(url);
}
</script>""".replace("SOURCES", encoded)
html = (dist / "index.html").read_text()
css = (dist / "style.css").read_text()
html = html.replace('<link rel="stylesheet" href="style.css">', f"<style>\n{css}\n</style>")
html = html.replace('<script type="module" src="app.js"></script>', bootstrap)
output.write_text(html)
