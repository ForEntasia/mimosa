"""Contrôle du scénario visuel v72.2 sur les autonomes électriques, sans modifier les fichiers distribués."""
from pathlib import Path
import ast, os, tempfile
from playwright.sync_api import sync_playwright

source=ast.parse(Path('test/visual722.py').read_text())
fixture={n.targets[0].id:ast.literal_eval(n.value) for n in source.body if isinstance(n,ast.Assign)
         and isinstance(n.targets[0],ast.Name) and n.targets[0].id in ('scenario','marker')}
with sync_playwright() as api, tempfile.TemporaryDirectory() as work:
    browser=api.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for version in range(73,79):
        data=Path(f'mimosa-v{version}.html').read_text()
        assert data.count(fixture['marker'])==1 and 'jointSize' in data
        sample=Path(work)/'fixture.html'
        sample.write_text(data.replace(fixture['marker'],fixture['marker']+fixture['scenario']))
        for width in ([1366,420] if version==78 else [1366]):
            page=browser.new_page(offline=True, viewport={'width':width,'height':768})
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.goto(sample.as_uri())
            assert not errors,errors
            assert page.locator('#carbonMode').count()==1
            text=page.locator('aside').filter(has_text='SVG monochrome').text_content(timeout=3000)
            assert all(t in text for t in ('Mg','Br','C')),text
            if version==78 and os.getenv('CAPTURES'):
                page.screenshot(path=str(Path(os.environ['CAPTURES'])/f'carbon{width}.png'))
            print(version,width,text,flush=True)
            page.close()
    browser.close()
