import {numberCircuit} from './electric.js';
import {solveMeasured,nominalValue} from './measured.js';
import {modelFor} from './nonideal.js';

const kind=n=>modelFor(n.key)?.type;
const fmt=x=>x.toLocaleString('fr-FR',{maximumSignificantDigits:7,useGrouping:false});
export function transformResistors(values,triangle=false){
  if(values.length!==3||values.some(x=>!Number.isFinite(x)||x<=0||x>1e12||x<1e-12))
    throw Error('Saisir trois résistances positives de 10⁻¹² à 10¹² Ω.');
  const [a,b,c]=values,sum=a+b+c,pair=a*b+b*c+c*a;
  // Star A,B,C; triangle AB,BC,CA.
  return {series:sum,parallel:a*b*c/pair,converted:triangle?[a*c/sum,a*b/sum,b*c/sum]:[pair/c,pair/a,pair/b]};
}

export function studyPort(d,{a,b,load='',ohms=1000,controls=new Map(),real=false,reference='',focus=''}={}){
  const {networks,byPin}=numberCircuit(d);
  const end=number=>{
    const pin=networks.find(n=>n.number===number)?.contacts[0];
    if(!pin) throw Error('Choisir deux réseaux présents dans le dessin.');
    return {id:pin.node.id,port:pin.port};
  };
  if(a===b) throw Error('Choisir deux bornes distinctes.');
  const ends=[end(a),end(b)],pin=(n,p)=>byPin.get(n.id+':'+p)?.number;
  const resistor=d.nodes.find(n=>n.id===load);
  if(load){
    if(!resistor||kind(resistor)!=='R'||![a,b].every(v=>[pin(resistor,0),pin(resistor,1)].includes(v)))
      throw Error('La charge doit être une résistance raccordée entre A et B.');
    ohms=nominalValue(resistor);
  }
  if(!(Number.isFinite(ohms)&&ohms>0&&ohms<=1e12)) throw Error('Charge résistive positive requise.');
  if(d.nodes.some(n=>kind(n)==='diode')) throw Error('Les théorèmes linéaires excluent les diodes.');
  const sources=d.nodes.filter(n=>['V','I'].includes(kind(n))&&!controls.has(n.id));
  if(focus&&!sources.some(n=>n.id===focus)) throw Error('Choisir une source indépendante pour la superposition.');
  if(!focus&&sources.length>24) throw Error('Au-delà de 24 sources, sélectionner une contribution.');
  const commanded=d.nodes.filter(n=>controls.has(n.id)||kind(n)==='amp');
  let id='probe786';
  while(d.nodes.some(n=>n.id===id)) id+='_';
  const links=[...d.links,...ends.map((p,port)=>({a:p,b:{id,port}}))];
  const base=d.nodes.map(n=>{
    if(n===resistor) return {...n,key:'open',realModel:undefined};
    return {...n,sense:[1,1]};
  });
  // Probe current is measured from A to B. A negative ampere injects into A.
  function run(key,value,enabled=null){
    const nodes=base.map(n=>enabled!==null&&sources.some(s=>s.id===n.id)&&enabled!==n.id?{...n,value:'0'}:n);
    nodes.push({id,key,value,x:0,y:0,turn:0,label:'AB'});
    const result=solveMeasured({...d,nodes,links},{real,reference,controls,potentials:true});
    return {...result,probe:result.values.at(-1)};
  }
  const open=run('voltmeter',''),emf=open.probe.u;
  const resistance=run('current','-1 A','').probe.u;
  const loaded=run('resistor',String(ohms)),direct=loaded.probe.i;
  const current=emf/(resistance+ohms),voltage=ohms*current;
  if(!Number.isFinite(current)||Math.abs(current-direct)>1e-8*Math.max(1e-9,Math.abs(current),Math.abs(direct)))
    throw Error('Écart avec le calcul direct. Vérifier le conditionnement du réseau.');
  if(![voltage,ohms*current*current,...(resistance?[emf/resistance,emf**2/(4*resistance)]:[])].every(Number.isFinite))
    throw Error('Valeurs hors plage numérique.');
  const contributions=sources.filter(n=>!focus||focus===n.id).map(n=>{
    const u=run('voltmeter','',n.id).probe.u;
    return {label:n.label||n.id,u,i:u/(resistance+ohms)};
  });
  // Apply the nodal formula only to a literal resistive star around A.
  const branches=[];
  let millman=null;
  const incident=networks.find(n=>n.number===a).contacts.filter(({node})=>node!==resistor&&
    !['earth','node','corner','netLabel','junction'].includes(node.key)&&kind(node)!=='open'&&
    !(kind(node)==='meter'&&(!real||!node.realModel?.inputR)));
  if(a!==open.reference&&incident.length&&incident.every(({node})=>kind(node)==='R')){
    for(const {node,port} of incident){
      const other=pin(node,1-port);
      if(other===a) continue;
      branches.push({r:nominalValue(node),u:open.potentials.get(other)-open.potentials.get(b)});
    }
    if(branches.length) millman=branches.reduce((s,t)=>s+t.u/t.r,0)/branches.reduce((s,t)=>s+1/t.r,0);
  }
  return {a,b,ohms,emf,resistance,current,voltage,direct,contributions,branches,millman,
    commanded:commanded.map(n=>n.label||n.id),focus,reference:open.reference,
    norton:resistance!==0?emf/resistance:null,maxPower:resistance>0?emf**2/(4*resistance):null};
}

export function theoremText(t){
  const {emf:e,resistance:r,current:i,voltage:u,ohms:l}=t;
  const lines=[
    'A = '+t.a+' · B = '+t.b+' · référence '+t.reference,
    'U = V(A) − V(B) · courant de charge de A vers B',
    '', '1   À vide · Thévenin',
    'Charge retirée, Eₜₕ = '+fmt(e)+' V.',
    'Sources indépendantes annulées, injection de 1 A de B vers A.',
    'Sources commandées maintenues · '+(t.commanded.join(', ')||'aucune'),
    'Rₜₕ = Uₑₛₛₐᵢ / 1 A = '+fmt(r)+' Ω.',
    '', '2   En charge · Ohm, Kirchhoff et diviseur de tension',
    'Maille · Eₜₕ − Rₜₕ I − U = 0, avec U = Rᴸ I.',
    'I = '+fmt(e)+' / ('+fmt(r)+' + '+fmt(l)+') = '+fmt(i)+' A.',
    'U = Eₜₕ Rᴸ / (Rₜₕ + Rᴸ) = '+fmt(u)+' V.',
    'Résolution directe du schéma chargé · '+fmt(t.direct)+' A.',
    'Écart absolu · '+fmt(Math.abs(i-t.direct))+' A.',
    '', '3   Norton · loi des nœuds et diviseur de courant'];
  if(t.norton===null) lines.push('Tension imposée, aucun équivalent de Norton fini.');
  else lines.push('Iₙ = Eₜₕ / Rₜₕ = '+fmt(t.norton)+' A, source de B vers A.',
    'Iₙ = U / Rₜₕ + I = '+fmt(u/r)+' + '+fmt(i)+' A.',
    'I = Iₙ Rₜₕ / (Rₜₕ + Rᴸ) = '+fmt(i)+' A.');
  lines.push('', '4   Millman à vide');
  if(t.millman===null) lines.push('Il faut un nœud A hors référence relié uniquement à des branches résistives. Les tensions voisines sont mesurées par rapport à B.');
  else lines.push('U = Σ(Vₖ / Rₖ) / Σ(1 / Rₖ)',
    'Numérateur · '+t.branches.map(z=>fmt(z.u)+' / '+fmt(z.r)).join(' + '),
    'Dénominateur · '+t.branches.map(z=>'1 / '+fmt(z.r)).join(' + '),
    'U = '+fmt(t.millman)+' V, avec les potentiels voisins calculés à vide.');
  lines.push('', '5   Superposition · une source indépendante à la fois');
  for(const z of t.contributions) lines.push(z.label+' · '+fmt(z.u)+' V à vide, '+fmt(z.i)+' A en charge.');
  if(!t.focus) lines.push('ΣI = '+fmt(t.contributions.reduce((sum,z)=>sum+z.i,0))+' A.');
  lines.push('', '6   Puissance reçue par la charge',
    'P = Rᴸ I² = '+fmt(l*i*i)+' W.',
    t.maxPower===null?'Aucun optimum fini unique pour Rₜₕ ≤ 0.':
    'Pour Rᴸ = Rₜₕ = '+fmt(r)+' Ω, Pmax = Eₜₕ² / (4 Rₜₕ) = '+fmt(t.maxPower)+' W.');
  return lines.join('\n');
}

// Only numeric results enter this SVG. The node names remain in the text output.
export function equivalentSvg(t){
  function diagram(norton){
    const value=norton?t.norton:t.emf;
    const source=norton?'<path d="M37 94V70m-6 7 6-7 6 7"/>':'<path d="M31 74h12m-6-6v12m-6 11h12"/>';
    const resistance=norton?'<path d="M125 39V61m0 42v22"/><rect x="117" y="61" width="16" height="42"/>':
      '<path d="M37 39H87m48 0h62"/><rect x="87" y="31" width="48" height="16"/>';
    return '<g transform="translate('+(norton?221:1)+' 0)"><text x="110" y="16" font-weight="bold">'+(norton?'Norton':'Thévenin')+'</text>'+
      (value===null?'<text x="110" y="87">Aucun Norton fini</text></g>':
      '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M37 39V63m0 38v24h160M197 39V61m0 42v22"/>'+
      (norton?'<path d="M37 39H197"/>':'')+resistance+
      '<circle cx="37" cy="82" r="19"/>'+source+'<rect x="189" y="61" width="16" height="42" stroke="#15977f"/></g>'+
      '<circle cx="197" cy="39" r="3"/><circle cx="197" cy="125" r="3"/><text x="209" y="43">A</text><text x="209" y="129">B</text>'+
      '<text x="'+(norton?100:111)+'" y="'+(norton?86:61)+'">Rₜₕ</text><text x="174" y="87">Rᴸ</text>'+
      '<text x="110" y="144">'+fmt(value)+(norton?' A':' V')+' · '+fmt(t.resistance)+' Ω</text></g>');
  }
  return '<svg viewBox="0 0 442 153" width="100%" role="img" aria-label="Équivalents en charge de Thévenin et Norton" text-anchor="middle" fill="currentColor" font-size="12">'+diagram(false)+diagram(true)+'</svg>';
}

export function theoremDialog(d,selection,modal,byId,el,safeText){
  const {networks,byPin}=numberCircuit(d);
  const pin=(n,p)=>byPin.get(n.id+':'+p)?.number;
  const rs=d.nodes.filter(n=>kind(n)==='R'),sources=d.nodes.filter(n=>['V','I'].includes(kind(n)));
  const selected=rs.find(n=>n.id===selection);
  const port=selected||d.nodes.find(n=>kind(n)==='meter')||rs.at(-1);
  const option=(v,label,chosen)=>'<option value="'+safeText(v)+'" '+(chosen?'selected':'')+'>'+safeText(label)+'</option>';
  const list=(name,label,chosen,blank='')=>'<label>'+label+'<select name="'+name+'">'+
    (blank?option('',blank,!chosen):'')+networks.map(net=>option(net.number,net.number+' · '+net.contacts.slice(0,3).map(p=>(p.node.label||p.node.key)+' P'+(p.port+1)).join(', '),chosen===net.number)).join('')+'</select></label>';
  const choices=(nodes,chosen)=>nodes.map(n=>option(n.id,(n.label||n.key)+' · '+(n.value||'')+' ('+pin(n,0)+' → '+(pin(n,1)||'réf.')+')',chosen===n)).join('');
  const a=port?pin(port,0):networks.find(n=>n.number!=='0')?.number,b=port?pin(port,1):'0';
  modal('Théorèmes de circuits',
    '<p>Réseau linéaire en continu à 20 °C. Les essais ne modifient pas le dessin.</p>'+
    '<div class="theorem-grid">'+list('a','Borne A',a)+list('b','Borne B',b)+
    '<label>Charge<select name="load">'+option('','Résistance ajoutée pour l’essai',!selected)+choices(rs,selected)+'</select></label>'+
    '<label>Charge ajoutée (Ω)<input type="number" step="any" name="ohms" value="5000"></label></div>'+
    '<p>Une charge du dessin doit relier A et B. Elle est retirée pour le calcul à vide.</p>'+
    '<details><summary>Sources, commande et référence</summary>'+
    (networks.some(n=>n.number==='0')?'<p>Masse du dessin · 0 V</p>':list('reference','Référence','','Automatique'))+
    '<label class="toggle"><input type="checkbox" name="real"> Inclure les corrections continues de la v78.5</label>'+
    '<label>Superposition<select name="focus">'+option('','Toutes les contributions',true)+choices(sources)+'</select></label>'+
    '<p>Un gain vide garde la source indépendante. Sinon la commande vaut gain × (V⁺ − V⁻). Les ALI restent commandés.</p>'+
    sources.map((n,j)=>'<fieldset><legend>'+safeText(n.label||n.key)+'</legend><label>Gain ('+(kind(n)==='V'?'V/V':'A/V')+')<input name="g'+j+'" type="number" step="any" placeholder="Indépendante"></label><div class="theorem-grid">'+list('p'+j,'V⁺',a)+list('m'+j,'V⁻',b)+'</div></fieldset>').join('')+'</details>'+
    '<details><summary>Associations et étoile ↔ triangle</summary><p>Calcul indépendant du schéma, en Ω. Saisir A, B, C pour une étoile ou AB, BC, CA pour un triangle.</p>'+
    '<select name="shape" aria-label="Transformation"><option value="star">Étoile vers triangle</option><option value="triangle">Triangle vers étoile</option></select>'+
    [1,2,3].map(i=>'<label>R'+i+' (Ω)<input type="number" step="any" name="r'+i+'" value="1000"></label>').join('')+'<div id="resistorConversion"></div></details>',null);
  const loadChoice=byId('dialogBody').querySelector('[name="load"]');
  if(loadChoice) loadChoice.onchange=()=>{
    const chosen=rs.find(n=>n.id===loadChoice.value);
    const field=name=>byId('dialogBody').querySelector('[name="'+name+'"]');
    field('ohms').disabled=!!chosen;
    if(chosen){
      field('a').value=pin(chosen,0);field('b').value=pin(chosen,1);
    }
  };
  if(loadChoice&&selected) loadChoice.onchange();
  const body=byId('dialogBody'),button=el('button','Calculer les équivalents'),drawing=el('div',''),out=el('pre','');
  button.type='button';out.className='symbolic-result';out.setAttribute('aria-live','polite');
  body.append(button,drawing,out);
  const field=(f,k)=>String(f.get(k)??'').trim();
  const number=(f,k)=>Number(field(f,k).replace(',','.'));
  function update(){
    drawing.innerHTML='';
    try{
      const f=new FormData(byId('dialogForm')),controls=new Map();
      sources.forEach((n,j)=>{
        if(field(f,'g'+j)) controls.set(n.id,{gain:number(f,'g'+j),plus:field(f,'p'+j),minus:field(f,'m'+j)});
      });
      const result=studyPort(d,{a:field(f,'a'),b:field(f,'b'),load:field(f,'load'),ohms:number(f,'ohms'),
        focus:field(f,'focus'),controls,real:f.has('real'),reference:field(f,'reference')});
      drawing.innerHTML=equivalentSvg(result);
      out.textContent=theoremText(result);out.scrollTop=0;
    }catch(error){out.textContent=error.message;}
  }
  button.onclick=update;
  const conversion=byId('resistorConversion');
  if(conversion?.parentElement){
    const convert=el('button','Transformer'),answer=el('pre','');
    convert.type='button';answer.className='symbolic-result';conversion.append(convert,answer);
    for(const input of conversion.parentElement.querySelectorAll('input,select')) input.onchange=()=>{answer.textContent='';};
    convert.onclick=()=>{
      try{
        const f=new FormData(byId('dialogForm')),triangle=f.get('shape')==='triangle';
        const s=transformResistors([1,2,3].map(j=>number(f,'r'+j)),triangle);
        answer.textContent='Série · ΣR = '+fmt(s.series)+' Ω\nParallèle · 1 / Σ(1/R) = '+fmt(s.parallel)+' Ω\n'+
          (triangle?'A = AB × CA / ΣR, puis permutation.\nA, B, C':'AB = A + B + (A × B)/C, puis permutation.\nAB, BC, CA')+' · '+s.converted.map(fmt).join(' / ')+' Ω';
      }catch(error){answer.textContent=error.message;}
    };
  }
  for(const input of body.querySelectorAll('input,select')) input.oninput=()=>{
    drawing.innerHTML='';out.textContent='Paramètres modifiés. Relancer le calcul.';
  };
  if(networks.length>=2) update();
}
