"""Vérification hors ligne des fiches, tâches et liens de reprise."""
import json
import re
from pathlib import Path
from urllib.parse import unquote

root = Path(__file__).resolve().parents[1]
def read(path):
    return (root / path).read_text(encoding="utf-8")

tasks = json.loads(read("TASKS.json"))
status = json.loads(read("STATUS.json"))
index = read("specifications/README.md")
roadmap = read("ROADMAP.md")
errors = []

def check(condition, message):
    if not condition:
        errors.append(message)

versions = sorted({t["version"] for t in tasks})
ids = {t["id"] for t in tasks}
check(len(ids) == len(tasks), "Identifiant de tâche dupliqué")
check(set(range(44, 101)) <= set(versions), "Version absente entre v44 et v100")
check((root / status["lastReport"]).is_file(), "Dernier rapport introuvable")
for n in versions:
    name = f"v{n}.md"
    file = root / "specifications" / name
    check(f"]({name})" in index, f"Index incomplet pour v{n}")
    group = [t for t in tasks if t["version"] == n]
    check({t["id"] for t in group} == {f"M{n}-{x}" for x in "ABC"}, f"Lots v{n}")
    if not file.is_file():
        errors.append(f"Fiche absente {name}")
        continue
    body = file.read_text(encoding="utf-8")
    for t in group:
        key = t["id"]
        check(t["title"] in body and t["task"] in body and key in body and key in roadmap, f"Écart {key}")
        required = t["requires"]
        if key.endswith("-A"):
            check(bool(required) and all(re.fullmatch(r"v\d+", x) and int(x[1:]) < n
                                        and (int(x[1:]) in versions or x == "v43") for x in required), f"Base {key}")
        else:
            check(required == [f"M{n}-" + ("A" if key.endswith("-B") else "B")], f"Dépendance {key}")
    for path in re.findall(r"test/[\w.]+\.test\.js", body):
        check((root / path).is_file(), f"{name} : {path}")
docs = list((root / "specifications").glob("*.md"))
docs.extend(root / x for x in ("HANDOFF.md", "AGENTS.md", "REPRISE.md", "PROMPT-REPRISE.md", "ROADMAP.md", "reports/README.md"))
for doc in docs:
    for href in re.findall(r"\]\(([^)]+)\)", doc.read_text(encoding="utf-8")):
        path = unquote(href.split("#")[0])
        if path and not re.match(r"[a-z]+:", path):
            target = (doc.parent / path).resolve()
            check(root in target.parents and target.exists(), f"{doc.name} : {path}")
if errors:
    raise SystemExit("\n".join(errors))
print(f"{len(versions)} versions, {len(ids)} lots, dépendances et chemins locaux contrôlés.")
