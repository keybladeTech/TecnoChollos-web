'use strict';
window.TechnoChollosReferencia=(()=>{
 const $=id=>document.getElementById(id), source='https://contrastado.es/datos-abiertos/', license='https://creativecommons.org/licenses/by/4.0/deed.es';
 const page=$('price-reference'), status=$('ref-status'), grid=$('ref-grid'), date=$('ref-date'), count=$('ref-count'), refresh=$('ref-refresh'), prev=$('ref-prev'), next=$('ref-next');
 const kinds={teles:'Televisores',monitores:'Monitores',sillas:'Sillas'};
 const paths={teles:'M4 9h40v25H4z M4 13h40 M18 39l3-5 M30 39l-3-5',monitores:'M6 8h36v24H6z M6 28h36 M24 32v7 M17 39h14',sillas:'M17 7h13q3 0 3 3v14H15V10q0-3 2-3z M13 24h22v6H13z M9 19h4v8 M39 19h-4v8 M24 30v8 M24 38l-11 3 M24 38l11 3 M24 38v4'};
 const niceDate=new Intl.DateTimeFormat('es-ES',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'}), amount=new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'});
 const localDate=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'});
 let kind='teles', shown=null, generation=0;const pending=new Map(), saved=new Map();
 const dayRE=/^20\d{2}-\d\d-\d\d$/;
 const product=/^https:\/\/contrastado\.es\/(pantallas|sillas)\/modelo\/[a-z0-9-]{1,100}\/[a-z0-9-]{1,150}\/$/;
 function today(){const p=localDate.formatToParts(new Date(Date.now()));return ['year','month','day'].map(x=>p.find(e=>e.type===x).value).join('-');}
 function el(name,cls,label){const r=document.createElement(name);if(cls)r.className=cls;if(label!==undefined)r.textContent=label;return r;}
 function button(cls,label,click){const r=el('button',cls,label);r.type='button';r.addEventListener('click',click);return r;}
 function open(u){if(u!==source&&u!==license&&!product.test(u))return;if(window.Native?.openReference)window.Native.openReference(u);else window.open(u,'_blank','noopener,noreferrer');}
 function graphic(k){const wrap=el('div','ref-art');wrap.setAttribute('aria-hidden','true');const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');svg.setAttribute('viewBox','0 0 48 48');p.setAttribute('d',paths[k]);svg.append(p);wrap.append(svg);return wrap;}
 function validDay(s){if(typeof s!=='string'||!dayRE.test(s))return false;const z=new Date(s+'T12:00:00Z');return Number.isFinite(z.getTime())&&z.toISOString().slice(0,10)===s&&s<=today();}
 function plain(x,n){return typeof x==='string'&&x.trim()===x&&x.length>=1&&x.length<=n&&!/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/.test(x);}
 function payload(d,k,n){
  if(!d||d.type!==k||d.page!==n||!Number.isInteger(d.total)||d.total<0||d.total>6000||!Number.isInteger(d.pages)||d.pages!==Math.max(1,Math.ceil(d.total/24))||n>d.pages||!Array.isArray(d.rows)||d.rows.length!==Math.min(24,Math.max(0,d.total-24*(n-1)))||(!d.total?d.day!=='':!validDay(d.day)))throw Error('Datos no válidos');
  const urls=new Set();for(const row of d.rows){
   if(!Array.isArray(row)||row.length!==7||row[0]!==d.day||!plain(row[1],90)||!plain(row[2],130)||!Number.isFinite(row[3])||row[3]<=0||row[3]>=1000000||!plain(row[4],95)||typeof row[5]!=='string'||!product.test(row[5])||!row[5].startsWith('https://contrastado.es/'+(k==='sillas'?'sillas':'pantallas')+'/')||!plain(row[6],225)||urls.has(row[5]))throw Error('Modelo no válido');urls.add(row[5]);
  }return d;
 }
 function card(row,k){const [d,brand,model,price,shop,url,title]=row,item=el('article','ref-card'),copy=el('div','ref-data'),money=el('p','ref-price-row'),tail=el('div','ref-bottom'),time=el('time','',niceDate.format(new Date(d+'T12:00:00Z')));
  time.dateTime=d;money.append(el('strong','',amount.format(price)),el('span','',shop));copy.append(el('h2','',title),el('p','ref-model','Modelo: '+model),money);tail.append(time,button('console-link','Ver en Contrastado',()=>open(url)));item.append(graphic(k),copy,tail);return item;}
 function message(s){status.hidden=!s;status.textContent=s||'';}
 function draw(d){shown=d;grid.replaceChildren(...d.rows.map(row=>card(row,d.type)));date.hidden=!d.day;date.textContent=d.day?'Lectura del '+niceDate.format(new Date(d.day+'T12:00:00Z')):'';date.dataset.late=String(!!d.day&&d.day<today());count.textContent=d.total?`${d.total} ${d.total===1?'modelo':'modelos'} · Menor precio primero`:'';
   $('ref-pages').hidden=d.pages<=1;prev.disabled=d.page<=1;next.disabled=d.page>=d.pages;$('ref-page-number').textContent=`${d.page} de ${d.pages}`;message(d.rows.length?'':'La fuente no tiene lecturas recientes para esta categoría.');}
 function request(k,n,id){if(window.Native?.loadReference)return new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{pending.delete(id);reject(Error('Sin respuesta del motor'));},22000);pending.set(id,{resolve,reject,timeout});try{window.Native.loadReference(k,n,id);}catch(e){clearTimeout(timeout);pending.delete(id);reject(e);}});
  return window.TechnoChollosHybrid.getReference(k,n);}
 function receive(id,data,failed){const p=pending.get(id);if(!p)return;clearTimeout(p.timeout);pending.delete(id);if(failed)p.reject(Error('Motor no disponible'));else p.resolve(data);}
 async function load(k,n,force){
  if(!Object.prototype.hasOwnProperty.call(kinds,k)||!Number.isInteger(n)||n<1||n>250)return;
  const id=++generation,key=k+':'+n;
  const tabChanged=k!==kind;kind=k;
  page.querySelectorAll('[data-ref-kind]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.refKind===k)));
  if(tabChanged){shown=null;grid.replaceChildren();date.hidden=true;count.textContent='';$('ref-pages').hidden=true;}
  const cached=saved.get(key);if(!force&&cached&&Date.now()-cached.at<120000){draw(cached.d);refresh.disabled=false;return;}
  refresh.disabled=true;prev.disabled=true;next.disabled=true;message('Cargando referencias…');
  try{const d=payload(await request(k,n,id),k,n);if(saved.size>=24)saved.delete(saved.keys().next().value);saved.set(key,{d,at:Date.now()});if(id===generation)draw(d);}
  catch(_){if(id===generation){if(shown){prev.disabled=shown.page<=1;next.disabled=shown.page>=shown.pages;}message(shown?'No se pudo actualizar. Se mantiene la última página cargada.':'No se pudieron cargar las referencias. Pulsa «Actualizar datos» para intentarlo de nuevo.');}}
  finally{if(id===generation)refresh.disabled=false;}
 }
 page.querySelectorAll('[data-ref-kind]').forEach(b=>b.addEventListener('click',()=>{if(window.TechnoChollosReferenciaNav)window.TechnoChollosReferenciaNav(b.dataset.refKind);else load(b.dataset.refKind,1,false);}));
 function turn(d){if(!shown)return;load(kind,shown.page+d,false);page.scrollIntoView({block:'start'});}
 refresh.addEventListener('click',()=>load(kind,shown?.page||1,true));prev.addEventListener('click',()=>turn(-1));next.addEventListener('click',()=>turn(1));$('ref-source').addEventListener('click',()=>open(source));$('ref-license').addEventListener('click',()=>open(license));
 return Object.freeze({show:k=>load(k,1,false),receive});
})();
