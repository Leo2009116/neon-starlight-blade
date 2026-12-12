// Boot + wiring
(function(){
 SaveSys.load();
 const $=id=>document.getElementById(id);
 const bind=(id,fn)=>{const e=$(id);if(e)e.addEventListener("click",fn);};
 const press=(id,fn)=>{const e=$(id);if(!e)return;
  e.addEventListener("pointerdown",ev=>{if(DiySys.editing)return;ev.preventDefault();fn();});};
 try{Game.init();}catch(err){$("load-error").style.display="flex";console.error(err);}
 UI.applyLang();UI.showMenu();DiySys.applyLayout();
 const safeStart=mp=>{try{Game.start(mp);}catch(err){console.error(err);
   try{Game.state="play";UI.showGame();UI.updateHud();UI.toast("START recovered ✦");}
   catch(e2){UI.showMenu();UI.toast("START failed — reload");}}};
 bind("btn-start",()=>safeStart(false));
 bind("btn-retry",()=>safeStart(false));
 bind("btn-lang",()=>{SaveSys.data.lang=SaveSys.data.lang==="zh"?"en":"zh";SaveSys.save();UI.applyLang();});
 bind("btn-open-gacha",()=>{UI.renderGachaInfo();UI.showPanel("panel-gacha");});
 bind("btn-open-chars",()=>{UI.renderChars();UI.showPanel("panel-chars");});
 bind("btn-open-ach",()=>{UI.renderAch();UI.showPanel("panel-ach");});
 bind("btn-open-afk",()=>{UI.renderAfk();UI.showPanel("panel-afk");});
 bind("btn-open-god",()=>{UI.renderGod();UI.showPanel("panel-god");});
 bind("btn-open-online",()=>UI.showPanel("panel-online"));
 bind("btn-open-diy",()=>UI.showPanel("panel-diy"));
 document.querySelectorAll(".btn-back").forEach(b=>b.addEventListener("click",()=>UI.showMenu()));
 bind("btn-pull1",()=>UI.doPull(1));bind("btn-pull10",()=>UI.doPull(10));
 bind("btn-claim-afk",()=>{const r=Systems.claimAfk();UI.toast("+◎"+r.coins+" ◆"+r.gems);UI.renderAfk();UI.refreshWallet();});
 bind("btn-promo",()=>{if(Systems.redeemPromo($("promo-input").value.trim())){UI.toast("GOD MODE ✦");UI.renderGod();}
  else UI.toast("✕ promo code");});
 for(const k of["invincible","onehit","infult"])
  $("god-"+k).addEventListener("change",e=>{SaveSys.data.god[k]=e.target.checked;SaveSys.save();});
 bind("btn-god-coins",()=>{SaveSys.data.coins+=10000;SaveSys.save();UI.refreshWallet();});
 bind("btn-god-gems",()=>{SaveSys.data.gems+=1600;SaveSys.save();UI.refreshWallet();});
 press("btn-atk",()=>Game.attack());press("btn-dodge",()=>Game.dodge());
 press("btn-parry",()=>Game.parry());press("btn-ult",()=>Game.ultAttack());
 press("btn-camera",()=>Game.toggleCamera(true));
 bind("btn-camera-exit",()=>Game.toggleCamera(false));
 press("btn-pause",()=>{if(Game.state==="play"){Game.state="pause";UI.showPanel("pause-screen");}});
 bind("btn-resume",()=>{Game.state="play";UI.showGame();});
 bind("btn-quit",()=>{Net.close();UI.showMenu();});
 bind("btn-go-menu",()=>UI.showMenu());
 // joystick
 const joy=$("joy-zone"),knob=$("joy-knob");let joyId=null;
 const joyMove=e=>{const r=joy.getBoundingClientRect();
   let dx=(e.clientX-(r.left+r.width/2))/(r.width/2),dy=(e.clientY-(r.top+r.height/2))/(r.height/2);
   const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m;}
   Game.joy.x=dx;Game.joy.y=dy;
   knob.style.transform=`translate(${dx*38}px,${dy*38}px)`;};
 joy.addEventListener("pointerdown",e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);joyMove(e);});
 joy.addEventListener("pointermove",e=>{if(e.pointerId===joyId)joyMove(e);});
 const joyEnd=e=>{if(e.pointerId===joyId){joyId=null;Game.joy.x=Game.joy.y=0;knob.style.transform="";}};
 joy.addEventListener("pointerup",joyEnd);joy.addEventListener("pointercancel",joyEnd);
 // DIY layout editor
 bind("btn-layout-edit",()=>DiySys.openEditor());
 bind("btn-layout-save",()=>{DiySys.closeEditor(true);UI.showPanel("panel-diy");});
 bind("btn-layout-cancel",()=>{DiySys.closeEditor(false);UI.showPanel("panel-diy");});
 bind("btn-layout-reset",()=>DiySys.reset());
 $("lay-size").addEventListener("input",e=>DiySys.setSelected("scale",e.target.value));
 $("lay-opacity").addEventListener("input",e=>DiySys.setSelected("opacity",e.target.value));
 // OBJ picker (real Eve model when user supplies .obj)
 $("obj-input").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;
  try{Game.loadOBJText(await f.text());UI.toast("EVE .obj loaded ✦");}
  catch(err){UI.toast("OBJ load failed");}});
 // multiplayer
 const randCode=()=>Array.from({length:6},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random()*32)]).join("");
 Net.onEvent=m=>{
  if(m.type==="__peer_join"||m.type==="__peer_close"){UI.renderLobby();
   UI.lobbyStatus(t("waiting"));}
  else if(m.type==="__host_left"||m.type==="__closed"){
   if(Game.state==="play")UI.toast("HOST LEFT");UI.renderLobby();}
  else if(m.data&&m.data.kind==="start"){UI.toast("MATCH START ✦");safeStart(true);}
  else if(m.data&&m.data.kind==="state"){Game.remoteState=m.data;
   if(!Game.ghost){const st=SaveSys.charStats(m.data.char||"luna");
    Game.ghost=HeroFactory.build(st);Game.ghost.traverse(o=>{if(o.material){o.material=o.material.clone();
     o.material.transparent=true;o.material.opacity=0.55;}});Game.scene.add(Game.ghost);}}};
 bind("btn-create-room",async()=>{const code=randCode();UI.lobbyStatus("…");
  try{await Net.connect(code,"host");UI.lobbyStatus(t("waiting")+" "+code);UI.renderLobby();}
  catch(e){UI.lobbyStatus("✕ "+e.message);}});
 bind("btn-join-room",async()=>{const code=$("room-input").value.trim().toUpperCase();
  if(code.length<4)return;UI.lobbyStatus("…");
  try{await Net.connect(code,"client");UI.lobbyStatus(t("waiting")+" "+code);UI.renderLobby();}
  catch(e){UI.lobbyStatus("✕ "+e.message);}});
 bind("btn-start-match",()=>{Net.send({kind:"start"});safeStart(true);});
 // Hot update: poll version.json (never cached); banner -> reload into new build.
 // Previously only hardcoded ?v= + SW existed, so an open page never learned of
 // a new deploy (Cloudflare static + cached index) until manual refresh.
 let updateShown=false;
 const checkUpdate=async()=>{if(updateShown)return;
  try{const r=await fetch("version.json?ts="+Date.now(),{cache:"no-store"});
   if(!r.ok)return;const j=await r.json();
   if(j.version&&window.APP_VERSION&&j.version!==window.APP_VERSION){
    updateShown=true;$("update-banner").classList.add("show");}}catch(e){}};
 bind("btn-update-now",async()=>{
  try{if("serviceWorker" in navigator){const reg=await navigator.serviceWorker.getRegistration();
   if(reg)await reg.update();}}catch(e){}
  location.reload();});
 setTimeout(checkUpdate,4000);setInterval(checkUpdate,60000);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkUpdate();});
 if("serviceWorker" in navigator&&location.protocol.startsWith("http")){
  const hadController=!!navigator.serviceWorker.controller;let reloaded=false;
  navigator.serviceWorker.addEventListener("controllerchange",()=>{
   if(hadController&&!reloaded){reloaded=true;location.reload();}});
  navigator.serviceWorker.register("sw.js?v=20261212-fusion10").catch(()=>{});}
})();
