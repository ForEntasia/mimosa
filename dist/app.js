import {blank,atom,bond,item,ring,merge,components,graph,getBounds,analyze,validateDoc,arrowStyles,elements} from './model.js';
import {fromSmiles,importText,toMol,toSdf,toRxn,toSmiles} from './formats.js';
import {svg,paint,drawItem,imageSvg} from './render.js';
import {aspirin,templates} from './templates.js';
import {icon} from './icons.js';

const $=id=>document.getElementById(id);
const stage=$('stage'),scene=$('scene'),overlay=$('overlay');
const key='orbital-studio-v1',preferencesKey='orbital-preferences-v1';
const defaults={theme:'dark',paper:'light',grid:true,compact:false,panel:innerWidth>680,snap:false};
let preferences=defaults,doc=aspirin();
try {
  preferences={...defaults,...JSON.parse(localStorage.getItem(preferencesKey)??'{}')};
  const stored=localStorage.getItem(key);
  if(stored) doc=validateDoc(JSON.parse(stored));
} catch { $('saved').textContent='Sauvegarde locale indisponible'; }
let view={x:0,y:0,k:1},selection=new Set(),tool='select',nmr='H',currentTab='analysis';
let element='C',order=1,stereo='up',ringSize=6,aromatic=false,arrow='forward',template=null;
let drag=null,space=false,history=[],future=[],frame=0,dirtyScene=true,dirtyDetails=true,saveTimer=0,clipboard=null;
const toolDefs=[
  ['select','select','Sélectionner','V'],['pan','hand','Déplacer le plan','H'],null,
  ['atom','atom','Placer un atome','A'],['bond','bond','Liaison simple, double ou triple','B'],
  ['stereo','stereo','Liaison stéréochimique','W'],['ring','ring','Insérer un cycle','R'],null,
  ['arrow','arrow','Tracer une flèche','F'],['text','text','Ajouter une étiquette','T'],
  ['node','node','Ajouter un nœud biologique','P'],['plus','plus','Ajouter un signe +',''],null,
  ['erase','erase','Gommer','E']
];
const instructions={
  select:'Cliquer pour sélectionner · Glisser pour déplacer ou encadrer',pan:'Glisser pour déplacer le plan de travail',
  atom:'Cliquer pour placer ou remplacer un atome',bond:'Glisser entre deux points · Cliquer sur une liaison pour changer son ordre',
  stereo:'Glisser du sommet étroit vers l’extrémité large · Cliquer sur une liaison pour la modifier',
  ring:'Cliquer à vide ou sur un atome · Cliquer sur une liaison pour fusionner un cycle',
  arrow:'Glisser de l’origine à la pointe de la flèche',text:'Cliquer pour placer une étiquette',
  node:'Cliquer pour placer un métabolite ou une étape',plus:'Cliquer pour placer un séparateur',
  erase:'Cliquer sur un objet pour le supprimer',template:'Cliquer pour insérer le modèle sélectionné'
};
const names={forward:'Directe',equilibrium:'Équilibre',reverse:'Inverse',retro:'Rétrosynthèse',curved:'Courbe',fishhook:'Demi-flèche'};

for(const el of document.querySelectorAll('[data-icon]')) el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon));
for(const entry of toolDefs) {
  if(!entry) { const divider=document.createElement('div'); divider.className='tool-separator'; $('tools').append(divider); continue; }
  const [id,glyph,label,shortcut]=entry;
  const button=document.createElement('button');
  button.type='button'; button.className='tool'; button.dataset.tool=id;
  button.title=label+(shortcut?` (${shortcut})`:'');
  button.setAttribute('aria-label',label);
  button.innerHTML=icon(glyph);
  button.onclick=()=>setTool(id);
  $('tools').append(button);
}
function setStatus(message) { $('statusText').textContent=message; }
function applyPreferences() {
  document.documentElement.dataset.theme=preferences.theme;
  document.documentElement.dataset.paper=preferences.paper;
  document.body.dataset.compact=preferences.compact;
  $('inspector').hidden=!preferences.panel;
  $('panel').setAttribute('aria-pressed',String(preferences.panel));
  $('workspace').classList.toggle('expanded',!preferences.panel);
  $('grid').setAttribute('aria-pressed',String(preferences.grid));
  $('paperGrid').style.display=preferences.grid?'':'none';
  try { localStorage.setItem(preferencesKey,JSON.stringify(preferences)); } catch {}
  schedule(true);
}
function setTool(next) {
  tool=next;
  for(const button of $('tools').querySelectorAll('button')) {
    button.classList.toggle('active',button.dataset.tool===tool);
    button.setAttribute('aria-pressed',String(button.dataset.tool===tool));
  }
  $('hint').textContent=instructions[tool];
  stage.style.cursor=tool==='pan'||space?'grab':tool==='select'?'default':'crosshair';
  renderOptions();
}
function renderOptions() {
  const values={
    atom:['C','N','O','S','P','F','Cl','Br','I','H','…'],
    bond:[1,2,3,1.5],stereo:['up','down','either'],ring:[3,4,5,6,7,8,'aromatic'],
    arrow:arrowStyles
  }[tool];
  const options=$('options');
  options.hidden=!values; options.replaceChildren();
  if(!values) return;
  const selected={atom:element,bond:order,stereo,ring:aromatic?'aromatic':ringSize,arrow}[tool];
  const display={1:'Simple',2:'Double',3:'Triple',1.5:'Aromatique',up:'Coin plein',down:'Coin hachuré',either:'Ondulée',aromatic:'Aromatique',...names};
  for(const value of values) {
    const button=document.createElement('button');
    button.textContent=tool==='ring'&&typeof value==='number'?value:display[value]??value;
    button.classList.toggle('active',value===selected);
    button.setAttribute('aria-pressed',String(value===selected));
    if(tool==='ring'&&typeof value==='number') button.title=`Cycle à ${value} atomes`;
    button.onclick=()=>{
      if(tool==='atom'&&value==='…') {
        modal('Choisir un élément',`<label>Élément<select name="el">${Object.keys(elements).map(el=>`<option value="${el}">${el}</option>`).join('')}</select></label>`,data=>{element=data.get('el');renderOptions();});
        return;
      }
      if(tool==='atom') element=value;
      if(tool==='bond') order=value;
      if(tool==='stereo') stereo=value;
      if(tool==='ring') { aromatic=value==='aromatic'; ringSize=aromatic?6:value; }
      if(tool==='arrow') arrow=value;
      renderOptions();
    };
    options.append(button);
  }
  if(tool==='atom'&&!values.includes(element)) {
    const active=document.createElement('span'); active.textContent=element; active.style.padding='5px'; options.prepend(active);
  }
}
function schedule(sceneChanged=false,details=false) {
  dirtyScene ||= sceneChanged;
  dirtyDetails ||= details;
  if(!frame) frame=requestAnimationFrame(render);
}
function paintOpts() {
  const dark=preferences.paper==='dark';
  return {ink:dark?'#e7f5ee':'#1c302a',paper:dark?'#182522':'#f6faf8',dark,interactive:true};
}
function render() {
  frame=0;
  $('view').setAttribute('transform',`translate(${view.x} ${view.y}) scale(${view.k})`);
  $('zoomLevel').textContent=Math.round(view.k*100)+' %';
  const pattern=$('gridPattern');
  const spacing=24*view.k;
  const step=Math.max(12,spacing);
  pattern.setAttribute('width',step); pattern.setAttribute('height',step);
  pattern.setAttribute('x',view.x%step); pattern.setAttribute('y',view.y%step);
  if(dirtyScene) { paint(scene,doc,paintOpts()); dirtyScene=false; }
  renderOverlay();
  if(dirtyDetails) { renderDetails(); dirtyDetails=false; }
}

let analysisCache;
function activeMolecule() {
  if(!selection.size) return doc;
  const selectedAtoms=new Set(doc.atoms.filter(a=>selection.has(a.id)).map(a=>a.id));
  for(const b of doc.bonds) if(selection.has(b.id)) { selectedAtoms.add(b.a); selectedAtoms.add(b.b); }
  if(!selectedAtoms.size) return doc;
  const parts=compiledParts();
  const ids=new Set(parts.filter(p=>p.atoms.some(a=>selectedAtoms.has(a.id))).flatMap(p=>p.atoms.map(a=>a.id)));
  return {...doc,atoms:doc.atoms.filter(a=>ids.has(a.id)),bonds:doc.bonds.filter(b=>ids.has(b.a)&&ids.has(b.b))};
}
let cachedParts=null;
function compiledParts() { return cachedParts??=components(doc); }
function metric(label,value) {
  const row=document.createElement('div'); row.className='metric';
  const k=document.createElement('span'); k.textContent=label;
  const v=document.createElement('b'); v.textContent=value;
  row.append(k,v); return row;
}
function renderDetails() {
  $('undo').disabled=!history.length; $('redo').disabled=!future.length;
  $('counts').textContent=`${doc.atoms.length} atome${doc.atoms.length===1?'':'s'} · ${doc.bonds.length} liaison${doc.bonds.length===1?'':'s'} · ${doc.items.length} annotation${doc.items.length===1?'':'s'}`;
  if(!preferences.panel || currentTab!=='analysis') return;
  if(!analysisCache) {
    const part=activeMolecule(); analysisCache={a:analyze(part),has:part.atoms.length>0,selected:part!==doc};
  }
  const {a,has,selected}=analysisCache;
  const check=document.createElement('div'); check.className='check'+(a.issues.length?' warn':'');
  check.innerHTML=icon(a.issues.length?'warning':'check');
  const checkText=document.createElement('span');
  checkText.textContent=!has?'Aucune structure à analyser':a.issues.length?`Valence dépassée pour ${a.issues.length} atome(s)`:'Valences usuelles compatibles';
  check.title=a.issues.slice(0,12).join('\n');
  check.append(checkText);
  $('summary').replaceChildren(check);
  const formula=a.formula.replace(/\d/g,c=>'₀₁₂₃₄₅₆₇₈₉'[c]);
  $('properties').replaceChildren(...[
    ['Formule brute',formula||'—'],['Masse molaire',has?a.mass.toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})+' g·mol⁻¹':'—'],
    ['Charge formelle',has?(a.charge>0?'+':'')+a.charge:'—'],['Cycles indépendants',has?a.cycles:'—'],
    ['Composants moléculaires',has?a.groups:'—']
  ].map(([label,value])=>metric(label,value)));
  if(selected) $('properties').prepend(metric('Portée','Sélection'));
  renderSpectrum(has?a:null);
  renderSelection();
}
function renderSpectrum(a) {
  const h=nmr==='H',limit=h?12:220,step=h?2.4:44;
  const scope=svg('svg',{class:'scope',viewBox:'0 0 252 92',role:'img','aria-label':`Spectre indicatif ${h?'proton':'carbone 13'}`});
  for(let i=0;i<6;i++) {
    const x=14+i*43;
    scope.append(svg('line',{x1:x,y1:13,x2:x,y2:68,stroke:'var(--edge)'}));
    scope.append(svg('text',{x,y:83,'text-anchor':'middle',fill:'var(--muted)','font-size':9},String(Math.round((limit-i*step)*10)/10)));
  }
  scope.append(svg('line',{x1:14,y1:68,x2:235,y2:68,stroke:'var(--dim)'}));
  scope.append(svg('text',{x:239,y:31,fill:'var(--muted)','font-size':8,'text-anchor':'end'},'ppm'));
  const peaks=new Map();
  for(const [ppm,n] of (h?a?.hPeaks:a?.cPeaks)??[]) peaks.set(ppm,(peaks.get(ppm)??0)+n);
  const max=Math.max(1,...peaks.values());
  for(const [ppm,n] of peaks) {
    const x=14+(1-ppm/limit)*215,y=66-48*n/max;
    const line=svg('line',{x1:x,y1:68,x2:x,y2:y,stroke:'var(--accent)','stroke-width':2});
    line.append(svg('title',{},`${ppm.toLocaleString('fr-FR')} ppm`)); scope.append(line);
  }
  const p=document.createElement('p'); p.className='muted';
  p.textContent=peaks.size?'Déplacements approximatifs par environnement chimique.':'Aucun signal estimé pour ce noyau.';
  $('spectrum').replaceChildren(scope,p);
}
function switchTab(tab) {
  currentTab=tab;
  for(const b of document.querySelectorAll('[data-tab]')) {
    const active=b.dataset.tab===tab;
    b.classList.toggle('active',active); b.setAttribute('aria-pressed',String(active)); $(b.dataset.tab).hidden=!active;
  }
  schedule(false,true);
}
for(const button of document.querySelectorAll('[data-tab]')) button.onclick=()=>switchTab(button.dataset.tab);
for(const button of document.querySelectorAll('[data-nmr]')) button.onclick=()=>{
  nmr=button.dataset.nmr;
  for(const b of document.querySelectorAll('[data-nmr]')) {
    b.classList.toggle('active',b===button); b.setAttribute('aria-pressed',String(b===button));
  }
  schedule(false,true);
};
function renderCards() {
  const search=$('templateSearch').value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
  const cards=$('cards'); cards.replaceChildren();
  for(const [label,description,create] of templates) {
    if(!(`${label} ${description}`.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'')).includes(search)) continue;
    const button=document.createElement('button'); button.className='card'; button.title=description;
    const sample=create(),b=getBounds(sample,7),thumbnail=svg('svg',{viewBox:`${b.x} ${b.y} ${b.w} ${b.h}`,'aria-hidden':'true'});
    paint(thumbnail,sample,{ink:'currentColor',paper:'transparent',dark:preferences.theme==='dark'});
    button.append(thumbnail,document.createTextNode(label)); button.onclick=()=>{template=create;setTool('template');setStatus(label+' prêt à insérer'); if(innerWidth<=680) {preferences.panel=false;applyPreferences();} };
    cards.append(button);
  }
  if(!cards.children.length) cards.textContent='Aucun modèle correspondant.';
}
$('templateSearch').addEventListener('input',renderCards);
function modal(title,body,action,confirm='Valider') {
  const dialog=$('dialog');
  $('dialogTitle').textContent=title; $('dialogBody').innerHTML=body;
  $('confirm').textContent=confirm; $('confirm').hidden=!action;
  $('dialogForm').onsubmit=e=>{
    if(e.submitter?.value!=='ok') return;
    e.preventDefault();
    try { action(new FormData(e.currentTarget)); dialog.close(); }
    catch(error) {
      let p=$('dialogBody').querySelector('.form-error');
      if(!p) { p=document.createElement('p'); p.className='form-error'; p.setAttribute('role','alert'); $('dialogBody').append(p); }
      p.textContent=error.message;
    }
  };
  if(!dialog.open) dialog.showModal();
}
function editLabels(target,type,p) {
  modal(type==='node'?'Nœud biologique':'Étiquette','<label>Texte<input name="text" maxlength="240" required></label>',data=>{
    const text=data.get('text').trim();
    if(!text) throw Error('Saisis un texte.');
    commit(()=>{ if(target) target.text=text; else doc.items.push(item(type,p.x,p.y,{text})); });
  });
  const input=$('dialogBody').querySelector('input'); input.value=target?.text??''; input.select();
}
function renderSelection() {
  const panel=$('selection');
  if(selection.size!==1) { panel.hidden=true; return; }
  const id=[...selection][0],a=doc.atoms.find(v=>v.id===id),b=doc.bonds.find(v=>v.id===id),i=doc.items.find(v=>v.id===id);
  if(!a&&!b&&!i) { panel.hidden=true; return; }
  panel.hidden=false;
  panel.innerHTML='<h3>Objet sélectionné</h3>';
  if(a) {
    panel.insertAdjacentHTML('beforeend',`<label>Élément<select id="selectedEl">${Object.keys(elements).map(el=>`<option value="${el}">${el}</option>`).join('')}</select></label><label>Charge formelle<input id="selectedCharge" type="number" step="1" min="-15" max="15"></label><label>Isotope (nombre de masse)<input id="selectedIsotope" type="number" min="1" max="999" placeholder="Naturel"></label><label>Hydrogènes explicites<input id="selectedH" type="number" min="0" max="9" placeholder="Automatique"></label>`);
    $('selectedEl').value=a.el; $('selectedCharge').value=a.charge; $('selectedIsotope').value=a.isotope??''; $('selectedH').value=a.h??'';
    $('selectedEl').onchange=e=>commit(()=>{a.el=e.target.value;});
    for(const [input,key,min,max] of [['selectedCharge','charge',-15,15],['selectedIsotope','isotope',1,999],['selectedH','h',0,9]]) {
      $(input).onchange=e=>{
        const value=e.target.value===''?(key==='charge'?0:null):Number(e.target.value);
        if(value!==null&&(!Number.isInteger(value)||value<min||value>max)) { e.target.value=a[key]??'';setStatus('Valeur hors limites');return; }
        commit(()=>{a[key]=value;});
      };
    }
  } else {
    const wrap=document.createElement('div'); wrap.className='small-actions'; panel.append(wrap);
    const add=(label,action)=>{const button=document.createElement('button');button.textContent=label;button.onclick=action;wrap.append(button);};
    if(b) {
      add('Retourner la liaison',()=>commit(()=>{[b.a,b.b]=[b.b,b.a];}));
      add('Ordre suivant',()=>commit(()=>{b.order=b.order===3?1:b.order===1.5?1:b.order+1;b.stereo='';}));
    }
    if(i?.type==='node'||i?.type==='text') add('Modifier le texte',()=>editLabels(i,i.type));
    if(i?.type==='arrow') {
      add('Inverser le sens',()=>commit(()=>{[i.x,i.x2]=[i.x2,i.x];[i.y,i.y2]=[i.y2,i.y];}));
      add('Style suivant',()=>commit(()=>{i.style=arrowStyles[(arrowStyles.indexOf(i.style)+1)%arrowStyles.length];}));
    }
    add('Supprimer',removeSelection);
  }
}
function autosave() {
  clearTimeout(saveTimer);
  try { localStorage.setItem(key,JSON.stringify(doc)); $('saved').innerHTML='<i></i> Sauvegarde locale'; }
  catch { $('saved').textContent='Sauvegarde locale indisponible'; }
}
function changed() {
  analysisCache=null; cachedParts=null;
  $('title').value=doc.title;
  clearTimeout(saveTimer); saveTimer=setTimeout(autosave,260);
  schedule(true,true);
}
function pushHistory(before) {
  history.push(before);
  const max=doc.atoms.length+doc.bonds.length>12000?10:50;
  if(history.length>max) history.splice(0,history.length-max);
  future=[];
}
function commit(operation) {
  const before=structuredClone(doc);
  operation(); pushHistory(before); changed();
}
function replace(next) {
  commit(()=>{doc=next;selection=new Set();}); fit();
}
function undo(redo=false) {
  const src=redo?future:history,dst=redo?history:future;
  if(!src.length) return;
  dst.push(doc); doc=src.pop(); selection=new Set(); changed();
  setStatus(redo?'Action rétablie':'Action annulée');
}
function select(ids) {
  selection=ids; analysisCache=null; schedule(false,true);
}
function removeSelection() {
  if(!selection.size) return;
  commit(()=>{
    doc.atoms=doc.atoms.filter(x=>!selection.has(x.id));
    doc.bonds=doc.bonds.filter(x=>!selection.has(x.id)&&!selection.has(x.a)&&!selection.has(x.b));
    doc.items=doc.items.filter(x=>!selection.has(x.id));
    selection=new Set();
  });
  setStatus('Sélection supprimée');
}
function subset() {
  const ids=new Set(selection);
  for(const b of doc.bonds) if(ids.has(b.id)) { ids.add(b.a); ids.add(b.b); }
  return {...blank(doc.title),atoms:doc.atoms.filter(a=>ids.has(a.id)),bonds:doc.bonds.filter(b=>ids.has(b.a)&&ids.has(b.b)),items:doc.items.filter(i=>ids.has(i.id))};
}
function stagePoint(e) {
  const rect=stage.getBoundingClientRect();return {x:e.clientX-rect.left,y:e.clientY-rect.top};
}
function world(p) { return {x:(p.x-view.x)/view.k,y:(p.y-view.y)/view.k}; }
function snap(p) {
  if(!preferences.snap) return p;
  return {x:Math.round(p.x/12)*12,y:Math.round(p.y/12)*12};
}
function zoom(factor,center={x:stage.clientWidth/2,y:stage.clientHeight/2}) {
  const w=world(center);
  view.k=Math.max(.08,Math.min(8,view.k*factor));
  view.x=center.x-w.x*view.k;view.y=center.y-w.y*view.k;
  schedule();
}
function fit(max=2) {
  const b=getBounds(doc,20),w=stage.clientWidth,h=stage.clientHeight;
  const usableWidth=Math.max(50,w-50),usableHeight=Math.max(50,h-140);
  view.k=Math.max(.08,Math.min(max,usableWidth/b.w,usableHeight/b.h));
  view.x=w/2-(b.x+b.w/2)*view.k;
  view.y=h/2-(b.y+b.h/2)*view.k;
  schedule();
}
function hit(target) {
  const tag=target.closest?.('[data-id]');
  return tag?{id:tag.dataset.id,kind:tag.dataset.kind}:null;
}
function itemByHit(t) {
  return t?doc[t.kind==='atom'?'atoms':t.kind==='bond'?'bonds':'items'].find(v=>v.id===t.id):null;
}
function mouseHit(e) { return hit(document.elementFromPoint(e.clientX,e.clientY)); }
function drawLine(x1,y1,x2,y2,attrs) { return svg('line',{x1,y1,x2,y2,...attrs}); }
function renderOverlay() {
  const f=document.createDocumentFragment(),stroke=preferences.paper==='dark'?'#9ae9bf':'#378366';
  if(selection.size) {
    const selected=subset(),g=graph(selected);
    for(const b of selected.bonds) {
      if(!selection.has(b.id)) continue;
      const a=g.atoms.get(b.a),z=g.atoms.get(b.b);
      f.append(drawLine(a.x,a.y,z.x,z.y,{stroke,'stroke-width':9,'stroke-opacity':.24,'stroke-linecap':'round'}));
    }
    for(const a of selected.atoms) if(selection.has(a.id)) f.append(svg('circle',{cx:a.x,cy:a.y,r:12,fill:'none',stroke,'stroke-width':1.4,'stroke-dasharray':'3 2'}));
    for(const i of selected.items) {
      const b=getBounds({atoms:[],items:[i]},5);
      f.append(svg('rect',{x:b.x,y:b.y,width:b.w,height:b.h,rx:4,fill:'none',stroke,'stroke-width':1.2,'stroke-dasharray':'4 3'}));
    }
  }
  if(drag?.moved) {
    const p=drag.start,q=drag.end;
    if(drag.mode==='box') {
      f.append(svg('rect',{x:Math.min(p.x,q.x),y:Math.min(p.y,q.y),width:Math.abs(p.x-q.x),height:Math.abs(p.y-q.y),stroke,fill:stroke,'fill-opacity':.12,'stroke-dasharray':'4 3','stroke-width':1/view.k}));
    } else if(drag.mode==='bond'||drag.mode==='stereo') {
      const a=drag.startAtom??p;
      f.append(drawLine(a.x,a.y,q.x,q.y,{stroke,'stroke-width':2,'stroke-dasharray':'4 3'}));
    } else if(drag.mode==='arrow') {
      f.append(drawItem({id:'ghost',type:'arrow',x:p.x,y:p.y,x2:q.x,y2:q.y,style:arrow},{ink:stroke}));
    }
  }
  overlay.replaceChildren(f);
}
function placementBond(d,e) {
  const ending=mouseHit(e),start=d.startAtom;
  if(!d.moved&&d.hit?.kind==='bond') {
    const link=itemByHit(d.hit);
    commit(()=>{
      if(d.mode==='stereo') { link.stereo=stereo;link.order=1; }
      else { link.order=link.order===order?(order===3?1:order===1.5?1:order+1):order;link.stereo=''; }
    }); return;
  }
  const from=start??snap(d.start);
  const end=ending?.kind==='atom'?itemByHit(ending):null;
  if(d.moved && start && end===start) return;
  let to=d.moved?(end??snap(d.end)):{x:from.x+40,y:from.y-23};
  if(Math.hypot(to.x-from.x,to.y-from.y)<6) to={x:from.x+40,y:from.y-23};
  const b=end&&end!==start&&d.moved?end:null;
  commit(()=>{
    const a=start??atom(from.x,from.y);
    const z=b??atom(to.x,to.y);
    if(!start) doc.atoms.push(a);
    if(!b) doc.atoms.push(z);
    const existing=doc.bonds.find(v=>(v.a===a.id&&v.b===z.id)||(v.a===z.id&&v.b===a.id));
    const o=d.mode==='stereo'?1:order;
    if(existing) { existing.a=a.id;existing.b=z.id;existing.order=o;existing.stereo=d.mode==='stereo'?stereo:''; }
    else doc.bonds.push(bond(a,z,o,d.mode==='stereo'?stereo:''));
  });
}
function placementRing(target,p) {
  if(target?.kind==='bond') {
    const existing=itemByHit(target);
    const g=graph(doc),a=g.atoms.get(existing.a),z=g.atoms.get(existing.b);
    const dx=z.x-a.x,dy=z.y-a.y,len=Math.hypot(dx,dy);
    if(len<5) return;
    const r=len/(2*Math.sin(Math.PI/ringSize)),height=len/(2*Math.tan(Math.PI/ringSize));
    const side=(p.x-(a.x+z.x)/2)*(-dy)+(p.y-(a.y+z.y)/2)*dx<0?-1:1;
    const cx=(a.x+z.x)/2-dy/len*height*side,cy=(a.y+z.y)/2+dx/len*height*side;
    const first=side>0?a:z,second=side>0?z:a;
    const shape=ring(ringSize,aromatic,cx,cy,r,Math.atan2(first.y-cy,first.x-cx));
    commit(()=>{
      const keys=new Map([[shape.atoms[0].id,first.id],[shape.atoms[1].id,second.id]]);
      doc.atoms.push(...shape.atoms.slice(2));
      for(const b of shape.bonds.slice(1)) doc.bonds.push({...b,a:keys.get(b.a)??b.a,b:keys.get(b.b)??b.b});
      if(aromatic) { existing.order=1.5;existing.stereo=''; }
    });
  } else if(target?.kind==='atom') {
    const a=itemByHit(target),r=40,shape=ring(ringSize,aromatic,a.x,a.y+r,r);
    commit(()=>{
      doc.atoms.push(...shape.atoms.slice(1));
      const root=shape.atoms[0].id;
      for(const b of shape.bonds) doc.bonds.push({...b,a:b.a===root?a.id:b.a,b:b.b===root?a.id:b.b});
    });
  } else commit(()=>{
    const shape=ring(ringSize,aromatic,p.x,p.y,40);
    doc.atoms.push(...shape.atoms); doc.bonds.push(...shape.bonds);
  });
}
stage.oncontextmenu=e=>e.preventDefault();
stage.addEventListener('pointerdown',e=>{
  if(drag||e.button>1) return;
  stage.focus({preventScroll:true});
  const p=stagePoint(e),w=world(p),t=hit(e.target);
  const mode=space||tool==='pan'||e.button===1?'pan':tool==='select'?(t?'move':'box'):tool;
  drag={id:e.pointerId,mode,hit:t,start:w,end:w,screen:p,origin:{...view},moved:false,shift:e.shiftKey};
  if(mode==='move') {
    const sel=new Set(selection);
    if(e.shiftKey) { if(sel.has(t.id)) sel.delete(t.id); else sel.add(t.id); }
    else if(!sel.has(t.id)) { sel.clear();sel.add(t.id); }
    select(sel);
  }
  if(mode==='bond'||mode==='stereo') drag.startAtom=t?.kind==='atom'?itemByHit(t):null;
  stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId) return;
  const p=stagePoint(e),dx=p.x-drag.screen.x,dy=p.y-drag.screen.y;
  if(!drag.moved && Math.hypot(dx,dy)<4) return;
  drag.moved=true; drag.end=world(p);
  if(drag.mode==='pan') { view.x=drag.origin.x+dx;view.y=drag.origin.y+dy; }
  if(drag.mode==='move'&&selection.size) {
    if(!drag.before) {
      drag.before=structuredClone(doc);
      const moving=subset();
      drag.positions=[...moving.atoms,...moving.items].map(x=>[x,x.x,x.y,x.x2,x.y2]);
    }
    const offset=snap({x:dx/view.k,y:dy/view.k});
    for(const [a,x,y,x2,y2] of drag.positions) {
      a.x=x+offset.x;a.y=y+offset.y;
      if(a.type==='arrow') { a.x2=x2+offset.x;a.y2=y2+offset.y; }
    }
  }
  schedule(!!drag.before);
});
stage.addEventListener('pointercancel',e=>{
  if(drag?.id!==e.pointerId) return;
  if(drag.before) { doc=drag.before;changed(); }
  drag=null;schedule();
});
stage.addEventListener('pointerup',e=>{
  if(drag?.id!==e.pointerId) return;
  const d=drag; drag=null;
  const p=snap(world(stagePoint(e)));
  if(d.before) { pushHistory(d.before);changed(); }
  if(d.mode==='box') {
    const next=d.shift?new Set(selection):new Set();
    if(d.moved) {
      const xmin=Math.min(d.start.x,d.end.x),xmax=Math.max(d.start.x,d.end.x),ymin=Math.min(d.start.y,d.end.y),ymax=Math.max(d.start.y,d.end.y);
      const contains=(x,y)=>x>=xmin&&x<=xmax&&y>=ymin&&y<=ymax;
      for(const a of doc.atoms) if(contains(a.x,a.y)) next.add(a.id);
      for(const b of doc.bonds) if(next.has(b.a)&&next.has(b.b)) next.add(b.id);
      for(const i of doc.items) if(contains(i.x,i.y)||(i.type==='arrow'&&contains(i.x2,i.y2))) next.add(i.id);
    }
    select(next);
  }
  if(d.mode==='erase'&&d.hit) { select(new Set([d.hit.id]));removeSelection(); }
  if(d.mode==='atom'&&!d.moved) {
    const existing=d.hit?.kind==='atom'?itemByHit(d.hit):null;
    commit(()=>{ if(existing) { existing.el=element;existing.h=null;existing.isotope=null; } else doc.atoms.push(atom(p.x,p.y,element)); });
  }
  if(d.mode==='bond'||d.mode==='stereo') placementBond(d,e);
  if(d.mode==='ring'&&!d.moved) placementRing(d.hit,p);
  if(d.mode==='template'&&!d.moved&&template) commit(()=>{ selection=merge(doc,template(),p.x,p.y); });
  if(d.mode==='arrow') {
    const a=snap(d.start),b=d.moved?p:{x:a.x+92,y:a.y};
    if(Math.hypot(b.x-a.x,b.y-a.y)>5) commit(()=>{doc.items.push(item('arrow',a.x,a.y,{x2:b.x,y2:b.y,style:arrow}));});
  }
  if((d.mode==='text'||d.mode==='node')&&!d.moved) editLabels(null,d.mode,p);
  if(d.mode==='plus'&&!d.moved) commit(()=>{doc.items.push(item('plus',p.x,p.y));});
  schedule();
});
stage.addEventListener('dblclick',e=>{
  if(tool!=='select') return;
  const t=mouseHit(e),value=itemByHit(t);
  if(!value) return;
  if(t.kind==='item') {
    if(['node','text'].includes(value.type)) editLabels(value,value.type);
    return;
  }
  const id=t.kind==='atom'?value.id:value.a;
  const component=compiledParts().find(p=>p.atoms.some(a=>a.id===id));
  if(component) select(new Set([...component.atoms,...component.bonds].map(a=>a.id)));
});
stage.addEventListener('wheel',e=>{
  e.preventDefault();
  if(e.shiftKey&&!e.ctrlKey) { view.x-=e.deltaY||e.deltaX;schedule(); }
  else zoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.0025),stagePoint(e));
},{passive:false});
function filename(ext) {
  return (doc.title.trim().replace(/[^\p{L}\p{N}._-]+/gu,'-').replace(/^[.-]+|[.-]+$/g,'')||'orbital')+'.'+ext;
}
function download(data,ext,mime) {
  const blob=data instanceof Blob?data:new Blob([data],{type:mime});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download=filename(ext);link.click();
  setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function saveFile() {
  autosave();
  download(JSON.stringify(doc,null,2),'orbital','application/json');
  setStatus('Document Orbital téléchargé');
}
function openDialog() {
  modal('Importer une structure','<div class="small-actions"><button type="button" id="browse">Choisir un fichier</button></div><p class="muted">Orbital, SMILES, MOL / SDF V2000 et RXN V2000</p><label>Coller un SMILES<textarea name="smiles" placeholder="CC(=O)O" required></textarea></label><label class="toggle"><input type="checkbox" name="append"> Ajouter au document courant</label>',data=>{
    const incoming=fromSmiles(data.get('smiles'));
    importDoc(incoming,data.has('append'));
  },'Importer');
  $('browse').onclick=()=>$('fileInput').click();
}
function importDoc(incoming,append) {
  if(append) {
    const p=world({x:stage.clientWidth/2,y:stage.clientHeight/2});
    commit(()=>{ selection=merge(doc,incoming,p.x,p.y); });
  } else replace(incoming);
  setStatus('Import terminé');
}
$('fileInput').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';
  if(!file) return;
  try {
    if(file.size>8e6) throw Error('Le fichier dépasse 8 Mo.');
    const incoming=importText(await file.text(),file.name.split('.').pop().toLowerCase());
    const append=$('dialogBody').querySelector('[name=append]')?.checked??false;
    importDoc(incoming,append);$('dialog').close();
  } catch(error) {
    modal('Import impossible','<p id="importError"></p>',null);
    $('importError').textContent=error.message;
    setStatus(error.message);
  }
};
function exportDialog() {
  modal('Exporter le document',`<label>Format<select name="format" id="format">
    <option value="svg">SVG · image vectorielle</option><option value="png">PNG · image haute résolution</option>
    <option value="orbital">Orbital · document éditable</option><option value="smi">SMILES · structures simples</option>
    <option value="mol">MOL · structure V2000</option><option value="sdf">SDF · collection V2000</option>
    <option value="rxn">RXN · réaction V2000</option></select></label>
    <label class="toggle" id="transparentOption"><input name="transparent" type="checkbox"> Fond transparent</label>
    <label id="scaleOption" hidden>Résolution<select name="scale"><option value="2">2×</option><option value="3" selected>3×</option><option value="4">4×</option><option value="6">6×</option></select></label>
    <label class="toggle" ${selection.size?'':'hidden'}><input type="checkbox" name="selected"> Sélection uniquement</label>
    <p id="formatHint" class="muted">Conserve le texte et les traits vectoriels.</p>`,data=>{
    const source=data.has('selected')?subset():doc;
    const fmt=data.get('format'),encoder={smi:toSmiles,mol:toMol,sdf:toSdf,rxn:toRxn}[fmt];
    if(fmt==='orbital') download(JSON.stringify(source,null,2),fmt,'application/json');
    else if(encoder) download(encoder(source),fmt,'text/plain;charset=utf-8');
    else {
      if(!source.atoms.length&&!source.items.length) throw Error('Le document est vide.');
      const image=imageSvg(source,data.has('transparent'));
      if(fmt==='svg') download(image.svg,fmt,'image/svg+xml;charset=utf-8');
      else {
        const scale=Number(data.get('scale'));
        if(image.width*scale>16384||image.height*scale>16384||image.width*image.height*scale**2>64000000) throw Error('Choisis une résolution inférieure ou le format SVG.');
        exportPng(image,scale);return;
      }
    }
    setStatus('Export '+fmt.toUpperCase()+' téléchargé');
  },'Exporter');
  const hints={svg:'Conserve le texte et les traits vectoriels.',png:'L’image est cadrée sur le dessin, sans la grille ni l’interface.',
    orbital:'Conserve les molécules, flèches et annotations.',smi:'Exporte les molécules sans coordonnées ni annotations.',
    mol:'Exporte les atomes, les liaisons et les coordonnées 2D.',sdf:'Un enregistrement par composant moléculaire.',
    rxn:'Une flèche directe, avec des molécules de chaque côté.'};
  $('format').onchange=e=>{
    const fmt=e.target.value;
    $('scaleOption').hidden=fmt!=='png';$('transparentOption').hidden=!['svg','png'].includes(fmt);
    $('formatHint').textContent=hints[fmt];
  };
}
async function exportPng(image,scale) {
  const url=URL.createObjectURL(new Blob([image.svg],{type:'image/svg+xml;charset=utf-8'}));
  try {
    const img=new Image();img.src=url;await img.decode();
    const canvas=document.createElement('canvas');
    canvas.width=image.width*scale;canvas.height=image.height*scale;
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!blob) throw Error('Le navigateur n’a pas pu générer le PNG.');
    download(blob,'png','image/png');setStatus('PNG haute résolution téléchargé');
  } catch(error) { setStatus(error.message); }
  finally { URL.revokeObjectURL(url); }
}
function settings() {
  modal('Préférences du plan de travail',`<label>Thème de l’interface<select name="theme"><option value="dark">Sombre</option><option value="light">Clair</option></select></label>
    <label>Couleur du plan<select name="paper"><option value="light">Claire</option><option value="dark">Sombre</option></select></label>
    <label class="toggle"><input type="checkbox" name="grid"> Afficher la grille</label>
    <label class="toggle"><input type="checkbox" name="snap"> Aligner sur la grille (pas de 12 unités)</label>
    <label class="toggle"><input type="checkbox" name="compact"> Barre d’outils compacte</label>
    <label class="toggle"><input type="checkbox" name="panel"> Afficher l’inspecteur</label>`,data=>{
    preferences={...preferences,theme:data.get('theme'),paper:data.get('paper'),grid:data.has('grid'),snap:data.has('snap'),compact:data.has('compact'),panel:data.has('panel')};
    applyPreferences();renderCards();schedule(false,true);
  },'Appliquer');
  for(const input of $('dialogBody').querySelectorAll('input,select')) {
    if(input.type==='checkbox') input.checked=preferences[input.name];
    else input.value=preferences[input.name];
  }
}
function newDialog() {
  modal('Nouveau document','<label>Point de départ<select name="start"><option value="blank">Plan de travail vierge</option><option value="aspirin">Exemple · aspirine</option><option value="reaction">Exemple · réaction</option><option value="pathway">Exemple · voie métabolique</option></select></label><p class="muted">Le document courant reste accessible avec Annuler. Enregistre-le pour en garder une copie.</p>',data=>{
    const create={blank,aspirin,reaction:templates.at(-2)[2],pathway:templates.at(-1)[2]}[data.get('start')];
    replace(create());setTool('select');setStatus('Nouveau document ouvert');
  },'Créer');
}
$('title').onchange=e=>{
  const title=e.target.value.trim()||'Sans titre';
  if(doc.title!==title) commit(()=>{doc.title=title;}); else e.target.value=title;
};
$('new').onclick=newDialog;$('open').onclick=openDialog;$('save').onclick=saveFile;$('export').onclick=exportDialog;
$('theme').onclick=()=>{
  const mode=preferences.theme==='dark'?'light':'dark';
  preferences={...preferences,theme:mode,paper:mode==='dark'?'dark':'light'};
  applyPreferences();renderCards();
};
$('panel').onclick=()=>{preferences.panel=!preferences.panel;applyPreferences();schedule(false,true);};
$('grid').onclick=()=>{preferences.grid=!preferences.grid;applyPreferences();};
$('undo').onclick=()=>undo();$('redo').onclick=()=>undo(true);$('fit').onclick=()=>fit();
$('minus').onclick=()=>zoom(1/1.2);$('plus').onclick=()=>zoom(1.2);
$('zoomLevel').onclick=()=>zoom(1/view.k);$('settings').onclick=settings;
$('help').onclick=()=>modal('Outils et raccourcis',`<p class="muted">Glisse pour poser une liaison ou une flèche. Double-clique sur une molécule pour la sélectionner, ou sur une étiquette pour la modifier.</p>
  <div class="side-section">${toolDefs.filter(t=>t?.[3]).map(t=>`<div class="metric"><span>${t[2]}</span><b>${t[3]}</b></div>`).join('')}
  <div class="metric"><span>Déplacer le plan temporairement</span><b>Espace + glisser</b></div>
  <div class="metric"><span>Tout sélectionner / supprimer</span><b>Ctrl+A / Suppr</b></div>
  <div class="metric"><span>Copier / coller les objets</span><b>Ctrl+C / Ctrl+V</b></div>
  <div class="metric"><span>Annuler / rétablir</span><b>Ctrl+Z / Ctrl+Maj+Z</b></div>
  <div class="metric"><span>Enregistrer</span><b>Ctrl+S</b></div></div>`,null);

document.addEventListener('keydown',e=>{
  if($('dialog').open || e.target.closest('input,textarea,select,[contenteditable]')) return;
  const char=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
  if(mod) {
    const action={
      s:saveFile,o:openDialog,z:()=>undo(e.shiftKey),y:()=>undo(true),
      a:()=>select(new Set([...doc.atoms,...doc.bonds,...doc.items].map(x=>x.id))),
      c:()=>{if(selection.size) {clipboard=structuredClone(subset());setStatus('Sélection copiée');}},
      x:()=>{if(selection.size) {clipboard=structuredClone(subset());removeSelection();}},
      v:()=>{if(clipboard) {const p=world({x:stage.clientWidth/2+20,y:stage.clientHeight/2+20});commit(()=>{selection=merge(doc,clipboard,p.x,p.y);});setStatus('Sélection collée');}}
    }[char];
    if(action) {e.preventDefault();action();}
    return;
  }
  if(e.altKey) return;
  const match=toolDefs.find(t=>t?.[3]?.toLowerCase()===char);
  if(match) {e.preventDefault();setTool(match[0]);}
  if(char==='delete'||char==='backspace') {e.preventDefault();removeSelection();}
  if(char==='escape') {select(new Set());setTool('select');}
  if(char===' '&&!e.target.closest('button')) {e.preventDefault();space=true;stage.style.cursor='grab';}
  if(char==='+'||char==='=') zoom(1.2);
  if(char==='-') zoom(1/1.2);
});
document.addEventListener('keyup',e=>{if(e.key===' ') {space=false;if(tool!=='pan')stage.style.cursor=tool==='select'?'default':'crosshair';}});
window.addEventListener('blur',()=>{space=false;});
window.addEventListener('pagehide',autosave);
$('title').value=doc.title;
applyPreferences();setTool('select');switchTab('analysis');renderCards();
let oldBounds={w:stage.clientWidth,h:stage.clientHeight};
fit(1.08);
new ResizeObserver(()=>{
  const w=stage.clientWidth,h=stage.clientHeight;
  view.x+=(w-oldBounds.w)/2;view.y+=(h-oldBounds.h)/2;
  oldBounds={w,h};schedule();
}).observe(stage);
