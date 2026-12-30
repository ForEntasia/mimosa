"""Bundle the project's named ES modules into an inline browser script."""
import re
from pathlib import Path
import sys
from urllib.parse import quote

dist = Path(__file__).resolve().parents[1] / "dist"
output = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("mimosa.html")
names = ["filet", "images", "objets", "scientifictext", "canvascontrols", "contextmenu", "scientificcatalog", "opticcatalog", "opticassets", "opticclassic", "optics", "opticsview", "periodic", "isotopes", "chromatography", "mechanics", "contents", "components", "nonideal", "mounts", "symbolindex", "registre", "acces", "commandes", "clavier", "barrette", "alignement", "messages", "parcours", "historique", "annulation", "navigation", "preferences", "inspector", "inspectorpanel", "mountselection", "electric", "analog", "circuitalgebra", "circuitsolve", "stability", "bode", "measured", "ampnetwork", "nonlinear", "digital", "theorems", "lesson", "transient", "etudes", "energy", "simulation", "oscilloscope", "fourier", "generator", "circuits", "mountlibrary", "mountart", "glassware", "model", "oxidation", "polarity", "geometry", "representation", "chemistry", "reactions", "mechanism", "resonance", "infrared", "stereo", "inspection", "editorplus", "huckel", "stereoisomers", "anchors", "editing", "formats", "pubchem", "reference", "prepa", "referenceview", "fragments", "extras", "spatial", "project", "catalog", "organic", "reactionbank", "reactiontypes", "discovery", "workbench", "conformations", "carbohydrates", "nomenclature", "spectral", "jcamp", "prediction", "lab", "mountview", "render", "orbitalview", "reporting", "opendocument", "tikz", "templates", "plume", "mecanismes", "prepaschemas", "transformations", "icons", "credits", "ateliers", "panneaux", "pages", "bulles", "raccourcis", "stereoview", "workbenchview", "studies", "barre", "bilan", "bibliotheque", "ecran", "mounteditor", "schemaspage", "schemascatalog", "schemas", "app"]
modules = ["const modules = Object.create(null);"]
for name in names:
    source = (dist / f"{name}.js").read_text()
    source = re.sub(
        r"^import\s+\{([^}]+)\}\s+from\s+'\./([a-z]+)\.js';",
        lambda m: f"const {{{m[1]}}} = modules.{m[2]};",
        source,
        flags=re.M,
    )
    exports = re.findall(r"^export\s+(?:const|(?:async )?function|class)\s+(\w+)", source, re.M)
    source = re.sub(r"^export\s+", "", source, flags=re.M)
    if re.search(r"^(?:import|export)\s", source, re.M):
        raise ValueError(f"Unsupported module declaration in {name}")
    if name == "objets":
        modules.append("modules.images.whenImagesReady(() => {")
    modules.append(f"modules.{name} = (() => {{\n{source}\nreturn {{{', '.join(exports)}}};\n}})();")

modules.append("});")
script = "\n".join(modules).replace("</script", "<\\/script")
bootstrap = f'<script>\n"use strict";\n(() => {{\n{script}\n}})();\n</script>'
html = (dist / "index.html").read_text()
css = (dist / "style.css").read_text()
logo_url = "data:image/svg+xml," + quote((dist / "mimosa.svg").read_text(), safe="")
html = html.replace('href="mimosa.svg"', f'href="{logo_url}"').replace('src="mimosa.svg"', f'src="{logo_url}"')
html = html.replace('<link rel="stylesheet" href="style.css">', f"<style>\n{css}\n</style>")
html = html.replace('<script type="module" src="demarrage.js"></script>', "")
html = html.replace("</body>", f"{bootstrap}\n</body>")
data = dist.parent / "data"
notices = (dist.parent / "LICENSE").read_text() + "\n\n" + (dist.parent / "LICENCES-TIERS.md").read_text() + "\n\n" + "\n\n".join((data / name).read_text() for name in ["SOURCES.md", "LICENSE-RDKIT.txt", "LICENSE-DEEPCHEM.txt", "LICENSE-CHEMICALS.txt", "optics/LICENSE-APACHE.txt","optics/photonics/LICENSE","scientific/LICENSE-SCHEMDRAW.txt","scientific/LICENSE-DIAGRAMS.txt"])
notice = notices.replace("--", "—")
html = html.replace("</body>", f"<!-- Catalogue et attributions\n{notice}\n-->\n</body>")
output.write_text(html)
