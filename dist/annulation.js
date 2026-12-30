import {keyboard} from './clavier.js';
import {step} from './parcours.js';

// Annuler et Rétablir disent ce qu’ils vont faire. Un appui long, un clic droit ou la flèche du bas ouvre la liste.
export function createUndoList({pairs,rows,name,run}) {
  const panel=document.createElement('div');
  panel.id='undoList';panel.className='screen-pop';panel.hidden=true;document.body.append(panel);
  let opener=null,quiet=false;
  function close(back=false) {if(panel.hidden) return;panel.hidden=true;opener?.setAttribute('aria-expanded','false');if(back) opener?.focus();opener=null;}
  function title(button,redo) {
    const verb=redo?'Rétablir':'Annuler',text=name(redo);
    button.title=verb+(text?' : '+text:'')+(redo?' (Ctrl+Maj+Z)':' (Ctrl+Z)');
  }
  function open(button,redo) {
    const list=rows(redo);
    if(!list.length) return;
    opener=button;
    const head=document.createElement('b');head.textContent=redo?'Rétablir jusqu’à…':'Annuler jusqu’à…';
    panel.replaceChildren(head,...list.map((text,i)=>{
      const row=document.createElement('button');row.type='button';row.textContent=text;
      const mark=()=>[...panel.querySelectorAll('button')].forEach((node,j)=>node.classList.toggle('within',j<=i));
      row.onpointerenter=mark;row.onfocus=mark;
      row.onclick=()=>{close(true);run(redo,i+1);};
      return row;
    }));
    panel.hidden=false;button.setAttribute('aria-expanded','true');
    const box=button.getBoundingClientRect();
    panel.style.top=Math.round(box.bottom+4)+'px';panel.style.left=Math.round(Math.max(6,Math.min(box.left,innerWidth-panel.offsetWidth-6)))+'px';
    panel.querySelector('button').focus();
  }
  panel.onkeydown=e=>{const next=step(e,[...panel.querySelectorAll('button')],e.target);if(next) {e.preventDefault();e.stopPropagation();next.focus();}};
  for(const [button,redo] of pairs) {
    if(!button) continue;
    let timer=0;
    const long=()=>{quiet=true;open(button,redo);};
    button.addEventListener('pointerenter',()=>title(button,redo));
    button.addEventListener('focus',()=>title(button,redo));
    button.addEventListener('pointerdown',e=>{quiet=false;if(e.button===0) timer=setTimeout(long,450);});
    for(const type of ['pointerup','pointerleave','pointercancel']) button.addEventListener(type,()=>clearTimeout(timer));
    // Le clic qui termine un appui long ne doit pas annuler en plus.
    button.addEventListener('click',e=>{if(quiet) {quiet=false;e.preventDefault();e.stopImmediatePropagation();} else setTimeout(()=>title(button,redo));},true);
    button.addEventListener('contextmenu',e=>{e.preventDefault();clearTimeout(timer);if(panel.hidden) open(button,redo);quiet=false;});
    button.addEventListener('keydown',e=>{if(e.key==='ArrowDown') {e.preventDefault();e.stopPropagation();open(button,redo);}});
  }
  document.addEventListener('pointerdown',e=>{if(!panel.contains(e.target)&&e.target!==opener&&!opener?.contains(e.target)) close();},true);
  window.addEventListener('blur',()=>{if(document.activeElement?.tagName==='IFRAME') close();});
  keyboard.window({project:true,open:()=>panel.hidden===false,close:()=>close(true)});
}
