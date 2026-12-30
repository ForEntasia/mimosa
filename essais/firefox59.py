"""Run Firefox ESR twice on the same temporary offline document and profile."""
from pathlib import Path
import subprocess,sys,tempfile,os
from PIL import Image

probe=r"""
try {
  function check(ok,msg){if(!ok) throw Error(msg)}
  const read=()=>JSON.stringify([doc.atoms,doc.bonds]);
  const pane=$('dialogBody');
  const click=text=>[...pane.querySelectorAll('button')].find(b=>b.textContent===text).click();
  if(STEP===2){
    check(read()===localStorage.getItem('test59'),'reload');
    check(doc.atoms.length===11,'inserted chair');
    workbench.chair();
    check(pane.textContent.includes('axial · haut'),'reset');
  } else {
    replace(fromSmiles('CCCC'));
    const original=read();
    workbench.newman();
    const images=()=>[...pane.querySelectorAll('svg')].map(e=>e.outerHTML);
    const first=images();
    check(first.length===2&&$('newmanAngle').value==='180','anti');
    click('Gauche +60°');
    check(images().every((v,i)=>v!==first[i]),'views');
    for(const preset of ['Anti 180°','Gauche +60°','Gauche −60°','Éclipsée 0°']){
      click(preset);
      for(const c of pane.querySelectorAll('.spatial-board circle')){
        const x=Number(c.getAttribute('cx')),y=Number(c.getAttribute('cy'));
        check(x>=13&&x<=337&&y>=13&&y<=247,'clipped atom');
      }
    }
    $('newmanReverse').click();
    check(pane.textContent.includes('Avant C·3 → arrière C·2'),'reverse');
    check(original===read(),'unchanged');
    $('dialog').close();
    workbench.chair();
    const initial=images()[0];
    $('chairFlip').click();
    check(pane.textContent.includes('équatorial · haut')&&images()[0]!==initial,'flip');
    $('chairFlip').click();check(images()[0]===initial,'double flip');
    click('Insérer le modèle');
    check(doc.atoms.length===11,'insert');
    const changed=read();
    undo();check(read()===original,'undo');
    undo(true);check(read()===changed,'redo');
    check(autosave(),'save');
    const expected=validateDoc(doc);
    localStorage.setItem('test59',JSON.stringify([expected.atoms,expected.bonds]));
    workbench.newman();click('Gauche +60°');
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
