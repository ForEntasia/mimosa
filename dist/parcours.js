// Tout faire au clavier : aller à la feuille, changer de zone, parcourir une liste avec un seul arrêt de tabulation.
const focusable='button,input,select,textarea,summary,a[href],[tabindex]';
const usable=node=>!node.disabled&&!node.hidden&&(node.checkVisibility?node.checkVisibility():Boolean(node.offsetParent));

// Tab entre dans la liste sur un élément, un second Tab en sort. Les flèches passent de l’un à l’autre.
export function singleStop(list,items) {
  let last=null;
  function refresh(preferred) {
    const all=list.querySelectorAll(focusable);
    if(!all) return;
    const choices=items(),current=preferred&&choices.includes(preferred)?preferred:choices.includes(last)?last:choices.find(node=>node.tagName!=='SUMMARY')??choices[0];
    for(const node of all) if(node!==current) node.tabIndex=-1;
    if(current) {current.tabIndex=0;last=current;}
  }
  list.addEventListener?.('focusin',e=>{if(items().includes(e.target)) refresh(e.target);});
  return refresh;
}
export function step(e,items,from) {
  const last=items.length-1,i=items.indexOf(from);
  return items[{ArrowDown:i>=last?0:i+1,ArrowRight:i>=last?0:i+1,ArrowUp:i<=0?last:i-1,ArrowLeft:i<=0?last:i-1,Home:0,End:last}[e.key]];
}
export const visibleItems=(root,selector)=>[...root.querySelectorAll(selector)].filter(usable);

// F6 : zone suivante. Maj+F6 : zone précédente. Chaque zone retrouve l’élément quitté.
export function createZones(read) {
  const memory=new Map();
  document.addEventListener('focusin',e=>{
    const zone=read().find(([,node])=>node.contains?.(e.target));
    if(zone) memory.set(zone[1],e.target);
  });
  return function move(back,here=document.activeElement) {
    const zones=read().filter(([,node])=>usable(node)),at=zones.findIndex(([,node])=>node.contains(here));
    for(let i=1;i<=zones.length;i++) {
      const [name,node]=zones[(at+(back?-i:i)+zones.length*2)%zones.length],kept=memory.get(node);
      const goal=kept&&kept.isConnected&&usable(kept)&&node.contains(kept)?kept:node.matches('svg,iframe')?node:visibleItems(node,focusable).find(n=>n.tabIndex>=0);
      if(goal) {goal.focus({preventScroll:node.matches('svg,iframe')});return name;}
    }
    return '';
  };
}
