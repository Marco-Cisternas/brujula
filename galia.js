const url='https://ppauwqzqogzvauetpdac.supabase.co', key='sb_publishable_xDjcc5HXrqO4qTOLEXUfjw_d6UmvdGa'
const panel=document.querySelector('#story'),slot='brujula:convoy1'
const invite=new URLSearchParams(location.hash.slice(1)).get('i')
const invited=/^[a-f0-9]{32}$/.test(invite||'')
let session,game=fresh(),saved=true
try{
 const old=JSON.parse(localStorage.getItem(slot))
 if(old&&old.order.length===5&&old.order.every(a=>Array.isArray(a)&&a.length===3&&[0,1,2].every(i=>a.includes(i)))&&Array.isArray(old.choices)&&old.choices.length<=5&&old.choices.every(i=>[0,1,2].includes(i))&&/^[0-9a-f-]{36}$/.test(old.id)){replay(old.choices);game=old}
}catch{}
function save(){try{localStorage.setItem(slot,JSON.stringify(game));saved=true}catch{saved=false}}
function paint(s){
 document.querySelector('#sun').setAttribute('cy',145+Math.min(10,10-s.h)*12)
 document.querySelector('#route').innerHTML=stops.map((name,i)=>{
 const [x,y]=[[65,452],[182,481],[302,424],[428,465],[550,421]][i]
 return '<g transform="translate('+x+' '+y+')"><circle r="19" fill="'+(i<s.step?'#85533b':'#202733')+'" stroke="#fbd19e" stroke-width="2"/>'+(i===s.step?'<circle r="25" fill="none" stroke="#ffb25d" stroke-width="3"/>':'')+'<text y="6">'+(i<s.step?'✓':i+1)+'</text><text y="48">'+name+'</text></g>'
 }).join('')
 document.querySelector('#stats').innerHTML='<div><b>'+Math.abs(s.h)+' h</b>'+(s.h<0?'de retraso':'de luz')+'</div><div><b>'+s.f+'</b>Sacos de grano</div><div><b>'+s.c+'/6</b>Carros</div>'
}
function show(s,label,html){
 paint(s);panel.innerHTML='<small>'+label+'</small>'+html
 const title=panel.querySelector('h1,h2');title.tabIndex=-1;title.focus({preventScroll:true})
 if(!saved)panel.insertAdjacentHTML('beforeend','<p>No se pudo guardar el avance en este navegador.</p>')
}
function button(text,fn,primary=false){
 const b=document.createElement('button');b.textContent=text;b.onclick=fn
 if(primary)b.className='primary'
 panel.append(b);return b
}
function reset(){game=fresh();save();home()}
function home(){
 show(replay(game.choices),'MISIÓN 02','<h1>El paso de<br>los hunos</h1><p>El ejército de Atila avanza por la Galia. Al mando de la retaguardia, debes llevar seis carros al campamento antes de que oscurezca.</p><p>Te quedan diez horas. Intenta llegar con todos los carros y al menos dos sacos para la noche.</p>')
 button(game.choices.length?'Continuar la marcha →':'Emprender la marcha →',()=>{save();turn()},true)
}
document.querySelector('#restart').onclick=()=>{if(confirm('¿Volver al inicio y descartar esta marcha?'))reset()}
function turn(){
 const s=replay(game.choices)
 if(s.step===5)return finish(s)
 const [title,desc,opts]=options(s)
 show(s,'PASO　'+(s.step+1)+' / 5','<h2>'+title+'</h2>'+(s.last?'<p class="last">'+s.last+'</p>':'')+'<p>'+desc+'</p>')
 for(const i of game.order[s.step]){
  const a=opts[i],b=button(a.title,()=>{game.choices.push(i);save();turn()})
  b.disabled=s.f+a.f<0
  b.innerHTML+='<span>'+a.desc+'</span><em>'+a.h+' h'+(a.f?'　'+(a.f>0?'+':'−')+Math.abs(a.f)+' de grano':'')+(a.lost?'　−1 carro':'')+(b.disabled?'　Falta grano':'')+'</em>'
 }
}
function finish(s){
 const verdict=s.h<0?'La guardia abre al amanecer. El campamento pasó la noche sin tu carga.':s.c<6?'Llegaste a tiempo, pero un carro quedó en el río.':s.f<2?'Los seis carros llegaron a tiempo. Tendrás que pedir grano para la noche.':'Llegaste a tiempo con los seis carros y suficiente grano para la noche.'
 show(s,'FIN DE LA MARCHA','<h2>'+result(s)+'</h2><p>'+verdict+'</p><ol>'+s.history.map(t=>'<li>'+t+'</li>').join('')+'</ol>')
 if(invited){
  panel.insertAdjacentHTML('beforeend','<label>¿Qué decisión cambiarías y por qué? (opcional)<textarea rows="2" maxlength="500"></textarea></label><p><label>Tu papá podrá ver tus decisiones, el orden de las opciones, el resultado y tu comentario si envías la bitácora.</label></p><output role="status"></output>')
  button('Enviar bitácora',()=>send(s),true)
 }
 button('Volver a jugar',reset)
 if(invited)button('Salir sin enviar',reset)
}
async function post(endpoint,data,token){
 const headers={apikey:key,'Content-Type':'application/json'}
 if(token)headers.Authorization='Bearer '+token
 return fetch(url+endpoint,{method:'POST',headers,body:JSON.stringify(data),signal:AbortSignal.timeout(15000),referrerPolicy:'no-referrer'})
}
async function send(s){
 const status=panel.querySelector('output')
 const controls=document.querySelectorAll('button,textarea')
 controls.forEach(c=>c.disabled=true)
 status.textContent='Enviando…'
 try{
  if(!session||Date.now()>session.expires_at*1000-30000){
   const hash=bytes=>crypto.subtle.digest('SHA-256',bytes)
   const proof=await hash(await hash(new TextEncoder().encode(invite)))
   const acceso=Array.from(new Uint8Array(proof),b=>b.toString(16).padStart(2,'0')).join('')
   const auth=await post('/auth/v1/signup',{data:{acceso}})
   if(!auth.ok){status.textContent=auth.status===429?'Espera unos minutos antes de reenviar.':'No se pudo iniciar la sesión. Comprueba el enlace de invitación.';return}
   session=await auth.json()
   if(!session.access_token||!session.user?.is_anonymous){session=null;throw Error()}
  }
  const orden=game.order.map((row,i)=>{const opts=options(replay(game.choices.slice(0,i)))[2];return row.map(j=>opts[j].title)})
  const payload={p_clave:invite,p_id:game.id,p_decisiones:s.history,p_orden:orden,p_final:result(s),p_luz:s.h,p_grano:s.f,p_carros:s.c,p_nota:panel.querySelector('textarea').value}
  const res=await post('/rest/v1/rpc/enviar_convoy',payload,session.access_token)
  if(res.status===401)session=null
  if(!res.ok)throw Error()
  if(await res.json()!==true){status.textContent='No se aceptó la bitácora. Revisa la invitación o espera antes de repetir.';return}
  game=fresh();save()
  show(s,'BITÁCORA ENVIADA','<h2>Fin de la jornada</h2><p>'+result(s)+'</p>')
  button('Nueva partida',home,true)
 }catch{status.textContent='No se confirmó el envío. Puedes volver a intentarlo.'}
 finally{controls.forEach(c=>c.disabled=false)}
}
home()
