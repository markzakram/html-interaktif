
function chooseMode(next){
 if(next===mode)return;
 if(mode&&mode!=="follow"){
   freeze();Object.assign(timelines[mode],{time,cover,autoStop});
 }else if(mode==="follow"){
   field.blur();finishFlip();
 }
 mode=next;
 const practice=mode==="follow";
 document.querySelectorAll("[data-mode]").forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.mode===mode)));
 document.body.dataset.view=mode;
 $("practice").hidden=!practice;$("hotkeys").hidden=practice;$("movie").hidden=practice;
 if(practice)showExercise();else showMovie();
 if(!matchMedia("(prefers-reduced-motion: reduce)").matches)gsap.fromTo(practice?"#practice":"#movie",{opacity:.54,y:4},{opacity:1,y:0,duration:.24,overwrite:true});
}
for(const btn of document.querySelectorAll("[data-mode]"))btn.onclick=()=>chooseMode(btn.dataset.mode);
chooseMode("watch");
