/* Gem Rush 3D — Mobile Web Version (Three.js)
   Wahi game jo Roblox ke liye banaya tha, ab phone browser me khelne ke liye! */
(function () {
'use strict';

/* ============ Helpers ============ */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
var rng = mulberry32(20241229);
function rand(a,b){return a+rng()*(b-a);}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function lerpAngle(a,b,t){var d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*t;}

/* ============ Save (phone me progress) ============ */
var SAVE_KEY='gemrush3d-web-v1';
var S={coins:0,gems:0,stage:1,speedLv:0,jumpLv:0,magnet:false};
try{var raw=localStorage.getItem(SAVE_KEY);if(raw){var p=JSON.parse(raw);if(p&&typeof p==='object'){for(var k in S){if(typeof p[k]==='number'||typeof p[k]==='boolean')S[k]=p[k];}}}}catch(e){}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));}catch(e){}}

/* ============ DOM ============ */
function $(id){return document.getElementById(id);}
var hudTop=$('hud-top'), toastEl=$('toast'), flashEl=$('flash');
var toastTimer=null;
function showToast(msg){
  toastEl.textContent=msg;
  toastEl.classList.add('show');
  if(toastTimer)clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){toastEl.classList.remove('show');},2200);
}

/* ============ Sounds (chhoti si beeps) ============ */
var AC=null;
function initAudio(){if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){AC=null;}}
function beep(freq,dur,type,vol,delay){
  if(!AC)return;
  try{
    var t=AC.currentTime+(delay||0);
    var o=AC.createOscillator(),g=AC.createGain();
    o.type=type||'square';o.frequency.setValueAtTime(freq,t);
    g.gain.setValueAtTime(vol||0.07,t);
    g.gain.exponentialRampToValueAtTime(0.001,t+dur);
    o.connect(g);g.connect(AC.destination);
    o.start(t);o.stop(t+dur+0.03);
  }catch(e){}
}
function sndCoin(){beep(950,.07,'square',.06,0);beep(1400,.11,'square',.06,.06);}
function sndGem(){beep(700,.09,'triangle',.09,0);beep(1050,.09,'triangle',.09,.08);beep(1500,.16,'triangle',.09,.16);}
function sndJump(){beep(420,.08,'square',.045,0);}
function sndDie(){beep(190,.22,'sawtooth',.07,0);beep(110,.3,'sawtooth',.07,.12);}
function sndWin(){var n=[523,659,784,1047];for(var i=0;i<n.length;i++)beep(n[i],.18,'triangle',.1,i*.13);}
function sndChk(){beep(660,.1,'triangle',.09,0);beep(990,.16,'triangle',.09,.1);}
function sndBuy(){beep(800,.08,'square',.07,0);beep(1200,.14,'square',.07,.08);}
function sndErr(){beep(160,.16,'sawtooth',.07,0);}

/* ============ Three.js setup ============ */
var container=$('game-container');
var scene=new THREE.Scene();
scene.background=new THREE.Color(0x87c5eb);
scene.fog=new THREE.Fog(0x87c5eb,75,240);
var camera=new THREE.PerspectiveCamera(65,window.innerWidth/window.innerHeight,0.1,600);
var renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.setSize(window.innerWidth,window.innerHeight);
container.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xcfe6ff,0x6a8f5a,0.95));
var sun=new THREE.DirectionalLight(0xffffff,0.65);
sun.position.set(50,90,30);
scene.add(sun);

function lam(c){return new THREE.MeshLambertMaterial({color:c});}
function box(w,h,d,color,x,y,z,parent){
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),lam(color));
  m.position.set(x,y,z);(parent||scene).add(m);return m;
}

/* ============ World ============ */
var platforms=[];   // {cx,cz,hw,hd,top,mesh,moving,delta,checkpointStage}
function addPlatform(cx,cz,w,d,top,color,opts){
  opts=opts||{};
  var m=box(w,1,d,color,cx,top-0.5,cz);
  var p={cx:cx,cz:cz,hw:w/2,hd:d/2,top:top,mesh:m,moving:opts.moving||null,
         delta:new THREE.Vector3(),checkpointStage:opts.checkpointStage||0};
  platforms.push(p);return p;
}

/* Text sprite (STAGE 1, FINISH label) */
function textSprite(text,w,h,bg,fg){
  var c=document.createElement('canvas');c.width=512;c.height=160;
  var g=c.getContext('2d');
  g.fillStyle=bg;g.fillRect(0,0,512,160);
  g.strokeStyle=fg;g.lineWidth=8;g.strokeRect(10,10,492,140);
  g.fillStyle=fg;g.font='bold 62px Arial';g.textAlign='center';g.textBaseline='middle';
  g.fillText(text,256,86);
  var tex=new THREE.CanvasTexture(c);
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));
  sp.scale.set(w,h,1);return sp;
}

/* Baseplate (grass ground, top y=0) */
var baseMesh=box(170,1,320,0x63b85e,0,-0.5,-70);
platforms.push({cx:0,cz:-70,hw:85,hd:160,top:0,mesh:baseMesh,moving:null,delta:new THREE.Vector3(),checkpointStage:0});

/* Lava bada wala (course ke neeche) */
var LAVA={x1:-17,x2:17,z1:-185,z2:21};
var lavaMat=new THREE.MeshBasicMaterial({color:0xff5a1f});
var lavaMesh=new THREE.Mesh(new THREE.BoxGeometry(34,0.6,206),lavaMat);
lavaMesh.position.set(0,0.25,-82);
scene.add(lavaMesh);
function inLava(x,z){return x>=LAVA.x1&&x<=LAVA.x2&&z>=LAVA.z1&&z<=LAVA.z2;}

/* Spawn island */
var SPAWN_PT={x:0,y:1,z:30};
addPlatform(0,30,16,16,1,0x7ecb6f);

/* Spawn par board */
(function makeSign(){
  var c=document.createElement('canvas');c.width=512;c.height=160;
  var g=c.getContext('2d');
  g.fillStyle='#23233d';g.fillRect(0,0,512,160);
  g.strokeStyle='#ffd700';g.lineWidth=10;g.strokeRect(8,8,496,144);
  g.fillStyle='#ffd700';g.font='bold 60px Arial';g.textAlign='center';g.textBaseline='middle';
  g.fillText('GEM RUSH 3D',256,84);
  var tex=new THREE.CanvasTexture(c);
  var board=new THREE.Mesh(new THREE.PlaneGeometry(7.5,2.3),
    new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
  board.position.set(0,3.4,24);scene.add(board);
  var poleGeo=new THREE.CylinderGeometry(0.22,0.22,3.4,8);
  [-3,3].forEach(function(x){
    var pole=new THREE.Mesh(poleGeo,lam(0x7a5228));
    pole.position.set(x,1.7,24);scene.add(pole);
  });
})();

/* ============ Coins & Gems ============ */
var coinGeo=new THREE.CylinderGeometry(1.05,1.05,0.32,20);
coinGeo.rotateX(Math.PI/2);
var coinMat=new THREE.MeshBasicMaterial({color:0xffc832});
var gemGeo=new THREE.OctahedronGeometry(1.05);
var gemMat=new THREE.MeshBasicMaterial({color:0xc35bff});
var coins=[],gems=[];
function addCoin(x,y,z,follow){
  var m=new THREE.Mesh(coinGeo,coinMat);
  m.position.set(x,y,z);scene.add(m);
  coins.push({mesh:m,baseY:y,taken:false,respawnAt:0,phase:rand(0,6.28),
               follow:follow||null,followOff:follow?(x-follow.cx):0});
}
function addGem(x,y,z){
  var m=new THREE.Mesh(gemGeo,gemMat);
  m.position.set(x,y,z);scene.add(m);
  gems.push({mesh:m,baseY:y,taken:false,respawnAt:0,phase:rand(0,6.28)});
}

/* ============ Obby Course (30 platforms) ============ */
var palette=[0xffaa3c,0x5ac8ff,0xff6eb4,0xaa78ff,0x78e68c];
var respawnByStage={};
var flags=[];
var px=0,pz=15.5,ptop=2.2,lastPlat=null;
for(var i=1;i<=30;i++){
  if(i>1){
    px=clamp(px+rand(-4,4),-6,6);
    pz-=rand(7.5,10);
    ptop+=rand(1.0,1.9);
  }
  var sz=(i>20)?5.6:7;
  var isCp=(i%6===0);
  var col=isCp?0x2fe06b:palette[(i-1)%palette.length];
  var plat=addPlatform(px,pz,sz,sz,ptop,col,{checkpointStage:isCp?(i/6):0});
  if(isCp){
    var st=i/6;
    respawnByStage[st]={x:px,y:ptop,z:pz};
    var sp=textSprite('STAGE '+st,4.6,1.45,'rgba(20,40,25,0.85)','#7dff9a');
    sp.position.set(px,ptop+3.6,pz);scene.add(sp);
    var pole=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,3,6),lam(0x7a5228));
    pole.position.set(px+sz/2-0.8,ptop+1.5,pz-sz/2+0.8);scene.add(pole);
    var flag=new THREE.Mesh(new THREE.BoxGeometry(1.7,0.95,0.08),lam(0xff4444));
    flag.position.set(px+sz/2-0.8+0.85,ptop+2.55,pz-sz/2+0.8);scene.add(flag);
    flags.push(flag);
  }
  if(rng()<0.65)addCoin(px,ptop+1.7,pz);
  if(rng()<0.18)addGem(px,ptop+1.7,pz);
  lastPlat=plat;
}

/* Moving platforms (side route par extra coins) */
var mp1=addPlatform(-11,-28,6,6,9,0xffd23c,{moving:{range:7,speed:0.7,phase:0}});
addCoin(mp1.cx,mp1.top+1.7,mp1.cz,mp1);
var mp2=addPlatform(11,-78,6,6,13,0xffd23c,{moving:{range:7,speed:0.95,phase:2}});
addCoin(mp2.cx,mp2.top+1.7,mp2.cz,mp2);

/* Finish island */
var fx=clamp(px,-4,4), fz=pz-11, ftop=ptop+1.2;
var finishPlat=addPlatform(fx,fz,14,14,ftop,0xf0f0f0);
var goldPad=new THREE.Mesh(new THREE.BoxGeometry(9,0.3,9),new THREE.MeshBasicMaterial({color:0xffd700}));
goldPad.position.set(fx,ftop+0.15,fz);scene.add(goldPad);
var finSp=textSprite('FINISH!',6,1.9,'rgba(45,30,5,0.9)','#ffd700');
finSp.position.set(fx,ftop+4.2,fz);scene.add(finSp);

/* ============ Trees & Clouds ============ */
(function decorate(){
  var trunkGeo=new THREE.CylinderGeometry(0.5,0.7,4,7);
  var leafMats=[lam(0x3f9e4d),lam(0x55b862),lam(0x2f8f43)];
  for(var t=0;t<16;t++){
    var side=rng()<0.5?-1:1;
    var tx=side*rand(21,55), tz=rand(-170,38);
    var g=new THREE.Group();
    var trunk=new THREE.Mesh(trunkGeo,lam(0x7a5228));trunk.position.y=2;g.add(trunk);
    var l1=new THREE.Mesh(new THREE.IcosahedronGeometry(2.6,0),leafMats[t%3]);l1.position.y=5.2;g.add(l1);
    var l2=new THREE.Mesh(new THREE.IcosahedronGeometry(1.8,0),leafMats[(t+1)%3]);l2.position.set(1.2,6.8,0.4);g.add(l2);
    g.position.set(tx,0,tz);scene.add(g);
  }
})();
var clouds=[];
(function makeClouds(){
  var cm=new THREE.MeshBasicMaterial({color:0xffffff});
  for(var c=0;c<8;c++){
    var g=new THREE.Group();
    for(var s=0;s<3;s++){
      var b=new THREE.Mesh(new THREE.SphereGeometry(rand(3,5),10,8),cm);
      b.position.set(s*rand(3.5,5)-4,rand(-0.5,0.5),rand(-1.5,1.5));
      b.scale.y=0.55;g.add(b);
    }
    g.position.set(rand(-70,70),rand(34,52),rand(-180,40));
    scene.add(g);clouds.push(g);
  }
})();

/* ============ Player (blocky character) ============ */
function limb(parent,x,y,z,w,h,d,color){
  var g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),lam(color));
  m.position.y=-h/2+0.05;g.add(m);return g;
}
var playerMesh=new THREE.Group();
var body=new THREE.Group();playerMesh.add(body);
var legL=limb(body,-0.22,0.78,0,0.32,0.78,0.36,0x2b3a8f);
var legR=limb(body, 0.22,0.78,0,0.32,0.78,0.36,0x2b3a8f);
box(0.95,0.85,0.5,0x3c8bff,0,1.2,0,body);                 // torso
box(0.97,0.22,0.52,0xffd23c,0,1.05,0,body);               // belt stripe
var armL=limb(body,-0.62,1.55,0,0.3,0.78,0.34,0x3c8bff);
var armR=limb(body, 0.62,1.55,0,0.3,0.78,0.34,0x3c8bff);
box(0.68,0.62,0.62,0xffcf9e,0,1.98,0,body);               // head
box(0.1,0.14,0.05,0x222222,-0.16,2.02,0.32,body);         // eyes
box(0.1,0.14,0.05,0x222222, 0.16,2.02,0.32,body);
box(0.74,0.16,0.68,0xe04b4b,0,2.36,0,body);               // cap
box(0.7,0.07,0.34,0xe04b4b,0,2.28,0.48,body);             // cap brim
playerMesh.rotation.y=Math.PI;                            // face -Z (course ki taraf)
scene.add(playerMesh);

/* Player ke neeche shadow blob */
var blob=new THREE.Mesh(new THREE.CircleGeometry(0.85,20),
  new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.28,depthWrite:false}));
blob.rotation.x=-Math.PI/2;scene.add(blob);

/* ============ Player state ============ */
var respawn={x:SPAWN_PT.x,y:SPAWN_PT.y,z:SPAWN_PT.z};
if(respawnByStage[S.stage])respawn={x:respawnByStage[S.stage].x,y:respawnByStage[S.stage].y,z:respawnByStage[S.stage].z};
if(typeof S.stage!=='number'||S.stage<1)S.stage=1;
var P={
  pos:new THREE.Vector3(respawn.x,respawn.y+0.05,respawn.z),
  vy:0,grounded:false,jumps:2,groundPlat:null,
  facing:Math.PI,walkPhase:0,moveBlend:0
};
function baseSpeed(){return 8+S.speedLv*1.6;}
function jumpVel(){return 11+S.jumpLv*1.15;}

var now=0, deathCooldown=0, finishCooldown=0;
function die(){
  if(now<deathCooldown)return;
  deathCooldown=now+0.8;
  sndDie();
  flashEl.classList.add('go');
  setTimeout(function(){flashEl.classList.remove('go');},160);
  P.pos.set(respawn.x,respawn.y+0.1,respawn.z);
  P.vy=0;P.jumps=2;P.groundPlat=null;
  showToast('💥 Gir gaye! Checkpoint se wapas aaye');
}
function doJump(){
  if(P.jumps>0){
    P.vy=jumpVel();
    P.jumps--;
    P.grounded=false;P.groundPlat=null;
    sndJump();
  }
}

/* ============ Input ============ */
var keys={};
window.addEventListener('keydown',function(e){
  keys[e.code]=true;
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)doJump();}
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].indexOf(e.code)>=0)e.preventDefault();
});
window.addEventListener('keyup',function(e){keys[e.code]=false;});

/* Joystick */
var joyBase=$('joyBase'),joyKnob=$('joyKnob'),joy={x:0,y:0,id:null};
function joySet(cx,cy){
  var r=joyBase.getBoundingClientRect();
  var dx=cx-(r.left+r.width/2), dy=cy-(r.top+r.height/2);
  var len=Math.sqrt(dx*dx+dy*dy), max=46;
  if(len>max){dx=dx/len*max;dy=dy/len*max;}
  joy.x=dx/max;joy.y=dy/max;
  joyKnob.style.transform='translate(-50%,-50%) translate('+dx+'px,'+dy+'px)';
}
function joyReset(){
  joy.x=0;joy.y=0;joy.id=null;
  joyKnob.style.transform='translate(-50%,-50%)';
}
joyBase.addEventListener('pointerdown',function(e){
  joy.id=e.pointerId;joyBase.setPointerCapture(e.pointerId);joySet(e.clientX,e.clientY);e.preventDefault();
});
joyBase.addEventListener('pointermove',function(e){
  if(e.pointerId===joy.id)joySet(e.clientX,e.clientY);
});
['pointerup','pointercancel'].forEach(function(ev){
  joyBase.addEventListener(ev,function(e){if(e.pointerId===joy.id)joyReset();});
});

/* Buttons */
var sprintOn=false;
$('btnJump').addEventListener('pointerdown',function(e){e.preventDefault();doJump();});
$('btnSprint').addEventListener('click',function(){
  sprintOn=!sprintOn;
  this.classList.toggle('on',sprintOn);
  this.textContent=sprintOn?'🏃 Sprint ON':'🏃 Sprint';
});

/* Camera drag (screen par ungli ghumao) */
var yaw=0,pitch=0.32,dragId=null,lastDX=0,lastDY=0;
var cnv=renderer.domElement;
cnv.addEventListener('pointerdown',function(e){
  dragId=e.pointerId;lastDX=e.clientX;lastDY=e.clientY;
  try{cnv.setPointerCapture(e.pointerId);}catch(err){}
});
cnv.addEventListener('pointermove',function(e){
  if(e.pointerId!==dragId)return;
  yaw-=(e.clientX-lastDX)*0.005;
  pitch=clamp(pitch+(e.clientY-lastDY)*0.004,0.05,1.15);
  lastDX=e.clientX;lastDY=e.clientY;
});
['pointerup','pointercancel'].forEach(function(ev){
  cnv.addEventListener(ev,function(e){if(e.pointerId===dragId)dragId=null;});
});

/* ============ HUD & Shop ============ */
function updateHUD(){
  hudTop.innerHTML='🪙 '+S.coins+' &nbsp; 💎 '+S.gems+' &nbsp; 🚩 Stage '+S.stage;
}
var PRICES=[100,250,500];
var buySpeedEl=$('buySpeed'),buyJumpEl=$('buyJump'),buyMagnetEl=$('buyMagnet');
function refreshShop(){
  var bs,bc;
  if(S.speedLv>=3){bs='⚡ Speed Coil — MAX ✓';bc='maxed';}
  else{bs='⚡ Speed Coil Lv'+(S.speedLv+1)+' — '+PRICES[S.speedLv]+' 🪙';bc=(S.coins<PRICES[S.speedLv])?'poor':'';}
  buySpeedEl.textContent=bs;buySpeedEl.className='buy-btn'+(bc?' '+bc:'');
  if(S.jumpLv>=3){bs='🦘 Jump Coil — MAX ✓';bc='maxed';}
  else{bs='🦘 Jump Coil Lv'+(S.jumpLv+1)+' — '+PRICES[S.jumpLv]+' 🪙';bc=(S.coins<PRICES[S.jumpLv])?'poor':'';}
  buyJumpEl.textContent=bs;buyJumpEl.className='buy-btn'+(bc?' '+bc:'');
  if(S.magnet){buyMagnetEl.textContent='🧲 Coin Magnet — KHARIDA ✓';buyMagnetEl.className='buy-btn maxed';}
  else{buyMagnetEl.textContent='🧲 Coin Magnet — 750 🪙';buyMagnetEl.className='buy-btn'+(S.coins<750?' poor':'');}
}
function buy(item){
  initAudio();
  if(item==='speed'){
    if(S.speedLv>=3){showToast('⚡ Speed pehle se MAX hai!');sndErr();return;}
    var pr=PRICES[S.speedLv];
    if(S.coins<pr){showToast('❌ Coins kam hain bhai! Coins collect karo 🪙');sndErr();return;}
    S.coins-=pr;S.speedLv++;
    showToast('⚡ Speed badh gayi! Level '+S.speedLv);
  }else if(item==='jump'){
    if(S.jumpLv>=3){showToast('🦘 Jump pehle se MAX hai!');sndErr();return;}
    var pr2=PRICES[S.jumpLv];
    if(S.coins<pr2){showToast('❌ Coins kam hain bhai! Coins collect karo 🪙');sndErr();return;}
    S.coins-=pr2;S.jumpLv++;
    showToast('🦘 Jump badh gaya! Level '+S.jumpLv);
  }else if(item==='magnet'){
    if(S.magnet){showToast('🧲 Magnet pehle se hai tumhare paas!');sndErr();return;}
    if(S.coins<750){showToast('❌ 750 coins chahiye! Aur coins collect karo 🪙');sndErr();return;}
    S.coins-=750;S.magnet=true;
    showToast('🧲 Magnet mil gaya! Coins khud kheechega!');
  }
  sndBuy();save();updateHUD();refreshShop();
}
buySpeedEl.addEventListener('click',function(){buy('speed');});
buyJumpEl.addEventListener('click',function(){buy('jump');});
buyMagnetEl.addEventListener('click',function(){buy('magnet');});
$('btnShop').addEventListener('click',function(){refreshShop();$('shopPanel').classList.add('open');});
$('shopClose').addEventListener('click',function(){$('shopPanel').classList.remove('open');});
$('btnHelp').addEventListener('click',function(){$('startOverlay').style.display='flex';});
$('btnPlay').addEventListener('click',function(){
  initAudio();
  if(AC&&AC.state==='suspended')AC.resume();
  $('startOverlay').style.display='none';
  showToast('🎮 Khelo! Pehle platform par kudo!');
});
document.addEventListener('contextmenu',function(e){e.preventDefault();});

updateHUD();refreshShop();

/* ============ Physics helpers ============ */
function groundTopBelow(x,z,fromY){
  var best=-Infinity;
  for(var i=0;i<platforms.length;i++){
    var p=platforms[i];
    var px2=p.mesh?p.mesh.position.x:p.cx, pz2=p.mesh?p.mesh.position.z:p.cz;
    if(Math.abs(x-px2)<=p.hw+0.3&&Math.abs(z-pz2)<=p.hd+0.3&&p.top<=fromY+0.1&&p.top>best)best=p.top;
  }
  return best;
}

/* ============ Game loop ============ */
var clock=new THREE.Clock();
var camPos=null;
var centerTmp=new THREE.Vector3();
var mvx=0,mvz=0;

function animate(){
  requestAnimationFrame(animate);
  var dt=Math.min(clock.getDelta(),0.05);
  now=clock.elapsedTime;
  var t=now;

  /* Moving platforms + unka delta */
  for(var i=0;i<platforms.length;i++){
    var pl=platforms[i];
    pl.delta.set(0,0,0);
    if(pl.moving){
      var nx=pl.cx+Math.sin(t*pl.moving.speed+pl.moving.phase)*pl.moving.range;
      pl.delta.x=nx-pl.mesh.position.x;
      pl.mesh.position.x=nx;
    }
  }
  /* Moving platform par khade player ko carry karo */
  if(P.groundPlat&&P.groundPlat.moving)P.pos.add(P.groundPlat.delta);

  /* Input -> movement direction (camera ke hisaab se) */
  var fwdX=-Math.sin(yaw),fwdZ=-Math.cos(yaw);
  var rightX=Math.cos(yaw),rightZ=-Math.sin(yaw);
  var ix=joy.x,iz=-joy.y;
  if(keys['KeyW']||keys['ArrowUp'])iz+=1;
  if(keys['KeyS']||keys['ArrowDown'])iz-=1;
  if(keys['KeyD']||keys['ArrowRight'])ix+=1;
  if(keys['KeyA']||keys['ArrowLeft'])ix-=1;
  var ilen=Math.sqrt(ix*ix+iz*iz);
  if(ilen>1){ix/=ilen;iz/=ilen;ilen=1;}
  var sprinting=sprintOn||keys['ShiftLeft']||keys['ShiftRight'];
  var speed=baseSpeed()*(sprinting?1.5:1);
  mvx=(rightX*ix+fwdX*iz)*speed*ilen;
  mvz=(rightZ*ix+fwdZ*iz)*speed*ilen;
  var moving=ilen>0.05;

  /* Gravity + integrate */
  P.vy-=28*dt;
  if(P.vy<-34)P.vy=-34;
  var prevY=P.pos.y;
  P.pos.x+=mvx*dt;
  P.pos.z+=mvz*dt;
  P.pos.y+=P.vy*dt;

  /* Landing check */
  P.grounded=false;
  var gp=null,bestTop=-Infinity;
  for(var j=0;j<platforms.length;j++){
    var q=platforms[j];
    var qx=q.mesh?q.mesh.position.x:q.cx;
    var qz=q.mesh?q.mesh.position.z:q.cz;
    if(Math.abs(P.pos.x-qx)<=q.hw+0.35&&Math.abs(P.pos.z-qz)<=q.hd+0.35){
      if(prevY>=q.top-0.06&&P.pos.y<=q.top&&P.vy<=0&&q.top>bestTop){bestTop=q.top;gp=q;}
    }
  }
  if(gp){
    P.pos.y=gp.top;P.vy=0;P.grounded=true;P.groundPlat=gp;P.jumps=2;
  }else{
    P.groundPlat=null;
  }

  /* Death: lava ya neeche girna */
  if(P.pos.y<-5)die();
  else if(inLava(P.pos.x,P.pos.z)&&P.pos.y<1.0)die();

  /* Checkpoint */
  if(P.grounded&&P.groundPlat&&P.groundPlat.checkpointStage>0){
    var stg=P.groundPlat.checkpointStage;
    if(stg>S.stage){
      S.stage=stg;
      respawn={x:P.groundPlat.mesh.position.x,y:P.groundPlat.top,z:P.groundPlat.mesh.position.z};
      save();updateHUD();
      sndChk();
      showToast('🚩 Checkpoint! Stage '+stg+' save ho gaya');
    }
  }

  /* Finish */
  if(P.grounded&&P.groundPlat===finishPlat&&now>finishCooldown){
    finishCooldown=now+2.5;
    S.coins+=100;S.gems+=5;S.stage=1;
    respawn={x:SPAWN_PT.x,y:SPAWN_PT.y,z:SPAWN_PT.z};
    save();updateHUD();
    sndWin();
    showToast('🏁 JEET GAYE! +100 🪙 +5 💎');
    P.pos.set(SPAWN_PT.x,SPAWN_PT.y+0.1,SPAWN_PT.z);
    P.vy=0;
  }

  /* Coins */
  centerTmp.set(P.pos.x,P.pos.y+1.3,P.pos.z);
  var magnetR=S.magnet?13:1.8;
  for(var ci=0;ci<coins.length;ci++){
    var c=coins[ci];
    if(c.taken){
      if(t>=c.respawnAt){c.taken=false;c.mesh.visible=true;}
      continue;
    }
    c.mesh.rotation.y=t*2.2+c.phase;
    c.mesh.position.y=c.baseY+Math.sin(t*2.4+c.phase)*0.35;
    if(c.follow)c.mesh.position.x=c.follow.mesh.position.x+c.followOff;
    if(centerTmp.distanceTo(c.mesh.position)<magnetR){
      c.taken=true;c.mesh.visible=false;c.respawnAt=t+5;
      S.coins+=10;save();updateHUD();sndCoin();
    }
  }
  /* Gems */
  for(var gi=0;gi<gems.length;gi++){
    var gm=gems[gi];
    if(gm.taken){
      if(t>=gm.respawnAt){gm.taken=false;gm.mesh.visible=true;}
      continue;
    }
    gm.mesh.rotation.y=t*1.8+gm.phase;
    gm.mesh.position.y=gm.baseY+Math.sin(t*2+gm.phase)*0.35;
    if(centerTmp.distanceTo(gm.mesh.position)<(S.magnet?13:2.0)){
      gm.taken=true;gm.mesh.visible=false;gm.respawnAt=t+10;
      S.coins+=50;S.gems+=1;save();updateHUD();sndGem();
      showToast('💎 Gem mila! +50 🪙');
    }
  }

  /* Player mesh + animation */
  playerMesh.position.copy(P.pos);
  var hSpeed=Math.sqrt(mvx*mvx+mvz*mvz);
  if(moving&&hSpeed>0.4){
    P.facing=lerpAngle(P.facing,Math.atan2(mvx,mvz),1-Math.exp(-12*dt));
    P.walkPhase+=dt*hSpeed*1.35;
  }
  playerMesh.rotation.y=P.facing;
  P.moveBlend+=(((moving&&P.grounded)?1:0)-P.moveBlend)*Math.min(1,dt*10);
  var swing=Math.sin(P.walkPhase)*0.75*P.moveBlend;
  if(P.grounded){
    legL.rotation.x=swing;legR.rotation.x=-swing;
    armL.rotation.x=-swing;armR.rotation.x=swing;
    body.position.y=Math.abs(Math.sin(P.walkPhase))*0.08*P.moveBlend;
  }else{
    legL.rotation.x=0.45;legR.rotation.x=-0.3;
    armL.rotation.x=-2.7;armR.rotation.x=-2.7;
    body.position.y=0;
  }

  /* Blob shadow */
  var gy=groundTopBelow(P.pos.x,P.pos.z,P.pos.y);
  if(gy>-Infinity&&(P.pos.y-gy)<16){
    blob.visible=true;
    blob.position.set(P.pos.x,gy+0.04,P.pos.z);
    blob.material.opacity=clamp(0.3-(P.pos.y-gy)*0.012,0.06,0.3);
  }else blob.visible=false;

  /* Camera (third person) */
  var dist=11;
  var tx=P.pos.x+Math.sin(yaw)*Math.cos(pitch)*dist;
  var ty=P.pos.y+2+Math.sin(pitch)*dist;
  var tz=P.pos.z+Math.cos(yaw)*Math.cos(pitch)*dist;
  if(!camPos){
    camPos=new THREE.Vector3(tx,ty,tz);
    camera.position.copy(camPos);
  }else{
    camPos.lerp(new THREE.Vector3(tx,ty,tz),1-Math.exp(-10*dt));
    camera.position.copy(camPos);
  }
  camera.lookAt(P.pos.x,P.pos.y+1.9,P.pos.z);

  /* Decoration animation */
  lavaMat.color.setHSL(0.035,1,0.5+Math.sin(t*3)*0.05);
  for(var fi=0;fi<flags.length;fi++)flags[fi].rotation.y=Math.sin(t*3+fi)*0.25;
  for(var cli=0;cli<clouds.length;cli++){
    clouds[cli].position.x+=dt*0.7;
    if(clouds[cli].position.x>95)clouds[cli].position.x=-95;
  }

  renderer.render(scene,camera);
}
animate();

window.addEventListener('resize',function(){
  camera.aspect=window.innerWidth/window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth,window.innerHeight);
});

})();
