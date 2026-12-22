'use strict';
(()=>{
 const el=(tag,cls,text)=>{const o=document.createElement(tag);if(cls)o.className=cls;if(text!=null)o.textContent=text;return o;};
 const MODELS={
  'Nintendo Switch 2':['Consola sola','Pack con Donkey Kong Bananza','Pack con Mario Kart World','Pack con Pokémon Leyendas Z-A','Pack con Pokémon Pokopia','Pack con Switch Sports Resort'],
  'Nintendo Switch OLED y Lite':['Switch (modelo estándar)','Switch OLED','Switch Lite'],
  'PS5':['PS5 con lector','PS5 Digital','PS5 Pro'],'PlayStation Portal':['PlayStation Portal']};
 const SHOPS=['Carrefour','El Corte Inglés','Fnac','GAME','MediaMarkt','PcComponentes','PlayStation Direct','TodoConsolas','Wakkap','Xtralife'];
 const SOURCE='https://cholloconsolas.es/datos/',LICENSE='https://creativecommons.org/licenses/by/4.0/';
 const formatter=new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}),parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'});
 const pretty=new Intl.DateTimeFormat('es-ES',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'});
 const today=()=>{const q=parts.formatToParts(Date.now());return ['year','month','day'].map(k=>q.find(y=>y.type===k).value).join('-');};
 const urls=window.TechnoChollosConsoleUrls||{};
 function split(src){const result=[];let field='',row=[],quote=false;
  for(let i=0;i<src.length;i++){const c=src[i];if(c==='"'){if(quote&&src[i+1]==='"'){field+='"';i++;}else quote=!quote;}
   else if(!quote&&(c===','||c==='\n')){row.push(field);field='';if(c==='\n'){result.push(row);row=[];}}else if(c!=='\r'||quote)field+=c;}
  if(quote)throw Error('CSV incompleto');if(field||row.length){row.push(field);result.push(row);}return result;}
 function parse(raw){if(typeof raw!=='string'||!raw.length||raw.length>400000)throw Error('Datos no disponibles');
  const rows=split(raw.replace(/^\uFEFF/,'')),fields=rows.shift();if(!fields||fields.join(',')!=='fecha,consola,modelo,tienda,precio_eur')throw Error('Formato no disponible');
  const max=today(),min=new Date(Date.parse(max+'T00:00:00Z')-7*86400000).toISOString().slice(0,10),best=new Map();let latest='';
  for(const [date,family,model,shop,value,...rest] of rows){
   if(rest.length||!/^20\d\d-[01]\d-[0-3]\d$/.test(date)||date>max||date<min||!Object.prototype.hasOwnProperty.call(MODELS,family)||!MODELS[family].includes(model)||!SHOPS.includes(shop)||!/^\d{1,4}(\.\d\d?)?$/.test(value))continue;
   const time=Date.parse(date+'T00:00:00Z');if(!Number.isFinite(time)||new Date(time).toISOString().slice(0,10)!==date)continue;
   const price=Number(value);if(!(price>=50&&price<=4000)||date<latest)continue;
   if(date>latest){latest=date;best.clear();}
   const id=[family,model,shop].join('|'),prior=best.get(id);if(!prior||prior.price>price)best.set(id,{family,model,shop,price});
  }return {date:latest,rows:[...best.values()]};
 }
 const map=window.TechnoChollosConsoleLinks||{};
 function target(family,model,shop){const probable=map[[family,model,shop].join('|')]||map[[family,'*',shop].join('|')];if(!Array.isArray(probable)||!['product','family'].includes(probable[0]))return null;
  const u=new URL(urls[probable[1]]);if(u.protocol!=='https:'||u.username||u.password||u.port)return null;return probable;}
 const MANUFACTURER=window.TechnoChollosConsoleManufacturer||{};
 const MEDIA=window.TechnoChollosConsoleMedia||{};
 function photo(family,model){return MEDIA[model]||(model==='Switch (modelo estándar)'?null:MEDIA[family])||null;}
 let snapshot=null,pending=false,lastCheck=0,requestedAt=0,initial=false,failure=false,paint=()=>{};
 function launch(manual=false){if(pending)return;if(Date.now()-requestedAt<120000){if(manual){const status=document.getElementById('console-status');status.textContent='Ya se ha intentado actualizar hace menos de dos minutos.';status.hidden=false;}return;}if(!manual&&Date.now()-lastCheck<30*60000&&snapshot)return;pending=true;requestedAt=Date.now();failure=false;paint();
  if(window.Native?.loadConsoleReference)window.Native.loadConsoleReference();else if(window.TechnoChollosHybrid?.getConsoleReference)window.TechnoChollosHybrid.getConsoleReference().then(x=>receive(x.csv,false)).catch(()=>receive('',true));else receive('',true);}
 function receive(csv,error){pending=false;failure=error===true;try{if(!failure){snapshot=parse(csv);lastCheck=Date.now();}}catch(_){failure=true;}paint();}
 function go(url){if(window.Native?.openConsoleReference){window.Native.openConsoleReference(Object.keys(urls).find(k=>urls[k]===url)||'');return;}window.open(url,'_blank','noopener,noreferrer');}
 function button(text,url,label){const b=el('button','console-link',text);b.type='button';if(label)b.setAttribute('aria-label',label);b.onclick=()=>go(url);return b;}
 function init(){if(initial)return;initial=true;const view=document.getElementById('console-reference'), family=view.querySelector('#console-family'),shop=view.querySelector('#console-store'),grid=view.querySelector('#console-grid'),status=view.querySelector('#console-status'),date=view.querySelector('#console-date'),totals=view.querySelector('#console-total'), refresh=view.querySelector('#console-refresh');
  Object.keys(MODELS).forEach(s=>{const o=el('option','',s);o.value=s;family.append(o);});
  SHOPS.forEach(s=>{const o=el('option','',s);o.value=s;shop.append(o);});family.onchange=shop.onchange=()=>paint();refresh.onclick=()=>launch(true);
  view.querySelector('#console-source').onclick=()=>go(SOURCE);view.querySelector('#console-license').onclick=()=>go(LICENSE);
  paint=()=>{
   grid.replaceChildren();refresh.disabled=pending;
   const shown=snapshot?.date?pretty.format(new Date(snapshot.date+'T12:00:00Z')):'';
   date.textContent=shown?'Datos del '+shown:'Fecha de los datos';date.dataset.late=String(!!snapshot?.date&&snapshot.date!==today());
   status.textContent=pending?'Cargando la referencia de consolas…':failure?(snapshot?.date?'No se pudo actualizar. Mostramos los datos guardados de la fecha indicada.':'No se pudo consultar la referencia de consolas. El resto de la app sigue disponible.'):
    !snapshot?.date?'No hay datos recientes disponibles.':snapshot.date!==today()?'Todavía no hay datos de hoy. Se muestra el último día disponible.':'';
   status.hidden=!status.textContent;const groups=new Map();
   for(const r of snapshot?.rows||[]){if(family.value&&r.family!==family.value||shop.value&&r.shop!==shop.value)continue;const k=r.family+'|'+r.model;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}
   totals.textContent=snapshot?.date?`${groups.size} ${groups.size===1?'modelo':'modelos'} · ${[...groups.values()].reduce((n,a)=>n+a.length,0)} ${shop.value?'observaciones de tienda':'precios de tienda'}`:'';
   for(const [f,models] of Object.entries(MODELS))for(const m of models){const rows=groups.get(f+'|'+m);if(!rows)continue;
    rows.sort((a,b)=>a.price-b.price||a.shop.localeCompare(b.shop,'es'));
    const card=el('article','console-card'),head=el('header','console-card-head'),art=el('figure','console-art'),data=photo(f,m), meta=el('div','console-card-meta');
    if(data){const image=el('img');image.src='console-media/'+data.file;image.alt='';image.loading='lazy';image.onerror=()=>{image.remove();art.classList.add('console-outline');};art.append(image);}
    else art.classList.add('console-outline');
    meta.append(el('p','games-kicker',f==='Nintendo Switch OLED y Lite'?'NINTENDO SWITCH':f.toUpperCase()),el('h2','',f==='Nintendo Switch 2'?(m==='Consola sola'?'Switch 2 · consola sola':m):m),el('strong','console-min',formatter.format(rows[0].price)),el('p','console-observed', 'Mínimo observado ese día'));const official=MANUFACTURER[f+'|'+m]||MANUFACTURER[f+'|*'];if(official){const range=official[0]==='family', brand=f.includes('Nintendo')?'Nintendo':'PlayStation';const company=button(range?'Ver gama oficial':'Ver ficha oficial',urls[official[1]],`${range?'Ver gama':'Ver ficha'} en ${brand}: ${m}`);company.classList.add('console-maker');meta.append(company);}head.append(art,meta);card.append(head);
    const list=el('ul','console-retailers');for(const r of rows){const li=el('li','console-retailer'),title=el('div','console-retailer-price');title.append(el('span','',r.shop),el('strong','',formatter.format(r.price)));li.append(title);
     const t=target(f,m,r.shop);if(t){const exact=t[0]==='product';li.append(button(exact?'Ver ficha':'Ver gama',urls[t[1]],`${exact?'Ver ficha orientativa':'Ver gama de productos'} de ${m} en ${r.shop} (no confirma el precio)`));}
     else li.append(el('span','console-unlinked',r.shop==='El Corte Inglés'?'Enlace no disponible':'Sin enlace verificado'));list.append(li);}
    card.append(list);if(data)card.append(el('p','console-photo-note',data.note||'Foto orientativa'));grid.append(card);
   }
   if(snapshot?.date&&!groups.size)grid.append(el('p','console-status','No hay observaciones para los filtros elegidos.'));
  };
  const credit=view.querySelector('#console-credits');for(const [model,info] of Object.entries(MEDIA)){const item=el('li','',(model==='Nintendo Switch OLED y Lite'?'Switch OLED':model)+' · '+info.author+' · '+info.license+' · imagen redimensionada ');item.append(button('Ver original',info.source));if(info.licenseUrl)item.append(' ',button('Licencia',info.licenseUrl));credit.append(item);}
  paint();
 }
 window.TechnoChollosConsolas=Object.freeze({show(){init();launch();},receive});
})();
