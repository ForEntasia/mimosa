import test from 'node:test';
import assert from 'node:assert/strict';
import {describeImage,lensImage,normalizeStudy,projectLensConstruction,studyDefaults} from '../dist/optics.js';

const lens=(focal,more)=>({key:'converge',x:0,y:0,turn:0,optics:{focal},...more}),object=(x,height=30,y=0)=>({key:'rayObject',x,y,turn:0,optics:{height}});
const near=(a,b)=>a.forEach((v,i)=>assert.ok(Math.abs(v-b[i])<1e-9,a+' '+b));
test('M37 · la phrase dit la nature, le sens et la taille de l’image',()=>{
  for(const [f,p,text] of [[100,-300,'Image réelle · renversée · réduite (γ = −0,5)'],[100,-200,'Image réelle · renversée · de même taille (γ = −1)'],[100,-150,'Image réelle · renversée · agrandie (γ = −2)'],
    [100,-50,'Image virtuelle · droite · agrandie (γ = 2)'],[-100,-100,'Image virtuelle · droite · réduite (γ = 0,5)'],[100,-100,'Image à l’infini · l’objet est dans le plan focal']])
    assert.equal(describeImage(lensImage(f,p)),text);
});
test('M37 · un, deux ou trois rayons, tous concourants sur B′',()=>{
  const names=options=>projectLensConstruction(lens(100),object(-150),options).lines.map(l=>l.label);
  assert.deepEqual(names({rays:1}),['Rayon parallèle']);
  assert.deepEqual(names({rays:2}),['Rayon parallèle','Rayon central','Image réelle']);assert.deepEqual(names(),names({rays:2}));
  assert.deepEqual(names({rays:3}),['Rayon parallèle','Rayon central','Image réelle','Rayon focal']);
  for(const [f,p] of [[100,-150],[100,-60],[-80,-120],[60,-400]]) {
    const {lines,q,m}=projectLensConstruction(lens(f),object(p),{rays:3}),image=[q,-30*m];
    for(const name of ['Rayon parallèle','Rayon central','Rayon focal']) {
      const [,a,b]=lines.find(l=>l.label===name).points,t=(image[0]-a[0])/(b[0]-a[0]);
      near([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])],image);
    }
  }
});
test('M37 · objet au foyer : ni image ni rayon infini',()=>{
  const c=projectLensConstruction(lens(100),object(-100),{rays:3,caption:true});
  assert.equal(c.image,null);assert.ok(c.lines.every(l=>l.points.flat().every(Number.isFinite)));assert.match(c.labels.at(-1).text,/infini/);
});
test('M37 · foyers, sens positif, lentille tournée et anciens montages inchangés',()=>{
  const turned=projectLensConstruction(lens(100,{turn:1}),object(0,30,-150),{rays:3,caption:true});
  near(turned.labels.find(l=>l.text==='F').at.slice(1),[-100]);assert.ok(Math.abs(turned.image[1]-300)<1e-9);
  assert.deepEqual(projectLensConstruction(lens(100),object(-150)).labels,[]);
  const refs=['l','o'],study=more=>normalizeStudy({key:'lens',params:studyDefaults('lens'),refs,...more});
  assert.deepEqual([study({rays:3,caption:true}).rays,study({rays:9}).rays,study({caption:'x'}).caption],[3,undefined,undefined]);
});
