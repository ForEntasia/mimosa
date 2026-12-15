import {mountSymbols,mountPort,mountExtent} from './mounts.js';
import {schematicArt} from './mountart.js';
import {scientificArt} from './scientificcatalog.js';

const licenses=new Set(['CC0-1.0','CC-BY-3.0','CC-BY-4.0','MIT','LPPL-1.3c','PD-self']);
export function licensedGlassArt(art){
  return !!(art?.author&&licenses.has(art.license)&&/^https:\/\//.test(art.page)&&art.paths?.length);
}
// Local sections of the usable cavity. Never infer a capacity from the drawing.
const bulb=[[-5,-36],[5,-36],[5,-14],[17,-3],[20,9],[15,21],[0,27],[-15,21],[-20,9],[-17,-3],[-5,-14]];
const pear=[[-4,-30],[4,-30],[4,-22],[13,-13],[14,-3],[2,16],[2,34],[-2,34],[-2,16],[-14,-3],[-13,-13],[-4,-22]];
const tube=(r,y)=>[[-r,-y],[r,-y],[r,y],[-r,y]];
const conical=[[-6,-32],[6,-32],[6,-9],[22,20],[19,23],[-19,23],[-22,20],[-6,-9]];
const cup=[[-21,-18],[21,-18],[19,21],[-19,21]];
const interiors={
  Beaker:cup,TallBeaker:[[-14,-24],[14,-24],[12,21],[-12,21]],
  Erlen:conical,Kitasato:conical,HeavyKitasato:conical,
  Flat:[[-5,-36],[5,-36],[5,-9],[21,12],[17,22],[-17,22],[-21,12],[-5,-9]],
  MeasureFlask:[[-3,-31],[3,-31],[3,-6],[17,14],[12,23],[-12,23],[-17,14],[-3,-6]],
  Tube:tube(5,22),Cylinder:tube(7,22),Vial:tube(5,16),Cuvette:tube(6,16),Quartz:tube(6,16),
  Microtube:[[-6,-17],[6,-17],[5,7],[0,22],[-5,7]],
  CentrifugeTube:[[-8,-21],[8,-21],[7,11],[0,25],[-7,11]],
  Funnel:[[-19,-18],[19,-18],[3,1],[3,36],[-3,36],[-3,1]],
  Buchner:[[-17,-18],[17,-18],[17,-10],[-17,-10]],Hirsch:[[-15,-14],[15,-14],[5,3],[-5,3]],
  Soxhlet:tube(8,19),SoxhletFull:tube(15,21),DryTube:tube(6,13),
  JointNeck:tube(5,24),Joint:tube(4,10),Reducer:[[-12,-14],[12,-14],[4,12],[-4,12]],
  Burette:tube(3,14),VolPipette:tube(2,12),GraduatedPipette:tube(1,21),
  Round:bulb,TwoNeck:bulb,ThreeNeck:bulb,FilledRound:bulb,Addition:pear,Sep:pear,
  SepPhases:[[-4,-44],[4,-44],[4,-32],[16,-18],[15,-4],[2,24],[2,50],[-2,50],[-2,24],[-15,-4],[-16,-18],[-4,-32]],
  Vigreux:tube(5,36),LongVigreux:tube(5,60),Column:tube(8,22),PackedColumn:tube(10,43),
  Condenser:tube(2,36),Reflux:tube(2,36),RefluxLeft:tube(2,36),Coil:tube(10,23),
  SlopedCondenser:[[-66,-21],[90,33],[90,37],[-66,-17]],ProbeAdapter:tube(3,13)
};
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
