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
  const frame=node('div','pc-gallery-frame'),pic=node('img','pc-gallery-image'),msg=node('p','pc-gallery-msg'),strip=node('div','pc-gallery-strip'),foot=node('div','pc-gallery-foot');msg.setAttribute('role','status');pic.referrerPolicy='no-referrer';pic.draggable=false;
  let pos=0,currentPage=-1,taps=[];
  function update(){count.textContent=`${pos+1} / ${shots.length}`;pic.alt=`Captura ${pos+1} de ${info.title}`;pic.classList.remove('ready');msg.textContent='Cargando captura…';pic.onload=()=>{pic.classList.add('ready');msg.textContent='';};pic.onerror=()=>{msg.textContent='No se pudo cargar esta captura.';};pic.src=shots[pos][0];
   const page=Math.floor(pos/4);if(page!==currentPage){currentPage=page;taps=shots.slice(page*4,page*4+4).map((x,j)=>{const k=page*4+j,t=b('',()=>{pos=k;update();},`Ver captura ${k+1}`),im=node('img');im.alt='';im.loading='lazy';im.referrerPolicy='no-referrer';im.onerror=()=>{im.remove();t.textContent=String(k+1);};im.src=x[0];t.append(im);return t;});strip.replaceChildren(...taps);}
   taps.forEach((t,j)=>t.setAttribute('aria-current',String(j===pos%4)));
  }
  function move(i){pos=(pos+i+shots.length)%shots.length;update();}
  const prev=b('‹',()=>move(-1),'Captura anterior'),next=b('›',()=>move(1),'Captura siguiente');prev.hidden=next.hidden=shots.length<2;prev.classList.add('pc-gallery-prev');next.classList.add('pc-gallery-next');frame.append(pic,msg,prev,next);
  foot.append(b('Ver galería en '+source,()=>info.open(g.url)),b('Abrir captura',()=>window.TechnoPcViewer.show({title:info.title,source,images:shots,position:pos,move:j=>{pos=j;update();},open:info.dialog,close:info.dialog})));cl.append(head,label,frame,strip,foot);root.append(cl);update();return true;
 }
 return Object.freeze({mount});
})();
