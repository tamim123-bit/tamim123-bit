/* Gem Rush 3D — ANIME ACTION EDITION (Mobile Web, Three.js)
   Bada fullscreen landscape + anime hero + slime enemies + sword attack! */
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
var S={coins:0,gems:0,stage:1,speedLv:0,jumpLv:0,magnet:false,hearts:3};
try{var raw=localStorage.getItem(SAVE_KEY);if(raw){var p=JSON.parse(raw);if(p&&typeof p==='object'){for(var k in S){if(typeof p[k]==='number'||typeof p[k]==='boolean')S[k]=p[k];}}}}catch(e){}
if(typeof S.hearts!=='number'||S.hearts<1||S.hearts>3)S.hearts=3;
if(typeof S.stage!=='number'||S.stage<1)S.stage=1;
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
function sndHit(){beep(220,.08,'square',.1,0);beep(640,.12,'square',.09,.05);}
function sndSwing(){beep(900,.05,'sawtooth',.03,0);beep(420,.09,'sawtooth',.035,.03);}

/* ============ Three.js setup ============ */
var container=$('game-container');
var scene=new THREE.Scene();
scene.background=new THREE.Color(0x8fd4ff);
scene.fog=new THREE.Fog(0xf2c184,80,250);
var camera=new THREE.PerspectiveCamera(65,window.innerWidth/window.innerHeight,0.1,900);
var renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.setSize(window.innerWidth,window.innerHeight);
container.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xcfe6ff,0xffb98a,0.95));
var sunLight=new THREE.DirectionalLight(0xffe3b0,0.7);
sunLight.position.set(50,90,30);
scene.add(sunLight);

function lam(c){return new THREE.MeshLambertMaterial({color:c});}
function box(w,h,d,color,x,y,z,parent){
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),lam(color));
  m.position.set(x,y,z);(parent||scene).add(m);return m;
}

/* ============ Anime sky (gradient dome + bada suraj) ============ */
(function makeSky(){
  var geo=new THREE.SphereGeometry(420,20,14);
  var posAttr=geo.attributes.position;
  var colors=[];
  var topC=new THREE.Color(0x2f6bff),midC=new THREE.Color(0x8fd4ff),botC=new THREE.Color(0xffc98a),tc=new THREE.Color();
  for(var i=0;i<posAttr.count;i++){
    var yv=posAttr.getY(i)/420;
    if(yv>0.25)tc.copy(midC).lerp(topC,(yv-0.25)/0.75);
    else if(yv>-0.15)tc.copy(botC).lerp(midC,(yv+0.15)/0.4);
    else tc.copy(botC);
    colors.push(tc.r,tc.g,tc.b);
  }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  var sky=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false}));
  scene.add(sky);

  var c=document.createElement('canvas');c.width=128;c.height=128;
  var g=c.getContext('2d');
  var gr=g.createRadialGradient(64,64,4,64,64,64);
  gr.addColorStop(0,'rgba(255,248,220,1)');
  gr.addColorStop(0.25,'rgba(255,220,150,0.9)');
  gr.addColorStop(1,'rgba(255,160,60,0)');
  g.fillStyle=gr;g.fillRect(0,0,128,128);
  var sunSp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));
  sunSp.position.set(110,125,-330);sunSp.scale.set(190,190,1);
  scene.add(sunSp);
})();

/* ============ World ============ */
var platforms=[];
function addPlatform(cx,cz,w,d,top,color,opts){
  opts=opts||{};
  var m=box(w,1,d,color,cx,top-0.5,cz);
  var p={cx:cx,cz:cz,hw:w/2,hd:d/2,top:top,mesh:m,moving:opts.moving||null,
         delta:new THREE.Vector3(),checkpointStage:opts.checkpointStage||0};
  platforms.push(p);return p;
}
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

/* Lava bada wala */
var LAVA={x1:-17,x2:17,z1:-185,z2:21};
var lavaMat=new THREE.MeshBasicMaterial({color:0xff5a1f});
var lavaMesh=new THREE.Mesh(new THREE.BoxGeometry(34,0.6,206),lavaMat);
lavaMesh.position.set(0,0.25,-82);
scene.add(lavaMesh);
function inLava(x,z){return x>=LAVA.x1&&x<=LAVA.x2&&z>=LAVA.z1&&z<=LAVA.z2;}

/* Spawn island */
var SPAWN_PT={x:0,y:1,z:30};
addPlatform(0,30,16,16,1,0x7ecb6f);

/* Spawn board */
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

/* ============ Particles (sparkle effects) ============ */
var partGeo=new THREE.OctahedronGeometry(0.15);
var partMats={};
function partMat(c){if(!partMats[c])partMats[c]=new THREE.MeshBasicMaterial({color:c});return partMats[c];}
var particles=[];
function burst(pos,color,n,speed,life){
  for(var i=0;i<n;i++){
    if(particles.length>280)break;
    var m=new THREE.Mesh(partGeo,partMat(color));
    m.position.copy(pos);
    var th=Math.random()*Math.PI*2,ph=Math.acos(2*Math.random()-1);
    var sp=speed*(0.35+Math.random()*0.85);
    var lf=life*(0.6+Math.random()*0.7);
    particles.push({mesh:m,
      vx:Math.sin(ph)*Math.cos(th)*sp,
      vy:Math.abs(Math.cos(ph))*sp+speed*0.35,
      vz:Math.sin(ph)*Math.sin(th)*sp,
      life:lf,max:lf,spin:(Math.random()-0.5)*12});
    scene.add(m);
  }
}
function updateParticles(dt){
  for(var i=particles.length-1;i>=0;i--){
    var pt=particles[i];
    pt.life-=dt;
    if(pt.life<=0){scene.remove(pt.mesh);particles.splice(i,1);continue;}
    pt.vy-=9*dt;
    pt.mesh.position.x+=pt.vx*dt;
    pt.mesh.position.y+=pt.vy*dt;
    pt.mesh.position.z+=pt.vz*dt;
    pt.mesh.rotation.x+=pt.spin*dt;
    pt.mesh.rotation.y+=pt.spin*0.7*dt;
    var s=Math.max(0.01,pt.life/pt.max);
    pt.mesh.scale.set(s,s,s);
  }
}

/* ============ Obby Course (30 platforms) ============ */
var palette=[0xffaa3c,0x5ac8ff,0xff6eb4,0xaa78ff,0x78e68c];
var respawnByStage={};
var flags=[],coursePlats=[];
var px=0,pz=15.5,ptop=2.2;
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
  coursePlats.push(plat);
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
}

/* Moving platforms */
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

/* ============ Trees, cherry trees, sky islands, clouds ============ */
(function decorate(){
  var trunkGeo=new THREE.CylinderGeometry(0.5,0.7,4,7);
  var leafMats=[lam(0x3f9e4d),lam(0x55b862),lam(0xffb3c6),lam(0xff9ec4)];
  for(var t=0;t<20;t++){
    var side=rng()<0.5?-1:1;
    var tx=side*rand(21,55), tz=rand(-170,38);
    var g=new THREE.Group();
    var trunk=new THREE.Mesh(trunkGeo,lam(0x7a5228));trunk.position.y=2;g.add(trunk);
    var l1=new THREE.Mesh(new THREE.IcosahedronGeometry(2.6,0),leafMats[t%4]);l1.position.y=5.2;g.add(l1);
    var l2=new THREE.Mesh(new THREE.IcosahedronGeometry(1.8,0),leafMats[(t+2)%4]);l2.position.set(1.2,6.8,0.4);g.add(l2);
    g.position.set(tx,0,tz);scene.add(g);
  }
  /* Udte hue sky islands (anime style) */
  for(var k=0;k<6;k++){
    var ig=new THREE.Group();
    var rr=rand(3,5.5);
    var top=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr*0.9,1,10),lam(0x7ecb6f));ig.add(top);
    var rockH=rand(4,7);
    var rock=new THREE.Mesh(new THREE.ConeGeometry(rr*0.9,rockH,8),lam(0x8a6a4f));
    rock.rotation.x=Math.PI;rock.position.y=-rockH/2-0.4;ig.add(rock);
    var itrunk=new THREE.Mesh(trunkGeo,lam(0x7a5228));itrunk.position.y=2.4;itrunk.scale.set(0.7,0.7,0.7);ig.add(itrunk);
    var ileaf=new THREE.Mesh(new THREE.IcosahedronGeometry(2,0),lam(0xffb3c6));ileaf.position.y=4.6;ig.add(ileaf);
    var iside=k%2===0?-1:1;
    ig.position.set(iside*rand(38,75),rand(16,30),rand(-190,50));
    scene.add(ig);
  }
})();
var clouds=[];
(function makeClouds(){
  var cm=new THREE.MeshBasicMaterial({color:0xffffff});
  for(var c=0;c<9;c++){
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

/* ============ Anime Player (spiky hair, scarf, sword) ============ */
function limb(parent,x,y,z,w,h,d,color){
  var g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),lam(color));
  m.position.y=-h/2+0.05;g.add(m);return g;
}
var playerMesh=new THREE.Group();
var body=new THREE.Group();playerMesh.add(body);
var legL=limb(body,-0.22,0.78,0,0.32,0.78,0.36,0x2b3a8f);
var legR=limb(body, 0.22,0.78,0,0.32,0.78,0.36,0x2b3a8f);
[legL,legR].forEach(function(lg){
  var sh=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.16,0.52),lam(0xe63950));
  sh.position.set(0,-0.74,0.07);lg.add(sh);
});
box(0.95,0.85,0.5,0xff8c2e,0,1.2,0,body);                 // orange jacket
box(0.2,0.8,0.06,0x2b3a8f,0,1.2,0.26,body);               // zipper
box(0.97,0.16,0.52,0x2b3a8f,0,0.82,0,body);               // belt
var armL=limb(body,-0.62,1.55,0,0.3,0.78,0.34,0xff8c2e);
var armR=limb(body, 0.62,1.55,0,0.3,0.78,0.34,0xff8c2e);
/* Sword (right hath me) */
var sword=new THREE.Group();sword.position.set(0,-0.78,0);armR.add(sword);
var blade=new THREE.Mesh(new THREE.BoxGeometry(0.09,1.15,0.24),lam(0xe8f1f8));
blade.position.y=-0.62;sword.add(blade);
var guard=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.09,0.36),lam(0xffd700));
guard.position.y=-0.05;sword.add(guard);
var handle=new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.055,0.24,6),lam(0x7a5228));
handle.position.y=0.1;sword.add(handle);
/* Head + anime face */
box(0.68,0.62,0.62,0xffcf9e,0,1.98,0,body);
box(0.12,0.2,0.05,0x33241a,-0.15,2.0,0.32,body);          // badi aankhen
box(0.12,0.2,0.05,0x33241a, 0.15,2.0,0.32,body);
box(0.16,0.05,0.04,0x7a3b2e,0,1.84,0.32,body);            // muh
box(0.13,0.07,0.04,0xff9d9d,-0.25,1.92,0.32,body);        // blush
box(0.13,0.07,0.04,0xff9d9d, 0.25,1.92,0.32,body);
/* Spiky orange hair */
var hairMat=lam(0xff7b2e);
var hairCap=new THREE.Mesh(new THREE.SphereGeometry(0.42,12,8,0,Math.PI*2,0,Math.PI*0.55),hairMat);
hairCap.position.set(0,2.14,-0.02);hairCap.scale.set(1,0.9,1);body.add(hairCap);
var spikePos=[[0,2.52,0,0,0],[-0.25,2.44,0.05,0.15,0.5],[0.25,2.44,0.05,0.15,-0.5],
              [-0.12,2.5,-0.2,0.55,0.2],[0.14,2.5,-0.18,0.55,-0.2],[0,2.46,0.24,-0.5,0]];
spikePos.forEach(function(s){
  var cone=new THREE.Mesh(new THREE.ConeGeometry(0.16,0.6,6),hairMat);
  cone.position.set(s[0],s[1],s[2]);
  cone.rotation.x=s[3];cone.rotation.z=s[4];
  body.add(cone);
});
/* Red scarf + udti hui poonchh */
var scarf=new THREE.Mesh(new THREE.TorusGeometry(0.4,0.13,8,14),lam(0xe63950));
scarf.rotation.x=Math.PI/2;scarf.position.y=1.66;body.add(scarf);
var scarfTailPivot=new THREE.Group();scarfTailPivot.position.set(0,1.6,-0.34);body.add(scarfTailPivot);
var scarfTail=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.95,0.06),lam(0xe63950));
scarfTail.position.y=-0.42;scarfTailPivot.add(scarfTail);
playerMesh.rotation.y=Math.PI;
scene.add(playerMesh);

/* Slash effect (attack arc) */
var slashMat=new THREE.MeshBasicMaterial({color:0xbfe9ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
var slash=new THREE.Mesh(new THREE.TorusGeometry(1.3,0.1,8,24,2.4),slashMat);
slash.visible=false;scene.add(slash);
var slashEnd=0;

/* Player ke neeche shadow blob */
var blob=new THREE.Mesh(new THREE.CircleGeometry(0.85,20),
  new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.28,depthWrite:false}));
blob.rotation.x=-Math.PI/2;scene.add(blob);

/* ============ Slime Enemies (ACTION!) ============ */
var enemies=[];
function addSlime(plat,phase,speed,color){
  var g=new THREE.Group();
  var bm=new THREE.Mesh(new THREE.SphereGeometry(0.95,14,12),lam(color));
  bm.scale.set(1,0.78,1);bm.position.y=0.78;g.add(bm);
  [-0.34,0.34].forEach(function(ex){
    var ew=new THREE.Mesh(new THREE.SphereGeometry(0.2,8,8),lam(0xffffff));
    ew.position.set(ex,1.0,0.78);g.add(ew);
    var ep=new THREE.Mesh(new THREE.SphereGeometry(0.1,8,8),lam(0x222222));
    ep.position.set(ex,1.0,0.95);g.add(ep);
    var brow=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.08,0.06),lam(0x222222));
    brow.position.set(ex,1.28,0.68);brow.rotation.z=(ex<0?0.5:-0.5);g.add(brow);
  });
  var mouth=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.09,0.05),lam(0x7a2222));
  mouth.position.set(0,0.62,0.9);g.add(mouth);
  scene.add(g);
  var e={group:g,plat:plat,phase:phase,speed:speed,alive:true,respawnAt:0,x:plat.cx,z:plat.cz};
  enemies.push(e);return e;
}
var slimeColors=[0x51e07a,0xff5f6d,0xa06bff];
[3,8,13,18,23,27].forEach(function(idx,k){
  addSlime(coursePlats[idx],k*1.7,0.9+(k%3)*0.25,slimeColors[k%3]);
});
addSlime(mp1,0.5,1.1,0xff8c2e);
addSlime(mp2,2.1,1.25,0xff5f6d);

/* ============ Player state ============ */
var respawn={x:SPAWN_PT.x,y:SPAWN_PT.y,z:SPAWN_PT.z};
if(respawnByStage[S.stage])respawn={x:respawnByStage[S.stage].x,y:respawnByStage[S.stage].y,z:respawnByStage[S.stage].z};
var P={
  pos:new THREE.Vector3(respawn.x,respawn.y+0.05,respawn.z),
  vy:0,grounded:false,jumps:2,groundPlat:null,
  facing:Math.PI,walkPhase:0,moveBlend:0
};
function baseSpeed(){return 8+S.speedLv*1.6;}
function jumpVel(){return 11+S.jumpLv*1.15;}

var now=0,deathCooldown=0,finishCooldown=0,invUntil=0,attackReadyAt=0,attackAnimUntil=0;
var shake=0,knockX=0,knockZ=0;
function die(){
  if(now<deathCooldown)return;
  deathCooldown=now+0.8;
  S.hearts=3;save();updateHUD();
  sndDie();
  flashEl.classList.add('go');
  setTimeout(function(){flashEl.classList.remove('go');},160);
  burst(new THREE.Vector3(P.pos.x,P.pos.y+1,P.pos.z),0xff5f6d,14,6,0.6);
  P.pos.set(respawn.x,respawn.y+0.1,respawn.z);
  P.vy=0;P.jumps=2;P.groundPlat=null;knockX=0;knockZ=0;
  showToast('💥 Gir gaye! Checkpoint se wapas aaye');
}
function doJump(){
  if(P.jumps>0){
    P.vy=jumpVel();
    P.jumps--;
    P.grounded=false;P.groundPlat=null;
    sndJump();
    burst(new THREE.Vector3(P.pos.x,P.pos.y+0.15,P.pos.z),0xffffff,4,2.2,0.35);
  }
}
function defeatEnemy(e,byAttack){
  e.alive=false;e.group.visible=false;e.respawnAt=now+6;
  burst(new THREE.Vector3(e.x,e.plat.top+1.1,e.z),0xff5f6d,16,7,0.7);
  burst(new THREE.Vector3(e.x,e.plat.top+1.1,e.z),0xffffff,8,5,0.5);
  S.coins+=25;save();updateHUD();
  sndHit();
  shake=Math.max(shake,0.22);
  if(byAttack)showToast('⚔️ Enemy mara! +25 🪙');
}
function hurtPlayer(e){
  if(now<invUntil)return;
  S.hearts--;save();updateHUD();
  beep(140,.2,'sawtooth',.09,0);
  invUntil=now+1.3;
  var dx=P.pos.x-e.x,dz=P.pos.z-e.z,l=Math.sqrt(dx*dx+dz*dz)||1;
  knockX=dx/l*11;knockZ=dz/l*11;
  P.vy=8;P.grounded=false;P.groundPlat=null;P.jumps=2;
  burst(new THREE.Vector3(P.pos.x,P.pos.y+1.2,P.pos.z),0xff5f6d,8,5,0.5);
  if(S.hearts<=0){die();return;}
  showToast('💔 Chot lagi! Hearts: '+S.hearts);
}
function doAttack(){
  initAudio();
  if(now<attackReadyAt)return;
  attackReadyAt=now+0.35;
  attackAnimUntil=now+0.28;
  slash.visible=true;slashEnd=now+0.22;
  var ffx=Math.sin(P.facing),ffz=Math.cos(P.facing);
  slash.position.set(P.pos.x+ffx*1.4,P.pos.y+1.5,P.pos.z+ffz*1.4);
  slash.rotation.set(0,P.facing,0.9);
  sndSwing();
  for(var i=0;i<enemies.length;i++){
    var e=enemies[i];
    if(!e.alive)continue;
    var dx=e.x-P.pos.x,dz=e.z-P.pos.z;
    if(Math.sqrt(dx*dx+dz*dz)<3.0&&Math.abs(e.plat.top-P.pos.y)<2.8)defeatEnemy(e,true);
  }
}

/* ============ Fullscreen + landscape lock ============ */
function goFullscreen(){
  var el=document.documentElement;
  function lock(){
    try{
      if(screen.orientation&&screen.orientation.lock){
        var p=screen.orientation.lock('landscape');
        if(p&&p.catch)p.catch(function(){});
      }
    }catch(e){}
  }
  try{
    if(el.requestFullscreen){
      var pr=el.requestFullscreen();
      if(pr&&pr.then)pr.then(lock).catch(function(){});
      else setTimeout(lock,300);
    }else if(el.webkitRequestFullscreen){
      el.webkitRequestFullscreen();setTimeout(lock,300);
    }
  }catch(e){lock();}
}
$('btnFs').addEventListener('click',function(){
  if(document.fullscreenElement||document.webkitFullscreenElement){
    try{document.exitFullscreen();}catch(e){}
  }else goFullscreen();
});

/* ============ Input ============ */
var keys={};
window.addEventListener('keydown',function(e){
  keys[e.code]=true;
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)doJump();}
  if((e.code==='KeyJ'||e.code==='KeyF')&&!e.repeat)doAttack();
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
$('btnAttack').addEventListener('pointerdown',function(e){e.preventDefault();doAttack();});
$('btnSprint').addEventListener('click',function(){
  sprintOn=!sprintOn;
  this.classList.toggle('on',sprintOn);
  this.textContent=sprintOn?'🏃 Sprint ON':'🏃 Sprint';
});

/* Camera drag */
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
  var h='';
  for(var i=0;i<Math.max(0,S.hearts);i++)h+='❤️';
  hudTop.innerHTML='🪙 '+S.coins+' &nbsp; 💎 '+S.gems+' &nbsp; 🚩 Stage '+S.stage+' &nbsp; '+h;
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
  document.body.classList.add('playing');
  goFullscreen();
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

/* ============ Responsive camera (landscape = bada) ============ */
var baseFov=65,camDist=11;
function fitCamera(){
  var asp=window.innerWidth/window.innerHeight;
  if(asp>1){baseFov=78;camDist=13.5;}
  else{baseFov=65;camDist=11;}
  camera.fov=baseFov;
  camera.aspect=asp;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth,window.innerHeight);
}
fitCamera();
window.addEventListener('resize',fitCamera);
window.addEventListener('orientationchange',function(){setTimeout(fitCamera,250);});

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

  /* Moving platforms + delta */
  for(var i=0;i<platforms.length;i++){
    var pl=platforms[i];
    pl.delta.set(0,0,0);
    if(pl.moving){
      var nx=pl.cx+Math.sin(t*pl.moving.speed+pl.moving.phase)*pl.moving.range;
      pl.delta.x=nx-pl.mesh.position.x;
      pl.mesh.position.x=nx;
    }
  }
  if(P.groundPlat&&P.groundPlat.moving)P.pos.add(P.groundPlat.delta);

  /* Input -> movement (camera ke hisaab se) */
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

  /* Gravity + integrate (+ knockback) */
  P.vy-=28*dt;
  if(P.vy<-34)P.vy=-34;
  var prevY=P.pos.y;
  var vyBefore=P.vy;
  P.pos.x+=(mvx+knockX)*dt;
  P.pos.z+=(mvz+knockZ)*dt;
  P.pos.y+=P.vy*dt;
  var knockDecay=Math.exp(-5*dt);
  knockX*=knockDecay;knockZ*=knockDecay;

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
    if(vyBefore<-13)burst(new THREE.Vector3(P.pos.x,gp.top+0.15,P.pos.z),0xffffff,7,3,0.45);
    P.pos.y=gp.top;P.vy=0;P.grounded=true;P.groundPlat=gp;P.jumps=2;
  }else{
    P.groundPlat=null;
  }

  /* Death: lava ya neeche girna */
  if(P.pos.y<-5)die();
  else if(inLava(P.pos.x,P.pos.z)&&P.pos.y<1.0)die();

  /* Checkpoint (+1 heart) */
  if(P.grounded&&P.groundPlat&&P.groundPlat.checkpointStage>0){
    var stg=P.groundPlat.checkpointStage;
    if(stg>S.stage){
      S.stage=stg;
      S.hearts=Math.min(3,S.hearts+1);
      respawn={x:P.groundPlat.mesh.position.x,y:P.groundPlat.top,z:P.groundPlat.mesh.position.z};
      save();updateHUD();
      sndChk();
      burst(new THREE.Vector3(P.pos.x,P.pos.y+1.5,P.pos.z),0x51e07a,16,5,0.7);
      showToast('🚩 Checkpoint! Stage '+stg+' save ho gaya ❤️');
    }
  }

  /* Finish */
  if(P.grounded&&P.groundPlat===finishPlat&&now>finishCooldown){
    finishCooldown=now+2.5;
    S.coins+=100;S.gems+=5;S.stage=1;S.hearts=3;
    respawn={x:SPAWN_PT.x,y:SPAWN_PT.y,z:SPAWN_PT.z};
    save();updateHUD();
    sndWin();
    var fc=[0xffd700,0xff5f6d,0x51e07a,0x3c8bff,0xc35bff];
    for(var fci=0;fci<fc.length;fci++)
      burst(new THREE.Vector3(fx+rand(-3,3),ftop+2.5,fz+rand(-3,3)),fc[fci],12,8,0.9);
    showToast('🏁 JEET GAYE! +100 🪙 +5 💎');
    P.pos.set(SPAWN_PT.x,SPAWN_PT.y+0.1,SPAWN_PT.z);
    P.vy=0;
  }

  /* Enemies: patrol + stomp + chot */
  for(var ei=0;ei<enemies.length;ei++){
    var en=enemies[ei];
    if(!en.alive){
      if(t>=en.respawnAt){en.alive=true;en.group.visible=true;}
      else continue;
    }
    var bxp=en.plat.mesh?en.plat.mesh.position.x:en.plat.cx;
    var bzp=en.plat.mesh?en.plat.mesh.position.z:en.plat.cz;
    var range=Math.max(0.4,en.plat.hw-1.0);
    var off=Math.sin(t*en.speed+en.phase)*range;
    en.x=bxp+off;en.z=bzp;
    var hop=Math.abs(Math.sin(t*6+en.phase))*0.22;
    en.group.position.set(en.x,en.plat.top+hop,en.z);
    var dirSign=Math.cos(t*en.speed+en.phase)>=0?1:-1;
    en.group.rotation.y=dirSign>0?Math.PI/2:-Math.PI/2;
    var sq=1+Math.sin(t*12+en.phase)*0.08;
    en.group.scale.set(1+(1-sq)*0.5,sq,1+(1-sq)*0.5);
    /* Interaction */
    var edx=P.pos.x-en.x,edz=P.pos.z-en.z;
    var edist=Math.sqrt(edx*edx+edz*edz);
    if(edist<1.25){
      if(P.vy<-2&&P.pos.y>=en.plat.top+0.85&&P.pos.y<=en.plat.top+2.1){
        defeatEnemy(en,false);
        P.vy=jumpVel()*0.75;
        P.jumps=1;
      }else if(P.pos.y<en.plat.top+1.4&&P.pos.y>en.plat.top-1.5){
        hurtPlayer(en);
      }
    }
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
      burst(c.mesh.position,0xffc832,8,5,0.5);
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
      burst(gm.mesh.position,0xc35bff,16,6,0.7);
      showToast('💎 Gem mila! +50 🪙');
    }
  }

  /* Attack slash effect */
  if(slash.visible){
    var srem=slashEnd-now;
    if(srem<=0){slash.visible=false;slashMat.opacity=0;}
    else{
      var sp2=1-srem/0.22;
      slashMat.opacity=0.9*(1-sp2);
      slash.rotation.z=0.9-sp2*2.0;
      var ssc=0.7+sp2*0.7;
      slash.scale.set(ssc,ssc,ssc);
    }
  }

  updateParticles(dt);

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
  /* Attack swing (sword arm) */
  if(now<attackAnimUntil){
    var ap=1-(attackAnimUntil-now)/0.28;
    armR.rotation.x=-2.6+ap*2.3;
  }
  /* Scarf udti rahegi */
  scarfTailPivot.rotation.x=0.25+P.moveBlend*0.75+Math.sin(t*8)*0.15*(0.4+P.moveBlend);
  /* Chot ke baad blink */
  if(now<invUntil)playerMesh.visible=(Math.floor(t*12)%2===0);
  else playerMesh.visible=true;

  /* Blob shadow */
  var gy=groundTopBelow(P.pos.x,P.pos.z,P.pos.y);
  if(gy>-Infinity&&(P.pos.y-gy)<16){
    blob.visible=true;
    blob.position.set(P.pos.x,gy+0.04,P.pos.z);
    blob.material.opacity=clamp(0.3-(P.pos.y-gy)*0.012,0.06,0.3);
  }else blob.visible=false;

  /* Sprint me FOV kick (anime speed feel) */
  var targetFov=baseFov+((sprinting&&moving)?7:0);
  if(Math.abs(camera.fov-targetFov)>0.05){
    camera.fov+=(targetFov-camera.fov)*Math.min(1,dt*6);
    camera.updateProjectionMatrix();
  }

  /* Camera (third person) + shake */
  var tx=P.pos.x+Math.sin(yaw)*Math.cos(pitch)*camDist;
  var ty=P.pos.y+2+Math.sin(pitch)*camDist;
  var tz=P.pos.z+Math.cos(yaw)*Math.cos(pitch)*camDist;
  if(!camPos){
    camPos=new THREE.Vector3(tx,ty,tz);
    camera.position.copy(camPos);
  }else{
    camPos.lerp(new THREE.Vector3(tx,ty,tz),1-Math.exp(-10*dt));
    camera.position.copy(camPos);
  }
  if(shake>0.01){
    camera.position.x+=(Math.random()-0.5)*shake;
    camera.position.y+=(Math.random()-0.5)*shake;
    shake*=Math.exp(-5*dt);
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

})();
