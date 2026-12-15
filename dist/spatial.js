import {atom,bond,blank} from './model.js';

const tetra=[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]].map(p=>p.map(x=>x/Math.sqrt(3)));
const triangle=[0,2*Math.PI/3,4*Math.PI/3].map(t=>[Math.cos(t),Math.sin(t),0]);
const bent=[-1,1].map(s=>[s*Math.sin(52.25*Math.PI/180),0,Math.cos(52.25*Math.PI/180)]);
export const vseprModels={
  methane:['Méthane · tétraédrique','C','H',tetra,1.09,1],
  ammonia:['Ammoniac · pyramidal','N','H',tetra.slice(0,3),1.01,1],
  water:['Eau · coudée','O','H',bent,.96,1],
  carbonDioxide:['Dioxyde de carbone · linéaire','C','O',[[-1,0,0],[1,0,0]],1.16,2],
  boronTrifluoride:['Trifluorure de bore · plan trigonal','B','F',triangle,1.31,1],
  phosphorusPentachloride:['PCl₅ · bipyramide trigonale','P','Cl',[...triangle,[0,0,1],[0,0,-1]],2.04,1],
  sulfurHexafluoride:['SF₆ · octaédrique','S','F',[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],1.56,1]
};
export function vseprModel(key) {
  const [label,center,end,dirs,length,order]=vseprModels[key];
  const doc=blank(label),base=atom(0,0,center,{xyz:[0,0,0],h:0});
  doc.atoms.push(base);
  for(const [index,direction] of dirs.entries()) {
    const xyz=direction.map(n=>n*length);
    const azimuth=index*2*Math.PI/dirs.length;
    const a=atom(45*Math.cos(azimuth),45*Math.sin(azimuth),end,{xyz,h:0});
    doc.atoms.push(a);doc.bonds.push(bond(base,a,order));
  }
  return doc;
}
export function spatialCoordinates(doc) {
  const actual=doc.atoms.length>0&&doc.atoms.every(a=>a.xyz);
  return {actual,missing:doc.atoms.filter(a=>!a.xyz).length,points:doc.atoms.map(a=>({id:a.id,el:a.el,xyz:actual?a.xyz:[a.x/32,-a.y/32,0]}))};
}
export function projectPoints(points,pitch,yaw) {
  if(!points.length) return [];
  const center=points.reduce((sum,p)=>sum.map((x,i)=>x+p.xyz[i]/points.length),[0,0,0]);
  const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch);
  return points.map(p=>{
    const [x,y,z]=p.xyz.map((x,i)=>x-center[i]);
    const d=z*c-x*s;
    return {id:p.id,el:p.el,x:x*c+z*s,y:-(y*a-d*b),depth:y*b+d*a};
  });
}
