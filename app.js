'use strict';
(()=>{
 const VERSION='technochollos-pages-1.';
 const store={read:(name,def)=>{try{return JSON.parse(localStorage.getItem(VERSION+name))??def;}catch(_){return def;}},write:(name,value)=>{try{localStorage.setItem(VERSION+name,JSON.stringify(value));return true;}catch(_){return false;}}};
 const now=()=>Date.now(),DAY=86400000;
 const dayFmt=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'});
 function date(t){const p=dayFmt.formatToParts(t);return ['year','month','day'].map(k=>p.find(x=>x.type===k).value).join('-');}
 function cutoff(){const current=date(now()), [y,m,d]=current.split('-').map(Number), last=new Date(Date.UTC(y,m-2,0)).getUTCDate();return new Date(Date.UTC(y,m-3,Math.min(d,last))).toISOString().slice(0,10);}
 const normal=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const hardwareHosts=new Set(['www.game.es','www.elcorteingles.es','www.coolmod.com','coolmod.com','lifeinformatica.com','www.lifeinformatica.com','checkedprice.com','www.checkedprice.com','chollosmaniacos.com','www.chollosmaniacos.com']);
 const gameHosts=new Set(['juegosdeoferta.com','store.epicgames.com','store.steampowered.com','www.gog.com','store.ubisoft.com','www.xbox.com','www.microsoft.com','eu.shop.battle.net','www.xataka.com']);
 const official={steam:'https://store.steampowered.com/search/?specials=1&cc=es&l=spanish',epic:'https://store.epicgames.com/sales-and-specials/?lang=es-ES',gog:'https://www.gog.com/en/games?discounted=true',xbox:'https://www.microsoft.com/es-es/store/deals/games/pc',battle:'https://eu.shop.battle.net/es-es',ubisoft:'https://store.ubisoft.com/es/deals'};
 const validKey=/^(catalog|steam|epic|ubisoft|xbox|battle|gog):[a-z0-9-]{1,120}$/;
 let state={entries:store.read('history',[]),feeds:{},cutoff:cutoff(),attempted:0},games={deals:[],monthly:store.read('month',[])},favorites=store.read('favorites',{}),pending={hard:false,games:false},started={hard:0,games:0},lastHardGood=0,lastGameGood=0,library=[],detail=[],detailGeneration=0,gamesError=false;
 if(!Array.isArray(state.entries))state.entries=[]; if(!Array.isArray(games.monthly))games.monthly=[];if(!favorites||typeof favorites!=='object'||Array.isArray(favorites))favorites={};
 for(const row of state.entries)delete row.activeUntil;
 function runtime(fn,...args){return window.TechnoChollosHybrid[fn](...args);}
 function toast(msg){let el=document.getElementById('web-toast');if(!el){el=document.createElement('p');el.id='web-toast';el.setAttribute('role','status');document.body.append(el);} el.textContent=msg;clearTimeout(toast.timer);toast.timer=setTimeout(()=>{el.textContent='';},6000);}
 function save(key,value){if(!store.write(key,value)&&!save.warned){save.warned=true;toast('Este navegador no deja guardar datos. El historial y favoritos solo duran mientras esta página esté abierta.');}}
 function openable(address,policy){try{const u=new URL(address);return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&policy.has(u.hostname)?u.href:'';}catch(_){return '';}}
 function open(address,policy){const u=openable(address,policy);if(u)window.open(u,'_blank','noopener,noreferrer');else toast('El enlace ya no se puede comprobar.');}
 function refreshRows(){state.cutoff=cutoff();state.entries=state.entries.filter(r=>r.date>=state.cutoff||r.activeUntil>now());window.renderAvisos(state,pending.hard);}
 function mergeHardware(fresh){
  const map=new Map(), cross=new Map(), xkey=r=>[r.source,normal(r.shop),normal(r.title),r.date,r.price].join('/');
  for(const r of state.entries){if(r.date>=state.cutoff){map.set(r.id,{...r,activeUntil:0});cross.set(xkey(r),r.id);}}
  for(const r of fresh.entries||[]){if(!r?.id||!r.date||r.date>date(now())||r.date<state.cutoff&&r.activeUntil<=now())continue;
   const match=map.has(r.id)?r.id:(!r.merchantFeed&&cross.get(xkey(r)))||r.id, previous=map.get(match);
   const out={...r,id:match};
   if(previous){if(previous.checked>r.checked)continue;if(previous.checked===r.checked&&previous.price===r.price)out.activeUntil=Math.max(r.activeUntil||0,previous.activeUntil||0);if((r.merchantFeed||r.dateKind==='verified')&&previous.price===r.price&&previous.published<r.published){out.date=previous.date;out.published=previous.published;}}
   map.set(match,out);cross.set(xkey(r),match);
  }
  state={...fresh,cutoff:state.cutoff,entries:[...map.values()].sort((a,b)=>b.published-a.published).slice(0,2200)};
  save('history',state.entries);}
 async function hardware(manual=false){const t=now();
  if(pending.hard||manual&&t-started.hard<120000||!manual&&t-lastHardGood<50*60000){if(manual&&!pending.hard)toast('Se ha intentado actualizar hace menos de dos minutos.');return;}
  started.hard=t;pending.hard=true;refreshRows();try{
   const res=await runtime('getHardware');lastHardGood=t;mergeHardware(res);
  }catch(_){state.attempted=t;toast('No se han podido consultar las fuentes. El historial sigue disponible.');}finally{pending.hard=false;refreshRows();}
 }
 const current=r=>r&&(r.campaign||r.seen>=now()-DAY)&&(!r.ends||r.ends>now());
 function drawGames(){window.renderGameDeals(games,pending.games,gamesError,favorites,{});}
 function addMonthly(next){const month=date(now()).slice(0,7), best=new Map();
  const score=(a,b)=>b.discount-a.discount||a.cents-b.cents||a.title.localeCompare(b.title,'es');
  for(const r of [...games.monthly,...next]){if(!r||r.freePromo||!r.favoriteKey||date(r.seen).slice(0,7)!==month||r.discount<40)continue;const old=best.get(r.favoriteKey);if(!old||score(r,old)<0)best.set(r.favoriteKey,r);}
  games.monthly=[...best.values()].sort(score).slice(0,30);save('month',games.monthly);
 }
 async function loadGames(force=false){const t=now();if(pending.games||t-started.games<60000||!force&&t-lastGameGood<15*60000)return;pending.games=true;started.games=t;drawGames();
  try{const res=await runtime('getGames');gamesError=!!res.partial;const previous=games.deals, had=new Set(res.deals.map(r=>r.id));games={...res,monthly:games.monthly};
    if(res.partial)games.deals.push(...previous.filter(r=>!r.freePromo&&current(r)&&!had.has(r.id)));
    addMonthly(res.deals);if(!gamesError)lastGameGood=t;
  }catch(_){gamesError=true;games.freePartial=true;}finally{pending.games=false;drawGames();}
 }
 const pcRecent=new Map();
 function target(key){return games.deals.find(r=>r.favoriteKey===key)||favorites[key]||pcRecent.get(key)||library.find(r=>r.favoriteKey===key)||games.monthly.find(r=>r.favoriteKey===key);}
 function favoriteGame(key){if(!validKey.test(key))return;if(Object.prototype.hasOwnProperty.call(favorites,key))delete favorites[key];else{
  const r=target(key);if(!r)return;favorites[key]={title:r.title,store:r.store,cover:r.cover,genres:r.genres,year:r.year};
 }save('favorites',favorites);drawGames();}
 function gameById(id){return [...games.deals,...detail].find(r=>r.id===id&&current(r));}
 async function details(key){if(!validKey.test(key))return;const r=target(key);if(!r)return;const v=++detailGeneration,slug=key.split(':')[1],title=r.title;
  window.renderGameDetails(v,title,[],[],true,false,false);
  const best=new Map(); const live=games.deals.filter(x=>x.favoriteKey.split(':')[1]===slug&&normal(x.title)===normal(title)&&current(x));
  try{const data=await runtime('gameDetails',slug,title);if(v!==detailGeneration)return;
   for(const x of (data.prices||[]).filter(x=>x.store!=='ea'&&x.store!=='epic'))if(!best.has(x.store)||x.cents<best.get(x.store).cents)best.set(x.store,x);
   for(const x of live)if(x.freePromo||!best.has(x.store))best.set(x.store,x);
   detail=[...best.values()].sort((a,b)=>a.cents-b.cents);window.renderGameDetails(v,title,detail,data.points||[],false,data.priceError,data.historyError);
  }catch(_){if(v!==detailGeneration)return;detail=live.sort((a,b)=>a.cents-b.cents);window.renderGameDetails(v,title,detail,[],false,true,true);}
 }
 function copyLink(id){const r=gameById(id);const u=r&&openable(r.url,gameHosts);if(!u){toast('La oferta ha caducado o no se ha podido comprobar.');return;}
  const d=document.createElement('dialog'), title=document.createElement('h2'), input=document.createElement('input'), button=document.createElement('button');d.className='web-copy';title.textContent='Compartir oferta';input.value=u;input.readOnly=true;input.setAttribute('aria-label','Enlace de la oferta');button.textContent='Cerrar';button.className='game-action';button.onclick=()=>d.close();d.append(title,input,button);document.body.append(d);d.addEventListener('close',()=>d.remove());d.showModal();input.select();
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(u).then(()=>{if(d.open)d.close();toast('Enlace copiado.');},()=>{});
 }
 window.TechnoChollosWeb={ready(){hardware();document.addEventListener('visibilitychange',()=>{if(!document.hidden){hardware();if(['games','home'].includes(document.body.dataset.view))loadGames();}});setInterval(()=>{if(!document.hidden){hardware();if(['games','home'].includes(document.body.dataset.view))loadGames();}},15*60000);},refresh:()=>hardware(true),loadGames,favoriteGame,
  open(id,kind,active){const r=state.entries.find(o=>o.id===id);if(!r||active&&!(r.activeUntil>now())){refreshRows();toast('La oferta ya no se puede confirmar.');return;}
   const target=kind==='direct'?r.direct:kind==='redirect'?r.offer:r.notice;open(target,hardwareHosts);},
  pcRemember(shop,slug,title){if(!['steam','gog'].includes(shop)||!/^[a-z0-9-]{1,120}$/.test(slug)||typeof title!=='string'||!title||title.length>135)return;if(pcRecent.size>=80)pcRecent.delete(pcRecent.keys().next().value);pcRecent.set(shop+':'+slug,{title,store:shop});},
  pcFavorite(shop,slug,title,cover){const key=shop+':'+slug;if(!['steam','gog'].includes(shop)||!/^[a-z0-9-]{1,120}$/.test(slug)||typeof title!=='string'||!title||title.length>135)return;
   if(Object.prototype.hasOwnProperty.call(favorites,key))delete favorites[key];else if(Object.keys(favorites).length<500)favorites[key]={title,store:shop,cover:/^https:\/\/img[.]juegosdeoferta[.]com\/covers\/\d+\/[a-f0-9]+\/(192x256|384x512)[.]webp$/.test(cover)?cover:'',genres:[]};save('favorites',favorites);drawGames();},
  openGame(id){const r=gameById(id);if(r)open(r.url,gameHosts);else toast('Actualiza la oferta antes de abrirla.');},shareGame:copyLink,
  gameDetails:details,closeGameDetails:()=>{++detailGeneration;detail=[];},openGamesStore:code=>open(official[code],gameHosts),
  openGamesSource:()=>open('https://juegosdeoferta.com/desarrolladores',gameHosts),openEpicSource:()=>open('https://www.xataka.com/seleccion/regalos-misteriosos-descuentazos-75-asi-ofertas-navidenas-2026-epic-games-videojuegos-para-pc',gameHosts),
  openUpcoming(id){const g=games.upcoming?.find(x=>x.id===id&&x.start>now());if(g)open(g.url,gameHosts);},
  async searchCatalog(query,version){try{library=await runtime('findGames',query);window.renderCatalog(version,library,false);}catch(_){window.renderCatalog(version,[],true);}},
 };
})();

;
'use strict';
if (!Element.prototype.replaceChildren) Element.prototype.replaceChildren = function(...nodes){this.textContent="";nodes.forEach(n=>this.appendChild(n));};
(()=>{
 const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
 const input=$('#query'), clear=$('#clear-search'), stores=$('#stores'), drawer=$('#nav-drawer'), openMenu=$('#open-menu');
 const SVG='http://www.w3.org/2000/svg';
 const create=(type,cls,t)=>{const e=document.createElement(type);if(cls)e.className=cls;if(t!==undefined)e.textContent=t;return e;};
 const icon=name=>{const e=document.createElementNS(SVG,'svg');e.setAttribute('aria-hidden','true');const use=document.createElementNS(SVG,'use');use.setAttribute('href','#'+name);e.append(use);return e;};
 const send=(fn,...a)=>{const bridge=window.Native||window.TechnoChollosWeb;if(bridge&&typeof bridge[fn]==='function')bridge[fn](...a);};
 const web=!!window.TechnoChollosWeb;
 const normalize=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const sourceNames={'direct-game':'GAME · Ofertas directas','direct-eci':'El Corte Inglés · Promociones de electrónica','cp-amazon':'CheckedPrice · Amazon España','cp-ali':'CheckedPrice · AliExpress','cm-pc':'Chollosmaniacos · PcComponentes','cm-cool':'Chollosmaniacos · Coolmod','cm-mm':'Chollosmaniacos · MediaMarkt','cm-gen':'Chollosmaniacos · Informática','cm-amz-electronica':'Chollosmaniacos · Amazon España (electrónica)','cm-amz-informatica':'Chollosmaniacos · Amazon España (informática)','cm-amz-tablets':'Chollosmaniacos · Amazon España (tablets)','cm-amazon-mov':'Chollosmaniacos · Amazon España (móviles)','cm-coolmod-inf':'Chollosmaniacos · Coolmod (informática)','cm-fnac-elu':'Chollosmaniacos · Fnac (electrónica)','cm-fnac-inf':'Chollosmaniacos · Fnac (informática)','cm-fnac-mov':'Chollosmaniacos · Fnac (móviles)','cm-pccomponentes-mov':'Chollosmaniacos · PcComponentes (móviles)','cm-mediamarkt-inf':'Chollosmaniacos · MediaMarkt (informática)','cm-mediamarkt-mov':'Chollosmaniacos · MediaMarkt (móviles)','cm-el-corte-ingles-elu':'Chollosmaniacos · El Corte Inglés (electrónica)','cm-el-corte-ingles-mov':'Chollosmaniacos · El Corte Inglés (móviles)','cm-carrefour-elu':'Chollosmaniacos · Carrefour (electrónica)','cm-carrefour-con':'Chollosmaniacos · Carrefour (consolas)','cm-xiaomi-elu':'Chollosmaniacos · Xiaomi (electrónica)','cm-powerplanetonline-elu':'Chollosmaniacos · PowerPlanetOnline (electrónica)','cm-samsung-elu':'Chollosmaniacos · Samsung (electrónica)','cm-oppo-elu':'Chollosmaniacos · OPPO (electrónica)','cm-con':'Chollosmaniacos · Consolas','cp-phone':'CheckedPrice · Móviles','cp-tablet':'CheckedPrice · Tablets','cm-pc-it':'Chollosmaniacos · PcComponentes Informática','cp-amazon-pc':'CheckedPrice · Amazon España (ordenadores)','cp-amazon-phones':'CheckedPrice · Amazon España (móviles)','cp-amazon-tabs':'CheckedPrice · Amazon España (tablets)','cool-catalog-pcs':'Coolmod · PCs montados','cool-catalog-lap':'Coolmod · Portátiles','cool-catalog-tab':'Coolmod · Tablets','woo-life-parts':'LIFE Informática · Componentes','woo-life-pcs':'LIFE Informática · PCs montados','woo-life-lap':'LIFE Informática · Portátiles'};
 const catNames={parts:'Componentes de PC',desktops:'PCs montados',laptops:'Portátiles',consoles:'Consolas',phones:'Móviles',tablets:'Tablets',peripherals:'Periféricos',accessories:'Accesorios y recambios',other:'Otra electrónica'};
 const hardwareType=o=>{
  const known=Object.prototype.hasOwnProperty.call(catNames,o.cat);
  if(o.categoryTrusted&&known)return o.cat;
  const t=normalize((o.title||'').split(':',1)[0]), full=normalize(o.title);
  if(/^(?:tarjetero|cables?|hubs?|usb c hub|adaptador(?:es)?|dock(?:ing)? station|estacion de acoplamiento)(?: |$)/.test(t))return 'accessories';
  if(/^(?:xiaomi tv|samsung tv|tv qled|smart tv)(?: |$)/.test(t))return 'other';
  if(/^(?:dron|drone|drones)(?: |$)/.test(t))return 'other';
  if(/\b(cargador|carcasa|funda|soporte|protector|cristal templado|bateria|repuesto|cable|adaptador|skin|maletin|lapiz|stylus|puntero|estuche|correa)\b/.test(t.slice(0,42))&&/\b(movil|iphone|smartphone|ipad|tablet|portatil|laptop|switch|ps5|xbox|steam deck|macbook)\b/.test(full))return 'accessories';
  if(/\b(auriculares|headset|teclado|keyboard|raton|mouse|monitor|alfombrilla|webcam|microfono|altavoces?|dock usb|capturadora|mando|gamepad|dualsense|dualshock|joy con|volante|tableta grafica|tabletas digitales|tableta de dibujo)\b/.test(t))return 'peripherals';
  if(/\b(pac man double feature|videojuego|juego fisico)\b/.test(t))return 'other';
  if(/\b(consola|playstation [345]|ps[345]|xbox series|xbox one|nintendo switch|steam deck|rog ally|legion go|msi claw)\b/.test(t))return 'consoles';
  if(/\b(portatil|ultraportatil|laptop|notebook|chromebook|macbook|lg gram|vivobook|zenbook|ideapad|thinkpad|thinkbook|surface laptop|acer aspire|acer nitro|hp victus|hp pavilion|hp omnibook|dell inspiron|dell latitude|legion (?:[57]|pro|slim))\b/.test(t)&&!/\b(ssd externo|proyector portatil|disco duro portatil)\b/.test(t))return 'laptops';
  if(/\b(tablet|tableta|ipad|galaxy tab|lenovo tab|matepad|mediapad|redmi pad|fire hd|poco pad|xiaomi pad|alldocube iplay|surface pro)\b/.test(t)&&!/\b(chocolate|turron)\b/.test(full))return 'tablets';
  if(/\b(iphone|smartphone|redmi|poco [fmx][0-9]+|xiaomi (?:1[0-9]|2[0-9])(?:t|s|c)? (?:ultra|lite|pro|max)|movil|telefono|google pixel|oneplus|motorola moto|(?:samsung )?galaxy (?:[asm][0-9]+|z))\b/.test(t))return 'phones';
  if(/\b(ordenador(?:es)? (?:de )?(?:escritorio|sobremesa|gaming|completo|premontado)|mini pc|mini computadora|nucbox|pc (?:gaming|gamer|premontado|montado|de sobremesa)|sobremesa|all in one|aio|imac|mac mini|mac studio)\b/.test(t)&&!/\b(caja|chasis|barebone|solo carcasa)\b/.test(t.slice(0,72)))return 'desktops';
  if(/\b(ssd|nvme|hdd|memoria ram|ddr[345]|procesador|cpu|gpu|rtx|tarjeta grafica|rx [0-9]+|ryzen|placa base|disco duro|fuente de alimentacion|ventilador|refrigeracion|chasis|gabinete|caja pc|pasta termica|tarjeta de red)\b/.test(t))return 'parts';
  return known?o.cat:'other';
 };
 const menuTree={home:['Inicio','week',[['top','Inicio']]],games:['Videojuegos PC','gamepad',[['offers','Ofertas'],['free','Solo 0 €'],['favorites','Favoritos'],['top','Top rebajas del mes']]],week:['Ofertas activas','week',[['all','Todo'],...Object.entries(catNames)]],consoles:['Consolas','gamepad',[['daily','Referencia diaria']]],reference:['Pantallas y sillas','compare',[['teles','Televisores'],['monitores','Monitores'],['sillas','Sillas']]],archive:['Historial','history',[['recent','Esta semana'],['week','Por semana'],['type','Por tipo']]]};
 const drawerGroups={}, drawerLinks=[];
 const menuLabel=(screen,sub)=>(menuTree[screen][2].find(x=>x[0]===sub)||[])[1]||'';
 const isDialogOpen=()=>[drawer,$('#catalog-dialog'),$('#game-detail'),$('#pc-detail')].some(d=>d.open);
 let menuSelection=false;
 function dialogState(){send('dialogState',isDialogOpen());}
 let drawerTimer=0;
 function finishDrawer(){clearTimeout(drawerTimer);drawerTimer=0;if(drawer.open&&drawer.classList.contains('is-closing'))drawer.close();}
 function hideDrawer(){
  if(!drawer.open||drawer.classList.contains('is-closing'))return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){drawer.close();return;}
  drawer.classList.add('is-closing');drawerTimer=setTimeout(finishDrawer,215);
 }
 drawer.addEventListener('animationend',e=>{if(e.target===drawer&&e.animationName==='drawer-out'&&!e.pseudoElement)finishDrawer();});
 drawer.addEventListener('cancel',e=>{e.preventDefault();hideDrawer();});
 function showDrawer(){if(isDialogOpen())return;if(drawerGroups[view]?.tagName==='DETAILS')drawerGroups[view].open=true;menuSelection=false;drawer.classList.remove('is-closing');drawer.showModal();document.body.classList.add('drawer-open');openMenu.setAttribute('aria-expanded','true');$('#menu-close').focus();dialogState();}
 openMenu.onclick=showDrawer;$('#menu-close').onclick=hideDrawer;
 let menuSwipe=null;
 document.addEventListener('touchstart',e=>{
  const t=e.touches[0],target=e.target;
  const editing=target instanceof Element&&target.closest('input,select,textarea,[contenteditable="true"],[data-horizontal-scroll]');
  menuSwipe=e.touches.length===1&&!isDialogOpen()&&!editing&&t.clientX<=document.documentElement.clientWidth/2?{id:t.identifier,x:t.clientX,y:t.clientY,at:Date.now()}:null;
 },{passive:true});
 document.addEventListener('touchmove',e=>{
  if(!menuSwipe||e.touches.length!==1){menuSwipe=null;return;}
  const t=e.touches[0],dx=t.clientX-menuSwipe.x,dy=Math.abs(t.clientY-menuSwipe.y);
  if(t.identifier!==menuSwipe.id||dx<-12||(dy>18&&dy>Math.max(0,dx)*0.72)){menuSwipe=null;return;}
  if(dx>=54&&dy<=dx*0.55&&e.cancelable)e.preventDefault();
 },{passive:false});
 document.addEventListener('touchend',e=>{
  if(!menuSwipe)return;const begin=menuSwipe;menuSwipe=null;
  const t=Array.from(e.changedTouches).find(t=>t.identifier===begin.id);if(!t)return;
  const dx=t.clientX-begin.x,dy=Math.abs(t.clientY-begin.y);
  if(!isDialogOpen()&&dx>=60&&dy<=Math.min(55,dx*0.55)&&Date.now()-begin.at<=850){if(e.cancelable)e.preventDefault();showDrawer();}
 },{passive:false});
 document.addEventListener('touchcancel',()=>{menuSwipe=null;},{passive:true});
 drawer.onclick=e=>{if(e.target===drawer&&e.clientX>drawer.getBoundingClientRect().right)hideDrawer();};
 drawer.addEventListener('close',()=>{clearTimeout(drawerTimer);drawerTimer=0;drawer.classList.remove('is-closing');document.body.classList.remove('drawer-open');openMenu.setAttribute('aria-expanded','false');if(menuSelection){const h=$(view==='home'?'#home-heading':view==='games'?'#games-heading':view==='consoles'?'#console-heading':view==='reference'?'#ref-heading':'#heading');h.focus({preventScroll:true});}else openMenu.focus({preventScroll:true});dialogState();});
 for(const [screen,[name,symbol,children]] of Object.entries(menuTree)){
  if(screen==='home'){const b=create('button','drawer-home');b.type='button';b.dataset.view='home';b.dataset.sub='top';b.append(icon('week'),create('span','','Inicio'));b.onclick=()=>{if(drawer.classList.contains('is-closing'))return;select('home');window.scrollTo(0,0);menuSelection=true;hideDrawer();};$('#drawer-links').append(b);drawerGroups.home=b;drawerLinks.push(b);continue;}
  const group=create('details','drawer-group'), heading=create('summary',''), angle=icon('chevron'), links=create('div','drawer-links');angle.classList.add('drawer-angle');heading.append(icon(symbol),create('span','',name),angle);
  for(const [sub,label] of children){const b=create('button','drawer-link',label);b.type='button';b.dataset.view=screen;b.dataset.sub=sub;b.onclick=()=>{if(drawer.classList.contains('is-closing'))return;select(screen,sub);window.scrollTo(0,0);menuSelection=true;hideDrawer();};links.append(b);drawerLinks.push(b);}
  group.append(heading,links);$('#drawer-links').append(group);drawerGroups[screen]=group;
 }
 window.closeTopDialog=()=>{if(window.TechnoPcViewer?.close())return;for(const dialog of [drawer,$('#catalog-dialog'),$('#game-detail'),$('#pc-detail')])if(dialog.open){if(dialog===drawer)hideDrawer();else dialog.close();return;}};
 const months=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
 const df=new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Madrid'});
 const at=s=>new Date(s+'T12:00:00Z');
 const iso=d=>d.toISOString().slice(0,10);
 const days=(s,n)=>{const d=at(s);d.setUTCDate(d.getUTCDate()+n);return iso(d);};
 const monday=s=>days(s,-((at(s).getUTCDay()+6)%7));
 const calendarDay=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'});
 const clock=new Intl.DateTimeFormat('es-ES',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Madrid'});
 const dayKey=t=>{const parts=calendarDay.formatToParts(t); return ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-');};
 const whenChecked=t=>dayKey(t)===dayKey(Date.now())?'hoy a las '+clock.format(t):df.format(t);
 const dateLabel=s=>{const d=at(s);return d.getUTCDate()+' '+months[d.getUTCMonth()];};
 const range=(a,b)=>at(a).getUTCMonth()===at(b).getUTCMonth()?`${at(a).getUTCDate()}–${dateLabel(b)}`:`${dateLabel(a)}–${dateLabel(b)}`;
 const euro=new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'});
 const hardwareShops=['AliExpress','Amazon España','ASUS','Carrefour','Coolmod','Econocom Store','El Corte Inglés','Fnac','GAME','LIFE Informática','MediaMarkt','OPPO','PcComponentes','PowerPlanetOnline','Samsung','TodoConsolas','Xiaomi'].sort((a,b)=>a.localeCompare(b,'es'));
 let view='home', category='all', archiveMode='week', gameMode='offers', state={}, busy=true, lastRender='', groupsOpen=new Set(), archiveSeen=new Set();
 function multiStore(root,entries,onChange,showCounts){
  const selected=new Set(), ui=new Map(), box=create('details','shop-choices'), summary=create('summary',''), text=create('span',''), chevron=icon('chevron');
  summary.append(text,chevron);box.append(summary);
  const panel=create('div','shop-choices-panel'), tools=create('div','shop-choices-tools'), help=create('small','','Marca una o varias tiendas'), reset=create('button','game-action','Todas');
  reset.type='button';tools.append(help,reset);panel.append(tools);if(showCounts)panel.append(create('small','shop-legend','0 = sin fichas en este apartado'));const field=create('fieldset','shop-rows');const legend=create('legend','visually-hidden','Filtrar por tiendas');field.append(legend);panel.append(field);
  for(const [key,name] of entries){
   const row=create('label','shop-row'), toggle=create('input'), label=create('span','',name), count=create('span','shop-num','');toggle.type='checkbox';toggle.value=key;
   row.append(toggle,label,count);ui.set(key,{toggle,count,label});field.append(row);
   toggle.onchange=()=>{if(toggle.checked)selected.add(key);else selected.delete(key);paint();onChange();};
  }
  const close=create('button','game-action shop-apply','Cerrar');close.type='button';close.onclick=()=>{box.open=false;summary.focus();};panel.append(close);box.append(panel);root.append(box);
  function paint(){const n=selected.size;text.textContent=n===0?'Todas las tiendas':n===1?ui.get([...selected][0]).label.textContent:`${n} tiendas`;summary.setAttribute('aria-label','Filtrar por tiendas: '+text.textContent);reset.disabled=n===0;}
  function clear(trigger){selected.clear();for(const t of ui.values())t.toggle.checked=false;paint();if(trigger)onChange();}
  reset.onclick=()=>clear(true);paint();
  return {selected,clear,accepts:key=>!selected.size||selected.has(key),paintCounts(rows){
   const totals=new Map();if(showCounts)for(const key of rows)totals.set(key,(totals.get(key)||0)+1);
   for(const [key,o] of ui){const n=totals.get(key)||0;o.count.textContent=showCounts?String(n):'';o.count.title=showCounts?`${n} ${n===1?'ficha':'fichas'} en este apartado`:'';}
  },close:()=>{box.open=false;}};
 }
 const hardStores=multiStore(stores,hardwareShops.map(x=>[x,x]),update,true);
 function photo(o){
  const well=create('div','image'), hint=create('span','image-fallback','Foto no disponible');well.append(hint);
  const candidates=[...new Set([o.image,...(Array.isArray(o.images)?o.images:[])].filter(Boolean))].slice(0,4);
  if(!candidates.length)return well;
  hint.textContent='Cargando foto…';
  const img=create('img','pending');img.alt='';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';let i=0;
  img.onload=()=>{if(img.naturalWidth<25||img.naturalHeight<25){img.onerror();return;}hint.hidden=true;img.classList.remove('pending');};
  img.onerror=()=>{if(++i<candidates.length)img.src=candidates[i];else {img.remove();hint.textContent='Foto no disponible';}};img.src=candidates[0];well.append(img);return well;
 }
 function card(o,isArchive){
  const article=create('article','card');article.dataset.source=o.source;article.dataset.linkKind=o.direct?'direct':o.offer?'redirect':'notice';article.append(photo(o));
  const detail=create('div','detail'), meta=create('p','meta');meta.append(create('b','',o.shop),create('span','','·'),create('span','',catNames[hardwareType(o)]||catNames.other));detail.append(create('h3','',o.title),meta);
  const merchant=o.dateKind==='merchant';
  const sourceText=(merchant?'Dato de la tienda':o.source)+(o.dateKind==='published'?' · Publicada el '+dateLabel(o.date):isArchive&&o.date?' · Visto el '+dateLabel(o.date):'');
  detail.append(create('p','source',sourceText));
  if(o.checked)detail.append(create('p','fine',(merchant?'Precio comprobado en tienda: ':'Precio comprobado por la fuente: ')+whenChecked(o.checked)));
  if(isArchive)detail.append(create('p','fine arch-warn','Precio guardado; puede haber cambiado.'));
  else if(o.stockUnconfirmed)detail.append(create('p','fine','Stock sin confirmar.'));
  if(!isArchive&&['Amazon España','AliExpress','Carrefour','MediaMarkt','PcComponentes','El Corte Inglés','Fnac'].includes(o.shop))detail.append(create('p','fine',o.shop==='AliExpress'?'Marketplace: comprueba variante, envío y vendedor.':'Comprueba quién vende el producto.'));
  const bottom=create('div','bottom'), p=create('div',''), hasPrice=o.price!==''&&o.price!=null&&Number.isFinite(Number(o.price));p.append(create('p',hasPrice?'price':'price missing',hasPrice?euro.format(Number(o.price)):'Precio sin indicar'));
  if(o.ref&&Number.isFinite(Number(o.ref))&&Number(o.ref)!==Number(o.price))p.append(create('p','fine',(merchant?'Ref. tienda: ':'Ref. fuente: ')+euro.format(Number(o.ref))));
  const kind=o.direct?'direct':o.offer?'redirect':'notice';const visit=create('button','visit',kind==='notice'?'Ver aviso':'Ir a la oferta');visit.type='button';visit.append(icon('ext'));visit.setAttribute('aria-label',kind==='direct'?'Ir a la oferta en '+o.shop:kind==='redirect'?'Ir a la oferta vía '+o.source:'Ver aviso en '+o.source);visit.onclick=()=>send('open',o.id,kind,!isArchive);const route=create('div','route');route.append(visit,create('small','route-kind',kind==='direct'?'Directo a la tienda':kind==='redirect'?'Vía '+o.source:'Página de '+o.source));
  bottom.append(p,route);detail.append(bottom);article.append(detail);return article;
 }
const allowedGameOffer=g=>g&&g.store!=='ea'&&(g.store!=='epic'||g.freePromo===true||g.datedSelection===true);
function gameImages(g){const urls=[];for(const [u,backup] of [[g.cover,false],[g.backupMedia?.cover,true]]){if(typeof u!=='string'||!/^https:\/\//.test(u))continue;const small=u.replace(/\/384x512[.]webp$/,'/192x256.webp');for(const src of [small,u])if(!urls.some(i=>i.src===src))urls.push({src,backup});}return urls;}
function mediaLabel(m){return m?.store==='steam'?'Steam':m?.store==='gog'?'GOG':'';}
function openGameMedia(m){if(!m||!(m.store==='steam'&&/^https:\/\/store[.]steampowered[.]com\/app\/[1-9][0-9]{1,9}\/$/.test(m.url)||m.store==='gog'&&/^https:\/\/www[.]gog[.]com\/game\/[a-z0-9_]{1,125}$/.test(m.url)))return;if(window.Native)send('openPcLink',m.url);else window.open(m.url,'_blank','noopener,noreferrer');}
const homeBadImages=new Map();
function drawHome(){
 if(view!=='home')return;
 const now=Date.now(), host=$('#home-content'),day=86400000, busyText='Cargando las ofertas que se han podido verificar…';
 const goodImage=u=>typeof u==='string'&&/^https:\/\//.test(u)&&!(homeBadImages.get(u)>now);
 const photos=o=>[...new Set([o.image,...(Array.isArray(o.images)?o.images:[])])].filter(goodImage).slice(0,4);
 const covers=g=>gameImages(g).filter(x=>goodImage(x.src)).map(x=>x.src);
 const hardware=(state.entries||[]).filter(o=>o&&o.date&&o.date<=dayKey(now)&&o.notice&&photos(o).length&&o.activeUntil>now&&o.shop!=='PC Factory Computer'&&o.source!=='Neo-PC'&&(o.categoryTrusted||o.source==='Chollosmaniacos'||o.source==='CheckedPrice')&&o.price!==''&&o.price!=null&&Number(o.price)>0);
 const rating=o=>Number(o.ref)>Number(o.price)?Math.round((Number(o.ref)-Number(o.price))*100/Number(o.ref)):0;
 hardware.sort((a,b)=>rating(b)-rating(a)||(b.checked||0)-(a.checked||0));
 const catSet=new Set(), tech=[]; for(const r of hardware){const cat=hardwareType(r);if(catSet.has(cat))continue;catSet.add(cat);tech.push(r);if(tech.length===Object.keys(catNames).length)break;}
 const liveGames=(gamesData.deals||[]).filter(g=>allowedGameOffer(g)&&g.title&&covers(g).length&&g.seen>0&&g.seen<=now&&(g.campaign||g.seen>=now-day)&&(!g.ends||g.ends>now)&&(g.freePromo&&g.cents===0||g.cents>0&&g.discount>0)).sort((a,b)=>Number(!!b.freePromo)-Number(!!a.freePromo)||(b.discount||0)-(a.discount||0)||b.seen-a.seen);
 const usedShops=new Set(),usedTitles=new Set(), pc=[];for(const g of liveGames){const title=normalize(g.title);if(usedShops.has(g.store)||usedTitles.has(title))continue;usedShops.add(g.store);usedTitles.add(title);pc.push(g);if(pc.length===3)break;}
 const key=JSON.stringify([pc.map(g=>[g.id,g.cents,g.seen,g.ends,covers(g)]),tech.map(r=>[r.id,r.price,r.checked,r.activeUntil,photos(r)]),busy,gamesBusy,gamesError]);if(host.dataset.key===key)return;host.dataset.key=key;
 const link=(text,dest,sub,iconName)=>{const b=create('button','game-action home-jump');b.type='button';b.append(icon(iconName),create('span','',text));b.onclick=()=>{select(dest,sub);window.scrollTo(0,0);$(dest==='games'?'#games-heading':dest==='consoles'?'#console-heading':dest==='reference'?'#ref-heading':'#heading').focus({preventScroll:true});};return b;};
 const promo=(data,isGame)=>{const c=create('article','home-offer '+(isGame?'home-game':'home-tech')),copy=create('div','home-copy'),art=create('div','home-art'),img=create('img','home-pic'),urls=isGame?covers(data):photos(data),mark=create('p','home-source',isGame?shopNames[data.store]||'Tienda oficial':catNames[hardwareType(data)]+' · '+data.shop),title=create('h3','',data.title),price=create('strong','home-price',isGame&&data.freePromo?'0 €':euro.format(isGame?data.cents/100:Number(data.price))),action=create('button','game-action home-visit',isGame?'Ver en tienda':data.direct||data.offer?'Ver oferta':'Ver aviso');action.type='button';const row=create('div','home-price-row');row.append(price);const d=isGame?data.discount:rating(data);if(d>0)row.append(create('span','game-badge',isGame&&data.freePromo?'Gratis para quedártelo':'−'+d+' %'));action.setAttribute('aria-label','Ver '+data.title);action.onclick=()=>{if(isGame)send('openGame',data.id);else send('open',data.id,data.direct?'direct':data.offer?'redirect':'notice',true);};let i=0;img.alt='';img.decoding='async';img.referrerPolicy='no-referrer';img.onload=()=>{if(img.naturalWidth<25||img.naturalHeight<25){img.onerror();return;}const fallback=isGame&&gameImages(data).find(x=>x.src===urls[i])?.backup;if(fallback){art.classList.add('home-art-wide');mark.textContent=(shopNames[data.store]||'Tienda oficial')+' · Imagen de '+mediaLabel(data.backupMedia);}img.classList.add('ready');};img.onerror=()=>{if(++i<urls.length){img.src=urls[i];return;}if(!c.isConnected)return;for(const u of urls){if(homeBadImages.size>=160)homeBadImages.delete(homeBadImages.keys().next().value);homeBadImages.set(u,Date.now()+15*60000);}host.dataset.key='';drawHome();};img.src=urls[0];art.append(img);copy.append(mark,title,row);if(!isGame&&data.stockUnconfirmed)copy.append(create('small','pc-note','Stock sin confirmar'));copy.append(action);c.append(art,copy);return c;};
 const section=(title,lead,rows,isGame,to,sub,symbol)=>{const s=create('section','home-section'),head=create('div','home-section-head'),h=create('div',''),grid=create('div','home-grid');h.append(create('h2','',title),create('p','pc-note',lead));const b=link(isGame?'Ver videojuegos':'Ver ofertas de tecnología',to,sub,symbol);head.append(h,b);s.append(head);if(rows.length){grid.replaceChildren(...rows.map(r=>promo(r,isGame)));s.append(grid);}else s.append(create('p','home-empty',(isGame?gamesBusy:busy)?busyText:(isGame&&gamesError?'Los juegos no se han podido actualizar.':'No hay ofertas destacadas verificadas ahora.')));return s;};
 const refs=create('section','home-section home-reference'),referenceLinks=create('div','home-shortcuts');refs.append(create('h2','','Referencias e historial'),create('p','pc-note','Consulta los precios de referencia y los avisos guardados. No se muestran como ofertas activas.'));referenceLinks.append(link('Consolas','consoles','daily','gamepad'),link('Pantallas y sillas','reference','teles','compare'),link('Historial','archive','recent','history'));refs.append(referenceLinks);
 host.replaceChildren(section('Videojuegos PC','Selección de ofertas vigentes de distintas tiendas.',pc,true,'games','offers','gamepad'),section('Tecnología','Una oferta por categoría, entre las comprobadas.',tech,false,'week','all','week'),refs);
}

 let expiryTimer=0;
 function update(){
  clearTimeout(expiryTimer);
  if(view==='home'){drawHome();return;}
  if(view==='games'||view==='consoles'||view==='reference')return;
  const now=Date.now();
  const today=dayKey(now), week=monday(today), weekEnd=days(week,6);
  const rows=(state.entries||[]).filter(o=>o.date&&o.date<=today&&o.notice);
  const admitted=o=>o.shop!=='PC Factory Computer'&&o.source!=='Neo-PC'&&(o.categoryTrusted||o.source==='Chollosmaniacos'||o.source==='CheckedPrice');
  let nextExpiry=Infinity;
  const scoped=rows.filter(o=>{
   const live=admitted(o)&&!!o.image&&Number(o.activeUntil)>now;
   if(live)nextExpiry=Math.min(nextExpiry,Number(o.activeUntil));
   return (view==='week'?live:o.date>=state.cutoff&&(archiveMode!=='recent'||o.date>=week))&&(category==='all'||hardwareType(o)===category);
  });
  if(Number.isFinite(nextExpiry))expiryTimer=setTimeout(update,Math.max(20,nextExpiry-now+1));
  hardStores.paintCounts(scoped.map(r=>r.shop));
  $('#range').textContent=view==='week'?'Según la última comprobación':archiveMode==='recent'?range(week,weekEnd):state.cutoff?'Desde el '+dateLabel(state.cutoff):'';
  const words=normalize(input.value).split(' ').filter(Boolean);
  const matches=o=>{
   if((!hardStores.accepts(o.shop))||(category!=='all'&&category!==hardwareType(o)))return false;
   const hay=normalize(`${o.title} ${o.shop} ${catNames[hardwareType(o)]||''}`), compact=hay.replace(/ /g,'');
   return words.every(w=>hay.includes(w)||(w.length>=4&&compact.includes(w)));
  };
  const order=$('#hardware-sort'), sortMode=order.value;
  const rendered=scoped.filter(matches);
  const amount=o=>o.price===''||o.price==null?Infinity:Number(o.price);
  const discount=o=>Number(o.ref)>amount(o)&&amount(o)>0?(1-amount(o)/Number(o.ref)):0;
  const sortRows=rows=>sortMode==='cheap'?rows.sort((a,b)=>amount(a)-amount(b)):sortMode==='discount'?rows.sort((a,b)=>discount(b)-discount(a)):rows.sort((a,b)=>(b.checked||b.published||0)-(a.checked||a.published||0));
  if(view==='week')sortRows(rendered);
  order.hidden=view!=='week';$('#hardware-reset').hidden=!(input.value||hardStores.selected.size||(view==='week'&&sortMode!=='recent'));
  const latest=Number(state.attempted)||0;$('#last-check').textContent=latest?'Último intento: '+whenChecked(latest):'';
  const openKey=JSON.stringify([view,archiveMode,[...hardStores.selected],category,words,rendered]);
  if(openKey!==lastRender){lastRender=openKey;
   if(view==='week')$('#week-list').replaceChildren(...rendered.map(o=>card(o,false)));
   else {
    const byType=archiveMode==='type', grouped=new Map();rendered.forEach(o=>{const key=byType?hardwareType(o):monday(o.date);if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(o);});
    const bf=document.createDocumentFragment();let i=0;
    const keys=byType?Object.keys(catNames).filter(k=>grouped.has(k)):[...grouped.keys()].sort().reverse();
    for(const key of keys){const weekRows=grouped.get(key), openId=archiveMode+':'+key, group=create('details','archive-group');group.open=!!words.length||groupsOpen.has(openId)||(!archiveSeen.has(archiveMode)&&i===0);const sum=create('summary','',byType?catNames[key]:range(key<state.cutoff?state.cutoff:key,days(key,6)));sum.append(create('span','',weekRows.length===1?'1 aviso':`${weekRows.length} avisos`));const grid=create('div','web-archive-grid');grid.append(...weekRows.map(o=>card(o,true)));group.append(sum,grid);
     sum.addEventListener('click',()=>{if(group.open)groupsOpen.delete(openId);else groupsOpen.add(openId);});bf.append(group);i++;}
    if(i>0&&!archiveSeen.has(archiveMode)){archiveSeen.add(archiveMode);if(!words.length)groupsOpen.add(archiveMode+':'+keys[0]);}
    $('#archive-list').replaceChildren(bf);
   }
  }
  clear.hidden=!input.value;
  $('#no-results').hidden=busy||!!rendered.length;$('#no-results').textContent=(input.value||hardStores.selected.size)?'No hay ofertas para los filtros seleccionados en este apartado.':view==='week'?'No hay ofertas activas que podamos confirmar en este apartado.':archiveMode==='recent'?'Aún no hay avisos guardados de esta semana.':'Aún no hay avisos en el historial.';
  $('#result-count').textContent=rendered.length===1?'1 aviso':`${rendered.length} avisos`;
  const statuses=state.feeds||{}, fails=Object.values(statuses).filter(x=>x.lastError).length;
  const countLabel=view==='week'?(rendered.length===1?'1 oferta activa':`${rendered.length} ofertas activas`):(rendered.length===1?'1 aviso guardado':`${rendered.length} avisos guardados`);
  const msg=busy?'Consultando fuentes…':countLabel+(fails?` · ${fails===1?'1 fuente no disponible':`${fails} fuentes no disponibles`}`:'');
  const indicator=create('span','');$('#status').replaceChildren(indicator,document.createTextNode(msg));
 }
 let lastSection='',sectionMotion;
 window.TechnoChollosReferenciaNav=k=>select('reference',k);
 function select(next,sub=menuTree[next][2][0][0]){
  const section=next+':'+sub,animate=lastSection&&lastSection!==section;lastSection=section;
  if(next!=='games'&&(view!==next||next==='week'&&category!==sub||next==='archive'&&archiveMode!==sub)){input.value='';hardStores.close();}
  view=next;document.body.dataset.view=next;
  if(next==='week')category=sub;else category='all';
  if(next==='archive')archiveMode=sub;
  if(next==='games'){
   if(gameMode==='free'&&sub!=='free'&&price.value==='free')price.value='all';
   gameMode=sub;favoritesOnly=gameMode==='favorites';if(gameMode==='free')price.value='free';
  }
  drawerLinks.forEach(b=>{if(b.dataset.view===next&&b.dataset.sub===sub)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  $('#home-panel').hidden=next!=='home';$('.offers').hidden=!['week','archive'].includes(next);$('#games-panel').hidden=next!=='games';$('#console-reference').hidden=next!=='consoles';$('#price-reference').hidden=next!=='reference';
  if(sectionMotion){sectionMotion.cancel();sectionMotion=null;}
  const panel=next==='home'?$('#home-panel'):next==='games'?$('#games-panel'):next==='consoles'?$('#console-reference'):next==='reference'?$('#price-reference'):$('.offers');
  if(animate&&panel.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
   sectionMotion=panel.animate([{opacity:0.78,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:160,easing:'cubic-bezier(.2,.75,.25,1)'});
  $('#refresh').hidden=next==='games'||next==='consoles'||next==='reference';$('#open-alerts').hidden=web||next==='games'||next==='consoles'||next==='reference';
  if(next==='games'||next==='consoles'||next==='reference'){$('#alert-panel').hidden=true;$('#open-alerts').setAttribute('aria-expanded','false');}
  $('#week-list').hidden=next!=='week';$('#archive-list').hidden=next!=='archive';
  if(next!=='games')window.TechnoPcCatalog.show(false);
  if(next==='home'){update();send('loadGames',false);return;}
  if(next==='consoles'){clearTimeout(expiryTimer);window.TechnoChollosConsolas.show();return;}
  if(next==='reference'){clearTimeout(expiryTimer);window.TechnoChollosReferencia.show(sub);return;}
  if(next==='games'){
   clearTimeout(expiryTimer);
   const top=sub==='top';$('#games-heading').textContent=sub==='offers'?'Videojuegos PC':menuLabel(next,sub);$('#games-subtitle').textContent=top?'Las mayores rebajas guardadas '+(web?'en este navegador':'en este móvil')+' durante el mes. Las ofertas pueden haber terminado.':sub==='favorites'?'Juegos guardados y seguidos, aunque ahora no estén de oferta.':sub==='free'?'Juegos de pago que puedes quedarte a 0 € y anuncios de Epic.':'Ofertas en tiendas oficiales para España. Los juegos a 0 € solo aparecen cuando el motor los verifica.';
   $('#game-sort').disabled=top;$('#game-quick').hidden=top;
   drawGameDeals();send('loadGames',false);return;
  }
  const kicker=$('#hardware-kicker');kicker.hidden=next==='week'&&sub==='all';kicker.textContent=menuTree[next][0].toUpperCase();
  $('#heading').textContent=kicker.hidden?menuTree[next][0]:menuLabel(next,sub);
  $('#search-scope').textContent=next==='week'?'Busca entre las ofertas activas que se han podido comprobar.':'Busca entre los avisos guardados '+(web?'en este navegador.':'en el móvil.');
  update();
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});
 window.renderAvisos=(x,loading)=>{
  state=x||{};busy=!!loading;$('#refresh').disabled=busy;$('#enable').textContent=state.alerts?'Desactivar':'Activar';$('#enable').setAttribute('aria-pressed',String(!!state.alerts));$('#alerts-label').textContent=state.scheduled?(state.alerts?'Activados · solo novedades':'Solo cuando haya novedades'):'Sin revisión automática';
  $('#feeds').replaceChildren(...Object.entries(sourceNames).map(([key,name])=>{const s=(state.feeds||{})[key]||{};if(document.documentElement.dataset.client==='web'&&/^(direct-|cool-catalog|woo-life)/.test(key)&&!s.attempted)return create('li','',`${name}: sin respuesta del motor adicional`);return create('li','',`${name}: ${s.lastError?'último intento fallido':s.last?`consultada el ${df.format(s.last)}`:'aún sin consultar'}`);}));
  update();
 };
 input.addEventListener('input',update); clear.onclick=()=>{input.value='';update();input.focus();};
 $('.finder').onsubmit=e=>{e.preventDefault();input.blur();update();};
 $('#hardware-sort').onchange=update;
 $('#hardware-reset').onclick=()=>{input.value='';hardStores.clear(false);$('#hardware-sort').value='recent';update();input.focus();};
 document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!(e.target instanceof Element&&e.target.closest('input,select,textarea,[contenteditable]'))&&!isDialogOpen()&&['week','archive','games'].includes(view)){e.preventDefault();(view==='games'?$(gameMode==='offers'?'#pc-query':'#game-query'):input).focus();}});
 $('#open-alerts').onclick=()=>{const panel=$('#alert-panel');panel.hidden=!panel.hidden;$('#open-alerts').setAttribute('aria-expanded',String(!panel.hidden));};
 let gamesData={}, gamesBusy=true, gamesError=false, gamesRenderKey='', savedGames={}, favoritesOnly=false;
 const shopNames={steam:'Steam',epic:'Epic Games',xbox:'Xbox PC',battle:'Battle.net',ubisoft:'Ubisoft Store',gog:'GOG'};
 const gameStores=multiStore($('#game-shop'),Object.entries(shopNames),drawGameDeals,false);
 const gameQuery=$('#game-query'), genre=$('#game-genre'), price=$('#game-price'), sort=$('#game-sort');
 const genreLabels={accion:'Acción',aventura:'Aventura',estrategia:'Estrategia',indie:'Indie',rol:'Rol',carreras:'Carreras',deportes:'Deportes',plataformas:'Plataformas',puzles:'Puzles',shooter:'Disparos',simulacion:'Simulación',terror:'Terror',casual:'Casual'};
 Object.keys(genreLabels).sort((a,b)=>genreLabels[a].localeCompare(genreLabels[b],'es')).forEach(k=>{const option=create('option','',genreLabels[k]);option.value=k;genre.append(option);});
 const genreKeys=g=>[...new Set((Array.isArray(g.genres)?g.genres:[]).map(normalize).filter(k=>Object.prototype.hasOwnProperty.call(genreLabels,k)))];
 const selected=g=>Object.prototype.hasOwnProperty.call(savedGames,g.favoriteKey);
 const gameDialog=$('#game-detail');let detailTrigger=null, detailExpected=false;
 function action(text,symbol,fn){const b=create('button','game-action',text);b.type='button';if(symbol)b.prepend(icon(symbol));b.onclick=fn;return b;}
 function showDetails(key,button,title){
  detailTrigger=button;detailExpected=true;
  $('#game-detail-title').textContent=title;
  $('#game-detail-status').hidden=false;$('#game-detail-status').textContent='Consultando precios e histórico…';
  $('#game-comparison').hidden=$('#game-history').hidden=true;
  if(!gameDialog.open){gameDialog.showModal();$('#game-detail-close').focus({preventScroll:true});dialogState();}
  gameDialog.scrollTop=0;send('gameDetails',key);
 }
 $('#game-detail-close').onclick=()=>gameDialog.close();
 gameDialog.addEventListener('close',()=>{detailExpected=false;send('closeGameDetails');dialogState();if(detailTrigger&&detailTrigger.isConnected)detailTrigger.focus({preventScroll:true});else if(view==='games')gameQuery.focus({preventScroll:true});});
 window.closeGameDetail=()=>{if(gameDialog.open)gameDialog.close();};
 function priceText(c){return c===0?'0 €':euro.format(c/100);}
 function comparison(offers,error){
  const elem=$('#game-comparison-list');elem.replaceChildren();const now=Date.now();
  offers=offers.filter(r=>!r.ends||r.ends>now);
  if(!offers.length){elem.append(create('p','game-detail-empty',error?'No se pudo verificar ningún precio para comparar.':'No hay precios comparables de tiendas oficiales para esta edición.'));return;}
  if(offers.length===1)elem.append(create('p','game-detail-empty','Solo hay precio en una tienda con datos.'));
  if(offers.length>1&&offers.every(r=>r.cents===offers[0].cents))elem.append(create('p','game-detail-empty','Las tiendas encontradas tienen el mismo precio.'));
  offers.forEach(r=>{
   const row=create('div','compare-row'), left=create('div','compare-shop'), prices=create('div','compare-price');
   left.append(create('strong','',shopNames[r.store]));
   if(r.freePromo)left.append(create('small','','Gratis para quedártelo'));
   if(r.editorial)left.append(create('small','','Selección fechada'));
   if(offers.length>1&&r.cents===offers[0].cents&&!offers.every(q=>q.cents===r.cents))left.append(create('span','compare-best','Más barato'));
   prices.append(create('strong','',priceText(r.cents)),action('Ver','ext',()=>send('openGame',r.id)));
   row.append(left,prices);elem.append(row);
  });
  if(error)elem.append(create('p','game-detail-empty','Comparación parcial: se muestran solo los precios que pudo comprobar la app.'));
 }
 function showHistory(history,error){
  const elem=$('#game-history-list');elem.replaceChildren();
  if(!history.length){elem.append(create('p','game-detail-empty',error?'No se pudo consultar el histórico de este juego.':'No hay histórico oficial disponible para este juego.'));return;}
  const summarize=create('div','history-summary');
  const low=Math.min(...history.map(p=>p.cents));
  for(const [label,c] of [['Último registro',history[0].cents],['Mínimo registrado',low]]){
   const item=create('div','');item.append(create('small','',label),create('strong','',priceText(c)));summarize.append(item);
  }
  elem.append(summarize);
  const format=new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  if(history.length>1){
   const series=[...history].reverse(),lowPrice=Math.min(...series.map(x=>x.cents)), highPrice=Math.max(...series.map(x=>x.cents));
   const first=at(series[0].day).getTime(),last=at(series[series.length-1].day).getTime();
   const graph=document.createElementNS(SVG,'svg');graph.setAttribute('viewBox','0 0 300 68');graph.setAttribute('aria-hidden','true');graph.classList.add('history-chart');
   const guides=document.createElementNS(SVG,'path');guides.setAttribute('d','M4 6H296 M4 34H296 M4 62H296');guides.classList.add('history-guides');graph.append(guides);
   const line=document.createElementNS(SVG,'polyline'),points=[];let prevY=null;
   series.forEach(p=>{const x=4+292*(at(p.day).getTime()-first)/(last-first),y=highPrice===lowPrice?34:62-56*(p.cents-lowPrice)/(highPrice-lowPrice);if(prevY!==null)points.push(`${x},${prevY}`);points.push(`${x},${y}`);prevY=y;});
   line.setAttribute('points',points.join(' '));graph.append(line);
   const marks=create('div','history-marks');marks.append(create('span','',format.format(at(series[0].day))),create('span','',format.format(at(series[series.length-1].day))));elem.append(graph,marks);
  }
  const details=create('details','history-entries'), heading=create('summary','','Ver '+history.length+(history.length===1?' registro':' registros')), list=create('ul','');
  history.forEach(p=>{const item=create('li','');item.append(create('span','',format.format(at(p.day))),create('strong','',priceText(p.cents)));list.append(item);});details.append(heading,list);elem.append(details);
 }
 window.renderGameDetails=(version,title,offers,points,loading,priceError,historyError)=>{
  if(!gameDialog.open||!detailExpected)return;
  $('#game-detail-title').textContent=title;
  $('#game-detail-status').hidden=!loading;$('#game-detail-status').textContent=loading?'Consultando precios e histórico…':'';
  $('#game-comparison').hidden=$('#game-history').hidden=loading;
  if(!loading){comparison(offers,priceError);showHistory(points,historyError);}
 };
 function gameCard(g){
  const row=create('article','game-card'), art=create('div','game-cover'), info=create('div','game-info'), media=g.backupMedia, source=mediaLabel(media), more=create('div','game-img-attribution');more.hidden=true;
  if(source&&!g.savedOnly&&!g.historical){more.append(create('p','game-source-blurb',media.blurb),action('Imagen y ficha en '+source,'ext',()=>openGameMedia(media)));more.querySelector('button').classList.add('steam-image-credit');}
  art.append(icon('gamepad'));
  const images=gameImages(g);
  if(images.length){const img=document.createElement('img');img.alt='';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';let i=0;img.onload=()=>{if(img.naturalWidth<25||img.naturalHeight<25){img.onerror();return;}if(images[i].backup&&source){art.classList.add('game-cover-wide');if(more.childElementCount)more.hidden=false;}img.classList.add('loaded');};img.onerror=()=>{if(++i<images.length)img.src=images[i].src;else img.remove();};img.src=images[0].src;art.append(img);}
  const title=create('h2','',g.title), meta=create('p','game-shop',shopNames[g.store]||'Catálogo de PC');
  if(g.rank)meta.prepend(create('span','game-rank','#'+g.rank));
  if(!g.savedOnly){const discount=create('span',g.freePromo?'game-badge free-badge':'game-badge',g.freePromo?'Gratis para quedártelo':'−'+g.discount+' %');meta.append(discount);}
  const star=create('button','game-star');star.type='button';star.dataset.gameKey=g.favoriteKey;star.setAttribute('aria-pressed',String(selected(g)));star.setAttribute('aria-label',(selected(g)?'Quitar de favoritos: ':'Guardar en favoritos: ')+g.title);star.append(icon('star'));star.onclick=()=>send('favoriteGame',g.favoriteKey);star.hidden=!!g.historical;
  info.append(meta,title);if(g.editionLabel)info.append(create('p','game-genre-tags',g.editionLabel));info.append(more);
  const tags=genreKeys(g).map(k=>genreLabels[k]);if(tags.length)info.append(create('p','game-genre-tags',tags.join(' · ')));
  const cardActions=create('div','game-card-actions');
  const compare=action('Comparar e histórico','compare',()=>showDetails(g.favoriteKey,compare,g.title));
  compare.setAttribute('aria-label','Comparar precios y ver histórico: '+g.title);if(!['xbox','battle'].includes(g.store))cardActions.append(compare);
  if(!g.savedOnly&&!g.historical&&!g.freePromo&&['epic','ubisoft'].includes(g.store)){const f=action('Ficha del juego','',()=>window.TechnoPcCatalog.detailsLegacy(g,()=>send('openGame',g.id)));cardActions.append(f);}
  if(!g.savedOnly&&!g.historical){const share=action('Compartir','share',()=>send('shareGame',g.id));share.setAttribute('aria-label','Compartir oferta de '+g.title);cardActions.append(share);}
  if(g.savedOnly){info.append(create('p','game-meta',g.store==='catalog'?'Seguimiento en tiendas oficiales':'Sin oferta vigente en esta lista'),cardActions);row.append(art,info,star);return row;}
  const when=g.freePromo?'Reclámalo antes del '+df.format(g.ends):g.datedSelection?'Revisado '+df.format(g.seen):g.campaign?'Publicado '+df.format(g.seen):g.editorial?'Revisado '+df.format(g.seen):'Consultado '+df.format(g.seen);
  const expiry=g.datedSelection?(g.saleEnd?' · Fin en tienda: '+df.format(g.saleEnd):''):!g.freePromo&&g.campaign&&g.ends?' · Hasta '+df.format(g.ends):'';
  if(!g.historical)info.append(create('p','game-meta',when+expiry));
  const prices=create('div','game-prices');prices.append(create('span','sr-only','Precio actual '),create('strong','price',g.freePromo?'0 €':euro.format(g.cents/100)));
  if(g.before>g.cents)prices.append(create('span','game-original','Antes '),create('s','game-original',euro.format(g.before/100)));
  else if(g.freePromo)prices.append(create('span','game-original','Antes: sin confirmar'));
  if(g.historical){info.append(prices,create('p','historical-tag','Vista el '+df.format(g.seen)+' · Puede haber terminado'),cardActions);row.append(art,info,star);return row;}
  const visit=create('button','visit',g.freePromo?'Ver en tienda':'Ver oferta');visit.type='button';visit.append(icon('ext'));
  visit.setAttribute('aria-label','Ver '+g.title+' en '+shopNames[g.store]);visit.onclick=()=>send('openGame',g.id);
  const offer=create('div','game-offer');offer.append(prices,visit);info.append(offer,cardActions);row.append(art,info,star);return row;
 }
 function drawGameDeals(){
  const expanded=view==='games'&&gameMode==='offers';
  const legacy=['#game-finder','#game-quick','#game-options','#games-list','#games-state','#game-free-warning','#games-status','#games-refresh'];
  for(const sel of legacy)$(sel).classList.toggle('pc-legacy-hidden',expanded);
  window.TechnoPcCatalog.show(expanded,(gamesData.deals||[]).filter(allowedGameOffer),{oldCard:gameCard,dialog:dialogState,isSaved:r=>Object.prototype.hasOwnProperty.call(savedGames,r.shop+':'+r.slug),save:r=>send('pcFavorite',r.shop,r.slug,r.title,r.cover),compare:(r,btn)=>{send('pcRemember',r.shop,r.slug,r.title);showDetails(r.shop+':'+r.slug,btn,r.title);},cover:s=>(gamesData.deals||[]).find(r=>r.favoriteKey?.endsWith(':'+s))?.cover||''});
  if(view!=='games'||expanded){$('#upcoming').hidden=true;return;}
  const top=gameMode==='top';
  const now=Date.now(), cutoff=now-24*60*60*1000, free=price.value==='free', singleShop=gameStores.selected.size===1?[...gameStores.selected][0]:'';
  const valid=(gamesData.deals||[]).filter(g=>allowedGameOffer(g)&&(g.campaign||g.seen>=cutoff)&&(!g.ends||g.ends>now));
  const localMonth=t=>{const parts=new Intl.DateTimeFormat('es-ES',{month:'2-digit',year:'numeric',timeZone:'Europe/Madrid'}).format(t);return parts;};
  const liveKeys=new Set(valid.map(g=>g.favoriteKey)), rowsToFilter=top?(gamesData.monthly||[]).filter(g=>allowedGameOffer(g)&&localMonth(g.seen)===localMonth(now)).map((g,i)=>({...g,rank:i+1,historical:true})): [...valid];
  if(favoritesOnly)Object.entries(savedGames).forEach(([key,g])=>{if(!liveKeys.has(key))rowsToFilter.push({...g,favoriteKey:key,savedOnly:true});});
  const words=normalize(gameQuery.value).split(' ').filter(Boolean);
  const bands={'5':[0,500],'10':[500,1000],'20':[1000,2000],'30':[2000,3000],over:[3000,Infinity]};
  const rows=rowsToFilter.filter(g=>{
   if((!gameStores.accepts(g.store))||(favoritesOnly&&!selected(g)))return false;
   if(free&&(!g.freePromo||g.cents!==0))return false;
   const band=bands[price.value];if(band&&!(g.cents>band[0]&&g.cents<=band[1]))return false;
   const keys=genreKeys(g);if(genre.value==='unknown'?keys.length>0:genre.value!=='all'&&!keys.includes(genre.value))return false;
   const hay=normalize(g.title), compact=hay.replace(/ /g,'');
   return words.every(w=>hay.includes(w)||(w.length>=4&&compact.includes(w)));
  });
  if(!top&&sort.value==='cheap')rows.sort((a,b)=>(a.savedOnly?Infinity:a.cents)-(b.savedOnly?Infinity:b.cents));
  if(!top&&sort.value==='discount')rows.sort((a,b)=>(b.discount||0)-(a.discount||0));
  if(!top&&sort.value==='abc')rows.sort((a,b)=>a.title.localeCompare(b.title,'es'));
  const key=JSON.stringify([rows,rows.map(selected)]);
  if(key!==gamesRenderKey){
   const focus=(document.activeElement||{}).dataset && document.activeElement.dataset.gameKey;gamesRenderKey=key;$('#games-list').replaceChildren(...rows.map(gameCard));
   if(focus){const found=[...document.querySelectorAll('.game-star')].find(b=>b.dataset.gameKey===focus);(found||$('#game-favorites')).focus({preventScroll:true});}
  }
  const snapshot=gamesData.checked>=cutoff?'Consulta: '+df.format(gamesData.checked):'';
  const qty=rows.length===1?'1 juego':rows.length+' juegos';
  $('#games-status').textContent=gamesBusy?qty+' · Consultando…':gamesError?qty+' · Actualización parcial':qty+(snapshot?' · '+snapshot:'');
  $('#games-refresh').disabled=gamesBusy;
  $('#games-state').hidden=rows.length>0||gamesBusy;
  $('#games-store').hidden=!singleShop||favoritesOnly||free||words.length>0;
  $('#game-free-warning').hidden=top||gamesBusy||!gamesData.freePartial;drawUpcoming();
  $('#game-favorites').setAttribute('aria-pressed',String(favoritesOnly));$('#game-free').setAttribute('aria-pressed',String(free));
  $('#game-clear').hidden=!gameQuery.value;
  const num=Object.keys(savedGames).length, badge=$('#game-favorite-count');badge.hidden=num===0;badge.textContent=num;
  const filtersUsed=[gameStores.selected.size?'shops':'all',genre.value,price.value,sort.value].filter(v=>v!=='all'&&v!=='default').length;
  $('#game-filter-summary').textContent=filtersUsed?filtersUsed+' '+(filtersUsed===1?'activo':'activos'):top?'Tienda · Género · Precio':'Tienda · Género · Precio · Orden';
  $('#games-message').textContent=free?gamesData.freePartial?'No se han podido verificar todas las promociones a 0 €.':'No hay juegos de pago a 0 € que coincidan en esta lista.':favoritesOnly&&!num?'Aún no tienes favoritos. Guarda una oferta con la estrella o busca cualquier juego con «Seguir juego».':words.length||filtersUsed||favoritesOnly?'No hay juegos que coincidan con estos filtros.':top?'Todavía no hay rebajas guardadas para este mes. El ranking se llenará al consultar las ofertas.':gamesError?'No se pudo actualizar la selección. Prueba a actualizar.':'No hay ofertas verificadas en esta selección.';
 }
 const alertTypes={follow_prices:$('#game-follow'),weekly_free:$('#game-digest')};
 let androidBlocked='';
 for(const type of Object.keys(alertTypes))alertTypes[type].onclick=()=>send('gameAlert',type);
 $('#game-alert-system').onclick=()=>{if(androidBlocked)send('gameAlertSettings',androidBlocked);};
 function paintGameAlerts(settings){
  androidBlocked='';let count=0;
  for(const type of Object.keys(alertTypes)){
   const button=alertTypes[type],enabled=!!settings[type];button.setAttribute('aria-pressed',String(enabled));button.textContent=enabled?'Activado':'Activar';
   if(enabled){count++;if(!settings[type+'_allowed']&&!androidBlocked)androidBlocked=type;}
  }
  $('#game-alert-state').textContent=androidBlocked?'Revisa permisos':count===2?'2 activos':count===1?'1 activo':'Desactivados';
  $('#game-alert-blocked').hidden=!androidBlocked;
  $('#game-schedule-note').textContent=count&&!settings.scheduled?'No se pudo programar la revisión en segundo plano. Vuelve a abrir la app e inténtalo de nuevo.':'Android decide cuándo comprobar las ofertas. La cobertura depende de la tienda. No afecta a los avisos de hardware.';
 }
 window.renderGameDeals=(data,loading,error,favorites,settings)=>{gamesData=data||{};gamesBusy=!!loading;gamesError=!!error;savedGames=favorites||{};paintGameAlerts(settings||{});drawGameDeals();drawHome();paintCatalog();};
 window.openGameNotice=notice=>{
  window.closeTopDialog();gameQuery.value='';gameStores.clear(false);genre.value=price.value='all';sort.value='default';select('games',notice==='free'?'free':'favorites');window.scrollTo(0,0);
 };
 gameQuery.addEventListener('input',drawGameDeals);
 $('#game-clear').onclick=()=>{gameQuery.value='';drawGameDeals();gameQuery.focus();};
 $('#game-finder').onsubmit=e=>{e.preventDefault();gameQuery.blur();drawGameDeals();};
 [genre,price,sort].forEach(s=>s.addEventListener('change',()=>{if(s===price&&gameMode==='free'&&price.value!=='free')select('games','offers');else drawGameDeals();}));
 $('#game-free').onclick=()=>select('games',gameMode==='free'?'offers':'free');
 $('#game-favorites').onclick=()=>select('games',gameMode==='favorites'?'offers':'favorites');
 $('#game-reset').onclick=()=>{gameQuery.value='';gameStores.clear(false);genre.value=price.value='all';sort.value='default';if(gameMode==='free')price.value='free';drawGameDeals();};
 function drawUpcoming(){
  const block=$('#upcoming'), elem=$('#upcoming-list');block.hidden=gameMode!=='free'||!gameStores.accepts('epic');if(block.hidden)return;
  const upcoming=(gamesData.upcoming||[]).filter(x=>x.start>Date.now());
  const key=JSON.stringify([upcoming,gamesBusy,gamesData.upcomingPartial]);if(elem.dataset.key===key)return;elem.dataset.key=key;elem.replaceChildren();
  if(!upcoming.length){elem.append(create('p','upcoming-empty',gamesBusy?'Consultando los anuncios de Epic…':gamesData.upcomingPartial?'No se pudieron comprobar los próximos anuncios.':'Epic no ha anunciado el próximo juego para España.'));return;}
  for(const g of upcoming){const row=create('div','upcoming-item'), details=create('div','');details.append(create('strong','',g.title),create('small','','Desde el '+df.format(g.start)+' · Hasta el '+df.format(g.end)));row.append(details,action(g.mystery?'Ver en Epic':'Ver ficha','ext',()=>send('openUpcoming',g.id)));elem.append(row);}
 }
 const catalog=$('#catalog-dialog'), catalogInput=$('#catalog-query'), catalogResults=$('#catalog-results'), catalogStatus=$('#catalog-status');
 let catalogRows=[],lastCatalogQuery='',catalogVersion=0,catalogRenderKey='';
 $('#catalog-open').onclick=()=>{catalog.showModal();document.body.classList.add('catalog-open');catalogInput.focus();paintCatalog();dialogState();};
 $('#catalog-close').onclick=()=>catalog.close();
 catalog.addEventListener('close',()=>{document.body.classList.remove('catalog-open');catalogVersion++;if(catalogStatus.textContent==='Buscando…')catalogStatus.textContent='Busca por título en el catálogo de PC.';dialogState();$('#catalog-open').focus({preventScroll:true});});
 $('#catalog-form').onsubmit=e=>{e.preventDefault();const q=catalogInput.value.trim();if(q.length<2){catalogStatus.textContent='Escribe al menos dos caracteres.';return;}lastCatalogQuery=q;catalogRows=[];catalogStatus.textContent='Buscando…';paintCatalog();catalogInput.blur();send('searchCatalog',q,++catalogVersion);};
 window.renderCatalog=(version,rows,error)=>{if(!catalog.open||version!==catalogVersion)return;catalogRows=rows||[];catalogStatus.textContent=error?'No se pudo consultar el catálogo. Prueba de nuevo.':catalogRows.length?'Resultados para «'+lastCatalogQuery+'»':'No hay resultados de PC para «'+lastCatalogQuery+'».';paintCatalog();};
 function paintCatalog(){
  if(!catalog.open)return;const key=JSON.stringify([catalogRows,catalogRows.map(selected)]);if(key===catalogRenderKey)return;catalogRenderKey=key;
  const focus=document.activeElement&&document.activeElement.dataset.catalogKey;
  catalogResults.replaceChildren(...catalogRows.map(g=>{const row=create('div','catalog-result'), label=create('div',''), yes=selected(g);label.append(create('strong','',g.title),create('small','',g.year?'PC · '+g.year:'PC'));const button=action(yes?'Siguiendo':'Seguir','star',()=>send('favoriteGame',g.favoriteKey));button.dataset.catalogKey=g.favoriteKey;button.setAttribute('aria-pressed',String(yes));button.setAttribute('aria-label',(yes?'Dejar de seguir ':'Seguir ')+g.title);row.append(label,button);return row;}));
  if(focus){const target=all('#catalog-results button').find(b=>b.dataset.catalogKey===focus);if(target)target.focus({preventScroll:true});}
 }
 $('#games-refresh').onclick=()=>send('loadGames',true);
 $('#games-source').onclick=()=>send('openGamesSource');
 $('#games-epic-source').onclick=()=>send('openEpicSource');
 $('#games-store').onclick=()=>send('openGamesStore',[...gameStores.selected][0]);
 window.setInterval(()=>{drawGameDeals();update();},30*1000);
 $('#refresh').onclick=()=>{send('refresh');if(view==='home')send('loadGames',true);};$('#enable').onclick=()=>send('toggle');if(web){$('#game-alert-options').hidden=true;$('#catalog-alert-note').hidden=true;}select('home');if(web)send('ready');
})();

(function(){
 const box=document.getElementById('update-banner'), btn=document.getElementById('install-update');
 btn.addEventListener('click',()=>{if(typeof window.Native?.installUpdate==='function')window.Native.installUpdate();});
 window.renderAppUpdate=function(version,message,state){
   if(document.documentElement.dataset.client==='web'||typeof window.Native?.installUpdate!=='function'||!/^\d{1,4}(?:\.\d{1,4}){1,3}$/.test(version))return;
   document.getElementById('update-title').textContent='Disponible la versión '+version;
   document.getElementById('update-status').textContent=message||'Conserva tu historial y favoritos.';
   btn.disabled=state==='wait'; box.hidden=false;
 };
})();
