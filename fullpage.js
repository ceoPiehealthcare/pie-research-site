{
const root=document.documentElement,head=document.querySelector('header');
const slides=[...document.querySelectorAll('.fly>li')],pages=[...slides,...document.querySelectorAll('main>section:not(.dive)')];
const mq=matchMedia('(hover:hover) and (pointer:fine) and (min-height:560px) and (prefers-reduced-motion:no-preference)');
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const max=()=>root.scrollHeight-innerHeight;
let hh=head.offsetHeight;
const fit=()=>{hh=head.offsetHeight;root.style.setProperty('--hh',hh+'px');root.style.setProperty('--n',pages.length)};fit();
// 각 화면의 시작 위치와, 화면보다 길 때 끝까지 읽은 위치(아래 여백만 넘치면 길지 않은 것으로 본다). 첫 3D 장면 뒤의 섹션은 고정 메뉴 아래에 맞춘다.
const box=i=>{const r=pages[i].getBoundingClientRect(),start=Math.round(r.top+scrollY-(i<slides.length?0:hh)),end=Math.round(r.bottom+scrollY-innerHeight),tall=end>start+64;return{start,end:tall?end:start,tall}};
const current=y=>{let i=0;pages.forEach((_,n)=>{if(box(n).start<=y+2)i=n});return i};
const jump=y=>scrollTo({top:y,behavior:'instant'});
let raf=0,moving=false,lastT=0,lastD=0,wait=false;

const title=p=>{const h=p.querySelector('h1,h2').cloneNode(true);const c=h.querySelector('#cnt');if(c)c.textContent='41';h.querySelectorAll('br').forEach(b=>b.replaceWith(' '));return h.textContent.replace(/\s+/g,' ').trim()};
const nav=document.createElement('nav');nav.className='dots';nav.setAttribute('aria-label','화면 이동');
const dots=pages.map((p,i)=>{const b=document.createElement('button');b.type='button';b.title=title(p);b.setAttribute('aria-label',b.title);
  b.onclick=()=>mq.matches?move(box(i).start):scrollTo({top:box(i).start,behavior:calm.matches?'instant':'smooth'});nav.append(b);return b});
document.body.append(nav);
const mark=()=>{const i=current(scrollY+innerHeight/2);dots.forEach((d,n)=>n===i?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current'))};

function move(to){
  to=Math.max(0,Math.min(max(),Math.round(to)));
  const from=scrollY,gap=to-from;if(Math.abs(gap)<2)return false;
  cancelAnimationFrame(raf);moving=true;
  const ms=Math.min(1500,900+Math.max(0,Math.abs(gap)/innerHeight-1)*120);let t0=0;
  const step=t=>{t0||=t;const k=Math.min(1,(t-t0)/ms),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
    jump(from+gap*e);if(k<1)raf=requestAnimationFrame(step);else moving=false};
  raf=requestAnimationFrame(step);return true}

// 이동할 위치. 화면보다 긴 섹션 안에서는 null을 돌려주어 일반 스크롤에 맡긴다.
function target(dir,reach){
  const y=scrollY,i=current(y),b=box(i);
  if(dir>0){
    if(b.tall&&y<b.end-2)return b.end-y>reach?null:b.end;
    return pages[i+1]?box(i+1).start:max()}
  if(y>b.start+2){
    if(b.tall&&y>b.end+2)return b.end;
    return b.tall&&y-b.start>reach?null:b.start}
  return i?box(i-1).end:0}

addEventListener('wheel',e=>{
  if(!mq.matches||e.ctrlKey||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;
  const ta=e.target.closest?.('textarea,select');if(ta&&ta.scrollHeight>ta.clientHeight+2)return;
  const now=performance.now(),d=Math.abs(e.deltaY)*(e.deltaMode===1?32:e.deltaMode===2?innerHeight:1);
  const fresh=now-lastT>90||d>lastD*1.6+8;lastT=now;lastD=d;
  if(moving){e.preventDefault();wait=true;return}
  if(wait&&!fresh){e.preventDefault();return} // 트랙패드 관성 무시
  wait=false;
  const to=target(Math.sign(e.deltaY),d);
  if(to===null)return;
  e.preventDefault();if(move(to))wait=true;
},{passive:false});

addEventListener('keydown',e=>{
  if(!mq.matches||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input,select,textarea'))return; // 입력·조절 중에는 넘기지 않음
  const dir={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1}[e.key]||(e.key===' '&&!e.target.closest?.('a,button,summary')?(e.shiftKey?-1:1):0);
  const end=e.key==='Home'?0:e.key==='End'?max():null;
  if(!dir&&end===null)return;
  if(moving){e.preventDefault();return}
  const to=end??target(dir,e.key.startsWith('Arrow')?60:innerHeight*.85);
  if(to===null)return;
  e.preventDefault();move(to)});

const stop=()=>{if(moving){cancelAnimationFrame(raf);moving=false}};
addEventListener('pointerdown',e=>{if(!e.target.closest?.('.dots'))stop()});
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  if(!mq.matches)return;const id=a.getAttribute('href'),i=pages.findIndex(p=>'#'+p.id===id);
  if(i<0&&id!=='#top')return;e.preventDefault();history.replaceState(null,'',id);move(i<0?0:box(i).start)}));
let w=innerWidth,h=innerHeight,keep=0;
addEventListener('scroll',()=>{mark();if(innerWidth===w&&innerHeight===h)keep=current(scrollY)},{passive:true});
addEventListener('resize',()=>{fit();if(mq.matches&&(innerWidth!==w||innerHeight!==h)){stop();const b=box(keep);if(!b.tall)jump(b.start)}w=innerWidth;h=innerHeight;mark()});
const mode=()=>root.classList.toggle('paged',mq.matches);mq.addEventListener('change',mode);mode();mark();
}
