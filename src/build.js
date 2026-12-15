const fs=require("fs"),A=__dirname+"/apps/",S=__dirname+"/../";
const APPS={featherweight:["Featherweight","Video shrinker","#eef1ee","#d93a24","default"],paperclip:["Paperclip","PDF toolkit","#eceef3","#2143cf","default"],wax:["Wax","Music player","#0f1719","#0f1719","black"],longlist:["Longlist","Media tracker","#f7f1cf","#f7f1cf","default"]};
const SHIM=`<script>
// Standalone build: saving goes through the phone's share sheet or a normal download.
window.STANDALONE=true;
window.claude={use:function(n){return Promise.resolve(n==="downloads"?{save:function(o){
  var d=o.data,ext=(o.filename.split(".").pop()||"").toLowerCase(),types={mp4:"video/mp4",webm:"video/webm",pdf:"application/pdf",zip:"application/zip",txt:"text/plain",json:"application/json",jpg:"image/jpeg",png:"image/png"};
  var blob=d instanceof Blob?(d.type?d:new Blob([d],{type:types[ext]||"application/octet-stream"})):new Blob([d],{type:types[ext]||"application/octet-stream"});
  var f;try{f=new File([blob],o.filename,{type:blob.type})}catch(e){}
  if(f&&matchMedia("(pointer:coarse)").matches&&navigator.canShare&&navigator.canShare({files:[f]}))
    return navigator.share({files:[f]}).then(function(){return{status:"saved"}},function(e){if(e&&e.name==="AbortError")throw{code:"declined"};return dl()});
  return dl();
  function dl(){var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=o.filename;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},60000);return Promise.resolve({status:"saved"})}
}}:null)}};
if("serviceWorker"in navigator)addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})});
</scr`+`ipt>`;
const SW=`const C="v3",OK=/^https:\\/\\/(cdnjs\\.cloudflare\\.com|fonts\\.googleapis\\.com|fonts\\.gstatic\\.com)\\//;
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["./","manifest.webmanifest","icon-192.png"])).catch(()=>{}))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||r.headers.has("range")||!(r.url.startsWith(self.registration.scope)||OK.test(r.url)))return;
  e.respondWith(fetch(r).then(res=>{if(res&&(res.ok||res.type==="opaque")){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||(r.mode==="navigate"?caches.match("./"):Response.error()))))});
`;
const icons={};
for(const k in APPS){const[name,sub,bg,theme,bar]=APPS[k];fs.mkdirSync(S+k,{recursive:true});
  let h=fs.readFileSync(A+k+"/index.html","utf8");
  h=h.replace(/<link rel="artifact-thumbnail"[^>]*>\n?/,"").replace(/<meta name="claude:search"[^>]*>\n?/,"").replace(/<title>[^<]*<\/title>/,"<title>"+name+"</title>");
  const head=`<link rel="manifest" href="manifest.webmanifest">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="${name}">\n<meta name="apple-mobile-web-app-status-bar-style" content="${bar}">\n<meta name="theme-color" content="${theme}">\n<link rel="apple-touch-icon" sizes="180x180" href="icon-180.png?v=5">\n<link rel="apple-touch-icon-precomposed" sizes="180x180" href="icon-180.png?v=5">\n<link rel="icon" type="image/png" href="icon-192.png">\n<meta name="description" content="${name}: ${sub.toLowerCase()} that runs on your device.">\n`;
  if(!/<\/head>/.test(h)||!/<body>/.test(h))throw new Error(k);
  h=h.replace("</head>",()=>head+"</head>").replace("<body>",()=>"<body>\n"+SHIM);
  h=h.split("Saved in this browser").join("Saved on this device");
  fs.writeFileSync(S+k+"/index.html",h);fs.writeFileSync(S+k+"/sw.js",SW);
  fs.writeFileSync(S+k+"/manifest.webmanifest",JSON.stringify({name,short_name:name,description:sub,start_url:"./",scope:"./",display:"standalone",background_color:bg,theme_color:theme,icons:[{src:"icon-192.png",sizes:"192x192",type:"image/png"},{src:"icon-180.png",sizes:"180x180",type:"image/png"},{src:"icon-512.png",sizes:"512x512",type:"image/png"},{src:"icon-512.png",sizes:"512x512",type:"image/png",purpose:"maskable"}]},null,1));
  const m=fs.readFileSync(A+k+"/thumb.html","utf8").match(/<svg[\s\S]*<\/svg>/)[0].replace('rx="27"','rx="0"').replace(/ stroke="#(3b2a24|1a1c3a)" stroke-width="[23]"\/>/,"/>");
  icons[k]=m;
}
// The old music player's address now just sends people to Wax, so a home-screen icon made for it still opens something.
// Its service worker is replaced by one that removes itself and its saved copy of the old app.
fs.mkdirSync(S+"nightjar",{recursive:true});
fs.writeFileSync(S+"nightjar/index.html",`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Wax</title><meta http-equiv="refresh" content="0;url=../wax/"><style>body{margin:0;font:17px/1.45 system-ui,-apple-system,sans-serif;background:#0f1719;color:#e9efe8;display:grid;place-items:center;height:100vh}a{color:#f2d16b}</style></head><body><p>This player has been replaced. <a href="../wax/">Open Wax</a></p><script>try{navigator.serviceWorker&&navigator.serviceWorker.getRegistrations().then(function(r){r.forEach(function(x){x.unregister()})})}catch(e){}location.replace("../wax/")</scr`+`ipt></body></html>`);
fs.writeFileSync(S+"nightjar/sw.js",`self.addEventListener("install",()=>self.skipWaiting());self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.map(x=>caches.delete(x)))).then(()=>self.registration.unregister()).then(()=>self.clients.matchAll()).then(c=>c.forEach(x=>x.navigate(x.url)))));\n`);
fs.writeFileSync(S+"index.html",`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Pocket apps</title>
<style>body{margin:0;font:17px/1.45 system-ui,-apple-system,sans-serif;background:#f2f2f4;color:#15161c}@media(prefers-color-scheme:dark){body{background:#111216;color:#eee}a{background:#1c1d24!important;color:#eee!important}}
main{max-width:520px;margin:0 auto;padding:28px 16px 60px}h1{font-size:30px;margin:0 0 6px}p{margin:0 0 18px;opacity:.75}a{display:flex;gap:14px;align-items:center;background:#fff;color:#15161c;text-decoration:none;border-radius:18px;padding:12px;margin-bottom:10px}
a img{width:60px;height:60px;border-radius:14px}a b{display:block;font-size:19px}a span{opacity:.7;font-size:15px}ol{padding-left:22px}li{margin-bottom:6px}</style></head><body><main>
<h1>Pocket apps</h1><p>Four free apps that run on your device. No ads, no account, nothing uploaded.</p>
${Object.entries(APPS).map(([k,v])=>`<a href="${k}/"><img src="${k}/icon-192.png" alt=""><div><b>${v[0]}</b><span>${v[1]}</span></div></a>`).join("\n")}
<h2 style="font-size:20px;margin-top:26px">Put one on your iPhone home screen</h2><ol><li>Open this page in Safari and tap an app.</li><li>Tap the Share button.</li><li>Tap Add to Home Screen, then Add.</li></ol>
</main></body></html>`);
