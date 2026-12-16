import test from 'node:test';
import assert from 'node:assert/strict';
import {analyseFourier,foldHz,harmonic,reconstruct,waveform} from '../dist/fourier.js';
const near=(a,b,tol=1e-10)=>assert(Math.abs(a-b)<tol,a+' ≠ '+b);
const signal=(n,f)=>Array.from({length:n},(_,i)=>f(i));
test('Carré bipolaire · série impaire et coefficients discrets',()=>{
  const n=4096,r=analyseFourier(signal(n,i=>waveform('square',i/n)),n);
  for(let k=1;k<=10;k++){
    const expected=k%2?4/(Math.PI*k):0;
    near(harmonic('square',k).b,expected);
    near(r.bins[k].amplitude,expected,2e-6);
  }
});
test('Parseval · continu, Nyquist, signal quelconque et fenêtres périodiques',()=>{
  const values=signal(512,i=>3+2*(-1)**i+Math.sin(.19*i));
  for(const window of ['rect','hann','hamming','blackman']){
    const r=analyseFourier(values,8000,window);
    near(r.timePower,r.power);
  }
  const r=analyseFourier(signal(128,i=>-3+2*(-1)**i),8000);
  near(r.bins[0].a,-3);near(r.bins[64].amplitude,2);near(r.power,13);
});
test('Sinus de 7 kHz à 8 kéch/s · repliement à 1 kHz et phase inversée',()=>{
  near(foldHz(7000,8000),1000);near(foldHz(17000,8000),1000);
  const x=signal(256,i=>Math.sin(2*Math.PI*7000*i/8000));
  const r=analyseFourier(x,8000);
  near(r.bins[32].phase,90);near(r.bins[32].amplitude,1);
  near(analyseFourier(x,8000,'hann').bins[32].amplitude,1);
});
test('Filtrage et reconstruction inverse de toutes les raies',()=>{
  const x=signal(256,i=>2+Math.cos(Math.PI*i/8)+Math.sin(Math.PI*i/2));
  const r=analyseFourier(x,256);
  reconstruct(r,0,128).forEach((v,i)=>near(v,x[i]));
  reconstruct(r,16,16).forEach((v,i)=>near(v,Math.cos(Math.PI*i/8)));
  assert.throws(()=>analyseFourier([1,2,3],0));
  assert.throws(()=>reconstruct(r,6,2));
});
