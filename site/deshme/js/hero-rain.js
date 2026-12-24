/* fruit-rain hero: it plays by itself; paused, the scroll moves through the perfumes. The fruit is live physics.
   home.js calls deshmeHero(slides, products, fmt) once. A slide gets its price and link from the product in Admin with the same name. */

/* also used by the product page and the shop filters */
/* ingredient pictures: /deshme/img/notes/<name><n>.webp, with the pixel size of each */
window.deshmeNotes={anise:[[300,265],[300,254]],apple:[[300,279],[300,288],[300,294]],blood:[[292,300],[300,291],[300,299]],cinnamon:[[300,181],[300,167]],flower:[[294,300],[299,300]],leaf:[[274,300],[300,260]],lemon:[[295,300],[300,255],[300,288]],lime:[[283,300],[299,300],[300,274]],pod:[[300,251],[300,214]],wood:[[300,200],[300,146]]};

window.deshmeHero=function(slides,products,fmt){
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=t=>(t=cl(t),t*t*(3-2*t)),out=t=>1-Math.pow(1-cl(t),3),rg=(x,a,b)=>cl((x-a)/(b-a));

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);

/* ---- colour and fruit per theme, bg: middle, edge ---- */
const THEME={
 ruby:{bg:['#6d0f1a','#26040a'],i:['apple','blood','cinnamon','anise','flower']},
 azure:{bg:['#17509c','#061c42'],i:['lemon','lime','leaf','wood']},
 emerald:{bg:['#0f6040','#04231a'],i:['lime','leaf','anise','wood']},
 golden:{bg:['#ffeec6','#f7d58e'],lt:1,i:['blood','cinnamon','flower','pod']},
 violet:{bg:['#4d2085','#1a0838'],i:['apple','flower','wood','pod']}};
const P=slides.map(s=>({...(THEME[s.rain]||THEME.ruby),a:s.titleLine1||'',b:[s.titleLine2Italic,s.titleLine2Plain].filter(Boolean).join(' '),d:s.desc||'',img:s.image,cta:s.ctaPrimary||'Discover the scent',p:products.find(p=>p.id===s.productId)}));
const N=P.length,WORD=['','One','Two','Three','Four','Five','Six','Seven','Eight'][N]||String(N);
const TXT=window.DESHME_SITE?.text||{},END={a:TXT.endA||`${WORD} scent${N>1?'s':''}.`,b:TXT.endB||'One bottle.',bg:['#fffaf0','#f8e4c8'],lt:1};
const NAME={apple:'Red apple',blood:'Blood orange',cinnamon:'Cinnamon',anise:'Star anise',flower:'Vanilla orchid',leaf:'Green leaf',lemon:'Lemon',lime:'Lime',wood:'Sandalwood',pod:'Vanilla bean'};

const PIC=window.deshmeNotes,src=(k,v)=>`/deshme/img/notes/${k}${v}.webp`,nth={};
/* longest side of each, in fruit units, so an apple stays bigger than a star anise */
const SIZE={apple:.92,blood:.84,lemon:.84,lime:.72,anise:.72,cinnamon:1.12,leaf:1.02,flower:.98,wood:.86,pod:1.18};
/* fetch the first perfume's pictures now and the rest once the page has loaded */
const fetched={},warm=ks=>ks.forEach(k=>fetched[k]??=PIC[k].map((_,v)=>{const m=new Image();m.src=src(k,v);return m}));
if(N)warm(P[0].i);const rest=()=>warm(Object.keys(PIC));document.readyState==='complete'?rest():addEventListener('load',rest);

/* ---- build ---- */
const stage=$('#stage'),scene=$('#scene'),RATIO=861/348;
const add=(c,h,to=scene)=>{const e=document.createElement('div');e.className=c;e.innerHTML=h;to.append(e);return e};
const B=P.map(p=>({e:add('b',`<img src="${esc(p.img)}" alt="${esc(p.a+' '+p.b)} bottle">`)}));
const letters=s=>[...s].map(c=>`<b>${c===' '?'&nbsp;':esc(c)}</b>`).join('');
const X=[...P,END].map((p,i)=>{const h=i?'h2':'h1',e=add('t',`<${h} aria-label="${esc(p.a+' '+p.b)}"><span>${letters(p.a)}</span><span>${letters(p.b)}</span></${h}>`+(i<N?`<p>${esc(p.d)}</p><div class="buy">`+(p.p?`<a href="${esc(p.p.url)}">${esc(p.cta)}</a><div><strong>${fmt(p.p.price)}</strong><small>${esc(p.p.variant)}</small></div>`:`<a href="/collections/all">Explore the collection</a>`)+`</div>`:`<p>${esc(TXT.endC||'Pick the one that feels like you.')}</p><div class="buy"><a href="/collections/all">Shop the collection</a></div>`),stage);return{e,b:[...e.querySelectorAll('b')],r:[...e.children].slice(1)}});
$('#prog').innerHTML=P.map((p,i)=>`<button data-s="${i}" aria-label="${esc(p.a+' '+p.b)}"><i><u></u></i></button>`).join('');
const U=[...document.querySelectorAll('#prog u')];

let G={};
const size=()=>{const W=stage.clientWidth,H=stage.clientHeight,wide=W>=900,top=wide?64:Math.max(H*.39,286);
 G={W,H,wide,top,x0:wide?W*.4:0,x1:W,cx:wide?W*.7:W/2,floor:H-(wide?H*.12:92)};const h=G.floor-G.top;
 G.bh=Math.min(h*.8,(G.x1-G.x0)*.95);G.w=G.bh/RATIO;G.u=wide?Math.min(96,h*.17):Math.min(56,h*.17);
 $('#floor').style.height=H-G.floor+G.bh*.05+'px';B.forEach(b=>b.e.style.width=G.w+'px')};

/* ---- fruit: real physics, so a tap or a drag moves it at any moment. Each keeps one fixed tilt (r) and never spins ---- */
let L=[],owner=-1,made=0,wait=0,drag=null,boxes=[];
const MIX=['apple','lemon','leaf','blood','flower','lime','cinnamon','anise','wood','pod','lemon','apple','flower','lime'];
const COUNT=()=>G.wide?14:11,kind=(i,j)=>i<N?P[i].i[j%P[i].i.length]:MIX[j%MIX.length];
function spawn(i,j){const k=kind(i,j),v=(nth[k]=(nth[k]??-1)+1)%PIC[k].length,z=G.u*SIZE[k]*(1+((j*5)%7-3)*.02)/300,w=PIC[k][v][0]*z,hh=PIC[k][v][1]*z,
  sh=add('sh',''),e=add('i',`<img src="${src(k,v)}" alt="" draggable="false">`),n=add('n',NAME[k]),R=Math.min(w,hh)*.40+Math.max(w,hh)*.08,m=G.u*.7;
 e.style.width=w+'px';e.style.height=hh+'px';sh.style.width=w*.95+'px';sh.style.height=w*.2+'px';
 const o={e,n,sh,k,R,w,hh,x:mix(G.x0+m,G.x1-m,(j*.381+.07)%1),y:-G.u*(.7+Math.random()*.6),vx:(Math.random()-.5)*120,vy:200,r:j*37%19-9,dead:0,say:0};
 if(calm){const side=j%2?1:-1,g=G.bh*.86/RATIO/2+R;o.x=cl(G.cx+side*(g+(j>>1)*R*1.5),G.x0+R,G.x1-R);o.y=G.floor-R}
 o.nw=n.offsetWidth;L.push(o)}
const release=()=>{L.forEach(o=>{if(!o.dead){o.dead=.001;o.vy=-120-Math.random()*200;o.vx+=(o.x-G.cx)*.6}})};
function poke(x,y,r,f){let hit=null,best=1e9;L.forEach(o=>{if(o.dead)return;const dx=o.x-x,dy=o.y-y,d=Math.hypot(dx,dy)||1;if(d<o.R+r){const q=1-d/(o.R+r)*.6;o.vx+=dx/d*f*q;o.vy+=dy/d*f*q*.6-f*.75*q}if(d<o.R+12&&d<best){best=d;hit=o}});if(hit)hit.say=1.8;return hit}
function physics(dt,shake){const h=dt/3;const F=owner===N?G.H-46:G.floor;L.forEach(o=>{if(!o.dead)o.vy-=shake*(o.y>G.floor-G.bh?1:0)*(.6+.4*Math.sin(o.r))});
 for(let s=0;s<3;s++){L.forEach(o=>{o.vy+=1500*h;o.x+=o.vx*h;o.y+=o.vy*h;if(o.dead)return;
   if(o.y>F-o.R){o.y=F-o.R;if(o.vy>0)o.vy*=-.42;o.vx*=.985}
   if(o.x<G.x0+o.R){o.x=G.x0+o.R;o.vx=Math.abs(o.vx)*.6}if(o.x>G.x1-o.R){o.x=G.x1-o.R;o.vx=-Math.abs(o.vx)*.6}
   boxes.forEach(b=>{if(o.y<=b.top||o.y>b.y+o.R)return;const d=o.x-b.x,m=b.hw+o.R;if(Math.abs(d)<m){const sd=d<0?-1:1;if(o.y<b.top+o.R+20){o.vy=-Math.abs(o.vy)*.4;o.y=b.top-1;o.vx+=sd*130}else{o.x=b.x+sd*m;o.vx=sd*Math.abs(o.vx)*.5+sd*8}}});
   if(drag){const dx=o.x-drag.x,dy=o.y-drag.y,d=Math.hypot(dx,dy)||1;if(d<o.R+46){o.vx+=dx/d*260;o.vy+=dy/d*260-60}}
   o.vx=cl(o.vx,-1400,1400);o.vy=cl(o.vy,-1300,1800)});
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],c=L[j];if(a.dead||c.dead)continue;const dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy)||1,m=a.R+c.R;if(d<m){const nx=dx/d,ny=dy/d,p=(m-d)/2;a.x-=nx*p;a.y-=ny*p;c.x+=nx*p;c.y+=ny*p;const v=(c.vx-a.vx)*nx+(c.vy-a.vy)*ny;if(v<0){a.vx+=v*nx*.7;a.vy+=v*ny*.7;c.vx-=v*nx*.7;c.vy-=v*ny*.7}}}}}

/* ---- the scroll story. x counts perfumes: 2.5 is the middle of the third one.
   0-.3 fruit rains as you scroll, .3-.7 rest, .7 the floor lets go, .7-.88 the bottle sinks, .8-1 the next one drops and bounces ---- */
const FROM=.4,TO=N+.4;
const bounce=t=>{const n=7.5625,d=2.75;return t<1/d?n*t*t:t<2/d?n*(t-=1.5/d)*t+.75:t<2.5/d?n*(t-=2.25/d)*t+.9375:n*(t-=2.625/d)*t+.984375};
const grad=p=>`radial-gradient(circle at ${G.cx/G.W*100}% 60%,${p.bg[0]},${p.bg[1]} 85%)`;
function draw(x,dt,shake){
 const now=Math.min(N,Math.floor(x)),q=x-now,k=ss(rg(q,.72,.99)),all=[...P,END,P[0]];      // past the last screen only autoplay goes on, back to the first perfume
 $('#bgA').style.background=grad(all[now]);const bb=$('#bgB').style;bb.visibility=k>0?'':'hidden';if(k>0){bb.background=grad(all[now+1]);bb.clipPath=`polygon(0 ${100-k*135}%,50% ${112-k*145}%,100% ${120-k*135}%,100% 100%,0 100%)`}
 stage.classList.toggle('lt',!!all[k>.5?now+1:now].lt);
 // bottles
 const even=Math.min((G.x1-G.x0)*.925/N,G.w*.8),ES=Math.min(.72,even/G.w*1.02);boxes=[];
 B.forEach((b,i)=>{const t=x-i;let y,s=1,r=0,px=G.cx,on=true;
  const end=i===N-1;if(x>=N-.22&&!(end&&x<N-.1)){const u=rg(x,N-.2+i*.03+(end?.02:0),N+i*.03);px=G.cx+(i-(N-1)/2)*even;s=ES;y=mix(-20,G.floor,bounce(u));r=(1-u)*(i%2?12:-12);
   const go=rg(x-N,.6+i*.02,.78+i*.02),v=rg(x-N,.8,1);if(go>0){y=G.floor+go*go*G.bh*1.5;on=go<1}if(!i&&v>0){on=true;px=G.cx;s=1;y=mix(-20,G.floor,bounce(v));r=(1-v)*-12}}
  else if(t>=-.22&&t<.92){const go=rg(t,.7,.88),u=rg(t,-.2,0);y=t<0?mix(-20,G.floor,bounce(u)):G.floor+go*go*G.bh*1.5;r=t<0?(1-u)*-12:go*18;if(t>-.02&&t<.72)boxes.push({x:px,y,hw:G.w/2,top:G.floor-G.bh})}
  else on=false;
  b.e.style.visibility=on?'':'hidden';if(on)b.e.style.transform=`translate(${px-G.w/2}px,${y-G.bh}px) rotate(${r}deg) scale(${s})`});
 // fruit: how much has fallen follows the scroll
 const own=q>=.7?-1:now;if(own!==owner){release();owner=own;made=0;wait=0}
 if(owner>=0){const want=Math.ceil(rg(q,.01,.32)*COUNT());wait-=dt;while(made<Math.min(COUNT(),want)&&(wait<=0||calm)){spawn(owner,made++);wait=.1}}
 if(!calm)physics(dt,shake);
 L=L.filter(o=>{if(o.dead&&(o.y>G.H+G.u||calm)){o.e.remove();o.sh.remove();o.n.remove();return false}
  const op=G.wide?1:cl((o.y-G.top+20)/50);o.e.style.opacity=op;o.e.style.transform=`translate(${o.x-o.w/2}px,${o.y-o.hh/2}px) rotate(${o.r}deg)`;
  // its shadow on the floor: darker and tighter the closer it is
  const F=owner===N?G.H-46:G.floor,up=Math.max(0,F-o.R-o.y);o.sh.style.opacity=o.dead?0:op*cl(1-up/(G.u*1.1))*.75;o.sh.style.transform=`translate(${o.x-o.w*.475}px,${F-o.w*.1+Math.max(0,o.hh/2-o.R)*.6}px) scale(${1+cl(up/(G.u*2))*.5})`;
  o.say=o.dead?0:Math.max(0,o.say-dt);o.n.style.opacity=cl(o.say*3);if(o.say)o.n.style.transform=`translate(${cl(o.x-o.nw/2,8,G.W-o.nw-8)}px,${Math.max(G.top-14,o.y-G.u*.5-32)}px)`;return true});
 // words
 X.forEach((o,i)=>{const t=x-i,inn=rg(t,.0,.16),gone=rg(t,.66,.76),on=inn>0&&gone<1;o.e.style.visibility=on?'':'hidden';if(!on)return;
  o.e.style.opacity=1-gone;o.e.style.transform=`translateY(${-gone*16}px)`;
  o.b.forEach((c,j)=>{const u=out(rg(inn,j/o.b.length*.45,j/o.b.length*.45+.5));c.style.transform=u<1?`translateY(${(1-u)*115}%) rotate(${(1-u)*8}deg)`:''});
  o.r.forEach((c,j)=>{const u=ss(rg(inn,.4+j*.15,.8+j*.15));c.style.opacity=u;c.style.transform=`translateY(${(1-u)*18}px)`})});
 U.forEach((u,i)=>u.style.transform=`scaleX(${cl(i||play?x-i:(x-FROM)/(1-FROM))})`);
 document.querySelectorAll('#prog [data-s]').forEach((b,i)=>b.setAttribute('aria-current',i===now));
 $('#hint').style.opacity=1-rg(x,FROM+.03,FROM+.12)}

/* ---- scroll, tap, drag, swipe, play ---- */
const hero=$('#hero'),run=()=>hero.offsetHeight-stage.clientHeight;let x=null,play=!calm&&N>1,last=0;
const at=v=>hero.offsetTop+(v-FROM)/(TO-FROM)*run(),jump=i=>{if(play){i=(i+N+1)%(N+1);x=i?i-.2:N+.8}else scrollTo({top:at(cl(i,0,N)+(i>=N?.35:.48)),behavior:calm?'instant':'smooth'})};
/* autoplay on: the hero is one screen and changes by itself, the page scrolls past it. Autoplay off: the hero is tall and the scroll moves through the perfumes */
const mode=()=>{hero.style.height=play?'100svh':100+88*N+'vh';$('#hint').firstChild.data=play?'Tap the fruit':'Scroll, or tap the fruit';$('#hint svg').style.display=play?'none':''};mode();
const toggle=()=>{play=!play;if(!play)x=Math.min(x,TO);mode();icon();scrollTo({top:play?hero.offsetTop:at(Math.max(x,FROM)),behavior:'instant'})};
const icon=()=>{$('#play').innerHTML=`<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">${play?'<path d="M4 2h3.500v14H4zM10.500 2H14v14h-3.500z"/>':'<path d="M4 2l12 7-12 7z"/>'}</svg>`;$('#play').setAttribute('aria-label',play?'Pause':'Play')};
$('#prog').insertAdjacentHTML('beforeend','<button id="play"></button>');icon();
document.addEventListener('click',e=>{const b=e.target.closest('#prog [data-s],#play');if(!b)return;if(b.id==='play')toggle();else jump(+b.dataset.s)});
addEventListener('keydown',e=>{if(scrollY<hero.offsetTop+hero.offsetHeight-innerHeight&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&(e.key==='ArrowRight'||e.key==='ArrowLeft'))jump(Math.floor(x+.2)+(e.key==='ArrowRight'?1:-1))});
let sx=null,sy=0;const pt=e=>{const r=stage.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
stage.addEventListener('pointerdown',e=>{if(e.target.closest('button,a'))return;const p=pt(e);if(p.y>G.top-20&&p.x>G.x0-20){poke(p.x,p.y,70,620);drag=p}else{sx=p.x;sy=p.y}});
addEventListener('pointermove',e=>{if(drag)drag=pt(e)});
addEventListener('pointerup',e=>{if(sx!=null){const p=pt(e),d=p.x-sx;if(Math.abs(d)>45&&Math.abs(d)>Math.abs(p.y-sy))jump(Math.floor(x+.2)+(d<0?1:-1))}sx=drag=null});addEventListener('pointercancel',()=>{sx=drag=null});
addEventListener('resize',()=>{const u=G.u;size();if(Math.abs(u-G.u)>1){L.forEach(o=>{o.e.remove();o.sh.remove();o.n.remove()});L=[];owner=-1}});size();document.fonts?.ready.then(size);
requestAnimationFrame(function frame(ms){const dt=Math.min(.034,(ms-last)/1000||.016);last=ms;
 if(!hero.offsetHeight){document.body.classList.remove('in-zoom','on-dark-hero');requestAnimationFrame(frame);return}
 if(G.W!==stage.clientWidth)size();
 const y=scrollY-hero.offsetTop,H1=y<hero.offsetHeight-40,dk=false/* the wall is ivory on every slide, so the header stays dark on light */;document.body.classList.toggle('in-zoom',H1);document.body.classList.toggle('on-dark-hero',dk);if(H1)document.getElementById('siteHeader')?.classList.toggle('over-dark',dk);if(y<hero.offsetHeight&&play){const q=(x??=0)%1;if(!drag)x+=dt*(q>.3&&q<.65?.11:.27);if(x>=N+1)x-=N+1;draw(x,dt,0)}else if(y<hero.offsetHeight){const goal=mix(FROM,TO,cl(y/run())),old=x;x=calm||x==null?goal:x+(goal-x)*.12;draw(x,dt,cl(Math.abs(x-(old??x))*5200,0,110))}requestAnimationFrame(frame)});
};
