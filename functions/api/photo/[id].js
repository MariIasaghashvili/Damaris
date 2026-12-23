import {db} from "../../_db.js";
export async function onRequestGet({env,params}){
  const r=await (await db(env)).prepare("SELECT data FROM photos WHERE id=?").bind(params.id).first();
  if(!r)return new Response("Not found",{status:404});
  const bytes=Uint8Array.from(atob(r.data),c=>c.charCodeAt(0));
  return new Response(bytes,{headers:{"content-type":"image/jpeg","cache-control":"public, max-age=31536000"}});
}
