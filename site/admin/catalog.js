// Catalog import and product editor that follow the catalog_products.csv columns.
const CSV_COLS=["handleId","fieldType","name","description","productImageUrl","collection","sku","ribbon","price","surcharge","visible","discountMode","discountValue","inventory","weight","cost"];
for(let i=1;i<=6;i++)CSV_COLS.push("productOptionName"+i,"productOptionType"+i,"productOptionDescription"+i);
for(let i=1;i<=6;i++)CSV_COLS.push("additionalInfoTitle"+i,"additionalInfoDescription"+i);
CSV_COLS.push("customTextField1","customTextCharLimit1","customTextMandatory1","customTextField2","customTextCharLimit2","customTextMandatory2","brand","name_ka","description_ka");
const str=v=>String(v??"").trim();
const plain=h=>{const d=new DOMParser().parseFromString(str(h).replace(/<\/(p|li|div)>|<br\s*\/?>/gi,"$&\n"),"text/html");return d.body.textContent.replace(/\n{3,}/g,"\n\n").trim()};
const images=v=>str(v).split(";").map(str).filter(Boolean).map(u=>/^(https:\/\/|\/api\/photo\/)/.test(u)?u:"https://static.wixstatic.com/media/"+u);
function reprice(p){const x=p[6],base=+x.base||0,v=+x.value||0;
const sale=Math.max(0,Math.round((x.mode==="PERCENT"?base*(1-v/100):base-v)*100)/100);
p[2]=sale;p[3]=sale<base?base:0}

function importRows(rows){let add=0,up=0;const bad=[];
rows.forEach((r,i)=>{
if(str(r.fieldType)&&str(r.fieldType)!=="Product")return;
const name=str(r.name),id=str(r.handleId),base=Number(r.price);
if(id==="sample")return;
const cats=str(r.collection).split(";").map(str);
const known=CATS().map(c=>c[0]).filter(c=>cats.some(k=>k.toLowerCase()===c.toLowerCase()));
if(!name||!(base>0)||!known.length){bad.push(i+2);return}
let p=S.products.find(p=>id&&p[6]?.id===id)||S.products.find(p=>p[0]===name);
if(p)up++;else{p=["",known[0],0,0,"","",{}];S.products.push(p);add++}
const x=p[6]||(p[6]={}),pics=images(r.productImageUrl);
p[0]=name;p[1]=known[0];p[4]=cats.includes("Best Sellers")?"best":p[4]==="best"?"":p[4];
if(pics.length){p[5]=pics[0];x.photos=pics.slice(1)}
Object.assign(x,{id,cats:known,base,mode:str(r.discountMode)==="AMOUNT"?"AMOUNT":"PERCENT",value:+r.discountValue||0,
desc:plain(r.description),sku:str(r.sku),ribbon:str(r.ribbon),brand:str(r.brand),weight:+r.weight||0,cost:+r.cost||0,
hidden:str(r.visible).toLowerCase()==="false",out:str(r.inventory).toLowerCase()==="outofstock",options:[],info:[]});
if(str(r.name_ka))x.ka=str(r.name_ka);if(str(r.description_ka))x.descKa=plain(r.description_ka);
for(let n=1;n<=6;n++){
const on=str(r["productOptionName"+n]);if(on)x.options.push({name:on,type:str(r["productOptionType"+n]),values:str(r["productOptionDescription"+n])});
const t=str(r["additionalInfoTitle"+n]);if(t)x.info.push({title:t,text:plain(r["additionalInfoDescription"+n])})}
reprice(p)});
if(add+up)change();
return T(`დაემატა ${add}, განახლდა ${up}. `,`Added ${add}, updated ${up}. `)+(bad.length?T("გამოტოვებული ხაზები: ","Skipped rows: ")+bad.join(", ")+". ":"")+T("შეამოწმეთ და დააჭირეთ „შენახვას“.","Check, then press Save.")}

function importPage(v){
const h=head(v,T("პროდუქტების იმპორტი","Import products"));btn(h,T("შენახვა","Save"),save,"main");
const c=card(v,T("1. შაბლონი","1. Template"));
const sample={handleId:"sample",fieldType:"Product",name:"Sample Ring",description:"Silver plated",collection:"Best Sellers;Jewelry",sku:"0001",price:25,visible:"true",discountMode:"PERCENT",discountValue:0,inventory:"InStock"};
for(const type of["csv","xlsx"])btn(c,type.toUpperCase(),()=>{if(!window.XLSX)return alert("XLSX?");
const w=XLSX.utils.book_new();XLSX.utils.book_append_sheet(w,XLSX.utils.json_to_sheet([sample],{header:CSV_COLS}),"products");XLSX.writeFile(w,"catalog_products."+type)});
const u=card(v,T("2. ატვირთეთ CSV ან Excel","2. Upload CSV or Excel"));
const lab=el("label",{},u),clear=el("input",{type:"checkbox"},lab);lab.append(T(" ჯერ წაიშალოს არსებული პროდუქტები"," Remove existing products first"));
const file=el("input",{type:"file",accept:".csv,.xlsx"},u),out=el("p",{},u);
file.onchange=async()=>{try{const f=file.files[0];if(!f)return;
const w=/\.csv$/i.test(f.name)?XLSX.read((await f.text()).replace(/^\uFEFF/,""),{type:"string",raw:true}):XLSX.read(await f.arrayBuffer());
const rows=XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]],{defval:""});
if(!rows.length||!("name" in rows[0])||!("price" in rows[0]))throw 0;
if(clear.checked){S.products.length=0;change()}
out.textContent=importRows(rows)}catch(e){out.textContent=T("ფაილი ვერ წაიკითხა. გამოიყენეთ შაბლონი.","Couldn’t read the file. Use the template.")}file.value=""}}

function editor(v,p){
const x=p[6]||(p[6]={});x.base??=p[3]||p[2];x.mode??="AMOUNT";x.value??=p[3]?p[3]-p[2]:0;x.cats??=[p[1]];x.options??=[];x.info??=[];
const h=head(v,p[0]||T("ახალი პროდუქტი","New product"));
btn(h,T("← სია","← List"),()=>{edit=null;render()});
btn(h,T("წაშლა","Delete"),()=>{if(!confirm(T("წავშალო?","Delete?")))return;S.products.splice(S.products.indexOf(p),1);edit=null;change();render()});
btn(h,T("შენახვა","Save"),save,"main");
const cols=el("div",{className:"cols"},v),L=el("div",{},cols),R=el("div",{},cols);
const g=el("div",{className:"photos"},card(L,T("ფოტოები","Images"))),all=[p[5],...(x.photos||[])].filter(Boolean);
const set=a=>{p[5]=a[0]||"";x.photos=a.slice(1);change();render()};
all.forEach((u,i)=>{const d=el("div",{},g);el("img",{src:u,alt:""},d);el("br",{},d);if(i)btn(d,"★",()=>set([u,...all.filter((_,j)=>j!==i)]));btn(d,"✕",()=>set(all.filter((_,j)=>j!==i)))});
el("input",{type:"file",accept:"image/*",multiple:true,onchange:async e=>{try{const a=[...all];for(const f of e.target.files)a.push(await shrink(f));set(a)}catch(err){alert("JPG / PNG")}}},g);
const i=card(L,T("ინფორმაცია","Product info"));
field(i,T("სახელი","Name"),p,0);field(i,T("სახელი (ქართ.)","Name (Georgian)"),x,"ka");field(i,"Ribbon",x,"ribbon");
field(i,T("აღწერა","Description"),x,"desc","area");field(i,T("აღწერა (ქართ.)","Description (Georgian)"),x,"descKa","area");
const pr=card(L,T("ფასი","Pricing"));
const inputs=[field(pr,T("ფასი ₾","Price ₾"),x,"base","number")];
el("div",{},pr,T("ფასდაკლების ტიპი","Discount mode"));
const mode=select(pr,[["PERCENT","%"],["AMOUNT","₾"]],x.mode,m=>{x.mode=m;change();calc()});
inputs.push(field(pr,T("ფასდაკლება","Discount value"),x,"value","number"),field(pr,T("თვითღირებულება ₾","Cost of goods ₾"),x,"cost","number"));
const res=el("p",{},pr);
function calc(){reprice(p);const profit=p[2]-(+x.cost||0);res.textContent=T("გასაყიდი ფასი: ","Sale price: ")+p[2]+" ₾ · "+T("მოგება: ","Profit: ")+profit.toFixed(2)+" ₾"+(p[2]?` (${Math.round(profit/p[2]*100)}%)`:"")}
for(const n of inputs)n.addEventListener("input",calc);calc();
function group(title,list,keys,blank){const c=card(L,title);
list.forEach((o,n)=>{for(const[k,label,type]of keys)field(c,label,o,k,type);btn(c,T("✕ წაშლა","✕ Remove"),()=>{list.splice(n,1);change();render()})});
if(list.length<6)btn(c,T("+ დამატება","+ Add"),()=>{list.push({...blank});change();render()})}
group(T("პროდუქტის ვარიანტები","Product options"),x.options,[["name",T("დასახელება","Option name")],["type",T("ტიპი (COLOR ან DROP_DOWN)","Type (COLOR or DROP_DOWN)")],["values",T("მნიშვნელობები: #000000:Black;#ffffff:White","Values: #000000:Black;#ffffff:White"),"area"]],{name:"",type:"DROP_DOWN",values:""});
group(T("დამატებითი ინფორმაცია","Additional info"),x.info,[["title",T("სათაური","Title")],["text",T("ტექსტი","Text"),"area"]],{title:"",text:""});
const inv=card(L,T("მარაგი და მიწოდება","Inventory and shipping"));field(inv,"SKU",x,"sku");field(inv,T("წონა (კგ)","Weight (kg)"),x,"weight","number");field(inv,T("ამოიწურა","Out of stock"),x,"out","checkbox");
field(card(R,T("ხილვადობა","Visibility")),T("დამალვა საიტიდან","Hide from store"),x,"hidden","checkbox");
const cc=card(R,T("კატეგორიები","Collections"));
for(const[k,label]of CATS()){const l=el("label",{},cc),b=el("input",{type:"checkbox",checked:x.cats.includes(k)},l);l.append(" "+label);
b.onchange=()=>{x.cats=b.checked?[...x.cats,k]:x.cats.filter(c=>c!==k);if(!x.cats.length){x.cats=[k];b.checked=true}p[1]=x.cats[0];change()}}
const bl=el("label",{},cc),bb=el("input",{type:"checkbox",checked:p[4]==="best"},bl);bl.append(T(" ბესტსელერი"," Best seller"));bb.onchange=()=>{p[4]=bb.checked?"best":"";change()};
field(card(R,T("ბრენდი","Brand")),T("ბრენდი","Brand"),x,"brand")}
