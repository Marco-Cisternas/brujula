const places=[
 ['Bosque',137,170,'Armar una balsa','Madera','Rescatas vigas secas de un viejo muelle.','<use href="#pine" x="-24"/><use href="#pine" y="-14"/><use href="#pine" x="24" y="5"/>'],
 ['Taller',337,86,'Reparar el generador','Energía','La turbina gira. Cargas una batería para el faro.','<path fill="#763f2b" d="M15 0v-46h10V0Z"/><use href="#hut"/>'],
 ['Caleta',532,184,'Reunir a la tripulación','Equipo','Dos pescadores se ofrecen a guiar los botes.','<use href="#hut" x="-21"/><use href="#hut" x="17" y="6"/>'],
 ['Observatorio',480,416,'Medir la marea','Carta','Encuentras un paso seguro entre los arrecifes.','<path fill="#f6cf84" d="M-23 3v-20a23 23 0 0146 0V3Z"/><path stroke="#163e49" stroke-width="9" d="M0-19l32-24"/>'],
 ['Archivo',172,403,'Descifrar un diario','Código','Reconstruyes la antigua señal de entrada al puerto.','<path stroke="#f8db9f" stroke-width="7" d="M-20 4v-27M0 4v-27M20 4v-27M-30 5h60"/><path fill="#f8db9f" d="M-32-25L0-44l32 19Z"/>']
]
const plans=[
 [1,4,'Señal de radio','El faro transmite el código. La flota reconoce el mensaje y corrige el rumbo.'],
 [2,3,'Paso seguro','La tripulación usa tu carta para guiar a la flota por el canal.'],
 [0,1,'Balizas flotantes','Montas luces en balsas de madera. La flota sigue la hilera hasta la bahía.'],
 [0,2,'Bote de apoyo','Los pescadores remolcan con tu balsa al barco más lento.'],
 [3,4,'Ruta antigua','El diario y la carta revelan un fondeadero protegido. La flota espera allí hasta el amanecer.']
]
function available(path){return plans.filter(([a,b])=>path.includes(a)&&path.includes(b))}
function valid(path){return Array.isArray(path)&&path.length<=3&&new Set(path).size===path.length&&path.every(i=>Number.isInteger(i)&&i>=0&&i<5)}
if(typeof module!=='undefined')module.exports={available,valid}
