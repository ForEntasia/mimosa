"""Run Firefox ESR twice on the same temporary offline document and profile."""
from pathlib import Path
import subprocess,sys,tempfile,os
from PIL import Image

probe=r"""
try {
  function check(ok,msg){if(!ok) throw Error(msg)}
  const read=()=>JSON.stringify([doc.atoms,doc.bonds]);
  const descriptor=()=>analyzeStereo(doc).reports[0].projection?.descriptor;
  const report=()=>$('stereoReportBody');
  if(STEP===2){
    check(descriptor()==='S','reload S');
    check(read()===localStorage.getItem('test58'),'reload');
    stereoReportDialog();
    check(report().textContent.includes('antihoraire'),'direction');
  } else {
    replace(fromSmiles('FCCC[C@H](O)CCCCl'));
    const original=read();
    stereoReportDialog();
    const path=report().querySelector('.cip-path');
    check(path&&path.querySelectorAll('tr').length===5,'paths');
    path.open=true;
    const buttons=[...report().querySelectorAll('button')];
    const turn=buttons.find(b=>b.textContent.includes('30°'));
    const picture=()=>report().querySelector('.stereo-projection-card svg').outerHTML;
    const first=picture();
    turn.click();check(first!==picture(),'rotate');
    for(let i=1;i<12;i++) turn.click();
    check(first===picture()&&read()===original,'rotation invariant');
    buttons.find(b=>b.textContent.includes('Montrer')).click();
    check(picture().includes('arrière'),'rank 4');
    $('dialog').close();
    for(const [s,label] of [['C/C=C/C','E'],['C/C=C\\C','Z']]){
      replace(fromSmiles(s));check(descriptor()===label,'alkene '+label);
      stereoReportDialog();check(report().textContent.includes('groupes prioritaires'),'priority');
      $('dialog').close();
    }
    replace(fromSmiles('C[C@H](O)F'));
    check(descriptor()==='R','base');
    commit(()=>{const b=doc.bonds.find(b=>b.stereo);b.stereo=b.stereo==='up'?'down':'up';});
    check(descriptor()==='S','invert');
    undo();check(descriptor()==='R','undo');
    undo(true);check(descriptor()==='S','redo');
    check(autosave(),'save');
    const expected=validateDoc(doc);
    localStorage.setItem('test58',JSON.stringify([expected.atoms,expected.bonds]));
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
