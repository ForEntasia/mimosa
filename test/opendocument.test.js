import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fromSmiles} from '../dist/formats.js';
import {bondAppearance,item,validateDoc} from '../dist/model.js';
import {parseLanePlate} from '../dist/chromatography.js';
import {chemistryTemplates,instantiateMount,mountTemplates} from '../dist/mounts.js';
import {mountSvgExport} from '../dist/mountview.js';
import {explainedMountTemplates,isElectricTemplate} from '../dist/mountlibrary.js';
import {exportMountTikz} from '../dist/tikz.js';
import {exportOpenDocument,importOpenDocument} from '../dist/opendocument.js';

class Element {
  constructor(localName) { this.localName=localName;this.children=[];this.attributes={};this.textContent=''; }
  setAttribute(name,value) { this.attributes[name]=String(value); }
  getAttribute(name) { return this.attributes[name]??null; }
  append(...nodes) { this.children.push(...nodes); }
  prepend(...nodes) { this.children.unshift(...nodes); }
  replaceChildren(...nodes) { this.children=nodes; }
}
const escape=value=>String(value).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
globalThis.document={createElementNS:(_,tag)=>new Element(tag),createDocumentFragment:()=>new Element('#fragment')};
globalThis.XMLSerializer=class {
  serializeToString(node) {
    if(node.localName==='#fragment') return node.children.map(child=>this.serializeToString(child)).join('');
    const attrs=Object.entries(node.attributes).map(([k,v])=>` ${k}="${escape(v)}"`).join('');
    return `<${node.localName}${node.localName==='svg'&&!node.attributes.xmlns?' xmlns="http://www.w3.org/2000/svg"':''}${attrs}>${escape(node.textContent)}${node.children.map(child=>this.serializeToString(child)).join('')}</${node.localName}>`;
  }
};

test('editable Draw and Writer packages contain native shapes and a real embedded subdocument',async()=>{
  const directory=process.env.ORBITAL_ODF_TEST_OUTPUT??mkdtempSync(join(tmpdir(),'orbital-odf-'));
  try {
    const doc=fromSmiles('CC(=O)O');
    doc.title='Mécanisme & schéma';
    doc.atoms[0].displayLabel='Cα';
    doc.items.push(item('shape',54,85,{style:'rectangle',rotation:32,x2:98,y2:108}));

    doc.items.push(item('text',20,100,{text:'Produit attendu\nMilieu aqueux',font:'Georgia',textSize:18,italic:true,underline:true}));
    doc.bonds[0].appearance=bondAppearance({width:2.2,spacing:6,wedge:7,hatches:9,opacity:.6,side:'left',stroke:'dash'});
    doc.items.push(item('shape',-12,80,{style:'arc',pathArrow:'filled',x2:92,y2:80,points:[[-12,80],[40,36],[92,80]]}));
    doc.items.push(item('arrow',-10,32,{style:'curved',x2:130,y2:35,curve:.55,text:'Réactif → produit'}));
    doc.items.push(item('shape',-35,65,{style:'callout',x2:95,y2:115,text:'Éditable',fill:'#ffffff'}));
    const plate=parseLanePlate({width:75,height:100,start:84,end:12,lanes:'Référence',
      marks:'1;0,58;5;4;0,8;#8045a1'},'tlc');
    doc.items.push(item('shape',170,10,{x2:280,y2:160,style:'laneplate',plate}));
    let count=0;
    const mount=instantiateMount(mountTemplates[1],()=>`mount${++count}`);
    doc.items.push(item('shape',10,190,{x2:350,y2:480,style:'physics',mount}));
    const reflux=instantiateMount(chemistryTemplates.find(t=>t.name==='Chauffage à reflux'),()=>'chem'+(++count),'chemistry');
    doc.items.push(item('shape',370,190,{x2:690,y2:550,style:'physics',mount:reflux}));
    writeFileSync(join(directory,'reflux.svg'),new XMLSerializer().serializeToString(mountSvgExport(reflux)));
    const lab=instantiateMount(explainedMountTemplates('chemistry').find(t=>t.name==='Ballon bicol et deux embouts'),()=>'neck'+(++count),'chemistry');
    const inverse=instantiateMount(explainedMountTemplates('physics').find(t=>t.name==='ALI · inverseur'),()=>'ali'+(++count));
    writeFileSync(join(directory,'ballon.svg'),new XMLSerializer().serializeToString(mountSvgExport(lab)));
    if(process.env.ORBITAL_ODF_TEST_OUTPUT) {
      const inventory=explainedMountTemplates('chemistry').map((template,i)=>{
        const example=instantiateMount(template,()=>'plate'+(++count),'chemistry');
        const name='chimie-'+String(i+1).padStart(2,'0')+'.svg';
        writeFileSync(join(directory,name),new XMLSerializer().serializeToString(mountSvgExport(example)));
        return {name,title:template.name};
      });
      writeFileSync(join(directory,'chimie.json'),JSON.stringify(inventory));
      const electrical=explainedMountTemplates('physics').filter(isElectricTemplate).map((template,i)=>{
        const example=instantiateMount(template,()=>'circuit'+(++count));
        const name='electricite-'+String(i+1).padStart(2,'0')+'.svg';
        writeFileSync(join(directory,name),new XMLSerializer().serializeToString(mountSvgExport(example,{mono:true})));
        return {name,title:template.name,category:template.category,purpose:template.purpose,law:template.law};
      });
      writeFileSync(join(directory,'electricite.json'),JSON.stringify(electrical));
    }
    writeFileSync(join(directory,'ali.svg'),new XMLSerializer().serializeToString(mountSvgExport(inverse)));
    for(const [name,title] of [['optique','Lentille convergente : trois rayons principaux'],['mecanique','Masse–ressort–amortisseur']]) {
      const model=instantiateMount(explainedMountTemplates('physics').find(t=>t.name===title),()=>name+(++count));
      writeFileSync(join(directory,name+'.svg'),new XMLSerializer().serializeToString(mountSvgExport(model)));
    }
    lab.nodes.find(n=>n.key==='chemTwoNeck').callouts=[
      {x:11,y:3,text:'Ballon 1^{2}',side:'right'},{x:-6,y:12,text:'Contenu H_{2}O',side:'left'}
    ];
    doc.items.push(item('shape',730,190,{x2:910,y2:550,style:'physics',mount:lab}));
    const powered=instantiateMount(explainedMountTemplates('physics').find(t=>t.name==='ALI · inverseur avec rails ±15 V'),()=>'supply'+(++count));
    powered.numbered=true;
    doc.items.push(item('shape',10,610,{x2:740,y2:900,style:'physics',mount:powered}));

    doc.items.push(item('text',40,940,{text:'F_{A/B} = 10^{-3} N · θ_0'}));
    const exportSvg=new XMLSerializer().serializeToString(mountSvgExport(mount));
    const svgPath=join(directory,'montage.svg');
    writeFileSync(svgPath,exportSvg);
    const parsed=spawnSync('python3',['-c',`import sys
import xml.etree.ElementTree as ET
root=ET.parse(sys.argv[1]).getroot()
assert root.tag=='{http://www.w3.org/2000/svg}svg'
assert root.findall('.//{http://www.w3.org/2000/svg}polyline')
assert 'u(t)' in ''.join(root.itertext())
assert all('data-mount-port' not in node.attrib for node in root.iter())
`,svgPath],{encoding:'utf8'});
    assert.equal(parsed.status,0,parsed.stderr);
    for(const format of ['odg','odt']) {
      const file=join(directory,'schema.'+format);
      const blob=exportOpenDocument(doc,format,{representation:'topological',autoPairs:true});
      writeFileSync(file,Buffer.from(await blob.arrayBuffer()));
      const result=spawnSync('python3',['-c',`
import sys
import zipfile
import xml.etree.ElementTree as ET
with zipfile.ZipFile(sys.argv[1]) as z:
    assert z.testzip() is None
    assert z.infolist()[0].filename == 'mimetype' and z.infolist()[0].compress_type == 0
    assert 'application/vnd.oasis.opendocument.' in z.read('mimetype').decode()
    assert '<manifest:file-entry manifest:full-path="Orbital/document.orbital" manifest:media-type="application/json"' in z.read('META-INF/manifest.xml').decode()
    for name in z.namelist():
        if name.endswith(('.xml','.svg')):
            ET.fromstring(z.read(name))
    embedded = sys.argv[2] == 'odt'
    drawing = z.read('Object 1/content.xml' if embedded else 'content.xml').decode()
    assert '<draw:line' in drawing and '<draw:ellipse' in drawing
    assert '<draw:path' in drawing and ' C ' in drawing and '<draw:text-box>' in drawing
    assert 'draw:opacity="80%"' in drawing and 'Référence' in drawing
    assert 'u(t)' in drawing and '<draw:polyline' in drawing
    assert 'Réfrigérant' in drawing and 'Sortie d' in drawing and 'Bouchon rodé' in drawing
    assert 'Ballon 1²' in drawing and 'Contenu H₂O' in drawing and '>N1<' in drawing
    assert '>A/B<' in drawing and '10⁻³ N · θ₀' in drawing and 'F_{A/B}' not in drawing
    assert '10 kΩ' in drawing and '47 kΩ' in drawing and '15 V' in drawing and '∞' in drawing
    assert any('Pictures/rotation-' in name for name in z.namelist())
    assert 'Cα' in drawing and 'Produit attendu' in drawing and 'Milieu aqueux' in drawing
    assert 'fo:font-style="italic"' in drawing and 'style:text-underline-style="solid"' in drawing
    assert 'Mécanisme &amp; schéma' in drawing and 'Réactif → produit' in drawing
    if embedded:
        assert '<draw:object xlink:href="./Object 1"' in z.read('content.xml').decode()
        manifest = z.read('META-INF/manifest.xml').decode()
        assert 'manifest:full-path="Object 1/" manifest:media-type="application/vnd.oasis.opendocument.graphics"' in manifest
`,file,format],{encoding:'utf8'});
      assert.equal(result.status,0,result.stderr);
      const restored=await importOpenDocument(new Uint8Array(await blob.arrayBuffer()));
      assert.deepEqual(restored,validateDoc(doc));
    }
  } finally { if(!process.env.ORBITAL_ODF_TEST_OUTPUT) rmSync(directory,{recursive:true,force:true}); }
});

test('OpenDocument import reads deflate and rejects a missing, duplicated or corrupted Orbital entry',async()=>{
  const directory=mkdtempSync(join(tmpdir(),'orbital-odf-import-'));
  try {
    const doc=fromSmiles('C[C@@H](O)Cl');
    const blob=exportOpenDocument(doc,'odt',{representation:'topological'});
    const bytes=new Uint8Array(await blob.arrayBuffer()),file=join(directory,'schema.odt');
    writeFileSync(file,bytes);
    const script=`
import sys
import zipfile
from pathlib import Path
root = Path(sys.argv[1])
name = 'Orbital/document.orbital'
with zipfile.ZipFile(root / 'schema.odt') as source:
    for mode in ('compressed', 'missing', 'duplicate'):
        with zipfile.ZipFile(root / (mode + '.odt'), 'w', compression=zipfile.ZIP_DEFLATED) as target:
            for path in source.namelist():
                if mode != 'missing' or path != name:
                    target.writestr(path, source.read(path))
            if mode == 'duplicate':
                target.writestr(name, source.read(name))
`;
    const result=spawnSync('python3',['-c',script,directory],{encoding:'utf8'});
    assert.equal(result.status,0,result.stderr);
    const read=stem=>readFileSync(join(directory,stem+'.odt'));
    assert.deepEqual(await importOpenDocument(read('compressed')),validateDoc(doc));
    await assert.rejects(importOpenDocument(read('missing')),/Aucun document Mimosa/);
    await assert.rejects(importOpenDocument(read('duplicate')),/endommagée/);
    const marker=Buffer.from('Orbital/document.orbital'),start=Buffer.from(bytes).indexOf(marker)+marker.length;
    bytes[start]^=1;
    await assert.rejects(importOpenDocument(bytes),/endommagée/);
    await assert.rejects(importOpenDocument(bytes.subarray(0,20)),/endommagée/);
  } finally { rmSync(directory,{recursive:true,force:true}); }
});

test('the illustrated SVG keeps chemical glass curves and the print preset removes coloured fills',()=>{
  let id=0;
  const lab=instantiateMount(explainedMountTemplates('chemistry').find(t=>t.name==='Ballon bicol et deux embouts'),
    ()=>'glass'+(++id),'chemistry');
  const xml=new XMLSerializer();
  const color=xml.serializeToString(mountSvgExport(lab));
  const mono=xml.serializeToString(mountSvgExport(lab,{mono:true}));
  assert.match(color,/fill="#e8f7f8"/);
  assert.match(color,/<path[^>]+d="[^"]+ C /);
  assert.doesNotMatch(mono,/#e8f7f8|#b8dfe3|#cce9ed/);
  assert.match(mono,/Ballon bicol/);
  assert.deepEqual(validateDoc({...fromSmiles('C'),items:[item('shape',0,0,{x2:320,y2:160,style:'physics',mount:lab})]}).items[0].mount,lab);
});

test('monochrome electrical SVG distinguishes a named junction from an unrelated crossing',()=>{
  const terminal=(id,key,x,y,turn=0,label='')=>({id,key,x,y,turn,label});
  const data={nodes:[
    terminal('left','terminalIn',0,120),terminal('right','terminalOut',240,120),
    terminal('rise','terminalIn',120,0,1),terminal('fall','terminalOut',120,240,1),
    terminal('junction','junction',120,120,0,'A')
  ],links:[
    {id:'leftWire',a:{id:'left',port:0},b:{id:'junction',port:0},bends:[]},
    {id:'rightWire',a:{id:'junction',port:0},b:{id:'right',port:0},bends:[]},
    {id:'crossing',a:{id:'rise',port:0},b:{id:'fall',port:0},bends:[]}
  ]};
  const source=new XMLSerializer().serializeToString(mountSvgExport(data,{mono:true}));
  assert.match(source,/<ellipse[^>]+fill="#26384d"[^>]+cx="120" cy="120" rx="2.7"/);
  assert.match(source,/points="120,36 120,116.2"/);
  assert.match(source,/points="120,123.8 120,204"/);
});

test('numbered junctions keep their label entirely beside the painted junction',()=>{
  const terminal=(id,key,x,y,turn=0)=>({id,key,x,y,turn,label:''});
  const data={numbered:true,nodes:[
    terminal('left','resistor',0,120),terminal('right','inductor',540,120),
    terminal('top','resistor',120,0,1),terminal('junction','junction',120,120)
  ],links:[
    {id:'leftWire',a:{id:'left',port:1},b:{id:'junction',port:0},bends:[]},
    {id:'rightWire',a:{id:'junction',port:0},b:{id:'right',port:0},bends:[]},
    {id:'branch',a:{id:'top',port:1},b:{id:'junction',port:0},bends:[]}
  ]};
  const source=new XMLSerializer().serializeToString(mountSvgExport(data));
  assert.match(source,/<text x="127" y="109"[^>]+>N1<\/text>/);
  const simpler=new XMLSerializer().serializeToString(mountSvgExport({...data,links:data.links.slice(0,2)}));
  assert.doesNotMatch(simpler,/>N\d+<\/text>/);
  assert.match(source,/<ellipse[^>]+cx="120" cy="120" rx="2.7"/);
});

test('optical vector credits, chart coordinates, notation and editable data survive ODG and ODT export',async()=>{
  const directory=process.env.ORBITAL_OPTICAL_EXPORTS??mkdtempSync(join(tmpdir(),'orbital-optical-exports-'));
  try {
    const doc=fromSmiles('C');
    const template=explainedMountTemplates('physics').find(t=>t.name==='Fabry–Pérot : transmission');
    let count=0;
    const mount=instantiateMount(template,()=>String(++count));
    mount.subject='optics';
    mount.nodes.find(n=>n.key==='beam').callouts=[{x:0,y:0,text:'CO_{2} · x^{2}',side:'left'}];
    doc.items.push(item('shape',100,100,{x2:750,y2:650,style:'physics',mount}));
    const svg=new XMLSerializer().serializeToString(mountSvgExport(mount));
    assert.match(svg,/CC-BY-4\.0/);
    assert.match(svg,/Transmission/);
    assert.match(svg,/CO₂ · x²/);
    assert.doesNotMatch(svg,/mountGridOverlay|<pattern/);
    if(process.env.ORBITAL_OPTICAL_SVG) writeFileSync(process.env.ORBITAL_OPTICAL_SVG,svg);
    for(const format of ['odg','odt']) {
      const file=join(directory,'optique.'+format);
      const bytes=new Uint8Array(await exportOpenDocument(doc,format).arrayBuffer());
      writeFileSync(file,bytes);
      const verify=spawnSync('python3',['-c',`import sys
from zipfile import ZipFile
from xml.etree import ElementTree as E
with ZipFile(sys.argv[1]) as z:
 name='Object 1/content.xml' if sys.argv[1].endswith('odt') else 'content.xml'
 data=z.read(name)
 root=E.fromstring(data)
 assert b'CC-BY-4.0' in data
 assert b'Transmission' in data
 assert 'CO₂ · x²' in data.decode()
 assert len([n for n in root.iter() if n.tag.endswith('polyline')])>=4
 assert len([n for n in root.iter() if n.tag.endswith('path')])>6
 assert 'mountGridOverlay' not in data.decode()
`,file],{encoding:'utf8'});
      assert.equal(verify.status,0,verify.stderr);
      const roundTrip=await importOpenDocument(bytes);
      assert.equal(roundTrip.items[0].mount.nodes.find(n=>n.study).study.key,'airy');
    }
  } finally {if(!process.env.ORBITAL_OPTICAL_EXPORTS) rmSync(directory,{recursive:true,force:true});}
});

test('mechanical drawings export native curves, scientific text and live Orbital connections',async()=>{
  const output=process.env.ORBITAL_MECHANICAL_EXPORTS;
  let count=0;
  const find=name=>instantiateMount(explainedMountTemplates('physics').find(t=>t.name.startsWith(name)),()=>String(++count));
  const rope=find('Atwood ·'),spring=find('Ressort et amortisseur en parallèle');
  rope.links[0].mechanical.label='T_{A/B} · x^{2}';
  const mount={subject:'mechanics',nodes:[...rope.nodes,...spring.nodes.map(n=>({...n,x:n.x+370}))],links:[...rope.links,...spring.links]};
  const svg=new XMLSerializer().serializeToString(mountSvgExport(mount));
  assert.match(svg,/Carultch/);
  assert.match(svg,/>A\/B<\/text>/);
  assert.match(svg,/x²<\/text>/);
  assert.doesNotMatch(svg,/NaN|undefined|<pattern|data-mount-|data-mechanical-curve/);
  if(output) {
    writeFileSync(join(output,'mecanique-19.13.svg'),svg);
    for(const [name,title] of [['pente','Bloc sur pente ·'],['pendule','Pendule simple ·'],['coordonnees','Repère sphérique ·']])
      writeFileSync(join(output,name+'.svg'),new XMLSerializer().serializeToString(mountSvgExport(find(title))));
  }
  const doc=validateDoc({version:1,title:'Mécanique – Atwood et oscillateur',atoms:[],bonds:[],
    items:[item('shape',0,0,{x2:760,y2:340,style:'physics',mount})]});
  for(const format of ['odg','odt']) {
    const bytes=Buffer.from(await exportOpenDocument(doc,format).arrayBuffer());
    assert.match(bytes.toString('utf8'),/<draw:polyline/);
    assert.match(bytes.toString('utf8'),/<draw:path/);
    assert.match(bytes.toString('utf8'),/>A\/B<\/text:p>/);
    assert.doesNotMatch(bytes.toString('utf8'),/mountGridOverlay|data-mechanical-curve/);
    const restored=await importOpenDocument(bytes);
    assert.deepEqual(restored.items[0].mount,mount);
    if(output) writeFileSync(join(output,'mecanique-19.13.'+format),bytes);
  }
});

test('Frenet constructions render as vector primitives and remain editable in an Orbital round trip',async()=>{
  let count=0;
  const template=explainedMountTemplates('physics').find(t=>t.name.startsWith('Repère de Frenet ·'));
  const mount=instantiateMount(template,()=>String(++count));
  const svg=new XMLSerializer().serializeToString(mountSvgExport(mount));
  assert.match(svg,/<circle[^>]*stroke-dasharray/);
  assert.match(svg,/>C<\/text>/);
  assert.doesNotMatch(svg,/data-guide-point|data-mount-guide|NaN/);
  const doc=validateDoc({version:1,title:'Repère de Frenet',atoms:[],bonds:[],
    items:[item('shape',0,0,{x2:760,y2:340,style:'physics',mount})]});
  const bytes=Buffer.from(await exportOpenDocument(doc,'odg').arrayBuffer());
  assert.match(bytes.toString('utf8'),/<draw:ellipse/);
  assert.match(bytes.toString('utf8'),/<draw:line/);
  assert.deepEqual((await importOpenDocument(bytes)).items[0].mount,mount);
});

test('TikZ exports mechanical shapes, Bézier paths, scientific labels and safe literal text',()=>{
  let count=0;
  const make=prefix=>instantiateMount(explainedMountTemplates('physics').find(t=>t.name.startsWith(prefix)),()=>String(++count));
  const rope=make('Atwood ·'),coordinates=make('Repère sphérique ·');
  rope.links[0].mechanical.label='T_{A/B} · x^{2} · 100% & '+String.fromCharCode(92)+'alpha';
  const tikz=exportMountTikz(rope),spatial=exportMountTikz(coordinates,{mono:true});
  const slope=new XMLSerializer().serializeToString(mountSvgExport(make('Bloc sur pente ·')));
  assert.ok(slope.indexOf('fill="#f1f5f4"')<slope.indexOf('stroke="#ad4537"'),'force vectors appear in front of solid fills');
  assert.match(slope,/>P<\/text>/);
  assert.match(slope,/>N<\/text>/);
  assert.match(tikz,/\\begin\{tikzpicture\}/);
  assert.match(tikz,/\.\. controls/);
  assert.match(tikz,/\\path\[.*\] \(/);
  assert.ok(tikz.includes(String.raw`100\% \& \textbackslash{}alpha`));
  assert.ok(tikz.includes(String.raw`x\ensuremath{{}^{2}}`));
  assert.ok(spatial.includes(String.raw`\ensuremath{\theta}`));
  assert.match(spatial,/dash pattern=on/);
  assert.doesNotMatch(tikz+spatial,/<svg|includegraphics|NaN|data-guide|undefined/);
  for(const template of explainedMountTemplates('physics').filter(t=>t.category==='Mécanique')) {
    const source=exportMountTikz(instantiateMount(template,()=>String(++count)));
    assert.match(source,/\\path\[/,template.name);
    assert.doesNotMatch(source,/NaN|undefined|includegraphics/,template.name);
  }
  if(process.env.ORBITAL_TIKZ_TEST_OUTPUT) {
    writeFileSync(process.env.ORBITAL_TIKZ_TEST_OUTPUT,[
      String.raw`\documentclass{article}`,String.raw`\usepackage{tikz}`,String.raw`\pagestyle{empty}`,
      String.raw`\begin{document}`,tikz,String.raw`\par\medskip`,spatial,String.raw`\end{document}`
    ].join('\n'));
  }
});

test('mechanical layers carry through SVG and TikZ exports while ODG retains editable source',async()=>{
  let next=0;
  const recipe=explainedMountTemplates('physics').find(t=>t.name.startsWith('Bloc sur pente ·'));
  const model=instantiateMount(recipe,()=>String(++next));
  const filtered={...model,subject:'mechanics',layers:[{id:'forces',name:'Charges',hidden:true}]};
  const exportSvg=props=>new XMLSerializer().serializeToString(mountSvgExport(props));
  assert.match(exportSvg(model),/>P<\/text>/);
  assert.doesNotMatch(exportSvg(filtered),/>P<\/text>|data-mount-port|data-mount-frame/);
  assert.doesNotMatch(exportMountTikz(filtered),/AD4537/);
  assert.match(exportMountTikz(model),/AD4537/);
  const doc=validateDoc({version:1,title:'Pente',atoms:[],bonds:[],
    items:[item('shape',0,0,{x2:760,y2:340,style:'physics',mount:filtered})]});
  const bytes=Buffer.from(await exportOpenDocument(doc,'odg').arrayBuffer());
  assert.doesNotMatch(bytes.toString('utf8'),/>P<\/text:p>/);
  assert.deepEqual((await importOpenDocument(bytes)).items[0].mount.layers,filtered.layers);
});
