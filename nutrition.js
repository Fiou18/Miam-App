// Colonnes dans l’ordre de nutrition/generer.py. Énergie et protéines au sens de l’étiquetage UE.
const nutrients=['Énergie','Protéines','Glucides','Lipides','Fibres','Dont sucres','Dont saturés','Sel','Fer','Calcium','Iode','Zinc','Oméga-3 ALA','EPA','DHA','Vitamine D','Vitamine B2','Vitamine B12']
const nutrientUnits='kcal g g g g g g g mg mg µg mg g g g µg mg µg'.split(' ')
const ciqualSource='<a href="https://doi.org/10.57745/RDMHWY" target="_blank" rel="noopener noreferrer">Anses. 2025. Table de composition nutritionnelle des aliments Ciqual</a>'
function contribution(item,portions){
 const ref=ciqual.get(item.nom)
 const result={name:item.nom,ref}
 if(!ref)return {...result,reason:'référence non identifiée'}
 if(item.nom==='huile de tournesol'&&item.unite==='ml'&&item.quantite/portions>=100)
  return {...result,reason:'bain de friture, absorption inconnue'}
 const factor=item.unite==='g'?1:item.unite===ref[2]?ref[3]:null
 if(!factor)return {...result,reason:'conversion inconnue'}
 return {...result,grams:item.quantite*factor/portions}
}
function analysisRows(dishes){
 return dishes.flatMap(r=>r.ingredients.map(i=>contribution(i,r.portions)))
}
function nutrientSum(rows,index,divisor=1){
 let low=0,upper=0,count=0
 for(const {ref,grams} of rows){
  if(!grams)continue
  const raw=String(ref[4][index]).trim().replace(',','.')
  const hit=raw.match(/^(<)?\s*(\d+(?:\.\d+)?)$/)
  if(!hit)continue
  const amount=Number(hit[2])*grams/100/divisor
  if(!hit[1])low+=amount
  upper+=amount
  count++
 }
 return {low,upper,count,partial:count!==rows.length}
}
function numFood(n,digits=2){
 return n.toLocaleString('fr-FR',{maximumFractionDigits:digits})
}
function nutrientText(rows,index,divisor){
 const {low,upper,count,partial}=nutrientSum(rows,index,divisor)
 if(!count)return 'N.D.'
 const scale=index===0?1:index<5?10:100
 const hi=Math.ceil(upper*scale)/scale,lo=Math.floor(low*scale)/scale
 const value=upper>low?(low===0?'&lt; '+numFood(hi):numFood(lo)+' – '+numFood(hi)):
   (low>0&&low*scale<1?'&lt; '+numFood(1/scale):numFood(Math.round(low*scale)/scale))
 return value+' '+nutrientUnits[index]+(partial?' *':'')
}
function nutrientGrid(value,slots=[0,1,2,3,4,8,9,7]){
 return '<dl class="nut-grid">'+slots.map(i=>'<div><dt>'+nutrients[i]+'</dt><dd>'+value(i)+'</dd></div>').join('')+'</dl>'
}
function nutritionPanel(dishes,weekly=false){
 if(!dishes.length)return ''
 const rows=analysisRows(dishes),missing=[...new Set(rows.filter(x=>x.reason).map(x=>x.name+' ('+x.reason+')'))]
 const title=weekly?'Apports des repas planifiés':'Apports par portion'
 const mode=weekly?'Moyenne par repas pour une personne, à raison d’une portion de chaque recette du planning, repas cuisinés compris.':'Estimation pour une part de la recette, avant les pertes de cuisson.'
 const value=i=>nutrientText(rows,i,dishes.length)
 const byDay=weekly?days.map((day,d)=>{
  const meals=state.plan.filter(p=>(p.k>>1)===d).map(p=>get(p.id)).filter(Boolean)
  if(!meals.length)return ''
  const parts=analysisRows(meals)
  return '<details><summary>'+day+' · '+meals.length+' repas</summary><p>'+meals.map(r=>esc(r.nom)).join(' · ')+'</p>'+nutrientGrid(i=>nutrientText(parts,i))+'</details>'
 }).join(''):''
 return `<details class="nutrition"><summary>${title}<small>${missing.length?'Sous-total · données manquantes':weekly?dishes.length+' repas · moyenne estimée':'Estimation Ciqual'}</small></summary>
 <p>${mode}</p>
 ${missing.length?'<p class="nut-warning"><b>Calcul incomplet.</b> Ingrédients exclus du calcul ou de certains repas — '+esc(missing.join(', '))+'.</p>':''}
 ${nutrientGrid(value)}
 <details><summary>Autres nutriments</summary>${nutrientGrid(value,[5,6,10,11,12,13,14,15,16,17])}</details>
 ${weekly?'<h3>Cumul par jour</h3><p>Une portion de chaque repas inscrit. Les autres prises alimentaires sont inconnues.</p>'+byDay:''}
 <p>* Sous-total si une donnée manque ou porte la mention « traces ». N.D. signifie non disponible. Une plage indique que Ciqual fournit un seuil pour au moins une valeur.</p>
 <details><summary>Comment lire ces chiffres ?</summary>
 <p>Les calculs utilisent des aliments de référence, des poids comestibles approximatifs et les quantités indiquées. Marques, enrichissement, cuisson et restes peuvent les modifier. Ces chiffres ne mesurent ni les apports réels ni la couverture des besoins individuels.</p>
 <ul>${[...new Map(rows.filter(x=>x.grams).map(x=>[x.name,x.ref]))].map(([name,ref])=>'<li>'+esc(name)+' · '+esc(ref[1])+' ('+ref[0]+')'+(ref[2]!=='g'?' · hypothèse de '+numFood(ref[3])+' g par '+ref[2]:'')+'</li>').join('')}</ul>
 ${ciqualSource}</details></details>`
}
function keeping(name){
 if(/secs$|farine|flocons|^riz|boulgour|quinoa|semoule|polenta|nouilles|levure maltée|texturées|amandes|noix|graines de/.test(name))return 'Au sec dans un contenant fermé, loin de la chaleur et de la lumière.'
 if(/tofu|tempeh|seitan|boisson soja|crème de soja|yaourt soja|lait de coco|miso|cuits$/.test(name))return 'Après ouverture, garde au réfrigérateur dans un récipient fermé et suis le délai indiqué sur l’emballage.'
 if(/champignons|pleurotes/.test(name))return 'Au réfrigérateur dans un sachet en papier. Attends la préparation pour les nettoyer.'
 if(/avocat/.test(name))return 'Laisse mûrir à température ambiante puis garde au frais une fois mûr.'
 if(/épinards|brocoli|poivron|carottes|gingembre|citron/.test(name))return 'Dans le bac à légumes, à l’abri de l’humidité excessive.'
 if(/pommes de terre|patate douce|potimarron/.test(name))return 'Entier, dans un endroit sec, sombre et ventilé. Une fois découpé, place au frais.'
 return 'Suis les consignes de conservation du produit, en particulier après ouverture.'
}
function foodBody(name,links=false){
 const note=foodNotes.get(name),ref=ciqual.get(name)
 const used=links?recipes().filter(r=>r.ingredients.some(x=>x.nom===name)):[]
 return `<div class="food-body">${foodImage(name)}
 ${freshMonths.has(name)?'<p class="food-months"><b>En saison</b><br>'+freshMonths.get(name).map(m=>monthNames[m-1]).join(' · ')+'</p>':''}
 ${note?`<p>${esc(note[0])}</p><b>En cuisine</b><p>${esc(note[1])}</p>
 <b>Conservation</b><p>${keeping(name)}</p><b>À associer avec</b><p>${esc(note[2])}</p><b>Alternative en cuisine</b><p>${esc(note[3])}. Alternative culinaire uniquement. Miam conserve les ingrédients de la recette pour les calculs et les courses.</p>`:''}
 ${ref?`<b>Pour 100 g de partie comestible</b><p>${esc(ref[1])} · n° ${ref[0]}</p>
 ${nutrientGrid(i=>ref[4][i]==='-'?'N.D.':esc(ref[4][i])+(ref[4][i]==='traces'?'':' '+nutrientUnits[i]))}
 <details><summary>Autres nutriments</summary>${nutrientGrid(i=>ref[4][i]==='-'?'N.D.':esc(ref[4][i])+(ref[4][i]==='traces'?'':' '+nutrientUnits[i]),[5,6,10,11,12,13,14,15,16,17])}</details>
 <small>N.D. = valeur non disponible. Vérifie l’étiquette, surtout pour les produits enrichis. ${ciqualSource}</small>`:'<p>Référence nutritionnelle non établie. Consulte l’emballage.</p>'}
 ${links&&used.length?'<h3>Recettes avec cet aliment</h3>'+used.map(r=>btn(esc(r.nom)+' →','view:'+r.id,'food-link')).join(''):''}
 ${links&&name==='tempeh'?btn('Voir la leçon sur le tempeh','tempeh','primary'):''}
 </div>`
}
function foodDirectory(){
 const query=folded($('#food-query').value||'')
 const names=[...new Set([...foodNotes.keys(),...ciqual.keys()])].filter(name=>folded(name).includes(query))
 const ordered=names.sort((a,b)=>Number(foodNotes.has(b))-Number(foodNotes.has(a))||a.localeCompare(b,'fr'))
 $('#food-count').textContent=ordered.length+' aliment'+(ordered.length===1?'':'s')
 $('#food-list').innerHTML=ordered.map(name=>'<details class="food-item"><summary>'+foodImage(name,true)+'<span>'+esc(name)+'<small>'+(foodNotes.has(name)?'Fiche pratique':'Table Ciqual')+'</small></span></summary></details>').join('')||'<p>Essaie « lentilles » ou « tofu ».</p>'
 main.querySelectorAll('.food-item').forEach((el,i)=>{
  el.ontoggle=()=>{if(el.open&&!el.querySelector('.food-body'))el.insertAdjacentHTML('beforeend',foodBody(ordered[i],true))}
 })
}
function schoolMenu(){
 return '<div class="learn-menu">'+['Leçons','Aliments','Nutrition'].map((name,i)=>'<button data-action="learn:'+i+'" aria-pressed="'+(learnPage===i)+'">'+name+'</button>').join('')+'</div>'
}
let learnPage=0
function schoolReference(){
 main.innerHTML='<div class="school">'+schoolMenu()+(learnPage===1?
  '<h1>Les aliments</h1><p>'+foodNotes.size+' fiches pratiques et des références Ciqual. Illustrations générées à titre indicatif. Les recettes illustrent comment utiliser chaque ingrédient.</p><input id="food-query" type="search" aria-label="Rechercher un aliment" placeholder="Tofu, avoine, quinoa…"><p id="food-count" aria-live="polite"></p><div id="food-list"></div>':
  nutritionSchool())+'</div>'
 if(learnPage===1){
  $('#food-query').oninput=foodDirectory
  foodDirectory()
 }
}
function nutritionSchool(){
 const notes=[
 ['Protéines et acides aminés','Les protéines participent notamment au renouvellement des tissus. Varier légumes secs, produits à base de soja et céréales au fil de la journée permet de diversifier les acides aminés.','Compare les lentilles cuites et le tofu ferme dans Aliments. Regarde ensuite la quantité que contient une portion de ton plat.'],
 ['Vitamine B12','Elle intervient dans le fonctionnement du système nerveux et la formation des globules rouges. En alimentation végétalienne, prévois une source fiable de B12 avec un professionnel de santé, notamment une supplémentation adaptée.','Une levure maltée ou une boisson végétale ne contient pas forcément de B12 ajoutée. Cherche sa mention et la quantité sur l’étiquette.'],
 ['Fer','Le fer aide au transport de l’oxygène. Le fer végétal est moins bien absorbé et la vitamine C prise au même repas favorise son absorption.','Associe une salade de lentilles à des dés de poivron cru. Une teneur calculée en fer ne mesure pas ce que ton organisme absorbe.'],
 ['Calcium','Le calcium contribue à la solidité des os. Sa teneur varie selon le procédé de fabrication du tofu et l’enrichissement des boissons végétales.','Compare deux briques de soja sur la même base de 100 ml. La référence Miam est une boisson nature non enrichie.'],
 ['Oméga-3','Les noix et l’huile de colza apportent de l’ALA. La transformation de l’ALA en DHA est limitée. Les trois lignes ALA, EPA et DHA ont donc des significations différentes.','Regarde la ligne ALA des cerneaux de noix. Pour les apports en DHA et EPA, fais le point avec un professionnel.'],
 ['Vitamine D','Elle intervient dans la santé osseuse. L’alimentation et la synthèse cutanée contribuent au statut en vitamine D. Le planning seul ne suffit pas à l’évaluer.','Pour une boisson enrichie, vérifie la quantité indiquée. Demande conseil avant de choisir un complément.'],
 ['Iode','L’iode participe à la fabrication des hormones thyroïdiennes. La teneur des algues est très variable, parfois excessive.','Vérifie si ton sel est iodé sans augmenter la quantité de sel. Miam utilise comme référence un sel ordinaire non iodé.'],
 ['Zinc','Il intervient dans le fonctionnement immunitaire. Certaines graines et légumineuses en apportent. Les quantités absorbées dépendent entre autres de la composition du repas.','Ouvre les fiches des graines de courge et des pois chiches. Compare des portions réalistes au lieu de te limiter à 100 g.'],
 ['Vitamine B2','La riboflavine intervient dans le métabolisme énergétique. Les apports méritent une attention particulière lors du passage à une alimentation végétalienne.','Consulte les autres nutriments des amandes et des champignons. Pour un produit enrichi, utilise les indications de la marque.']
 ]
 return `<h1>Comprendre les apports</h1><p>Repères généraux pour adultes. Une semaine de repas planifiés ne permet pas de diagnostiquer une carence.</p>
 <aside class="variation">Pour une grossesse, un allaitement ou un enfant, demande un accompagnement individualisé au médecin, à la sage-femme ou au pédiatre. Pendant la grossesse, ne commence pas de complément sans avis professionnel.</aside>
 ${notes.map(([title,text,action])=>'<details class="food-item"><summary>'+title+'</summary><div class="food-body"><p>'+text+'</p><b>En pratique</b><p>'+action+'</p></div></details>').join('')}
 <h3>Sources</h3><div class="food-sources">${ciqualSource}
 <a href="https://www.anses.fr/fr/content/regimes-vegetariens-effets-sur-la-sante-et-reperes-alimentaires">Anses · Régimes végétariens chez l’adulte</a>
 <a href="https://www.anses.fr/fr/content/les-references-nutritionnelles-en-vitamines-et-mineraux">Anses · Vitamines et minéraux</a>
 <a href="https://www.anses.fr/fr/article/acides-gras-omega-3">Anses · Oméga-3</a>
 <a href="https://www.anses.fr/system/files/NUT2017SA0086.pdf">Anses · Iode et algues</a>
 <a href="https://www.anses.fr/fr/content/complements-alimentaires-destines-aux-femmes-enceintes">Anses · Grossesse et compléments</a>
 <a href="https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/the-vegan-diet/">NHS · Alimentation végétalienne</a></div>`
}
