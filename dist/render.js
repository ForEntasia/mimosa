import {valence,getBounds,displayedLonePairs,arrowGeometry} from './model.js';
import {electronPositions} from './geometry.js';
import {anchoredGraph,anchoredItem} from './anchors.js';
import {stereoDescriptors} from './stereo.js';
import {projectPoints,spatialCoordinates} from './spatial.js';
const svgNS='http://www.w3.org/2000/svg';

export function svg(name,attrs={},text) {
  const element=document.createElementNS(svgNS,name);
  for(const [key,value] of Object.entries(attrs)) element.setAttribute(key,value);
  if(text!==undefined) element.textContent=text;
  return element;
}
const drawLine=(x1,y1,x2,y2,attrs={})=>svg('line',{x1,y1,x2,y2,...attrs});
const palette={O:'#b63543',N:'#2456a2',Cl:'#16805c',F:'#16805c',Br:'#994725',I:'#813cc1',S:'#92650d',P:'#a45422'};
const darkPalette={O:'#ff8e9b',N:'#a3c6ff',Cl:'#97e7be',F:'#97e7be',Br:'#ffab84',I:'#dcb5ff',S:'#f4d57b',P:'#ffc1a0'};
const sub=n=>String(n).replace(/\d/g,c=>'₀₁₂₃₄₅₆₇₈₉'[c]);
const sup=n=>String(n).replace(/\d/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
const show=(a,adj)=>a.el!=='C'||a.charge||a.isotope||a.h>0||a.radical||a.lonePairs>0||adj.length===0;

function labelInfo(a,g,options) {
  const adj=g.adj.get(a.id),h=valence(a,adj).h;
  const visible=options.representation==='semi'||show(a,adj), core=(a.isotope?sup(a.isotope):'')+a.el;
  const neighbors=adj.map(({other})=>g.atoms.get(other));
  const hydrogen=visible&&a.el!=='H'&&h?'H'+(h===1?'':sub(h)):'';
  const balance=neighbors.reduce((sum,z)=>sum+Math.sign(z.x-a.x),0);
  return {visible,core,hydrogen,neighbors,side:hydrogen?(balance>0?-1:1):0,half:visible?Math.max(6,core.length*4.3):0};
}
export function electronLayout(a,g,options={}) {
  const label=labelInfo(a,g,options),adj=g.adj.get(a.id);
  const pairs=displayedLonePairs(a,adj,options.autoPairs??true),radicals=a.radical??0;
  const width=label.half+(label.side?label.hydrogen.length*4:0),distance=options.electronDistance??0;
  return electronPositions(a,label.neighbors,label.side,pairs+radicals,width).map((mark,index)=>{
    const angle=index<pairs?a.pairAngles?.[index]??mark.angle:mark.angle;
    const d=Math.min(35,12+Math.max(0,width-6)*Math.abs(Math.cos(angle)))+distance;
    return {x:a.x+d*Math.cos(angle),y:a.y+d*Math.sin(angle),angle,kind:index<pairs?'pair':'radical',index:index<pairs?index:index-pairs};
  });
}
function drawAtom(a,g,options) {
  const group=svg('g',{'data-id':a.id,'data-kind':'atom'});
  const label=labelInfo(a,g,options),color=options.monochrome?options.ink:a.color??(options.dark?darkPalette:palette)[a.el]??options.ink;
  const text=(x,y,value,extra={})=>svg('text',{x,y,'text-anchor':'middle','dominant-baseline':'central','font-size':16,'font-weight':500,
    fill:color,stroke:options.paper,'stroke-width':3,'paint-order':'stroke',...extra},value);
  if(label.visible) {
    group.append(text(a.x,a.y,label.core));
    if(label.hydrogen) group.append(text(a.x+label.side*(label.half+label.hydrogen.length*4.1),a.y,label.hydrogen));
  }
  if(a.charge) {
    const number=Math.abs(a.charge);
    const sign=(number>1?number:'')+(a.charge>0?'+':'−');
    const cx=a.x+label.half+8,cy=a.y-14;
    const rx=number>9?10:number>1?8:6.5;
    if(options.chargeStyle!=='superscript') group.append(svg('ellipse',{cx,cy,rx,ry:7,fill:options.paper,stroke:options.ink,'stroke-width':1.2}));
    group.append(text(cx,cy-.5,sign,{fill:options.ink,stroke:'none','font-size':number>1?9.5:12}));
  }
  if(a.map) group.append(text(a.x+label.half+5,a.y+12,String(a.map),{fill:options.dark?'#92dfbd':'#21614a','font-size':10}));
  const descriptor=options.descriptors?.atoms.get(a.id);
  if(descriptor) group.append(text(a.x-14,a.y+15,`(${descriptor})`,{fill:options.ink,'font-size':11}));
  for(const {x,y,angle,kind,index} of electronLayout(a,g,options)) {
    const gap=options.electronGap??2.5,size=options.electronSize??1.55;
    const dx=Math.cos(angle+Math.PI/2)*gap,dy=Math.sin(angle+Math.PI/2)*gap;
    const mark=svg('g',{'data-electrons':kind,'data-electron-index':index,'aria-hidden':'true'});
    if(kind==='pair'&&options.electronStyle==='line') mark.append(drawLine(x-dx,y-dy,x+dx,y+dy,{
      stroke:options.ink,'stroke-width':size*1.35,'stroke-linecap':'round'}));
    else {
      const dots=kind==='pair'?[{x:x-dx,y:y-dy},{x:x+dx,y:y+dy}]:[{x,y}];
      for(const dot of dots) mark.append(svg('circle',{cx:dot.x,cy:dot.y,r:size,fill:options.ink}));
    }
    if(options.interactive) mark.append(svg('circle',{cx:x,cy:y,r:6,fill:'transparent','pointer-events':'all'}));
    group.append(mark);
  }
  if(options.interactive) group.insertBefore(svg('circle',{cx:a.x,cy:a.y,r:11,fill:'transparent','pointer-events':'all'}),group.firstChild);
  return group;
}
function drawBond(b,g,options) {
  const a=g.atoms.get(b.a),z=g.atoms.get(b.b);
  const x=z.x-a.x,y=z.y-a.y,len=Math.hypot(x,y);
  const ink=options.monochrome?options.ink:b.color??options.ink;
  const group=svg('g',{'data-id':b.id,'data-kind':'bond',fill:ink,stroke:ink,'stroke-width':1.85,'stroke-linecap':'round'});
  if(!len) return group;
  const ux=x/len,uy=y/len,vx=-uy,vy=ux;
  const shorten=(node,direction)=>{
    const label=labelInfo(node,g,options);
    if(!label.visible) return 0;
    const extension=label.side*direction*ux>.5?label.hydrogen.length*8.2:0;
    return Math.min(len*.35,Math.abs(ux)*(label.half+3+extension)+Math.abs(uy)*9);
  };
  const sa=shorten(a,1),sz=shorten(z,-1),x1=a.x+ux*sa,y1=a.y+uy*sa,x2=z.x-ux*sz,y2=z.y-uy*sz;
  const offset=(d,trim=0,attrs={})=>drawLine(x1+vx*d+ux*trim,y1+vy*d+uy*trim,x2+vx*d-ux*trim,y2+vy*d-uy*trim,attrs);
  if(b.stereo==='up') group.append(svg('polygon',{points:`${x1},${y1} ${x2+vx*6},${y2+vy*6} ${x2-vx*6},${y2-vy*6}`,stroke:'none'}));
  else if(b.stereo==='down') {
    for(let i=1;i<=7;i++) {
      const t=i/7, x=x1+(x2-x1)*t,y=y1+(y2-y1)*t;
      group.append(drawLine(x-vx*t*6,y-vy*t*6,x+vx*t*6,y+vy*t*6,{'stroke-width':1.5}));
    }
  } else if(b.stereo==='either') {
    let path=`M ${x1} ${y1}`;
    for(let i=1;i<=10;i++) {
      const t=i/10,d=i===10?0:(i%2?2.5:-2.5);
      path+=` L ${x1+(x2-x1)*t+vx*d} ${y1+(y2-y1)*t+vy*d}`;
    }
    group.append(svg('path',{d:path,fill:'none'}));
  } else if(b.order===2||b.order===1.5) {
    const linked=[...g.adj.get(a.id).filter(e=>e.other!==z.id),...g.adj.get(z.id).filter(e=>e.other!==a.id)];
    const direction=linked.reduce((sum,e)=>{
      const p=g.atoms.get(e.other);
      return sum+Math.sign((p.x-a.x)*vx+(p.y-a.y)*vy);
    },0);
    if(direction && len>20) {
      group.append(offset(0),offset(4.5*Math.sign(direction),Math.min(7,len*.12),b.order===1.5?{'stroke-dasharray':'4 4'}:{}));
    } else group.append(offset(-2.8),offset(2.8,0,b.order===1.5?{'stroke-dasharray':'4 4'}:{}));
  } else if(b.order===3) group.append(offset(-5),offset(0),offset(5));
  else group.append(offset(0));
  const descriptor=options.descriptors?.bonds.get(b.id);
  if(descriptor) group.append(svg('text',{x:(x1+x2)/2,y:(y1+y2)/2-12,fill:options.ink,stroke:options.paper,'stroke-width':3,
    'paint-order':'stroke','font-size':11,'font-weight':640,'text-anchor':'middle'},`(${descriptor})`));
  if(options.interactive) group.append(drawLine(x1,y1,x2,y2,{stroke:'transparent','stroke-width':14,'pointer-events':'stroke'}));
  return group;
}
export function drawItem(i,options) {
  const ink=options.monochrome?options.ink:i.color??options.ink,group=svg('g',{'data-id':i.id,'data-kind':'item'});
  if(i.type==='arrow') {
    const dx=i.x2-i.x,dy=i.y2-i.y,d=Math.hypot(dx,dy);
    if(d<1) return group;
    const ux=dx/d,uy=dy/d,vx=-uy,vy=ux;
    const body=svg('g',{stroke:ink,'stroke-width':2,'stroke-linejoin':'round','stroke-linecap':'round',fill:'none'});
    const head=(x,y,u,v,s=0)=>{
      const size=Math.min(11,d*.38),side=size*.45;
      if(s>=0) body.append(drawLine(x,y,x-u*size-v*side,y-v*size+u*side));
      if(s<=0) body.append(drawLine(x,y,x-u*size+v*side,y-v*size-u*side));
    };
    const line=(shift=0)=>drawLine(i.x+vx*shift,i.y+vy*shift,i.x2+vx*shift,i.y2+vy*shift);
    if(i.style==='curved'||i.style==='fishhook') {
      const {cx,cy}=arrowGeometry(i);
      const path=`M ${i.x} ${i.y} Q ${cx} ${cy} ${i.x2} ${i.y2}`;
      body.append(svg('path',{d:path}));
      const h=Math.hypot(i.x2-cx,i.y2-cy)||1;
      head(i.x2,i.y2,(i.x2-cx)/h,(i.y2-cy)/h,i.style==='fishhook'?1:0);
      if(options.interactive) body.append(svg('path',{d:path,stroke:'transparent','stroke-width':14,'pointer-events':'stroke'}));
    } else {
      if(i.style==='equilibrium') {
        body.append(line(-4),line(4));
        head(i.x2-vx*4,i.y2-vy*4,ux,uy,-1); head(i.x+vx*4,i.y+vy*4,-ux,-uy,-1);
      } else if(i.style==='retro') {
        body.append(line(-3),line(3)); head(i.x2,i.y2,ux,uy);
      } else {
        body.append(line());
        if(i.style==='reverse') head(i.x,i.y,-ux,-uy);
        else head(i.x2,i.y2,ux,uy);
      }
      if(options.interactive) body.append(drawLine(i.x,i.y,i.x2,i.y2,{stroke:'transparent','stroke-width':16,'pointer-events':'stroke'}));
    }
    group.append(body);
    const mx=(i.x+i.x2)/2,my=(i.y+i.y2)/2;
    const labels=[[i.text,-19],[i.textBelow,19]];
    for(const [text,dy] of labels) if(text) group.append(svg('text',{x:mx,y:my+dy,'font-size':13,
      'text-anchor':'middle','dominant-baseline':'central',fill:ink,stroke:options.paper,'stroke-width':3,'paint-order':'stroke'},text));
  } else if(i.type==='shape') {
    const x=Math.min(i.x,i.x2),y=Math.min(i.y,i.y2),w=Math.abs(i.x2-i.x),h=Math.abs(i.y2-i.y);
    const attrs={stroke:ink,'stroke-width':1.65,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'};
    let line;
    if(i.style==='ellipse') line=svg('ellipse',{cx:x+w/2,cy:y+h/2,rx:w/2,ry:h/2,...attrs});
    else if(i.style==='line') line=drawLine(i.x,i.y,i.x2,i.y2,attrs);
    else if(i.style==='bracket') {
      const t=Math.min(11,w*.3);
      line=svg('path',{d:`M ${x+t} ${y} H ${x} V ${y+h} H ${x+t} M ${x+w-t} ${y} H ${x+w} V ${y+h} H ${x+w-t}`,...attrs});
    } else line=svg('rect',{x,y,width:w,height:h,rx:2,...attrs});
    group.append(line);
    if(options.interactive) {
      const target=line.cloneNode();
      target.setAttribute('stroke','transparent');target.setAttribute('pointer-events','stroke');target.setAttribute('stroke-width',12);
      group.append(target);
    }
  } else {
    if(i.type==='node') {
      const w=Math.max(52,i.text.length*8.6+24);
      group.append(svg('rect',{x:i.x-w/2,y:i.y-16,width:w,height:32,rx:7,fill:options.dark?'#294438':'#e5f4ec',stroke:options.dark?'#83c6a9':'#639b82'}));
    }
    group.append(svg('text',{x:i.x,y:i.y,'text-anchor':i.type==='text'?'start':'middle','dominant-baseline':'central',
      'font-size':i.type==='plus'?25:15,'font-weight':i.type==='node'?600:500,fill:ink},i.type==='plus'?'+':i.text));
  }
  return group;
}
export function paint(target,doc,options={}) {
  const g=anchoredGraph(doc),fragment=document.createDocumentFragment(),cached=new Map();
  const locate=(a,ref)=>{
    if(!cached.has(a.id)) cached.set(a.id,electronLayout(a,g,{...options,autoPairs:true}));
    return cached.get(a.id).find(p=>p.kind===ref.kind&&p.index===ref.index);
  };
  if(options.stereoLabels) options={...options,descriptors:stereoDescriptors(doc,g)};
  for(const b of doc.bonds) fragment.append(drawBond(b,g,options));
  for(const i of doc.items) fragment.append(drawItem(anchoredItem(i,g,locate),options));
  for(const a of doc.atoms) fragment.append(drawAtom(a,g,options));
  target.replaceChildren(fragment);
}
export function imageSvg(doc,transparent=false,options={}) {
  const b=getBounds(doc),paper=transparent?'transparent':'#ffffff';
  const root=svg('svg',{viewBox:`${b.x} ${b.y} ${b.w} ${b.h}`,width:Math.ceil(b.w),height:Math.ceil(b.h),'font-family':'Arial, sans-serif',role:'img'});
  root.append(svg('title',{},doc.title));
  if(!transparent) root.append(svg('rect',{x:b.x,y:b.y,width:b.w,height:b.h,fill:paper}));
  const group=svg('g');
  const exportOptions=typeof options==='boolean'?{autoPairs:options}:options;
  paint(group,doc,{...exportOptions,paper,ink:'#172620',dark:false,interactive:false});
  root.append(group);
  for(const el of root.querySelectorAll('[data-id]')) { el.removeAttribute('data-id'); el.removeAttribute('data-kind'); }
  for(const el of root.querySelectorAll('[data-electrons]')) { el.removeAttribute('data-electrons');el.removeAttribute('data-electron-index'); }
  return {svg:new XMLSerializer().serializeToString(root),width:Math.ceil(b.w),height:Math.ceil(b.h)};
}
export function spatialSvg(doc,pitch,yaw) {
  const {points,actual}=spatialCoordinates(doc);
  const projected=projectPoints(points,pitch,yaw);
  const extent=Math.max(1,...points.map(a=>Math.hypot(...a.xyz.map((x,k)=>x-points[0].xyz[k]))));
  const size=350,scale=250/extent;
  const board=svg('svg',{viewBox:`0 0 ${size} 260`,class:'spatial-board','aria-label':'Projection spatiale'});
  const memo=new Map(projected.map(a=>[a.id,a]));
  const pos=a=>[size/2+a.x*scale,130+a.y*scale];
  const objects=[];
  for(const b of doc.bonds) {
    const a=memo.get(b.a),z=memo.get(b.b);
    if(!a||!z) continue;
    const [x,y]=pos(a),[x2,y2]=pos(z);
    objects.push([(a.depth+z.depth)/2,drawLine(x,y,x2,y2,{stroke:'#819c96','stroke-linecap':'round','stroke-width':b.order===2?6:4})]);
  }
  for(const a of projected) {
    const [x,y]=pos(a),fill=darkPalette[a.el]??(a.el==='H'?'#dce8e7':'#6d8b83');
    const g=svg('g');
    g.append(svg('circle',{cx:x,cy:y,r:a.el==='H'?9:13,fill,stroke:'#12211d','stroke-width':1.2}),
      svg('text',{x,y,'text-anchor':'middle','dominant-baseline':'central',fill:'#13221d','font-size':a.el==='H'?9:11,'font-weight':750},a.el));
    objects.push([a.depth,g]);
  }
  objects.sort((a,b)=>a[0]-b[0]).forEach(([,object])=>board.append(object));
  return {board,actual};
}
