// Multiplayer via existing Cloudflare room server (host-authoritative, simplified:
// lobby + start sync + ghost position/state sync; each device runs its own waves).
const Net={
 SERVER:"wss://neon-overdrive-online.auyukyeung2025.workers.dev",
 ws:null,role:null,code:null,myId:null,hostId:null,peers:new Set(),onEvent:null,
 connect(code,role){
  this.close();this.code=code;this.role=role;
  return new Promise((resolve,reject)=>{
   let settled=false;
   const ws=new WebSocket(this.SERVER+"/room/"+encodeURIComponent(code)+"?role="+role);
   this.ws=ws;
   const to=setTimeout(()=>{if(!settled){settled=true;reject(new Error("timeout"));}},10000);
   ws.onmessage=ev=>{let m;try{m=JSON.parse(ev.data);}catch(e){return;}
    if(m.type==="__welcome"){this.myId=m.yourId;this.hostId=m.hostId;
     if(!settled){settled=true;clearTimeout(to);resolve(m);}return;}
    if(m.type==="__error"){if(!settled){settled=true;clearTimeout(to);reject(new Error(m.code));}
     else if(this.onEvent)this.onEvent(m);return;}
    if(m.type==="__peer_join")this.peers.add(m.from);
    if(m.type==="__peer_close")this.peers.delete(m.from);
    if(this.onEvent)this.onEvent(m);};
   ws.onerror=()=>{if(!settled){settled=true;clearTimeout(to);reject(new Error("ws-error"));}};
   ws.onclose=()=>{if(this.onEvent)this.onEvent({type:"__closed"});};
  });},
 send(data,to){if(!this.ws||this.ws.readyState!==1)return;
  this.ws.send(JSON.stringify(this.role==="host"?{to:to||null,data}:{data}));},
 close(){if(this.ws){try{this.ws.onclose=null;this.ws.close();}catch(e){}this.ws=null;}
  this.peers.clear();this.myId=null;}
};
