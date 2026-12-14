const publicKey=__PUBLIC_KEY__;
const shell=__HTML__;
const initial=__CONTENT__;
const headers = {"cache-control":"no-store","x-content-type-options":"nosniff"};
const json=(o,status=200)=>Response.json(o,{status,headers});
const file=/^\/uploads\/[a-f0-9]{32}\.(jpg|png|webp|avif|gif|mp4|webm|woff|woff2)$/;
const encoder=new TextEncoder();
const lookup={jpg:"image/jpeg",png:"image/png",webp:"image/webp",avif:"image/avif",gif:"image/gif",mp4:"video/mp4",webm:"video/webm",woff:"font/woff",woff2:"font/woff2"};
async function verify(req,path){
 try{
  const tag=req.headers.get("x-content-hash");
  const prev=req.headers.get("x-base")||"";
  const sig=Uint8Array.from(atob(req.headers.get("x-publish")),c=>c.charCodeAt(0));
  const k=await crypto.subtle.importKey("jwk",publicKey,{name:"ECDSA",namedCurve:"P-256"},false,["verify"]);
  if(!await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},k,sig,encoder.encode([path,prev,tag].join("\n"))))return;
  const data=await req.arrayBuffer();
  const hash=new Uint8Array(await crypto.subtle.digest("SHA-256",data));
  if(btoa(String.fromCharCode(...hash))===tag)return {data,prev};
 }catch{}
}
export default {
 async fetch(req,env){
 const u=new URL(req.url),p=u.pathname,b=env.BUCKET;
 if(req.method==="POST" && (p==="/api/publish"||file.test(p))){
  const verified=await verify(req,p);
  if(!verified)return json({error:"forbidden"},403);
  if(!b)return json({error:"storage"},503);
  const {data,prev}=verified;
  if(file.test(p)){
   if(!await b.head(p))await b.put(p,data,{onlyIf:{etagDoesNotMatch:"*"}});
   return json({ok:true});
  }
  if(data.byteLength>3145728)return json({error:"size"},413);
  const update=JSON.parse(new TextDecoder().decode(data));
  if(!update?.site?.pages?.some(pg=>pg.slug===""))return json({error:"invalid"},400);
  const result=await b.put("current.json",data,{onlyIf:prev==="initial"?{etagDoesNotMatch:"*"}:{etagMatches:prev}});
  return result?json({etag:result.etag,revision:update.revision}):json({error:"changed"},409);
 }
 if(!["GET","HEAD"].includes(req.method))return json({},405);
 if(p==="/api/site"){
  const state=await b?.get("current.json",{onlyIf:req.headers});
  const etag=state?.etag || "initial";
  const cacheHeaders={...headers,etag:'"'+etag+'"'};
  if((state && !("body" in state)) || req.headers.get("if-none-match")===cacheHeaders.etag)
   return new Response(null,{status:304,headers:cacheHeaders});
  const content=state?{...await state.json(),etag}:{site:initial,etag,storage:!!b};
  return Response.json(content,{headers:cacheHeaders});
 }
 if(file.test(p)){
  const obj=await b?.get(p,{range:req.headers});
  if(!obj)return json({},404);
  const hs={...headers,"content-type":lookup[p.split(".").at(-1)],"accept-ranges":"bytes"};
  if(obj.range && obj.range.length>0)hs["content-range"]="bytes "+obj.range.offset+"-"+(obj.range.offset+obj.range.length-1)+"/"+obj.size;
  return new Response(obj.body,{headers:hs,status:hs["content-range"]?206:200});
 }
 if(p.startsWith("/api/")||p==="/admin"||p==="/canvas")return json({},404);
 if(p.startsWith("/assets/")||p.startsWith("/media/"))return env.ASSETS?.fetch(req)??new Response("missing",{status:404});
 return new Response(shell,{headers:{...headers,"content-type":"text/html;charset=utf-8"}});
 }
};
