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
