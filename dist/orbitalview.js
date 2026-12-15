import {huckel,energyGroups,orbitalProfile} from './huckel.js';
import {svg} from './render.js';

const fmt=x=>Number(x.toPrecision(6)).toLocaleString('fr-FR',{maximumSignificantDigits:6});
const sign=c=>Math.abs(c)<1e-9?0:Math.sign(c);
const ink='#193447',teal='#08766e',purple='#7b459d',rust='#a74221';
const node=(tag,text)=>{
  const n=document.createElement(tag);
  n.textContent=text;
  return n;
};
const caption=(x,y,text,fill=ink,size=14)=>svg('text',{x,y,fill,'font-size':size,'text-anchor':'middle'},text);
const line=(x1,y1,x2,y2,nodal=false)=>svg('line',{x1,y1,x2,y2,stroke:nodal?rust:ink,
  'stroke-dasharray':nodal?'5 4':'none','stroke-width':nodal?1.8:2});
function figure(width,height,title) {
  const panel=svg('svg',{viewBox:`0 0 ${width} ${height}`,width,height,role:'img','aria-label':title,
    xmlns:'http://www.w3.org/2000/svg','font-family':'Arial, sans-serif'});
  panel.append(svg('title',{},title),svg('rect',{width,height,fill:'#f7fafb',rx:12}));
  return panel;
}
function lobe(panel,x,y,radius,phase,density,stretch=1,angle=0) {
  if(!phase) {
    panel.append(caption(x,y+5,'0',rust));
    return;
  }
  panel.append(svg('ellipse',{cx:x,cy:y,rx:radius,ry:radius*stretch,
    transform:`rotate(${angle} ${x} ${y})`,fill:density||phase>0?teal:purple,'fill-opacity':.94}));
  if(!density&&radius>=7) panel.append(caption(x,y+5,phase>0?'+':'−','#fff',16));
}
function atomic({mode,phase,density,nodes,scale}) {
  const names={s:'1s · sphérique',p:'2p_z · deux lobes',d:'3dₓᵧ · quatre lobes'};
  const panel=figure(400,294,names[mode]);
  panel.append(caption(200,26,names[mode]));
  if(mode==='s') lobe(panel,200,146,69*scale,phase,density);
  if(mode==='p') {
    for(const dy of [-1,1]) lobe(panel,200,146+dy*50*scale,34*scale,-dy*phase,density,1.42);
    if(nodes) panel.append(line(64,146,336,146,true));
  }
  if(mode==='d') {
    for(const dx of [-1,1]) for(const dy of [-1,1])
      lobe(panel,200+dx*42*scale,146+dy*42*scale,26*scale,-dx*dy*phase,density,1.8,-dx*dy*45);
    if(nodes) panel.append(line(200,44,200,248,true),line(80,146,320,146,true));
  }
  panel.append(caption(200,279,{s:'Aucun plan nodal',p:'Plan nodal xy · coupe xz',d:'Plans nodaux xz et yz · coupe xy'}[mode]));
  return panel;
}
function molecular(r,profile,state) {
  const {density,nodes,scale}=state;
  const pair=r.atoms.length===2,cs=profile.coefficients;
  const xs=r.atoms.map(a=>a.x),ys=r.atoms.map(a=>a.y);
  const x0=Math.min(...xs),y0=Math.min(...ys);
  const spanX=Math.max(...xs)-x0,spanY=Math.max(...ys)-y0;
  const pitch=Math.min(...r.indices.map(({a,b})=>Math.hypot(xs[a]-xs[b],ys[a]-ys[b])));
  const factor=Math.min(76/(pitch||1),1800/Math.max(spanX,spanY,1));
  const w=pair?400:Math.max(400,spanX*factor+100),h=pair?294:Math.max(294,spanY*factor+120);
  const points=r.atoms.map((a,i)=>pair?[124+i*152,143]:[
    w/2+(a.x-x0-spanX/2)*factor,h/2+(a.y-y0-spanY/2)*factor]);
  const panel=figure(w,h,'Orbitale π · '+(pair?'coupe verticale':'vue au-dessus du plan'));
  panel.append(caption(w/2,24,pair?'Coupe suivant la liaison':'Lobes au-dessus du plan moléculaire'));

  for(const {a,b} of r.indices) {
    const [x,y]=points[a],[u,v]=points[b];
    if(!pair||!nodes) panel.append(line(x,y,u,v));
    if(nodes&&sign(cs[a])*sign(cs[b])<0) {
      const dx=u-x,dy=v-y,k=(pair?92:16)/(Math.hypot(dx,dy)||1);
      panel.append(line((x+u)/2-k*dy,(y+v)/2+k*dx,(x+u)/2+k*dy,(y+v)/2-k*dx,true));
    }
  }
  const max=Math.max(...cs.map(Math.abs));
  if(pair&&nodes) panel.append(line(40,143,360,143,true));
  points.forEach(([x,y],i)=>{
    const radius=(pair?32:22)*scale*Math.abs(cs[i])/max;
    if(pair) {
      for(const dy of [-1,1]) lobe(panel,x,y+dy*45*scale,radius,-dy*sign(cs[i]),density,1.32);
      panel.append(caption(x,h-25,'C'+(i+1)));
    } else {
      lobe(panel,x,y,radius,sign(cs[i]),density);
      panel.append(caption(x,y+40,'C'+(i+1),ink,12));
    }
  });
  return panel;
}
function ladder(r,groups,index) {
  const w=Math.max(300,136+Math.max(...groups.map(g=>g.indices.length))*64);
  const h=64+groups.length*52;
  const panel=figure(w,h,'Niveaux par énergie croissante, espacement schématique');
  panel.append(caption(w/2,23,'Énergie ↑ · occupation en e⁻'));
  for(const [j,g] of groups.entries()) {
    const y=h-22-j*52;
    panel.append(caption(60,y,fmt(g.energy),ink,12));
    g.indices.forEach((i,k)=>{
      const x=120+(w-120)/2+(k-(g.indices.length-1)/2)*62;
      if(i===index) panel.append(svg('rect',{x:x-29,y:y-30,width:58,height:47,rx:8,fill:'#c6ebe5'}));
      const n=r.levels[i].occupation;
      panel.append(line(x-22,y,x+22,y),caption(x,y-7,n===2?'↑↓':n===0?'vide':fmt(n),ink,13),
        caption(x,y+13,'π'+(i+1),ink,11));
    });
  }
  return panel;
}

export function orbitalView({modal,body,source,download},initial) {
  modal('Orbitales atomiques et moléculaires',`
    <div id="orbitalPanel">
      <div class="orb-controls">
        <label>Modèle<select name="mode"><option value="s">1s · atome</option><option value="p">2p_z · atome</option>
          <option value="d">3d_xy · atome</option><option value="pi">π · dessin actuel</option></select></label>
        <label>Vue<select name="view"><option value="phase">Phase</option><option value="density">Densité relative</option></select></label>
        <label>Taille des lobes<input type="range" min="60" max="120" step="5" value="100" name="scale"></label>
      </div>
      <div class="orb-controls" id="orbModel">
        <label>α · énergie de site<input type="number" step="any" name="alpha" value="0"></label>
        <label>β · couplage négatif<input type="number" step="any" name="beta" value="-1"></label>
        <label>Orbitale<select name="level"></select></label>
      </div>
      <div class="orb-actions">
        <button type="button" id="flipPhase">Inverser la phase</button>
        <label class="toggle"><input type="checkbox" name="nodes" checked> Montrer les nœuds</label>
        <button type="button" id="orbUndo">Annuler</button><button type="button" id="orbRedo">Rétablir</button>
      </div>
      <p id="orbSummary" role="status"></p>
      <div id="orbFigures"></div>
      <p id="orbLegend"></p>
      <div id="orbDetails"></div>
      <p class="muted">Les réglages restent dans cette fenêtre. Le dessin conserve les atomes et les liaisons.</p>
    </div>`,null);
  body.closest('dialog').classList.add('chemistry-dialog');
  const get=id=>body.querySelector('#'+id),field=name=>body.querySelector('[name="'+name+'"]');
  const summary=get('orbSummary'),figures=get('orbFigures'),legend=get('orbLegend'),details=get('orbDetails');
  const alpha=initial.alpha??'0',beta=initial.beta??'-1';
  let mode=initial.mode??'p';
  if(!initial.mode&&source.atoms.length) mode='pi';
  const history=[{mode,alpha,beta,level:null,phase:1,view:'phase',nodes:true,scale:100}];
  let cursor=0;
  function change(patch) {
    history.splice(cursor+1);
    history.push({...history[cursor],...patch});
    if(history.length>60) history.shift();
    cursor=history.length-1;
    render();
  }
  for(const key of ['mode','alpha','beta','level','view','nodes','scale']) {
    const input=field(key);
    input.onchange=()=>change({[key]:key==='nodes'?input.checked:key==='level'?Number(input.value):input.value});
  }
  get('flipPhase').onclick=()=>change({phase:-history[cursor].phase});
  get('orbUndo').onclick=()=>{cursor--;render();};
  get('orbRedo').onclick=()=>{cursor++;render();};
  function addFigure(panel,title) {
    const wrapper=node('div',''),scroll=node('div',''),save=node('button',title);
    scroll.className='orb-scroll';
    save.type='button';
    save.onclick=()=>{
      const copy=panel.cloneNode(true),state=history[cursor];
      const settings=state.mode==='pi'?' α = '+state.alpha+' · β = '+state.beta:'';
      copy.append(svg('desc',{},summary.textContent+settings+' '+legend.textContent));
      download(new XMLSerializer().serializeToString(copy),'svg','image/svg+xml');
    };
    scroll.append(panel);wrapper.append(scroll,save);figures.append(wrapper);
  }
  function render() {
    const s=history[cursor],pi=s.mode==='pi',density=s.view==='density';
    const state={...s,density,scale:s.scale/100};
    for(const key of ['mode','alpha','beta','view','scale']) field(key).value=s[key];
    field('nodes').checked=s.nodes;
    get('orbModel').hidden=!pi;
    get('orbUndo').disabled=cursor===0;
    get('orbRedo').disabled=cursor===history.length-1;
    get('flipPhase').setAttribute('aria-pressed',String(s.phase===-1));
    figures.replaceChildren();details.replaceChildren();field('level').replaceChildren();
    legend.textContent=(density?'Densité relative · les deux phases ont la même couleur.':
      'Vert + et violet − · phase globale '+(s.phase===1?'initiale.':'inversée.'))+
      (s.nodes?' Les pointillés indiquent les nœuds ou les changements de signe.':'');
    if(!pi) {
      summary.textContent='Schéma angulaire · '+(s.mode==='p'?'antisymétrique par inversion du centre':'symétrique par inversion du centre')+'.';
      addFigure(atomic(state),'Exporter les lobes en SVG');
      details.append(node('p','Formes indicatives, sans échelle radiale ni calcul de probabilité spatiale. Les signes représentent la fonction d’onde, jamais la charge.'));
      return;
    }
    let r;
    try {
      if(!s.alpha.trim()||!s.beta.trim()) throw Error('Renseigne α et β dans la même unité.');
      r=huckel(source,Number(s.alpha),Number(s.beta));
    } catch(error) {
      summary.textContent='Hors modèle · '+error.message;
      legend.textContent='Essaie une double liaison C=C ou choisis une orbitale atomique.';
      return;
    }
    const index=s.level??r.ho,groups=energyGroups(r),profile=orbitalProfile(r,index,s.phase);
    const group=groups.find(g=>g.indices.includes(index));
    for(const [i,l] of r.levels.entries()) {
      const opt=node('option','π'+(i+1)+(i===r.ho?' · HO':'')+(i===r.bv?' · BV':'')+' · '+fmt(l.energy));
      opt.value=String(i);field('level').append(opt);
    }
    field('level').value=String(index);
    const pair=r.atoms.length===2;
    const label=pair?(profile.crossings.length?'π* antiliante · antisymétrique par échange des sites':'π liante · symétrique par échange des sites'):'π'+(index+1);
    summary.textContent=label+' · E = '+fmt(profile.energy)+' · '+fmt(profile.occupation)+' e⁻'+
      (group.indices.length>1?' · Niveau dégénéré × '+group.indices.length:'');
    addFigure(molecular(r,profile,state),'Exporter les lobes en SVG');
    addFigure(ladder(r,groups,index),'Exporter les niveaux en SVG');
    legend.textContent+=' Plan moléculaire nodal pour toutes les orbitales π. '+
      (pair?(profile.crossings.length?'Un plan nodal supplémentaire sépare les centres.':'Aucun nœud entre les centres.'):
        'Les traits transversaux repèrent des changements de signe entre voisins, sans localiser précisément les surfaces nodales.');
    const table=node('table','');
    table.className='dialog-table';
    for(const [i,values] of [['Site','Coefficient c','Poids |c|²','Population de cette OM'],
      ...profile.weights.map((w,j)=>['C'+(j+1),sign(profile.coefficients[j])?fmt(profile.coefficients[j]):'≈ 0',fmt(w),fmt(w*profile.occupation)])].entries()) {
      const row=node('tr','');
      for(const value of values) row.append(node(i?'td':'th',value));
      table.append(row);
    }
    details.append(node('p','Hückel · une 2p_z et un électron π par carbone retenu. E = α + βλ, avec λ valeur propre de la matrice d’adjacence. Unité commune à α et β. Espacement vertical schématique.'),
      node('p','L’aire relative des lobes représente |c|² dans cette orbitale, sans recouvrement. Les indices suivent l’ordre des sites du calcul.'),
      table);
    if(groups.some(g=>g.indices.length>1)) details.prepend(node('p','Niveaux dégénérés · occupations moyennes. Plusieurs bases équivalentes sont possibles dans chaque sous-espace.'));
  }
  render();
}
