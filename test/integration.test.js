import test from 'node:test';
import assert from 'node:assert/strict';
import {fromSmiles} from '../dist/formats.js';
import {analyze} from '../dist/model.js';
import {stereoDescriptors} from '../dist/stereo.js';
import {sugarPattern,openSugar,readFischer,pyranoseGraph,fischerDrawing,haworthDrawing} from '../dist/carbohydrates.js';
import {systematicName} from '../dist/nomenclature.js';
import {readJcamp} from '../dist/jcamp.js';
import {correlationPeaks} from '../dist/spectral.js';

test('Fischer patterns round-trip for every D and L aldohexose; Haworth changes only C1 between anomers',()=>{
  for(const name of ['allose','altrose','glucose','mannose','gulose','idose','galactose','talose']) {
    for(const series of ['D','L']) {
      const pattern=sugarPattern(name,series);
      assert.deepEqual(readFischer(openSugar(pattern)),pattern,name+' '+series);
      const alpha=pyranoseGraph(pattern,'alpha'),beta=pyranoseGraph(pattern,'beta');
      for(const doc of [alpha,beta]) {
        assert.equal(analyze(doc).formula,'C6H12O6');
        assert.equal(analyze(doc).cycles,1);
        assert.equal(analyze(doc).issues.length,0);
      }
      const a=[...stereoDescriptors(alpha).atoms.values()],b=[...stereoDescriptors(beta).atoms.values()];
      assert.equal(a.length,5);
      assert.notEqual(a[0],b[0]);assert.deepEqual(a.slice(1),b.slice(1));
    }
  }
  assert.deepEqual([...stereoDescriptors(openSugar(sugarPattern('glucose'))).atoms.values()],['R','S','R','R']);
  assert.ok(fischerDrawing(sugarPattern('glucose')).items.length>10);
  assert.ok(haworthDrawing(sugarPattern('glucose')).items.length>10);
  assert.throws(()=>readFischer(fromSmiles('O=CC(O)C(O)C(O)C(O)CO')),/configuration/);
});

test('nomenclature selects a qualifying chain, suffix and locants within its stated domain',()=>{
  for(const [text,expected] of [
    ['CC(C)CC','2-méthylbutane'],['CC(O)CC','butan-2-ol'],['CC(=O)O','acide éthanoïque'],
    ['CC=O','éthanal'],['CC(=O)C','propanone'],['C#C','éthyne'],['C/C=C/C','(2E)-but-2-ène'],
    ['ClCC(C)C','1-chloro-2-méthylpropane'],['CCN','éthanamine'],
    ['C[C@@H](O)CC','(2R)-butan-2-ol']
  ]) assert.equal(systematicName(fromSmiles(text)).name,expected,text);
  assert.throws(()=>systematicName(fromSmiles('c1ccccc1')),/acycliques/);
  assert.throws(()=>systematicName(fromSmiles('OCCO')),/une seule fonction/);
});

test('JCAMP-DX handles factors, increments, DIF checkpoints, repeats and peak tables',()=>{
  const header='##TITLE=Essai\n##XUNITS=1/CM\n##YUNITS=TRANSMITTANCE\n';
  const affn=readJcamp(header+'##XFACTOR=0.1\n##YFACTOR=0.01\n##FIRSTX=100\n##LASTX=98\n##NPOINTS=3\n##XYDATA=(X++(Y..Y))\n1000 50 40 30\n##END=');
  assert.deepEqual(affn.points,[[98,.3],[99,.4],[100,.5]]);
  assert.equal(affn.xUnit,'1/CM');
  const diff=readJcamp(header+'##NPOINTS=5\n##DELTAX=1\n##XYDATA=(X++(Y..Y))\n0 A0JJ\n2 A2JT\n##END=');
  assert.deepEqual(diff.points,[[0,10],[1,11],[2,12],[3,13],[4,14]]);
  assert.throws(()=>readJcamp(header+'##DELTAX=1\n##XYDATA=(X++(Y..Y))\n0 A0JJ\n2 A9J\n##END='),/ordonnées/);
  assert.deepEqual(readJcamp(header+'##PEAK TABLE=(XY..XY)\n(4,5) (2,6)\n##END=').points,[[2,6],[4,5]]);
  assert.throws(()=>readJcamp(header+'##NTUPLES=NMR SPECTRUM\n##END='),/NTUPLES/);
});

test('2D NMR correlation rows preserve ppm, phase and manual attribution',()=>{
  assert.deepEqual(correlationPeaks('F2;F1;intensité;attribution\n1,2;29,4;-7;CH₃'),
    [{x:1.2,y:29.4,intensity:-7,label:'CH₃'}]);
  assert.throws(()=>correlationPeaks('x;2;3'),/coordonnées/);
});
