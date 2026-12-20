# Corrige a fonte NormalFont do pacote: espaço largo demais de estreito e o "i"/"í" minúsculos.
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
f=TTFont(os.environ.get('NINJA_PACK','ninja-adventure')+'/Ui/Font/NormalFont.ttf')
f['hmtx'].metrics['space']=(682,0)
def glyph(rects):
    pen=TTGlyphPen(None)
    for x0,y0,x1,y1 in rects:
        pen.moveTo((x0,y0));pen.lineTo((x0,y1));pen.lineTo((x1,y1));pen.lineTo((x1,y0));pen.closePath()
    return pen.glyph()
f['glyf']['i']=glyph([(0,0,227,682),(0,910,227,1137)]);f['hmtx'].metrics['i']=(455,0)
f['glyf']['iacute']=glyph([(0,0,227,682),(0,910,227,1137),(227,1137,455,1365)]);f['hmtx'].metrics['iacute']=(682,0)
f.save(os.path.join(R,'build','NPFont.ttf'));print('fonte ok')
# Letras do espanhol e reticências: ñ, ¿, ¡, …
from fontTools.pens.transformPen import TransformPen
U=1365/6
def addg(name,code,glyf,adv):
    f['glyf'][name]=glyf;f['hmtx'].metrics[name]=(adv,0)
    if name not in f.getGlyphOrder():f.setGlyphOrder(f.getGlyphOrder()+[name])
    for t in f['cmap'].tables:
        if t.isUnicode():t.cmap[code]=name
def rot(src,w,h,dy=0):
    pen=TTGlyphPen(None);tp=TransformPen(pen,(-1,0,0,-1,w,h+dy));f['glyf'][src].draw(tp,f['glyf']);return pen.glyph()
nt=[(0,0,910,1137)]
pen=TTGlyphPen(None);f['glyf']['n'].draw(pen,f['glyf'])
for x,y in [(1,6),(3,6),(0,5),(2,5)]:
    pen.moveTo((x*U,(y)*U+40));pen.lineTo((x*U,(y+1)*U+40));pen.lineTo(((x+1)*U,(y+1)*U+40));pen.lineTo(((x+1)*U,y*U+40));pen.closePath()
addg('ntilde',0xF1,pen.glyph(),1137)
addg('questiondown',0xBF,rot('question',1365,1365,-455),1592)
addg('exclamdown',0xA1,rot('exclam',455,1365,-455),682)
pen=TTGlyphPen(None)
for i in range(3):
    x=i*455;pen.moveTo((x,0));pen.lineTo((x,227));pen.lineTo((x+227,227));pen.lineTo((x+227,0));pen.closePath()
addg('ellipsis',0x2026,pen.glyph(),1365+227)
f.save(os.path.join(R,'build','NPFont.ttf'));print('fonte es ok')
