const assert=require('node:assert/strict')
const {valid,available}=require('./game.js')
const endings=new Set()
let n=0
for(let a=0;a<5;a++)for(let b=0;b<5;b++)for(let c=0;c<5;c++){
 const p=[a,b,c]
 if(new Set(p).size!==3){assert(!valid(p));continue}
 assert(valid(p));assert(available(p).length);n++
 available(p).forEach(m=>endings.add(m[2]))
}
assert.equal(n,60);assert.equal(endings.size,5)
for(const p of [null,{},[9],[-1],['1'],[0,1,2,3]])assert(!valid(p))
console.log(n,'rutas verificadas;',endings.size,'finales')
