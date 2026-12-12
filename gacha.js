// Genshin-style wish pool: featured banner, 50/50, soft/hard pity, constellations
const GachaSys={
 COST:160,
 rate5(pity){return pity>=89?1:pity>=74?0.006+(pity-73)*0.06:0.006;},
 pullOne(rng){
  rng=rng||Math.random;const d=SaveSys.data;
  if(d.gems<this.COST)return{error:"not_enough"};
  d.gems-=this.COST;d.pulls++;d.pity5++;d.pity4++;
  let rarity;
  if(rng()<this.rate5(d.pity5-1))rarity=5;
  else if(d.pity4>=10||rng()<0.051)rarity=4;
  else rarity=3;
  let pool=CHARACTERS.filter(c=>c.rarity===rarity),ch;
  if(rarity===5){
   const featured=CHARACTERS.find(c=>c.featured);
   if(d.guaranteed||rng()<0.5){ch=featured;d.guaranteed=false;}
   else{ch=pool.filter(c=>!c.featured)[Math.floor(rng()*(pool.length-1))]||featured;d.guaranteed=true;}
   d.pity5=0;
  }else ch=pool[Math.floor(rng()*pool.length)];
  if(rarity===4)d.pity4=0;
  const cur=d.chars[ch.id];let result;
  if(!cur||!cur.owned){d.chars[ch.id]={owned:true,c:0};result={ch,isNew:true,c:0};}
  else if(cur.c<6){cur.c++;result={ch,isNew:false,c:cur.c,dupe:true};}
  else{d.gems+=this.COST;result={ch,isNew:false,c:6,refund:true};}
  SaveSys.save();Systems.checkAchievements();
  return result;},
 pull(n,rng){const out=[];for(let i=0;i<n;i++){const r=this.pullOne(rng);
   if(r.error){if(!out.length)return r;break;}out.push(r);}return out;}
};
