// Guides d’alignement : quand un bord ou un centre passe en face d’un autre objet, il s’y colle doucement.
// Une boîte vaut {x,y,w,h}. Un point vaut une boîte de taille nulle.
const lines=(box,axis)=>{
  const [start,size]=axis==='x'?[box.x,box.w]:[box.y,box.h];
  return size?[start,start+size/2,start+size]:[start];
};
export function alignMove(moving,fixed,{dx=0,dy=0,radius=6}={}) {
  const shift={x:dx,y:dy},guides=[];
  for(const axis of ['x','y']) {
    let best=null;
    for(const own of moving) for(const line of lines(own,axis)) for(const other of fixed) for(const goal of lines(other,axis)) {
      const gap=goal-(line+(axis==='x'?dx:dy)),size=Math.abs(gap);
      if(size>radius||best&&size>=best.size) continue;
      best={size,gap,goal};
    }
    if(best) {shift[axis]+=best.gap;guides.push({axis,at:best.goal});}
  }
  // Le trait relie les objets qui se font face, une fois le décalage choisi.
  const placed=moving.map(box=>({...box,x:box.x+shift.x,y:box.y+shift.y}));
  for(const guide of guides) {
    const across=guide.axis==='x'?'y':'x',size=across==='x'?'w':'h';
    const facing=[...placed,...fixed].filter(box=>lines(box,guide.axis).some(line=>Math.abs(line-guide.at)<.01));
    guide.from=Math.min(...facing.map(box=>box[across]));guide.to=Math.max(...facing.map(box=>box[across]+box[size]));
  }
  return {dx:shift.x,dy:shift.y,guides};
}
