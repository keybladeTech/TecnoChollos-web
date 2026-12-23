'use strict';
window.TechnoChollosData=(()=>{
const SOURCES = [["cp-amazon", "CheckedPrice · Amazon España", "https://checkedprice.com/api/v1/deals/search?category=components&store=amazon_es&limit=24", "cp", ""], ["cp-ali", "CheckedPrice · AliExpress", "https://checkedprice.com/api/v1/deals/search?category=components&store=aliexpress&limit=24", "cp", ""], ["cm-pc", "Chollosmaniacos · PcComponentes", "https://www.chollosmaniacos.com/api/ofertas?tienda=pccomponentes&categoria=electronica&limite=24", "json", ""], ["cm-cool", "Chollosmaniacos · Coolmod", "https://www.chollosmaniacos.com/api/ofertas?tienda=coolmod&categoria=electronica&limite=24", "json", ""], ["cm-mm", "Chollosmaniacos · MediaMarkt", "https://www.chollosmaniacos.com/api/ofertas?tienda=mediamarkt&categoria=electronica&limite=24", "json", ""], ["cm-gen", "Chollosmaniacos · Informática", "https://www.chollosmaniacos.com/api/ofertas?categoria=ordenadores-tablets-e-informatica&limite=24", "json", ""], ["cm-amz-electronica", "Chollosmaniacos · Amazon España (electrónica)", "https://www.chollosmaniacos.com/api/ofertas?tienda=amazon&categoria=electronica&limite=24", "json", ""], ["cm-amz-informatica", "Chollosmaniacos · Amazon España (informática)", "https://www.chollosmaniacos.com/api/ofertas?tienda=amazon&categoria=ordenadores-tablets-e-informatica&limite=24", "json", ""], ["cm-amz-tablets", "Chollosmaniacos · Amazon España (tablets)", "https://www.chollosmaniacos.com/api/ofertas?tienda=amazon&categoria=tablets&limite=24", "json", ""], ["cm-amazon-mov", "Chollosmaniacos · Amazon España (móviles)", "https://www.chollosmaniacos.com/api/ofertas?tienda=amazon&categoria=moviles-y-telefonia&limite=24", "json", ""], ["cm-coolmod-inf", "Chollosmaniacos · Coolmod (informática)", "https://www.chollosmaniacos.com/api/ofertas?tienda=coolmod&categoria=ordenadores-tablets-e-informatica&limite=24", "json", ""], ["cm-fnac-elu", "Chollosmaniacos · Fnac (electrónica)", "https://www.chollosmaniacos.com/api/ofertas?tienda=fnac&categoria=electronica&limite=24", "json", ""], ["cm-fnac-inf", "Chollosmaniacos · Fnac (informática)", "https://www.chollosmaniacos.com/api/ofertas?tienda=fnac&categoria=ordenadores-tablets-e-informatica&limite=24", "json", ""], ["cm-fnac-mov", "Chollosmaniacos · Fnac (móviles)", "https://www.chollosmaniacos.com/api/ofertas?tienda=fnac&categoria=moviles-y-telefonia&limite=24", "json", ""], ["cm-pccomponentes-mov", "Chollosmaniacos · PcComponentes (móviles)", "https://www.chollosmaniacos.com/api/ofertas?tienda=pccomponentes&categoria=moviles-y-telefonia&limite=24", "json", ""], ["cm-mediamarkt-inf", "Chollosmaniacos · MediaMarkt (informática)", "https://www.chollosmaniacos.com/api/ofertas?tienda=mediamarkt&categoria=ordenadores-tablets-e-informatica&limite=24", "json", ""], ["cm-mediamarkt-mov", "Chollosmaniacos · MediaMarkt (móviles)", "https://www.chollosmaniacos.com/api/ofertas?tienda=mediamarkt&categoria=moviles-y-telefonia&limite=24", "json", ""], ["cm-el-corte-ingles-elu", "Chollosmaniacos · El Corte Inglés (electrónica)", "https://www.chollosmaniacos.com/api/ofertas?tienda=el-corte-ingles&categoria=electronica&limite=24", "json", ""], ["cm-el-corte-ingles-mov", "Chollosmaniacos · El Corte Inglés (móviles)", "https://www.chollosmaniacos.com/api/ofertas?tienda=el-corte-ingles&categoria=moviles-y-telefonia&limite=24", "json", ""], ["cm-carrefour-elu", "Chollosmaniacos · Carrefour (electrónica)", "https://www.chollosmaniacos.com/api/ofertas?tienda=carrefour&categoria=electronica&limite=24", "json", ""], ["cm-carrefour-con", "Chollosmaniacos · Carrefour (consolas)", "https://www.chollosmaniacos.com/api/ofertas?tienda=carrefour&categoria=consolas&limite=24", "json", ""], ["cm-xiaomi-elu", "Chollosmaniacos · Xiaomi (electrónica)", "https://www.chollosmaniacos.com/api/ofertas?tienda=xiaomi&categoria=electronica&limite=24", "json", ""], ["cm-powerplanetonline-elu", "Chollosmaniacos · PowerPlanetOnline (electrónica)", "https://www.chollosmaniacos.com/api/ofertas?tienda=powerplanetonline&categoria=electronica&limite=24", "json", ""], ["cm-samsung-elu", "Chollosmaniacos · Samsung (electrónica)", "https://www.chollosmaniacos.com/api/ofertas?tienda=samsung&categoria=electronica&limite=24", "json", ""], ["cm-oppo-elu", "Chollosmaniacos · OPPO (electrónica)", "https://www.chollosmaniacos.com/api/ofertas?tienda=oppo&categoria=electronica&limite=24", "json", ""], ["cm-con", "Chollosmaniacos · Consolas", "https://www.chollosmaniacos.com/api/ofertas?categoria=consolas&limite=24", "json", ""], ["cp-phone", "CheckedPrice · Móviles", "https://checkedprice.com/api/v1/deals/search?category=smartphones&limit=24", "cp", ""], ["cp-tablet", "CheckedPrice · Tablets", "https://checkedprice.com/api/v1/deals/search?q=tablet&limit=24", "cp", ""], ["cm-pc-it", "Chollosmaniacos · PcComponentes Informática", "https://www.chollosmaniacos.com/api/ofertas?tienda=pccomponentes&categoria=ordenadores-tablets-e-informatica&limite=24", "json", ""], ["cp-amazon-pc", "CheckedPrice · Amazon España (ordenadores)", "https://checkedprice.com/api/v1/deals/search?category=laptops&store=amazon_es&limit=24", "cp", ""], ["cp-amazon-phones", "CheckedPrice · Amazon España (móviles)", "https://checkedprice.com/api/v1/deals/search?category=smartphones&store=amazon_es&limit=24", "cp", ""], ["cp-amazon-tabs", "CheckedPrice · Amazon España (tablets)", "https://checkedprice.com/api/v1/deals/search?q=tablet&store=amazon_es&limit=24", "cp", ""]];
const MERCHANTS = {"amazon": "Amazon España", "amazon espana": "Amazon España", "aliexpress": "AliExpress", "coolmod": "Coolmod", "pccomponentes": "PcComponentes", "mediamarkt": "MediaMarkt", "media markt": "MediaMarkt", "life informatica": "LIFE Informática", "neo pc": "Neo-PC", "carrefour": "Carrefour", "el corte ingles": "El Corte Inglés", "samsung": "Samsung", "asus": "ASUS", "oppo": "OPPO", "powerplanetonline": "PowerPlanetOnline", "powerplanet": "PowerPlanetOnline", "econocom store": "Econocom Store", "fnac": "Fnac", "game": "GAME", "xiaomi": "Xiaomi", "xiaomi mi": "Xiaomi", "todoconsolas": "TodoConsolas"};
const CATALOG = {"covers":{"age-of-wonders-4":"https://img.juegosdeoferta.com/covers/45/15dd496c/384x512.webp","alien-isolation":"https://img.juegosdeoferta.com/covers/541/78f35dd4/384x512.webp","arc-raiders":"https://img.juegosdeoferta.com/covers/32/55841c15/384x512.webp","ark-survival-ascended":"https://img.juegosdeoferta.com/covers/28/8510f9a7/384x512.webp","balatro":"https://img.juegosdeoferta.com/covers/256/3ac1865e/384x512.webp","baldur-s-gate-3":"https://img.juegosdeoferta.com/covers/68/7913640f/384x512.webp","borderlands-4":"https://img.juegosdeoferta.com/covers/51/3331b509/384x512.webp","crusader-kings-iii":"https://img.juegosdeoferta.com/covers/93/e5174c1c/384x512.webp","cult-of-the-lamb":"https://img.juegosdeoferta.com/covers/294/87c71f0d/384x512.webp","cyberpunk-2077":"https://img.juegosdeoferta.com/covers/12/dd31b1c2/384x512.webp","dayz":"https://img.juegosdeoferta.com/covers/46/1c62edc5/384x512.webp","dead-by-daylight":"https://img.juegosdeoferta.com/covers/10/7a0a1f70/384x512.webp","doom-eternal":"https://img.juegosdeoferta.com/covers/894/76dd2eee/384x512.webp","dredge":"https://img.juegosdeoferta.com/covers/260/b4166c39/384x512.webp","dying-light-2-stay-human":"https://img.juegosdeoferta.com/covers/174033/e749f475/384x512.webp","ea-sports-fc-27":"https://img.juegosdeoferta.com/covers/6/40d18054/384x512.webp","elden-ring":"https://img.juegosdeoferta.com/covers/44/e2ea9695/384x512.webp","euro-truck-simulator-2":"https://img.juegosdeoferta.com/covers/30/dd57a96a/384x512.webp","fallout-4":"https://img.juegosdeoferta.com/covers/259/3c508eda/384x512.webp","forza-horizon-5":"https://img.juegosdeoferta.com/covers/367/221802dc/384x512.webp","frostpunk":"https://img.juegosdeoferta.com/covers/305/0d818a12/384x512.webp","frostpunk-2":"https://img.juegosdeoferta.com/covers/217/ede30b30/384x512.webp","god-of-war":"https://img.juegosdeoferta.com/covers/609/3ac69a4d/384x512.webp","gothic-1-remake":"https://img.juegosdeoferta.com/covers/253/3c7a1f25/384x512.webp","grand-theft-auto-v-enhanced":"https://img.juegosdeoferta.com/covers/16/9fc09970/384x512.webp","hades":"https://img.juegosdeoferta.com/covers/364/21085355/384x512.webp","hollow-knight":"https://img.juegosdeoferta.com/covers/316/36df2e25/384x512.webp","it-takes-two":"https://img.juegosdeoferta.com/covers/195/1bd87e37/384x512.webp","kingdom-come-deliverance-ii":"https://img.juegosdeoferta.com/covers/231/a6e40b43/384x512.webp","nba-2k27":"https://img.juegosdeoferta.com/covers/15/e212135d/384x512.webp","no-man-s-sky":"https://img.juegosdeoferta.com/covers/77/b19b9439/384x512.webp","overcooked-2":"https://img.juegosdeoferta.com/covers/279/82010a05/384x512.webp","phasmophobia":"https://img.juegosdeoferta.com/covers/76/ca36d294/384x512.webp","portal-2":"https://img.juegosdeoferta.com/covers/587/dbe67427/384x512.webp","project-zomboid":"https://img.juegosdeoferta.com/covers/50/18aa76f2/384x512.webp","red-dead-redemption-2":"https://img.juegosdeoferta.com/covers/136/679f4bdf/384x512.webp","resident-evil-4":"https://img.juegosdeoferta.com/covers/182/28ae7c5c/384x512.webp","resident-evil-requiem":"https://img.juegosdeoferta.com/covers/189/9c9c8e4f/384x512.webp","rust":"https://img.juegosdeoferta.com/covers/7/5c9c6fa9/384x512.webp","s-t-a-l-k-e-r-2-heart-of-chornobyl":"https://img.juegosdeoferta.com/covers/309/ead68de4/384x512.webp","satisfactory":"https://img.juegosdeoferta.com/covers/196/8b47d8d0/384x512.webp","sekiro-shadows-die-twice":"https://img.juegosdeoferta.com/covers/201/c50e14d9/384x512.webp","shadow-of-the-tomb-raider-definitive-edition":"https://img.juegosdeoferta.com/covers/101/a60349ca/384x512.webp","stardew-valley":"https://img.juegosdeoferta.com/covers/58/c1693d02/384x512.webp","stellaris":"https://img.juegosdeoferta.com/covers/257/592bcd14/384x512.webp","subnautica":"https://img.juegosdeoferta.com/covers/384/0577d501/384x512.webp","terraria":"https://img.juegosdeoferta.com/covers/311/7408bb32/384x512.webp","the-alters":"https://img.juegosdeoferta.com/covers/228/f934dd43/384x512.webp","the-binding-of-isaac-rebirth":"https://img.juegosdeoferta.com/covers/98/f99b28d1/384x512.webp","the-elder-scrolls-v-skyrim-special-edition":"https://img.juegosdeoferta.com/covers/210/052ecd62/384x512.webp","the-forest":"https://img.juegosdeoferta.com/covers/220/3d901387/384x512.webp","the-witcher-3-wild-hunt-remastered":"https://img.juegosdeoferta.com/covers/254/49f6c017/384x512.webp","tomb-raider":"https://img.juegosdeoferta.com/covers/263/a4fcf563/384x512.webp","total-war-warhammer-iii":"https://img.juegosdeoferta.com/covers/42/dff430b8/384x512.webp","warhammer-40-000-rogue-trader":"https://img.juegosdeoferta.com/covers/298/b8af36b7/384x512.webp"},"editorial":[{"title":"Red Dead Redemption 2","store":"epic","cents":1499,"before":5999,"seen":1796993121000,"ends":1799337600000,"url":"https://store.epicgames.com/es-ES/p/red-dead-redemption-2","cover":"https://img.juegosdeoferta.com/covers/136/679f4bdf/384x512.webp","editorial":true,"campaign":true},{"title":"Cyberpunk 2077","store":"epic","cents":1799,"before":5999,"seen":1796993121000,"ends":1799337600000,"url":"https://store.epicgames.com/es-ES/p/cyberpunk-2077","cover":"https://img.juegosdeoferta.com/covers/12/dd31b1c2/384x512.webp","editorial":true,"campaign":true},{"title":"The Witcher 3: Wild Hunt — Remastered","store":"epic","cents":1999,"before":4999,"seen":1796993121000,"ends":1799337600000,"url":"https://store.epicgames.com/es-ES/p/the-witcher-3-wild-hunt","cover":"https://img.juegosdeoferta.com/covers/254/49f6c017/384x512.webp","editorial":true,"campaign":true},{"title":"Assassin’s Creed Shadows","store":"ubisoft","cents":2800,"before":6999,"seen":1797886440000,"ends":1797972840000,"url":"https://store.ubisoft.com/es/assassins-creed-shadows/660e5a03fbff4e2940488bcd.html","cover":"https://store.ubisoft.com/dw/image/v2/ABBS_PRD/on/demandware.static/-/Sites-masterCatalog/default/dw10cd2e73/images/large/660e5a03fbff4e2940488bcd.jpg?sw=300&sh=395&sm=fit","editorial":true},{"title":"Anno 117: Pax Romana","store":"ubisoft","cents":3599,"before":5999,"seen":1797886440000,"ends":1797972840000,"url":"https://store.ubisoft.com/es/anno-117--pax-romana/6638e5dcaa201a2d55bcc772.html","cover":"https://store.ubisoft.com/dw/image/v2/ABBS_PRD/on/demandware.static/-/Sites-masterCatalog/default/dwefc49bdc/images/large/6638e5dcaa201a2d55bcc772.jpg?sw=300&sh=395&sm=fit","editorial":true},{"title":"Tom Clancy’s The Division 2","store":"ubisoft","cents":750,"before":2999,"seen":1797886440000,"ends":1797972840000,"url":"https://store.ubisoft.com/es/tom-clancys-the-division-2/5b06a3984e0165fa45ffdcc5.html","cover":"https://store.ubisoft.com/dw/image/v2/ABBS_PRD/on/demandware.static/-/Sites-masterCatalog/default/dw43d498a2/images/large/5b06a3984e0165fa45ffdcc5.jpg?sw=300&sh=395&sm=fit","editorial":true},{"title":"Far Cry 6","store":"ubisoft","cents":1500,"before":5999,"seen":1797886440000,"ends":1797972840000,"url":"https://store.ubisoft.com/es/far-cry-6/5ecd2c925cdf9a1528a8c1d1.html","cover":"https://store.ubisoft.com/dw/image/v2/ABBS_PRD/on/demandware.static/-/Sites-masterCatalog/default/dw7387f247/images/large/5ecd2c925cdf9a1528a8c1d1.jpg?sw=300&sh=395&sm=fit","editorial":true},{"title":"Star Wars Outlaws","store":"ubisoft","cents":1400,"before":6999,"seen":1797886440000,"ends":1797972840000,"url":"https://store.ubisoft.com/es/star-wars-outlaws/645ba713a9ce0448bffa4c12.html","cover":"https://store.ubisoft.com/dw/image/v2/ABBS_PRD/on/demandware.static/-/Sites-masterCatalog/default/dwa598c10f/images/large/645ba713a9ce0448bffa4c12.jpg?sw=300&sh=395&sm=fit","editorial":true},{"title":"Assassin’s Creed Valhalla","store":"ubisoft","cents":600,"before":5999,"seen":1797886440000,"ends":1797972840000,"url":"https://store.ubisoft.com/es/assassins-creed-valhalla/5e849c6c5cdf9a21c0b4e731.html","cover":"https://store.ubisoft.com/dw/image/v2/ABBS_PRD/on/demandware.static/-/Sites-masterCatalog/default/dw3edc2aad/images/large/5e849c6c5cdf9a21c0b4e731.jpg?sw=300&sh=395&sm=fit","editorial":true}],"genres":{"age-of-wonders-4":["Estrategia"],"alien-isolation":["Acción","Aventura"],"arc-raiders":["Acción","Aventura","shooter"],"ark-survival-ascended":["Acción","Aventura","Rol","shooter"],"balatro":["Estrategia","Indie"],"baldur-s-gate-3":["Rol"],"borderlands-4":["shooter","Acción","Rol","Aventura"],"crusader-kings-iii":["Estrategia","simulacion","Rol"],"cult-of-the-lamb":["Acción","Aventura","Estrategia"],"cyberpunk-2077":["Rol","Acción"],"dayz":["shooter"],"dead-by-daylight":["Acción"],"doom-eternal":["shooter","Acción"],"dredge":["Acción","Aventura","Rol","simulacion"],"dying-light-2-stay-human":["Acción","Aventura"],"ea-sports-fc-27":["deportes","simulacion"],"elden-ring":["Acción","Aventura","Rol"],"euro-truck-simulator-2":["simulacion"],"fallout-4":["Rol","Acción"],"forza-horizon-5":["carreras","simulacion","Aventura"],"frostpunk":["Estrategia","simulacion"],"frostpunk-2":["Estrategia","simulacion"],"god-of-war":["Acción","Aventura"],"gothic-1-remake":["Rol"],"grand-theft-auto-v-enhanced":["Acción","shooter","Aventura","carreras"],"hades":["Acción","Aventura","Rol"],"hollow-knight":["Acción","Aventura","plataformas"],"it-takes-two":["Acción","Aventura","plataformas"],"kingdom-come-deliverance-ii":["Aventura","Rol"],"nba-2k27":["deportes"],"no-man-s-sky":["Acción","Aventura","Rol","simulacion"],"overcooked-2":["Estrategia"],"phasmophobia":["terror"],"portal-2":["plataformas","puzles"],"project-zomboid":["Acción","simulacion"],"red-dead-redemption-2":["Aventura","Acción","shooter"],"resident-evil-4":["Acción","shooter"],"resident-evil-requiem":["Acción","Aventura"],"rust":["Aventura"],"s-t-a-l-k-e-r-2-heart-of-chornobyl":["shooter","Rol"],"satisfactory":["simulacion","Estrategia"],"sekiro-shadows-die-twice":["Acción","Aventura"],"shadow-of-the-tomb-raider-definitive-edition":["Acción","Aventura"],"stardew-valley":["simulacion","Rol"],"stellaris":["Estrategia"],"subnautica":["Aventura"],"terraria":["Acción","Aventura"],"the-alters":["Aventura"],"the-binding-of-isaac-rebirth":["Acción","Aventura"],"the-elder-scrolls-v-skyrim-special-edition":["Rol","Aventura"],"the-forest":["terror","Aventura","Acción"],"the-witcher-3-wild-hunt-remastered":["Rol","Aventura"],"tomb-raider":["Acción","Aventura"],"total-war-warhammer-iii":["Estrategia","Acción"],"warhammer-40-000-rogue-trader":["Rol","Estrategia"],"demonic-mahjong-b2778d":["Puzles","Estrategia"],"anno-117-pax-romana":["Estrategia","simulacion","Aventura"],"far-cry-6":["shooter","Acción","Aventura"],"star-wars-outlaws":["Acción","Aventura"]},"aliases":{"the-witcher-3-wild-hunt":"the-witcher-3-wild-hunt-remastered","anno-117--pax-romana":"anno-117-pax-romana"}};
function classify_(value,catalog){
  const split=String(value||"").split(new RegExp("(?:\\s[|–+]\\s|:\\s)"),2);
  const t=norm(split[0]), full=norm(value), start=clipped(t,58);
  if(!t||word(start,"detergente|perfume|zapatillas|camiseta|colchon|turron|jamon|golosinas|champu|crema|calcetines|libro|aspiradora|freidora|reacondicionados variados|recopilacion|dia sin iva|ropa|disfraz|nevera|frigorifico|lavadora|mopa|lavavajillas|secador de pelo|cafetera|bateria de cocina|juguete|colonia|videojuego|juego fisico|brick game|pac man double feature"))return "";
  if(new RegExp("^(?:tarjetero|cable(?:s)?|hub(?:s)?|usb c hub|adaptador(?:es)?|dock(?:ing)? station|estacion de acoplamiento)(?: .*|$)").test(t))return "accessories";
  if(new RegExp("^(?:xiaomi tv|samsung tv|tv qled|smart tv)(?: .*|$)").test(t))return "other";
  if(new RegExp("^(?:dron|drone|drones)(?: .*|$)").test(t))return "other";
  if(word(start,"funda|protector|cristal templado|stylus|lapiz|puntero|estuche|correa|skin|maletin|repuesto|bateria de reemplazo|bateria para|soporte para|cargador para|carcasa para|kit de reparacion")
   ||word(t,"tableta grafica|tableta de dibujo|tablet grafica|digitalizadora|pentablet"))return "accessories";
  if(word(start,"auriculares|headphones|headset|buds|earbuds|teclados?|keyboards?|raton|mouse|monitores|monitor|alfombrilla|webcam|microfono|altavoz|altavoces|barra de sonido|dock usb|capturadora|mando|gamepad|dualsense|dualshock|joy con|volante"))return "peripherals";
  if(word(clipped(t,34),"telefono (?:movil|inteligente)|smartphone|iphone|google pixel"))return "phones";
  if(word(clipped(t,58),"memoria ram|memoria (?:hyperx|corsair|kingston|ddr[345])|sodimm|ddr[345] (?:ram|memoria)|memoria para computadora|procesador amd|procesador intel"))return "parts";
  if(word(start,"carcasa ssd|caja de disco duro|ssd externo|disco duro externo|impresora|proyector|smart tv|televisor|smartwatch|smart band|pulsera|kindle|ebook|camara|router|sai|bateria externa|cargador usb|power bank"))return "other";
  if(word(t,"playstation [345]|ps[345]|xbox series|xbox one|nintendo switch|switch oled|steam deck|rog ally|legion go|msi claw|consola")){
   if(word(start,"juego para|cartucho|edicion fisica|codigo digital|tarjeta regalo"))return "";
   return "consoles";
  }
  if(catalog==="desktops"&&!word(start,"caja|chasis|barebone|carcasa")||word(t,"ordenador(?:es)? (?:de )?(?:escritorio|sobremesa|gaming|completo|premontado)|mini pc|mini computadora|nucbox|pc (?:gaming|gamer|premontado|montado|de sobremesa)|sobremesa|all in one|aio|imac|mac mini|mac studio|coolpc|expertcenter"))return "desktops";
  if(catalog==="laptops"||word(t,"portatil|ultraportatil|laptop|notebook|chromebook|macbook|lg gram|vivobook|zenbook|ideapad|thinkpad|thinkbook|surface laptop|acer aspire|acer nitro|hp victus|hp pavilion|hp omnibook|dell inspiron|dell latitude|galaxy book[0-9]*|legion (?:[57]|pro|slim)"))return "laptops";
  if(catalog==="tablets"||word(t,"tablet|tableta|ipad|galaxy tab|lenovo tab|matepad|mediapad|redmi pad|fire hd|poco pad|xiaomi pad|oppo pad|oneplus pad|alldocube iplay|surface pro"))return "tablets";
  if(word(t,"iphone|smartphone|redmi|poco [fmx][0-9]+|xiaomi (?:1[0-9]|2[0-9])(?:t|s|c)? (?:ultra|lite|pro|max)|movil|telefono|google pixel|oneplus|motorola moto|(?:samsung )?galaxy (?:[asm][0-9]+|z)"))return "phones";
  if(catalog==="parts"||word(t,"ssd|nvme|hdd|memoria ram|ddr[345]|procesador|cpu|gpu|rtx|tarjeta grafica|rx [0-9]+|ryzen|placa base|disco duro|fuente de alimentacion|ventilador|refrigeracion|cooler master hyper|chasis|gabinete|caja pc|pasta termica|tarjeta de red"))return "parts";
  return word(full,"impresora|monitor|smart tv|televisor|qled|proyector|router|raspberry|arduino|smartwatch|kindle|ebook|camara digital|camara ip|camara instantanea|alexa|echo dot|realidad virtual|sai|zigbee|cargador usb|power bank")?"other":"";
 }
// TechnoChollos 1.9, runtime para una aplicación web privada de Apps Script.
// Todas las peticiones salen de esta lista local o usan identificadores estrictamente validados.
const HOUR=3600000, DAY=24*HOUR, KEY=/^[a-z0-9-]{1,120}$/;
const GAME_ORDER=['steam','epic','ubisoft','gog','xbox','battle'];
const GAME_API='https://juegosdeoferta.com/api/v1/';
const EPIC_API='https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?allowCountries=ES&country=ES&locale=es-ES';
const EPIC_STORE='https://store.epicgames.com/es-ES/';

function text_(x){return x===undefined||x===null?'':String(x);}
function list_(x){return Array.isArray(x)?x:[];}
function norm(x){return text_(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
function clipped(x,n){return text_(x).slice(0,n);}
function word(x,regex){return new RegExp('\\b(?:'+regex+')\\b').test(x);}
function day_(ms){const p = new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(ms);return ['year','month','day'].map(k=>p.find(x=>x.type===k).value).join('-');}
function monday_(ms){const d=new Date(day_(ms)+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return d.toISOString().slice(0,10);}
function euro_(x){let v=Number(x);return x!==''&&x!==null&&x!==undefined&&Number.isFinite(v)&&v>=0&&v<=1000000?v.toFixed(2):'';}
function when_(s){s=text_(s);const t=Date.parse(s.length===10?s+'T00:00:00Z':s);return Number.isFinite(t)?t:0;}
function plain_(s){return text_(s).replace(/&#(?:([0-9]{1,7})|[xX]([a-fA-F0-9]{1,6}));/g,(_,d,h)=>{const x=d?Number(d):parseInt(h,16);return x>=32&&x<=0x10FFFF&&!(x>=0xD800&&x<=0xDFFF)?String.fromCodePoint(x):'';}).replaceAll('&quot;','"').replaceAll('&apos;',"'").replaceAll('&amp;','&').trim();}
function safeParts_(u){const m=/^https:\/\/([a-z0-9.-]+)(\/[^?#\\\s]*)?(\?[^#\\\s]*)?(?:#[^\\\s]*)?$/i.exec(text_(u));return m?{host:m[1].toLowerCase(),path:m[2]||'/',query:m[3]||''}:{host:'',path:'',query:''};}
function sameHost_(host,base){return host===base||host==='www.'+base;}
function photo_(u,shop){const q=safeParts_(u);return /\.(?:avif|webp|png|jpe?g)$/i.test(q.path)&&!/(?:placeholder|default|fallback|noimage)/i.test(q.path)&&(
 shop==='Coolmod'&&sameHost_(q.host,'coolmod.com')&&/^\/images\/product\/normal\/[a-z0-9_-]+\.(?:jpe?g|webp|png)$/i.test(q.path)||
 shop==='LIFE Informática'&&q.host==='media.lifeinformatica.com'&&q.path.startsWith('/contents/assets/')||
 shop==='CheckedPrice'&&(/\.aliexpress-media\.com$/.test(q.host)||q.host==='m.media-amazon.com')||
 shop==='Chollosmaniacos'&&sameHost_(q.host,'chollosmaniacos.com')&&/^\/img\/oferta\/\d+\.(webp|jpe?g|png)$/.test(q.path));}
function direct_(u,shop){const q=safeParts_(u);if(/(?:^\?|&)(?:url|redirect|redirect_uri|target|dest|destination)=/i.test(q.query))return '';
 return shop==='Coolmod'&&sameHost_(q.host,'coolmod.com')&&/^\/[a-z0-9-]{3,260}\/$/.test(q.path)||shop==='LIFE Informática'&&sameHost_(q.host,'lifeinformatica.com')&&/^\/tienda\/[a-z0-9-]{1,260}\/?$/.test(q.path)?u:'';
}
function aggregator_(u,source,id,redirect){const q=safeParts_(u);if(source==='CheckedPrice')return sameHost_(q.host,'checkedprice.com')&&/^[a-z0-9-]{1,200}$/.test(id)&&q.path===(redirect?'/go/':'/chollo/')+id?u:'';
 return source==='Chollosmaniacos'&&sameHost_(q.host,'chollosmaniacos.com')&&/^\d{1,10}$/.test(id)&&(redirect?q.path==='/go/'+id:new RegExp('^/oferta/[a-z0-9-]+-'+id+'/?$').test(q.path))?u:'';
}
function activeUntil_(row,fetched){if(!fetched||!row.currentListing||row.invalidEnd||row.checked<=0||row.checked>fetched||fetched-row.checked>=DAY||(row.ends&&row.ends<=fetched))return 0;
 if(row.dateKind==='published'&&(row.published<=0||row.published>row.checked)||row.dateKind==='verified'&&row.ends<=fetched)return 0;
 if(row.price===''||!Number.isFinite(Number(row.price))||Number(row.price)<0||Number(row.price)===0&&!row.explicitlyFree)return 0;
 return Math.min(row.checked+DAY,fetched+2*HOUR,row.ends||Infinity);
}
function row_(id,sourceKey,title,shop,source,cat,notice,offer,direct,image,price,ref,published,checked,ends,kind){
 return {id,sourceKey,title:clipped(title,300),shop,source,cat,categoryTrusted:true,notice,offer,direct,image,price,ref,published,checked,ends,date:day_(published),dateKind:kind};
}
function seller_(x){const s=x.specs||{}, p=Number(text_(s['Valoración vendedor']).replace('%','').replace(',','.')), n=text_(s['Pedidos recientes']);return p>=95&&p<=100&&/^\d+$/.test(n)&&Number(n)>=25;}
function parseAggregator_(raw,f){const [feed,, ,mode]=f, cp=mode==='cp', input=cp?raw:raw.ofertas;
 if(!Array.isArray(input))throw Error('Esquema no disponible');return input.slice(0,100).flatMap(x=>{
  if(!x||typeof x!=='object')return [];const src=cp?'CheckedPrice':'Chollosmaniacos';
  const id=text_(cp?x.slug:x.id), title=text_(cp?x.title:x.titulo), cat=classify_(title,''), image=text_(cp?x.image_url:x.imagen);
  const shop=cp?(x.store==='amazon_es'?'Amazon España':x.store==='aliexpress'?'AliExpress':''):(MERCHANTS[norm(x.tienda)]||'');
  const notice=aggregator_(cp?x.detail_url:x.url,src,id,false);
  const published=when_(cp?x.verified_at:x.publicada), checked=when_(cp?x.verified_at:x.comprobada), endField=cp?x.expires_at:x.termina, ends=when_(endField);
  if(!id||!shop||!cat||!notice||!published||!photo_(image,src)||(!cp&&!new RegExp('^/img/oferta/'+id+'\\.(webp|jpe?g|png)$').test(safeParts_(image).path))||(cp&&shop==='AliExpress'&&!seller_(x)))return [];
  const price=euro_(cp?(x.active_price_eur??x.deal_price_eur):x.precio_eur),ref=euro_(cp?x.original_price_eur:x.precio_anterior_eur);
  const r=row_(cp?'cp:'+id+':'+price:'cm:'+id,id,title,shop,src,cat,notice,aggregator_(cp?x.checkout_url:x.url_compra,src,id,true),'',image,price,ref,published,checked,ends,cp?'verified':'published');
  const known=cp&&['in_stock','available'].includes(x.availability);
  r.currentListing=cp?x.status==='active'&&x.promotion_status==='active'&&Number(x.active_price_eur)>0&&(known||x.availability==='unknown')&&x.coupon_status==='none'&&!x.coupon_code:!x.estado||x.estado==='activa';
  r.stockUnconfirmed=cp&&!known;r.invalidEnd=!cp&&!!endField&&!ends;r.explicitlyFree=!cp&&x.gratis===true;
  return [r];
 });}
function fetchOpts_(url){return {url};}
const DATA_HOST=new Set(['checkedprice.com','www.checkedprice.com','www.chollosmaniacos.com','juegosdeoferta.com']);
async function readJSON_(req){
 try{const u=new URL(req.url);if(u.protocol!=='https:'||!DATA_HOST.has(u.hostname)||u.port||u.username||u.password)return null;
 const r=await fetch(u,{mode:'cors',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(11000),headers:{Accept:'application/json'}});
 if(r.status!==200||!/(?:application\/json|[+]json)/i.test(r.headers.get('Content-Type')||''))return null;
 const raw=await r.text();if(raw.length>1200000)return null;
 return {raw, date:r.headers.get('Date'), age:r.headers.get('Age')};}catch(_){return null;}
}
function readResponse_(r,limit){if(!r||r.raw.length>limit)throw Error('Fuente no disponible');return JSON.parse(r.raw);}
function upstreamTime_(r,now){const d=when_(r?.date),a=Number(r?.age||0);return Math.min(now,d>0?d+999:now,a>0?now-a*1000:now);}
const memoryCache=new Map();
function cacheSet_(key,payload,seconds){if(memoryCache.size>=128)memoryCache.delete(memoryCache.keys().next().value);memoryCache.set(key,{payload,until:Date.now()+seconds*1000});}
function cacheGet_(key){const r=memoryCache.get(key);if(r?.until>Date.now())return r.payload;memoryCache.delete(key);return null;}
async function fetchBatch_(items){const results=[];for(let i=0;i<items.length;i+=4)results.push(...await Promise.all(items.slice(i,i+4).map(readJSON_)));return results;}
async function getHardware(){const now=Date.now(),out={attempted:0,feeds:{},entries:[]}, pending=[];
 for(const f of SOURCES){const hit=cacheGet_('tc_hw19_'+f[0]);if(hit)out.feeds[f[0]]=hit;else pending.push(f);}
 const responses=await fetchBatch_(pending.map(f=>fetchOpts_(f[2],f[3]==='cool')));
 pending.forEach((f,i)=>{let result={attempted:now,lastError:true,rows:[]};try{
  const response=responses[i], fetchTime=upstreamTime_(response,now), mode=f[3],raw=readResponse_(response,mode==='cool'?2500000:1200000,mode==='cool');
  const rows=parseAggregator_(raw,f);
  for(const row of rows)row.activeUntil=activeUntil_(row,fetchTime);
  result={attempted:now,lastError:false,last:fetchTime,rows};
 }catch(_){}out.feeds[f[0]]=result;cacheSet_('tc_hw19_'+f[0],result,result.lastError?180:120);});
 for(const key in out.feeds){const f=out.feeds[key];out.attempted=Math.max(out.attempted,f.attempted||0);out.feeds[key]={attempted:f.attempted,lastError:f.lastError,last:f.last||0};out.entries.push(...f.rows);}
 return out;
}
function gameTitle_(s){s=text_(s).replace(/[\x00-\x1F\x7F-\x9F\u200B-\u200F\u202A-\u202E\u2060-\u206F]/g,' ').trim();return s.length<=150?s:'';}
function cover_(u){return /^https:\/\/(?:img\.juegosdeoferta\.com\/covers\/\d+\/[a-f0-9]+\/(?:192x256|384x512)\.webp|store\.ubisoft\.com\/dw\/image\/v2\/[a-zA-Z0-9_./-]+\.(?:jpg|png)(?:\?[a-zA-Z0-9&=]+)?|cdn[12]\.epicgames\.com\/(?:spt-assets|offer)\/[a-zA-Z0-9_./-]+|(?:shared\.akamai\.steamstatic\.com|shared\.fastly\.steamstatic\.com|cdn\.akamai\.steamstatic\.com)\/(?:store_item_assets\/steam\/|steam\/)?apps\/[a-zA-Z0-9_./-]+\.(?:jpg|png)(?:\?t=\d+)?)$/.test(text_(u))?u:'';}
function cents_(money){const amt=text_(money?.amount);if(!money||money.currency!=='EUR'||!/^\d{1,4}(?:\.\d{1,2})?$/.test(amt))return -1;const v=Math.round(Number(amt)*100);return v>0&&v<=100000?v:-1;}
function pct_(c,b){return c>0&&b>c&&b<=100000?Math.round(100*(b-c)/b):0;}
function gameRow_(id,key,title,store,url,cover,cents,before,discount,seen,ends=0){return {id,favoriteKey:store+':'+key,title,store,url,cover:cover_(cover),cents,before,discount,seen,ends,genres:list_(CATALOG.genres?.[key])};}
function officialGo_(x){const id=Number(x.offerId);return Number.isSafeInteger(id)&&id>0&&x.goUrl==='https://juegosdeoferta.com/go/'+id+'?pos=api'?x.goUrl:'';}
function paid_(input,store,now){if(!Array.isArray(input.results)||input.market!=='es'||input.currency!=='EUR')throw Error('Selección no disponible');
 const seen=new Set(), out=[];
 for(const x of input.results){if(out.length>=12)break;
  if(x?.store?.slug!==store||x.platform!==store||x.kind!=='official'||x.productKind!=='game'||x.editionCode!=='standard'||x.region!=='España'||x.billedCurrency!=='EUR'||x.approximate!==false)continue;
  const slug=text_(x.game?.slug),title=gameTitle_(x.game?.title),url=officialGo_(x),a=cents_(x.price),b=cents_(x.referencePrice),p=Number(x.discountPct),cover=cover_(CATALOG.covers?.[slug]);
  if(!KEY.test(slug)||seen.has(slug)||!title||!url||!cover||p<40||p>=100||Math.abs(pct_(a,b)-p)>1)continue;
  seen.add(slug);out.push(gameRow_(store+':'+x.offerId,slug,title,store,url,cover,a,b,p,now));
 }return out;
}
const EDITORIAL_LINK={epic:/^https:\/\/store\.epicgames\.com\/es-ES\/p\/([a-z0-9-]+)$/,ubisoft:/^https:\/\/store\.ubisoft\.com\/es\/([a-z0-9-]+)\/[a-f0-9]+\.html$/};
function editorial_(now){return list_(CATALOG.editorial).flatMap(x=>{
  const m=EDITORIAL_LINK[x.store]?.exec(x.url), p=pct_(x.cents,x.before);
  if(!m||!x.seen||x.seen>now||!x.ends||x.ends<=now||p<40||!cover_(x.cover)||!gameTitle_(x.title))return [];
  const slug=CATALOG.aliases?.[m[1]]||m[1];return [{...gameRow_(x.store+':'+x.url,slug,x.title,x.store,x.url,x.cover,x.cents,x.before,p,x.seen,x.ends),campaign:true,editorial:true}];
 });}
const DATED_STORES_=['ubisoft','epic','xbox','battle'];
function selectionURL_(store,url){
 const rules={ubisoft:/^https:\/\/store\.ubisoft\.com\/es\/([a-z0-9-]{1,120})\/([a-f0-9]{24})\.html$/,epic:/^https:\/\/store\.epicgames\.com\/(?:es-ES\/p\/([a-z0-9-]{1,120})|p\/([a-z0-9-]{1,120})\?lang=es-ES)$/,xbox:/^https:\/\/www\.xbox\.com\/es-ES\/games\/store\/([a-z0-9-]{1,120})\/([a-z0-9]{12})$/,battle:/^https:\/\/eu\.shop\.battle\.net\/es-es\/product\/([a-z0-9_\-]{1,120})\?p=([1-9]\d{1,10})$/};
 const m=rules[store]?.exec(text_(url));if(!m)return null;const slug=(m[1]||m[2]).replace(/_/g,'-'), sku=store==='epic'?slug:m[2];return {slug,sku};
}
function selectionMedia_(registry,url){const by=registry?.schema===1&&registry.byOffer,m=by&&Object.prototype.hasOwnProperty.call(by,url)?by[url]:null;if(!m||typeof m.blurb!=='string'||!m.blurb||m.blurb.length>180)return null;
 if(m.store==='steam'){const id=m.id,c=cover_(m.cover);if(!Number.isSafeInteger(id)||id<10||id>9999999999||!/^https:\/\/(?:shared[.]akamai|shared[.]fastly|cdn[.]akamai)[.]steamstatic[.]com\//.test(c)||!c.includes('/apps/'+id+'/'))return null;return {store:'steam',url:'https://store.steampowered.com/app/'+id+'/',cover:c,blurb:m.blurb};}
 if(m.store==='gog'&&/^https:\/\/www[.]gog[.]com\/game\/[a-z0-9_]{1,125}$/.test(m.url||'')&&/^https:\/\/images(?:-[1-4])?[.]gog-statics[.]com\/[a-f0-9]{64}_(?:ggvgm|ggvgl|ggvgl_2x)[.]jpg$/.test(m.cover||''))return {store:'gog',url:m.url,cover:m.cover,blurb:m.blurb};
 return null;
}
function datedSelection_(raw,now,registry=null){
 const day=24*3600000;
 if(raw?.schema!==2||raw.market!=='es'||raw.currency!=='EUR'||!raw.stores||typeof raw.stores!=='object'||Array.isArray(raw.stores))return null;
 const out=[];
 for(const store of DATED_STORES_){const feed=raw.stores[store];if(!feed||!Number.isSafeInteger(feed.checked)||feed.checked>now||feed.checked+day<=now||!Array.isArray(feed.rows)||feed.rows.length>12)continue;
  const seen=new Set();for(const x of feed.rows){const v=selectionURL_(store,x?.url),t=gameTitle_(x?.title);if(!v||seen.has(v.sku)||!t||!['standard','edition','pack'].includes(x.edition)||!Number.isSafeInteger(x.cents)||!Number.isSafeInteger(x.before)||!(x.cents>0&&x.before>x.cents&&x.before<=100000)||!Number.isSafeInteger(x.saleEnd)||x.saleEnd!==0&&(x.saleEnd<=now||x.saleEnd>feed.checked+45*day))continue;
   const d=pct_(x.cents,x.before);if(!(d>0&&d<100))continue;seen.add(v.sku);const slug=CATALOG.aliases?.[v.slug]||v.slug,ends=Math.min(feed.checked+day,x.saleEnd||Infinity),label={standard:'',edition:'Edición especial',pack:'Paquete de juegos'}[x.edition];
   out.push({...gameRow_(store+':'+x.url,slug,t,store,x.url,x.cover,x.cents,x.before,d,feed.checked,ends),editorial:true,datedSelection:true,editionLabel:label,backupMedia:selectionMedia_(registry,x.url),saleEnd:x.saleEnd});
  }
 }
 return out;
}
async function getDatedSelections(){
 async function local(file,cap){const r=await fetch(new URL(file,document.baseURI),{credentials:'omit',redirect:'error',cache:'no-cache',signal:AbortSignal.timeout(6500)});if(r.status!==200||!/^application\/json(?:;|$)/i.test(r.headers.get('Content-Type')||''))return null;const t=await r.text();if(t.length>cap)return null;return JSON.parse(t);}
 try{const [rows,media]=await Promise.all([local('ofertas-seleccion.json',36000),local('medios-juegos.json',64000).catch(()=>null)]);return datedSelection_(rows,Date.now(),media);}catch(_){return null;}
}
async function getGames(){
 const cache='pagesGames', previous=cacheGet_(cache);if(previous)return previous;
 const now=Date.now(),shops={},live=['steam','gog'],result={deals:[],upcoming:[],partial:false,freePartial:true,upcomingPartial:true,checked:0};
 const response=await fetchBatch_(live.map(s=>fetchOpts_(GAME_API+'deals?market=es&platform='+s+'&official_only=true&sort=popularidad&limit=50')));
 live.forEach((s,i)=>{try{shops[s]=paid_(readResponse_(response[i],393216),s,upstreamTime_(response[i],now));result.checked=now;}catch(_){result.partial=true;shops[s]=[];}});
 for(const offer of editorial_(now).filter(x=>!DATED_STORES_.includes(x.store)&&x.store!=='ea'))(shops[offer.store]||(shops[offer.store]=[])).push(offer);
 for(let i=0;i<12;i++)for(const shop of GAME_ORDER){const x=shops[shop]?.[i];if(x)result.deals.push(x);}
 cacheSet_(cache,result,result.partial?90:600);return result;
}
async function findGames(q){q=text_(q).trim().slice(0,90);if(q.length<2)return [];
 const cache='tc_s19_'+encodeURIComponent(q).slice(0,240),hit=cacheGet_(cache);if(hit)return hit;
 const req=fetchOpts_(GAME_API+'search?market=es&limit=12&q='+encodeURIComponent(q),false), raw=readResponse_(await readJSON_(req),196608);
 if(raw.market!=='es'||raw.currency!=='EUR'||!Array.isArray(raw.results))throw Error('Catálogo no disponible');const seen=new Set();
 const rows=raw.results.flatMap(x=>{const slug=text_(x.slug), title=gameTitle_(x.title),year=Number(x.year);if(!KEY.test(slug)||!title||!list_(x.devices).includes('pc')||seen.has(slug))return [];seen.add(slug);return [{favoriteKey:'catalog:'+slug,title,store:'catalog',year:year>=1970&&year<=2100?year:0,cover:cover_(CATALOG.covers?.[slug]),genres:list_(CATALOG.genres?.[slug])}];}).slice(0,12);
 cacheSet_(cache,rows,300);return rows;
}
async function gameDetails(slug,title){slug=text_(slug);title=gameTitle_(title);if(!KEY.test(slug)||!title)throw Error('Juego no identificado');
 const now=Date.now(), k='tc_gdetail19_'+slug, hit=cacheGet_(k), data=hit||{};
 if(!hit){const responses=await fetchBatch_(['prices','history'].map(x=>fetchOpts_(GAME_API+'games/'+slug+'/'+x+'?market=es&edition=edicion-estandar',false)));
  for(const [i,k] of ['prices','history'].entries())try{data[k]=readResponse_(responses[i],393216,false);}catch(_){}
  cacheSet_(k,data,data.prices&&data.history?300:90);
 }
 const identity=s=>text_(s).normalize('NFD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]/gu,'');
 const matched=x=>x?.game?.slug===slug&&identity(x.game.title)===identity(title)&&x.market==='es'&&x.edition?.kind==='standard';
 const prices=[], points=[];const out={prices,points,priceError:false,historyError:false};
 if(!matched(data.prices)||data.prices.currency!=='EUR'||!Array.isArray(data.prices.offers)){out.priceError=true;}else{
  const aliases={epic:['epic-games','epic-games-store'],ubisoft:['ubisoft-connect']};
  for(const r of data.prices.offers){const s=r.store?.slug,a=cents_(r.price),z=when_(r.saleEndsAt),u=officialGo_(r);if(s==='epic'||!GAME_ORDER.includes(s)||r.kind!=='official'||r.region!=='España'||(r.platform!==s&&!list_(aliases[s]).includes(r.platform))||a<0||!u||(r.saleEndsAt&&z<=now))continue;
   prices.push(gameRow_('compare:'+s+':'+r.offerId,slug,title,s,u,'',a,cents_(r.regularPrice),Number(r.discountPct),now,z));
  }
 }
 if(!matched(data.history)||data.history.scope!=='market'||!Array.isArray(data.history.changes)){out.historyError=true;}else{
  const today=day_(now), old=day_(now-366*DAY), days=new Set();
  for(const r of data.history.changes){const day=text_(r.date),c=cents_(r.officialPrice);if(!/^\d{4}-\d\d-\d\d$/.test(day)||day>today||day<old||c<0||days.has(day))continue;days.add(day);points.push({day,cents:c});}
  points.sort((a,b)=>b.day.localeCompare(a.day));
 }
 return out;
}

return Object.freeze({getHardware,getGames,getDatedSelections,findGames,gameDetails,pcCover:k=>CATALOG.covers?.[k]||""});
})();
