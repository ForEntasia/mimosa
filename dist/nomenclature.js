import {graph,components,valence} from './model.js';
import {stereoDescriptors} from './stereo.js';

const stems=['','méth','éth','prop','but','pent','hex','hept','oct','non','déc','undéc','dodéc'];
const counts=['','', 'di','tri','tétra','penta','hexa','hepta','octa'];
const halogen={F:'fluoro',Cl:'chloro',Br:'bromo',I:'iodo'};
const limits='Domaines reconnus · cycloalcanes simples, polyols et aminoalcools linéaires saturés, chaînes acycliques avec petits substituants et une famille principale.';
const fail=message=>{throw Error(message??limits);};
const collator=new Intl.Collator('fr');
const cmp=(a,b)=>{for(let i=0;i<Math.max(a.length,b.length);i++) if(a[i]!==b[i]) return (a[i]??Infinity)-(b[i]??Infinity);return 0;};

export function systematicName(doc) {
  const d=graph(doc),carbons=doc.atoms.filter(x=>x.el==='C');
  const saturated=doc.bonds.every(b=>b.order===1)&&doc.atoms.every(a=>!a.isotope&&!a.charge&&!a.aromatic&&!a.radical&&a.h==null);
  if(saturated&&carbons.length===doc.atoms.length&&stems[carbons.length]&&carbons.length>=3&&
    components(doc,d).length===1&&carbons.every(a=>d.adj.get(a.id).length===2)){
    const chain=[carbons[0]];
    while(chain.length<carbons.length) chain.push(d.atoms.get(d.adj.get(chain.at(-1).id).find(e=>!chain.includes(d.atoms.get(e.other))).other));
    return {name:'cyclo'+stems[chain.length]+'ane',chain,principal:'cycloalcane',locant:0,substituents:[],stereochemistry:[]};
  }
  if(!carbons.length||carbons.length>24||components(doc,d).length!==1||
    doc.bonds.length!==doc.atoms.length-1||doc.atoms.some(a=>a.charge||a.aromatic||a.isotope||a.radical||valence(a,d.adj.get(a.id)).over)) fail();
  const links=new Map(carbons.map(a=>[a.id,d.adj.get(a.id).filter(l=>d.atoms.get(l.other).el==='C')]));
  if(carbons.length>1&&carbons.some(a=>!links.get(a.id).length)) fail();
  const hetero=[];
  for(const a of doc.atoms.filter(a=>a.el!=='H'&&a.el!=='C')) {
    const edges=d.adj.get(a.id),attached=edges.filter(l=>d.atoms.get(l.other).el==='C');
    const others=edges.filter(l=>d.atoms.get(l.other).el!=='C');
    if(attached.length!==1||others.some(l=>d.atoms.get(l.other).el!=='H'||l.b.order!==1)) fail();
    const [at]=attached;
    const h=valence(a,edges).h+others.length;
    if(a.el==='O'&&at.b.order===1&&h===1) hetero.push({id:at.other,type:'ol'});
    else if(a.el==='O'&&at.b.order===2&&!h) hetero.push({id:at.other,type:'carbonyl'});
    else if(a.el==='N'&&at.b.order===1&&h===2) hetero.push({id:at.other,type:'amine'});
    else if(Object.hasOwn(halogen,a.el)&&at.b.order===1&&!h) hetero.push({id:at.other,type:'sub',name:halogen[a.el]});
    else fail();
  }
  const main=hetero.filter(l=>l.type!=='sub');
  // Unbranched saturated polyols and amino alcohols.
  if(carbons.every(a=>links.get(a.id).length>=1)&&carbons.reduce((n,a)=>n+links.get(a.id).length,0)===2*(carbons.length-1)&&main.length>1&&main.every(h=>['ol','amine'].includes(h.type))&&main.some(h=>h.type==='ol')&&
    main.length===hetero.length&&stems[carbons.length]&&carbons.length>1&&saturated&&carbons.every(a=>links.get(a.id).length<=2)){
    const chain=[carbons.find(a=>links.get(a.id).length===1)];
    while(chain.length<carbons.length) chain.push(d.atoms.get(links.get(chain.at(-1).id).find(e=>!chain.includes(d.atoms.get(e.other))).other));
    const loc=(arr,type)=>main.filter(h=>h.type===type).map(h=>arr.findIndex(a=>a.id===h.id)+1).sort((a,b)=>a-b);
    const rev=chain.slice().reverse(),rank=a=>[...loc(a,'ol'),...loc(a,'amine')];
    if(cmp(rank(chain),rank(rev))>0) chain.reverse();
    const ol=loc(chain,'ol'),am=loc(chain,'amine'),stem=stems[chain.length];
    if(ol.length>=counts.length||am.length>=counts.length||chain.length!==carbons.length) fail();
    const prefix=am.length?am.join(',')+'-'+counts[am.length]+'amino':'';
    const name=prefix+stem+(ol.length>1?'ane-'+ol.join(',')+'-'+counts[ol.length]+'ol':'an-'+ol[0]+'-ol');
    const config=stereoDescriptors(doc,d);
    const stereochemistry=chain.flatMap((a,i)=>config.atoms.has(a.id)?[(i+1)+config.atoms.get(a.id)]:[]);
    return {name:(stereochemistry.length?'('+stereochemistry.join(',')+')-':'')+name,chain,principal:'ol',locant:ol[0],substituents:am.length?[{name:'amino',positions:am}]:[],stereochemistry};
  }
  let functionId=null,kind='';
  if(main.length===2&&main[0].id===main[1].id&&main.some(l=>l.type==='carbonyl')&&main.some(l=>l.type==='ol')) {
    kind='oïque';functionId=main[0].id;
  } else if(main.length===1) {
    ({id:functionId,type:kind}=main[0]);
    if(kind==='carbonyl') {
      const a=d.atoms.get(functionId),edges=d.adj.get(a.id);
      kind=valence(a,edges).h+edges.filter(l=>d.atoms.get(l.other).el==='H').length?'al':'one';
    }
  } else if(main.length>1) fail('Le moteur prend en charge une seule fonction principale, hors les deux O d’un carboxyle.');
  const multiple=doc.bonds.filter(b=>links.has(b.a)&&links.has(b.b)&&b.order>1);
  if(multiple.length>1||multiple.length&&kind) fail('Cette version traite séparément une seule liaison multiple ou une seule fonction principale.');
  const sides=carbons.length===1?carbons:carbons.filter(a=>links.get(a.id).length===1),candidates=[];
  for(const a of sides) {
    const queue=[[a.id]];
    for(let i=0;i<queue.length;i++) {
      const path=queue[i],next=links.get(path.at(-1)).filter(l=>!path.includes(l.other));
      if(next.length) {for(const l of next) queue.push([...path,l.other]);continue;}
      if(functionId&&!path.includes(functionId)||multiple.some(b=>!path.includes(b.a)||!path.includes(b.b))) continue;
      const subs=[],outside=new Set(path),hostIndex=new Map(path.map((id,j)=>[id,j+1]));
      let supported=true;
      for(const [j,id] of path.entries()) for(const l of links.get(id).filter(e=>!outside.has(e.other))) {
        const branch=[],remain=[l.other],seen=new Set(path);
        for(let k=0;k<remain.length;k++) {
          const cur=remain[k];seen.add(cur);branch.push(cur);
          for(const j of links.get(cur)) if(!seen.has(j.other)) remain.push(j.other);
        }
        if(l.b.order!==1||branch.length>2||branch.some(x=>links.get(x).some(e=>e.b.order!==1))||
          hetero.some(x=>branch.includes(x.id))) {supported=false;break;}
        subs.push({loc:j+1,name:branch.length===1?'méthyl':'éthyl'});
      }
      for(const h of hetero.filter(x=>x.type==='sub')) {
        if(!hostIndex.has(h.id)) {supported=false;break;}
        subs.push({loc:hostIndex.get(h.id),name:h.name});
      }
      const mainLoc=functionId?hostIndex.get(functionId):multiple.length?Math.min(hostIndex.get(multiple[0].a),hostIndex.get(multiple[0].b)):0;
      candidates.push({path,subs,mainLoc,supported});
    }
  }
  const locants=p=>p.subs.map(s=>s.loc).sort((a,b)=>a-b);
  const alphabet=p=>[...p.subs].sort((a,b)=>collator.compare(a.name,b.name)||a.loc-b.loc).map(s=>s.loc);
  candidates.sort((a,b)=>b.path.length-a.path.length||a.mainLoc-b.mainLoc||b.subs.length-a.subs.length||
    cmp(locants(a),locants(b))||cmp(alphabet(a),alphabet(b)));
  const p=candidates[0];
  if(!p?.supported||!stems[p.path.length]||['oïque','al'].includes(kind)&&p.mainLoc!==1) fail();
  const blocks=[];
  for(const sub of p.subs) {
    const entry=blocks.find(b=>b.name===sub.name);
    if(entry) entry.positions.push(sub.loc);
    else blocks.push({name:sub.name,positions:[sub.loc]});
  }
  if(blocks.some(b=>b.positions.length>=counts.length)) fail();
  const prefix=blocks.sort((a,b)=>collator.compare(a.name,b.name)).map(b=>
    b.positions.sort((a,b)=>a-b).join(',')+'-'+counts[b.positions.length]+b.name).join('-');
  const stem=stems[p.path.length];
  const relevantLoc=kind==='ol'||kind==='one'||kind==='amine'?
    (p.path.length>(kind==='one'?3:2)?'-'+p.mainLoc+'-':''):'';
  const base=multiple.length?(p.path.length===2?stem+(multiple[0].order===2?'ène':'yne'):stem+'-'+p.mainLoc+'-'+(multiple[0].order===2?'ène':'yne')):
    stem+(!kind?'ane':kind==='oïque'?'anoïque':kind==='al'?'anal':relevantLoc?'an'+relevantLoc+kind:'an'+kind);
  const config=stereoDescriptors(doc,d);
  const stereotext=p.path.flatMap((id,i)=>config.atoms.has(id)?[`${i+1}${config.atoms.get(id)}`]:[]);
  if(multiple.length&&config.bonds.has(multiple[0].id)) stereotext.push(`${p.mainLoc}${config.bonds.get(multiple[0].id)}`);
  let name=(stereotext.length?`(${stereotext.join(',')})-`:'')+prefix+base;
  if(kind==='oïque') name='acide '+name;
  return {name,chain:p.path.map(id=>d.atoms.get(id)),principal:kind|| (multiple.length?'liaison multiple':'alcane'),
    locant:p.mainLoc,substituents:blocks,stereochemistry:stereotext};
}
