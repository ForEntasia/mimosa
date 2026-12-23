"""Contours des lettres pour les exports (python3 outils/police.py) : écrit src/code/36b-police.js.
Police : Liberation Serif 2 (licence SIL OFL 1.1), de mêmes largeurs que Times New Roman ; DejaVu Sans pour les signes absents.
À refaire seulement pour ajouter des signes. Demande fontTools."""
import json,os,re,glob
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
ICI=os.path.dirname(os.path.abspath(__file__));SRC=os.path.join(ICI,'..','src','code')
L='/usr/share/fonts/truetype/liberation/LiberationSerif-%s.ttf'
F={'r':TTFont(L%'Regular'),'i':TTFont(L%'Italic')};R=TTFont(glob.glob('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf')[0])
c=set(map(chr,range(33,127)))|set(map(chr,range(0xa1,0x100)))|set('ŒœŸ’‘“”–—…•€′″‰₀₁₂₃₄₅₆₇₈₉ₑₐₘₙ⁰⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾ⁿₓ½¼')|set(map(chr,range(0x391,0x3ca)))|set('ϕϑϵ∂∇∞√∫∬∮∑∏≤≥≠≈≃≡∝∼±∓×÷·−→←↔⇒⇔↑↓↦⟨⟩‖∥⊥∈∉⊂∪∩∀∃∅∧∨⊗⊙⊕ℏℓ°∘∗⋅≪≫△□◯★✓Å')
txt=''.join(open(p,encoding='utf-8').read() for p in glob.glob(SRC+'/*.js') if 'police' not in p)
c|={x for x in re.findall(r"[^\x00-\x7f]",txt) if not x.isspace()}
c.discard('\x7f');sortie={'r':{},'i':{}};abs_=[]
def trace(f,ch):
    n=f.getBestCmap().get(ord(ch))
    if not n: return None
    s=f.getGlyphSet();k=1000/f['head'].unitsPerEm;p=SVGPathPen(s,ntos=lambda v:str(round(v)));s[n].draw(TransformPen(p,(k,0,0,-k,0,0)));return [round(s[n].width*k),p.getCommands()]
for ch in sorted(c):
    for st in 'ri':
        if st=='i' and not re.match(r'[A-Za-zÀ-ÿœŒα-ωΑ-Ωϕϑϵ\d(),.;:=+\-−/′ℓ]',ch): continue
        g=trace(F[st],ch) or (trace(R,ch) if st=='r' else None)
        if g: sortie[st][ch]=g
        elif st=='r': abs_.append(ch)
sortie['r'][' ']=[250,'']
open(SRC+'/36b-police.js','w',encoding='utf-8').write("/* Contours de Liberation Serif et DejaVu Sans. Fichier produit par outils/police.py : ne pas modifier. */\n// prettier-ignore\nconst POLICE = "+json.dumps(sortie,ensure_ascii=False,separators=(',',':'))+";\n")
print({k:len(v) for k,v in sortie.items()},'absents :',''.join(abs_),os.path.getsize(SRC+'/36b-police.js')//1000,'ko')
