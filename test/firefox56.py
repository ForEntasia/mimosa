"""Run Firefox ESR twice on the same temporary offline document and profile."""
from pathlib import Path
import subprocess,sys,tempfile,os
from PIL import Image

probe=r"""
try {
  function check(ok,msg){if(!ok) throw Error(msg)}
  const read=()=>JSON.stringify([doc.atoms,doc.bonds]);
  if(STEP===2){
    check(preferences.representation==='developed','mode');
    check(read()===localStorage.getItem('test56'),'reload');
    render();
    check($('scene').querySelectorAll('[data-view-h]').length===5,'H after restart');
  } else {
    for(const [smiles,count] of [['CCO',6],['[2H]OCC',5]]){
      replace(fromSmiles(smiles));
      const initial=read();
      for(const mode of ['developed','semi','topological','developed']){
        representation(mode);render();
        check(read()===initial,'model');
        const n=mode==='developed'?count:0;
        check($('scene').querySelectorAll('[data-view-h]').length===n,'count');
        check((imageSvg(doc,false,paintOpts()).svg.match(/data-view-h/g)||[]).length===n,'svg');
      }
      commit(()=>{doc.atoms[1].displayLabel='Xx'});
      const alias=read();
      undo();check(read()===initial,'undo');
      undo(true);check(read()===alias,'redo');
      undo();
    }
    check(autosave(),'save');
    const expected=validateDoc(doc);
    localStorage.setItem('test56',JSON.stringify([expected.atoms,expected.bonds]));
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
