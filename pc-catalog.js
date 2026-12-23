'use strict';
window.TechnoPcCatalog=(()=>{
 const seed=Object.freeze({"call-of-duty-modern-warfare-4":"https://img.juegosdeoferta.com/covers/4/077027ca/384x512.webp","ea-sports-fc-27":"https://img.juegosdeoferta.com/covers/6/40d18054/384x512.webp","rust":"https://img.juegosdeoferta.com/covers/7/5c9c6fa9/384x512.webp","dead-by-daylight":"https://img.juegosdeoferta.com/covers/10/7a0a1f70/384x512.webp","moon-sweepers":"https://img.juegosdeoferta.com/covers/11/aca3ff31/384x512.webp","cyberpunk-2077":"https://img.juegosdeoferta.com/covers/12/dd31b1c2/384x512.webp","nba-2k27":"https://img.juegosdeoferta.com/covers/15/e212135d/384x512.webp","probably-stolen-cyberpunk-shopkeeper-sim":"https://img.juegosdeoferta.com/covers/14/f3d39053/384x512.webp","grand-theft-auto-v-enhanced":"https://img.juegosdeoferta.com/covers/16/9fc09970/384x512.webp","scam-with-your-friends":"https://img.juegosdeoferta.com/covers/17/426e8610/384x512.webp","dressmaker":"https://img.juegosdeoferta.com/covers/18/d1fa68d6/384x512.webp","final-fantasy-resonance":"https://img.juegosdeoferta.com/covers/22/bd1b7fe3/384x512.webp","impulsow":"https://img.juegosdeoferta.com/covers/22814/9a9a60b1/384x512.webp","zodiac-hellish-memory":"https://img.juegosdeoferta.com/covers/24872/b33f9e60/384x512.webp","gravnewton":"https://img.juegosdeoferta.com/covers/31567/53246e87/384x512.webp","gimel-dimension":"https://img.juegosdeoferta.com/covers/32792/3c3f949c/384x512.webp"});
 const $=s=>document.querySelector(s),root=$('#pc-catalog'),live=new Set(['steam','gog']),name={steam:'Steam',gog:'GOG',epic:'Epic Games',ubisoft:'Ubisoft Store',xbox:'Xbox PC',battle:'Battle.net'},stores={steam:'https://store.steampowered.com/search/?specials=1&cc=es&l=spanish',gog:'https://www.gog.com/en/games?discounted=true',epic:'https://store.epicgames.com/sales-and-specials/?lang=es-ES',ubisoft:'https://store.ubisoft.com/es/deals',xbox:'https://www.microsoft.com/es-es/store/deals/games/pc',battle:'https://eu.shop.battle.net/es-es'};
 const slugRE=/^[a-z0-9-]{1,120}$/,coverRE=/^https:\/\/img\.juegosdeoferta\.com\/covers\/\d+\/[a-f0-9]+\/(192x256|384x512)\.webp$/,cur=new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}),ints=new Intl.NumberFormat('es-ES',{useGrouping:'always'});
 const normalize=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const hold=new Map(),priceCache=new Map(),detailCache=new Map(),meta=new Map(),inflight=new Set();let attemptKey='',attemptAt=0,id=0,generation=0,bar=12,data=null,loadedKey='',targetKey='',visible=false,disableMetaUntil=0,loading=false,error=false,extras=[],lastDraw='',hooks={},detailId=0,enriching=false;
 function el(t,c,v){const x=document.createElement(t);if(c)x.className=c;if(v!==undefined)x.textContent=v;return x;}
 function button(t,f,c='game-action'){const x=el('button',c,t);x.type='button';x.onclick=f;return x;}
 function safeText(value,n){return typeof value==='string'?value.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,n):'';}
 function icon(){const n='http://www.w3.org/2000/svg',svg=document.createElementNS(n,'svg'),use=document.createElementNS(n,'use');svg.setAttribute('aria-hidden','true');use.setAttribute('href','#gamepad');svg.append(use);return svg;}
 function open(u){if(window.Native?.openPcLink)window.Native.openPcLink(u);else window.open(u,'_blank','noopener,noreferrer');}
 function receive(i,data){const x=hold.get(i);if(!x)return;hold.delete(i);clearTimeout(x.timeout);data?x.resolve(data):x.reject(Error('No disponible'));}
 function request(action,params){if(typeof window.Native?.pcRequest==='function')return new Promise((resolve,reject)=>{const i=++id,timeout=setTimeout(()=>{hold.delete(i);reject(Error('Sin respuesta'));},35000);hold.set(i,{resolve,reject,timeout});window.Native.pcRequest(action,['ofertas-pc','galeria-pc'].includes(action)?Object.values(params).join('|'):params.juegos,i);});return window.TechnoChollosHybrid.pcRequest(action,params);}
 async function readPrice(params){
  try{return await request('ofertas-pc',params);}catch(e){if(window.Native)throw e;}
  const q=new URLSearchParams({market:'es',platform:params.tienda,official_only:'true',sort:params.orden,limit:'50'});if(params.genero)q.set('genre',params.genero);if(params.precio)q.set('max_price',params.precio);if(params.minimo==='1')q.set('historical_low','true');
  const r=await fetch('https://juegosdeoferta.com/api/v1/deals?'+q,{redirect:'error',credentials:'omit',signal:AbortSignal.timeout(9000)});if(!r.ok||!(r.headers.get('Content-Type')||'').includes('json'))throw Error('No disponible');const t=await r.text();if(t.length>262144)throw Error('Respuesta demasiado grande');return {...JSON.parse(t),direct:true};
 }
 function wire(raw,p){
  if(raw.direct&&(raw.market!=='es'||raw.currency!=='EUR'))throw Error('Datos no válidos');const source=raw.direct?raw.results:raw.rows;if(!Array.isArray(source)||source.length>50)throw Error('Datos no válidos');const found=new Set(),shop=p.tienda,known=window.TechnoChollosData?.pcCover;
  return source.flatMap(x=>{
   if(!x)return [];let row=x;
   if(raw.direct){if(x.store?.slug!==shop||x.platform!==shop||x.kind!=='official'||x.approximate!==false||x.region!=='España'||x.billedCurrency!=='EUR'||x.productKind!=='game'||x.editionCode!=='standard'||x.price?.currency!=='EUR'||x.referencePrice?.currency!=='EUR'||x.goUrl!=='https://juegosdeoferta.com/go/'+x.offerId+'?pos=api')return [];
    row={slug:x.game?.slug,title:x.game?.title,shop,id:x.offerId,c:Math.round(x.price.amount*100),b:Math.round(x.referencePrice.amount*100),d:x.discountPct,low:x.historicalLow===true};}
   const title=safeText(row.title,135);if(row.shop!==shop||!slugRE.test(row.slug||'')||!title||!Number.isSafeInteger(row.id)||row.id<1||row.id>99999999999999||![row.c,row.b,row.d].every(Number.isSafeInteger)||row.c<=0||row.b<=row.c||row.b>10000000||row.d<1||row.d>99||Math.abs(Math.round(100*(row.b-row.c)/row.b)-row.d)>1||found.has(row.slug)||p.precio&&row.c>Number(p.precio)*100||p.minimo==='1'&&row.low!==true)return [];
   found.add(row.slug);const fallback=row.cover||(Object.prototype.hasOwnProperty.call(seed,row.slug)?seed[row.slug]:'')||known?.(row.slug)||hooks.cover?.(row.slug)||'';return [{...row,title,cover:coverRE.test(fallback)?fallback:'',url:'https://juegosdeoferta.com/go/'+row.id+'?pos=api'}];
  });
 }
 function query(){return {tienda:$('#pc-store').value,genero:$('#pc-genre').value,precio:$('#pc-price').value,minimo:$('#pc-low').checked?'1':'0',orden:$('#pc-sort').value};}
 async function load(force=false){
  if(!visible)return;const q=query(),store=q.tienda,k=Object.values(q).join('|');
  if(!live.has(store)){generation++;data=null;loadedKey=targetKey=k;loading=false;error=false;draw();return;}
  if(loading&&targetKey===k||!force&&(loadedKey===k&&data&&Date.now()-data.at<600000||attemptKey===k&&Date.now()-attemptAt<60000)){draw();return;}
  const c=priceCache.get(k),i=++generation;targetKey=k;
  if(!force&&c&&Date.now()-c.at<600000){data=c;loadedKey=k;loading=false;error=false;draw();return;}
  if(k!==loadedKey)data=null;attemptKey=k;attemptAt=Date.now();loading=true;error=false;draw();
  try{const raw=await readPrice(q),v={at:Date.now(),rows:wire(raw,q),direct:!!raw.direct};if(priceCache.size>=18)priceCache.delete(priceCache.keys().next().value);priceCache.set(k,v);if(i===generation){data=v;loadedKey=k;}}
  catch(_){if(i===generation)error=true;}
  finally{if(i===generation){loading=false;draw();}}
 }
 function image(state,row){const art=state.querySelector('.pc-art');const cover=meta.get(row.slug)?.cover||row.cover;if(!coverRE.test(cover||'')||art.dataset.cover===cover)return;
  const small=cover.replace(/\/(?:384x512|192x256)\.webp$/,'/192x256.webp'),large=cover.replace(/\/(?:384x512|192x256)\.webp$/,'/384x512.webp');
  art.dataset.cover=cover;const i=el('img'),priority=Number(state.dataset.coverOrder)<(window.matchMedia('(max-width: 720px)').matches?1:3);let retry=false;
  i.alt='';i.width=51;i.height=69;i.loading=priority?'eager':'lazy';i.fetchPriority=priority?'high':'auto';i.decoding='async';i.referrerPolicy='no-referrer';
  i.onload=()=>{if(art.dataset.cover!==cover){i.remove();return;}i.classList.add('ready');const prev=art.querySelector('img.ready:not(:last-child)');if(prev&&prev.src!==i.src&&prev.src.replace(/\/(?:192x256|384x512)[.]webp$/,'')!==i.src.replace(/\/(?:192x256|384x512)[.]webp$/,'')){window.TechnoPcViewer.horizontal(i,prev,1,()=>prev.remove());}else for(const old of art.querySelectorAll('img'))if(old!==i)old.remove();};
  i.onerror=()=>{if(!retry&&art.dataset.cover===cover){retry=true;i.src=large;}else i.remove();};i.src=small;art.append(i);
 }
 function paint(r,node){image(node,r);const chip=node.querySelector('.pc-review'),m=meta.get(r.slug);chip.hidden=!(m?.n>0);if(!chip.hidden)chip.textContent=`${Math.round(100*m.p/m.n)} % positivas en Steam · ${ints.format(m.n)} reseñas`;}
 function enrich(rows){if(!visible||enriching||Date.now()<disableMetaUntil)return;const now=Date.now(),stale=s=>!(meta.get(s)?.until>now),q=rows.filter(r=>stale(r.slug)&&!inflight.has(r.slug)).slice(0,12).map(r=>r.slug);if(!q.length)return;enriching=true;const key=lastDraw;
  const run=async()=>{while(q.length&&visible&&key===lastDraw&&Date.now()>=disableMetaUntil){const part=q.splice(0,3).filter(s=>stale(s)&&!inflight.has(s));if(!part.length)continue;part.forEach(s=>inflight.add(s));try{
    const x=await request('fichas-pc',{juegos:part.join(',')});if(!x?.values||!Object.keys(x.values).length)disableMetaUntil=Date.now()+90000;
    for(const slug of part){const d=x.values?.[slug];const m={cover:coverRE.test(d?.cover||'')?d.cover:'',until:now+90000};if(Number.isSafeInteger(d?.n)&&Number.isSafeInteger(d.p)&&d.n>0&&d.p>=0&&d.p<=d.n){m.n=d.n;m.p=d.p;m.until=now+21600000;}if(meta.size>=250)meta.delete(meta.keys().next().value);meta.set(slug,m);}
    for(const r of rows){const e=root.querySelector('[data-pc-slug="'+r.slug+'"]');if(e)paint(r,e);}
   }catch(_){disableMetaUntil=Date.now()+90000;$('#pc-meta-note').hidden=false;}
   finally{part.forEach(s=>inflight.delete(s));}
  }};void run().finally(()=>{enriching=false;if(key!==lastDraw&&visible)draw();});
 }
 function details(row){const box=$('#pc-detail'),n=++detailId,title=safeText(row.title,135),shopName=name[row.shop]||'la tienda';if(!title||!row.dated&&!slugRE.test(row.slug||''))return;$('#pc-detail-title').textContent=title;const content=$('#pc-detail-body');content.replaceChildren();
  if(row.buy&&Number.isSafeInteger(row.c)&&(row.c>0||row.dated?.freePromo&&row.c===0)){const top=el('div','pc-gallery-offer'),price=el('p','','Oferta en '+shopName);price.append(el('strong','',cur.format(row.c/100)));top.append(price,button('Ver oferta en '+shopName,row.buy));content.append(top);}
  if(row.dated){
   const seller=safeText(row.dated.sellerInfo?.blurb,180),media=backupLink(row),fallback=row.backupMedia;
   if(seller||media){const info=el('section','pc-backed-detail');const sourceTitle=seller?'Descripción de '+shopName:fallback.store==='steam'?'Ficha del mismo juego en Steam':'Ficha del mismo juego en GOG';info.append(el('h3','',sourceTitle));info.append(el('p','pc-note',seller||safeText(fallback.blurb,180)));content.append(info);}
   if(media&&!seller)content.append(button('Abrir ficha de referencia',()=>open(media)));
   if(hooks.shareDated)content.append(button('Compartir oferta',()=>hooks.shareDated(row.dated)));
  }
  const rest=el('div','pc-detail-rest'),status=el('p','pc-note','Consultando la galería y la ficha…');status.setAttribute('role','status');rest.append(status);content.append(rest);const source=$('#pc-detail-source');source.hidden=!slugRE.test(row.slug||'')||!['steam','gog','catalog'].includes(row.shop);source.onclick=()=>open('https://juegosdeoferta.com/juego/'+row.slug);if(!box.open)box.showModal();hooks.dialog?.();
  const key=[row.shop,row.slug,row.id||0].join('|'),cached=detailCache.get(key);let requestData=row.dated&&(!['epic','ubisoft','steam','gog'].includes(row.shop)||!slugRE.test(row.slug||''))?Promise.resolve({unavailable:false}):cached?.until>Date.now()?Promise.resolve(cached.value):request('galeria-pc',{juegos:row.slug,tienda:row.shop,oferta:String(row.id||0)}).then(out=>{
   if(!out||!('gallery' in out))throw Error('Motor anterior');if(detailCache.size>=80)detailCache.delete(detailCache.keys().next().value);detailCache.set(key,{value:out,until:Date.now()+(out.gallery?30*60000:90000)});return out;
  }).catch(()=>['steam','gog','catalog'].includes(row.shop)?request('ficha-pc',{juegos:row.slug}).then(x=>({steam:x.values?.[row.slug],unavailable:true})):({unavailable:true}));
  requestData.then(out=>{if(n!==detailId||!box.open)return;rest.replaceChildren();const ctx={shop:row.shop,shopName,title,open,dialog:hooks.dialog};const has=window.TechnoPcGallery.mount(rest,{...ctx,gallery:out.gallery})||(row.dated&&backupLink(row)&&window.TechnoPcGallery.mount(rest,{...ctx,gallery:row.backupMedia.gallery}));
   if(!has)rest.append(el('p','pc-note',out.unavailable?'La galería no está disponible ahora.':'No hay capturas verificadas para esta ficha.'));
   const d=out.steam||(row.dated&&backupLink(row)?row.backupMedia.spec:null);if(d){const fields=[['Idiomas',d.langs],['Fecha de lanzamiento',d.date],['Sistemas',d.systems],['Géneros',d.genres],['Modos y funciones',d.modes],['Desarrollo',d.dev]],dl=el('dl','pc-attrs');for(const [label,value] of fields){const text=Array.isArray(value)?value.slice(0,12).filter(x=>typeof x==='string').join(', '):value;const v=safeText(text,480);if(v)dl.append(el('dt','',label),el('dd','',v));}if(dl.children.length){const meta=el('section','pc-gallery-meta');meta.append(el('h3','','Datos del juego · Steam'));if(row.shop!=='steam')meta.append(el('p','pc-note','Los requisitos y los idiomas de Steam pueden variar según la tienda o la edición.'));meta.append(dl);rest.append(meta);}}
  }).catch(()=>{if(n===detailId&&box.open)rest.replaceChildren(el('p','pc-note','No se pudo consultar la ficha. Puedes seguir abriendo la oferta original.'));});
 }
 function detailsLegacy(g,buy){const m=/^(epic|ubisoft):([a-z0-9-]{1,120})$/.exec(g?.favoriteKey||'');if(!m||g.store!==m[1])return;details({title:g.title,shop:m[1],slug:m[2],c:g.cents,buy});}
 function backupLink(row){const m=row.backupMedia;if(!m||typeof m.url!=='string')return '';return m.store==='steam'&&/^https:\/\/store[.]steampowered[.]com\/app\/[1-9][0-9]{1,9}\/$/.test(m.url)||m.store==='gog'&&/^https:\/\/www[.]gog[.]com\/game\/[a-z0-9_]{1,125}$/.test(m.url)?m.url:'';}
 function datedImage(art,row,index){const urls=[];for(const [src,backup] of [[row.cover,false],[row.backupMedia?.cover,true]]){if(typeof src!=='string'||!src.startsWith('https://'))continue;for(const u of [src.replace(/\/384x512[.]webp$/,'/192x256.webp'),src])if((!row.acceptImage||row.acceptImage(u))&&!urls.some(v=>v.src===u))urls.push({src:u,backup});}if(!urls.length)return;
  const img=el('img');img.alt='';img.width=51;img.height=69;img.loading=index<3?'eager':'lazy';img.decoding='async';img.referrerPolicy='no-referrer';let i=0;
  img.onload=()=>{if(img.naturalWidth<25||img.naturalHeight<25){img.onerror();return;}if(urls[i].backup){art.classList.add('pc-art-contain');art.title='Imagen del mismo juego en '+(row.backupMedia.store==='steam'?'Steam':'GOG');}img.classList.add('ready');};img.onerror=()=>{if(++i<urls.length)img.src=urls[i].src;else {img.remove();row.failedImages?.(urls.map(x=>x.src));}};img.src=urls[0].src;art.append(img);
 }
 function frame(index,heading){const c=el('article','pc-card'),art=el('div','pc-art'),copy=el('div','pc-info'),p=el('p','pc-money'),r=el('p','pc-review'),actions=el('div','pc-actions');c.dataset.coverOrder=index;if(heading)art.append(icon());r.hidden=true;c.append(art,copy);return {c,art,copy,p,r,actions};}
 function card(row,index){const {c,art,copy,p,r,actions}=frame(index,true);if(!row.dated)c.dataset.pcSlug=row.slug;
  const buy=row.dated?()=>hooks.openDated?.(row.dated):()=>open(row.url);p.append(el('strong','',row.dated?.freePromo?'0 €':cur.format(row.c/100)));if(row.b>row.c)p.append(el('del','',cur.format(row.b/100)));if(row.dated?.freePromo||row.d>0)p.append(el('span','pc-percent',row.dated?.freePromo?'Gratis para quedártelo':`−${row.d} %`));
  actions.append(button('Ficha del juego',()=>details({...row,buy})),button('Ver oferta',buy,'visit'));
  const cmp=button('Comparar e histórico',()=>row.dated?hooks.compareDated?.(row.dated,cmp):hooks.compare?.(row,cmp));cmp.disabled=row.dated?(!['steam','gog','ubisoft','epic'].includes(row.shop)||!row.slug||!hooks.compareDated):!hooks.compare;if(cmp.disabled)cmp.title='Datos de comparación no verificados para esta oferta';actions.append(cmp);
  const saved=row.dated?hooks.savedDated?.(row.dated):hooks.isSaved?.(row);const save=button(saved?'Guardado':'Guardar',()=>row.dated?hooks.saveDated?.(row.dated):hooks.save?.({...row,cover:meta.get(row.slug)?.cover||row.cover}));save.setAttribute('aria-pressed',String(!!saved));actions.append(save);
  copy.append(el('span','pc-shop',name[row.shop]),el(row.home?'h3':'h2','',row.title),p,r);
  if(row.dated){const g=row.dated;const tag=g.freePromo&&g.ends?'Reclámalo antes del '+fmtDate.format(g.ends):g.seen?(g.campaign?'Publicado ':'Revisado ')+fmtDate.format(g.seen):'';const end=g.freePromo?'':g.saleEnd?'Fin en tienda: '+fmtDate.format(g.saleEnd):g.campaign&&g.ends?'Hasta '+fmtDate.format(g.ends):'';copy.append(el('p','pc-dated-meta',[safeText(g.editionLabel,80),tag,end].filter(Boolean).join(' · ')));datedImage(art,row,index);}
  copy.append(actions);if(!row.dated)paint(row,c);return c;
 }
 function homeCard(g,index,acceptImage,failedImages){return card({...datedRow(g),home:true,acceptImage,failedImages},index);}
 function homeTech(row,index){const {c,art,copy,p,actions}=frame(index,false);c.classList.add('home-tech');const img=el('img');img.alt='';img.width=51;img.height=51;img.loading=index<3?'eager':'lazy';img.decoding='async';img.referrerPolicy='no-referrer';let i=0;img.onload=()=>{if(img.naturalWidth<25||img.naturalHeight<25){img.onerror();return;}img.classList.add('ready');};img.onerror=()=>{if(++i<row.images.length)img.src=row.images[i];else{img.remove();row.failedImages(row.images);}};img.src=row.images[0];art.append(img);
  p.append(el('strong','',cur.format(row.price)));if(row.discount>0)p.append(el('del','',cur.format(row.ref)),el('span','pc-percent',`−${row.discount} %`));copy.append(el('span','pc-shop',row.shop),el('h3','',row.title),p);if(row.stockUnconfirmed)copy.append(el('p','pc-dated-meta','Stock sin confirmar'));const action=button(row.label,row.open,'visit');action.setAttribute('aria-label',row.label+': '+row.title);actions.append(action);copy.append(actions);return c;
 }
 function datedRow(g){const key=String(g.favoriteKey||'').split(':'),slug=key[0]===g.store&&slugRE.test(key[1]||'')?key[1]:'';return {dated:g,shop:g.store,slug,title:g.title,c:g.cents,b:g.before,d:g.discount,cover:g.cover,backupMedia:g.backupMedia};}
 const fmtDate=new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
 function draw(){if(!visible)return;const q=query(),store=q.tienda,isLive=live.has(store),needle=normalize($('#pc-query').value.trim()),floor=Number($('#pc-discount').value);$('#pc-selection-note').hidden=isLive;$('#pc-live-note').hidden=!isLive;$('#pc-genre').disabled=$('#pc-low').disabled=!isLive;if(!isLive){const original=extras.filter(g=>g.store===store&&!g.freePromo&&(!g.ends||g.ends>Date.now())&&g.cents>0&&(!q.precio||g.cents<=Number(q.precio)*100)&&g.discount>=floor&&normalize(g.title).includes(needle));if(q.orden==='precio')original.sort((a,b)=>a.cents-b.cents);else if(q.orden==='descuento')original.sort((a,b)=>b.discount-a.discount);else if(q.orden==='novedad')original.sort((a,b)=>b.seen-a.seen);const key=JSON.stringify([store,original,original.map(g=>hooks.savedDated?.(g))]);if(lastDraw!==key){lastDraw=key;$('#pc-grid').replaceChildren(...original.map(datedRow).map(card));}$('#pc-count').textContent=original.length?original.length+' ofertas de selección fechada':(store==='epic'?'No hay ofertas de pago de Epic verificadas en euros para esta consulta.':'No hay ofertas verificadas para esta consulta.');$('#pc-more').hidden=true;$('#pc-meta-note').hidden=true;return;}
  const rows=(data?.rows||[]).filter(row=>row.d>=floor&&normalize(row.title).includes(needle)),show=rows.slice(0,bar),key=JSON.stringify([targetKey,show,show.map(r=>hooks.isSaved?.(r))]);
  if(lastDraw!==key){lastDraw=key;$('#pc-grid').replaceChildren(...show.map(card));}
  $('#pc-more').hidden=show.length>=rows.length;$('#pc-reload').disabled=loading;
  $('#pc-count').textContent=loading?'Consultando ofertas…':error?'No se pudo actualizar. Vuelve a intentarlo.':rows.length?`${show.length} de ${rows.length} ofertas de esta consulta · Hasta 50 por consulta`:'No hay ofertas verificadas para esta consulta.';
  $('#pc-meta-note').hidden=!data?.direct;enrich(show.slice(Math.max(0,bar-12)));
 }
 function show(on,old,api){root.hidden=!on;visible=on;extras=Array.isArray(old)?old:[];if(api)hooks=api;if(on)void load();}
 for(const sel of ['#pc-store','#pc-genre','#pc-price','#pc-low','#pc-sort'])$(sel).addEventListener('change',()=>{bar=12;void load();});
 for(const sel of ['#pc-query','#pc-discount'])$(sel).addEventListener(sel==='#pc-query'?'input':'change',()=>{bar=12;draw();});
 $('#pc-more').onclick=()=>{bar+=12;draw();};$('#pc-reload').onclick=()=>{if(live.has(query().tienda))load(true);else hooks.reloadDated?.();};$('#pc-official').onclick=()=>open(stores[$('#pc-store').value]||stores.steam);$('#pc-search-title').onclick=()=>$('#catalog-open').click();$('#pc-free-tab').onclick=()=>$('#game-free').click();$('#pc-fav-tab').onclick=()=>$('#game-favorites').click();$('#pc-detail-close').onclick=()=>$('#pc-detail').close();$('#pc-detail').addEventListener('close',()=>{detailId++;hooks.dialog?.();});
 return Object.freeze({show,receive,detailsLegacy,homeCard,homeTech});
})();
