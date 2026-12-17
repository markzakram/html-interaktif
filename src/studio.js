const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)];
const data=JSON.parse($("db").textContent),names=["Berhitung","Deret angka","Perbandingan kuantitatif","Soal cerita"],catIcons=["calc","series","compare","book"];
const paths={
 info:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 11v5 M12 7.9v.2",
 sun:"M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
 moon:"M20.8 13A9 9 0 0 1 11 3.2a9 9 0 1 0 9.8 9.8Z",
 x:"M6 6l12 12M18 6 6 18",search:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
 list:"M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5",bars:"M5 19v-4M12 19V9M19 19V4",left:"M15 6l-6 6 6 6",right:"M9 6l6 6-6 6",
 bulb:"M9 17c0-3-4-4-4-9a7 7 0 0 1 14 0c0 5-4 6-4 9z M10 21h4 M12 17v-5l-2-2m2 2 2-2",
 video:"M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM10 9l5 3-5 3Z",pen:"M5 15 17 3q1-1 2 0l2 2q1 1 0 2L9 19l-6 2ZM14 6l4 4",bolt:"M13 2 4 14h7l-1 8 10-13h-8z",
 expand:"M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",shrink:"M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4",back:"M6 5v14M18 5 9 12l9 7z",forward:"M18 5v14M6 5l9 7-9 7z",
 replay:"M4 4v6h6M4.5 9a8.2 8.2 0 1 1 .7 8",play:"M6 4l13 8-13 8z",pause:"M7 5h2v14H7zM15 5h2v14h-2z",eye:"M2 12q10-16 20 0-10 16-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",check:"M4 12l5 5L20 6",
 calc:"M4 4h6M7 1v6M15 4h6M4 14l6 6m0-6-6 6m11-5h6m-6 4h6",series:"M3 18h4v3H3zM10 11h4v10h-4zM17 4h4v17h-4z",compare:"M12 3v18M8 21h8M3 6h18M6 6 2 15h8L6 6ZM18 6l-4 9h8z",book:"M12 6q-5-3-10-2v15q5-1 10 2 5-3 10-2V4q-5-1-10 2v15",del:"M3 12l6-8h12v16H9ZM11 9l6 6m0-6-6 6"};
function svgIcon(k){return '<svg viewBox="0 0 24 24" stroke="currentColor" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
const ico=k=>'<i>'+svgIcon(k)+'</i>',esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),num=i=>String(i).padStart(2,'0'),lt=i=>"ABCDE"[i],clamp=v=>Math.min(1,Math.max(0,v)),fmt=s=>Math.floor(s/60)+':'+num(Math.floor(s%60));
function read(k,d){try{return JSON.parse(localStorage.getItem("tiu60."+k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem("tiu60."+k,JSON.stringify(v))}catch{}}
const done=new Set(read('done',[])),answers={},states={},memory={},mobile=matchMedia('(max-width:919px)'),compact=matchMedia('(max-width:680px)');
let which=0,group=0,mode=0,q=data[0],field,clock,tl,rows,total,start,duration,t=0,ix=-1,playing=false,prevFrame="",lastPlay="",pending=null;
function theme(key){
 document.documentElement.dataset.theme=key;
 for(let id of ['dark','light'])$(id).setAttribute("aria-pressed",key===id);
 try{localStorage.setItem('tiu60.theme',key)}catch{}
}
function nav(align=false){
 const term=$('search').value.trim().toLowerCase();
 $("groups").innerHTML=names.map((n,i)=>'<button data-group="'+i+'" aria-pressed="'+(!term&&group===i)+'">'+ico(catIcons[i])+esc(n)+'<span>'+data.filter(d=>d.g===i).length+'</span></button>').join('');
 $("listTitle").textContent=term?"Hasil pencarian":"Pilih jenis soal";
 let hits=0;
 $("topics").innerHTML=data.map((d,i)=>{
  if(term?![num(i+1),d.name,names[d.g],d.question,d.why].join(' ').toLowerCase().includes(term):d.g!==group)return '';
  hits++;
  return '<button data-topic="'+i+'" aria-current="'+(i===which)+'" title="'+names[d.g]+(done.has(i)?' · Ikuti selesai':'')+'"><b>'+num(i+1)+'</b><span>'+esc(d.name)+'</span>'+(done.has(i)?ico('check'):i===which?ico('right'):'')+'</button>';
 }).join('')||"<p>Soal tidak ditemukan. Coba kata lain, misalnya <b>persen</b> atau <b>laju</b>.</p>";
 $("nShown").textContent=hits+" soal";
 $("counter").textContent=done.size+" / "+data.length;
 $("progressBar").style.width=(done.size/data.length*100)+"%";
 if(align)alignTopic();
}
function alignTopic(){
 const active=$('topics').querySelector('[aria-current=true]'),box=$('topics');
 if(!active)return;
 const dy=active.getBoundingClientRect().top-box.getBoundingClientRect().top;
 if(dy<0||dy+active.offsetHeight>box.clientHeight)box.scrollTop+=dy-box.clientHeight*.4;
}
function pickTopic(i,move=true){
 if(i<0||i>=data.length)return;
 stop();which=i;q=data[i];group=q.g;
 if($("menu").open)$("menu").close();
 $('groupName').textContent=names[group];$('index').textContent=num(i+1)+' / '+data.length;
 $('prev').disabled=i===0;$('next').disabled=i===data.length-1;
 $('nextUnder').innerHTML=(i===data.length-1?'Ke soal pertama':'Soal berikutnya')+ico('right');
 $('name').textContent=q.name;$('challenge').textContent=q.why;$('challenge').hidden=true;$('why').setAttribute('aria-expanded',false);
 $('question').innerHTML=esc(q.question).replace(/([−\d][\d.,]*\/\d+|\d+[⁰¹²³⁴⁵⁶⁷⁸⁹ˣ⁺⁻]+)/g,'<span class="mexpr">$1</span>');
 $('choices').style.setProperty('--n',q.options.length);$('choices').className=q.options.some(o=>o.length>=7)?'long':'';
 $('choices').innerHTML=q.options.map((v,k)=>'<button data-option="'+k+'" class="choice"><small>'+lt(k)+'</small><span>'+esc(v)+'</span></button>').join('');
 showPick();nav(true);setMode(mode);
 if(move)scrollTo(0,0);
}
function showPick(){
 const pick=answers[which],correct=pick===q.correct;
 [...$('choices').children].forEach((el,i)=>{
 el.className='choice'+(i===pick?correct?' ok':' bad':'');el.setAttribute('aria-pressed',i===pick);});
 $('response').hidden=pick===undefined;
 $('response').className="response "+(correct?'ok':'bad');
 $('response').textContent=correct?'Tepat. Jawaban '+lt(pick)+' benar. Coba bandingkan caramu dengan cara cepat.':'Belum tepat. '+q.why+' Kamu bisa mencoba lagi.';
}
function setMode(m){
 stop();mode=m;
 all('[data-mode]').forEach(b=>b.setAttribute("aria-pressed",Number(b.dataset.mode)===m));
 $('player').hidden=m===1;$('guided').hidden=m!==1;$('player').classList.toggle('quick',m===2);
 $('underText').textContent=['Pilih langkah untuk melihat prosesnya.','Selesaikan strategi dan tiap langkah untuk mendapat tanda centang.','Strategi ringkas untuk soal ini.'][m];
 if(m===1){showGuide();return}
 rows=m===2?q.quick:q.steps;total=0;start=[];duration=[];
 rows.forEach((r,i)=>{start.push(total);duration.push(Math.max(7,Math.ceil(r[3].length/15)+3));total+=duration[i]});
 $('steps').style.setProperty('--count',rows.length);
 $('steps').innerHTML=rows.map(([title],k)=>'<button data-step="'+k+'"><b>'+(k+1)+'</b>'+esc(title)+'</button>').join("");
 $('ticks').innerHTML=start.slice(1).map(s=>'<i style="left:'+s/total*100+'%"></i>').join('');
 clock={t:0};ix=-1;prevFrame='';lastPlay='';
 tl=gsap.timeline({paused:true}).to(clock,{duration:total,t:total,ease:"none"});
 tl.timeScale(+$('speed').value);
 tl.eventCallback('onUpdate',()=>{
  const end=start[ix]+duration[ix];
  if(playing&&$('pauses').checked&&ix>=0&&clock.t>=end&&end<total){
    seek(end-.001);pending=end;return;
  }
  draw(clock.t);
 });
 tl.eventCallback("onComplete",()=>{playing=false;draw(total);playLabel()});
 seek(memory[which+"-"+mode]||0);
}
function stop(){if(tl){tl.kill();tl=null}playing=false;pending=null}
function playLabel(){
 const name=playing?'Jeda':t>=total-.01?'Ulangi':t>.05?'Lanjut':'Putar';
 if(name===lastPlay)return;lastPlay=name;
 $('play').innerHTML=ico(playing?'pause':t>=total-.01?'replay':'play')+name;
}
function pause(){if(tl)tl.pause();playing=false;playLabel()}
function seek(value,resume=false){
 if(!tl)return;
 pending=null;t=Math.min(total,Math.max(0,value));tl.pause().time(t,true);playing=resume&&t<total;draw(t);playLabel();
 if(playing)tl.play();
}
function toggle(){
 if(playing){pause();return}
 seek(t>=total-.01?0:(pending??(start.some(s=>Math.abs(s-t-.001)<.0001)?t+.001:t)),true)
}
function jump(k,run=false){
 if(k>=0&&k<rows.length)seek(start[k]+(run?0:duration[k]*.73),run);
}
function draw(value,force=false){
 t=Math.min(total,value);memory[which+"-"+mode]=t;
 const k=start.reduce((acc,s,i)=>s<=t?i:acc,0),r=rows[k],p=clamp((t-start[k])/duration[k]);
 const newStep=ix!==k||force;
 if(newStep){
  $('stepName').textContent=r[0];$('stepCount').textContent=(mode===2?'Cepat ':'Langkah ')+(k+1)+' / '+rows.length;
  $('stepBack').disabled=k===0;$('stepNext').disabled=k===rows.length-1;
  [...$('steps').children].forEach((b,i)=>b.setAttribute('aria-current',k===i));
  ix=k;
 }
 const isEnd=k===rows.length-1&&p>=.64;
 const frame=k+'-'+(Math.min(.72,p)*500|0)+'-'+isEnd;
 if(newStep||frame!==prevFrame){
  const before=prevFrame;prevFrame=frame;
  $('diagram').innerHTML=diagram(k,p,false);
  $('math').innerHTML=equation(r,p,k?rows[k-1]:null,false);
  if(newStep||!before||before.split('-').at(-1)!==String(isEnd)){
   $('caption').innerHTML=(isEnd?'<b>Jawaban '+lt(q.correct)+' · '+esc(r[2])+'. </b>':'')+esc(r[3]);
  }
 }
 $('seek').value=t/total*1000;$('seek').style.setProperty('--pct',t/total*100+'%');
 $('time').textContent=fmt(t+.001)+' / '+fmt(total);
 $('seek').setAttribute('aria-valuetext',fmt(t)+' dari '+fmt(total));
}
function full(){
 const on=document.body.classList.toggle('focus');
 $('expand').innerHTML=ico(on?'shrink':'expand');
 $('expand').title=on?'Kembali ke soal':'Perbesar pembahasan';$('expand').setAttribute('aria-label',$('expand').title);
 draw(t,true)
}
function showReview(){
 if(playing)pause();
 $('reviewName').textContent=num(which+1)+' · '+q.name;
 const body=(title,steps)=>'<section><h3>'+title+'</h3>'+steps.map(([label,expr,result,copy],i)=>{
   const sign=/[PQR]|pasti/.test(result)?' ⇒ ':' = ';
   return '<article><strong>'+(i+1)+'. '+esc(label)+'</strong><div class="expr">'+esc(expr)+sign+'<b>'+esc(result)+'</b></div><p>'+esc(copy)+'</p></article>'
 }).join('')+'</section>';
 $('reviewText').innerHTML='<p class="reviewQuestion">'+esc(q.question)+'</p><p class="answer">Jawaban '+lt(q.correct)+' · '+esc(q.options[q.correct])+'</p><p class="reviewWhy">'+esc(q.why)+'</p>'+body('Pembahasan lengkap',q.steps)+body('Cara cepat',q.quick);
 $('review').showModal();$('review').scrollTop=0
}
function boot(){
 all('i[data-icon]').forEach(h=>h.innerHTML=svgIcon(h.dataset.icon));
 for(let key of ['dark','light'])$(key).onclick=()=>theme(key);
 theme(document.documentElement.dataset.theme);
 $('showInfo').onclick=()=>{if(playing)pause();$('info').showModal()};$('closeInfo').onclick=()=>$('info').close();
 $('openMenu').onclick=()=>{if(playing)pause();$('menu').append($('catalog'));$('menu').showModal();$('closeMenu').focus();alignTopic()};
 $('closeMenu').onclick=()=>$('menu').close();
 $('menu').onclose=()=>{$('dock').append($('catalog'));alignTopic()};
 $('showReview').onclick=showReview;$('closeReview').onclick=()=>$('review').close();
 for(let dlg of [$('menu'),$('info'),$('review')])dlg.addEventListener('click',e=>{if(e.target===dlg&&(e.clientX<dlg.getBoundingClientRect().left||e.clientX>dlg.getBoundingClientRect().right||e.clientY<dlg.getBoundingClientRect().top||e.clientY>dlg.getBoundingClientRect().bottom))dlg.close()});
 $('search').oninput=()=>{nav();$('topics').scrollTop=0};
 $('groups').onclick=e=>{const b=e.target.closest('button');if(!b)return;group=+b.dataset.group;$('search').value='';nav();$('topics').scrollTop=0};
 $('topics').onclick=e=>{const b=e.target.closest('button');if(b)pickTopic(+b.dataset.topic)};
 $('prev').onclick=()=>pickTopic(which-1);$('next').onclick=()=>pickTopic(which+1);$('nextUnder').onclick=()=>pickTopic((which+1)%data.length);
 $('why').setAttribute('aria-label','Letak tantangan');$('why').title='Letak tantangan';
 $('why').onclick=()=>{$('challenge').hidden=!$('challenge').hidden;$('why').setAttribute('aria-expanded',!$('challenge').hidden)};
 $('choices').onclick=e=>{const b=e.target.closest('button');if(!b)return;answers[which]=+b.dataset.option;showPick()};
 $('modes').onclick=e=>{const b=e.target.closest('button');if(b&&mode!==+b.dataset.mode)setMode(+b.dataset.mode)};
 $('seek').oninput=()=>seek(+$('seek').value*total/1000);$('speed').onchange=()=>{if(tl)tl.timeScale(+$('speed').value)};
 $('expand').onclick=full;$('play').onclick=toggle;$('replay').onclick=()=>seek(0,true);
 $('stepBack').onclick=()=>jump(ix-1,playing);$('stepNext').onclick=()=>jump(ix+1,playing);
 $('steps').onclick=e=>{let b=e.target.closest('button');if(b)jump(+b.dataset.step,playing)};
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()});
 window.addEventListener('keydown',e=>{
  if($("menu").open||$("info").open||$('review').open||e.altKey||e.ctrlKey||e.metaKey||e.target.matches("input,select,textarea"))return;
  if(mode===1){typeMath(e);return}
  if(e.key==='Escape'&&document.body.classList.contains('focus'))full();
  if(e.key===' '&&!e.target.closest('button')){e.preventDefault();toggle()}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();jump(ix+(e.key==='ArrowLeft'?-1:1),playing)}
 },true);
 mobile.addEventListener('change',()=>{if($('menu').open)$('menu').close();alignTopic()});
 compact.addEventListener('change',()=>mode===1?showGuide():draw(t,true));
 setupGuide();pickTopic(0,false)
}
