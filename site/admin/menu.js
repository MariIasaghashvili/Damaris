// Menu settings: which categories show, their names and order.
const MENU_DEF=[{key:"jewelry",cat:"Jewelry",ka:"სამკაული",en:"Jewelry"},{key:"accessories",cat:"Accessories",ka:"აქსესუარები",en:"Accessories"},{key:"clothing",cat:"Clothing",ka:"ტანსაცმელი",en:"Clothing"},{key:"matching-sets",cat:"Matching Sets",ka:"კომპლექტები",en:"Matching Sets"},{key:"about",ka:"ჩვენ შესახებ",en:"About Us"}];
function menuPage(v){
if(!S.menu?.length)S.menu=MENU_DEF.map(m=>({...m}));
const h=head(v,T("საიტის მენიუ","Site menu"));btn(h,T("შენახვა","Save"),save,"main");
S.menu.forEach((m,i)=>{const c=card(v);
const l=el("label",{},c),b=el("input",{type:"checkbox",checked:m.show!==false},l);l.append(T(" ჩანდეს მენიუში"," Show in menu"));b.onchange=()=>{m.show=b.checked;change()};
field(c,T("სახელი (ქართ.)","Name (Georgian)"),m,"ka");field(c,T("სახელი (ინგლ.)","Name (English)"),m,"en");
const move=d=>{const j=i+d;if(j<0||j>=S.menu.length)return;[S.menu[i],S.menu[j]]=[S.menu[j],S.menu[i]];change();render()};
btn(c,"↑",()=>move(-1));btn(c,"↓",()=>move(1))})}
const renderBase=render;
render=function(){
const mine=tab==="menu";if(mine)tab="home";renderBase();if(mine)tab="menu";
const a=$("aside"),b=btn(a,T("მენიუ","Menu"),()=>go("menu"),mine?"on":"");a.insertBefore(b,a.querySelector("hr"));
if(mine){[...a.querySelectorAll("button")].forEach(x=>x.classList.toggle("on",x===b));const v=$("section");v.textContent="";menuPage(v)}};
if(!$("#app").hidden)render();
