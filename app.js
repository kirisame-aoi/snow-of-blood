const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const slots = ['早晨','午休','放学后','夜晚'];
const BASE = {
  day:6, month:4, slot:0, chapter:0, level:1, hp:48, maxHp:48, sp:32, maxSp:32,
  xp:0, money:3000, player:{x:0,z:4},
  stats:{学力:1,魅力:1,勇气:1,推理:2,网络:3,剑术:3},
  social:{结城理:0,岳羽由加莉:0,伊织顺平:0,桐条美鹤:0,山岸风花:0,真田明彦:0,埃癸斯:0,汐见琴音:0},
  flags:{intro:false,pool:false,gate:false,terminal:false},
  log:['4月6日：抵达月光馆学园。']
};
function load() {
  try {
    const s = JSON.parse(localStorage.getItem('sob_pwa_save') || 'null');
    return s ? {...BASE,...s,player:{...BASE.player,...s.player},stats:{...BASE.stats,...s.stats},social:{...BASE.social,...s.social},flags:{...BASE.flags,...s.flags}} : structuredCloneSafe(BASE);
  } catch { return structuredCloneSafe(BASE); }
}
function structuredCloneSafe(v) { return JSON.parse(JSON.stringify(v)); }
let state = load();
let toastTimer;
function toast(s) {
  const t = $('toast'); if (!t) return;
  t.textContent = s; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
}
const save = () => {
  try { localStorage.setItem('sob_pwa_save', JSON.stringify(state)); toast('进度已保存'); }
  catch { toast('存档失败：设备存储空间可能不足'); }
};
function addLog(s) { state.log.unshift(s); state.log = state.log.slice(0,30); }
function panel(title, html) {
  $('panel-title').textContent = title;
  $('panel-content').innerHTML = html;
  $('panel').classList.remove('hidden');
}
$('panel-close').onclick = () => $('panel').classList.add('hidden');

const lines = [
 ['雾雨葵','序章 · 雪落之前','四月六日。月光馆学园。新的身份、新的住址，以及一份看似普通的学生生活。至少，表面如此。'],
 ['雾雨葵','序章 · 雪落之前','我把手指搭在制服口袋里的终端上。昨夜截获的加密数据仍停留在脑海：异常能量波动、失踪记录，还有一个被反复擦除的词。'],
 ['雾雨葵','序章 · 雪落之前','影时间。这个词像一片薄冰，覆盖在记忆最深处。我对它感到熟悉，却无法说服自己那只是研究兴趣。'],
 ['？？？','序章 · 雪落之前','你就是新来的转学生？看起来不太像会迷路的人。'],
 ['雾雨葵','序章 · 雪落之前','我抬起眼。眼前的少年语气平淡，视线却敏锐地扫过我的口袋。观察力不错。'],
 ['雾雨葵','序章 · 雪落之前','“雾雨葵。”我只报出名字。K 的身份、实验场、还有雪夜里的那个人，都不属于初次见面的谈话。'],
 ['雾雨葵','序章 · 雪落之前','远处的水池泛起一圈不自然的涟漪。终端没有联网，却亮起一行字：检测到未知波形。']
];
let lineIndex = 0;
function dialogue(i) {
  lineIndex = i; $('speaker').textContent = lines[i][0];
  $('chapter').textContent = lines[i][1]; $('line').textContent = lines[i][2];
  $('dialogue').classList.remove('hidden');
}
$('next-line').onclick = () => {
  if (lineIndex < lines.length - 1) dialogue(lineIndex + 1);
  else { $('dialogue').classList.add('hidden'); state.flags.intro = true; addLog('序章：完成初次校园观察。'); save(); }
};

function renderPage(p) {
  if (p === 'story') panel('故事记录', `<div class="card"><h3>序章 · 雪落之前</h3><p>雾雨葵以转学生身份进入月光馆学园，暗中调查影时间与异常数据。</p></div>${state.log.map(x=>`<p class="logline">${x}</p>`).join('')}`);
  if (p === 'status') panel('人物档案', `<div class="card"><h3>雾雨葵 · K</h3><p>16岁｜侦探家族大小姐｜冰蓝色｜雪狐</p><p>HP ${state.hp}/${state.maxHp}　SP ${state.sp}/${state.maxSp}　Lv.${state.level}</p><p>经验 ${state.xp}　资金 ¥${state.money}</p></div><div class="card"><h3>能力参数</h3>${Object.entries(state.stats).map(([k,v])=>`<p>${k}：${v}</p>`).join('')}</div><div class="card"><h3>个人喜好</h3><p>耳机与音乐、猫、武器，以及甜甜圈、冰淇淋、冰镇布丁、草莓和蓝莓甜品。</p></div>`);
  if (p === 'social') panel('社群档案', Object.entries(state.social).map(([n,r])=>`<div class="card"><h3>${n}</h3><p>关系等级：${r}　<span class="muted">随剧情推进解锁</span></p></div>`).join(''));
  if (p === 'system') panel('系统设置', `<div class="card"><h3>保存与进度</h3><p>进度保存在本设备浏览器。清除网站数据会删除本地存档。</p><button class="action" id="save-now">立即保存</button><button class="action" id="reset-save">重新开始</button><p class="muted">当前为开发版，首次加载 3D 引擎需要网络。</p></div>`);
  const s=$('save-now'); if(s) s.onclick=save;
  const r=$('reset-save'); if(r) r.onclick=()=>{if(confirm('确定清除本设备存档并重新开始吗？')){localStorage.removeItem('sob_pwa_save');location.reload();}};
  const ml=$('menu-log'); if(ml) ml.onclick=()=>renderPage('story');
  const ms=$('menu-save'); if(ms) ms.onclick=save;
}
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>renderPage(b.dataset.page));
$('menu-open').onclick=()=>panel('行动终端', `<div class="card"><h3>月光馆学园 · 中庭</h3><p>当前目标：调查中庭异常波形。用方向键移动，拖动场景可旋转镜头。</p></div><button class="action" id="menu-log">查看调查记录</button><button class="action" id="menu-save">保存进度</button>`);

function updateHUD() {
  $('hpbar').style.width = state.hp/state.maxHp*100+'%';
  $('spbar').style.width = state.sp/state.maxSp*100+'%';
  $('date').textContent = `${state.month}月${state.day}日 · 星期一`;
  $('clock').textContent = slots[state.slot];
}
updateHUD();

async function start3D() {
  const wrap = $('world-wrap'), canvas = $('world');
  const fallback = message => {
    canvas.style.display = 'none';
    let el = $('scene-fallback');
    if (!el) { el = document.createElement('div'); el.id='scene-fallback'; wrap.prepend(el); }
    el.innerHTML = `<div class="fallback-inner"><div class="fallback-mark">SNOW OF BLOOD</div><h2>校园场景暂时无法启动</h2><p>${message}</p><p>剧情与菜单仍可使用。请保持网络连接后重新打开页面。</p></div>`;
    toast('3D场景启动失败，已切换备用界面');
  };
  try {
    const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js');
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07172b);
    scene.fog = new THREE.FogExp2(0x07172b, .018);
    const camera = new THREE.PerspectiveCamera(52, 1, .1, 180);
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:false});
    } catch (e) { fallback('浏览器无法创建 WebGL 渲染器：'+(e?.message||e)); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 1.25));
    renderer.shadowMap.enabled = false;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    scene.add(new THREE.HemisphereLight(0xa9dcff,0x111a2d,2.0));
    const moon = new THREE.DirectionalLight(0xb9e5ff,1.8); moon.position.set(-15,22,12); scene.add(moon);
    const glow = new THREE.PointLight(0x269bd2,18,36); glow.position.set(4,5,-4); scene.add(glow);
    const mat=(c,r=.78,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
    function mesh(g,m,x,y,z) { const o=new THREE.Mesh(g,m); o.position.set(x,y,z); scene.add(o); return o; }
    mesh(new THREE.PlaneGeometry(120,120),mat(0x142a3d),0,-.08,0).rotation.x=-Math.PI/2;
    const grid=new THREE.GridHelper(100,60,0x3987aa,0x1b4965); grid.position.y=-.06; grid.material.transparent=true; grid.material.opacity=.15; scene.add(grid);
    function building(x,z,w,h,d) {
      mesh(new THREE.BoxGeometry(w,h,d),mat(0x263d55),x,h/2,z);
      const windowMat=new THREE.MeshBasicMaterial({color:0x5db8df});
      for(let yy=1.4;yy<h-.5;yy+=1.5) for(let xx=-w/2+1;xx<w/2-.5;xx+=1.8)
        mesh(new THREE.PlaneGeometry(.72,.58),windowMat,x+xx,yy,z-d/2-.012);
    }
    building(0,-20,30,12,9); building(-20,-9,10,7,12); building(20,-10,11,8,12); building(-5,20,15,6,8);
    for(let i=0;i<15;i++) {
      const x=-28+i*4, z=10+(i%3)*2;
      mesh(new THREE.CylinderGeometry(.12,.2,1.5,7),mat(0x344353),x,.75,z);
      const crown=mesh(new THREE.SphereGeometry(.9,9,7),mat(0x174b5d),x,2,z); crown.scale.set(1.15,1,.95);
    }
    mesh(new THREE.BoxGeometry(7,.18,9),new THREE.MeshStandardMaterial({color:0x12658a,metalness:.35,roughness:.25,emissive:0x082b48}),0,.06,-3);
    for(let z=-17;z<18;z+=6) for(const x of [-8,8]) {
      mesh(new THREE.CylinderGeometry(.07,.1,2.5,7),mat(0x25394c),x,1.25,z);
      mesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshBasicMaterial({color:0xa5eaff}),x,2.55,z);
    }
    const player=new THREE.Group();
    const coat=mat(0x101a2a,.6), hair=mat(0x9be8ff,.5), skin=mat(0xd8e8f0), dark=mat(0x050d18);
    function part(g,m,x,y,z) { const o=new THREE.Mesh(g,m); o.position.set(x,y,z); player.add(o); return o; }
    part(new THREE.CapsuleGeometry(.34,.82,4,8),coat,0,1.05,0);
    const head=part(new THREE.SphereGeometry(.28,12,9),skin,0,1.83,0);
    const hairCap=part(new THREE.SphereGeometry(.34,12,9),hair,0,2.0,-.045); hairCap.scale.set(1.05,1.2,1.08);
    part(new THREE.BoxGeometry(.5,.12,.12),hair,0,1.96,.23);
    const collar=part(new THREE.TorusGeometry(.29,.045,6,14),dark,0,1.58,0); collar.rotation.x=Math.PI/2;
    part(new THREE.CylinderGeometry(.29,.42,.38,9),mat(0x090f1b),0,.62,0);
    const legL=part(new THREE.CapsuleGeometry(.095,.5,3,6),dark,-.15,.25,0);
    const legR=part(new THREE.CapsuleGeometry(.095,.5,3,6),dark,.15,.25,0);
    player.position.set(state.player.x,0,state.player.z); scene.add(player);
    const npcs=[];
    function npc(name,x,z,color) {
      const g=new THREE.Group();
      const body=new THREE.Mesh(new THREE.CapsuleGeometry(.3,.78,3,7),mat(color)); body.position.y=.9; g.add(body);
      const h=new THREE.Mesh(new THREE.SphereGeometry(.26,10,8),mat(0xd8e5ec)); h.position.y=1.65; g.add(h);
      g.position.set(x,0,z); scene.add(g); npcs.push({name,g});
    }
    npc('结城理',-3,-1,0x243b59); npc('岳羽由加莉',4,-4,0x6d4057);
    npc('伊织顺平',-8,-9,0x5c4939); npc('桐条美鹤',8,-13,0x762f48); npc('汐见琴音',-5,10,0x9b4562);
    let yaw=0,pitch=.32,drag=null;
    wrap.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;drag={x:e.clientX,y:e.clientY,id:e.pointerId};try{wrap.setPointerCapture(e.pointerId)}catch{}});
    wrap.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;yaw-=dx*.006;pitch=clamp(pitch+dy*.003,-.05,.85)});
    ['pointerup','pointercancel','lostpointercapture'].forEach(t=>wrap.addEventListener(t,()=>drag=null));
    function resize() {
      const w=Math.max(1,wrap.clientWidth),h=Math.max(1,wrap.clientHeight);
      camera.aspect=w/h; camera.updateProjectionMatrix(); renderer.setSize(w,h,false);
    }
    window.addEventListener('resize',resize);
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(wrap);
    resize();
    const move={forward:false,back:false,left:false,right:false};
    document.querySelectorAll('[data-move]').forEach(b=>{
      const k=b.dataset.move;
      const on=e=>{e.preventDefault();move[k]=true;b.classList.add('pressed')};
      const off=e=>{e.preventDefault();move[k]=false;b.classList.remove('pressed')};
      b.addEventListener('pointerdown',on); ['pointerup','pointercancel','pointerleave'].forEach(t=>b.addEventListener(t,off));
    });
    const keymap={w:'forward',ArrowUp:'forward',s:'back',ArrowDown:'back',a:'left',ArrowLeft:'left',d:'right',ArrowRight:'right'};
    window.addEventListener('keydown',e=>{if(keymap[e.key])move[keymap[e.key]]=true});
    window.addEventListener('keyup',e=>{if(keymap[e.key])move[keymap[e.key]]=false});
    let walking=0,last=performance.now(),raf=0;
    function animate(t) {
      raf=requestAnimationFrame(animate);
      const dt=Math.min((t-last)/1000,.04); last=t;
      let x=(move.right?1:0)-(move.left?1:0),z=(move.back?1:0)-(move.forward?1:0);
      if(x||z) {
        const l=Math.hypot(x,z); x/=l; z/=l;
        const x2=x*Math.cos(yaw)+z*Math.sin(yaw),z2=-x*Math.sin(yaw)+z*Math.cos(yaw);
        player.position.x=clamp(player.position.x+x2*4.1*dt,-30,30);
        player.position.z=clamp(player.position.z+z2*4.1*dt,-34,27);
        player.rotation.y=Math.atan2(x2,z2); walking+=dt*11;
        legL.rotation.x=Math.sin(walking)*.55; legR.rotation.x=-Math.sin(walking)*.55;
        state.player={x:player.position.x,z:player.position.z};
      } else { legL.rotation.x*=.8; legR.rotation.x*=.8; }
      const dist=9,cy=Math.cos(pitch);
      const desired=new THREE.Vector3(player.position.x+Math.sin(yaw)*dist*cy,player.position.y+3.4+Math.sin(pitch)*dist,player.position.z+Math.cos(yaw)*dist*cy);
      camera.position.lerp(desired,1-Math.pow(.001,dt)); camera.lookAt(player.position.x,1.15,player.position.z);
      renderer.render(scene,camera);
    }
    requestAnimationFrame(animate);
    window.__sob3d={renderer,scene,camera};
    window.addEventListener('pagehide',()=>{cancelAnimationFrame(raf);renderer.dispose()},{once:true});

    function interact() {
      let nearest=null,nd=1e9;
      for(const n of npcs){const d=player.position.distanceTo(n.g.position);if(d<nd){nd=d;nearest=n}}
      if(nd<4.2) {
        const n=nearest.name; addLog(`与${n}进行了简短交谈。`);
        if(state.social[n]!==undefined)state.social[n]=Math.min(10,state.social[n]+1);
        panel(`对话 · ${n}`,`<div class="card"><h3>${n}</h3><p>${n==='汐见琴音'?'她似乎察觉到你身上有一种与这个世界不同步的气息。':'对方看了你一眼。月光馆的日常似乎正从这一刻开始。'}</p><p class="muted">关系进展已记录（原型阶段）。</p></div>`); save(); return;
      }
      const d=player.position.distanceTo(new THREE.Vector3(0,0,-3));
      if(d<8){state.flags.pool=true;addLog('调查中庭水池：检测到短暂异常信号。');panel('环境调查 · 中庭水池',`<div class="card"><h3>异常波形</h3><p>水面映出被云层遮住的月亮。终端短暂显示一串不完整数据：<strong>…HARUKA… / SNOW / BLOOD…</strong></p><p>这不是普通的电磁干扰。你感到胸口深处传来一阵迟来的寒意。</p></div>`);save();return;}
      panel('环境调查',`<div class="card"><h3>月光馆学园</h3><p>风穿过中庭。远处教学楼的窗户反射着冷色天光。靠近人物或水池再按调查键，可以触发互动。</p></div>`);
    }
    $('interact').onclick=interact;
    if(!state.flags.intro) dialogue(0);
  } catch (err) {
    console.error('SNOW OF BLOOD 3D init failed:',err);
    fallback(`引擎加载或场景初始化出错：${String(err?.message||err).slice(0,180)}`);
  }
}
start3D();
save();
