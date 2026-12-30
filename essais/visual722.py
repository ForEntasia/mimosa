"""Contrôle visuel local de l'autonome, avec des profils temporaires."""
from pathlib import Path
import tempfile, subprocess, shutil, sys

root=Path(__file__).resolve().parents[1]
output=Path(sys.argv[1] if len(sys.argv)>1 else 'captures722').resolve()
output.mkdir(parents=True,exist_ok=True)
page=(root/'mimosa-v72.2.html').read_text()
marker="$('chemMountMode').onclick=()=>openMountMode('chemistry');"
assert page.count(marker)==1
scenario="""
const fixture=modules.formats.fromSmiles('CCC');
fixture.atoms[1].showCarbon=true;
const host=fixture.atoms[2];
modules.fragments.graftAbbreviation(fixture,host,{x:host.x+65,y:host.y},modules.fragments.abbreviationByKey.get('MgBr⁻'));
const ends=fixture.atoms.slice(-2);
modules.model.foldAbbreviation(fixture,new Set(ends.map(a=>a.id)),'MgBr⁻',ends[0].id);
replace(fixture);
const printTest=document.createElement('aside');
printTest.style.cssText='position:fixed;left:8px;bottom:40px;background:white;z-index:10000;color:black';
printTest.innerHTML='SVG monochrome<br>'+modules.render.imageSvg(fixture,false,{monochrome:true}).svg;
document.body.append(printTest);
"""
bad=[]
with tempfile.TemporaryDirectory() as tmp:
    sample=Path(tmp)/'test.html'
    sample.write_text(page.replace(marker,marker+scenario))
    for browser in ['google-chrome','firefox']:
        exe=shutil.which(browser)
        for size in ['1366,768','420,850']:
            name=browser+'-'+size.replace(',','x')
            path=output/(name+'.png')
            profile=Path(tmp)/name
            profile.mkdir()
            args=['--headless','--window-size='+size,'--user-data-dir='+str(profile),'--screenshot='+str(path)] if browser=='google-chrome' else ['-headless','-no-remote','-profile',str(profile),'--window-size',size,'--screenshot',str(path)]
            try:
                if not exe: raise OSError('Navigateur absent')
                subprocess.run([exe,*args,sample.as_uri()],check=True,timeout=35,cwd=tmp)
                if not path.is_file(): raise OSError('Capture absente')
            except (OSError,subprocess.SubprocessError) as error:
                print(name,error);bad.append(name)
if bad: sys.exit('À vérifier · '+', '.join(bad))
