"""Run Firefox ESR twice on the same temporary offline document and profile."""
from pathlib import Path
import subprocess,sys,tempfile,os
from PIL import Image

probe=r"""
try {
  function check(ok,msg){if(!ok) throw Error(msg)}
  if(STEP===2){
    check(JSON.stringify(validateDoc(doc))===localStorage.getItem('saved621'),'reload');
    check(doc.items.filter(i=>i.style==='resonance').length===2,'links');
    replace(fromSmiles('[O-]C=CC=O'));$('simpleResonance').click();
  } else {
    replace(fromSmiles('[O-]C=CC=O'));
    $('allResonance').click();
    check($('dialogBody').textContent.includes('7 formes'),'full');
    $('switchResonance').click();
    check($('dialogBody').textContent.includes('3 formes retenues sur 7'),'simplified');
    $('switchResonance').click();
    check($('dialogBody').textContent.includes('7 formes'),'restore full');
    $('dialog').close();
    $('simpleResonance').click();
    $('insertAllAnalysis').click();
    check(doc.atoms.length===20,'insert selected only');
    check(doc.items.filter(i=>i.style==='resonance').length===2,'links');
    undo();check(doc.atoms.length===5,'undo');undo(true);
    check(autosave(),'save');
    localStorage.setItem('saved621',JSON.stringify(validateDoc(doc)));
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
        (profile/"user.js").write_text('user_pref("geo.enabled", false);\nuser_pref("browser.region.network.url", "");\nuser_pref("geo.provider.network.url", "");\n')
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
