import {keyboard} from './clavier.js';

// La petite barre près de l’objet choisi. Elle propose les gestes les plus courants, sans jamais le couvrir.
const margin=10;
const crosses=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;
// Au-dessus, dessous, à droite, à gauche : la première place libre, ou celle qui gêne le moins les voisins.
export function placeBar(target,size,area,blocked=[],neighbours=[]) {
  const within=(v,low,high)=>Math.max(low,Math.min(v,high));
  const middle=within(target.x+(target.w-size.w)/2,area.x+4,area.x+area.w-size.w-4),beside=within(target.y+(target.h-size.h)/2,area.y+4,area.y+area.h-size.h-4);
  const places=[[middle,target.y-size.h-margin],[middle,target.y+target.h+margin],[target.x+target.w+margin,beside],[target.x-size.w-margin,beside]]
    .map(([x,y])=>({x,y,...size}))
    .filter(p=>p.x>=area.x+2&&p.y>=area.y+2&&p.x+p.w<=area.x+area.w-2&&p.y+p.h<=area.y+area.h-2&&!blocked.some(b=>crosses(p,b))&&!crosses(p,target));
  let best=null,least=Infinity;
  for(const place of places) {
    const count=neighbours.filter(n=>crosses(place,n)).length;
    if(count<least) {best=place;least=count;}
  }
  return best&&{x:best.x,y:best.y};
}
// Un panneau posé sur le bord de la feuille réduit la place utile.
export function freeArea(area,panels) {
  let left=area.x,right=area.x+area.w;
  for(const p of panels) if(crosses(area,p)&&p.h>area.h/2) {
    if(p.x+p.w>=right-2) right=Math.min(right,p.x);
    else if(p.x<=left+2) left=Math.max(left,p.x+p.w);
  }
  return {...area,x:left,w:Math.max(0,right-left)};
}
const rect=node=>{const r=node.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height};};
const seen=r=>r.w>0||r.h>0;
function around(rects) {
  const x=Math.min(...rects.map(r=>r.x)),y=Math.min(...rects.map(r=>r.y));
  return {x,y,w:Math.max(...rects.map(r=>r.x+r.w))-x,h:Math.max(...rects.map(r=>r.y+r.h))-y};
}

// read() donne les objets choisis et leurs actions. Une action relit le dessin au moment du clic.
export function createObjectBar({read,panels,run}) {
  const wide=window.matchMedia?.('(min-width:700px)');
  if(!wide) return {update() {}};
  const bar=document.createElement('div'),row=document.createElement('div'),choices=document.createElement('div');
  bar.id='objectBar';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Actions sur la sélection');
  row.className='object-row';choices.className='object-choices';choices.hidden=true;bar.hidden=true;
  bar.append(row,choices);document.body.append(bar);
  let signature='',context=null,opener=null,pending=false;
  function shut() {choices.hidden=true;opener?.setAttribute('aria-expanded','false');opener=null;}
  function make([name,action,options={}],stage) {
    const button=document.createElement('button');button.type='button';button.title=options.title??name;
    if(options.color) {button.className='swatch';button.style.backgroundColor=options.color;button.setAttribute('aria-label',name);}
    else button.textContent=name;
    if(Array.isArray(action)) {
      button.setAttribute('aria-expanded','false');
      button.onclick=()=>{
        const same=opener===button;shut();
        if(!same) {
          opener=button;button.setAttribute('aria-expanded','true');
          choices.replaceChildren(...action.map(entry=>make(entry,stage)));choices.hidden=false;
        }
        settle();
      };
    } else button.onclick=e=>{
      shut();run(action);
      // Après un clic de souris, les flèches doivent déplacer l’objet et non rester sur la barre.
      if(e.detail&&!document.querySelector('dialog[open]')) stage.focus({preventScroll:true});
    };
    return button;
  }
  function settle() {
    if(!context) return;
    const {stage,chosen,others}=context;
    bar.style.visibility='hidden';bar.hidden=false;
    const size={w:bar.offsetWidth,h:bar.offsetHeight},blocked=panels().map(rect).filter(seen),area=freeArea(rect(stage),blocked);
    const spot=placeBar(around(chosen),size,area,blocked,others);
    // Une liste ouverte reste sous la main, même quand la place manque.
    if(!spot&&(choices.hidden||!bar.style.left)) {bar.hidden=true;return;}
    const x=spot?.x??Math.min(parseFloat(bar.style.left),area.x+area.w-size.w-4),y=spot?.y??Math.min(parseFloat(bar.style.top),area.y+area.h-size.h-4);
    bar.style.left=Math.round(x)+'px';bar.style.top=Math.round(y)+'px';bar.style.visibility='';
  }
  function refresh() {
    pending=false;
    const next=wide.matches?read():null;
    if(!next) {bar.hidden=true;context=null;shut();return;}
    const all=next.nodes.map(node=>[rect(node),next.ids.has(next.id(node))]).filter(([r])=>seen(r));
    const chosen=all.filter(([,own])=>own).map(([r])=>r);
    if(!chosen.length) {bar.hidden=true;context=null;return;}
    context={stage:next.stage,chosen:[...chosen,...next.handles.map(rect).filter(seen)],others:all.filter(([,own])=>!own).map(([r])=>r)};
    const now=JSON.stringify([[...next.ids],next.actions.map(([name,action])=>[name,Array.isArray(action)&&action.map(([n])=>n)])]);
    if(now!==signature) {
      signature=now;
      const focused=bar.contains(document.activeElement)?document.activeElement.textContent:null;
      shut();row.replaceChildren(...next.actions.map(entry=>make(entry,next.stage)));
      if(focused!==null) ([...row.children].find(b=>b.textContent===focused)??next.stage).focus({preventScroll:true});
    }
    settle();
  }
  keyboard.window({sheet:true,open:()=>!bar.hidden&&!choices.hidden,close() {const back=opener;shut();settle();back?.focus();}});
  wide.addEventListener?.('change',()=>update());window.addEventListener('resize',()=>update());
  function update() {if(!pending) {pending=true;requestAnimationFrame(refresh);}}
  return {update};
}
