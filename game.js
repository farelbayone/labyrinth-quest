'use strict';
const $=s=>document.querySelector(s),cv=$('#c'),cx=cv.getContext('2d'),MAX=10000;
const D=[[0,-1,1,4],[1,0,2,8],[0,1,4,1],[-1,0,8,2]]; // dx,dy,wallbit,oppositebit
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
  if(st.clientWidth<st.clientHeight*.8)[C,R]=[R,C];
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
  S={C,R,w,x:0,y:0,px:0,py:0,steps:0,t0:0,t:0,won:false,vis:new Set([0]),hint:null,hintT:0,hints:3,goal:C*R-1,fog:fogR(l)};
  S.best=path(S,0,S.goal).length-1;
  $('#ov').classList.remove('on');$('#bh').textContent='Hint (3)';
  localStorage.setItem('lvl',l);fit();hud()}

function fit(){
  if(!S)return;const st=$('#stage'),dpr=devicePixelRatio||1;
  cell=Math.max(8,Math.floor(Math.min((st.clientWidth-40)/S.C,(st.clientHeight-40)/S.R)));
  cv.width=S.C*cell*dpr;cv.height=S.R*cell*dpr;cv.style.width=S.C*cell+'px';cv.style.height=S.R*cell+'px';
  cx.setTransform(dpr,0,0,dpr,0,0)}

function hud(){$('#sl').textContent='Level '+fmt(lvl);$('#ss').textContent=S.steps+' steps';
  $('#stm').textContent=(S.t0?(S.won?S.t:(performance.now()-S.t0)/1000):0).toFixed(1)+' s'}

function move(k){
  if(S.won)return;const d=D[k],i=S.y*S.C+S.x;
  if(S.w[i]&d[2]){beep(120,.04);return}
  S.x+=d[0];S.y+=d[1];S.steps++;if(!S.t0)S.t0=performance.now();
  S.vis.add(S.y*S.C+S.x);S.hint=null;beep(380+(S.steps%8)*25,.04);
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

function draw(now){
  requestAnimationFrame(draw);if(!S)return;
  const{C,R,w}=S,W=C*cell,H=R*cell;
  S.px+=(S.x-S.px)*.35;S.py+=(S.y-S.py)*.35;
  cx.clearRect(0,0,W,H);
  // visited trail
  cx.fillStyle='rgba(143,208,255,.16)';
  S.vis.forEach(i=>cx.fillRect((i%C)*cell+2,(i/C|0)*cell+2,cell-4,cell-4));
  // start
  cx.fillStyle='rgba(143,208,255,.55)';cx.fillRect(3,3,cell-6,cell-6);
  // hint path
  if(S.hint&&now<S.hintT){cx.strokeStyle='#ffc247';cx.lineWidth=Math.max(2,cell*.18);cx.lineCap='round';cx.lineJoin='round';cx.setLineDash([cell*.3,cell*.3]);
    cx.beginPath();S.hint.forEach((i,n)=>{const X=(i%C+.5)*cell,Y=((i/C|0)+.5)*cell;n?cx.lineTo(X,Y):cx.moveTo(X,Y)});cx.stroke();cx.setLineDash([])}
  // walls
  cx.strokeStyle='#b8f35a';cx.lineWidth=Math.max(2,cell*.13);cx.lineCap='round';cx.shadowColor='#b8f35a';cx.shadowBlur=cell*.35;
  cx.beginPath();
  for(let y=0;y<R;y++)for(let x=0;x<C;x++){const m=w[y*C+x],X=x*cell,Y=y*cell;
    if(m&1){cx.moveTo(X,Y);cx.lineTo(X+cell,Y)}
    if(m&8){cx.moveTo(X,Y);cx.lineTo(X,Y+cell)}
    if(y===R-1&&m&4){cx.moveTo(X,Y+cell);cx.lineTo(X+cell,Y+cell)}
    if(x===C-1&&m&2){cx.moveTo(X+cell,Y);cx.lineTo(X+cell,Y+cell)}}
  cx.stroke();cx.shadowBlur=0;
  // player
  const pxx=(S.px+.5)*cell,pyy=(S.py+.5)*cell,pr=cell*.3;
  const g=cx.createRadialGradient(pxx-pr*.3,pyy-pr*.3,pr*.1,pxx,pyy,pr);g.addColorStop(0,'#fff');g.addColorStop(1,'#2f9bff');
  cx.shadowColor='#4cc9ff';cx.shadowBlur=cell*.6;cx.fillStyle=g;cx.beginPath();cx.arc(pxx,pyy,pr,0,7);cx.fill();cx.shadowBlur=0;
  // fog of war
  if(S.fog){const r=S.fog*cell,f=cx.createRadialGradient(pxx,pyy,r*.55,pxx,pyy,r);
    f.addColorStop(0,'rgba(10,21,48,0)');f.addColorStop(1,'rgba(10,21,48,.985)');cx.fillStyle=f;cx.fillRect(0,0,W,H)}
  // goal (faintly visible through the fog)
  const gx=(C-.5)*cell,gy=(R-.5)*cell,pl=.5+.5*Math.sin(now/260);
  cx.fillStyle='rgba(255,194,71,'+(.55+.45*pl)+')';cx.shadowColor='#ffc247';cx.shadowBlur=cell*(.3+.5*pl);
  cx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?cell*.15:cell*.33;cx.lineTo(gx+Math.cos(a)*rr,gy+Math.sin(a)*rr)}cx.fill();cx.shadowBlur=0;
  // particles
  parts=parts.filter(p=>p.l>0);parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.12;p.l-=.015;cx.globalAlpha=Math.max(0,p.l);cx.fillStyle=p.c;cx.fillRect(p.x,p.y,4,4)});cx.globalAlpha=1;
  if(S.t0&&!S.won&&(now|0)%5===0)hud()}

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
