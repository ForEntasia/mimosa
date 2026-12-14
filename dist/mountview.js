import {mountSymbols,mountPort,mountKinds,mountBounds,mountLinkPath,quarter,mountLabels,mountLabelPosition} from './mounts.js';

const ns='http://www.w3.org/2000/svg';
function vector(name,attrs={},value) {
  const el=document.createElementNS(ns,name);
  for(const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
  if(value!==undefined) el.textContent=value;
  return el;
}
export const mountColors={electric:'#283b58',tube:'#167c89',optical:'#d14d38',support:'#475975',thermal:'#b66022',signal:'#7352a3',liquid:'#1979a7',vapor:'#863d78',coolant:'#007e78',gas:'#925322',vacuum:'#576175',joint:'#3e6479',probe:'#94642a',sample:'#20714c',sound:'#326994',field:'#806237'};

export function mountSymbolSvg(node,{stroke='#23354e',st=1,p=(x,y)=>[x,y],label=true,interactive=false,labelPosition=null}={}) {
  const spec=mountSymbols.get(node.key),g=vector('g',interactive?{'data-mount-node':node.id}:{});
  const xy=(x,y)=>{
    const [a,b]=quarter(x,y,node.turn);
    return p(node.x+a,node.y+b);
  };
  const pathAttrs={stroke,'stroke-width':1.8*st,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'};
  for(const glyph of spec.glyph) {
    if(glyph.points) {
      const points=[];
      for(let i=0;i<glyph.points.length;i+=2) points.push(xy(glyph.points[i],glyph.points[i+1]).join(','));
      g.append(vector(glyph.type==='polygon'?'polygon':'polyline',{...pathAttrs,points:points.join(' ')}));
    } else if(glyph.type==='ellipse') {
      const [cx,cy]=xy(glyph.x,glyph.y),odd=node.turn%2;
      g.append(vector('ellipse',{...pathAttrs,cx,cy,rx:(odd?glyph.ry:glyph.rx)*st,ry:(odd?glyph.rx:glyph.ry)*st}));
    } else {
      const [x,y]=xy(glyph.x,glyph.y);
      g.append(vector('text',{x,y,fill:stroke,'font-family':'Arial, sans-serif','font-size':glyph.size*st,
        'text-anchor':'middle','dominant-baseline':'central'},glyph.value));
    }
  }
  if(label&&node.label) {
    const position=labelPosition??mountLabelPosition(node),[x,y]=p(position.x,position.y);
    g.append(vector('text',{x,y,fill:stroke,'font-family':'Arial, sans-serif','font-size':13*st,'font-weight':600,
      'text-anchor':position.anchor,'dominant-baseline':'central'},node.label));
  }
  return g;
}

export function paintMount(data,map={}) {
  const {p=(x,y)=>[x,y],st=1,ink='#23354e',mono=false,interactive=false,selected=null,from=null}=map;
  const root=vector('g'),ports=vector('g'),known=new Map(data.nodes.map(n=>[n.id,n]));
  for(const link of data.links) {
    if(link.rigid) continue;
    const start=mountPort(known.get(link.a.id),link.a.port),path=mountLinkPath(link,data,known);
    const clr=mono?ink:mountColors[start.kind];
    if(path.length<2) {
      const [cx,cy]=p(start.x,start.y);
      root.append(vector('circle',{cx,cy,r:2.5*st,fill:clr}));
      continue;
    }
    const points=path.map(([x,y])=>p(x,y).join(',')).join(' ');
    const style={points,fill:'none',stroke:selected===link.id?'#076dd0':clr,
      'stroke-width':(selected===link.id?3.5:start.kind==='tube'?3:1.9)*st,'stroke-linecap':'round','stroke-linejoin':'round'};
    if(['thermal','signal','gas','vacuum','vapor','sound','field'].includes(start.kind)) style['stroke-dasharray']=`${6*st} ${3*st}`;
    root.append(vector('polyline',style));
    if(interactive) root.append(vector('polyline',{points,fill:'none',stroke:'transparent','stroke-width':14*st,
      'pointer-events':'stroke','data-mount-link':link.id}));
  }
  const labels=mountLabels(data);
  for(const n of data.nodes) {
    const g=mountSymbolSvg(n,{stroke:selected===n.id?'#076dd0':ink,st,p,interactive,labelPosition:labels.get(n.id)});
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
export function mountSvgExport(data) {
  const b=mountBounds(data);
  const root=vector('svg',{xmlns:ns,viewBox:`${b.x} ${b.y} ${b.w} ${b.h}`,width:b.w,height:b.h,role:'img','aria-label':'Schéma de montage'});
  root.append(paintMount(data));return root;
}
