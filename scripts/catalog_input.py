"""Convert the vendored original delimited sources to records for build_catalog.mjs."""
import csv
import json
from pathlib import Path

data = Path(__file__).resolve().parents[1] / "data"
sets = {"essential": [], "esol": [], "nci": []}
with (data / "essentiels.tsv").open() as source:
    for label, aliases, smiles in csv.reader(source, delimiter="\t"):
        sets["essential"].append(["", label, aliases, smiles])
with (data / "delaney-processed.csv").open() as source:
    for index, row in enumerate(csv.DictReader(source), 1):
        sets["esol"].append([str(index), row["Compound ID"], "", row["smiles"]])
with (data / "nci-first-5k.smi").open() as source:
    for line in source:
        smiles, identifier = line.split()
        sets["nci"].append([identifier, f"NCI {identifier}", "", smiles])
print(json.dumps(sets, ensure_ascii=False))
