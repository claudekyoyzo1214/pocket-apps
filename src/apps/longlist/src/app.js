(function(){
"use strict";
const HEAD='<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Longlist Media Tracker</title>\n<meta name="claude:search" content="Longlist is a tracker for everything you watch, read and listen to: anime, movies, series, manga, audiobooks and books. Add a title, set its status, count episodes or chapters by season, rate it on a 10-point scale, search, filter, see stats and export a backup. It looks like a yellow legal pad with ruled rows, coloured tabs for each medium and tall condensed numbers. Also known as a watchlist, reading list or media library manager.">\n<link rel="artifact-thumbnail" href="thumb.png">\n<link rel="preconnect" href="https://fonts.googleapis.com">\n<link href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@800;900&family=Schibsted+Grotesk:wght@400;600;700&display=swap" rel="stylesheet">\n';
const compose=(css,js,st)=>'<!DOCTYPE html>\n<html lang="en">\n<head>\n'+HEAD+'<style id="css">'+css+'</style>\n</head>\n<body>\n<div id="root"></div>\n<div id="toast" role="status"></div>\n<script type="application/json" id="state">'+JSON.stringify(st).replace(/</g,"\\u003c")+'</scr'+'ipt>\n<script id="app">'+js+'</scr'+'ipt>\n</body>\n</html>\n';
if(typeof document==="undefined"){module.exports=compose;return}

const $=id=>document.getElementById(id);
const el=(t,a={},...k)=>{const n=document.createElement(t);for(const[p,v]of Object.entries(a)){if(p==="class")n.className=v;else if(p==="text")n.textContent=v;else if(p.startsWith("on"))n.addEventListener(p.slice(2),v);else if(v!==false&&v!=null)n.setAttribute(p,v===true?"":v)}k.flat().forEach(c=>c!=null&&n.append(c));return n};
let toastT;const toast=m=>{const t=$("toast");t.textContent=m;t.style.display="block";clearTimeout(toastT);toastT=setTimeout(()=>t.style.display="none",3800)};

const LOGO="<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 120\" role=\"img\" aria-hidden=\"true\"><rect width=\"120\" height=\"120\" rx=\"27\" fill=\"#f7f1cf\" stroke=\"#1a1c3a\" stroke-width=\"3\"/><path d=\"M34 3v114\" stroke=\"#d42a62\" stroke-width=\"3\"/><path d=\"M48 38h50M48 60h38M48 82h20\" stroke=\"#1a1c3a\" stroke-width=\"8\" stroke-linecap=\"round\"/><path d=\"M74 84l10 11 20-25\" fill=\"none\" stroke=\"#d42a62\" stroke-width=\"9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>";
const TYPES={anime:["Anime","episodes",true],movie:["Movie","",false],series:["Series","episodes",true],manga:["Manga","chapters",false],audiobook:["Audiobook","chapters",false],book:["Book","pages",false]};
const STATUS={current:"In progress",planned:"Planned",done:"Finished",paused:"On hold",dropped:"Dropped"};
const word=r=>r>=9?"Outstanding":r>=7.5?"Great":r>=6?"Good":r>=4?"Mixed":"Poor";

// ---------- state: saved into the page itself when possible, and mirrored in this browser ----------
let state={rev:0,items:[]};
try{state=JSON.parse($("state").textContent)}catch(e){}
try{const loc=JSON.parse(localStorage.getItem("longlist.v1")||"null");if(loc&&loc.rev>state.rev&&Array.isArray(loc.items))state=loc}catch(e){}
let art=null,dl=null,syncNote="Saved in this browser",pubT=null,dirty=false,editing=null;
try{if(window.claude&&window.claude.use){window.claude.use("artifact").then(a=>{art=a;if(a){syncNote="Saved";paintSync()}}).catch(()=>{});window.claude.use("downloads").then(d=>{dl=d}).catch(()=>{})}}catch(e){}
const paintSync=()=>{const s=$("sync");if(s)s.textContent=dirty&&art?"Saving…":syncNote};
function changed(){
  state.rev=Date.now();dirty=true;try{localStorage.setItem("longlist.v1",JSON.stringify(state))}catch(e){}
  clearTimeout(pubT);pubT=setTimeout(publish,7000);paintSync();
}
async function publish(){
  if(!art||!dirty)return;if(editing){pubT=setTimeout(publish,4000);return}
  try{dirty=false;await art.publish(compose($("css").textContent,$("app").textContent,state))}
  catch(e){const c=e&&e.code;if(c==="not_granted"||c==="not_writer"||c==="unavailable"){art=null;syncNote="Saved in this browser"}else if(c!=="conflict"){dirty=true;clearTimeout(pubT);pubT=setTimeout(publish,15000)}paintSync()}
}

// ---------- view state ----------
let ui={type:"all",status:"all",sort:"updated",q:"",tab:"list"};
const hot=window.claude&&window.claude.hot;
function shown(){
  const q=ui.q.trim().toLowerCase();let l=state.items.filter(x=>(ui.type==="all"||x.type===ui.type)&&(ui.status==="all"||(ui.status==="fav"?x.fav:x.status===ui.status))&&(!q||(x.title+" "+(x.notes||"")).toLowerCase().includes(q)));
  l.sort((a,b)=>ui.sort==="title"?a.title.localeCompare(b.title):ui.sort==="rating"?(b.rating||0)-(a.rating||0)||b.updated-a.updated:b.updated-a.updated);return l;
}
function progress(x){const[,unit,seasons]=TYPES[x.type];if(!unit)return"";const s=seasons&&x.season?"Season "+x.season+" · ":"";return s+(x.total?x.done+" / "+x.total+" "+unit:x.done?x.done+" "+unit:"No "+unit+" counted yet")}
function row(x){
  const[label,unit]=TYPES[x.type],pct=x.status==="done"?100:x.total?Math.min(100,x.done/x.total*100):0;
  const li=el("li",{class:"rowi"});
  li.append(el("div",{},el("h3",{},el("span",{class:"tab",style:"background:var(--"+x.type+")",text:label}),x.title,x.fav?" ★":"",x.example?el("span",{class:"ex",text:"Example"}):null),
      el("p",{class:"meta num",text:STATUS[x.status]+(progress(x)?" · "+progress(x):"")}),
      unit||x.status==="done"?el("div",{class:"bar"},el("i",{style:"width:"+pct+"%;background:var(--"+x.type+")"})):null,
      x.notes?el("p",{class:"meta",text:x.notes}):null),
    x.rating?el("div",{class:"score num"},x.rating.toFixed(1),el("small",{text:word(x.rating)})):el("div",{class:"score",style:"opacity:.3"},"–",el("small",{text:"Not rated"})),
    el("div",{class:"acts"},
      unit&&x.status!=="done"?el("button",{class:"plus","aria-label":"Add one to "+x.title,onclick:()=>{x.done++;x.updated=Date.now();if(x.status==="planned"||x.status==="paused")x.status="current";if(x.total&&x.done>=x.total){x.done=x.total;x.status="done";toast("Finished "+x.title)}changed();render()},text:"+1 "+unit.replace(/s$/,"")}):null,
      !unit&&x.status!=="done"?el("button",{class:"plus",onclick:()=>{x.status="done";x.updated=Date.now();changed();render()},text:"Mark watched"}):null,
      el("button",{onclick:()=>{editing=x.id;render();window.scrollTo(0,0)},text:"Edit"})));
  return li;
}
function form(x){
  const isNew=!x,d=x?{...x}:{id:"i"+Date.now().toString(36),type:ui.type!=="all"?ui.type:"anime",title:"",status:"planned",season:1,done:0,total:0,rating:0,notes:"",fav:false,updated:0};
  const f=el("div",{class:"form"}),inp=(id,a)=>el("input",{id,autocomplete:"off",...a});
  const title=inp("fTitle",{type:"text",value:d.title,placeholder:"Title"}),type=el("select",{id:"fType"},Object.entries(TYPES).map(([k,v])=>el("option",{value:k,selected:d.type===k,text:v[0]}))),
    status=el("select",{id:"fStatus"},Object.entries(STATUS).map(([k,v])=>el("option",{value:k,selected:d.status===k,text:v}))),
    season=inp("fSeason",{type:"number",inputmode:"numeric",min:0,value:d.season||""}),done=inp("fDone",{type:"number",inputmode:"numeric",min:0,value:d.done||0}),total=inp("fTotal",{type:"number",inputmode:"numeric",min:0,value:d.total||""}),
    rate=inp("fRate",{type:"range",min:0,max:10,step:.1,value:d.rating||0,"aria-label":"Rating out of 10"}),rateOut=el("b",{class:"num"}),rateWord=el("span",{class:"muted small"}),
    notes=el("textarea",{id:"fNotes",placeholder:"Where you left off, who recommended it, what you thought"}),fav=inp("fFav",{type:"checkbox",checked:d.fav,style:"width:22px;min-height:22px"});
  notes.value=d.notes||"";
  const seasonBox=el("label",{for:"fSeason"},"Season",season),doneBox=el("label",{for:"fDone"},el("span",{id:"doneLbl"}),done),totalBox=el("label",{for:"fTotal"},el("span",{id:"totLbl"}),total),prog=el("div",{class:"two"},doneBox,totalBox);
  const sync=()=>{const[,unit,seasons]=TYPES[type.value];seasonBox.hidden=!seasons;prog.hidden=!unit;doneBox.firstChild.textContent=unit?unit[0].toUpperCase()+unit.slice(1)+" done":"";totalBox.firstChild.textContent="Total "+unit;
    const r=+rate.value;rateOut.textContent=r?r.toFixed(1):"–";rateWord.textContent=r?word(r):"Not rated. Slide to rate."};
  type.onchange=rate.oninput=sync;sync();
  let sure=false;
  f.append(el("h2",{style:"font-size:28px",text:isNew?"Add a title":"Edit title"}),el("label",{for:"fTitle"},"Title",title),
    el("div",{class:"two"},el("label",{for:"fType"},"Kind",type),el("label",{for:"fStatus"},"Status",status)),seasonBox,prog,
    el("div",{},el("div",{style:"font-size:13.5px;font-weight:700"},"Rating out of 10"),el("div",{class:"rate"},rate,rateOut),rateWord),
    el("label",{for:"fNotes"},"Notes",notes),el("label",{for:"fFav",style:"flex-direction:row;align-items:center;gap:10px"},fav,"Mark as a favourite"),
    el("div",{style:"display:flex;gap:8px;flex-wrap:wrap"},
      el("button",{class:"btn primary",onclick:()=>{
        const t=title.value.trim();if(!t){toast("Give it a title first.");title.focus();return}
        const[,unit,seasons]=TYPES[type.value];Object.assign(d,{title:t.slice(0,160),type:type.value,status:status.value,season:seasons?Math.max(0,season.value|0):0,done:unit?Math.max(0,done.value|0):0,total:unit?Math.max(0,total.value|0):0,rating:Math.round(+rate.value*10)/10,notes:notes.value.trim().slice(0,600),fav:fav.checked,updated:Date.now()});
        if(d.total&&d.done>=d.total&&d.status==="current"){d.done=d.total;d.status="done"}delete d.example;
        if(isNew)state.items.push(d);else Object.assign(x,d),delete x.example;editing=null;changed();render();toast(isNew?"Added to your list":"Saved")},text:isNew?"Add to list":"Save changes"}),
      el("button",{class:"btn",onclick:()=>{editing=null;render()},text:"Cancel"}),
      isNew?null:el("button",{class:"btn danger",onclick:e=>{if(!sure){sure=true;e.target.textContent="Tap again to delete";return}state.items=state.items.filter(i=>i!==x);editing=null;changed();render();toast("Deleted")},text:"Delete"})));
  return f;
}
function stats(){
  const it=state.items,box=el("div",{}),max=Math.max(1,...Object.keys(TYPES).map(k=>it.filter(x=>x.type===k).length));
  box.append(el("h2",{style:"font-size:24px;margin-bottom:6px",text:"By kind"}));
  Object.entries(TYPES).forEach(([k,v])=>{const n=it.filter(x=>x.type===k).length;box.append(el("div",{class:"stat"},el("span",{text:v[0]}),el("div",{},el("i",{style:"width:"+(n/max*100)+"%;background:var(--"+k+")"})),el("b",{class:"num",text:n})))});
  const rated=it.filter(x=>x.rating),buckets=[[9,10.1,"9 to 10"],[7.5,9,"7.5 to 8.9"],[6,7.5,"6 to 7.4"],[4,6,"4 to 5.9"],[0.1,4,"Under 4"]],m2=Math.max(1,...buckets.map(b=>rated.filter(x=>x.rating>=b[0]&&x.rating<b[1]).length));
  box.append(el("h2",{style:"font-size:24px;margin:18px 0 6px",text:"Your ratings"}));
  if(!rated.length)box.append(el("p",{class:"muted",text:"Nothing rated yet. Open a title and slide the rating."}));
  else buckets.forEach(b=>{const n=rated.filter(x=>x.rating>=b[0]&&x.rating<b[1]).length;box.append(el("div",{class:"stat"},el("span",{class:"num",text:b[2]}),el("div",{},el("i",{style:"width:"+(n/m2*100)+"%;background:var(--ink)"})),el("b",{class:"num",text:n})))});
  const units=it.reduce((a,x)=>{const u=TYPES[x.type][1];if(u)a[u]=(a[u]||0)+(x.done||0);return a},{});
  box.append(el("h2",{style:"font-size:24px;margin:18px 0 6px",text:"Counted so far"}),el("p",{class:"num",style:"margin:0",text:Object.entries(units).filter(e=>e[1]).map(([u,n])=>n+" "+u).join(" · ")||"Nothing counted yet."}));
  return box;
}
async function backup(){
  const data=JSON.stringify({app:"longlist",version:1,exported:new Date().toISOString(),items:state.items},null,1);
  if(!dl){toast("Saving files is not available in this view.");return}
  try{await dl.save({filename:"longlist-backup.json",data});toast("Backup saved")}catch(e){toast(e&&e.code==="declined"?"Backup cancelled.":"Could not save the backup.")}
}
function render(){
  const r=$("root");r.textContent="";const it=state.items,pad=el("div",{class:"pad"});r.append(pad);
  if(hot&&hot.snapshot)try{hot.snapshot(()=>ui)}catch(e){}
  pad.append(el("header",{class:"top"},(()=>{const d=el("div",{class:"logo"});d.innerHTML=LOGO;d.append(el("div",{},el("h1",{},"Long",el("i",{text:"list"})),el("p",{class:"sync",id:"sync"})));return d})(),editing?null:el("button",{class:"btn primary",onclick:()=>{editing="new";render()},text:"+ Add title"})));
  paintSync();
  if(editing){pad.append(form(editing==="new"?null:it.find(x=>x.id===editing)));return}
  const rated=it.filter(x=>x.rating);
  pad.append(el("div",{class:"sum"},[[it.filter(x=>x.status==="current").length,"In progress"],[it.filter(x=>x.status==="done").length,"Finished"],[it.filter(x=>x.status==="planned").length,"Planned"],[rated.length?(rated.reduce((a,x)=>a+x.rating,0)/rated.length).toFixed(1):"–","Average rating"]].map(([n,l])=>el("div",{},el("b",{class:"num",text:n}),el("span",{text:l})))));
  pad.append(el("div",{class:"chips",role:"group","aria-label":"View"},[["list","My list"],["stats","Stats"]].map(([k,l])=>el("button",{class:"chip","aria-pressed":ui.tab===k,onclick:()=>{ui.tab=k;render()},text:l}))));
  if(ui.tab==="stats"){pad.append(stats())}
  else{
    pad.append(el("div",{class:"chips",role:"group","aria-label":"Kind"},[["all","Everything"],...Object.entries(TYPES).map(([k,v])=>[k,v[0]==="Series"?"Series":v[0]==="Anime"||v[0]==="Manga"?v[0]:v[0]+"s"])].map(([k,l])=>el("button",{class:"chip","aria-pressed":ui.type===k,onclick:()=>{ui.type=k;render()}},k==="all"?null:el("i",{style:"background:var(--"+k+")"}),l))));
    const list=el("ul",{class:"rows",id:"rows"}),fill=()=>{list.textContent="";const l=shown();l.forEach(x=>list.append(row(x)));if(!l.length)list.append(el("li",{class:"muted",style:"padding:14px 0",text:it.length?"Nothing matches those filters.":"Your list is empty. Tap Add title to start."}))};
    pad.append(el("div",{class:"tools"},el("input",{id:"q",type:"search",placeholder:"Search your list","aria-label":"Search your list",value:ui.q,oninput:e=>{ui.q=e.target.value;fill()}}),
      el("select",{id:"fs","aria-label":"Filter by status",onchange:e=>{ui.status=e.target.value;fill()}},[["all","Any status"],...Object.entries(STATUS),["fav","Favourites"]].map(([k,l])=>el("option",{value:k,selected:ui.status===k,text:l}))),
      el("select",{id:"so","aria-label":"Sort",onchange:e=>{ui.sort=e.target.value;fill()}},[["updated","Recently updated"],["title","Title A to Z"],["rating","Highest rated"]].map(([k,l])=>el("option",{value:k,selected:ui.sort===k,text:l})))),list);
    fill();
  }
  const imp=el("input",{type:"file",id:"imp",accept:".json,application/json",hidden:true});
  imp.onchange=async()=>{const f=imp.files[0];if(!f)return;try{const j=JSON.parse(await f.text()),items=(Array.isArray(j)?j:j.items).filter(x=>x&&typeof x.title==="string"&&TYPES[x.type]&&STATUS[x.status]).map(x=>({id:String(x.id||"i"+Math.random().toString(36).slice(2)),type:x.type,title:x.title.slice(0,160),status:x.status,season:x.season|0,done:x.done|0,total:x.total|0,rating:Math.max(0,Math.min(10,+x.rating||0)),notes:String(x.notes||"").slice(0,600),fav:!!x.fav,updated:+x.updated||Date.now()}));
      if(!items.length)throw 0;const have=new Set(state.items.map(x=>x.id));let n=0;items.forEach(x=>{if(!have.has(x.id)){state.items.push(x);n++}});changed();render();toast(n+" titles added from the backup")}catch(e){toast("That file is not a Longlist backup.")}};
  pad.append(el("div",{class:"foot"},el("button",{class:"btn",onclick:backup,text:"Save a backup"}),el("label",{class:"btn",for:"imp",style:"display:inline-flex;align-items:center"},"Load a backup"),imp,
    it.some(x=>x.example)?el("button",{class:"btn",onclick:()=>{state.items=it.filter(x=>!x.example);changed();render()},text:"Clear the examples"}):null),
    el("p",{class:"muted small",style:"margin:0",text:"Longlist keeps track of what you watch and read. It does not play or download anything. No account, no ads."}));
}
const boot=d=>{if(d&&d.type)ui=Object.assign(ui,d);render()};
if(hot&&hot.ready)hot.ready(boot);else boot(hot&&hot.data||{});
})();
