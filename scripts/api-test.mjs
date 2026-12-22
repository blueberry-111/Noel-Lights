import assert from 'node:assert/strict'
import {handle} from '../server/tree.mjs'
import {memory} from '../server/memory.mjs'
const store=memory()
const prefs=Object.fromEntries('density width gifts boxSize variety spark lights flakes skyGlow speed volume theme'.split(' ').map(k=>[k,1]))
prefs.message='冬夜快乐'
const payload={items:[{label:'测试',url:''}],prefs}
const call=(op,data)=>handle(new Request('http://localhost/api/tree',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,op,...data})}),store)
let token=await (await call('create')).json()
assert.equal((await (await call('read',{id:token.id})).json()).data.prefs.message,prefs.message)
assert.equal((await call('update',{...token,key:''})).status,403)
let fresh=await (await call('update',token)).json()
assert.equal((await call('update',token)).status,409)
assert.equal((await call('revoke',fresh)).status,200)
assert.equal((await call('read',{id:token.id})).status,404)
console.log('Sharing tests passed')
