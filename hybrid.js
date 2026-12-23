'use strict';
window.TechnoChollosHybrid=(()=>{
 const direct=window.TechnoChollosData, raw=window.TechnoChollosConfig?.endpoint;
 const endpoint=typeof raw==='string'&&/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{30,180}\/exec$/.test(raw)?raw:'';
 const allowedFeeds=new Set(['direct-game','direct-eci','cool-catalog-pcs','cool-catalog-lap','cool-catalog-tab','woo-life-parts','woo-life-pcs','woo-life-lap']);
 async function request(action,params={}){
  if(!endpoint)throw Error('Endpoint sin configurar');
  const u=new URL(endpoint);u.searchParams.set('api',action);for(const [k,v] of Object.entries(params))u.searchParams.set(k,v);
  const r=await fetch(u,{method:'GET',mode:'cors',credentials:'omit',redirect:'follow',signal:AbortSignal.timeout(18000)});
  if(r.status!==200||!/^https:\/\/script\.(google\.com|googleusercontent\.com)\//.test(r.url)||!/^application\/json(?:;|$)/i.test(r.headers.get('Content-Type')||''))throw Error('El motor no devolvió JSON');
  const t=await r.text();if(t.length>120000)throw Error('Respuesta demasiado grande');
  const v=JSON.parse(t);if(v.version!==1||v.ok!==true||!v.data||typeof v.data!=='object')throw Error('Motor no disponible');return v.data;
 }
 function bar(text){const node=document.querySelector('#web-engine-status');if(node)node.textContent=text;}
 async function getHardware(){
  const stores=new Set(['ubisoft','epic','xbox','battle']);
  const local=direct.getHardware();if(!endpoint){bar('Motor adicional sin configurar. Solo se consultan CheckedPrice y Chollosmaniacos.');return local;}
  const engine=request('catalogos').catch(()=>null);const [base,extra]=await Promise.all([local,engine]);
  if(!extra?.feeds||!Array.isArray(extra.entries)||extra.entries.length>400){bar('Motor adicional no disponible. Se muestran los datos de las fuentes accesibles desde el navegador.');return base;}
  const feeds={...base.feeds};let failed=0,ok=0;
  for(const key of allowedFeeds){const v=extra.feeds[key];if(v&&typeof v.lastError==='boolean'&&Number.isFinite(v.attempted)&&Number.isFinite(v.last)){feeds[key]=v;if(v.lastError)failed++;else ok++;}}
  if(ok+failed!==allowedFeeds.size){bar('El motor adicional devolvió datos incompletos.');return base;}
  const entries=extra.entries.filter(r=>r&&typeof r.id==='string'&&typeof r.title==='string'&&allowedFeeds.has(r.merchantFeed)&&Number.isFinite(r.activeUntil)&&r.activeUntil<=Date.now()+2*3600000);
  bar(!ok?'Los catálogos directos no respondieron. Siguen disponibles los agregadores.':failed?'Algunos catálogos directos no respondieron. Consulta el detalle en Fuentes.':'Agregadores y catálogos directos consultados.');
  return {...base,feeds,entries:[...base.entries,...entries]};
 }
 async function getGames(){
  const dated=direct.getDatedSelections();let data;
  try{data=await request('juegos');if(!Array.isArray(data.deals)||data.deals.length>110||!Array.isArray(data.upcoming)||data.upcoming.length>8)throw Error('Datos no válidos');}
  catch(_){data=await direct.getGames();}
  const stores=new Set(['ubisoft','epic','xbox','battle']);
  const local=await dated,now=Date.now(),fallback=data.deals.filter(x=>stores.has(x?.store)&&x.datedSelection===true&&typeof x.ends==='number'&&x.ends>now&&x.seen<=now&&now-x.seen<86400000).slice(0,48);
  return {...data,deals:[...data.deals.filter(x=>x?.store!=='ea'&&(!stores.has(x?.store)||x.freePromo===true)),...(local??fallback)]};
 }
 async function getConsoleReference(){const d=await request('consolas');if(typeof d.csv!=='string'||d.csv.length>50000)throw Error('Datos de consolas no válidos');return d;}
 return Object.freeze({getHardware,getGames,getConsoleReference,pcRequest:(action,params)=>request(action,params),getReference:(type,page)=>request('referencia',{tipo:type,pagina:page}),findGames:direct.findGames,gameDetails:direct.gameDetails});
})();
