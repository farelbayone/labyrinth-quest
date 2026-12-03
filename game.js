'use strict';
const $=s=>document.querySelector(s),cv=$('#c'),cx=cv.getContext('2d'),MAX=10000;
const D=[[0,-1,1,4],[1,0,2,8],[0,1,4,1],[-1,0,8,2]]; // dx,dy,wallbit,oppositebit
const HUES=[96,190,285,35,330,160];let dpr=1,lastHud=0;
let lvl=Math.min(MAX,Math.max(1,+localStorage.getItem('lvl')||1)),S,cell=10,parts=[],ac;
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const fmt=n=>n.toLocaleString('en-US');

function beep(f,d=.06){try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.type='triangle';g.gain.value=.04;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}

function dims(l){const c=Math.min(40,6+Math.floor(Math.sqrt(l)*1.6));return[c,Math.min(26,Math.round(c*.65))]}
function fogR(l){return l<30?0:Math.max(3.2,10-1.2*Math.log(l/30+1))}

function path(S,a,b){const{C,R,w}=S,pv=new Int32Array(C*R).fill(-2),q=[a];pv[a]=-1;
  for(let h=0;h<q.length;h++){const i=q[h];if(i===b)break;const x=i%C,y=i/C|0;
    for(const d of D){if(w[i]&d[2])continue;const j=(y+d[1])*C+x+d[0];if(pv[j]===-2){pv[j]=i;q.push(j)}}}
  const p=[];for(let i=b;i>=0;i=pv[i])p.push(i);return p.reverse()}

function build(l,keep){
  let[C,R]=dims(l);const st=$('#stage');
  if(st.clientWidth<st.clientHeight)[C,R]=[R,C];
  C=Math.max(5,Math.min(C,Math.floor((st.clientWidth-40)/11)));R=Math.max(4,Math.min(R,Math.floor((st.clientHeight-40)/11)));
  const rand=rng(l*7919+13),w=new Uint8Array(C*R).fill(15),seen=new Uint8Array(C*R),stack=[0];seen[0]=1;
  while(stack.length){
    const i=stack[stack.length-1],x=i%C,y=i/C|0;
    const o=D.filter(d=>{const nx=x+d[0],ny=y+d[1];return nx>=0&&ny>=0&&nx<C&&ny<R&&!seen[ny*C+nx]});
    if(!o.length){stack.pop();continue}
    const d=o[rand()*o.length|0],j=(y+d[1])*C+x+d[0];
    w[i]&=~d[2];w[j]&=~d[3];seen[j]=1;stack.push(j)}
  const p=Math.max(0,.08*(1-l/200)); // early levels have shortcuts; higher levels are perfect mazes
  for(let i=0;i<C*R;i++){const x=i%C,y=i/C|0;
    if(x<C-1&&rand()<p){w[i]&=~2;w[i+1]&=~8}
    if(y<R-1&&rand()<p){w[i]&=~4;w[i+C]&=~1}}
  S={C,R,w,x:0,y:0,px:0,py:0,steps:0,t0:0,t:0,won:false,vis:new Set([0]),trail:[0],shake:0,hue:HUES[Math.floor((l-1)/25)%6],hint:null,hintT:0,hints:3,goal:C*R-1,fog:fogR(l)};
  S.best=path(S,0,S.goal).length-1;
  document.documentElement.style.setProperty('--lime','hsl('+S.hue+' 90% 62%)');$('#ov').classList.remove('on');$('#bh').textContent='Hint (3)';
  localStorage.setItem('lvl',l);fit();hud()}

function fit(){
  if(!S)return;const st=$('#stage');dpr=Math.min(2,devicePixelRatio||1);
  cell=Math.max(8,Math.floor(Math.min((st.clientWidth-40)/S.C,(st.clientHeight-40)/S.R)));
  cv.width=S.C*cell*dpr;cv.height=S.R*cell*dpr;cv.style.width=S.C*cell+'px';cv.style.height=S.R*cell+'px';
  cx.setTransform(dpr,0,0,dpr,0,0);renderStatic()}

function hud(){$('#sl').textContent='Level '+fmt(lvl);$('#ss').textContent=S.steps+' steps';
  $('#stm').textContent=(S.t0?(S.won?S.t:(performance.now()-S.t0)/1000):0).toFixed(1)+' s'}

function move(k){
  if(S.won)return;const d=D[k],i=S.y*S.C+S.x;
  if(S.w[i]&d[2]){S.shake=6;beep(120,.04);return}
  S.x+=d[0];S.y+=d[1];S.steps++;if(!S.t0)S.t0=performance.now();
  S.vis.add(S.y*S.C+S.x);S.trail.push(S.y*S.C+S.x);spark();S.hint=null;beep(380+(S.steps%8)*25,.04);
  if(S.y*S.C+S.x===S.goal)win();hud()}

function win(){
  S.won=true;S.t=(performance.now()-S.t0)/1000;submitScore();
  const r=S.steps/Math.max(1,S.best),n=r<=1.15?3:r<=1.6?2:1;
  $('#ot').textContent=lvl>=MAX?'YOU WIN! Level 10,000 cleared':'Level '+fmt(lvl)+' cleared';
  $('#stars').textContent='★'.repeat(n)+'☆'.repeat(3-n);
  $('#om').textContent=S.steps+' steps (shortest '+S.best+') • '+S.t.toFixed(1)+' s';
  $('#bn').textContent=lvl>=MAX?'Play again from level 1':'Next level';
  for(let i=0;i<60;i++)parts.push({x:S.C*cell-cell/2,y:S.R*cell-cell/2,vx:(Math.random()-.5)*7,vy:(Math.random()-.5)*7,l:1,c:Math.random()<.5?'#b8f35a':'#ffc247'});
  beep(660,.1);setTimeout(()=>beep(880,.15),110);setTimeout(()=>$('#ov').classList.add('on'),450)}

function go(l){lvl=Math.min(MAX,Math.max(1,Math.floor(l)||1));parts=[];build(lvl)}
$('#bn').onclick=()=>go(lvl>=MAX?1:lvl+1);
$('#br').onclick=()=>go(lvl);
$('#bg').onclick=()=>{go(+$('#gi').value);$('#gi').blur()};
$('#gi').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')$('#bg').click()};
$('#bh').onclick=()=>{if(S.won||S.hints<1)return;S.hints--;$('#bh').textContent='Hint ('+S.hints+')';
  S.hint=path(S,S.y*S.C+S.x,S.goal).slice(0,14);S.hintT=performance.now()+3500};

addEventListener('keydown',e=>{
  if(e.key==='Enter'&&S.won){$('#bn').click();return}
  const k={ArrowUp:0,w:0,W:0,ArrowRight:1,d:1,D:1,ArrowDown:2,s:2,S:2,ArrowLeft:3,a:3,A:3}[e.key];
  if(k!==undefined){e.preventDefault();move(k)}});
document.querySelectorAll('#pad button').forEach(b=>{let iv;const k=+b.dataset.k,stop=()=>clearInterval(iv);
  b.onpointerdown=e=>{e.preventDefault();move(k);iv=setInterval(()=>move(k),120)};
  b.onpointerup=b.onpointerleave=b.onpointercancel=stop});
let tx,ty;
cv.addEventListener('pointerdown',e=>{tx=e.clientX;ty=e.clientY});
cv.addEventListener('pointermove',e=>{if(tx==null)return;const dx=e.clientX-tx,dy=e.clientY-ty;
  if(Math.max(Math.abs(dx),Math.abs(dy))>Math.max(18,cell*.7)){
    move(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0));tx=e.clientX;ty=e.clientY}});
addEventListener('pointerup',()=>tx=null);
addEventListener('resize',fit);

/* ---- Rendering ---- */
function renderStatic(){ // walls and floor are drawn once per level/resize, then reused every frame
  const{C,R,w,hue}=S,W=C*cell,H=R*cell,L=document.createElement('canvas');
  L.width=W*dpr;L.height=H*dpr;
  const g=L.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
  const bg=g.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.max(W,H)*.7);
  bg.addColorStop(0,'#112251');bg.addColorStop(1,'#060c20');g.fillStyle=bg;g.fillRect(0,0,W,H);
  g.fillStyle='rgba(255,255,255,.08)';
  for(let i=0;i<C*R;i++){g.beginPath();g.arc((i%C+.5)*cell,((i/C|0)+.5)*cell,Math.max(1,cell*.05),0,7);g.fill()}
  const seg=()=>{g.beginPath();
    for(let y=0;y<R;y++)for(let x=0;x<C;x++){const m=w[y*C+x],X=x*cell,Y=y*cell;
      if(m&1){g.moveTo(X,Y);g.lineTo(X+cell,Y)}
      if(m&8){g.moveTo(X,Y);g.lineTo(X,Y+cell)}
      if(y===R-1&&m&4){g.moveTo(X,Y+cell);g.lineTo(X+cell,Y+cell)}
      if(x===C-1&&m&2){g.moveTo(X+cell,Y);g.lineTo(X+cell,Y+cell)}}};
  const col='hsl('+hue+' 90% 62%)',lw=Math.max(2,cell*.12);
  g.lineCap='round';g.strokeStyle=col;g.shadowColor=col;
  seg();g.lineWidth=lw*2.4;g.globalAlpha=.22;g.shadowBlur=cell*.6*dpr;g.stroke();   // outer glow
  g.globalAlpha=1;seg();g.lineWidth=lw;g.shadowBlur=cell*.25*dpr;g.stroke();         // body
  g.shadowBlur=0;seg();g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=lw*.33;g.stroke(); // bright core
  S.layer=L}

function spark(){const c='hsl('+S.hue+' 95% 70%)';
  for(let i=0;i<4;i++)parts.push({x:(S.px+.5)*cell,y:(S.py+.5)*cell,vx:(Math.random()-.5)*2.2,vy:(Math.random()-.5)*2.2,l:.55,c,g:0,s:2.2})}

function draw(now){
  requestAnimationFrame(draw);if(!S||!S.layer)return;
  const{C,R}=S,W=C*cell,H=R*cell,hue=S.hue,P=i=>[(i%C+.5)*cell,((i/C|0)+.5)*cell];
  S.px+=(S.x-S.px)*.3;S.py+=(S.y-S.py)*.3;
  cx.clearRect(0,0,W,H);cx.save();
  if(S.shake>.3){cx.translate((Math.random()-.5)*S.shake,(Math.random()-.5)*S.shake);S.shake*=.85}
  cx.drawImage(S.layer,0,0,W,H);
  // trail
  if(S.trail.length>1){cx.lineCap=cx.lineJoin='round';cx.lineWidth=cell*.2;cx.strokeStyle='hsl('+(hue+170)+' 90% 65% / .32)';
    cx.beginPath();S.trail.slice(-500).forEach((i,n)=>{const[X,Y]=P(i);n?cx.lineTo(X,Y):cx.moveTo(X,Y)});cx.stroke()}
  // start ring
  {const[X,Y]=P(0);cx.strokeStyle='hsl('+(hue+170)+' 90% 70% / .6)';cx.lineWidth=2;cx.beginPath();cx.arc(X,Y,cell*.32,0,7);cx.stroke()}
  // hint path
  if(S.hint&&now<S.hintT){cx.strokeStyle='#ffc247';cx.lineWidth=Math.max(2,cell*.16);cx.lineCap='round';cx.setLineDash([cell*.28,cell*.28]);
    cx.beginPath();S.hint.forEach((i,n)=>{const[X,Y]=P(i);n?cx.lineTo(X,Y):cx.moveTo(X,Y)});cx.stroke();cx.setLineDash([])}
  // player: soft halo + glossy orb
  const pxx=(S.px+.5)*cell,pyy=(S.py+.5)*cell,pr=cell*(.28+.02*Math.sin(now/180));
  const halo=cx.createRadialGradient(pxx,pyy,0,pxx,pyy,cell*.95);halo.addColorStop(0,'rgba(90,200,255,.5)');halo.addColorStop(1,'rgba(90,200,255,0)');
  cx.fillStyle=halo;cx.fillRect(pxx-cell,pyy-cell,cell*2,cell*2);
  const g=cx.createRadialGradient(pxx-pr*.35,pyy-pr*.35,pr*.1,pxx,pyy,pr);g.addColorStop(0,'#fff');g.addColorStop(.5,'#7fd4ff');g.addColorStop(1,'#2f7bff');
  cx.fillStyle=g;cx.beginPath();cx.arc(pxx,pyy,pr,0,7);cx.fill();
  // fog of war
  if(S.fog){const r=S.fog*cell,f=cx.createRadialGradient(pxx,pyy,r*.5,pxx,pyy,r);
    f.addColorStop(0,'rgba(6,12,32,0)');f.addColorStop(1,'rgba(6,12,32,.985)');cx.fillStyle=f;cx.fillRect(0,0,W,H)}
  // goal portal (stays faintly visible through the fog)
  {const[gx,gy]=P(S.goal);
   for(let k=0;k<3;k++){const ph=(now/1100+k/3)%1;cx.strokeStyle='rgba(255,194,71,'+(.7*(1-ph))+')';cx.lineWidth=2;cx.beginPath();cx.arc(gx,gy,cell*(.18+ph*.42),0,7);cx.stroke()}
   cx.fillStyle='#ffc247';cx.shadowColor='#ffc247';cx.shadowBlur=cell*.5;
   cx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?cell*.13:cell*.3;cx.lineTo(gx+Math.cos(a)*rr,gy+Math.sin(a)*rr)}cx.fill();cx.shadowBlur=0}
  // particles
  parts=parts.filter(p=>p.l>0);
  parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=(p.g===undefined?.12:p.g);p.l-=.02;cx.globalAlpha=Math.max(0,Math.min(1,p.l));cx.fillStyle=p.c;cx.fillRect(p.x,p.y,p.s||4,p.s||4)});
  cx.globalAlpha=1;cx.restore();
  if(S.t0&&!S.won&&now-lastHud>100){lastHud=now;hud()}}

/* ---- Leaderboard (optional Node backend, falls back to local best) ---- */
const API=(window.MAZE_API_URL||'').replace(/\/$/,'');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function submitScore(){
  const best=Math.max(+localStorage.getItem('best')||0,lvl);localStorage.setItem('best',best);
  const name=localStorage.getItem('name');if(!name)return;
  try{await fetch(API+'/api/scores',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,level:best,time:S?S.t:0})})}catch(e){}
}
async function showLb(){
  const ul=$('#lbl');$('#pn').value=localStorage.getItem('name')||'';$('#lb').classList.add('on');ul.innerHTML='<li>Loading…</li>';$('#lbn').textContent='';
  try{
    const r=await fetch(API+'/api/scores');if(!r.ok)throw 0;const rows=await r.json();
    ul.innerHTML=rows.length?rows.map((x,i)=>`<li><span>${i+1}. ${esc(x.name)}</span><b>Lv ${fmt(x.level)}</b></li>`).join(''):'<li>No scores yet. Be the first!</li>';
  }catch(e){
    ul.innerHTML='<li><span>You (this device)</span><b>Lv '+fmt(+localStorage.getItem('best')||1)+'</b></li>';
    $('#lbn').textContent='Backend offline: showing your local best only. Run the Node server for a shared leaderboard.';
  }
}
$('#bl').onclick=showLb;
$('#lbc').onclick=()=>$('#lb').classList.remove('on');
$('#pn').onkeydown=e=>e.stopPropagation();
$('#pn').onchange=e=>{localStorage.setItem('name',e.target.value.trim().slice(0,20));submitScore()};

build(lvl);requestAnimationFrame(draw);
