from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from matplotlib import get_data_path
from json import dumps
from gzip import compress

base = Path(__file__).resolve().parent
directory = Path(get_data_path())/"fonts"/"ttf"
font = TTFont(directory/"STIXGeneral.ttf")
glyphs = font.getGlyphSet()
bank = {}
for char in "0123456789%÷×=+?":
    key=font.getBestCmap()[ord(char)]
    glyph=font["glyf"][key]
    width=font["hmtx"][key][0]
    center=334 if char.isdigit() else round((glyph.yMax+glyph.yMin)/2)
    pen=SVGPathPen(glyphs,ntos=lambda v:str(round(v)))
    glyphs[key].draw(TransformPen(pen,(1,0,0,-1,-round(width/2),center)))
    bank[char]=[width,pen.getCommands()]
s=(base/"tiu.template.html").read_text(encoding="utf-8")
s=s.replace("__OUTLINES__",dumps(bank,ensure_ascii=False,separators=(',',':')))
notice=(directory/"LICENSE_STIX").read_text(encoding="utf-8")
s=s.replace("__GLYPH_NOTICE__","/* Math outlines from STIXGeneral. All remaining HTML, motion and illustrations are independent.\n"+notice+"\n*/")
out=base.parent/"outputs"/"TIU-Hitungan-Interaktif.html"
out.write_bytes(s.encode("utf-8"))
print(out.name,len(out.read_bytes()),len(compress(out.read_bytes())))
