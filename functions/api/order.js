import {db,site} from "../_db.js";
export async function onRequestPost({env,request}){
  let b;try{b=await request.json()}catch{return new Response("Bad request",{status:400})}
  const name=String(b.name||"").trim().slice(0,80),phone=String(b.phone||"").trim().slice(0,30);
  const s=await site(env);
  if(!s)return new Response("Shop not set up",{status:503});
  const items=(Array.isArray(b.items)?b.items:[]).slice(0,50).map(n=>{const p=s.products.find(p=>p[0]===String(n).split(" | ")[0]);return p&&[String(n).slice(0,200),p[2]]}).filter(Boolean);
  if(!name||!phone||!items.length)return new Response("Missing details",{status:400});
  await (await db(env)).prepare("INSERT INTO orders(at,name,phone,items,total,status) VALUES(?,?,?,?,?,'New')")
    .bind(new Date().toISOString(),name,phone,items.map(p=>p[0]).join(", "),items.reduce((t,p)=>t+p[1],0)).run();
  return Response.json({ok:true});
}
