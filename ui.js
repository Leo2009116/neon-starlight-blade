// UI panels: menu, gacha, characters/constellations, achievements, AFK, god, lobby
const UI={
 el(id){return document.getElementById(id);},
 toast(msg){const e=this.el("toast");e.textContent=msg;e.classList.add("show");
  clearTimeout(this._toastT);this._toastT=setTimeout(()=>e.classList.remove("show"),2600);},
 callout(msg){const e=this.el("callout");e.textContent=msg;e.classList.add("show");
  clearTimeout(this._coT);this._coT=setTimeout(()=>e.classList.remove("show"),900);},
 dmgNum(pos,dmg,crit){const layer=this.el("dmg-layer");if(layer.children.length>24)layer.firstChild.remove();
  const v=pos.clone().setY(2.2).project(Game.camera);
  const s=document.createElement("div");s.className="dmg-num"+(crit?" crit":"");
  s.textContent=(crit?"CRIT ":"")+dmg;
  s.style.left=((v.x*0.5+0.5)*innerWidth)+"px";s.style.top=((-v.y*0.5+0.5)*innerHeight)+"px";
  layer.appendChild(s);setTimeout(()=>s.remove(),700);},
 applyLang(){document.querySelectorAll("[data-i18n]").forEach(e=>{e.textContent=t(e.dataset.i18n);});
  document.querySelectorAll("[data-i18n-ph]").forEach(e=>{e.placeholder=t(e.dataset.i18nPh);});
  this.refreshWallet();this.renderChars();this.renderAch();this.renderAfk();this.renderGod();this.renderGachaInfo();},
 refreshWallet(){this.el("wallet").textContent="◎ "+SaveSys.data.coins+"  ◆ "+SaveSys.data.gems;},
 showPanel(id){for(const p of["menu","panel-gacha","panel-chars","panel-ach","panel-afk","panel-god","panel-online","panel-diy","upgrade-screen","gameover-screen","pause-screen"])
   this.el(p).style.display=p===id?"flex":"none";
  if(!id)return;this.refreshWallet();},
 showMenu(){Game.state="menu";this.el("hud").style.display="none";this.el("touch-ui").style.display="none";
  this.showPanel("menu");},
 showGame(){this.showPanel(null);this.el("hud").style.display="block";
  this.el("touch-ui").style.display="block";DiySys.applyLayout();},
 updateHud(){const d=SaveSys.data;
  this.el("hp-bar").style.width=Math.max(0,Game.hp/Game.maxHp*100)+"%";
  this.el("hp-txt").textContent=Math.ceil(Math.max(0,Game.hp))+" / "+Game.maxHp;
  this.el("ult-bar").style.width=Game.ult+"%";
  this.el("ult-txt").textContent=Math.floor(Game.ult)+"%";
  this.el("wave-badge").textContent=t("wave")+" "+Game.wave;
  this.el("score-txt").textContent=t("score")+": "+Game.score+" · "+t("best")+" "+d.bestScore;
  this.el("combo-txt").textContent=Game.combo+" HIT";
  this.el("rank-letter").textContent=Game.combo>=30?"S":Game.combo>=18?"A":Game.combo>=10?"B":Game.combo>=5?"C":"D";
  this.el("char-name").textContent="✦ "+Game.stats.base.name[d.lang]+" C"+Game.stats.c;
  this.el("btn-ult").classList.toggle("ready",Game.ult>=100||d.god.infult);},
 // 3Dgl-style 三選一: 3 random distinct cards from pool, pause until pick.
 pickUpgrades(rng){const pool=[...UPGRADES],out=[];rng=rng||Math.random;
  while(out.length<3&&pool.length)out.push(pool.splice(Math.floor(rng()*pool.length),1)[0]);
  return out;},
 showUpgrade(){const grid=this.el("upgrade-grid");grid.innerHTML="";
  this.el("upgrade-sub").textContent=t("wave_clear")+" · "+t("wave")+" "+Game.wave+" · "+t("choose3");
  for(const u of this.pickUpgrades()){
   const card=document.createElement("button");card.className="upgrade-card";
   card.style.setProperty("--uc",u.color);card.dataset.upgrade=u.id;
   const n=Game.upgradeStacks[u.id]||0;
   card.innerHTML="<div class='upgrade-icon'>"+u.icon+"</div><div class='upgrade-name'>"+
    t(u.key)+"</div>"+(n?"<div class='upgrade-stack'>"+t("stack")+" ×"+n+"</div>":"");
   card.onclick=()=>this.applyUpgrade(u.id);grid.appendChild(card);}
  this.showPanel("upgrade-screen");},
 applyUpgrade(kind){if(Game.state!=="upgrade")return; // guard double-tap
  Game.upgradeStacks[kind]=(Game.upgradeStacks[kind]||0)+1;
  if(kind==="heal"){Game.hp=Math.min(Game.maxHp,Game.hp+Game.maxHp*0.4);Game.repairFx();}
  if(kind==="atk")Game.atkMul*=1.2;
  if(kind==="hp"){Game.maxHp+=25;Game.hp=Math.min(Game.maxHp,Game.hp+25);Game.repairFx();}
  if(kind==="speed")Game.speedMul*=1.12;
  if(kind==="dodge")Game.dodgeMul*=0.75;
  if(kind==="parry")Game.parryMul*=1.35;
  if(kind==="crit")Game.critRate=Math.min(0.85,Game.critRate+0.10);
  if(kind==="ult")Game.ultMul*=1.5;
  if(kind==="ultdmg")Game.ultDmgMul*=1.35;
  AudioSys.beep(1040,0.16,"triangle");
  Game.updateWear();Game.spawnWave();Game.state="play";this.showGame();this.updateHud();},
 showGameOver(){this.el("hud").style.display="none";this.el("touch-ui").style.display="none";
  this.el("go-stats").textContent=t("wave")+" "+Game.wave+" · "+t("score")+" "+Game.score+
   " · +◎"+Game.score+" +◆"+(Game.wave*20);
  this.showPanel("gameover-screen");this.refreshWallet();},
 renderGachaInfo(){const d=SaveSys.data,f=CHARACTERS.find(c=>c.featured);
  this.el("banner-info").innerHTML="★★★★★ <b>"+f.name[d.lang]+"</b> "+t("featured")+
   (d.guaranteed?" · GUARANTEED":"")+"<br>"+t("pity")+": 5★ "+d.pity5+"/90 · 4★ "+d.pity4+"/10";
  this.refreshWallet();},
 doPull(n){const r=GachaSys.pull(n);
  if(!Array.isArray(r)){this.toast(t("not_enough"));return;}
  const box=this.el("gacha-results");box.innerHTML="";
  for(const x of r){const div=document.createElement("div");
   div.className="pull-card r"+x.ch.rarity;
   div.innerHTML="<div class='stars'>"+"★".repeat(x.ch.rarity)+"</div><b>"+x.ch.name[SaveSys.data.lang]+"</b>"+
    "<div>"+(x.isNew?t("new_char"):x.refund?"C6 ◆+160":t("dupe")+" C"+x.c)+"</div>";
   box.appendChild(div);}
  AudioSys.beep(r.some(x=>x.ch.rarity===5)?1560:880,0.3,"triangle");
  this.renderGachaInfo();this.renderChars();},
 renderChars(){const box=this.el("char-list");if(!box)return;box.innerHTML="";
  for(const ch of CHARACTERS){const owned=SaveSys.data.chars[ch.id];
   const st=SaveSys.charStats(ch.id);const div=document.createElement("div");
   div.className="char-card r"+ch.rarity+(owned&&owned.owned?"":" locked");
   div.innerHTML="<div class='stars'>"+"★".repeat(ch.rarity)+"</div><b>"+ch.name[SaveSys.data.lang]+"</b>"+
    "<div>ATK "+st.atk+" · HP "+st.hp+"</div>"+
    "<div>"+t("constellation")+" C"+(owned?owned.c:0)+"/6 "+"◆".repeat(owned?owned.c:0)+"◇".repeat(6-(owned?owned.c:0))+"</div>";
   const btn=document.createElement("button");btn.className="neon-btn small";
   btn.textContent=!owned||!owned.owned?t("locked"):
    SaveSys.data.selected===ch.id?t("selected"):t("select");
   btn.disabled=!owned||!owned.owned||SaveSys.data.selected===ch.id;
   btn.onclick=()=>{SaveSys.data.selected=ch.id;SaveSys.save();Game.rebuildHero();this.renderChars();};
   div.appendChild(btn);box.appendChild(div);}},
 renderAch(){const box=this.el("ach-list");if(!box)return;box.innerHTML="";
  for(const a of ACHIEVEMENTS){const div=document.createElement("div");
   div.className="ach-row"+(SaveSys.data.ach[a.id]?" done":"");
   div.textContent=(SaveSys.data.ach[a.id]?"✦ ":"◇ ")+a[SaveSys.data.lang]+"  ◆"+a.reward;
   box.appendChild(div);}},
 renderAfk(){const r=Systems.afkRewards();
  this.el("afk-info").textContent=t("afk_desc")+" · "+r.hours.toFixed(1)+"h → ◎"+r.coins+" ◆"+r.gems;},
 renderGod(){const d=SaveSys.data;
  this.el("god-locked").style.display=d.promo?"none":"block";
  this.el("god-panel").style.display=d.promo?"block":"none";
  for(const k of["invincible","onehit","infult"]){const e=this.el("god-"+k);if(e)e.checked=!!d.god[k];}},
 // multiplayer lobby
 lobbyStatus(msg){this.el("lobby-status").textContent=msg;},
 renderLobby(){const n=1+Net.peers.size;
  this.el("lobby-players").textContent=t("players")+": "+n+" / 6"+
   (Net.code?" · "+Net.code:"");
  this.el("btn-start-match").style.display=Net.role==="host"?"inline-block":"none";}
};
