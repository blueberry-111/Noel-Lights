import {relay} from '../server/relay.mjs'
import {memory} from '../server/memory.mjs'
import {handle} from '../server/tree.mjs'
import assert from 'node:assert/strict'
const store=memory()
const origin='http://127.0.0.1:4173'
const request=(obj,from=origin)=>new Request(origin+'/api/share',{method:'POST',headers:{'Content-Type':'application/json','X-Noel-Share':'public-v1',Origin:from},body:JSON.stringify(obj)})
const prefs=Object.fromEntries('density width gifts boxSize variety spark lights flakes skyGlow speed volume theme'.split(' ').map(k=>[k,1]))
prefs.message='圣诞快乐'
const send=async(url,options)=>{
 assert.equal(url,'https://noel-lights.netlify.app/api/tree')
 return handle(new Request(url,options),store)
}
const payload={op:'create',items:[{label:'test',url:''}],prefs}
assert.equal((await relay(request(payload,'http://example.org'),send)).status,403)
assert.equal((await relay(request(payload),()=>Promise.reject(Error()))).status,502)
const token=await (await relay(request(payload),send)).json()
assert.match(token.id,/^[a-f0-9]{32}$/)
const {data}=await (await relay(request({op:'read',id:token.id}),send)).json()
assert.equal(data.prefs.message,prefs.message)
assert.equal((await relay(request({...token,op:'revoke'}),send)).status,200)
assert.equal((await relay(request({op:'read',id:token.id}),send)).status,404)
console.log('Share relay tests passed')
import {shareLinks} from '../client/src/shareLinks.mjs'
const [view,edit,template]=shareLinks(origin,true,token)
assert.equal(template,'https://noel-lights.netlify.app/')
assert.equal(view,template+'t/'+token.id)
assert.equal(edit,template+'?tree='+token.id+'#edit='+token.key)
assert.deepEqual(shareLinks(origin,true,{}),['','',template])
assert.equal(shareLinks('https://example.org',false,token)[0],'https://example.org/t/'+token.id)
console.log('URL modes passed')
