// Procedural stylized anime heroine + Eve OBJ model (gentle decimation of
// user-supplied 46MB OBJ to ~148k tris; solid material colors, smooth normals).
// Eve template is cached after first load; procedural hero is the fallback.
const HeroFactory={
 eveTemplate:null,
 build(stats){
  if(stats.base.id==="eve"&&this.eveTemplate)return this.cloneEve(stats);
  const b=stats.base,g=new THREE.Group();
  const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.45,metalness:0.25,emissive:c,emissiveIntensity:0.05});
  const skin=mat(0xd99a76),dress=mat(b.dress),hair=mat(b.hair),glow=new THREE.MeshBasicMaterial({color:b.color});
  const skirt=new THREE.Mesh(new THREE.ConeGeometry(0.55,0.9,18,1,true),dress);skirt.position.y=0.95;g.add(skirt);
  const torso=new THREE.Mesh(new THREE.CylinderGeometry(0.24,0.34,0.75,14),dress);torso.position.y=1.65;g.add(torso);
  const belt=new THREE.Mesh(new THREE.TorusGeometry(0.32,0.05,8,24),glow);belt.rotation.x=Math.PI/2;belt.position.y=1.32;g.add(belt);
  const head=new THREE.Mesh(new THREE.SphereGeometry(0.32,24,18),skin);head.position.y=2.35;g.add(head);
  const hairTop=new THREE.Mesh(new THREE.SphereGeometry(0.36,24,18,0,Math.PI*2,0,Math.PI*0.62),hair);hairTop.position.y=2.42;g.add(hairTop);
  for(const s of[-1,1]){ // twin-tails
   const tail=new THREE.Mesh(new THREE.ConeGeometry(0.16,1.25,10),hair);
   tail.position.set(0.34*s,1.95,-0.08);tail.rotation.z=0.28*s;g.add(tail);
   const ribbon=new THREE.Mesh(new THREE.OctahedronGeometry(0.11),glow);
   ribbon.position.set(0.36*s,2.55,0);g.add(ribbon);
   const legG=new THREE.Group();legG.position.set(0.16*s,0.9,0);
   const leg=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.07,0.85,10),skin);
   leg.position.y=-0.45;legG.add(leg);
   const boot=new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.13,0.3,10),dress);
   boot.position.y=-0.74;legG.add(boot);g.add(legG);
   if(s<0)g.userData.legL=legG;else g.userData.legR=legG;
   const eye=new THREE.Mesh(new THREE.SphereGeometry(0.045,10,8),glow);
   eye.position.set(0.12*s,2.38,0.29);g.add(eye);
  }
  // makeup 化妝: blush, rose lips, eyeliner dots (procedural fallback)
  const blushMat=new THREE.MeshBasicMaterial({color:0xff7aa8,transparent:true,opacity:0.75});
  for(const s of[-1,1]){const bl=new THREE.Mesh(new THREE.SphereGeometry(0.075,12,10),blushMat);
   bl.scale.set(1,0.65,0.35);bl.position.set(0.17*s,2.27,0.26);g.add(bl);
   const liner=new THREE.Mesh(new THREE.TorusGeometry(0.055,0.012,6,16),
    new THREE.MeshBasicMaterial({color:0x1a0f2e}));
   liner.position.set(0.12*s,2.40,0.295);g.add(liner);}
  const lips=new THREE.Mesh(new THREE.SphereGeometry(0.05,12,10),
   new THREE.MeshBasicMaterial({color:0xd93862}));
  lips.scale.set(1.5,0.55,0.5);lips.position.set(0,2.20,0.30);g.add(lips);
  const armL=new THREE.Group();armL.position.set(-0.34,1.92,0);
  const armLm=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.06,0.7,10),skin);armLm.position.y=-0.32;armL.add(armLm);g.add(armL);
  const armR=new THREE.Group();armR.position.set(0.34,1.92,0);
  const armRm=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.06,0.7,10),skin);armRm.position.y=-0.32;armR.add(armRm);
  const blade=new THREE.Group();blade.position.set(0,-0.68,0.05);
  const guard=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.05,0.08),glow);blade.add(guard);
  const edge=new THREE.Mesh(new THREE.BoxGeometry(0.045,1.5,0.11),
    new THREE.MeshBasicMaterial({color:b.color,transparent:true,opacity:0.92}));
  edge.position.y=-0.82;blade.add(edge);
  const tip=new THREE.Mesh(new THREE.ConeGeometry(0.06,0.28,4),edge.material);
  tip.position.y=-1.7;tip.rotation.x=Math.PI;blade.add(tip);
  armR.add(blade);armR.rotation.z=-0.5;g.add(armR);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(0.75,0.035,8,40),glow);
  ring.rotation.x=Math.PI/2;ring.position.y=0.06;g.add(ring);
  g.userData={wearMats:[dress,hair],armR,armL,blade,ring,skirt,legL:g.userData.legL,legR:g.userData.legR,arc:this.makeSlashArc(b.color)};
  g.add(g.userData.arc);
  g.userData.damageFX=this.makeDamageFX(b.color);g.add(g.userData.damageFX);
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  return g;},
 // OBJ parser: v (optional vertex colors r g b) + f. Normalizes to height 2.7,
 // feet at y=0, centered on x/z. Vertex colors used when present.

 // Clean recolor: classify baked MTL colors into a small palette. Per-face
 // colors (below) stop interpolation glitter between material regions.
 paletteColor(r,g,b,y){
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b);
  if(mx<0.09)return[0.07,0.05,0.15];                    // dark hair
  if(r>0.42&&r>g*1.18&&g>b*1.12)return[0.82,0.52,0.38]; // skin (deeper, survives lighting)
  if(b>r*1.25&&b>0.45)return[0.08,0.85,1.0];            // neon cyan accent
  if(mx<0.34)return[0.09,0.11,0.23];                    // dark suit panels
  if(mx-mn<0.10&&mx>0.55)return[0.62,0.68,0.82];        // silver-blue suit (not blown white)
  if(y<0.55)return[0.13,0.09,0.27];                     // boots
  return[0.55,0.62,0.78];},                             // silver suit
 // Procedural animation shader (no skeleton): breathing, run limb swing by
 // height/side regions, attack twist, dash lean, parry/ult lift.
 makeEveMaterial(){
  // No vertex deformation (looked weird): animation is whole-body only
  // (bob/lean/turn/lunge in engine.js). Smooth normals, solid colors.
  return new THREE.MeshStandardMaterial({color:0xc7cede,vertexColors:true,flatShading:false,
   roughness:0.68,metalness:0.04,emissive:0x0d0618,emissiveIntensity:0.05});},
 makeSlashArc(color){
  const arc=new THREE.Mesh(new THREE.TorusGeometry(1.55,0.07,8,36,Math.PI*1.15),
   new THREE.MeshBasicMaterial({color:color||0xff5ee0,transparent:true,opacity:0,
    blending:THREE.AdditiveBlending,depthWrite:false}));
  arc.position.set(0,1.45,0.25);arc.rotation.set(0.4,0,-0.7);arc.visible=false;
  return arc;},
 // Bake a natural A-pose: arms lowered toward body around shoulder pivots,
 // slight elbow bend forward, relaxed leg stance, gentle head tilt.
 // Smooth region weights avoid seams/tearing at region borders.
 naturalPose(x,y,z){
  const sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
  const side=x<0?-1:1,ax=Math.abs(x);
  // arms: rotate down/inward about shoulder (±0.27, 2.02)
  const armW=sm(0.30,0.44,ax)*(1-sm(2.08,2.28,y))*sm(0.72,1.05,y);
  if(armW>0){const px=0.27*side,py=2.02,ang=-side*0.20*armW;
   const dx=x-px,dy=y-py,ca=Math.cos(ang),sa=Math.sin(ang);
   x=px+dx*ca-dy*sa;y=py+dx*sa+dy*ca;
   // elbow/forearm bends slightly forward + inward
   const elb=sm(1.62,1.30,y)*armW;
   z+=elb*0.13;x-=side*elb*0.035;}
  // legs: slight outward stance + one foot a touch forward
  const legW=(1-sm(1.18,1.48,y))*sm(0.05,0.16,ax);
  if(legW>0){x+=side*legW*(1.35-y)*0.045;
   z+=(side>0?1:-0.55)*legW*(1.30-y)*0.05;}
  // head/hair gentle tilt
  const headW=sm(2.22,2.45,y);
  if(headW>0){const ang=0.045*headW,dx=x,dy=y-2.30;
   x=dx*Math.cos(ang)-dy*Math.sin(ang);y=2.30+dx*Math.sin(ang)+dy*Math.cos(ang);}
  return[x,y,z];},
 parseOBJ(text,color){
  const verts=[],cols=[],idx=[];let hasCol=false;
  for(const line of text.split(/\r?\n/)){
   if(line.charCodeAt(0)===118&&line.charCodeAt(1)===32){ // "v "
    const p=line.split(/\s+/);
    verts.push(+p[1],+p[2],+p[3]);
    if(p.length>=7){hasCol=true;cols.push(+p[4],+p[5],+p[6]);}
    else cols.push(1,1,1);}
   else if(line.charCodeAt(0)===102&&line.charCodeAt(1)===32){ // "f "
    const p=line.trim().split(/\s+/);
    const f=p.slice(1).map(t=>{const n=parseInt(t,10);return n<0?verts.length/3+n:n-1;});
    for(let i=1;i+1<f.length;i++)idx.push(f[0],f[i],f[i+1]);}
  }
  if(!verts.length||!idx.length)throw new Error("empty obj");
  // Indexed mesh + smooth normals + solid baked material colors.
  // (Per-face expansion/palette voting caused glitter triangle noise.)
  let mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9,mnz=1e9,mxz=-1e9;
  for(let i=0;i<verts.length;i+=3){
   mnx=Math.min(mnx,verts[i]);mxx=Math.max(mxx,verts[i]);
   mny=Math.min(mny,verts[i+1]);mxy=Math.max(mxy,verts[i+1]);
   mnz=Math.min(mnz,verts[i+2]);mxz=Math.max(mxz,verts[i+2]);}
  const s=2.7/((mxy-mny)||1),cx=(mnx+mxx)/2,cz=(mnz+mxz)/2;
  const sp=verts;
  const pos=new Float32Array(sp.length);
  for(let i=0;i<sp.length;i+=3){
   pos[i]=(sp[i]-cx)*s;pos[i+1]=(sp[i+1]-mny)*s;pos[i+2]=(sp[i+2]-cz)*s;}
  // Fusion9 makeup + outfit coloring (position-aware, tasteful):
  // blush cheeks, rose lips, pink eyeshadow + dark eyeliner band;
  // outfit = pearl-silver -> violet gradient, pink/cyan accents, gold trim.
  const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
  for(let i=0;i<cols.length;i+=3){
   const r=cols[i],g=cols[i+1],b=cols[i+2];
   const x=pos[i],y=pos[i+1],z=pos[i+2],ax=Math.abs(x);
   const isSkin=r>0.9&&g>0.6&&g<0.85&&b<0.7;
   const isWhite=r>0.93&&g>0.93&&b>0.93, isSilver=r>0.8&&g>0.82&&b>0.9&&!isWhite;
   const isDark=Math.max(r,g,b)<0.34, isHair=Math.max(r,g,b)<0.09;
   let c=null;
   if(isSkin){c=[0.85,0.56,0.42];
    if(z>0.05&&y>2.24&&y<2.58){ // face front only
     if(ax>0.09&&ax<0.24&&y>2.30&&y<2.43)c=mix(c,[0.98,0.45,0.62],0.55);       // blush 胭脂
     if(ax<0.06&&y>2.27&&y<2.34&&z>0.12)c=[0.82,0.22,0.38];                     // rose lips 唇色
     if(ax>0.04&&ax<0.17&&y>2.475&&y<2.53)c=mix(c,[0.85,0.40,0.75],0.6);        // pink eyeshadow 眼影
     if(ax>0.04&&ax<0.17&&y>2.435&&y<2.475&&z>0.10)c=[0.10,0.06,0.18];}}        // eyeliner 眼線
   else if(isWhite||isSilver){const k=Math.max(0,Math.min(1,(2.2-y)/2.2));
    c=mix([0.88,0.86,0.98],[0.42,0.34,0.86],k*0.85);                            // pearl -> violet
    if(y>1.24&&y<1.40)c=[0.98,0.76,0.28];                                        // gold waist trim
    else if(y>2.02&&y<2.20)c=mix(c,[0.98,0.76,0.28],0.55);                       // gold collar
    else if(ax>0.30&&y>0.75&&y<1.05)c=[1.0,0.37,0.78];                           // pink cuffs
    else if(y<0.35)c=mix(c,[0.10,0.75,0.95],0.45);}                              // cyan boots glow
   else if(isHair)c=mix([0.10,0.07,0.24],[0.45,0.16,0.55],Math.max(0,Math.min(1,(x+0.3)/0.6))*0.5);
   else if(isDark)c=(y>1.24&&y<1.40)?[0.98,0.76,0.28]:[0.17,0.11,0.38];          // deep violet panels
   else if(r>0.9&&g>0.78&&b>0.78)c=[0.95,0.55,0.72];                             // pink trim
   if(c){cols[i]=c[0];cols[i+1]=c[1];cols[i+2]=c[2];}}
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute("color",new THREE.Float32BufferAttribute(cols,3));
  geo.setIndex(idx);geo.computeVertexNormals();
  geo.userData.baseColor=new Float32Array(cols);
  const mesh=new THREE.Mesh(geo,this.makeEveMaterial());
  mesh.castShadow=true;mesh.frustumCulled=false;
  const g=new THREE.Group();g.add(mesh);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(0.75,0.035,8,40),
   new THREE.MeshBasicMaterial({color:color||0xff5ee0}));
  ring.rotation.x=Math.PI/2;ring.position.y=0.06;g.add(ring);
  const arc=this.makeSlashArc(color);g.add(arc);
  const damageFX=this.makeDamageFX(color);g.add(damageFX);
  g.userData={armR:new THREE.Group(),armL:new THREE.Group(),ring,skirt:null,
   isOBJ:true,arc,damageFX,anim:{mesh}};
  return g;},
 // ---- Battle-damage tiers (armor only — never skin exposure) ----
 // HP fraction -> tier 0 pristine .. 4 critical. Pure logic, harness-tested.
 damageTier(hpFrac){
  hpFrac=Math.max(0,Math.min(1,hpFrac===undefined?1:hpFrac));
  if(hpFrac>=0.85)return{tier:0,label:"pristine",crack:0,sparkRate:0,desat:0};
  if(hpFrac>=0.65)return{tier:1,label:"scuffed",crack:0.18,sparkRate:0,desat:0.15};
  if(hpFrac>=0.45)return{tier:2,label:"cracked",crack:0.45,sparkRate:0,desat:0.32};
  if(hpFrac>=0.25)return{tier:3,label:"heavy",crack:0.72,sparkRate:2.2,desat:0.5};
  return{tier:4,label:"critical",crack:1,sparkRate:5,desat:0.68};},
 // Continuous crack reveal from wear 0..1 (wear already mixes HP loss + waves).
 crackAmount(wear){return Math.max(0,Math.min(1,((wear||0)-0.12)/0.62));},
 // Desaturate toward luminance + darken. Pure, harness-tested.
 desaturate(c,amt,darken){
  const lum=0.299*c[0]+0.587*c[1]+0.114*c[2],k=1-(darken||0);
  return c.map(v=>(v+(lum-v)*amt)*k);},
 // Glowing armor crack lines hugging the body silhouette (torso/arms/legs),
 // revealed progressively via drawRange as damage grows; nodes add glow dots.
 // Deterministic layout (seeded) so every clone/repair looks consistent.
 makeDamageFX(color){
  let seed=1337;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  const segs=[]; // {pts:[x,y,z,x,y,z],th:reveal threshold 0..1,col:[r,g,b]}
  const palette=[[0.1,0.9,1.0],[1.0,0.37,0.85],[1.0,0.55,0.12]]; // cyan/magenta/ember
  const radiusAt=y=>y<1.15?0.30:y<1.95?0.40:0.30;
  for(let c=0;c<30;c++){
   let y=0.35+rnd()*1.85;                 // legs..shoulders, never head/face
   let a=rnd()*Math.PI*2;
   const th=c/30,col=palette[c%3],steps=3+Math.floor(rnd()*3);
   for(let s=0;s<steps;s++){
    const y2=Math.max(0.25,Math.min(2.25,y+(rnd()-0.62)*0.34));
    const a2=a+(rnd()-0.5)*0.85,r1=radiusAt(y)+0.015,r2=radiusAt(y2)+0.015;
    segs.push({pts:[Math.sin(a)*r1,y,Math.cos(a)*r1,Math.sin(a2)*r2,y2,Math.cos(a2)*r2],
     th:Math.min(1,th+s*0.03),col});
    y=y2;a=a2;}}
  segs.sort((p,q)=>p.th-q.th); // drawRange reveals lowest thresholds first
  const pos=[],colA=[];
  for(const s of segs){pos.push(...s.pts);colA.push(...s.col,...s.col);}
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute("color",new THREE.Float32BufferAttribute(colA,3));
  geo.setDrawRange(0,0);
  const lines=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({
   vertexColors:true,transparent:true,opacity:0,blending:THREE.AdditiveBlending,
   depthWrite:false}));
  const nodeGeo=new THREE.BufferGeometry();
  nodeGeo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  nodeGeo.setAttribute("color",new THREE.Float32BufferAttribute(colA,3));
  nodeGeo.setDrawRange(0,0);
  const nodes=new THREE.Points(nodeGeo,new THREE.PointsMaterial({
   size:0.055,vertexColors:true,transparent:true,opacity:0,
   blending:THREE.AdditiveBlending,depthWrite:false}));
  const g=new THREE.Group();g.name="damageFX";g.add(lines);g.add(nodes);
  g.userData={lines,nodes,totalVerts:pos.length/3,crack:0};
  g.visible=false;
  return g;},
 // Reveal/pulse cracks. crack 0..1; pulseT = time for flicker (optional).
 setCracks(hero,crack,pulseT){
  const fx=hero&&hero.userData.damageFX;if(!fx)return;
  crack=Math.max(0,Math.min(1,crack||0));
  fx.userData.crack=crack;
  fx.visible=crack>0.02;
  if(!fx.visible)return;
  const n=Math.floor(fx.userData.totalVerts*crack/2)*2;
  fx.userData.lines.geometry.setDrawRange(0,n);
  fx.userData.nodes.geometry.setDrawRange(0,n);
  const flicker=pulseT===undefined?1:0.78+0.22*Math.sin(pulseT*9)+
   (crack>0.7?0.18*Math.sin(pulseT*37):0); // critical = unstable energy
  const base=0.35+0.65*crack;
  fx.userData.lines.material.opacity=Math.min(1,base*flicker);
  fx.userData.nodes.material.opacity=Math.min(1,base*0.9*flicker);},
 // Battle-worn suit (tasteful): scuffs/dirt + torn OUTER panels revealing a
 // dark underlayer/armor beneath — always fully covered, never skin/nudity.
 // wear 0..1 scales with HP loss + waves; heal/new run repairs (wear drops).
 applyWear(hero,wear){
  wear=Math.max(0,Math.min(1,wear||0));
  if(!hero)return;
  const stage=Math.round(wear*20);
  if(hero.userData._wearStage===stage)return;hero.userData._wearStage=stage;
  this.setCracks(hero,this.crackAmount(wear));
  if(hero.userData.wearMats)for(const m of hero.userData.wearMats){
   if(m.userData._base===undefined)m.userData._base=m.color.getHex();
   m.color.setHex(m.userData._base);
   const d=this.desaturate([m.color.r,m.color.g,m.color.b],wear*0.55,wear*0.38);
   m.color.setRGB(d[0],d[1],d[2]);}
  hero.traverse(o=>{
   if(!o.isMesh||!o.geometry||!(o.geometry.userData&&o.geometry.userData.baseColor))return;
   const base=o.geometry.userData.baseColor,posA=o.geometry.attributes.position.array;
   const colA=o.geometry.attributes.color.array;
   const under=[0.06,0.07,0.13]; // dark underlayer/armor under torn panels
   const crackAmt=this.crackAmount(wear);
   for(let i=0;i<base.length;i+=3){
    const r=base[i],g=base[i+1],b=base[i+2];
    const x=posA[i],y=posA[i+1],z=posA[i+2];
    const isSkin=r>0.72&&r<0.9&&g>0.42&&g<0.62&&b<0.5;
    const isHair=r<0.5&&g<0.2&&b>0.15&&b<0.6&&y>2.1;
    // smooth low-frequency wear only (hash speckle caused glitter noise)
    const patch=0.5+0.5*Math.sin(x*3.1+y*2.3)*Math.sin(y*2.7-z*3.7);
    if(!isSkin&&!isHair&&wear>0.35&&patch>1.15-wear*0.55){ // torn panel -> underlayer
     colA[i]=under[0];colA[i+1]=under[1];colA[i+2]=under[2];}
    else{const dirt=isSkin||isHair?wear*0.06:wear*(0.12+0.22*patch);
     let cr=r*(1-dirt)+0.16*dirt,cg=g*(1-dirt)+0.13*dirt,cb=b*(1-dirt)+0.10*dirt;
     const d=this.desaturate([cr,cg,cb],isSkin||isHair?wear*0.18:wear*0.55,0);
     colA[i]=d[0];colA[i+1]=d[1];colA[i+2]=d[2];}}
   o.geometry.attributes.color.needsUpdate=true;});},
 cloneEve(stats){
  const g=this.eveTemplate.clone(true);
  const mesh=g.children[0];mesh.geometry=mesh.geometry.clone();mesh.material=this.makeEveMaterial(); // own uniforms
  const arc=g.children[2]||null;
  if(arc)arc.material=arc.material.clone();
  const damageFX=g.getObjectByName("damageFX")||null;
  if(damageFX)damageFX.traverse(o=>{if(o.material)o.material=o.material.clone();});
  g.userData={armR:new THREE.Group(),armL:new THREE.Group(),
   ring:g.children[1]||null,skirt:null,isOBJ:true,arc,damageFX,
   anim:{mesh}};
  return g;}
};
