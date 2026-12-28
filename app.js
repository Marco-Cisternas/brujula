// Solo valores públicos. Sin configuración, todo el juego funciona sin red.
const url='https://ppauwqzqogzvauetpdac.supabase.co', key='sb_publishable_xDjcc5HXrqO4qTOLEXUfjw_d6UmvdGa'
const panel=document.querySelector('#panel'), slot='brujula:beta1'
let path=[],selected=null,ending=null,note='',saved=true
try{const p=JSON.parse(localStorage.getItem(slot));if(valid(p))path=p}catch{saved=false}
function save(){try{localStorage.setItem(slot,JSON.stringify(path));saved=true}catch{saved=false}}
function map(active=false){
 const points=[[330,265],...path.map(i=>places[i].slice(1,3))]
 document.querySelector('#routes').innerHTML='<polyline points="'+points.join(' ')+'" stroke="#ffda89" stroke-width="4" fill="none" stroke-dasharray="6 7"/>'
 document.querySelector('#beam').setAttribute('opacity',ending?'.65':'0')
 document.querySelector('#islands').innerHTML=places.map(([name,x,y,,,,art],i)=>
 '<g transform="translate('+x+' '+y+')" '+(active&&!path.includes(i)?'class="hot" data-i="'+i+'"':'')+'><use href="#isle"/>'+art+
 (selected===i||path.includes(i)?'<ellipse rx="82" ry="57" fill="none" stroke="#ffda89" stroke-width="3"/>':'')+
 '<text y="68">'+(path.includes(i)?'✓ ':'')+name+'</text></g>').join('')
 document.querySelectorAll('.hot').forEach(el=>el.onclick=()=>choose(+el.dataset.i))
}
function screen(title,body,active=false){
 map(active);panel.innerHTML='<small>'+title+'</small>'+body
}
function button(label,fn,style='primary',detail=''){
 const el=document.createElement('button');el.className=style;el.textContent=label
 if(detail){const span=document.createElement('span');span.textContent=detail;el.append(span)}
 el.onclick=fn;panel.append(el);return el
}
function reset(){delivery=null;path=[];selected=null;ending=null;note='';try{localStorage.removeItem(slot)}catch{}home()}
document.querySelector('#clear').onclick=()=>{if(confirm('¿Descartar la ruta y volver al puerto?'))reset()}
function home(){
 screen('MISIÓN 01','<h1>La última<br>señal</h1><p>El faro se apagó. Cinco barcos buscan la entrada al puerto y la niebla se acerca.</p><p>Visita tres islas y combina sus recursos para guiar a la flota.</p>')
 button(path.length?'Continuar partida →':'Zarpar →',turn)
}
function choose(i){selected=i;turn()}
function turn(){
 if(path.length===3)return decide()
 const last=places[path.at(-1)]
 screen('VIAJE 0'+(path.length+1)+' / 03','<h2>¿Dónde desembarcas?</h2><p>'+(last?last[5]:'Elige un destino para ver qué puedes conseguir.')+'</p>'+
 (path.length?'<strong>'+path.map(i=>places[i][4]).join(' · ')+'</strong>':'')+(!saved?'<p>El navegador no pudo guardar tu ruta.</p>':''),true)
 places.forEach(([name,,,action,item],i)=>{if(!path.includes(i))button(name+' · '+item,()=>choose(i),'choice'+(selected===i?' active':''),action)})
 if(selected!==null){
 const matches=plans.filter(p=>p.slice(0,2).includes(selected))
 const p=document.createElement('p')
 p.textContent=matches.map(m=>places[m[0]===selected?m[1]:m[0]][4]+' → '+m[2]).join(' / ')
 panel.append(p)
 button('Viajar a '+places[selected][0]+' →',()=>{path.push(selected);selected=null;save();turn()})
 }
}
function route(){return path.map(i=>places[i][0]).join(' → ')}
function decide(){
 screen('TRES VIAJES · LA NIEBLA LLEGÓ','<h2>Elige tu maniobra</h2><p>'+places[path[2]][5]+'</p><p>'+route()+'</p>')
 for(const plan of available(path))button(plan[2],()=>{ending=plan;finish()},'choice',places[plan[0]][4]+' + '+places[plan[1]][4])
 button('Cambiar último viaje',()=>{path.pop();save();turn()},'')
}
const invite=new URLSearchParams(location.hash.slice(1)).get('i')
const invited=/^[a-f0-9]{32}$/.test(invite||'')
let session,delivery
function finish(){
 screen('MISIÓN CUMPLIDA　 /　 5 DE 5 A SALVO','<h2>'+ending[2]+'</h2><p>'+ending[3]+'</p><strong>'+route()+'</strong>')
 if(invited){
  panel.insertAdjacentHTML('beforeend','<label><br>¿Qué cambiarías del juego? (opcional)<textarea maxlength="500" rows="3"></textarea></label><p>Si envías la bitácora, tu papá verá la ruta, la maniobra y tu comentario para conversar contigo sobre lo que te interesó.</p><output role="status"></output>')
  const input=panel.querySelector('textarea')
  input.value=note
  input.oninput=()=>{note=input.value}
  button('Enviar bitácora',send)
 }
 button('Jugar otra vez',reset,'choice')
 button(invited?'Salir sin enviar':'Volver al puerto',reset,'choice')
}
async function post(endpoint,data,token){
 const headers={apikey:key,'Content-Type':'application/json'}
 if(token)headers.Authorization='Bearer '+token
 return fetch(url+endpoint,{method:'POST',headers,body:JSON.stringify(data),signal:AbortSignal.timeout(15000),referrerPolicy:'no-referrer'})
}
async function send(){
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
  const play=JSON.stringify([path,ending[2],note])
  if(delivery?.play!==play)delivery={play,id:crypto.randomUUID()}
  const result=await post('/rest/v1/rpc/enviar_bitacora',{p_clave:invite,p_id:delivery.id,p_ruta:path,p_plan:ending[2],p_nota:note},session.access_token)
  if(result.status===401)session=null
  if(!result.ok)throw Error()
  if(await result.json()!==true){status.textContent='Invitación no válida o vencida. Pide un enlace nuevo.';return}
  reset()
  screen('BITÁCORA ENVIADA','<h2>¡Gracias, capitán!</h2><p>La flota está en puerto.</p>')
  button('Jugar otra vez',home)
 }catch{status.textContent='No se confirmó el envío. Puedes volver a intentarlo.'}
 finally{controls.forEach(c=>c.disabled=false)}
}
home()
