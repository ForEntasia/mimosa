const M=(x,y)=>['M',x,y],L=(x,y)=>['L',x,y],Q=(x,y,a,b)=>['Q',x,y,a,b];
const line=(...points)=>({type:'path',color:'outline',fill:null,commands:points.map(([x,y],i)=>i?L(x,y):M(x,y))});
const curve=(...commands)=>({type:'path',color:'outline',fill:null,commands});
const box=(x,y)=>line([-x,-y],[x,-y],[x,y],[-x,y],[-x,-y]);
const oval={type:'ellipse',color:'outline',fill:null,x:0,y:0,rx:7,ry:25};
const steps=[-24,-16,-8,0,8,16,24];
const hatch=(face=()=>0,ys=steps)=>ys.map(y=>({type:'path',color:'detail',fill:null,commands:[M(face(y),y),L(face(y)+6,y-6)]}));
const arrow=([x,y],[u,v])=>{
  const n=Math.hypot(u-x,v-y),a=(u-x)/n,b=(v-y)/n;
  const tip=(p,q,s)=>line([p-s*(5*a-3*b),q-s*(5*b+3*a)],[p,q],[p-s*(5*a+3*b),q-s*(5*b-3*a)]);
  return [line([x,y],[u,v]),tip(u,v,1),tip(x,y,-1)];
};
const bow=side=>y=>side*(4-8*(y/28)**2)+(side>0?-4:4);
const mirror=side=>[curve(M(bow(side)(-28),-28),Q(-bow(side)(28),0,bow(side)(28),28)),...hatch(bow(side))];
const gauss=side=>[line([side*6,-28],[0,-23],[0,23],[side*6,28]),...hatch(undefined,[-16,-8,0,8,16,23])];

const rows=[
  ['classicConverge','converge','classic','Lentille convergente (symbole)',0,[line([0,-28],[0,28]),line([-5,-21],[0,-28],[5,-21]),line([-5,21],[0,28],[5,21])]],
  ['classicDiverge','diverge','classic','Lentille divergente (symbole)',0,[line([0,-22],[0,22]),line([-5,-29],[0,-22],[5,-29]),line([-5,29],[0,22],[5,29])]],
  ['classicMirror','mirror','classic','Miroir plan (symbole)',0,[line([0,-28],[0,28]),...hatch()]],
  ['classicConcave','concave','classic','Miroir concave (symbole)',0,mirror(1)],
  ['classicConvex','convexMirror','classic','Miroir convexe (symbole)',0,mirror(-1)],
  ['gaussConcave','concave','gauss','Miroir concave (conditions de Gauss)',0,gauss(-1)],
  ['gaussConvex','convexMirror','gauss','Miroir convexe (conditions de Gauss)',0,gauss(1)],
  ['classicScreen','screen','classic','Écran (symbole)',2,[box(1.5,28)]],
  ['classicIris','iris','classic','Diaphragme (symbole)',0,[line([0,-28],[0,-10]),line([-4,-10],[4,-10]),line([-4,10],[4,10]),line([0,10],[0,28])]],
  ['classicSlit','slit','classic','Fente (symbole)',0,[line([0,-28],[0,-3]),line([0,3],[0,28])]],
  ['classicDoubleSlit','doubleSlit','classic','Fentes de Young (symbole)',0,[line([0,-28],[0,-10]),line([0,-5],[0,5]),line([0,10],[0,28])]],
  ['classicGrating','grating','classic','Réseau (symbole)',0,[-28,-20,-12,-4,4,12,20].map(y=>line([0,y+1.5],[0,y+6.5]))],
  ['classicBeam','beam','classic','Lame séparatrice (symbole)',0,[line([-20,20],[20,-20])]],
  ['classicPrism','prism','classic','Prisme (symbole)',10,[line([-22,17],[0,-22],[22,17],[-22,17])]],
  ['classicPlate','plate','classic','Lame à faces parallèles (symbole)',9,[box(9,28)]],
  ['classicPolarizer','polarizer','classic','Polariseur (symbole)',7,[oval,...arrow([0,15],[0,-15])]],
  ['classicAnalyzer','analyzer','classic','Analyseur (symbole)',7,[oval,...arrow([-4,11],[4,-11])]],
  ['classicWavePlate','wavePlate','classic','Lame à retard (symbole)',5,[box(5,28),line([-5,28],[5,-28])]],
  ['classicLaser','laser','classic','Laser (symbole)',25,[line([-25,-10],[25,-10],[25,10],[-25,10],[-25,-10]),{type:'text',x:0,y:0,value:'LASER',size:10,color:'outline'}]]
];
const art=new Map(rows.map(([,base,drawing,,face,glyphs])=>[base+':'+drawing,{face,glyphs}]));

export const classicSymbols=rows.map(([key,base,drawing,name])=>({key,base,drawing,name}));
export const classicGroup=['Symboles classiques',rows.map(([key])=>key).join(' ')];
export const classicDrawing=node=>node.drawing?art.get(node.key+':'+node.drawing)??null:null;
export const drawingChoices=key=>['classic','gauss'].filter(drawing=>art.has(key+':'+drawing));
