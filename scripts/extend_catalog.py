"""Generate named PubChem candidates from chemicals 1.5.2 using RDKit 2026.09.3."""
from pathlib import Path
from importlib.util import find_spec
from hashlib import sha256
import json
from rdkit import Chem, RDLogger
from rdkit.Chem.rdMolDescriptors import CalcMolFormula

root = Path(__file__).resolve().parents[1]
folder = Path(find_spec('chemicals').origin).parent / 'Identifiers'
RDLogger.DisableLog('rdApp.*')
old = json.loads((root / 'dist/reference.js').read_text().split(' = ',1)[1].strip().rstrip(';'))
seen = set()
for source in ['essential','esol','nci']:
    for row in old[source]:
        mol = Chem.MolFromSmiles(row[3])
        if mol:
            seen.add(Chem.MolToSmiles(mol, isomericSmiles=False))

candidates = []
for part, digest in [('small','21fc5441ba4e159ec3b3993459d7cd0c6d375a1565c7304cc55580e8999ba42e'),
                     ('large','3b9aac5ae8d270bafc9e72a6af5441ce580f0ce444d1dee48dc37e47474b91fc')]:
    path = folder / f'chemical identifiers pubchem {part}.tsv'
    if sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f'Unexpected source: {path}')
    for line in path.read_text().splitlines():
        fields = line.split('\t')
        cid, cas, formula, _, smiles, _, _, systematic, name = fields[:9]
        name = name.strip() or systematic.strip()
        if not cid.isdecimal() or int(cid)<1 or not name or len(name)>110 or '.' in smiles:
            continue
        if not any(c.isalpha() for c in name) or '<' in name or '>' in name:
            continue
        # Prefer common names, then short names and entries with many synonyms.
        rank = (part!='small', name==systematic, -min(len(fields),60),len(name),int(cid))
        candidates.append((rank,cid,cas,name,formula,smiles))

ids = set()
for _,cid,cas,name,formula,smiles in sorted(candidates):
    if cid in ids:
        continue
    mol = Chem.MolFromSmiles(smiles)
    if not mol or mol.GetNumAtoms()>100 or Chem.GetFormalCharge(mol) or any(
        a.GetIsotope() or a.GetNumRadicalElectrons() for a in mol.GetAtoms()):
        continue
    canonical = Chem.MolToSmiles(mol,isomericSmiles=False)
    if canonical in seen or CalcMolFormula(mol)!=formula:
        continue
    ids.add(cid)
    seen.add(canonical)
    print(json.dumps([cid,name,formula,canonical,cas],ensure_ascii=False))
