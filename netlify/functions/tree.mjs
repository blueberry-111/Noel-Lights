import {handle} from '../../server/tree.mjs'
import {getStore} from '@netlify/blobs'
export const config={path:'/api/tree'}
function storage(){
 const store=getStore({name:'photo-trees',consistency:'strong'})
 return {
  async head(path){
   const result=await store.getMetadata(path)
   return result&&{etag:result.etag,customMetadata:result.metadata}
  },
  async get(path){
   const result=await store.getWithMetadata(path,{type:'json'})
   return result&&{etag:result.etag,customMetadata:result.metadata,json:()=>result.data}
  },
  async put(path,data,opts){
   const condition=opts.onlyIf.etagMatches?{onlyIfMatch:opts.onlyIf.etagMatches}:{onlyIfNew:true}
   const result=await store.set(path,data,{...condition,metadata:opts.customMetadata})
   return result.modified?{etag:result.etag}:null
  }
 }
}
export default function tree(req){return handle(req,storage())}
