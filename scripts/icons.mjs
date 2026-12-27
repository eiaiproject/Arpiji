import sharp from 'sharp'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Activity, ChevronDown, ChevronRight } from 'lucide-react'
import {writeFile} from 'node:fs/promises'
function icon(padding){
const pulse=renderToStaticMarkup(createElement(Activity,{color:'#18181b',size:100-padding*2,x:padding,y:padding,strokeWidth:2.6}))
return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="512" height="512"><rect width="100" height="100" fill="#fc4c02"/>${pulse}</svg>`)
}
await writeFile('public/favicon.svg',icon(10))
for(const [name,glyph] of [['down',ChevronDown],['right',ChevronRight]]){
 await writeFile('public/'+name+'.svg',renderToStaticMarkup(createElement(glyph,{size:20})))
}
for(const [file,width] of [['icon192',192],['icon512',512],['apple-touch-icon',180],['maskable',512]])await sharp(icon(file==='maskable'?20:10)).resize(width).png().toFile('public/'+file+'.png')
