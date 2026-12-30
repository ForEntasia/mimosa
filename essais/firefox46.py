"""Recette sans serveur avec Firefox ESR et Pillow. Le HTML publié reste intact."""
from pathlib import Path
import os
import subprocess
import sys
import tempfile
from PIL import Image

scenario = r"""
<script>
(() => {
  const button = document.createElement('output');
  button.style.cssText='position:fixed;top:0;left:0;z-index:2147483647;padding:8px;background:#a00;color:white';
  document.body.append(button);
  const el=id=>document.getElementById(id);
  const check=(ok,name)=>{if(!ok) throw Error(name);};
  try {
    const key=(target,key,extra={})=>target.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true,...extra}));
    const read=()=>{
      window.dispatchEvent(new Event('pagehide'));
      const project=JSON.parse(localStorage.getItem('mimosa-project-v3'));
      return project.pages.find(p=>p.id===project.active).document.items.find(i=>i.style==='physics').mount.nodes;
    };
    if(DARK_MODE) el('theme').click();
    el('addPage').click();
    el('mountMode').click();
    el('mountElectrical').click();
    const stage=el('mountStage');
    for(const [x,v] of [[.32,'1 kΩ'],[.68,'4,7 kΩ']]) {
      document.querySelector('#mountSymbols [data-mount-choice="resistor"]').click();
      const box=stage.getBoundingClientRect();
      stage.dispatchEvent(new PointerEvent('pointerdown',{button:0,bubbles:true,
        clientX:box.left+x*box.width,clientY:box.top+box.height*.52}));
      check(!el('mountValue').disabled,'Valeur inaccessible');
      el('mountValue').value=v;el('mountValue').dispatchEvent(new Event('change'));
    }
    el('mountSelect').click();
    stage.focus();key(stage,'a',{ctrlKey:true});
    const panel=el('mountGroupInspector');
    const field=k=>panel.querySelector('[data-field='+k+']');
    const type=(k,v)=>{
      const f=field(k);f.focus();f.value=v;f.dispatchEvent(new Event('input',{bubbles:true}));return f;
    };
    check(field('value')?.placeholder==='valeurs multiples','Valeurs mixtes absentes');
    const before=JSON.stringify(read());
    const invalid=type('scale','0');
    check(invalid.getAttribute('aria-invalid')==='true','Échelle nulle');
    invalid.blur();
    const color=type('color','#168b62');
    check(JSON.stringify(read())===before,'Aperçu enregistré');
    key(color,'Escape');
    check(JSON.stringify(read())===before,'Annulation');
    key(type('color','#168b62'),'Enter');
    const nodes=read();
    check(nodes.length===2&&nodes.every(n=>n.paint.color==='#168b62'),'Couleur');
    check(nodes.map(n=>n.value).join('|')==='1 kΩ|4,7 kΩ','Valeurs modifiées');
    key(stage,'z',{ctrlKey:true});check(JSON.stringify(read())===before,'Annuler');
    key(stage,'y',{ctrlKey:true});check(JSON.stringify(read())===JSON.stringify(nodes),'Rétablir');
    const value=field('value');
    check(value.getBoundingClientRect().width>0,'Champ masqué');
    const bottom=panel.closest('.mount-bottom');
    for(const input of panel.querySelectorAll('input')) {
      const fieldBox=input.getBoundingClientRect(), viewport=bottom.getBoundingClientRect();
      check(fieldBox.top>=viewport.top&&fieldBox.bottom<=viewport.bottom,'Champ coupé : '+input.dataset.field);
    }
    value.focus();
    const box=value.getBoundingClientRect(), frame=bottom.getBoundingClientRect();
    check(box.left>=frame.left&&box.right<=frame.right,'Valeur inaccessible au focus');
    check(document.documentElement.scrollWidth<=innerWidth+1,'Débordement horizontal');
    button.style.cssText='position:fixed;top:0;left:0;z-index:2147483647;width:6px;height:6px;background:#12cf83';
  } catch(e) {button.textContent=e.message;}
})();
</script>
"""

def capture(source, folder, width, height, dark):
    target=folder/f"firefox-{width}-{'dark' if dark else 'light'}.png"
    target.unlink(missing_ok=True)
    with tempfile.TemporaryDirectory() as work:
        page=Path(work)/'test.html'
        profile=Path(work)/'profile'
        profile.mkdir()
        html=source.read_text(encoding='utf-8')
        assert html.count('</body>')==1
        page.write_text(html.replace('</body>',scenario.replace('DARK_MODE',str(dark).lower())+'</body>'),encoding='utf-8')
        result=subprocess.run([os.environ.get('FIREFOX','firefox-esr'),'--headless','--no-remote',
            '--profile',str(profile),'--window-size',f'{width},{height}','--screenshot',str(target),page.as_uri()],
            timeout=40,capture_output=True)
        if result.returncode:
            raise RuntimeError(result.stderr.decode(errors='replace')[-600:])
    with Image.open(target) as shot:
        assert shot.size==(width,height)
        assert shot.convert('RGB').getpixel((2,2))==(18,207,131),target
    print(target,'OK',flush=True)

if __name__=='__main__':
    folder=Path(sys.argv[2]).resolve()
    folder.mkdir(parents=True,exist_ok=True)
    for width,height in [(1366,768),(600,520),(390,700),(1024,768),(1920,1080)]:
        for dark in ((False,True) if width in (1366,600) else (False,)):
            capture(Path(sys.argv[1]),folder,width,height,dark)
