"""Run Firefox ESR twice on the same temporary offline document and profile."""
from pathlib import Path
import subprocess,sys,tempfile,os
from PIL import Image

probe=r"""
try {
  function check(ok,msg){if(!ok) throw Error(msg)}
  const read=()=>JSON.stringify([doc.atoms,doc.bonds]);
  const count=kind=>$('scene').querySelectorAll('[data-electrons="'+kind+'"]').length;
  if(STEP===2){
    render();
    check(read()===localStorage.getItem('test57'),'reload');
    check(count('pair')===3&&doc.atoms[0].lonePairs===3,'manual persisted');
    commit(()=>{doc.atoms[0].lonePairs=null;});
    render();check(count('pair')===2,'reset');
  } else {
    for(const [smiles,n] of [['[NH4+]',0],['[Cl-]',4],['CC(=O)[O-]',5],['O',2]]){
      replace(fromSmiles(smiles));
      const initial=read();
      for(const mode of ['lewis','developed']){
        representation(mode);render();
        check(read()===initial,'model');
        check(count('pair')===n,smiles+' pairs');
        check(count('radical')===0,smiles+' radicals');
      }
    }
    commit(()=>{doc.atoms[0].radical=1;});
    render();check(count('radical')===1&&count('pair')===2,'radical');
    undo();

    for(let i=0;i<7;i++) commit(()=>cycleLonePairs(doc.atoms[0]));
    check(doc.atoms[0].lonePairs==null,'automatic');
    const reset=read();
    commit(()=>cycleLonePairs(doc.atoms[0]));
    const edited=read();
    undo();check(read()===reset,'undo');
    undo(true);check(read()===edited,'redo');
    check(doc.atoms.length===1&&doc.bonds.length===0,'no new atoms');
    check(autosave(),'save');
    const expected=validateDoc(doc);
    localStorage.setItem('test57',JSON.stringify([expected.atoms,expected.bonds]));
  }
  const done=document.createElement('div');
  done.style.cssText='position:fixed;inset:0 auto auto 0;width:20px;height:20px;z-index:2147483647;background:#12cf83';
  document.body.append(done);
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
