/* Live demo van Pipe-Line op de homepage.
   De app staat in pipeline-demo/ en draait volledig in de browser met verzonnen gegevens.
   De app krijgt de hoogte van haar inhoud: je scrolt enkel de pagina, nooit in de demo zelf. */
(()=>{
  const f=document.getElementById('pl-frame');
  if(!f)return;
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav=document.querySelector('.nav');
  const navH=()=>nav&&getComputedStyle(nav).position==='fixed'?nav.offsetHeight:0;
  const send=m=>{try{f.contentWindow&&f.contentWindow.postMessage(Object.assign({src:'nodehouse-site'},m),'*')}catch(_){}};

  // Welk stuk van de app is nu zichtbaar? Vensters en meldingen in de app volgen dat stuk.
  let raf=0;
  const viewport=()=>{raf=0;
    const r=f.getBoundingClientRect(),top0=navH();
    // Zichtbaar stuk van de app: tussen de menubalk van de site en de onderkant van het scherm.
    let top=Math.max(0,top0-r.top),bot=Math.min(r.height,innerHeight-r.top);
    // Te klein (de app is bijna uit beeld)? Dan toch een bruikbare hoogte, zo dicht mogelijk bij wat je ziet.
    const min=Math.min(520,r.height);
    if(bot-top<min){if(top>0)top=Math.max(0,bot-min);bot=Math.min(r.height,top+min)}
    send({type:'viewport',top:Math.round(top),height:Math.round(bot-top)});
  };
  const queue=()=>{if(!raf)raf=requestAnimationFrame(viewport)};
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',queue);

  addEventListener('message',e=>{
    if(e.source!==f.contentWindow)return;
    const d=e.data;if(!d||d.src!=='pipe-line-demo')return;
    if(d.type==='ready'){f.parentElement.querySelector('.pl-loading')?.remove();queue()}
    if(d.type==='height'&&d.h>0){f.style.height=d.h+'px';queue()}
    // Andere pagina in de app: toon het begin ervan als je verder gescrold was.
    if(d.type==='top'){const r=f.getBoundingClientRect();if(r.top<navH())scrollBy({top:r.top-navH()-12,behavior:RM?'auto':'smooth'})}
  });

  document.querySelectorAll('.pl-try [data-go]').forEach(b=>b.addEventListener('click',()=>{
    send({type:'go',hash:b.dataset.go});
    const r=f.getBoundingClientRect();
    scrollBy({top:r.top-navH()-12,behavior:RM?'auto':'smooth'});
  }));
  const reset=document.querySelector('.pl-try [data-reset]');
  if(reset)reset.addEventListener('click',()=>send({type:'reset'}));
})();
