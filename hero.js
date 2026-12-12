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
   const leg=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.07,0.85,10),skin);
   leg.position.set(0.16*s,0.45,0);g.add(leg);
   const boot=new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.13,0.3,10),dress);
   boot.position.set(0.16*s,0.16,0);g.add(boot);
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
  g.userData={armR,armL,blade,ring,skirt};
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  return g;},
 // OBJ parser: v (optional vertex colors r g b) + f. Normalizes to height 2.7,
 // feet at y=0, centered on x/z. Vertex colors used when present.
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
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));
  if(hasCol)geo.setAttribute("color",new THREE.Float32BufferAttribute(cols,3));
  geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingBox();
  const bb=geo.boundingBox,size=new THREE.Vector3();bb.getSize(size);
  const s=2.7/(size.y||1);
  geo.translate(-(bb.min.x+bb.max.x)/2,-bb.min.y,-(bb.min.z+bb.max.z)/2);
  geo.scale(s,s,s);
  const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({
   color:hasCol?0xffffff:(color||0xffc4dd),vertexColors:hasCol,
   roughness:0.55,metalness:0.18,emissive:0x1a0a18}));
  mesh.castShadow=true;
  const g=new THREE.Group();g.add(mesh);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(0.75,0.035,8,40),
   new THREE.MeshBasicMaterial({color:color||0xff5ee0}));
  ring.rotation.x=Math.PI/2;ring.position.y=0.06;g.add(ring);
  g.userData={armR:new THREE.Group(),armL:new THREE.Group(),ring,skirt:null,isOBJ:true};
  return g;},
 cloneEve(stats){
  const g=this.eveTemplate.clone(true);
  g.userData={armR:new THREE.Group(),armL:new THREE.Group(),
   ring:g.children[1]||null,skirt:null,isOBJ:true};
  return g;}
};
