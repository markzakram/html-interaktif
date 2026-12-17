from fractions import Fraction as Fr
import math, itertools,json,re,ast
from pathlib import Path
from decimal import Decimal
bank=json.loads((Path(__file__).resolve().parent.parent/'src'/'bank.json').read_text('utf-8'))
def parse(s):
    return Fr(s.replace('−','-').replace(',','.'))
def calc(s):
    expr=s.replace('²','**2').replace('³','**3').replace('⁴','**4').replace('⁶','**6').replace('⁸','**8').replace('⁵','**5').replace('⁷','**7').replace('⁹','**9').replace('−','-').replace('×','*').replace('÷','/').replace(',','.').replace('%','/100')
    expr=re.sub(r'√(\d+)',r'sqrt(\1)',expr)
    if '***' in expr:raise ValueError(s)
    def rec(t):
        if isinstance(t,ast.Constant):return Fr(str(t.value))
        if isinstance(t,ast.BinOp):
            a,b=rec(t.left),rec(t.right)
            if isinstance(t.op,ast.Add):return a+b
            if isinstance(t.op,ast.Sub):return a-b
            if isinstance(t.op,ast.Div):return a/b
            if isinstance(t.op,ast.Mult):return a*b
            if isinstance(t.op,ast.Pow):return a**b
        if isinstance(t,ast.Call) and isinstance(t.func,ast.Name) and t.func.id=='sqrt':return Fr(math.isqrt(rec(t.args[0]).numerator))
        if isinstance(t,ast.UnaryOp) and isinstance(t.op,ast.USub):return -rec(t.operand)
        raise ValueError(s)
    return rec(ast.parse(expr,mode="eval").body)
counts=[0,0]
for i,d in enumerate(bank):
 for r in d['steps']+d['quick']:
  try:x,y=calc(r[1]),parse(r[2])
  except (ValueError,SyntaxError):
    if not re.search('[PQR]|pasti',r[2]):print('manual',i+1,r[1:3])
    counts[1]+=1;continue
  assert x==y,(i+1,r,x,y)
  counts[0]+=1
print('formulas',counts)
F=Fr
N=(2026**2-2024**2)//(1013**2-1012**2)
A=-3**2+4*(-2)**3
B=(-3)**2-2*(-2)**3
F1=next(x for x in range(1,999) if F(3,4)*48/F(9,8)==(1-F(2,3)/F(5,6))*x+F(1,8)*96)
F4=next(x for x in range(2,99) if 1/(2-1/(3-1/(2-F(1,x))))==F(12,19))
F5=(F('0.375')*F('2.4')+F('0.625')*F('0.8'))*(1/F('0.035')-1/F('0.04'))
P=next(j for j in range(10) if 4**j+2**(j+1)==80)
F8=min(y-x for y in range(18,1081,18) for x in range(18,y,18) if math.gcd(x,y)==18 and math.lcm(x,y)==1080)
F9=next(x for x in range(100,1000) if x%7==0 and x%8==3 and x%12==7 and x%18==13)
s=[2,3]
for k in range(2,7):s.append(3*s[-1]-s[-2])
fac=math.factorial
fact=str(fac(250)//(fac(50)**2*fac(25)))
op=lambda a,b:a*a-a*b+b*b
F15=max(i for i in range(1,10) if op(i,6)==31)
F16=next(100*a+10*b+c for a in range(1,10) for b,c in itertools.product(range(10),repeat=2) if a+b+c==16 and b==2*c and 99*(a-c)==396)
results=[F1,(A*A-B*B)//(A+B)-A//(-1),3*N*N-2*N,F4,F5,8**P//2**(P-1),round(math.sqrt(49+20*math.sqrt(6))+math.sqrt(49-20*math.sqrt(6))),F8,F9,(pow(3,2026,100)+pow(7,2026,100))%100,s[6],(2*19+31)//3,len(fact)-len(fact.rstrip("0")),192*sum(F(1,a*(a+3)) for a in range(2,30,3)),op(op(F15,2),3),F16]
ds=[4];diff=3
for i in range(1,8):ds.append(ds[-1]+diff);diff+=2*i+2
odd,even=2,90
for i in range(4):odd=2*odd+1;even-=7+3*i
series=[3]
for i in range(2,8):series.append((series[-1]-1)*i+1)
rec=[2,3,6]
while len(rec)<8:rec.append(sum(rec[-3:])+1)
f=F(sum(range(8)),1+sum(range(2,15,2)))
primes=4
for i in [2,3,5,7,11,13]:primes=primes*2+i
cycle=6
for i in range(2,5):cycle=cycle*i-(i+1)+i+3
results.extend([ds[2]+ds[-1],2*odd-even,series[-1]-series[-2],rec[1]+rec[-1],f.numerator+f.denominator,primes,32*13+4-2*(16*11+4),5*6*7-26,5*cycle-6,sum(j*j for j in range(1,6))+4+sum(j*j for j in range(1,10))+4])
def compare(p,q):
    return 'P < Q' if p<q else 'P > Q' if p>q else 'P = Q'
def order(p,q,r):
    return 'P = Q = R' if p==q==r else ' < '.join(letter for _,letter in sorted(zip([p,q,r],'PQR')))
ps={a*b for a,b in itertools.product(range(1,43,2),repeat=2) if a%3 and b%3 and a+b==42 and abs(a-b)<10}
assert min(ps)<430<max(ps)
assert all(x**3-x>x**2-x**4 for x in [F(-i,100) for i in range(1,100)])
results.extend([compare((F(2025,2026)+F(2027,2028))/2,F(2026,2027)),compare(998*1.25*.8,1000*.90*1.11*.999),compare(2**63,3**40),compare(math.sqrt(101)-10,10-math.sqrt(99)),'P > Q','Tidak pasti',order(F(7,11),F('0.6364')*F('0.9999'),F('0.6363')),order(2/(1/60+1/90),75,74),order(288//2,16*9,18*16//2),order(99*101*1001,10000000,10009000)])
k=next(j for j in range(1,99) if 6*j+18-12==10*j-18)
f38=next(t for t in range(120,600) if 8*30*2+6*24*F(t-120,60)==960)
f39=next(x for x in range(0,50) if 24*8+(24+x)*16*F(11,12)>=720)
f40=next(t for t in range(61,600) if F(t,240)+F(t-60,360)-F(t,720)>=1)
f43=next(t for t in range(30,400) if t-min(20,max(0,t-90))+F(t-30,60)*75>=280)
f44=next(t for t in range(0,300) if F(t-min(10,max(0,t-60)),60)*54>=F(t+40,60)*36)
f45=next(x for x in range(1,500) if F(x,120)+F(2*x,240)+F(1,2)==F(x,54))
results.extend([23*k,f38,f39,f40,(78*44-24*72-16*82-40)//4,next(t for t in range(50) if F(16+t,34+t)==F(2,3)),f43,f44,f45,next(c for c in range(1,401) if F('1.4')*c*F('.8')-12==F('1.08')*c),(800000*12//10-30*10000)//60,next(b for b in range(13) if 60*(12-b)+80*b==840),4*(20*F(3,4)**2+1)-40,F('12.5')/F('1.25')**2*4,108-((25+20+18)-2*(108-165+63))])
panitia=[a for a in itertools.combinations(range(9),4) if sum(i>=5 for i in a)>=2 and not (0 in a and 5 in a)]
perms=[a for a in itertools.permutations('ABCDEF') if a.index('C')<a.index('E')<a.index('D') and abs(a.index('A')-a.index('B'))!=1]
bags=[a for a in itertools.combinations('rrrrbbbgg',3) if 'g' in a]
f55=next(i for i in range(12,500) if i%18==(i-6)%24==(i-12)%30==0)
f56=next(8*d+7*a*F(4,5)+10 for d,a in itertools.product(range(100),repeat=2) if 2*d+3*a==185 and 3*d+2*a==215)
f57=sum(17+3*(i-1) for i in range(1,21) if i not in [8,9,10,11])//4
from statistics import median
f60=next(median([60]*2+[70]*a+[80]*(17-a)+[90]*5)-median([60]*4+[70]*a+[80]*(17-a)+[90]*3) for a in range(18) if 240+70*a+80*(17-a)+270==75*24)
results.extend([len(panitia),len(perms),F(sum(len(set(x))==3 for x in bags),len(bags)),f55,f56,f57,F(20**3*2,2400),90*math.ceil((600-26*16)*1.08/3),f60])
assert len(results)==60
for i,(d,result) in enumerate(zip(bank,results)):
    ans=d['options'][d['correct']]
    assert (ans if type(result)==str else parse(ans))==result,(i+1,ans,result)
print('All 60 keys checked')
