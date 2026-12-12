// God mode / promo / AFK / achievements (adapted from Neon Overdrive)
const PROMO_CODE="@qwerty@";
const Systems={
 redeemPromo(code){if(code===PROMO_CODE){SaveSys.data.promo=true;SaveSys.save();return true;}return false;},
 afkRewards(now){now=now||Date.now();const hrs=Math.min(12,Math.max(0,(now-SaveSys.data.afkLast)/3600000));
  return{hours:hrs,coins:Math.floor(hrs*300),gems:Math.floor(hrs*20)};},
 claimAfk(){const r=this.afkRewards();SaveSys.data.coins+=r.coins;SaveSys.data.gems+=r.gems;
  SaveSys.data.afkLast=Date.now();SaveSys.save();return r;},
 checkAchievements(){const d=SaveSys.data;let newly=[];
  for(const a of ACHIEVEMENTS)if(!d.ach[a.id]&&a.check(d)){d.ach[a.id]=true;d.gems+=a.reward;newly.push(a);}
  if(newly.length){SaveSys.save();if(window.UI)UI.toast(t("ach_unlocked")+" +"+newly.reduce((s,a)=>s+a.reward,0)+" ◆");}
  return newly;}
};
const AudioSys={ctx:null,beep(f,dur,type){try{
  if(!this.ctx)this.ctx=new(window.AudioContext||window.webkitAudioContext)();
  const o=this.ctx.createOscillator(),g=this.ctx.createGain();
  o.type=type||"square";o.frequency.value=f;g.gain.setValueAtTime(0.06,this.ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,this.ctx.currentTime+(dur||0.12));
  o.connect(g).connect(this.ctx.destination);o.start();o.stop(this.ctx.currentTime+(dur||0.12));
 }catch(e){}}};
