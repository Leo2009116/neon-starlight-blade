// Procedural stylized anime heroine + Eve OBJ model (decimated from user-supplied
// 46MB OBJ to ~56k tris, MTL Kd baked as vertex colors; no textures supplied).
// Eve template is cached after first load; procedural hero is the fallback.
const HeroFactory={
 eveTemplate:null,
 build(stats){
  if(stats.base.id==="eve"&&this.eveTemplate)return this.cloneEve(stats);
  const b=stats.base,g=new THREE.Group();
  const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.45,metalness:0.25,emissive:c,emissiveIntensity:0.12});
  const skin=mat(0xffd9c4),dress=mat(b.dress),hair=mat(b.hair),glow=new THREE.MeshBasicMaterial({color:b.color});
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
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  return g;},
 // OBJ parser: v (optional vertex colors r g b) + f. Normalizes to height 2.7,
 // feet at y=0, centered on x/z. Vertex colors used when present.

 // Clean recolor: classify baked MTL colors into a small palette. Per-face
 // colors (below) stop interpolation glitter between material regions.
 paletteColor(r,g,b,y){
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b);
  if(mx<0.09)return[0.07,0.05,0.15];                    // dark hair
  if(r>0.42&&r>g*1.18&&g>b*1.12)return[1.0,0.71,0.54]; // skin
  if(b>r*1.25&&b>0.45)return[0.08,0.85,1.0];            // neon cyan accent
  if(mx<0.34)return[0.09,0.11,0.23];                    // dark suit panels
  if(mx-mn<0.10&&mx>0.55)return[0.97,0.98,1.0];        // white/silver suit
  if(y<0.55)return[0.13,0.09,0.27];                     // boots
  return[0.70,0.79,0.96];},                             // silver suit
 // Procedural animation shader (no skeleton): breathing, run limb swing by
 // height/side regions, attack twist, dash lean, parry/ult lift.
 makeEveMaterial(){
  const uniforms={uTime:{value:0},uMove:{value:0},uSwing:{value:0},
   uDash:{value:0},uParry:{value:0},uUlt:{value:0}};
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:false,
   roughness:0.62,metalness:0.08,emissive:0x140a20,emissiveIntensity:0.35});
  mat.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,uniforms);
   sh.vertexShader="uniform float uTime,uMove,uSwing,uDash,uParry,uUlt;\n"+
    sh.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
     float side=sign(position.x);
     float legW=(1.0-smoothstep(0.15,1.45,position.y))*step(0.07,abs(position.x));
     float armW=smoothstep(0.30,0.52,abs(position.x))*(1.0-smoothstep(1.95,2.35,position.y))*smoothstep(0.85,1.25,position.y);
     float runPh=uTime*8.2;
     transformed.z+=sin(runPh+side*3.14159)*0.15*legW*uMove;
     transformed.y+=max(0.0,cos(runPh+side*3.14159))*0.045*legW*uMove;
     transformed.z+=sin(runPh-side*3.14159)*0.09*armW*uMove;
     transformed.x+=sin(uTime*1.4+position.y*1.6)*0.006*smoothstep(1.2,2.4,position.y);
     transformed.y+=sin(uTime*1.8)*0.010*smoothstep(1.1,2.0,position.y)*(1.0-uMove);
     float twist=uSwing*smoothstep(0.9,2.1,position.y);
     float ca=cos(twist),sa=sin(twist);
     transformed.xz=mat2(ca,-sa,sa,ca)*transformed.xz;
     transformed.z+=uDash*0.22*smoothstep(0.4,2.4,position.y);
     transformed.y+=uParry*0.05+uUlt*0.16*smoothstep(1.0,2.4,position.y);
     transformed.xz*=1.0+uUlt*0.05*sin(uTime*22.0);`);
  };
  mat.userData.uniforms=uniforms;
  return mat;},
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
  // Smooth normals from indexed mesh, then expand to per-face palette colors.
  const src=new THREE.BufferGeometry();
  src.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));
  src.setIndex(idx);src.computeVertexNormals();src.computeBoundingBox();
  const bb=src.boundingBox,size=new THREE.Vector3();bb.getSize(size);
  const s=2.7/(size.y||1),cx=(bb.min.x+bb.max.x)/2,cz=(bb.min.z+bb.max.z)/2;
  const pos=[],nor=[],col=[],sp=src.attributes.position.array,sn=src.attributes.normal.array;
  for(let f=0;f<idx.length;f+=3){
   const ids=[idx[f],idx[f+1],idx[f+2]];
   const cy=ids.reduce((a,id)=>a+(sp[id*3+1]-bb.min.y)*s,0)/3;
   let fc=[0.9,0.93,0.98];
   if(hasCol){const votes={};
    for(const id of ids){const c=this.paletteColor(cols[id*3],cols[id*3+1],cols[id*3+2],cy);
     const k=c.join(",");votes[k]=(votes[k]||0)+1;}
    fc=Object.keys(votes).sort((a,b)=>votes[b]-votes[a])[0].split(",").map(Number);}
   for(const id of ids){
    const pp=this.naturalPose((sp[id*3]-cx)*s,(sp[id*3+1]-bb.min.y)*s,(sp[id*3+2]-cz)*s);
    pos.push(pp[0],pp[1],pp[2]);
    nor.push(sn[id*3],sn[id*3+1],sn[id*3+2]);col.push(fc[0],fc[1],fc[2]);}}
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));
  geo.setAttribute("color",new THREE.Float32BufferAttribute(col,3));
  geo.userData.baseColor=new Float32Array(col);
  const mesh=new THREE.Mesh(geo,this.makeEveMaterial());
  mesh.castShadow=true;mesh.frustumCulled=false;
  const g=new THREE.Group();g.add(mesh);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(0.75,0.035,8,40),
   new THREE.MeshBasicMaterial({color:color||0xff5ee0}));
  ring.rotation.x=Math.PI/2;ring.position.y=0.06;g.add(ring);
  const arc=this.makeSlashArc(color);g.add(arc);
  g.userData={armR:new THREE.Group(),armL:new THREE.Group(),ring,skirt:null,
   isOBJ:true,arc,anim:{mesh,uniforms:mesh.material.userData.uniforms}};
  return g;},
 // Battle-worn suit (tasteful): scuffs/dirt + torn OUTER panels revealing a
 // dark underlayer/armor beneath — always fully covered, never skin/nudity.
 // wear 0..1 scales with HP loss + waves; heal/new run repairs (wear drops).
 applyWear(hero,wear){
  wear=Math.max(0,Math.min(1,wear||0));
  if(!hero)return;
  const stage=Math.round(wear*20);
  if(hero.userData._wearStage===stage)return;hero.userData._wearStage=stage;
  if(hero.userData.wearMats)for(const m of hero.userData.wearMats){
   if(m.userData._base===undefined)m.userData._base=m.color.getHex();
   m.color.setHex(m.userData._base).multiplyScalar(1-wear*0.38);}
  hero.traverse(o=>{
   if(!o.isMesh||!o.geometry||!o.geometry.userData.baseColor)return;
   const base=o.geometry.userData.baseColor,posA=o.geometry.attributes.position.array;
   const colA=o.geometry.attributes.color.array;
   const under=[0.06,0.07,0.13]; // dark underlayer/armor under torn panels
   for(let i=0;i<base.length;i+=3){
    const r=base[i],g=base[i+1],b=base[i+2];
    const isSkin=r>0.9&&g>0.6&&g<0.85&&b<0.7;
    const isHair=r<0.12&&g<0.1&&b<0.2;
    const x=posA[i],y=posA[i+1],z=posA[i+2];
    const h=Math.abs(Math.sin(x*37.7+y*61.3+z*23.9)*43758.5453)%1; // deterministic
    if(!isSkin&&!isHair&&h<wear*0.5){ // torn outer panel -> underlayer
     colA[i]=under[0];colA[i+1]=under[1];colA[i+2]=under[2];}
    else{const dirt=isSkin||isHair?wear*0.10:wear*(0.18+0.35*h);
     colA[i]=r*(1-dirt)+0.16*dirt;colA[i+1]=g*(1-dirt)+0.13*dirt;
     colA[i+2]=b*(1-dirt)+0.10*dirt;}}
   o.geometry.attributes.color.needsUpdate=true;});},
 cloneEve(stats){
  const g=this.eveTemplate.clone(true);
  const mesh=g.children[0];mesh.geometry=mesh.geometry.clone();mesh.material=this.makeEveMaterial(); // own uniforms
  const arc=g.children[2]||null;
  if(arc)arc.material=arc.material.clone();
  g.userData={armR:new THREE.Group(),armL:new THREE.Group(),
   ring:g.children[1]||null,skirt:null,isOBJ:true,arc,
   anim:{mesh,uniforms:mesh.material.userData.uniforms}};
  return g;}
};
