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
function cost(g){return 3+(g.days[g.day].event===1?1:0)}
function locked(g,i){
 if(g.orders.includes(i))return i===4?'Exploración realizada':''
 if(g.orders.length===2)return 'Dos órdenes elegidas'
 if(i===2&&g.wood<3)return 'Falta madera'
 if(i===3&&(g.food<3||g.day===5))return g.day===5?'Llegaría tarde':'Falta grano'
 if(i===4&&g.horses<=Number(g.horse>=0))return 'Falta un caballo libre'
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
 const record={dia:g.day+1,suceso:events[d.event][0],tropas:[...g.units],caballeria:zones[g.horse]||'Reserva',ordenVisible:d.order.map(i=>actions[i][0]),ordenes:g.orders.map(i=>actions[i][0]),fuerzas:d.force,defensa:points}
 g.horses-=Number(g.horse>=0)+Number(has(4))
 if(has(5)){g.morale=Math.min(6,g.morale+2);g.horses=Math.min(4,g.horses+1);news.push('Reagrupaste a los jinetes.')}
 if(has(0)){if(hold[0])g.food+=6;news.push(hold[0]?'Entraron 6 sacos de grano.':'La aldea cayó y se perdió la cosecha.')}
 if(has(1)){if(hold[1])g.wood+=4;news.push(hold[1]?'Llegaron 4 cargas de madera.':'El ataque a la torre cortó la ruta de la madera.')}
 if(has(2)){g.wood-=3;if(hold[2])g.wall-=3;news.push(hold[2]?'El ariete restó 3 puntos a la muralla.':'Perdiste el ariete al ceder el puente.')}
 if(has(3)){g.food-=3;g.pending=hold[1];news.push(hold[1]?'La embajada regresará mañana con un sello.':'Los emisarios no lograron pasar por la torre.')}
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
if(typeof module!=='undefined')module.exports={campaign,toggle,resolve,locked,actions}
