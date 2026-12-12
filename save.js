// Save system with sanitize (adapted from Neon Overdrive)
const SaveSys={
 KEY:"neon_starlight_save_v1",
 data:null,
 defaults(){return{coins:2000,gems:3200,lang:"zh",promo:false,selected:"luna",
  chars:{luna:{owned:true,c:0}},pity5:0,pity4:0,guaranteed:false,pulls:0,
  kills:0,parries:0,bestWave:0,bestScore:0,bestCombo:0,ach:{},afkLast:Date.now(),
  layout:{},god:{invincible:false,onehit:false,infult:false}};},
 sanitize(raw){
  const d=this.defaults();if(!raw||typeof raw!=="object")return d;
  const num=(v,lo,hi,fb)=>{v=Number(v);return Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):fb;};
  d.coins=num(raw.coins,0,1e9,d.coins);d.gems=num(raw.gems,0,1e9,d.gems);
  d.lang=raw.lang==="en"?"en":"zh";d.promo=!!raw.promo;
  d.pity5=num(raw.pity5,0,89,0);d.pity4=num(raw.pity4,0,9,0);d.guaranteed=!!raw.guaranteed;
  d.pulls=num(raw.pulls,0,1e7,0);d.kills=num(raw.kills,0,1e7,0);d.parries=num(raw.parries,0,1e7,0);
  d.bestWave=num(raw.bestWave,0,1e4,0);d.bestScore=num(raw.bestScore,0,1e9,0);d.bestCombo=num(raw.bestCombo,0,1e6,0);
  d.afkLast=num(raw.afkLast,0,Date.now(),Date.now());
  if(raw.chars&&typeof raw.chars==="object")for(const ch of CHARACTERS){const c=raw.chars[ch.id];
    if(c&&typeof c==="object")d.chars[ch.id]={owned:!!c.owned,c:Math.floor(num(c.c,0,6,0))};}
  if(!d.chars.luna||!d.chars.luna.owned)d.chars.luna={owned:true,c:(d.chars.luna||{}).c||0};
  d.selected=CHARACTERS.some(c=>c.id===raw.selected&&d.chars[c.id]&&d.chars[c.id].owned)?raw.selected:"luna";
  if(raw.ach&&typeof raw.ach==="object")for(const a of ACHIEVEMENTS)if(raw.ach[a.id])d.ach[a.id]=true;
  if(raw.layout&&typeof raw.layout==="object")for(const k of["atk","dodge","parry","ult","pause"]){const L=raw.layout[k];
    if(L&&typeof L==="object")d.layout[k]={x:num(L.x,-600,600,0),y:num(L.y,-600,600,0),
      scale:num(L.scale,0.6,1.8,1),opacity:num(L.opacity,0.2,1,1)};}
  if(raw.god&&typeof raw.god==="object")for(const k of["invincible","onehit","infult"])d.god[k]=!!raw.god[k];
  if(!d.promo)d.god={invincible:false,onehit:false,infult:false};
  return d;},
 load(){try{this.data=this.sanitize(JSON.parse(localStorage.getItem(this.KEY)||"null"));}
  catch(e){this.data=this.defaults();}return this.data;},
 save(){try{localStorage.setItem(this.KEY,JSON.stringify(this.data));}catch(e){}},
 charStats(id){const base=CHARACTERS.find(c=>c.id===id)||CHARACTERS[1];
  const c=(this.data.chars[id]||{}).c||0;let atk=base.atk,hp=base.hp,ult=1,dodgeCd=1,ultDmg=1;
  for(let i=0;i<c;i++){const b=CONSTELLATION_BONUS[i];if(!b)continue;
   if(b.atk)atk*=1+b.atk;if(b.hp)hp*=1+b.hp;if(b.ult)ult*=1+b.ult;
   if(b.dodgeCd)dodgeCd*=1-b.dodgeCd;if(b.ultDmg)ultDmg*=1+b.ultDmg;}
  return{base,c,atk:Math.round(atk),hp:Math.round(hp),speed:base.speed,ultRate:ult,dodgeCd,ultDmg};}
};
