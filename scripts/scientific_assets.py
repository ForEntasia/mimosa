"""Build the offline catalogue from pinned, separately attributed vector sources.

Usage: python3 scripts/scientific_assets.py ../mimosa-upstream
The upstream checkout is a build input only. The generated library works offline.
"""
import hashlib
import inspect
import json
import math
from pathlib import Path
import re
import sys
from urllib.parse import quote
from xml.etree import ElementTree as ET

from fontTools.misc.transform import Transform
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path

ROOT = Path(__file__).resolve().parents[1]
UPSTREAM = Path(sys.argv[1]).resolve()
OUTPUT = ROOT / 'data/scientific'
OUTPUT.mkdir(exist_ok=True)
SVG = 'http://www.w3.org/2000/svg'
NUM = r'[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?'
OPS = {'moveTo': 'M', 'lineTo': 'L', 'curveTo': 'C', 'qCurveTo': 'Q', 'closePath': 'Z'}
REVISIONS = {
    'bioicons': ('duerrsimon/bioicons', '30f1dd71314bf99d22668318769e5f91834660ee'),
    'schemdraw': ('cdelker/schemdraw', '761f92d604003f35c6d9fecc70059bafac54ac8e'),
    'tikz-images': ('Expander/tikz-images', 'bc4447d7ee32f72d11ba90b540e1df2fd7f2a9ea'),
    'diagrams': ('janosh/diagrams', 'df46c8b7174265fb6b626ca6696d177d3e0c533a'),
    'tikz-chemlab': ('aihua/tikz-chemlab', '38b5d4467880247df4c50fddbefeb61d4004bfad'),
}
LICENSES = {
    'CC0-1.0': 'https://creativecommons.org/publicdomain/zero/1.0/',
    'CC-BY-3.0': 'https://creativecommons.org/licenses/by/3.0/',
    'CC-BY-4.0': 'https://creativecommons.org/licenses/by/4.0/',
    'MIT': 'https://opensource.org/license/mit',
    'LPPL-1.3c': 'https://www.latex-project.org/lppl/lppl-1-3c/',
    'PD-self': 'https://commons.wikimedia.org/wiki/Template:PD-self',
}

# Keys shared with the existing objects. Only calibrated items replace their canvas symbol.
SERVIER = [
    ('chemBeaker', 'beaker-empty', 'beaker glass cup', 'top', 'beaker'),
    ('chemErlen', 'erlenmeyer-glass', 'erlenmeyer conical flask', 'top', 'flask'),
    ('chemCylinder', 'measuringcylinder-empty', 'graduated cylinder measuring cylinder', 'top', 'glassware'),
    ('chemTube', 'testtube-glass', 'test tube', 'top', 'glassware'),
    ('chemBurette', 'burette-glass', 'burette titration', 'bottom', 'titration'),
    ('chemFunnel', 'funnel-glass', 'filter funnel glass funnel', 'vertical', 'filtration'),
    ('chemBuchner', 'buechnerfunnel', 'buchner funnel', 'vertical', 'filtration'),
    ('chemKitasato', 'vacuum-flask', 'kitasato vacuum flask sidearm', 'palette', 'filtration'),
    ('chemSep', 'separating-funnel', 'separatory funnel separation funnel', 'vertical', 'extraction'),
    ('chemCondenser', 'condenser-straigh', 'liebig straight condenser', 'palette', 'distillation'),
    ('chemReflux', 'condenser-bubble', 'allihn bulb condenser reflux', 'palette', 'distillation'),
    ('chemCoil', 'condensers-spiral', 'graham coil condenser', 'palette', 'distillation'),
    ('chemVolPipette', 'pipette-glass', 'volumetric pipette', 'palette', 'titration'),
    ('chemPasteur', 'pipette-bulb', 'pasteur pipette dropper', 'palette', 'titration'),
    ('chemMicropipette', 'micropipette', 'micropipette', 'palette', 'titration'),
    ('chemMortar', 'mortar', 'mortar pestle', 'drawing', 'tools'),
]
BIO = [
    ('chemRound', 'cc-0/Chemistry/OpenClipart/round-bottomed-flask-1-250ml.svg', 'round bottom flask single neck', 'vertical', 'flask'),
    ('chemTwoNeck', 'cc-0/Chemistry/OpenClipart/round-bottomed-flask-2-250ml.svg', 'two neck round bottom flask', 'palette', 'flask'),
    ('chemAmber', 'cc-0/Chemistry/OpenClipart/bottle-brown-protected.svg', 'amber bottle reagent bottle', 'drawing', 'glassware'),
    ('chemTubeRack', 'cc-by-4.0/Lab_apparatus/DBCLS/tube-rack.svg', 'test tube rack', 'drawing', 'glassware'),
    ('chemMicrotube', 'cc-by-4.0/Lab_apparatus/DBCLS/microtube-closed.svg', 'microcentrifuge tube eppendorf', 'palette', 'glassware'),
    ('chemPetri', 'cc-by-3.0/Microbiology/Servier/petri-dish-blue.svg', 'petri dish', 'drawing', 'glassware'),
    ('chemBurner', 'cc-by-3.0/Microbiology/Servier/bunsen-burner.svg', 'bunsen burner', 'palette', 'heating'),
    ('chemLabJack', 'cc-0/Lab_apparatus/OpenClipart/laboratory-scissor-jack.svg', 'scissor lab jack', 'top', 'tools'),
    ('chemWaterbath', 'cc-0/Lab_apparatus/KeHan/water_bath.svg', 'thermostatic water bath', 'palette', 'heating'),
    ('chemVortex', 'cc-0/Lab_apparatus/KeHan/vortex_mixer.svg', 'vortex mixer', 'palette', 'instrument'),
    ('chemIncubator', 'cc-0/Lab_apparatus/KeHan/incubator.svg', 'incubator', 'palette', 'instrument'),
    ('chemCentrifuge', 'cc-by-4.0/Lab_apparatus/DBCLS/Low_speed_centrifuge.svg', 'bench centrifuge', 'palette', 'instrument'),
    ('chemRapidCentrifuge', 'cc-by-4.0/Microbiology/Andi-Wilson/Centrifuge.svg', 'microcentrifuge', 'palette', 'instrument'),
    ('chemAutoclave', 'cc-by-4.0/Lab_apparatus/DBCLS/autoclave.svg', 'autoclave sterilizer', 'palette', 'instrument'),
    ('chemPhMeter', 'cc-by-4.0/Lab_apparatus/DBCLS/ph-meter.svg', 'ph meter acidity probe', 'palette', 'measurement'),
    ('chemUvVis', 'cc-by-3.0/Lab_apparatus/Servier/spectrophotometer.svg', 'uv visible spectrophotometer', 'palette', 'measurement'),
    ('chemMicroscope', 'cc-by-3.0/Lab_apparatus/Servier/microscope.svg', 'light microscope', 'palette', 'instrument'),
    ('chemReagent', 'cc-by-4.0/Chemistry/DBCLS/Reagent_bottle.svg', 'reagent bottle', 'top', 'glassware'),
    ('chemSpatula', 'cc-0/Lab_apparatus/OpenClipart/spatula-side.svg', 'lab spatula', 'drawing', 'tools'),
    ('chemClamp', 'cc-0/Lab_apparatus/OpenClipart/clamp-2d-open.svg', 'laboratory clamp holder bosshead', 'palette', 'tools'),
    ('chemStirrer', 'cc-by-3.0/Lab_apparatus/Servier/magnet-stirringplate.svg', 'magnetic stirrer hotplate', 'palette', 'heating'),
    ('chemBalance', 'cc-by-3.0/Lab_apparatus/Servier/scale.svg', 'balance scale weighing', 'palette', 'measurement'),
    ('chemGelTank', 'cc-by-3.0/Lab_apparatus/Servier/electrophoresis-chamber.svg', 'gel electrophoresis chamber', 'palette', 'instrument'),
    ('chemFTIR', 'cc-0/Lab_apparatus/Sasha_Sundstrom/FTIR-spectrometer.svg', 'ftir infrared spectrometer', 'palette', 'instrument'),
    ('chemNmr', 'cc-0/Lab_apparatus/Sasha_Sundstrom/NMR-spectrometer-2.svg', 'nmr nuclear magnetic resonance spectrometer', 'palette', 'instrument'),
    ('chemGC', 'cc-0/Lab_apparatus/Sasha_Sundstrom/gas-chromatograph-GC.svg', 'gas chromatograph gc', 'palette', 'instrument'),
    ('chemMs', 'cc-0/Lab_apparatus/Sasha_Sundstrom/mass-spectrometer-MS.svg', 'mass spectrometer ms', 'palette', 'instrument'),
    ('chemBomb', 'cc-0/Lab_apparatus/Luis-Vollmers/bomb-caloriemeter.svg', 'bomb calorimeter', 'palette', 'instrument'),
    ('chemPlate', 'cc-0/Lab_apparatus/Xi-Chen/96well_pcr_plate_sky.svg', '96 well plate microplate', 'drawing', 'glassware'),
    ('chemSyringe', 'cc-0/Lab_apparatus/Derek-Croote/simple-syringe-cartoon.svg', 'syringe plunger', 'palette', 'tools'),
    ('utube', 'cc-0/Chemistry/OpenClipart/u-tube.svg', 'u tube manometer', 'palette', 'fluids'),
]
CIRCUITS = [
    ('resistor','ResistorIEC','resistor IEC rectangular resistance','axial','passive'),
    ('variable','ResistorVarIEC','variable resistor rheostat','axial','passive'),
    ('pot','PotentiometerIEC','potentiometer wiper','palette','passive'),
    ('capacitor','Capacitor','capacitor capacitance','axial','passive'),
    ('polarcap','Capacitor2','polarized electrolytic capacitor','palette','passive'),
    ('inductor','Inductor','inductor coil inductance','axial','passive'),
    ('battery','BatteryCell','cell battery direct current','axial','source'),
    ('cellpack','Battery','battery pack','axial','source'),
    ('dc','SourceV','dc voltage source','axial','source'),
    ('ac','SourceSin','ac sinusoidal voltage source','axial','source'),
    ('current','SourceI','current source','palette','source'),
    ('bulb','Lamp','lamp light bulb','axial','passive'),
    ('fuse','FuseIEC','fuse IEC','axial','protection'),
    ('open','Switch','open switch','axial','switch'),
    ('switcher','SwitchSpdt','changeover SPDT switch','palette','switch'),
    ('diode','Diode','diode rectifier','axial','semiconductor'),
    ('led','LED','led light emitting diode','axial','semiconductor'),
    ('zener','Zener','zener diode','axial','semiconductor'),
    ('photo','Photodiode','photodiode photo sensor','axial','semiconductor'),
    ('ammeter','MeterA','ammeter current meter','palette','measurement'),
    ('voltmeter','MeterV','voltmeter voltage meter','palette','measurement'),
    ('ohmmeter','MeterOhm','ohmmeter resistance meter','palette','measurement'),
    ('motor','Motor','electric motor','palette','source'),
    ('earth','Ground','electrical ground earth','palette','source'),
    ('opampTriangle','Opamp','operational amplifier op amp triangle','palette','amplifier'),
    ('thermalres','ResistorIEC','thermal resistance','axial','thermal'),
]

def numeric(value):
    match = re.fullmatch(r'(' + NUM + r')(?:px|pt)?', str(value).strip())
    if not match:
        raise ValueError(f'Unsupported length: {value}')
    return float(match[1])


def matrix(raw):
    result = Transform()
    for name, args in re.findall(r'([a-zA-Z]+)\s*\(([^)]*)\)', raw):
        a = list(map(float, re.findall(NUM, args)))
        if name == 'matrix':
            t = Transform(*a)
        elif name == 'translate':
            t = Transform().translate(a[0], a[1] if len(a) > 1 else 0)
        elif name == 'scale':
            t = Transform().scale(*a)
        elif name == 'rotate':
            x, y = a[1:] if len(a) == 3 else (0, 0)
            t = Transform().translate(x, y).rotate(math.radians(a[0])).translate(-x, -y)
        elif name in {'skewX', 'skewY'}:
            theta = math.radians(a[0])
            t = Transform().skew(theta if name == 'skewX' else 0, theta if name == 'skewY' else 0)
        else:
            raise ValueError(f'Unsupported transform {name}')
        result = result.transform(t)
    return result


def outline(kind, e):
    def n(key, default='0'):
        return numeric(e.get(key, default))
    if kind == 'path':
        return e.get('d', '')
    if kind == 'line':
        return f'M {n("x1")} {n("y1")} L {n("x2")} {n("y2")}'
    if kind in {'polygon', 'polyline'}:
        data = re.findall(NUM, e.get('points', ''))
        return 'M ' + ' L '.join(' '.join(data[i:i+2]) for i in range(0, len(data), 2)) + (' Z' if kind == 'polygon' else '')
    if kind in {'ellipse', 'circle'}:
        x, y = n('cx'), n('cy')
        a, b = (n('r'), n('r')) if kind == 'circle' else (n('rx'), n('ry'))
        return f'M {x-a} {y} A {a} {b} 0 1 1 {x+a} {y} A {a} {b} 0 1 1 {x-a} {y} Z'
    x, y, w, h = n('x'), n('y'), n('width'), n('height')
    radius = min(n('rx', e.get('ry', '0')), w/2, h/2)
    if radius:
        r = radius
        return (f'M {x+r} {y} H {x+w-r} Q {x+w} {y} {x+w} {y+r} V {y+h-r} '
                f'Q {x+w} {y+h} {x+w-r} {y+h} H {x+r} Q {x} {y+h} {x} {y+h-r} V {y+r} Q {x} {y} {x+r} {y} Z')
    return f'M {x} {y} H {x+w} V {y+h} H {x} Z'


def paint(value, default):
    value = value.strip().lower()
    aliases = {'none':'none','transparent':'none','white':'#ffffff','black':'#000000','currentcolor':default}
    if value in aliases:
        return aliases[value]
    if re.fullmatch(r'#[\da-f]{3}', value):
        return '#' + ''.join(c*2 for c in value[1:])
    if re.fullmatch(r'#[\da-f]{6}', value):
        return value
    if value.startswith('rgb('):
        channels = re.findall(NUM + '%?', value)
        if len(channels) == 3:
            return '#' + ''.join(f'{max(0,min(255,round(float(x[:-1])*2.55 if x.endswith("%") else float(x)))):02x}' for x in channels)
    return default


def svg_paths(raw):
    root = ET.fromstring(raw)
    parts = []
    fields = {'fill','stroke','stroke-width','fill-opacity','stroke-opacity','fill-rule','display','visibility','opacity'}
    primitives = {'path','line','polygon','polyline','rect','circle','ellipse'}
    css = [rule for e in root.iter() if e.tag.rsplit('}',1)[-1]=='style'
           for rule in re.findall(r'\.([\w-]+)\s*\{([^{}]*)\}',e.text or '')]

    def declarations(text):
        return {k.strip():v.strip() for k,_,v in
                (item.partition(':') for item in text.split(';')) if k.strip() in fields}

    def visit(e, parent, inherited, ancestor_opacity):
        kind = e.tag.rsplit('}', 1)[-1]
        if kind not in primitives | {'svg','g','a','switch'}:
            return  # Keep geometry only. Never copy scripts, remote references, fonts or embedded images.
        attrs = {k:v for k,v in e.attrib.items() if k in fields}
        classes=e.get('class','').split()
        for selector,rule in css:
            if selector in classes:
                attrs.update(declarations(rule))
        attrs.update(declarations(e.get('style', '')))
        opacity = ancestor_opacity * float(attrs.pop('opacity', 1))
        theme = {**inherited, **attrs}
        if theme.get('display') == 'none' or theme.get('visibility') == 'hidden' or opacity <= 0:
            return
        transform = parent.transform(matrix(e.get('transform', '')))
        if kind not in primitives:
            for child in e:
                visit(child, transform, theme, opacity)
            return
        stroke = paint(theme.get('stroke', 'none'), '#253849')
        fill = paint(theme.get('fill', 'black' if kind != 'line' else 'none'), '#c2dfe5')
        if stroke == fill == 'none':
            return
        rec, bounds = RecordingPen(), BoundsPen(None)
        parse_path(outline(kind, e), TransformPen(rec, transform))
        rec.replay(bounds)
        if not bounds.bounds:
            return
        width = numeric(theme.get('stroke-width', '1')) * math.sqrt(abs(transform.xx*transform.yy-transform.xy*transform.yx))
        trace = [[OPS[verb], *(v for point in pts for v in point)] for verb, pts in rec.value if verb in OPS]
        parts.append((trace, stroke, fill, width, opacity * float(theme.get('fill-opacity', 1)),
                      opacity * float(theme.get('stroke-opacity', 1)), theme.get('fill-rule','nonzero'), bounds.bounds))
    visit(root, Transform(), {}, 1)
    if not parts:
        raise ValueError('No vector geometry')
    return parts


def adapted_geometry(parts, fit, anchors=None):
    a, b, c, d = (f(p[-1][i] for p in parts) for i, f in enumerate((min, min, max, max)))
    sx = sy = min(66/max(c-a,.001), 67/max(d-b,.001))
    tx, ty = -(a+c)*sx/2, -(b+d)*sy/2
    if fit == 'axial':
        x0, y0, x1 = anchors
        sx = sy = 72/(x1-x0)
        tx, ty = -36-x0*sx, -y0*sy
    if fit in {'top','bottom','vertical'}:
        sy = min(sx, 72/max(d-b,.001)) if fit != 'vertical' else 72/max(d-b,.001)
        ty = (36-d*sy) if fit == 'bottom' else (-36-b*sy)
    def point(v, i):
        return round(v * (sy if i%2 else sx) + (ty if i%2 else tx), 3)
    result = [
        ([[verb, *(point(v,i) for i,v in enumerate(coords))] for verb,*coords in trace], stroke, fill,
         round(min(2.2,max(.65,width*math.sqrt(sx*sy))),3), round(opacity,3), round(stroke_opacity,3),
         'evenodd' if rule == 'evenodd' else 'nonzero')
        for trace,stroke,fill,width,opacity,stroke_opacity,rule,_ in parts
    ]
    return result, [round(max(abs(a*sx+tx),abs(c*sx+tx)),3),round(max(abs(b*sy+ty),abs(d*sy+ty)),3)]


def upstream_page(project, path):
    repo, revision = REVISIONS[project]
    return f'https://github.com/{repo}/blob/{revision}/{quote(path)}'


assets, shapes = {}, {}


def register(keys, raw, *, author, license_id, page, words, group, discipline, fit, anchors=None,
             source_revision=None, source=''):
    paths, extent = adapted_geometry(svg_paths(raw), fit, anchors)
    key = keys[0]
    asset = {
        'id': key, 'symbols': keys, 'discipline': discipline, 'category': group, 'english': words,
        'author': author, 'license': license_id, 'licenseUrl': LICENSES[license_id], 'page': page,
        'provider': source, 'revision': source_revision, 'sourceSha256': hashlib.sha256(raw).hexdigest(),
        'usage': 'palette' if fit == 'palette' else 'object',
        'changes': 'Isolation vectorielle, normalisation de la géométrie et des traits, et association aux ancres Mimosa.',
        'file': f'{key}.svg',
    }
    ET.register_namespace('', SVG)
    svg = ET.Element(f'{{{SVG}}}svg', {'viewBox': '-43 -43 86 86'})
    ET.SubElement(svg, f'{{{SVG}}}title').text = words
    ET.SubElement(svg, f'{{{SVG}}}desc').text = ' · '.join([author,license_id,LICENSES[license_id],page,asset['changes']])
    for commands,stroke,fill,width,opacity,stroke_opacity,rule in paths:
        ET.SubElement(svg, f'{{{SVG}}}path', {
            'd': ' '.join(' '.join(map(str, command)) for command in commands),
            'stroke': stroke, 'fill': fill, 'stroke-width':str(width),
            'fill-opacity':str(opacity), 'stroke-opacity':str(stroke_opacity), 'fill-rule':rule,
            'stroke-linecap':'round','stroke-linejoin':'round',
        })
    ET.ElementTree(svg).write(OUTPUT / asset['file'], encoding='unicode', xml_declaration=True)
    assets[key] = asset
    shapes[key] = {'paths':paths, 'extent':extent}


def import_bioicons():
    root = UPSTREAM / 'bioicons' / 'static/icons'
    authors = json.loads((root / 'authors.json').read_text())
    source_licenses = {'cc-0':'CC0-1.0','cc-by-3.0':'CC-BY-3.0','cc-by-4.0':'CC-BY-4.0'}
    alias = {'chemBeaker':'beaker','chemBurette':'burette'}
    servier = [(key,f'cc-by-3.0/Chemistry/Servier/{file}.svg',words,fit,group)
               for key,file,words,fit,group in SERVIER]
    for key, file, words, fit, group in servier+BIO:
        license_dir, _, person, _ = file.split('/')
        credit = authors.get(person, {})
        author = credit.get('name', person) if isinstance(credit,dict) else person
        path = 'static/icons/'+file
        register([key]+([alias[key]] if key in alias else []), (root/file).read_bytes(),
                 author=author, license_id=source_licenses[license_dir], page=upstream_page('bioicons',path),
                 words=words, group=group, discipline='chemistry' if key.startswith('chem') else 'physics', fit=fit, source='Bioicons',
                 source_revision=REVISIONS['bioicons'][1])
        assets[key]['authorUrl'] = credit if isinstance(credit,str) else credit.get('url')


def import_schemdraw():
    directory = UPSTREAM/'schemdraw'
    sys.path.insert(0,str(directory))
    import schemdraw
    from schemdraw import elements
    for key, cls, words, fit, group in CIRCUITS:
        element_type = getattr(elements, cls)
        drawing = schemdraw.Drawing(canvas='svg', show=False, unit=3, inches_per_unit=.5)
        element = drawing.add(element_type().right() if fit == "axial" else element_type())
        anchors = None
        if fit == 'axial':
            p, q = (element.absanchors[name] for name in ('start','end'))
            assert p.y == q.y and q.x > p.x, cls
            anchors = (p.x*36, -p.y*36, q.x*36)
        path = str(Path(inspect.getsourcefile(element_type)).relative_to(directory))
        register([key], drawing.get_imagedata(), author='Collin J. Delker et contributeurs',
                 license_id='MIT', page=upstream_page('schemdraw',path), words=words, group=group,
                 discipline='physics', fit=fit, anchors=anchors, source='Schemdraw',
                 source_revision=REVISIONS['schemdraw'][1])
    (OUTPUT/'LICENSE-SCHEMDRAW.txt').write_bytes((directory/'LICENSE.txt').read_bytes())



def import_tikz():
    # Selected motion-scheme path, discarding axes, hatches, mass and force.
    file = 'mechanics/spring/spring.svg'
    raw = (UPSTREAM/'tikz-images'/file).read_bytes()
    source = ET.fromstring(raw)
    coil, = [e for e in source if e.tag.endswith('}path') and e.get('d','').startswith('M -56.695063 14.174781 C')]
    isolated = ET.Element('svg')
    isolated.append(coil)
    register(['spring'], ET.tostring(isolated), author='Alexander Voigt', license_id='CC0-1.0',
             page=upstream_page('tikz-images',file), words='coil spring helical spring', group='elastic',
             discipline='physics', fit='palette', source='Scientific TikZ images',
             source_revision=REVISIONS['tikz-images'][1])
    assets['spring']['sourceSha256'] = hashlib.sha256(raw).hexdigest()

    # Convert the literal polyline, ellipse and graduation loop of a single macro.
    file = 'tikz-chemlabObj.tex'
    original = (UPSTREAM/'tikz-chemlab'/file).read_bytes()
    body = original.decode().split(r'\newcommand{\tkzPipetteBody}',1)[1].split(r'\newcommand',1)[0]
    matches = re.findall(r'\(('+NUM+r'),\s*('+NUM+r')\)',body.split('cycle;',1)[0])
    path = 'M ' + ' L '.join(f'{x} {-float(y)}' for x,y in matches) + ' Z'
    rim = re.search(r'ellipse \(('+NUM+r') and ('+NUM+r')\)',body)
    graduations = re.search(r'in \{('+NUM+r'),('+NUM+r'),\.\.\.,('+NUM+r')\}',body)
    assert rim and graduations and len(matches)==6
    start,second,end = map(float,graduations.groups())
    grad = ' '.join(f'M 0 {-y} H .1' for y in (start+i*(second-start) for i in range(round((end-start)/(second-start))+1)))
    isolated = ET.Element('svg')
    for d in (path,grad):
        ET.SubElement(isolated,'path',{'d':d,'fill':'none','stroke':'#253849','stroke-width':'.06'})
    ET.SubElement(isolated,'ellipse',{'cx':'0','cy':'-6','rx':rim[1],'ry':rim[2],'fill':'#ffffff',
                                     'stroke':'#253849','stroke-width':'.04'})
    register(['chemGraduatedPipette'],ET.tostring(isolated),author='Aihua Wang, Denis Girou, Christophe Jorssen, Manuel Luque et Herbert Voß',
             license_id='LPPL-1.3c',page=upstream_page('tikz-chemlab',file),words='graduated pipette measuring pipette',
             group='titration',discipline='chemistry',fit='bottom',source='tikz-chemlab',
             source_revision=REVISIONS['tikz-chemlab'][1])
    assets['chemGraduatedPipette']['sourceSha256']=hashlib.sha256(original).hexdigest()


def import_other_sources():
    original = OUTPUT/'upstream/svgrepo-erlen.svg'
    register(['flask'],original.read_bytes(),author='SVG Repo (publication)',license_id='CC0-1.0',
             page='https://www.svgrepo.com/svg/521650/erlenmeyer-flask',words='erlenmeyer conical flask',
             group='laboratory',discipline='physics',fit='palette',source='SVG Repo')
    directory = UPSTREAM/'diagrams'
    file = 'assets/mosfet/mosfet.svg'
    register(['mos'], (directory/file).read_bytes(), author='Janosh Riebesell', license_id='MIT',
             page=upstream_page('diagrams',file), words='mosfet field effect transistor cross section',
             group='semiconductor',discipline='physics',fit='palette',source='janosh/diagrams',
             source_revision=REVISIONS['diagrams'][1])
    (OUTPUT/'LICENSE-DIAGRAMS.txt').write_bytes((directory/'license').read_bytes())

    raw = re.search(r'export const atwoodPulley=(\[.*\]);', (ROOT/'dist/mechanics.js').read_text())[1]
    pulley = ET.Element('svg')
    for commands, fill in zip(json.loads(raw),('#dbe8e9','#edf3f4','#26384d'),strict=True):
        ET.SubElement(pulley,'path',{'d':' '.join(' '.join(map(str,c)) for c in commands),
                                     'stroke':'#26384d','fill':fill,'stroke-width':'1.4'})
    register(['pulley'],ET.tostring(pulley),author='Carultch',license_id='PD-self',
             page='https://commons.wikimedia.org/wiki/File:Atwood.svg',words='pulley sheave atwood',
             group='transmission',discipline='physics',fit='palette',source='Wikimedia Commons')
    assets['pulley']['sourceSha256']=hashlib.sha256((ROOT/'data/mechanics/Atwood.svg').read_bytes()).hexdigest()


def optics_records():
    directory = ROOT/'data/optics/photonics'
    index = json.loads((directory/'index.json').read_text())
    for name,file in index['files'].items():
        yield {
            'id':name, 'symbols':[key for key, target in index['symbols'].items() if target==name],
            'discipline':'physics','category':'optics','english':re.sub(r'^(fs|f)-','',name).replace('-',' '),
            'author':'Photonics Component Library Contributors','license':'CC-BY-4.0','licenseUrl':LICENSES['CC-BY-4.0'],
            'page':f'https://github.com/itgall/photonics-component-library/blob/{index["revision"]}/{quote(file)}',
            'provider':'Photonics Component Library','revision':index['revision'],
            'sourceSha256':hashlib.sha256((directory/Path(file).name).read_bytes()).hexdigest(),
            'usage':'optical','changes':'Normalisation du cadrage et retrait des rayons et annotations auxiliaires.',
            'file':'../optics/photonics/'+Path(file).name,
        }

import_bioicons()
import_schemdraw()
import_tikz()
import_other_sources()
for key, item in assets.items():
    print(f'{key}: {len(shapes[key]["paths"])} tracés')

(OUTPUT/'manifest.json').write_text(json.dumps({'version':1,'entries':[*assets.values(), *optics_records()]}, ensure_ascii=False, indent=2)+'\n')
minimal = {key: {k:asset[k] for k in ('symbols','english','author','license','licenseUrl','page','usage','changes','provider')}
           for key,asset in assets.items()}
(ROOT/'dist'/'scientificcatalog.js').write_text(
    '// Generated by scripts/scientific_assets.py\n'
    'const entries='+json.dumps(minimal, ensure_ascii=False, separators=(',',':'))+';\n'
    'const shapes='+json.dumps(shapes, separators=(',',':'))+';\n'
    'export const scientificOpticalKeywords='+json.dumps({key:entry['english'] for entry in optics_records() for key in entry['symbols']},separators=(',',':'))+';\n'
    'export const scientificArt=new Map(Object.entries(entries).flatMap(([id,entry])=>entry.symbols.map(key=>[key,{...entry,...shapes[id]}])));\n')
