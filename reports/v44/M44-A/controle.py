"""Contrôle des preuves M44-A depuis la racine, sans navigateur."""
import csv
import re
from pathlib import Path
from PIL import Image

root=Path(__file__).parent
rows=list(csv.reader((root/'commandes.csv').open()))[1:]
assert all(len(row)==7 and row[0] and row[1] for row in rows)
ids=set(re.findall(r'<(?:button|select|input|textarea)\b[^>]*?\bid="([^"]+)"',Path('dist/index.html').read_text()))
missing=ids-{row[0][1:] for row in rows if row[0].startswith('#')}
assert not missing,missing
print(len(ids),'contrôles HTML identifiés,',len(rows),'entrées, dont',sum(r[5].startswith('Source') for r in rows),'par lecture du code')
for engine in ['chromium','firefox']:
    records=list(csv.DictReader((root/f'{engine}.csv').open()))
    assert len(records)==len({(r['atelier'],r['fenêtre'],r['thème']) for r in records})==88
    assert len({r['atelier'] for r in records})==11
    for r in records:
        w,h=int(r['fenêtre']),int(r['hauteur'])
        assert any(r['atelier'] in cmd[-1].split() for cmd in rows)
        if w>=1366:
            assert Image.open(root/r['capture']).size==(w,h)
            assert int(r['débordementX'])==0 and float(r['utile'])>0
        if w==1366 and r['thème']=='light':
            print(engine,r['atelier'],r['largeur'],r['hauteurSVG'],r['utile'])
    print(engine,'hauteur nulle',[(r['fenêtre'],r['atelier']) for r in records if r['thème']=='light' and not float(r['hauteurSVG'])])
