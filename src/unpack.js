// Both libraries are embedded. No remote downloads are needed at runtime.
(async()=>{
 try{
   const bytes=Uint8Array.from(atob(document.getElementById("bundled").textContent.trim()),c=>c.charCodeAt(0));
   const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
   const script=document.createElement("script");
   const source=URL.createObjectURL(new Blob([await new Response(stream).arrayBuffer()],{type:"text/javascript"}));
   script.src=source;
   try{
     await new Promise((resolve,reject)=>{script.onload=resolve;script.onerror=reject;document.head.append(script)});
   }finally{URL.revokeObjectURL(source)}
   MathfieldElement.fontsDirectory=null;MathfieldElement.soundsDirectory=null;
   MathfieldElement.locale="id";
   if(!window.gsap || !customElements.get("math-field"))throw Error("Library initialization");
   init();document.getElementById("startup").hidden=true;document.querySelector(".wrap").removeAttribute("inert");
 }catch(err){
   document.getElementById("startup").textContent="Pembahasan belum dapat dimuat. Coba buka file di Chrome atau Edge versi terbaru.";
   console.error(err);
 }
})();
