'use strict';
window.TechnoPcViewer=(()=>{
 const d=document.createElement('dialog');d.id='pc-viewer';d.className='pc-viewer';d.setAttribute('aria-label','Captura a pantalla completa');
 const node=(tag,c,txt)=>{const n=document.createElement(tag);n.className=c;if(txt)n.textContent=txt;return n;},bar=node('header','pc-vhead'),title=node('strong','pc-vtitle'),sub=node('span','pc-vsub'),count=node('p','pc-vcount'),message=node('p','pc-vmessage'),stage=node('div','pc-vstage'),image=node('img','pc-vimage');count.setAttribute('aria-live','polite');message.setAttribute('role','status');image.draggable=false;image.referrerPolicy='no-referrer';
 const btn=(text,label,action)=>{const b=node('button','pc-vbtn',text);b.type='button';b.setAttribute('aria-label',label);b.onclick=action;return b;};
 const close=btn('×','Cerrar pantalla completa',()=>d.close()),prev=btn('‹','Captura anterior',()=>move(-1)),next=btn('›','Captura siguiente',()=>move(1));close.classList.add('pc-vclose');prev.classList.add('pc-vprev');next.classList.add('pc-vnext');close.autofocus=true;
 const zoomHint=node('p','pc-vhint','Clic para ampliar · Mueve el ratón para recorrer');zoomHint.hidden=true;
 bar.append(title,sub,close);stage.append(image,message,prev,next);const foot=node('footer','pc-vfoot');foot.append(zoomHint,count);d.append(bar,stage,foot);document.body.append(d);
 let list=[],pos=0,start=null,onMove,after,returnFocus,zoomed=false,seq=0,hd=null,cursor=[null,null],outgoing=null,motion=[],direction=0;
 const desktop=window.matchMedia('(min-width: 721px) and (pointer: fine)');
 const web=()=>document.documentElement.dataset.client==='web'&&desktop.matches;
 function configure(){const active=web();d.classList.toggle('pc-vdesktop',active);zoomHint.hidden=!active;image.tabIndex=active?0:-1;if(active){image.setAttribute('role','button');image.setAttribute('aria-label','Ampliar captura');image.setAttribute('aria-pressed','false');}else{image.removeAttribute('role');image.removeAttribute('aria-label');image.removeAttribute('aria-pressed');}resetZoom();}
 function resetZoom(){zoomed=false;cursor=[null,null];stage.classList.remove('pc-vzoom');image.style.removeProperty('transform');if(web()){image.setAttribute('aria-pressed','false');image.setAttribute('aria-label','Ampliar captura');zoomHint.textContent='Clic para ampliar · Mueve el ratón para recorrer';}}
 function fit(r){const w=image.naturalWidth,h=image.naturalHeight,f=w&&h?Math.min(r.width/w,r.height/h):0;return [w*f,h*f];}
 function pan(x,y){if(!zoomed)return;cursor=[x,y];const r=stage.getBoundingClientRect(),[w,h]=fit(r),sx=2.25,mx=Math.max(0,(w*sx-r.width)/2),my=Math.max(0,(h*sx-r.height)/2),nx=Number.isFinite(x)?Math.min(1,Math.max(0,(x-r.left)/r.width)):.5,ny=Number.isFinite(y)?Math.min(1,Math.max(0,(y-r.top)/r.height)):.5;image.style.transform=`translate(${(1-2*nx)*mx}px, ${(1-2*ny)*my}px) scale(${sx})`;}
 function toggleZoom(x,y){if(!web()||!image.classList.contains('ready'))return;if(zoomed){resetZoom();return;}const r=stage.getBoundingClientRect(),[w,h]=fit(r);if(Number.isFinite(x)&&Number.isFinite(y)&&(Math.abs(x-r.left-r.width/2)>w/2||Math.abs(y-r.top-r.height/2)>h/2))return;zoomed=true;stage.classList.add('pc-vzoom');image.setAttribute('aria-pressed','true');image.setAttribute('aria-label','Restablecer zoom de la captura');zoomHint.textContent='Mueve el ratón para recorrer · Clic para volver al tamaño normal';pan(x,y);}
 image.addEventListener('click',e=>{if(e.button===0)toggleZoom(e.clientX,e.clientY);});
 image.addEventListener('keydown',e=>{if(web()&&(e.key==='Enter'||e.key===' ')){e.preventDefault();toggleZoom();}});
 stage.addEventListener('mousemove',e=>pan(e.clientX,e.clientY));
 desktop.addEventListener?.('change',()=>{if(d.open)configure();});
 function endSlide(){for(const a of motion)a.cancel();motion=[];if(outgoing){outgoing.remove();outgoing=null;}}
 function keepPrevious(dir){
  for(const a of motion)a.cancel();motion=[];if(!dir||!image.classList.contains('ready')||!image.naturalWidth)return;
  if(outgoing)outgoing.remove();outgoing=image.cloneNode(false);outgoing.className='pc-vprevious';outgoing.removeAttribute('role');outgoing.removeAttribute('aria-label');outgoing.removeAttribute('aria-pressed');outgoing.removeAttribute('tabindex');outgoing.removeAttribute('style');outgoing.alt='';outgoing.setAttribute('aria-hidden','true');stage.insertBefore(outgoing,image);
 }
 function horizontal(incoming,previous,dir,done){
  if(!dir||!incoming.animate||window.matchMedia('(prefers-reduced-motion: reduce)').matches){done();return [];}
  const opts={duration:230,easing:'cubic-bezier(.20,.68,.3,1)'},group=[incoming.animate([{translate:`${dir*100}% 0`},{translate:'0% 0'}],opts),previous.animate([{translate:'0% 0'},{translate:`${-dir*100}% 0`}],opts)];
  Promise.allSettled(group.map(a=>a.finished)).then(done);return group;
 }
 function slide(dir){if(!outgoing)return;const old=outgoing;motion=horizontal(image,old,dir,()=>{if(outgoing===old)endSlide();});}
 function stopHd(){if(hd){hd.onload=hd.onerror=null;hd.removeAttribute('src');hd=null;}}
 function paint(dir=0){const a=list[pos];if(!a)return;const request=++seq;stopHd();resetZoom();direction=dir;keepPrevious(dir);count.textContent=`${pos+1} / ${list.length}`;image.alt=`Captura ${pos+1} de ${title.textContent}`;message.textContent='Cargando captura…';image.classList.remove('ready');delete image.dataset.quality;prev.hidden=next.hidden=list.length<2;
  const show=(url,quality)=>{if(request!==seq)return;image.onload=()=>{if(request!==seq)return;const first=!image.classList.contains('ready');image.classList.add('ready');if(first&&direction){const go=direction;direction=0;slide(go);}image.dataset.quality=quality;message.textContent='';if(zoomed)pan(...cursor);};image.onerror=()=>{if(request!==seq)return;if(quality==='alta'&&url!==a[0]){show(a[0],'media');return;}if(!hd){endSlide();message.textContent='No se pudo cargar esta captura.';}};image.src=url;};
  show(a[0],'media');if(a[0]===a[1])return;
  const job=new Image();hd=job;job.referrerPolicy='no-referrer';job.decoding='async';
  job.onload=()=>{const done=()=>{if(request===seq&&hd===job){hd=null;show(a[1],'alta');}};if(job.decode)job.decode().then(done,done);else done();};
  job.onerror=()=>{if(request===seq&&hd===job){hd=null;if(image.complete&&!image.naturalWidth){endSlide();message.textContent='No se pudo cargar esta captura.';}}};job.src=a[1];
 }
 function move(k){if(list.length<2)return;pos=(pos+k+list.length)%list.length;paint(k);onMove?.(pos);}
 function show(data){if(d.open||!Array.isArray(data.images)||!data.images.length)return;list=data.images;pos=Math.min(list.length-1,Math.max(0,data.position||0));title.textContent=data.title;sub.textContent='Capturas de '+data.source;onMove=data.move;after=data.close;returnFocus=document.activeElement;configure();paint();d.showModal();close.focus();data.open?.();}
 d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();move(e.key==='ArrowLeft'?-1:1);}});
 d.addEventListener('close',()=>{const old=returnFocus;seq++;stopHd();endSlide();image.onload=image.onerror=null;image.removeAttribute('src');resetZoom();message.textContent='';list=[];start=null;onMove=null;returnFocus=null;if(old?.isConnected)old.focus();const f=after;after=null;f?.();});
 stage.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!e.target.closest('button'))start=[e.pointerId,e.clientX,e.clientY];});
 stage.addEventListener('pointerup',e=>{if(!start||e.pointerId!==start[0])return;const dx=e.clientX-start[1],dy=e.clientY-start[2];start=null;if(Math.abs(dx)>=45&&Math.abs(dx)>Math.abs(dy)*1.4)move(dx<0?1:-1);});
 stage.addEventListener('pointercancel',()=>{start=null;});
 return Object.freeze({show,horizontal,close:()=>{if(d.open){d.close();return true;}return false;},isOpen:()=>d.open});
})();
