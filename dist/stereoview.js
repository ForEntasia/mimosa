import {getBounds} from './model.js';
import {stereoReasons} from './stereo.js';
import {paint,svg} from './render.js';

const palette=['#035dcb','#9a3829','#087656','#6a577f'];
const ink='#1c2938',muted='#45566a',edge='#c9d6e2';
const tau=2*Math.PI;
function html(tag,text,className) {
  const node=document.createElement(tag);
  if(text!=null) node.textContent=text;
  if(className) node.className=className;
  return node;
}
function line(p,q,style={}) {
  return svg('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:ink,'stroke-width':2,'stroke-linecap':'round',...style});
}
function label(p,text,style={}) {
  return svg('text',{x:p[0],y:p[1],fill:ink,'text-anchor':'middle','dominant-baseline':'central',
    'font-family':'system-ui, sans-serif','font-size':14,...style},text);
}
function paper(title) {
  const board=svg('svg',{viewBox:'0 0 400 240',width:400,height:240,role:'img','aria-label':title});
  board.append(svg('title',{},title),svg('rect',{width:400,height:240,rx:10,fill:'#fff'}));
  return board;
}
function chip(board,position,rank,atom) {
  const color=palette[rank-1], [x,y]=position;
  board.append(svg('circle',{cx:x,cy:y,r:12,fill:color}),label(position,String(rank),{fill:'#fff','font-weight':700,'font-size':12}),
    label([x,y-20],atom,{fill:color,'font-size':13,'font-weight':650}));
}
function arrowHead(board,p,angle) {
  const u=[Math.cos(angle),Math.sin(angle)];
  const ends=[-1,1].map(s=>[p[0]-u[0]*9-s*u[1]*4,p[1]-u[1]*9+s*u[0]*4]);
  for(const end of ends) board.append(line(end,p,{stroke:'#246a58','stroke-width':2.6}));
}
function tetraDiagram(report,name,showFourth,rotation) {
  const {clockwise,points,descriptor}=report.projection;
  const board=paper(`Projection du centre ${name(report.center)} · ${descriptor}`);
  const center=[200,116],at=(angle,d)=>[center[0]+Math.cos(angle)*d,center[1]+Math.sin(angle)*d];
  const angles=points.map(([x,y])=>Math.atan2(y,x)+rotation*Math.PI/180),sign=clockwise?1:-1;
  for(let i=0;i<angles.length;i++) {
    const start=angles[i]+sign*.14;
    const distance=(sign*(angles[(i+1)%3]-angles[i])+tau)%tau;
    if(distance<.32) continue;
    const end=angles[i]+sign*(distance-.14),p=at(start,91),q=at(end,91);
    board.append(svg('path',{d:`M ${p.join(' ')} A 91 91 0 ${distance-.28>Math.PI?1:0} ${clockwise?1:0} ${q.join(' ')}`,
      fill:'none',stroke:'#246a58','stroke-width':2.1}));
    arrowHead(board,q,end+sign*Math.PI/2);
  }
  board.append(svg('circle',{cx:center[0],cy:center[1],r:23,fill:'#fff',stroke:ink,'stroke-width':1.3}));
  angles.forEach((angle,i)=>{
    const tip=at(angle,57),color=palette[i];
    board.append(line(at(angle,23),tip,{stroke:color,'stroke-width':2.4}));
    chip(board,tip,i+1,name(report.ranked.ligands[i].atom));
  });
  board.append(svg('circle',{cx:center[0],cy:center[1],r:12,fill:'#fff',stroke:edge}),
    label(center,report.center.el,{'font-weight':700}));
  if(showFourth) {
    board.append(svg('circle',{cx:center[0],cy:center[1],r:29,fill:'none',stroke:palette[3],'stroke-dasharray':'3 2'}));
    board.append(label([320,115],`4 · ${name(report.ranked.ligands[3].atom)}`,{fill:palette[3],'font-weight':650}),
      label([320,132],'sur l’axe, à l’arrière',{fill:muted,'font-size':11}));
  }
  board.append(label([200,224],`1 → 2 → 3 · ${clockwise?'horaire':'antihoraire'} · ${descriptor}`,
    {'font-size':13,'font-weight':700}));
  return board;
}
function alkeneDiagram(report,name) {
  const {descriptor,signs}=report.projection,board=paper(`Double liaison · ${descriptor}`);
  const center=[[151,115],[249,115]];
  const end=[[72,115],[328,115]];
  board.append(line([165,111],[235,111]),line([165,119],[235,119]),
    line([35,115],[365,115],{stroke:'#8c9aaa','stroke-width':1,'stroke-dasharray':'4 5'}));
  for(let i=0;i<2;i++) {
    const {ranked}=report.sides[i];
    for(let j=0;j<2;j++) {
      const side=signs[i]*(j===0?1:-1);
      const pos=[end[i][0],115+side*54];
      board.append(line(center[i],pos,{stroke:palette[j]}));
      chip(board,pos,j+1,name(ranked.ligands[j].atom));
    }
    board.append(svg('circle',{cx:center[i][0],cy:115,r:13,fill:'#fff',stroke:edge}),label(center[i],'C',{'font-weight':650}));
  }
  board.append(label([200,222],`Groupes prioritaires ${descriptor==='Z'?'du même côté':'de côtés opposés'} · ${descriptor}`,
    {'font-size':13,'font-weight':700}));
  return board;
}
export function stereoProjection(report,name,showFourth=false,rotation=0) {
  return report.kind==='tetra'?tetraDiagram(report,name,showFourth,rotation):alkeneDiagram(report,name);
}
function cipBoard(report,name) {
  const regions=report.kind==='tetra'?[{center:report.center,ranked:report.ranked}]:report.sides;
  const scale=regions.length===1?420:800;
  const height=Math.max(...regions.map(({ranked})=>ranked.ligands.reduce((sum,e)=>sum+Math.max(1,e.trees[0].children.length)*19+19,50)))+16;
  const title='Schéma des sphères CIP et des priorités';
  const board=svg('svg',{viewBox:`0 0 ${scale} ${height}`,width:scale,height,role:'img','aria-label':title});
  board.append(svg('title',{},title),svg('rect',{width:scale,height,rx:9,fill:'#fff'}));
  for(const [index,{center,ranked}] of regions.entries()) {
    const off=index*400;
    const bondX=off+50, firstX=off+132, secondX=off+242, rankX=off+365;
    for(const [x,text] of [[firstX,'Sphère 1'],[secondX,'Sphère 2'],[rankX,'Priorité']]) {
      board.append(label([x,17],text,{fill:muted,'font-size':11,'font-weight':650}),
        line([x,27],[x,height-12],{stroke:edge,'stroke-width':.85,'stroke-dasharray':'3 4'}));
    }
    const root=[bondX,height/2],head=report.kind==='alkene'?'C=C':name(center),aSize=head.length*4+5;
    board.append(svg('rect',{x:root[0]-aSize,y:root[1]-11,width:2*aSize,height:22,rx:4,fill:'#fff',stroke:edge}),label(root,head,{'font-weight':680}));
    const depth=ranked.comparisons.some(c=>c.rule==='2')?2:ranked.comparisons.some(c=>c.rule==='1b')?1:0;
    let top=37;
    for(const ligand of ranked.ligands) {
      const neighbors=ligand.trees[depth].children;
      const label1=name(ligand.atom),count=Math.max(1,neighbors.length),h=count*19,y=top+h/2;
      board.append(line([root[0]+aSize,root[1]],[firstX-24,y],{'stroke-width':1}),label([firstX,y],label1,{'font-weight':620,stroke:'#fff','stroke-width':4,'paint-order':'stroke'}));
      if(neighbors.length) {
        board.append(svg('rect',{x:secondX-47,y:top-2,width:94,height:h+4,rx:5,fill:'#fff',stroke:edge}));
        for(const [k,n] of neighbors.entries()) {
          const py=top+k*19+9.5, txt=n.implicit?'H':name(n.atom)+(n.duplicate?'*':'');
          board.append(line([firstX+24,y],[secondX-47,py],{'stroke-width':.8}),label([secondX,py],txt,{'font-size':13}));
        }
      } else {
        const terminal=ligand.trees[depth].blocked?'…':'—';
        board.append(label([secondX,y],terminal,{fill:muted,'font-size':13}));
      }
      if(!ranked.reason) {
        board.append(svg('circle',{cx:rankX,cy:y,r:12,fill:'#fff',stroke:palette[ligand.rank-1],'stroke-width':1.5}),
          label([rankX,y],String(ligand.rank),{fill:palette[ligand.rank-1],'font-weight':680,'font-size':12}));
      }
      top+=h+19;
    }
  }
  board.append(label([scale/2,height-10],'* Duplicata · Les sphères suivantes se déplient dans les arbres.',{'font-size':10,fill:muted}));
  return board;
}
function combineCip(board,projection) {
  if(!projection) return board;
  const w=Number(board.getAttribute('width')),h=Number(board.getAttribute('height'));
  const joint=svg('svg',{viewBox:`0 0 ${w+400} ${Math.max(h,240)}`,width:w+400,height:Math.max(h,240),role:'img','aria-label':'Schéma CIP et projection'});
  joint.append(board.cloneNode(true),projection.cloneNode(true));
  joint.lastElementChild.setAttribute('x',w);
  return joint;
}
function treeLabel(node,name) {
  const tag=node.implicit?'H implicite':name(node.atom);
  return `${tag} · Z = ${node.z}${node.atom.isotope!=null?` · A = ${node.atom.isotope}`:''}${node.duplicate?` · duplicata (${node.duplicate==='cycle'?'cycle':'liaison multiple'})`:''}${node.blocked?' · exploration interrompue':''}`;
}
function branchTree(branch,name,depth=1,autoDepth=3) {
  const row=html('li',null,'cip-node');
  const title=`Sphère ${depth} · ${treeLabel(branch,name)}`;
  if(!branch.children.length) {row.append(html('span',title));return row;}
  const disclosure=html('details'),summary=html('summary',title);
  disclosure.append(summary);row.append(disclosure);
  const expand=()=>{
    if(!disclosure.open||disclosure.children.length>1) return;
    const descendants=html('ul');
    for(const child of branch.children) descendants.append(branchTree(child,name,depth+1,autoDepth));
    disclosure.append(descendants);
  };
  if(depth<autoDepth) {disclosure.open=true;expand();}
  disclosure.addEventListener('toggle',expand);
  return row;
}
function decisionText(decision,name) {
  if(decision.blocked) return 'Exploration interrompue à la sphère '+decision.sphere+'. Aucun ordre fiable.';
  if(!decision.sign) return 'Les règles prises en charge ne départagent pas ces branches.';
  const value=(entry,n)=>decision.rule==='1b'?(entry?.duplicateDepth??'—'):String(n);
  const criterion=decision.rule==='1a'?'Z':decision.rule==='2'?'A':'sphère de l’atome original';
  const display=entry=>entry?entry.implicit?'H implicite':name(entry.atom)+(entry.duplicate?' (duplicata)':''):'case vide';
  const symbol=decision.rule==='1b'?' < ':' > ';
  return `Sphère ${decision.sphere} · règle ${decision.rule} · ${criterion} : ${display(decision.left)} (${value(decision.left,decision.first)})${symbol}${display(decision.right)} (${value(decision.right,decision.second)})`;
}
function showRanks(section,ranked,title,name) {
  section.append(html('h4',title));
  const order=html('p',ranked.reason?'Ordre complet indéterminé':ranked.ligands.map(o=>`${o.rank} · ${name(o.atom)}`).join('  >  '),'cip-order');
  section.append(order);
  const first=ranked.comparisons.findIndex(c=>c.blocked);
  if(first>=0) section.append(html('p','Première comparaison incomplète · '+name(ranked.ligands[first].atom)+' et '+name(ranked.ligands[first+1].atom)));
  const comparisons=html('ol',null,'cip-comparisons');
  for(const [index,d] of ranked.comparisons.entries()) {
    const left=ranked.ligands[index],right=ranked.ligands[index+1];
    const row=html('li',`${name(left.atom)} / ${name(right.atom)}. ${decisionText(d,name)}`);
    if(d.path?.length>1) {
      const details=html('details',null,'cip-path');
      details.append(html('summary',d.blocked?'Voir la limite de calcul':'Suivre les deux branches'));
      const table=html('table');
      const heading=html('tr');
      for(const title of ['Sphère',name(left.atom),name(right.atom)]) heading.append(html('th',title));
      table.append(heading);
      for(const [i,pair] of d.path.entries()) {
        const tr=html('tr');
        tr.append(html('th',String(i+1)));
        for(const entry of [pair.left,pair.right]) {
          const value=entry?treeLabel(entry,name):'Case vide';
          tr.append(html('td',value));
        }
        table.append(tr);
      }
      details.append(table);row.append(details);
    }
    comparisons.append(row);
  }
  section.append(comparisons);
  const trees=html('div',null,'cip-trees');
  for(const ligand of ranked.ligands) {
    const card=html('section',null,'cip-tree');
    card.append(html('h5',`${ranked.reason?'Branche':ligand.rank} · ${name(ligand.atom)}`));
    const list=html('ul',null,'cip-root');
    // Keep the hierarchy for the last rule actually needed by these comparisons.
    const treeIndex=ranked.comparisons.some(c=>c.rule==='2')?2:ranked.comparisons.some(c=>c.rule==='1b')?1:0;
    list.append(branchTree(ligand.trees[treeIndex],name));card.append(list);trees.append(card);
  }
  section.append(trees);
}
function overview(doc,report,options,name) {
  const box=getBounds(doc,20);
  const board=svg('svg',{viewBox:`${box.x} ${box.y} ${box.w} ${box.h}`,class:'stereo-overview',role:'img','aria-label':'Repères de la molécule'});
  const g=svg('g');board.append(g);
  paint(g,doc,{...options,interactive:false,stereoLabels:false,autoPairs:false});
  const focus=report.kind==='tetra'?[report.center]:report.sides.map(side=>side.center);
  const rankSize=Math.max(9,Math.min(16,box.w/29));
  for(const a of focus) {
    board.append(svg('circle',{cx:a.x,cy:a.y,r:rankSize,stroke:'#09785e','stroke-width':1.5,fill:'none','stroke-dasharray':'3 2'}),
      label([a.x,a.y+rankSize+8],name(a),{fill:ink,stroke:'#fff','stroke-width':2.4,'paint-order':'stroke',
        'font-size':rankSize,'font-weight':750}));
  }
  return board;
}
export function populateStereoReport(container,doc,reports,options,saveProjection) {
  const atomIds=new Map(doc.atoms.map((a,i)=>[a.id,i+1]));
  const name=a=>a?`${a.isotope??''}${a.el}${atomIds.has(a.id)?'·'+atomIds.get(a.id):''}`:'H implicite';
  const ordered=[...reports].sort((a,b)=>Number(!!b.projection)-Number(!!a.projection));
  if(!ordered.length) {
    container.replaceChildren(html('p','Aucun carbone tétraédrique candidat ni aucune double liaison C=C à deux substituants distincts de chaque côté.'));
    return;
  }
  const header=html('div',null,'stereo-report-head');
  const menu=html('select');
  menu.setAttribute('aria-label','Centre ou liaison à justifier');
  for(const [index,r] of ordered.entries()) {
    const ref=r.kind==='tetra'?name(r.center):r.sides.map(s=>name(s.center)).join(' = ');
    const entry=html('option',`${ref} · ${r.projection?.descriptor??(r.kind==='tetra'?'R/S indéterminé':'E/Z indéterminé')}`);
    entry.value=String(index);menu.append(entry);
  }
  menu.value='0';
  const badge=html('span',`${ordered.filter(r=>r.projection).length} attribué(s) · ${ordered.length} examiné(s)`,'muted');
  header.append(menu,badge);
  const body=html('div');
  container.replaceChildren(header,body);
  function show() {
    const r=ordered[Number(menu.value)];
    const visuals=html('div',null,'stereo-visuals'),rep=html('section',null,'stereo-card stereo-overview-card');
    rep.append(html('h3','Molécule analysée'),overview(doc,r,options,name),html('p','Les indices après le symbole sont les repères de la fiche.','muted'));
    visuals.append(rep);
    const projection=html('section',null,'stereo-card stereo-projection-card');
    projection.append(html('h3',r.kind==='tetra'?'Projection dans l’axe du groupe 4':'Orientation autour de C=C'));
    let figure;
    if(r.projection) {
      const p=r.projection, preview=html('div'),actions=html('div',null,'small-actions');
      let shown=false,rotation=0;
      const figureUpdate=()=>{figure=stereoProjection(r,name,shown,rotation);preview.replaceChildren(figure);};
      figureUpdate();projection.append(preview);
      if(r.kind==='tetra') {
        projection.append(html('p',`Le groupe 4 (${name(r.ranked.ligands[3].atom)}) est à l’arrière. La rotation ${p.clockwise?'horaire':'antihoraire'} donne ${p.descriptor}.`));
        const toggle=html('button','Montrer le groupe 4');
        toggle.type='button';toggle.onclick=()=>{shown=!shown;toggle.textContent=shown?'Masquer le groupe 4':'Montrer le groupe 4';figureUpdate();};
        const turn=html('button','Tourner de 30°'),reset=html('button','Recentrer');
        turn.type=reset.type='button';
        turn.onclick=()=>{rotation=(rotation+30)%360;figureUpdate();};
        reset.onclick=()=>{rotation=0;figureUpdate();};
        actions.append(toggle,turn,reset);
      } else {
        projection.append(html('p',`Les groupes prioritaires ${r.sides.map(s=>name(s.ranked.ligands[0].atom)).join(' et ')} sont ${p.descriptor==='Z'?'du même côté (zusammen)':'de côtés opposés (entgegen)'} de la liaison. La configuration est ${p.descriptor}.`));
      }
      const exportButton=html('button','Télécharger le schéma (SVG)');
      exportButton.type='button';exportButton.onclick=()=>saveProjection(figure,r.projection.descriptor);
      actions.append(exportButton);projection.append(actions);
    } else projection.append(html('p',stereoReasons[r.reason],'stereo-unresolved'));
    visuals.append(projection);
    const ranks=html('section',null,'stereo-card');
    ranks.append(html('h3','Priorités et arbres CIP'));
    if(r.kind==='tetra') showRanks(ranks,r.ranked,`Centre ${name(r.center)}`,name);
    else for(const {center,ranked} of r.sides) showRanks(ranks,ranked,`Extrémité ${name(center)}`,name);
    const graphCard=html('section',null,'stereo-card cip-figure'),board=cipBoard(r,name);
    graphCard.append(html('h3','Schéma des sphères CIP'),board);
    const save=html('button','Télécharger les sphères et la projection (SVG)');
    save.type='button';
    save.onclick=()=>saveProjection(combineCip(board,figure),r.projection?.descriptor??'CIP');
    graphCard.append(save);
    visuals.append(graphCard);
    body.replaceChildren(visuals,ranks);
  }
  menu.onchange=show;show();
}
