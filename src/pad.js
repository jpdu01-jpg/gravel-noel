/* ----- manette (API Gamepad) ----- */
const pad={x:0,z:0,j:0,id:-1,was:[],dir:'',rep:0};
function padMove(d){const id=['menu','pause','end','rank'].find(i=>!$(i).hidden);if(!id)return;const l=[...$(id).querySelectorAll('button:not(:disabled),input')].filter(b=>b.offsetParent),a=document.activeElement;if(!l.includes(a)){const m=$(id).querySelector('button.main')||l[0];if(m)m.focus();return}
 const r=a.getBoundingClientRect(),cy=r.top+r.height/2;let best=null,s=1e9;for(const b of l){if(b==a)continue;const q=b.getBoundingClientRect(),dy=q.top+q.height/2-cy,dx=q.left-r.left;let v;if(d=='u'||d=='d'){const k=d=='d'?dy:-dy;if(k<8)continue;v=k*3+Math.abs(dx)}else{const k=d=='r'?dx:-dx;if(k<8||Math.abs(dy)>r.height*.7)continue;v=k}if(v<s){s=v;best=b}}if(best){best.focus();best.scrollIntoView({block:'nearest'})}}
function padOK(){const a=document.activeElement;if(a&&a.tagName=='INPUT'){if(a.value.trim())a.form.requestSubmit();return}if(!a||a.tagName!='BUTTON'||!a.offsetParent)return padMove('d');const m=mode;a.click();if(m!='play'&&mode=='play')setTimeout(()=>{if(mode=='play'&&!muted&&Snd.state()!='running')say('Clique une fois avec la souris pour avoir le son')},900)}
function padPoll(dt){pad.x=pad.z=pad.j=0;if(!navigator.getGamepads||!document.hasFocus())return;let l;try{l=[...navigator.getGamepads()].filter(g=>g&&g.connected&&g.axes.length>1&&g.buttons.length>3)}catch(_){return}
 const hit=l.find(g=>g.buttons.some(b=>b.pressed));let g=l.find(g=>g.index==pad.id);if(hit&&(!g||!g.buttons.some(b=>b.pressed)))g=hit;if(!g){pad.was=[];return}if(g.index!=pad.id){pad.id=g.index;pad.was=[]}
 const std=g.mapping=='standard',B=i=>!!(g.buttons[i]&&g.buttons[i].pressed),now=g.buttons.map(b=>b.pressed),hitB=i=>B(i)&&!pad.was[i],dz=(a,b)=>{a=g.axes[a]||0;b=g.axes[b]||0;const n=Math.hypot(a,b),k=n<.22?0:Math.min(1,(n-.22)/.7)/n;return[a*k,b*k]};
 let[x,z]=dz(0,1);if(std){x+=B(15)-B(14);z+=B(13)-B(12)}x=cl(x,-1,1);z=cl(z,-1,1);if(x||z||now.includes(true))document.body.classList.add('pad');const[cx,cy]=std?dz(2,3):[0,0],jump=[0,1,2,3];
 if(mode=='play'){if(std&&hitB(9)){pad.was=now;return pause(1)}pad.x=x;pad.z=z;pad.j=jump.some(B)?1:0;if(jump.some(hitB)&&W)W.pl.jb=.13;if(W)W.yaw-=cx*2.4*dt;pad.dir='-'}
 else{const d=Math.max(Math.abs(x),Math.abs(z))<.5?'':Math.abs(x)>Math.abs(z)?x>0?'r':'l':z>0?'d':'u';if(pad.dir=='-'){if(!d)pad.dir=''}else if(d!=pad.dir){pad.dir=d;pad.rep=.4;if(d)padMove(d)}else if(d&&(pad.rep-=dt)<=0){pad.rep=.16;padMove(d)}
  if(cy)(mode!='play'&&!$('rank').hidden?$('rL'):document.querySelector('.s:not([hidden])')).scrollTop+=cy*600*dt;
  if(hitB(0)||hitB(1)){pad.was=now;return padOK()}if(std&&hitB(9)&&mode=='pause'){pad.was=now;return pause(0)}}
 pad.was=now}
addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index!=pad.id)return;pad.id=-1;document.body.classList.remove('pad');if(mode=='play')pause(1)});
for(const e of['touchstart','keydown'])addEventListener(e,()=>document.body.classList.remove('pad'),{passive:true,capture:true});
