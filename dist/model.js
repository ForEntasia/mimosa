import {missingImage} from './images.js';
import {unknownFields} from './objets.js';
import {validTips} from './mechanics.js';
import {validateMount} from './mounts.js';
import {validateLanePlate} from './chromatography.js';
import {periodicElements} from './periodic.js';

export const elements = {
  C:[12.011,4], H:[1.008,1], N:[14.007,3], O:[15.999,2], F:[18.998,1], P:[30.974,3,5],
  S:[32.06,2,4,6], Cl:[35.45,1], Br:[79.904,1], I:[126.904,1], B:[10.81,3],
  Si:[28.085,4], Na:[22.990,0,1], K:[39.098,0,1], Li:[6.94,0,1], Mg:[24.305,0,2],
  Ca:[40.078,0,2], Fe:[55.845,0,2,3], Zn:[65.38,0,2], Cu:[63.546,0,1,2], Se:[78.971,2,4,6],
  Al:[26.982,0,3], Ag:[107.868,0,1], Pt:[195.084,0,2,4], Pd:[106.42,0,2,4],
  Be:[9.0122,0,2], Sr:[87.62,0,2], Ba:[137.327,0,2], Ti:[47.867,0,2,3,4], V:[50.942,0,2,3,4,5],
  Cr:[51.996,0,2,3,6], Mn:[54.938,0,2,3,4,6,7], Co:[58.933,0,2,3], Ni:[58.693,0,2,3], Cd:[112.414,0,2],
  Hg:[200.592,0,1,2], Sn:[118.710,0,2,4], Pb:[207.2,0,2,4], Mo:[95.95,0,2,3,4,5,6], W:[183.84,0,4,5,6],
  Au:[196.967,0,1,3], As:[74.922,3,5], Bi:[208.980,0,3,5], He:[4.003,0], Ne:[20.180,0], Ar:[39.948,0],
  Kr:[83.798,0,2], Xe:[131.293,0,2,4,6,8]
};
export const mostAbundant={
  H:1.00782503223,B:11.00930536,C:12,N:14.00307400443,O:15.99491461957,F:18.99840316273,
  Li:7.0160034366,Na:22.989769282,Mg:23.985041697,Al:26.98153853,Si:27.97692653465,
  P:30.97376199842,S:31.9720711744,Cl:34.968852682,K:38.9637064864,Ca:39.962590863,
  Fe:55.93493633,Cu:62.92959772,Zn:63.92914201,Se:79.9165218,Br:78.9183376,
  Pd:105.9034804,Ag:106.9050916,I:126.9044719,Pt:194.9647917
};
export const explicitMass={
  '1H':mostAbundant.H,'2H':2.01410177812,'3H':3.01604928199,'10B':10.01293695,'11B':mostAbundant.B,
  '12C':12,'13C':13.00335483507,'14C':14.0032419884,'14N':mostAbundant.N,'15N':15.00010889888,
  '16O':mostAbundant.O,'17O':16.9991317565,'18O':17.99915961286,'19F':mostAbundant.F,
  '31P':mostAbundant.P,'32S':mostAbundant.S,'33S':32.9714589098,'34S':33.967867004,
  '35Cl':mostAbundant.Cl,'37Cl':36.965902602,'79Br':mostAbundant.Br,'81Br':80.9162897,'127I':mostAbundant.I
};
export const modeledValences = new Set(Object.keys(elements));
for (const entry of periodicElements) {
  elements[entry.symbol] ??= [Number(entry.mass.replace(/[\[\]\s]/g,'')),0];
}
export const atomicNumbers = Object.fromEntries(periodicElements.map(({symbol,z})=>[symbol,z]));
export const uid = () => globalThis.crypto?.randomUUID?.() ?? (Date.now().toString(36)+Math.random().toString(36).slice(2));
export const blank = (title='Sans titre') => ({version:1,title,atoms:[],bonds:[],items:[]});
export const atom = (x,y,el='C',extra={}) => ({id:uid(),x,y,el,charge:0,...extra});
export const bond = (a,b,order=1,stereo='') => ({id:uid(),a:a.id??a,b:b.id??b,order,stereo});
export const item = (type,x,y,extra={}) => ({id:uid(),type,x,y,...extra});
export const round = (x,d=0) => Number(x.toFixed(d));
export const orders = [1,2,3,1.5];
export const contactKinds={hydrogen:'Liaison hydrogène',ionic:'Contact ionique',contact:'Contact non covalent',coordination:'Coordination représentée'};
export const wedges = ['','up','down','either'];
export const shapeStyles=['line','arc','curve','polyline','arrowLine','rectangle','rounded','ellipse','polygon','pencil','textbox','table','bracket','callout','image'];
export const pathStyles=['arc','curve','polyline','polygon','pencil'];
export const arrowableShapes=['line','arrowLine','arc','curve','polyline','pencil'];
export const graphicArrowKinds={
  none:'Trait seul',forward:'Pointe ouverte',filled:'Pointe pleine',reverse:'Pointe inversée',
  double:'Deux pointes ouvertes',doubleFilled:'Deux pointes pleines',fishhook:'Demi-flèche',
  fishhookOther:'Demi-flèche opposée',equilibrium:'Équilibre',retro:'Rétrosynthèse',
  resonance:'Mésomérie ↔',bar:'Butée',diamond:'Losange',circle:'Rond terminal'
};
export const shapeNames={line:'Ligne',arc:'Arc',curve:'Courbe libre',polyline:'Polyligne',arrowLine:'Flèche',rectangle:'Rectangle',rounded:'Rectangle arrondi',ellipse:'Ellipse',polygon:'Polygone',pencil:'Crayon',textbox:'Bloc de texte',table:'Tableau',bracket:'Crochets',callout:'Bulle',image:'Image'};
export const graphicsFonts=['Arial','Georgia','monospace'];
export function mapItemGeometry(item,apply) {
  if(['laneplate','physics'].includes(item.style)&&item.type==='shape') {
    // Preserve the vertical migration axis when a larger selection is rotated.
    const [cx,cy]=apply((item.x+item.x2)/2,(item.y+item.y2)/2);
    const [x0,y0]=apply(item.x,item.y),[x1,y1]=apply(item.x2,item.y),[x2,y2]=apply(item.x,item.y2);
    const halfWidth=Math.hypot(x1-x0,y1-y0)/2,halfHeight=Math.hypot(x2-x0,y2-y0)/2;
    Object.assign(item,{x:cx-halfWidth,y:cy-halfHeight,x2:cx+halfWidth,y2:cy+halfHeight});
    return;
  }
  [item.x,item.y]=apply(item.x,item.y);
  if(['shape','arrow'].includes(item.type)) [item.x2,item.y2]=apply(item.x2,item.y2);
  if(item.points) item.points=item.points.map(([x,y])=>apply(x,y));
}
export function moveItem(item,dx,dy) {
  mapItemGeometry(item,(x,y)=>[x+dx,y+dy]);
}
export const atomLabelLimit=16;
export const atomLabelHalf=label=>Math.max(6,Array.from(label).length*5.2);
export function textItemLayout(i) {
  const size=i.textSize??15,lines=i.text.split(/\r\n?|\n/),spacing=size*1.25;
  const width=Math.max(9,...lines.map(line=>Array.from(line).length*size*.78));
  return {size,lines,spacing,width,height:size*1.3+(lines.length-1)*spacing};
}
function orientableItem(i) {
  return ['node','text','plus'].includes(i.type)||i.type==='shape'&&
    !['line','arrowLine','contact',...pathStyles].includes(i.style);
}
export function itemPivot(i) {
  const box=unrotatedItemBounds(i);
  return {x:box.x+box.w/2,y:box.y+box.h/2};
}
export function rotateItemGeometry(i,apply,angle,factor=1) {
  if(!angle||!orientableItem(i)) {mapItemGeometry(i,apply);return;}
  const {x,y}=itemPivot(i),[u,v]=apply(x,y);
  const local=(a,b)=>[u+(a-x)*(i.type==='shape'?factor:1),v+(b-y)*(i.type==='shape'?factor:1)];
  mapItemGeometry(i,local);
  const turn=((i.rotation??0)+angle)%360;
  if(Math.abs(turn)<1e-8) delete i.rotation;
  else i.rotation=turn;
}
export function itemBounds(i) {
  const {x,y,w,h}=unrotatedItemBounds(i);
  if(!i.rotation) return {x,y,w,h};
  const angle=i.rotation*Math.PI/180,c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle));
  const width=w*c+h*s,height=w*s+h*c;
  return {x:x+(w-width)/2,y:y+(h-height)/2,w:width,h:height};
}
function unrotatedItemBounds(i) {
  if(i.type==='shape'&&i.points?.length) {
    const xs=i.points.map(p=>p[0]),ys=i.points.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys);
    return {x,y,w:Math.max(...xs)-x,h:Math.max(...ys)-y};
  }
  if(['shape','arrow'].includes(i.type)) {
    const x=Math.min(i.x,i.x2),y=Math.min(i.y,i.y2);
    return {x,y,w:Math.abs(i.x2-i.x),h:Math.abs(i.y2-i.y)+(i.style==='callout'?15:0)};
  }
  if(i.type==='text') {
    const {size,width,height}=textItemLayout(i);
    return {x:i.x,y:i.y-size*.65,w:width,h:height};
  }
  const w=i.type==='node'?Math.max(52,i.text.length*8.6+24):18;
  return {x:i.x-w/2,y:i.y-16,w,h:32};
}
export function safeImage(value) {
  return typeof value==='string'&&value.length<=2800000&&/^data:image\/(?:png|jpeg|gif|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
}
export const arrowStyles = ['forward','equilibrium','reverse','retro','curved','fishhook','resonance'];
const valenceElectrons = {H:1, B:3, C:4, Si:4, N:5, P:5, O:6, S:6, Se:6, F:7, Cl:7, Br:7, I:7};
const optionalInteger = (value,min,max) => value==null || Number.isInteger(value) && value>=min && value<=max;
const finite = n => typeof n==='number' && Number.isFinite(n) && Math.abs(n)<1e8;
export function bondAppearance(b) {
  const num=(key,min,max)=>{
    const value=b?.[key];
    if(!Number.isFinite(value)||value<min||value>max) throw Error('Valeur d’apparence de liaison hors limites.');
    return value;
  };
  if(!['auto','center','left','right'].includes(b?.side)||!['solid','dash','dot'].includes(b?.stroke)||
    !Number.isInteger(b?.hatches)) throw Error('Style de liaison invalide.');
  return {width:num('width',.5,12),spacing:num('spacing',1,20),wedge:num('wedge',2,20),
    hatches:num('hatches',2,20),opacity:num('opacity',.05,1),side:b.side,stroke:b.stroke};
}
export function validateDoc(input) {
  function assert(value) { if(!value) throw Error('Document Mimosa invalide ou version non prise en charge.'); }
  assert(input?.version===1 && typeof input.title==='string');
  const doc={...unknownFields(input,'document'),...blank(input.title.slice(0,96))};
  if(input.nmrLinks!==undefined){
    assert(Array.isArray(input.nmrLinks)&&input.nmrLinks.length<=2000);
    doc.nmrLinks=input.nmrLinks.map(({x,y,kind,sites})=>{
      assert(Number.isFinite(x)&&Number.isFinite(y)&&['COSY','HSQC','HMBC'].includes(kind)&&Array.isArray(sites)&&sites.length===2&&sites.every(id=>typeof id==='string'&&id.length<=128));
      return {x,y,kind,sites:[...sites]};
    });
  }
  const ids=new Set();
  const colorOf=value=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value)?{color:value}:{};
  for(const name of ['atoms','bonds','items']) {
    assert(Array.isArray(input[name]) && input[name].length<=50000);
    for(const entry of input[name]) {
      assert(entry && typeof entry.id==='string' && entry.id.length<=96 && !ids.has(entry.id));
      ids.add(entry.id);
    }
  }
  for(const a of input.atoms) {
    assert(finite(a.x) && finite(a.y) && Object.hasOwn(elements,a.el) && Number.isInteger(a.charge) && Math.abs(a.charge)<=15);
    assert(a.h==null || (Number.isInteger(a.h) && a.h>=0 && a.h<10));
    assert(a.isotope==null || (Number.isInteger(a.isotope) && a.isotope>0 && a.isotope<=999));
    assert(a.xyz==null || Array.isArray(a.xyz) && a.xyz.length===3 && a.xyz.every(finite));
    assert(a.pairAngles==null || Array.isArray(a.pairAngles) && a.pairAngles.length<=6 && a.pairAngles.every(t=>t==null||finite(t)));
    assert(optionalInteger(a.lonePairs,0,6) && optionalInteger(a.radical,0,2) && optionalInteger(a.map,1,999));
    assert(a.role===undefined||['reactant','product','solvent','catalyst'].includes(a.role));
    assert(a.sdfId===undefined||typeof a.sdfId==='string'&&a.sdfId.length>0&&a.sdfId.length<=128);
    assert(a.sdfData===undefined||a.sdfId&&typeof a.sdfData==='string'&&a.sdfData.length<=1000000&&!/^\$\$\$\$/m.test(a.sdfData));
    assert(a.sdfTitle===undefined||a.sdfId&&typeof a.sdfTitle==='string'&&a.sdfTitle.length<=1000);
    assert(a.showCarbon===undefined||a.el==='C'&&typeof a.showCarbon==='boolean');
    assert(a.displayLabel==null||typeof a.displayLabel==='string'&&a.displayLabel.length<=atomLabelLimit&&!/[\x00-\x1f]/.test(a.displayLabel));
    doc.atoms.push({...unknownFields(a,'atom'),...(a.role?{role:a.role}:{}),...(a.sdfId?{sdfId:a.sdfId}:{}),
      ...(a.sdfData!==undefined?{sdfData:a.sdfData,sdfTitle:a.sdfTitle??''}:{}),...(a.showCarbon!==undefined?{showCarbon:a.showCarbon}:{}),id:a.id,x:a.x,y:a.y,el:a.el,charge:a.charge,aromatic:a.aromatic===true,h:a.h??null,isotope:a.isotope??null,
      xyz:a.xyz??null,pairAngles:a.pairAngles??null,lonePairs:a.lonePairs??null,radical:a.radical??0,map:a.map??null,...(a.displayLabel?.trim()?{displayLabel:a.displayLabel.trim()}:{}),...colorOf(a.color),...(typeof a.abbreviation?.label==='string'&&Array.isArray(a.abbreviation.members)&&a.abbreviation.members.length<=150?{abbreviation:{label:a.abbreviation.label,members:[...a.abbreviation.members]}}:{})});
  }
  const graphIds=new Set(doc.atoms.map(a=>a.id));
  const pairs=new Set();
  for(const b of input.bonds) {
    const key=JSON.stringify([b.a,b.b].sort());
    assert(graphIds.has(b.a) && graphIds.has(b.b) && b.a!==b.b && !pairs.has(key) && orders.includes(b.order) && wedges.includes(b.stereo??''));
    pairs.add(key);
    doc.bonds.push({...unknownFields(b,'bond'),id:b.id,a:b.a,b:b.b,order:b.order,stereo:b.stereo??'',...(b.order===2&&typeof b.ezUnspecified==='boolean'?{ezUnspecified:b.ezUnspecified}:{}),...colorOf(b.color),...(b.appearance!=null?{appearance:bondAppearance(b.appearance)}:{})});
  }
  const edgeIds=new Set(doc.bonds.map(b=>b.id));
  for(const i of input.items) {
    assert(['text','node','arrow','plus','shape'].includes(i.type) && finite(i.x) && finite(i.y));
    if(i.type==='arrow') {
      assert(finite(i.x2) && finite(i.y2) && arrowStyles.includes(i.style));
      assert(i.text==null || typeof i.text==='string' && i.text.length<=240);
      for(const ref of [i.startRef,i.endRef]) if(ref!=null) {
        assert(['atom','bond','pair','radical','newbond'].includes(ref.kind) && typeof ref.id==='string' &&
          (ref.kind==='bond'?edgeIds:graphIds).has(ref.id) &&
          (ref.kind!=='newbond'||ref.id!==ref.other&&graphIds.has(ref.other)) &&
          finite(ref.dx??0) && finite(ref.dy??0) &&
          (ref.kind==='pair'||ref.kind==='radical'?optionalInteger(ref.index,0,7)&&ref.index!=null:true));
      }
      assert(i.curve==null||finite(i.curve)&&Math.abs(i.curve)<=2);
      assert(i.curveScale==null||finite(i.curveScale)&&i.curveScale>=25&&i.curveScale<=190);
      assert(i.textBelow==null || typeof i.textBelow==='string' && i.textBelow.length<=240);
    }
    else if(i.type==='shape') {
      assert(finite(i.x2)&&finite(i.y2)&&(shapeStyles.includes(i.style)||['contact','laneplate','physics'].includes(i.style)));
      if(i.style==='contact') {
        assert(Object.hasOwn(contactKinds,i.contactKind));
        for(const ref of [i.startRef,i.endRef]) if(ref!=null) {
          assert(ref.kind==='atom'&&graphIds.has(ref.id)&&finite(ref.dx??0)&&finite(ref.dy??0));
        }
        assert(!i.startRef||!i.endRef||i.startRef.id!==i.endRef.id);
      }
      if(pathStyles.includes(i.style)) {
        const minimum=['arc','polygon'].includes(i.style)?3:2;
        assert(Array.isArray(i.points)&&i.points.length>=minimum&&i.points.length<=1024&&
          i.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(finite)));
        if(i.style==='arc') assert(i.points.length===3);
      }
      if(['textbox','callout'].includes(i.style)) assert(typeof i.text==='string'&&i.text.length<=2400);
      if(i.style==='table') assert(Array.isArray(i.rows)&&i.rows.length>0&&i.rows.length<=20&&
        i.rows.every(r=>Array.isArray(r)&&r.length===i.rows[0].length&&r.length>0&&r.length<=12&&r.every(v=>typeof v==='string'&&v.length<=120)));
      if(i.style==='image') assert(safeImage(i.image)||missingImage(i.image));
      if(i.tips!=null) assert(arrowableShapes.includes(i.style)&&validTips(i.tips));
      if(i.pathArrow!=null) assert(arrowableShapes.includes(i.style)&&Object.hasOwn(graphicArrowKinds,i.pathArrow));
    }
    else if(i.type!=='plus') assert(typeof i.text==='string' && i.text.length<=(i.type==='text'?2400:240));
    assert(i.rotation==null||orientableItem(i)&&finite(i.rotation)&&Math.abs(i.rotation)<360);
    doc.items.push({...unknownFields(i,'item'),id:i.id,type:i.type,x:i.x,y:i.y,x2:i.x2,y2:i.y2,style:i.style,text:i.text,textBelow:i.textBelow,
      ...(i.rotation?{rotation:i.rotation}:{}),curve:i.curve,...(i.type==='arrow'&&i.curveScale?{curveScale:i.curveScale}:{}),startRef:i.startRef?{...i.startRef}:undefined,endRef:i.endRef?{...i.endRef}:undefined,...colorOf(i.color),
      ...(typeof i.group==='string'&&i.group.length<=96&&i.group?{group:i.group}:{}),
      ...(i.type==='shape'&&pathStyles.includes(i.style)?{points:i.points.map(p=>[...p])}:{}),
      ...(i.type==='shape'&&i.tips?{tips:[...i.tips]}:{}),
      ...(i.type==='shape'&&i.pathArrow?{pathArrow:i.pathArrow}:{}),
      ...(i.type==='shape'&&i.style==='table'?{rows:i.rows.map(r=>[...r])}:{}),
      ...(i.type==='shape'&&i.style==='image'?{image:i.image}:{}),
      ...(i.type==='shape'&&i.style==='contact'?{contactKind:i.contactKind}:{}),
      ...(i.type==='shape'&&i.style==='laneplate'?{plate:validateLanePlate(i.plate)}:{}),
      ...(i.type==='shape'&&i.style==='physics'?{mount:validateMount(i.mount)}:{}),
      ...(/^#[0-9a-f]{6}$/i.test(i.fill??'')?{fill:i.fill}:{}),
      ...(finite(i.strokeSize)&&i.strokeSize>=.5&&i.strokeSize<=12?{strokeSize:i.strokeSize}:{}),
      ...(['dash','dot'].includes(i.dash)?{dash:i.dash}:{}),
      ...(finite(i.textSize)&&i.textSize>=8&&i.textSize<=60?{textSize:i.textSize}:{}),
      ...(graphicsFonts.includes(i.font)?{font:i.font}:{}),
      ...(['middle','end'].includes(i.align)?{align:i.align}:{}),...(i.bold===true?{bold:true}:{}),...(i.italic===true?{italic:true}:{}),...(i.underline===true?{underline:true}:{})});
  }
  if(input.mechanism!=null) {
    const {steps,cursor}=input.mechanism;
    assert(Array.isArray(steps)&&steps.length>0&&steps.length<=32);
    assert(Number.isInteger(cursor)&&cursor>=0&&cursor<=steps.length);
    doc.mechanism={cursor,steps:steps.map(s=>{
      assert(s&&s.source&&s.product&&s.source.mechanism==null&&s.product.mechanism==null);
      assert(typeof s.medium==='string'&&s.medium.length<=160&&typeof s.note==='string'&&s.note.length<=500&&typeof s.stale==='boolean');
      return {source:validateDoc(s.source),product:validateDoc(s.product),medium:s.medium,note:s.note,stale:s.stale};
    })};
  }
  reconcileAbbreviations(doc);
  return doc;
}

export function graph(doc) {
  const atoms=new Map(doc.atoms.map(a=>[a.id,a]));
  const adj=new Map(doc.atoms.map(a=>[a.id,[]]));
  for(const b of doc.bonds) {
    if(!atoms.has(b.a) || !atoms.has(b.b)) continue;
    adj.get(b.a).push({other:b.b,b});
    adj.get(b.b).push({other:b.a,b});
  }
  return {atoms,adj};
}
// A folded label is presentation metadata. The graph always retains every atom and bond.
export function abbreviationView(doc,g=graph(doc)) {
  const hidden=new Set(),labels=new Map(),claimed=new Set();
  const anchored=new Set();
  const referencedBonds=new Set();
  for(const item of doc.items??[]) for(const ref of [item.startRef,item.endRef]) {
    if(!ref) continue;
    if(ref.kind==='bond') referencedBonds.add(ref.id);
    else {anchored.add(ref.id);if(ref.other) anchored.add(ref.other);}
  }
  if(referencedBonds.size) for(const b of doc.bonds) if(referencedBonds.has(b.id)) {anchored.add(b.a);anchored.add(b.b);}
  for(const a of doc.atoms) {
    const group=a.abbreviation;
    if(!group||typeof group.label!=='string'||!group.label.trim()||group.label.length>20||
      !Array.isArray(group.members)||!group.members.length||group.members.length>150) continue;
    const ids=new Set(group.members);
    if(!ids.has(a.id)||ids.size!==group.members.length||[...ids].some(id=>!g.atoms.has(id)||claimed.has(id)||id!==a.id&&anchored.has(id))) continue;
    const queue=[a.id],seen=new Set(queue);
    let links=0,valid=true;
    for(let i=0;i<queue.length;i++) {
      const current=queue[i];
      for(const {other} of g.adj.get(current)) {
        if(!ids.has(other)) {links++;if(current!==a.id) valid=false;continue;}
        if(!seen.has(other)) {seen.add(other);queue.push(other);}
      }
    }
    if(!valid||links>1||seen.size!==ids.size) continue;
    labels.set(a.id,group.label.trim());
    for(const id of ids) {claimed.add(id);if(id!==a.id) hidden.add(id);}
  }
  return {hidden,labels};
}
export function reconcileAbbreviations(doc) {
  if(!doc.atoms.some(a=>a.abbreviation)) return doc;
  const {labels}=abbreviationView(doc);
  for(const a of doc.atoms) if(a.abbreviation&&!labels.has(a.id)) delete a.abbreviation;
  return doc;
}
export function foldAbbreviation(doc,ids,label,anchorId=null) {
  const clean=label.trim();
  if(!clean||clean.length>20) throw Error('Saisis une abréviation de 1 à 20 caractères.');
  if(!ids.size||ids.size>150) throw Error('Sélectionne un seul groupe de 1 à 150 atomes.');
  const boundary=doc.bonds.filter(b=>ids.has(b.a)!==ids.has(b.b));
  if(boundary.length>1) throw Error('Le groupe doit avoir au plus une liaison vers le reste de la structure.');
  const anchor=boundary.length?[boundary[0].a,boundary[0].b].find(id=>ids.has(id)):anchorId??[...ids][0];
  const a=doc.atoms.find(atom=>atom.id===anchor);
  if(!a) throw Error('Point d’attache introuvable.');
  if(doc.atoms.some(x=>x.abbreviation&&(x.id===anchor||x.abbreviation.members.some(id=>ids.has(id))))) {
    throw Error('Déplie le groupe existant avant de créer cette abréviation.');
  }
  a.abbreviation={label:clean,members:[...ids]};
  if(!abbreviationView(doc).labels.has(anchor)) {
    delete a.abbreviation;
    throw Error('Vérifie que le groupe est connecté et que ses atomes internes ne portent pas de flèche attachée.');
  }
  return anchor;
}
export function components(doc,g=graph(doc)) {
  const seen=new Set(), groups=[];
  for(const a of doc.atoms) {
    if(seen.has(a.id)) continue;
    const queue=[a.id], edges=new Set();
    seen.add(a.id);
    for(let i=0;i<queue.length;i++) {
      for(const {other,b} of g.adj.get(queue[i])) {
        edges.add(b);
        if(!seen.has(other)) { seen.add(other); queue.push(other); }
      }
    }
    groups.push({atoms:queue.map(id=>g.atoms.get(id)),bonds:[...edges],items:[]});
  }
  return groups;
}
const noImplicitH=new Set(Object.entries(elements).filter(([,data])=>data[1]===0).map(([el])=>el));
export function valence(a,adj) {
  const used=adj.reduce((n,{b})=>n+b.order,0);
  let allowed=elements[a.el].slice(1);
  if(a.el==='N' && a.charge===1) allowed=[4];
  if(a.el==='N' && a.charge===-1) allowed=[2];
  if(a.el==='O' && a.charge) allowed=[2+a.charge];
  if(a.el==='C' && Math.abs(a.charge)===1) allowed=[3];
  if(a.el==='B' && a.charge===-1) allowed=[4];
  if(['F','Cl','Br','I'].includes(a.el) && a.charge===-1) allowed=[0];
  const aromatic=adj.some(({b})=>b.order===1.5);
  if(aromatic && ['N','O','S','Se'].includes(a.el)) allowed=[3+(a.h??0)+Math.max(0,a.charge)];
  // Three aromatic edges at a fused carbon share one pi contribution.
  const fused=a.el==='C'&&adj.filter(({b})=>b.order===1.5).length===3;
  const occupied=used+(a.radical??0)-(fused ? .5 : 0);
  const target=allowed.find(n=>n>=occupied+(a.h??0));
  const implicit=a.h==null && !noImplicitH.has(a.el) && a.el!=='H' && !(aromatic && a.el!=='C');
  return {h:a.h??(implicit && target!==undefined?Math.floor(target-occupied):0),over:modeledValences.has(a.el)&&target===undefined};
}
// An unsupported count is distinct from a supported atom with zero pairs.
export function lewisState(a,adj) {
  const charge=a.charge??0,radicals=a.radical??0;
  const unknown=reason=>({charge,radicals,pairs:null,vacancy:false,reason});
  const available=valenceElectrons[a.el];
  const v=valence(a,adj);
  if(available==null) return unknown('Élément hors du modèle de Lewis.');
  if(v.over) return unknown('Valence dépassée. Vérifier les liaisons et la charge.');
  let shared=adj.reduce((sum,{b})=>sum+b.order,0)+v.h;
  const aromaticCount=adj.filter(({b})=>b.order===1.5).length;
  const aromaticDonor= ['O','S','Se'].includes(a.el) ||
    a.el==='N' && (a.h>0 || a.charge<0 || adj.some(({b})=>b.order===1)&&a.charge===0);
  if(aromaticDonor) shared-=aromaticCount*.5;
  const free=available-charge-shared-radicals;
  if(free<0||free>12||!Number.isInteger(free/2))
    return unknown('Bilan électronique ambigu. Vérifier charge, hydrogènes et électrons célibataires.');
  const vacancy=shared===3&&free===0&&!radicals&&
    ((a.el==='B'&&charge===0)||(a.el==='C'&&charge===1));
  return {charge,radicals,pairs:free/2,vacancy,reason:null};
}
export function automaticLonePairs(a,adj) {
  return lewisState(a,adj).pairs??0;
}
export function displayedLonePairs(a,adj,auto=true) {
  return a.lonePairs??(auto?automaticLonePairs(a,adj):0);
}
export function benzeneLike(a,g) {
  function walk(id,depth,last,seen) {
    for(const {other,b} of g.adj.get(id)) {
      if(b.order!==1 && b.order!==2 || b.order===last) continue;
      if(other===a.id) { if(depth===5 && b.order!==seen.first) return true; continue; }
      if(depth===5 || seen.ids.has(other) || g.atoms.get(other).el!=='C') continue;
      seen.ids.add(other);
      if(walk(other,depth+1,b.order,{ids:seen.ids,first:seen.first??b.order})) return true;
      seen.ids.delete(other);
    }
    return false;
  }
  return walk(a.id,0,0,{ids:new Set([a.id]),first:null});
}
export function nmrShift(a,neighbors,g) {
  if(neighbors.some(({b})=>b.order===1.5) || neighbors.some(({b})=>b.order===2)&&benzeneLike(a,g)) return [7.05,125];
  const double=neighbors.find(({b})=>b.order===2);
  if(double && g.atoms.get(double.other).el==='O') {
    const derivative=neighbors.some(({other,b})=>b.order===1 && ['O','N'].includes(g.atoms.get(other).el));
    return derivative?[8.1,172]:[9.65,197];
  }
  if(double) return [5.45,125];
  if(neighbors.some(({b})=>b.order===3)) return [2.4,78];
  const attached=neighbors.map(({other})=>g.atoms.get(other));
  if(attached.some(b=>['F','O','Cl','Br','I'].includes(b.el))) return [3.65,62];
  if(attached.some(b=>b.el==='N')) return [2.75,43];
  if(neighbors.some(({other})=>g.adj.get(other).some(e=>e.b.order>=1.5))) return [2.35,30];
  return neighbors.length<=1?[0.92,16]:neighbors.length===2?[1.32,28]:[1.65,37];
}
export function analyze(doc) {
  const g=graph(doc), counts=new Map(), hPeaks=[], cPeaks=[], issues=[];
  let mass=0,charge=0,hetero=0,hCount=0;
  const add=(el,n)=>counts.set(el,(counts.get(el)??0)+n);
  for(const a of doc.atoms) {
    const adj=g.adj.get(a.id), v=valence(a,adj);
    if(v.over) issues.push(`${a.el} · valence apparente dépassée`);
    if(a.charge) charge+=a.charge;
    if(!['H','C'].includes(a.el)) hetero++;
    add(a.el,1);
    if(v.h) add('H',v.h);
    hCount+=v.h+(a.el==='H'?1:0);
    mass+=(a.isotope?(explicitMass[a.isotope+a.el]??a.isotope):elements[a.el][0])+v.h*elements.H[0];
    if(a.el==='C') {
      const [hp,cp]=nmrShift(a,adj,g);
      const attachedH=v.h+adj.filter(({other})=>g.atoms.get(other).el==='H').length;
      if(attachedH) hPeaks.push([hp,attachedH]);
      cPeaks.push([cp,1]);
    } else if(v.h && ['O','N','S'].includes(a.el)) {
      const acid=a.el==='O'&&adj.some(({other})=>g.adj.get(other).some(e=>e.b.order===2&&g.atoms.get(e.other).el==='O'));
      hPeaks.push([acid?11.2:a.el==='O'?3.2:2.1,v.h]);
    }
  }
  const ordered=[...counts.keys()].sort();
  if(counts.has('C')) { ordered.splice(ordered.indexOf('C'),1); if(counts.has('H')) ordered.splice(ordered.indexOf('H'),1); ordered.unshift('C','H'); }
  const groups=components(doc,g).length;
  return {formula:ordered.filter(k=>counts.has(k)).map(k=>k+(counts.get(k)>1?counts.get(k):'')).join(''),
    mass,charge,groups,hetero,hCount,cycles:Math.max(0,doc.bonds.length-doc.atoms.length+groups),issues,hPeaks,cPeaks};
}

export function merge(doc,source,x,y) {
  const copy=structuredClone(source), bounds=getBounds(copy,0);
  const dx=x-(bounds.x+bounds.w/2), dy=y-(bounds.y+bounds.h/2);
  const ids=new Map([...copy.atoms,...copy.bonds].map(a=>[a.id,uid()]));
  const recordIds=new Map();
  for(const a of copy.atoms) {
    if(a.sdfId) {
      if(!recordIds.has(a.sdfId)) recordIds.set(a.sdfId,uid());
      a.sdfId=recordIds.get(a.sdfId);
    }
    a.id=ids.get(a.id);a.x+=dx;a.y+=dy;
    if(a.abbreviation) a.abbreviation.members=a.abbreviation.members.map(id=>ids.get(id));
  }
  for(const b of copy.bonds) { b.id=ids.get(b.id); b.a=ids.get(b.a); b.b=ids.get(b.b); }
  reconcileAbbreviations(copy);
  const groups=new Map();
  for(const i of copy.items) {
    i.id=uid();
    if(i.group) {
      if(!groups.has(i.group)) groups.set(i.group,uid());
      i.group=groups.get(i.group);
    }
    moveItem(i,dx,dy);
    for(const key of ['startRef','endRef']) if(i[key]) {
      const id=ids.get(i[key].id);
      const other=i[key].kind==='newbond'?ids.get(i[key].other):null;
      i[key]=id&&(other||i[key].kind!=='newbond')?{...i[key],id,...(other?{other}:{})}:undefined;
    }
  }
  doc.atoms.push(...copy.atoms); doc.bonds.push(...copy.bonds); doc.items.push(...copy.items);
  return new Set([...copy.atoms,...copy.bonds,...copy.items].map(x=>x.id));
}
export function arrowGeometry(i) {
  const dx=i.x2-i.x,dy=i.y2-i.y,d=Math.hypot(dx,dy);
  const x=(i.x+i.x2)/2,y=(i.y+i.y2)/2;
  const nx=d?dy/d:0,ny=d?-dx/d:0,scale=Math.min(Math.max(d,i.curveScale??0),190);
  const bend=scale*(i.curve??.45);
  return {x,y,nx,ny,scale,cx:x+nx*bend,cy:y+ny*bend,mx:x+nx*bend/2,my:y+ny*bend/2};
}

export function getBounds(doc,pad=34) {
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  function point(x,y) { minX=Math.min(minX,x); minY=Math.min(minY,y); maxX=Math.max(maxX,x); maxY=Math.max(maxY,y); }
  for(const a of doc.atoms) {
    const decorated=a.showCarbon||a.el!=='C'||a.charge||a.isotope||a.h||a.radical||a.map||a.lonePairs;
    const distance=decorated?36:12;
    const half=a.displayLabel?Math.max(distance,atomLabelHalf(a.displayLabel)+18):distance;
    point(a.x-half,a.y-distance); point(a.x+half,a.y+distance);
  }
  for(const i of doc.items) {
    if(i.type==='arrow') {
      point(i.x,i.y); point(i.x2,i.y2);
      const mx=(i.x+i.x2)/2,my=(i.y+i.y2)/2;
      if(i.text) { point(mx-i.text.length*4.5,my-29); point(mx+i.text.length*4.5,my-9); }
      if(i.textBelow) { point(mx-i.textBelow.length*4.5,my+9); point(mx+i.textBelow.length*4.5,my+29); }
      if(['curved','fishhook'].includes(i.style)) {
        const {cx,cy}=arrowGeometry(i);
        // Keep the visible curve in frame without budgeting space for the off-curve control point.
        for(const [a,b,z] of [[i.x,cx,i.x2],[i.y,cy,i.y2]]) {
          const t=(a-b)/(a-2*b+z);
          if(t>0&&t<1) {
            const u=1-t,x=u*u*i.x+2*u*t*cx+t*t*i.x2,y=u*u*i.y+2*u*t*cy+t*t*i.y2;
            point(x,y);
          }
        }
      }
    } else {
      const b=itemBounds(i);
      point(b.x,b.y);point(b.x+b.w,b.y+b.h);
    }
  }
  if(minX===Infinity) return {x:-100,y:-70,w:200,h:140};
  return {x:minX-pad,y:minY-pad,w:Math.max(1,maxX-minX+pad*2),h:Math.max(1,maxY-minY+pad*2)};
}
export function ring(n=6,aromatic=false,x=0,y=0,r=48,angle=-Math.PI/2) {
  const doc=blank();
  for(let i=0;i<n;i++) {
    const t=angle+i*Math.PI*2/n;
    doc.atoms.push(atom(x+r*Math.cos(t),y+r*Math.sin(t),'C',{aromatic}));
  }
  for(let i=0;i<n;i++) doc.bonds.push(bond(doc.atoms[i],doc.atoms[(i+1)%n],aromatic?1.5:1));
  return doc;
}
