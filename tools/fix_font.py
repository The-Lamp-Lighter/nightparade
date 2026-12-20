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
