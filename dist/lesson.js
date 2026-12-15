import {solveMeasured,nominalValue} from './measured.js';
import {studyPort} from './theorems.js';
import {modelFor,realFields} from './nonideal.js';
import {numberCircuit} from './electric.js';

const levels=new Map([['quick','Rapide'],['standard','Standard'],['detailed','Détaillé']]);
const fmt=n=>Number(n.toPrecision(8)).toString().replace('.',',');
const units={U:'V',I:'A',P:'W'};
const signed=(s,value)=>s===1?value:'−('+value+')';
const name=n=>n.label||n.key;
function equation(row,variables){
  const terms=[];
  row.slice(0,-1).forEach((value,i)=>{
    if(!value) return;
    const sign=value<0?'− ':terms.length?'+ ':'';
    terms.push(sign+(Math.abs(value)===1?'':fmt(Math.abs(value))+' × ')+variables[i]);
  });
  return (terms.join(' ')||'0')+' = '+fmt(row.at(-1));
}
function nodalSteps(result,index,detailed,add){
  const {system,nodes,branches,solution,triangular}=result.trace;
  const variables=[...nodes.map(n=>'V('+n+')'),...branches.map((_,j)=>'I'+(j+1))];
  const k=nodes.length+index;
  const equations=system.map((row,i)=>(i<nodes.length?'Nœud '+nodes[i]:'Branche '+(i-nodes.length+1)+' · '+branches[i-nodes.length].label)+'  '+equation(row,variables));
  add('Lois de Kirchhoff',
    'À chaque nœud hors référence, la somme algébrique des courants sortants est nulle. Chaque branche apporte une relation entre tension et courant.',
    'Les coefficients sont exprimés en unités SI. Les courants de branche vont de P1 vers P2, sauf la sortie des ALI.',
    ...equations);
  if(detailed){
    const steps=[];
    const pivot=triangular[0][0];
    const other=system.find(r=>r[0]&&r.some((v,j)=>v!==triangular[0][j]));
    if(other){
      const factor=other[0]/pivot;
      const reduced=other.map((v,j)=>j?v-factor*triangular[0][j]:0);
      steps.push('Premier pivot · '+equation(triangular[0],variables),
        'Dans la ligne '+equation(other,variables)+', soustraire '+fmt(factor)+' fois la ligne pivot pour éliminer '+variables[0]+'.',
        'Ligne simplifiée · '+equation(reduced,variables));
    }
    // The solver only updates entries to the right of each pivot.
    for(let i=solution.length-1;i>=0;i--){
      const row=triangular[i],pivot=row[0];
      const sum=row.slice(1,-1).reduce((s,c,j)=>s+c*solution[i+j+1],0);
      steps.push(equation(row,variables.slice(i)),
        variables[i]+' = ('+fmt(row.at(-1))+' − ('+fmt(sum)+')) / ('+fmt(pivot)+') = '+fmt(solution[i])+(i<nodes.length?' V':' A'));
    }
    add('Élimination et remontée',
      'Pour chaque colonne, choisir un pivot non nul et soustraire aux lignes suivantes le multiple qui annule la colonne. Dans le système triangulaire, remplacer les inconnues déjà trouvées en partant de la dernière ligne.',...steps);
  }
  const b=branches[index],v=n=>fmt(result.potentials.get(n));
  add('Retour aux bornes de la branche',
    b.out?'Sortie · V('+b.out+') = '+v(b.out)+' V':
    'V('+b.a+') − V('+b.b+') = '+v(b.a)+' − ('+v(b.b)+') = '+fmt(result.potentials.get(b.a)-result.potentials.get(b.b))+' V',
    variables[k]+' = '+fmt(solution[k])+' A');
}

export function circuitLesson(d,{id,level='standard',method='nodal',quantity='all',real=false,reference=''}={}){
  const target=d.nodes.find(n=>n.id===id);
  if(!target||!modelFor(target.key)) throw Error('Choisir un composant calculable.');
  if(!levels.has(level)||!['nodal','thevenin'].includes(method)||!['all','U','I','P'].includes(quantity))
    throw Error('Choix de résolution invalide.');
  const th=method==='thevenin',detail=level==='detailed',amp=modelFor(target.key).type==='amp';
  if(th&&modelFor(target.key).type!=='R') throw Error('Pour Thévenin, choisir une résistance de charge.');
  if(amp&&quantity==='P') throw Error('La puissance totale de l’ALI nécessite ses alimentations.');
  const result=solveMeasured(d,{reference,real,explain:true,potentials:true});
  const index=result.values.findIndex(v=>v.id===id);
  if(index<0) throw Error('Aucune mesure sur cette branche.');
  const row=result.values[index],branch=result.trace.branches[index];
  const [su,si]=target.sense??[1,1];
  const sections=[],add=(title,...lines)=>sections.push({title,lines});
  const methodName=th?'Thévenin':'Analyse nodale modifiée';
  const data={U:row.u,I:row.i,P:row.power};
  if(th){
    const t=studyPort(d,{a:branch.a,b:branch.b,load:id,real,reference:result.reference});
    data.U=su*t.voltage;data.I=si*t.current;data.P=t.voltage*t.current;
    if(level!=='quick'){
      add('Équivalent vu par la charge',
        'Retirer '+name(target)+' et calculer la tension à vide. E = '+fmt(t.emf)+' V.',
        'Annuler les sources indépendantes en conservant les sources commandées et les impédances internes. Injecter 1 A de '+branch.b+' vers '+branch.a+'.',
        'Rth = Uessai / Iessai = '+fmt(t.resistance)+' V / 1 A = '+fmt(t.resistance)+' Ω.');
      if(detail) add('Superposition à vide',...t.contributions.map(c=>c.label+' seule · '+fmt(c.u)+' V'),
        'Somme des contributions = '+fmt(t.contributions.reduce((sum,c)=>sum+c.u,0))+' V.');
      add('Loi des mailles et loi d’Ohm',
        'E − Rth × I₁₂ − U₁₂ = 0 et U₁₂ = R × I₁₂.',
        'E = (Rth + R) × I₁₂.',
        'I₁₂ = '+fmt(t.emf)+' / ('+fmt(t.resistance)+' + '+fmt(t.ohms)+') = '+fmt(t.current)+' A.',
        'U₁₂ = '+fmt(t.ohms)+' × '+fmt(t.current)+' = '+fmt(t.voltage)+' V.');
      if(detail) add('Vérification directe','Avec la charge reconnectée, le système nodal donne '+fmt(t.direct)+' A.',
        'Écart absolu = '+fmt(Math.abs(t.direct-t.current))+' A.');
    }
  }else if(level!=='quick') nodalSteps(result,index,detail,add);
  const answers=Object.keys(units).filter(q=>data[q]!==null&&(quantity==='all'||quantity===q)).map(q=>[q,data[q],units[q]]);
  if(answers.some(([,n])=>!Number.isFinite(n))) throw Error('Résultat hors plage numérique.');
  const inputs=d.nodes.filter(n=>modelFor(n.key)?.unit).map(n=>name(n)+' = '+fmt(nominalValue(n))+' '+modelFor(n.key).unit);
  const states=result.values.filter(v=>v.state).map(v=>v.label+' '+v.state);
  const assumptions=['Grandeurs demandées · '+answers.map(([q,,unit])=>q+' ('+unit+')').join(', '),'Continu établi à 20 °C, référence '+result.reference+' à 0 V. '+(real?'Corrections continues du dessin, aux valeurs nominales.':'Composants idéaux.'),
    amp?'Tension de sortie par rapport à la référence et courant fourni.':
      'U = '+(su===1?'V(P1) − V(P2)':'V(P2) − V(P1)')+', I de '+(si===1?'P1 vers P2':'P2 vers P1')+'. P est la puissance reçue.',
    ...states];
  if(level!=='quick'){
    if(inputs.length) assumptions.push(inputs.join(' · '));
    if(real) for(const n of d.nodes) if(n.realModel){
      const params=Object.entries(n.realModel).filter(([k])=>['inputR','seriesR','outputR','leakR','gain','drop','reverseR'].includes(k));
      if(params.length) assumptions.push(name(n)+' · '+params.map(([k,v])=>realFields[k][0]+' = '+fmt(v)).join(', '));
    }
    const checks=['V / Ω = A et Ω × A = V.'];
    if(!th&&modelFor(target.key).type==='R'){
      const r=nominalValue(target),u=su*data.U;
      checks.push('Loi d’Ohm sur '+name(target)+' · I₁₂ = U₁₂ / R = '+fmt(u)+' / '+fmt(r)+' = '+fmt(u/r)+' A.');
    }
    if(!amp) checks.push('Selon les flèches du dessin, U = '+signed(su,fmt(su*data.U))+' V et I = '+signed(si,fmt(si*data.I))+' A.');
    if(quantity==='P'||(quantity==='all'&&!amp)) checks.push('P = '+(su===si?'':'−')+'U × I = '+signed(su*si,'('+fmt(data.U)+') × ('+fmt(data.I)+')')+' = '+fmt(data.P)+' W. V × A = W.');
    add('Signes et dimensions',...checks);
  }
  const limits=['Hors transitoires et saturation. Les calculs précèdent l’arrondi à huit chiffres significatifs.'];
  if(detail) limits.push('En continu idéal, un condensateur est ouvert et une bobine est en court-circuit. Les tolérances ne sont pas balayées. Un réseau flottant ou des sources incompatibles empêchent la résolution.');
  return {label:name(target),level:levels.get(level),method:methodName,answers,sections,assumptions,limits};
}

export function lessonText(l){
  return [l.label+' · '+l.method+' · '+l.level,...l.assumptions,
    ...l.sections.flatMap((s,i)=>['',(i+1)+'. '+s.title,...s.lines]),'','Résultat',
    ...l.answers.map(([q,n,u])=>q+' = '+fmt(n)+' '+u),'',...l.limits].join('\n');
}

const special=new Map(Object.entries({
  '\\':'\\textbackslash{}','{':'\\{','}':'\\}','%':'\\%','&':'\\&','#':'\\#','$':'\\$','_':'\\_',
  '~':'\\textasciitilde{}','^':'\\textasciicircum{}','Ω':'$\\Omega$','µ':'$\\mu$','−':'$-$',
  '×':'$\\times$','·':'$\\cdot$','°':'$^{\\circ}$','’':"'",'œ':'\\oe{}','Œ':'\\OE{}',
  '→':'$\\to$','Δ':'$\\Delta$','±':'$\\pm$','≤':'$\\leq$','≥':'$\\geq$'
}));
function latexText(text){
  return Array.from(text.normalize('NFC'),ch=>{
    if(special.has(ch)) return special.get(ch);
    const sub='₀₁₂₃₄₅₆₇₈₉'.indexOf(ch);
    if(sub>=0) return '$_{'+sub+'}$';
    if(/^[ -~À-ÿ]$/.test(ch)) return ch;
    if(/\s/.test(ch)) return ' ';
    return '[U+'+ch.codePointAt(0).toString(16).toUpperCase()+']';
  }).join('');
}
export function lessonLatex(l){
  const para=s=>latexText(s)+'\\par';
  const lines=['\\documentclass[11pt,a4paper]{article}','\\usepackage[T1]{fontenc}','\\usepackage[utf8]{inputenc}',
    '\\usepackage{amsmath}','\\setlength{\\parindent}{0pt}','\\setlength{\\parskip}{4pt}','\\begin{document}',
    '\\section*{Correction de circuit}',para(l.label+' · '+l.method+' · '+l.level),...l.assumptions.map(para)];
  for(const s of l.sections) lines.push('\\subsection*{'+latexText(s.title)+'}',...s.lines.map(para));
  lines.push('\\subsection*{Résultat}');
  for(const [q,n,u] of l.answers){
    const [v,e]=fmt(n).split('e');
    lines.push('\\[\\boxed{'+q+' = '+v.replace(',','{,}')+(e?'\\times 10^{'+e+'}':'')+'\\,\\mathrm{'+u+'}}\\]');
  }
  return [...lines,...l.limits.map(para),'\\end{document}',''].join('\n');
}

export function lessonDialog(d,selection,modal,byId,el,safeText,saveTex){
  const targets=d.nodes.filter(n=>modelFor(n.key)&&!['wire','open'].includes(modelFor(n.key).type));
  if(!targets.length) throw Error('Insérer un circuit, par exemple « Charge du voltmètre ».');
  const chosen=targets.find(n=>n.id===selection)||targets.filter(n=>modelFor(n.key).type==='R').at(-1)||targets[0];
  const {networks,byPin}=numberCircuit(d);
  const options=targets.map(n=>{
    const pins=[0,1].map(p=>byPin.get(n.id+':'+p)?.number||'réf.');
    return '<option value="'+safeText(n.id)+'" '+(n===chosen?'selected':'')+'>'+safeText(name(n)+' · '+pins.join(' → '))+'</option>';
  }).join('');
  const ref=networks.some(n=>n.number==='0')?'':'<label>Référence<select name="reference"><option value="">Automatique</option>'+
    networks.map(n=>'<option>'+n.number+'</option>').join('')+'</select></label>';
  modal('Résolution pédagogique',
    '<div class="theorem-grid"><label>Composant<select name="id">'+options+'</select></label>'+
    '<label>Inconnues<select name="quantity"><option value="all">Toutes les grandeurs disponibles</option><option value="U">Tension U</option><option value="I">Courant I</option><option value="P">Puissance reçue P</option></select></label>'+
    '<label>Méthode<select name="method"><option value="nodal">Analyse nodale</option><option value="thevenin">Thévenin · résistance</option></select></label>'+
    '<label>Niveau<select name="level"><option value="quick">Rapide</option><option selected value="standard">Standard</option><option value="detailed">Détaillé</option></select></label>'+
    '<label>Hypothèses<select name="model"><option value="ideal">Continu idéal</option><option value="real">Continu réel à 20 °C</option></select></label>'+ref+'</div>'+
    '<p>Les valeurs nominales viennent du dessin. Le mode réel reprend les corrections enregistrées. Les réglages temporaires de la fenêtre des théorèmes ne sont pas repris.</p>',null);
  const body=byId('dialogBody'),out=el('pre',''),save=el('button','Exporter la correction LaTeX'),compute=el('button','Résoudre');
  out.className='symbolic-result';out.setAttribute('aria-live','polite');save.type=compute.type='button';
  function refresh(){
    try{
      const f=new FormData(byId('dialogForm'));
      const lesson=circuitLesson(d,{id:f.get('id'),method:f.get('method'),level:f.get('level'),
        quantity:f.get('quantity'),real:f.get('model')==='real',reference:f.get('reference')});
      out.textContent=lessonText(lesson);out.scrollTop=0;save.disabled=false;return lesson;
    }catch(error){out.textContent=error.message;save.disabled=true;}
  }
  save.onclick=()=>{const lesson=refresh();if(lesson) saveTex(lessonLatex(lesson));};
  compute.onclick=refresh;
  body.append(compute,save,out);
  for(const control of body.querySelectorAll('select')) control.onchange=refresh;
  refresh();
}
