export function memory(){
  const rows=new Map()
  return {
    head:k=>rows.get(k),
    get:k=>rows.get(k),
    put(k,json,{onlyIf,customMetadata}){
      if(onlyIf.etagMatches && rows.get(k)?.etag!==onlyIf.etagMatches)return null
      if(onlyIf.etagDoesNotMatch && rows.has(k))return null
      const record={etag:crypto.randomUUID(),customMetadata,json:()=>JSON.parse(json)}
      rows.set(k,record)
      return record
    }
  }
}
