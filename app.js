import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js";

const $ = id => document.getElementById(id);
const fresh = () => ({
  date:{month:4,day:6,slot:"放学后"}, chapter:0, scene:0,
  level:1,hp:42,maxHp:42,sp:28,maxSp:28,xp:0,money:3000,
  stats:{学力:1,魅力:1,勇气:1,推理:2,网络:3,剑术:3},
  social:{结城理:0,岳羽由加莉:0,伊织顺平:0,桐条美鹤:0,山岸风花:0,真田明彦:0,埃癸斯:0,汐见琴音:0},
  flags:{metKotone:false,heardSnow:false,harukaClue:false},
  log:["4月6日：抵达月光馆学园。"], player:{x:0,z:3}
});
let state;
try { state = {...fresh(), ...JSON.parse(localStorage.getItem("sob_pwa_save")||"null")}; } catch { state=fresh(); }
const save=()=>localStorage.setItem("sob_pwa_save",JSON.stringify(state));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07182d);
scene.fog = new THREE.Fog(0x07182d,18,58);
const camera = new THREE.PerspectiveCamera(55,1,.1,120);
const renderer = new THREE.WebGLRenderer({canvas:$("world"),antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.15;
scene.add(new THREE.HemisphereLight(0x9ddfff,0x101b31,2.0));
const moon=new THREE.DirectionalLight(0xa6dfff,2.2); moon.position.set(-8,14,6); moon.castShadow=true; scene.add(moon);
const fill=new THREE.PointLight(0x238fc5,20,35); fill.position.set(5,4,-4); scene.add(fill);
function mat(color,roughness=.8,metalness=0){return new THREE.MeshStandardMaterial({color,roughness,metalness});}
const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100),mat(0x142c40));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const grid=new THREE.GridHelper(80,50,0x2b7096,0x17415c);grid.position.y=.015;grid.material.transparent=true;grid.material.opacity=.22;scene.add(grid);
function box(w,h,d,color,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
function tree(x,z){const trunk= new THREE.Mesh(new THREE.CylinderGeometry(.13,.2,1.5,7),mat(0x28394a));trunk.position.set(x,.75,z);scene.add(trunk);const crown=new THREE.Mesh(new THREE.SphereGeometry(.85,9,7),mat(0x163e53));crown.position.set(x,2,z);crown.castShadow=true;scene.add(crown);}
function building(x,z,w,h,d){box(w,h,d,0x243c55,x,h/2,z);for(let y=1.2;y<h-0.3;y+=1.25){for(let xx=-w/2+1;xx<w/2-0.4;xx+=1.45){const win=box(.65,.55,.04,0x4d9fc0,x+xx,y,z-d/2-.025);win.material.emissive=new THREE.Color(0x16496b);win.material.emissiveIntensity=.6;}}}
building(0,-15,25,9,7);building(-16,-7,8,5,9);building(17,-8,9,6,8);
for(let i=0;i<12;i++){tree(-22+i*4,8+(i%3)*3);tree(-22+i*4,-22-(i%2)*2);}
box(5,.16,7,0x285b78,0,0.08,-1); // central reflecting pool
const water=scene.children[scene.children.length-1];water.material=mat(0x1b7397,.2,.5);water.material.emissive=new THREE.Color(0x0a3554);water.material.emissiveIntensity=.5;

// Stylized placeholder player model: intentionally original, not an official character asset.
const player=new THREE.Group();
const coat=new THREE.Mesh(new THREE.CapsuleGeometry(.38,.95,4,8),mat(0x101a2b));coat.position.y=1.0;player.add(coat);
const head=new THREE.Mesh(new THREE.SphereGeometry(.32,12,10),mat(0x9dc9dc));head.position.y=1.85;player.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.38,12,8),mat(0x8bdfff));hair.scale.set(1,1.25,1);hair.position.set(0,2.02,-.06);player.add(hair);
const scarf=new THREE.Mesh(new THREE.TorusGeometry(.31,.07,6,14),mat(0x111827));scarf.rotation.x=Math.PI/2;scarf.position.y=1.58;player.add(scarf);
player.position.set(state.player?.x||0,0,state.player?.z||3);scene.add(player);
function npc(x,z,color){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.32,.85,4,8),mat(color));body.position.y=.9;g.add(body);const h=new THREE.Mesh(new THREE.SphereGeometry(.29,10,8),mat(0xc8d9e5));h.position.y=1.65;g.add(h);g.position.set(x,0,z);scene.add(g);return g;}
const npcA=npc(-3,-1,0x253c59), npcB=npc(4,-4,0x3d405d), npcC=npc(0,-11,0x202c3d);
function resize(){const w=$("world-wrap").clientWidth,h=$("world-wrap").clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
addEventListener("resize",resize);resize();
let move={forward:false,back:false,left:false,right:false};
document.querySelectorAll("[data-move]").forEach(btn=>{
 const k=btn.dataset.move;
 const down=e=>{e.preventDefault();move[k]=true;}; const up=e=>{e.preventDefault();move[k]=false;};
 btn.addEventListener("pointerdown",down);btn.addEventListener("pointerup",up);btn.addEventListener("pointercancel",up);btn.addEventListener("pointerleave",up);
});
const keys={w:"forward",ArrowUp:"forward",s:"back",ArrowDown:"back",a:"left",ArrowLeft:"left",d:"right",ArrowRight:"right"};
addEventListener("keydown",e=>{if(keys[e.key])move[keys[e.key]]=true;});
addEventListener("keyup",e=>{if(keys[e.key])move[keys[e.key]]=false;});
let last=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;
 let dx=(move.right?1:0)-(move.left?1:0),dz=(move.back?1:0)-(move.forward?1:0);
 if(dx||dz){const len=Math.hypot(dx,dz);dx/=len;dz/=len;player.position.x=clamp(player.position.x+dx*4*dt,-22,22);player.position.z=clamp(player.position.z+dz*4*dt,-25,17);player.rotation.y=Math.atan2(dx,dz);state.player={x:player.position.x,z:player.position.z};}
 const target=new THREE.Vector3(player.position.x,1.5,player.position.z+5.5);
 camera.position.lerp(new THREE.Vector3(player.position.x,5.2,player.position.z+8.5),.08);camera.lookAt(target);
 renderer.render(scene,camera);
}requestAnimationFrame(animate);

const story=[
 {speaker:"雾雨葵",chapter:"序章 · 雪落之前",line:"四月六日。月光馆学园。新的身份、新的住址，以及一份看似普通的学生生活。……至少，表面上如此。"},
 {speaker:"雾雨葵",chapter:"序章 · 雪落之前",line:"我把手指搭在制服口袋里的终端上。昨夜截获的加密数据仍然停留在脑海里：异常能量波动、失踪记录，还有一个被反复擦除的词。"},
 {speaker:"雾雨葵",chapter:"序章 · 雪落之前",line:"影时间。"},
 {speaker:"？？？",chapter:"序章 · 雪落之前",line:"你就是新来的转学生？看起来不太像会迷路的人。"},
 {speaker:"雾雨葵",chapter:"序章 · 雪落之前",line:"我抬起眼。眼前的人似乎只是随口搭话，但他的视线在我口袋边缘停留了半秒。观察力不错。"},
 {speaker:"雾雨葵",chapter:"序章 · 雪落之前",line:"我没有回答那个问题，只把终端屏幕按灭。现在还不是暴露 K 的时候。"}
];
let storyIndex=0;
function showDialogue(i=0){storyIndex=i;$("speaker").textContent=story[i].speaker;$("chapter").textContent=story[i].chapter;$("line").textContent=story[i].line;$("dialogue").classList.remove("hidden");}
$("next-line").onclick=()=>{if(storyIndex<story.length-1)showDialogue(storyIndex+1);else{$("dialogue").classList.add("hidden");state.log.push("序章：完成初次校园观察。");save();}};
function openPanel(title,html){$("panel-title").textContent=title;$("panel-content").innerHTML=html;$("panel").classList.remove("hidden");}
$("panel-close").onclick=()=>$("panel").classList.add("hidden");
$("menu-open").onclick=()=>openPanel("行动终端",`<div class="card"><h3>月光馆学园 · 中庭</h3><p>调查校园环境，寻找异常数据。当前版本提供基础移动与交互测试。</p></div><button class="action" id="act-story">回顾当前剧情</button><button class="action" id="act-save">保存进度</button><button class="action" id="act-social">查看社群档案</button>`);
$("interact").onclick=()=>{const d=player.position.distanceTo(npcA.position);if(d<5){showDialogue(3);}else{openPanel("环境调查",`<div class="card"><h3>中庭的水池</h3><p>水面映出被云层遮住的月亮。终端短暂闪过一条无法识别的信号。</p><p class="muted">调查记录已加入档案。</p></div>`);state.log.push("调查中庭水池：检测到短暂异常信号。");save();}};
document.querySelectorAll("[data-page]").forEach(b=>b.onclick=()=>renderPage(b.dataset.page));
function renderPage(page){
 if(page==="story"){openPanel("故事记录",`<div class="card"><h3>序章 · 雪落之前</h3><p>雾雨葵以转学生身份进入月光馆学园，暗中调查影时间与异常数据。</p></div><p>当前章节：序章（开发中）</p>`);}
 if(page==="status"){openPanel("人物档案",`<div class="card"><h3>雾雨葵 · K</h3><p>16岁｜侦探世家大小姐｜冰蓝色｜雪狐</p><p>HP ${state.hp}/${state.maxHp}　SP ${state.sp}/${state.maxSp}　Lv.${state.level}</p></div><div class="card"><h3>能力参数</h3>${Object.entries(state.stats).map(([k,v])=>`<p>${k}：${v}</p>`).join("")}</div>`);}
 if(page==="social"){openPanel("社群档案",Object.entries(state.social).map(([n,r])=>`<div class="card"><h3>${n}</h3><p>关系等级：${r}　<span class="muted">尚待正式剧情解锁</span></p></div>`).join("")); }
 if(page==="system"){openPanel("系统设置",`<div class="card"><h3>保存与进度</h3><p>当前进度保存在本设备浏览器。清除网站数据会删除本地存档。</p><button class="action" id="save-now">立即保存</button><button class="action" id="reset-save">重新开始（清除存档）</button><p class="muted">PWA 离线缓存将在首次成功加载后逐步建立。</p></div>`);}
 const saveBtn=$("save-now");if(saveBtn)saveBtn.onclick=()=>{save();saveBtn.textContent="已保存 ✓";};
 const reset=$("reset-save");if(reset)reset.onclick=()=>{if(confirm("确定清除本设备的游戏存档吗？")){localStorage.removeItem("sob_pwa_save");location.reload();}};
 const act=$("act-save");if(act)act.onclick=()=>{save();act.textContent="已保存 ✓";};
 const st=$("act-story");if(st)st.onclick=()=>{ $("panel").classList.add("hidden");showDialogue(0);};
 const so=$("act-social");if(so)so.onclick=()=>renderPage("social");
}
$("hpbar").style.width=(state.hp/state.maxHp*100)+"%";$("spbar").style.width=(state.sp/state.maxSp*100)+"%";
$("date").textContent=`${state.date.month}月${state.date.day}日 · 星期一`;
showDialogue(0);save();
