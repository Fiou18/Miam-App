'use strict'
;(()=>{
 const titles=[...tabs,'Mon espace']
 const steps=[
  [
   ['.collections','Un tour du monde en cuisine','Fais défiler les collections de côté pour choisir une cuisine, du Japon au Mexique. Touche « Tout » pour retrouver le catalogue.'],
   ['#season','Cuisine au fil des saisons','Choisis une saison ou le mois en cours. Miam se base sur les fruits et légumes frais de la recette.'],
   ['.filter-toggle','Besoin d’un coup de main ?','Dans Filtres, coche « Pas à pas » pour trouver les recettes avec un conseil à chaque étape. Tu peux aussi limiter le temps ou les achats.'],
   ['.art','De la fiche à la cuisine','Ouvre la recette pour voir les apports et lancer le mode cuisine. Touche le nom souligné d’un ingrédient pour lire sa fiche, ou la case pour le cocher.']
  ],[
   ['.family','Combien à table ?','Règle le nombre de personnes par défaut. Tu peux aussi ajuster les portions pour un seul repas.'],
   ['[data-action="auto"]','Des idées pour la semaine','Complète les dîners encore libres en une fois. Les repas déjà prévus restent en place.'],
   ['[data-action="day:0"]','Choisis un repas','Touche « + Repas » le jour voulu. Une fois le plat préparé, choisis « J’ai cuisiné » dans son menu ••• pour déduire les ingrédients des placards.'],
   ['main [data-action="tab:2"]','Ta liste se prépare toute seule','Les courses regroupent les ingrédients de tous les repas à préparer, déduction faite des stocks.']
  ],[
   ['.purchase','Achète la bonne quantité','Compare le besoin et la quantité achetée. Par exemple, pour 200 g de riz, tu peux saisir un paquet de 500 g.'],
   ['[data-action="share"]','Partage ce qui manque','Partager ouvre ta messagerie si ton appareil le permet. Copier reprend la liste par rayon, sans les produits déjà cochés.'],
   ['[data-action="trip:store"]','En magasin','Dans le mode courses, touche un produit pour le déplacer dans le caddie. Touche-le à nouveau pour le remettre dans la liste.'],
   ['[data-action="trip:review"]','De la caisse aux placards','Vérifie les quantités, puis valide tes achats. Les produits manquants restent sur la liste. À la maison, touche « Ranger dans les placards » pour mettre les stocks à jour.']
  ],[
   ['#pantry-search','Retrouve un aliment','Tape une partie du nom pour retrouver un produit, même si sa quantité est à zéro.'],
   ['.product','Note ce que tu as','Saisis la quantité disponible dans l’unité indiquée. Miam la déduit automatiquement des prochaines courses.'],
   ['.pantry-tools label','Fais le point sur tes réserves','Coche « En stock uniquement » pour faire ton inventaire. Décoche pour retrouver tous les produits.']
  ],[
   ['[data-action="learn:0"]','Apprends un geste','Choisis une leçon, puis essaie le geste dans une recette. Tu peux marquer les leçons que tu as pratiquées.'],
   ['[data-action="learn:1"]','Découvre les aliments','Ouvre une fiche pour découvrir un ingrédient, ses usages en cuisine et ses apports.'],
   ['[data-action="learn:2"]','Explore les repères nutritionnels','Consulte les repères pour mieux comprendre les apports affichés dans les recettes.']
  ],[
   ['#auth button, #create, #refresh, #remote, dialog .space p','Un foyer partagé','Avec un compte, crée un foyer ou rejoins-le avec une invitation. Chacun garde son compte et partage le planning, les courses et les stocks.'],
   ['#backup','Garde une copie','Exporte une sauvegarde de tes données de cuisine avant un changement important. Conserve ce fichier dans un endroit privé.'],
   ['#replay','Retrouve les guides','Tu peux revoir le tutoriel de ton choix ici. Tes choix de découverte restent personnels sur cet appareil.']
  ]
 ]
 const empty=[['main [data-action="tab:1"]','Ta première liste','Prévois un repas. Les ingrédients manquants apparaîtront ici.']]
 const guide=document.createElement('dialog')
 guide.id='tour'
 guide.setAttribute('aria-labelledby','tour-title')
 guide.setAttribute('aria-describedby','tour-text')
 guide.innerHTML='<div id="tour-ring" aria-hidden="true"></div><div id="tour-card"><div class="line"><small></small><button class="bare">Passer</button></div><h2 id="tour-title" tabindex="-1"></h2><p id="tour-text"></p><div class="line"><button>Précédent</button><button class="primary">Suivant</button></div></div>'
 document.body.append(guide)
 const card=$('#tour-card'),ring=$('#tour-ring'),[skip,back,next]=card.querySelectorAll('button')
 const memory=new Set()
 let area,index,list,startY,scope,stamp
 const preference='miam:welcome:v1'
 const welcome=document.createElement('dialog')
 welcome.id='welcome'
 welcome.setAttribute('aria-labelledby','welcome-title')
 welcome.setAttribute('aria-describedby','welcome-text')
 welcome.innerHTML=`
  <div class="welcome-head">
   <h2 id="welcome-title">Bienvenue sur Miam<span>.</span></h2>
   <p id="welcome-text">Choisis tes repas de la semaine. Miam vérifie ce que tu as déjà dans tes placards et prépare la liste de ce qu’il te manque.</p>
  </div>
  <ol>
   <li>Explore plus de 100 recettes végétales.</li>
   <li>Planifie les repas selon le nombre de personnes à table.</li>
   <li>Valide tes achats pour mettre tes stocks à jour.</li>
  </ol>
  <p>Tu peux commencer sans compte. Avec un compte, tu peux aussi partager le planning et les courses avec ton foyer.</p>
  <button class="primary" id="guided">Faire la visite guidée</button>
  <button class="bare" id="free">Explorer librement</button>`
 document.body.append(welcome)
 const guideScope=()=>'miam:guide:'+encodeURIComponent(session?.email||'local')+':'
 function saveMode(value){
  try{localStorage.setItem(preference,value)}catch{}
  return value
 }
 function initialMode(){
  try{
   const saved=localStorage.getItem(preference)
   if(saved==='free'||saved==='guided')return saved
   // Les anciens utilisateurs ont déjà commencé la découverte.
   if(Object.keys(localStorage).some(k=>k.startsWith('miam:guide:')))return saveMode('guided')
  }catch{}
  return null
 }
 let mode=initialMode()
 function choose(value){
  mode=saveMode(value)
  welcome.close()
  if(mode==='guided')start(tab)
 }
 $('#guided').onclick=()=>choose('guided')
 $('#free').onclick=()=>choose('free')
 welcome.oncancel=e=>{e.preventDefault();choose('free')}
 function restart(){
  const prefix=guideScope()
  for(const key of [...memory])if(key.startsWith(prefix))memory.delete(key)
  try{
   for(const key of Object.keys(localStorage))if(key.startsWith(prefix))localStorage.removeItem(key)
  }catch{}
  modal.close()
  tab=0
  render()
  window.scrollTo(0,0)
  choose('guided')
 }
 function position(){
  if(!guide.open)return
  const root=area===5?modal:main
  const el=root.querySelector(list[index][0])
  ring.hidden=true
  card.style.top=''
  card.style.left=''
  if(!el)return
  const W=guide.clientWidth,H=guide.clientHeight,h=card.offsetHeight,w=card.offsetWidth
  if(H<h+el.offsetHeight+55)return
  const scroller=area===5?modal:document.scrollingElement
  const pad=area===5?modal.getBoundingClientRect().top+72:12
  const r=el.getBoundingClientRect()
  if(r.top<pad||r.bottom>H-h-34)scroller.scrollTop+=r.top-Math.max(pad,(H-h-r.height)/2)
  const b=el.getBoundingClientRect()
  const top=b.bottom+h+34<=H?Math.min(H-h-14,b.bottom+20):b.top-h-20
  if(top<10||b.bottom>H||b.top<0||!b.width)return
  card.style.top=top+'px'
  card.style.left=Math.max(12,Math.min(W-w-12,b.left+b.width/2-w/2))+'px'
  Object.assign(ring.style,{top:b.top-4+'px',left:b.left-4+'px',width:b.width+8+'px',height:b.height+8+'px'})
  ring.hidden=false
 }
 function draw(){
  const [,title,text]=list[index]
  card.querySelector('small').textContent=titles[area]+' · '+(index+1)+' / '+list.length
  $('#tour-title').textContent=title
  $('#tour-text').textContent=text
  back.hidden=!index
  next.textContent=index===list.length-1?'Terminer':'Suivant →'
  if(!guide.open)guide.showModal()
  card.scrollTop=0
  $('#tour-title').focus({preventScroll:true})
  position()
 }
 function rememberStep(id){
  memory.add(id)
  try{localStorage.setItem(id,'1')}catch{}
 }
 function start(n,replay=false){
  if(welcome.open||(!replay&&mode==='free'))return
  if(guide.open){position();return}
  if(modal.open!==(n===5))return
  const blank=n===2&&!basket().length
  scope=guideScope()
  stamp=scope+(blank?'empty':n)
  if(!replay){
   if(memory.has(stamp)||memory.has(scope+n))return
   try{if(localStorage.getItem(stamp)||localStorage.getItem(scope+n))return}catch{}
  }
  area=n
  list=blank?empty:steps[n]
  index=0
  startY=(area===5?modal:document.scrollingElement).scrollTop
  rememberStep(stamp)
  draw()
 }
 function end(pass){
  if(pass&&list===empty)rememberStep(scope+2)
  guide.close()
  ;(area===5?modal:document.scrollingElement).scrollTop=startY
 }
 skip.onclick=()=>end(true)
 guide.oncancel=e=>{e.preventDefault();end(true)}
 back.onclick=()=>{index--;draw()}
 next.onclick=()=>{if(index===list.length-1)end(false);else{index++;draw()}}
 window.addEventListener('resize',position)
 window.miamGuide=n=>requestAnimationFrame(()=>{if(n===5||n===tab)start(n)})
 // À la connexion, conserver les guides déjà vus durant cette visite en mode local.
 window.claimGuides=()=>{
  if(!session?.email)return
  for(const stamp of [...memory]){
   if(stamp.startsWith('miam:guide:local:')){
    rememberStep(stamp.replace('guide:local:','guide:'+encodeURIComponent(session.email)+':'))
    memory.delete(stamp)
   }
  }
 }
 window.restartMiamTour=restart
 window.replayGuides=()=>{
  show('Revoir les tutoriels','<div class="space">'+titles.map((name,i)=>'<button data-guide="'+i+'">'+name+'</button>').join('')+'</div>','← Mon espace','return-space')
  modal.querySelector('[data-action="return-space"]').onclick=space
  modal.querySelectorAll('[data-guide]').forEach(button=>button.onclick=()=>{
   const n=Number(button.dataset.guide)
   if(n===5)space()
   else{
    modal.close()
    tab=n
    if(n===2)shopping='list'
    render()
    window.scrollTo(0,0)
   }
   start(n,true)
  })
 }
 if(mode===null)welcome.showModal()
 else window.miamGuide(tab)
})()
