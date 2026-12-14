export const rotationStep=30;
export const snapRotation=degrees=>Math.sign(degrees)*Math.round(Math.abs(degrees)/rotationStep)*rotationStep;

export function readRotation(value) {
  const degrees=Number(value);
  if(!Number.isFinite(degrees)||degrees%rotationStep!==0)
    throw Error('Saisis un multiple de '+rotationStep+'°.');
  return degrees;
}

export function bindCanvasZoom(canvas,{zoom,pan}) {
  canvas.addEventListener('wheel',event=>{
    event.preventDefault();
    const unit=event.deltaMode===1?16:event.deltaMode===2?canvas.clientHeight:1;
    const dy=(event.deltaY||0)*unit;
    const pinch=event.ctrlKey||event.metaKey;
    if(!pinch&&(event.shiftKey||!dy)) {
      pan((event.deltaX||event.deltaY||0)*unit);
      return;
    }
    const delta=Math.max(-120,Math.min(120,dy));
    if(delta) zoom(Math.exp(-delta*(pinch ? .007 : .0025)),event);
  },{passive:false});

  // Safari can report trackpad pinches as gesture events instead of wheel events.
  let previousScale=1;
  canvas.addEventListener('gesturestart',event=>{
    event.preventDefault();
    previousScale=1;
  },{passive:false});
  canvas.addEventListener('gesturechange',event=>{
    event.preventDefault();
    if(!(Number.isFinite(event.scale)&&event.scale>0)) return;
    zoom(event.scale/previousScale,event);
    previousScale=event.scale;
  },{passive:false});
  canvas.addEventListener('gestureend',event=>{
    event.preventDefault();
    previousScale=1;
  },{passive:false});
}
