t=0.2679491924
f=lambda v: f"{v:.2f}"
BLACK="#0A0A0A"; LIGHT="#E5E5E5"; NEON="#39FF14"
DX=-7  # recentrage horizontal (marges 38 / 24 → 31 / 31)
def sh(pts,s=1,ox=0,oy=0): return "M"+" L".join(f"{f((x+DX)*s+ox)} {f(y*s+oy)}" for x,y in pts)+" Z"
H=[(38,46),(82,46),(82,120),(118,120),(118,46),(162,46),(162,222),(118,222),(118,152),(82,152),(82,222),(38,222)]
def arm(x0,y0,y1,L): d=L*t; return [(x0,y0),(x0+L,y0-d),(x0+L,y1-d),(x0,y1)]
A1=arm(168,46,82,64); A2=arm(168,120,152,48)
A1s=arm(162,46,82,70); A2s=arm(162,120,152,54)
svg=lambda body,vb="0 0 256 256": f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><title>Hugo Ferreira</title>{body}</svg>\n'
def mark(hc,ac,small=False,s=1,ox=0,oy=0):
    a1,a2=(A1s,A2s) if small else (A1,A2)
    if hc==ac: return f'<path fill="{hc}" d="{sh(H,s,ox,oy)} {sh(a1,s,ox,oy)} {sh(a2,s,ox,oy)}"/>'
    return f'<path fill="{hc}" d="{sh(H,s,ox,oy)}"/><path fill="{ac}" d="{sh(a1,s,ox,oy)} {sh(a2,s,ox,oy)}"/>'
open("hf-symbole.svg","w").write(svg(mark(BLACK,BLACK)))
open("hf-symbole-neon.svg","w").write(svg(mark(LIGHT,NEON)))
open("hf-symbole-petit.svg","w").write(svg(mark(BLACK,BLACK,True)))
tile="M56 16 H200 A40 40 0 0 1 240 56 V200 A40 40 0 0 1 200 240 H56 A40 40 0 0 1 16 200 V56 A40 40 0 0 1 56 16 Z"
s=0.72; ox=128-128*s; oy=128-134*s
open("hf-tuile.svg","w").write(svg(f'<path fill="{BLACK}" d="{tile}"/>'+mark(LIGHT,NEON,True,s,ox,oy)))
holes=" ".join(sh(p,s,ox,oy) for p in (H,A1s,A2s))
open("hf-tuile-noir.svg","w").write(svg(f'<path fill="{BLACK}" fill-rule="evenodd" d="{tile} {holes}"/>'))
FONT="font-family=\"Inter, 'Helvetica Neue', Arial, sans-serif\" font-weight=\"600\""
for suf,hc,ac,tc in (("",BLACK,BLACK,BLACK),("-neon",LIGHT,NEON,LIGHT)):
    m=mark(hc,ac)
    open(f"hf-logo-horizontal{suf}.svg","w").write(svg(f'<g transform="translate(-12 0)">{m}</g><text x="262" y="150" {FONT} font-size="60" letter-spacing="9" fill="{tc}">HUGO FERREIRA</text>',"0 0 880 256"))
    open(f"hf-logo-empile{suf}.svg","w").write(svg(f'<g transform="translate(152 0)">{m}</g><text x="280" y="350" text-anchor="middle" {FONT} font-size="48" letter-spacing="7" fill="{tc}">HUGO FERREIRA</text>',"0 0 560 380"))
# icône carrée plein cadre (apple-touch, PWA, maskable) : fond sombre, symbole néon à 60 %
s2=0.6; ox2=128-128*s2; oy2=128-134*s2
open("web/icone-carre.svg","w").write(svg(f'<rect width="256" height="256" fill="{BLACK}"/>'+mark(LIGHT,NEON,True,s2,ox2,oy2)))
