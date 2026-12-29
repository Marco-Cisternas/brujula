'use strict'
const zones=['Aldea','Torre','Puente']
const actions=[
 ['Acopiar grano','+6 de grano si resiste la aldea.'],
 ['Cortar madera','+4 de madera si resiste la torre.'],
 ['Montar un ariete','−3 madera. Abre 3 puntos de brecha si resiste el puente.'],
 ['Enviar una embajada','−3 grano. Si resiste la torre, suma 1 sello al día siguiente.'],
 ['Explorar','−1 caballo. Revela las tres fuerzas antes de repartir tropas.'],
 ['Reagrupar','+2 de moral y +1 caballo, hasta 6 y 4.']
]
const events=[
 ['Cielo despejado','Los tres accesos están secos.'],
 ['Camino anegado','El barro consume 1 de grano adicional.'],
 ['Caravana aliada','Recibes 1 de madera antes de dar órdenes.'],
 ['Desertores','La torre revela la fuerza exacta de su atacante.'],
 ['Pastos frescos','Recuperas 1 caballo al amanecer, hasta 4.'],
 ['Jinetes de Aecio','Llegan refuerzos. La presión aumenta en los tres frentes.']
]
function mix(a,r=Math.random){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[j],a[i]]=[a[i],a[j]]}
 return a
}
function campaign(r=Math.random){
 const weather=[0,...mix([1,2,3,4],r),5]
 const days=weather.map((event,i)=>{
  const total=[8,9,9,10,10,12][i],force=[1,1,1]
  for(let n=3;n<total;n++){const k=mix([0,1,2],r).find(j=>force[j]<5);force[k]++}
  const low=force.map((v,j)=>event===3&&j===1?v:Math.max(1,v-Math.floor(r()*2)))
  const high=low.map((v,j)=>event===3&&j===1?v:Math.min(5,v+1))
  return {event,force,low,high,order:mix([0,1,2,3,4,5],r)}
 })
 return {days,day:0,food:8,wood:3,morale:4,horses:2,wall:12,pacts:0,pending:false,units:[3,2,3],horse:-1,orders:[],log:[],end:'',report:false}
}
const terms=[
 {name:'Aldeanos',zone:0,food:3,wood:0,horse:0},
 {name:'Barqueros',zone:2,food:2,wood:2,horse:0},
 {name:'Vigías',zone:1,food:2,wood:0,horse:1},
 {name:'Consejo',zone:1,food:3,wood:2,horse:0}
]
function treaty(g){return terms[g.pacts]||terms[3]}
function details(g,i){
 if(i!==3)return actions[i][1]
 const t=treaty(g)
 return t.name+' · '+t.food+' grano'+(t.wood?', '+t.wood+' madera':'')+(t.horse?', 1 caballo':'')+'. Debe resistir: '+zones[t.zone]+'.'
}
function freeHorse(g){return g.horses-Number(g.orders.includes(4))-(g.orders.includes(3)?treaty(g).horse:0)}
function cost(g){return 3+(g.days[g.day].event===1?1:0)}
function locked(g,i){
 if(g.orders.includes(i))return i===4?'Exploración realizada':''
 if(g.orders.length===2)return 'Dos órdenes elegidas'
 if(i===2&&g.wood-(g.orders.includes(3)?treaty(g).wood:0)<3)return 'Falta madera'
 if(i===3){
  const t=treaty(g)
  if(g.day===5)return 'Llegaría tarde'
  if(g.food<t.food)return 'Falta grano'
  if(g.wood-(g.orders.includes(2)?3:0)<t.wood)return 'Falta madera'
  if(g.horses-Number(g.horse>=0)-Number(g.orders.includes(4))<t.horse)return 'Reserva un caballo'
 }
 if(i===4&&freeHorse(g)<=Number(g.horse>=0))return 'Falta un caballo libre'
 return ''
}
function toggle(g,i){
 if(locked(g,i)||g.end||g.report)return
 if(g.orders.includes(i))g.orders=g.orders.filter(j=>j!==i)
 else g.orders.push(i)
}
function resolve(g){
 if(g.orders.length!==2||g.end||g.report||g.units.some(n=>n<0)||g.units.reduce((a,b)=>a+b)!==8)return false
 const d=g.days[g.day],has=i=>g.orders.includes(i),points=g.units.map((v,i)=>v+(i===g.horse?2:0))
 const hold=points.map((v,i)=>v>=d.force[i]),news=[]
 const record={delegacion:treaty(g).name,dia:g.day+1,suceso:events[d.event][0],tropas:[...g.units],caballeria:zones[g.horse]||'Reserva',ordenVisible:d.order.map(i=>actions[i][0]),ordenes:g.orders.map(i=>actions[i][0]),fuerzas:d.force,defensa:points}
 g.horses-=Number(g.horse>=0)+Number(has(4))
 if(has(3))g.horses-=treaty(g).horse;
 if(has(5)){g.morale=Math.min(6,g.morale+2);g.horses=Math.min(4,g.horses+1);news.push('Reagrupaste a los jinetes.')}
 if(has(0)){if(hold[0])g.food+=6;news.push(hold[0]?'Entraron 6 sacos de grano.':'La aldea cayó y se perdió la cosecha.')}
 if(has(1)){if(hold[1])g.wood+=4;news.push(hold[1]?'Llegaron 4 cargas de madera.':'El ataque a la torre cortó la ruta de la madera.')}
 if(has(2)){g.wood-=3;if(hold[2])g.wall-=3;news.push(hold[2]?'El ariete restó 3 puntos a la muralla.':'Perdiste el ariete al ceder el puente.')}
 if(has(3)){
  const t=treaty(g)
  g.food-=t.food;g.wood-=t.wood;g.pending=hold[t.zone]
  news.push(g.pending?'Los emisarios de '+t.name+' consiguen un sello para el amanecer.':'Los emisarios perdieron la ofrenda en el frente de '+zones[t.zone]+'.')
 }
 const gaps=hold.filter(x=>!x).length
 g.morale-=gaps+(gaps>1?1:0)
 if(gaps)news.push('Moral −'+(gaps+(gaps>1?1:0))+' por los frentes perdidos.')
 g.food-=cost(g)
 if(g.food<0)g.end='Sin provisiones'
 else if(g.morale<=0)g.end='El ejército se dispersa'
 else if(g.wall===0)g.end='Brecha en la muralla'
 else if(g.day===5)g.end='Llegaron los refuerzos'
 else{
  g.day++
  if(g.pending){g.pacts++;g.pending=false;if(g.pacts===4)g.end='Pacto de Aurelianum'}
  if(!g.end){
   if(g.days[g.day].event===2)g.wood++
   if(g.days[g.day].event===4)g.horses=Math.min(4,g.horses+1)
  }
 }
 record.resumen=news
 record.saldo={grano:g.food,madera:g.wood,moral:g.morale,caballos:g.horses,muralla:g.wall,pactos:g.pacts}
 g.log.push(record);g.orders=[];g.horse=-1;g.report=true
 return true
}
if(typeof module!=='undefined')module.exports={treaty,campaign,toggle,resolve,locked,actions}
