const url='https://ppauwqzqogzvauetpdac.supabase.co', key='sb_publishable_xDjcc5HXrqO4qTOLEXUfjw_d6UmvdGa'
const root=document.querySelector('#game'),slot='brujula:asedio1',invite=new URLSearchParams(location.hash.slice(1)).get('i')
const invited=/^[a-f0-9]{32}$/.test(invite||'')
let g,focusZone=0,session,saved=true
try{const item=JSON.parse(localStorage.getItem(slot));if(item?.days?.length===6&&item.id&&!item.sent)g=item}catch{}
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function save(){try{localStorage.setItem(slot,JSON.stringify(g));saved=true}catch{saved=false}}
function start(){g=campaign();g.id=crypto.randomUUID();focusZone=0;save();draw();window.scrollTo(0,0)}
document.querySelector('#help').onclick=()=>document.querySelector('#rules').showModal()
function home(){
 root.innerHTML='<div class="cover"><section><small>Campaña del Loira　 /　 Misión III</small><h1>El asedio de<br>Aurelianum</h1><h3>Seis días antes de la llegada de Aecio</h3><p>Atila te confía el cerco de la ciudad. Mantén las rutas de suministro mientras preparas los arietes o negocias la apertura de las puertas.</p><nav>'+(g?'<button class="primary" data-do="resume">Continuar · Día '+(g.day+1)+'</button><button data-do="restart">Nueva campaña</button>':'<button class="primary" data-do="start">Iniciar campaña　→</button>')+'</nav></section></div>'
}
const art=['M5 26L24 6M9 21Q1 20 4 12Q11 13 9 21M13 17Q7 12 10 6Q17 10 13 17M18 12Q15 4 24 3L24 6M11 22Q18 25 21 19Q15 17 11 22M15 17Q22 21 26 13Q19 12 15 17','M5 21L19 6Q26 3 28 12L13 27M5 21C9 17 17 24 13 27S1 25 5 21ZM10 21L24 8M7 16L3 12 12 3 17 6','M4 4H26V14Q25 24 15 28Q4 24 4 14ZM15 4V27M5 11H25','M5 27Q4 14 18 7L18 2 24 8 28 21 24 22 18 17 14 27ZM21 12H22M9 8L14 4','M3 27V7H8V12H13V7H18V12H23V7H28V27ZM11 27V21Q15 12 20 21V27','M15 3A9 9 0 1 0 15.1 3M10 19L7 28 14 25 17 28 20 19M11 12L14 15 19 9']
function stats(){
 return '<div class="stats">'+[['Grano',g.food],['Madera',g.wood],['Moral',g.morale+'/6'],['Caballos',g.horses],['Muralla',g.wall+'/12'],['Sellos',g.pacts+'/4']].map(([name,v],i)=>'<div class="stat"><svg aria-hidden="true" viewBox="0 0 31 31"><path d="'+art[i]+'"/></svg><div><span>'+name+'</span><strong>'+v+'</strong></div></div>').join('')+'</div>'
}
function defence(i){return g.units[i]+(g.horse===i?2:0)}
function threat(i){
 const d=g.days[g.day]
 return g.orders.includes(4)||d.low[i]===d.high[i]?d.force[i]:d.low[i]+'–'+d.high[i]
}
const spot=[[19,36],[82,31],[22,84]]
function trails(){
 const p=g.log.at(-1)
 return '<svg class="trails" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+spot.map(([x,y],i)=>{
 const from=g.report?p.defensa[i]:defence(i)
 const tint=g.report?(from>=p.fuerzas[i]?'#98f3c7':'#ff7151'):i===focusZone?'#ffdc8d':'#efe3ba'
 return '<path d="M49 56 Q'+((49+x)/2)+' '+(y-9)+' '+x+' '+y+'" stroke="'+tint+'"/>'+(g.horse===i?'<path d="M80 83 Q43 99 '+x+' '+y+'" stroke="#a7ffdf"/>':''
 )}).join('')+'</svg>'
}
function map(){
 const prev=g.log.at(-1)
 return '<div class="board"><img alt="Aurelianum junto al Loira y sus tres accesos" width="1536" height="1024" src="loira.jpg">'+trails()+zones.map((z,i)=>{
 const a=g.report?prev.defensa[i]:defence(i),b=g.report?prev.fuerzas[i]:threat(i)
 return '<button data-do="zone" data-i="'+i+'" style="left:'+spot[i][0]+'%;top:'+spot[i][1]+'%" class="pin '+(i===focusZone&&!g.report?'active':'')+'">'+z+(g.horse===i?' ♞':'')+'<span><b class="mint">'+a+'</b>　<b class="red">'+b+'</b></span></button>'
 }).join('')+'<div class="pin city" style="left:49%;top:56%">Aurelianum<span>▥ '+g.wall+'　✧ '+g.pacts+'/4</span></div><div class="pin camp" style="left:80%;top:83%">Campamento</div></div><div class="legend"><b class="mint">Defensa</b>　/　<b class="red">Fuerza enemiga</b>　·　El empate favorece al defensor</div>'
}
function preview(){
 const i=focusZone,free=8-g.units.reduce((a,b)=>a+b,0)
 return '<div class="box"><div class="flex"><h3>Despliegue</h3><span class="gold">Reserva　'+free+'/8</span></div><div class="tabs">'+zones.map((z,j)=>'<button data-do="zone" data-i="'+j+'" class="'+(i===j?'active':'')+'">'+z+' · '+g.units[j]+'</button>').join('')+'</div><p>'+['Protege la cosecha de grano.','Protege la madera y a los emisarios del consejo.','Protege el traslado de los arietes.'][i]+' Retira compañías con − para moverlas a otro frente.</p><div class="controls"><button data-do="minus" aria-label="Retirar compañía" '+(!g.units[i]?'disabled':'')+'>−</button><b>'+g.units[i]+'</b><button data-do="plus" aria-label="Añadir compañía" '+(!free?'disabled':'')+'>+</button><button data-do="horse" '+(freeHorse(g)<=Number(g.orders.includes(4))?'disabled':'')+'>'+(g.horse===i?'Retirar caballería':'♞ Caballería +2 · −1 caballo')+'</button></div></div>'
}
function orders(){
 const d=g.days[g.day],ev=events[d.event],ready=g.orders.length===2&&g.units.reduce((a,b)=>a+b,0)===8
 return '<div class="box day"><small>Día '+(g.day+1)+' de 6　 /　−'+cost(g)+' grano al cierre</small><h3>'+ev[0]+'</h3><p>'+ev[1]+'</p></div><div class="box"><div class="flex"><h3>Órdenes</h3><b class="gold">'+g.orders.length+' / 2</b></div><p>Muralla a cero o cuatro sellos antes de que llegue Aecio. Explorar es irreversible. Cada sello exige otra oferta.</p><div class="orders">'+d.order.map(i=>{
 const chosen=g.orders.includes(i),why=locked(g,i)
 return '<button data-do="order" data-i="'+i+'" aria-pressed="'+chosen+'" class="'+(chosen?'chosen':'')+'" '+(why?'disabled':'')+'><i>'+(chosen?'✓':['⚘','⚒','⚔','✧','◎','⚑'][i])+'</i><div>'+actions[i][0]+'<span>'+details(g,i)+'</span>'+(why&&!chosen&&g.orders.length!==2?'<span>'+why+'</span>':'')+'</div></button>'
 }).join('')+'</div><div class="why">'+(g.orders.includes(3)&&g.food-treaty(g).food<cost(g)&&!g.orders.includes(0)?'Faltará grano si no acopias.':ready?'Revisa el mapa antes de confirmar.':g.orders.length<2?'Selecciona dos órdenes.':'Asigna las ocho compañías.')+'</div><button data-do="turn" class="primary wide" '+(ready?'':'disabled')+'>Cerrar día '+(g.day+1)+'　→</button></div>'
}
function report(){
 const p=g.log.at(-1),won=['Pacto de Aurelianum','Brecha en la muralla'].includes(g.end)
 const ending={'Sin provisiones':'Faltaron '+(-g.food)+' sacos para alimentar al ejército. Protege la aldea y reserva grano para el cierre.','El ejército se dispersa':'La moral llegó a cero. Perder dos frentes a la vez cuesta tres puntos. Reagrupa antes de una jornada difícil.','Llegaron los refuerzos':'Aecio rompe el cerco. Te quedaron '+g.wall+' puntos de muralla y reuniste '+g.pacts+' de 4 sellos.','Pacto de Aurelianum':'Los delegados regresan con el cuarto sello. La ciudad abre sus puertas al amanecer.','Brecha en la muralla':'Cede la última defensa. Los cuatro arietes lograron cruzar el puente.'}
 return '<div class="box report"><small>'+(g.end?(won?'Victoria':'Derrota')+'　/　Día '+p.dia:'Parte del día '+p.dia)+'</small><h2>'+esc(g.end||'Cae la noche')+'</h2><p>'+esc(ending[g.end]||p.ordenes.join(' · '))+'</p>'+zones.map((z,i)=>'<div class="bar"><b>'+z+'</b>'+p.defensa[i]+' contra '+p.fuerzas[i]+(p.defensa[i]>=p.fuerzas[i]?'<b class="mint">Resiste':'<b class="red">Cede')+'</b></div>').join('')+'<ul>'+p.resumen.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul>'+(g.end?'':'<button data-do="next" class="primary wide">Día '+(g.day+1)+'　→</button>')+'</div>'
}
function journal(){
 return '<div class="box"><h3>Crónica del asedio</h3>'+g.log.map(p=>'<details><summary>Día '+p.dia+' · '+esc(p.ordenes.join(' / '))+'</summary><p>'+esc(p.suceso)+' · Caballería: '+esc(p.caballeria)+'</p><p>'+zones.map((z,i)=>z+' '+p.defensa[i]+'/'+p.fuerzas[i]).join(' · ')+'</p><p>'+esc(p.resumen.join(' '))+'</p></details>').join('')+(invited?'<label>¿Qué harías distinto? (opcional)<textarea maxlength="500" rows="2"></textarea></label><p>Si envías la crónica, tu papá verá los turnos, las tropas, las órdenes y su posición, los recursos, el resultado y tu comentario.</p><output role="status"></output><button class="primary wide" data-do="send">Enviar crónica</button>':'')+'<button class="wide" data-do="start">'+(invited?'Jugar de nuevo sin enviar':'Nueva campaña')+'</button></div>'
}
function draw(){
 root.innerHTML=stats()+'<div class="layout'+(g.report?' after':'')+'"><div class="left">'+map()+(g.report?(g.end?journal():'<div class="box"><h3>Al amanecer</h3><p>'+events[g.days[g.day].event].join(' · ')+'</p><p>Las reservas de arriba ya incluyen los cambios del amanecer.</p></div>'):preview())+'</div><aside>'+(g.report?report():orders())+'</aside></div><footer class="flex"><small>'+(saved?'':'No se pudo guardar el avance')+'</small><button class="quiet" data-do="restart">Reiniciar campaña</button></footer>'
 if(g.report)root.querySelectorAll('.pin[data-do]').forEach(b=>b.removeAttribute('data-do'))
}
root.onclick=e=>{
 const b=e.target.closest('button[data-do]');if(!b||b.disabled)return
 const k=b.dataset.do,i=Number(b.dataset.i)
 if(k==='start')return start()
 if(k==='restart'){if(confirm('¿Descartar la campaña actual y empezar otra?'))start();return}
 if(k==='send')return send()
 if(k==='next')g.report=false
 if(k==='zone'){if(g.report)return;focusZone=i}
 if(k==='minus')g.units[focusZone]--
 if(k==='plus')g.units[focusZone]++
 if(k==='horse')g.horse=g.horse===focusZone?-1:focusZone
 if(k==='order')toggle(g,i)
 if(k==='turn')resolve(g)
 save();draw()
 if(['next','turn','resume'].includes(k))window.scrollTo(0,0)
 else root.querySelector('button[data-do="'+k+'"]'+(b.dataset.i!==undefined?'[data-i="'+i+'"]':''))?.focus({preventScroll:true})
}
async function post(endpoint,data,token){
 const headers={apikey:key,'Content-Type':'application/json'}
 if(token)headers.Authorization='Bearer '+token
 return fetch(url+endpoint,{method:'POST',headers,body:JSON.stringify(data),signal:AbortSignal.timeout(15000),referrerPolicy:'no-referrer'})
}
async function send(){
 const status=root.querySelector('output')
 const controls=root.querySelectorAll('button,textarea')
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
  const payload={p_clave:invite,p_id:g.id,p_turnos:g.log,p_final:g.end,p_nota:root.querySelector('textarea').value}
  const res=await post('/rest/v1/rpc/enviar_asedio',payload,session.access_token)
  if(res.status===401)session=null
  if(!res.ok)throw Error()
  if(await res.json()!==true){status.textContent='No se aceptó la crónica. Revisa la invitación o espera antes de repetir.';return}
  g.sent=true;save()
  root.innerHTML='<div class="cover"><section><small>Crónica enviada</small><h2>'+esc(g.end)+'</h2><nav><button class="primary" data-do="start">Nueva campaña</button></nav></section></div>';window.scrollTo(0,0)
 }catch{status.textContent='No se confirmó el envío. Puedes volver a intentarlo.'}
 finally{controls.forEach(c=>c.disabled=false)}
}
home()
