const $=s=>document.querySelector(s),grid=$('#grid');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=(n,c='FCFA')=>n!==null&&n!==''&&Number(n)>0?new Intl.NumberFormat('fr-FR').format(Number(n))+' '+esc(c):'Prix sur demande';
let allListings=[],visibleCount=6,currentParams={};
function card(x){const image=x.image_url?'<img loading="lazy" src="'+esc(x.image_url)+'" alt="'+esc(x.title)+'">':'<div class="photo-fallback"><span>PHOTO À VENIR</span></div>';
const specs=[x.year?'Année '+esc(x.year):'',x.mileage?new Intl.NumberFormat('fr-FR').format(x.mileage)+' km':'',x.bedrooms?esc(x.bedrooms)+' chambres':'',x.area?esc(x.area)+' m²':''].filter(Boolean).slice(0,3);
return '<article class="card"><a class="card-photo" href="/annonce/'+encodeURIComponent(x.slug)+'">'+image+'<span class="tag '+(x.type==='auto'?'tag-auto':'tag-immo')+'">'+(x.type==='auto'?'AUTOMOBILE':'IMMOBILIER')+'</span></a><div class="card-body"><span class="city">'+esc(x.city||'Niger')+(x.category?' · '+esc(x.category):'')+'</span><h3><a href="/annonce/'+encodeURIComponent(x.slug)+'">'+esc(x.title)+'</a></h3><div class="meta">'+specs.map(s=>'<span>'+s+'</span>').join('')+'</div><div class="card-bottom"><b class="price">'+money(x.price,x.currency)+'</b><a class="details" href="/annonce/'+encodeURIComponent(x.slug)+'">Voir plus <span>↗</span></a></div></div></article>'}
function render(){const items=allListings.slice(0,visibleCount);grid.innerHTML=items.length?items.map(card).join(''):'<div class="empty-state"><span class="empty-icon">✳</span><strong>Aucune annonce pour le moment.</strong><p>Les annonces vérifiées apparaîtront ici dès leur publication.</p><a href="#contact">Parler à BMM NIGER ↗</a></div>';$('#moreWrap').hidden=allListings.length<=visibleCount;}
async function load(params={}){currentParams=params;visibleCount=6;grid.innerHTML='<div class="empty-state">Chargement des annonces…</div>';$('#moreWrap').hidden=true;const q=new URLSearchParams(Object.fromEntries(Object.entries(params).filter(([,v])=>v!==''&&v!=null)));try{const r=await fetch('/api/listings?'+q);if(!r.ok)throw Error('API');const data=await r.json();allListings=Array.isArray(data)?data:[];if(window.bmmUpdateListingCount)window.bmmUpdateListingCount(allListings.length);render();}catch{allListings=[];if(window.bmmUpdateListingCount)window.bmmUpdateListingCount(0);grid.innerHTML='<div class="empty-state"><strong>Le catalogue est momentanément indisponible.</strong><p>Contactez directement BMM NIGER pour votre recherche.</p></div>';}}
$('#searchForm').addEventListener('submit',e=>{e.preventDefault();const p={type:$('#type').value,city:$('#city').value.trim(),q:$('#query').value.trim(),max:$('#max').value};load(p);if(p.q)fetch('/api/search-event',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({term:p.q})}).catch(()=>{});document.querySelector('.catalogue').scrollIntoView({behavior:'smooth'});});
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(x=>x.classList.remove('active'));b.classList.add('active');$('#type').value=b.dataset.filter;load({type:b.dataset.filter});}));
document.querySelectorAll('[data-jump]').forEach(a=>a.addEventListener('click',()=>{const t=a.dataset.jump;$('#type').value=t;document.querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('active',x.dataset.filter===t));load({type:t});}));
$('#loadMore').addEventListener('click',()=>{visibleCount+=6;render();});
$('#menu').addEventListener('click',()=>{const open=$('#nav').classList.toggle('open');$('#menu').setAttribute('aria-expanded',String(open));});
document.querySelectorAll('#nav a').forEach(a=>a.addEventListener('click',()=>{$('#nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false');}));
$('#year').textContent=new Date().getFullYear();
let session='';try{session=sessionStorage.getItem('bmm-session')||'';if(!session){session='s'+Math.random().toString(36).slice(2);sessionStorage.setItem('bmm-session',session);}}catch{session='temporary';}
fetch('/api/track',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({page:location.pathname,session})}).catch(()=>{});
async function showDetail(){const slug=decodeURIComponent(location.pathname.split('/').pop());try{const r=await fetch('/api/listings/'+encodeURIComponent(slug));if(!r.ok)throw Error('not found');const x=await r.json();document.title=x.title+' — BMM NIGER';const main=document.querySelector('main');const image=x.image_url?'<img src="'+esc(x.image_url)+'" alt="'+esc(x.title)+'">':'<div class="detail-placeholder">BMM NIGER</div>';const specs=[x.year?'Année : '+esc(x.year):'',x.mileage?'Kilométrage : '+esc(x.mileage)+' km':'',x.bedrooms?'Chambres : '+esc(x.bedrooms):'',x.area?'Superficie : '+esc(x.area)+' m²':''].filter(Boolean);
main.innerHTML='<section class="detail-page"><a class="back-link" href="/">← Retour aux annonces</a><div class="detail-layout">'+image+'<div class="detail-copy"><span class="eyebrow dark">'+(x.type==='auto'?'AUTOMOBILE':'IMMOBILIER')+'</span><p class="detail-location">'+esc(x.city||'Niger')+(x.category?' · '+esc(x.category):'')+'</p><h1>'+esc(x.title)+'</h1><strong class="detail-price">'+money(x.price,x.currency)+'</strong><p class="detail-description">'+esc(x.description||'Contactez BMM NIGER pour obtenir plus d’informations sur cette annonce.')+'</p>'+(specs.length?'<div class="detail-specs">'+specs.map(s=>'<span>'+s+'</span>').join('')+'</div>':'')+'<a class="button button-primary" href="https://wa.me/22780398161?text='+encodeURIComponent('Bonjour BMM, je souhaite des informations sur : '+x.title)+'" target="_blank" rel="noopener">Demander des informations ↗</a></div></div></section>';}catch{document.querySelector('main').innerHTML='<section class="detail-page"><a class="back-link" href="/">← Retour aux annonces</a><div class="empty-state"><strong>Cette annonce n’est pas disponible.</strong><p>Elle a peut-être été retirée ou son lien a expiré.</p></div></section>';}}
if(location.pathname.startsWith('/annonce/'))showDetail();else load();
/* Motion reveal + live counters */
(function(){
 const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const revealTargets=()=>document.querySelectorAll('.reveal:not(.is-visible),.card:not(.is-visible)');
 const revealObserver=reduce?null:new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target);}
 }),{threshold:.12,rootMargin:'0px 0px -35px 0px'});
 function observeReveals(){revealTargets().forEach((el,i)=>{if(el.classList.contains('card'))el.style.setProperty('--delay',(i%3)*90+'ms');if(reduce)el.classList.add('is-visible');else revealObserver.observe(el);});}
 function animateNumber(el,target){
   if(el.dataset.done==='1')return;el.dataset.done='1';
   if(reduce){el.textContent=String(target);return;}
   const start=performance.now(),duration=1100;
   function tick(now){const p=Math.min(1,(now-start)/duration);el.textContent=String(Math.round(target*(1-Math.pow(1-p,3))));if(p<1)requestAnimationFrame(tick);}
   requestAnimationFrame(tick);
 }
 function showCounters(){
   document.querySelectorAll('[data-count]').forEach(el=>{
     if(el.dataset.count==='listings')return;
     const target=Number(el.dataset.count)||0;
     if(reduce)animateNumber(el,target);
     else{const o=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){animateNumber(el,target);o.disconnect();}},{threshold:.5});o.observe(el);}
   });
 }
 window.bmmUpdateListingCount=function(n){
   const el=document.querySelector('[data-count="listings"]');
   if(el){el.dataset.done='0';el.textContent='0';animateNumber(el,Number(n)||0);}
 };
 observeReveals();showCounters();
 const mo=new MutationObserver(()=>observeReveals());
 if(grid)mo.observe(grid,{childList:true});
})();
