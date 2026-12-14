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
    P('accent','accentFill',...round(-8,-10,16,3,1)),shine(M(-5,3),L(-3,15)),edge(0,-36,0,-10)]],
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
const opamp=[
  P('outline','accentFill',M(-18,-24),L(-18,24),L(24,0),Z),
  edge(-36,-12,-18,-12),edge(-36,12,-18,12),edge(24,0,36,0),
  T(-11,-12,'−',11),T(-11,12,'+',11)
];
const physicalArt=new Map([
  ['resistor',[...leads,metal(...round(-18,-6.8,36,13.6,1)),seam(M(-15,-4),L(15,-4))]],
  ['variable',[...leads,metal(...round(-18,-6.6,36,13.2,1.1)),
    P('accent',null,M(-11,14),L(12,-14),L(5,-13),M(12,-14),L(12,-7))]],
  ['capacitor',[edge(-36,0,-4,0),edge(4,0,36,0),edge(-4,-13,-4,13),edge(4,-13,4,13)]],
  ['polarcap',[edge(-36,0,-4,0),edge(4,0,36,0),edge(-4,-13,-4,13),stroke(M(6,-13),Q(1,0,6,13)),T(-12,-12,'+',9,'accent')]],
  ['inductor',coil],['battery',[edge(-36,0,-5,0),edge(5,0,36,0),edge(-5,-14,-5,14),edge(5,-8,5,8),T(-14,-13,'+',9,'accent')]],
  ['ac',badge('∿')],['dc',badge('±')],['current',badge('→')],['ammeter',badge('A')],['voltmeter',badge('V')],
  ['ohmmeter',badge('Ω')],['motor',badge('M')],['generator',badge('G')],['wattmeter',badge('W')],
  ['bulb',[...leads,E('outline','warm',0,0,17,17),edge(-11,-11,11,11),edge(-11,11,11,-11)]],
  ['diode',clipDiode],['led',[...clipDiode,P('accent',null,M(3,-11),L(14,-22),L(9,-21),M(13,-9),L(24,-20),L(19,-19))]],
  ['photo',[...clipDiode,P('accent',null,M(12,-22),L(2,-12),L(7,-13),M(21,-21),L(11,-11),L(16,-12))]],
  ['opamp',opamp],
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
export function schematicArt(key,spec) {
  const dedicated=spec.domain==='chemistry'?glassArt.get(key):physicalArt.get(key);
  if(dedicated) return dedicated;
  const hasCase=spec.domain==='chemistry'?[2,3,4,5].includes(spec.family):benchInstruments.has(key);
  if(!hasCase) return null;
  if(!styledMachines.has(key)) styledMachines.set(key,machineArt(spec));
  return styledMachines.get(key);
}
