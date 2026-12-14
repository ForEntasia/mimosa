"""Normalize the pinned library's SVG geometry into Orbital drawing primitives."""
import json
import re
from pathlib import Path
from xml.etree import ElementTree
from fontTools.pens.recordingPen import RecordingPen
from fontTools.svgLib.path import parse_path

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'data/optics/photonics'
index = json.loads((ASSETS / 'index.json').read_text())
numbers = r'[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?'
color = re.compile(r'none|#[a-fA-F0-9]{3}(?:[a-fA-F0-9]{3})?')
ops = dict(moveTo='M', lineTo='L', curveTo='C', qCurveTo='Q', closePath='Z')

def outline(kind, e):
    def n(key, default='0'):
        return float(e.get(key, default))
    if kind == 'path':
        return e.get('d', '')
    if kind == 'line':
        return f'M {n("x1")} {n("y1")} L {n("x2")} {n("y2")}'
    if kind in {'polygon', 'polyline'}:
        data = re.findall(numbers,e.get('points',''))
        return ' '.join(('M ' if i == 0 else 'L ')+' '.join(data[i:i+2]) for i in range(0,len(data),2)) + (' Z' if kind == 'polygon' else '')
    if kind in {'ellipse', 'circle'}:
        x,y=n('cx'),n('cy')
        a,b=(n('r'),n('r')) if kind == 'circle' else (n('rx'),n('ry'))
        return f'M {x-a} {y} A {a} {b} 0 1 1 {x+a} {y} A {a} {b} 0 1 1 {x-a} {y} Z'
    x,y,w,h=n('x'),n('y'),n('width'),n('height')
    r=min(n('rx'),w/2,h/2)
    if r:
        return (f'M {x+r} {y} L {x+w-r} {y} Q {x+w} {y} {x+w} {y+r} '
                f'L {x+w} {y+h-r} Q {x+w} {y+h} {x+w-r} {y+h} L {x+r} {y+h} Q {x} {y+h} {x} {y+h-r} '
                f'L {x} {y+r} Q {x} {y} {x+r} {y} Z')
    return f'M {x} {y} L {x+w} {y} L {x+w} {y+h} L {x} {y+h} Z'

def convert(path):
    parts=[]
    for e in ElementTree.parse(ASSETS / Path(path).name).getroot():
        kind=e.tag.rsplit('}',1)[-1]
        if kind in {'defs','text','title','desc','metadata'}:
            continue
        if kind not in {'line','rect','circle','ellipse','path','polygon','polyline'} or 'transform' in e.attrib:
            raise ValueError(f'Unsupported primitive in {path}: {kind}')
        stroke,fill=e.get('stroke','none'),e.get('fill','none' if kind=='line' else '#000')
        if not color.fullmatch(stroke) or not color.fullmatch(fill):
            raise ValueError('Unsupported paint in '+path)
        if kind in {'line','polyline'} and (stroke.lower() in {'#cc0000','#ff0000'} or 'marker-end' in e.attrib):
            continue
        pen=RecordingPen()
        parse_path(outline(kind,e),pen)
        trace=[[ops[verb],*(v for point in pts for v in point)] for verb,pts in pen.value if verb in ops]
        parts.append([trace,stroke,fill,float(e.get('stroke-width','1')),float(e.get('opacity','1'))])
    pts=[p[1:] for trace,*_ in parts for p in trace if len(p)>1]
    xs=[v for p in pts for v in p[::2]]
    ys=[v for p in pts for v in p[1::2]]
    x,y=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2
    w,h=max(xs)-min(xs),max(ys)-min(ys)
    f=min(66/max(w,.01),55/max(h,.01))
    paths=[([[verb,*(round((v-(y if i%2 else x))*f,3) for i,v in enumerate(coords))]
              for verb,*coords in trace],stroke,fill,round(max(.6,width*f),3),opacity)
           for trace,stroke,fill,width,opacity in parts]
    return {'size':[round(w*f,3),round(h*f,3)],'parts':paths,'path':path}

art={name:convert(path) for name,path in index['files'].items()}
out='// Generated from Photonics Component Library SVGs. See scripts/optical_catalog.py.\n'
for key,value in dict(photonicsRevision=index['revision'],photonicsKeys=index['symbols'],photonicsArt=art).items():
    out+='export const '+key+'='+json.dumps(value,separators=(',',':'))+';\n'
(ROOT/'dist'/'opticcatalog.js').write_text(out)
