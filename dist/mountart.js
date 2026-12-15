// Original vector drawings. Coordinates use the same local origin as each symbol's ports.
const P=(color,fill,...commands)=>({type:'path',color,fill,commands});
const E=(color,fill,x,y,rx,ry)=>({type:'ellipse',color,fill,x,y,rx,ry});
const T=(x,y,value,size=10,color='label')=>({type:'text',x,y,value,size,color});
const M=(x,y)=>['M',x,y],L=(x,y)=>['L',x,y],Q=(x,y,a,b)=>['Q',x,y,a,b];
const C=(x,y,a,b,u,v)=>['C',x,y,a,b,u,v],Z=['Z'];
const stroke=(...commands)=>P('outline',null,...commands);
const seam=(...commands)=>P('detail',null,...commands);
const shine=(...commands)=>P('highlight',null,...commands);
const glass=(...commands)=>P('outline','glass',...commands);
const fluid=(...commands)=>P(null,'liquid',...commands);
const glow=(...commands)=>P(null,'shadow',...commands);
const metal=(...commands)=>P('outline','panel',...commands);
const round=(x,y,w,h,r=3)=>[
  M(x+r,y),L(x+w-r,y),Q(x+w,y,x+w,y+r),L(x+w,y+h-r),Q(x+w,y+h,x+w-r,y+h),
  L(x+r,y+h),Q(x,y+h,x,y+h-r),L(x,y+r),Q(x,y,x+r,y),Z
];
const edge=(x1,y1,x2,y2)=>stroke(M(x1,y1),L(x2,y2));
const collar=(x,y,w,h)=>[metal(...round(x,y,w,h,1.25)),seam(M(x+2,y+h*.63),L(x+w-2,y+h*.63))];

function roundFlask(necks=1) {
  const shape=glass(M(-7,-36),L(7,-36),L(7,-15),
    C(7,-13,9,-12,12,-10),C(24,-4,25,11,17,21),C(8,32,-8,32,-17,21),
    C(-25,11,-24,-4,-12,-10),C(-9,-12,-7,-13,-7,-15),Z);
  const shaded=glow(M(11,-8),C(21,-2,23,10,16,19),C(11,25,5,28,-1,28),
    C(12,21,17,12,16,3),Q(16,-4,11,-8),Z);
  const lines=[shine(M(-9,-5),C(-15,-1,-18,6,-17,12)),shine(M(-5,-33),L(-5,-17)),seam(M(-7,-32),L(7,-32))];
  const neckSide=sign=>[
    glass(M(13*sign,-9),L(28*sign,-24),L(36*sign,-24),L(36*sign,-18),L(31*sign,-18),L(17*sign,-3),
      Q(15*sign,-6,13*sign,-9),Z),
    shine(M(17*sign,-8),L(30*sign,-21),L(35*sign,-21)),
    seam(M(33*sign,-24),L(33*sign,-18))
  ];
  return [shape,shaded,...lines,...(necks>1?neckSide(1):[]),...(necks>2?neckSide(-1):[])];
}
function beaker(tall=false) {
  const w=tall?17:24,top=tall?-25:-20;
  return [
    glass(M(-w,top),Q(-w,top-3,-w+4,top-3),L(w+2,top-3),Q(w+5,top-3,w+4,top),
      L(w,top+3),L(w-2,20),Q(w-2,24,w-6,24),L(-w+6,24),Q(-w+2,24,-w+2,20),L(-w,top),Z),
    glow(M(w-3,top+3),L(w-5,20),Q(w-5,22,w-8,22),L(w-12,22),L(w-9,top+3),Z),
    shine(M(-w+4,top+3),L(-w+5,18)),seam(M(-w+1,top),L(w-2,top)),
    ...[4,11,18].map(y=>seam(M(w-10,y),L(w-4,y))),seam(M(-w+7,20),Q(0,22,w-7,20))
  ];
}
function erlen(suction=false) {
  return [
    glass(M(-8,-34),L(8,-34),L(8,-10),Q(8,-8,10,-4),L(24,18),Q(27,24,20,25),
      L(-20,25),Q(-27,24,-24,18),L(-10,-4),Q(-8,-8,-8,-10),Z),
    glow(M(9,-7),L(23,18),Q(25,23,20,23),L(13,23),Q(16,21,14,16),L(6,-6),Z),
    seam(M(-8,-31),L(8,-31)),shine(M(-5,-30),L(-5,-9),L(-19,17)),
    ...[7,13,19].map((y,i)=>seam(M(4,y),L(13+i*3,y))),
    ...(suction?[glass(M(9,-9),L(22,-3),L(36,-3),L(36,3),L(20,3),L(13,0),Z),seam(M(32,-3),L(32,3))]:[])
  ];
}
function condenser(type='straight') {
  const body=[
    glass(...round(-12,-25,24,50,5)),
    glow(M(8,-21),Q(10,-20,10,-17),L(10,18),Q(10,22,6,23),L(5,-23),Z),
    shine(M(-8,-19),L(-8,18)),
    glass(M(11,-15),L(23,-15),L(36,-15),L(36,-9),L(12,-9),Z),
    glass(M(12,9),L(36,9),L(36,15),L(12,15),Z),
    seam(M(33,-15),L(33,-9)),seam(M(33,9),L(33,15)),
    glass(...round(-4,-36,8,14,1)),glass(...round(-4,22,8,14,1)),
    seam(M(-4,-32),L(4,-32)),seam(M(-4,32),L(4,32))
  ];
  const inner=type==='bulbs'?
    [glass(M(-3,-24),L(3,-24),L(3,-19),C(12,-15,12,-9,3,-7),C(12,-3,12,3,3,5),
      C(12,9,12,15,3,17),L(3,24),L(-3,24),L(-3,17),C(-12,15,-12,9,-3,5),
      C(-12,3,-12,-3,-3,-7),C(-12,-9,-12,-15,-3,-19),Z),
      shine(M(-5,-16),Q(-8,-13,-6,-10)),shine(M(-5,-4),Q(-8,-1,-6,2)),shine(M(-5,8),Q(-8,11,-6,14))]:
    type==='coil'?[P('accent',null,M(0,-24),L(0,-20),C(-15,-18,-9,-12,0,-12),
      C(11,-10,11,-5,0,-4),C(-11,-2,-11,3,0,4),C(11,6,11,11,0,12),C(-11,14,-11,19,0,20),L(0,24))]:
    [glass(...round(-3,-24,6,48,1)),shine(M(-1,-18),L(-1,18))];
  return [...body,...inner];
}
function reservoirTube(collarY=-25,end=25) {
  return [
    glass(M(-7,collarY),L(7,collarY),L(7,end-6),Q(7,end,0,end),Q(-7,end,-7,end-6),Z),
    shine(M(-4,collarY+4),L(-4,end-9)),seam(M(-8,collarY+3),L(8,collarY+3))
  ];
}

const glassArt=new Map([
  ['chemBeaker',beaker()],['chemTallBeaker',beaker(true)],['chemRound',roundFlask()],
  ['chemFlat',[
    glass(M(-7,-36),L(7,-36),L(7,-11),C(7,-7,25,-2,24,15),Q(23,24,17,24),L(-17,24),
      Q(-23,24,-24,15),C(-25,-2,-7,-7,-7,-11),Z),
    shine(M(-4,-32),L(-4,-12),Q(-18,1,-18,11)),seam(M(-7,-31),L(7,-31))]],
  ['chemTwoNeck',roundFlask(2)],['chemThreeNeck',roundFlask(3)],
  ['chemErlen',erlen()],['chemKitasato',erlen(true)],
  ['chemMeasureFlask',[
    glass(M(-5,-32),L(5,-32),L(5,-8),C(5,-2,18,-1,20,15),Q(20,24,12,25),
      L(-12,25),Q(-20,24,-20,15),C(-18,-1,-5,-2,-5,-8),Z),
    shine(M(-2,-30),L(-2,-8),Q(-11,0,-14,12)),P('accent',null,M(-8,-15),L(8,-15)),seam(M(0,-36),L(0,-32))]],
  ['chemTube',reservoirTube()],['chemReagent',[
    glass(...round(-12,-15,24,34,4)),...collar(-12,-23,24,8),shine(M(-8,-10),L(-8,13)),
    P('detail','paper',...round(-8,-4,16,11,2))]],
  ['chemAmber',[
    P('outline','amberglass',...round(-12,-15,24,34,4)),...collar(-12,-23,24,8),
    shine(M(-8,-10),L(-8,13)),P('detail','paper',...round(-8,-4,16,11,2))]],
  ['chemVial',[...reservoirTube(-18,20),...collar(-8,-23,16,6),seam(M(0,-36),L(0,-23))]],
  ['chemCylinder',[
    glass(...round(-9,-29,18,53,2)),metal(...round(-18,24,36,5,2)),shine(M(-6,-24),L(-6,21)),
    ...[-22,-15,-8,-1,6,13,20].map((y,i)=>seam(M(i%2?4:1,y),L(8,y)))]],
  ['chemCuvette',[glass(...round(-8,-24,16,48,1)),shine(M(-5,-19),L(-5,19)),P('accent',null,M(-36,8),L(-8,8),M(8,8),L(36,8))]],
  ['chemQuartz',[glass(...round(-8,-24,16,48,1)),shine(M(-5,-19),L(-5,19)),T(0,10,'UV',8)]],
  ['chemMicrotube',[glass(M(-8,-18),L(8,-18),L(7,7),Q(6,16,0,26),Q(-6,16,-7,7),Z),...collar(-10,-23,20,6),shine(M(-4,-14),L(-4,7))]],
  ['chemCentrifugeTube',[glass(M(-10,-23),L(10,-23),L(9,12),L(0,29),L(-9,12),Z),
    ...collar(-12,-29,24,7),shine(M(-6,-20),L(-6,10)),...[-13,-5,3].map(y=>seam(M(3,y),L(8,y)))]],
  ['chemPetri',[P('detail','shadow',...round(-23,-1,46,15,7)),E('outline','glass',0,1,23,10),E('detail',null,0,0,18,7),shine(M(-17,-2),Q(0,-11,13,-5))]],
  ['chemWatch',[glass(M(-26,0),Q(0,23,26,0),Q(0,7,-26,0),Z),shine(M(-14,4),Q(0,9,12,5))]],
  ['chemFunnel',[
    glass(M(-23,-20),Q(0,-23,23,-20),L(5,1),L(5,36),L(-5,36),L(-5,1),Z),
    seam(M(-22,-18),Q(0,-14,22,-18)),shine(M(-15,-13),L(-2,1),L(-2,31))]],
  ['chemBuchner',[
    metal(...round(-20,-20,40,17,2)),glass(M(-20,-3),L(20,-3),L(5,10),L(5,36),L(-5,36),L(-5,10),Z),
    seam(M(-17,-9),L(17,-9)),shine(M(-2,11),L(-2,32)),...[-12,-5,3,10].map(x=>E(null,'detail',x,-8,1,1))]],
  ['chemSep',[
    glass(M(-5,-31),L(5,-31),L(5,-24),C(5,-19,16,-18,16,-5),C(16,8,3,11,3,18),
      L(3,36),L(-3,36),L(-3,18),C(-3,11,-16,8,-16,-5),C(-16,-18,-5,-19,-5,-24),Z),
    ...collar(-8,-35,16,6),metal(...round(-11,18,22,6,2)),shine(M(-7,-17),Q(-12,-12,-12,-3)),seam(M(0,-36),L(0,-35))]],
  ['chemAddition',[
    glass(M(-5,-31),L(5,-31),L(5,-24),C(5,-19,16,-18,16,-5),C(16,8,3,11,3,18),
      L(3,36),L(-3,36),L(-3,18),C(-3,11,-16,8,-16,-5),C(-16,-18,-5,-19,-5,-24),Z),
    ...collar(-8,-35,16,6),metal(...round(-11,18,22,6,2)),shine(M(-7,-17),Q(-12,-12,-12,-3)),
    glass(M(13,-15),L(21,-15),L(21,24),L(3,24),L(3,20),L(17,20),L(17,-11),L(15,-11),Z),seam(M(0,-36),L(0,-35))]],
  ['chemDean',[
    glass(M(-5,-36),L(5,-36),L(5,-27),L(29,-27),Q(34,-27,34,-22),L(34,23),
      Q(34,30,26,30),L(21,30),L(21,38),L(15,38),L(15,30),Q(11,28,11,23),
      L(11,-16),L(5,-16),L(5,36),L(-5,36),Z),
    fluid(M(13,10),L(32,10),L(32,23),Q(32,28,25,28),L(19,28),Q(13,28,13,22),Z),
    P(null,'amberglass',M(13,-15),L(32,-15),L(32,10),L(13,10),Z),
    {...seam(M(13,10),L(32,10)),meniscus:true},shine(M(15,-13),L(15,7)),...[-13,-7,-1,5,11,17,23].map(y=>seam(M(26,y),L(32,y))),
    ...collar(9,32,18,4)]],
  ['chemCondenser',condenser()],['chemReflux',condenser('bulbs')],['chemCoil',condenser('coil')],
  ['chemBurette',[
    glass(...round(-5,-28,10,42,1.6)),glass(M(-3,14),L(3,14),L(3,32),L(0,36),L(-3,32),Z),
    metal(...round(-10,16,20,5,2)),shine(M(-2,-25),L(-2,12)),
    ...[-22,-16,-10,-4,2,8].map(y=>seam(M(1,y),L(4,y)))]],
  ['chemVolPipette',[glass(M(-2,-30),L(2,-30),L(2,-10),C(9,-6,9,6,2,10),L(2,31),L(0,36),
    L(-2,31),L(-2,10),C(-9,6,-9,-6,-2,-10),Z),shine(M(-1,-8),Q(-6,-2,-4,4)),P('accent',null,M(-6,-15),L(6,-15))]],
  ['chemMicropipette',[metal(...round(-8,-25,16,31,4)),metal(...round(-4,-32,8,7,2)),
    P('accent','accentFill',...round(-6,-12,12,9,1.6)),T(0,-8,'µL',6),glass(M(-3,6),L(3,6),L(2,28),L(0,36),L(-2,28),Z)]],
  ['chemStopper',[P('outline','frost',M(-11,0),L(11,0),L(7,18),L(-7,18),Z),metal(...round(-8,-11,16,11,2)),
    ...[-5,-1,3].map(x=>seam(M(x,3),L(x-2,15)))]],
  ['chemProbeAdapter',[metal(...round(-8,-11,16,10,2)),P('outline','frost',M(-10,-1),L(10,-1),L(6,15),L(-6,15),Z),
    shine(M(-6,1),L(-3,12)),edge(0,-36,0,-11)]],
  ['chemSeptumJoint',[metal(...round(-11,-10,22,11,2)),P('outline','frost',M(-9,1),L(9,1),L(6,18),L(-6,18),Z),
    P('accent','accentFill',...round(-8,-10,16,3,1)),glass(M(-6,18),L(6,18),L(4,36),L(-4,36),Z),shine(M(-5,3),L(-3,15)),edge(0,-36,0,-10)]],
  ['chemJointNeck',[glass(...round(-7,-36,14,72,2)),shine(M(-4,-30),L(-4,27)),seam(M(-7,-32),L(7,-32),M(-7,32),L(7,32))]],
  ['chemClamp',[edge(-36,0,-13,0),metal(...round(-16,-6,9,12,2)),edge(-7,-2,17,-12),edge(-7,2,17,12),
    P('outline','accentFill',...round(16,-16,12,6,2)),P('outline','accentFill',...round(16,10,12,6,2))]],
  ['chemMantle',[P('outline','warm',M(-25,-36),C(-20,-17,20,-17,25,-36),L(28,-19),Q(25,-10,17,-8),
    L(-17,-8),Q(-25,-10,-28,-19),Z),
    metal(...round(-28,-9,56,26,4)),P('detail','screen',...round(-21,-4,30,11,2)),T(-6,2,'CHAUFFE',6.6,'display'),
    E('detail','panel',19,2,5,5),E(null,'accent',-18,12,1.8,1.8),seam(M(-26,18),L(26,18))]],
  ['chemStirrer',[metal(...round(-27,-13,54,30,4)),P('outline','shadow',...round(-28,-15,56,6,2)),
    P('detail','screen',...round(-20,-5,29,12,2)),T(-5,1,'AGITATION',6.4,'display'),
    E('detail','panel',19,1,6,6),E(null,'accent',-18,12,1.8,1.8)]],
  ['chemHotplate',[metal(...round(-27,-13,54,30,4)),P('outline','warm',...round(-28,-15,56,6,2)),
    P('detail','screen',...round(-20,-5,29,12,2)),T(-5,1,'CHAUFFE',6.6,'display'),
    E('detail','panel',19,1,6,6),E(null,'accent',-18,12,1.8,1.8)]],
  ['chemStand',[metal(...round(-28,23,51,7,3)),metal(...round(-21,-29,4,52,1)),
    edge(-17,-24,24,-24),edge(-17,0,24,0),E('outline','panel',-19,-24,4,4),E('outline','panel',-19,0,4,4)]]
]);

const leads=[edge(-36,0,-18,0),edge(18,0,36,0)];
const badge=(label)=>{
  const sine=[{...P('accent',null,M(-12,0),C(-8,-10,-4,-10,0,0),C(4,10,8,10,12,0)),fixed:true}];
  return [...leads,E('outline','paper',0,0,18,18),...(label==='∿'?sine:[T(0,0,label,15)])];
};
const arrowHead=(x,y)=>[P('outline',null,M(x-6,y-4),L(x,y),L(x-6,y+4))];
const band=(x,y,w,h,t)=>[metal(...round(x,y,w,h,4)),P('accent','accentFill',...round(x+5,y+5,w-10,h-10,2)),T(x+w/2,y+h/2,t,10)];
const coil=[stroke(M(-36,0),L(-18,0),C(-18,-12,-9,-12,-9,0),C(-9,-12,0,-12,0,0),
  C(0,-12,9,-12,9,0),C(9,-12,18,-12,18,0),L(36,0))];
const clipDiode=[...leads,edge(-18,0,-10,0),edge(10,0,18,0),
  P('outline','accentFill',M(-10,-8),L(10,0),L(-10,8),Z),edge(10,-11,10,11)];
const triangularOpamp=[
  P('outline','accentFill',M(-18,-24),L(-18,24),L(24,0),Z),
  edge(-36,-12,-18,-12),edge(-36,12,-18,12),edge(24,0,36,0),
  T(-11,-12,'−',11),T(-11,12,'+',11)
];
const europeanOpamp=[
  stroke(...round(-21,-25,42,50,0)),
  edge(-36,-12,-21,-12),edge(-36,12,-21,12),edge(21,0,36,0),
  stroke(M(-7,-17),L(-3,-14),L(-7,-11),Z),T(5,-14,'∞',12),
  T(-14,-12,'−',11),T(-14,12,'+',11)
];
const physicalArt=new Map([
  ['resistor',[...leads,stroke(M(-18,-7),L(18,-7),L(18,7),L(-18,7),Z)]],
  ['variable',[...leads,stroke(M(-18,-7),L(18,-7),L(18,7),L(-18,7),Z),
    P('accent',null,M(-11,14),L(12,-14),L(5,-13),M(12,-14),L(12,-7))]],
  ['capacitor',[edge(-36,0,-4,0),edge(4,0,36,0),edge(-4,-13,-4,13),edge(4,-13,4,13)]],
  ['polarcap',[edge(-36,0,-4,0),edge(4,0,36,0),edge(-4,-13,-4,13),stroke(M(6,-13),Q(1,0,6,13)),T(-12,-12,'+',9,'accent')]],
  ['inductor',coil],['battery',[edge(-36,0,-5,0),edge(5,0,36,0),edge(-5,-14,-5,14),edge(5,-8,5,8),T(-14,-13,'+',9,'accent')]],
  ['ac',badge('∿')],['dc',[...leads,E('outline','paper',0,0,18,18),stroke(M(-12,0),L(-5,0),M(5,0),L(12,0),M(8.5,-3.5),L(8.5,3.5))]],['current',[...leads,E('outline','paper',0,0,18,18),stroke(M(-10,0),L(10,0),L(4,-4),M(10,0),L(4,4))]],['ammeter',badge('A')],['voltmeter',badge('V')],
  ['ohmmeter',badge('Ω')],['motor',badge('M')],['generator',badge('G')],['wattmeter',badge('W')],
  ['bulb',[...leads,E('outline','warm',0,0,17,17),edge(-11,-11,11,11),edge(-11,11,11,-11)]],
  ['diode',clipDiode],['led',[...clipDiode,P('accent',null,M(3,-11),L(14,-22),L(9,-21),M(13,-9),L(24,-20),L(19,-19))]],
  ['photo',[...clipDiode,P('accent',null,M(12,-22),L(2,-12),L(7,-13),M(21,-21),L(11,-11),L(16,-12))]],
  ['opamp',europeanOpamp],
  ['opampPower',[...europeanOpamp,edge(0,-36,0,-25),edge(0,25,0,36),T(7,-20,'+',7),T(7,19,'−',7)]],
  ['opampTriangle',triangularOpamp],
  ['junction',[E(null,'outline',0,0,2.7,2.7)]],
  ['scopeSignal',[metal(...round(-21,-20,42,40,4)),P('detail','screen',...round(-15,-12,29,23,2)),
    P('accent',null,M(-12,4),L(-6,4),L(-6,-6),L(2,-6),L(2,4),L(9,4),L(9,-6),L(11,-6)),
    edge(-36,-12,-21,-12),edge(-36,12,-21,12),E(null,'detail',-9,15,1.4,1.4),E(null,'detail',-3,15,1.4,1.4)]],
  ['terminalIn',[E('outline','paper',-3,0,4,4),edge(1,0,36,0)]],
  ['terminalOut',[E('outline','paper',3,0,4,4),edge(-36,0,-1,0)]],
  ['refV',[...band(-23,-10,30,20,'Vref'),edge(7,0,36,0)]],
  ['functionGenerator',[...band(-22,-16,44,32,'GBF'),edge(22,0,36,0)]],
  ['block',[metal(...round(-23,-16,46,32,3)),P(null,'shadow',M(-22,8),L(22,8),L(22,13),Q(21,15,18,15),L(-18,15),Q(-22,15,-22,13),Z),
    edge(-36,0,-23,0),edge(23,0,36,0),shine(M(-18,-12),L(17,-12))]],
  ['spring',[stroke(M(-36,0),L(-24,0),L(-18,-9),L(-12,9),L(-6,-9),L(0,9),L(6,-9),L(12,9),L(18,-9),L(24,0),L(36,0))]],
  ['damper',[edge(-36,0,-7,0),metal(...round(-8,-10,3,20,1)),stroke(M(-13,-12),L(15,-12),Q(18,-12,18,-9),L(18,9),Q(18,12,15,12),L(-13,12)),edge(18,0,36,0)]],
  ['lever',[P('outline','panel',M(-36,-2),L(36,-2),L(36,2),L(-36,2),Z),metal(M(0,3),L(-11,19),L(11,19),Z),
    seam(M(-16,21),L(16,21))]],
  ['pivot',[edge(0,-36,0,-7),E('outline','paper',0,0,7,7),metal(M(0,7),L(-13,25),L(13,25),Z),edge(-16,25,16,25),edge(0,25,0,36)]],
  ['pulley',[E('outline','panel',0,0,22,22),E('detail','paper',0,0,17,17),E('outline','accentFill',0,0,5,5),
    edge(0,-36,0,-22),edge(-24,0,-24,36),edge(24,0,24,36)]],
  ['pendulum',[edge(-15,-24,15,-24),edge(0,-36,0,-24),edge(0,-24,17,15),E('outline','accentFill',20,20,8,8),E(null,'accent',0,-24,2.4,2.4)]],
  ['incline',[metal(M(-30,20),L(30,20),L(30,-21),Z),edge(0,20,0,24),
    ...[-20,-10,0,10,20].map(x=>seam(M(x,20),L(x-6,26)))]],
  ['rod',[metal(...round(-36,-3,72,6,1.5))]],
  ['fulcrum',[metal(...round(-5,-36,10,72,1.3)),
    ...[-27,-16,-5,6,17,28,36].map(y=>seam(M(-5,y),L(-13,y-6)))]],
  ['converge',[P('outline','glass',M(0,-28),C(9,-16,9,16,0,28),C(-9,16,-9,-16,0,-28),Z),
    P('accent',null,M(-5,-22),L(0,-28),L(5,-22),M(-5,22),L(0,28),L(5,22))]],
  ['diverge',[P('outline','glass',M(-6,-28),L(6,-28),C(2,-15,2,15,6,28),L(-6,28),C(-2,15,-2,-15,-6,-28),Z),
    P('accent',null,M(-5,-27),L(0,-20),L(5,-27),M(-5,27),L(0,20),L(5,27))]],
  ['mirror',[metal(...round(-2,-25,4,50,1)),...[-21,-12,-3,6,15,24].map(y=>seam(M(2,y),L(9,y-5)))]],
  ['concave',[P('outline','glass',M(8,-27),C(-4,-17,-9,14,8,27),L(11,25),C(-3,12,0,-16,11,-25),Z),
    seam(M(2,-12),L(10,-16),M(-2,2),L(6,-2),M(3,14),L(10,10))]],
  ['beam',[P('outline','glass',M(-15,-15),L(15,-15),L(15,15),L(-15,15),Z),P('accent',null,M(-15,15),L(15,-15))]],
  ['laser',[metal(...round(-25,-11,42,22,4)),edge(17,0,36,0),E('accent','accentFill',3,0,4,4),seam(M(-19,-7),L(-8,-7))]],
  ['screen',[metal(...round(-3,-25,6,50,1)),...[-23,-13,-3,7,17,25].map(y=>seam(M(3,y),L(9,y-4)))]],
  ['slit',[metal(...round(-3,-26,6,21,1)),metal(...round(-3,5,6,21,1))]],
  ['doubleSlit',[metal(...round(-3,-26,6,16,1)),metal(...round(-3,-6,6,12,1)),metal(...round(-3,10,6,16,1))]],
  ['prism',[P('outline','glass',M(-21,17),L(0,-22),L(21,17),Z),shine(M(-14,12),L(0,-15))]],
  ['grating',[metal(...round(-5,-25,10,50,1)),...[-20,-12,-4,4,12,20].map(y=>seam(M(-5,y),L(5,y)))]],
  ['tank',[glass(M(-24,-20),L(-24,21),Q(-24,25,-20,25),L(20,25),Q(24,25,24,21),L(24,-20)),
    fluid(M(-22,2),Q(0,-1,22,2),L(22,21),Q(22,23,20,23),L(-20,23),Q(-22,23,-22,21),Z),edge(0,25,0,36)]],
  ['pump',[...leads,E('outline','glass',0,0,18,18),P('outline','accentFill',M(-7,-8),L(9,0),L(-7,8),Z)]],
  ['valve',[...leads,P('outline','accentFill',M(-18,-10),L(18,10),L(18,-10),L(-18,10),Z),edge(0,0,0,-20),edge(-7,-20,7,-20)]],
  ['manometer',[...leads,E('outline','paper',0,0,18,18),seam(M(-9,6),Q(0,-12,9,6)),P('accent',null,M(0,3),L(5,-5)),T(0,9,'p',7)]],
  ['heater',[metal(...round(-24,-9,48,18,3)),P('accent',null,M(-17,0),L(-12,-3),L(-7,3),L(-2,-3),L(3,3),L(8,-3),L(13,3),L(18,0)),edge(0,-36,0,-9)]],
  ['solenoid',[...coil,edge(0,-36,0,-12)]],
  ['magnet',[P('outline','warm',...round(-25,-13,25,26,2)),P('outline','glass',...round(0,-13,25,26,2)),T(-12,0,'N'),T(12,0,'S')]]
]);

function axisPin([x,y]) {
  const horizontal=Math.abs(x)>=Math.abs(y);
  const a=horizontal?Math.sign(x)*Math.min(25,Math.abs(x)):x,b=horizontal?y:Math.sign(y)*Math.min(17,Math.abs(y));
  return Math.hypot(x-a,y-b)<1?null:edge(x,y,a,b);
}
function machineArt(spec) {
  const mark=spec.glyph.find(sh=>sh.type==='text')?.value;
  if(!mark) return null;
  const labels=spec.glyph.filter(s=>s.type==='text'&&s.value!==mark);
  return [
    ...spec.ports.map(axisPin).filter(Boolean),
    P(null,'shadow',...round(-25,-17,54,40,5)),
    metal(...round(-27,-20,54,40,5)),
    P('detail','screen',...round(-21,-14,41,20,3)),
    T(-.5,-4,mark,Math.min(10,71/Math.max(1,mark.length)),'display'),
    E(null,'accent',-17,13,1.8,1.8),E(null,'detail',-10,13,1.5,1.5),
    seam(M(11,10),L(21,10),M(11,13),L(21,13),M(11,16),L(21,16)),...labels
  ];
}
const styledMachines=new Map();
const benchInstruments=new Set(['detectorLight','scopeSignal','speaker','mic','soundreceiver','ultrasource',
  'ultrareceiver','stringDriver','hall','fluxmeter','daq','frequency','chronograph','counter','multisensor',
  'beamPower','positionSensor','speedSensor','weighing','accelerometer','gatePhysics','functionElectric',
  'rotameter','thermocouple','pt100','thermistor']);
const zigzag=stroke(M(-18,0),L(-15,-7),L(-9,7),L(-3,-7),L(3,7),L(9,-7),L(15,7),L(18,0));
// Additional symbols reuse the same lead geometry as the historical set.
// The other entries are functional diagrams, identified by their mnemonic.
const adjust=P('accent',null,M(-13,15),L(13,-15),L(6,-14),M(13,-15),L(13,-8));
physicalArt.set('ecCVAR',[...physicalArt.get('capacitor'),adjust]);
physicalArt.set('ecCTRM',[...physicalArt.get('capacitor'),edge(-12,14,12,-14),edge(8,-17,16,-11)]);
physicalArt.set('ecLVAR',[...coil,adjust]);
physicalArt.set('ecPTC',[...physicalArt.get('resistor'),stroke(M(-17,13),L(-10,13),L(12,-12)),T(-9,-12,'+T',8)]);
physicalArt.set('ecMOV',[...physicalArt.get('resistor'),stroke(M(-17,13),L(-10,13),L(12,-12)),T(-9,-12,'U',8)]);
physicalArt.set('ecVARI',[...clipDiode.slice(0,3),edge(14,0,18,0),...clipDiode.slice(4),edge(14,-11,14,11)]);
physicalArt.set('ecPUL',[...leads,E('outline','paper',0,0,18,18),stroke(M(-12,6),L(-7,6),L(-7,-6),L(6,-6),L(6,6),L(12,6))]);
physicalArt.set('ecTRI',[...leads,E('outline','paper',0,0,18,18),stroke(M(-13,6),L(-6,-6),L(0,6),L(6,-6),L(13,6))]);
physicalArt.set('ecSAW',[...leads,E('outline','paper',0,0,18,18),stroke(M(-12,6),L(0,-6),L(0,6),L(12,-6),L(12,6))]);
export function schematicArt(key,spec,shape='eu') {
  if(shape==='us'&&(key==='resistor'||key==='variable'))
    return [...leads,zigzag,...physicalArt.get(key).slice(3)];
  const dedicated=spec.domain==='chemistry'?glassArt.get(key):physicalArt.get(key);
  if(dedicated) return dedicated;
  const hasCase=spec.domain==='chemistry'?[2,3,4,5].includes(spec.family):benchInstruments.has(key);
  if(!hasCase) return null;
  if(!styledMachines.has(key)) styledMachines.set(key,machineArt(spec));
  return styledMachines.get(key);
}

const sample=(...path)=>P(null,'liquid',...path);
const water=(...path)=>P('accent','accentFill',...path);
const probeStem=(x,low)=>[metal(...round(x-3,-26,6,low+26,2)),edge(x,-36,x,-26)];
const standArt=(top)=>{
  return [metal(...round(-29,36,58,8,2.5)),metal(...round(-3,top,6,top*-1+37,2)),shine(M(-.7,top+3),L(-.7,33)),seam(M(-26,45),L(27,45))];
};
const beakerFull=[
  ...beaker(),sample(M(-20,5),Q(0,8,20,5),L(19,19),Q(18,22,15,22),L(-15,22),Q(-18,22,-19,19),Z),
  {...seam(M(-19,5),Q(0,8,19,5)),meniscus:true},shine(M(-17,8),L(-16,17)),...[-8,1,10].map(y=>seam(M(12,y),L(18,y)))
];
const sampleFlask=[
  ...erlen(),sample(M(-16,10),Q(0,13,16,10),L(21,19),Q(23,23,18,23),L(-18,23),Q(-23,23,-21,19),Z),
  {...seam(M(-15,10),Q(0,13,15,10)),meniscus:true},shine(M(-16,13),L(-19,19))
];
const receiverDrop=E(null,'accent',0,0,1.6,2.5);
const rowTube=x=>[glass(M(x-6,-23),L(x+6,-23),L(x+6,10),Q(x+6,15,x,15),Q(x-6,15,x-6,10),Z),
  sample(M(x-4,5),L(x+4,5),L(x+4,10),Q(x+4,13,x,13),Q(x-4,13,x-4,10),Z),seam(M(x-7,-23),L(x+7,-23))];
const capBottle=[glass(M(-9,-25),L(9,-25),L(9,-16),Q(23,-13,23,-5),L(23,24),Q(23,28,18,28),L(-18,28),Q(-23,28,-23,24),L(-23,-5),Q(-23,-13,-9,-16),Z),
  metal(...round(-12,-27,24,7,2)),sample(M(-20,7),Q(0,10,20,7),L(20,24),L(-20,24),Z),shine(M(-19,-8),L(-19,3))];

const teachingArt={
  chemBenchStand:standArt(-164),chemTallStand:standArt(-176),chemShortStand:standArt(-72),
  chemBenchClamp:[
    metal(...round(-73,-4,9,10,2)),metal(...round(-65,-2,118,4,1.5)),
    metal(...round(50,-7,14,14,1.5)),seam(M(63,-6),L(68,-6),M(63,6),L(68,6)),seam(M(-70,-9),L(-70,9))
  ],
  chemFunnelRing:[
    metal(...round(-85,-4,9,8,2)),metal(...round(-77,-2,127,4,1.5)),
    E('outline','panel',73,0,22,6),E('outline','paper',73,0,17,3)
  ],
  chemDrops:[receiverDrop,E(null,'accent',0,-8,1.3,1.8),E(null,'accent',0,9,1.5,2.1)],
  chemLongBurette:[
    glass(...round(-6,-76,12,126,2)),sample(M(-4,-49),Q(0,-47,4,-49),L(4,47),L(-4,47),Z),
    glass(M(-4,50),L(4,50),L(2,69),L(0,78),L(-2,69),Z),
    metal(...round(-13,54,26,6,2)),E('detail','accentFill',0,57,3.8,3.8),
    ...Array.from({length:15},(_,i)=>seam(M(i%2?2:0,-67+i*7),L(6,-67+i*7))),
    shine(M(-4,-70),L(-4,-51)),shine(M(-2,-39),L(-2,44))
  ],
  chemGravityFunnel:[
    glass(M(-24,-34),L(24,-34),L(4,-2),L(4,44),L(-4,48),L(-4,-2),Z),
    P('detail','warm',M(-20,-31),L(20,-31),L(0,-5),Z),
    seam(M(-11,-28),L(0,-10),L(11,-28)),seam(M(-3,4),L(-3,43)),shine(M(2,7),L(2,40))
  ],
  chemSeparatedTube:[
    glass(M(-10,-25),L(10,-25),L(9,12),L(0,29),L(-9,12),Z),
    sample(M(-7,-8),Q(0,-6,7,-8),L(6,12),L(0,24),L(-6,12),Z),
    P('detail','warm',M(-4,19),L(4,19),L(0,26),Z),shine(M(-8,-20),L(-7,-12))
  ],
  chemCalorimeter:[
    metal(...round(-40,-31,80,65,6)),glass(...round(-32,-26,64,52,4)),
    sample(M(-30,-5),Q(0,-2,30,-5),L(30,20),Q(29,24,24,24),L(-24,24),Q(-29,24,-30,20),Z),
    seam(M(-29,-5),Q(0,-2,29,-5)),metal(...round(-43,-32,86,8,2)),
    ...[-1,1].flatMap(side=>[-14,0,14].map(y=>seam(M(side*34,y+4),L(side*38,y))))
  ],
  chemVacGuard:[
    glass(M(-12,-19),L(12,-19),L(12,-13),Q(24,-9,24,0),L(24,28),Q(24,32,18,32),L(-18,32),Q(-24,32,-24,28),L(-24,0),Q(-24,-9,-12,-13),Z),
    metal(...round(-15,-24,30,7,2)),
    stroke(M(-36,0),L(-29,0),L(-29,-31),L(-7,-31),L(-7,14)),stroke(M(36,0),L(29,0),L(29,-31),L(7,-31),L(7,-11)),
    shine(M(-20,5),L(-20,22))
  ],
  chemStepArrow:[P('accent',null,M(-21,0),L(19,0),M(11,-6),L(19,0),L(11,6))],
  chemTlcDevelopment:[
    glass(...round(-32,-42,64,87,4)),metal(...round(-35,-44,70,6,2)),
    metal(...round(-16,-32,32,72,2)),sample(M(-29,31),L(29,31),L(29,42),L(-29,42),Z),
    P('detail',null,M(-15,20),L(15,20),M(-15,-18),L(15,-18)),E(null,'hot',-7,1,3,2.4),E(null,'hot',7,11,3,2.4),
    shine(M(-28,-26),L(-28,25))
  ],
  chemIceBath:[
    glass(M(-54,-18),L(54,-18),L(50,29),Q(48,34,42,34),L(-42,34),Q(-48,34,-50,29),Z),
    sample(M(-51,-7),Q(0,-3,51,-7),L(49,27),Q(46,31,42,31),L(-42,31),Q(-46,31,-49,27),Z),
    ...[-36,34].flatMap(x=>[glass(M(x-10,3),L(x+7,-1),L(x+10,12),L(x-7,15),Z),
      glass(M(x-8,20),L(x+5,16),L(x+9,26),L(x-4,30),Z)])
  ],
  chemCrystallizingFlask:[
    ...sampleFlask,...[[-12,16],[-6,20],[5,18],[13,17],[2,22]].map(([x,y])=>P('detail','paper',M(x-1.6,y),L(x,y-2.6),L(x+1.6,y),L(x,y+2.6),Z))
  ],
  chemBlankCuvette:[glass(...round(-11,-22,22,44,2)),sample(M(-8,-3),L(8,-3),L(8,19),L(-8,19),Z),shine(M(-7,-16),L(-7,15))],
  chemAnalyteCuvette:[glass(...round(-11,-22,22,44,2)),P(null,'warm',M(-8,-3),L(8,-3),L(8,19),L(-8,19),Z),shine(M(-7,-16),L(-7,15))],
  chemSampleFlask:sampleFlask,
  chemSampleBeaker:beakerFull,
  chemSamplePH:beakerFull,
  chemCollectBeaker:beakerFull,
  chemFlatStirrer:[
    metal(...round(-32,-18,64,5,2)),metal(...round(-30,-12,60,28,5)),
    P('detail','screen',...round(-23,-7,28,12,2)),T(-9,-1,'RPM',7,'display'),
    E('outline','panel',19,2,6,6),E(null,'accent',-22,11,1.6,1.6),seam(M(-23,17),L(23,17))
  ],
  chemDippedPH:[...probeStem(0,24),glass(...round(-4,21,8,13,4)),shine(M(-2,24),L(-2,30)),seam(M(-3,-19),L(3,-19))],
  chemDippedCond:[edge(0,-36,0,-24),metal(...round(-8,-24,16,12,3)),edge(-5,-12,-5,32),edge(5,-12,5,32),seam(M(-5,25),L(5,25))],
  chemFilledRound:[
    ...roundFlask(),
    sample(M(-18,11),Q(0,15,18,11),C(17,21,9,27,0,27),C(-9,27,-17,21,-18,11),Z),
    {...seam(M(-16,11),Q(0,14,16,11)),meniscus:true},shine(M(-15,16),Q(-12,22,-8,24)),metal(...round(-5,24,10,2.8,1.4))
  ],
  chemSoxhletFull:[
    glass(M(-7,-36),L(7,-36),L(7,-25),Q(18,-23,18,-15),L(18,17),Q(18,25,7,26),L(7,36),L(-7,36),
      L(-7,26),Q(-18,25,-18,17),L(-18,-15),Q(-18,-23,-7,-25),Z),
    sample(M(-15,4),L(15,4),L(15,17),Q(14,24,6,24),L(-6,24),Q(-14,24,-15,17),Z),
    P('detail','warm',...round(-10,-13,20,30,4)),...[-6,0,6].map(x=>E(null,'detail',x,9,1.5,1.5)),
    P('outline',null,M(-17,20),L(-25,20),L(-25,-20),L(-13,-20)),
    P('accent',null,M(5,18),L(5,-9),Q(5,-13,11,-13),Q(24,-13,24,-5),L(24,22),L(8,29)),
    seam(M(-7,-32),L(7,-32),M(-7,32),L(7,32)),shine(M(-15,-12),L(-15,0))
  ],
  chemColdFeed:[P('accent',null,M(1,0),L(-36,0),M(-26,-6),L(-36,0),L(-26,6)),metal(...round(1,-8,21,15,2)),edge(12,-8,12,-21),edge(5,-21,19,-21)],
  chemColdDrain:[P('accent',null,M(-36,0),L(-4,0),L(7,12),L(26,12),M(18,7),L(26,12),L(18,17)),
    seam(M(-6,23),Q(3,19,12,23),Q(20,26,29,22))],
  chemSlopedHead:[
    glass(M(-7,-36),L(7,-36),L(7,-6),L(38,7),L(42,8),L(42,16),L(35,15),L(7,3),L(7,36),L(-7,36),Z),
    shine(M(-4,-31),L(-4,29)),seam(M(-7,32),L(7,32),M(37,8),L(37,14))
  ],
  chemInsetThermometer:[
    glass(...round(-5,-45,10,78,3)),metal(...round(-8,-16,16,6,1.6)),E('detail','glass',0,33,5,6),
    P('hot',null,M(0,33),L(0,1)),E(null,'hot',0,34,2,2.6),
    ...[-37,-31,-25,-19,-7,0,7].map(y=>seam(M(2,y),L(5,y)))
  ],
  chemSlopedCondenser:[
    glass(M(-54,-24),L(76,20),Q(81,22,79,28),L(75,41),Q(73,46,67,44),L(-61,0),
      Q(-67,-2,-65,-8),L(-62,-20),Q(-61,-26,-54,-24),Z),
    glow(M(-60,-4),L(76,42),L(78,36),L(-58,-10),Z),
    glass(M(-32,-29),L(-32,-37),L(-20,-37),L(-20,-15),L(-32,-19),Z),
    glass(M(42,33),L(42,42),L(54,42),L(54,34),Z),
    glass(M(-66,-22),L(-57,-20),L(77,28),L(90,31),L(90,39),L(76,36),L(-60,-13),L(-66,-16),Z),
    seam(M(-63,-21),L(-63,-16),M(86,31),L(86,38)),shine(M(-55,-20),L(70,23)),
    seam(M(-31,-34),L(-21,-34),M(43,39),L(53,39))
  ],
  chemReceivingBend:[
    glass(M(-30,-16),L(-10,-10),Q(6,-6,6,9),L(6,32),L(0,36),L(-6,32),L(-6,9),Q(-6,3,-15,1),L(-30,-8),Z),
    seam(M(-27,-15),L(-27,-8)),shine(M(-22,-9),Q(1,-5,3,13),L(3,28)),
    glass(M(2,5),L(17,-4),L(30,-4),L(30,3),L(20,3),L(6,11),Z),
    seam(M(27,-4),L(27,3))
  ],
  chemLongVigreux:[
    glass(M(-7,-60),L(7,-60),L(7,-45),L(13,-39),L(13,40),L(7,46),L(7,60),L(-7,60),L(-7,46),
      L(-13,40),L(-13,-39),L(-7,-45),Z),
    ...[-32,-11,10,31].flatMap(y=>[stroke(M(-13,y-8),L(4,y),L(-13,y+4)),stroke(M(13,y-5),L(0,y+1),L(13,y+7))]),
    shine(M(-9,-37),L(-9,36)),seam(M(-7,-56),L(7,-56),M(-7,56),L(7,56))
  ],
  chemHeavyKitasato:[
    ...erlen(true),
    sample(M(-17,11),Q(0,13,17,11),L(21,20),Q(22,23,18,23),L(-18,23),Q(-22,23,-21,20),Z),
    stroke(M(-21,22),Q(0,25,21,22)),glass(...round(-7,-36,14,9,2)),seam(M(-6,-33),L(6,-33))
  ],
  chemSepPhases:[
    glass(M(-5,-46),L(5,-46),L(5,-34),C(5,-29,18,-28,18,-12),C(18,6,3,14,3,25),L(3,52),L(0,56),
      L(-3,52),L(-3,25),C(-3,14,-18,6,-18,-12),C(-18,-28,-5,-29,-5,-34),Z),
    sample(M(-15,-11),Q(0,-8,15,-11),C(16,-1,8,7,3,14),L(-3,14),C(-8,7,-16,-1,-15,-11),Z),
    P(null,'warm',M(-14,-17),Q(0,-15,14,-17),Q(16,-13,15,-11),Q(0,-8,-15,-11),Q(-16,-13,-14,-17),Z),
    {...seam(M(-14,-11),Q(0,-8,14,-11)),meniscus:true},metal(...round(-11,30,22,7,2)),shine(M(-12,-22),Q(-15,-11,-13,-4))
  ],
  chemPackedColumn:[
    glass(M(-12,-78),L(12,-78),L(12,44),L(5,52),L(5,78),L(0,81),L(-5,78),L(-5,52),L(-12,44),Z),
    sample(M(-9,-61),L(9,-61),L(9,-34),L(-9,-34),Z),
    P('detail','warm',...round(-9,-33,18,70,2)),P(null,'warm',...round(-9,38,18,5,1)),
    ...[-23,-10,3,16,28].flatMap((y,i)=>[-5,1,5].map(x=>E(null,'detail',x,y+(i&&x<0?2:0),.7,.7))),
    metal(...round(-12,60,24,6,2)),shine(M(-9,-73),L(-9,-61)),seam(M(-8,-33),L(8,-33))
  ],
  chemTubeRackCollection:[
    metal(...round(-43,-14,86,7,2)),metal(...round(-43,21,86,7,2)),
    edge(-41,-7,-41,21),edge(41,-7,41,21),...[-24,0,24].flatMap(rowTube)
  ],
  chemHplcBottle:[...capBottle,edge(0,28,0,36)],
  chemWasteBottle:[...capBottle,edge(0,-36,0,-27)],
  chemInjector:[metal(...round(-27,-19,54,38,4)),E('outline','accentFill',0,0,10,10),
    edge(-36,0,-10,0),edge(10,0,36,0),seam(M(-4,3),Q(2,-8,5,3)),T(0,14,'BOUCLE',6)],
  chemHplcColumn:[edge(-36,0,-27,0),edge(27,0,36,0),metal(...round(-27,-8,54,16,2)),
    ...[-21,-18,18,21].map(x=>seam(M(x,-7),L(x,7))),shine(M(-16,-4),L(16,-4))],
  chemDADLiquid:[metal(...round(-27,-19,54,38,4)),P('detail','screen',...round(-21,-13,42,19,3)),T(0,-4,'UV / DAD',8),
    edge(-36,0,-27,0),edge(27,0,36,0),edge(0,19,0,36),E(null,'accent',-18,12,1.6,1.6)],
  chemClearCell:[
    glass(M(-29,-18),L(-26,29),Q(-26,34,-23,34),L(25,34),Q(29,34,29,29),L(32,-18)),
    sample(M(-26,3),Q(0,5,29,3),L(27,29),Q(27,32,24,32),L(-22,32),Q(-24,32,-24,29),Z),
    P('hot',null,M(-36,-24),L(-15,-24),L(-15,24)),
    P('accent',null,M(-36,-8),L(1,-8),L(1,24)),
    P('outline',null,M(-36,8),L(16,8),L(16,25)),
    T(-15,-32,'ET',7),T(1,-32,'Réf.',7),T(19,-32,'CE',7)
  ],
  chemClearGelTank:[
    glass(...round(-33,-23,66,46,6)),P('detail','glass',...round(-28,-19,56,38,4)),
    P('detail','accentFill',...round(-17,-14,33,28,2)),
    ...[-10,-4,2,8].map(y=>metal(...round(-13,y,4,2,1))),
    edge(-36,0,-25,0),edge(25,0,36,0),P('hot',null,M(24,-14),L(24,14)),P('accent',null,M(-24,-14),L(-24,14)),
    T(-24,-29,'−',9),T(24,-29,'+',9)
  ]
};
for(const [key,value] of Object.entries(teachingArt)) glassArt.set(key,value);

function reflectGlass(shapes) {
  return shapes.map(shape=>shape.type==='path'?{
    ...shape,commands:shape.commands.map(([command,...coords])=>[command,...coords.map((value,i)=>i%2?value:-value)])
  }:{...shape,x:-shape.x});
}
glassArt.set('chemRefluxLeft',reflectGlass(condenser('bulbs')));
glassArt.set('chemColdFeedLeft',reflectGlass(teachingArt.chemColdFeed));
glassArt.set('chemColdDrainLeft',reflectGlass(teachingArt.chemColdDrain));

// Planar conventions from the TikZPhysics and Physketch manuals.
// Coordinates match the shared anchors so displayed contacts remain exact.
export function mechanicalSchematic(key,spec,{sideLeads=false,routedRope=false}={}) {
  const hatch=(a,b,c,d)=>P('detail',null,M(a,b),L(c,d));
  switch(key) {
    case 'block':
      return [P('outline','panel',M(-22,-17),L(22,-17),L(22,17),L(-22,17),Z),
        ...(sideLeads?[edge(-36,0,-22,0),edge(22,0,36,0)]:[])];
    case 'incline':
      return [P('outline','panel',M(-30,20),L(30,-21),L(30,20),Z),edge(0,20,0,24),
        ...[-25,-15,-5,5,15,25].map(x=>hatch(x,21,x-5,28))];
    case 'fulcrum':
      return [edge(0,-36,0,36),...[-32,-22,-12,-2,8,18,28,36].map(y=>hatch(0,y,-8,y+7)),
        ...(sideLeads?[edge(-36,0,36,0)]:[])];
    case 'mechanicalPoint': return [E('outline','outline',0,0,2.4,2.4)];
    case 'pulley':
      return [E('outline','paper',0,0,22,22),E('detail',null,0,0,16.5,16.5),
        edge(0,-36,0,-3),E('outline','panel',0,0,3.8,3.8),
        ...(sideLeads&&!routedRope?[edge(-24,0,-24,36),edge(24,0,24,36)]:[])];
    case 'pivot':
      return [edge(0,-36,0,-5),P('outline','panel',M(0,1),L(-13,24),L(13,24),Z),
        E('outline','paper',0,0,5,5),edge(-17,24,17,24),edge(0,24,0,36),
        ...[-11,-2,7,16].map(x=>hatch(x,24,x-5,30))];
    case 'rod': return [P('outline','panel',M(-36,-3),L(36,-3),L(36,3),L(-36,3),Z)];
    case 'spring': case 'damper': case 'rope': case 'lever': case 'axis':
    case 'weight': case 'force': case 'velocity': case 'gear': case 'mechanicalEnd': return spec.glyph;
    default: return null;
  }
}

// Les lèvres et les axes arrivent aux coordonnées locales des deux ports.
glassArt.set('chemVigreux',[
  glass(M(-4,-36),L(4,-36),L(4,-28),L(8,-24),L(8,24),L(4,28),L(4,36),
    L(-4,36),L(-4,28),L(-8,24),L(-8,-24),L(-4,-28),Z),
  ...[-17,-5,7].flatMap(y=>[stroke(M(-8,y-4),L(2,y),L(-8,y+3)),stroke(M(8,y+1),L(-2,y+5),L(8,y+8))]),
  shine(M(-5,-21),L(-5,21)),seam(M(-4,-32),L(4,-32),M(-4,32),L(4,32))
]);
glassArt.set('chemColumn',[
  glass(M(-10,-36),L(10,-36),L(10,15),L(3,20),L(3,36),L(-3,36),L(-3,20),L(-10,15),Z),
  P('detail','warm',...round(-8,-9,16,22,1)),seam(M(-8,10),L(8,10)),
  metal(...round(-9,21,18,5,2)),shine(M(-7,-32),L(-7,-13)),seam(M(-10,-33),L(10,-33))
]);
