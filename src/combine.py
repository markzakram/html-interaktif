from pathlib import Path
import json, re, base64, tarfile, gzip
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from matplotlib import get_data_path
from io import BytesIO

here=Path(__file__).resolve().parent
read=lambda f:(here/f).read_text(encoding='utf-8')
s=read('tiu.template.html')
def capture(a,b):
    n=s.index(a);return s[n:s.index(b,n)]
def pick(name):
    return json.loads(capture('const '+name+'=[','];').split('=',1)[1]+']')
def encode(raw):return base64.b64encode(raw).decode('ascii')
def library(pkg,sub):
    with tarfile.open(here/'deps'/(pkg+'.tgz')) as tf:
        return tf.extractfile('package/'+sub).read()
gs=library('gsap','dist/gsap.min.js')
ml=library('mathlive','mathlive.min.js')
kf=library('mathlive','fonts/KaTeX_Main-Regular.woff2')
credits=gs.decode().split('*/')[0]+'*/\n/* MathLive 0.111.4\n'+library('mathlive','LICENSE.txt').decode()+'\n'+TTFont(BytesIO(kf))['name'].getDebugName(13)+'\n*/'
folder=Path(get_data_path())/'fonts'/'ttf'
credits+='\n/* STIX Math outlines and SIL Open Font License\n'+(folder/'LICENSE_STIX').read_text(encoding='utf8')+'\n*/'
font=TTFont(folder/'STIXGeneral.ttf')
glyphs=font.getGlyphSet()
bank={}
for char in "0123456789%÷×=+?−":
    key=font.getBestCmap()[ord(char)];glyph=font["glyf"][key]
    width=font["hmtx"][key][0]
    center=334 if char.isdigit() else round((glyph.yMax+glyph.yMin)/2)
    pen=SVGPathPen(glyphs,ntos=lambda v:str(round(v)))
    glyphs[key].draw(TransformPen(pen,(1,0,0,-1,-round(width/2),center)))
    bank[char]=[width,pen.getCommands()]
data=json.loads(read('lesson.json'))
data['watch']={"steps":pick('steps'),"cues":pick('cues'),"total":64}
data['hints']=pick('hints')
data['hints'][2]='Tepat! Kamu bisa melihat caranya atau mencoba langkahnya sendiri.'
dump=lambda d:json.dumps(d,ensure_ascii=False,separators=(',',':'))
top=s[:s.index('<main>')].replace('TIU Numerik · Persen dan pecahan','TIU Numerik · Tiga cara belajar')
top=top.replace('<div class="wrap">','<div class="wrap" inert>').replace('</style>', read('modes.css')+'\n@font-face{font-family:KaTeX_Main;font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,'+encode(kf)+') format("woff2")}\n</style>')
movie=capture('<main>','<noscript>').replace('<main>','<main id="movie">').replace('<g id="work"></g>','<g id="work"></g><g id="quick"></g>').replace('<div class="shortcut"','<div id="hotkeys" class="shortcut"')
movie=movie.replace('<h2>Langkah pembahasan</h2><span>6 tahap</span>','<h2 id="chapterTitle">Tonton pembahasan</h2><span id="chapterCount">6 tahap</span>')
movie=movie.replace('<nav id="chapters"', '<div id="fastTip" hidden>Hitung persentasenya di kepala, lalu pilih urutan hitung yang lebih mudah.</div>\n  <nav id="chapters"')
movie=movie.replace('<span id="playtext">Putar<span class="wideplay"> pembahasan</span></span>','<span id="playtext">Putar</span>')
head=top+read('tabs.html')+movie+read('follow.html')+'</div>\n'
head+='<noscript>Aktifkan JavaScript untuk mencoba tiga mode pembahasan.</noscript>\n'
head+='<script id="lesson" type="application/json">'+dump(data)+'</script>\n'
head+='<script type="application/octet-stream" id="bundled">'+encode(gzip.compress(gs+b'\n;\n'+ml,compresslevel=9,mtime=0))+'</script>\n'
head+='<script>\n'+credits+'\n'+read('unpack.js')+'\nfunction init(){\n"use strict";\n'
part=capture('const glyphs=__OUTLINES__;','const total=64;').replace('__OUTLINES__',dump(bank)).replace('"×÷=+"','"×÷=+−"')
part=part.replace('o.changes.push({at,dur,from,to,arcX,arcY});','o.changes.push({at,dur,from,to,arcX,arcY,mix:{p:0}});')
part=part.replace('const u=clamp((t-key.at)/key.dur);\n   const p=key.to.p===1?(u+ease(u))*.5:ease(u);','const p=key.mix.p;')
part=part.replace('const ease=x=>.5-.5*Math.cos(x*Math.PI);','')
ans=capture('const answerButtons=','function render(){').replace('i===2','i===lesson.index')
rend=capture('function render(){','function freeze(){')
rend=rend.replace('const k=cover?-1:atTime(time,steps);','const k=cover?-1:atTime(time,steps);\n if(!cover&&Math.abs(tl.time()-time)>.00001)tl.time(time,true);')
rend=rend.replace('$("work").style.display=cover?"none":"";', '$("work").style.display=!cover&&mode==="watch"?"":"none";$("quick").style.display=!cover&&mode==="fast"?"":"none";')
rend=rend.replace('state+(cover&&time===0?\'<span class="wideplay"> pembahasan</span>\':"")','state+(cover&&time===0?\'<span class="wideplay">\'+(mode==="fast"?" cara cepat":" pembahasan")+"</span>":"")')
end=capture('function toggle(){','document.addEventListener("keydown"')
end=end.replace('speed=e.target.valueAsNumber||Number(e.target.value);','speed=Number(e.target.value);tl.timeScale(speed);')
end=end.replace('speed=Number(e.target.value);$("speedlabel")','speed=Number(e.target.value);tl.timeScale(speed);$("speedlabel")')
end=end.replace('if(index<0','if(mode==="follow"||index<0')
end+='\n'+capture('document.addEventListener("keydown"','\nrender();\n})();').replace('if(e.altKey','if(mode==="follow"||e.altKey')
js=part+read('quick.js')+'\n'+read('movies.js')+'\n'+ans+rend+end+'\n'+read('steps.js')+'\n'+read('select-mode.js')
final=head+js+'\n}\n</script>\n</body>\n</html>\n'
out=here.parent/'outputs'/'TIU-Hitungan-3-Mode.html'
out.write_bytes(final.encode('utf-8'))
print(out,len(final.encode('utf-8')))
