// PUBG-style layout editor: drag real HUD buttons, size + opacity, persist.
const DiySys={
 editing:false,selected:null,draft:null,
 buttons(){return["atk","dodge","parry","ult","pause","camera"].map(k=>({k,el:document.getElementById("btn-"+k)})).filter(x=>x.el);},
 applyLayout(layout){layout=layout||SaveSys.data.layout||{};
  for(const{k,el}of this.buttons()){const L=layout[k]||{x:0,y:0,scale:1,opacity:1};
   el.style.transform=`translate(${L.x}px,${L.y}px) scale(${L.scale})`;el.style.opacity=L.opacity;}},
 openEditor(){
  this.editing=true;this.draft=JSON.parse(JSON.stringify(SaveSys.data.layout||{}));
  document.getElementById("layout-editor").style.display="block";
  document.getElementById("hud").style.display="block";
  document.getElementById("touch-ui").style.display="block";
  this.applyLayout(this.draft);
  for(const{k,el}of this.buttons()){
   el.classList.add("editing");
   el.onpointerdown=e=>{e.preventDefault();this.selected=k;this.syncSliders();
    this.buttons().forEach(x=>x.el.classList.toggle("sel",x.k===k));
    const L=this.draft[k]=this.draft[k]||{x:0,y:0,scale:1,opacity:1};
    const sx=e.clientX-L.x,sy=e.clientY-L.y;
    const move=ev=>{L.x=Math.max(-innerWidth/2,Math.min(innerWidth/2,ev.clientX-sx));
      L.y=Math.max(-innerHeight/2,Math.min(innerHeight/2,ev.clientY-sy));
      this.applyLayout(this.draft);};
    const up=()=>{removeEventListener("pointermove",move);removeEventListener("pointerup",up);};
    addEventListener("pointermove",move);addEventListener("pointerup",up);};}
 },
 syncSliders(){const L=(this.draft&&this.draft[this.selected])||{scale:1,opacity:1};
  document.getElementById("lay-size").value=L.scale;
  document.getElementById("lay-opacity").value=L.opacity;},
 setSelected(prop,val){if(!this.selected)return;
  const L=this.draft[this.selected]=this.draft[this.selected]||{x:0,y:0,scale:1,opacity:1};
  L[prop]=Math.max(prop==="scale"?0.6:0.2,Math.min(prop==="scale"?1.8:1,Number(val)||1));
  this.applyLayout(this.draft);},
 closeEditor(save){
  if(save){SaveSys.data.layout=this.draft;SaveSys.save();}
  this.editing=false;this.selected=null;
  document.getElementById("layout-editor").style.display="none";
  for(const{el}of this.buttons()){el.classList.remove("editing","sel");el.onpointerdown=null;}
  this.applyLayout();
  if(window.Game&&Game.state!=="play"){document.getElementById("hud").style.display="none";
   document.getElementById("touch-ui").style.display="none";}},
 reset(){this.draft={};this.applyLayout(this.draft);}
};
