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

test('areas use actual spacing and interpolated bounds, with no extrapolation',()=>{
  const points=[[0,0],[1,3],[2,0],[3,2],[4,0]];
  assert.equal(spectra.zoneArea(points,2,0)/spectra.zoneArea(points,2,4),1.5);
  assert.equal(spectra.zoneArea(points,.5,1.5),2.25);
  assert.equal(spectra.zoneArea([[0,0],[1,2],[4,0]],0,4),4);
  assert.throws(()=>spectra.zoneArea(points,-1,2),/zone/i);
});
test('a peak table preserves endpoints and is not a continuous signal',()=>{
  const raw=readJcamp('##XUNITS=PPM\n##YUNITS=INTENSITY\n##PEAK TABLE=(XY..XY)\n1,3 3,2\n##END=');
  assert.equal(raw.peakTable,true);
  assert.deepEqual(spectra.spectrumInfo(raw).peaks.map(p=>p.x),[1,3]);
});

import {fromSmiles} from '../dist/formats.js';
test('ethanol carbon environments depend on the selected nucleus',()=>{
  const doc=fromSmiles('CCO');
  assert.deepEqual(spectra.nmrCandidates(doc,'H').map(g=>g.ppm),[.92,3.65]);
  assert.deepEqual(spectra.nmrCandidates(doc,'C').map(g=>g.ppm),[16,62]);
});

test('missing JCAMP samples separate peaks even on descending axes',()=>{
  const raw=readJcamp('##XUNITS=PPM\n##YUNITS=INTENSITY\n##DELTAX=-1\n##XYDATA=(X++(Y..Y))\n6 0 3 0 ? 8 1 0\n##END=');
  const info=spectra.spectrumInfo(raw);
  assert.match(info.warning,/incomplète/);
  assert.deepEqual(info.peaks.map(p=>p.x),[5]);
  assert.deepEqual(info.segments,[[[0,0],[1,1],[2,8]],[[4,0],[5,3],[6,0]]]);
});

test('missing values in unordered pairs leave isolated measurements intact',()=>{
  const raw=readJcamp('##XUNITS=1/CM\n##YUNITS=TRANSMITTANCE\n##XYPOINTS=(XY..XY)\n4,90 1,90 3,? 2,10 5,? 6,90\n##END=');
  const info=spectra.spectrumInfo(raw);
  assert.deepEqual(info.peaks,[]);
  assert.deepEqual(info.segments.map(s=>s.length),[2,1,1]);
});
