// Local sections of the usable cavity. Never infer a capacity from the drawing.
const bulb=[[-5,-36],[5,-36],[5,-14],[17,-3],[20,9],[15,21],[0,27],[-15,21],[-20,9],[-17,-3],[-5,-14]];
const pear=[[-4,-30],[4,-30],[4,-22],[13,-13],[14,-3],[2,16],[2,34],[-2,34],[-2,16],[-14,-3],[-13,-13],[-4,-22]];
const tube=(r,y)=>[[-r,-y],[r,-y],[r,y],[-r,y]];
const conical=[[-6,-32],[6,-32],[6,-9],[22,20],[19,23],[-19,23],[-22,20],[-6,-9]];
const cup=[[-21,-18],[21,-18],[19,21],[-19,21]];
export const interiors={
  Dean:[[13,-15],[32,-15],[32,23],[27,27],[18,27],[13,22]],
  SampleFlask:conical,SampleBeaker:cup,SamplePH:cup,CollectBeaker:cup,
  LongBurette:[[-4,-73],[4,-73],[4,47],[-4,47]],
  Beaker:cup,TallBeaker:[[-14,-24],[14,-24],[12,21],[-12,21]],
  Erlen:conical,Kitasato:conical,HeavyKitasato:conical,
  Flat:[[-5,-36],[5,-36],[5,-9],[21,12],[17,22],[-17,22],[-21,12],[-5,-9]],
  MeasureFlask:[[-3,-31],[3,-31],[3,-6],[17,14],[12,23],[-12,23],[-17,14],[-3,-6]],
  Tube:tube(5,22),Cylinder:tube(7,22),Vial:tube(5,16),Cuvette:tube(6,16),Quartz:tube(6,16),
  Microtube:[[-6,-17],[6,-17],[5,7],[0,22],[-5,7]],
  CentrifugeTube:[[-8,-21],[8,-21],[7,11],[0,25],[-7,11]],
  Funnel:[[-19,-18],[19,-18],[3,1],[3,36],[-3,36],[-3,1]],
  Buchner:[[-17,-18],[17,-18],[17,-10],[-17,-10]],Hirsch:[[-15,-14],[15,-14],[5,3],[-5,3]],
  Soxhlet:tube(8,19),SoxhletFull:tube(15,21),DryTube:tube(6,13),
  JointNeck:tube(5,24),Joint:tube(4,10),Reducer:[[-12,-14],[12,-14],[4,12],[-4,12]],
  Burette:tube(3,14),VolPipette:tube(2,12),GraduatedPipette:tube(1,21),
  Round:bulb,TwoNeck:bulb,ThreeNeck:bulb,FilledRound:bulb,Addition:pear,Sep:pear,
  SepPhases:[[-4,-44],[4,-44],[4,-32],[16,-18],[15,-4],[2,24],[2,50],[-2,50],[-2,24],[-15,-4],[-16,-18],[-4,-32]],
  Vigreux:tube(5,36),LongVigreux:tube(5,60),Column:tube(8,22),PackedColumn:tube(10,43),
  Condenser:tube(2,36),Reflux:tube(2,36),RefluxLeft:tube(2,36),Coil:tube(10,23),
  SlopedCondenser:[[-66,-21],[90,33],[90,37],[-66,-17]],ProbeAdapter:tube(3,13)
};

export function cleanContents(key,c) {
  const percent=v=>Number.isFinite(v)&&v>=0&&v<=100;
  if(!key.startsWith('chem')||!Object.hasOwn(interiors,key.slice(4))||!c||
    ![c.level,c.deposit,c.upper].every(percent)||c.deposit+c.upper>100||
    typeof c.gravity!=='boolean'||!Array.isArray(c.colors)||c.colors.length!==3||
    !c.colors.every(v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v)))
    throw Error('Contenu incorrect. Vérifier les hauteurs et les couleurs des phases.');
  const {level,deposit,upper,gravity,colors}=c;
  const result={level,deposit,upper,gravity,colors:[...colors]};
  const a=c.calibration;
  if(a!=null){
    if(!Array.isArray(a)||a.length<2||a.length>100||!a.every((p,i)=>Array.isArray(p)&&p.length===2&&percent(p[0])&&Number.isFinite(p[1])&&p[1]>=0&&(!i||p[0]>a[i-1][0]&&p[1]>a[i-1][1])))
      throw Error('Étalonnage attendu · 2 à 100 couples hauteur,volume strictement croissants.');
    result.calibration=a.map(p=>[...p]);
  }
  return result;
}

// Clip in sheet coordinates for gravity, in vessel coordinates otherwise.
function clip(points,y,sign) {
  const result=[];
  let a=points.at(-1);
  for(const b of points) {
    const u=(a[1]-y)*sign,v=(b[1]-y)*sign;
    if(u*v<0) result.push([a[0]+(b[0]-a[0])*u/(u-v),y]);
    if(v>=0) result.push(b);
    a=b;
  }
  return result;
}
export function contentsBands(profile,xy,c) {
  if(!c.level) return [];
  const polygon=c.gravity?profile.map(p=>xy(...p)):profile;
  const ys=polygon.map(p=>p[1]),bottom=Math.max(...ys),height=(bottom-Math.min(...ys))*c.level/100;
  const cuts=[0,c.deposit,100-c.upper,100].map(n=>bottom-height*n/100);
  return c.colors.flatMap((fill,i)=>{
    if(cuts[i]<=cuts[i+1]) return [];
    const band=clip(clip(polygon,cuts[i],-1),cuts[i+1],1);
    return [{fill,index:i,points:c.gravity?band:band.map(p=>xy(...p))}];
  });
}

export function calibratedVolume(node) {
  const {level,calibration}=node.contents??{};
  if(!calibration||node.angle||node.turn||node.flipY) return null;
  for(let i=1;i<calibration.length;i++){
    const [a,v]=calibration[i-1],[b,w]=calibration[i];
    if(level>=a&&level<=b) return v+(w-v)*(level-a)/(b-a);
  }
  return null;
}
