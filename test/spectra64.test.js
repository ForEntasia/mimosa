import test from 'node:test';
import assert from 'node:assert/strict';
import * as spectra from '../dist/spectral.js';
import {readJcamp} from '../dist/jcamp.js';

const sample=readJcamp(`##TITLE=étalon
##DATA TYPE=INFRARED SPECTRUM
##XUNITS=1/CM
##YUNITS=TRANSMITTANCE
##XYPOINTS=(XY..XY)
3400,90 3300,20 3200,90 1750,90 1720,35 1680,90
##END=`);
test('IR metadata identifies valleys and preserves measured positions',()=>{
  const a=spectra.spectrumInfo(sample);
  assert.equal(a.reverse,true);
  assert.equal(a.type,'ir');
  assert.match(a.x,/cm⁻¹/);
  assert.deepEqual(a.peaks.map(p=>p.x),[3300,1720]);
  assert.match(a.origin,/JCAMP/);
  assert.equal(spectra.spectrumInfo({...sample,yUnit:'Absorbance'}).type,'absorbance');
});
test('unknown units, conflicting assignments and incomplete axes are explicit',()=>{
  const csv={points:[[0,0],[1,1],[2,0]]};
  assert.throws(()=>spectra.spectrumInfo(csv),/type/i);
  assert.match(spectra.spectrumInfo(csv,'nmr').warning,/unité/i);
  assert.throws(()=>spectra.spectrumInfo({...sample,xUnit:'Hz'}),/unité/i);
  assert.throws(()=>spectra.spectrumInfo(sample,'nmr'),/incompatible/i);
  assert.throws(()=>spectra.spectrumInfo({points:[[1,0],[1,2]]},'ir'),/axe/i);
});
