// 3D combat: waves, combo slash, dodge + perfect dodge, parry + perfect parry, ult.
// Dodge/parry integrated: dash i-frames; hit landing in early dash = perfect dodge
// (bullet-time). Parry window deflects: perfect parry = counter AoE + CD reset.
const Game={
 state:"menu",scene:null,camera:null,renderer:null,hero:null,ghost:null,stats:null,
 enemies:[],particles:[],keys:{},joy:{x:0,y:0},pos:null,face:0,vel:null,
 hp:100,maxHp:100,ult:0,wave:1,score:0,combo:0,comboT:0,atkMul:1,ultMul:1,dodgeMul:1,
 speedMul:1,parryMul:1,critRate:0.18,ultDmgMul:1,upgradeStacks:{},
 dashT:0,dashCd:0,parryT:0,parryCd:0,swingT:0,comboStep:0,slowmo:0,slowDeadline:0,
 hurtCd:0,spawnLeft:0,lastTs:0,mp:false,remoteState:null,moveAmt:0,ultT:0,parryFlash:0,animT:0,trailT:0,
 wear:0,dmgTier:0,sparkT:0,camMode:false,camYaw:0.6,camPitch:0.32,camDist:4.2,camPrevState:null,faceSm:0,
 init(){
  this.scene=new THREE.Scene();this.scene.background=new THREE.Color(0x090616);
  this.scene.fog=new THREE.Fog(0x090616,18,46);
  this.camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,0.1,120);
  this.renderer=new THREE.WebGLRenderer({antialias:true});
  this.renderer.setSize(innerWidth,innerHeight);
  this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
  this.renderer.shadowMap.enabled=true;
  // Fusion8 exposure fix: ACES filmic + sRGB output stops Eve blowing out to white.
  this.renderer.toneMapping=THREE.ACESFilmicToneMapping;
  this.renderer.toneMappingExposure=0.72;
  if(THREE.sRGBEncoding!==undefined)this.renderer.outputEncoding=THREE.sRGBEncoding;
  document.getElementById("game-canvas").appendChild(this.renderer.domElement);
  this.scene.add(new THREE.AmbientLight(0x8899ff,0.28));
  const key=new THREE.DirectionalLight(0xfff2e6,0.72);key.position.set(6,12,4);
  key.castShadow=true;this.scene.add(key);
  const pink=new THREE.PointLight(0xff2e93,0.55,30);pink.position.set(-8,5,-6);this.scene.add(pink);
  const cyan=new THREE.PointLight(0x00e5ff,0.55,30);cyan.position.set(8,5,6);this.scene.add(cyan);
  const rim=new THREE.DirectionalLight(0xff5ee0,0.42);rim.position.set(-4,6,-9);this.scene.add(rim);
  this.scene.add(new THREE.HemisphereLight(0xbfe9ff,0x241040,0.25));
  const ground=new THREE.Mesh(new THREE.CircleGeometry(17,48),
   new THREE.MeshStandardMaterial({color:0x14102e,roughness:0.85,metalness:0.3}));
  ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;this.scene.add(ground);
  const grid=new THREE.GridHelper(34,34,0xff5ee0,0x24306e);grid.position.y=0.02;this.scene.add(grid);
  for(let i=0;i<28;i++){const a=i/28*Math.PI*2;
   const p=new THREE.Mesh(new THREE.BoxGeometry(0.18,3+Math.random()*5,0.18),
    new THREE.MeshBasicMaterial({color:i%2?0x00e5ff:0xff5ee0}));
   p.position.set(Math.cos(a)*16.5,p.geometry.parameters.height/2,Math.sin(a)*16.5);this.scene.add(p);}
  this.pos=new THREE.Vector3(0,0,4);this.vel=new THREE.Vector3();
  this.rebuildHero();
  addEventListener("resize",()=>{this.camera.aspect=innerWidth/innerHeight;
   this.camera.updateProjectionMatrix();this.renderer.setSize(innerWidth,innerHeight);});
  addEventListener("keydown",e=>{this.keys[e.code]=true;
   if(e.repeat)return;
   if(e.code==="KeyJ")this.attack();
   if(e.code==="KeyK"||e.code==="Space"){e.preventDefault();this.dodge();}
   if(e.code==="ShiftLeft"||e.code==="ShiftRight")this.parry();
   if(e.code==="KeyL"||e.code==="KeyQ")this.ultAttack();});
  addEventListener("keyup",e=>{this.keys[e.code]=false;});
  addEventListener("blur",()=>{this.keys={};});
  this.initCameraControls();
  this.tryLoadEveOBJ();
  requestAnimationFrame(ts=>this.loop(ts));
 },
 toggleCamera(force){
  const on=force!==undefined?force:!this.camMode;
  if(on===this.camMode)return;
  this.camMode=on;
  const ui=document.getElementById("camera-ui");
  if(on){this.camPrevState=this.state;this.camYaw=this.face+Math.PI;this.camPitch=0.30;this.camDist=4.2;
   if(ui)ui.style.display="flex";
   document.getElementById("touch-ui").style.display="none";}
  else{if(ui)ui.style.display="none";
   if(this.state==="play")document.getElementById("touch-ui").style.display="block";}},
 initCameraControls(){
  const el=this.renderer.domElement,ptrs=new Map();let lastPinch=0;
  el.addEventListener("pointerdown",e=>{
   if(!this.camMode){if(this.state==="play")this.attack();return;}
   ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
   try{el.setPointerCapture(e.pointerId);}catch(err){}});
  el.addEventListener("pointermove",e=>{
   if(!this.camMode||!ptrs.has(e.pointerId))return;
   const p=ptrs.get(e.pointerId);
   if(ptrs.size===1){this.camYaw-=(e.clientX-p.x)*0.008;
    this.camPitch=Math.max(-0.25,Math.min(1.15,this.camPitch+(e.clientY-p.y)*0.006));}
   p.x=e.clientX;p.y=e.clientY;
   if(ptrs.size===2){const a=[...ptrs.values()];
    const d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);
    if(lastPinch)this.camDist=Math.max(1.6,Math.min(9,this.camDist*lastPinch/d));
    lastPinch=d;}});
  const end=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)lastPinch=0;};
  el.addEventListener("pointerup",end);el.addEventListener("pointercancel",end);
  el.addEventListener("wheel",e=>{if(!this.camMode)return;e.preventDefault();
   this.camDist=Math.max(1.6,Math.min(9,this.camDist*(e.deltaY>0?1.12:0.89)));},{passive:false});},
 rebuildHero(){if(this.hero)this.scene.remove(this.hero);
  this.stats=SaveSys.charStats(SaveSys.data.selected);
  this.hero=HeroFactory.build(this.stats);this.hero.position.copy(this.pos);this.scene.add(this.hero);},
 async tryLoadEveOBJ(){try{const parts=await Promise.all([0,1,2,3].map(i=>
    fetch("eve-0"+i+".obj?v=20261212-fusion10").then(r=>{if(!r.ok)throw 0;return r.text();})));
   const txt=parts.join("");if(!/^\s*v\s/m.test(txt))return;
   HeroFactory.eveTemplate=HeroFactory.parseOBJ(txt,0xff5ee0);
   if(this.stats.base.id==="eve")this.rebuildHero();
   UI.toast("EVE model loaded ✦");}catch(e){}},
 loadOBJText(txt){HeroFactory.eveTemplate=HeroFactory.parseOBJ(txt,0xff5ee0);
  this.rebuildHero();},
 start(mp){
  this.mp=!!mp;this.rebuildHero();
  this.maxHp=this.stats.hp;this.hp=this.maxHp;this.ult=SaveSys.data.god.infult?100:0;
  this.wave=1;this.score=0;this.combo=0;this.atkMul=1;this.ultMul=1;this.dodgeMul=1;
  this.speedMul=1;this.parryMul=1;this.critRate=0.18;this.ultDmgMul=1;this.upgradeStacks={};
  this.pos.set(0,0,4);this.face=Math.PI;this.dashT=this.dashCd=this.parryT=this.parryCd=0;
  this.slowmo=0;this.wear=0;this.dmgTier=0;this.sparkT=0;HeroFactory.applyWear(this.hero,0);this.clearField();this.spawnWave();
  this.state="play";UI.showGame();UI.updateHud();},
 clearField(){for(const e of this.enemies)this.scene.remove(e.mesh);this.enemies=[];
  for(const p of this.particles)this.scene.remove(p.mesh);this.particles=[];},
 spawnWave(){this.spawnLeft=3+this.wave*2;UI.updateHud();},
 spawnEnemy(){
  const a=Math.random()*Math.PI*2,r=11+Math.random()*4;
  const hp=40+this.wave*22,dmg=8+this.wave*1.6;
  const g=new THREE.Group();
  const body=new THREE.Mesh(new THREE.OctahedronGeometry(0.62),
   new THREE.MeshStandardMaterial({color:0x2a0f3a,emissive:0xff2255,emissiveIntensity:0.55,roughness:0.3,metalness:0.6}));
  body.position.y=1.15;body.castShadow=true;g.add(body);
  const eye=new THREE.Mesh(new THREE.SphereGeometry(0.16,12,10),new THREE.MeshBasicMaterial({color:0xff3355}));
  eye.position.set(0,1.2,0.52);g.add(eye);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(0.8,0.04,8,32),new THREE.MeshBasicMaterial({color:0xff5ee0}));
  ring.rotation.x=Math.PI/2;ring.position.y=0.08;g.add(ring);
  g.position.set(Math.cos(a)*r,0,Math.sin(a)*r);this.scene.add(g);
  this.enemies.push({mesh:g,body,hp,maxHp:hp,dmg,speed:1.7+Math.random()*0.8+this.wave*0.05,
   atkT:0,windup:0,flash:0});},
 burst(pos,color,n){n=Math.min(n||14,40);
  for(let i=0;i<n&&this.particles.length<240;i++){
   const m=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.09,0.09),new THREE.MeshBasicMaterial({color}));
   m.position.copy(pos);this.scene.add(m);
   this.particles.push({mesh:m,life:0.55,vx:(Math.random()-0.5)*7,vy:Math.random()*5,vz:(Math.random()-0.5)*7});}},
 // Fast tiny energy sparks (hit feedback + low-HP armor arcing).
 sparkBurst(pos,n,color){n=Math.min(n||10,28);
  for(let i=0;i<n&&this.particles.length<260;i++){
   const m=new THREE.Mesh(new THREE.TetrahedronGeometry(0.035),
    new THREE.MeshBasicMaterial({color:color||0xffd34d,transparent:true,
     blending:THREE.AdditiveBlending,depthWrite:false}));
   m.position.copy(pos);this.scene.add(m);
   const a=Math.random()*Math.PI*2,sp=2.5+Math.random()*4.5;
   this.particles.push({mesh:m,life:0.32+Math.random()*0.25,shrink:true,grav:14,
    vx:Math.cos(a)*sp,vy:1.5+Math.random()*3.5,vz:Math.sin(a)*sp,
    rx:(Math.random()-0.5)*22,rz:(Math.random()-0.5)*22});}},
 // Armor shard fragments flying off on heavy hits / tier drops.
 shardBurst(pos,n){n=Math.min(n||7,16);
  const cols=[0xdfe8ff,0x2a3350,0x00e5ff,0xff5ee0,0x8fa3c8];
  for(let i=0;i<n&&this.particles.length<260;i++){
   const m=new THREE.Mesh(new THREE.TetrahedronGeometry(0.09+Math.random()*0.08),
    new THREE.MeshBasicMaterial({color:cols[i%cols.length]}));
   m.scale.y=0.35; // flat armor plate fragment
   m.position.copy(pos);this.scene.add(m);
   const a=Math.random()*Math.PI*2,sp=2+Math.random()*3.6;
   this.particles.push({mesh:m,life:0.85+Math.random()*0.4,grav:11,bounce:true,
    vx:Math.cos(a)*sp,vy:2.6+Math.random()*3.2,vz:Math.sin(a)*sp,
    rx:(Math.random()-0.5)*16,rz:(Math.random()-0.5)*16});}},
 // Cyan repair sparkle when healing restores the suit.
 repairFx(){const p=this.pos.clone().setY(1.3);
  this.sparkBurst(p,18,0x3dffc8);this.sparkBurst(p.clone().setY(0.6),10,0x00e5ff);},
 attack(){if(this.state!=="play"||this.swingT>0.08)return;
  this.swingT=0.32;this.lungeT=0.32;this.comboStep=(this.comboStep+1)%3;AudioSys.beep(620+this.comboStep*140,0.08,"sawtooth");
  const range=3.1,arc=1.5;let hit=false;
  for(const e of[...this.enemies]){
   const d=e.mesh.position.distanceTo(this.pos);if(d>range)continue;
   const ang=Math.atan2(e.mesh.position.x-this.pos.x,e.mesh.position.z-this.pos.z);
   let diff=Math.abs(((ang-this.face+Math.PI*3)%(Math.PI*2))-Math.PI);
   if(diff>arc)continue;hit=true;
   const crit=Math.random()<this.critRate;
   const dmg=SaveSys.data.god.onehit?99999:Math.round(this.stats.atk*this.atkMul*(crit?1.8:1)*(0.9+Math.random()*0.25));
   this.damageEnemy(e,dmg,crit);}
  if(hit){this.combo++;this.comboT=2.2;this.ult=Math.min(100,this.ult+4*this.stats.ultRate*this.ultMul);
   SaveSys.data.bestCombo=Math.max(SaveSys.data.bestCombo,this.combo);UI.updateHud();}},
 damageEnemy(e,dmg,crit){e.hp-=dmg;e.flash=0.12;
  UI.dmgNum(e.mesh.position,dmg,crit);this.burst(e.mesh.position.clone().setY(1.2),0xff5ee0,crit?18:10);
  const dir=e.mesh.position.clone().sub(this.pos).setY(0).normalize();
  e.mesh.position.add(dir.multiplyScalar(0.35));
  if(e.hp<=0){this.scene.remove(e.mesh);this.enemies.splice(this.enemies.indexOf(e),1);
   this.score+=100*this.wave;SaveSys.data.kills++;
   this.ult=Math.min(100,this.ult+7*this.stats.ultRate*this.ultMul);
   this.burst(e.mesh.position.clone().setY(1.2),0xffe600,26);AudioSys.beep(180,0.18,"triangle");
   Systems.checkAchievements();SaveSys.save();}
  UI.updateHud();},
 dodge(){if(this.state!=="play"||this.dashCd>0)return;
  this.dashT=0.34;this.dashCd=1.05*this.stats.dodgeCd*this.dodgeMul;AudioSys.beep(900,0.1,"sine");},
 parry(){if(this.state!=="play"||this.parryCd>0)return;
  this.parryT=0.28*this.parryMul;this.parryCd=1.4;this.parryFlash=0.28;AudioSys.beep(1200,0.09,"triangle");},
 ultAttack(){if(this.state!=="play")return;
  if(!SaveSys.data.god.infult&&this.ult<100)return;
  if(!SaveSys.data.god.infult)this.ult=0;
  this.ultT=0.85;
  UI.callout(t("ult")+" ✦");AudioSys.beep(140,0.5,"sawtooth");
  this.burst(this.pos.clone().setY(1.4),this.stats.base.color,40);
  for(const e of[...this.enemies])if(e.mesh.position.distanceTo(this.pos)<8)
   this.damageEnemy(e,Math.round(this.stats.atk*6*this.stats.ultDmg*this.atkMul*this.ultDmgMul),true);
  UI.updateHud();},
 onEnemyStrike(e){
  const d=e.mesh.position.distanceTo(this.pos);if(d>2.3)return;
  if(this.parryT>0){ // perfect parry
   this.parryT=0;this.parryCd=0;this.parryFlash=0.45;this.dashCd=0;SaveSys.data.parries++;
   this.ult=Math.min(100,this.ult+18*this.stats.ultRate);
   this.startSlowmo();UI.callout(t("perfect_parry"));AudioSys.beep(1560,0.22,"square");
   this.burst(this.pos.clone().setY(1.4),0x7ef9ff,30);
   for(const en of[...this.enemies])if(en.mesh.position.distanceTo(this.pos)<4.2)
    this.damageEnemy(en,Math.round(this.stats.atk*2.6*this.atkMul),true);
   Systems.checkAchievements();SaveSys.save();UI.updateHud();return;}
  if(this.dashT>0.16){ // perfect dodge (early dash window)
   this.dashCd=0;this.ult=Math.min(100,this.ult+12*this.stats.ultRate);
   this.startSlowmo();UI.callout(t("perfect_dodge"));AudioSys.beep(1320,0.2,"sine");
   UI.updateHud();return;}
  if(this.dashT>0||this.hurtCd>0||SaveSys.data.god.invincible)return;
  const prevTier=this.dmgTier,heavy=e.dmg>=this.maxHp*0.08;
  this.hp-=e.dmg;this.hurtCd=0.7;this.updateWear();this.combo=0;AudioSys.beep(110,0.25,"sawtooth");
  const hitPos=this.pos.clone().setY(1.25+Math.random()*0.5);
  this.burst(hitPos,0xff3355,16);
  this.sparkBurst(hitPos,heavy?22:13,0xffd34d);
  this.sparkBurst(hitPos,7,0x7ef9ff);
  if(heavy||this.dmgTier>prevTier)this.shardBurst(hitPos,heavy?9:6);
  if(this.dmgTier>prevTier&&this.dmgTier>=2)
   UI.callout(t("suit_damage")+" "+"▰".repeat(this.dmgTier)+"▱".repeat(4-this.dmgTier));
  UI.updateHud();
  if(this.hp<=0)this.gameOver();},
 startSlowmo(){this.slowmo=0.7;this.slowDeadline=performance.now()+900;},
 gameOver(){this.state="over";const d=SaveSys.data;
  d.bestWave=Math.max(d.bestWave,this.wave);d.bestScore=Math.max(d.bestScore,this.score);
  d.coins+=this.score;d.gems+=this.wave*20;SaveSys.save();Systems.checkAchievements();
  UI.showGameOver();},
 updateWear(){const hpFrac=Math.max(0,this.hp)/this.maxHp,hpLoss=1-hpFrac;
  this.wear=Math.max(0,Math.min(1,hpLoss*0.78+Math.min(this.wave-1,10)*0.022));
  this.dmgTier=HeroFactory.damageTier(hpFrac).tier;
  HeroFactory.applyWear(this.hero,this.wear);},
 waveClear(){this.wave++;this.updateWear();SaveSys.data.bestWave=Math.max(SaveSys.data.bestWave,this.wave);
  SaveSys.data.gems+=30;SaveSys.save();Systems.checkAchievements();
  this.state="upgrade";UI.showUpgrade();},
 loop(ts){requestAnimationFrame(t2=>this.loop(t2));
  try{this.step(ts);}catch(err){this.slowmo=0;console.error(err);}},
 step(ts){
  const rawDt=Math.min(0.05,this.lastTs?(ts-this.lastTs)/1000:0.016);this.lastTs=ts;
  if(this.slowmo>0){this.slowmo-=rawDt;if(performance.now()>this.slowDeadline)this.slowmo=0;}
  const dt=rawDt*(this.slowmo>0?0.32:1);
  const tNow=ts/1000;
  // input magnitude (also drives run animation)
  let mx=(this.keys.KeyD?1:0)-(this.keys.KeyA?1:0)+this.joy.x;
  let mz=(this.keys.KeyS?1:0)-(this.keys.KeyW?1:0)+this.joy.y;
  const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml;}
  const wantMove=this.state==="play"?Math.min(1,ml):0;
  this.moveAmt+=(wantMove-this.moveAmt)*Math.min(1,rawDt*10);
  this.animT+=rawDt*(0.55+this.moveAmt*1.05);
  for(const k of["ultT","parryFlash"])this[k]=Math.max(0,(this[k]||0)-rawDt);
  if(this.hero){const u=this.hero.userData;
   const sw=this.swingT>0?Math.sin((0.32-this.swingT)/0.32*Math.PI):0;
   const ultP=this.ultT>0?1-this.ultT/0.85:0;
   const lunge=sw*0.55;
   this.hero.position.set(this.pos.x+Math.sin(this.face)*lunge,0,
    this.pos.z+Math.cos(this.face)*lunge);
   this.hero.position.y=(this.dashT>0?0.16:Math.abs(Math.sin(this.animT*8.2))*0.06*this.moveAmt
    +Math.sin(tNow*1.8)*0.015*(1-this.moveAmt))+Math.sin(ultP*Math.PI)*0.85;
   this.hero.rotation.y=this.face+sw*0.38*(this.comboStep%2?-1:1)+(this.ultT>0?ultP*Math.PI*2:0);
   const breathe=1+Math.sin(tNow*1.8)*0.008*(1-this.moveAmt);this.hero.scale.set(1,breathe,1);
   this.hero.rotation.x=(this.dashT>0?0.26:0.06*this.moveAmt)+sw*0.12-(this.parryFlash>0?0.08:0);
   this.hero.rotation.z=Math.sin(this.animT*8.2)*0.025*this.moveAmt;
   if(u.armR){u.armR.rotation.x=-sw*2.6+(this.parryT>0?-1.2:Math.sin(this.animT*8.2)*0.5*this.moveAmt);
    u.armR.rotation.z=-0.5+sw*1.0;}
   if(u.armL)u.armL.rotation.x=-Math.sin(this.animT*8.2)*0.5*this.moveAmt-(this.parryT>0?0.7:0);
   if(u.legL)u.legL.rotation.x=Math.sin(this.animT*8.2)*0.55*this.moveAmt;
   if(u.legR)u.legR.rotation.x=-Math.sin(this.animT*8.2)*0.55*this.moveAmt;
   if(u.skirt)u.skirt.rotation.y=Math.sin(tNow*3)*0.12+this.moveAmt*Math.sin(this.animT*8.2)*0.08;
   if(u.ring){u.ring.rotation.z=tNow*2;const rp=1+Math.sin(tNow*4)*0.06+(this.parryFlash>0?0.5:0);
    u.ring.scale.set(rp,rp,1);}
   if(u.damageFX&&u.damageFX.visible)
    HeroFactory.setCracks(this.hero,u.damageFX.userData.crack,tNow);
   if(u.arc){u.arc.visible=sw>0.03;u.arc.material.opacity=sw*0.9;
    u.arc.rotation.z=-0.7-sw*2.2*(this.comboStep%2?1:-1);
    const as=0.8+sw*0.55;u.arc.scale.set(as,as,as);}
   if(this.dashT>0&&this.state==="play"){this.trailT-=rawDt;
    if(this.trailT<=0){this.trailT=0.035;
     this.burst(this.pos.clone().setY(0.9),0x00e5ff,3);}}}
  if(this.ghost&&this.remoteState){const r=this.remoteState;
   this.ghost.position.lerp(new THREE.Vector3(r.x,0,r.z),0.25);this.ghost.rotation.y=r.face||0;}
  const portrait=innerWidth<innerHeight;
  if(this.camMode){ // close-up appreciate orbit around hero
   const cy=1.45;
   this.camera.position.set(
    this.pos.x+Math.sin(this.camYaw)*Math.cos(this.camPitch)*this.camDist,
    cy+Math.sin(this.camPitch)*this.camDist,
    this.pos.z+Math.cos(this.camYaw)*Math.cos(this.camPitch)*this.camDist);
   this.camera.lookAt(this.pos.x,cy,this.pos.z);
   this.renderer.render(this.scene,this.camera);return;}
  this.camera.position.set(this.pos.x,portrait?13.5:10.5,this.pos.z+(portrait?13:11.5));
  this.camera.lookAt(this.pos.x,1.1,this.pos.z-(portrait?2.2:1.5));
  if(this.state!=="play"){this.renderer.render(this.scene,this.camera);return;}
  // movement (mx/mz/ml computed above for animation)
  if(ml>0.12)this.face=Math.atan2(mx,mz);
  const sp=this.stats.speed*this.speedMul*(this.dashT>0?3.1:1);
  const dashing=this.dashT>0;
  const vx=dashing?Math.sin(this.face)*sp:mx*sp,vz=dashing?Math.cos(this.face)*sp:mz*sp;
  this.pos.x=Math.max(-16,Math.min(16,this.pos.x+vx*dt));
  this.pos.z=Math.max(-16,Math.min(16,this.pos.z+vz*dt));
  for(const k of["dashT","dashCd","parryT","parryCd","swingT","hurtCd"])this[k]=Math.max(0,this[k]-dt);
  if(this.comboT>0){this.comboT-=dt;if(this.comboT<=0){this.combo=0;UI.updateHud();}}
  const tierInfo=HeroFactory.damageTier(Math.max(0,this.hp)/this.maxHp);
  if(tierInfo.sparkRate>0){this.sparkT-=dt;
   if(this.sparkT<=0){this.sparkT=1/tierInfo.sparkRate;
    const sp=this.pos.clone();sp.y=0.5+Math.random()*1.6;
    sp.x+=(Math.random()-0.5)*0.5;sp.z+=(Math.random()-0.5)*0.5;
    this.sparkBurst(sp,tierInfo.tier>=4?6:4,Math.random()<0.5?0xffd34d:0x7ef9ff);
    if(tierInfo.tier>=4&&Math.random()<0.22)this.shardBurst(sp,2);}}
  if(this.spawnLeft>0&&this.enemies.length<7){this.spawnEnemy();this.spawnLeft--;}
  for(const e of[...this.enemies]){
   const d=e.mesh.position.distanceTo(this.pos);
   const dir=this.pos.clone().sub(e.mesh.position).setY(0).normalize();
   e.mesh.rotation.y=Math.atan2(dir.x,dir.z);
   e.body.rotation.y+=dt*2.4;e.body.position.y=1.15+Math.sin(tNow*4+e.mesh.position.x)*0.12;
   if(e.flash>0){e.flash-=dt;e.body.material.emissiveIntensity=2.2;}
   else e.body.material.emissiveIntensity=e.windup>0?1.8:0.55;
   if(e.windup>0){e.windup-=dt;if(e.windup<=0){this.onEnemyStrike(e);e.atkT=1.15;}}
   else if(d>1.9)e.mesh.position.add(dir.multiplyScalar(e.speed*dt));
   else{e.atkT-=dt;if(e.atkT<=0)e.windup=0.55;}}
  for(const p of[...this.particles]){p.life-=dt;
   p.mesh.position.x+=p.vx*dt;p.mesh.position.y+=p.vy*dt;p.mesh.position.z+=p.vz*dt;
   p.vy-=(p.grav||9)*dt;
   if(p.rx){p.mesh.rotation.x+=p.rx*dt;p.mesh.rotation.z+=(p.rz||0)*dt;}
   if(p.shrink){const s=Math.max(0.05,Math.min(1,p.life*3));p.mesh.scale.set(s,s,s);
    if(p.mesh.material.transparent)p.mesh.material.opacity=s;}
   if(p.bounce&&p.mesh.position.y<0.06&&p.vy<0){p.mesh.position.y=0.06;
    p.vy*=-0.38;p.vx*=0.6;p.vz*=0.6;if(p.rx)p.rx*=0.5;}
   if(p.life<=0){this.scene.remove(p.mesh);this.particles.splice(this.particles.indexOf(p),1);}}
  if(this.spawnLeft<=0&&this.enemies.length===0&&this.state==="play")this.waveClear();
  if(this.mp&&Net.ws&&(!this._netT||ts-this._netT>150)){this._netT=ts;
   Net.send({kind:"state",x:+this.pos.x.toFixed(2),z:+this.pos.z.toFixed(2),face:+this.face.toFixed(2),
    hp:Math.round(this.hp),wave:this.wave,score:this.score,char:SaveSys.data.selected});}
  this.renderer.render(this.scene,this.camera);}
};
