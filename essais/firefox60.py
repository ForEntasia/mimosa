"""Run Firefox ESR twice on the same temporary offline document and profile."""
from pathlib import Path
import subprocess,sys,tempfile,os
from PIL import Image

probe=r"""
try {
  function check(ok,msg){if(!ok) throw Error(msg)}
  const read=()=>JSON.stringify([doc.atoms,doc.bonds,doc.items]);
  const checkInserted=()=>{
    check(doc.atoms.length===12&&new Set(doc.atoms.map(a=>a.id)).size===12,'atoms');
    check(doc.items.filter(i=>i.style==='resonance').length===1,'separator');
    const arrows=doc.items.filter(i=>i.style==='curved');
    check(arrows.length===2&&arrows.every(i=>i.startRef&&i.endRef),'anchors');
    check(doc.atoms.filter(a=>a.map===7).length===3,'maps');
  };
  if(STEP===2){
    checkInserted();
    check(read()===localStorage.getItem('test60'),'reload');
  } else {
    const d=fromSmiles('CC(=O)[O-]');
    d.atoms[2].map=7;d.atoms[3].map=8;
    replace(d);
    const original=read();
    function compare(){
      $('allResonance').click();
      const menu=$('analysisChoice');
      check(menu.options.length===4,'choices '+menu.options.length+' atoms '+doc.atoms.length);
      for(const value of ['3','2']){
        menu.value=value;menu.onchange();
        const views=$('analysisGallery').querySelectorAll('svg');
        check(views.length===2,'pair');
        for(const v of views) check(v.querySelectorAll('[data-kind="atom"]').length===4,'one per site');
        check($('resonanceChanges').textContent.includes('O·7')&&$('resonanceChanges').textContent.includes('O·8'),'changes');
      }
    }
    compare();check(read()===original,'unchanged');
    $('confirm').click();checkInserted();
    const changed=read();
    undo();check(read()===original,'undo');undo(true);check(read()===changed,'redo');
    check(autosave(),'save');
    const expected=validateDoc(doc);
    localStorage.setItem('test60',JSON.stringify([expected.atoms,expected.bonds,expected.items]));
    select(new Set(doc.atoms.slice(0,4).map(a=>a.id)));compare();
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
