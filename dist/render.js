import {missingImage} from './images.js';
import {chemicalView} from './representation.js';
import {tipFrames} from './mechanics.js';
import {scientificText} from './scientifictext.js';
import {renderMountItem} from './mountview.js';
import {plateRows} from './chromatography.js';
import {lewisState,valence,getBounds,displayedLonePairs,arrowGeometry,abbreviationView,atomLabelHalf,textItemLayout,arrowableShapes,itemPivot,itemBounds} from './model.js';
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
export function atomLabelVisible(a,adj,mode) {
  // A lone atom has no vertex to click. Never discard an isotope or custom label.
  if(a.el!=='C'||!adj.length||a.isotope||a.displayLabel) return true;
  return a.showCarbon??Boolean(mode==='developed'||mode==='semi'||a.charge||a.h>0||a.radical||a.lonePairs>0);
}

function labelInfo(a,g,options) {
  let folded=options.folded?.get(a.id);
  if(folded&&a.abbreviation){
    const outside=g.adj.get(a.id).find(e=>!a.abbreviation.members.includes(e.other));
    if(outside&&g.atoms.get(outside.other).x>a.x)
      folded=({OMe:'MeO',OEt:'EtO',MgBr:'BrMg','MgBr⁻':'⁻BrMg',OH:'HO','NH₂':'H₂N'})[folded]??folded;
  }
  if(folded) return {visible:true,core:folded,hydrogen:'',neighbors:[],side:0,half:Math.max(6,folded.length*4.3)};
  const adj=g.adj.get(a.id);
  const neighbors=adj.map(({other})=>g.atoms.get(other));
  if(a.displayLabel) return {visible:true,core:a.displayLabel,hydrogen:'',neighbors,side:0,half:atomLabelHalf(a.displayLabel)};
  const h=options.representation==='developed'?0:valence(a,adj).h;
  const visible=atomLabelVisible(a,adj,options.representation), core=(a.isotope?sup(a.isotope):'')+a.el;
  const symbolOnly=a.el==='C'&&a.showCarbon&&options.representation!=='semi'&&!a.isotope&&!a.h;
  const hydrogen=visible&&!symbolOnly&&a.el!=='H'&&h?'H'+(h===1?'':sub(h)):'';
  const balance=neighbors.reduce((sum,z)=>sum+Math.sign(z.x-a.x),0);
  return {visible,core,hydrogen,neighbors,side:hydrogen?(balance>0?-1:1):0,half:visible?Math.max(6,core.length*4.3):0,spacing:core==='O'&&hydrogen==='H'?4:0};
}
function electronNeighbors(a,g,label,options) {
  if(options.representation!=='developed') return label.neighbors;
  const ends=options.hDirections?.get(a.id)??(options.hDirections?[]:
    chemicalView({atoms:[...g.atoms.values()]},'developed',g).strokes.filter(s=>s.parent===a.id));
  return label.neighbors.concat(ends);
}
export function electronLayout(a,g,options={}) {
  const label=labelInfo(a,g,options),adj=g.adj.get(a.id);
  const pairs=displayedLonePairs(a,adj,options.autoPairs??true),radicals=a.radical??0;
  const width=label.half+(label.side?label.hydrogen.length*4+label.spacing:0),distance=options.electronDistance??0;
  if(!pairs&&!radicals) return [];
  const neighbors=electronNeighbors(a,g,label,options);
  return electronPositions(a,neighbors,label.side,pairs+radicals,width,a.pairAngles?.slice(0,pairs)).map(({angle},index)=>{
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
    group.append(text(a.x,a.y,label.core,/^(OH|HO)$/.test(label.core)?{'letter-spacing':2}:{}));
    if(label.hydrogen) group.append(text(a.x+label.side*(label.half+label.hydrogen.length*4.1+label.spacing),a.y,label.hydrogen));
  }
  if(options.folded?.has(a.id)) {
    if(options.interactive) group.prepend(svg('rect',{x:a.x-label.half-3,y:a.y-10,width:2*label.half+6,height:20,fill:'transparent','pointer-events':'all'}));
    return group;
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
    if(kind==='pair') mark.append(drawLine(x-dx,y-dy,x+dx,y+dy,{
      stroke:options.ink,'stroke-width':size*1.38,'stroke-linecap':'round'}));
    else {
      const dots=kind==='pair'?[{x:x-dx,y:y-dy},{x:x+dx,y:y+dy}]:[{x,y}];
      for(const dot of dots) mark.append(svg('circle',{cx:dot.x,cy:dot.y,r:size,fill:options.ink}));
    }
    if(options.interactive) mark.append(svg('circle',{cx:x,cy:y,r:6,fill:'transparent','pointer-events':'all'}));
    group.append(mark);
  }
  const adjacency=g.adj.get(a.id);
  if((options.autoPairs||a.lonePairs!=null)&&!a.lonePairs&&lewisState(a,adjacency).vacancy) {
    const [vacancy]=electronPositions(a,electronNeighbors(a,g,label,options),label.side,1,label.half);
    group.append(svg('rect',{x:vacancy.x-3.6,y:vacancy.y-3.6,width:7.2,height:7.2,
      stroke:options.ink,'stroke-width':1.4,fill:'none','data-electron-vacancy':'true'}));
  }
  if(options.interactive) {
    const hit=a.displayLabel?
      svg('rect',{x:a.x-label.half-3,y:a.y-10,width:2*label.half+6,height:20,fill:'transparent','pointer-events':'all'}):
      svg('circle',{cx:a.x,cy:a.y,r:11,fill:'transparent','pointer-events':'all'});
    group.insertBefore(hit,group.firstChild);
  }
  return group;
}
function drawBond(b,g,options) {
  const a=g.atoms.get(b.a),z=g.atoms.get(b.b);
  const x=z.x-a.x,y=z.y-a.y,len=Math.hypot(x,y);
  const ink=options.monochrome?options.ink:b.color??options.ink;
  const ap=b.appearance,wedge=ap?.wedge??6,hatches=ap?.hatches??7;
  const dash={dash:'6 4',dot:'1 4'}[ap?.stroke];
  const group=svg('g',{'data-id':b.id,'data-kind':'bond',fill:ink,stroke:ink,'stroke-width':ap?.width??1.85,'stroke-linecap':'round',
    ...(ap?{opacity:ap.opacity}:{}),...(dash?{'stroke-dasharray':dash}:{})});
  if(!len) return group;
  const ux=x/len,uy=y/len,vx=-uy,vy=ux;
  const shorten=(node,direction)=>{
    const label=labelInfo(node,g,options);
    if(!label.visible) return 0;
    const extension=label.side*direction*ux>.5?label.hydrogen.length*8.2+label.spacing:0;
    return Math.min(len*.35,Math.abs(ux)*(label.half+3+extension)+Math.abs(uy)*9);
  };
  const sa=shorten(a,1),sz=shorten(z,-1),x1=a.x+ux*sa,y1=a.y+uy*sa,x2=z.x-ux*sz,y2=z.y-uy*sz;
  const offset=(d,trim=0,attrs={})=>drawLine(x1+vx*d+ux*trim,y1+vy*d+uy*trim,x2+vx*d-ux*trim,y2+vy*d-uy*trim,attrs);
  if(b.stereo==='up') group.append(svg('polygon',{points:`${x1},${y1} ${x2+vx*wedge},${y2+vy*wedge} ${x2-vx*wedge},${y2-vy*wedge}`,stroke:'none'}));
  else if(b.stereo==='down') {
    for(let i=1;i<=hatches;i++) {
      const t=i/hatches, x=x1+(x2-x1)*t,y=y1+(y2-y1)*t;
      group.append(drawLine(x-vx*t*wedge,y-vy*t*wedge,x+vx*t*wedge,y+vy*t*wedge,{'stroke-width':ap?.width??1.5}));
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
    const side=ap?.side==='left'?-1:ap?.side==='right'?1:ap?.side==='center'?0:(len>20?Math.sign(direction):0);
    const aromatic=b.order===1.5?{'stroke-dasharray':'4 4'}:{};
    if(side) group.append(offset(0),offset((ap?.spacing??4.5)*side,Math.min(7,len*.12),aromatic));
    else group.append(offset(-(ap?.spacing??5.6)/2),offset((ap?.spacing??5.6)/2,0,aromatic));
  } else if(b.order===3) {
    const gap=ap?.spacing??5;
    group.append(offset(-gap),offset(0),offset(gap));
  }
  else group.append(offset(0));
  const descriptor=options.descriptors?.bonds.get(b.id);
  if(descriptor) group.append(svg('text',{x:(x1+x2)/2,y:(y1+y2)/2-12,fill:options.ink,stroke:options.paper,'stroke-width':3,
    'paint-order':'stroke','font-size':11,'font-weight':640,'text-anchor':'middle'},`(${descriptor})`));
  if(options.interactive) group.append(drawLine(x1,y1,x2,y2,{stroke:'transparent','stroke-width':14,'pointer-events':'stroke'}));
  return group;
}
export function drawItem(i,options) {
  const ink=options.monochrome?options.ink:i.color??options.ink,group=svg('g',{'data-id':i.id,'data-kind':'item'});
  if(i.rotation) {
    const pivot=itemPivot(i),b=itemBounds(i);
    group.setAttribute('transform',`rotate(${i.rotation} ${pivot.x} ${pivot.y})`);
    group.setAttribute('data-rotation-frame',[b.x-6,b.y-6,b.w+12,b.h+12].join(' '));
  }
  if(i.type==='shape'&&i.style==='physics') {
    group.append(renderMountItem(i,options));
    if(options.interactive) group.append(svg('rect',{x:Math.min(i.x,i.x2),y:Math.min(i.y,i.y2),
      width:Math.abs(i.x2-i.x),height:Math.abs(i.y2-i.y),fill:'transparent','pointer-events':'all'}));
    return group;
  }
  if(i.type==='shape'&&i.style==='laneplate') {
    const p=i.plate,gel=p.kind==='gel',x=Math.min(i.x,i.x2),y=Math.min(i.y,i.y2);
    const w=Math.abs(i.x2-i.x),h=Math.abs(i.y2-i.y),kx=w/p.width,ky=h/p.height;
    const dx=w/p.lanes.length,scale=Math.min(kx,ky),border=options.monochrome?ink:'#506876';
    const laneX=lane=>x+(lane-.5)*dx;
    group.append(svg('rect',{x,y,width:w,height:h,fill:gel?'#e7f2f7':'#f9f8ef',stroke:border,'stroke-width':1.2}));
    for(const key of ['start','end']) {
      const row=y+p[key]*ky;
      group.append(drawLine(x+2,row,x+w-2,row,{stroke:border,'stroke-width':1,'stroke-dasharray':'4 3'}));
      if(options.interactive) {
        const handle=drawLine(x+3,row,x+w-3,row,{stroke:'transparent','stroke-width':10,'pointer-events':'stroke',
          'data-plate-control':key,cursor:'ns-resize'});
        handle.append(svg('title',{},key==='start'?'Déplacer la ligne de départ':'Déplacer le front de migration'));
        group.append(handle);
      }
    }
    const label=(cx,cy,font,t)=>svg('text',{x:cx,y:cy,'font-family':'Arial, sans-serif','font-size':font,fill:border,
      'text-anchor':'middle','dominant-baseline':'central'},t);
    for(const [n,name] of p.lanes.entries()) {
      if(n) group.append(drawLine(x+n*dx,y+2,x+n*dx,y+h-2,{stroke:'#bcc8ce','stroke-width':.5}));
      if(gel) group.append(svg('rect',{x:laneX(n+1)-dx*.27,y:y+p.start*ky-3*scale,width:dx*.54,height:3*scale,
        fill:'#c1d6e0',stroke:border,'stroke-width':.6}));
      const font=Math.min(11,dx/(name.length*.58+1),Math.max(4,h*.075));
      group.append(label(laneX(n+1),gel?y+5*scale:y+h-5*scale,font,name));
    }
    for(const [index,m] of plateRows(p).entries()) {
      const cx=laneX(m.lane),cy=y+m.y*ky,fill=options.monochrome?ink:m.color;
      const paint={fill,'fill-opacity':m.opacity,...(options.interactive?{'data-plate-control':index,cursor:'move'}:{})};
      const mark=gel?svg('rect',{x:cx-m.w*kx/2,y:cy-m.h*ky/2,width:m.w*kx,height:m.h*ky,rx:Math.min(2,m.h*ky/2),...paint})
        :svg('ellipse',{cx,cy,rx:m.w*kx/2,ry:m.h*ky/2,...paint});
      if(options.interactive) mark.append(svg('title',{},`Piste ${m.lane} · ${gel?'Position':'Rf'} ${m.ratio.toFixed(3)} · ${m.distance.toFixed(2)} mm`));
      group.append(mark);
      if(m.size!==null&&dx-m.w*kx>=15) group.append(label(cx,cy+m.h*ky/2+5,Math.min(10,dx/8),m.size+' '+p.unit));
    }
    return group;
  }
  if(i.type==='shape'&&i.style==='contact') {
    const dx=i.x2-i.x,dy=i.y2-i.y,len=Math.hypot(dx,dy);
    if(!len) return group;
    const u=dx/len,v=dy/len,pad=Math.min(13,len*.22);
    const [x,y,z,t]=[i.x+pad*u,i.y+pad*v,i.x2-pad*u,i.y2-pad*v];
    const dash={hydrogen:'2 4',ionic:'7 4 2 4',contact:'1 5'}[i.contactKind];
    group.append(drawLine(x,y,z,t,{stroke:ink,'stroke-width':i.strokeSize??1.6,'stroke-linecap':'round',...(dash?{'stroke-dasharray':dash}:{})}));
    if(i.contactKind==='coordination') {
      for(const sign of [-1,1]) group.append(drawLine(z,t,z-8*u+sign*3*v,t-8*v-sign*3*u,{stroke:ink,'stroke-width':i.strokeSize??1.6}));
    }
    if(options.interactive) group.append(drawLine(x,y,z,t,{stroke:'transparent','stroke-width':14,'pointer-events':'stroke'}));
    return group;
  }
  if(i.type==='arrow') {
    const dx=i.x2-i.x,dy=i.y2-i.y,d=Math.hypot(dx,dy);
    if(d<1) return group;
    const ux=dx/d,uy=dy/d,vx=-uy,vy=ux;
    const body=svg('g',{stroke:ink,'stroke-width':i.strokeSize??2,'stroke-linejoin':'round','stroke-linecap':'round',fill:'none',...(i.dash?{'stroke-dasharray':i.dash==='dash'?'7 4':'1 4'}:{})});
    const head=(x,y,u,v,s=0)=>{
      const size=i.curveScale?12:Math.min(11,d*.38),side=size*.45;
      if(s>=0) body.append(drawLine(x,y,x-u*size-v*side,y-v*size+u*side));
      if(s<=0) body.append(drawLine(x,y,x-u*size+v*side,y-v*size-u*side));
    };
    const line=(shift=0)=>drawLine(i.x+vx*shift,i.y+vy*shift,i.x2+vx*shift,i.y2+vy*shift);
    if(i.style==='curved'||i.style==='fishhook') {
      const {cx,cy}=i.curveControl?{cx:i.curveControl[0],cy:i.curveControl[1]}:arrowGeometry(i);
      const path=`M ${i.x} ${i.y} Q ${cx} ${cy} ${i.x2} ${i.y2}`;
      if(i.curveScale&&options.paper&&options.paper!=='transparent') body.append(svg('path',{d:path,stroke:options.paper,'stroke-width':(i.strokeSize??2)+2.5}));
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
        if(i.style!=='reverse') head(i.x2,i.y2,ux,uy);
        if(i.style==='reverse'||i.style==='resonance') head(i.x,i.y,-ux,-uy);
      }
      if(options.interactive) body.append(drawLine(i.x,i.y,i.x2,i.y2,{stroke:'transparent','stroke-width':16,'pointer-events':'stroke'}));
    }
    group.append(body);
    const mx=(i.x+i.x2)/2,my=(i.y+i.y2)/2;
    const labels=[[i.text,-19],[i.textBelow,19]];
    for(const [text,dy] of labels) if(text) group.append(scientificText(svg,{x:mx,y:my+dy,'font-size':13,
      'text-anchor':'middle','dominant-baseline':'central',fill:ink,stroke:options.paper,'stroke-width':3,'paint-order':'stroke'},text));
  } else if(i.type==='shape') {
    group.append(drawGraphic(i,ink,options));
  } else if(i.type==='text') {
    const {size,lines,spacing,width,height}=textItemLayout(i);
    if(options.interactive) group.append(svg('rect',{x:i.x,y:i.y-size*.65,width,height,fill:'transparent','pointer-events':'all'}));
    lines.forEach((line,index)=>{
      if(!line) return;
      group.append(scientificText(svg,{x:i.x,y:i.y+index*spacing,'text-anchor':'start','dominant-baseline':'central',
        'font-size':size,'font-weight':i.bold?700:500,'font-family':i.font??'Arial',
        'font-style':i.italic?'italic':'normal','text-decoration':i.underline?'underline':'none',
        'xml:space':'preserve',fill:ink},line));
    });
  } else {
    if(i.type==='node') {
      const w=Math.max(52,i.text.length*8.6+24);
      group.append(svg('rect',{x:i.x-w/2,y:i.y-16,width:w,height:32,rx:7,fill:options.dark?'#294438':'#e5f4ec',stroke:options.dark?'#83c6a9':'#639b82'}));
    }
    group.append(svg('text',{x:i.x,y:i.y,'text-anchor':i.type==='text'?'start':'middle','dominant-baseline':'central',
      'font-size':i.type==='plus'?25:i.textSize??15,'font-weight':i.bold?700:i.type==='node'?600:500,'font-family':i.font??'Arial',fill:ink},i.type==='plus'?'+':i.text));
  }
  return group;
}
function graphicArrowEnds(group,i,points,ink,width) {
  const style=i.pathArrow??(i.style==='arrowLine'?'forward':'none');
  if(style==='none'&&!i.tips) return;
  const start=points[0],end=points.at(-1),first=points.find(p=>p[0]!==start[0]||p[1]!==start[1]);
  const last=[...points].reverse().find(p=>p[0]!==end[0]||p[1]!==end[1]);
  if(!first||!last) return;
  function geometry(p,q,size=11) {
    const d=Math.hypot(p[0]-q[0],p[1]-q[1]),ux=(p[0]-q[0])/d,uy=(p[1]-q[1])/d;
    const at=(back,side)=>[p[0]-back*ux-side*uy,p[1]-back*uy+side*ux];
    return {p,at,size};
  }
  const a=geometry(start,first),b=geometry(end,last);
  const marker=(tip,kind,shift=0)=>{
    const {at,size}=tip,p=at(0,shift),w=size*.43;
    const shape=coords=>coords.map(q=>q.join(',')).join(' ');
    const attrs={stroke:ink,'stroke-width':Math.max(width,1.3),'stroke-linecap':'round','stroke-linejoin':'round'};
    if(kind==='full') group.append(svg('polygon',{points:shape([at(size,w+shift),p,at(size,-w+shift)]),fill:ink}));
    else if(kind==='circle') group.append(svg('circle',{cx:p[0],cy:p[1],r:3.5,fill:ink}));
    else if(kind==='diamond') group.append(svg('polygon',{points:shape([p,at(size*.55,w),at(size,0),at(size*.55,-w)]),fill:ink}));
    else {
      const corners=kind==='bar'?[at(0,w),at(0,-w)]:kind==='half'?[at(size,w+shift),p]:
        kind==='halfOther'?[at(size,-w+shift),p]:[at(size,-w+shift),p,at(size,w+shift)];
      group.append(svg('polyline',{points:shape(corners),...attrs,fill:'none'}));
    }
  };
  if(i.tips) {
    tipFrames(points,i.style==='arc'?i.points[1]:null).forEach(([p,q],index)=>{
      if(i.tips[index]!=='none') marker(geometry(p,q),i.tips[index]);
    });
    return;
  }
  if(style==='equilibrium'||style==='retro') {
    const shifted=points.map((p,j)=>{
      const s=points[Math.max(0,j-1)],z=points[Math.min(points.length-1,j+1)];
      const dx=z[0]-s[0],dy=z[1]-s[1],d=Math.hypot(dx,dy)||1;
      return [p[0]+dy/d*5,p[1]-dx/d*5];
    });
    group.append(svg('polyline',{points:shifted.map(p=>p.join(',')).join(' '),fill:'none',stroke:ink,'stroke-width':width}));
    if(style==='equilibrium') {marker(b,'half');marker(a,'half',5);}
    else marker(b,'open',-2.5);
    return;
  }
  if(['reverse','double','doubleFilled','resonance'].includes(style)) marker(a,style==='doubleFilled'?'full':'open');
  if(style!=='reverse') marker(b,({filled:'full',doubleFilled:'full',fishhook:'half',fishhookOther:'halfOther'})[style]??style);
}

function drawGraphic(i,ink,options) {
  const x=Math.min(i.x,i.x2),y=Math.min(i.y,i.y2),w=Math.abs(i.x2-i.x),h=Math.abs(i.y2-i.y);
  const g=svg('g'),fill=options.monochrome?'none':i.fill??'none',strokeSize=i.strokeSize??1.65;
  const attrs={stroke:ink,'stroke-width':strokeSize,fill,'stroke-linecap':'round','stroke-linejoin':'round',
    ...(i.dash?{'stroke-dasharray':i.dash==='dash'?'7 4':'1 4'}:{})};
  const text=(tx,ty,value,extra={})=>scientificText(svg,{x:tx,y:ty,fill:ink,'font-size':i.textSize??15,
    'font-family':i.font??'Arial','font-weight':i.bold?700:400,...extra},value);
  let outline;
  if(i.style==='ellipse') outline=svg('ellipse',{cx:x+w/2,cy:y+h/2,rx:w/2,ry:h/2,...attrs});
  else if(i.style==='line'||i.style==='arrowLine') {
    outline=drawLine(i.x,i.y,i.x2,i.y2,attrs);

  } else if(i.style==='bracket') {
    const t=Math.min(11,w*.3);
    outline=svg('path',{d:`M ${x+t} ${y} H ${x} V ${y+h} H ${x+t} M ${x+w-t} ${y} H ${x+w} V ${y+h} H ${x+w-t}`,...attrs,fill:'none'});
  } else if(i.style==='arc'||i.style==='curve') {
    const points=i.points??[[i.x,i.y],[i.x2,i.y2]];
    const [a,b,c]=points;
    const d=i.style==='arc'&&c?`M ${a.join(' ')} Q ${b.join(' ')} ${c.join(' ')}`:
      `M ${a.join(' ')}`+points.slice(1,-1).map((p,k)=>{
        const q=points[k+2];return ` Q ${p.join(' ')} ${(p[0]+q[0])/2} ${(p[1]+q[1])/2}`;
      }).join('')+` L ${points.at(-1).join(' ')}`;
    outline=svg('path',{d,...attrs,fill:'none'});
  } else if(i.points?.length) {
    outline=svg(i.style==='polygon'?'polygon':'polyline',{points:i.points.map(p=>p.join(',')).join(' '),...attrs,
      fill:i.style==='polygon'?fill:'none'});
  } else if(i.style==='image'&&missingImage(i.image)) {
    g.append(svg('rect',{x,y,width:w,height:h,fill:'none',stroke:'currentColor','stroke-dasharray':'6 5','pointer-events':'all'}),
      svg('text',{x:x+w/2,y:y+h/2,'text-anchor':'middle',fill:'currentColor','font-size':14},'Image introuvable'));
  } else if(i.style==='image') {
    g.append(svg('image',{x,y,width:w,height:h,href:i.image,preserveAspectRatio:'xMidYMid meet'}));
  } else {
    if(i.style!=='textbox'||i.fill) {
      outline=svg('rect',{x,y,width:w,height:h,rx:i.style==='rounded'||i.style==='callout'?Math.min(14,w/5,h/5):0,...attrs,
        ...(i.style==='textbox'?{stroke:'none'}:{})});
    }
    if(i.style==='callout') {
      const c=x+w*.33;
      g.append(svg('path',{d:`M ${c-8} ${y+h} l -6 15 l 27 -15`,...attrs,fill:fill==='none'?'none':fill}));
    }
  }
  if(outline) g.prepend(outline);
  if(arrowableShapes.includes(i.style)) {
    const points=i.points??[[i.x,i.y],[i.x2,i.y2]];
    const [a,b,c]=points;
    const sampled=i.style==='arc'&&c?Array.from({length:25},(_,j)=>{
      const t=j/24,u=1-t;return [u*u*a[0]+2*u*t*b[0]+t*t*c[0],u*u*a[1]+2*u*t*b[1]+t*t*c[1]];
    }):points;
    let route=sampled;
    if(i.tips&&i.style==='curve') {
      route=[a];
      for(let j=1;j<points.length-1;j++) {
        const from=route.at(-1),control=points[j],to=control.map((v,k)=>(v+points[j+1][k])/2);
        for(let n=1;n<=12;n++) {
          const t=n/12,u=1-t;
          route.push(from.map((v,k)=>u*u*v+2*u*t*control[k]+t*t*to[k]));
        }
      }
      route.push(points.at(-1));
    }
    graphicArrowEnds(g,i,route,ink,strokeSize);
    if(options.interactive&&outline) {
      const hit=outline.cloneNode();
      for(const [key,value] of Object.entries({stroke:'transparent','stroke-width':14,'stroke-dasharray':'none',fill:'none','pointer-events':'stroke'})) hit.setAttribute(key,value);
      g.append(hit);
    }
  }
  if(['textbox','callout'].includes(i.style)) {
    const align=i.align??'start',font=i.textSize??15,spacing=font*1.22;
    const limit=Math.max(1,Math.floor((w-10)/(font*.58)));
    const lines=(i.text??'').split('\n').flatMap(row=>{
      if(!row.trim()) return [''];
      const chunks=[];
      let remaining=row.trim();
      while(remaining.length>limit) {
        const cut=remaining.lastIndexOf(' ',limit);
        const end=cut>0?cut:limit;
        chunks.push(remaining.slice(0,end));remaining=remaining.slice(end).trimStart();
      }
      return [...chunks,remaining];
    });
    const px=align==='middle'?x+w/2:align==='end'?x+w-5:x+5;
    for(const [index,row] of lines.slice(0,Math.max(1,Math.floor((h-5)/spacing))).entries()) {
      g.append(text(px,y+5+font+index*spacing,row,{'text-anchor':align}));
    }
  }
  if(i.style==='table'&&i.rows?.length) {
    const columns=i.rows[0].length,dx=w/columns,dy=h/i.rows.length;
    const font=Math.min(i.textSize??15,Math.max(5,dy*.65)),cap=Math.max(1,Math.floor((dx-6)/(font*.57)));
    for(let k=1;k<columns;k++) g.append(drawLine(x+k*dx,y,x+k*dx,y+h,attrs));
    for(let k=1;k<i.rows.length;k++) g.append(drawLine(x,y+k*dy,x+w,y+k*dy,attrs));
    for(const [r,row] of i.rows.entries()) for(const [c,cell] of row.entries()) {
      const align=i.align??'start', inner=align==='middle'?dx/2:align==='end'?dx-4:4;
      g.append(text(x+c*dx+inner,y+(r+.5)*dy,cell.length>cap?cell.slice(0,cap-1)+'…':cell,
        {'dominant-baseline':'central','font-size':font,'text-anchor':align}));
    }
  }
  if(options.interactive) {
    if(outline&&['line','arc','curve','polyline','pencil','bracket','arrowLine'].includes(i.style)) {
      const hit=outline.cloneNode(true);
      hit.setAttribute('stroke','transparent');hit.setAttribute('pointer-events','stroke');hit.setAttribute('stroke-width',12);g.append(hit);
    } else g.append(svg('rect',{x,y,width:w,height:h,fill:'transparent','pointer-events':'all'}));
  }
  return g;
}
function atomClearance(a,g,options) {
  const {visible,half,hydrogen,side,spacing}=labelInfo(a,g,options);
  const gap=5,hw=visible?half+gap:7,hh=visible?11+gap:7;
  const boxes=[[a.x-hw,a.y-hh,a.x+hw,a.y+hh]];
  if(hydrogen) {
    const center=a.x+side*(half+hydrogen.length*4.1+spacing),width=hydrogen.length*4.5+gap;
    boxes.push([center-width,a.y-hh,center+width,a.y+hh]);
  }
  if(a.charge) {
    const x=a.x+half+8;
    boxes.push([x-15,a.y-25,x+15,a.y-4]);
  }
  return boxes;
}

function clearArrowLabels(item,g,options,nearAtom) {
  const [a,z]=[[item.x,item.y],[item.x2,item.y2]];
  const control=['curved','fishhook'].includes(item.style)?arrowGeometry(item):null;
  const p=control?[control.cx,control.cy]:[(a[0]+z[0])/2,(a[1]+z[1])/2];
  const sample=t=>a.map((v,i)=>(1-t)**2*v+2*t*(1-t)*p[i]+t*t*z[i]);
  function boundary(ref,point,end) {
    const owner=ref&&['atom','pair','radical'].includes(ref.kind)?g.atoms.get(ref.id):nearAtom(point);
    if(!owner) return end;
    if(end===0&&ref?.kind==='pair'&&options.autoPairs&&Math.hypot(point[0]-owner.x,point[1]-owner.y)>8)
      return 0;
    const boxes=atomClearance(owner,g,options);
    const inside=([x,y])=>boxes.some(([l,t,r,b])=>x>l&&x<r&&y>t&&y<b);
    if(!inside(point)) return end;
    let previous=end;
    for(let i=1;i<=40;i++) {
      const t=end===0?i/40:1-i/40;
      if(inside(sample(t))) {previous=t;continue;}
      let outer=t,inner=previous;
      for(let j=0;j<16;j++) {
        const m=(outer+inner)/2;
        if(inside(sample(m))) inner=m;else outer=m;
      }
      return outer;
    }
    return 1-end;
  }
  const t0=boundary(item.startRef,a,0),t1=boundary(item.endRef,z,1);
  if(t0===0&&t1===1) return item;
  if(t1<=t0) return {...item,x2:item.x,y2:item.y};
  const start=sample(t0),finish=sample(t1);
  const curveControl=control?start.map((v,i)=>v+(t1-t0)*((1-t0)*(p[i]-a[i])+t0*(z[i]-p[i]))):null;
  return {...item,x:start[0],y:start[1],x2:finish[0],y2:finish[1],curveControl};
}

export function paint(target,doc,options={}) {
  const g=anchoredGraph(doc),fragment=document.createDocumentFragment(),cached=new Map();
  const developed=options.representation==='developed'?chemicalView(doc,'developed',g):null;
  if(developed) {
    const hDirections=new Map();
    for(const end of developed.strokes) {
      if(!hDirections.has(end.parent)) hDirections.set(end.parent,[]);
      hDirections.get(end.parent).push(end);
    }
    options={...options,hDirections};
  }
  const folded=developed||options.expandAbbreviations||!doc.atoms.some(a=>a.abbreviation)?null:abbreviationView(doc,g);
  if(folded) options={...options,folded:folded.labels};
  const locate=(a,ref)=>{
    if(!cached.has(a.id)) cached.set(a.id,electronLayout(a,g,{...options,autoPairs:true}));
    return cached.get(a.id).find(p=>p.kind===ref.kind&&p.index===ref.index);
  };
  if(options.stereoLabels) options={...options,descriptors:stereoDescriptors(doc,g)};
  for(const b of doc.bonds) if(!folded?.hidden.has(b.a)&&!folded?.hidden.has(b.b)) fragment.append(drawBond(b,g,options));
  for(const end of developed?.strokes??[]) {
    const a=g.atoms.get(end.parent),length=Math.hypot(end.x-a.x,end.y-a.y),dx=(end.x-a.x)/length,dy=(end.y-a.y)/length;
    const mark=svg('g',{'pointer-events':'none','data-view-h':'true'});
    const gap=Math.min(30,labelInfo(a,g,options).half*Math.abs(dx)+4);
    mark.append(drawLine(a.x+dx*gap,a.y+dy*gap,end.x-dx*10,end.y-dy*10,{stroke:options.ink,'stroke-width':1.85}),
      svg('text',{x:end.x,y:end.y,'font-size':16,'text-anchor':'middle','dominant-baseline':'central',
        fill:options.ink,stroke:options.paper,'stroke-width':3,'paint-order':'stroke'},'H'));
    fragment.append(mark);
  }
  const buckets=new Map(),cell=12;
  for(const a of doc.atoms) if(!folded?.hidden.has(a.id)) {
    const key=Math.floor(a.x/cell)+':'+Math.floor(a.y/cell);
    const bucket=buckets.get(key)??[];bucket.push(a);buckets.set(key,bucket);
  }
  const nearAtom=([x,y])=>{
    let found=null,dist=5;
    for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) {
      const key=(Math.floor(x/cell)+i)+':'+(Math.floor(y/cell)+j);
      for(const a of buckets.get(key)??[]) {
        const d=Math.hypot(a.x-x,a.y-y);
        if(d<dist) {found=a;dist=d;}
      }
    }
    return found;
  };
  for(const i of doc.items) {
    const resolved=anchoredItem(i,g,locate);
    const item=i.type==='arrow'?clearArrowLabels(resolved,g,options,nearAtom):resolved;
    fragment.append(drawItem(item,options));
  }
  for(const a of doc.atoms) if(!folded?.hidden.has(a.id)) fragment.append(drawAtom(a,g,options));
  target.replaceChildren(fragment);
}
export function imageSvg(doc,transparent=false,options={}) {
  const b=getBounds(doc,options.representation==='developed'?60:34),paper=transparent?'transparent':'#ffffff';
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
  const size=350;
  // Retain a common rotation scale, shrinking only where a projected label would clip.
  const scale=projected.reduce((k,p)=>Math.min(k,155/Math.abs(p.x),110/Math.abs(p.y)),250/extent);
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
  objects.sort((a,b)=>a[0]-b[0]).forEach(([,object])=>board.append(object));
  objects.length=0;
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
