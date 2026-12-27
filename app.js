import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';
const $=id=>document.getElementById(id), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const BASE={day:6,month:4,slot:0,chapter:0,level:1,hp:48,maxHp:48,sp:32,maxSp:32,xp:0,money:3000,player:{x:0,z:7},stats:{学力:1,魅力:1,勇气:1,推理:2,网络:3,剑术:3},social:{结城理:0,岳羽由加莉:0,伊织顺平:0,桐条美鹤:0,山岸风花:0,真田明彦:0,埃癸斯:0,汐见琴音:0},flags:{intro:false,pool:false},log:['4月6日：抵达月光馆学园。']};
function load(){try{const s=JSON.parse(localStorage.getItem('sob_pwa_save')||'null');return s?{...BASE,...s,player:{...BASE.player,...s.player},stats:{...BASE.stats,...s.stats},social:{...BASE.social,...s.social},flags:{...BASE.flags,...s.flags}}:structuredClone(BASE)}catch{return structuredClone(BASE)}}
let state=load();const save=()=>{try{localStorage.setItem('sob_pwa_save',JSON.stringify(state));toast('进度已保存')}catch{toast('无法保存：存储空间不足')}};
const slots=['早晨','午休','放学后','夜晚'];
const scene=new THREE.Scene();scene.background=new THREE.Color(0x07182c);scene.fog=new THREE.FogExp2(0x07182c,.009);
const camera=new THREE.PerspectiveCamera(48,1,.1,220);
const renderer=new THREE.WebGLRenderer({canvas:$('world'),antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
scene.add(new THREE.HemisphereLight(0xb9e7ff,0x17263c,2.0));const moon=new THREE.DirectionalLight(0xb9dcff,2.6);moon.position.set(-18,28,15);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);moon.shadow.camera.left=-35;moon.shadow.camera.right=35;moon.shadow.camera.top=35;moon.shadow.camera.bottom=-35;scene.add(moon);const fill=new THREE.PointLight(0x2d9bd4,30,55);fill.position.set(0,8,-7);scene.add(fill);
const mat=(c,r=.72,m=0,extra={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...extra});
const M={ground:mat(0x172a3c,.95),stone:mat(0x354b60,.82),wall:mat(0x283e54,.88),trim:mat(0x66869a,.55,.25),glass:mat(0x6ccfff,.22,.35,{emissive:0x164c70,emissiveIntensity:.75}),black:mat(0x080e19,.52),coat:mat(0x101a2a,.48,.18),hair:mat(0x9deaff,.36,.12),hairDark:mat(0x63b8dc,.4),skin:mat(0xe3c9bd,.68),blue:mat(0x50bce9,.32,.25),silver:mat(0x9cb9c9,.25,.8),leaf:mat(0x174657,.9),wood:mat(0x263b4d,.8)};
function mesh(g,m,parent=scene,x=0,y=0,z=0,cast=true){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o}
function box(parent,m,x,y,z,w,h,d){return mesh(new THREE.BoxGeometry(w,h,d),m,parent,x,y,z)}
// Courtyard paving, raised borders and subtle tile seams
mesh(new THREE.PlaneGeometry(150,150),M.ground,scene,0,-.13,0,false).rotation.x=-Math.PI/2;
for(let x=-36;x<=36;x+=3){const line=mesh(new THREE.BoxGeometry(.018,.008,72),mat(0x426079,.9),scene,x,-.115,0,false);line.material.transparent=true;line.material.opacity=.28}
for(let z=-30;z<=30;z+=3){const line=mesh(new THREE.BoxGeometry(72,.008,.018),mat(0x426079,.9),scene,0,-.114,z,false);line.material.transparent=true;line.material.opacity=.28}
// Main school facade with repeated windows, columns, cornices and entrance
function schoolFacade(){const g=new THREE.Group();scene.add(g);g.position.set(0,0,-29);box(g,M.wall,0,7,0,42,14,4);box(g,M.stone,0,14.12,0,43,.34,4.5);box(g,M.stone,0,.3,0,43,.6,4.5);
for(let floor=0;floor<3;floor++){for(let i=0;i<11;i++){const x=-18+i*3.6;box(g,M.trim,x,2.2+floor*4.2,2.04,1.9,2.8,.16);box(g,M.glass,x,2.2+floor*4.2,2.14,1.55,2.35,.08);box(g,M.trim,x,2.2+floor*4.2,2.2,.055,2.3,.05);box(g,M.trim,x,2.2+floor*4.2,2.2,1.5,.055,.05)}}
for(let x=-19;x<=19;x+=3.8){mesh(new THREE.BoxGeometry(.28,13.2,.42),M.trim,g,x,7,2.18)}
box(g,M.stone,0,1.6,2.5,7,3.2,.4);box(g,M.black,0,1.55,2.74,2.7,2.8,.12);box(g,M.trim,0,3.25,2.78,3.1,.16,.18);
for(let x=-2.2;x<=2.2;x+=.55)box(g,M.trim,x,.12,3.7,.48,.24,2.5);
}
schoolFacade();
// Side wings and covered arcade
for(const side of [-1,1]){const b=mesh(new THREE.BoxGeometry(12,8,15),M.wall,scene,side*27,4,-18);box(scene,M.stone,side*27,8.1,-18,12,.3,15);for(let i=0;i<4;i++){box(scene,M.glass,side*27+i*2.5-3.75,4.5,-10.42,1.5,2.2,.1)}for(let z=-19;z<4;z+=4){mesh(new THREE.CylinderGeometry(.16,.2,5,10),M.trim,scene,side*11,2.5,z);box(scene,M.stone,side*11,5.05,z,.45,.2,.45)}}
// Raised reflecting pool, layered rim, water surface
box(scene,M.stone,0,.04,-4,12,.42,10);box(scene,mat(0x1a7399,.19,.5,{transparent:true,opacity:.9}),0,.28,-4,10.9,.08,8.9);
const water=mesh(new THREE.PlaneGeometry(10.6,8.6),new THREE.MeshPhysicalMaterial({color:0x167eaa,roughness:.16,metalness:.4,clearcoat:1,transparent:true,opacity:.88}),scene,0,.34,-4,false);water.rotation.x=-Math.PI/2;
for(const [x,z] of [[-5.7,-8.7],[5.7,-8.7],[-5.7,.7],[5.7,.7]]){mesh(new THREE.SphereGeometry(.12,12,8),M.blue,scene,x,.5,z,false)}
// benches, planters and trees
function tree(x,z,s=1){const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);mesh(new THREE.CylinderGeometry(.13*s,.22*s,1.9*s,9),M.wood,g,0,.95*s,0);for(let i=0;i<3;i++){const crown=mesh(new THREE.IcosahedronGeometry((1.05-i*.12)*s,1),mat(i===1?0x205d68:0x174657,.92),g,0,(2.1+i*.55)*s,0);crown.scale.set(1.1,.8,1)}box(g,M.stone,0,.08,0,1.8*s,.16,1.8*s)}
for(const [x,z,s] of [[-17,-7,1.1],[17,-7,1.1],[-22,8,1],[22,8,1],[-15,16,.9],[15,16,.9],[-30,-23,1.2],[30,-23,1.2]])tree(x,z,s);
function bench(x,z,rot=0){const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);g.rotation.y=rot;box(g,M.wood,0,.62,0,2.6,.18,.62);box(g,M.wood,0,1.05,-.25,2.6,.72,.14);for(const xx of [-1,1]){mesh(new THREE.BoxGeometry(.14,.62,.14),M.trim,g,xx,.3,0);mesh(new THREE.BoxGeometry(.14,.62,.14),M.trim,g,xx,.3,-.35)}}bench(-9,4,.35);bench(9,4,-.35);
// Path lights with soft pools of light
for(let z=-23;z<=19;z+=7){for(const x of [-7.5,7.5]){mesh(new THREE.CylinderGeometry(.055,.09,2.8,10),M.black,scene,x,1.4,z);mesh(new THREE.SphereGeometry(.19,12,10),new THREE.MeshBasicMaterial({color:0xb8edff}),scene,x,2.85,z,false);const l=new THREE.PointLight(0x75cfff,3.2,8);l.position.set(x,2.7,z);scene.add(l)}}
// Detailed stylized original Aoi character: layered hair, headphones, tech jacket, skirt, straps and boots
const player=new THREE.Group();scene.add(player);player.position.set(state.player.x,0,state.player.z);
const rig=new THREE.Group();player.add(rig);
const torso=mesh(new THREE.CapsuleGeometry(.31,.68,6,12),M.coat,rig,0,1.13,0);torso.scale.set(1.12,1.05,.78);
// jacket lapels and front zipper
box(rig,M.black,-.12,1.22,.25,.17,.68,.08);box(rig,M.black,.12,1.22,.25,.17,.68,.08);mesh(new THREE.CylinderGeometry(.012,.012,.62,8),M.silver,rig,0,1.22,.3);
// arms and sleeves
for(const side of [-1,1]){const arm=mesh(new THREE.CapsuleGeometry(.105,.58,5,9),M.coat,rig,side*.39,1.12,0);arm.rotation.z=side*.12;mesh(new THREE.SphereGeometry(.105,10,8),M.skin,rig,side*.4,.72,.02);}
// neck, face and hair cap
mesh(new THREE.CylinderGeometry(.095,.1,.18,12),M.skin,rig,0,1.66,0);
const face=mesh(new THREE.SphereGeometry(.245,24,18),M.skin,rig,0,1.94,.04);face.scale.set(.88,1.08,.86);
const cap=mesh(new THREE.SphereGeometry(.29,24,16),M.hair,rig,0,2.08,-.055);cap.scale.set(1.08,1.18,1.05);
// long hair rear curtain and side locks
mesh(new THREE.SphereGeometry(.255,18,14),M.hair,rig,0,1.82,-.17).scale.set(1.12,1.35,.72);
for(const side of [-1,1]){const lock=mesh(new THREE.CapsuleGeometry(.075,.82,5,9),M.hair,rig,side*.235,1.55,-.08);lock.rotation.z=side*.08;const front=mesh(new THREE.CapsuleGeometry(.06,.38,5,8),M.hair,rig,side*.19,1.98,.2);front.rotation.z=side*.16;}
// fringe strands
for(let i=-2;i<=2;i++){const bang=mesh(new THREE.CapsuleGeometry(.035,.23,4,7),M.hair,rig,i*.075,2.02,.245);bang.rotation.z=-i*.17}
// eyes
for(const side of [-1,1]){mesh(new THREE.SphereGeometry(.025,10,8),mat(0x4b9dbb,.35),rig,side*.09,1.96,.255)}
// heart-ear headphones and band
const band=mesh(new THREE.TorusGeometry(.29,.035,8,24,Math.PI),M.black,rig,0,2.12,-.01);band.rotation.z=Math.PI;
for(const side of [-1,1]){const cup=mesh(new THREE.BoxGeometry(.16,.22,.14),M.black,rig,side*.29,2.0,.0);const heart=mesh(new THREE.ShapeGeometry((()=>{const s=new THREE.Shape();s.moveTo(0,-.07);s.bezierCurveTo(-.18,-.2,-.22,.04,-.1,.12);s.bezierCurveTo(-.03,.17,0,.1,0,.08);s.bezierCurveTo(.1,.2,.24,.1,.18,-.02);s.bezierCurveTo(.15,-.08,.05,-.12,0,-.07);return s})()),M.blue,rig,side*.29,2.0,.085);heart.scale.set(.55,.55,.55)}
// cross necklace
const chain=mesh(new THREE.TorusGeometry(.16,.018,6,18),M.silver,rig,0,1.62,.2);chain.rotation.x=Math.PI/2;box(rig,M.silver,0,1.48,.26,.055,.2,.045);box(rig,M.silver,0,1.52,.26,.16,.05,.045);
// pleated skirt as tapered ring + vertical pleat accents
mesh(new THREE.CylinderGeometry(.29,.42,.32,16),M.black,rig,0,.69,0);
for(let i=0;i<12;i++){const a=i*Math.PI/6;const p=mesh(new THREE.BoxGeometry(.018,.25,.012),M.trim,rig,Math.sin(a)*.355,.69,Math.cos(a)*.355);p.rotation.y=a}
// legs, thigh straps, chunky boots
const legs=[];for(const side of [-1,1]){const leg=mesh(new THREE.CapsuleGeometry(.085,.43,5,9),M.skin,rig,side*.145,.32,0);legs.push(leg);mesh(new THREE.TorusGeometry(.105,.025,6,14),M.black,rig,side*.145,.47,.01).rotation.x=Math.PI/2;const boot=mesh(new THREE.CylinderGeometry(.13,.16,.34,10),M.black,rig,side*.15,.13,.04);boot.scale.z=1.25;box(rig,M.black,side*.15,.035,.13,.31,.09,.38)}
// small shoulder tech strap and ice-blue heart emblem
box(rig,M.black,-.24,1.34,.22,.08,.35,.055);mesh(new THREE.SphereGeometry(.07,12,8),M.blue,rig,.16,1.36,.29).scale.set(1,1,.35);
// simple supporting NPC silhouettes with recognizable color coding (temporary)
const npcs=[];function npc(name,x,z,color){const g=new THREE.Group();scene.add(g);mesh(new THREE.CapsuleGeometry(.25,.78,5,9),mat(color),g,0,.92,0);mesh(new THREE.SphereGeometry(.22,14,10),mat(0xd7e4ed),g,0,1.62,.015);npcs.push({name,g})}
npc('结城理',-3,-1,0x253c5a);npc('岳羽由加莉',5,-3,0x743d58);npc('伊织顺平',-9,-10,0x65513e);npc('桐条美鹤',9,-15,0x80334e);npc('汐见琴音',-5,12,0x9c4c70);
// camera orbit and touch controls
let yaw=0,pitch=.22,drag=null;const wrap=$('world-wrap');wrap.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;drag={x:e.clientX,y:e.clientY,id:e.pointerId};try{wrap.setPointerCapture(e.pointerId)}catch{}});wrap.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;yaw-=dx*.005;pitch=clamp(pitch+dy*.0025,-.08,.72)});wrap.addEventListener('pointerup',()=>drag=null);wrap.addEventListener('pointercancel',()=>drag=null);
function resize(){const w=Math.max(1,wrap.clientWidth),h=Math.max(1,wrap.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}addEventListener('resize',resize);if('ResizeObserver'in window)new ResizeObserver(resize).observe(wrap);resize();
const move={forward:false,back:false,left:false,right:false};document.querySelectorAll('[data-move]').forEach(b=>{const k=b.dataset.move;const on=e=>{e.preventDefault();move[k]=true;b.classList.add('pressed')};const off=e=>{e.preventDefault();move[k]=false;b.classList.remove('pressed')};b.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(t=>b.addEventListener(t,off))});const keymap={w:'forward',ArrowUp:'forward',s:'back',ArrowDown:'back',a:'left',ArrowLeft:'left',d:'right',ArrowRight:'right'};addEventListener('keydown',e=>{if(keymap[e.key])move[keymap[e.key]]=true});addEventListener('keyup',e=>{if(keymap[e.key])move[keymap[e.key]]=false});
let walking=0,last=performance.now();function animate(t){requestAnimationFrame(animate);const dt=Math.min((t-last)/1000,.04);last=t;let x=(move.right?1:0)-(move.left?1:0),z=(move.back?1:0)-(move.forward?1:0);if(x||z){const l=Math.hypot(x,z);x/=l;z/=l;const x2=x*Math.cos(yaw)+z*Math.sin(yaw),z2=-x*Math.sin(yaw)+z*Math.cos(yaw);player.position.x=clamp(player.position.x+x2*3.5*dt,-34,34);player.position.z=clamp(player.position.z+z2*3.5*dt,-25,24);player.rotation.y=Math.atan2(x2,z2);walking+=dt*9;rig.position.y=Math.abs(Math.sin(walking))*.045;legs[0].rotation.x=Math.sin(walking)*.38;legs[1].rotation.x=-Math.sin(walking)*.38;state.player={x:player.position.x,z:player.position.z}}else{rig.position.y*=.85;legs.forEach(l=>l.rotation.x*=.8)}
const dist=7.4,cy=Math.cos(pitch);const desired=new THREE.Vector3(player.position.x+Math.sin(yaw)*dist*cy,player.position.y+2.45+Math.sin(pitch)*dist,player.position.z+Math.cos(yaw)*dist*cy);camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(player.position.x,1.2,player.position.z);water.position.y=.34+Math.sin(t*.0008)*.012;renderer.render(scene,camera)}requestAnimationFrame(animate);
const lines=[['雾雨葵','序章 · 雪落之前','四月六日。月光馆学园。新的身份、新的住址，以及一份看似普通的学生生活。至少，表面如此。'],['雾雨葵','序章 · 雪落之前','我把手指搭在制服口袋里的终端上。昨夜截获的加密数据仍停留在脑海：异常能量波动、失踪记录，还有一个被反复擦除的词。'],['雾雨葵','序章 · 雪落之前','影时间。这个词像一片薄冰，覆盖在记忆最深处。我对它感到熟悉，却无法说服自己那只是研究兴趣。'],['？？？','序章 · 雪落之前','你就是新来的转学生？看起来不太像会迷路的人。'],['雾雨葵','序章 · 雪落之前','我抬起眼。眼前的少年语气平淡，视线却敏锐地扫过我的口袋。观察力不错。'],['雾雨葵','序章 · 雪落之前','“雾雨葵。”我只报出名字。K 的身份、实验场、还有雪夜里的那个人，都不属于初次见面的谈话。'],['雾雨葵','序章 · 雪落之前','远处的水池泛起一圈不自然的涟漪。终端没有联网，却亮起一行字：检测到未知波形。']];let lineIndex=0;function dialogue(i){lineIndex=i;$('speaker').textContent=lines[i][0];$('chapter').textContent=lines[i][1];$('line').textContent=lines[i][2];$('dialogue').classList.remove('hidden')}$('next-line').onclick=()=>{if(lineIndex<lines.length-1)dialogue(lineIndex+1);else{$('dialogue').classList.add('hidden');state.flags.intro=true;addLog('序章：完成初次校园观察。');save()}};
function addLog(s){state.log.unshift(s);state.log=state.log.slice(0,30)}let toastTimer;function toast(s){const t=$('toast');if(!t)return;t.textContent=s;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),1700)}
function panel(title,html){$('panel-title').textContent=title;$('panel-content').innerHTML=html;$('panel').classList.remove('hidden')}$('panel-close').onclick=()=>$('panel').classList.add('hidden');$('menu-open').onclick=()=>{panel('行动终端',`<div class="card"><h3>月光馆学园 · 中庭</h3><p>当前目标：调查中庭异常波形。使用方向键移动，拖动场景旋转镜头。</p></div><button class="action" id="menu-log">查看调查记录</button><button class="action" id="menu-save">保存进度</button>`);$('menu-log').onclick=()=>renderPage('story');$('menu-save').onclick=save};
function interact(){let nearest=null,nd=1e9;for(const n of npcs){const d=player.position.distanceTo(n.g.position);if(d<nd){nd=d;nearest=n}}if(nd<3.8){const n=nearest.name;addLog(`与${n}进行了简短交谈。`);if(state.social[n]!==undefined)state.social[n]=Math.min(10,state.social[n]+1);panel(`对话 · ${n}`,`<div class="card"><h3>${n}</h3><p>${n==='汐见琴音'?'她似乎察觉到你身上有一种与这个世界不同步的气息。':'对方看了你一眼。月光馆的日常似乎正从这一刻开始。'}</p><p class="muted">关系进展已记录（原型阶段）。</p></div>`);save();return}const d=player.position.distanceTo(new THREE.Vector3(0,0,-4));if(d<8){state.flags.pool=true;addLog('调查中庭水池：检测到短暂异常信号。');panel('环境调查 · 中庭水池',`<div class="card"><h3>异常波形</h3><p>水面映出被云层遮住的月亮。终端短暂显示一串不完整数据：<strong>…HARUKA… / SNOW / BLOOD…</strong></p><p>这不是普通的电磁干扰。你感到胸口深处传来一阵迟来的寒意。</p></div>`);save();return}panel('环境调查',`<div class="card"><h3>月光馆学园</h3><p>风穿过中庭。远处教学楼的窗户反射着冷色天光。靠近人物或水池再按调查键，可以触发互动。</p></div>`)}$('interact').onclick=interact;
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>renderPage(b.dataset.page));function renderPage(p){if(p==='story')panel('故事记录',`<div class="card"><h3>序章 · 雪落之前</h3><p>雾雨葵以转学生身份进入月光馆学园，暗中调查影时间与异常数据。</p></div>${state.log.map(x=>`<p class="logline">${x}</p>`).join('')}`);if(p==='status')panel('人物档案',`<div class="card"><h3>雾雨葵 · K</h3><p>16岁｜侦探家族大小姐｜冰蓝色｜雪狐</p><p>HP ${state.hp}/${state.maxHp}　SP ${state.sp}/${state.maxSp}　Lv.${state.level}</p><p>经验 ${state.xp}　资金 ¥${state.money}</p></div><div class="card"><h3>能力参数</h3>${Object.entries(state.stats).map(([k,v])=>`<p>${k}：${v}</p>`).join('')}</div>`);if(p==='social')panel('社群档案',Object.entries(state.social).map(([n,r])=>`<div class="card"><h3>${n}</h3><p>关系等级：${r}　<span class="muted">随剧情推进解锁</span></p></div>`).join(''));if(p==='system')panel('系统设置',`<div class="card"><h3>保存与进度</h3><p>进度保存在本设备浏览器。清除网站数据会删除本地存档。</p><button class="action" id="save-now">立即保存</button><button class="action" id="reset-save">重新开始</button><p class="muted">当前为开发版，首次加载 3D 引擎需要网络。</p></div>`);const s=$('save-now');if(s)s.onclick=save;const r=$('reset-save');if(r)r.onclick=()=>{if(confirm('确定清除本设备存档并重新开始吗？')){localStorage.removeItem('sob_pwa_save');location.reload()}}}
function updateHUD(){$('hpbar').style.width=state.hp/state.maxHp*100+'%';$('spbar').style.width=state.sp/state.maxSp*100+'%';$('date').textContent=`${state.month}月${state.day}日 · ${['一','二','三','四','五','六','日'][(state.day-6+1+7)%7]}曜日`;$('clock').textContent=slots[state.slot]}updateHUD();if(!state.flags.intro)dialogue(0);save();
if('serviceWorker'in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
