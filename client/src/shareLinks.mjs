export function shareLinks(origin,local,{id,key}){
 const base=local?'https://noel-lights.netlify.app/':origin+'/'
 const valid=/^[0-9a-f]{32}$/
 return [valid.test(id)?base+'t/'+id:'',valid.test(id)&&valid.test(key)?base+'?tree='+id+'#edit='+key:'',base]
}
