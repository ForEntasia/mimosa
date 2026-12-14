"""Comparer deux répertoires issus de la recette M44-A, sans toucher à la référence."""
import csv
import sys
from pathlib import Path

before,after=map(Path,sys.argv[1:])
out=Path(__file__).parent


def read(folder,name):
    with (folder/(name+'.csv')).open() as f:
        return list(csv.DictReader(f))


def inventory(folder):
    return {(r['Identifiant ou gestionnaire'],mode,r['Raccourci'])
            for r in read(folder,'commandes') for mode in r['Ateliers'].split()}


def key(r):
    return (r['fenêtre'],r['hauteur'],r['atelier'],r['thème'])


original=inventory(before)
new=inventory(after)
print(len(original),'accès de référence,',len(new),'après refonte')
assert not original-new,original-new
with (out/'surfaces.csv').open('w',newline='') as f:
    writer=csv.writer(f,lineterminator='\n')
    writer.writerow(['Moteur','Largeur','Hauteur','Atelier','Thème','Panneaux v43','Panneaux v44',
                     'Utile v43','Utile v44','Gain px²','Largeur SVG v44','Hauteur SVG v44',
                     'Recouvert v44','Débordement X v44'])
    for engine in ['chromium','firefox']:
        a,b=[{key(r):r for r in read(folder,engine)} for folder in (before,after)]
        assert len(a)==88 and a.keys()==b.keys()
        gains=[]
        for k,r in a.items():
            s=b[k]
            gain=float(s['utile'])-float(r['utile'])
            if int(k[0])>=1366:
                assert r['panneaux']==s['panneaux'] and gain>=0,(k,r,s)
                gains.append(100*gain/float(r['utile']))
            assert float(s['utile'])>0 and not int(s['débordementX']),(k,s)
            writer.writerow([engine,*k,r['panneaux'],s['panneaux'],r['utile'],s['utile'],
                             round(gain,2),s['largeur'],s['hauteurSVG'],s['recouvert'],s['débordementX']])
        print(engine,'gain sur les grands écrans (%)',min(gains),max(gains))
