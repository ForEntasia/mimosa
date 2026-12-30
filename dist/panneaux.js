const key='mimosa-panneaux';
const limits={left:[180,420,216],right:[200,460,252]};
export const clampWidth=(side,value)=>{
  const [low,high,start]=limits[side];
  return Number.isFinite(value)?Math.round(Math.max(low,Math.min(high,value))):start;
};

export function createPanels({byId:$,panels}) {
  if(!window.matchMedia||typeof ResizeObserver!=='function') return {place(){}};
  const root=document.documentElement;
  let saved={};
  try {saved=JSON.parse(localStorage.getItem(key))??{};} catch {}
  const width={left:clampWidth('left',saved.left),right:clampWidth('right',saved.right)};
  const bars={};
  function set(side,value,keep=true) {
    width[side]=clampWidth(side,value);root.style.setProperty('--'+side+'-width',width[side]+'px');
    bars[side]?.setAttribute('aria-valuenow',String(width[side]));
    if(keep) try {localStorage.setItem(key,JSON.stringify(width));} catch {}
  }
  for(const side of ['left','right']) {
    const bar=document.createElement('div'),sign=side==='left'?1:-1;
    bars[side]=bar;bar.className='panel-sizer';bar.tabIndex=0;bar.hidden=true;
    for(const [name,value] of Object.entries({role:'separator','aria-orientation':'vertical','aria-label':side==='left'?'Largeur du panneau de gauche':'Largeur du panneau de droite','aria-valuemin':limits[side][0],'aria-valuemax':limits[side][1]})) bar.setAttribute(name,value);
    bar.title='Glisse pour changer la largeur · Double-clic pour revenir au départ';
    bar.onpointerdown=e=>{
      e.preventDefault();bar.setPointerCapture(e.pointerId);
      const from=e.clientX,start=width[side];
      bar.onpointermove=move=>set(side,start+sign*(move.clientX-from),false);
      bar.onpointerup=bar.onpointercancel=()=>{bar.onpointermove=bar.onpointerup=bar.onpointercancel=null;set(side,width[side]);};
    };
    bar.ondblclick=()=>set(side,limits[side][2]);
    bar.onkeydown=e=>{
      const step={ArrowLeft:-10,ArrowRight:10}[e.key];
      if(!step) return;
      e.preventDefault();e.stopPropagation();set(side,width[side]+sign*step);
    };
    set(side,width[side],false);document.body.append(bar);
  }
  function place() {
    for(const [side,ids] of Object.entries(panels)) {
      const panel=ids.map($).find(node=>node?.isConnected&&node.offsetWidth&&node.offsetHeight),bar=bars[side];
      bar.hidden=!panel||innerWidth<700;
      if(bar.hidden) continue;
      const box=panel.getBoundingClientRect();
      bar.style.left=Math.round(side==='left'?box.right-3:box.left-3)+'px';bar.style.top=box.top+'px';bar.style.height=box.height+'px';
    }
  }
  const watch=new ResizeObserver(place);
  for(const id of Object.values(panels).flat()) if($(id)) watch.observe($(id));
  window.addEventListener('resize',place);place();
  return {place,watch:node=>watch.observe(node)};
}
