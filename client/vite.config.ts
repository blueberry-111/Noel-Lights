import {viteSingleFile} from 'vite-plugin-singlefile'
import fs from 'node:fs'
import c from './src/config'
const data=f=>fs.existsSync('public/'+f)&&fs.statSync('public/'+f).isFile()?'data:'+(/mp3$/i.test(f)?'audio/mpeg':'image/'+f.split('.').pop().toLowerCase().replace('jpg','jpeg'))+';base64,'+fs.readFileSync('public/'+f).toString('base64'):''
const defaults=JSON.stringify(c.photos.slice(0,30).map(([name,label])=>({name,label,url:data('photos/'+name)}))).replaceAll('<','\\u003c')
export default {base:'./',publicDir:false,define:{FIRE_AUDIO:JSON.stringify(data('fireworks.mp3')),SONG:JSON.stringify(c.music?data(c.audio):'')},plugins:[{name:'embed',transformIndexHtml(html){return html.replace('PRESET_JSON',()=>defaults)}},viteSingleFile()]}
