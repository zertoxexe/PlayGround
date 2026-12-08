import * as THREE from 'three';
import './style.css';

const $ = (id) => document.getElementById(id);
const ui = { menu:$('menu'), hud:$('hud'), pause:$('pause-screen'), end:$('end-screen'), touch:$('touch-controls'), hint:$('hint'), dialogue:$('dialogue'), cross:$('crosshair'), health:$('health-fill'), oxygen:$('oxygen-fill'), power:$('power-fill'), healthLabel:$('health-label'), oxygenLabel:$('oxygen-label'), powerLabel:$('power-label'), objective:$('objective-text'), boss:$('boss-hud'), bossFill:$('boss-fill'), bossLabel:$('boss-label'), toast:$('toast') };
const isTouch = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#06191d');
scene.fog = new THREE.FogExp2('#09252a', .027);
const camera = new THREE.PerspectiveCamera(54, innerWidth/innerHeight, .1, 180);
const renderer = new THREE.WebGLRenderer({canvas:$('game'), antialias:!isTouch, powerPreference:'high-performance'});
renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio, isTouch?1.5:2));
renderer.shadowMap.enabled = !isTouch; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
scene.add(new THREE.HemisphereLight('#a3e6e1','#08121a',1.25));
const moon = new THREE.DirectionalLight('#b6e5db',2.2); moon.position.set(-8,18,5); moon.castShadow=!isTouch; moon.shadow.mapSize.set(1024,1024); scene.add(moon);
const aquaLight = new THREE.PointLight('#4be4d0',16,27,1.8); aquaLight.position.set(-1,4,-8); scene.add(aquaLight);
const warmLight = new THREE.PointLight('#e7bd7a',9,16,2); warmLight.position.set(1,2,-11); scene.add(warmLight);
const mat=(color,rough=.8,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const stone=mat('#253a39'), darkStone=mat('#142526'), gold=mat('#927b50',.42,.65), teal=mat('#43c8b3',.32,.25), skin=mat('#c78f6c'), cloth=mat('#123432'), bladeMat=mat('#a9e3d5',.25,.78), enemyMat=mat('#263b3b'), glowMat=new THREE.MeshBasicMaterial({color:'#83ffe6'});
const floor = new THREE.Mesh(new THREE.PlaneGeometry(150,150),mat('#101f20')); floor.rotation.x=-Math.PI/2; floor.position.y=-1.05; floor.receiveShadow=true; scene.add(floor);
function addMesh(geo,material,pos,scale, parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(...pos);if(scale)m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
// Ruined avenue, broken columns, carved lintels and scattered reef stone.
for(let side of [-1,1]) for(let i=0;i<8;i++){
 const z=4-i*5.2, x=side*(5.2+(i%3)*.65), h=2.8+(i%3)*.65;
 const base=addMesh(new THREE.CylinderGeometry(.63,.82,h,8),stone,[x,-1+h/2,z],[1,1,1]);
 addMesh(new THREE.CylinderGeometry(.87,.75,.3,8),gold,[x,-.85+h,z]);
 if(i%2===0){const lintel=addMesh(new THREE.BoxGeometry(5.5,.4,.7),darkStone,[0,-1+h+1.6,z]);lintel.rotation.z=(i%4===0?.025:-.025)}
 addMesh(new THREE.BoxGeometry(.8,.4,.7),stone,[x+side*.8,-.7,z+.7],[1,1,1]);
 if(i%2===1){const rune=addMesh(new THREE.OctahedronGeometry(.2),glowMat,[x,-.5,z]);rune.userData.float=true}
}
for(let i=0;i<30;i++){const x=(Math.random()-.5)*18,z=6-Math.random()*47,s=.25+Math.random()*.75;const rock=addMesh(new THREE.DodecahedronGeometry(s,0),i%4===0?gold:stone,[x,-.82+s*.4,z],[1,.55+Math.random(),.85]);rock.rotation.set(Math.random(),Math.random(),Math.random())}
// Ancient gate at the far end.
for(let x of [-3.8,3.8]) addMesh(new THREE.BoxGeometry(.72,7,.9),gold,[x,2.4,-35]);
addMesh(new THREE.BoxGeometry(8.4,.75,1.2),gold,[0,5.6,-35]);
const gateGlow=addMesh(new THREE.TorusGeometry(2.4,.08,8,48),teal,[0,2.8,-34.2]);gateGlow.rotation.x=Math.PI/2;
// Volumetric-looking shafts (transparent geometry, low-cost for mobile).
for(let i=0;i<7;i++){const beam=new THREE.Mesh(new THREE.CylinderGeometry(.15,2.8,20,12,1,true),new THREE.MeshBasicMaterial({color:'#4ba99e',transparent:true,opacity:.035,side:THREE.DoubleSide,depthWrite:false}));beam.position.set(-8+i*2.7,7,-13-i*3);beam.rotation.z=.17;scene.add(beam)}
// Fine drifting marine particles.
const dustGeo=new THREE.BufferGeometry(), dustCount=isTouch?650:1100, dustPos=new Float32Array(dustCount*3), dustData=[];
for(let i=0;i<dustCount;i++){dustPos[i*3]=(Math.random()-.5)*27;dustPos[i*3+1]=Math.random()*12-1;dustPos[i*3+2]=Math.random()*-55+8;dustData.push({v:.15+Math.random()*.55,phase:Math.random()*6.28})}
dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:'#b8eee2',size:.045,transparent:true,opacity:.62,depthWrite:false}));scene.add(dust);
// Character builders: articulated human silhouettes using primitive meshes, intentionally original assets.
function human({enemy=false,boss=false}={}){const root=new THREE.Group();scene.add(root);const bodyMat=enemy?enemyMat:cloth, limbMat=enemy?mat('#49605c'):cloth;
 const torso=addMesh(new THREE.CapsuleGeometry(boss?.62:.35,boss?1.15:.72,5,9),bodyMat,[0,0,0],null,root);torso.position.y=1.35;
 const head=addMesh(new THREE.SphereGeometry(boss?.42:.27,16,12),enemy?mat('#4b6560'):skin,[0,2.18,0],[.85,1.08,.82],root);
 const helm=addMesh(new THREE.SphereGeometry(boss?.5:.31,12,8),enemy?mat('#172526'):gold,[0,2.34,0],[1,.55,1],root);
 const parts=[];for(let side of [-1,1]){const arm=addMesh(new THREE.CapsuleGeometry(boss?.2:.13,boss?.75:.55,4,7),limbMat,[side*.48,1.42,0],null,root);arm.rotation.z=side*-.22;parts.push(arm);const leg=addMesh(new THREE.CapsuleGeometry(boss?.23:.15,boss?.75:.58,4,7),limbMat,[side*.23,.47,0],null,root);parts.push(leg)}
 const sword=addMesh(new THREE.BoxGeometry(boss?.16:.09,boss?2.3:1.55,boss?.18:.12),enemy?mat('#99b7a5',.25,.6):bladeMat,[.64,1.35,-.28],null,root);sword.rotation.z=-.42;
 const guard=addMesh(new THREE.TorusGeometry(.23,.045,7,18),gold,[.62,1.05,-.27],null,root);guard.rotation.x=Math.PI/2;guard.rotation.z=-.42;
 const eyes=addMesh(new THREE.SphereGeometry(.09,8,8),enemy?glowMat:teal,[0,2.19,-.24],[1,.45,.5],root);
 return {root,head,torso,parts,sword,guard,eyes};}
const player=human(); player.root.position.set(0,-1,5);
// Ocean trident-shard blade details on Aries' sword hilt.
const playerGlow=new THREE.PointLight('#52e4ca',1.2,3);player.root.add(playerGlow);playerGlow.position.set(.5,1.4,-.4);
const enemy=human({enemy:true});enemy.root.position.set(0,-1,-10);enemy.root.scale.setScalar(.9);
const boss=human({enemy:true,boss:true});boss.root.position.set(0,-1,-32);boss.root.scale.setScalar(1.38);boss.root.visible=false;
// Ritual checkpoint.
const checkpoint=new THREE.Group();checkpoint.position.set(0,-1,-14);scene.add(checkpoint);
const cpRing=addMesh(new THREE.TorusGeometry(1.35,.055,8,40),teal,[0,.15,0],null,checkpoint);cpRing.rotation.x=Math.PI/2;
const cpCore=addMesh(new THREE.OctahedronGeometry(.45),glowMat,[0,1.2,0],null,checkpoint);
for(let i=0;i<4;i++){const p=addMesh(new THREE.SphereGeometry(.12,8,8),gold,[Math.cos(i*Math.PI/2)*1.12,.8,Math.sin(i*Math.PI/2)*1.12],null,checkpoint)}
let state='menu', health=100, oxygen=100, power=100, enemyHP=100,bossHP=100,checkpointActive=false,dialogueIndex=0,attackCooldown=0,dodgeTime=0,blocking=false,attackFlash=0,gameTime=0, cameraYaw=0, lastTime=0, enemyAttack=0, bossAttack=0, invuln=0;
let moveX=0,moveY=0,keys={}, toastTimer=0, playerSpeed=0;
const SAVE_KEY='underworldSaveV1';
function readSave(){try{const data=JSON.parse(localStorage.getItem(SAVE_KEY));if(data?.checkpoint==='sunken-gate')return data}catch{}return null}
function writeSave(){try{localStorage.setItem(SAVE_KEY,JSON.stringify({checkpoint:'sunken-gate',health,oxygen,power,enemyDefeated:!!enemy.root.userData.dead}))}catch{toast('CHECKPOINT ACTIVE · SAVE UNAVAILABLE')}}
function clearSave(){try{localStorage.removeItem(SAVE_KEY)}catch{}}
const savedGame=readSave();
if(savedGame){checkpointActive=true;player.root.position.set(0,-1,-14);health=THREE.MathUtils.clamp(Number.isFinite(Number(savedGame.health))?Number(savedGame.health):100,1,100);oxygen=THREE.MathUtils.clamp(Number.isFinite(Number(savedGame.oxygen))?Number(savedGame.oxygen):100,1,100);power=THREE.MathUtils.clamp(Number.isFinite(Number(savedGame.power))?Number(savedGame.power):100,0,100);if(savedGame.enemyDefeated){enemy.root.userData.dead=true;enemy.root.visible=false}$('start-button').innerHTML='CONTINUE DESCENT <b>↗</b>'}
const dialogueLines=['The Bermuda Triangle has taken your brother from you. Do not let fear pull you under, Aries.','The ocean does not obey you. Listen to it. Let its strength become your own.','Find the sunken gate. Your path begins there.'];
function toast(msg){ui.toast.textContent=msg;ui.toast.classList.add('show');toastTimer=2.5}
function showEnd(victory){state='end';if(victory)clearSave();ui.end.classList.remove('hidden');$('end-title').textContent=victory?'VICTORY':'DESCENT ENDED';$('end-copy').textContent=victory?'The gate falls silent. Something stirs beyond the dark.':'The abyss claims this descent. Your checkpoint remains.';}
function updateBars(){ui.health.style.width=`${health}%`;ui.oxygen.style.width=`${oxygen}%`;ui.power.style.width=`${power}%`;ui.healthLabel.textContent=Math.ceil(health);ui.oxygenLabel.textContent=`${Math.ceil(oxygen)}%`;ui.powerLabel.textContent=power>=100?'READY':`${Math.ceil(power)}%`;ui.bossFill.style.width=`${bossHP}%`;ui.bossLabel.textContent=`${Math.ceil(bossHP)}%`}
function startGame(){ui.menu.classList.add('hidden');ui.hud.classList.remove('hidden');ui.hint.classList.remove('hidden');ui.cross.classList.remove('hidden');ui.touch.classList.toggle('hidden',!isTouch);document.exitPointerLock?.();if(savedGame){state='playing';ui.dialogue.classList.add('hidden');ui.objective.textContent=enemy.root.userData.dead?'Find the sunken gate':'Defeat the sentinel';toast('DESCENT RESTORED · SUNKEN GATE')}else{state='dialogue';ui.dialogue.classList.remove('hidden');dialogueIndex=0;$('dialogue-text').textContent=dialogueLines[dialogueIndex]}}
function nextDialogue(){dialogueIndex++;if(dialogueIndex<dialogueLines.length){$('dialogue-text').textContent=dialogueLines[dialogueIndex];return}ui.dialogue.classList.add('hidden');state='playing';if(!isTouch&&document.pointerLockElement!==$('game'))$('game').requestPointerLock?.();toast('THE QUEEN’S TRAINING BEGINS')}
function pause(){if(state==='playing'){state='paused';ui.pause.classList.remove('hidden');document.exitPointerLock?.()}else if(state==='paused'){state='playing';ui.pause.classList.add('hidden');if(!isTouch)$('game').requestPointerLock?.()}}
function action(name){if(state!=='playing')return;if(name==='attack'&&attackCooldown<=0){attackCooldown=.55;attackFlash=.28;player.sword.rotation.x=-1.2;player.sword.rotation.z=-1.1;playerGlow.intensity=5;attackTarget()}
 if(name==='dodge'&&dodgeTime<=0){dodgeTime=.38;invuln=.48;player.root.position.addScaledVector(new THREE.Vector3(Math.sin(player.root.rotation.y),0,Math.cos(player.root.rotation.y)),2.1)}
 if(name==='block'){blocking=true;return}
 if(name==='special'&&power>=35){power-=35;attackFlash=.75;const eDist=player.root.position.distanceTo(enemy.root.position),bDist=player.root.position.distanceTo(boss.root.position);if(!enemy.root.userData.dead&&eDist<7){enemyHP-=48;hitEnemy(enemy,enemyHP)}if(boss.root.visible&&bDist<8){bossHP-=30;hitEnemy(boss,bossHP,true)}playerGlow.intensity=12;toast('ARISE · OCEAN POWER')}
 updateBars()}
function release(name){if(name==='block')blocking=false}
function attackTarget(){const d=player.root.position.distanceTo(enemy.root.position);if(!enemy.root.userData.dead&&d<3.25){enemyHP-=26;hitEnemy(enemy,enemyHP)}else if(boss.root.visible&&player.root.position.distanceTo(boss.root.position)<4){bossHP-=19;hitEnemy(boss,bossHP,true)}}
function hitEnemy(target,hp,isBoss=false){target.root.position.y=-.78;setTimeout(()=>{if(target.root?.visible)target.root.position.y=-1},110);if(isBoss){ui.boss.classList.remove('hidden');if(bossHP<=0){bossHP=0;updateBars();toast('THE GATE REMEMBERS');setTimeout(()=>showEnd(true),1300)}}else if(hp<=0){enemy.root.userData.dead=true;enemy.root.visible=false;toast('SENTINEL DEFEATED · +25 OCEAN POWER');power=Math.min(100,power+25);updateBars()}}
function damage(amount){if(invuln>0)return;if(blocking){amount*=.18;power=Math.min(100,power+3)}health=Math.max(0,health-amount);updateBars();if(health<=0){showEnd(false)}}
$('start-button').addEventListener('click',startGame);$('dialogue-next').addEventListener('click',nextDialogue);$('pause-button').addEventListener('click',pause);$('resume-button').addEventListener('click',pause);
$('restart-button').addEventListener('click',()=>{clearSave();location.reload()});$('end-button').addEventListener('click',()=>location.reload());
for(const btn of document.querySelectorAll('.touch-btn')){const a=btn.dataset.action;btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.classList.add('active');action(a)});btn.addEventListener('pointerup',()=>{btn.classList.remove('active');release(a)});btn.addEventListener('pointercancel',()=>release(a));btn.addEventListener('contextmenu',e=>e.preventDefault())}
const joy=$('joystick'),knob=$('joy-knob');let joyId=null,joyRect;
joy.addEventListener('pointerdown',e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);joyRect=joy.getBoundingClientRect();joyMove(e)});joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joyMove(e)});function joyMove(e){const dx=e.clientX-(joyRect.left+joyRect.width/2),dy=e.clientY-(joyRect.top+joyRect.height/2),len=Math.min(34,Math.hypot(dx,dy)),ang=Math.atan2(dy,dx);knob.style.transform=`translate(${Math.cos(ang)*len}px,${Math.sin(ang)*len}px)`;moveX=Math.cos(ang)*len/34;moveY=-Math.sin(ang)*len/34}
function joyEnd(){joyId=null;moveX=moveY=0;knob.style.transform=''}joy.addEventListener('pointerup',joyEnd);joy.addEventListener('pointercancel',joyEnd);
addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.repeat)return;if(e.code==='Space'||e.code==='KeyJ')action('attack');if(e.code==='ShiftLeft'||e.code==='ShiftRight')action('dodge');if(e.code==='KeyE')action('special');if(e.code==='KeyQ'){blocking=true}if(e.code==='Escape'&&(state==='playing'||state==='paused'))pause();if(state==='dialogue'&&(e.code==='Enter'||e.code==='Space'))nextDialogue()});addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='KeyQ')blocking=false});
$('game').addEventListener('click',()=>{if(state==='playing'&&!isTouch&&!document.pointerLockElement)$('game').requestPointerLock?.()});document.addEventListener('mousemove',e=>{if(document.pointerLockElement===$('game'))cameraYaw-=e.movementX*.0022});
// Touch drag on the scene can rotate the camera without interrupting the movement stick.
let lookId=null,lastLook=0;$('game').addEventListener('pointerdown',e=>{if(isTouch&&e.clientX>innerWidth*.45){lookId=e.pointerId;lastLook=e.clientX}});$('game').addEventListener('pointermove',e=>{if(e.pointerId===lookId){cameraYaw-=(e.clientX-lastLook)*.008;lastLook=e.clientX}});$('game').addEventListener('pointerup',()=>lookId=null);
function update(dt){gameTime+=dt;attackCooldown=Math.max(0,attackCooldown-dt);dodgeTime=Math.max(0,dodgeTime-dt);invuln=Math.max(0,invuln-dt);attackFlash=Math.max(0,attackFlash-dt);playerGlow.intensity=THREE.MathUtils.damp(playerGlow.intensity,attackFlash>0?4:.6,4,dt);
 for(let i=0;i<dustCount;i++){const k=i*3;dustPos[k+1]+=(dustData[i].v*.7)*dt;dustPos[k]+=Math.sin(gameTime*.4+dustData[i].phase)*dt*.08;if(dustPos[k+1]>11)dustPos[k+1]=-1}dustGeo.attributes.position.needsUpdate=true;
 cpRing.rotation.z+=dt*.15;cpCore.rotation.y+=dt*.55;cpCore.position.y=1.2+Math.sin(gameTime*1.6)*.12;
 if(state!=='playing')return;
 oxygen=Math.max(0,oxygen-dt*.72);if(oxygen<=0){health=Math.max(0,health-dt*3);if(health<=0){showEnd(false);return}}
 const ix=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+(isTouch?moveX:0), iz=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)+(isTouch?moveY:0), mag=Math.hypot(ix,iz), speed=3.6;
 let dx=0,dz=0;if(mag>.08){const sin=Math.sin(cameraYaw),cos=Math.cos(cameraYaw);dx=(ix*cos+iz*sin)/Math.max(1,mag);dz=(ix*sin-iz*cos)/Math.max(1,mag);player.root.position.x+=dx*speed*dt;player.root.position.z+=dz*speed*dt;player.root.rotation.y=Math.atan2(dx,-dz);playerSpeed=THREE.MathUtils.damp(playerSpeed,1,5,dt)}else playerSpeed=THREE.MathUtils.damp(playerSpeed,0,4,dt);
 player.root.position.x=THREE.MathUtils.clamp(player.root.position.x,-8.5,8.5);player.root.position.z=THREE.MathUtils.clamp(player.root.position.z,-39,8);player.root.position.y=-1+Math.sin(gameTime*2.3)*.055;
 player.parts.forEach((p,i)=>{p.rotation.x=Math.sin(gameTime*8+i*Math.PI)*.17*playerSpeed});player.torso.rotation.z=Math.sin(gameTime*2)*.025;
 if(!checkpointActive&&player.root.position.distanceTo(checkpoint.position)<2.4){checkpointActive=true;health=100;oxygen=100;writeSave();updateBars();toast('CHECKPOINT ATTUNED · PROGRESS SAVED')}
 if(player.root.position.z<-20&&!boss.root.visible){boss.root.visible=true;ui.boss.classList.remove('hidden');ui.objective.textContent='Defeat the guardian at the gate';toast('THE GATE GUARDIAN AWAKENS')}
 // Sentinel stalks and lunges when close.
 if(!enemy.root.userData.dead){const to=new THREE.Vector3().subVectors(player.root.position,enemy.root.position),d=to.length();if(d<12){enemy.root.rotation.y=Math.atan2(to.x,-to.z);if(d>1.8){enemy.root.position.addScaledVector(to.normalize(),dt*(d>4?1.18:.35));enemy.root.position.y=-1+Math.sin(gameTime*4)*.06}else{enemyAttack-=dt;if(enemyAttack<=0){enemyAttack=1.6;damage(8);toast(blocking?'GUARD · IMPACT DEFLECTED':'A SENTINEL STRIKES')}}}}
 if(boss.root.visible&&bossHP>0){const to=new THREE.Vector3().subVectors(player.root.position,boss.root.position),d=to.length();boss.root.rotation.y=Math.atan2(to.x,-to.z);if(d>2.65){boss.root.position.addScaledVector(to.normalize(),dt*.78);boss.root.position.y=-1+Math.sin(gameTime*2.8)*.07}else{bossAttack-=dt;if(bossAttack<=0){bossAttack=2.1;damage(15);toast(blocking?'GUARD · THE BLOW BREAKS':'THE GUARDIAN’S HEAVY BLOW')}}}
 if(player.root.position.z<-16){ui.objective.textContent=boss.root.visible?'Defeat the guardian at the gate':'Reach the sunken gate'}else if(enemy.root.userData.dead)ui.objective.textContent='Find the checkpoint beyond the sentinel';
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)ui.toast.classList.remove('show')}
 updateBars();
}
function render(time){requestAnimationFrame(render);const dt=Math.min(.04,(time-lastTime)/1000||0);lastTime=time;update(dt);
 const p=player.root.position,behind=new THREE.Vector3(Math.sin(cameraYaw)*8,4.2,Math.cos(cameraYaw)*8);const target=new THREE.Vector3(p.x-behind.x,p.y+behind.y,p.z+behind.z);camera.position.lerp(target,1-Math.exp(-dt*3.2));camera.lookAt(p.x,p.y+1.15,p.z-1.6);
 // subtle sway of light shafts and environment.
 aquaLight.position.x=Math.sin(gameTime*.25)*2-1;renderer.render(scene,camera)}requestAnimationFrame(render);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,isTouch?1.5:2))});
updateBars();
