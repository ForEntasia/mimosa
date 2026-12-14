"""Contrôle hors ligne de la palette avec Firefox ESR et Pillow."""
from pathlib import Path
import sys
import firefox46

scenario=r"""
<script>
(() => {
  const marker=document.createElement('output');
  marker.style.cssText='position:fixed;top:0;left:0;z-index:2147483647;padding:8px;background:#a00;color:white';
  document.body.append(marker);
  const el=id=>document.getElementById(id);
  const check=(ok,name)=>{if(!ok) throw Error(name);};
  try {
    if(DARK_MODE) el('theme').click();
    el('chemMountMode').click();
    if(el('symbolPanel').hidden) el('toggleSymbols').click();
    const search=el('mountSearch'),family=el('mountFamily'),canvas=el('mountStage');
    const choices=()=>[...el('mountSymbols').querySelectorAll('[data-mount-choice]')];
    const keys=()=>choices().map(b=>b.dataset.mountChoice).join('|');
    const key=(target,key)=>target.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
    const filter=v=>{search.value=v;search.dispatchEvent(new Event('input'));};
    const category=v=>{family.value=v;family.dispatchEvent(new Event('change'));};
    const read=()=>{
      window.dispatchEvent(new Event('pagehide'));
      const project=JSON.parse(localStorage.getItem('mimosa-project-v3'));
      return project.pages.find(p=>p.id===project.active).document.items.find(i=>i.style==='physics')?.mount.nodes??[];
    };
    category('Verrerie et contenants');
    const original=keys();
    filter('zzzzucune');check(!choices().length,'Résultat vide');
    el('mountSymbols').querySelector('button').click();
    check(original===keys()&&original.length,'Catégorie perdue');
    category('all');
    filter('beaker');const expected=keys();
    filter('bécher');check(expected===keys(),'Accents');
    filter('becher');check(expected===keys()&&choices()[0]?.dataset.mountChoice==='chemBeaker','Clé');
    const card=choices()[0].parentElement;
    check(card.querySelector('details').textContent.includes('Bioicons'),'Provenance');
    card.querySelector('[data-mount-favorite]').click();
    category('Favoris');check(keys()==='chemBeaker','Favoris');
    category('all');search.focus();key(search,'ArrowDown');
    check(document.activeElement===choices()[0],'Focus');
    key(document.activeElement,'ArrowDown');check(document.activeElement===choices()[1],'Flèche bas');
    key(document.activeElement,'ArrowUp');check(document.activeElement===choices()[0],'Flèche haut');
    key(document.activeElement,'Enter');
    const first=read()[0];
    check(first?.key==='chemBeaker','Entrée');
    const undo=()=>canvas.dispatchEvent(new KeyboardEvent('keydown',{key:'z',ctrlKey:true,bubbles:true,cancelable:true}));
    undo();check(read().length===0,'Annulation');
    const center=()=>{const b=canvas.getBoundingClientRect();return {clientX:b.left+b.width/2,clientY:b.top+b.height/2};};
    choices()[0].click();
    canvas.dispatchEvent(new PointerEvent('pointerdown',{button:0,bubbles:true,...center()}));
    const same=n=>n?.key===first.key&&n.x===first.x&&n.y===first.y&&n.turn===first.turn;
    check(same(read()[0]),'Position par clic');
    undo();
    const dataTransfer=new DataTransfer();
    choices()[0].dispatchEvent(new DragEvent('dragstart',{dataTransfer,bubbles:true}));
    canvas.dispatchEvent(new DragEvent('drop',{dataTransfer,bubbles:true,cancelable:true,...center()}));
    check(same(read()[0]),'Position par dépôt');
    category('Récents');check(keys()==='chemBeaker','Récents');
    category('all');filter('beaker');
    check(document.documentElement.scrollWidth<=innerWidth+1,'Débordement');
    marker.style.cssText='position:fixed;top:0;left:0;z-index:2147483647;width:6px;height:6px;background:#12cf83';
  }catch(e){marker.textContent=e.message;}
})();
</script>
"""

if __name__=='__main__':
    folder=Path(sys.argv[2]).resolve()
    folder.mkdir(parents=True,exist_ok=True)
    firefox46.scenario=scenario
    for width,height in [(1366,768),(600,520),(390,700),(1024,768),(1920,1080)]:
        for dark in ((False,True) if width in (1366,600) else (False,)):
            firefox46.capture(Path(sys.argv[1]),folder,width,height,dark)
