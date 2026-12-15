import {mountSymbols,mountPort,mountExtent} from './mounts.js';
import {schematicArt} from './mountart.js';
import {scientificArt} from './scientificcatalog.js';

const licenses=new Set(['CC0-1.0','CC-BY-3.0','CC-BY-4.0','MIT','LPPL-1.3c','PD-self']);
export function licensedGlassArt(art){
  return !!(art?.author&&licenses.has(art.license)&&/^https:\/\//.test(art.page)&&art.paths?.length);
}
import {interiors} from './contents.js';
const graduated=new Set(['Cylinder','GraduatedPipette','Burette','LongBurette','Syringe','CentrifugeTube','TallBeaker','Kitasato','HeavyKitasato']);
const datum=new Set(['MeasureFlask','VolPipette']);
const fluid=new Set(['liquid','vapor','gas','vacuum','coolant','sample']);
export const glassware=new Map();
for(const [key,spec] of mountSymbols){
  if(spec.domain!=='chemistry'||spec.family>1) continue;
  const local={key,x:0,y:0,turn:0},id=key.slice(4);
  const ports=spec.ports.map((_,i)=>{
    const {port,x,y,dx,dy,kind}=mountPort(local,i);
    return {port,x,y,dx,dy,kind};
  });
  const art=scientificArt.get(key),external=licensedGlassArt(art)?art:null;
  const object=external?.usage==='object'?external:null;
  const layers=schematicArt(key,spec)??spec.glyph;
  const [w,h]=mountExtent(local);
  glassware.set(key,{name:spec.name,viewBox:[-w,-h,2*w,2*h],ports,
    necks:ports.filter(p=>p.kind==='joint'),fluids:ports.filter(p=>fluid.has(p.kind)),
    fixtures:ports.filter(p=>['probe','support','thermal'].includes(p.kind)),
    interior:interiors[id]??null,graduation:graduated.has(id)?'graduée':datum.has(id)?'jaugée':null,
    thumbnail:external,object,layers,source:object?.page??'Mimosa · '+(layers===spec.glyph?'mounts.js':'mountart.js'),
    license:object?.license??null});
}
