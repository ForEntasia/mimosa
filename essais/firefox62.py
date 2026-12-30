"""Run Firefox ESR twice on the same temporary offline document and profile."""
from pathlib import Path
import subprocess,sys,tempfile,os
from PIL import Image

probe=r"""
try {
  function check(ok,msg){if(!ok) throw Error(msg)}
  const read=()=>JSON.stringify([doc.atoms,doc.bonds,doc.items,doc.mechanism]);
  function arrows(x,y){
    const c=doc.atoms.find(a=>a.el==='C'),donor=doc.atoms.find(a=>a.el===x),leaver=doc.atoms.find(a=>a.el===y);
    const edge=doc.bonds.find(b=>b.a===leaver.id||b.b===leaver.id);
    const add=(startRef,endRef,curve)=>doc.items.push(item('arrow',0,0,{style:'curved',x2:1,y2:1,startRef,endRef,curve}));
    commit(()=>{
      add({kind:'pair',id:donor.id,index:0},{kind:'atom',id:c.id},.46);
      add({kind:'bond',id:edge.id},{kind:'atom',id:leaver.id},-.9);
    });
  }
  if(STEP===2){
    check(read()===localStorage.getItem('test62'),'reload');
    check(doc.items.filter(i=>i.style==='resonance').length===6,'chain reload');
    check(doc.mechanism.steps[1].stale,'stale');
    check(doc.items.some(i=>i.style==='forward'),'organic persists');
    replace(fromSmiles('[O-]C=CC=O'));allResonanceDialog();
  } else {
    replace(fromSmiles('[O-]C=CC=O'));
    const original=read();
    allResonanceDialog();$('insertAllAnalysis').click();
    check(doc.items.filter(i=>i.style==='resonance').length===6,'chain');
    const chain=read();undo();check(read()===original,'undo chain');undo(true);check(read()===chain,'redo chain');
    check(autosave(),'chain save');
    localStorage.setItem('chain62',JSON.stringify(validateDoc(doc)));
    replace(fromSmiles('CCCBr'));organicDialog();
    const medium=$('org-medium');
    for(const [m,h] of [['Aprotique polaire','précipitation'],['Basique à chaud','encombrée']]){
      medium.value=m;medium.onchange();check($('orgDetails').textContent.includes(h),'filter '+m);
    }
    $('dialog').close();
    const d=fromSmiles('[Cl-].CBr.[Na+]');
    d.atoms.forEach((a,i)=>{a.x=[0,80,122,205][i];a.y=0;a.map=i+1;});
    replace(d);
    arrows('Cl','Br');
    const before=read();
    commit(()=>{doc.atoms[0].y=30;});
    check(doc.items[0].y===30,'anchor');
    undo();check(read()===before,'undo movement');undo(true);
    sequenceDialog();
    check($('stepBalance').textContent.includes('Bilan complet'),'balance');
    $('stepMedium').value='Eau';$('stepNote').value='Substitution modèle';
    $('confirm').click();
    check(doc.mechanism.steps.length===1,'first');
    arrows('Br','Cl');sequenceDialog();$('confirm').click();
    check(doc.mechanism.steps.length===2,'second');
    sequenceDialog();$('stepHistory').querySelector('button').click();
    check(doc.items.length===2,'source');
    sequenceDialog();check($('stepMedium').value==='Eau','medium');
    $('stepNote').value='Correction';$('confirm').click();
    check(doc.mechanism.steps[1].stale,'review');
    undo();check(!doc.mechanism.steps[1].stale,'undo');undo(true);
    const corrected=read(),history=JSON.stringify(doc.mechanism);
    organicDialog();check($('confirm').hidden,'unknown');
    $('orgExact').click();$('confirm').click();
    check(doc.items.some(i=>i.style==='forward'),'insert');
    check(JSON.stringify(doc.mechanism)===history,'preserve');
    undo();check(read()===corrected,'undo copy');undo(true);
    insertDiagram(validateDoc(JSON.parse(localStorage.getItem('chain62'))));
    check(autosave(),'save');
    const expected=validateDoc(doc);
    localStorage.setItem('test62',JSON.stringify([expected.atoms,expected.bonds,expected.items,expected.mechanism]));
    organicDialog();$('orgExact').click();
  }
  const done=document.createElement('div');
  done.style.cssText='position:fixed;inset:0 auto auto 0;width:20px;height:20px;z-index:2147483647;background:#12cf83';
  ($('dialog').open?$('dialog'):document.body).append(done);
} catch(error){document.body.textContent=String(error)+' '+error.stack;}
"""

def run(source,folder,w,h):
    with tempfile.TemporaryDirectory() as tmp:
        profile=Path(tmp)/'profile'
        profile.mkdir()
        page=Path(tmp)/'test.html'
        code=source.read_text()
        assert code.count('return {};\n})();')==1

        for step in (1,2):
            page.write_text(code.replace('return {};\n})();',probe.replace('STEP',str(step))+'return {};\n})();'))
            target=folder/f'view-{w}-{step}.png'
            target.unlink(missing_ok=True)
            subprocess.run([os.environ.get('FIREFOX','firefox-esr'),'--headless','--no-remote','--profile',str(profile),
                '--window-size',f'{w},{h}','--screenshot',str(target),page.as_uri()],check=True,timeout=45)
            with Image.open(target) as shot:
                assert shot.convert('RGB').getpixel((2,2))==(18,207,131),target
            print(w,step,'OK')

if __name__=='__main__':
    folder=Path(sys.argv[2]).resolve()
    folder.mkdir(parents=True,exist_ok=True)
    for w,h in [(1366,768),(390,700)]:
        run(Path(sys.argv[1]),folder,w,h)
