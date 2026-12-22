'use strict';
window.TechnoPcViewer=(()=>{
 const d=document.createElement('dialog');d.id='pc-viewer';d.className='pc-viewer';d.setAttribute('aria-label','Captura a pantalla completa');
 const node=(tag,c,txt)=>{const n=document.createElement(tag);n.className=c;if(txt)n.textContent=txt;return n;},bar=node('header','pc-vhead'),title=node('strong','pc-vtitle'),sub=node('span','pc-vsub'),count=node('p','pc-vcount'),message=node('p','pc-vmessage'),stage=node('div','pc-vstage'),image=node('img','pc-vimage');count.setAttribute('aria-live','polite');message.setAttribute('role','status');image.draggable=false;image.referrerPolicy='no-referrer';
 const btn=(text,label,action)=>{const b=node('button','pc-vbtn',text);b.type='button';b.setAttribute('aria-label',label);b.onclick=action;return b;};
 const close=btn('×','Cerrar pantalla completa',()=>d.close()),prev=btn('‹','Captura anterior',()=>move(-1)),next=btn('›','Captura siguiente',()=>move(1));close.classList.add('pc-vclose');prev.classList.add('pc-vprev');next.classList.add('pc-vnext');close.autofocus=true;
 const zoomHint=node('p','pc-vhint','Clic para ampliar · Mueve el ratón para recorrer');zoomHint.hidden=true;
 bar.append(title,sub,close);stage.append(image,message,prev,next);const foot=node('footer','pc-vfoot');foot.append(zoomHint,count);d.append(bar,stage,foot);document.body.append(d);
 let list=[],pos=0,start=null,onMove,after,returnFocus,zoomed=false;
 const desktop=window.matchMedia('(min-width: 721px) and (pointer: fine)');
 const web=()=>document.documentElement.dataset.client==='web'&&desktop.matches;
 function configure(){const active=web();d.classList.toggle('pc-vdesktop',active);zoomHint.hidden=!active;image.tabIndex=active?0:-1;if(active){image.setAttribute('role','button');image.setAttribute('aria-label','Ampliar captura');image.setAttribute('aria-pressed','false');}else{image.removeAttribute('role');image.removeAttribute('aria-label');image.removeAttribute('aria-pressed');}resetZoom();}
 function resetZoom(){zoomed=false;stage.classList.remove('pc-vzoom');image.style.removeProperty('transform');if(web()){image.setAttribute('aria-pressed','false');image.setAttribute('aria-label','Ampliar captura');zoomHint.textContent='Clic para ampliar · Mueve el ratón para recorrer';}}
 function pan(x,y){if(!zoomed)return;const r=stage.getBoundingClientRect(),sx=2.25,mx=Math.max(0,(image.offsetWidth*sx-r.width)/2),my=Math.max(0,(image.offsetHeight*sx-r.height)/2),nx=Number.isFinite(x)?Math.min(1,Math.max(0,(x-r.left)/r.width)):.5,ny=Number.isFinite(y)?Math.min(1,Math.max(0,(y-r.top)/r.height)):.5;image.style.transform=`translate(${(1-2*nx)*mx}px, ${(1-2*ny)*my}px) scale(${sx})`;}
 function toggleZoom(x,y){if(!web()||!image.classList.contains('ready'))return;if(zoomed){resetZoom();return;}zoomed=true;stage.classList.add('pc-vzoom');image.setAttribute('aria-pressed','true');image.setAttribute('aria-label','Restablecer zoom de la captura');zoomHint.textContent='Mueve el ratón para recorrer · Clic para volver al tamaño normal';pan(x,y);}
 image.addEventListener('click',e=>{if(e.button===0)toggleZoom(e.clientX,e.clientY);});
 image.addEventListener('keydown',e=>{if(web()&&(e.key==='Enter'||e.key===' ')){e.preventDefault();toggleZoom();}});
 stage.addEventListener('mousemove',e=>pan(e.clientX,e.clientY));
 desktop.addEventListener?.('change',()=>{if(d.open)configure();});
 function paint(){const a=list[pos];if(!a)return;resetZoom();count.textContent=`${pos+1} / ${list.length}`;image.alt=`Captura ${pos+1} de ${title.textContent}`;message.textContent='Cargando captura…';image.classList.remove('ready');
  let n=0;image.onload=()=>{image.classList.add('ready');message.textContent='';};image.onerror=()=>{if(n++===0&&a[1]!==a[0]){image.src=a[0];return;}image.classList.remove('ready');message.textContent='No se pudo cargar esta captura.';}; image.src=a[1];prev.hidden=next.hidden=list.length<2;}
 function move(k){if(list.length<2)return;pos=(pos+k+list.length)%list.length;paint();onMove?.(pos);}
 function show(data){if(d.open||!Array.isArray(data.images)||!data.images.length)return;list=data.images;pos=Math.min(list.length-1,Math.max(0,data.position||0));title.textContent=data.title;sub.textContent='Capturas de '+data.source;onMove=data.move;after=data.close;returnFocus=document.activeElement;configure();paint();d.showModal();close.focus();data.open?.();}
 d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();move(e.key==='ArrowLeft'?-1:1);}});
 d.addEventListener('close',()=>{const old=returnFocus;image.onload=image.onerror=null;image.removeAttribute('src');resetZoom();message.textContent='';list=[];start=null;onMove=null;returnFocus=null;if(old?.isConnected)old.focus();const f=after;after=null;f?.();});
 stage.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!e.target.closest('button'))start=[e.pointerId,e.clientX,e.clientY];});
 stage.addEventListener('pointerup',e=>{if(!start||e.pointerId!==start[0])return;const dx=e.clientX-start[1],dy=e.clientY-start[2];start=null;if(Math.abs(dx)>=45&&Math.abs(dx)>Math.abs(dy)*1.4)move(dx<0?1:-1);});
 stage.addEventListener('pointercancel',()=>{start=null;});
 return Object.freeze({show,close:()=>{if(d.open){d.close();return true;}return false;},isOpen:()=>d.open});
})();
