"""Diagnostic de référence des boutons actifs opaques de Mimosa."""
import re

def luminance(rgb):
    if not re.fullmatch(r'rgb\(\d+,\s*\d+,\s*\d+\)',rgb):
        raise ValueError(f'Couleur à vérifier sur la capture : {rgb}')
    def linear(channel):
        v = channel/255
        return v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4
    return sum(w*linear(int(c)) for w,c in zip((.2126,.7152,.0722),re.findall(r'\d+',rgb)))

def ratio(text, background):
    low,high=sorted(map(luminance,(text,background)))
    return (high+.05)/(low+.05)

def measure(page,tab,theme):
    rows = page.locator('button.primary:visible:enabled').evaluate_all("""buttons=>buttons.map(b=>{
        const s=getComputedStyle(b);
        return {id:b.id,texte:b.textContent.trim(),couleur:s.color,fond:s.backgroundColor}
    })""")
    if tab=='mountOptics':
        ids={row['id'] for row in rows}
        if not {'opticsStudyAdd','mountUseTemplate'} <= ids:
            raise AssertionError(f'Boutons optiques absents en {theme}: {ids}')
    for row in rows:
        contrast=ratio(row['couleur'],row['fond'])
        row.update(atelier=tab,theme=theme,contraste=round(contrast,3),lisible=contrast>=4.5)
    return rows

def verify_primary_buttons(rows):
    """M1 · Lisibilité à l'état actif et même palette pour les actions principales."""
    issues = []
    for row in rows:
        contrast = ratio(row['couleur'], row['fond'])
        if contrast < 4.5:
            issues.append(f"{row['atelier']}/{row['theme']}/{row['id']} : {contrast:.3f}")
    for theme in ('light', 'dark'):
        buttons = {r['id']: (r['couleur'], r['fond']) for r in rows
                   if r['atelier']=='mountOptics' and r['theme']==theme}
        if not {'opticsStudyAdd','mountUseTemplate'} <= buttons.keys():
            issues.append(f"Optique : boutons manquants en {theme}")
        elif buttons['opticsStudyAdd'] != buttons['mountUseTemplate']:
            issues.append(f"Optique : couleurs principales incohérentes en {theme}")
    if issues:
        raise AssertionError(' / '.join(issues))
