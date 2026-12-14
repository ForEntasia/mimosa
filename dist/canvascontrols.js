export const rotationStep=30;
export const snapRotation=degrees=>Math.sign(degrees)*Math.round(Math.abs(degrees)/rotationStep)*rotationStep;

export function readRotation(value) {
  const degrees=Number(value);
  if(!Number.isFinite(degrees)||degrees%rotationStep!==0)
    throw Error('Saisis un multiple de '+rotationStep+'°.');
  return degrees;
}

export function boundedZoom(value,factor,min,max) {
  return Number.isFinite(factor)&&factor>0?Math.max(min,Math.min(max,value*factor)):value;
}

export function bindCanvasZoom(canvas,{zoom,pan}) {
  let previousScale=null;
  const ignored=event=>event.defaultPrevented||event.target?.closest?.(
    'input,textarea,select,dialog,[role="dialog"],[contenteditable]:not([contenteditable="false"])'
  )||canvas.ownerDocument?.querySelector?.('dialog[open]');
  canvas.ownerDocument?.defaultView?.addEventListener('blur',()=>{previousScale=null;});
  canvas.addEventListener('wheel',event=>{
    if(ignored(event)) return;
    event.preventDefault();
    if(previousScale!==null) return;
    const unit=event.deltaMode===1?16:event.deltaMode===2?canvas.clientHeight:1;
    const dy=(event.deltaY||0)*unit;
    const pinch=event.ctrlKey||event.metaKey;
    if(!pinch&&(event.shiftKey||!dy)) {
      const delta=(event.deltaX||event.deltaY||0)*unit;
      if(delta&&Number.isFinite(delta)) pan(delta);
      return;
    }
    const delta=Math.max(-120,Math.min(120,dy));
    if(delta) zoom(Math.exp(-delta*(pinch ? .007 : .0025)),event);
  },{passive:false});

  // Safari can report trackpad pinches as gesture events instead of wheel events.

  canvas.addEventListener('gesturestart',event=>{
    if(ignored(event)) return;
    event.preventDefault();
    previousScale=event.scale>0&&Number.isFinite(event.scale)?event.scale:1;
  },{passive:false});
  canvas.addEventListener('gesturechange',event=>{
    if(previousScale===null||ignored(event)) return;
    event.preventDefault();
    if(!(Number.isFinite(event.scale)&&event.scale>0)) return;
    if(event.scale!==previousScale) zoom(event.scale/previousScale,event);
    previousScale=event.scale;
  },{passive:false});
  canvas.addEventListener('gestureend',event=>{
    if(previousScale===null) return;
    previousScale=null;
    if(!ignored(event)) event.preventDefault();
  },{passive:false});
}

// Coordonnées du document. La frontière appartient à la zone dans les deux modes.
export function selectionArea(polygon,mode='touch') {
  const cross=(x,y,u,v)=>x*v-y*u,eps=1e-8;
  const edges=polygon.map((p,i)=>[p,polygon[(i+1)%polygon.length]]);
  const area=edges.reduce((sum,[[x,y],[u,v]])=>sum+cross(x,y,u,v),0);
  const valid=polygon.length>=3&&Number.isFinite(area)&&Math.abs(area)>eps;
  const all=mode==='inside';
  function contains([x,y],ring=edges) {
    if(!valid) return false;
    let found=false;
    for(const [[a,b],[c,d]] of ring) {
      if(Math.abs(cross(c-a,d-b,x-a,y-b))<eps&&
        x>=Math.min(a,c)-eps&&x<=Math.max(a,c)+eps&&y>=Math.min(b,d)-eps&&y<=Math.max(b,d)+eps) return true;
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a) found=!found;
    }
    return found;
  }
  function segment(a,b) {
    if(!valid) return false;
    const start=contains(a),end=contains(b);
    if(all&&(!start||!end)) return false;
    if(!all&&(start||end)) return true;
    const [x,y]=a,dx=b[0]-x,dy=b[1]-y,cuts=[0,1];
    for(const [[u,v],[p,q]] of edges) {
      const det=cross(dx,dy,p-u,q-v);
      if(Math.abs(det)<eps) continue;
      const t=cross(u-x,v-y,p-u,q-v)/det,s=cross(u-x,v-y,dx,dy)/det;
      if(t<0||t>1||s<0||s>1) continue;
      if(!all) return true;
      if(t>0&&t<1) cuts.push(t);
    }
    // Un lasso concave peut laisser sortir un segment entre deux sommets inclus.
    cuts.sort((a,b)=>a-b);
    for(let i=1;i<cuts.length;i++) {
      const t=(cuts[i-1]+cuts[i])/2;
      if(!contains([x+t*dx,y+t*dy])) return false;
    }
    return all;
  }
  const matches=parts=>parts.length>0&&(all?parts.every(Boolean):parts.some(Boolean));
  function path(points,closed=false) {
    if(!valid||!points.length) return false;
    if(points.length===1) return contains(points[0]);
    const pairs=points.slice(1).map((p,i)=>[points[i],p]);
    if(closed) pairs.push([points.at(-1),points[0]]);
    if(all) return pairs.every(([a,b])=>segment(a,b));
    return pairs.some(([a,b])=>segment(a,b))||(closed&&contains(polygon[0],pairs));
  }
  const box=(x,y,w,h)=>path([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],true);
  return {valid,contains,segment,path,box,matches};
}
