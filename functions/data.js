import {site} from "./_db.js";
export async function onRequestGet({env,request}){
  const s=await site(env);
  if(!s)return env.ASSETS.fetch(request);
  return new Response("window.SITE="+JSON.stringify(s)+";",{headers:{"content-type":"text/javascript; charset=utf-8","cache-control":"no-store"}});
}
