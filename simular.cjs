const {treaty,campaign,toggle,resolve,locked,actions}=require('./campana.js')
let seed=1
function r(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const assert=require('node:assert/strict')
for(let policy of ['azar','ariete','pacto']){
 let tally={}
 for(let trial=0;trial<3000;trial++){
 const g=campaign(r)
 while(!g.end){
 const d=g.days[g.day]
 const front=policy==='pacto'?treaty(g).zone:2
 g.units=[0,0,0]
 if(policy==='azar'){
  for(let i=0;i<8;i++)g.units[Math.floor(r()*3)]++
  if(g.horses&&r()<.6)g.horse=Math.floor(r()*3)
 }else{
  const priorities=[...new Set([front,0,1,2])]
  let left=8
  if(g.horses>(policy==='pacto'&&g.pacts<=2?1:0)&&d.high[front]>1)g.horse=front
  for(const i of priorities){g.units[i]=Math.min(left,d.high[i]-(g.horse===i?2:0));left-=g.units[i]}
  g.units[1]+=left
 }
 const order=policy==='azar'?d.order:policy==='ariete'?[...(g.food<=6?[0]:[]),2,1,5,0,4,3]:[3,...(g.food<=7?[0]:[]),...(g.wood<4&&g.pacts<=1?[1]:[]),5,0,1,4,2]
 for(let i of order)if(!g.orders.includes(i)&&!locked(g,i))toggle(g,i)
 assert(resolve(g));assert(g.wood>=0&&g.horses>=0&&g.wood>=0&&g.log.length<=6)
 g.report=false
 }
 tally[g.end]=(tally[g.end]||0)+1
 }
 console.log(policy,tally)
}
