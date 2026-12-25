// Product details with options and additional info; multiple categories.
const base=n=>find(n.split(" | ")[0]);
const oldView=view;
view=function(){
const c=CATS[page],keep=P.map(p=>p[1]);
if(c)P.forEach(p=>{if(x(p).cats?.includes(c[0]))p[1]=c[0]});
oldView();P.forEach((p,i)=>p[1]=keep[i])};
function details(p){
const d=x(p),all=[p[5],...(d.photos||[])].filter(Boolean);
const opts=(d.options||[]).map(o=>`<p>${esc(o.name)} <select class="opt">${o.values.split(";").filter(Boolean).map(v=>`<option>${esc(v.slice(v.indexOf(":")+1))}</option>`).join("")}</select></p>`).join("");
box(`<h2>${esc(nm(p))}</h2>${d.ribbon?`<p>${esc(d.ribbon)}</p>`:""}${all.length?`<img id="big" src="${esc(all[0])}" alt="" style="width:100%;border-radius:12px"><div class="thumbs">${all.map(u=>`<img data-a="img" src="${esc(u)}" alt="">`).join("")}</div>`:""}<p>${price(p)}</p><p style="white-space:pre-line">${esc(lang==="ka"?d.descKa||d.desc||"":d.desc||"")}</p>${(d.info||[]).map(i=>`<p><b>${esc(i.title)}</b><br>${esc(i.text)}</p>`).join("")}${d.out?`<p>${T("ამოიწურა","Out of stock")}</p>`:opts+`<button class="solid" data-pick="${esc(p[0])}">${T("კალათაში","Add to cart")}</button>`}`)}
showCart=function(){
cart=cart.filter(base);
const sum=cart.reduce((s,n)=>s+base(n)[2],0);
box(`<h2>${T("თქვენი კალათა","Your cart")}</h2>`+(cart.map((n,i)=>`<div class="row"><span>${esc(nm(base(n))+n.slice(base(n)[0].length))}, ${base(n)[2]} ₾</span><button data-a="del" data-n="${i}">✕</button></div>`).join("")||T("კალათა ცარიელია.","Your cart is empty."))+
`<p>${T("ჯამი","Total")}: ${sum} ₾</p><input id="cname" placeholder="${T("სახელი","Name")}"><input id="cphone" type="tel" placeholder="${T("ტელეფონი","Phone")}"><p><a href="/terms/" target="_blank" style="text-decoration:underline">${T("შეკვეთით ეთანხმებით წესებსა და პირობებს","By ordering you accept the terms and conditions")}</a></p><button class="solid" data-a="order">${T("შეკვეთა გადახდის ვალდებულებით","Order with obligation to pay")}</button><p id="sent"></p>`)};
order=async function(){
const name=$("#cname").value.trim(),phone=$("#cphone").value.trim();
if(!name||!phone||!cart.length){$("#sent").textContent=T("დაამატეთ პროდუქტი, სახელი და ტელეფონი.","Add a product, your name and phone.");return}
const items=[...cart],total=items.reduce((s,n)=>s+base(n)[2],0);
const url="https://wa.me/995593632495?text="+encodeURIComponent(`${T("ახალი შეკვეთა","New order")}\n${items.join("\n")}\n${T("ჯამი","Total")}: ${total} ₾\n${name}, ${phone}`);
let ok=false;try{ok=(await fetch("/api/order",{method:"POST",body:JSON.stringify({name,phone,items})})).ok}catch(e){}
$("#sent").innerHTML=`<a class="btn solid" target="_blank" rel="noopener" href="${url}">${T("გაგზავნეთ WhatsApp-ით","Send on WhatsApp")}</a>`;
if(ok){cart=[];save()}};
window.addEventListener("click",e=>{
const b=e.target.closest("[data-a=open],[data-a=add],[data-pick]");if(!b)return;
e.stopPropagation();
if(b.dataset.pick){const chosen=[...document.querySelectorAll("#box .opt")].map(s=>s.value);cart.push([b.dataset.pick,...chosen].join(" | "));save();showCart();return}
const p=find(b.dataset.n);
if(b.dataset.a==="add"&&!x(p).options?.length){cart.push(p[0]);save();showCart()}else details(p)},true);
view();
