import {db} from "../../_db.js";
export async function onRequestPut({env,request}){
  const s=await request.json(),d=await db(env);
  if(!Array.isArray(s.products))return new Response("Bad data",{status:400});
  for(const p of s.products){
    if(String(p[5]||"").startsWith("data:image/jpeg;base64,")){
      const id=crypto.randomUUID();
      await d.prepare("INSERT INTO photos VALUES(?,?)").bind(id,p[5].split(",")[1]).run();
      p[5]="/api/photo/"+id;
    }
  }
  await d.prepare("INSERT OR REPLACE INTO site VALUES(1,?)").bind(JSON.stringify(s)).run();
  return Response.json(s);
}
