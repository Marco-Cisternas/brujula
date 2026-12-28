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
function reset(){path=[];selected=null;ending=null;note='';try{localStorage.removeItem(slot)}catch{}home()}
document.querySelector('#clear').onclick=()=>{if(confirm('¿Borrar la ruta de este navegador y empezar de nuevo?'))reset()}
function home(){
 screen('MISIÓN 01　 /　 5 MIN APROX.','<h1>La última<br>señal</h1><p>Se acerca la niebla y el faro se apagó. Tienes tres viajes para ayudar a cinco barcos a volver al puerto.</p><p>Visita tres islas y combina sus recursos. Puedes probar otra ruta cuantas veces quieras.</p><p>La ruta se guarda en este navegador si está disponible. Al final podrás compartir tu ruta y tu opinión con tu papá para mejorar el juego y conversar sobre tus intereses. Es opcional.</p>')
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
function finish(){
 screen('MISIÓN CUMPLIDA　 /　 5 DE 5 A SALVO','<h2>'+ending[2]+'</h2><p>'+ending[3]+'</p><strong>'+route()+'</strong><p>Tu opinión ayuda a mejorar el juego. ¿Qué parte repetirías y qué cambiarías?</p><label>Comentario opcional · Evita datos personales<textarea rows="3" maxlength="500"></textarea></label>')
 const input=panel.querySelector('textarea');input.value=note;input.oninput=()=>note=input.value
 if(url&&key)button('Revisar antes de compartir',review)
 else panel.insertAdjacentHTML('beforeend','<p>Beta local · No se envían datos.</p>')
 button('Jugar otra vez',reset,'choice')
 button('Terminar sin compartir',()=>{reset();screen('FIN DE LA PRUEBA','<h2>¡Gracias por jugar!</h2><p>No se envió nada. Puedes cerrar esta pestaña.</p>');button('Volver al inicio',home)},'choice')
}
function review(){
 screen('ENVÍO OPCIONAL','<h2>Tu bitácora</h2><p>'+route()+' · '+ending[2]+'</p><blockquote></blockquote><p>Tu papá podrá ver esta ruta, la maniobra y tu comentario en Supabase. Si quieres compartirla, pídele a tu papá que ingrese aquí con la cuenta de prueba de Brújula.</p><form><label>Correo<input required type="email" autocomplete="username"></label><label>Contraseña<input required type="password" autocomplete="off"></label><button class="primary">Compartir con mi papá</button><output></output></form>')
 panel.querySelector('blockquote').textContent=note||'Sin comentario'
 const back=button('Volver sin enviar',finish,'choice')
 const form=panel.querySelector('form')
 form.onsubmit=async e=>{
 e.preventDefault()
 const [email,password,send,status]=form.elements
 send.disabled=back.disabled=document.querySelector('#clear').disabled=true
 status.textContent='Conectando…'
 try{
 const headers={'Content-Type':'application/json',apikey:key}
 const auth=await fetch(url+'/auth/v1/token?grant_type=password',{method:'POST',headers,body:JSON.stringify({email:email.value,password:password.value}),signal:AbortSignal.timeout(12000)})
 password.value=''
 if(!auth.ok){status.textContent='No pudimos iniciar sesión. Usa la cuenta de prueba de Brújula.';return}
 const {access_token}=await auth.json();status.textContent='Enviando bitácora…'
 const res=await fetch(url+'/rest/v1/expediciones',{method:'POST',headers:{...headers,Authorization:'Bearer '+access_token},body:JSON.stringify({ruta:path,maniobra:ending[2],comentario:note}),signal:AbortSignal.timeout(12000)})
 if(!res.ok)throw Error()
 reset();screen('BITÁCORA ENVIADA','<h2>¡Gracias por probar el juego!</h2>');button('Volver a jugar',home)
 }catch{status.textContent='No se confirmó el envío. Revisa tu conexión y tu cuenta.'}
 finally{send.disabled=back.disabled=document.querySelector('#clear').disabled=false}
 }
}
home()
