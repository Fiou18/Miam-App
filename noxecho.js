'use strict'
// NoxEcho · client de dépôt uniquement, isolé de la session Miam.
;(() => {
const {url,key} = {url: 'https://bgasauuzsrgzzaemziiv.supabase.co', key: 'sb_publishable_biRhXEiAlssWB8aWBfsP1g_C5hK2vOH'};

const host=document.createElement('div')
const root=host.attachShadow({mode:'open'})
root.innerHTML=`<style>
*{box-sizing:border-box}:host{margin:0;background:#f9f8f2;color:#203e34;font:16px/1.5 system-ui}header{background:#fffef9;border-bottom:1px solid #dedfd4}header div,main{width:min(1080px,92%);margin:auto}header div,.flex,label,button,a,.item{display:flex;align-items:center;gap:10px}header div{padding:15px 0;gap:26px;font-size:15px;font-weight:600}strong{font:bold 39px Georgia;letter-spacing:-2px;margin-right:auto}strong span{color:#ef6939}header b{background:#e2edda;padding:10px 16px;border-radius:12px}main{padding:40px 0 110px}h1,h2,h3{font-family:Georgia;line-height:1.1;margin:0}h1{font-size:clamp(36px,5vw,56px);letter-spacing:-2px}h2{font-size:34px;letter-spacing:-1px}h3{font-size:24px;margin-bottom:12px}button,a{cursor:pointer;font:600 15px system-ui;justify-content:center;text-decoration:none;background:white;border:1px solid #d5dacd;color:inherit;padding:12px 16px;border-radius:13px}button:hover,a:hover{filter:brightness(.96)}.green{background:#214e3c;color:white;border:0}.grid{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:30px}section{border:1px solid #e3e3da;border-radius:22px;background:#fffefa;padding:25px}.item{padding:16px 0;border-top:1px solid #ecece4;cursor:pointer}.item:has(:checked){opacity:.52;text-decoration:line-through}input{accent-color:#214e3c;width:20px;height:20px}.end{margin-left:auto}p,small{color:#64776c}#launch{position:fixed;bottom:24px;right:4%;border-radius:40px;box-shadow:0 6px 24px #12352633;padding:15px 21px}svg{width:21px;height:21px;flex:none}dialog{border:none;background:#fffef9;color:inherit;padding:0;width:min(482px,95vw);max-width:100%;border-radius:26px;box-shadow:0 25px 95px #0e231e40;max-height:95dvh;overscroll-behavior:contain}dialog::backdrop{background:#142b24a1;backdrop-filter:blur(3px)}.top{padding:26px 28px 23px;background:#f9e3c7;position:relative;overflow:hidden}.top small{display:flex;align-items:center;gap:7px;font-size:13px;font-weight:600;color:#52644f;margin-bottom:12px}.top h2{position:relative}.fruit{position:absolute;width:135px;height:143px;right:14px;bottom:-27px}.x{position:absolute;top:14px;right:14px;border:none;border-radius:50%;padding:7px;background:#fffdf1cf}.x svg{width:18px;height:18px}form{padding:22px 28px 18px}.title{font-weight:650;font-size:15px}.choices{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:10px 0 20px}.choices button{justify-content:flex-start;background:#fffefb;padding:12px;font-size:14px}.choices [aria-pressed=true]{border-color:#326b4f;background:#e8f1e2;box-shadow:inset 0 0 0 .5px #326b4f}.choices [aria-pressed=true]:after{content:'✓';margin-left:auto}textarea{width:100%;display:block;resize:vertical;min-height:110px;font:16px/1.45 system-ui;color:inherit;border:1px solid #d5dacd;border-radius:13px;padding:13px;margin:8px 0 10px;background:white}textarea:focus{outline:2px solid #538662}#attach{border:0;background:none;color:#37664e;padding:5px 0;font-size:14px}.wide{width:100%;min-height:48px;margin-top:18px}.foot{display:flex;justify-content:center;align-items:center;gap:6px;color:#6b756f;font-size:12px;margin:13px 0 0}.foot svg{width:16px;height:16px}#shot{max-height:70px;max-width:100px;border-radius:8px}.thanks{text-align:center;padding:40px 28px 28px}.thanks>svg{width:60px;height:60px;margin-bottom:16px}.thanks button{margin:20px auto 0}#error{color:#a53624;font-size:14px;margin:5px 0}button:disabled{opacity:.55}body:has(dialog[open]){overflow:hidden}
@media(max-width:820px){header div{gap:10px}header span.tab{display:none}.grid{grid-template-columns:1fr}.flex{flex-wrap:wrap}header a{font-size:13px;padding:10px}main>.flex{display:grid}.flex .end{margin-left:0}}
@media(max-width:540px){dialog{width:100%;margin:auto 0 0;border-radius:24px 24px 0 0;max-height:98dvh}.top{padding:22px 19px}form{padding:18px 18px max(16px,env(safe-area-inset-bottom))}.fruit{width:108px;right:6px;bottom:-33px}h2{font-size:29px}.choices button{padding:11px 8px;gap:6px}.choices{margin-bottom:15px}header b{display:none}textarea{min-height:96px}.choices button:after{display:none}.wide{margin-top:12px}}
[hidden]{display:none!important}#launch{z-index:9999}
:host{background:none;margin-left:auto}
#launch{z-index:4}
#send{scroll-margin-bottom:16px}
#msg{max-height:28dvh}
.foot{text-align:center}
@media(max-width:850px){
  #launch{position:static;background:#e2edda;color:#214e3c;box-shadow:none;padding:9px 13px;font-size:14px;margin-top:8px;min-height:44px}
}
</style><button class="green" id="launch">Donner mon avis</button>
<dialog aria-label="Donner mon avis"><div id="entry"><div class="top">
<svg class="fruit" viewBox="0 0 140 150" aria-hidden="true"><path d="M56 59Q60 31 94 13" fill="none" stroke="#28503b" stroke-width="4"/><path d="M67 36Q35 40 14 8Q56 1 67 36" fill="#487859"/><path d="M69 34Q82 3 127 21Q108 53 69 34" fill="#25563d"/><circle cx="64" cy="93" r="52" fill="#f57b3d"/><circle cx="103" cy="112" r="42" fill="#ffb053" stroke="#ef6a33" stroke-width="3"/><g stroke="#fff1cd" stroke-width="4"><circle cx="103" cy="112" r="36" fill="#ff9441"/><path d="M103 76v72m-36-36h72M77 86l52 52M77 138l52-52"/></g><path d="M29 81q3-14 16-21" fill="none" stroke="#ffc37b" stroke-linecap="round" stroke-width="5"/><g fill="#cc5025"><circle cx="41" cy="93" r="2"/><circle cx="50" cy="86" r="1.5"/><circle cx="49" cy="97" r="1.5"/></g></svg>
<small>Miam</small><h2>Donner mon avis</h2></div>
<form><div class="title">Que souhaites-tu partager ?</div><div class="choices"></div>
<label class="title" for="msg">Ton message <small class="end" id="length">0 / 800</small></label><textarea id="msg" maxlength="800" required></textarea>
<div class="flex"><img hidden id="shot" alt="Capture jointe"><button type="button" id="attach"></button><input id="file" type="file" accept="image/png,image/jpeg,image/webp" hidden></div>
<p id="error" role="alert"></p><button class="green wide" id="send">Envoyer mon avis</button>
<div class="foot"></div></form></div>
<div class="thanks" hidden><h2>Merci pour ton avis !</h2><p>Ton message a été transmis à l’équipe.</p><button class="green wide" >Fermer</button></div></dialog>
`
document.querySelector('.syncbar').append(host)
const currentScreen=()=>tab==='favorites'?'Favoris':tabs[tab]||'Miam'
const $=s=>root.querySelector(s),box=$('dialog'),msg=$('#msg'),shot=$('#shot'),file=$('#file'),attach=$('#attach')
const svg=(d,c='currentColor')=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="'+c+'" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
$('#launch').insertAdjacentHTML('afterbegin',svg('M21 11a9 9 0 0 1-13 8l-5 2 1.5-5A9 9 0 1 1 21 11zM8 10h8m-8 4h5'))
$('.top').insertAdjacentHTML('beforeend','<button class="x" aria-label="Fermer" >'+svg('M6 6l12 12M6 18 18 6')+'</button>')

let type=1,photo='',paths=['M7 9h10v7a5 5 0 0 1-10 0zM9 9V7a3 3 0 0 1 6 0v2M9 5 7 3m8 2 2-2M3 7l4 4m10 0 4-4M3 14h4m10 0h4M3 21l4-4m10 0 4 4M12 13v8','M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4','M10 3Q9 11 2 12q7 1 8 9 1-8 8-9-7-1-8-9zM19 2v6m-3-3h6','M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5z']
$('.choices').innerHTML=['Un bug','Une idée','Une amélioration','Un avis'].map((l,i)=>'<button type="button" >'+svg(paths[i],['#cd563d','#b37417','#8057b6','#dc6272'][i])+l+'</button>').join('')
function choose(i){type=i;[...$('.choices').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));msg.placeholder=['Que s’est-il passé ? Que voulais-tu faire ?','Ex. J’aimerais regrouper les ingrédients par rayon du magasin.','Qu’est-ce qui pourrait être plus pratique ?','Qu’as-tu pensé de Miam ?'][i]}
msg.oninput=()=>{$('#length').textContent=msg.value.length+' / 800';$('#error').textContent=''}
function preview(v){photo=v;shot.hidden=!v;shot.src=v||'data:,';attach.innerHTML=v?'Retirer la capture':svg('M21 11 12 20A6 6 0 0 1 3.5 11.5l9-9a4 4 0 0 1 5.7 5.7l-9 9a2 2 0 0 1-2.8-2.8L15 6')+'Ajouter une capture'}
attach.onclick=()=>photo?preview(''):file.click()
file.onchange=async()=>{let f=file.files[0];if(!f)return;file.value='';
if(f.size>15000000 || !['image/png','image/jpeg','image/webp'].includes(f.type)){
  $('#error').textContent='Choisis une image PNG, JPEG ou WebP de moins de 15 Mo.';return
}
$('#error').textContent='';
$('#send').disabled=true;attach.disabled=true;try{let b=await createImageBitmap(f),k=Math.min(1,900/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close();preview(c.toDataURL('image/jpeg',.76));b.close()}catch{$('#error').textContent='Impossible de lire cette image.'}finally{$('#send').disabled=false;attach.disabled=false}}
function openWidget(){
  $('.top small').textContent='Miam · '+currentScreen()
if(!$('.thanks').hidden){msg.value='';msg.oninput();preview('');choose(1)}$('.thanks').hidden=true;$('#entry').hidden=false;box.showModal()}

$('.x').onclick=$('.thanks button').onclick=()=>box.close();
[...$('.choices').children].forEach((el,i)=>el.onclick=()=>choose(i));

$('.foot').textContent='L’onglet affiché sera joint à ton avis. Pense à masquer les informations personnelles sur ta capture.'
const form=$('form'),send=$('#send'),error=$('#error')
let busy=false
box.addEventListener('cancel',e=>{if(busy)e.preventDefault()})
form.onsubmit=async e=>{
  e.preventDefault()
  if(busy||send.disabled)return
  const message=msg.value.trim()
  if(!message){error.textContent='Écris un message pour continuer.';msg.focus();return}
  if(photo.length>600000){error.textContent='Capture trop volumineuse. Retire-la ou choisis une image plus petite.';return}
  const title=[...message].slice(0,55).join('')+([...message].length>55?'…':'')
  const payload={app:0,kind:type,title,message,photo,screen:currentScreen()}
  busy=true
  error.textContent=''
  send.textContent='Envoi en cours…'
  const controls=root.querySelectorAll('button,textarea')
  controls.forEach(el=>el.disabled=true)
  const controller=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),15000)
  try {
    const res=await fetch(url+'/rest/v1/feedback',{
      method:'POST',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',
      headers:{apikey:key,'Content-Type':'application/json',Prefer:'return=minimal'},
      body:JSON.stringify(payload),signal:controller.signal
    })
    if(!res.ok)throw Error('Envoi refusé')
    msg.value=''
    msg.oninput()
    preview('')
    $('#entry').hidden=true
    $('.thanks').hidden=false
  }catch{
    error.textContent=navigator.onLine?'Envoi non confirmé. Ton message reste ici pour réessayer.':'Tu es hors ligne. Réessaie quand tu auras du réseau.'
    error.scrollIntoView({block:'nearest'})
  }finally{
    clearTimeout(timeout)
    busy=false
    controls.forEach(el=>el.disabled=false)
    send.textContent='Envoyer mon avis'
    if($('#entry').hidden)$('.thanks button').focus()
  }
}
$('#launch').onclick=openWidget
choose(1)
preview('')
})()
