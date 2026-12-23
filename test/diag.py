from pathlib import Path
from playwright.sync_api import sync_playwright
from temoins_u01 import isolated_context
url=Path('mimosa-controle.html').resolve().as_uri()
P="()=>{const r=document.querySelectorAll('#scene [data-kind=atom]')[0].getBoundingClientRect(),s=document.querySelector('#stage').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,s.x,s.y,s.width,s.height].map(Math.round)}"
with sync_playwright() as p:
    b=p.webkit.launch()
    for ecran in (False,True):
        for wait in (0,600):
            for k in range(8):
                c=isolated_context(b,ecran=ecran,viewport={'width':1366,'height':768});g=c.new_page();g.goto(url)
                g.wait_for_timeout(wait)
                g.evaluate("window.L=[];for(const t of ['pointerdown','click','dblclick'])addEventListener(t,e=>L.push(t+':'+(e.target.dataset?.kind||e.target.closest?.('[data-kind]')?.dataset.kind||e.target.id||e.target.tagName)),true);0")
                g.keyboard.press('v');a=g.evaluate(P);g.mouse.dblclick(a[0],a[1]);m=g.evaluate(P);g.wait_for_timeout(500)
                print('R',ecran,wait,g.locator('#dialogTitle').inner_text() if g.locator('#dialog').is_visible() else 'RIEN',a,m,g.evaluate(P),g.evaluate('L'),flush=True);c.close()
from gestes_u07 import check_gestures
with sync_playwright() as p:
    b=p.webkit.launch();check_gestures(b,url,Path('.'),ecran=True);check_gestures(b,url,Path('.'))
    import gestes_u07,ecran_u09
    gestes_u07.check_fast_clicks(b,url);ecran_u09.check_places(b,url);ecran_u09.check_library(b,url,Path('.'));print('R fin OK')
