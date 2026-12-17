from pathlib import Path
import json, re, base64, tarfile, gzip
from fontTools.ttLib import TTFont
from io import BytesIO
here=Path(__file__).resolve().parent
read=lambda f:(here/f).read_text(encoding='utf-8')
def encode(raw):return base64.b64encode(raw).decode('ascii')
def library(pkg,sub):
    with tarfile.open(here/'deps'/(pkg+'.tgz')) as tf:
        return tf.extractfile('package/'+sub).read()
gs=library('gsap','dist/gsap.min.js')
ml=library('mathlive','mathlive.min.js')
kf=library('mathlive','fonts/KaTeX_Main-Regular.woff2')
credits=gs.decode().split('*/')[0]+'*/\n/* MathLive 0.111.4\n'+library('mathlive','LICENSE.txt').decode()+'\n'+TTFont(BytesIO(kf))['name'].getDebugName(13)+'\n*/'
db=[]
quizzes=read('strategi.txt').strip().splitlines()
for g,file in enumerate(['hitung','deret','banding','cerita']):
    for line in read(file+'.txt').splitlines():
        if not line.strip():continue
        if line.startswith('#'):
            name,question,variants,visual,note=line[1:].split('|')
            typ,fields=visual.split(':',1)
            choices=variants.split(';')
            concept=quizzes[len(db)].split('|')
            assert len(concept)==5,(name,concept)
            d=dict(g=g,name=name,question=question,options=choices,vis=typ,args=fields.split(';'),why=note,steps=[],quick=[],concept=concept)
            db.append(d)
            continue
        title,math,explain=line.lstrip('>').split('|')
        lhs,rhs=math.split('@')
        d['quick' if line.startswith('>') else 'steps'].append([title,lhs,rhs,explain])
assert len(db)==len(quizzes)==60
for i,d in enumerate(db):
    ans=d['steps'][-1][2]
    assert d['quick'][-1][2]==ans and d['options'].count(ans)==1,(d['name'],ans)
    assert len(d['steps'])>=3
    for row in d['steps'][:-1]:assert re.fullmatch(r'−?[\d,\/]+',row[2]),row
    d['correct']=d['options'].index(ans)
    print(i+1,d['name'].encode('ascii','replace').decode()[:14],ans, d['concept'][0].encode('ascii','replace').decode()[:20]) if False else None
import random
rng=random.Random(131)
fixed=[0]+list(range(26,36))
targets=[k for k in range(5) for _ in range(12-sum(db[i]['correct']==k for i in fixed))]
rng.shuffle(targets)
for i,d in enumerate(db):
    if i not in fixed:
        right=d['options'].pop(d['correct'])
        d['correct']=targets.pop()
        d['options'].insert(d['correct'],right)
    assert d['options'][d['correct']]==d['steps'][-1][2]==d['quick'][-1][2]
data=json.dumps(db,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
(here/'bank.json').write_text(data,encoding='utf-8')
print('records',len(db),'steps',sum([len(d['steps']) for d in db]),'shortcuts',sum([len(d['quick']) for d in db]))
if not (here/'hots.html').exists():quit()
html=read('hots.html').replace('/*STYLE*/',read('hots.css')).replace('/*FONT*/',encode(kf)).replace('<!--LESSONS-->',data)
html=html.replace('<!--LIB-->',encode(gzip.compress(gs+b'\n;\n'+ml,compresslevel=9,mtime=0)))
source='\n'.join(read(f) for f in ('studio.js','visuals.js','specific.js','guide.js'))
js=credits+'\n'+read('unpack.js')+'\nfunction init(){\n"use strict";\n'+source+'\nboot();\n}\n'
out=here.parent/'outputs'/'TIU-Numerik-HOTS.html'
out.write_bytes(html.replace('/*CODE*/',js).encode('utf-8'))
print(out,out.stat().st_size)
