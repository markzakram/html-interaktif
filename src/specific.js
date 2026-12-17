function special(k,p){
 let s='';
 const fast=mode===2,z=ease(p/.47),atEnd=k===(fast?q.quick:q.steps).length-1;
 if(which===26){
  const x1=94,x2=626,mid=360,qx=mid+55*z;
  s+=line(x1,55,x2,55,M,3);
  for(let [x,v,col] of [[x1,'2025/2026',F],[x2,'2027/2028',F],[mid,'P',A],[qx,'Q',B]])if(v!=='P'||atEnd)s+=dot(x,55,6,col)+textAt(x,v==='Q'?25:82,v,22,col,155,true);
  s+=line(x1,55,qx,55,B,2)+line(qx,55,x2,55,G,2);
  s+=textAt(360,103,'Sketsa · selisih diperbesar',15,M,500);
  return s
 }
 if(which===34){
  const r=.65+z*.35;
  s+=block(150,42,box(-28.8,-28.8,57.6,57.6,S,B,0,2.4)+line(-28.8,-28.8,28.8,28.8,B),k===0?r:1);
  s+=block(350,42,box(-38.4,-21.6,76.8,43.2,S,A,0,2.4),k===1||k===2?r:1);
  s+=block(555,42,path('M-43.2 38.4h86.4l-86.4 -76.8Z',G,2.4,S)+path('M-43.2 28.4h10v10',G),k===3?r:1);
  return s+[150,350,555].map((x,i)=>textAt(x,97,'PQR'[i]+(atEnd&&p>.5?' = 144':'  ·  '+['d = √288','K = 50','c = √580'][i]),20,[B,A,G][i],175,true)).join('')
 }
 if(which===7){
  const pairs=[[1,60],[2,30],[3,20],[4,15],[5,12],[6,10]];
  for(let j=0;j<6;j++){
   const x=75+j*114,bad=j===1||j===5,good=j===4,show=k>0||fast;
   s+=box(x-50,33,100,45,good&&show?'var(--tint)':S,good&&show?A:L);
   s+=textAt(x,55,pairs[j].join(' × '),22,show&&good?A:F,94,true);
   if(bad&&show)s+=strike(x,55,83,27,z);
  }
  return s+textAt(360,14,'Pasangan faktor 60',19,M,500)+textAt(360,99,k>0||fast?'Angka yang dicoret masih berbagi faktor 2':'Periksa FPB setiap pasangan',17,M,550)
 }
 if(which===38){
  const W=594,left=63,vals=[8,6,16],labels=['Kerja','Jeda','Sisa waktu'];
  let x=left;
  for(let i=0;i<3;i++){
   const w=W*vals[i]/30,c=[B,G,A][i];
   s+=box(x,34,w-4,43,S,c,7)+textAt(x+w/2,55,i===2&&k===0&&!fast?'?':vals[i]+' hari',22,c,w-16,false,true)+textAt(x+w/2,95,labels[i],18,M,w);
   x+=w;
  }
  return s+textAt(360,14,'Tenggat 30 hari',19,F,480)+dot(left+W*(k===0?z*14/30:14/30+16/30*z),34,5,F)
 }
 if(which===39){
  const full=fast||k>1,f=full?1/6+5*z/6:k===0?z/6:1/6;
  s+=box(110,93-76*f,171,76*f,'var(--tint)','none',0)+line(110,93-76*f,281,93-76*f,A,2)+path('M108 10v85h175V10',F,3);
  for(let i=1;i<12;i++)s+=line(110,93-76*i/12,i%3?116:124,93-76*i/12,M,1);
  s+=textAt(481,24,'A   +3 bagian/jam',21,B,375)+textAt(481,56,k===0&&!fast?'B   belum dibuka':'B   +2 bagian/jam',21,A,375)+textAt(481,88,'Bocor   −1 bagian/jam',21,R,375);
  return s+textAt(198,107,'Bak = 12 bagian',16,M,245)
 }
 if(which===48){
  const values=[20,15,12.25,12.25,12.25],amount=fast?12.25:blend(values[Math.max(k-1,0)],values[k],z),vol=fast||k>=3?40+9*z:40;
  const w=410;
  s+=box(140,36,w*vol/49,40,S,L,6)+box(140,36,w*amount/49,40,G,'none',6);
  s+=textAt(350,16,'Gula dan volume total larutan',19,F,495);
  const sugar=(Math.round(amount*100)/100).toLocaleString('id-ID');
  return s+textAt(216,97,sugar+' L gula',20,G,200,true)+textAt(479,97,Math.round(vol)+' L larutan',20,B,250,true)
 }
 if(which===52){
  const book=(ch,x,y,c)=>box(x-30,y-25,60,50,S,c,7,2)+textAt(x,y,ch,23,c,48,false,true);
  const chars='CEDF',x=162;
  for(let i=0;i<4;i++)s+=book(chars[i],x+135*i,53,i===3?M:B);
  for(let j=0;j<5;j++)s+=line(x-67.5+135*j,31,x-67.5+135*j,76,M,1.5);
  if(fast||k>=2)s+=block(0,0,book('A',229.5,53,G)+book('B',499.5,53,A),z);
  return s+textAt(360,101,'Contoh urutan relatif C, E, D',18,M,455)
 }
 if(which===54){
  const a=['06.00','06.06','06.12'],d=[18,24,30],base=fast?-18:0,horizon=fast||k>=2?342:108;
  for(let j=0;j<3;j++){
    const y=22+34*j,c=[B,A,G][j];
    s+=textAt(88,y,'ABC'[j]+' · '+a[j],19,c,155)+line(190,y,655,y,L,2);
    for(let u=fast?-18:j*6;u<=horizon;u+=d[j]){
      const x=190+465*(u-base)/(horizon-base);
      s+=dot(x,y,4.5,c);
    }
  }
  const tt=atEnd?342:fast?-18:54,xx=190+465*(tt-base)/(horizon-base);
  return s+block(xx,7,box(-9,0,18,atEnd||fast?100:65,'none',F,8,2),z)
 }
 if(which===56){
  const heights=Array.from({length:20},(_,j)=>17+3*j);
  heights.forEach((h,i)=>{
    const x=90+i*28,closed=i>6&&i<11,c=closed?R:[3,15].includes(i)?B:A;
    s+=block(x,86,box(-9,-h,18,h,c,'none',3),closed?.5:.95);
    if(closed)s+=strike(x,86-h/2,22,h,z);
    if([0,3,7,10,15,19].includes(i))s+=textAt(x,102,i+1,17,c,38)
  });
  return s+textAt(205,16,'Baris 8–11 ditutup',19,R,300)
 }
 if(which===59){
   const changed=atEnd&&(p>.28||fast),cnt=changed?[2,7,10,5]:[4,7,10,3],colors=[B,G,A,M];
   for(let i=0;i<24;i++){
     const j=i<cnt[0]?0:i<cnt[0]+7?1:i<cnt[0]+17?2:3;
     const x=49+27*i,col=colors[j];
     s+=box(x-11,38,22,32,S,col,3,1.7);
     if(i===11||i===12)s+=line(x,21,x,33,F,2)+textAt(x,11,i+1,16,F,26);
   }
   for(let j=0;j<4;j++)s+=textAt(119+160*j,94,(60+10*j)+' × '+(k<2&&!fast&&j===1?'a':k<2&&!fast&&j===2?'b':cnt[j]),20,colors[j],135,true);
   return s;
 }
 return ''
}
