import {readFile, readdir, writeFile} from 'node:fs/promises'
import {join} from 'node:path'
const packages=JSON.parse(await readFile('package-lock.json','utf8')).packages
const parts=['Arpiji third-party notices']
for(const [path,info] of Object.entries(packages)){
 if(!path||info.dev||info.optional)continue
 const name=path.split('node_modules/').at(-1)
 const license=(await readdir(path)).find(n=>/^(license|licence)(\.(txt|md))?$/i.test(n))
 parts.push([name+' '+info.version,info.license,license?await readFile(join(path,license),'utf8'):'https://www.npmjs.com/package/'+name+'/v/'+info.version].join('\n'))
}
parts.push(await readFile('docs/licenses/shadcn-ui.txt','utf8'))
await writeFile('public/notices.txt',parts.join('\n\n'))
