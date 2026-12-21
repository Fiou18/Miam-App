// Un seul format de mesure par ingrédient, conversion à l'entrée.
function validate(r){
 const fail=()=>{throw Error('Recette ou ingrédient invalide')}
 const valid=s=>typeof s==='string' && s.trim() && s.length<=500
 const count=n=>Number.isInteger(n)&&n>0&&n<=10000
 if(!r||typeof r.id!=='string'|| !/^[a-z0-9-]{1,80}$/.test(r.id)||!valid(r.nom)||!count(r.minutes)||!count(r.portions)||
 !Array.isArray(r.etapes)||!r.etapes.length||!r.etapes.every(valid)||!Array.isArray(r.ingredients)||!r.ingredients.length)fail()
 const seen=new Set()
 const ingredients=r.ingredients.map(i=>{
  if(!i||!valid(i.nom)||!['kg','g','l','ml','pièce'].includes(i.unite)||!(Number.isFinite(i.quantite)&&i.quantite>0&&i.quantite<1e6))fail()
  const nom=i.nom.normalize().trim().toLowerCase().replace(/\s+/g,' ')
  if(seen.has(nom))fail()
  seen.add(nom)
  const unite=({kg:'g',l:'ml'})[i.unite]||i.unite
  return {nom,unite,quantite:i.quantite*(unite===i.unite?1:1000)}
 })
 const recipe={id:r.id,nom:r.nom.trim(),minutes:r.minutes,portions:r.portions,ingredients,etapes:r.etapes}
 if(r.guide!==undefined){
  if(!r.guide||typeof r.guide!=='object'||Array.isArray(r.guide))fail()
  const guide={}
  for(const field of ['niveau','inspiration','description','objectif','variante']){
   if(r.guide[field]===undefined)continue
   if(!valid(r.guide[field]))fail()
   guide[field]=r.guide[field].trim()
  }
  const tips=r.guide.conseils
  if(tips!==undefined){
   if(!Array.isArray(tips)||tips.length!==r.etapes.length||!tips.every(s=>s===null||valid(s)))fail()
   guide.conseils=tips
  }
  recipe.guide=guide
 }
 return recipe
}
// ZIP classique, répertoire central, sans extraction sur disque.
async function readPack(file){
 const bad=()=>{throw Error('ZIP invalide, trop volumineux ou non pris en charge')}
 if(file.size>5e6)bad()
 if(!/\.zip$/i.test(file.name))return [JSON.parse(await file.text())]
 const buf=await file.arrayBuffer(),v=new DataView(buf),u=p=>v.getUint16(p,true),w=p=>v.getUint32(p,true)
 const decode=b=>new TextDecoder('utf-8',{fatal:true}).decode(b)
 let end=buf.byteLength-22
 while(end>=0&&w(end)!==0x06054b50)end--
 if(end<0||u(end+10)>500)bad()
 let p=w(end+16),total=0,out=[]
 for(let j=0;j<u(end+10);j++){
  if(w(p)!==0x02014b50)bad()
  const name=decode(buf.slice(p+46,p+46+u(p+28))),method=u(p+10),len=w(p+20),size=w(p+24),h=w(p+42)
  p+=46+u(p+28)+u(p+30)+u(p+32)
  if(!/\.json$/i.test(name)||name.includes('__MACOSX'))continue
  if(w(h)!==0x04034b50||u(h+6)&1||![0,8].includes(method))bad()
  const start=h+30+u(h+26)+u(h+28)
  let stream=new Blob([buf.slice(start,start+len)]).stream()
  if(method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'))
  const reader=stream.getReader(),chunks=[]
  while(true){
   const {done,value}=await reader.read()
   if(done)break
   total+=value.length
   if(total>5e6){await reader.cancel();bad()}
   chunks.push(value)
  }
  const bytes=await new Blob(chunks).arrayBuffer()
  if(bytes.byteLength!==size)bad()
  out.push(JSON.parse(decode(bytes)))
 }
 if(!out.length)bad()
 return out
}
