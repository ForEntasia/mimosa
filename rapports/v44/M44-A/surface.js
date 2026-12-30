svg => {
  const box = e => e.getBoundingClientRect();
  const clip = (a,b) => ({
    left: Math.max(a.left,b.left), right: Math.min(a.right,b.right),
    top: Math.max(a.top,b.top), bottom: Math.min(a.bottom,b.bottom)
  });
  const visible = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
  let rect = clip(box(svg), {left:0,top:0,right:innerWidth,bottom:innerHeight});
  for(let parent=svg.parentElement;parent;parent=parent.parentElement) {
    const css=getComputedStyle(parent);
    const clipped=clip(rect,box(parent));
    if(css.overflowX!=='visible') Object.assign(rect,{left:clipped.left,right:clipped.right});
    if(css.overflowY!=='visible') Object.assign(rect,{top:clipped.top,bottom:clipped.bottom});
  }
  // Inclure aussi les badges sans événements de pointeur. Compter une intersection une seule fois.
  const overlays=[...document.querySelectorAll('#options,#pathArrows,#representationBadge,#hint,.zoom,#inspector,.menu-panel,.mount-bottom,.ruler,.ruler-unit')]
    .filter(visible).map(e=>({...clip(rect,box(e)),name:e.id||e.className.baseVal||e.className}))
    .filter(r=>r.right>r.left && r.bottom>r.top);
  const cuts=[...new Set(overlays.flatMap(r=>[r.left,r.right]))].sort((a,b)=>a-b);
  let covered=0;
  for(let i=1;i<cuts.length;i++) {
    const x=cuts[i];
    let y=rect.top;
    for(const r of overlays.filter(r=>r.left<x && r.right>=x).sort((a,b)=>a.top-b.top)) {
      covered+=(x-cuts[i-1])*Math.max(0,r.bottom-Math.max(r.top,y));
      y=Math.max(y,r.bottom);
    }
  }
  const w=Math.max(0,rect.right-rect.left),h=Math.max(0,rect.bottom-rect.top);
  const panels=[...document.querySelectorAll('#analysis,#drawInspector,#mountModelsPane,#mountLayersPane,#mountProperties,#opticalTools,#inspector')].filter(visible);
  return [...[w,h,covered,w*h-covered].map(x=>x.toFixed(2)),document.documentElement.scrollWidth-innerWidth,
          panels.map(e=>e.id).join('+'),overlays.map(r=>r.name).join('+')];
}
