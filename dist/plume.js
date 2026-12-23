import {blank,item,merge,uid} from './model.js';
import {glyphs,scientificRuns} from './scientifictext.js';

// Petite plume pour composer un schéma avec les objets ordinaires de la feuille : tout reste modifiable.
export const inks={blue:'#1f5fa8',red:'#b3261e',green:'#1a7f4b',orange:'#b85a00',violet:'#6d3fa0',grey:'#75827d',dark:'#203344'};
export function textWidth(text,size=15) {
  return scientificRuns(text).reduce((w,run)=>w+glyphs(run.text)*(run.script?.75:1),0)*size;
}
export function pen(name) {
  const doc=blank(name);
  const push=(type,x,y,extra)=>{const i=item(type,x,y,Object.fromEntries(Object.entries(extra).filter(([,v])=>v!==undefined)));doc.items.push(i);return i;};
  const p={doc,
    line:(a,b,o={})=>push('shape',a[0],a[1],{style:'line',x2:b[0],y2:b[1],strokeSize:o.width??1.6,color:o.color,dash:o.dash,...(o.arrow?{pathArrow:o.arrow===true?'filled':o.arrow}:{})}),
    arrow:(a,b,o={})=>p.line(a,b,{arrow:true,...o}),
    path:(points,o={})=>push('shape',points[0][0],points[0][1],{style:o.fill||o.closed?'polygon':'polyline',x2:points.at(-1)[0],y2:points.at(-1)[1],points:points.map(q=>q.map(v=>Math.round(v*100)/100)),strokeSize:o.width??2,color:o.color,dash:o.dash,fill:o.fill,
      ...(o.arrow?{pathArrow:o.arrow===true?'filled':o.arrow}:{})}),
    plot:(f,from,to,o={})=>{const n=o.steps??80,points=Array.from({length:n+1},(_,i)=>f(from+(to-from)*i/n));return p.path(points,o);},
    disc:(x,y,r,o={})=>push('shape',x-r,y-(o.ry??r),{style:'ellipse',x2:x+r,y2:y+(o.ry??r),fill:o.fill,color:o.color,strokeSize:o.width??1.2,dash:o.dash}),
    box:(x,y,x2,y2,o={})=>push('shape',x,y,{style:o.round?'rounded':'rectangle',x2,y2,fill:o.fill,color:o.color,strokeSize:o.width??1.4,dash:o.dash}),
    // x est le milieu du texte, sauf avec align.
    text:(x,y,text,o={})=>{
      const size=o.size??15,plain=text.replaceAll('\u20d7',''),w=textWidth(plain,size),left=x-(o.align==='start'?0:o.align==='end'?w:w/2);
      // Une lettre suivie de U+20D7 est un vecteur : sa flèche est tracée, sans dépendre de la police.
      text.split('\u20d7').slice(0,-1).reduce((before,part)=>{
        const end=left+textWidth(before+part,size),from=end-textWidth(part.at(-1),size);
        p.line([from,y-size*.62],[end+2,y-size*.62],{width:1.1,color:o.color});p.path([[end-2,y-size*.62-2.5],[end+2,y-size*.62],[end-2,y-size*.62+2.5]],{width:1.1,color:o.color});return before+part;
      },'');
      if(o.up) {
        const box=Array.from(plain).length*size*.78;
        return push('text',x-box/2,y-(box-w)/2,{text:plain,textSize:size,color:o.color,bold:o.bold,rotation:-90});
      }
      return push('text',left,y,{text:plain,textSize:size,color:o.color,bold:o.bold,italic:o.italic});
    },
    add:(source,x,y)=>merge(doc,source,x,y),
    title:(x,y,text)=>p.text(x,y,text,{size:17,bold:true}),
    axes(x,y,w,h,horizontal,vertical,o={}) {
      p.arrow([x,y],[x+w+16,y],{width:1.8});p.arrow([x,o.low?y+o.low:y],[x,y-h-16],{width:1.8});
      p.text(x+w+20,y+(o.under??16),horizontal,{italic:!o.plain,align:o.end??'start'});p.text(x-8,y-h-14,vertical,{italic:!o.plain,align:'end'});
    },
    // Un seul groupe : le schéma se déplace d’un bloc, et peut être dégroupé.
    done() {if(!doc.atoms.length) {const group=uid();for(const i of doc.items) i.group=group;}return doc;}
  };
  return p;
}
// Repère gradué : renvoie la fonction qui place un point (x, y) du graphe sur la feuille.
export function frame(p,{x=0,y=0,w=360,h=260,from,to,xticks=[],yticks=[],labels,grid=false,size=13}) {
  const at=(u,v)=>[x+(u-from[0])/(to[0]-from[0])*w,y-(v-from[1])/(to[1]-from[1])*h];
  const base=y,left=x,show=v=>String(Math.round(v*1000)/1000).replace('.',',').replace('-','−');
  for(const u of xticks) {const [a]=at(u,from[1]);if(grid) p.line([a,base],[a,base-h],{width:.6,color:'#c7d1cd'});p.line([a,base],[a,base+5],{width:1.2});p.text(a,base+16,show(u),{size});}
  for(const v of yticks) {const [,b]=at(from[0],v);if(grid) p.line([left,b],[left+w,b],{width:.6,color:'#c7d1cd'});p.line([left-5,b],[left,b],{width:1.2});p.text(left-9,b,show(v),{size,align:'end'});}
  p.arrow([left,base],[left+w+18,base],{width:1.8});p.arrow([left,base],[left,base-h-18],{width:1.8});
  if(labels) {p.text(left+w+22,base,labels[0],{align:'start',italic:labels[0].length<3});p.text(left,base-h-32,labels[1],{italic:labels[1].length<3});}
  return at;
}
