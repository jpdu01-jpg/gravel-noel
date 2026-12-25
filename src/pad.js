/* ----- manette (API Gamepad) ----- */
const pad={x:0,z:0,j:0,id:-1,was:[],dir:'',rep:0,c:null,a:null},cal={on:0};
const med=l=>[...l].sort((a,b)=>a-b)[l.length>>1];
/* valeur d'un axe entre -1 et 1, une fois le centre et la course corrigés */
function axis(g,i){const c=pad.c,v=(g.axes[i]||0)-(c?c.c[i]:0);return cl(v/(c?v>0?c.hi[i]:c.lo[i]:1),-1,1)}
/* centrage automatique : si la manette reste immobile une demi-seconde, sa position devient le repos */
function centre(g,dt){const a=pad.a;a.t+=dt;a.l.push([0,1,2,3].map(i=>g.axes[i]||0));if(a.t<.5)return false;const R=[0,1,2,3].map(i=>{const l=a.l.map(v=>v[i]);return[med(l),Math.max(...l)-Math.min(...l)]});a.n++;a.t=0;a.l=[];if(R.every(([m,d])=>Math.abs(m)<.6&&d<.06)){const c=R.map(r=>r[0]);pad.c={c,hi:c.map(v=>Math.min(.75,(1-v)*.92)),lo:c.map(v=>Math.min(.75,(1+v)*.92)),dz:.2};return true}return a.n>3}
function calGo(){cal.on=1;cal.t=0;cal.l=[];cal.k='';$('cO').textContent='Annuler';$('cR').hidden=true;$('cT').textContent='Lâche les deux sticks et ne touche à rien.'}
function calOpen(from){cal.from=from;show('cal');calGo()}
function calEnd(ok){cal.on=0;show(cal.from)}
function dots(f){for(const s of[0,1])$('c'+s).style.transform='translate('+f(s*2)*40+'px,'+f(s*2+1)*40+'px)'}
function calPoll(g,dt){const v=[0,1,2,3].map(i=>g.axes[i]||0);cal.t+=dt;
 if(cal.on==1){dots(i=>cl(v[i],-1,1));if(cal.t>.8)cal.l.push(v);if(cal.t>2.2){const R=[0,1,2,3].map(i=>cal.l.map(x=>x[i])),c=R.map(med),n=Math.max(...R.map(l=>Math.max(...l)-Math.min(...l)));if(n>.35){cal.t=0;cal.l=[];$('cT').textContent='Un stick a bougé. Lâche tout, on recommence.';return}
   cal.c={c,hi:c.map(()=>0),lo:c.map(()=>0),dz:cl(.12+n*1.5,.15,.45)};cal.on=2;cal.t=0;$('cT').textContent='Maintenant, fais tourner les deux sticks à fond, plusieurs tours.'}}
 else if(cal.on==2){dots(i=>cl(v[i],-1,1));v.forEach((x,i)=>{const d=x-cal.c.c[i];cal.c.hi[i]=Math.max(cal.c.hi[i],d);cal.c.lo[i]=Math.max(cal.c.lo[i],-d)});if(cal.t>6){const k=cal.c;for(const a of[k.hi,k.lo])a.forEach((x,i)=>a[i]=x>.3?x*.95:.9);pad.c=k;(save.cal=save.cal||{})[g.id]=k;store();cal.on=3;$('cT').textContent='C’est réglé. Sticks lâchés, les deux points doivent rester au centre.';$('cO').textContent='Terminer';$('cR').hidden=false;$('cO').focus()}}}
$('cM').onclick=()=>calOpen('menu');$('cP').onclick=()=>calOpen('pause');$('cO').onclick=calEnd;$('cR').onclick=calGo;
function padMove(d){const id=['menu','pause','end','rank','cal','name'].find(i=>!$(i).hidden);if(!id)return;const l=[...$(id).querySelectorAll('button:not(:disabled),input')].filter(b=>b.offsetParent),a=document.activeElement;if(!l.includes(a)){const m=$(id).querySelector('button.main')||l[0];if(m)m.focus();return}
 const r=a.getBoundingClientRect(),cy=r.top+r.height/2;let best=null,s=1e9;for(const b of l){if(b==a)continue;const q=b.getBoundingClientRect(),dy=q.top+q.height/2-cy,dx=q.left-r.left;let v;if(d=='u'||d=='d'){const k=d=='d'?dy:-dy;if(k<8)continue;v=k*3+Math.abs(dx)}else{const k=d=='r'?dx:-dx;if(k<8||Math.abs(dy)>r.height*.7)continue;v=k}if(v<s){s=v;best=b}}if(best){best.focus();best.scrollIntoView({block:'nearest'})}}
function padOK(){const a=document.activeElement;if(a&&a.tagName=='INPUT'){if(a.value.trim())a.form.requestSubmit();return}if(!a||a.tagName!='BUTTON'||!a.offsetParent)return padMove('d');const m=mode;a.click();if(m!='play'&&mode=='play')setTimeout(()=>{if(mode=='play'&&!muted&&Snd.state()!='running')say('Clique une fois avec la souris pour avoir le son')},900)}
/* position corrigée d'un axe, zone morte comprise, pour l'écran de calibration */
function dz2(g,i){const j=i^1,a=axis(g,i),n=Math.hypot(a,axis(g,j));return n<pad.c.dz?0:a}
function padPoll(dt){pad.x=pad.z=pad.j=0;if(!navigator.getGamepads||!document.hasFocus())return;let l;try{l=[...navigator.getGamepads()].filter(g=>g&&g.connected&&g.axes.length>1&&g.buttons.length>3)}catch(_){return}
 const hit=l.find(g=>g.buttons.some(b=>b.pressed));let g=l.find(g=>g.index==pad.id);if(hit&&(!g||!g.buttons.some(b=>b.pressed)))g=hit;if(!g){pad.was=[];return}if(g.index!=pad.id){pad.id=g.index;pad.was=[];pad.c=(save.cal||{})[g.id]||null;pad.a={t:0,l:[],n:0}}
 if(!$('cal').hidden&&cal.on<3&&cal.on){pad.was=g.buttons.map(b=>b.pressed);pad.dir='-';return calPoll(g,dt)}if($('cal').hidden)cal.on=0;
 const ready=pad.c||pad.a.n>3||centre(g,dt);if(cal.on==3)dots(i=>dz2(g,i));
 const std=g.mapping=='standard',B=i=>!!(g.buttons[i]&&g.buttons[i].pressed),now=g.buttons.map(b=>b.pressed),hitB=i=>B(i)&&!pad.was[i],dz=(a,b)=>{if(!ready)return[0,0];a=axis(g,a);b=axis(g,b);const D=pad.c?pad.c.dz:.25,n=Math.hypot(a,b),k=n<D?0:Math.min(1,(n-D)/(.95-D))/n;return[a*k,b*k]};
 let[x,z]=dz(0,1);if(std){x+=B(15)-B(14);z+=B(13)-B(12)}x=cl(x,-1,1);z=cl(z,-1,1);if(x||z||now.includes(true))document.body.classList.add('pad');const[cx,cy]=std?dz(2,3):[0,0],jump=[0,1,2,3];
 if(mode=='play'){if(std&&hitB(9)){pad.was=now;return pause(1)}pad.x=x;pad.z=z;pad.j=jump.some(B)?1:0;if(jump.some(hitB)&&W)W.pl.jb=.13;if(W)W.yaw-=cx*2.4*dt;pad.dir='-'}
 else{const d=Math.max(Math.abs(x),Math.abs(z))<.5?'':Math.abs(x)>Math.abs(z)?x>0?'r':'l':z>0?'d':'u';if(pad.dir=='-'){if(!d)pad.dir=''}else if(d!=pad.dir){pad.dir=d;pad.rep=.4;if(d)padMove(d)}else if(d&&(pad.rep-=dt)<=0){pad.rep=.16;padMove(d)}
  if(cy)(mode!='play'&&!$('rank').hidden?$('rL'):document.querySelector('.s:not([hidden])')).scrollTop+=cy*600*dt;
  if(hitB(0)||hitB(1)){pad.was=now;return padOK()}if(std&&hitB(9)&&mode=='pause'){pad.was=now;return pause(0)}}
 pad.was=now}
addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index!=pad.id)return;pad.id=-1;if(!$('cal').hidden)calEnd();document.body.classList.remove('pad');if(mode=='play')pause(1)});
for(const e of['touchstart','keydown'])addEventListener(e,()=>document.body.classList.remove('pad'),{passive:true,capture:true});
