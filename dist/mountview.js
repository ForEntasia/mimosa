import {circuitReadings} from './etudes.js';
import {scientificText,measureLabel} from './scientifictext.js';
import {contentsBands} from './contents.js';
import {glassware} from './glassware.js';
import {scientificArt} from './scientificcatalog.js';
import {defaultTips,tipFrames,atwoodPulley,mechanicalCaption} from './mechanics.js';
import {catalogOptic,catalogProvenance,opticSources,opticVectors} from './opticassets.js';
import {projectLensConstruction,resolveOpticalStudy,sphericalOpticProfile} from './optics.js';
import {paintOpticLines,studySvg} from './opticsview.js';
import {circuitLoops,numberCircuit,circuitPinKey} from './electric.js';
import {mechanicalSchematic,schematicArt} from './mountart.js';
import {wireAnchor,leadX,rigidMembers,hoseKinds,mountSymbols,mountPort,mountKinds,pendulumGlyph,mountMechanicalPaths,mountGuides,mountBounds,mountLayerState,mountLocal,mountLinkPath,mountAngle,mountExtent,mountSize,rotateCoordinates,mountLabels,mountLabelPosition,mountLabelText,mountCallouts,traceMountLink} from './mounts.js';

const ns='http://www.w3.org/2000/svg';
function vector(name,attrs={},value) {
  const el=document.createElementNS(ns,name);
  for(const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
  if(value!==undefined) el.textContent=value;
  return el;
}
export const mountColors={electric:'#283b58',tube:'#167c89',optical:'#d14d38',opticalAxis:'#60738a',support:'#475975',thermal:'#b66022',signal:'#7352a3',liquid:'#1979a7',vapor:'#863d78',coolant:'#007e78',gas:'#925322',vacuum:'#576175',joint:'#3e6479',probe:'#94642a',sample:'#20714c',sound:'#326994',field:'#806237'};

const styles={
  chemistry:{hot:'#b8533d',outline:'#224a58',detail:'#72949d',label:'#213f4b',accent:'#188f91',accentFill:'#ccf0eb',
    glass:'#e8f7f8',shadow:'#cce9ed',liquid:'#aee3e4',frost:'#b8dfe3',panel:'#e5eef0',display:'#214650',
    screen:'#e1f3ec',warm:'#fff0cc',amberglass:'#f3d9a1',paper:'#ffffff',highlight:'#ffffff'},
  physics:{hot:'#b8533d',outline:'#26384d',detail:'#6d8399',label:'#23354d',accent:'#336bb1',accentFill:'#e2effd',
    glass:'#e8f6fc',shadow:'#d7e6f4',liquid:'#b3ddf2',frost:'#ccdde8',panel:'#e6edf5',display:'#21435d',
    screen:'#e7f2f8',warm:'#fff0c9',amberglass:'#edd3a4',paper:'#ffffff',highlight:'#ffffff'}
};

function mechanicalLabel(target,text,x,y,st,color,anchor='middle',heavy=false) {
  target.append(scientificText(vector,{x,y,fill:color,'text-anchor':anchor,'font-family':'Arial, sans-serif',
    'font-size':12*st,'font-weight':heavy?600:400,'dominant-baseline':'central'},text));
}

export function mountSymbolSvg(node,{stroke=null,st=1,p=(x,y)=>[x,y],label=true,interactive=false,labelPosition=null,mono=false,thumbnail=false,mechanic=false}={}) {
  const weight=node.electricStyle?.weight??node.paint?.weight??1;
  const size=mountSize(node),spec=mountSymbols.get(node.key),g=vector('g',interactive?{'data-mount-node':node.id}:{});
  if(spec.component&&!thumbnail) g.append(vector('desc',{},spec.name+' · '+spec.component.origin+' · '+spec.component.pins.map((label,i)=>'P'+(i+1)+' '+label).join(', ')));
  if(node.note) g.append(vector('title',{},node.note));
  if(node.key==='opticStudy') {
    g.append(studySvg(vector,node,{p,st:st*size,angle:mountAngle(node),mono,thumbnail:thumbnail||!node.study}));
    return g;
  }
  if(node.paint) g.setAttribute('opacity',node.paint.opacity);
  const profile=sphericalOpticProfile(node);
  const art=node.vector||profile.length?null:catalogOptic(node.key);
  const piece=glassware.get(node.key);
  const imported=piece?(thumbnail?piece.thumbnail:node.contents?null:piece.object):scientificArt.get(node.key);
  if(piece){
    g.setAttribute('data-glass-view',thumbnail?'thumbnail':'sheet');
    if(!imported) g.append(vector('desc',{},piece.name+' · '+piece.source));
  }
  const scientific=node.electricStyle?.shape!=='us'&&!profile.length&&!node.vector&&(thumbnail||imported?.usage==='object')?imported:null;
  const source=scientific??(art?catalogProvenance(node.key):opticSources[node.key])??node.provenance;
  if(source) g.append(vector('desc',{},[source.title,source.author,source.license,source.licenseUrl,source.page,source.changes].filter(Boolean).join(' — ')));
  const xy=(x,y)=>{
    const [a,b]=mountLocal(node,leadX(node,x,y)*size,y*size);
    return p(node.x+a,node.y+b);
  };
  let declared=node.key==='pendulum'&&node.pendulumAngle!=null?pendulumGlyph(node):piece?.layers??schematicArt(node.key,spec,node.electricStyle?.shape);
  if(mechanic) declared=mechanicalSchematic(node.key,spec,{sideLeads:node.mechLeads||thumbnail,routedRope:node.routedRope})??declared;
  else if(node.key==='block'&&node.shortBlock) declared=declared.filter((_,index)=>index!==2&&index!==3);
  if(node.key==='pulley'&&node.routedRope) {
    declared=[
      {type:'line',points:[0,-36,0,-26]},
      ...atwoodPulley.map((commands,i)=>({commands,color:'outline',fill:['panel','paper','outline'][i]}))
    ];
    g.append(vector('desc',{},'Carultch · Atwood.svg · Domaine public · https://commons.wikimedia.org/wiki/File:Atwood.svg · roue, axe et étrier normalisés.'));
  }
  if(opticVectors[node.key]||node.vector) {
    const strokes=node.vector??opticVectors[node.key];
    declared=[...(node.key==='beam'?[{type:'polygon',points:[-20,-20,20,-20,20,20,-20,20]}]:[]),
      ...strokes.map(points=>({type:'line',points:points.flat()}))];
  }
  if(node.key==='rayObject'&&typeof node.optics?.height==='number') {
    const h=-node.optics.height,d=Math.sign(h)*6;
    declared=[{type:'line',points:[0,0,0,h,-4,h-d]},{type:'line',points:[0,h,4,h-d]}];
  }
  const theme=mechanic&&spec.family===2?{...styles.physics,outline:'#202c32',detail:'#758990',panel:'#f1f5f4',label:'#253640'}:styles[spec.domain];
  const ink=stroke??(!mono&&node.paint?.color||theme.outline);
  const color=key=>!key?'none':mono?ink:key==='outline'?ink:theme[key]??ink;
  const tint=key=>!key?'none':mono?(key==='detail'||key==='accent'||key==='outline'?ink:key==='liquid'?'#ddd':'none'):theme[key]??'none';
  const base={stroke:ink,'stroke-width':1.65*st*weight,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'};
  if(scientific) for(const [commands,edge,fill,width,opacity,edgeOpacity,rule] of scientific.paths) {
    const d=commands.map(([verb,...coords])=>{
      const values=[];
      for(let i=0;i<coords.length;i+=2) values.push(...xy(coords[i],coords[i+1]));
      return [verb,...values].join(' ');
    }).join(' ');
    const outline=fill!=='none'&&parseInt(fill.slice(1,3),16)<80&&parseInt(fill.slice(3,5),16)<80&&parseInt(fill.slice(5),16)<80;
    g.append(vector('path',{...base,d,
      fill:fill==='none'?'none':outline?ink:mono?'#dedede':fill,
      stroke:edge==='none'?'none':ink,'stroke-width':width*st*weight,
      'fill-opacity':opacity,'stroke-opacity':edgeOpacity,'fill-rule':rule}));
  }
  if(art&&!scientific) for(const [path,stroke,fill,width,opacity] of art.parts) {
    const d=path.map(([verb,...coords])=>{
      const values=[];
      for(let i=0;i<coords.length;i+=2) values.push(...xy(coords[i],coords[i+1]));
      return [verb,...values].join(' ');
    }).join(' ');
    g.append(vector('path',{...base,d,fill:mono&&fill!=='none'?'#ddd':fill,
      stroke:stroke==='none'?'none':mono?ink:node.paint?.color??stroke,'stroke-width':width*st*weight,'fill-opacity':opacity}));
  }
  if(profile.length) {
    const at=(x,y)=>xy(x/size,y/size);
    g.append(vector('polyline',{...base,points:profile.map(point=>at(...point).join(',')).join(' ')}));
    if(['concave','convexMirror'].includes(node.key)) for(let i=8;i<64;i+=8) {
      const [x,y]=profile[i],[x1,y1]=at(x,y),[x2,y2]=at(x+5,y-3);
      g.append(vector('line',{...base,x1,y1,x2,y2,'stroke-width':st}));
    }
  }
  for(const glyph of scientific||art||profile.length?[]:declared??spec.glyph) {
    if(node.contents&&(glyph.meniscus||['liquid','warm'].includes(glyph.fill)||node.key==='chemDean'&&glyph.fill==='amberglass')) continue;
    if(piece&&node.hideHighlights&&['highlight','shadow'].includes(glyph.fill??glyph.color)) continue;
    if(mono&&glyph.color==='highlight'||mono&&!glyph.color&&glyph.commands&&tint(glyph.fill)==='none') continue;
    const isStyled=Object.hasOwn(glyph,'color');
    const fill=isStyled?tint(glyph.fill):spec.domain==='chemistry'&&glyph.type==='polygon'&&spec.family<3?tint('glass'):'none';
    const width=glyph.color==='highlight'?1.45:glyph.color==='detail'?1.05:1.75;
    const attrs=isStyled?{...base,stroke:color(glyph.color),'stroke-width':width*st*weight,fill}:{...base,fill};
    if(piece) attrs['data-glass-layer']=glyph.fill??glyph.color??'outline';
    if(glyph.commands) {
      const d=glyph.commands.map(([command,...coords])=>{
        const values=[];
        for(let i=0;i<coords.length;i+=2) values.push(...(glyph.fixed?p(node.x+coords[i]*size,node.y+coords[i+1]*size):xy(coords[i],coords[i+1])));
        return [command,...values].join(' ');
      }).join(' ');
      g.append(vector('path',{...attrs,d}));
    } else if(glyph.points) {
      const points=[];
      for(let i=0;i<glyph.points.length;i+=2) points.push(xy(glyph.points[i],glyph.points[i+1]).join(','));
      g.append(vector(glyph.type==='polygon'?'polygon':'polyline',{...attrs,points:points.join(' ')}));
    } else if(glyph.type==='ellipse') {
      const [cx,cy]=xy(glyph.x,glyph.y),odd=node.turn%2;
      if(node.angle&&glyph.rx!==glyph.ry) {
        const at=(x,y)=>xy(glyph.x+x*glyph.rx,glyph.y+y*glyph.ry).join(' '),k=.5522847498;
        const d=`M ${at(1,0)} C ${at(1,k)} ${at(k,1)} ${at(0,1)} C ${at(-k,1)} ${at(-1,k)} ${at(-1,0)} C ${at(-1,-k)} ${at(-k,-1)} ${at(0,-1)} C ${at(k,-1)} ${at(1,-k)} ${at(1,0)} Z`;
        g.append(vector('path',{...attrs,d}));
      } else g.append(vector('ellipse',{...attrs,cx,cy,rx:(odd?glyph.ry:glyph.rx)*st*size,ry:(odd?glyph.rx:glyph.ry)*st*size}));
    } else {
      const [x,y]=xy(glyph.x,glyph.y);
      g.append(vector('text',{x,y,fill:glyph.color?color(glyph.color):ink,'font-family':'Arial, sans-serif',
        'font-size':glyph.size*st*size,'text-anchor':'middle','dominant-baseline':'central'},glyph.value));
    }
  }
  if(piece?.interior&&!thumbnail) {
    const points=poly=>poly.map(p=>p.join(',')).join(' ');
    if(node.contents) for(const band of contentsBands(piece.interior,xy,node.contents)) {
      g.append(vector('polygon',{points:points(band.points),stroke:'none',
        fill:mono?['#555','#aaa','#ddd'][band.index]:band.fill,'fill-opacity':.82,
        'data-glass-layer':['deposit','lower','upper'][band.index]}));
    }
    if(interactive) g.append(vector('polygon',{points:points(piece.interior.map(p=>xy(...p))),
      'data-mount-contents':node.id,fill:'transparent',stroke:'none',style:'cursor:pointer'}));
  }
  const caption=mountLabelText(node);
  if(label&&caption) {
    const inside=mechanic&&node.key==='block'&&caption.length<=8&&(!node.labelSide||node.labelSide==='auto');
    let position=inside?{x:node.x-(node.mechCenterForce?10*size:0),y:node.y,anchor:'middle'}:labelPosition??mountLabelPosition(node);
    if(mechanic&&node.key==='pendulum'&&caption.length<=5&&(!node.labelSide||node.labelSide==='auto')) {
      const pivot=mountPort(node,1),bob=mountPort(node,2),dx=bob.x-pivot.x,dy=bob.y-pivot.y,n=Math.hypot(dx,dy)||1;
      position={x:(pivot.x+bob.x)/2-12*dy/n,y:(pivot.y+bob.y)/2+12*dx/n,anchor:'middle'};
    }
    const [x,y]=p(position.x,position.y);
    mechanicalLabel(g,caption,x,y,st,mono?ink:theme.label,position.anchor,true);
  }
  return g;
}

function hoseCurve(points,radius) {
  let d='M '+points[0].join(' ');
  for(let i=1;i<points.length-1;i++) {
    const a=points[i-1],b=points[i],c=points[i+1],m=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.hypot(c[0]-b[0],c[1]-b[1]);
    if(m<1e-8||n<1e-8) continue;
    const bend=Math.min(radius,m/2,n/2),x=b[0]+(a[0]-b[0])*bend/m,y=b[1]+(a[1]-b[1])*bend/m;
    const u=b[0]+(c[0]-b[0])*bend/n,v=b[1]+(c[1]-b[1])*bend/n;
    d+=' L '+x+' '+y+' Q '+b.join(' ')+' '+u+' '+v;
  }
  return d+' L '+points.at(-1).join(' ');
}

// Paths start at their common contact. The visible branch belongs where the two paths diverge.
export function firstBranch(a,b) {
  const EPS=1e-7;
  let p=a[0],i=1,j=1;
  while(i<a.length&&j<b.length) {
    const m=Math.hypot(a[i][0]-p[0],a[i][1]-p[1]),n=Math.hypot(b[j][0]-p[0],b[j][1]-p[1]);
    if(m<EPS) {i++;continue;}
    if(n<EPS) {j++;continue;}
    const u=[(a[i][0]-p[0])/m,(a[i][1]-p[1])/m],v=[(b[j][0]-p[0])/n,(b[j][1]-p[1])/n];
    if(Math.hypot(u[0]-v[0],u[1]-v[1])>EPS) return p;
    const length=Math.min(m,n);p=[p[0]+u[0]*length,p[1]+u[1]*length];
    if(m<=n+EPS) i++;
    if(n<=m+EPS) j++;
  }
  return p;
}

function visibleElectricWire(path,horizontal,joined) {
  const fragments=[];
  let run=[path[0]];
  for(let i=1;i<path.length;i++) {
    const [x,a]=path[i-1],[u,b]=path[i],direction=Math.sign(b-a);
    if(u===x&&direction) {
      const crossings=[...new Set(horizontal.filter(h=>{
        const interior=h.left<x-.5&&h.right>x+.5;
        const atDot=joined.has(x+','+h.y)&&(h.left===x||h.right===x);
        return (interior||atDot)&&(h.y-a)*direction>5&&(b-h.y)*direction>5;
      }).map(h=>h.y))];
      crossings.sort((m,n)=>(m-n)*direction);
      for(const y of crossings) {
        if((y-run.at(-1)[1])*direction<=5) continue;
        run.push([x,y-3.8*direction]);
        fragments.push(run);
        run=[[x,y+3.8*direction]];
      }
    }
    run.push([u,b]);
  }
  fragments.push(run);
  return fragments;
}

function lightArrow(points,color,st) {
  const [a,b]=points;
  const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
  if(length<11*st) return null;
  const x=a[0]+dx*.58,y=a[1]+dy*.58,ux=dx/length,uy=dy/length,size=Math.min(9*st,length*.26);
  const corners=[[-size,-size*.42],[0,0],[-size,size*.42]]
    .map(([u,v])=>[x+ux*u-uy*v,y+uy*u+ux*v].join(',')).join(' ');
  return vector('polyline',{points:corners,fill:'none',stroke:color,'stroke-width':1.7*st,
    'stroke-linecap':'round','stroke-linejoin':'round'});
}

function drawMountCallouts(root,data,p,st,color,editable,layerState) {
  for(const {node,index,tip,leader,lines,box} of mountCallouts(data)) {
    const interactive=editable&&!layerState(node).locked;
    const group=vector('g',interactive?{'data-mount-callout':index,'data-callout-node':node.id}:{'pointer-events':'none'});
    const angle=Math.atan2(leader[0][1]-tip[1],leader[0][0]-tip[0]);
    const wing=sign=>[tip[0]+8*Math.cos(angle+sign*.4),tip[1]+8*Math.sin(angle+sign*.4)];
    const points=coords=>coords.map(([x,y])=>p(x,y).join(',')).join(' ');
    group.append(vector('polyline',{points:points([tip,...leader]),stroke:color,fill:'none','stroke-width':1.3*st}),
      vector('polygon',{points:points([tip,wing(-1),wing(1)]),fill:color}));
    if(interactive) {
      const [x,y]=p(box.left-3,box.top-2);
      group.append(vector('rect',{x,y,width:(box.right-box.left+6)*st,height:(box.bottom-box.top+4)*st,fill:'transparent','pointer-events':'all'}));
    }
    const alignRight=node.callouts[index].side==='left';
    for(const [row,line] of lines.entries()) {
      let x=alignRight?box.right-line.reduce((total,run)=>total+run.width,0):box.left;
      for(const run of line) {
        const [px,py]=p(x,box.top+7+row*16-run.script*4);
        group.append(vector('text',{x:px,y:py,fill:color,'font-family':'Arial, sans-serif','font-size':run.size*st,
          'dominant-baseline':'central','xml:space':'preserve'},run.text));
        x+=run.width;
      }
    }
    root.append(group);
  }
}

function drawElectricMarks(root,data,traces,labels,nets,p,st,ink,mono) {
  const occupied=mountCallouts(data).map(c=>c.box);
  const box=(x,y,w,h)=>({left:x-w,right:x+w,top:y-h,bottom:y+h});
  for(const n of data.nodes) {
    occupied.push(box(n.x,n.y,...mountExtent(n)));
    if(n.sense) occupied.push(box(n.x,n.y,45,45));
    const label=labels.get(n.id);
    if(label) {
      const w=mountLabelText(n).length*3.6;
      occupied.push(box(label.x+(label.anchor==='end'?-w:label.anchor==='start'?w:0),label.y,w,8));
    }
  }
  const free=b=>!occupied.some(o=>b.left<o.right+3&&b.right>o.left-3&&b.top<o.bottom+3&&b.bottom>o.top-3);
  function caption(x,y,text,color,key) {
    const w=Array.from(text).length*3.8+3;
    const offsets=[-15,15,-34,34,-53,53,-72,72].flatMap(d=>[0,28,-28].map(dx=>[dx,d]));
    const [dx,dy]=offsets.find(([a,b])=>free(box(x+a,y+b,w,8)))??offsets[0];
    occupied.push(box(x+dx,y+dy,w,8));
    const [u,v]=p(x+dx,y+dy);
    if(Math.abs(dy)>18||dx) root.append(vector('polyline',{points:[p(x,y),p(x+dx,y+dy-Math.sign(dy)*8)].join(' '),
      stroke:color,'stroke-width':st,fill:'none','pointer-events':'none'}));
    root.append(vector('text',{x:u,y:v,'data-electric-mark':key,'text-anchor':'middle','dominant-baseline':'central',
      'font-size':11*st,'font-weight':600,fill:color,stroke:'#fff','stroke-width':3*st,'paint-order':'stroke','pointer-events':'none'},text));
  }
  let counter=0;
  const seen=new Set(),used=new Set(data.links.map(l=>l.mark?.text));
  function nextLabel() {
    do {counter++;} while(used.has('I'+counter));
    return 'I'+counter;
  }
  for(const {link,path,start} of traces) {
    if(start.kind!=='electric') continue;
    const mark=link.mark,net=nets.byPin.get(circuitPinKey(link.a));
    if(mark) {
      const a=wireAnchor(path,mark),color=mono?ink:'#a44412';
      if(a) {
        const {x,y,dx,dy}=a;
        const at=(u,v)=>p(x+u*dx-v*dy,y+u*dy+v*dx);
        if(mark.dir) root.append(vector('polyline',{points:[at(-5,-4),at(5,0),at(-5,4)].join(' '),
          'data-wire-arrow':link.id,fill:'none',stroke:color,'stroke-width':2.2*st,'pointer-events':'none'}));
        caption(x,y,mark.text||nextLabel(),color,link.id);
      }
    }
    if(data.potentials&&!seen.has(net)) {
      const a=wireAnchor(path,{position:mark?75:50,dir:1})??start;
      caption(a.x,a.y,net.number==='0'?'0 V':'V('+net.number+')',mono?ink:'#126481','potential');
      seen.add(net);
    }
  }
  if(data.loops) for(const [i,loop] of circuitLoops(data).entries()) {
    const mean=k=>loop.reduce((sum,n)=>sum+n[k],0)/loop.length;
    caption(mean('x'),mean('y'),'↻ M'+(i+1),mono?ink:'#843c92','loop');
  }
}

function drawCircuitNumbers(root,data,known,junctions,labels,p,st,ink,mono) {
  if(!data.numbered) return;
  const {networks,byPin}=numberCircuit(data);
  const spots=new Map();
  function locate(net,x,y) {
    if(!spots.has(net)) spots.set(net,new Map());
    spots.get(net).set(x.toFixed(5)+','+y.toFixed(5),{x,y});
  }
  const degrees=new Map();
  for(const link of data.links) {
    if(mountPort(known.get(link.a.id),link.a.port).kind!=='electric') continue;
    for(const ref of [link.a,link.b]) degrees.set(ref.id,(degrees.get(ref.id)??0)+1);
  }
  for(const node of data.nodes) {
    if(!['junction','node'].includes(node.key)||(degrees.get(node.id)??0)<3) continue;
    const net=byPin.get(circuitPinKey({id:node.id,port:0}));
    if(net) locate(net,node.x,node.y);
  }
  for(const [key,routes] of junctions) {
    const net=byPin.get(key);
    if(!net) continue;
    for(let i=1;i<routes.length;i++) for(let j=0;j<i;j++) locate(net,...firstBranch(routes[i],routes[j]));
  }
  const occupied=data.nodes.flatMap(node=>{
    const label=labels.get(node.id);
    if(!label) return [];
    const w=mountLabelText(node).length*6.4,offset=label.anchor==='end'?w:label.anchor==='middle'?w/2:0;
    return [{x:label.x-offset,y:label.y-6,w,h:12}];
  });
  const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
  for(const net of networks) {
    if(!net.branchName||!spots.has(net)) continue;
    const point=spots.get(net).values().next().value;
    const w=net.branchName.length*6.3;
    const candidates=[[7,-16],[-w-7,-16],[7,4],[-w-7,4],[-w/2,-20],[-w/2,8]];
    const options=candidates.map(([dx,dy])=>({x:point.x+dx,y:point.y+dy,w,h:11}));
    const box=options.find(b=>!occupied.some(o=>overlap(o,b)))??options[0];
    const shift=net.contacts.find(c=>c.node.netOffset)?.node.netOffset;
    if(shift) {box.x+=shift[0];box.y+=shift[1];}
    occupied.push(box);
    const [x,y]=p(box.x,box.y+5);
    root.append(vector('text',{x,y,'text-anchor':'start','dominant-baseline':'central','font-size':10*st,
      'font-family':'Arial, sans-serif','font-weight':700,fill:mono?ink:'#17649d',
      stroke:'#fff','stroke-width':2.8*st,'paint-order':'stroke','pointer-events':'none'},net.branchName));
  }
}

function drawMechanicalLink(root,link,known,{p,st,ink,interactive,selected,controls,controlScale,mono,endpointEditable}) {
  const {style,label}=link.mechanical;
  const color=selected?'#076dd0':mono?ink:style==='force'?'#ad4537':style==='vector'?'#147064':ink;
  const sourcePaths=mountMechanicalPaths(link,known),paths=sourcePaths.map(path=>path.map(point=>p(...point)));
  const main=paths[0],start=main[0],end=main.at(-1);
  const draw=(coordinates,stroke,width,attrs={})=>root.append(vector('polyline',{
    points:coordinates.map(point=>point.join(',')).join(' '),fill:'none',stroke,'stroke-width':width*st,
    'stroke-linecap':'round','stroke-linejoin':'round',...attrs
  }));
  function tip(point,towards,kind) {
    const theta=Math.atan2(point[1]-towards[1],point[0]-towards[0]);
    const size=Math.min(9*st,Math.hypot(end[0]-start[0],end[1]-start[1])*.3);
    if(size<1) return;
    const side=sign=>[point[0]-size*Math.cos(theta+sign*.44),point[1]-size*Math.sin(theta+sign*.44)];
    if(kind==='full') root.append(vector('polygon',{points:[side(-1),point,side(1)].map(q=>q.join(',')).join(' '),fill:color}));
    else draw([side(-1),point,side(1)],color,1.55);
  }
  for(const path of paths) {
    draw(path,color,selected?2.45:1.55);
    if(interactive) draw(path,'transparent',12,{'pointer-events':'stroke','data-mount-link':link.id});
  }
  const curved=['arc','trajectory','dimension'].includes(style);
  const middle=curved&&main.length>2?main[Math.floor(main.length/2)]:[(start[0]+end[0])/2,(start[1]+end[1])/2];
  const tips=link.mechanical.tips??defaultTips(style);
  if(tips.some(kind=>kind!=='none')) {
    const control=curved?middle.map((v,k)=>2*v-(start[k]+end[k])/2):null;
    tipFrames(main,control).forEach(([point,towards],i)=>{
      if(tips[i]!=='none') tip(point,towards,tips[i]);
    });
  }
  if(interactive&&selected&&curved&&Math.hypot(end[0]-start[0],end[1]-start[1])>1) {
    controls.append(vector('circle',{cx:middle[0],cy:middle[1],r:5*controlScale,fill:'#fff',stroke:color,
      'stroke-width':1.5*controlScale,'data-mechanical-curve':link.id,style:'cursor:grab'}));
  }
  const text=style==='dimension'?measureLabel(sourcePaths[0][0],sourcePaths[0].at(-1),label):label;
  if(text) {
    const source=sourcePaths[0],a=source[0],b=source.at(-1);
    const mid=curved&&source.length>2?source[Math.floor(source.length/2)]:[(a[0]+b[0])/2,(a[1]+b[1])/2];
    const label=mechanicalCaption(a,b,mid,style);
    mechanicalLabel(root,text,...p(label.x,label.y),st,color,label.anchor);
  }
  if(interactive&&selected) {
    for(const ref of [link.a,link.b]) {
      const node=known.get(ref.id);
      if(node.key!=='mechanicalEnd'||!endpointEditable(node)) continue;
      const [cx,cy]=p(node.x,node.y);
      controls.append(vector('circle',{cx,cy,r:5*controlScale,fill:'#fff',stroke:color,
        'stroke-width':1.5*controlScale,'data-mechanical-endpoint':node.id}));
    }
  }
}

function drawMountGuides(root,data,known,{p,st,ink,mono,interactive,selected,multi,layerState}) {
  for(const {guide,paths,labels,circles,marker} of mountGuides(data,known)) {
    const layer=layerState(guide);
    if(layer.hidden) continue;
    const hit=interactive&&!layer.locked;
    const color=guide.id===selected||multi?.has(guide.id)?'#076dd0':mono?ink:'#155b60';
    const group=vector('g',hit?{'data-mount-guide':guide.id}:layer.locked?{'pointer-events':'none'}:{});
    function line(a,b,{dashed=false,arrow=false}={}) {
      const [x1,y1]=p(...a),[x2,y2]=p(...b),len=Math.hypot(x2-x1,y2-y1);
      if(len<.01*st) return;
      const coords={x1,y1,x2,y2};
      group.append(vector('line',{...coords,stroke:color,'stroke-width':(dashed?1.1:1.75)*st,
        ...(dashed?{'stroke-dasharray':`${5*st} ${4*st}`}:{})}));
      if(hit) group.append(vector('line',{...coords,stroke:'transparent','stroke-width':10*st,'pointer-events':'stroke'}));
      if(!arrow) return;
      const ux=(x2-x1)/len,uy=(y2-y1)/len,tip=Math.min(st*8,len*.25),half=tip*.42;
      const points=[[x2-tip*ux+half*uy,y2-tip*uy-half*ux],[x2,y2],
        [x2-tip*ux-half*uy,y2-tip*uy+half*ux]].map(pt=>pt.join(',')).join(' ');
      group.append(vector('polyline',{points,stroke:color,fill:'none','stroke-width':1.5*st}));
    }
    for(const path of paths) line(path.a,path.b,path);
    for(const {point,radius,dashed} of circles) {
      const [cx,cy]=p(...point);
      group.append(vector('circle',{cx,cy,r:radius*st,stroke:color,fill:dashed?'none':color,'stroke-width':st,
        ...(dashed?{'stroke-dasharray':`${6*st} ${5*st}`}:{})}));
    }
    for(const {point,text} of labels) mechanicalLabel(group,text,...p(...point),st,color);
    if(marker) {
      const [cx,cy]=p(...marker);
      group.append(vector('circle',{cx,cy,r:4*st,fill:'#fff',stroke:color,'stroke-width':1.6*st,
        ...(hit&&guide.type==='frenet'?{'data-guide-point':guide.id,style:'cursor:grab'}:
          hit&&guide.height!=null?{'data-guide-height':guide.id,style:'cursor:ns-resize'}:{})}));
    }
    root.append(group);
  }
}

export function paintMount(data,map={}) {
  const {p=(x,y)=>[x,y],st=1,ink='#26384d',mono=false,interactive=false,selected=null,from=null,rotationPoint=null}=map;
  const mechanic=map.mechanic??(data.subject==='mechanics'||data.nodes.some(n=>mountSymbols.get(n.key).family===2));
  const layerState=mountLayerState(data),visibleNodes=data.nodes.filter(node=>!layerState(node).hidden);
  const visibleLinks=data.links.filter(link=>!layerState(link).hidden);
  const multi=map.multi,selectedId=id=>selected===id||multi?.has(id);
  const root=vector('g'),forces=vector('g'),ports=vector('g'),controls=vector('g'),known=new Map(data.nodes.map(n=>[n.id,n])),junctions=new Map();
  const traces=visibleLinks.filter(link=>!link.rigid).map(link=>({
    link,start:mountPort(known.get(link.a.id),link.a.port),path:mountLinkPath(link,data,known)
  }));
  const annotations=data.potentials||data.loops||visibleLinks.some(l=>l.mark);
  const nets=data.netColors||annotations?numberCircuit(data):null;
  const colors=['#126491','#b34320','#21804b','#803e99','#996300','#016d72','#b12f68'];
  const palette=new Map(nets?.networks.map((net,i)=>[net,colors[i%colors.length]]));
  const horizontal=traces.filter(trace=>trace.start.kind==='electric').flatMap(({path})=>path.slice(1).flatMap(([x,y],i)=>{
    const [a,b]=path[i];
    return y===b&&x!==a?[{left:Math.min(x,a),right:Math.max(x,a),y}]:[];
  }));
  const joined=new Set(visibleNodes.filter(n=>n.key==='junction').map(n=>n.x+','+n.y));
  for(const {link,start,path} of traces) {
    if(link.mechanical) {
      const locked=layerState(link).locked,group=vector('g',locked?{'pointer-events':'none'}:{});
      const layer=['force','vector'].includes(link.mechanical.style)?forces:root;
      drawMechanicalLink(group,link,known,{p,st,ink,interactive:interactive&&!locked,
        selected:selectedId(link.id),controls,controlScale:map.controlScale??1,mono,
        endpointEditable:n=>!layerState(n).locked&&!layerState(n).hidden});
      layer.append(group);
      continue;
    }
    const editable=interactive&&!layerState(link).locked;
    const netColor=data.netColors&&start.kind==='electric'?palette.get(nets.byPin.get(circuitPinKey(link.a))):null;
    const clr=mono?ink:netColor??link.hose?.color??mountColors[start.kind];
    if(link.simulated) {
      const result=traceMountLink(link,data,known);
      paintOpticLines(root,vector,result.segments.map(segment=>({label:'Rayon calculé',points:[segment.from,segment.to],arrow:true})),
        point=>p(...point),mono,1.35*st);
      if(!editable) continue;
      for(const segment of result.segments) {
        const points=[segment.from,segment.to].map(q=>p(...q).join(',')).join(' ');
        root.append(vector('polyline',{points,fill:'none',stroke:'transparent','stroke-width':12*st,
          'pointer-events':'stroke','data-mount-link':link.id}));
      }
    }
    if(start.kind==='electric'&&path.length>1) for(const [end,points] of [[link.a,path],[link.b,[...path].reverse()]]) {
      if(['corner','junction','netLabel'].includes(known.get(end.id).key)) continue;
      const key=end.id+':'+end.port;
      if(!junctions.has(key)) junctions.set(key,[]);
      junctions.get(key).push(points);
    }
    if(path.length<2) {
      const [cx,cy]=p(start.x,start.y);
      root.append(vector('circle',{cx,cy,r:2.5*st,fill:clr}));
      continue;
    }
    const mapped=path.map(([x,y])=>p(x,y)),points=mapped.map(q=>q.join(',')).join(' ');
    const rounded=hoseKinds.has(start.kind);
    const width=link.hose?.diameter??(rounded?2.45:1.65);
    const style={...(rounded?{d:hoseCurve(mapped,6*st)}:{points}),fill:'none',stroke:selectedId(link.id)?'#076dd0':clr,
      'stroke-width':(selectedId(link.id)?Math.max(width,3.35):width)*st,'stroke-linecap':'round','stroke-linejoin':'round'};
    if(['thermal','signal','gas','vacuum','vapor','sound','field','opticalAxis'].includes(start.kind)) style['stroke-dasharray']=`${6*st} ${3*st}`;
    if(link.simulated) style.opacity=.3;
    if(link.opticStyle==='virtual'||link.opticStyle==='construction') style['stroke-dasharray']=`${5*st} ${4*st}`;
    if(link.opticStyle==='curve'||link.opticStyle==='arc') {
      const [a,b]=mapped,dx=b[0]-a[0],dy=b[1]-a[1],bx=(a[0]+b[0])/2-dy*.27,by=(a[1]+b[1])/2+dx*.27;
      root.append(vector('path',{...style,d:`M ${a.join(' ')} Q ${bx} ${by} ${b.join(' ')}`}));
      if(editable) root.append(vector('path',{d:`M ${a.join(' ')} Q ${bx} ${by} ${b.join(' ')}`,fill:'none',stroke:'transparent','stroke-width':14*st,
        'pointer-events':'stroke','data-mount-link':link.id}));
    } else if(start.kind==='electric') {
      const fragments=visibleElectricWire(path,horizontal,joined);
      for(const fragment of fragments) root.append(vector('polyline',{...style,points:fragment.map(q=>p(...q).join(',')).join(' ')}));
    } else root.append(vector(rounded?'path':'polyline',style));
    const direction=link.opticStyle;
    if(start.kind==='optical'&&(['arrow','doubleArrow','virtual','dimension','ray'].includes(direction)||
      !direction&&(link.ray||[link.a,link.b].some(ref=>known.get(ref.id).key==='opticalRayPoint')))) {
      const arrow=lightArrow(mapped,style.stroke,st);
      if(arrow) root.append(arrow);
      if(direction==='doubleArrow'||direction==='dimension') {
        const reversed=lightArrow([...mapped].reverse(),style.stroke,st);
        if(reversed) root.append(reversed);
      }
    }
    if(direction==='dimension') {
      const [a,b]=path,[x,y]=p((a[0]+b[0])/2,(a[1]+b[1])/2-6);
      root.append(vector('text',{x,y,fill:ink,'text-anchor':'middle','font-size':10*st},measureLabel(a,b,'','mm')));
    }
    if(editable&&direction!=='arc'&&direction!=='curve') root.append(vector('polyline',{points,fill:'none',stroke:'transparent','stroke-width':14*st,
      'pointer-events':'stroke','data-mount-link':link.id}));
  }
  const shown=new Set();
  for(const routes of junctions.values()) for(let i=0;i<routes.length;i++) for(let j=0;j<i;j++) {
    const [cx,cy]=p(...firstBranch(routes[i],routes[j])),key=cx.toFixed(5)+','+cy.toFixed(5);
    if(shown.has(key)) continue;
    shown.add(key);
    root.append(vector('circle',{cx,cy,r:2.45*st,fill:mono?ink:mountColors.electric}));
  }
  // Optical connector coordinates are extended to the face of each apparatus.
  // This removes the gaps around lenses, stops and screens without changing the saved anchors.
  const opticalFace={converge:6,diverge:5,slit:4,doubleSlit:4,screen:4,
    grating:6,fringeScreen:12,polarizer:7,iris:6,objective:16,beam:15,mirror:3,concave:5};
  const faces=new Set();
  for(const link of data.links) for(const end of [link.a,link.b]) {
    if(link.simulated) continue;
    const n=known.get(end.id),point=mountPort(n,end.port),art=catalogOptic(n.key);
    const [dx]=rotateCoordinates(point.dx,point.dy,-mountAngle(n));
    const opening=['slit','doubleSlit','apertureRect','apertureRound','iris'].includes(n.key);
    const face=opening?0:art?(Math.abs(dx)>.5?art.size[0]:art.size[1])*.5*mountSize(n):opticalFace[n.key];
    const key=end.id+':'+end.port;
    if(face===undefined||point.kind!=='optical'||faces.has(key)||Math.hypot(point.x-n.x,point.y-n.y)<face+.5||end.port>=2&&mountSymbols.get(n.key).ports.length===7) continue;
    faces.add(key);
    const [x1,y1]=p(point.x,point.y),[x2,y2]=p(n.x+face*point.dx,n.y+face*point.dy);
    root.append(vector('line',{x1,y1,x2,y2,stroke:mono?ink:mountColors.optical,'stroke-width':1.65*st,'stroke-linecap':'round'}));
  }
  for(const n of visibleNodes) if(n.study?.refs?.every(id=>known.has(id)&&!layerState(known.get(id)).hidden)) {
    const construction=projectLensConstruction(...n.study.refs.map(id=>known.get(id)),n.study);
    if(!construction) continue;
    paintOpticLines(root,vector,construction.lines,point=>p(...point),mono,1.35*st);
    if(construction.image) {
      const [x,y]=p(...construction.image);
      root.append(vector('text',{x:x+6*st,y:y+12*st,fill:ink,'font-size':11*st},n.study.caption?'A′B′':'A′B′ · '+construction.nature.toLowerCase()));
    }
    for(const {at,text,strong} of construction.labels) {
      const [x,y]=p(...at);
      root.append(vector('text',{x,y,fill:ink,'font-size':(strong?13:11)*st,'text-anchor':'middle',...(strong?{'font-weight':600}:{})},text));
    }
  }
  const labels=mountLabels({...data,nodes:visibleNodes}),routed=new Set(data.links.map(link=>link.mechanical?.pulley));
  const mechanicalBodies=new Set(data.links.filter(l=>l.mechanical).flatMap(l=>[l.a.id,l.b.id]));
  const sideLeads=new Set(data.links.flatMap(l=>[l.a,l.b]).filter(ref=>ref.port<2).map(ref=>ref.id));
  const centerForces=new Set(data.links.filter(l=>l.mechanical?.style==='force'&&l.a.port===2).map(l=>l.a.id));
  for(const n of visibleNodes) {
    const locked=layerState(n).locked,hitEnabled=interactive&&!locked;
    let displayed=mechanic?{...n,mechLeads:sideLeads.has(n.id),mechCenterForce:centerForces.has(n.id)}:n;
    if(routed.has(n.id)) displayed={...displayed,routedRope:true};
    else if(n.key==='block'&&mechanicalBodies.has(n.id)&&!sideLeads.has(n.id)&&!map.mechanicalPorts)
      displayed={...displayed,shortBlock:true};
    if(n.study?.refs||n.study?.diffractionRefs) {
      try {displayed={...n,study:resolveOpticalStudy(n.study,data.nodes)};}
      catch(e) {displayed={...n,studyError:e.message};}
    }
    const g=mountSymbolSvg(displayed,{stroke:selectedId(n.id)?'#076dd0':mono?ink:null,st,p,interactive:hitEnabled,mono,mechanic,labelPosition:labels.get(n.id)});
    if(locked) g.setAttribute('pointer-events','none');
    if(hitEnabled) {
      const [x,y]=p(n.x,n.y);
      const [w,h]=mountExtent(n),extentX=Math.max(7,w),extentY=Math.max(7,h);
      const hit=vector('rect',{x:x-extentX*st,y:y-extentY*st,width:2*extentX*st,height:2*extentY*st,
        fill:'transparent',stroke:'none','pointer-events':'all',style:'cursor:move'});
      if(n.key!=='opticStudy') g.prepend(hit);
      else if(selectedId(n.id)) g.querySelector('rect')?.setAttribute('stroke','#076dd0');
      if(multi?.has(n.id)) {
        const pad=4*(map.controlScale??1);
        controls.append(vector('rect',{x:x-extentX*st-pad,y:y-extentY*st-pad,
          width:2*(extentX*st+pad),height:2*(extentY*st+pad),rx:2,fill:'none',
          stroke:'#076dd0','stroke-width':map.controlScale??1,'stroke-dasharray':'4 3',
          'pointer-events':'none','data-mount-frame':n.id}));
      }
      for(const [i] of mountSymbols.get(n.key).ports.entries()) {
        if(mechanic&&mountSymbols.get(n.key).family===2&&!map.mechanicalPorts) continue;
        if(n.key==='block'&&i>=2&&!map.mechanicalPorts) continue;
        if(mechanic&&n.key==='block'&&i<2&&!sideLeads.has(n.id)) continue;
        if(i>=2&&['converge','diverge','objective','thickConverge','thickDiverge','planoConvex','planoConcave','meniscusPlus','meniscusMinus','cylinderLens','customLens'].includes(n.key)&&selected!==n.id&&!map.opticPorts) continue;
        if(i>=5&&mountSymbols.get(n.key).family===3&&n.optics?.focal==null) continue;
        const a=mountPort(n,i),[cx,cy]=p(a.x,a.y),active=from?.id===n.id&&from.port===i;
        const origin=from&&known.get(from.id),compatible=!origin||origin.id===n.id||mountPort(origin,from.port).kind===a.kind;
        const joined=data.links.some(l=>l.rigid&&(l.a.id===n.id&&l.a.port===i||l.b.id===n.id&&l.b.port===i));
        const port=vector('circle',{cx,cy,r:(active?5.7:joined?3.7:mechanic?3.3:4.7)*st,opacity:compatible?1:.27,
          fill:active||joined?mountColors[a.kind]:'#fff',stroke:mountColors[a.kind],'stroke-width':1.4*st,
          'data-mount-port':i,'data-mount-node':n.id});
        const pin=mountSymbols.get(n.key).component?.pins[i];
        const name=pin?'P'+(i+1)+' · '+pin+' · '+mountKinds[a.kind]:n.key==='block'?['Gauche','Droite','Centre G','Milieu supérieur','Milieu inférieur',
          'Sommet haut gauche','Sommet haut droit','Sommet bas gauche','Sommet bas droit','Milieu gauche','Milieu droit'][i]:
          mountSymbols.get(n.key).ports.length===7?['Entrée','Sortie','Centre O','Sommet haut','Sommet bas','Foyer objet F','Foyer image F′'][i]:null;
        port.append(vector('title',{},name??'Borne '+mountKinds[a.kind].toLowerCase()));
        ports.append(port);
      }
    }
    if(mountSymbols.get(n.key).ports.length===7&&n.optics?.focal!==undefined) for(const [index,name] of [[5,'F'],[6,'F′']]) {
      const port=mountPort(n,index),[x,y]=p(port.x,port.y),symbolic=typeof n.optics.focal==='string';
      root.append(vector('line',{x1:x,x2:x,y1:y-4*st,y2:y+4*st,stroke:ink,'stroke-width':st}),
        vector('text',{x,y:y+15*st,'text-anchor':'middle',fill:ink,'font-size':10*st},name+(symbolic?' ('+n.optics.focal+')':'')));
    }
    root.append(g);
  }
  if(interactive) {
    const trace=traces.find(t=>t.link.id===selected&&t.start.kind==='electric');
    trace?.path.slice(1,-1).forEach(([x,y],index)=>{
      const [cx,cy]=p(x,y);
      const handle=vector('circle',{cx,cy,r:5*st,stroke:'#076dd0','stroke-width':st,fill:'#fff',
        'data-wire-bend':index,'data-mount-link':selected});
      handle.append(vector('title',{},'Glisser pour déplacer ce coude'));
      root.append(handle);
    });
  }
  const single=known.get(selected),group=map.groupFrame;
  if(interactive&&map.transformHandles!==false&&(group||single&&!layerState(single).locked&&!layerState(single).hidden)) {
    const node=group??single,[w,h]=group?[group.w,group.h]:mountExtent(node),size=map.controlScale??1,pad=6*size;
    const [left,top]=p(node.x-w-pad,node.y-h-pad),[right,bottom]=p(node.x+w+pad,node.y+h+pad);
    controls.append(vector('rect',{x:left,y:top,width:right-left,height:bottom-top,rx:2*size,fill:'none',
      stroke:'#076dd0','stroke-width':size,'pointer-events':'none',[group?'data-group-frame':'data-mount-frame']:node.id??'true'}));
    for(const [corner,x,y,cursor] of [['nw',left,top,'nwse'],['ne',right,top,'nesw'],
      ['sw',left,bottom,'nesw'],['se',right,bottom,'nwse']]) {
      const grip=vector('rect',{x:x-4.5*size,y:y-4.5*size,width:9*size,height:9*size,rx:size,
        fill:'#fff',stroke:'#076dd0','stroke-width':1.4*size,'data-mount-resize':corner,'data-resize-node':group?'group':node.id,
        style:'cursor:'+cursor+'-resize'});
      grip.append(vector('title',{},'Tirer le coin pour redimensionner'));
      controls.append(grip);
    }
    if(group) {
      const [cx,cy]=p(group.x,group.y);
      controls.append(vector('circle',{cx,cy,r:3*size,stroke:'#076dd0',fill:'#fff',
        'stroke-width':size,'pointer-events':'none','data-group-pivot':'true'}));
    }
    const point=rotationPoint??{x:node.x,y:node.y-h-24*size};
    const [x1,y1]=p(node.x,node.y-h-pad),[x2,y2]=p(point.x,point.y);
    controls.append(vector('line',{x1,y1,x2,y2,stroke:'#076dd0','stroke-width':size,'pointer-events':'none'}));
    const grip=vector('circle',{cx:x2,cy:y2,r:6*size,fill:'#fff',stroke:'#076dd0','stroke-width':1.5*size,
      'data-mount-rotate':group?'group':node.id,style:'cursor:grab'});
    grip.append(vector('title',{},'Glisser pour faire pivoter · pas de 30°'));
    controls.append(grip);
  }
  root.append(forces);
  drawMountGuides(root,data,known,{p,st,ink,mono,interactive,selected,multi,layerState});
  drawMountCallouts(root,{...data,nodes:visibleNodes},p,st,mono?ink:styles[data.domain??'physics'].label,interactive,layerState);
  const readings=circuitReadings(data)?.values;
  for(const node of visibleNodes) if(node.sense) {
    const reading=readings?.get(node.id);
    const a=mountPort(node,0),b=mountPort(node,1);
    const length=Math.hypot(b.x-a.x,b.y-a.y);
    if(!length) continue;
    const dx=(b.x-a.x)/length,dy=(b.y-a.y)/length;
    for(const [index,sense] of node.sense.entries()){
      const side=index?1:-1,dir=side*sense;
      const label=labels.get(node.id);
      const near=label&&side*((label.y-node.y)*dx-(label.x-node.x)*dy);
      // Avec des valeurs, la flèche passe au-delà de toute la légende posée du même côté.
      const wide=reading&&near>0&&Math.abs(dy)>.5&&label.anchor!=='middle'?mountLabelText(node).length*5+8:0;
      const gap=wide?near+wide:near>0&&near<50?Math.max(28,near+15):26;
      const at=(u,v)=>p(node.x+dir*u*dx-(side*gap+v)*dy,node.y+dir*u*dy+(side*gap+v)*dx);
      const color=mono?ink:index?'#b34c16':'#1564a3';
      const [x,y]=at(0,side*10);
      root.append(vector('polyline',{points:[at(-22,0),at(22,0),at(15,-3),at(22,0),at(15,3)].join(' '),
        stroke:color,'stroke-width':1.5*st,fill:'none','pointer-events':'none'}));
      // Une valeur est plus large qu’un symbole : sur un dipôle vertical, elle part de la flèche vers l’extérieur.
      const out=-side*dy,anchor=reading&&Math.abs(dy)>.5?(out>0?'start':'end'):'middle';
      root.append(vector('text',{x,y,'text-anchor':anchor,'dominant-baseline':'central','font-size':11*st,fill:color,
        'pointer-events':'none'},reading?(index?'I = '+reading.i:'U = '+reading.u):index?'I':sense>0?'U₁₂':'U₂₁'));
    }
  }
  drawCircuitNumbers(root,data,known,junctions,labels,p,st,ink,mono);
  if(annotations) drawElectricMarks(root,{...data,nodes:visibleNodes,links:visibleLinks},traces,labels,nets,p,st,ink,mono);
  root.append(ports,controls);
  return root;
}
export function renderMountItem(item,options={}) {
  const b=mountBounds(item.mount),s=Math.max(.0001,Math.min(Math.abs(item.x2-item.x)/b.w,Math.abs(item.y2-item.y)/b.h));
  const x=Math.min(item.x,item.x2),y=Math.min(item.y,item.y2);
  return paintMount(item.mount,{p:(a,c)=>[x+(a-b.x)*s,y+(c-b.y)*s],st:s,ink:options.ink,mono:options.monochrome});
}
export function mountSvgExport(data,{mono=false}={}) {
  const b=mountBounds(data,{visible:true});
  const root=vector('svg',{xmlns:ns,viewBox:`${b.x} ${b.y} ${b.w} ${b.h}`,width:b.w,height:b.h,role:'img','aria-label':'Schéma de montage'});
  root.append(paintMount(data,{mono}));return root;
}


// Render only the two assemblies involved. Preview nodes never register hit targets.
export function fittingPreview(data,a,b){
  const ids=new Set([...rigidMembers(data,a.id),...rigidMembers(data,b.id)]);
  const nodes=data.nodes.filter(n=>ids.has(n.id)).map(n=>({...n,label:'',callouts:[]}));
  const links=data.links.filter(l=>ids.has(l.a.id)&&ids.has(l.b.id));
  const drawing={...data,nodes,links},box=mountBounds(drawing);
  const view=vector('svg',{viewBox:[box.x,box.y,box.w,box.h].join(' '),width:'100%',height:195,
    role:'img','aria-label':'Aperçu du raccord choisi','data-fitting-view':'true'});
  view.append(paintMount(drawing,{mono:true,ink:'#64717d',mechanic:false}));
  for(const ref of [a,b]){
    const p=mountPort(nodes.find(n=>n.id===ref.id),ref.port);
    view.append(vector('circle',{cx:p.x,cy:p.y,r:6,fill:'none',stroke:'#087c72','stroke-width':2}));
  }
  return view;
}
