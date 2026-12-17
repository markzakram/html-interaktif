function state(){return states[which]??=( {pos:0,reached:0,solved:[],given:[],wrong:{},draft:{},result:[],hint:false} )}
function strategy(){
 const n=(which*7+Math.floor(which/4)+1)%3;
 const a=q.concept.slice(2,4);a.splice(n,0,q.concept[1]);return {choices:a,right:n}
}
function taskChoices(){
 const j=state().pos;
 if(j===0)return strategy();
 if(j===q.steps.length)return {choices:q.options,right:q.correct};
 return null;
}
function guideNote(msg,tone=''){
 $('feedback').hidden=!msg;$('feedback').className='response '+tone;$('feedback').textContent=msg;
}
function numberValue(v){
 v=String(v).replaceAll('−','-').replaceAll('{,}',',').replaceAll('\\,','').replaceAll('\\!','').replaceAll(' ','').replaceAll(',','.').replaceAll('\\dfrac','\\frac');
 const f=v.match(/^(-?)\\frac(?:\{(-?\d+)\}|(\d))(?:\{(-?\d+)\}|(\d))$/);
 if(f)v=f[1]+(f[2]||f[3])+'/'+(f[4]||f[5]);
 if(!/^-?(?:\d+(?:\.\d+)?|\.\d+)(?:\/-?\d+)?$/.test(v))return null;
 const [a,b='1']=v.split('/');let d=a.includes('.')?10**a.split('.')[1].length:1;
 const u=Number(a.replace('.','')),w=Number(b)*d;
 if(!w||!Number.isSafeInteger(u)||!Number.isSafeInteger(w))return null;
 return [BigInt(u),BigInt(w)]
}
function mathAnswer(){
 if($('numbers').hidden||mode!==1)return;
 const value=field.getValue("latex"),[title,lhs,expected,tip]=q.steps[state().pos-1];
 const given=numberValue(value),correct=numberValue(expected);
 if(!given){guideNote('Isi satu angka atau pecahan dengan penyebut selain nol. Contoh penulisan 0,5 atau 1/2.','bad');return}
 if(given[0]*correct[1]===given[1]*correct[0]){solveStep(false);return}
 const sign=given[0]*correct[1]*correct[0]*given[1]<0n;
 guideNote(sign?'Periksa lagi tanda positif atau negatifnya.':'Belum tepat. '+(expected.includes('/')?'Pertahankan pecahan secara tepat tanpa pembulatan. ':'')+'Hitung ulang atau buka petunjuk.','bad')
}
function solveStep(given){
 const s=state(),j=s.pos;s.solved[j]=true;s.given[j]=given;s.hint=false;
 if(j===q.steps.length){
   done.add(which);save('done',[...done]);nav(true);
   if(!given){answers[which]=q.correct;showPick()}
 }
 showGuide()
}
function enterStep(j){
 const s=state();s.pos=j;s.reached=Math.max(s.reached,j);s.hint=false;showGuide();
 if(compact.matches&&$('guided').getBoundingClientRect().top<0)$('modes').scrollIntoView({block:'start'});
}
function showGuide(){
 const s=state(),j=s.pos,n=q.steps.length,solved=!!s.solved[j],last=j===n,step=j?q.steps[j-1]:null;
 const picks=taskChoices();
 $('part').textContent=j===0?'Pilih strategi':last?'Langkah '+n+' / '+n+' · Simpulan':'Langkah '+j+' / '+n;
 $('trail').innerHTML=['Strategi',...q.steps.map((r,i)=>''+(i+1))].map((label,i)=>'<button data-part="'+i+'" title="'+(i?esc(q.steps[i-1][0]):'Strategi')+'" aria-current="'+(j===i)+'" '+(i>s.reached?'disabled':'')+'>'+(s.solved[i]?(s.given[i]?'◦ ':'✓ '):'')+label+'</button>').join('');
 $('task').textContent=step?step[0]+(solved?'':last?' · Pilih jawaban akhir':' · Berapa hasilnya?'):q.concept[0];
 $('taskDiagram').hidden=!j||!solved;
 if(j&&solved)$('taskDiagram').innerHTML=diagram(j-1,1,false);
 $('formula').hidden=!step;
 if(step)$('formula').innerHTML=equation(step,1,null,!solved);
 $('actions').hidden=!picks;
 $('actions').innerHTML=picks?picks.choices.map((v,i)=>'<button data-choice="'+i+'" '+(solved?'disabled':'')+' class="'+(solved&&i===picks.right?'ok':s.wrong[j]===i?'bad':'')+'"><span class="letter">'+lt(i)+'</span>'+esc(v)+(solved&&i===picks.right?ico("check"):'')+'</button>').join(''):'';
 $('numbers').hidden=!!picks||solved;
 field.readOnly=$('numbers').hidden;
 if(!$('numbers').hidden){field.setValue(s.draft[j]||'',{silenceNotifications:true});field.setAttribute('aria-label','Hasil dari '+step[1])}
 else field.blur();
 $('hint').hidden=solved;$('reveal').hidden=solved;$('continue').hidden=!solved;
 $('continue').innerHTML=(last?which===59?'Ke soal pertama':'Soal berikutnya':'Lanjut')+ico('right');
 if(solved){
   const msg=j?step[3]:q.concept[4];
   const status=last?'Selesai. Jawaban '+lt(q.correct)+' adalah '+step[2]+'. ':s.given[j]?'Pembahasan. ':'Tepat. ';
   guideNote(status+msg+(last?' Kamu menyelesaikan '+(n+1-s.given.filter(Boolean).length)+' dari '+(n+1)+' tahap tanpa membuka jawabannya.':''),s.given[j]?'':'ok')
 }else if(s.hint)helpGuide();
 else guideNote('')
}
function helpGuide(){
 const s=state(),j=s.pos;s.hint=true;
 const r=q.steps[j-1],msg=!j?q.concept[4]:j===q.steps.length?q.why:r[3];
 guideNote('Petunjuk · '+msg)
}
function useKey(k){
 if($('numbers').hidden||mode!==1)return;
 field.focus();
 if(k==='back')field.executeCommand("deleteBackward");
 else if(k==='/')field.insert("\\frac{#@}{#?}");
 else field.executeCommand(["typedText",k]);
 state().draft[state().pos]=field.getValue('latex');
}
function typeMath(e){
 if($('numbers').hidden||e.isComposing)return;
 let k=e.key;
 if(k==='Enter'&&e.target.closest('button')&&!e.target.closest('#pad'))return;
 if(!/^[0-9.,\/-]$/.test(k)&&!['Backspace','Enter'].includes(k))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(k==='Enter')mathAnswer();else useKey(k==='Backspace'?'back':k==='.'?',':k)
}
function setupGuide(){
 field=new MathfieldElement();field.id='mathInput';field.mathVirtualKeyboardPolicy='manual';field.smartMode=false;
 field.setAttribute('autocomplete','off');$('fieldHolder').append(field);field.menuItems=[];
 field.addEventListener("input",()=>{if(mode===1&&!$('numbers').hidden)state().draft[state().pos]=field.getValue('latex')});
 $('pad').innerHTML=['1','2','3','4','5','6','back','7','8','9','0',',','-','/'].map(k=>'<button data-key="'+k+'" class="'+(/^\d$/.test(k)?'':'special')+'" aria-label="'+(k==='back'?'Hapus satu karakter':k==='/'?'Pecahan':k)+'">'+(k==='back'?ico('del'):k==='-'?'−':k)+'</button>').join('');
 $('pad').onpointerdown=e=>e.preventDefault();
 $('pad').onclick=e=>{const b=e.target.closest('button');if(b)useKey(b.dataset.key)};
 $('check').onclick=mathAnswer;$('erase').onclick=()=>{field.setValue('');state().draft[state().pos]='';guideNote('');field.focus()};
 $('actions').onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const s=state(),i=+b.dataset.choice;if(i===taskChoices().right){solveStep(false);return}
   s.wrong[s.pos]=i;showGuide();guideNote('Belum tepat. '+(s.pos?q.why:q.concept[4])+' Coba pilihan lain.','bad');
 };
 $('trail').onclick=e=>{const b=e.target.closest('button');if(b)enterStep(+b.dataset.part)};
 $('hint').onclick=helpGuide;$('reveal').onclick=()=>solveStep(true);
 $('continue').onclick=()=>{const j=state().pos;if(j===q.steps.length)pickTopic((which+1)%data.length);else enterStep(j+1)};
 $('restart').onclick=()=>{delete states[which];showGuide()}
}
