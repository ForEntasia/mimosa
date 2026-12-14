import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fromSmiles} from '../dist/formats.js';
import {item} from '../dist/model.js';
import {exportOpenDocument} from '../dist/opendocument.js';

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
    return `<${node.localName}${node.localName==='svg'?' xmlns="http://www.w3.org/2000/svg"':''}${attrs}>${escape(node.textContent)}${node.children.map(child=>this.serializeToString(child)).join('')}</${node.localName}>`;
  }
};

test('editable Draw and Writer packages contain native shapes and a real embedded subdocument',async()=>{
  const directory=process.env.ORBITAL_ODF_TEST_OUTPUT??mkdtempSync(join(tmpdir(),'orbital-odf-'));
  try {
    const doc=fromSmiles('CC(=O)O');
    doc.title='Mécanisme & schéma';
    doc.items.push(item('arrow',-10,32,{style:'curved',x2:130,y2:35,curve:.55,text:'Réactif → produit'}));
    doc.items.push(item('shape',-35,65,{style:'callout',x2:95,y2:115,text:'Éditable',fill:'#ffffff'}));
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
    for name in z.namelist():
        if name.endswith(('.xml','.svg')):
            ET.fromstring(z.read(name))
    embedded = sys.argv[2] == 'odt'
    drawing = z.read('Object 1/content.xml' if embedded else 'content.xml').decode()
    assert '<draw:line' in drawing and '<draw:ellipse' in drawing
    assert '<draw:path' in drawing and ' C ' in drawing and '<draw:text-box>' in drawing
    assert 'Mécanisme &amp; schéma' in drawing and 'Réactif → produit' in drawing
    if embedded:
        assert '<draw:object xlink:href="./Object 1"' in z.read('content.xml').decode()
        manifest = z.read('META-INF/manifest.xml').decode()
        assert 'manifest:full-path="Object 1/" manifest:media-type="application/vnd.oasis.opendocument.graphics"' in manifest
`,file,format],{encoding:'utf8'});
      assert.equal(result.status,0,result.stderr);
    }
  } finally { if(!process.env.ORBITAL_ODF_TEST_OUTPUT) rmSync(directory,{recursive:true,force:true}); }
});
