const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let key='miam-v1'
let state=JSON.parse(localStorage.getItem(key))||{extra:[],stock:{},plan:[],checked:{},fav:[],n:2}
const builtIn=[...catalogue,...classiques.map(r=>withGuide(validate(r))),...monde]
const dishKey=s=>folded(s).replace(/[^\p{L}\p{N}]+/gu,' ').trim()
// Une fiche déjà importée reste prioritaire, sans réécrire les données du foyer.
function library(extra){
 const ids=new Set(extra.map(r=>r.id)),names=new Set(extra.map(r=>dishKey(r.nom)))
 return builtIn.filter(r=>!ids.has(r.id)&&!names.has(dishKey(r.nom))).concat(extra.map(withGuide))
}
let previousExtra,visibleRecipes
function recipes(){
 if(previousExtra!==state.extra){
  visibleRecipes=library(state.extra)
  previousExtra=state.extra
 }
 return visibleRecipes.slice()
}
const dinner=r=>r.id!=='houmous'&&(!r.typePlat||r.typePlat==='Plat')
const get=id=>recipes().find(r=>r.id===id)
const units=()=>new Map(recipes().flatMap(r=>r.ingredients.map(i=>[i.nom,i.unite])))
const stock=n=>Object.hasOwn(state.stock,n)?state.stock[n]:0
const qty=(q,u)=>Number(q.toFixed(3)).toLocaleString('fr-FR')+' '+u+(u==='pièce'&&q>1?'s':'')
const days='Lundi Mardi Mercredi Jeudi Vendredi Samedi Dimanche'.split(' ')
const tabs=['Recettes','Planning','Courses','Placards','Apprendre']
let tab=0,search='',filter='',timer
function toast(msg){
 clearTimeout(timer)
 $('[role=status]').textContent=msg
 timer=setTimeout(()=>$('[role=status]').textContent='',4500)
}
function persist(){
 localStorage.setItem(key,JSON.stringify(state))
 window.miamChanged?.()
}
function save(msg){
 try{persist()}
 catch{msg='Stockage saturé. Modifications non enregistrées.'}
 modal.close()
 render()
 if(msg)toast(msg)
}
function needs(plan,subtract=true){
 const totals=new Map()
 for(const {id,n} of plan){
  const r=get(id)
  for(const i of r.ingredients)totals.set(i.nom,(totals.get(i.nom)||0)+i.quantite*n/r.portions)
 }
 return [...totals].map(([name,q])=>[name,q-(subtract?stock(name):0)]).filter(([,q])=>q>1e-8)
}
// Les anciennes versions mémorisaient uniquement le besoin coché.
function purchase(name,need){
 const entry=state.checked[name]
 if(entry===need)return need
 return entry?.need===need?entry.amount:undefined
}
const basket=()=>needs(state.plan.filter(p=>!p.done))
 .map(([n,q])=>[n,q-(Object.hasOwn(state.paid||{},n)?state.paid[n]:0)]).filter(([,q])=>q>1e-8)
const btn=(label,action,style='')=>`<button class="${style}" data-action="${action}">${label}</button>`
const options=(a,v)=>a.map((s,i)=>`<option value="${i}" ${i==v?'selected':''}>${esc(s)}</option>`).join('')
const portions=n=>`<label>Portions <input id="n" type="number" min="1" max="30" value="${n}"></label>`
// Deux planches de quatre colonnes sur cinq rangées, dans cet ordre fixe.
const photos = new Map([
  "curry",
  "pasta",
  "tofu",
  "soupe",
  "chili",
  "salade",
  "poelee",
  "houmous",
  "parmentier-de-lentilles-aux-champignons",
  "galettes-de-sarrasin-a-la-fondue-de-poireaux",
  "penne-cremeuses-au-citron-et-aux-haricots-blancs",
  "dahl-de-lentilles-corail-et-patate-douce",
  "nouilles-satay-au-tofu-et-au-brocoli",
  "tacos-de-haricots-rouges-au-mais-grille",
  "couscous-express-aux-pois-chiches-et-raisins",
  "risotto-aux-champignons-et-petits-pois",
  "burgers-de-haricots-rouges-et-carottes-croquantes",
  "gratin-de-chou-fleur-a-la-moutarde",
  "blanquette-de-tofu-aux-legumes-fondants",
  "patates-douces-farcies-au-tahini",
  "penne-au-pesto-de-brocoli-et-noix",
  "chakchouka-vegetale-au-tofu-emiette",
  "riz-au-tofu-laque-a-lorange",
  "minestrone-aux-haricots-blancs",
  "gnocchis-croustillants-aux-champignons-et-epinards",
  "boulgour-au-potimarron-roti-et-aux-lentilles",
  "croques-aux-poireaux-et-a-la-creme-de-haricots",
  "curry-thai-doux-de-legumes-et-tofu",
  "poelee-de-pommes-de-terre-au-tofu-fume",
  "bols-de-quinoa-a-la-betterave-et-aux-noix",
  "pitas-aux-pois-chiches-facon-gyros",
  "lasagnes-aux-epinards-et-au-tofu",
  "mafe-de-patates-douces-aux-haricots-rouges",
  "galettes-de-lentilles-au-cumin-et-sauce-citron",
  "orzo-aux-tomates-et-aux-haricots-blancs",
  "nouilles-au-chou-et-au-gingembre",
  "polenta-cremeuse-et-ragout-de-champignons",
  "poivrons-farcis-au-quinoa-et-aux-haricots-rouges"
].map((id,i)=>[id,i]))
function photo(r){
 if(Number.isInteger(r.illustration)){
  const i=r.illustration,x=(i%4)*100/3,y=Math.floor(i%16/4)*100/3
  return `<span aria-hidden="true" class="photo"><span style="background-image:url(images/world-${Math.floor(i/16)}.webp);background-size:400% 400%;background-position:${x}% ${y}%"></span></span>`
 }
 const i=photos.get(r.id) ?? 38
 const sheet=1+Math.floor(i/20)
 const x=(i%4)*100/3, y=Math.floor((i%20)/4)*25
 return `<span aria-hidden="true" class="photo"><span style="background-image:url(images/plats-${sheet}.webp);background-position:${x}% ${y}%"></span></span>`
}
const icons=[
 'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 15h2m4 0h2',
 'M2 4h3l3 12h11l3-9H6M10 20h.1m7.9 0h.1',
 'M4 3h16v18H4zM4 11h16M8 7v1m0 7v2',
 'M12 21V10M12 14C4 14 3 10 3 6C9 6 12 9 12 14M12 11C12 5 16 3 21 3C21 9 18 11 12 11M6 21H18'
]
function navigation(){
 return tabs.map((s,i)=>`<button data-action="tab:${i}" ${tab===i?'class="active" aria-current="page"':''}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[i]}"/></svg>${s}</button>`).join('')
}
const aisles=['Fruits et légumes','Frais et surgelés','Boulangerie','Conserves et bocaux','Épicerie','Épices et sauces']
function aisle(name){
 const tests=[
  /^(carottes|oignon|épina|poireau|champignon|pomme de terre|pommes de terre|citron|brocoli|poivron|avocat|chou|concombre|gingembre|potimarron|patate douce|gousse|betterave)/,
  /tofu|surgelé|gnocchi|yaourt|crème de soja/,
  /pain|tortilla|galette/,
  /cuits?$|cuites$|tomates concassées|maïs en grains|lait de coco/,
  /curry|sauce|moutarde|vinaigre|huile|cumin|paprika|ras el|herbes|bouillon|tahini/
 ]
 const i=tests.findIndex(re=>re.test(name))
 return i===4?5:i<0?4:i
}
let currentDish,lock
function releaseScreen(){
 lock?.release().catch(()=>{})
 lock=null
}
async function keepScreen(){
 if(!window.isSecureContext||!navigator.wakeLock||lock)return
 try{
  const request=await navigator.wakeLock.request('screen')
  if(!modal.open||!$('#stepper')){await request.release();return}
  lock=request
  request.onrelease=()=>{if(lock===request)lock=null}
 }catch{/* Le téléphone peut refuser le maintien de l’écran. */}
}
function tip(r,index){
 const advice=r.guide?.conseils?.[index]
 return advice?`<details class="tip"><summary>Le bon geste</summary><div>${esc(advice)}</div></details>`:''
}
function introduction(r){
 if(!r.guide)return ''
 const {niveau,inspiration,description,objectif}=r.guide
 return `<div class="guide">${[niveau,inspiration,r.typePlat].filter(Boolean).map(tag=>'<span class="tag">'+esc(tag)+'</span>').join('')}
 ${description?'<p>'+esc(description)+'</p>':''}
 ${objectif?'<b>'+esc(objectif)+'</b>':''}</div>`
}
const wideKitchen=window.matchMedia?.('(min-width: 720px) and (min-height: 540px)')
wideKitchen?.addEventListener('change',()=>{
 const list=$('#cook-list')
 if(list)list.open=wideKitchen.matches
})
function kitchen(index){
 const offset=$('#cook-scroll')?.scrollTop||0
 const {r,n,k}=currentDish
 const total=r.etapes.length
 const last=index===total-1
 show(r.nom,`<div id="stepper"><div class="cook-step">
  <small>Étape ${index+1} sur ${total} · ${n} pers.</small>
  <progress max="${total}" value="${index+1}"></progress>
  <p>${esc(r.etapes[index])}</p>${tip(r,index)}
  <div class="line">${index?btn('Précédente','step:'+(index-1)):''}${last?btn('Terminer','finish','primary'):btn('Suivante →','step:'+(index+1),'primary')}</div>
  ${dishComments(r).length?'<details class="kitchen-comments"><summary>Commentaires du foyer ('+dishComments(r).length+')</summary>'+commentList(r,false)+'</details>':''}
  </div>
  <details id="cook-list" ${wideKitchen?.matches?'open':''}><summary>Voir les ingrédients</summary><div id="cook-scroll"><h3>Ingrédients</h3>${ingredientList(r,n)}</div></details>
  </div>`,'← Retour à la fiche','overview')
 if(offset&&wideKitchen?.matches)$('#cook-scroll').scrollTop=offset
 keepScreen()
}
function foodThumb(name){
 return foodImage(name,true)||'<span class="food-initial" aria-hidden="true">'+esc(Array.from(name)[0].toUpperCase())+'</span>'
}
function ingredientList(r,n){
 return r.ingredients.map(({nom,quantite,unite},j)=>{
  const linked=foodNotes.has(nom)||ciqual.has(nom)
  const title=foodThumb(nom)+'<span class="ingredient-name">'+esc(nom)+'</span>'
  const box=`<input type="checkbox" aria-label="Cocher ${esc(nom)}" data-ingredient="${j}" ${currentDish.checked.has(j)?'checked':''}>`
  const amount='<b>'+qty(quantite*n/r.portions,unite)+'</b>'
  if(!linked)return '<label class="ingredient">'+box+title+amount+'</label>'
  return `<div class="ingredient"><label class="ingredient-check">${box}</label><button class="ingredient-info" data-action="food:${j}" aria-label="Fiche de l’école végétale · ${esc(nom)}" aria-haspopup="dialog">${title}</button>${amount}</div>`
 }).join('')
}
function showIngredient(index){
 const name=currentDish.r.ingredients[index].nom
 const sheet=document.createElement('dialog')
 sheet.className='ingredient-sheet'
 sheet.setAttribute('aria-labelledby','food-heading')
 const back=$('#stepper')?'Retour à l’étape':'Retour à la recette'
 sheet.innerHTML=`<div class="dialog-nav"><button autofocus>← ${back}</button></div><small>École végétale · Aliments</small><h2 id="food-heading">${esc(name)}</h2>${foodBody(name)}`
 sheet.querySelector('button').onclick=()=>sheet.close()
 sheet.onclose=()=>sheet.remove()
 document.body.append(sheet)
 sheet.showModal()
}
modal.onchange=e=>{
 const j=e.target.dataset.ingredient
 if(j!==undefined)currentDish.checked[e.target.checked?'add':'delete'](+j)
}

const suggested=(need,unit)=>unit==='pièce'?Math.ceil(+need.toFixed(8)):need
const folded=value=>value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’]/g,' ')
let pantryQuery=''
function visibleProduct(name){
 return (!state.onlyStock||stock(name)>0)&&folded(name).includes(folded(pantryQuery))
}
function pantry(u){
 const list=[...u].filter(([name])=>visibleProduct(name)).sort(([a],[b])=>a.localeCompare(b,'fr'))
 $('#inventory').innerHTML=list.map(([name,unit])=>`
  <label class="item product">${foodThumb(name)}<span>${esc(name)}</span>
   <input type="number" inputmode="decimal" min="0" step="any" value="${+stock(name).toFixed(6)}" data-name="${esc(name)}">
   <small>${unit}</small></label>`).join('')||
  (state.onlyStock?'Aucun résultat en stock. Décoche « En stock uniquement » pour ajouter un produit.':'Aucun ingrédient trouvé.')
 main.querySelectorAll('[data-name]').forEach(el=>el.onchange=()=>{
  if(!el.checkValidity()){el.value=stock(el.dataset.name);return}
  state.stock={...state.stock,[el.dataset.name]:+el.value}
  persist()
  if(state.onlyStock&&!+el.value)pantry(u)
 })
}
function mealRow(p,k){
 const name=esc(get(p.id).nom)
 return `<div class="item meal">
  <button class="meal-title" data-action="meal:${k}"><small>${k%2?'Soir':'Midi'} · ${p.n} pers.${p.done?' · ✓ Cuisiné':''}</small><span>${name} ›</span></button>
  <button class="more" data-action="more:${k}" aria-label="Options pour ${name}">•••</button></div>`
}
const collections=[
 ['Tout',()=>true],
 ['Saveurs d’Asie',r=>['curry','tofu','poelee','dahl-de-lentilles-corail-et-patate-douce','nouilles-satay-au-tofu-et-au-brocoli','riz-au-tofu-laque-a-lorange','curry-thai-doux-de-legumes-et-tofu','nouilles-au-chou-et-au-gingembre'].includes(r.id)||/asie|japon|corée|inde$|thaïlande|chine|vietnam/.test((r.guide?.inspiration||'').toLowerCase())],
 ['Repas de fête',r=>r.collection==='Fêtes'],
 ['Desserts',r=>r.typePlat==='Dessert'],
 ['Plats',dinner],
 ['Entrées et accompagnements',r=>r.typePlat==='Entrée ou accompagnement'||r.id==='houmous'],
 ['Autour du tofu',r=>r.ingredients.some(i=>i.nom.includes('tofu'))],
 ['Classiques français',r=>r.collection==='France'||/^(parmentier-|blanquette-|galettes-de-sarrasin-|gratin-|croques-|poelee-de-pommes-)/.test(r.id)],
 ['À l’italienne',r=>r.id==='pasta'||/^(penne-|risotto-|minestrone-|gnocchis-|lasagnes-|orzo-|polenta-)/.test(r.id)],
 ...['Japon','Corée','Thaïlande','Inde','Chine','Liban et Moyen-Orient','Mexique','Afrique','Spécial tofu'].map(label=>[label,r=>r.collection===label]),
 ['À manger avec les doigts',r=>/^(burgers-|tacos-|croques-|pitas-)/.test(r.id)]
]
// France métropolitaine, mois indicatifs d'après Manger Bouger.
// Les aliments de conservation et les produits sans calendrier renseigné ne restreignent pas le choix.
const freshMonths=new Map([
 ['aubergine',[6,7,8,9]],['betterave cuite',[10,11,12,1,2,3,4]],
 ['brocoli',[9,10,11]],['cerises dénoyautées',[6,7]],
 ['chou blanc',[10,11,12,1,2,3]],['chou-fleur',[9,10,11,12,1,2,3]],
 ['concombre',[5,6,7,8,9,10]],['courge butternut',[9,10,11,12,1]],
 ['courgette',[5,6,7,8,9,10]],['épinards',[9,10,11,12,1,2,3,4,5]],
 ['fruits rouges frais',[6,7,8]],['romaine',[4,5,6,7,8,9,10]],
 ['pak choï',[10,11,12]],['poire',[8,9,10,11,12,1,2,3]],
 ['poireaux',[9,10,11,12,1,2,3,4]],['poivron rouge',[6,7,8,9]],
 ['pommes',[8,9,10,11,12,1,2,3,4]],['potimarron',[10,11,12]],
 ['tomates',[6,7,8,9]],['tomates cerises',[6,7,8,9]]
])
const seasonNames=['Printemps','Été','Automne','Hiver']
const seasonMonths=[[3,4,5],[6,7,8],[9,10,11],[12,1,2]]
const monthNames=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre']
const seasonChoices=['Saison','En ce moment',...seasonNames,'Toute l’année','Trier par saison']
let season=0
function seasonInfo(r){
 const fresh=r.ingredients.map(i=>i.nom).filter(name=>freshMonths.has(name))
 const months=monthNames.map((_,i)=>i+1).filter(m=>fresh.every(name=>freshMonths.get(name).includes(m)))
 const scores=seasonMonths.map(group=>group.filter(m=>months.includes(m)).length)
 const best=scores.indexOf(Math.max(...scores))
 const rank=!fresh.length?4:!months.length?5:best
 const label=rank===4?'Toute l’année':rank===5?'Saisons décalées':seasonNames.filter((_,i)=>scores[i]).join(' · ')
 return {fresh,months,scores,rank,label}
}
function isInSeason(info,choice,month=new Date().getMonth()+1){
 if(choice===1)return info.fresh.length>0&&info.months.includes(month)
 if(choice===6)return !info.fresh.length
 if(choice>=2&&choice<=5)return info.fresh.length>0&&info.scores[choice-2]>0
 return true
}
function seasonalRecipes(all){
 if(!season)return all
 const items=all.map(r=>({r,info:seasonInfo(r)})).filter(({info})=>isInSeason(info,season))
 if(season===7)items.sort((a,b)=>a.info.rank-b.info.rank)
 if(season>=2&&season<=5)items.sort((a,b)=>b.info.scores[season-2]-a.info.scores[season-2])
 return items.map(x=>x.r)
}
function seasonalCaption(r){
 if(!season)return ''
 const {fresh,rank,label}=seasonInfo(r)
 if(season===6)return ''
 const caption=season===7?(seasonNames[rank]||label):fresh.join(' · ')
 return '<small class="season-tag">'+esc(caption)+'</small>'
}
function seasonDetails(r){
 const {fresh,months,label}=seasonInfo(r)
 return `<details class="season-details"><summary>${label}</summary>
 <p>${fresh.length?esc(fresh.join(', '))+' · '+(months.length?months.map(m=>monthNames[m-1]).join(', '):'aucun mois commun'):'Aucun produit frais du calendrier ne limite cette recette.'}</p>
 <small>Repères indicatifs en France métropolitaine, selon les fruits et légumes suivis. Les conserves, surgelés et ingrédients non répertoriés ne limitent pas les mois. <a target="_blank" rel="noopener noreferrer" href="https://www.mangerbouger.fr/manger-mieux/bien-manger-sans-se-ruiner/calendrier-de-saison">Calendrier Manger Bouger</a></small></details>`
}
let collection=0,maxMinutes=0,onlyFav=false,guided=false
function resetExplore(){
 search='';filter='';season=0;collection=0;maxMinutes=0;onlyFav=false;guided=false
}
function exploreBar(){
 const all=recipes()
 return `<div class="collections" role="group" aria-label="Collections">${collections.map(([label,test],i)=>{
  const cover=all.find(test)
  if(!cover)return ''
  return `<button data-action="collection:${i}" aria-pressed="${i===collection}">${i?photo(cover):''}${label}</button>`
 }).join('')}</div>
 <div class="line filters">
  <input id="search" type="search" placeholder="Recette ou ingrédient…" value="${esc(search)}">
  <select id="season" aria-label="Filtrer ou trier par saison">${options(seasonChoices,season)}</select>
  ${btn('Filtres','filters','filter-toggle')}
  ${btn('Foyer · '+state.n+' pers.','family','family')}
 </div><div class="line results"><small id="result-count" aria-live="polite"></small><button class="bare" id="reset-search" data-action="reset-search">Tout effacer</button></div>`
}
function showFilters(){
 show('Filtrer les recettes',`<div class="space">
 <label>Durée totale<select id="duration">${[0,15,20,30,45,60].map(t=>`<option value="${t}" ${maxMinutes===t?'selected':''}>${t?t+' min maximum':'Toutes les durées'}</option>`).join('')}</select></label>
 <label>Courses<select id="stock-limit">${options(['Sans limite','Avec mes stocks','2 achats maximum'],filter||0)}</select></label>
 <label class="tick"><input id="favourite" type="checkbox" ${onlyFav?'checked':''}> Mes favoris</label>
 <label class="tick"><input id="guided" type="checkbox" ${guided?'checked':''}> Pas à pas</label>
 ${btn('Afficher les recettes','apply-filters','primary')}${btn('Tout effacer','reset-search','bare')}</div>`)
}
function matchRecipe(r,missing,fav){
 if(!collections[collection][1](r)||maxMinutes&&r.minutes>maxMinutes)return false
 if(onlyFav&&!fav||guided&&!r.guide?.objectif)return false
 if(filter===1&&missing||filter===2&&missing>2)return false
 const text=folded([r.nom,r.collection,r.typePlat,r.guide?.inspiration,r.guide?.objectif,...r.ingredients.map(i=>i.nom)].join(' '))
 return folded(search).split(/\s+/).every(word=>text.includes(word))
}
function cards(favorites=false){
 let count=0
 const list=(favorites?state.fav.slice().reverse().map(get).filter(Boolean):seasonalRecipes(recipes())).map((r,i)=>{
  const missing=needs([{id:r.id,n:state.n}]).length,fav=state.fav.includes(r.id)
  if(!favorites&&!matchRecipe(r,missing,fav))return ''
  count++
  return `<article><button class="art" style="background:${['#e7daba','#f7c9b3','#cbdcc7','#f4dbb1'][i%4]}" data-action="view:${r.id}" aria-label="Voir ${esc(r.nom)}">${photo(r)}${r.guide?.objectif?'<span class="lesson">Pas à pas</span>':''}</button><section><div class="line"><small>${r.minutes} min · ${state.n} pers.</small><button class="bare" aria-label="Favori · ${esc(r.nom)}" aria-pressed="${fav}" data-action="fav:${r.id}">${fav?'♥':'♡'}<span> Favori</span></button></div><h3><button class="dish-name" data-action="view:${r.id}">${esc(r.nom)}</button></h3><div><span class="tag">${missing?missing+' à acheter':'En stock'}</span>${favorites?'':seasonalCaption(r)}</div><div class="line">${btn('Voir la recette','view:'+r.id)}${btn('＋ Planifier','add:'+r.id,'primary')}</div></section></article>`
 }).join('')
 if(favorites){
  $('#fav-count').textContent=count?count+' recette'+(count>1?'s · Les derniers ajouts en premier':''):''
  $('.grid').innerHTML=list||'<div class="panel fav-empty"><h2>Pas encore de favoris</h2><p>Touche le cœur ♡ sur une recette pour la retrouver ici.</p>'+btn('Explorer les recettes','tab:0','primary')+'</div>'
  return
 }
 const active=[maxMinutes&&maxMinutes+' min max',filter===1&&'En stock',filter===2&&'2 achats max',onlyFav&&'Favoris',guided&&'Pas à pas'].filter(Boolean)
 $('.filter-toggle').textContent=active.length?'Filtres ('+active.length+')':'Filtres'
 $('#result-count').textContent=[count+' recette'+(count>1?'s':''),collection?collections[collection][0]:'',season===1?'En '+monthNames[new Date().getMonth()]:season===7?'Du printemps à l’hiver':season?seasonChoices[season]:'',...active].filter(Boolean).join(' · ')
 $('#reset-search').hidden=!(collection||season||search||active.length)
 $('.grid').innerHTML=list||'<p>Aucune recette ne correspond. Essaie un autre filtre.</p>'
}
let shopping='list'
const byAisle=([a],[b])=>aisle(a)-aisle(b)||a.localeCompare(b,'fr')
function shoppingText(){
 const u=units()
 let last=-1,text=''
 for(const [name,q] of basket().sort(byAisle)){
  if(purchase(name,q)!==undefined)continue
  if(last!==aisle(name)){
   last=aisle(name)
   text+='\n\n'+aisles[last]
  }
  text+='\n• '+name+' — '+qty(suggested(q,u.get(name)),u.get(name))
 }
 return text?'Miam · À acheter'+text:''
}
async function sendList(copy){
 const text=shoppingText()
 if(!text)return toast('Rien à partager.')
 if(!copy&&navigator.share){
  try{return await navigator.share({text})}
  catch(e){if(e.name==='AbortError')return}
 }
 if(copy){
  try{await navigator.clipboard.writeText(text);return toast('Liste copiée')}
  catch{}
 }
 show('Liste à partager','<p>Copie le texte dans ta messagerie.</p><textarea id="share-text" readonly rows="12">'+esc(text)+'</textarea>')
 $('#share-text').select()
}
function shoppingPage(items,u){
 const cart=items.filter(([n,q])=>purchase(n,q)!==undefined)
 const left=items.length-cart.length,paid=Object.entries(state.paid||{}).sort(byAisle)
 if(!items.length||(!cart.length&&shopping==='review'))shopping='list'
 const store=shopping==='store',review=shopping==='review'
 function rows(selected,compact){
  let last=-1,html=''
  items.forEach(([name,q],i)=>{
   const amount=purchase(name,q),unit=u.get(name),inCart=amount!==undefined
   if(selected!==null&&selected!==inCart)return
   if(last!==aisle(name)){
    last=aisle(name)
    html+='<h3 class="aisle">'+aisles[last]+'</h3>'
   }
   const need=qty(q,unit)
   html+=`<div class="item purchase ${compact?'pick':''}" data-index="${i}">
    <label><input type="checkbox" ${inCart?'checked':''}>${foodThumb(name)}<b>${esc(name)}</b>${compact?'<span>'+qty(amount??suggested(q,unit),unit)+'</span>':''}</label>
    ${compact?'':`<div><small>Quantité nécessaire</small><br><b>${need}</b></div>
    <label><small>Quantité achetée</small><br><input type="number" step="any" min="0" inputmode="decimal" aria-label="Quantité achetée de ${esc(name)} en ${unit}" value="${amount===null?'':amount??suggested(q,unit)}"> ${unit==='pièce'?'pièce(s)':unit}</label>`}
   </div>`
  })
  return html
 }
 const progress=`<div class="trip"><div class="line"><b>${left?left+' à prendre':'Tout est dans le caddie'}</b><span>${cart.length} / ${items.length}</span></div><progress aria-label="Produits dans le caddie" max="${items.length}" value="${cart.length}"></progress></div>`
 const pending=paid.length?`<div class="panel"><details><summary>Achats à ranger (${paid.length})</summary>${paid.map(([name,q])=>`<div class="line item">${esc(name)} <b>${qty(q,u.get(name))}</b></div>`).join('')}</details>${btn('Ranger dans les placards','buy','primary')}</div>`:''
 main.innerHTML=`<h1>${store?'En magasin':review?'À la caisse':'Mes courses'}</h1>
 <div class="row trip-actions">${store||review?btn('← Ma liste','trip:list'):items.length?btn('Mode courses','trip:store','primary'):''}
 ${review?btn('Reprendre les courses','trip:store'):left?btn('Partager','share')+btn('Copier','copy'):''}</div>
 ${!store&&!review?pending:''}
 ${!items.length?'<p>Rien à acheter pour les repas prévus.</p>':store?progress+
 (left?'<div class="panel">'+rows(false,true)+'</div>':'')+
 (cart.length?'<div class="panel"><h2>Dans le caddie ('+cart.length+')</h2>'+rows(true,true)+'</div>':''):
 (review?'<p>Vérifie les quantités achetées. Tu pourras les ranger en rentrant.</p>':'<p>Stocks et achats validés déduits. Partage uniquement ce qu’il reste à prendre.</p>')+
 '<div class="panel">'+rows(review?true:null,false)+'</div>'}
 <div class="row checkout">${review?btn('Valider les achats','pay','primary'):items.length?btn('Vérifier le caddie','trip:review','primary'):btn('Voir le planning','tab:1')}</div>`
 main.querySelectorAll('[data-index]').forEach(row=>{
  const [name,q]=items[row.dataset.index]
  const [box,input]=row.querySelectorAll('input')
  const update=()=>{
   const amount=input?input.valueAsNumber:suggested(q,u.get(name))
   state.checked={...state.checked,[name]:box.checked?{need:q,amount:amount>0?amount:null}:0}
   persist()
  }
  if(input)input.oninput=()=>{box.checked=true;update()}
  box.onchange=()=>{
   if(input&&!box.checked)input.value=suggested(q,u.get(name))
   update()
   if(store||review)render()
  }
 })
}
function render(){
 $('nav').innerHTML=navigation()
 const items=basket().sort(byAisle),u=units()
 const favorites=tab==='favorites'
 $('#favorites').ariaPressed=String(favorites)
 if(favorites){
  main.innerHTML='<div class="eyebrow">Partagés avec le foyer</div><h1>Favoris</h1><p id="fav-count" aria-live="polite"></p><div class="grid"></div>'
  cards(true)
 }else if(tab===0){
  main.innerHTML=`<div class="hero"><div><div class="eyebrow">Mon carnet végétal · ${recipes().length} recettes</div><h1>On mange quoi ?</h1><p>${state.plan.filter(p=>!p.done).length} repas à préparer · ${items.length} produits à acheter</p>${btn('Voir ma semaine →','tab:1','primary')}</div>${photo(catalogue[0])}</div>${exploreBar()}<div class="grid"></div>`
  cards()
  $('#season').onchange=e=>{season=Number(e.target.value);cards()}
  $('#search').oninput=e=>{search=e.target.value;cards()}
  if(collection){const rail=$('.collections'),active=rail.querySelector('[aria-pressed=true]');if(active)rail.scrollLeft=active.offsetLeft-rail.offsetLeft-6}

 }else if(tab===1){
  main.innerHTML=`<div class="line"><h1>Ma semaine</h1>${btn('Foyer · '+state.n+' pers.','family','family')}</div><p>Touche un plat pour voir la recette. Le menu ••• permet de le modifier ou de le marquer comme cuisiné.</p><div class="row">${btn('Compléter les dîners','auto','primary')}${btn('Voir les courses','tab:2')}${btn('Vider le planning','clear')}</div>${nutritionPanel(state.plan.map(p=>get(p.id)).filter(Boolean),true)}`+days.map((day,d)=>`<div class="panel day"><div class="line"><h3>${day}</h3>${btn('＋ Repas','day:'+d)}</div>${[0,1].map(m=>{
   const k=d*2+m,p=state.plan.find(x=>x.k===k)
   return p?mealRow(p,k):''
  }).join('')}</div>`).join('')
 }else if(tab===2){
  shoppingPage(items,u)
 }else if(tab===4){
  school()
 }else{
  main.innerHTML=`<h1>Mes placards</h1>
   <div class="pantry-tools"><input id="pantry-search" type="search" aria-label="Rechercher dans les placards" placeholder="Chercher un ingrédient…" value="${esc(pantryQuery)}">
   <label><input id="stock-filter" type="checkbox" ${state.onlyStock?'checked':''}> En stock uniquement</label></div>
   <div class="panel" id="inventory"></div>`
  $('#pantry-search').oninput=e=>{pantryQuery=e.target.value;pantry(u)}
  $('#stock-filter').onchange=e=>{
   state.onlyStock=e.target.checked
   persist()
   pantry(u)
  }
  pantry(u)
 }
 if(!favorites)window.miamGuide?.(tab)
}

// La fiche du planning occupe une entrée de navigation temporaire.
let mealOpen=false
modal.onclose=()=>{
 releaseScreen()
 if(!mealOpen)return
 mealOpen=false
 if(history.state?.miamMeal!=null)history.back()
}
window.onpopstate=()=>{
 if(mealOpen){
  mealOpen=false
  modal.close()
 }else if(history.state?.miamMeal!=null){
  const k=history.state.miamMeal
  const p=state.plan.find(x=>x.k===k)
  if(p){
   tab=1
   render()
   openRecipe(get(p.id),p.n,k)
  }
 }
}
function show(title,html,back='Fermer',action='close'){
 modal.innerHTML=`<div class="dialog-nav">${btn(back,action)}</div><h2>${esc(title)}</h2>`+html
 modal.showModal()
 modal.scrollTop=0
}
function dishComments(r){
 return (state.comments||[]).filter(c=>c.recipe===r.id)
}
function commentList(r,editable){
 return dishComments(r).map(c=>`<div class="dish-comment">
  <small>${new Date(c.at).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'})} · ${c.n} pers.${c.edited?' · modifié':''}</small>
  <div class="comment-text">${esc(c.text)}</div>
  ${editable?btn('Modifier','edit-comment:'+c.at,'bare')+btn('Supprimer','remove-comment:'+c.at,'bare'):''}
 </div>`).join('')
}
function commentPanel(r,open=false){
 const count=dishComments(r).length
 return `<details id="dish-comments" ${open?'open':''}>
 <summary>Commentaires du foyer${count?' ('+count+')':''}</summary>
 <div class="comment-content">
 <label for="comment-text">À retenir pour la prochaine fois</label>
 <textarea id="comment-text" rows="3" maxlength="1500" placeholder="J’ai remplacé le seitan par du tofu fumé et ajouté 5 min de cuisson."></textarea>
 <small>Visible uniquement dans ton foyer. La recette et les courses restent inchangées.</small>
 <div class="row">${btn('Ajouter un commentaire','save-comment','primary')}<button hidden data-action="cancel-comment">Annuler</button></div>
 <div id="comment-feedback" aria-live="polite"></div>
 ${commentList(r,true)}
 </div></details>`
}
function updateComment(action,at){
 const {r,n}=currentDish
 const area=$('#comment-text'),feedback=$('#comment-feedback')
 const previous=state.comments||[]
 const target=dishComments(r).find(c=>c.at===at)
 const panel=$('#dish-comments')
 if(action==='edit-comment'){
  if(!target)return
  area.value=target.text
  area.dataset.edit=String(at)
  $('[data-action="save-comment"]').textContent='Enregistrer'
  $('[data-action="cancel-comment"]').hidden=false
  feedback.textContent=''
  area.focus()
  return
 }
 let msg=''
 if(action==='remove-comment'){
  if(!target||!confirm('Supprimer ce commentaire pour tout le foyer ?'))return
  state.comments=previous.filter(c=>c!==target)
  msg='Commentaire supprimé.'
 }else if(action==='save-comment'){
  const text=area.value.trim()
  if(!text){feedback.textContent='Écris un commentaire avant de l’ajouter.';area.focus();return}
  if(area.dataset.edit){
   const original=dishComments(r).find(c=>c.at===Number(area.dataset.edit))
   if(!original){feedback.textContent='Ce commentaire a été retiré.';return}
   state.comments=previous.map(c=>c===original?{...c,text,edited:true}:c)
   msg='Commentaire modifié.'
  }else{
   let stamp=Date.now()
   while(previous.some(c=>c.at===stamp))stamp++
   state.comments=[{recipe:r.id,n,text,at:stamp},...previous]
   msg='Commentaire ajouté.'
  }
 }
 if(msg){
  try{persist()}catch{
   state.comments=previous
   feedback.textContent='Enregistrement impossible. Vérifie le stockage de cet appareil.'
   return
  }
 }
 panel.outerHTML=commentPanel(r,true)
 $('#comment-feedback').textContent=msg
 if(action==='remove-comment'&&Number(area.dataset.edit)!==at){
  if(area.dataset.edit)updateComment('edit-comment',Number(area.dataset.edit))
  $('#comment-text').value=area.value
 }
 $('#dish-comments summary').focus({preventScroll:true})
 $('#dish-comments').scrollIntoView({block:'start'})
}
function hasDishHome(){return typeof mountDishes==='function'&&typeof session!=='undefined'&&session?.home}
function openRecipe(r,n,k,checked=new Set(),finished=false){
 releaseScreen()
 currentDish={r,n,k,checked}
 const planned=k!==null
 if(planned){
  mealOpen=true
  if(history.state?.miamMeal!==k){
   try{history.pushState({miamMeal:k},'')}catch{/* Navigation locale restreinte */}
  }
 }
  show(r.nom,`${photo(r)}<p>${r.minutes} min · ${n} portions</p>${introduction(r)}${btn('Mode cuisine →','step:0','primary start')}<div id="dishes"></div>${commentPanel(r,finished&&!hasDishHome())}${seasonDetails(r)}${nutritionPanel([r])}<h3>Ingrédients</h3>${ingredientList(r,n)}<h3>Préparation</h3><ol>${r.etapes.map((s,i)=>'<li>'+esc(s)+tip(r,i)+'</li>').join('')}</ol>${r.guide?.variante?'<aside class="variation"><b>Variante</b><div>'+esc(r.guide.variante)+'</div></aside>':''}${!planned?btn('Planifier ce plat','add:'+r.id,'primary'):btn('← Retour au planning','close','primary')}`,planned?'← Retour au planning':tab===4?(learnPage===1?'← Retour à l’aliment':'← Retour à la leçon'):tab==='favorites'?'← Retour aux favoris':'← Retour aux recettes')
 if(typeof mountDishes==='function')mountDishes(r,finished)
 if(finished)(hasDishHome()?$('#dishes'):$('#dish-comments')).scrollIntoView?.({block:'start'})
}
function familyForm(){
 show('Taille du foyer',`<p>Ce réglage s’applique aux nouvelles recettes planifiées et aux dîners automatiques du foyer. Les repas déjà prévus gardent leurs portions.</p>
 <form><p><label>Personnes <input required type="number" inputmode="numeric" min="1" max="30" value="${state.n}"></label></p>
 <button class="primary">Enregistrer</button></form>`)
 modal.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  state.n=e.target.elements[0].valueAsNumber
  save('Taille du foyer enregistrée')
 }
}
function planForm(id,k=-1,edit=false){
 const old=edit&&state.plan.find(p=>p.k===k)
 const free=Array.from({length:14},(_,i)=>i).filter(i=>!state.plan.some(p=>p.k===i)||old&&i===k)
 if(!free.length)return toast('Semaine complète. Modifie un repas du planning.')
 const all=recipes()
 show('Planifier un repas',`<form><p><select required>${options(all.map(r=>r.nom),all.findIndex(r=>r.id===id))}</select></p><p><select>${options(free.map(i=>days[i>>1]+(i%2?' soir':' midi')),free.indexOf(k))}</select></p><p>${portions(old?old.n:state.n)}</p><button class="primary">Enregistrer</button></form>`)
 modal.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  const [recipe,slot,n]=e.target.elements
  state.plan=state.plan.filter(p=>p!==old)
  state.plan.push({id:all[recipe.value].id,k:free[slot.value],n:+n.value})
  save('Repas enregistré · Courses actualisées')
 }
}
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-action]')?.dataset.action
 if(!action)return
 const [a,v]=action.split(':'),k=Number(v),p=state.plan.find(x=>x.k===k)
 switch(a){
 case 'food':return showIngredient(k)
 case 'learn':learnPage=k;school();return
 case 'tempeh':learnPage=0;schoolQuery='tempeh';expandedLessons.add('tempeh');school();window.scrollTo(0,0);return
 case 'topic':
  schoolTopic=k
  main.querySelectorAll('#school-topics button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.action===action))
  return schoolList()
 case 'school-clear':
  schoolQuery=''
  $('#school-query').value=''
  schoolList()
  $('#school-query').focus()
  return
 case 'collection':
  collection=k
  main.querySelectorAll('.collections button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.action===action))
  cards();return
 case 'filters':return showFilters()
 case 'apply-filters':
  maxMinutes=+$('#duration').value
  filter=+$('#stock-limit').value
  onlyFav=$('#favourite').checked
  guided=$('#guided').checked
  modal.close();cards();return
 case 'reset-search':resetExplore();modal.close();render();return
 case 'family':return familyForm()
 case 'more':return show(get(p.id).nom,`<div class="meal-options">
  ${btn('Voir la recette','meal:'+k)}
  ${p.done?'':btn('J’ai cuisiné','cook:'+k,'primary')+btn('Modifier','edit:'+k)}
  ${btn('Retirer du planning','del:'+k,'bare')}</div>`)
 case 'step':return kitchen(k)
 case 'save-comment':case 'edit-comment':case 'remove-comment':case 'cancel-comment':return updateComment(a,k)
 case 'finish':return openRecipe(currentDish.r,currentDish.n,currentDish.k,currentDish.checked,true)
 case 'overview':return openRecipe(currentDish.r,currentDish.n,currentDish.k,currentDish.checked)
 case 'close':return modal.close()
 case 'favorites':case 'tab':tab=a==='favorites'?'favorites':k;render();window.scrollTo(0,0);return
 case 'fav':state.fav=state.fav.includes(v)?state.fav.filter(id=>id!==v):[...state.fav,v];return save()
 case 'view':case 'meal':{
  const r=get(a==='view'?v:p.id),n=a==='view'?state.n:p.n
  openRecipe(r,n,a==='meal'?k:null)
  return
 }
 case 'add':return planForm(v)
 case 'day':return planForm(null,k*2+1)
 case 'edit':return planForm(p.id,k,true)
 case 'del':if(!confirm('Retirer ce repas du planning ?'))return;state.plan=state.plan.filter(x=>x!==p);return save()
 case 'clear':if(confirm('Vider la semaine sans modifier les stocks ?')){state.plan=[];state.checked={};save()}return
 case 'auto':{
  const dinners=recipes().filter(dinner)
  let pool=dinners.filter(r=>!state.plan.some(p=>p.id===r.id))
  for(let i=1;i<14;i+=2){
   if(state.plan.some(p=>p.k===i))continue
   if(!pool.length)pool=dinners.slice()
   const r=pool.splice(Math.floor(Math.random()*pool.length),1)[0]
   state.plan.push({id:r.id,n:state.n,k:i})
  }
  return save()
 }
 case 'share':return sendList(false)
 case 'copy':return sendList(true)
 case 'trip':
  if(v==='review'&&!basket().some(([n,q])=>purchase(n,q)!==undefined))return toast('Coche au moins un produit.')
  shopping=v
  render()
  window.scrollTo(0,0)
  return
 case 'buy':{
  const paid=Object.entries(state.paid||{})
  if(!paid.length)return
  for(const [name,q] of paid)state.stock={...state.stock,[name]:stock(name)+q}
  state.paid={}
  return save('Achats ajoutés aux placards')
 }
 case 'pay':{
  const bought=basket().map(([name,q])=>[name,purchase(name,q)]).filter(([,amount])=>amount!==undefined)
  const invalid=bought.find(([,amount])=>!Number.isFinite(amount)||amount<=0)
  if(invalid)return toast('Saisis une quantité positive pour '+invalid[0]+'.')
  if(!bought.length)return toast('Coche au moins un produit.')
  const paid=new Map(Object.entries(state.paid||{}))
  for(const [name,q] of bought)paid.set(name,(paid.get(name)||0)+q)
  state.paid=Object.fromEntries(paid)
  state.checked={}
  shopping='list'
  window.scrollTo(0,0)
  return save('Achats validés · À ranger en rentrant')
 }
 case 'cook':{
  if(!p||p.done)return
  const missing=needs([p])
  if(missing.length)return show('Stock incomplet','<p>Renseigne les achats ou corrige les placards avant de déduire ce repas.</p><ul>'+missing.map(([name,q])=>'<li>'+esc(name)+' · '+qty(q,units().get(name))+'</li>').join('')+'</ul>')
  if(!confirm('Déduire les ingrédients de ce repas des placards ?'))return
  for(const [name,q] of needs([p],false))state.stock[name]=Math.max(0,stock(name)-q)
  p.done=true
  try{persist()}catch{return toast('Stockage saturé. Modifications non enregistrées.')}
  render()
  openRecipe(get(p.id),p.n,p.k,new Set(),true)
  if(!hasDishHome())$('#comment-feedback').textContent='Repas cuisiné · Stocks actualisés'
  return
 }
 }
})
$('#import').onclick=()=>$('#files').click()
$('#files').onchange=async e=>{
 const files=[...e.target.files]
 e.target.value=''
 return importFiles(files)
}
async function importFiles(files){
 if(!files.length)return
 const all=recipes(),names=units(),added=[]
 let skipped=0,file
 try{
  for(file of files)for(const obj of await readPack(file)){
   const r=validate(obj)
   if(all.some(x=>x.id===r.id||dishKey(x.nom)===dishKey(r.nom))){skipped++;continue}
   for(const {nom,unite} of r.ingredients){
    if(names.has(nom)&&names.get(nom)!==unite)throw Error('Unité incompatible pour '+nom)
    names.set(nom,unite)
   }
   added.push(r)
   all.push(r)
  }
  const next={...state,extra:state.extra.concat(added)}
  localStorage.setItem(key,JSON.stringify(next))
  state=next
  resetExplore();tab=0
  save(added.length+' ajout(s) · '+skipped+' doublon(s) ignoré(s)')
 }catch(err){toast('Import annulé · '+file.name+' · '+err.message)}
}
render()
