'use strict';
window.TechnoPcGallery=(()=>{
 const types={steam:'Steam',gog:'GOG'},steamPage=/^https:\/\/store\.steampowered\.com\/app\/([1-9]\d{1,9})\/$/,gogPage=/^https:\/\/www\.gog\.com\/game\/[a-z0-9_]{1,125}$/,steamImage=/^https:\/\/(?:shared\.(?:akamai|fastly)\.steamstatic\.com|cdn\.akamai\.steamstatic\.com)\/(?:store_item_assets\/steam\/|steam\/)?apps\/([1-9]\d{1,9})\/(?:[a-f0-9]{40}\/)?ss_[a-f0-9]{40}(?:\.(?:600x338|1920x1080|116x65))?\.jpg(?:\?t=\d{1,14})?$/,gogImage=/^https:\/\/images(?:-[1-4])?\.gog-statics\.com\/([a-f0-9]{64})_(?:ggvgm|ggvgl|ggvgl_2x)\.jpg$/;
 const node=(t,c,txt)=>{const a=document.createElement(t);if(c)a.className=c;if(txt)a.textContent=txt;return a;};
 const b=(t,fn,label)=>{const n=node('button','game-action',t);n.type='button';n.onclick=fn;if(label)n.setAttribute('aria-label',label);return n;};
 const good=(url,r)=>typeof url==='string'&&url.length<=360?r.exec(url):null;
 function clean(raw){if(!raw||!Array.isArray(raw.images)||raw.images.length>8)return null;const steam=raw.source==='steam',gog=raw.source==='gog';if(!steam&&!gog)return null;
  const page=good(raw.url,steam?steamPage:gogPage);if(!page)return null;const re=steam?steamImage:gogImage;const used=new Set(),shots=[];
  for(const x of raw.images){if(!Array.isArray(x)||x.length!==2)continue;const a=good(x[0],re),z=good(x[1],re);if(!a||!z||a[1]!==z[1]||steam&&a[1]!==page[1]||used.has(x[0]))continue;used.add(x[0]);shots.push(x);}
  return shots.length?{source:raw.source,url:raw.url,images:shots}:null;
 }
 function mount(root,info){const g=clean(info.gallery);if(!g)return false;const shots=g.images,source=types[g.source],cl=node('section','pc-gallery'),head=node('div','pc-gallery-head'),count=node('span','pc-gallery-count');count.setAttribute('aria-live','polite');
  head.append(node('h3','','Galería de capturas'),count);const label=node('p','pc-note',g.source===info.shop?`Capturas de la ficha de ${source}.`:`Capturas de ${source} del mismo juego. La oferta sigue siendo de ${info.shopName}.`);
  const frame=node('div','pc-gallery-frame'),pic=node('img','pc-gallery-image'),msg=node('p','pc-gallery-msg'),strip=node('div','pc-gallery-strip'),stripWrap=node('div','pc-gallery-strip-wrap'),foot=node('div','pc-gallery-foot');msg.setAttribute('role','status');pic.referrerPolicy='no-referrer';pic.draggable=false;
  let pos=0,currentPage=-1,taps=[],seq=0,oldPhoto=null,oldStrip=null,slides=[],strips=[];
 const horizontal=window.TechnoPcViewer.horizontal;
 function unlock(which){if(which==='photo'){for(const a of slides)a.cancel();slides=[];if(oldPhoto){oldPhoto.remove();oldPhoto=null;}}else{for(const a of strips)a.cancel();strips=[];if(oldStrip){oldStrip.remove();oldStrip=null;}}}
 function keepPhoto(){for(const a of slides)a.cancel();slides=[];if(!pic.classList.contains('ready')||!pic.naturalWidth)return;if(oldPhoto)oldPhoto.remove();oldPhoto=pic.cloneNode(false);oldPhoto.className='pc-gallery-previous';oldPhoto.alt='';oldPhoto.setAttribute('aria-hidden','true');frame.insertBefore(oldPhoto,pic);}
 function jump(k,dir){if(k===pos)return;const d=dir||Math.sign(k-pos);pos=k;update(d);}
 stripWrap.append(strip);
  function update(dir=0){const req=++seq;count.textContent=`${pos+1} / ${shots.length}`;if(dir)keepPhoto();pic.alt=`Captura ${pos+1} de ${info.title}`;pic.classList.remove('ready');msg.textContent='Cargando captura…';pic.onload=()=>{if(req!==seq)return;pic.classList.add('ready');msg.textContent='';if(oldPhoto){const old=oldPhoto;slides=horizontal(pic,old,dir,()=>{if(oldPhoto===old)unlock('photo');});}};pic.onerror=()=>{if(req===seq){unlock('photo');msg.textContent='No se pudo cargar esta captura.';}};pic.src=shots[pos][0];
   const page=Math.floor(pos/4);if(page!==currentPage){const before=currentPage;unlock('strip');if(dir&&before>=0&&strip.children.length){oldStrip=strip.cloneNode(true);oldStrip.classList.add('pc-gallery-strip-old');oldStrip.setAttribute('aria-hidden','true');for(const x of oldStrip.querySelectorAll('button'))x.tabIndex=-1;stripWrap.insertBefore(oldStrip,strip);}currentPage=page;taps=shots.slice(page*4,page*4+4).map((x,j)=>{const k=page*4+j,t=b('',()=>jump(k),`Ver captura ${k+1}`),im=node('img');im.alt='';im.loading='lazy';im.referrerPolicy='no-referrer';const med=x[0],tiny=g.source==='gog'?med.replace(/_ggvgm[.]jpg$/,'_ggvgt_2x.jpg'):med.replace(/\.600x338[.]jpg(?=\?|$)/,'.116x65.jpg');im.width=116;im.height=65;im.onerror=()=>{if(im.getAttribute('src')!==med){im.src=med;return;}im.remove();t.textContent=String(k+1);};im.src=tiny;t.append(im);return t;});strip.replaceChildren(...taps);if(oldStrip){const old=oldStrip;strips=horizontal(strip,old,dir,()=>{if(oldStrip===old)unlock('strip');});}}
   taps.forEach((t,j)=>t.setAttribute('aria-current',String(j===pos%4)));
  }
  function move(i){jump((pos+i+shots.length)%shots.length,i);}
  const prev=b('‹',()=>move(-1),'Captura anterior'),next=b('›',()=>move(1),'Captura siguiente');prev.hidden=next.hidden=shots.length<2;prev.classList.add('pc-gallery-prev');next.classList.add('pc-gallery-next');frame.append(pic,msg,prev,next);
  foot.append(b('Ver galería en '+source,()=>info.open(g.url)),b('Abrir captura',()=>window.TechnoPcViewer.show({title:info.title,source,images:shots,position:pos,move:j=>jump(j),open:info.dialog,close:info.dialog})));cl.append(head,label,frame,stripWrap,foot);root.append(cl);update();return true;
 }
 return Object.freeze({mount});
})();
