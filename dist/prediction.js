import {matchGraph} from './catalog.js';
import {atom,bond,item,automaticLonePairs,components,graph,getBounds,valence} from './model.js';
import {nextBond} from './geometry.js';
import {electronProduct} from './mechanism.js';
import {anchoredGraph,pointForAnchor,syncAnchors} from './anchors.js';

export const reactionMedia={
  unknown:'Non précisé',
  water:'Aqueux neutre',
  acid:'Aqueux acide',
  base:'Aqueux basique',
  protic:'Polaire protique (alcool, eau)',
  aprotic:'Polaire aprotique',
  nonpolar:'Peu polaire'
};

const onlyHalides=new Set(['Cl','Br','I']);
const centerElements=new Set(['C','H']);
const pair=id=>({kind:'pair',id,index:0});
const site=id=>({kind:'atom',id});
const edge=b=>({kind:'bond',id:b.id});
const newBond=(a,b)=>({kind:'newbond',id:a,other:b});
const reverseStereo=s=>s==='up'?'down':s==='down'?'up':s;

function compactMixture(d) {
  let x=0;
  for(const part of components(d)) {
    const bounds=getBounds(part,0),dy=-(bounds.y+bounds.h/2),dx=x-bounds.x;
    for(const a of part.atoms) { a.x+=dx;a.y+=dy; }
    x+=bounds.w+28;
  }
  syncAnchors(d);
  return d;
}

function exposeHydrogen(d,id) {
  const g=graph(d),a=g.atoms.get(id),links=g.adj.get(id);
  const old=links.find(({other})=>g.atoms.get(other).el==='H');
  if(old) return {h:old.other,link:old.b};
  const count=valence(a,links).h;
  if(!count) return null;
  const p=nextBond(a,links.map(({other})=>g.atoms.get(other)));
  const h=atom(p.x,p.y,'H',{h:0}),link=bond(a,h);
  a.h=count-1;d.atoms.push(h);d.bonds.push(link);
  return {h:h.id,link};
}

function moveNear(d,id,target,distance=44) {
  const g=graph(d),a=g.atoms.get(target),moving=g.atoms.get(id);
  const vec=[moving.x-a.x,moving.y-a.y],len=Math.hypot(...vec);
  const x=a.x+(len?vec[0]/len:1)*distance,y=a.y+(len?vec[1]/len:0)*distance;
  const part=components(d,g).find(p=>p.atoms.includes(moving));
  const dx=x-moving.x,dy=y-moving.y;
  for(const at of part.atoms) { at.x+=dx; at.y+=dy; }
}

function step(source,label,transfers,{replace=null,productPosition=null}={}) {
  const before=structuredClone(source),g=anchoredGraph(before);
  for(const [index,[startRef,endRef]] of transfers.entries()) {
    const a=pointForAnchor(startRef,g),b=pointForAnchor(endRef,g);
    // Offset a short terminal arrow back along a departing bond, to keep the head clear of the label.
    const arrival=endRef.kind==='atom'&&startRef.kind==='bond'?{dx:(a.x-b.x)*.18,dy:(a.y-b.y)*.18}:{};
    before.items.push(item('arrow',a.x,a.y,{x2:b.x,y2:b.y,style:'curved',
      curve:index%2===0?.85:-.85,curveScale:52,startRef,endRef:{...endRef,...arrival}}));
  }
  const calculation=structuredClone(before);
  // Wedges on removed or rehybridized bonds are handled after the electron transfer.
  const changed=new Set(transfers.flatMap(t=>t.filter(ref=>ref.kind==='bond').map(ref=>ref.id)));
  for(const b of calculation.bonds) if(changed.has(b.id)) b.stereo='';
  const after=electronProduct(calculation,new Set(calculation.items.map(i=>i.id)));
  const next=graph(after);
  if(replace) {
    const {carbon,leaving,nucleophile,stereo}=replace;
    const original=g.atoms.get(leaving);
    const attached=next.atoms.get(nucleophile);
    const product=components(after,next).find(p=>p.atoms.includes(attached));
    // Move the entire incoming group into the gap left by the leaving group.
    const side=components(source).find(p=>p.atoms.some(a=>a.id===nucleophile));
    const moved=new Set(side?.atoms.map(a=>a.id));
    const dx=original.x-attached.x,dy=original.y-attached.y;
    for(const a of product.atoms) if(moved.has(a.id)) {a.x+=dx;a.y+=dy;}
    for(const b of after.bonds) {
      if(b.a===carbon||b.b===carbon) {
        const nextId=b.a===carbon?b.b:b.a;
        if(nextId===nucleophile&&stereo) {
          if(b.a!==carbon) [b.a,b.b]=[b.b,b.a];
          b.stereo=stereo;
        } else if(!stereo&&nextId!==nucleophile&&b.a===carbon) {
          b.stereo=reverseStereo(b.stereo);
        }
      }
    }
  }
  if(productPosition) {
    const {hydrogen,base}=productPosition;
    const h=next.atoms.get(hydrogen),a=next.atoms.get(base);
    const p=nextBond(a,next.adj.get(base).filter(l=>l.other!==hydrogen).map(l=>next.atoms.get(l.other)));
    h.x=p.x;h.y=p.y;
  }
  for(const b of after.bonds) if(b.order===2&&g.edges.get(b.id)?.order===1) b.ezUnspecified=true;
  const changedAtoms=new Set(transfers.flatMap(t=>t.flatMap(ref=>{
    if(ref.kind==='newbond') return [ref.id,ref.other];
    if(ref.kind!=='bond') return [ref.id];
    const b=g.edges.get(ref.id);
    return [b.a,b.b];
  })));
  for(const b of after.bonds) {
    if(!b.stereo) continue;
    const a=next.atoms.get(b.a),links=next.adj.get(a.id);
    if(changedAtoms.has(a.id)&&(a.el==='C'&&a.charge===1||links.some(l=>l.b.order!==1))) b.stereo='';
  }
  for(const a of after.atoms) a.xyz=null;
  return {before,after:compactMixture(after),label};
}

function groupIds(doc) {
  return new Map(components(doc).flatMap((p,index)=>p.atoms.map(a=>[a.id,index])));
}

const hCount=(a,g)=>valence(a,g.adj.get(a.id)).h+
  g.adj.get(a.id).filter(l=>g.atoms.get(l.other).el==='H').length;

function alkylSites(doc,g) {
  return doc.atoms.flatMap(a=>{
    const links=g.adj.get(a.id);
    if(a.el!=='C'||a.charge||a.aromatic||a.radical||links.some(l=>l.b.order!==1)) return [];
    const leaving=links.filter(l=>onlyHalides.has(g.atoms.get(l.other).el)&&g.adj.get(l.other).length===1);
    if(leaving.length!==1||links.some(l=>l!==leaving[0]&&!centerElements.has(g.atoms.get(l.other).el))) return [];
    return [{carbon:a,leaving:leaving[0],degree:links.filter(l=>g.atoms.get(l.other).el==='C').length}];
  });
}

function betaSites(carbon,g) {
  return g.adj.get(carbon.id).filter(l=>{
    const a=g.atoms.get(l.other);
    return a.el==='C'&&!a.charge&&!a.aromatic&&!a.radical&&hCount(a,g)>0&&g.adj.get(a.id).every(l=>l.b.order===1);
  });
}

function partners(doc,g) {
  return doc.atoms.filter(a=>['O','N','S','Cl','Br','I'].includes(a.el)&&a.charge<=0&&!a.aromatic&&!a.radical&&
    automaticLonePairs(a,g.adj.get(a.id))>0);
}

function strongBase(a,g) {
  if(a.charge!==-1) return false;
  const links=g.adj.get(a.id);
  if(a.el==='O') return !links.some(l=>{
    const c=g.atoms.get(l.other);
    return c.aromatic||g.adj.get(c.id).some(({b})=>b.order!==1);
  });
  return a.el==='N';
}

function acidSite(a,g) {
  if(!['O','N'].includes(a.el)||!hCount(a,g)) return false;
  if(a.charge===1) return true;
  return a.el==='O'&&a.charge===0&&g.adj.get(a.id).some(({other,b})=>
    b.order===1&&g.atoms.get(other).el==='C'&&g.adj.get(other).some(l=>l.b.order===2&&g.atoms.get(l.other).el==='O'));
}

function nucleophile(a,g) {
  // Neutral amines are included, but amide nitrogen and neutral alcohols require separate rules.
  if(a.charge===-1) return true;
  return a.el==='N'&&a.charge===0&&g.adj.get(a.id).every(l=>l.b.order===1&&
    !g.atoms.get(l.other).aromatic&&g.adj.get(l.other).every(e=>e.b.order===1));
}

function waterMolecule(doc,g,except=null) {
  const water=doc.atoms.find(a=>a.id!==except&&a.el==='O'&&a.charge===0&&hCount(a,g)===2&&
    g.adj.get(a.id).every(l=>g.atoms.get(l.other).el==='H'));
  if(water) return water.id;
  const a=atom(0,0,'O',{h:2});doc.atoms.push(a);compactMixture(doc);
  return a.id;
}

export function predictReactions(input,{medium='unknown',warm=false}={}) {
  const routes=[],warnings=[];
  const source=structuredClone({...input,items:[]});
  if(!source.atoms.length||source.atoms.length>160) {
    return {routes,warnings:['Entre les réactifs ou sélectionne un ensemble de 160 atomes dessinés au maximum.']};
  }
  compactMixture(source);
  let g=graph(source);
  if(medium==='base'&&!source.atoms.some(a=>strongBase(a,g))) {
    source.atoms.push(atom(0,0,'O',{charge:-1,h:1}));
    compactMixture(source);g=graph(source);
    warnings.push('Un ion hydroxyde est ajouté explicitement au bilan du milieu basique.');
  }
  const fragments=groupIds(source),donors=partners(source,g),sites=alkylSites(source,g);
  const external=(a,b)=>fragments.get(a.id)!==fragments.get(b.id);
  const strong=donors.filter(a=>strongBase(a,g));
  let attempts=0;
  const add=(rank,name,explanation,build)=>{
    if(routes.length>=60||attempts>=120) return;
    attempts++;
    try {
      const steps=build();
      const product=steps.at(-1).after;
      if((name.startsWith('Élimination')||name.startsWith('Cycloaddition'))&&product.atoms.length<=60&&!source.bonds.some(b=>b.stereo)) {
        const duplicate=routes.some(route=>{
          if(route.name!==name||route.rank!==rank) return false;
          try { return matchGraph(route.steps.at(-1).after,product,true); }
          catch { return false; }
        });
        if(duplicate) return;
      }
      routes.push({rank,name,explanation,steps});
    } catch(error) {
      // The electron-transfer validator rejects impossible atom/charge/valence balances.
      if(!(error instanceof Error)) throw error;
      if(!warnings.includes('Certains schémas ont échoué au contrôle des valences ou du bilan.')) {
        warnings.push('Certains schémas ont échoué au contrôle des valences ou du bilan.');
      }
    }
  };

  const usualCarbon=id=>{
    const a=g.atoms.get(id);
    return a.el==='C'&&!a.charge&&!a.aromatic&&!a.radical;
  };
  const cleanAlkene=b=>b.order===2&&[b.a,b.b].every(id=>usualCarbon(id)&&g.adj.get(id).every(l=>l.b===b||l.b.order===1));
  const alkenes=source.bonds.filter(cleanAlkene);
  for(const middle of source.bonds.filter(b=>b.order===1&&usualCarbon(b.a)&&usualCarbon(b.b))) {
    const [left,right]=[middle.a,middle.b].map(id=>g.adj.get(id).find(l=>cleanAlkene(l.b)));
    if(!left||!right||left.other===right.other) continue;
    const leftEnd=g.atoms.get(left.other),rightEnd=g.atoms.get(right.other);
    for(const alkene of alkenes) {
      if(!external(leftEnd,g.atoms.get(alkene.a))) continue;
      for(const [e,f] of [[alkene.a,alkene.b],[alkene.b,alkene.a]]) add(5,'Cycloaddition de Diels–Alder',
        'Le diène conjugué doit pouvoir adopter une conformation s-cis. Les trois flèches représentent le déplacement concerté des six électrons. Les configurations endo/exo et l’ordre de préférence des produits restent à déterminer.',()=>{
          const next=structuredClone(source);
          const transformation=step(next,'Cycloaddition concertée [4+2]',[
            [edge(left.b),edge(middle)],[edge(right.b),newBond(right.other,e)],[edge(alkene),newBond(f,left.other)]
          ]);
          const cyclic=[left.other,middle.a,middle.b,right.other,e,f],gProduct=graph(transformation.after);
          const center=[0,0],old=new Map(cyclic.map(id=>[id,{...gProduct.atoms.get(id)}]));
          for(const [index,id] of cyclic.entries()) {
            const a=gProduct.atoms.get(id),theta=-Math.PI/2+index*Math.PI/3;
            a.x=center[0]+46*Math.cos(theta);a.y=center[1]+46*Math.sin(theta);
          }
          // Keep the attached branches connected when showing the new six-membered ring.
          const seen=new Set(cyclic);
          for(const id of cyclic) {
            const a=gProduct.atoms.get(id),previous=old.get(id),queue=[id];
            for(let i=0;i<queue.length;i++) for(const {other} of gProduct.adj.get(queue[i])) {
              if(seen.has(other)) continue;
              const branch=gProduct.atoms.get(other);branch.x+=a.x-previous.x;branch.y+=a.y-previous.y;
              seen.add(other);queue.push(other);
            }
          }
          compactMixture(transformation.after);
          return [transformation];
        });
    }
  }

  const acids=source.atoms.filter(a=>acidSite(a,g));
  const deprotonatedBases=new Set();
  for(const a of acids) for(const base of donors) {
    if(!external(a,base)) continue;
    const amine=base.el==='N'&&base.charge===0&&nucleophile(base,g);
    const water=base.el==='O'&&base.charge===0&&hCount(base,g)===2;
    const oxonium=a.el==='O'&&a.charge===1;
    if(!strong.includes(base)&&!(amine&&(a.charge===0||oxonium))&&!(water&&oxonium&&hCount(a,g)<3)) continue;
    deprotonatedBases.add(base.id);
    add(9,'Transfert de proton','Le doublet de la base capte le proton. Les électrons de la liaison X–H reviennent sur X.',()=>{
      const next=structuredClone(source),{h,link}=exposeHydrogen(next,a.id);
      moveNear(next,base.id,h,55);
      return [step(next,'Déprotonation',[[pair(base.id),site(h)],[edge(link),site(a.id)]],{productPosition:{hydrogen:h,base:base.id}})];
    });
  }

  for(const {carbon,leaving,degree} of sites) {
    const beta=betaSites(carbon,g);
    const substitution=donors.filter(a=>external(a,carbon)&&nucleophile(a,g)&&
      !deprotonatedBases.has(a.id)&&a.el!==g.atoms.get(leaving.other).el);
    if(degree<3&&medium!=='acid') for(const donor of substitution) {
      const score=degree<=1?7:4;
      add(score+(medium==='aprotic'?2:0)-(warm&&strong.includes(donor)?2:0),'Substitution SN2',
        `Attaque arrière sur le carbone porteur de ${g.atoms.get(leaving.other).el}. Une configuration tétraédrique définie s’inverse. ${medium==='aprotic'?'Le milieu polaire aprotique favorise l’attaque des nucléophiles anioniques.':'La compétition dépend du solvant et de l’encombrement.'}`,()=>{
        const next=structuredClone(source);
        moveNear(next,donor.id,carbon.id,72);
        const stereochemistry=leaving.b.a===carbon.id?reverseStereo(leaving.b.stereo):'';
        return [step(next,'Attaque arrière et départ simultané',[[pair(donor.id),site(carbon.id)],[edge(leaving.b),site(leaving.other)]],{
          replace:{carbon:carbon.id,leaving:leaving.other,nucleophile:donor.id,stereo:stereochemistry}
        })];
      });
    }
    if(medium!=='acid') for(const base of strong.filter(a=>external(a,carbon)&&!deprotonatedBases.has(a.id))) {
      for(const link of beta) add((degree>=2?6:3)+(warm?3:0),'Élimination E2',
        'Une base forte arrache un Hβ pendant le départ de l’halogénure. La condition antipériplanaire doit être vérifiée sur le conformère. La géométrie E/Z du produit reste ouverte.',()=>{
          const next=structuredClone(source),{h,link:ch}=exposeHydrogen(next,link.other);
          moveNear(next,base.id,h,55);
          return [step(next,'Élimination concertée',[[pair(base.id),site(h)],[edge(ch),edge(link.b)],[edge(leaving.b),site(leaving.other)]],
            {productPosition:{hydrogen:h,base:base.id}})];
        });
    }
    if(degree!==3||!['water','acid','protic'].includes(medium)||strong.length&&medium!=='acid') continue;
    const availableWaters=source.atoms.filter(a=>a.el==='O'&&!a.charge&&hCount(a,g)===2&&
      g.adj.get(a.id).every(l=>g.atoms.get(l.other).el==='H')&&external(a,carbon));
    if(medium==='protic'&&!availableWaters.length) continue;
    add(warm?5:7,'Solvolyse SN1 en présence d’eau',
      'Ionisation et attaque de l’eau, suivies d’une déprotonation. L’attaque peut se faire sur les deux faces. Un réarrangement ou une élimination peut concurrencer cette voie.',()=>{
        const next=structuredClone(source);
        const water=waterMolecule(next,graph(next)),base=waterMolecule(next,graph(next),water);
        const first=step(next,'Ionisation : départ de l’halogénure',[[edge(leaving.b),site(leaving.other)]]);
        const secondInput=structuredClone(first.after);
        moveNear(secondInput,water,carbon.id,70);
        const second=step(secondInput,'Addition de l’eau sur le carbocation',[[pair(water),site(carbon.id)]]);
        const last=structuredClone(second.after),{h,link}=exposeHydrogen(last,water);
        moveNear(last,base,h,55);
        return [first,second,step(last,'Déprotonation de l’oxonium',[[pair(base),site(h)],[edge(link),site(water)]],
          {productPosition:{hydrogen:h,base}})];
      });
    for(const link of beta) add(warm?8:4,'Élimination E1',
      'L’halogénure part avant l’arrachement d’un Hβ par l’eau. Le chauffage augmente la plausibilité de cette voie face à la solvolyse.',()=>{
        const next=structuredClone(source),base=waterMolecule(next,graph(next));
        const first=step(next,'Ionisation : départ de l’halogénure',[[edge(leaving.b),site(leaving.other)]]);
        const last=structuredClone(first.after),{h,link:ch}=exposeHydrogen(last,link.other);
        moveNear(last,base,h,55);
        return [first,step(last,'Déprotonation en β',[[pair(base),site(h)],[edge(ch),edge(link.b)]],
          {productPosition:{hydrogen:h,base}})];
      });
  }
  if(medium!=='acid') for(const link of source.bonds.filter(b=>b.order===2)) {
    const endpoints=[g.atoms.get(link.a),g.atoms.get(link.b)];
    const c=endpoints.find(a=>a.el==='C'&&!a.charge),o=endpoints.find(a=>a.el==='O'&&!a.charge);
    if(!c||!o||endpoints.some(a=>a.radical)||g.adj.get(c.id).some(l=>l.b!==link&&
      (l.b.order!==1||!centerElements.has(g.atoms.get(l.other).el)))) continue;
    for(const a of strong.filter(a=>a.el==='O'&&external(a,c)&&!deprotonatedBases.has(a.id))) {
      add(4,'Addition nucléophile sur C=O',
        'L’attaque donne un intermédiaire tétraédrique. Selon le milieu, cette étape est réversible. L’équilibre et les étapes ultérieures dépendent du substrat.',()=>{
          const next=structuredClone(source);
          moveNear(next,a.id,c.id,70);
          return [step(next,'Attaque du carbone du carbonyle',[[pair(a.id),site(c.id)],[edge(link),site(o.id)]])];
        });
    }
  }
  for(const link of source.bonds.filter(b=>b.order===2)) {
    const endpoints=[g.atoms.get(link.a),g.atoms.get(link.b)];
    const c=endpoints.find(a=>a.el==='C'&&!a.charge),o=endpoints.find(a=>a.el==='O'&&!a.charge);
    if(!c||!o||endpoints.some(a=>a.radical)) continue;
    const substituents=g.adj.get(c.id).filter(l=>l.b!==link);
    const carbonyl=substituents.every(l=>l.b.order===1&&centerElements.has(g.atoms.get(l.other).el));
    const ester=substituents.find(l=>{
      const a=g.atoms.get(l.other),bonds=g.adj.get(a.id);
      return a.el==='O'&&!a.charge&&bonds.length===2&&bonds.every(e=>e.b.order===1&&g.atoms.get(e.other).el==='C');
    });
    if(medium==='acid'&&carbonyl) add(6,'Hydratation acido-catalysée du carbonyle',
      'L’acide active le carbonyle. L’eau s’y additionne, puis l’acide est régénéré. Le gem-diol et le carbonyle restent en équilibre.',()=>{
        const next=structuredClone(source);
        const water=waterMolecule(next,graph(next));
        const catalyst=next.atoms.find(a=>a.el==='O'&&a.charge===1&&hCount(a,graph(next))===3)??atom(0,0,'O',{charge:1,h:3});
        if(!next.atoms.includes(catalyst)) {next.atoms.push(catalyst);compactMixture(next);}
        const {h,link:oh}=exposeHydrogen(next,catalyst.id);
        moveNear(next,catalyst.id,o.id,62);
        const first=step(next,'Protonation du carbonyle',[[pair(o.id),site(h)],[edge(oh),site(catalyst.id)]],
          {productPosition:{hydrogen:h,base:o.id}});
        const secondInput=structuredClone(first.after);
        moveNear(secondInput,water,c.id,68);
        const second=step(secondInput,'Addition de l’eau',[[pair(water),site(c.id)],[edge(link),site(o.id)]]);
        const last=structuredClone(second.after),{h:proton,link:incomingOH}=exposeHydrogen(last,water);
        moveNear(last,catalyst.id,proton,58);
        return [first,second,step(last,'Régénération du catalyseur',[[pair(catalyst.id),site(proton)],[edge(incomingOH),site(water)]],
          {productPosition:{hydrogen:proton,base:catalyst.id}})];
      });
    if(medium==='acid'||!ester||!substituents.every(l=>l===ester||l.b.order===1&&centerElements.has(g.atoms.get(l.other).el))) continue;
    for(const hydroxide of strong.filter(a=>a.el==='O'&&hCount(a,g)===1&&g.adj.get(a.id).every(l=>g.atoms.get(l.other).el==='H')&&external(a,c)&&!deprotonatedBases.has(a.id))) {
      add(7,'Saponification de l’ester',
        'Addition de HO⁻, puis élimination de l’alcoolate. Le transfert final du proton forme le carboxylate et l’alcool.',()=>{
          const next=structuredClone(source);
          moveNear(next,hydroxide.id,c.id,68);
          const first=step(next,'Addition de l’ion hydroxyde',[[pair(hydroxide.id),site(c.id)],[edge(link),site(o.id)]]);
          const second=step(first.after,'Retour du carbonyle et départ de l’alcoolate',[[pair(o.id),site(c.id)],[edge(ester.b),site(ester.other)]]);
          const last=structuredClone(second.after),{h,link:oh}=exposeHydrogen(last,hydroxide.id);
          moveNear(last,ester.other,h,58);
          return [first,second,step(last,'Formation du carboxylate',[[pair(ester.other),site(h)],[edge(oh),site(hydroxide.id)]],
            {productPosition:{hydrogen:h,base:ester.other}})];
        });
    }
  }
  if(medium==='acid') warnings.push('Le milieu acide peut protoner les nucléophiles. Les voies exigeant un nucléophile anionique libre sont désactivées.');
  if(medium==='nonpolar') warnings.push('En milieu peu polaire, la solubilité des réactifs ioniques et les paires d’ions peuvent limiter les voies proposées.');
  if(medium==='unknown') warnings.push('Précise le milieu pour affiner les voies et activer les règles de solvolyse.');
  if(routes.length>=60||attempts>=120) warnings.push('Limite d’exploration atteinte. D’autres voies peuvent exister.');
  routes.sort((a,b)=>b.rank-a.rank);
  return {routes,warnings};
}
