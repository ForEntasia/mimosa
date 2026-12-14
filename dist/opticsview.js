import {evaluateStudy,opticalStudies} from './optics.js';

const colors=['#1558a1','#b13d31','#146956','#6748a2','#9a590d','#495b70'];
const fmt=x=>(Math.abs(x)<1e-10?'0':Number(x.toPrecision(3)).toString().replace('.',','));
export const studyBox=[360,236];

const studyCache=new Map();
function cachedStudy(study) {
  const fingerprint=JSON.stringify(study);
  if(studyCache.has(fingerprint)) return studyCache.get(fingerprint);
  const result=evaluateStudy(study);
  if(studyCache.size>=24) studyCache.delete(studyCache.keys().next().value);
  studyCache.set(fingerprint,result);
  return result;
}
function drawArrow(group,svg,points,stroke,width) {
  const [x,y]=points.at(-1),[x0,y0]=points.at(-2),d=Math.hypot(x-x0,y-y0);
  if(d<1e-8) return;
  const dx=(x-x0)/d,dy=(y-y0)/d,a=6*width,b=3*width;
  group.append(svg('polyline',{points:[[x-a*dx-b*dy,y-a*dy+b*dx],[x,y],[x-a*dx+b*dy,y-a*dy-b*dx]].map(p=>p.join(',')).join(' '),
    stroke,fill:'none','stroke-width':width}));
}
export function paintOpticLines(group,svg,lines,map,mono,width=1) {
  for(const [i,line] of lines.entries()) {
    if(line.points.length<2) continue;
    const points=line.points.map(map),stroke=mono?'#151515':colors[i%colors.length];
    if(points.some(p=>p.some(v=>!Number.isFinite(v)))) continue;
    if(line.markers) {
      for(const [cx,cy] of points) group.append(svg('circle',{cx,cy,r:2.5*width,fill:stroke}));
      continue;
    }
    const attrs={points:points.map(p=>p.map(x=>Math.round(x*100)/100).join(',')).join(' '),fill:'none',stroke,
      'stroke-width':(line.label==='Somme'?1.5:1)*width,'stroke-linecap':'round','stroke-linejoin':'round'};
    if(line.dashed||mono&&i%3===1) attrs['stroke-dasharray']=(3*width)+' '+(3*width);
    group.append(svg('polyline',attrs));
    if(line.arrow) drawArrow(group,svg,points,stroke,width);
  }
}
function diffractionTone(lambda,strength,mono) {
  let rgb;
  if(mono||lambda<380||lambda>780) rgb=[1,1,1];
  else if(lambda<440) rgb=[(440-lambda)/60,0,1];
  else if(lambda<490) rgb=[0,(lambda-440)/50,1];
  else if(lambda<510) rgb=[0,1,(510-lambda)/20];
  else if(lambda<580) rgb=[(lambda-510)/70,1,0];
  else if(lambda<645) rgb=[1,(645-lambda)/65,0];
  else rgb=[1,0,0];
  return '#'+rgb.map(ch=>Math.round(ch*strength*245+8).toString(16).padStart(2,'0')).join('');
}

function diffractionImage(group,svg,screen,mono) {
  const x=246,y=55,w=94,h=screen.square?94:60,levels=21;
  const table=screen.pixels,cols=table[0].length,dx=w/cols,dy=h/table.length;
  const paths=Array.from({length:levels},()=>[]);
  const pathLevel=value=>Math.round(Math.pow(value,.36)*(levels-1));
  group.append(svg('rect',{x,y,width:w,height:h,fill:'#080808'}));
  table.forEach((row,j)=>{
    for(let i=0;i<row.length;) {
      const level=pathLevel(row[i]);
      let n=i+1;
      while(n<row.length&&pathLevel(row[n])===level) n++;
      const xx=x+i*dx,yy=y+j*dy,xx2=x+n*dx,yy2=yy+dy;
      if(level) paths[level].push([xx,yy,xx2,yy2]);
      i=n;
    }
  });
  for(const [level,rects] of paths.entries()) {
    if(!rects.length) continue;
    const d=rects.map(([x,y,a,b])=>'M '+x+' '+y+' L '+a+' '+y+' L '+a+' '+b+' L '+x+' '+b+' Z').join(' ');
    group.append(svg('path',{d,fill:diffractionTone(screen.lambda,level/(levels-1),mono),stroke:'none'}));
  }
  group.append(svg('text',{x:x+w/2,y:y+h+12,fill:'#35465a','text-anchor':'middle','font-size':8,'font-family':'sans-serif'},'Écran · contraste renforcé'));
}

function graphBox(result,group,svg,mono) {
  const left=42,top=47,w=result.screen?184:294,h=result.screen?107:123;
  let xmin=Infinity,ymin=Infinity,xmax=-Infinity,ymax=-Infinity;
  for(const {points} of result.lines) for(const [x,y] of points) {
    xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);
  }
  if(![xmin,xmax,ymin,ymax].every(Number.isFinite)) return;
  if(result.unitIntensity) {ymin=0;ymax=1;}
  const px=(xmax-xmin||1)*.025,py=result.unitIntensity?0:(ymax-ymin||1)*.065;
  xmin-=px;xmax+=px;ymin-=py;ymax+=py;
  let sx=w/(xmax-xmin),sy=h/(ymax-ymin);
  if(result.equal) sx=sy=Math.min(sx,sy);
  const coord=([x,y])=>[left+w/2+(x-(xmin+xmax)/2)*sx,top+h/2-(y-(ymin+ymax)/2)*sy];
  const guides=mono?'#b8b8b8':'#d7e3ed',text=(x,y,label,extra={})=>
    svg('text',{x,y,fill:'#243348','font-size':9,'font-family':'sans-serif',...extra},label);
  for(let i=0;i<5;i++) {
    const f=i/4,X=xmin+(xmax-xmin)*f,Y=ymin+(ymax-ymin)*f;
    const [x]=coord([X,0]),[,y]=coord([0,Y]);
    group.append(svg('line',{x1:x,x2:x,y1:top,y2:top+h,stroke:guides}),
      svg('line',{x1:left,x2:left+w,y1:y,y2:y,stroke:guides}),text(x,top+h+12,fmt(X),{'text-anchor':'middle'}),
      text(left-5,y+3,fmt(Y),{'text-anchor':'end'}));
  }
  if(ymin<=0&&ymax>=0) {
    const [,y]=coord([0,0]);group.append(svg('line',{x1:left,x2:left+w,y1:y,y2:y,stroke:'#77869a'}));
  }
  if(xmin<=0&&xmax>=0) {
    const [x]=coord([0,0]);group.append(svg('line',{x1:x,x2:x,y1:top,y2:top+h,stroke:'#77869a'}));
  }
  group.append(text(left+w,top+h+25,result.x,{'text-anchor':'end'}),text(left,36,result.y));
  paintOpticLines(group,svg,result.lines,coord,mono,1.35);
  if(result.screen) {
    diffractionImage(group,svg,result.screen,mono);
    const [label,value]=result.rows[0];
    group.append(text(left,211,label+' : '+value,{'font-weight':700,'font-size':9.2}));
    return;
  }
  const entries=result.lines.slice(0,8);
  for(const [i,line] of entries.entries()) {
    const x=17+(i%4)*85,y=207+Math.floor(i/4)*13;
    group.append(svg('line',{x1:x,x2:x+10,y1:y-3,y2:y-3,stroke:mono?'#151515':colors[i%colors.length],'stroke-width':2,
      ...((line.dashed||mono&&i%3===1)?{'stroke-dasharray':'3 2'}:{})}),text(x+13,y,line.label,{'font-size':7.4}));
  }
}
export function studySvg(svg,node,{p,st,angle,mono,thumbnail=false}) {
  const group=svg('g');
  const label=opticalStudies[node.study?.key]?.title??'Étude d’optique';
  if(thumbnail) {
    group.append(svg('polyline',{points:'-26,-20 -26,22 26,22',stroke:'#27394a',fill:'none','stroke-width':2}),
      svg('polyline',{points:'-22,13 -14,10 -7,-13 0,11 6,16 12,-3 19,11 25,8',stroke:'#196498',fill:'none','stroke-width':2}));
    return group;
  }
  const [w,h]=studyBox,[x,y]=p(node.x,node.y);
  group.append(svg('rect',{x:0,y:0,width:w,height:h,rx:4,fill:'#fff',stroke:'#8c9fb4','stroke-width':1}),
    svg('text',{x:17,y:22,fill:'#182c42','font-family':'sans-serif','font-size':13,'font-weight':700},label));
  try {
    if(node.studyError) throw Error(node.studyError);
    const result=cachedStudy(node.study);
    if(result.lines?.length) graphBox(result,group,svg,mono);
    else {
      result.rows.slice(0,9).forEach(([name,value],i)=>{
        group.append(svg('text',{x:17,y:48+i*17,fill:'#243348','font-size':9.2,'font-family':'sans-serif'},(name+' : '+value).slice(0,83)));
      });
      group.append(svg('text',{x:17,y:216,fill:'#26384d','font-size':9,'font-family':'sans-serif'},result.formula.slice(0,82)));
    }
  } catch(e) {
    group.append(svg('text',{x:17,y:49,fill:'#a43434','font-size':10,'font-family':'sans-serif'},e.message.slice(0,68)));
    if(e.message.length>68) group.append(svg('text',{x:17,y:64,fill:'#a43434','font-size':10,'font-family':'sans-serif'},e.message.slice(68)));
  }
  if(angle) {
    group.setAttribute('transform','translate('+x+' '+y+') rotate('+angle+') scale('+st+') translate('+(-w/2)+' '+(-h/2)+')');
    const r=angle*Math.PI/180,wx=(Math.abs(Math.cos(r))*w+Math.abs(Math.sin(r))*h)*st,
      hy=(Math.abs(Math.sin(r))*w+Math.abs(Math.cos(r))*h)*st;
    group.setAttribute('data-rotation-frame',[x-wx/2-2,y-hy/2-2,wx+4,hy+4].join(' '));
  } else {
    const translate=(v,isX)=>Number(v)*st+(isX?x-w*st/2:y-h*st/2);
    for(const element of group.children) {
      for(const key of ['x','x1','x2','cx','y','y1','y2','cy','width','height','r','rx','font-size','stroke-width']) {
        const val=element.getAttribute(key);
        if(val===null) continue;
        element.setAttribute(key,/^(?:x|y|cx|cy)/.test(key)?translate(val,key.includes('x')):Number(val)*st);
      }
      const d=element.getAttribute('d');
      if(d) element.setAttribute('d',d.replace(/([ML]) ([^ ]+) ([^ ]+)/g,(_,verb,u,v)=>
        verb+' '+translate(u,true)+' '+translate(v,false)));
      const points=element.getAttribute('points');
      if(points) element.setAttribute('points',points.split(' ').map(str=>{
        const [u,v]=str.split(',');return translate(u,true)+','+translate(v,false);
      }).join(' '));
    }
  }
  return group;
}
