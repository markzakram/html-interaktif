
const lesson=JSON.parse($("lesson").textContent);
const stamp=t=>Math.floor(t/60)+":"+String(Math.floor(t)%60).padStart(2,"0");
const atTime=(t,arr)=>arr.reduce((idx,entry,i)=>t>=entry[0]?i:idx,0);
const query=lesson.description,hints=lesson.hints;
let mode="",time=0,speed=1,playing=false,cover=true,extra=false,autoStop=null;
let tl,steps,cues,total,sceneNodes,chapterButtons=[];
let oldStep=-2,oldCue=-2,oldPlay="",oldStamp="",oldExtra=false,priorPos=-1;
const timelines={};
for(const id of ["watch","fast"]){
 const def=lesson[id],layer=id==="watch"?"work":"quick",nodes=[...list.values()].filter(o=>o.el.parentNode===$(layer));
 const seq=gsap.timeline({paused:true});
 const dial={value:0};
 seq.to(dial,{duration:def.total,value:def.total,ease:"none"},0);
 def.steps.forEach(([at,label])=>seq.addLabel(label,at));
 for(const node of nodes)for(const key of node.changes){
   if(key.at>=def.total)continue;
   const fn=key.to.p===1?x=>.5*x+.25*(1-Math.cos(Math.PI*x)):"sine.inOut";
   seq.fromTo(key.mix,{p:0},{p:1,ease:fn,duration:key.dur,immediateRender:false,lazy:false},key.at);
 }
 seq.eventCallback("onUpdate",()=>{
   if(!playing||mode!==id)return;
   const next=steps[atTime(time,steps)+1]?.[0]??total;
   if($("stopAt").checked&&next<total&&dial.value>=next){
     freeze();autoStop=next;time=next-.026;seq.time(time,true);
   }else{
     time=Math.min(dial.value,total);
     if(time>=total){playing=false;seq.pause()}
   }
   render();
 });
 timelines[id]={seq,nodes,def,time:0,cover:true,autoStop:null};
}
function freeze(){
 playing=false;if(tl)tl.pause();
}
function start(){
 freeze();extra=false;cover=false;
 if(time>=total)time=0;
 if(autoStop!=null){time=autoStop;autoStop=null}
 tl.timeScale(speed).time(time,true);
 playing=true;render();tl.play();
}
function showMovie(){
 const state=timelines[mode];
 tl=state.seq;sceneNodes=state.nodes;steps=state.def.steps;cues=state.def.cues;total=state.def.total;
 time=state.time;cover=state.cover;extra=false;autoStop=state.autoStop;oldStep=-2;oldCue=-2;oldPlay="";priorPos=-1;
 $("chapterTitle").textContent=mode==="watch"?"Tonton pembahasan":"Cara cepat";
 $("chapterCount").textContent=steps.length+" tahap";
 $("fastTip").hidden=mode!=="fast";
 $("chapters").replaceChildren();$("line").replaceChildren();
 $("duration").textContent="/ "+stamp(total);$("seek").max=total;
 chapterButtons=steps.map(([t,title],i)=>{
   const btn=document.createElement("button");
   btn.type="button";btn.className="part";btn.setAttribute("aria-label","Langkah "+(i+1)+". "+title+". "+stamp(t));
   btn.innerHTML='<span class="num">'+(i+1)+'</span><span class="info"><span class="name">'+title+'</span><span class="start">'+stamp(t)+'</span></span><svg aria-hidden="true"><use href="#ic-right"/></svg>';
   btn.onclick=()=>{jump(i);if($("player").getBoundingClientRect().top< -20)$("player").scrollIntoView({block:"start"})};
   $("chapters").append(btn);
   if(i>0){
     const marker=document.createElement("i");marker.style.left=t/total*100+"%";$("line").append(marker);
   }
   return btn;
 });
 render();
}
