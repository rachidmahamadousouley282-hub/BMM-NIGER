/* BMM NIGER — app.js : version corrigée et complète */
const $=s=>document.querySelector(s),grid=$('#grid');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=(n,c='FCFA')=>n===null||n===''||Number(n)<=0?'Prix sur demande':new Intl.NumberFormat('fr-FR').format(Number(n))+' '+esc(c);
let allListings=[],visibleCount=6,currentParams={};
function card(x){
 const image=x.image_url?'<img loading="lazy" decoding="async" src="'+esc(x.image_url)+'" alt="'+esc(x.title)+'">':'<div class="photo-fallback"><span>PHOTO À VENIR</span></div>';
 const specs=[x.year?'Année '+esc(x.year):'',x.mileage?new Intl.NumberFormat('fr-FR').format(x.mileage)+' km':'',x.bedrooms?esc(x.bedrooms)+' chambres':'',x.area?esc(x.area)+' m²':''].filter(Boolean).slice(0,3);
 const href='/annonce/'+encodeURIComponent(x.slug),typeLabel=x.type==='auto'?'AUTOMOBILE':'IMMOBILIER',typeClass=x.type==='auto'?'tag-auto':'tag-immo';
 return '<article class="card"><a class="card-photo" href="'+href+'">'+image+'<span class="tag '+typeClass+'">'+typeLabel+'</span></a><div class="card-body"><span class="city">'+esc(x.city||'Niger')+(x.category?' · '+esc(x.category):'')+'</span><h3><a href="'+href+'">'+esc(x.title)+'</a></h3><div class="meta">'+specs.map(s=>'<span>'+s+'</span>').join('')+'</div><div class="card-bottom"><b class="price">'+money(x.price,x.currency)+'</b><a class="details" href="'+href+'">Voir plus <span aria-hidden="true">↗</span></a></div></div></article>';
}
function renderState(kind,message){
 if(!grid)return;grid.setAttribute('aria-busy',kind==='loading'?'true':'false');
 const icon=kind==='error'?'⚠':'✳';
 grid.innerHTML='<div class="empty-state" data-state="'+kind+'"><span class="empty-icon" aria-hidden="true">'+icon+'</span><strong>'+esc(message)+'</strong>'+(kind==='empty'?'<p>Les annonces vérifiées apparaîtront ici dès leur publication.</p><a href="#contact">Parler à BMM NIGER <span aria-hidden="true">↗</span></a>':'')+(kind==='error'?'<button class="button button-outline" type="button" id="retry">Réessayer</button>':'')+'</div>';
 const retry=$('#retry');if(retry)retry.addEventListener('click',()=>load(currentParams));
}
function render(){
 if(!grid)return;const items=allListings.slice(0,visibleCount);
 if(!items.length){renderState('empty','Aucune annonce pour le moment.');const mw=$('#moreWrap');if(mw)mw.hidden=true;return}
 grid.setAttribute('aria-busy','false');grid.innerHTML=items.map(card).join('');
 const mw=$('#moreWrap');if(mw)mw.hidden=allListings.length<=visibleCount;
 if(typeof window.observeCards==='function')window.observeCards();
}
async function fetchWithTimeout(url,options={},ms=10000){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),ms);
 try{return await fetch(url,Object.assign({},options,{signal:ctrl.signal}))}finally{clearTimeout(timer)}
}
async function load(params={}){
 currentParams=params||{};visibleCount=6;renderState('loading','Chargement des annonces…');
 const filtered={};Object.keys(currentParams).forEach(k=>{const v=currentParams[k];if(v!==''&&v!=null&&v!=='0'&&v!==0)filtered[k]=v});
 const qs=new URLSearchParams(filtered).toString(),url='/api/listings'+(qs?'?'+qs:'');
 try{
  const r=await fetchWithTimeout(url);if(!r.ok)throw new Error('HTTP '+r.status);
  const data=await r.json();allListings=Array.isArray(data)?data:(data.listings||data.data||[]);
  if(typeof window.bmmUpdateListingCount==='function')window.bmmUpdateListingCount(allListings.length);render();
 }catch(e){
  allListings=[];if(typeof window.bmmUpdateListingCount==='function')window.bmmUpdateListingCount(0);
  renderState('error',e&&e.name==='AbortError'?'Le serveur met trop de temps à répondre.':'Le catalogue est momentanément indisponible.');
 }
}
function setActiveFilter(value){
 document.querySelectorAll('[data-filter]').forEach(b=>{const active=b.dataset.filter===value;b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active))});
 const sel=$('#type');if(sel&&sel.value!==value)sel.value=value;
}
async function showDetail(){
 const main=document.querySelector('main'),slug=decodeURIComponent((location.pathname.split('/').pop())||'');
 if(!slug){document.title='Annonce introuvable — BMM NIGER';if(main)main.innerHTML='<section class="detail-page"><a class="back-link" href="/">← Retour aux annonces</a><div class="empty-state"><strong>Annonce introuvable.</strong><p>Le lien est incomplet ou invalide.</p></div></section>';return}
 try{
  const r=await fetchWithTimeout('/api/listings/'+encodeURIComponent(slug));if(!r.ok)throw new Error('not found');
  const x=await r.json();document.title=x.title+' — BMM NIGER';
  const image=x.image_url?'<img src="'+esc(x.image_url)+'" alt="'+esc(x.title)+'" decoding="async">':'<div class="detail-placeholder">BMM NIGER</div>';
  const specs=[x.year?'Année : '+esc(x.year):'',x.mileage?'Kilométrage : '+esc(x.mileage)+' km':'',x.bedrooms?'Chambres : '+esc(x.bedrooms):'',x.area?'Superficie : '+esc(x.area)+' m²':''].filter(Boolean);
  const typeLabel=x.type==='auto'?'AUTOMOBILE':'IMMOBILIER',waText=encodeURIComponent('Bonjour BMM, je souhaite des informations sur : '+x.title);
  if(main)main.innerHTML='<section class="detail-page"><a class="back-link" href="/">← Retour aux annonces</a><div class="detail-layout">'+image+'<div class="detail-copy"><span class="eyebrow dark">'+typeLabel+'</span><p class="detail-location">'+esc(x.city||'Niger')+(x.category?' · '+esc(x.category):'')+'</p><h1>'+esc(x.title)+'</h1><strong class="detail-price">'+money(x.price,x.currency)+'</strong><p class="detail-description">'+esc(x.description||'Contactez BMM NIGER pour obtenir plus d’informations sur cette annonce.')+'</p>'+(specs.length?'<div class="detail-specs">'+specs.map(s=>'<span>'+s+'</span>').join('')+'</div>':'')+'<a class="button button-primary" href="https://wa.me/22780398161?text='+waText+'" target="_blank" rel="noopener">Demander des informations <span aria-hidden="true">↗</span></a></div></div></section>';
 }catch(e){document.title='Annonce introuvable — BMM NIGER';if(main)main.innerHTML='<section class="detail-page"><a class="back-link" href="/">← Retour aux annonces</a><div class="empty-state"><strong>Cette annonce n’est pas disponible.</strong><p>Elle a peut-être été retirée ou son lien a expiré.</p></div></section>'}
}
(function initMotion(){
 const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;let revealObserver=null;
 if(!reduce&&'IntersectionObserver'in window)revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target)}}),{threshold:.12,rootMargin:'0px 0px -35px 0px'});
 window.observeCards=function(){
  document.querySelectorAll('.card:not(.is-visible)').forEach((el,i)=>{el.style.setProperty('--delay',(i%3)*90+'ms');if(reduce||!revealObserver)el.classList.add('is-visible');else revealObserver.observe(el)});
  document.querySelectorAll('.reveal:not(.is-visible)').forEach(el=>{if(reduce||!revealObserver)el.classList.add('is-visible');else revealObserver.observe(el)});
 };
 function animateNumber(el,target){
  if(el.dataset.done==='1')return;el.dataset.done='1';if(reduce){el.textContent=String(target);return}
  const start=performance.now(),duration=1100;function tick(now){const p=Math.min(1,(now-start)/duration);el.textContent=String(Math.round(target*(1-Math.pow(1-p,3))));if(p<1)requestAnimationFrame(tick)}requestAnimationFrame(tick);
 }
 window.bmmUpdateListingCount=function(n){const el=document.querySelector('[data-count="listings"]');if(!el)return;el.dataset.done='0';el.textContent='0';animateNumber(el,Number(n)||0)};
 function startCounters(){document.querySelectorAll('[data-count]').forEach(el=>{if(el.dataset.count==='listings')return;const target=Number(el.dataset.count)||0;if(reduce||!('IntersectionObserver'in window)){animateNumber(el,target);return}const o=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){animateNumber(el,target);o.disconnect()}},{threshold:.5});o.observe(el)})}
 document.addEventListener('DOMContentLoaded',()=>{startCounters();window.observeCards();if(grid&&'MutationObserver'in window){const mo=new MutationObserver(()=>window.observeCards());mo.observe(grid,{childList:true})}});
})();
document.addEventListener('DOMContentLoaded',()=>{
 const form=$('#searchForm');
 if(form)form.addEventListener('submit',e=>{
  e.preventDefault();const p={type:$('#type')?$('#type').value:'',city:$('#city')?$('#city').value.trim():'',q:$('#query')?$('#query').value.trim():'',max:$('#max')?$('#max').value:''};load(p);
  if(p.q)fetchWithTimeout('/api/search-event',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({term:p.q})},5000).catch(()=>{});
  const cat=document.querySelector('.catalogue');if(cat)cat.scrollIntoView({behavior:'smooth'});
 });
 const maxInput=$('#max'),maxPreview=$('#maxPreview');
 if(maxInput&&maxPreview)maxInput.addEventListener('input',()=>{const v=Number(maxInput.value);if(v>0){maxPreview.textContent='≈ '+new Intl.NumberFormat('fr-FR').format(v)+' FCFA';maxPreview.hidden=false}else maxPreview.hidden=true});
 document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{const v=b.dataset.filter||'';setActiveFilter(v);load({type:v})}));
 const sel=$('#type');if(sel)sel.addEventListener('change',()=>setActiveFilter(sel.value));
 document.querySelectorAll('[data-jump]').forEach(a=>a.addEventListener('click',()=>{const t=a.dataset.jump||'';setActiveFilter(t);load({type:t})}));
 const lm=$('#loadMore');if(lm)lm.addEventListener('click',()=>{visibleCount+=6;render()});
 const menuBtn=$('#menu'),nav=$('#nav');
 if(menuBtn&&nav){menuBtn.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuBtn.setAttribute('aria-expanded',String(open))});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');menuBtn.setAttribute('aria-expanded','false');menuBtn.focus()}});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuBtn.setAttribute('aria-expanded','false')}))}
 const yearEl=$('#year');if(yearEl)yearEl.textContent=new Date().getFullYear();
 let session='';try{session=sessionStorage.getItem('bmm-session')||'';if(!session){session='s'+Math.random().toString(36).slice(2);sessionStorage.setItem('bmm-session',session)}}catch(err){session='temporary'}
 fetchWithTimeout('/api/track',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({page:location.pathname,session})},5000).catch(()=>{});
 if(location.pathname.startsWith('/annonce/'))showDetail();else load();
});