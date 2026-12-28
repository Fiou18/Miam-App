'use strict'
// Les sauvegardes et les données de l'autre appareil sont des entrées non fiables.
function checkedHome(x){
 const fail=()=>{throw Error('Sauvegarde incompatible avec Miam.')}
 const integer=n=>Number.isInteger(n)&&n>=1&&n<=30
 const amount=n=>Number.isFinite(n)&&n>=0
 if(!x||!integer(x.n)||!Array.isArray(x.extra)||!Array.isArray(x.plan)||!Array.isArray(x.fav))fail()
 const extra=x.extra.map(validate)
 const list=library(extra),ids=new Set(list.map(r=>r.id))
 if(ids.size!==list.length||!x.fav.every(v=>ids.has(v)))fail()
 const names=new Map()
 for(const r of list)for(const i of r.ingredients){
  if(names.has(i.nom)&&names.get(i.nom)!==i.unite)fail()
  names.set(i.nom,i.unite)
 }
 const plan=x.plan.map(({id,k,n,done})=>{
  if(!ids.has(id)||!integer(n)||!Number.isInteger(k)||k<0||k>13)fail()
  return {id,k,n,done:!!done}
 })
 if(new Set(plan.map(p=>p.k)).size!==plan.length)fail()
 const stock=Object.fromEntries(Object.entries(x.stock).map(([name,q])=>{
  if(!names.has(name)||!amount(q))fail()
  return [name,q]
 }))
 const checked=Object.fromEntries(Object.entries(x.checked).map(([name,q])=>{
  if(!names.has(name))fail()
  if(amount(q))return [name,q]
  if(!q||!amount(q.need)||!(q.amount===null||amount(q.amount)))fail()
  return [name,{need:q.need,amount:q.amount}]
 }))
 const paid=Object.fromEntries(Object.entries(x.paid??{}).map(([name,q])=>{
  if(!names.has(name)||!amount(q)||q<=0)fail()
  return [name,q]
 }))
 const seen=new Set()
 if(x.comments!==undefined&&!Array.isArray(x.comments))fail()
 const comments=(x.comments||[]).map(({recipe,n,at,text,edited})=>{
  if(!ids.has(recipe)||!integer(n)||!Number.isSafeInteger(at)||at<1||at>8640000000000000||seen.has(at))fail()
  if(typeof text!=='string'||!text.trim()||text.length>1500)fail()
  seen.add(at)
  return {recipe,n,at,text,edited:!!edited}
 })
 return {extra,stock,checked,paid,comments,plan,n:x.n,fav:x.fav,onlyStock:!!x.onlyStock,packLoaded:!!x.packLoaded}
}
function backup(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({miam:1,foyer:state})],{type:'application/json'}))
 a.download='Miam-foyer-'+new Date().toISOString().slice(0,10)+'.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('#restore').onchange=async e=>{
 const file=e.target.files[0]
 e.target.value=''
 if(!file)return
 try{
  if(file.size>5000000)throw Error()
  const data=JSON.parse(await file.text())
  if(data.miam!==1)throw Error()
  const next=checkedHome(data.foyer)
  if(!confirm((session?.home?'Cela modifiera le foyer partagé. ':'')+'Remplacer les données actuelles par cette sauvegarde de '+next.n+' personnes et '+next.plan.length+' repas ?'))return
  localStorage.setItem(key,JSON.stringify(next))
  state=next
  tab=0
  save('Sauvegarde restaurée')
 }catch{alert('Sauvegarde invalide ou espace insuffisant.')}
}
const miamInstall=(()=>{
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
 const android=/Android/i.test(navigator.userAgent)
 const standalone=matchMedia('(display-mode: standalone)')
 const key='miam:install:seen'
 const shortcut=$('#install')
 const panel=document.createElement('dialog')
 panel.id='install-panel'
 panel.setAttribute('aria-labelledby','install-title')
 panel.innerHTML=`
  <h2 id="install-title" tabindex="-1">Miam sur ton écran d’accueil</h2>
  <p>Ouvre tes recettes et ta liste de courses en un geste, même hors connexion.</p>
  <div id="install-help" hidden></div>
  <button class="primary" id="install-now">Installer Miam</button>
  <button class="bare" id="install-close">Continuer sur le navigateur</button>`
 document.body.append(panel)
 const help=$('#install-help'),action=$('#install-now'),close=$('#install-close')
 let promptEvent=null,installed=false,seen=false,busy=false
 try{seen=!!localStorage.getItem(key)}catch{}
 function remember(){
  seen=true
  try{localStorage.setItem(key,'1')}catch{}
 }
 function active(){return installed||standalone.matches||navigator.standalone===true}
 function refresh(){
  shortcut.hidden=active()||!promptEvent||ios||android
  const account=$('#install-account')
  if(account){
   account.hidden=active()||(!ios&&!android&&!promptEvent)
   account.onclick=launch
  }
  if(active()&&panel.open)panel.close()
 }
 function offer(){
  if(seen||active()||(!ios&&!android)||!isSecureContext||document.hidden||$('dialog[open]'))return
  remember()
  panel.showModal()
 }
 function instructions(){
  const share='<svg width="20" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 15V2m-5 5 5-5 5 5M7 10H4v12h16V10h-3"/></svg>'
  help.innerHTML=ios?`<ol>
   <li>Dans Safari, touche ${share} <b>Partager</b>. Si besoin, ouvre d’abord le menu <b>•••</b>.</li>
   <li>Fais défiler et choisis <b>⊞ Sur l’écran d’accueil</b>.</li>
   <li>Active <b>Ouvrir comme app web</b> si proposé, puis touche <b>Ajouter</b>.</li>
  </ol>`:android?`<ol>
   <li>Ouvre Miam dans Chrome et touche le menu <b>⋮</b>.</li>
   <li>Choisis <b>Ajouter à l’écran d’accueil</b> ou <b>Installer l’application</b>.</li>
   <li>Confirme avec <b>Installer</b> ou <b>Ajouter</b>.</li>
  </ol>`:'<p>Ouvre le menu de ton navigateur et choisis « Installer Miam » si proposé.</p>'
  help.hidden=false
  action.hidden=true
  close.textContent='Fermer'
  if(!panel.open)panel.showModal()
  $('#install-title').focus()
 }
 async function launch(){
  if(active()||busy)return
  remember()
  if(!promptEvent)return instructions()
  const invitation=promptEvent
  promptEvent=null
  busy=true
  if(panel.open)panel.close()
  refresh()
  try{
   await invitation.prompt()
   if((await invitation.userChoice)?.outcome==='accepted')installed=true
  }catch{if(!active())instructions()}
  finally{busy=false;refresh()}
 }
 action.onclick=launch
 shortcut.onclick=launch
 close.onclick=()=>panel.close()
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault()
  promptEvent=event
  refresh()
  if(panel.open&&!help.hidden){
   action.hidden=false
   action.textContent='Installer directement'
  }
 })
 window.addEventListener('appinstalled',()=>{
  installed=true
  promptEvent=null
  remember()
  refresh()
 })
 standalone.addEventListener?.('change',refresh)
 // Attendre la fin de la découverte, y compris si la visite suit l’accueil.
 document.addEventListener('close',offer,true)
 document.addEventListener('visibilitychange',offer)
 requestAnimationFrame(offer)
 return {refresh}
})()
if(location.protocol==='https:'&&'serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').then(reg=>{
  const update=()=>toast('Mise à jour prête. Ferme toutes les fenêtres Miam puis rouvre l’application.')
  if(reg.waiting)update()
  reg.onupdatefound=()=>{
   const sw=reg.installing
   sw.onstatechange=()=>{if(sw.state==='installed'&&navigator.serviceWorker.controller)update()}
  }
 }).catch(()=>toast('Mode hors connexion indisponible.'))
}
const cloud=location.protocol==='https:'&&/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(MIAM_API.url)&&MIAM_API.key.startsWith('sb_publishable_')
const sessionKey='miam:session'
let session=cloud?JSON.parse(localStorage.getItem(sessionKey)):null
let busy=false,conflict=false,debounce
const badge=$('#sync')
function statusText(t){badge.hidden=false;badge.textContent=t}
function remember(){
 if(session)localStorage.setItem(sessionKey,JSON.stringify(session))
 else localStorage.removeItem(sessionKey)
}
function space(){
 const account=!cloud?'<p>Utilisation locale. Les données restent sur ce navigateur.</p>':
 !session?`<p>Miam fonctionne aussi sans compte. Connecte-toi ou crée un compte pour synchroniser tes appareils ou partager un foyer.</p>
 <form id="auth" class="space" method="post">
 <label>E-mail<input type="email" name="email" required autocomplete="username"></label>
 <label>Mot de passe<input type="password" name="password" required autocomplete="current-password"></label>
 <label hidden id="repeat" style="display:none">Confirme ton mot de passe<input type="password" name="repeat" autocomplete="new-password" disabled required></label>
 <button class="primary" type="submit">Connexion</button>
 <button type="button" id="switch-auth">Créer un compte</button>
 <button type="button" id="forgot">Mot de passe oublié ?</button>
 <p id="auth-info" aria-live="polite"></p></form>`:
 `<p>${esc(session.email)}</p>`+(!session.home?
 '<p>Crée un foyer avec les données de cet appareil ou rejoins un foyer existant. Ta copie locale restera séparée.</p><button id="create">Créer mon foyer</button><input id="ticket" aria-label="Code reçu" placeholder="Code reçu"><button id="join">Rejoindre</button>':
 `<p>${esc(badge.textContent)}</p>
 ${conflict?'<p>Deux modifications simultanées. Exporte ta copie avant de choisir la version à conserver.</p><button id="remote">Utiliser la version du foyer</button><button id="mine">Remplacer la version du foyer</button>':'<button id="refresh">Actualiser</button>'}
 ${session.owner?'<button id="invite">Inviter un proche</button><output id="code"></output><button id="revoke">Retirer les autres accès</button>':''}`)+
 '<button id="logout">Se déconnecter</button>'
 show('Mon espace',`<div class="space">${account}<p class="error" id="notice" role="alert"></p>
 <hr> <button id="install-account" hidden>Installer Miam</button><button id="restart-tour">Relancer la visite guidée</button><button id="replay">Revoir les tutoriels</button>
 <hr><h3>Mes données</h3><button id="backup">Exporter ma sauvegarde</button><button id="recover">Restaurer une sauvegarde</button>
 <p>Le fichier contient tes données de cuisine. Garde-le privé.</p>
</div>`)
 miamInstall.refresh()
 $('#backup').onclick=backup
 $('#recover').onclick=()=>$('#restore').click()
 bindAccount()
 $('#restart-tour').onclick=()=>window.restartMiamTour?.()
 $('#replay').onclick=()=>window.replayGuides?.()
 window.miamGuide?.(5)
}
$('#space').onclick=badge.onclick=space

async function api(path,body,access){
 const headers={apikey:MIAM_API.key,'Content-Type':'application/json'}
 if(access)headers.Authorization='Bearer '+access
 const res=await fetch(MIAM_API.url+path,{method:path==='/auth/v1/user'?'PUT':'POST',headers,body:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(15000)})
 if(!res.ok){
  if(path.startsWith('/auth/v1/')){
   const {error_code:code}=await res.json().catch(()=>({}))
   if(code==='email_not_confirmed')throw Error('Confirme ton adresse avec le lien reçu par e-mail avant de te connecter.')
   if(code==='weak_password')throw Error('Choisis un mot de passe plus long et difficile à deviner.')
   if(code==='signup_disabled')throw Error('Les inscriptions sont fermées pour le moment.')
   if(code==='email_address_invalid')throw Error('Vérifie ton adresse e-mail.')
   if(code==='email_address_not_authorized'||res.status>=500&&path.includes('/signup'))throw Error('Inscription indisponible pour le moment. Réessaie plus tard.')
   if(code==='user_already_exists'||code==='email_exists')throw Error('Si tu as déjà un compte, utilise la connexion.')
  }
  if(path==='/auth/v1/user')throw Error('Modification impossible. Essaie un mot de passe différent ou demande un nouveau lien.')
  if(path.includes('grant_type=password')&&res.status===400)throw Error('E-mail ou mot de passe non reconnu. Utilise ton compte Miam.')
  if(path.includes('grant_type=refresh_token')&&res.status===400)throw Error('Session expirée. Exporte ta sauvegarde et reconnecte-toi.')
  if(res.status===401)throw Error('Session expirée. Reconnecte-toi.')
  if(res.status===429)throw Error('Trop de tentatives. Réessaie plus tard.')
  throw Error('Demande refusée. Vérifie ton compte ou ton code d’invitation.')
 }
 return res.status===204?null:res.json()
}
function authenticate(auth){
 session={...session,email:auth.user.email,access:auth.access_token,refresh:auth.refresh_token,until:auth.expires_at}
 remember()
}
let renewal
async function accessToken(){
 if(!session)throw Error('Connexion requise.')
 if(!session.until||session.until*1000<Date.now()+60000){
  const current=session
  renewal??=api('/auth/v1/token?grant_type=refresh_token',{refresh_token:current.refresh})
   .then(auth=>{if(session===current)authenticate(auth)}).finally(()=>{renewal=null})
  await renewal
 }
 return session.access
}
async function rpc(op,params={}){
 return api('/rest/v1/rpc/miam_home',{op,...params},await accessToken())
}
function localOnly(){
 if(session?.home)localStorage.removeItem('miam:home:'+session.home)
 session=null
 remember()
 conflict=false
 badge.hidden=true
 location.reload()
}
// Ne fusionner automatiquement que des changements de caddie indépendants.
let baseHome
function sameValue(a,b){
 if(a===b)return true
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false
 return Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&sameValue(a[k],b[k]))
}
function mergeCart(base,local,remote){
 if(!base)return
 const {checked:before,...rest}=base,{checked:mine,...here}=local,{checked:other,...there}=remote
 if(!sameValue(rest,here)||!sameValue(rest,there))return
 const checked={...other}
 for(const name of new Set([...Object.keys(before),...Object.keys(mine)])){
  if(sameValue(mine[name],before[name]))continue
  if(!sameValue(other[name],before[name])&&!sameValue(other[name],mine[name]))return
  if(Object.hasOwn(mine,name))checked[name]=mine[name]
  else delete checked[name]
 }
 return {...remote,checked}
}
function applyHome(result){
 const next=checkedHome(result.payload)
 key='miam:home:'+result.id
 localStorage.setItem(key,JSON.stringify(next))
 Object.assign(session,{home:result.id,owner:result.owner,version:result.revision,dirty:false})
 remember()
 state=next
 baseHome=checkedHome(next)
 conflict=false
 statusText('Foyer synchronisé')
 render()
}
let changes=0
window.miamChanged=()=>{
 if(!session?.home)return
 changes++
 session.dirty=true
 remember()
 statusText('Modifications en attente')
 clearTimeout(debounce)
 debounce=setTimeout(()=>syncHome(),800)
}
async function reconcile(choice){
 const target=session.home
 const generation=changes
 const expected=session.version
 if(choice){
  const latest=await rpc('read')
  if(latest.id!==target||generation!==changes)throw Error('Recharge le foyer.')
  if(choice==='remote'){applyHome(latest);return}
  session.version=latest.revision
  session.dirty=true
  conflict=false
  remember()
 }
 if(session.dirty){
  const sent=checkedHome(state)
  const saved=await rpc('write',{target,expected:session.version,data:sent})
  if(saved.conflict){
   if(!choice&&baseHome&&generation===changes){
    const fresh=await rpc('read',{target})
    if(fresh.id===target&&fresh.payload&&generation===changes){
     const merged=mergeCart(baseHome,sent,checkedHome(fresh.payload))
     if(merged){
      const retry=await rpc('write',{target,expected:fresh.revision,data:merged})
      if(!retry.conflict){
       if(generation===changes){
        applyHome({...fresh,revision:retry.revision,payload:merged})
        return
       }
       session.version=retry.revision
       baseHome=merged
       for(const [name,value] of Object.entries(merged.checked)){
        if(sameValue(state.checked[name],sent.checked[name]))state.checked[name]=value
       }
       persist()
       render()
       return
      }
     }
    }
   }
   conflict=true
   statusText('Versions différentes · Choisir')
   return
  }
  baseHome=sent
  session.version=saved.revision
  session.dirty=generation!==changes
  remember()
 }else{
  const fresh=await rpc('read',{target,expected})
  if(fresh.unlinked||fresh.id!==target)return localOnly()
  if(generation!==changes)return
  if(fresh.payload){
   if(!choice&&(modal.open||document.activeElement?.matches('input,select,textarea'))){statusText('Mise à jour en attente');return}
   applyHome(fresh)
  }
 }
 statusText(session.dirty?'Modifications en attente':'Foyer synchronisé')
}
async function syncHome(){
 if(!session?.home||busy||conflict||document.hidden)return
 busy=true
 try{await reconcile()}
 catch(err){statusText(navigator.onLine?'Synchronisation à vérifier':'Hors connexion')}
 finally{busy=false}
}
function bindAccount(){
 function handle(selector,fn,type='onclick'){
  const el=$(selector)
  if(!el)return
  el[type]=async e=>{
   e.preventDefault()
   if(busy){$('#notice').textContent='Synchronisation en cours. Réessaie dans un instant.';return}
   busy=true
   try{await fn(e)}
   catch(err){
    const msg=err instanceof TypeError?'Connexion indisponible.':err.message
    if($('#notice'))$('#notice').textContent=msg
    else toast(msg)
   }finally{busy=false}
  }
 }
 const authForm=$('#auth')
 // Le clavier mobile peut couvrir les notifications fixes en bas de page.
 function checkInbox(email,recovery=false){
  if(!authForm.isConnected||!modal.open)return
  document.activeElement?.blur()
  const title=recovery?'Mot de passe oublié':'Confirme ton adresse'
  const instruction=recovery
   ?'Si un compte existe à cette adresse, tu recevras un lien pour choisir un nouveau mot de passe.'
   :'Si cette adresse est nouvelle, ouvre le lien de confirmation, puis reviens te connecter à Miam.'
  show(title,`<div class="space">
   <div id="mail-result" tabindex="-1" aria-live="polite" style="border-radius:16px;background:#e2edda;padding:18px">
    <h3 style="margin:0 0 6px">Vérifie ta boîte mail</h3>
    <p style="color:#203e34;overflow-wrap:anywhere"><b>${esc(email)}</b></p>
    <p style="margin:12px 0;color:#203e34">${instruction}</p>
    <p style="background:#fffef9;color:#203e34;border-radius:10px;padding:12px">Rien reçu ? <b>Vérifie aussi tes spams</b> (courrier indésirable).</p>
   </div>
   <button id="back-login" class="primary">Retour à la connexion</button>
  </div>`)
  $('#back-login').onclick=()=>{
   space()
   const login=$('#auth')
   if(login)login.elements.email.value=email
  }
  $('#mail-result').focus({preventScroll:true})
  modal.scrollTop=0
 }
 let signup=false
 function switchMode(create){
  signup=create
  $('#forgot').hidden=create
  const {password,repeat}=authForm.elements
  password.value=repeat.value=''
  password.autocomplete=create?'new-password':'current-password'
  password.minLength=create?10:0
  repeat.disabled=!create
  $('#repeat').hidden=!create
  $('#repeat').style.display=create?'':'none'
  authForm.querySelector('button[type=submit]').textContent=create?'Créer mon compte':'Connexion'
  $('#switch-auth').textContent=create?'J’ai déjà un compte':'Créer un compte'
  $('#auth-info').textContent=create?'Utilise au moins 10 caractères pour ton mot de passe.':''
  $('#notice').textContent=''
 }
 if(authForm)$('#switch-auth').onclick=()=>{if(!busy)switchMode(!signup)}
 handle('#forgot',async()=>{
  const {email}=authForm.elements
  if(!email.reportValidity())return
  const address=email.value.trim()
  document.activeElement?.blur()
  $('#notice').textContent=''
  $('#auth-info').textContent=''
  await api('/auth/v1/recover?redirect_to='+encodeURIComponent(location.origin+location.pathname),{email:address})
  checkInbox(address,true)
 })
 handle('#auth',async e=>{
  const form=new FormData(e.target)
  const email=form.get('email').trim(),password=form.get('password')
  if(signup&&password!==form.get('repeat'))throw Error('Les mots de passe ne correspondent pas.')
  $('#notice').textContent=''
  if(signup)document.activeElement?.blur()
  const submit=authForm.querySelector('button[type=submit]')
  submit.disabled=true
  let auth
  try{
   auth=await api(signup?'/auth/v1/signup?redirect_to='+encodeURIComponent(location.origin+location.pathname):'/auth/v1/token?grant_type=password',{email,password})
  }finally{submit.disabled=false}
  if(signup&&!auth?.access_token){
   checkInbox(email)
   return
  }
  if(!auth.access_token)throw Error('Connexion impossible.')
  authenticate(auth)
  try{
   const result=await rpc('read')
   if(!result.unlinked)applyHome(result)
   window.claimGuides?.()
  }catch(err){
   session=null
   remember()
   throw err
  }
  space()
 },'onsubmit')
 handle('#create',async()=>{
  if(!confirm('Partager avec le futur foyer les recettes, favoris, portions, stocks, courses et planning de cet appareil ?'))return
  applyHome(await rpc('create',{data:state}))
  modal.close()
 })
 handle('#join',async()=>{
  const ticket=$('#ticket').value.trim()
  if(!ticket)throw Error('Saisis le code reçu.')
  applyHome(await rpc('join',{ticket}))
  modal.close()
 })
 handle('#invite',async()=>{
  const result=await rpc('invite')
  $('#code').textContent=result.ticket
  $('#notice').textContent='Code privé à transmettre à un seul proche. Valable 15 minutes et une fois.'
 })
 handle('#revoke',async()=>{
  if(!confirm('Retirer tous les autres membres du foyer ? Leurs copies déjà téléchargées peuvent subsister.'))return
  await rpc('revoke')
  space()
  $('#notice').textContent='Autres accès retirés.'
 })
 handle('#refresh',async()=>{modal.close();await reconcile();space()})
 for(const choice of ['remote','mine'])handle('#'+choice,async()=>{
  if(!confirm('Écraser les changements de '+(choice==='mine'?'l’autre appareil':'cet appareil')+' ?'))return
  await reconcile(choice)
  space()
 })
 handle('#logout',async()=>{
  if(session.dirty&&!confirm('Des modifications ne sont pas synchronisées. Les abandonner ?'))return
  try{await api('/auth/v1/logout?scope=local',{},session.access)}finally{localOnly()}
 })
}
if(session?.home){
 const saved=localStorage.getItem('miam:home:'+session.home)
 if(saved){
  key='miam:home:'+session.home
  state=checkedHome(JSON.parse(saved))
  if(!session.dirty)baseHome=checkedHome(state)
  render()
  statusText('Foyer · Vérification…')
  syncHome()
 }else{
  session=null
  remember()
 }
}
if(cloud){
 setInterval(()=>{if(tab!==2||shopping!=='store')syncHome()},10000)
 setInterval(()=>{if(tab===2&&shopping==='store')syncHome()},3000)
 window.addEventListener('focus',syncHome)
 window.addEventListener('online',syncHome)
 document.addEventListener('visibilitychange',syncHome)
 window.addEventListener('storage',e=>{
  if(e.key===sessionKey&&(!e.newValue||JSON.parse(e.newValue).home!==session?.home))location.reload()
 })
}

// Les liens Supabase s’ouvrent parfois dans un navigateur distinct de la PWA.
// Ne jamais remplacer la session ou le foyer déjà ouvert sur cet appareil.
if(cloud&&location.hash){
 const params=new URLSearchParams(location.hash.slice(1))
 const token=params.get('access_token'),kind=params.get('type')
 if(token||params.has('error')){
  history.replaceState(null,'',location.pathname+location.search)
  document.addEventListener('DOMContentLoaded',()=>{
   if(params.has('error')||!token){
    show('Lien indisponible','<p>Ce lien est invalide ou a expiré. Demande un nouveau lien depuis Mon espace.</p>')
    return
   }
   if(kind==='signup'){
    show('Adresse confirmée','<p>Tu peux maintenant ouvrir Miam et te connecter dans Mon espace.</p>')
    return
   }
   if(kind!=='recovery')return
   show('Nouveau mot de passe',`<form id="reset-password" class="space" method="post">
    <label>Nouveau mot de passe (10 caractères minimum)<input type="password" name="password" minlength="10" autocomplete="new-password" required></label>
    <label>Confirme ton mot de passe<input type="password" name="repeat" autocomplete="new-password" required></label>
    <button class="primary">Enregistrer</button><output role="alert"></output></form>`)
   const form=$('#reset-password'),button=form.querySelector('button'),notice=form.querySelector('output')
   form.onsubmit=async e=>{
    e.preventDefault()
    if(button.disabled)return
    const password=form.elements.password.value
    if(password!==form.elements.repeat.value){notice.textContent='Les mots de passe ne correspondent pas.';return}
    button.disabled=true
    try{
     await api('/auth/v1/user',{password},token)
     form.reset()
     if(form.isConnected)show('Mot de passe modifié','<p>Reconnecte-toi dans Mon espace avec ton nouveau mot de passe.</p>')
    }catch(err){
     notice.textContent=err instanceof TypeError?'Connexion indisponible.':err.message
     button.disabled=false
    }
   }
  },{once:true})
 }
}
