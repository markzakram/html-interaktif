
// The exercise shares its question and quantities with both animated paths.
const field=new MathfieldElement();
field.id="mathInput";field.mathVirtualKeyboardPolicy="manual";
field.smartMode=false;field.setAttribute("autocomplete","off");
field.setAttribute("aria-label","Pecahan paling sederhana");
$("fieldHolder").append(field);field.menuItems=[];
const gcd=(a,b)=>b?gcd(b,a%b):a;
const product=arr=>arr.reduce((a,v)=>a*v,1);
const originalFactors=[lesson.fraction[0],lesson.baseNumber,lesson.divisor[1],lesson.fraction[1],lesson.divisor[0]];
const state={pos:0,passed:0,written:["","","",""],factors:originalFactors.slice(),history:[],selected:-1};
const messages=[
 "Masukkan pembilang, tekan /, lalu masukkan penyebut.",
 "Pilih salah satu dari tiga bilangan di atas.",
 "Kamu boleh memilih urutan sendiri. Nilai pecahan harus tetap sama.",
 "Tulis hasil perkalian di dalam kotak, lalu tekan Periksa."
];
const swapButtons=[...document.querySelectorAll("[data-swap]")];
const keys=[],terms=[];
const reduced=()=>window.matchMedia("(prefers-reduced-motion:reduce)").matches;
function speak(txt,tone=""){
 $("feedback").textContent=txt;$("feedback").dataset.tone=tone;
}
function solved(){return state.passed>state.pos}
function summary(){
 $("countDone").textContent=state.passed+" / "+lesson.follow.length;
 $("fillProgress").style.width=state.passed*25+"%";
 const done=state.factors.slice(0,3).filter(x=>x>1).join(" × ");
 const saved=["75% = 3/4","÷ 9/8  →  × 8/9",done+"  (penyebut 1)","C  ·  32"];
 const menu=$("guideParts");menu.replaceChildren();
 lesson.follow.forEach(({title},i)=>{
   const btn=document.createElement("button");btn.className="part";
   const known=i<state.passed;
   if(i===state.pos){btn.classList.add("active");btn.setAttribute("aria-current","step")}
   if(known)btn.classList.add("visited");
   btn.disabled=i>state.passed;
   btn.innerHTML='<span class="num">'+(known?"✓":i+1)+'</span><span class="info"><span class="name">'+title+'</span><span class="start">'+(known?saved[i]:i===state.pos?"Sedang dikerjakan":i>state.passed?"Belum terbuka":"Siap dikerjakan")+'</span></span>';
   btn.onclick=()=>{if(state.pos!==i)toExercise(i);if($("practicePanel").getBoundingClientRect().top< -10)$("practicePanel").scrollIntoView({block:"start"})};
   menu.append(btn);
 });
 const h=$("history");h.replaceChildren();
 const line=document.createElement("strong");line.textContent=state.history.length?"Faktor yang dicoret":"Catatan";h.append(line);
 if(!state.history.length){
   const p=document.createElement("p");p.textContent=state.pos===0&&!solved()?"Ketik pecahan langsung di kotak jawaban. Kamu juga bisa memakai papan angka.":"Kamu bisa berganti mode tanpa kehilangan langkah selama halaman ini terbuka.";h.append(p);
 }else{
   state.history.forEach(x=>{const p=document.createElement("p");p.textContent=x.note;h.append(p)});
 }
 const stage=state.pos;
 $("guideBack").disabled=stage===0;
 $("hint").hidden=solved();
 $("undo").hidden=stage!==2||(!state.history.length&&state.selected===-1);
 $("guideNext").disabled=!solved()&&(stage===1||stage===2);
 $("guideNext").textContent=solved()?(stage===3?"Lihat cara cepat":"Lanjut →"):(stage===0||stage===3?"Periksa":"Lanjut →");
}
function doneNow(){
 state.passed=Math.max(state.passed,state.pos+1);
 if(state.pos===0||state.pos===3){field.readOnly=true;field.blur();$("pad").hidden=true}
 if(state.pos===3){showExercise();return}
 summary();speak(lesson.follow[state.pos].explain,"ok");
}
function readFraction(str){
 const compact=str.replaceAll(" ","").replace(/\\[dt]frac/g,"\\frac").replace(/[{}]/g,c=>c);
 let m=compact.match(/^\\frac(?:\{(\d+)\}|(\d))(?:\{(\d+)\}|(\d))$/);
 if(m)return [Number(m[1]||m[2]),Number(m[3]||m[4])];
 m=compact.match(/^(\d+)\/(\d+)$/);
 return m?[Number(m[1]),Number(m[2])]:null;
}
function evaluateEntry(){
 if(mode!=="follow"||![0,3].includes(state.pos)||solved())return;
 const value=field.getValue("latex").trim();
 state.written[state.pos]=value;
 if(state.pos===0){
   const p=readFraction(value);
   if(!p||p.some(x=>!Number.isSafeInteger(x)))return speak("Isi pembilang dan penyebut dengan bilangan bulat. Tekan / untuk membuat pecahan.","error");
   if(p[1]===0)return speak("Penyebut tidak boleh nol. Coba periksa lagi angka di bawah garis.","error");
   if(BigInt(p[0])*100n!==BigInt(p[1])*BigInt(lesson.percent))return speak("Pecahannya belum senilai dengan 75/100. Bagi pembilang dan penyebut dengan angka yang sama.","error");
   if(gcd(...p)>1)return speak("Nilainya sudah benar. Sederhanakan lagi dengan membagi kedua angka dengan "+gcd(...p)+".","hint");
   state.written[0]="\\frac{3}{4}";field.setValue(state.written[0],{silenceNotifications:true});doneNow();
 }else{
   const clean=value.replace(/[{} ]/g,"").replace(",",".");
   if(!/^\d+(\.0+)?$/.test(clean))return speak("Masukkan hasil akhirnya dalam bentuk bilangan bulat.","error");
   const answer=Number(clean);
   if(answer!==lesson.result){
     if(answer===36)return speak("36 adalah nilai 75% dari 48. Pembagian dengan 9/8 masih perlu diperhitungkan.","error");
     return speak("Periksa lagi perkalian "+remaining()+". Pastikan semua faktor yang tersisa ikut dihitung.","error");
   }
   doneNow();
 }
}
for(const k of ["1","2","3","4","5","6","7","8","9","0","/","back"]){
 const b=document.createElement("button");b.type="button";b.dataset.key=k;
 b.textContent=k==="back"?"⌫":k;
 if(k==="back"||k==="/")b.setAttribute("aria-label",k==="back"?"Hapus satu karakter":"Buat pecahan");
 b.onpointerdown=e=>e.preventDefault();
 b.onclick=()=>{
   if(solved())return;
   field.focus();
   if(k==="back")field.executeCommand("deleteBackward");
   else if(k==="/")field.insert("\\frac{#@}{#?}");
   else field.executeCommand(["typedText",k]);
   state.written[state.pos]=field.value;
 };
 keys.push(b);$("pad").append(b);
}
const erase=document.createElement("button");erase.textContent="Bersihkan";erase.className="clearEntry";
erase.onclick=()=>{field.setValue("");state.written[state.pos]="";field.focus();speak(messages[state.pos])};
$("pad").append(erase);
// Route physical keys through the same MathLive commands as the number pad.
// The first keystroke can arrive before the editable shadow input gains focus.
window.addEventListener("keydown",event=>{
 if(mode!=="follow"||solved()||![0,3].includes(state.pos)||event.metaKey||event.ctrlKey||event.altKey||event.isComposing)return;
 const key=event.key==="Backspace"?"back":event.key;
 const btn=keys.find(b=>b.dataset.key===key);
 if(btn){
   event.preventDefault();event.stopImmediatePropagation();
   if(!btn.disabled)btn.click();
 }else if(key==="Enter"&&(event.target===field||event.target===document.body)){
   event.preventDefault();event.stopImmediatePropagation();evaluateEntry();
 }
},true);
field.addEventListener("input",()=>{
 if(mode!=="follow"||solved())return;
 state.written[state.pos]=field.value;
 if($("feedback").dataset.tone==="error")speak(messages[state.pos]);
});
field.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();evaluateEntry()}});
let flipMotion=null;
function finishFlip(){
 if(flipMotion){flipMotion.progress(1);flipMotion=null}
}
function formatFlip(){
 const good=state.passed>=2;
 $("numerator").textContent=good?"8":"9";$("denominator").textContent=good?"9":"8";$("sign").textContent=good?"×":"÷";
 swapButtons.forEach((b,i)=>{b.disabled=good;b.classList.toggle("correct",good&&i===2);b.classList.remove("incorrect")});
 swapButtons[2].setAttribute("aria-label",good?"Delapan per sembilan":"Sembilan per delapan");
}
swapButtons.forEach((b,i)=>b.onclick=()=>{
 if(solved()||state.pos!==1||flipMotion)return;
 swapButtons.forEach(el=>el.classList.remove("incorrect"));
 if(i!==2){
    b.classList.add("incorrect");
    speak(i===0?"Pecahan 3/4 berasal dari 75%. Cari pecahan setelah tanda bagi.":"Angka 48 adalah faktor yang dikalikan. Perhatikan bilangan setelah tanda bagi.","error");return;
 }
 doneNow();swapButtons.forEach(el=>{el.disabled=true});b.classList.add("correct");
 if(reduced()){formatFlip();return}
 const n=$("numerator"),d=$("denominator"),sign=$("sign");
 const dy=d.getBoundingClientRect().top-n.getBoundingClientRect().top;
 flipMotion=gsap.timeline({onComplete:()=>{
   gsap.set([n,d,sign],{clearProps:"transform,opacity"});formatFlip();flipMotion=null;
 }});
 flipMotion.to(n,{x:22,duration:.39,yoyo:true,repeat:1,ease:"sine.inOut"},0)
  .to(d,{x:-22,duration:.39,yoyo:true,repeat:1,ease:"sine.inOut"},0)
  .to(n,{y:dy,duration:.78,ease:"sine.inOut"},0)
  .to(d,{y:-dy,duration:.78,ease:"sine.inOut"},0)
  .to(sign,{opacity:0,scale:.5,duration:.3},0)
  .call(()=>{sign.textContent="×"},[],.32)
  .to(sign,{opacity:1,scale:1,duration:.35},.36);
});
const remaining=()=>state.factors.slice(0,3).filter(n=>n>1).join(" × ");
function showFactors(old=null,miss=[]){
 const f=state.factors;
 terms.forEach((btn,i)=>{
   btn.className="factor";btn.disabled=f[i]===1||solved();
   const changed=old&&old[i]!==f[i];
   btn.classList.toggle("changed",solved()?f[i]!==1:Boolean(changed));
   btn.classList.toggle("incorrect",miss.includes(i));
   btn.setAttribute("aria-pressed",String(state.selected===i));
   btn.setAttribute("aria-label",(i<3?"Pembilang ":"Penyebut ")+f[i]);
   btn.replaceChildren();
   const current=document.createElement("span");current.textContent=f[i];btn.append(current);
   if(changed&&!reduced()){
     const last=document.createElement("span");last.className="was";last.textContent=old[i];last.setAttribute("aria-hidden","true");btn.append(last);
     const line=document.createElement("i");line.className="redLine";last.append(line);
     gsap.timeline().fromTo(line,{scaleX:0},{scaleX:1,ease:"power2.inOut",duration:.32})
       .to(last,{y:-15,opacity:0,duration:.23},.42)
       .fromTo(current,{opacity:0,y:8},{opacity:1,y:0,duration:.26},.53);
   }
 });
 const entry=state.history.at(-1);
 $("working").replaceChildren(...(entry?entry.pair:[]).map(t=>{
   const item=document.createElement("span");item.textContent=t;return item;
 }));
}
function selectFactor(i){
 if(state.pos!==2||solved()||state.factors[i]===1)return;
 const f=state.factors,prev=state.selected;
 if(prev===i||prev===-1||(i<3)===(prev<3)){
   state.selected=prev===i?-1:i;showFactors();summary();
   if(state.selected<0)speak(messages[2]);
   else if(prev>=0)speak("Pilih satu faktor di setiap sisi garis pecahan. Sekarang cari pasangan untuk "+f[i]+".","hint");
   else speak("Kamu memilih "+f[i]+". Pilih pasangannya di "+(i<3?"bawah":"atas")+" garis pecahan.");
   return;
 }
 const a=Math.min(i,prev),b=Math.max(i,prev),common=gcd(f[a],f[b]);state.selected=-1;
 if(common===1){
   showFactors(null,[a,b]);summary();
   speak(f[a]+" dan "+f[b]+" hanya bisa dibagi bersama dengan 1. Pilih pasangan lain.","error");return;
 }
 const old=f.slice();f[a]/=common;f[b]/=common;
 const pair=[a,b].map(k=>old[k]+" ÷ "+common+" = "+f[k]);
 state.history.push({old,pair,note:pair.join(" dan ")});
 if(product(f.slice(3))===1)doneNow();
 showFactors(old);summary();
 if(solved())speak("Penyebutnya sudah 1. Faktor yang masih perlu dikalikan adalah "+remaining()+".","ok");
 else speak("Tepat. Kedua faktor dibagi "+common+". Cari pasangan berikutnya.","ok");
}
[$("upper"),$("lower")].forEach((row,j)=>{
 for(let k=0;k<(j?2:3);k++){
   if(k){const sign=document.createElement("span");sign.textContent="×";row.append(sign)}
   const b=document.createElement("button"), index=terms.length;b.className="factor";
   b.onclick=()=>selectFactor(index);terms.push(b);row.append(b);
 }
});
$("undo").onclick=()=>{
 if(state.selected!==-1)state.selected=-1;
 else if(state.history.length){
   state.factors=state.history.pop().old.slice();state.passed=2;state.written[3]="";
 }
 showFactors();summary();speak("Langkah terakhir dibatalkan. Coba pasangan lain.");
};
function toExercise(index){
 if(index<0||index>Math.min(state.passed,3))return;
 finishFlip();state.pos=index;showExercise();
}
function showExercise(){
 const k=state.pos,ended=solved()&&k===3;
 $("guideStep").textContent="Langkah "+(k+1)+" / 4";
 $("ask").textContent=ended?"Tepat, jawabannya C.":lesson.follow[k].label;
 $("inputArea").hidden=!(k===0||k===3)||ended;
 $("flip").hidden=k!==1;$("factors").hidden=k!==2;$("completion").hidden=!ended;
 speak(solved()?lesson.follow[k].explain:messages[k],solved()?"ok":"");
 if(ended){
   $("finalFormula").textContent=remaining()+" = "+lesson.result;
   if(!reduced())gsap.fromTo($("finalFormula"),{opacity:0,scale:.92},{opacity:1,scale:1,duration:.54,overwrite:true});
 }else if(k===0||k===3){
   $("lhs").textContent=k===0?"75%":remaining();
   $("fieldRow").classList.toggle("shortAnswer",k===3);
   field.readOnly=solved();field.setAttribute("aria-label",k===0?"Pecahan paling sederhana":"Hasil perkalian");
   field.setValue(state.written[k],{silenceNotifications:true});
   $("pad").hidden=solved();keys[10].disabled=k===3;
 }else if(k===1)formatFlip();
 else showFactors();
 summary();
}
$("hint").onclick=()=>{
 let text=lesson.follow[state.pos].tip;
 if(state.pos===2){
   const f=state.factors;let pairs=[];
   for(const i of [2,0,1])for(const j of [3,4])if(gcd(f[i],f[j])>1)pairs.push([i,j]);
   const [a,b]=pairs.find(x=>x.includes(state.selected))||pairs[0];
   if(![a,b].includes(state.selected)){state.selected=-1;showFactors();summary()}
   text="Ambil "+f[a]+" di atas dan "+f[b]+" di bawah. Keduanya bisa dibagi "+gcd(f[a],f[b])+".";
 }
 if(state.pos===3)text=remaining()==="16 × 2"?"Kalikan dengan dua dengan cara menjumlahkan 16 dengan dirinya sendiri.":"Kalikan 8 dengan 2, lalu gandakan hasilnya.";
 speak(text,"hint");
};
$("guideBack").onclick=()=>toExercise(state.pos-1);
$("guideNext").onclick=()=>{
 if(!solved())return evaluateEntry();
 if(state.pos<3)toExercise(state.pos+1);else {chooseMode("fast");jump(0)}
};
$("tryAgain").onclick=()=>{
 finishFlip();Object.assign(state,{pos:0,passed:0,written:["","","",""],factors:originalFactors.slice(),history:[],selected:-1});showExercise();
};
