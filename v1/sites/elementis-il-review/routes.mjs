import {readFileSync as read,writeFileSync as write,mkdirSync as mkdir,readdirSync as list,unlinkSync} from "node:fs"
const json=read("src/site.json","utf8")
const html=read("dist/client/index.html","utf8")
mkdir('dist/server',{recursive:true})
const worker=read("worker.template.mjs","utf8").replace('__PUBLIC_KEY__',()=>read("verify.json","utf8")).replace('__HTML__',()=>JSON.stringify(html)).replace('__CONTENT__',()=>JSON.stringify(JSON.parse(json)));
write("dist/server/index.js",worker)
for(const f of list("dist/client/media")) if(!f.startsWith("makom") && !["paper-grain.png","Plinko_Fs-VF.woff2","11.mp4"].includes(f))unlinkSync("dist/client/media/"+f)
