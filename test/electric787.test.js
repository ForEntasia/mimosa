import test from 'node:test';
import assert from 'node:assert/strict';
const part=(key,id,value='',realModel)=>({key,id,label:id,x:48,y:36,turn:0,value,...(realModel?{realModel}:{})});
const link=(a,port,b,q=0)=>({id:a+port+b+q,a:{id:a,port},b:{id:b,port:q}});
const divider=()=>({subject:'electric',nodes:[part('terminalIn','E','10 V'),part('resistor','R1','10 kΩ'),part('resistor','R2','10 kΩ'),
  part('earth','G'),part('voltmeter','V','',{inputR:10000})],links:[link('E',0,'R1'),link('R1',1,'R2'),link('R2',1,'G'),link('R2',0,'V'),link('V',1,'G')]});
import {circuitLesson,lessonLatex,lessonText} from '../dist/lesson.js';

test('78.7 · mêmes résultats et unités aux trois niveaux',()=>{
  const d=divider(),before=structuredClone(d);
  for(const level of ['quick','standard','detailed']){
    const lesson=circuitLesson(d,{id:'R2',level});
    assert.deepEqual(lesson.answers,[['U',5,'V'],['I',0.0005,'A'],['P',0.0025,'W']]);
    assert.match(lessonText(lesson),/U = 5 V/);
    assert.match(lessonLatex(lesson),/5.*mathrm\{V\}/);
  }
  assert.deepEqual(d,before);
});
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10);
test('78.7 · correction réelle par les deux méthodes, niveaux et inconnues',()=>{
  const d=divider();
  for(const method of ['nodal','thevenin']) for(const level of ['quick','standard','detailed']){
    for(const [quantity,expected,unit] of [['U',10/3,'V'],['I',1/3000,'A'],['P',1/900,'W']]){
      const l=circuitLesson(d,{id:'R2',quantity,level,method,real:true});
      assert.equal(l.answers.length,1);close(l.answers[0][1],expected);
      assert.equal(l.answers[0][2],unit);assert.ok(lessonLatex(l).includes('\\mathrm{'+unit+'}'));
    }
  }
});
test('78.7 · progression des justifications et remontée numérique',()=>{
  const d=divider();
  const levels=['quick','standard','detailed'].map(level=>lessonText(circuitLesson(d,{id:'R2',level})));
  assert.doesNotMatch(levels[0],/Kirchhoff/);assert.match(levels[1],/Kirchhoff/);
  assert.doesNotMatch(levels[1],/pivot/);assert.match(levels[2],/pivot/);
  assert.match(levels[2],/V × A = W/);assert.match(levels[2],/10000 × I3/);
  const t=lessonText(circuitLesson(d,{id:'R2',method:'thevenin',level:'detailed'}));
  assert.match(t,/Vérification directe/);assert.match(t,/Rth = .*10000 Ω/);
});
test('78.7 · orientation de la mesure et convention récepteur',()=>{
  const d=divider();d.nodes[2].sense=[-1,1];
  for(const method of ['nodal','thevenin']){
    const l=circuitLesson(d,{id:'R2',method});
    assert.deepEqual(l.answers.map(a=>a[1]),[-5,.0005,.0025]);
    assert.match(lessonText(l),/P = −U/);
  }
  close(circuitLesson(d,{id:'E',quantity:'P'}).answers[0][1],-.005);
});
test('78.7 · export LaTeX autonome et échappement des libellés',()=>{
  const d=divider();d.nodes[2].label='R₂_%&#$^~\\input{test}';
  const tex=lessonLatex(circuitLesson(d,{id:'R2',level:'detailed'}));
  assert.ok(tex.startsWith('\\documentclass'));assert.ok(tex.endsWith('\\end{document}\n'));
  assert.doesNotMatch(tex,/\\input\{/);assert.ok(tex.includes('\\_\\%\\&\\#\\$'));
  assert.ok(tex.includes('0{,}0005\\,\\mathrm{A}'));
  let depth=0;
  for(const c of tex.replace(/\\[{}]/g,'')){
    if(c==='{') depth++;
    if(c==='}') depth--;
    assert.ok(depth>=0);
  }
  assert.equal(depth,0);
});
test('78.7 · erreurs explicites et choix de résistance pour Thévenin',()=>{
  const d=divider();
  assert.throws(()=>circuitLesson(d,{id:'E',method:'thevenin'}),/résistance/);
  assert.throws(()=>circuitLesson(d,{id:'R2',level:'x'}),/invalide/);
  assert.throws(()=>circuitLesson(d,{id:'G'}),/composant/);
  d.nodes[1].value='';assert.throws(()=>circuitLesson(d,{id:'R2'}),/renseigner/);
});
test('78.7 · diode par morceaux, source idéale et domaine de Thévenin',()=>{
  const d=divider();d.nodes[2].key='diode';d.nodes[2].realModel={drop:0.7};
  const lesson=circuitLesson(d,{id:'R2',real:true,quantity:'U'});
  close(lesson.answers[0][1],.7);
  assert.match(lessonText(lesson),/passante/);
  assert.throws(()=>circuitLesson(d,{id:'R1',method:'thevenin'}),/diodes/);
});
test('78.7 · sortie d’ALI sans puissance inventée',()=>{
  const d=divider();d.nodes[1]=part('opamp','A','',{gain:99});
  d.links=[link('E',0,'A',1),link('A',0,'R2'),link('A',2,'R2'),...d.links.slice(2)];
  const result=circuitLesson(d,{id:'A',real:true});
  assert.equal(result.answers.length,2);close(result.answers[0][1],9.9);
  assert.throws(()=>circuitLesson(d,{id:'A',quantity:'P'}),/alimentations/);
});
