'use strict'
async function dishPicture(file){
 const image=await createImageBitmap(file)
 try{
  const canvas=document.createElement('canvas')
  for(const size of [1280,960,720,480]){
   const scale=Math.min(1,size/Math.max(image.width,image.height))
   canvas.width=Math.max(1,Math.round(image.width*scale))
   canvas.height=Math.max(1,Math.round(image.height*scale))
   canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
   for(const quality of [.84,.69,.52]){
    let result=canvas.toDataURL('image/webp',quality)
    if(!result.startsWith('data:image/webp'))result=canvas.toDataURL('image/jpeg',quality)
    if(result.length<=204800)return result
   }
  }
  throw Error()
 }finally{image.close()}
}

function mountDishes(recipe,finished){
 const root=$('#dishes'),home=session?.home
 const shared=builtIn.includes(recipe)
 if(!session||!home&&!shared){
  root.innerHTML='<small>Pour les photos et les avis, connecte-toi et active ton foyer dans Mon espace.</small>'
  return
 }
 const find=s=>root.querySelector(s)
 const button=(label,fn,parent,cls='')=>{
  const b=document.createElement('button')
  b.type='button';b.textContent=label;b.className=cls;b.onclick=fn;parent.append(b)
  return b
 }
 root.innerHTML=`<details ${finished?'open':''}><summary>Réalisations${shared?' et communauté':''}</summary>
 <div class="dish-tools"></div><div class="editor"></div><div class="dish-tabs"></div>
 <div class="dish-feed" aria-live="polite"></div></details>`
 const tools=find('.dish-tools'),editor=find('.editor'),tabs=find('.dish-tabs'),feed=find('.dish-feed')
 const scopes={home:'Mon foyer',community:'Communauté'}
 if(!shared)delete scopes.community
 if(!home)delete scopes.home
 let selected=home?'home':'community',request=0
 async function call(op,scope,payload){
  const access=await accessToken()
  if(!root.isConnected||session.home!==home)throw Error()
  return api('/rest/v1/rpc/miam_dishes',{op,scope,recipe_id:recipe.id,payload:{...payload,home}},access)
 }
 function compose(item=null){
  if(editor.childElementCount&&!confirm('Abandonner la saisie en cours ?'))return
  const editing=!!item,initial=editing?selected:home?'home':''
  let photo=item?.photo||'',stars=item?.stars||null
  editor.innerHTML=`<form>
   <strong>${editing?'Modifier ma réalisation':'Alors, c’était comment ?'}</strong>
   <div class="rating" aria-label="Note sur cinq"></div>
   <textarea name="note" aria-label="Commentaire" rows="3" maxlength="1500" placeholder="Une astuce, une variante…"></textarea>
   <label>Ajouter une photo<input type="file" accept="image/*" name="picture"></label>
   <img alt="Aperçu" hidden><button type="button" class="erase" hidden>Retirer la photo</button>
   <label>Visibilité<select name="scope" required ${editing?'disabled':''}>
   ${initial?'':'<option value="">Choisir la visibilité</option>'}
   ${Object.entries(scopes).map(([v,label])=>'<option value="'+v+'">'+label+'</option>').join('')}</select></label>
   <label>Pseudo<input name="alias" maxlength="32" placeholder="Cuistot"></label>
   <small></small><div class="warn" role="alert"></div>
   <div class="dish-tools"><button class="primary">Enregistrer</button></div></form>`
  const form=find('form'),fields=form.elements,scope=fields.scope,submit=form.querySelector('.primary')
  const pic=form.querySelector('img'),erase=find('.erase'),warn=find('.warn')
  fields.note.value=item?.note||''
  fields.alias.value=item?.alias||''
  scope.value=initial
  function visibility(){
   const community=scope.value==='community'
   form.querySelector('small').textContent=community?'Tous les membres de Miam verront ton pseudo, ta note, ton texte et ta photo. Évite les visages et les informations personnelles.':scope.value?'Visible uniquement dans ton foyer.':'Active ton foyer pour publier en privé.'
   submit.textContent=community?'Publier dans la communauté':'Enregistrer'
  }
  scope.onchange=visibility;visibility()
  function preview(){
   pic.hidden=erase.hidden=!photo
   if(photo)pic.src=photo
   else pic.removeAttribute('src')
  }
  preview()
  erase.onclick=()=>{photo='';fields.picture.value='';preview()}
  fields.picture.onchange=async()=>{
   const file=fields.picture.files[0]
   if(!file)return
   submit.disabled=erase.disabled=fields.picture.disabled=true
   warn.textContent='Préparation de la photo…'
   try{photo=await dishPicture(file);preview();warn.textContent=''}
   catch{warn.textContent='Image illisible. Essaie une autre photo.';fields.picture.value=''}
   finally{submit.disabled=erase.disabled=fields.picture.disabled=false}
  }
  const ratings=[1,2,3,4,5].map(n=>{
   const b=button('',()=>{stars=stars===n?null:n;paint()},find('.rating'))
   b.setAttribute('aria-label',n+' sur 5')
   return b
  })
  function paint(){ratings.forEach((b,i)=>{b.textContent=i<stars?'★':'☆';b.setAttribute('aria-pressed',stars===i+1)})}
  paint()
  const cancel=button(editing?'Annuler':'Passer',()=>editor.replaceChildren(),form.querySelector('.dish-tools'))
  form.onsubmit=async e=>{
   e.preventDefault()
   const note=fields.note.value.trim(),dest=scope.value
   if(!note&&!photo&&!stars){warn.textContent='Ajoute une note, un commentaire ou une photo.';return}
   if(submit.disabled)return
   submit.disabled=cancel.disabled=true
   warn.textContent='Envoi…'
   try{
    await call(editing?'edit':'create',dest,{id:item?.id,rev:item?.rev,note,photo,stars,alias:fields.alias.value.trim()})
    if(!form.isConnected)return
    editor.replaceChildren();toast('Réalisation enregistrée');load(dest)
   }catch{warn.textContent='Envoi impossible. Vérifie ta connexion et réessaie. Limite de 20 réalisations par jour.'}
   finally{submit.disabled=cancel.disabled=false}
  }
  if(!finished||editing)editor.scrollIntoView({block:'nearest'})
 }
 async function load(scope,offset=0){
  const id=++request
  selected=scope
  tabs.replaceChildren()
  for(const [v,label] of Object.entries(scopes))button(label,()=>load(v),tabs,v===scope?'primary':'')
  feed.textContent='Chargement…'
  try{
   const {total,average,rated,rows}=await call('list',scope,{offset})
   if(id!==request||!feed.isConnected)return
   if(!rows.length&&offset)return load(scope,offset-6)
   feed.innerHTML='<p>'+(rated?'★ '+Number(average).toLocaleString('fr-FR')+'/5 · '+rated+' note(s) · ':'')+(total?total+' réalisation(s)':'Aucune réalisation pour le moment.')+'</p><div class="dish-strip"></div>'
   for(const row of rows){
    const card=document.createElement('section')
    card.className='dish-entry'
    card.innerHTML=`<b>${esc(row.alias)}${row.mine?' · moi':''}</b> · <small>${new Date(row.created).toLocaleDateString('fr-FR')}</small>
    <div>${'★'.repeat(row.stars||0)}</div><div class="comment-text">${esc(row.note)}</div>`
    feed.append(card)
    if(row.photo){
     const img=document.createElement('img')
     img.alt='Plat de '+row.alias;img.src=row.photo;card.append(img)
     const thumb=button('',()=>card.scrollIntoView({block:'center'}),find('.dish-strip'))
     thumb.append(img.cloneNode())
    }
    const bar=document.createElement('div')
    bar.className='dish-tools';card.append(bar)
    async function act(op,reason){
     if(bar.inert)return
     bar.inert=true
     try{await call(op,scope,{id:row.id,rev:row.rev,reason})
      if(id===request)load(scope,offset)
      if(op==='report')toast('Signalement transmis')
     }catch{toast('Action impossible. Actualise la liste.')}
     finally{bar.inert=false}
    }
    if(scope==='community')button((row.liked?'♥ ':'♡ ')+row.likes,()=>act(row.liked?'unlike':'like'),bar).setAttribute('aria-label',(row.liked?'Retirer le cœur':'Aimer')+' · '+row.likes)
    if(row.mine){
     button('Modifier',()=>compose(row),bar)
     button('Supprimer',()=>{if(confirm('Supprimer cette réalisation ?'))act('delete')},bar)
    }else if(scope==='community'){
     button(row.reported?'Signalé':'Signaler',()=>{
      const reason=prompt('Motif du signalement (250 caractères maximum)')?.trim()
      if(reason?.length>250)return toast('Motif trop long')
      if(reason)act('report',reason)
     },bar).disabled=row.reported
    }
   }
   if(offset)button('Précédentes',()=>load(scope,offset-6),feed)
   if(offset+rows.length<total)button('Suivantes',()=>load(scope,offset+6),feed)
  }catch{if(id===request){feed.textContent='Réalisations indisponibles. ';button('Réessayer',()=>load(scope,offset),feed)}}
 }
 if(finished)tools.textContent='Repas cuisiné · Stocks actualisés'
 button('＋ Ma réalisation',()=>compose(),tools)
 const details=find('details')
 details.ontoggle=()=>{if(details.open&&!request)load(selected)}
 if(finished){compose();load(selected)}
}
