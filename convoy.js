'use strict'
const stops=['Vigía','Aldea','Vado','Colina','Muralla']
function shuffle(){
 const a=[0,1,2]
 for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function fresh(){return {order:stops.map(shuffle),choices:[],id:crypto.randomUUID()}}
function options(s){
 const guide=s.guide,wood=s.wood,ford=s.ford,seal=s.seal
 const op=(title,desc,h,f,news,flag='',lost=0)=>({title,desc,h,f,news,flag,lost})
 return [
 ['Dos versiones del camino','Un jinete dice que el vado está seco. Una pastora asegura que llovió río arriba. ¿Cómo preparas la marcha?',[
 op('Enviar exploradores','Medirán la corriente y marcarán los bajos.',2,0,'Los exploradores marcan un paso entre las rocas.','ford'),
 op('Contratar a la pastora','Conoce una senda por la colina. Pide dos sacos.',1,-2,'La pastora se une al convoy como guía.','guide'),
 op('Seguir las huellas','Los carros de avanzada dejaron un rastro hacia la aldea.',1,0,'Llegas pronto, pero las huellas se pierden entre las casas.')]],
 ['El granero de la aldea','El jefe local ofrece tres tratos. Solo hay tiempo para uno.',[
 op('Ayudar con la cosecha','Los aldeanos compartirán parte del grano.',3,4,'Recibes cuatro sacos por el trabajo.'),
 op('Comprar tablones','Servirán para reforzar las ruedas al cruzar el río.',1,-1,'Los carpinteros atan los tablones a los carros.','wood'),
 op('Llevar un mensaje','El jefe te dará su sello para entrar por la puerta del este.',1,0,'Llevas una carta sellada al jefe de la guardia.','seal')]],
 ['La crecida',ford?'El agua subió, pero todavía se ven las marcas de los exploradores.':'El agua ha cubierto el camino. Los bueyes se inquietan.',[
 op('Cruzar por el bajo',ford?'Las marcas permiten pasar sin rodeos.':'Sin marcas tendrás que descargar y sondear el fondo.',ford?1:4,-1,'El último carro alcanza la otra orilla.'),
 op('Reforzar las ruedas',wood?'Usa los tablones que compraste.':'Cede la caja de un carro para obtener madera.',1,0,wood?'Los tablones aguantan el cruce.':'La carga se reparte entre los cinco carros restantes.','',wood?0:1),
 op('Pagar al barquero','La barcaza transportará el convoy completo.',2,-2,'El barquero desembarca los carros junto al sendero.')]],
 ['El polvo en la loma','Una columna de jinetes se acerca. Desde aquí no distingues sus estandartes.',[
 op('Tomar la senda alta',guide?'Tu guía conoce el atajo.':'Sin guía, tendrás que buscar la salida del sendero.',guide?1:4,-1,'Desde arriba reconoces las banderas de la avanzada huna.'),
 op('Esperar en el bosque','Los animales pueden pastar y ahorrar provisiones.',3,0,'Los jinetes pasan de largo. El camino queda libre.'),
 op('Mandar un emisario','Ofrece grano a cambio de caballos frescos.',1,-3,'Los jinetes aceptan el trato y escoltan al convoy.')]],
 ['Las puertas del campamento',seal?'Los guardias reconocen el sello de la aldea.':'Una larga fila de carros bloquea la puerta principal.',[
 op('Ir a la puerta del este',seal?'La carta garantiza el paso inmediato.':'Sin sello debes esperar la inspección.',seal?1:3,0,'La guardia registra tu llegada en la puerta del este.'),
 op('Ayudar a los rezagados','Comparte el grano para despejar la entrada principal.',1,-2,'Los carreteros mueven sus bueyes y te dejan pasar.'),
 op('Rodear la empalizada','Usa la entrada del ganado al otro extremo del recinto.',2,-1,'El convoy entra por el corral.')]]
 ][s.step]
}
function replay(choices){
 const s={step:0,h:10,f:6,c:6,history:[],last:''}
 for(const pick of choices){
  const action=options(s)[2][pick]
  if(action.f+s.f<0)throw Error('Sin grano')
  s.step++;s.h-=action.h;s.f+=action.f;s.c-=action.lost
  if(action.flag)s[action.flag]=true
  s.last=action.news;s.history.push(action.title)
 }
 return s
}
function result(s){return s.h<0?'Después del ocaso':s.c<6?'Carga rescatada':s.f<2?'La última ración':'Convoy intacto'}
if(typeof module!=='undefined')module.exports={options,replay,result,shuffle}
