import {fromSmiles} from './formats.js';
import {atom,bond,blank,graph,valence,merge,validateDoc,components} from './model.js';

// First atom in each SMILES is the attachment site. Prefixing a temporary spectator
// carbon reserves the bond to the host before arranging and rendering the fragment.
export const magnesiumKeys=['MgBr','MgBr⁻'];
const groups=[
  ['Alkyles et aryles',[
    ['Me','Méthyle','C'],['Et','Éthyle','CC'],['n-Pr','n-Propyle','CCC','Pr'],
    ['i-Pr','Isopropyle','C(C)C','iPr'],['n-Bu','n-Butyle','CCCC','Bu'],['i-Bu','Isobutyle','CC(C)C','iBu'],
    ['s-Bu','sec-Butyle','C(C)CC','sec-Bu'],['t-Bu','tert-Butyle','C(C)(C)C','tBu'],
    ['n-Pent','n-Pentyle','CCCCC','n-Am'],['i-Pent','Pent-2-yle','C(C)CCC','iPent'],
    ['n-Hex','n-Hexyle','CCCCCC','nHex'],['n-Hept','n-Heptyle','CCCCCCC','nHept'],
    ['n-Oct','n-Octyle','CCCCCCCC','nOct'],['n-Non','n-Nonyle','CCCCCCCCC','nNon'],
    ['n-Dec','n-Décyle','CCCCCCCCCC','nDec'],['Np','Néopentyle','CC(C)(C)C','neo-Pent'],
    ['c-Pr','Cyclopropyle','C1CC1','cPr'],['c-Bu','Cyclobutyle','C1CCC1','cBu'],
    ['c-Pent','Cyclopentyle','C1CCCC1'],['Cy','Cyclohexyle','C1CCCCC1','cHex'],
    ['Vin','Vinyle','C=C','éthényle'],['All','Allyle','CC=C','allyl'],
    ['Ethynyl','Éthynyle','C#C','acétylényle'],['Propargyl','Propargyle','CC#C'],
    ['Ph','Phényle','c1ccccc1','phenyl'],['Bn','Benzyle','Cc1ccccc1','Bzl'],
    ['o-Tol','ortho-Tolyle','c1ccccc1C'],['m-Tol','méta-Tolyle','c1cccc(C)c1'],
    ['p-Tol','para-Tolyle','c1ccc(C)cc1'],['Mes','Mésityle','c1c(C)cc(C)cc1C'],
    ['1-Naph','1-Naphtyle','C1=CC=CC2=CC=CC=C12'],['2-Naph','2-Naphtyle','C1=CC2=CC=CC=C2C=C1'],
    ['2-Py','2-Pyridyle','c1ccccn1'],['3-Py','3-Pyridyle','c1cccnc1'],['4-Py','4-Pyridyle','c1ccncc1'],
    ['2-Fur','2-Furyle','c1ccco1'],['2-Th','2-Thiényle','c1cccs1']
  ]],
  ['Fonctions caractéristiques',[
    ['OH','Hydroxyle','O','alcool'],['OMe','Méthoxy','OC'],['OEt','Éthoxy','OCC'],['Oi-Bu','Isobutoxy','OCC(C)C','OiBu'],
    ['Oi-Pr','Isopropoxy','OC(C)C','OiPr'],['Ot-Bu','tert-Butoxy','OC(C)(C)C','OtBu'],
    ['OPh','Phénoxy','Oc1ccccc1'],['OBn','Benzyloxy','OCc1ccccc1'],
    ['SH','Sulfhydryle','S','thiol'],['SMe','Méthylthio','SC'],['SEt','Éthylthio','SCC'],
    ['NH₂','Amino','N','NH2 amine'],['NHMe','Méthylamino','NC'],['NMe₂','Diméthylamino','N(C)C','NMe2'],
    ['NEt₂','Diéthylamino','N(CC)CC','NEt2'],['NHBn','Benzylamino','NCc1ccccc1'],
    ['CN','Cyano','C#N','C≡N nitrile'],['NC','Isocyano','[N+]#[C-]','isonitrile'],
    ['N₃','Azido','N=[N+]=[N-]','N3 azoture'],['NO','Nitroso','N=O'],['NO₂','Nitro','[N+](=O)[O-]','NO2'],
    ['CHO','Formyle','C=O','aldéhyde'],['CO₂H','Carboxyle','C(=O)O','COOH CO2H acide carboxylique'],
    ['CO₂⁻','Carboxylato','C(=O)[O-]','CO2- COO- carboxylate'],
    ['CO₂Me','Méthoxycarbonyle','C(=O)OC','CO2Me ester méthylique'],
    ['CO₂Et','Éthoxycarbonyle','C(=O)OCC','CO2Et ester éthylique'],
    ['CO₂t-Bu','tert-Butoxycarbonyle','C(=O)OC(C)(C)C','CO2tBu'],
    ['CONH₂','Carbamoyle','C(=O)N','CONH2 amide'],
    ['CONMe₂','N,N-Diméthylcarbamoyle','C(=O)N(C)C','CONMe2'],
    ['SO₃H','Sulfo','S(=O)(=O)O','SO3H acide sulfonique'],
    ['SO₂NH₂','Sulfamoyle','S(=O)(=O)N','SO2NH2 sulfonamide'],
    ['PO₃H₂','Phosphono','P(=O)(O)O','PO3H2 acide phosphonique'],
    ['OPO₃H₂','Phosphonooxy','OP(=O)(O)O','OPO3H2 phosphate'],
    ['B(OH)₂','Dihydroxyboryle','B(O)O','B(OH)2 acide boronique'],
    ['Bpin','Pinacolboronate','B1OC(C)(C)C(C)(C)O1','pinacol boronate'],
    ['CF₃','Trifluorométhyle','C(F)(F)F','CF3'],['OCF₃','Trifluorométhoxy','OC(F)(F)F','OCF3'],
    ['CF₂H','Difluorométhyle','C(F)F','CF2H'],['CHF₂O','Difluorométhoxy','OC(F)F','OCHF2'],
    ['CCl₃','Trichlorométhyle','C(Cl)(Cl)Cl','CCl3'],['NCF₃','Trifluorométhylamino','NC(F)(F)F','NCF3'],
    ['F','Fluoro','F'],['Cl','Chloro','Cl'],['Br','Bromo','Br'],['I','Iodo','I']
  ]],
  ['Acyles et groupes partants',[
    ['Ac','Acétyle','C(=O)C','COMe COCH3'],['NHAc','Acétamido','NC(=O)C'],['OAc','Acétoxy','OC(=O)C'],
    ['Bz','Benzoyle','C(=O)c1ccccc1','COPh'],['OBz','Benzoyloxy','OC(=O)c1ccccc1'],
    ['Piv','Pivaloyle','C(=O)C(C)(C)C'],['OPiv','Pivaloyloxy','OC(=O)C(C)(C)C'],
    ['Tfa','Trifluoroacétyle','C(=O)C(F)(F)F','TFac'],['Acr','Acryloyle','C(=O)C=C'],
    ['Ms','Mésyle','S(=O)(=O)C','méthanesulfonyle'],['OMs','Mésyloxy','OS(=O)(=O)C','mésylate'],
    ['Ts','Tosyle','S(=O)(=O)c1ccc(C)cc1','tosyl'],['OTs','Tosyloxy','OS(=O)(=O)c1ccc(C)cc1','tosylate'],
    ['Tf','Triflyle','S(=O)(=O)C(F)(F)F','trifluorométhanesulfonyle'],
    ['OTf','Triflyloxy','OS(=O)(=O)C(F)(F)F','triflate'],
    ['Ns','Nosyle (ortho)','S(=O)(=O)c1ccccc1[N+](=O)[O-]','nitrobenzènesulfonyle'],
    ['ONs','Nosyloxy (ortho)','OS(=O)(=O)c1ccccc1[N+](=O)[O-]','nosylate']
  ]],
  ['Groupes protecteurs',[
    ['Boc','tert-Butoxycarbonyle','C(=O)OC(C)(C)C','t-BOC'],
    ['Cbz','Benzyloxycarbonyle','C(=O)OCc1ccccc1','Z Cbo'],
    ['Fmoc','9-Fluorénylméthoxycarbonyle','C(=O)OCC1c2ccccc2-c2ccccc21'],
    ['Alloc','Allyloxycarbonyle','C(=O)OCC=C','Aloc'],
    ['Troc','2,2,2-Trichloroéthoxycarbonyle','C(=O)OCC(Cl)(Cl)Cl'],
    ['PMB','para-Méthoxybenzyle','Cc1ccc(OC)cc1','MPM'],
    ['Trt','Trityle','C(c1ccccc1)(c1ccccc1)c1ccccc1','triphénylméthyle'],
    ['MOM','Méthoxyméthyle','COC'],['OMOM','Méthoxyméthoxy','OCOC'],
    ['MEM','2-Méthoxyéthoxyméthyle','COCCOC'],['SEM','2-(Triméthylsilyl)éthoxyméthyle','COCC[Si](C)(C)C'],
    ['THP','Tétrahydropyran-2-yle','C1OCCCC1'],['OTHP','Tétrahydropyran-2-yloxy','OC1OCCCC1'],
    ['TMS','Triméthylsilyle','[Si](C)(C)C'],['OTMS','Triméthylsilyloxy','O[Si](C)(C)C'],
    ['TES','Triéthylsilyle','[Si](CC)(CC)CC'],['OTES','Triéthylsilyloxy','O[Si](CC)(CC)CC'],
    ['TBS','tert-Butyldiméthylsilyle','[Si](C)(C)C(C)(C)C','TBDMS'],
    ['OTBS','tert-Butyldiméthylsilyloxy','O[Si](C)(C)C(C)(C)C','OTBDMS'],
    ['TIPS','Triisopropylsilyle','[Si](C(C)C)(C(C)C)C(C)C'],
    ['OTIPS','Triisopropylsilyloxy','O[Si](C(C)C)(C(C)C)C(C)C'],
    ['TBDPS','tert-Butyldiphénylsilyle','[Si](c1ccccc1)(c1ccccc1)C(C)(C)C'],
    ['OTBDPS','tert-Butyldiphénylsilyloxy','O[Si](c1ccccc1)(c1ccccc1)C(C)(C)C']
  ]],
  ['Groupes magnésiens',[
    ['MgBr','Bromomagnésium','[Mg]Br','organomagnésien Grignard magnesium bromide'],
    ['MgBr⁻','Bromomagnésium · charge −1','[Mg-]Br','MgBr- MgBr− anion magnésium bromure']
  ]]
];

export const abbreviationGroups=groups.flatMap(([category,entries])=>entries.map(([key,name,smiles,aliases=''])=>({key,name,smiles,aliases,category})));
export const abbreviationByKey=new Map(abbreviationGroups.map(entry=>[entry.key,entry]));

export function validateCustomAbbreviation(entry) {
  if(typeof entry?.key!=='string'||!entry.key.trim()||entry.key.length>20||abbreviationByKey.has(entry.key)) {
    throw Error('Choisis une abréviation personnelle de 1 à 20 caractères, distincte des groupes intégrés.');
  }
  const doc=validateDoc(entry.document);
  if(!doc.atoms.length||doc.atoms.length>150||!doc.atoms.some(a=>a.id===entry.anchor)||components(doc).length!==1) {
    throw Error('Le groupe personnel doit être connecté et comporter un point d’attache.');
  }
  for(const a of doc.atoms) delete a.abbreviation;
  return {key:entry.key.trim(),name:entry.key.trim(),aliases:'',category:'Groupes personnels',document:doc,anchor:entry.anchor,
    ...(Number.isFinite(entry.angle)?{angle:entry.angle}:{})};
}

function preparedFragment(entry) {
  if(entry.document) {
    const ordered=entry.document.atoms.find(a=>a.id===entry.anchor);
    const d=blank(),source={...entry.document,items:[],atoms:[ordered,...entry.document.atoms.filter(a=>a!==ordered)]};
    merge(d,source,0,0);
    const anchor=d.atoms[0],angle=entry.angle??0;
    return {d,anchor,dummy:{x:anchor.x-42*Math.cos(angle),y:anchor.y-42*Math.sin(angle)}};
  }
  const d=fromSmiles('C'+entry.smiles);
  const dummy=d.atoms.shift(),anchor=d.atoms[0];
  d.bonds.shift();
  return {d,dummy,anchor};
}

export function previewAbbreviation(entry) {
  const {d,anchor}=preparedFragment(entry);
  return {...d,items:[],attachment:anchor.id};
}

export function graftAbbreviation(doc,host,p,entry) {
  const {d,dummy,anchor}=preparedFragment(entry);
  const targetAngle=host?Math.atan2(p.y-host.y,p.x-host.x):0;
  const fromAngle=Math.atan2(anchor.y-dummy.y,anchor.x-dummy.x);
  const turn=targetAngle-fromAngle,c=Math.cos(turn),s=Math.sin(turn);
  const x0=anchor.x,y0=anchor.y;
  for(const a of d.atoms) {
    const x=a.x-x0,y=a.y-y0;
    a.x=p.x+c*x-s*y;a.y=p.y+s*x+c*y;
  }

  let link,hostH;
  if(host) {
    link=bond(host,anchor);
    hostH=host.h>0?host.h-1:host.h;
    const prospective=[...graph(doc).adj.get(host.id),{other:anchor.id,b:link}];
    if(valence({...host,h:hostH},prospective).over) throw Error('Aucune valence disponible sur cet atome.');
  } else if(!magnesiumKeys.includes(entry.key)) {
    // Cap the connection when placing a free-standing group, including atoms encoded in brackets.
    if(anchor.h!=null) anchor.h++;
    else if(valence(anchor,graph(d).adj.get(anchor.id)).h===0) {
      const hydrogen=atom(p.x-35,p.y,'H',{h:0});
      d.atoms.push(hydrogen);d.bonds.push(bond(hydrogen,anchor));
    }
  }

  const anchorLinks=graph(d).adj.get(anchor.id);
  if(link) anchorLinks.push({other:host.id,b:link});
  if(valence(anchor,anchorLinks).over) throw Error('Le point d’attache du groupe dépasse sa valence.');
  if(host) { host.h=hostH;d.bonds.push(link); }
  doc.atoms.push(...d.atoms);doc.bonds.push(...d.bonds);
  return new Set([...d.atoms,...d.bonds].map(a=>a.id));
}
