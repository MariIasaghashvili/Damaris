import {db} from "../../_db.js";
export async function onRequestGet({env}){
  return Response.json((await (await db(env)).prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 200").all()).results);
}
export async function onRequestPost({env,request}){
  const {id,status}=await request.json();
  await (await db(env)).prepare("UPDATE orders SET status=? WHERE id=?").bind(status,id).run();
  return Response.json({ok:true});
}
