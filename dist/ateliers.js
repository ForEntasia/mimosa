import {icon} from './icons.js';
import {keyboard} from './clavier.js';

const key='mimosa-disciplines-v1';

export function createAteliers({byId:$,go,current}) {
  const wide=window.matchMedia?.('(min-width:700px)');
  if(!wide) return {update(){},wide:false};
  const pick=$('atelierPick'),panel=$('ateliers'),shelf=$('atelierPins');
  const buttons=[...$('chemistryModules').children,...$('mountScope').children],ids=buttons.map(b=>b.id);
  let pinned=[],saved={};
  try {
    saved=JSON.parse(localStorage.getItem(key))??{};
    pinned=(saved.pinned??[]).filter(id=>ids.includes(id)).slice(0,3);
  } catch {}
  const stars=buttons.map(button=>{
    const star=document.createElement('button');
    star.type='button';star.className='atelier-star';star.innerHTML=icon('star');
    star.onclick=()=>{
      pinned=pinned.includes(button.id)?pinned.filter(id=>id!==button.id):[...pinned,button.id].slice(-3);
      try {localStorage.setItem(key,JSON.stringify({...saved,pinned}));} catch {}
      update();
    };
    button.after(star);
    return star;
  });
  const open=()=>panel.classList.contains('open');
  function close(focus=false) {
    panel.classList.remove('open');pick.setAttribute('aria-expanded','false');
    if(focus) pick.focus();
  }
  pick.onclick=()=>{
    if(open()) {close();return;}
    const box=pick.getBoundingClientRect();
    panel.style.left=Math.round(box.left)+'px';panel.style.top=Math.round(box.bottom+2)+'px';
    panel.classList.add('open');pick.setAttribute('aria-expanded','true');
    (buttons.find(b=>b.getAttribute('aria-pressed')==='true')??buttons[0]).focus();
  };
  panel.addEventListener('click',e=>{
    const button=e.target.closest?.('button');
    if(!wide.matches||!button||button.classList.contains('atelier-star')) return;
    if(ids.includes(button.id)&&go(button.id)) e.stopImmediatePropagation();
    close();
  },true);
  panel.addEventListener('keydown',e=>{
    const move={ArrowDown:1,ArrowUp:-1}[e.key];
    if(!move||!open()) return;
    const rows=buttons.filter(b=>b.offsetParent),at=rows.indexOf(document.activeElement);
    e.preventDefault();e.stopPropagation();rows[(at+move+rows.length)%rows.length].focus();
  });
  keyboard.window({project:true,open,close() {close(true);}});
  document.addEventListener('pointerdown',e=>{if(open()&&!e.target.closest?.('#ateliers,#atelierPick')) close();},true);
  document.addEventListener('focusin',e=>{if(open()&&!e.target.closest?.('#ateliers,#atelierPick')) close();});
  window.addEventListener('resize',()=>close());
  window.addEventListener('blur',()=>{if(document.activeElement?.tagName==='IFRAME') close();});
  function update() {
    const [family,name]=current();
    const text=document.createElement('span');text.textContent=family+' › '+name;
    pick.replaceChildren(text);pick.insertAdjacentHTML('beforeend',icon('chevron'));
    pick.setAttribute('aria-label','Atelier : '+family+', '+name);
    buttons.forEach((button,i)=>{
      const marked=pinned.includes(button.id),label=(marked?'Retirer des favoris : ':'Garder à portée : ')+button.textContent;
      stars[i].setAttribute('aria-pressed',String(marked));stars[i].setAttribute('aria-label',label);stars[i].title=label;
    });
    shelf.replaceChildren(...pinned.map(id=>{
      const source=buttons[ids.indexOf(id)],button=document.createElement('button');
      button.type='button';button.textContent=source.textContent;
      button.setAttribute('aria-pressed',source.getAttribute('aria-pressed'));button.onclick=()=>{if(!go(id)) source.click();};
      return button;
    }));
  }
  return {update,get wide() {return wide.matches;}};
}
