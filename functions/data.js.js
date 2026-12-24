import {site} from "./_db.js";
export async function onRequestGet({env,request}){
  const s=await site(env);
  if(!s)return env.ASSETS.fetch(request);
  s.products.forEach(p=>{if(p[6])delete p[6].cost}); // cost stays private
  return new Response("window.SITE="+JSON.stringify(s)+";",{headers:{"content-type":"text/javascript; charset=utf-8","cache-control":"no-store"}});
}
