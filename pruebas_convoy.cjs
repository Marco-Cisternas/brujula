const {options,replay,result,shuffle}=require('./convoy.js')
const assert=require('node:assert/strict')
let totals={}
function test(path){
 const s=replay(path)
 assert(s.f>=0&&s.c>=5)
 if(s.step===5){let r=result(s);totals[r]=(totals[r]||0)+1;return}
 const opts=options(s)[2]
 assert(opts.some(a=>s.f+a.f>=0))
 opts.forEach((a,i)=>{if(a.f+s.f>=0)test([...path,i])})
}
test([])
assert.equal(Object.keys(totals).length,4)
assert.equal(new Set(Array.from({length:500},()=>shuffle().join(''))).size,6)
console.log(totals)
