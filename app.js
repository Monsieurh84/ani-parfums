(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const D=window.ANI,eur=n=>n.toLocaleString('fr-FR')+' €';
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let bag=store.get('ani-panier',[]);
const toast=t=>{const e=$('.toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),3400)};
/* panier */
const cart=$('.panier');
function draw(){
  $('.nb').textContent=bag.reduce((s,l)=>s+(l.q||1),0)||'';
  $('.ls',cart).innerHTML=bag.length?bag.map((l,i)=>`<div class="lg"><img src="${l.img}" alt=""><div>${l.nom}<small>${l.det}</small><div class="qt"><button data-q="-1" data-i="${i}" aria-label="Un de moins">−</button><span>${l.q||1}</span><button data-q="1" data-i="${i}" aria-label="Un de plus">+</button></div></div><span>${eur(l.prix*(l.q||1))}</span></div>`).join(''):`<div class="vide"><p>Votre panier est vide.</p><a class="lien" href="parfums.html">Voir les parfums</a><a class="lien" href="dealer-de-parfums.html#coffrets">Voir les coffrets</a></div>`;
  $('.pied',cart).hidden=!bag.length;
  $('.tot span:last-child',cart).textContent=eur(bag.reduce((s,l)=>s+l.prix*(l.q||1),0));
  store.set('ani-panier',bag);
}
const add=l=>{const d=bag.find(b=>b.nom===l.nom&&b.det===l.det);d?d.q=(d.q||1)+1:bag.push({...l,q:1});draw();cart.showModal()};
cart.addEventListener('click',e=>{const x=e.target.closest('[data-q]');if(x){const l=bag[x.dataset.i];l.q=(l.q||1)+ +x.dataset.q;if(l.q<1)bag.splice(x.dataset.i,1);draw()}if(e.target===cart)cart.close()});
draw();
addEventListener('pageshow',()=>{bag=store.get('ani-panier',bag);draw()});
/* recherche dans les deux boutiques */
const rech=$('.rech'),norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function cherche(){
  const q=norm($('input',rech).value.trim()),ok=p=>!q||q.split(/\s+/).every(m=>norm([p.m,p.n,p.f,p.t].join(' ')).includes(m));
  const ps=D.p.filter(ok).slice(0,4),cs=D.c.filter(c=>!q||norm(c.n+' coffret').includes(q)||c.l.some(s=>ps.some(p=>p.s===s))).slice(0,4);
  const li=(u,i,a,b,x)=>`<li><a href="${u}"><img src="${i}" alt=""><span><b>${a}</b><span>${b}</span></span><span>${x}</span></a></li>`;
  $('.res',rech).innerHTML=`<div><h3>En flacon d’origine, chez Ani Parfums</h3><ul class="liste5">${ps.map(p=>li('parfum-'+p.s+'.html','assets/p-'+p.s+'.webp',p.n,p.m,eur(p.x))).join('')||'<li>Aucun flacon ne correspond. Essayez une maison ou une note, comme « ambre ».</li>'}</ul></div><div><h3>En 10 ml, chez Dealer de Parfums</h3><ul class="liste5">${cs.map(c=>li('coffret-'+c.s+'.html','assets/c-'+c.s+'.webp','Coffret '+c.n,'5 × 10 ml',eur(D.prix))).join('')||'<li>Aucun coffret ne correspond.</li>'}</ul></div>`;
}
$('input',rech).addEventListener('input',cherche);
rech.addEventListener('click',e=>{if(e.target===rech)rech.close()});
document.addEventListener('click',e=>{
  const o=e.target.closest('[data-ouvre]');if(o){const d=$('.'+o.dataset.ouvre);if(o.dataset.ouvre==='rech')cherche();$$('dialog[open]').forEach(x=>x.close());d.showModal()}
  const f=e.target.closest('[data-ferme]');if(f)f.closest('dialog').close();
  const a=e.target.closest('dialog a');if(a)a.closest('dialog').close();
  if(e.target.closest('[data-payer]')){cart.close();toast('Maquette : le paiement sécurisé Shopify s’ouvrira ici.')}
});
/* ouverture : caméra pilotée par le défilement */
const banniere=$('.film video');
if(banniere){
  const mq=matchMedia('(max-aspect-ratio:4/5)'),bt=$('.pause'),src=()=>{const b='assets/film'+(mq.matches?'-mobile':'');banniere.poster=b+'.webp';banniere.src=b+'.mp4';if(!matchMedia('(prefers-reduced-motion:reduce)').matches)banniere.play().catch(()=>{});else{banniere.autoplay=false;banniere.pause()}};
  const etat=()=>{const p=banniere.paused;bt.classList.toggle('lire',p);bt.setAttribute('aria-label',p?'Lire la vidéo':'Mettre la vidéo en pause')};
  let stop=false;bt.onclick=()=>{stop=!banniere.paused;stop?banniere.pause():banniere.play()};
  banniere.onplay=banniere.onpause=etat;mq.onchange=src;src();etat();
  new IntersectionObserver(([e])=>{if(!e.isIntersecting)banniere.pause();else if(!stop&&banniere.autoplay)banniere.play().catch(()=>{})}).observe(banniere);
}
/* films : un seul par écran, version téléphone à part */
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches,tel=matchMedia('(max-width:860px)');
$$('[data-boucle]').forEach(v=>{const src=()=>{const b=v.dataset.base+(tel.matches?'-mobile':'');v.poster=b+'.webp';v.src=b+'.mp4'};src();tel.onchange===null&&tel.addEventListener('change',src);
  if(!calme)new IntersectionObserver(([e])=>e.isIntersecting?v.play().catch(()=>{}):v.pause(),{rootMargin:'120px'}).observe(v)});
/* le coffret s'ouvre une fois, quand il arrive à l'écran */
$$('[data-une]').forEach(v=>{if(calme){v.poster=v.dataset.fin;v.removeAttribute('src');v.load();return}
  const o=new IntersectionObserver(([e])=>{if(e.isIntersecting){v.play().catch(()=>{});o.disconnect()}},{threshold:.45});o.observe(v)});
/* en-tête discret : il s'efface en descendant, revient en remontant */
let y0=scrollY;addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-y0)<8)return;$('header.top').classList.toggle('cache',y>y0&&y>300);y0=y},{passive:true});
/* la pyramide se remplit une fois, en arrivant dessus */
const py=$('.pyra');if(py&&!matchMedia('(prefers-reduced-motion:reduce)').matches){py.classList.add('attend');const o=new IntersectionObserver(([e])=>{if(e.isIntersecting){py.classList.remove('attend');o.disconnect()}},{threshold:.35});o.observe(py)}
/* filtres */
$$('.filtres button').forEach(b=>b.onclick=()=>{
  const go=()=>{$$('.filtres button').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('[data-f]').forEach(p=>p.hidden=b.value&&!p.dataset.f.includes(b.value))};
  document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches?document.startViewTransition(go):go()});
const style=()=>{const b=$$('.filtres button').find(b=>b.value&&'#'+b.value===location.hash);if(b)b.click()};if($('.filtres')){style();addEventListener('hashchange',style)}
/* fiche parfum */
const fiche=$('[data-parfum]');
if(fiche){
  const p=D.p.find(p=>p.s===fiche.dataset.parfum),btns=$$('[data-achat]');
  const maj=()=>{const d=$('input[name=format]:checked').value==='10';$$('.vis img')[0].classList.toggle('off',d);$$('.vis img')[1].classList.toggle('off',!d);
    btns[0].hidden=d;$('.dans').hidden=!d;btns[0].textContent='Ajouter au panier';btns[1].textContent=d?'Voir les coffrets':'Ajouter';$('.collant span').textContent=d?'5 × 10 ml, '+eur(D.prix):p.n+', '+eur(p.x)};
  $$('input[name=format]').forEach(i=>i.onchange=maj);maj();
  btns.forEach(b=>b.onclick=()=>$('input[name=format]:checked').value==='10'?$('.formats').scrollIntoView({behavior:'smooth',block:'start'}):add({nom:p.n,det:p.m+'<br>Flacon d’origine, '+p.ml+' ml',prix:p.x,img:'assets/p-'+p.s+'.webp'}));
}
$$('[data-coffret]').forEach(z=>{const c=D.c.find(c=>c.s===z.dataset.coffret),un=z.matches('.cof');$$('[data-achat]',un?z:document).forEach(b=>b.onclick=()=>add({nom:'Coffret '+c.n,det:c.l.map(s=>D.p.find(p=>p.s===s).n).join('<br>'),prix:D.prix,img:'assets/c-'+c.s+'.webp'}))});
if($('.collant')){const cible=$('.formats')||$('[data-achat]'),f=()=>$('.collant').classList.toggle('on',cible.getBoundingClientRect().bottom<0);addEventListener('scroll',f,{passive:true});f()}
const f=$('.contact');if(f)f.onsubmit=e=>{e.preventDefault();toast(location.pathname.includes('retractation')?'Maquette : la demande et son accusé de réception partiront d’ici.':'Maquette : ce message arrivera dans votre boîte mail.')};
})();
