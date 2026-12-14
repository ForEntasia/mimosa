import {schematicArt} from './mountart.js';
import {mountSymbols,mountPort,mountKinds,mountBounds,mountLinkPath,quarter,mountLabels,mountLabelPosition} from './mounts.js';

const ns='http://www.w3.org/2000/svg';
function vector(name,attrs={},value) {
  const el=document.createElementNS(ns,name);
  for(const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
  if(value!==undefined) el.textContent=value;
  return el;
}
export const mountColors={electric:'#283b58',tube:'#167c89',optical:'#d14d38',support:'#475975',thermal:'#b66022',signal:'#7352a3',liquid:'#1979a7',vapor:'#863d78',coolant:'#007e78',gas:'#925322',vacuum:'#576175',joint:'#3e6479',probe:'#94642a',sample:'#20714c',sound:'#326994',field:'#806237'};

const styles={
  chemistry:{hot:'#b8533d',outline:'#224a58',detail:'#72949d',label:'#213f4b',accent:'#188f91',accentFill:'#ccf0eb',
    glass:'#e8f7f8',shadow:'#cce9ed',liquid:'#aee3e4',frost:'#b8dfe3',panel:'#e5eef0',display:'#214650',
    screen:'#e1f3ec',warm:'#fff0cc',amberglass:'#f3d9a1',paper:'#ffffff',highlight:'#ffffff'},
  physics:{hot:'#b8533d',outline:'#26384d',detail:'#6d8399',label:'#23354d',accent:'#336bb1',accentFill:'#e2effd',
    glass:'#e8f6fc',shadow:'#d7e6f4',liquid:'#b3ddf2',frost:'#ccdde8',panel:'#e6edf5',display:'#21435d',
    screen:'#e7f2f8',warm:'#fff0c9',amberglass:'#edd3a4',paper:'#ffffff',highlight:'#ffffff'}
};

export function mountSymbolSvg(node,{stroke=null,st=1,p=(x,y)=>[x,y],label=true,interactive=false,labelPosition=null,mono=false}={}) {
  const spec=mountSymbols.get(node.key),g=vector('g',interactive?{'data-mount-node':node.id}:{});
  const xy=(x,y)=>{
    const [a,b]=quarter(x,y,node.turn);
    return p(node.x+a,node.y+b);
  };
  const declared=schematicArt(node.key,spec);
  const theme=styles[spec.domain],ink=stroke??theme.outline;
  const color=key=>!key?'none':mono?ink:key==='outline'?ink:theme[key]??ink;
  const tint=key=>!key?'none':mono?(key==='detail'||key==='accent'?ink:key==='liquid'?'#ddd':'none'):theme[key]??'none';
  const base={stroke:ink,'stroke-width':1.65*st,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'};
  for(const glyph of declared??spec.glyph) {
    if(mono&&glyph.color==='highlight'||mono&&!glyph.color&&glyph.commands&&tint(glyph.fill)==='none') continue;
    const isStyled=Object.hasOwn(glyph,'color');
    const fill=isStyled?tint(glyph.fill):spec.domain==='chemistry'&&glyph.type==='polygon'&&spec.family<3?tint('glass'):'none';
    const width=glyph.color==='highlight'?1.45:glyph.color==='detail'?1.05:1.75;
    const attrs=isStyled?{...base,stroke:color(glyph.color),'stroke-width':width*st,fill}:{...base,fill};
    if(glyph.commands) {
      const d=glyph.commands.map(([command,...coords])=>{
        const values=[];
        for(let i=0;i<coords.length;i+=2) values.push(...(glyph.fixed?p(node.x+coords[i],node.y+coords[i+1]):xy(coords[i],coords[i+1])));
        return [command,...values].join(' ');
      }).join(' ');
      g.append(vector('path',{...attrs,d}));
    } else if(glyph.points) {
      const points=[];
      for(let i=0;i<glyph.points.length;i+=2) points.push(xy(glyph.points[i],glyph.points[i+1]).join(','));
      g.append(vector(glyph.type==='polygon'?'polygon':'polyline',{...attrs,points:points.join(' ')}));
    } else if(glyph.type==='ellipse') {
      const [cx,cy]=xy(glyph.x,glyph.y),odd=node.turn%2;
      g.append(vector('ellipse',{...attrs,cx,cy,rx:(odd?glyph.ry:glyph.rx)*st,ry:(odd?glyph.rx:glyph.ry)*st}));
    } else {
      const [x,y]=xy(glyph.x,glyph.y);
      g.append(vector('text',{x,y,fill:glyph.color?color(glyph.color):ink,'font-family':'Arial, sans-serif',
        'font-size':glyph.size*st,'text-anchor':'middle','dominant-baseline':'central'},glyph.value));
    }
  }
  if(label&&node.label) {
    const position=labelPosition??mountLabelPosition(node),[x,y]=p(position.x,position.y);
    g.append(vector('text',{x,y,fill:mono?ink:theme.label,'font-family':'Arial, sans-serif','font-size':12*st,'font-weight':600,
      'text-anchor':position.anchor,'dominant-baseline':'central'},node.label));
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

export function paintMount(data,map={}) {
  const {p=(x,y)=>[x,y],st=1,ink='#26384d',mono=false,interactive=false,selected=null,from=null}=map;
  const root=vector('g'),ports=vector('g'),known=new Map(data.nodes.map(n=>[n.id,n])),junctions=new Map();
  for(const link of data.links) {
    if(link.rigid) continue;
    const start=mountPort(known.get(link.a.id),link.a.port),path=mountLinkPath(link,data,known);
    const clr=mono?ink:mountColors[start.kind];
    if(start.kind==='electric'&&path.length>1) for(const [end,points] of [[link.a,path],[link.b,[...path].reverse()]]) {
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
    const rounded=['tube','coolant','liquid','vacuum','gas','vapor'].includes(start.kind);
    const style={...(rounded?{d:hoseCurve(mapped,6*st)}:{points}),fill:'none',stroke:selected===link.id?'#076dd0':clr,
      'stroke-width':(selected===link.id?3.35:rounded?2.45:1.65)*st,'stroke-linecap':'round','stroke-linejoin':'round'};
    if(['thermal','signal','gas','vacuum','vapor','sound','field'].includes(start.kind)) style['stroke-dasharray']=`${6*st} ${3*st}`;
    root.append(vector(rounded?'path':'polyline',style));
    if(interactive) root.append(vector('polyline',{points,fill:'none',stroke:'transparent','stroke-width':14*st,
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
    const n=known.get(end.id),face=opticalFace[n.key],point=mountPort(n,end.port);
    const key=end.id+':'+end.port;
    if(face===undefined||point.kind!=='optical'||faces.has(key)) continue;
    faces.add(key);
    const [x1,y1]=p(point.x,point.y),[x2,y2]=p(n.x+face*point.dx,n.y+face*point.dy);
    root.append(vector('line',{x1,y1,x2,y2,stroke:mono?ink:mountColors.optical,'stroke-width':1.65*st,'stroke-linecap':'round'}));
  }
  const labels=mountLabels(data);
  for(const n of data.nodes) {
    const g=mountSymbolSvg(n,{stroke:selected===n.id?'#076dd0':mono?ink:null,st,p,interactive,mono,labelPosition:labels.get(n.id)});
    if(interactive) {
      const [x,y]=p(n.x,n.y);
      const hit=vector('rect',{x:x-22*st,y:y-20*st,width:44*st,height:40*st,rx:5*st,
        fill:selected===n.id?'#1672ca10':'transparent',stroke:selected===n.id?'#1672ca80':'none',
        'stroke-width':st,'pointer-events':'all'});
      g.prepend(hit);
      for(const [i] of mountSymbols.get(n.key).ports.entries()) {
        const a=mountPort(n,i),[cx,cy]=p(a.x,a.y),active=from?.id===n.id&&from.port===i;
        const origin=from&&known.get(from.id),compatible=!origin||origin.id===n.id||mountPort(origin,from.port).kind===a.kind;
        const joined=data.links.some(l=>l.rigid&&(l.a.id===n.id&&l.a.port===i||l.b.id===n.id&&l.b.port===i));
        const port=vector('circle',{cx,cy,r:(active?5.7:joined?3.7:4.7)*st,opacity:compatible?1:.27,
          fill:active||joined?mountColors[a.kind]:'#fff',stroke:mountColors[a.kind],'stroke-width':1.4*st,
          'data-mount-port':i,'data-mount-node':n.id});
        port.append(vector('title',{},'Borne '+mountKinds[a.kind].toLowerCase()));
        ports.append(port);
      }
    }
    root.append(g);
  }
  root.append(ports);
  return root;
}
export function renderMountItem(item,options={}) {
  const b=mountBounds(item.mount),s=Math.max(.0001,Math.min(Math.abs(item.x2-item.x)/b.w,Math.abs(item.y2-item.y)/b.h));
  const x=Math.min(item.x,item.x2),y=Math.min(item.y,item.y2);
  return paintMount(item.mount,{p:(a,c)=>[x+(a-b.x)*s,y+(c-b.y)*s],st:s,ink:options.ink,mono:options.monochrome});
}
export function mountSvgExport(data,{mono=false}={}) {
  const b=mountBounds(data);
  const root=vector('svg',{xmlns:ns,viewBox:`${b.x} ${b.y} ${b.w} ${b.h}`,width:b.w,height:b.h,role:'img','aria-label':'Schéma de montage'});
  root.append(paintMount(data,{mono}));return root;
}
