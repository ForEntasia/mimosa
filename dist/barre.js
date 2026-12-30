import {electricGroups} from './studies.js';
import {keyboard} from './clavier.js';

// Une seule organisation pour les montages : le bouton garde son identifiant,
// seul son emplacement change. Un groupe vide ne laisse ni titre ni menu.
const calculations=electricGroups.filter(([name])=>['Analyse','Instruments','Électronique'].includes(name));
export const barGroups=[
  ['Sélection',[['','RectangleSelect LassoSelect Pan'],['Étendre','Connected Focus']]],
  ['Insérer',[['Tracés','Ray Axis Beam Diffraction Junction MechanicalGuide'],['Annotations','Annotations Sense']]],
  ['Modifier',[
    ['Objet','OpticDuplicate Rotate Angle Detach Contents ComponentSheet Wiring PendulumAngle OpticalProperties'],
    ['Aspect et liaisons','ScientificStyle ElectricStyle NumberNodes OpticConnection MechanicalConnection'],
    ['Organisation','Groups Layers Snap MechanicalGrid OpticGrid']
  ]],
  ['Calculer',[['Résultats','SolveCircuit Readings OpticConstruction ForceBalance'],...calculations]],
  ['Exporter',[['','Appearance Export Tikz']]]
];
// Les gestes principaux restent directement sur la barre.
const direct={optics:['Ray']};

export function mountToolbar(byId) {
  const bar=byId('mountToolsBar'),[left,right]=bar.children;
  if(!document.createElement('div').showPopover) return ()=>{};
  bar.classList.add('one-line');
  const home=new Map();
  const menus=barGroups.map(([name,groups],index)=>{
    const toggle=document.createElement('button'),menu=document.createElement('div');
    toggle.type='button';toggle.id='mountMenu'+name.normalize('NFD').replace(/[^A-Za-z]/g,'');
    toggle.className='bar-menu';toggle.textContent=(index?name:'')+' ▾';
    toggle.setAttribute('aria-label',index?name:'Autres sélections');
    menu.id='mountBarMenu'+index;menu.className='electric-menu';menu.popover='auto';
    toggle.popoverTargetElement=menu;
    menu.addEventListener('beforetoggle',e=>{
      if(e.newState!=='open') return;
      const rect=toggle.getBoundingClientRect();
      menu.style.left=Math.max(4,Math.min(rect.left,innerWidth-258))+'px';
      menu.style.top=Math.min(rect.bottom+4,innerHeight*.45)+'px';
      menu.style.maxHeight=Math.max(160,innerHeight-Math.min(rect.bottom+4,innerHeight*.45)-8)+'px';
    });
    menu.addEventListener('click',e=>{if(e.target.closest('button')) menu.hidePopover();},true);
    // Le navigateur ferme lui-même ce menu sur Échap.
    if(menu.showPopover) keyboard.window({project:true,open:()=>menu.matches(':popover-open')});
    toggle.addEventListener('keydown',e=>{
      if(e.key!=='ArrowDown') return;
      e.preventDefault();if(!menu.matches(':popover-open')) menu.showPopover();
      menu.querySelector('button:not([hidden],:disabled)')?.focus();
    });
    menu.addEventListener('keydown',e=>{
      const step={ArrowDown:1,ArrowUp:-1}[e.key];
      if(!step||e.target.tagName!=='BUTTON') return;
      const rows=[...menu.querySelectorAll('button')].filter(b=>!b.hidden&&!b.disabled);
      e.preventDefault();rows[(rows.indexOf(e.target)+step+rows.length)%rows.length]?.focus();
    });
    const sections=groups.map(([title,ids])=>{
      const section=document.createElement('div');section.className='bar-section';
      if(title) {const head=document.createElement('small');head.textContent=title;section.append(head);}
      const items=ids.split(' ').map(id=>byId('mount'+id));
      section.append(...items);
      for(const item of items) home.set(item,section);
      return {section,items};
    });
    menu.append(...sections.map(s=>s.section));bar.append(menu);
    if(!index) byId('mountSelect').after(toggle);
    else if(name==='Exporter') right.append(toggle);
    else left.insertBefore(toggle,byId('mountDelete'));
    return {toggle,menu,sections,modes:index<2};
  });
  return subject=>{
    const shown=(direct[subject]??[]).map(id=>byId('mount'+id));
    for(const [item,section] of home) {
      if(shown.includes(item)) {
        if(item.parentElement!==left) byId('mountConnect').after(item);
      } else if(item.parentElement!==section) section.prepend(item);
    }
    for(const {toggle,menu,sections,modes} of menus) {
      let filled=false,active=false;
      for(const {section,items} of sections) {
        const visible=items.filter(item=>!item.hidden&&item.parentElement===section);
        section.hidden=!visible.length;filled||=!!visible.length;
        active||=modes&&visible.some(item=>item.getAttribute('aria-pressed')==='true');
      }
      toggle.hidden=!filled;toggle.dataset.active=String(active);
      if(!filled&&menu.matches(':popover-open')) menu.hidePopover();
    }
  };
}
