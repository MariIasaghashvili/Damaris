import {db,site} from "../../_db.js";
export async function onRequestGet({env}){
  return Response.json(await site(env),{headers:{"cache-control":"no-store"}});
}
export async function onRequestPut({env,request}){
  const s=await request.json(),d=await db(env);
  if(!Array.isArray(s.products))return new Response("Bad data",{status:400});
  const store=async v=>{
    if(!String(v||"").startsWith("data:image/jpeg;base64,"))return v;
    const id=crypto.randomUUID();
    await d.prepare("INSERT INTO photos VALUES(?,?)").bind(id,v.split(",")[1]).run();
    return "/api/photo/"+id;
  };
  for(const p of s.products){
    p[5]=await store(p[5]);
    if(p[6]&&p[6].photos)for(let i=0;i<p[6].photos.length;i++)p[6].photos[i]=await store(p[6].photos[i]);
  }
  await d.prepare("INSERT OR REPLACE INTO site VALUES(1,?)").bind(JSON.stringify(s)).run();
  return Response.json(s);
}
