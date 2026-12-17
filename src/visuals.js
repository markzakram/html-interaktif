const C="var(--accent)",B="var(--blue)",G="var(--gold)",R="var(--red)",F="var(--text)",M="var(--muted)",L="var(--line)",S="var(--soft)",A="var(--primary)",V="var(--card)";
const ease=z=>1-(1-clamp(z))**3,blend=(u,v,t)=>u+(v-u)*t;
const measureCanvas=document.createElement('canvas').getContext('2d'),widthCache=new Map();
function width(txt,size,math=true,bold=false){
 let key=txt+'|'+math+'|'+bold,n=widthCache.get(key);
 if(!n){measureCanvas.font=(bold?'600 ':'400 ')+'100px '+(math?'"Cambria Math",Cambria,Georgia,"Times New Roman",serif':'"Segoe UI",Arial,sans-serif');n=measureCanvas.measureText(txt).width/100;widthCache.set(key,n)}
 return n*size;
}
function geo(k,p){
 const z=ease(p/.46);let s='';
 if(q.vis==='venn'){
  for(const [i,[x,y,col]] of [[239,49,B],[306,49,A],[272,74,G]].entries()){
   s+='<circle cx="'+x+'" cy="'+y+'" r="'+(31+7*z)+'" fill="'+col+'" fill-opacity=".13" stroke="'+col+'" stroke-width="2"/>';
   s+=textAt([133,412,127][i],[28,28,83][i],'ABC'[i]+' = '+q.args[i],19,col,120,false,true)
  }
  const triple=mode===2?p>.45:k>1||k===1&&p>.51;
  s+=textAt(557,42,'Tiga kelas',18,M,200)+textAt(557,75,triple?'6 orang':'?',24,C,200,false,true);
  if(triple)s+=dot(272,58,5,F);
  return s
 }
 if(q.args[0]==='map'){
  return box(126,24,105,64,'var(--tint)',A,2,2)+textAt(179,56,'1×',25,C,90,true)+arrow(250,430,56,B,z)+textAt(338,31,'Panjang × 1,25',19,B,200)+box(454,24-8*z,105+26.25*z,64+16*z,S,B,2,2)+textAt(520,56,'12,5 cm²',22,F,112,true)
 }
 if(q.args[0]==='path'){
  return box(131,8,147,98,'var(--tint)',A,1,2)+box(131+z*9.8,8+z*9.8,147-z*19.6,98-z*19.6,V,A,0,1.6)+textAt(205,58,'Taman',19,F,115)+line(272,57,390,57,G,2)+textAt(488,57,'Jalur 2 m',24,G,165)+textAt(488,84,'Keliling luar 100 m',17,M,220)
 }
 const cubes=mode===2||k>=2?1-z:z,water=k<2&&mode!==2?70+7*z:77-17*z;
 s+=box(147,94-water,208,water,'var(--tint)','none',0)+line(147,94-water,355,94-water,A,2)+path('M145 9V96h212V9',F,3);
 for(let j=0;j<2;j++)s+=block(178+j*80,40-(1-cubes)*60,box(0,0,52,52,S,B,2,2),Math.min(1,cubes*2));
 return s+textAt(500,38,'Alas 60 × 40 cm',21,F,265)+textAt(500,74,cubes>.5?'2 kubus · sisi 20 cm':'Air di dalam bak',20,B,260)
}
function cancel(k,p){
 const z=ease((p-.18)/.35);
 if(which===13){
  const v=['1/2','−1/5','+1/5','−1/8','+1/8','…','−1/32'];
  return v.map((a,i)=>textAt(72+i*95,55,a,31,i===0||i===6?C:F,90,true)+(i>=1&&i<=4?strike(72+i*95,55,70,38,z):'')).join('');
 }
 if(which===1&&(k===2||mode===2)){
  return textAt(200,32,'(A − B)(A + B)',30,F,335,true)+line(80,55,323,55,F,2)+textAt(201,79,'A + B',29,F,215,true)+strike(254,32,100,28,z)+strike(201,79,96,30,z)+arrow(360,448,55,B,z)+block(556,54,textAt(0,0,'A − B',34,C,240,true),z)
 }
 if(which===11){
  const z=ease((p-.045)/.45);
  return textAt(202,28,'2 × (2x + 3y − z)',26,B,312,true)+textAt(202,77,'+ (4x − y + 3z)',26,G,310,true)+line(66,100,340,100,M)+arrow(355,425,55,C,z)+block(545,55,textAt(0,0,'8x + 5y + z',29,C,230,true),z)
 }
 if(which===15){
   return ['r','p','s'].map((n,j)=>{let x=118+65*j;return box(x-24,31,48,48,S,L)+textAt(x,55,n,28,[B,A,G][j],46,true)+textAt(460+65*blend(j,2-j,z),55+(j===0?1:j===2?-1:0)*Math.sin(z*Math.PI)*26,n,28,[B,A,G][j],46,true)}).join('')+arrow(300,394,55,M,z)
 }
 return ''
}
function diagram(k,p,ask){
 const n=compact.matches;
 let s=special(k,p);
 if(s)return svg(720,n?131:116,block(0,n?8:2,s),q.name);
 if(which===0)s=firstAnim(k,p);
 else if(q.vis==="odd"||q.vis==="seq")s=sequence(k,p);
 else if(q.vis==="bars")s=bars(k,p);
 else if(q.vis==="road")s=road(k,p);
 else if(q.vis==="geom"||q.vis==='venn')s=geo(k,p);
 else {
  s=cancel(k,p);
  if(!s){
    let a=q.args,kind=q.vis;
    if(which===27&&mode!==2&&k>0)a=['99,8',k===1?'100':k===2?'99,9':'99,8001'];
    if(which===27&&mode===2)a=['0,998','0,999²'];
    if(which===29&&k===2&&mode!==2)a=['1/(√101 + 10)','1/(10 + √99)'];
    if(which===30&&k===2&&mode!==2)a=['(−x)(1 − x²)','x²(1 − x²)'];
    if(which===31&&k>0&&mode!==2)a=[k===1?'19 × 23':k===2?'17 × 25':'425 atau 437','430'];
    if(which===32&&k>=2&&mode!==2)a=['0,63636…','0,63633636','0,6363'];
    if(which===33&&k===3&&mode!==2)a=['72','75','74'];
    if(which===34&&k===4&&mode!==2)a=['144','144','144'];
    if(which===35&&k===3&&mode!==2)a=['Q + 8999','Q','Q + 9000'];
    if(which===8&&k>=2){a=['n + 5','72 × k','7 × m + 5'];kind='flow'}
    if(which===9&&k>=2)a=['3⁶','7²'];
    if(which===12&&k===3)a=['62','2 × 12','6'];
    if(which===22&&k>0)a=['16 × 11 + 4','32 × 13 + 4','B − 2A'];
    if(which===45&&k>=2)a=['112%','−12 ribu','108%'];
    if(which===39)a=['A − bocor','A + B − bocor','Penuh'];
    if(which===48&&k>=1)a=['20 × 3/4','15 × 3/4 + 1','12,25 ÷ 0,25'];
    if(which===59&&k>=2){a=['60 · 4','70 · 7','80 · 10','90 · 3'];kind='pair'}
    s=tiles(a,k,p,kind);
  }
 }
 return svg(720,n?131:116,block(0,n?8:2,s),q.name+' · '+q.args.join(' · '))
}
function svg(w,h,content,title){return '<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(title).replaceAll('"','&quot;')+'">'+content+'</svg>'}
function block(x,y,s,opacity=1,scale=1){return '<g transform="translate('+x+' '+y+') scale('+scale+')" opacity="'+clamp(opacity)+'">'+s+'</g>'}
function textAt(x,y,txt,size=24,color=F,max=800,math=false,bold=false){
 const sz=Math.min(size,size*max/Math.max(1,width(String(txt),size,math,bold)));
 return '<text x="'+x+'" y="'+(y+sz*(math?.31:.34))+'" text-anchor="middle" style="font-family:var(--'+(math?'math':'font')+');font-size:'+sz+'px;fill:'+color+';font-weight:'+(bold?600:400)+'">'+esc(txt)+'</text>'
}
function box(x,y,w,h,bg=S,stroke="none",r=10,sw=1){return '<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+h+'" rx="'+r+'" fill="'+bg+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>'}
const path=(d,c,sw=2,fill='none',extra='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+sw+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
const line=(x,y,X,Y,c,sw=2)=>path('M'+x+' '+y+' L'+X+' '+Y,c,sw);
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
function arrow(a,b,y,c,p=1){
 const t=blend(a,b,p);return block(0,0,line(a,y,t,y,c,2.2)+path('M'+(t-6)+' '+(y-6)+'l6 6-6 6',c,2.2),p*4);
}
function strike(x,y,w,h,p){return p<=0?'':line(x-w/2,y+h/2,x-w/2+w*p,y+h/2-h*p,R,3.2)}
function frac(a,b,x,y,size,col,change=0){
 const w=Math.max(width(a,size),width(b,size))+8,z=size*.62;
 return line(x-w/2,y,x+w/2,y,col,2)+textAt(x+Math.sin(change*Math.PI)*z,y+z*(2*change-1),a,size,col,300,true)+textAt(x-Math.sin(change*Math.PI)*z,y-z*(2*change-1),b,size,col,300,true);
}
function equation(row,p,prev,ask){
 const lhs=row[1],rhs=row[2],isCmp=!!rhs.match(/[PQR]|pasti/),sign=isCmp?'⇒':'=',small=compact.matches;
 const wd=small?470:760,sz=small?44:51;
 const parts=lhs.replaceAll('(','( ').replaceAll(')',' )').trim().split(/\s+/);
 const items=[...parts,sign,ask?'?':rhs],numTokens=parts.length;
 const fraction=items.map(v=>v.match(/^(−?\d+)\/(\d+)$/));
 const widths=items.map((v,i)=>fraction[i]?Math.max(width(fraction[i][1],sz*.71),width(fraction[i][2],sz*.71))+9:width(v,sz));
 const gaps=items.map((v,i)=>i===0?0:v===')'||items[i-1]==='('?4:sz*.22);
 const sum=widths.reduce((a,x,i)=>a+gaps[i]+x,0);
 const ratio=Math.min(1,(wd-30)/sum),h=fraction.some(Boolean)?(small?102:112):(small?83:93);
 let s="",x=-sum/2;
 const sameValueOnly=(which===39&&row===q.steps[1])||(which===47&&row===q.steps[1]);
 const travel=prev&&!sameValueOnly?(which===36?parts.lastIndexOf(prev[2]):parts.indexOf(prev[2])):-1;
 items.forEach((v,i)=>{
   const last=i===items.length-1,len=widths[i],isOp=/^[+−×÷=()⇒?<>]$/.test(v);
   x+=gaps[i]+len/2;
   const reveal=ask?1:last?ease((p-.425)/.18):i===numTokens?ease((p-.20)/.21):ease((p-.20*i/numTokens)/.18);
   const fall=ask||!prev?1:reveal;
   const col=last?C:i===travel?B:isOp?M:F;
   const offset=last?16:prev?9:0;
   let tx=x,ty=offset*(1-reveal),size=1;
   if(!ask&&i===travel){
     tx=blend(Math.min(sum*.4,wd*.34),x,ease(p/.34));ty=-39*(1-ease(p/.34));
   }
   if(last)size=.78+reveal*.22;
   let body=fraction[i]?frac(fraction[i][1],fraction[i][2],0,0,sz*.71,col):textAt(0,1,v,sz,col,1500,true);
   if(last&&!ask)body+=line(-len/2,h*.41,blend(-len/2,len/2,ease((p-.54)/.12)),h*.41,C,2.6);
   if(last&&!ask&&p<.445)s+=block(x,0,textAt(0,0,'?',sz,M,100,true),1-ease((p-.37)/.07));
   if(last&&ask)body=box(-27,-31,54,62,'var(--tint)',A,11)+body;
   s+=block(tx,ty,body,last?reveal:ask?1:prev&&i!==travel?fall:.93+.07*reveal,size);
   x+=len/2;
 });
 if(prev&&!ask&&p<.19&&travel<0)s+=block(0,-14-ease(p/.19)*21,textAt(0,0,prev[2],sz*.67,B,300,true),1-ease(p/.17));
 return svg(wd,h,block(wd/2,h/2,s,1,ratio),lhs+' '+sign+' '+(ask||p<.48?'?':rhs))
}
function firstAnim(k,p){
 const z=ease((p-.08)/.37),f=ease((p-.13)/.21),cross=ease((p-.34)/.15);
 let s='';
 if(k===0&&mode!==2){
  s+=textAt(102,56,"75%",40,C,130,true);
  s+=arrow(173,231,56,M,.5+z*.5);
  for(let i=0;i<4;i++){
    const t=ease((p-i*.06)/.24),x=263+55*i;
    s+=box(x,33,49,46,S,L,7)+block(0,0,box(x,33,49,i<3?46:0,A,'none',7),.74+.26*t);
    s+=textAt(x+24.5,56,'12',21,i<3?'var(--ink)':M,41,false,true)
  }
  s+=arrow(504,554,56,M,.64+z*.36)+block(611,56,frac('3','4',0,0,29,C),.95+z*.05);
  return s;
 }
 if(k===1||mode===2&&k===0){
  s+=textAt(150,56,'36',37,B,100,true)+textAt(216,56,'÷',37,M,70,true)+frac('9','8',270,56,30,G);
  s+=arrow(318,381,56,M,z);
  s+=block(0,0,textAt(440,56,'36',37,B,90,true)+textAt(503,56,f>.49?'×':'÷',37,M,70,true)+frac('9','8',566,56,30,C,f),.4+z*.6);
  s+=strike(440,56,50,31,cross)+strike(566,75,25,23,cross)+block(0,0,textAt(437,21,'4',24,B,55,true)+textAt(603,76,'1',24,C,50,true),cross);
  return s
 }
 if(k===2){
  s+=textAt(116,56,'1 −',34,F,100,true)+frac('2','3',198,56,29,B)+textAt(249,56,'÷',34,M,70,true)+frac('5','6',300,56,29,G);
  s+=arrow(345,394,56,M,z)+textAt(445,56,'1 −',34,F,100,true)+frac('2','3',511,56,29,B)+textAt(562,56,f>.49?'×':'÷',34,M,70,true)+frac('5','6',613,56,29,C,f);
  s+=strike(511,74,27,25,cross)+strike(613,38,26,23,cross)+block(0,0,textAt(483,88,'1',22,B,50,true)+textAt(639,21,'2',22,C,50,true),cross);
  return s
 }
 if(k===3){
  const x=585-364*z;
  return textAt(91,56,'32',37,B,100,true)+textAt(295,56,'=',32,M,100,true)+frac('x','5',390,56,30,C)+block(x,56,textAt(0,0,(z<.5?'+':'−')+' 12',34,G,190,true),1,1-Math.sin(z*Math.PI)*.36);
 }
 for(let j=0;j<5;j++)s+=block(89+j*110,26,box(0,0,102,50,j===0?'var(--tint)':S,j===0?A:L)+textAt(51,25,'20',26,j===0?A:F,90,true),j===0?1:ease((p-.055*j)/.19));
 return s+path('M89 80v8h542v-8',M,1.8)+textAt(360,101,'x',21,C,100,true)
}
function tiles(labels,k,p,kind="flow"){
 const n=labels.length,small=compact.matches,step=660/n,groupPair=q.g===2&&kind==="pair",z=ease(p/.45),active=k%n;
 let s='';
 for(let j=0;j<n;j++){
  const w=step-(small?42:52),x=30+(j+.5)*step,t=ease((p-j*.07)/.25),focus=groupPair||j===active;
  const col=groupPair?[B,A,G][j]:focus?C:M;
  const y=groupPair?65:56;
  let item=box(-w/2,-27,w,54,focus?S:V,focus?col:L,10,focus?1.7:1);
  item+=textAt(0,0,labels[j],small?31:25,focus?col:F,w-15,true);
  if(groupPair)item+=textAt(0,-44,'PQR'[j],20,col,200,false,true);
  s+=block(x,y+5*(1-t),item,.66+.34*t);
  if(j<n-1){
   if(kind==='flow')s+=arrow(x+w/2+9,x+step-w/2-10,y,M,.4+.6*t);
   else s+=textAt(x+step/2,y,q.g===2?'?':'·',27,M,40,true)
  }
 }
 return s;
}
function sequence(k,p){
 let list=q.args[0].split(','),delta=q.args[1]?.split(',')||[],s='',n=list.length,odd=q.vis==='odd',step=642/(n-1),first=39;
 const phases=[[2,'14',2],[7,'179',3]],found={16:phases,17:[[8,'47',0],[9,'44',2]],18:[[5,'1441',1],[6,'10081',2]],19:[[5,'41',1],[7,'140',2]],20:[[5,'21/43',1],[6,'28/57',2]],21:[[5,'229',2],[6,'471',3]],23:[[8,'26',0],[9,'210',1]],24:[[10,'890',1],[11,'884',3]],25:[[4,'59',1],[8,'289',2]]};
 found[19]=[[1,'3',1],[6,'76',2],[7,'140',3]];
 let known=found[which]||[],z=ease(p/.54);
 if(odd){
  for(let i=0;i<n-2;i++){
    const x=first+i*step,y=i%2?77:36,dir=i%2?1:-1;
    s+=path('M'+x+' '+y+' q'+step+' '+(dir*41)+' '+(step*2)+' 0',i%2?G:B,2.3,'none','pathLength="1" stroke-dasharray="1" stroke-dashoffset="'+(.7*(1-z))+'"')
  }
 }
 for(let i=0;i<n;i++){
  const x=first+i*step,y=odd?(i%2?77:36):delta.length?77:56,high=/[ABC?]/.test(list[i])||(which===25&&i===4);
  const solved=known.find(([pos,v,j])=>pos===i&&(mode===2?p>.55:k>j||k===j&&p>.57));
  const col=solved?C:high?G:odd?(i%2?G:B):F;
  if(!odd&&i>0){
    const a=x-step,show=which!==25||i!==4&&i!==5||solved||k>1||p>.6&&k===1;
    if(delta.length&&show){
      let v=ease((p-i*.023)/.31);
      if(mode!==2&&which===16&&((k<2&&i<=3)||(k<3&&i===7)))v=0;
      if(mode!==2&&which===18&&i>=5&&k<i-4)v=0;
      if(mode!==2&&which===21&&i>=5&&k<i-3)v=0;
      s+=path('M'+(a+9)+' '+(y-24)+'q'+((step-18)/2)+' -30 '+(step-18)+' 0',B,2,'none','pathLength="1" stroke-dasharray="1" stroke-dashoffset="'+(1-v)+'"');
      s+=block(x-step/2,18,textAt(0,0,delta[i-1],21,B,step-5,true),v)
    }else if(!delta.length)s+=line(a+step*.38,y,a+step*.62,y,L,2);
  }
  const w=Math.min(80,step*(odd?.84:.82));
  s+=box(x-w/2,y-21,w,42,solved?'var(--tint)':S,high?col:L,9);
  s+=textAt(x,y,solved?solved[1]:list[i],26,col,w-6,true);
 }
 return s
}
function bars(k,p){
 let items=q.args.map(a=>a.split('=')),values=items.map(a=>+a[1]),max=Math.max(...values),s='';
 items.forEach(([name,val],i)=>{
  const y=22+i*34,color=which===53?[R,B,A][i]:[A,B,G][i];
  const t=ease((p-.045*i)/.38),w=380*values[i]/max;
  s+=textAt(112,y,name,20,F,180,false,true)+box(214,y-9,380,19,S,'none',5);
  const a=mode===2||k===2?ease(p/.24):k===3?1:0,b=mode===2||k===2?ease((p-.27)/.25):k===3?1:0;
  const moved=which===36?[3*a-2*b,-3*a,2*b][i]:0;
  let current=w+380*moved/max;
  s+=box(214,y-9,current,19,color,'none',5);
  if(max<=12)for(let j=1;j<max;j++)s+=line(214+380*j/max,y-9,214+380*j/max,y+10,V,2);
  const v=+val+Math.round(moved);
  s+=block(644,y,textAt(0,0,which===36&&((k===3||mode===2)&&p>.55)?6*v:v,23,color,75,true),.68+.32*t);
 });
 return s;
}
function road(k,p){
 const [type,D,a,b]=q.args;
 let s='',progress=clamp((k+ease(p/.62))/(mode===2?q.quick.length:q.steps.length)),meet=type==='meet',route=type==='route';
 const xx=v=>75+570*clamp(v),factor=meet?150:110;
 function car(x,y,col,reverse=false){
   let body=path('M-21 3v-9l9-3 7-10h16l6 11 6 3v8Z',col,2,col)+dot(-12,4,5,F)+dot(13,4,5,F)+box(-5,-16,14,7,V,'none',2);
   return '<g transform="translate('+x+' '+y+') scale('+(reverse?-1:1)+' 1)">'+body+'</g>'
 }
 if(route){
   const progressX=progress<=.5?progress*2/3:1/3+(progress-.5)*4/3;
   s+=line(75,67,265,67,B,5)+line(265,67,645,67,A,5)+dot(265,67,6,F)+car(xx(progressX),57,G)+textAt(165,95,'⅓ · 40 km/jam',20,B,180)+textAt(457,95,'⅔ · 80 km/jam',20,A,295)+textAt(360,17,'Jeda 30 menit',20,G,400);
 }else{
   const points=meet?[0,90,110,110,150]:[0,0,60,70,110];
   const minute=mode===2?progress*factor:blend(points[k],points[k+1],ease(p/.62));
   const da=meet?(minute-Math.min(20,Math.max(0,minute-90))):24+minute*.6;
   const db=meet?280-Math.max(0,minute-30)*1.25:(minute-Math.min(10,Math.max(0,minute-60)))*.9;
   const x=xx(da/+D),y=xx(db/+D);
   s+=line(75,51,645,51,L,3)+line(75,88,645,88,L,3)+line(75,51,x,51,B,4)+line(meet?645:75,88,y,88,A,4);
   s+=car(x,42,B)+car(y,79,A,meet)+textAt(165,12,'A · '+a+' km/jam',18,B,235)+textAt(546,12,'B · '+b+' km/jam',18,A,232);
   const paused=meet?minute>=90&&minute<=110:minute>=60&&minute<=70;
   s+=textAt(360,102,paused?(meet?'A berhenti':'B berhenti'):Math.round(minute)+' menit sejak '+(meet?'A':'B')+' berangkat',17,paused?G:M,440)
 }
 return s
}
