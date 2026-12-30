const $ = s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const page=document.body.dataset.page, params=new URLSearchParams(location.search)
const fa=n=>Number(n).toLocaleString('fa-IR'), digits=n=>String(n).replace(/[0-9]/g,x=>'۰۱۲۳۴۵۶۷۸۹'[x])
const number=n=>String(n).padStart(2,'0')
const icon=name=>`<i aria-hidden="true" class="ri-${name}-line"></i>`
const src=id=>`assets/photos/${id}.jpg`
const photo=(id,alt='')=>`<img loading="lazy" src="${src(id)}" alt="${alt}">`
const link=(url,label)=>`<a class="link" href="${url}">${label} ${icon('arrow-left')}</a>`
const brand=`<a class="brand" href="index.html"><img src="assets/velara.svg" alt="">Velara</a>`
const url=p=>'property.html?id='+p.id
const inventory='properties.html'
const saved=new Set()
function loadFavorites(){
 try{
  const ids=JSON.parse(sessionStorage.getItem('velara.saved')||'[]')
  for(const id of ids)saved.add(id)
 }catch{}
}
loadFavorites()
const money=x=>x>=1000?fa(x/1000)+' میلیارد':fa(x)+' میلیون'
const cost=p=>p.deal===1?`${p.rent?'ودیعه':'رهن کامل'} ${money(p.price)}${p.rent?' · اجاره '+money(p.rent):''}`:(p.deal===2?'بودجه تا ':'')+money(p.price)
const heading=(title,more='')=>`<div class="heading"><h2>${title}</h2>${more}</div>`
const section=(title,content,more='',id='')=>`<section class="wrap block" id="${id}">${heading(title,more)}${content}</section>`
const grid=body=>`<div class="grid">${body}</div>`
const paths={tools:'ابزارها',properties:'موجودی املاک',categories:'دسته‌بندی املاک',team:'مشاوران ولارا',about:'درباره ما',contact:'تماس با ما',cooperation:'همکاری با ولارا',favorites:'علاقه‌مندی‌ها',blog:'وبلاگ',faq:'سؤالات متداول'}
const navLinks=Object.entries(paths).map(([k,v])=>`<a href="${k}.html">${v}</a>`).join('')
function dropdown(i,name){
 const base=inventory+'?deal='+i
 return `<div class="drop"><a href="${base}">${name} ${icon('arrow-down-s')}</a><div>${types.map((t,j)=>`<a href="${base}&type=${j}">${icon(['building-4','home-5','briefcase-4','building'][j])} ${t}</a>`).join('')}</div></div>`
}
const header=`<div id="progress"></div><header>${brand}<nav><a href="index.html">صفحه اصلی</a><a href="properties.html">موجودی املاک</a>${dropdown(0,'خرید و فروش')}${dropdown(1,'رهن و اجاره')}<a href="tools.html">ابزارها</a><a href="blog.html">وبلاگ</a><a href="about.html">درباره ما</a><a href="contact.html">تماس</a></nav><a href="contact.html" class="quick">${icon('phone')} تماس سریع</a><button aria-label="منو" id="menu">${icon('menu')}</button></header>`
const activePage=({property:'properties',article:'blog'})[page]||page
const footer=`<footer><div class="wrap">${brand}<p>گروه مشاوران املاک ولارا · تهران، شمیرانات</p><div class="footlinks">${navLinks}</div><hr>نسخه نمایشی · اطلاعات املاک، تصاویر، قیمت‌ها و مشخصات مشاوران نمونه هستند.</div></footer>`
function hero(){
 return `<section class="hero" aria-label="املاک منتخب">
 <div class="scene"></div><div class="shade"></div>
 <h1>خرید، فروش و اجاره خانه در شمیرانات <span>· ۱۰ ملک منتخب</span></h1>
 <div class="orbit">${listings.slice(0,10).map(p=>`<button aria-label="${p.title}" style="--image:url(${src(p.img)})"></button>`).join('')}</div>
 <div class="focus"></div>
 <button class="prev" aria-label="قبلی">‹</button><button class="next" aria-label="بعدی">›</button>
 <div class="base"><div><span id="counter"></span> · املاک منتخب<div class="track"><div></div></div></div><a href="properties.html">مشاهده همه املاک <b>↖</b></a></div></section>`
}
// A shared radial displacement map bends the background at the glass rim.
function glassRim(box){
 if(!CSS.supports('backdrop-filter','url(#glass)'))return
 const map=document.createElement('canvas'),n=160
 map.width=map.height=n
 const ctx=map.getContext('2d'),buf=ctx.createImageData(n,n)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=(x+.5)/80-1,v=(y+.5)/80-1,r=Math.hypot(u,v)
  const bend=125*Math.sin(Math.PI*Math.min(1,Math.max(0,(r-.69)/.31)))
  buf.data.set([128-u*bend,128-v*bend,0,255],4*(x+y*n))
 }
 ctx.putImageData(buf,0,0)
 box.insertAdjacentHTML('beforeend',`<svg width="0" height="0" aria-hidden="true"><defs>
 <filter id="glass" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
 <feImage href="${map.toDataURL()}" width="100%" height="100%" result="lens"/>
 <feDisplacementMap in="SourceGraphic" in2="lens" xChannelSelector="R" yChannelSelector="G" scale="14">
 <animate attributeName="scale" values="10;19;12;16;10" dur="6s" repeatCount="indefinite"/>
 </feDisplacementMap></filter></defs></svg>`)
 box.classList.add('glass')
}
function animateHero(){
 const box=$('.hero'),discs=all('.orbit button'),slow=matchMedia('(prefers-reduced-motion: reduce)').matches
 if(!slow)glassRim(box)
 let pos=0,active=-1,start=performance.now(),last=start,delay=4400,move,drag,frame,visible=true
 const mod=x=>(x%10+10)%10
 function show(i){
  if(i===active)return
  active=i
  const p=listings[i],num=number(i+1)+' / 10'
  $('.scene').innerHTML=`<img src="${src(p.img)}" alt="">`+($('.scene img')?.outerHTML||'')
  $('.focus').innerHTML=`<div><div dir="ltr">${num}</div><a href="${url(p)}"><h2>${p.title}</h2></a><span>تهران / ${districts[p.area]} · ${fa(p.size)} متر</span><br><a class="read" href="${url(p)}">توضیحات بیشتر　↖</a></div>`
  $('#counter').textContent=digits(num)
  $('.track div').style.width=(i+1)*10+'%'
  discs.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 }
 function draw(now){
  const t=slow?1:Math.min(1,(now-start)/1700)
  const ease=t*t*(3-2*t)
  if(move){
   const u=slow?1:Math.min(1,(now-move.time)/1000)
   const f=u===1?1:u<.5?2**(20*u-11):1-2**(9-20*u)
   pos=move.from+(move.to-move.from)*f
   if(u===1)move=null
  }
  show(mod(Math.round(pos)))
  const w=box.clientWidth,h=box.clientHeight,r=Math.min(w,h)*(w<=640?.38:.34)*(.5+.5*ease)
  discs.forEach((b,i)=>{
   const d=mod(i-pos+5)-5,a=d*Math.PI/5+(1-ease)*2.4
   const proximity=Math.max(0,1-Math.abs(d)),k=proximity**2*(3-2*proximity)
   const reveal=Math.max(0,(t-Math.abs(d)/10)/(1-Math.abs(d)/10))
   b.style.opacity=reveal
   b.style.transform=`translate(-50%,-50%) translate3d(${r*Math.sin(a)}px,${-r*Math.cos(a)-7*k}px,0) scale(${(.86+.32*k)*(.3+.7*reveal)})`
  })
  if(visible&&(move||t<1))frame=requestAnimationFrame(draw)
 }
 function update(){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
 function rotate(to,auto=false){delay=auto?3600:4400;last=performance.now();move={from:pos,to,time:last};update()}
 discs.forEach((b,i)=>b.onclick=()=>{if(!drag?.moved)rotate(pos+mod(i-pos+5)-5)})
 const step=n=>rotate((move?.to??Math.round(pos))+n)
 $('.prev').onclick=()=>step(-1)
 $('.next').onclick=()=>step(1)
 box.onpointerdown=e=>{
  if(e.button||e.target.closest('a,.next,.prev'))return
  drag={x:e.clientX,from:pos};move=null
 }
 box.onpointermove=e=>{
  if(!drag)return
  const dx=drag.x-e.clientX
  if(Math.abs(dx)>6){drag.moved=true;box.setPointerCapture(e.pointerId)}
  if(drag.moved){pos=drag.from+dx/Math.min(260,box.clientWidth*.38);update()}
 }
 box.onpointerup=box.onpointercancel=()=>{if(drag?.moved)rotate(Math.round(pos));drag=null}
 window.addEventListener('keydown',e=>{if(visible&&['ArrowLeft','ArrowRight'].includes(e.key)&&!$('dialog').open&&!e.target.matches('input,select,textarea'))step(e.key==='ArrowRight'?1:-1)})
 new ResizeObserver(update).observe(box)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)update()}).observe(box)
 setInterval(()=>{if(visible&&!slow&&!document.hidden&&!drag&&!move&&!$('dialog').open&&performance.now()-last>=delay)rotate(Math.round(pos)+1,true)},150)
 update()
}
function favorite(p){return `<button data-save="${p.id}" aria-label="ذخیره ملک" aria-pressed="${saved.has(p.id)}">${icon('heart')}</button>`}
function card(p){
 return `<article class="card">${favorite(p)}<a href="${url(p)}"><div class="cover">${photo(p.img,p.title)}<span>${deals[p.deal]}</span></div><div class="info"><small>${icon('map-pin')} ${districts[p.area]}　·　کد ${fa(p.id).replace('٬','')}</small><h3>${p.title}</h3>
 <div class="spec">${icon('expand-diagonal')} ${fa(p.size)} متر　${icon('hotel-bed')} ${fa(p.beds)} اتاق　${p.age?fa(p.age)+' ساله':'نوساز'}</div><strong>${cost(p)} تومان</strong></div></a></article>`
}
function categories(){
 return `<div class="tiles">${types.map((t,i)=>`<a href="properties.html?type=${i}" class="tile">${photo([439391,1396122,323705,1457842][i])}<div>${t}<small>${fa(listings.filter(p=>p.type===i).length)} فایل　↖</small></div></a>`).join('')}</div>`
}
function team(){return grid(agents.map(([name,job,img,desc],i)=>`<article class="panel">${photo(img,name)}<h3>${name}</h3><strong>${job}</strong><p>${desc}</p>${link('contact.html?agent='+i,'ارتباط با مشاور')}</article>`).join(''))}
function blog(){return posts.map(([tag,title,img],i)=>`<a class="card story" href="article.html?id=${i+1}">${photo(img,title)}<div class="info"><small>${tag}　·　۲ دقیقه مطالعه</small><h3>${title}</h3>${icon('arrow-left')}</div></a>`).join('')}
function faq(limit){return questions.slice(0,limit).map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
function select(key,label,items,values=items.map((_,i)=>i)){
 const options=items.map((text,i)=>`<option value="${values[i]}">${text}</option>`)
 return `<label>${label}<select name="${key}"><option value="">همه</option>${options.join('')}</select></label>`
}
const regionField=select('region','منطقه',regionNumbers.map(n=>'منطقه '+fa(n)),regionNumbers)
const fields=select('deal','نوع معامله',deals)+select('type','نوع ملک',types)+select('area','محله',districts)
const stats=`<div class="stats">${['خانه برای فروش','خانه برای اجاره','درخواست خرید'].map((title,deal)=>{
 const filters=deal===2?{deal}:{deal,residential:'on'}
 const count=filterListings(new URLSearchParams(filters)).length
 return `<a href="${resultsLink(filters)}"><b>${fa(count)}</b>${title} ${icon('arrow-left-up')}</a>`
}).join('')}</div>`
const intro=`<div class="split"><button class="film" data-video="0">${photo(1732414)}<span>${icon('play-circle')} ویدیوی معرفی ملک نمونه</span></button><div><h2>گروه مشاوران املاک ولارا</h2><p>از انتخاب محله تا بازدید خانه، مشاوران ولارا در کنار شما هستند. خانه‌های شمال تهران را بر اساس بودجه، متراژ و امکانات مقایسه کنید و گزینه‌های دلخواهتان را برای بازدید نگه دارید.</p>${link('team.html','آشنایی با مشاوران')}</div></div>`
const searchTools=`${heading('جست‌وجوی ملک',link('favorites.html','علاقه‌مندی‌ها'))}<form action="properties.html" class="search">${fields}<button class="btn">${icon('search')} جست‌وجو و فیلتر</button></form>${stats}`

const offers = {
 rent: {deal:1,residential:'on'},
 district: {region:1,deal:0},
 budget: {deal:1,area:1,deposit1:999},
 newBuild: {deal:0,age1:0},
}
function resultsLink(filters){
 return inventory+'?'+new URLSearchParams(filters)
}
function collection(title,filters){
 const items=filterListings(new URLSearchParams(filters)).slice(0,3)
 return section(title,grid(items.map(card).join('')),link(resultsLink(filters),'مشاهده بیشتر'))
}
function promotion(filters,img,title,caption){
 return `<a class="promo wrap" href="${resultsLink(filters)}">
  ${photo(img)}<div><h2>${title}</h2><p>${caption}</p><span>مشاهده فایل‌ها ${icon('arrow-left')}</span></div>
 </a>`
}
function home(){return hero()+`<div class="ribbon">${('<span>خرید و فروش　 •　 آپارتمان نوساز　 •　 رهن و اجاره　 •　 خانه ویلایی　 •　 مشاوره تخصصی　 •　 </span>').repeat(6)}</div>
 <section class="wrap block" id="tools">${searchTools}</section>`+
 section('تازه‌ترین املاک',grid(listings.slice(0,6).map(card).join('')),link(inventory,'همه املاک'))+
 collection('خانه‌های اجاره‌ای',offers.rent)+
 promotion(offers.budget,1571458,'با ودیعه زیر یک میلیارد در زعفرانیه خانه بگیرید','اجاره ماهانه از ۲۲ میلیون تومان')+
 collection('فروش در منطقه یک تهران',offers.district)+
 section('دسته‌بندی املاک',categories(),link('categories.html','همه دسته‌ها'))+
 promotion(offers.newBuild,323780,'اولین ساکن خانه باشید','خانه‌های نوساز برای فروش')+
 collection('اجاره در زعفرانیه با ودیعه زیر یک میلیارد',offers.budget)+
 section('درباره ولارا',intro,link('about.html','درباره ما'))+
 section('مشاوران ما',team(),link('team.html','تیم ولارا'))+
 `<div class="band"><div class="wrap"><h2>ملکی برای فروش یا اجاره دارید؟</h2>${link('cooperation.html','همکاری با ولارا')}</div></div>`+
 section('مجله ولارا',`<div class="window"><div class="slider">${blog()}</div></div>`,`<div class="controls"><button aria-label="مقاله قبلی" id="back">${icon('arrow-right')}</button><button aria-label="مقاله بعدی" id="forward">${icon('arrow-left')}</button>${link('blog.html','همه مقالات')}</div>`)+
 section('سؤالات متداول',faq(3),link('faq.html','همه پرسش‌ها'))+
 `<section class="wrap social">
   <h2>ما را در شبکه‌های اجتماعی هم دنبال کنید</h2>
   <a class="btn" href="https://www.instagram.com/explore/search/keyword/?q=Velara" target="_blank" rel="noopener noreferrer">
    ${icon('instagram')} اینستاگرام ولارا ${icon('arrow-left-up')}
   </a>
 </section>`
}
const normalize=value=>value.trim().replace(/[۰-۹٠-٩]/g,d=>d.charCodeAt(0)%16).replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[٬,]/g,'')
const range=(key,title)=>`<fieldset><legend>${title}</legend>${['از','تا'].map((t,i)=>`<input inputmode="numeric" name="${key+i}" placeholder="${t}" aria-label="${title+' '+t}">`).join('')}</fieldset>`
const tick=(key,title)=>`<label class="tick"><input type="checkbox" name="${key}"> ${title}</label>`
function catalog(){return `<div class="toolbar"><button id="filters" class="btn">${icon('equalizer')} فیلترها</button><b id="count"></b>${link('favorites.html','علاقه‌مندی‌ها')}</div>
<div id="chips"></div><div class="catalog"><form id="filter" class="panel">
<div class="toolbar"><strong>فیلتر پیشرفته</strong><button type="reset">پاک کردن</button></div>
<label>جست‌وجو<input name="q" type="search" placeholder="نام، محله یا کد ملک"></label>${regionField}${fields}${tick('residential','فقط مسکونی')}
<small>همه مبالغ به میلیون تومان</small>
${range('price','قیمت کل یا بودجه')+range('deposit','ودیعه')+range('rent','اجاره ماهانه')+tick('full','رهن کامل')+range('size','متراژ (متر مربع)')+range('age','سن بنا (سال)')+range('floor','طبقه')}
${select('beds','حداقل تعداد اتاق',['بدون محدودیت','۱','۲','۳','۴','۵'])}
<b>امکانات</b><div class="checks">${features.map((t,i)=>tick('f'+i,t)).join('')}${tick('video','ویدیودار')}</div>
<button class="btn apply"></button></form>
<div><select id="sort" aria-label="مرتب‌سازی"><option value="">ترتیب پیش‌فرض</option><option value="price">کمترین قیمت یا ودیعه</option><option value="-price">بیشترین قیمت یا ودیعه</option><option value="rent">کمترین اجاره ماهانه</option><option value="-size">بیشترین متراژ</option><option value="age">نوسازترین</option></select><div class="grid" id="results"></div></div></div>`}
function filterListings(query){
 const v=k=>query.get(k)
 const within=(k,n)=>(!v(k+0)||n>=+v(k+0))&&(!v(k+1)||n<=+v(k+1))
 const rentOnly=['deposit0','deposit1','rent0','rent1','full'].some(v)||v('sort')==='rent'
 return listings.filter(p=>
  ['deal','type','area','region'].every(k=>!v(k)||+v(k)===p[k])&&
  (!v('residential')||p.type!==2)&&
  (!v('q')||normalize([p.title,p.id,types[p.type],districts[p.area]].join(' ')).includes(v('q')))&&
  (!rentOnly||p.deal===1)&&(!(v('price0')||v('price1'))||p.deal!==1)&&
  (!v('full')||!p.rent)&&within('price',p.price)&&within('deposit',p.price)&&within('rent',p.rent)&&
  ['size','age','floor'].every(k=>within(k,p[k]))&&p.beds>=+v('beds')&&
  (!v('video')||p.video!==null)&&features.every((_,i)=>!v('f'+i)||p.extras.includes(i)))
}
function initFilter(){
 const form=$('#filter'),sort=$('#sort'),el=k=>form.elements.namedItem(k)
 for(const x of form.elements){
  if(x.name&&params.has(x.name)){
   if(x.type==='checkbox')x.checked=params.get(x.name)==='on'
   else x.value=params.get(x.name)
  }
 }
 sort.value=params.get('sort')||''
 function refresh(){
  const region=el('region').value
  const homesOnly=el('residential')
  if(el('type').value==='2')homesOnly.checked=false
  homesOnly.disabled=el('type').value==='2'
  for(const option of el('area').options){
   option.disabled=region!==''&&option.value!==''&&regions[+option.value]!==+region
   if(option.disabled&&option.selected)el('area').value=''
  }
  const deal=el('deal').value
  function disable(field,off){
   field.disabled=off;field.hidden=off
   field.querySelectorAll('input').forEach(x=>x.disabled=off)
  }
  disable(el('price0').parentNode,deal==='1')
  const noRent=deal!==''&&deal!=='1'
  disable(el('deposit0').parentNode,noRent)
  el('full').disabled=noRent;el('full').parentNode.hidden=noRent
  disable(el('rent0').parentNode,noRent||el('full').checked)
  if(noRent&&sort.value==='rent')sort.value=''
  sort.querySelector('[value=rent]').disabled=noRent
  const query=new URLSearchParams()
  for(const [key,value] of new FormData(form))if(value.trim())query.set(key,normalize(value))
  if(sort.value)query.set('sort',sort.value)
  if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+(query.size?'?'+query:''))
  const chips=$('#chips')
  chips.replaceChildren()
  for(const [key,value] of query){
   if(key==='sort')continue
   const x=el(key),chip=document.createElement('button')
   let title=x.closest('label')?.firstChild.textContent.trim()
   if(x.type==='checkbox')title=x.parentNode.textContent.trim()
   else if(x.tagName==='SELECT')title+=' · '+x.selectedOptions[0].text
   else if(x.closest('fieldset'))title=x.getAttribute('aria-label')+' '+digits(value)
   else title+=' · '+value
   chip.textContent=title+'  ×'
   chip.onclick=()=>{if(x.type==='checkbox')x.checked=false;else x.value='';refresh()}
   chips.append(chip)
  }
  const result=filterListings(query)
  if(sort.value){const k=sort.value.replace('-','');result.sort((a,b)=>(a[k]-b[k])*(sort.value.startsWith('-')?-1:1))}
  $('#count').textContent=fa(result.length)+' نتیجه'
  $('.apply').textContent='مشاهده '+$('#count').textContent
  $('#results').innerHTML=result.map(card).join('')||'<div class="panel">ملکی با این مشخصات پیدا نشد. محدوده‌ها را بررسی کنید.<br><a class="link" href="properties.html">حذف فیلترها</a></div>'
 }
 form.oninput=sort.onchange=refresh
 form.onreset=()=>{sort.value='';setTimeout(refresh)}
 $('#filters').onclick=()=>form.classList.toggle('open')
 form.onsubmit=e=>{e.preventDefault();form.classList.remove('open');$('.toolbar').scrollIntoView()}
 refresh()
}
const missing='<p>این مورد پیدا نشد.</p>'+link('index.html','صفحه اصلی')
function gallery(p){
 const thumbs=p.photos.map((img,i)=>`<button data-slide="${i}" aria-label="تصویر ${fa(i+1)}" aria-pressed="${i===0}">${photo(img)}</button>`).join('')
 return `<div class="gallery">
  <div class="large">
   <button class="expand" aria-label="بزرگ‌نمایی عکس">${photo(p.img,p.title)}<span>${icon('zoom-in')} بزرگ‌نمایی</span></button>
   ${favorite(p)}
   ${p.video!==null?`<button class="btn" data-video="${p.video}">${icon('play-circle')} پخش ویدیوی نمونه</button>`:''}
  </div>
  <div class="thumbs">${thumbs}</div>
 </div>`
}
function initGallery(p){
 let index=0
 const thumbs=all('[data-slide]')
 function selectPhoto(next){
  index=(next+p.photos.length)%p.photos.length
  $('.expand img').src=src(p.photos[index])
  thumbs.forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
 }
 thumbs.forEach((button,i)=>button.onclick=()=>selectPhoto(i))
 $('.expand').onclick=()=>{
  openModal(`<div class="viewer">
   <div class="canvas"><img alt="${p.title}" draggable="false"></div>
   <div class="view-actions">
    <button aria-label="عکس قبلی" data-step="-1">${icon('arrow-right')}</button>
    <output></output>
    <button aria-label="عکس بعدی" data-step="1">${icon('arrow-left')}</button>
    <button aria-label="بزرگ‌نمایی" data-zoom="1">${icon('zoom-in')}</button>
    <button aria-label="کوچک‌نمایی" data-zoom="-1">${icon('zoom-out')}</button>
    <button aria-label="اندازه اصلی" id="resetZoom">${icon('restart')}</button>
   </div>
  </div>`)
  const canvas=$('.canvas'),img=$('.canvas img')
  let scale=1,x=0,y=0,start,previous
  const touches=new Map()
  function paint(){
   if(!img.naturalWidth)return
   const fit=Math.min(canvas.clientWidth/img.naturalWidth,canvas.clientHeight/img.naturalHeight)
   const limitX=Math.max(0,(img.naturalWidth*fit*scale-canvas.clientWidth)/2)
   const limitY=Math.max(0,(img.naturalHeight*fit*scale-canvas.clientHeight)/2)
   x=Math.min(limitX,Math.max(-limitX,x))
   y=Math.min(limitY,Math.max(-limitY,y))
   img.style.transform=`translate(${x}px,${y}px) scale(${scale})`
   canvas.style.cursor=scale>1?'grab':'zoom-in'
  }
  function zoom(next){
   scale=Math.max(1,Math.min(5,next))
   paint()
  }
  function show(step){
   selectPhoto(index+step)
   img.src=src(p.photos[index])
   $('.viewer output').textContent=fa(index+1)+' از '+fa(p.photos.length)
   zoom(1)
  }
  img.onload=paint
  show(0)
  all('[data-step]').forEach(button=>button.onclick=()=>show(+button.dataset.step))
  all('[data-zoom]').forEach(button=>button.onclick=()=>zoom(scale+.5*button.dataset.zoom))
  $('#resetZoom').onclick=()=>zoom(1)
  canvas.onwheel=e=>{e.preventDefault();zoom(scale-Math.sign(e.deltaY)*.5)}
  const distance=()=>{
   const [a,b]=touches.values()
   return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
  }
  canvas.onpointerdown=e=>{
   canvas.setPointerCapture(e.pointerId)
   touches.set(e.pointerId,e)
   start=touches.size===1?e:null
   if(touches.size===2)previous=distance()
  }
  canvas.onpointermove=e=>{
   const last=touches.get(e.pointerId)
   if(!last)return
   touches.set(e.pointerId,e)
   if(touches.size===2){
    const current=distance()
    zoom(scale*current/Math.max(1,previous))
    previous=current
   }else if(scale>1){
    x+=e.clientX-last.clientX
    y+=e.clientY-last.clientY
    paint()
   }
  }
  canvas.onpointerup=e=>{
   touches.delete(e.pointerId)
   if(!start)return
   const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY
   if(Math.hypot(dx,dy)<6)zoom(scale>1?1:2)
   else if(scale===1&&Math.abs(dx)>50)show(Math.sign(dx))
   start=null
  }
  canvas.onpointercancel=e=>{touches.delete(e.pointerId);start=null}
  $('.viewer').parentElement.onkeydown=e=>{
   if(e.key==='ArrowLeft')show(1)
   if(e.key==='ArrowRight')show(-1)
   if(e.key==='+')zoom(scale+.5)
   if(e.key==='-')zoom(scale-.5)
  }
 }
}
function property(p){
 if(!p)return missing
 const facts=[['نوع معامله',deals[p.deal]],['نوع ملک',types[p.type]],['محله',districts[p.area]],['متراژ',fa(p.size)+' متر'],['اتاق',fa(p.beds)],['سن بنا',p.age?fa(p.age)+' سال':'نوساز'],['طبقه',p.floor?fa(p.floor):'همکف'],['کد ملک',digits(p.id)]]
 const buyer=p.deal===2
 return `<div class="split property">${gallery(p)}<div><small>${buyer?'درخواست خرید · تصویر نمونه':'تهران / '+districts[p.area]}</small><h2>${cost(p)} تومان</h2><div class="facts">${facts.map(([k,v])=>`<div>${k}<b>${v}</b></div>`).join('')}</div>
 <p>${buyer?'امکانات درخواستی':'امکانات ملک'} · ${[...p.extras].map(i=>features[i]).join('، ')}</p>
 <a class="btn" href="contact.html?id=${p.id}&agent=${p.agent}">${buyer?'معرفی ملک به خریدار':'هماهنگی بازدید'} با ${agents[p.agent][0]}</a> <button class="copy" aria-label="کپی لینک">${icon('share')}</button></div></div>
 <div class="block">${heading('فایل‌های مشابه',link(inventory,'همه املاک'))}${grid(listings.filter(x=>x!==p&&x.deal===p.deal).sort((a,b)=>Number(b.type===p.type)-Number(a.type===p.type)).slice(0,3).map(card).join(''))}</div>`
}
function article(post){
 if(!post)return missing
 const [tag,title,img,lead,...parts]=post
 return `<article class="prose"><small>${tag} · تحریریه ولارا</small>${photo(img,title)}<p>${lead}</p>${parts.map(s=>s.split('|')).map(([h,p])=>`<h2>${h}</h2><p>${p}</p>`).join('')}${link('blog.html','همه مقالات')}</article>`
}
function cooperation(){
 return `<div class="split"><div>${photo(3184465)}<h2>معرفی ملک یا پیوستن به تیم</h2>
  <p>متن درخواستتان را کپی کنید یا با دفتر تماس بگیرید.</p>${link('contact.html','شماره‌های دفتر')}</div>
  <form id="message" class="panel">
   <label>نام و نام خانوادگی<input name="name" required></label>
   <label>شماره تماس<input type="tel" name="phone" required></label>
   <label>موضوع<select name="subject"><option>معرفی ملک</option><option>همکاری به عنوان مشاور</option><option>همکاری با سازندگان</option></select></label>
   <label>پیام<textarea rows="5" required name="body"></textarea></label>
   <button class="btn">${icon('file-copy')} کپی متن پیام</button>
  </form></div>`
}
function contact(){
 const property=listings.find(item=>item.id===Number(params.get('id')))
 const agent=agents.find((_,i)=>String(i)===params.get('agent'))
 const lines=officePhones.map(([label,phone])=>`
  <a class="phone-line" href="tel:${phone.replaceAll(' ','')}">
   ${icon('phone')} ${label}<b dir="ltr">${digits(phone)}</b>
  </a>`).join('')
 return `<div class="split contact">
  ${photo(3184291,'دفتر مشاوران ولارا')}
  <div class="panel"><h2>دفتر مشاوران ولارا</h2>
   <p>تهران، شمیرانات · شنبه تا پنجشنبه، ۹ تا ۱۸</p>
   ${agent?`<strong>برای ارتباط با ${agent[0]} با دفتر تماس بگیرید.</strong>`:''}
   ${property?`<p>${property.title} · کد ${digits(property.id)}</p>`:''}
   <small>شماره‌های آزمایشی</small>${lines}
  </div></div>`
}
function render(){
 if(page==='index')return home()
 const p=listings.find(x=>x.id===+params.get('id')),post=posts[+params.get('id')-1]
 const title=paths[page]||(page==='property'?p?.title:post?.[1])||'یافت نشد'
 document.title=title+' | Velara'
 const content={
  properties:catalog,property:()=>property(p),categories:()=>categories()+stats,team,faq,
  blog:()=>grid(blog()),article:()=>article(post),tools:()=>searchTools,contact,cooperation,
  about:()=>intro+stats+'<h2>چطور کار می‌کنیم؟</h2><p>ابتدا درخواست خرید یا اجاره را با توجه به نیاز خانواده بررسی می‌کنیم. سپس مشاور محله، فایل‌های مناسب را برای بازدید پیشنهاد می‌دهد. مالکان هم می‌توانند از بخش همکاری، مشخصات خانه خود را برای معرفی آماده کنند.</p>'+link('cooperation.html','همکاری با ما'),
  favorites:()=>grid(listings.filter(p=>saved.has(p.id)).map(card).join('')||link(inventory,'هنوز ملکی ذخیره نکرده‌اید. مشاهده املاک'))
 }
 return `<main class="wrap inner"><a href="index.html">خانه</a>　/　${page==='property'?link(inventory,'املاک'):page==='article'?link('blog.html','وبلاگ'):title}<h1>${title}</h1>${content[page]()}</main>`
}
function slider(){
 const track=$('.slider')
 let busy=false,touch
 function slide(dir){
  if(busy)return
  busy=true
  const dx=track.firstElementChild.getBoundingClientRect().width+20
  if(dir<0)track.prepend(track.lastElementChild)
  const fx=track.animate([{transform:'translateX('+(dir>0?0:dx)+'px)'},{transform:'translateX('+(dir>0?dx:0)+'px)'}],{duration:480,easing:'ease-in-out'})
  fx.onfinish=()=>{if(dir>0)track.append(track.firstElementChild);busy=false}
 }
 $('#forward').onclick=()=>slide(1)
 $('#back').onclick=()=>slide(-1)
 track.ontouchstart=e=>touch=e.touches[0].clientX
 track.ontouchend=e=>{const d=e.changedTouches[0].clientX-touch;if(Math.abs(d)>45)slide(Math.sign(d))}
 setInterval(()=>{if(!document.hidden&&!track.matches(':focus-within')&&!$('dialog').open)slide(1)},2000)
}
const modal=$('#modal')
function openModal(html){
 modal.innerHTML=`<button class="close" aria-label="بستن">${icon('close')}</button>${html}`
 modal.showModal()
 $('.close').onclick=()=>modal.close()
 modal.onclick=e=>{if(e.target===modal)modal.close()}
 modal.onclose=()=>{modal.onkeydown=null;modal.replaceChildren()}
}
async function copy(text){
 try{await navigator.clipboard.writeText(text);openModal('<p>کپی شد.</p>')}
 catch{openModal('<textarea readonly></textarea>');$('dialog textarea').value=text;$('dialog textarea').select()}
}
$('#app').innerHTML=header+render()+footer
$('nav a[href="'+activePage+'.html"]')?.setAttribute('aria-current','page')
$('#menu').onclick=()=>openModal(`<div class="mobile"><a href="index.html">صفحه اصلی</a><a href="properties.html">موجودی املاک</a><a href="properties.html?deal=0">خرید و فروش</a><a href="properties.html?deal=1">رهن و اجاره</a><a href="tools.html">ابزارها</a><a href="blog.html">وبلاگ</a><a href="about.html">درباره ما</a><a href="contact.html">تماس با ما</a><a href="favorites.html">علاقه‌مندی‌ها</a></div>`)
document.addEventListener('click',e=>{
 const save=e.target.closest('[data-save]'),video=e.target.closest('[data-video]')
 if(save){
  const id=+save.dataset.save
  saved.has(id)?saved.delete(id):saved.add(id)
  try{sessionStorage.setItem('velara.saved',JSON.stringify([...saved]))}catch{openModal('<p>ذخیره‌سازی در این مرورگر در دسترس نیست.</p>')}
  all(`[data-save="${id}"]`).forEach(button=>button.setAttribute('aria-pressed',saved.has(id)))
  if(page==='favorites')$('main').outerHTML=render()
 }
 if(video)openModal(`<video controls playsinline autoplay muted loop src="assets/view${video.dataset.video}.mp4"></video>`)
 if(e.target.closest('.copy'))copy(location.href)
 if(e.target.closest('.mobile a'))modal.close()
})
function scrollState(){
 $('header').classList.toggle('solid',page!=='index'||scrollY>45)
 $('#progress').style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%'
}
addEventListener('scroll',scrollState,{passive:true})
scrollState()
if(page==='index'){animateHero();slider()}
if(page==='properties')initFilter()
addEventListener('pageshow',event=>{
 if(!event.persisted)return
 saved.clear()
 loadFavorites()
 all('[data-save]').forEach(button=>button.setAttribute('aria-pressed',saved.has(+button.dataset.save)))
 if(page==='favorites')$('main').outerHTML=render()
})
if($('.gallery'))initGallery(listings.find(p=>p.id===Number(params.get('id'))))
if($('#message'))$('#message').onsubmit=e=>{
 e.preventDefault()
 copy([...new FormData(e.target).values()].join('\n'))
}
if(location.hash==='#tools')$('#tools')?.scrollIntoView()

