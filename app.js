const $=id=>document.getElementById(id);
let S=JSON.parse(localStorage.getItem("fbp")||"{}"); S.log=S.log||[]; S.spent=S.spent||0; S.lang=S.lang||(navigator.language||"en").slice(0,2);
if(!L[S.lang]) S.lang="en";
const save=()=>localStorage.setItem("fbp",JSON.stringify(S));
const t=k=>L[S.lang][KEYS.indexOf(k)+1];
const money=n=>Math.round(n).toLocaleString(S.lang==="en"?"en-IN":S.lang);
const today=()=>new Date().toISOString().slice(0,10);
function texts(){
 document.documentElement.lang=S.lang; document.documentElement.dir=RTL.includes(S.lang)?"rtl":"ltr";
 const m={title:"title",inc:"inc",bal:"bal",fix:"fix",mem:"mem",need:"need",want:"want",sav:"sav",spent:"spent",use:"use",lim:"lim",key:"key"};
 for(const k in m) $("t_"+k).textContent=t(m[k]);
 $("make").textContent=t("make"); $("addspend").textContent=t("add"); $("est").textContent=t("est");
 $("txt").placeholder=t("hint"); document.title=t("title");
 if(S.plan) plan(); renderLog()}
function plan(){
 const I=+S.inc||0,F=+S.fix||0,days=new Date(new Date().getFullYear(),new Date().getMonth()+1,0).getDate();
 let need=Math.max(I*.5,F),rest=Math.max(I-need,0);
 let want=need>I*.5?rest*.6:I*.3, sav=need>I*.5?rest*.4:I*.2;
 const share=[need,want,sav].map(x=>I?x/I*100:0);
 [["b1",0],["b2",1],["b3",2]].forEach(([id,i])=>$(id).style.width=share[i]+"%");
 $("v1").textContent=money(need);$("v2").textContent=money(want);$("v3").textContent=money(sav);
 const free=Math.max(need-F,0)+want, lim=free/days; S.limit=lim; $("limv").textContent="₹"+money(lim);
 const a=$("advice"); const cls=F>I?"bad":(F>I*.5?"tight":""); a.className=cls;
 a.textContent=t(F>I?"def":F>I*.5?"tight":"ok");
 $("plan").hidden=false; const pct=Math.min(100,S.spent/Math.max(free,1)*100);
 $("spentv").textContent="₹"+money(S.spent); $("spmeter").style.width=pct+"%"; $("spmeter").style.background=pct>90?"var(--chili)":"var(--leaf)"}
function renderLog(){
 const day=S.log.filter(x=>x.d===today()), sum={};
 day.forEach(x=>sum[x.kind]=(sum[x.kind]||0)+x.amount);
 $("totals").innerHTML=`<span>${t("today")}</span>`+Object.entries(sum).map(([k,v])=>`<span><b>${+v.toFixed(1)}</b> ${k==="water"?"L":k}</span>`).join("");
 const ul=$("log"); ul.innerHTML="";
 S.log.slice().reverse().slice(0,30).forEach(x=>{const li=document.createElement("li");
  li.innerHTML=`<span>${x.emoji||"•"}</span><span class="n"></span><b>${x.amount} ${x.kind==="water"?"L":x.kind}</b><button class="x" aria-label="delete">✕</button>`;
  li.querySelector(".n").textContent=x.label+"  ("+x.d+")";
  li.querySelector(".x").onclick=()=>{S.log=S.log.filter(y=>y!==x);save();renderLog()}; ul.append(li)})}
$("lang").innerHTML=Object.keys(L).map(c=>`<option value="${c}">${L[c][0]}</option>`).join("");
$("lang").value=S.lang; $("lang").onchange=e=>{S.lang=e.target.value;save();texts()};
["inc","bal","fix","mem"].forEach(k=>{ if(S[k]!==undefined) $(k).value=S[k]});
if(S.key) $("key").value=S.key;
$("make").onclick=()=>{["inc","bal","fix","mem"].forEach(k=>S[k]=$(k).value);S.plan=true;save();plan()};
$("addspend").onclick=()=>{S.spent+= +$("amt").value||0;$("amt").value="";save();plan()};
$("est").onclick=async()=>{
 const text=$("txt").value.trim(); if(!text) return; const btn=$("est"); btn.disabled=true;
 let items=[]; const key=$("key").value.trim(); S.key=key;
 try{ items=key?await estimateAI(text,key,S.lang):estimateLocal(text)}catch(e){items=estimateLocal(text)}
 if(!items.length) items=estimateLocal(text);
 items.forEach(i=>S.log.push({...i,d:today()})); $("txt").value=""; save(); renderLog(); btn.disabled=false};
texts();
