const $=i=>document.getElementById(i),TAU=Math.PI*2,rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)},cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const LV=[{n:'La forêt enneigée',top:0x1c2130,mid:0x8a4527,bot:0xf6a566,fog:0xc98a6a,sun:0xffd9b8,amb:0xbfc6dc,mu:{bpm:138,tr:0,min:0},par:120},
{n:'Le col glacé',top:0x2f4f78,mid:0x86aeca,bot:0xf4e3d6,fog:0xb9cdda,sun:0xfff2df,amb:0xcfdcf0,mu:{bpm:144,tr:2,min:0},par:150},
{n:'La nuit des sangliers',top:0x0b0e16,mid:0x1f2a44,bot:0x54406a,fog:0x2c3148,sun:0xcfd8ff,amb:0x8c97c4,mu:{bpm:152,tr:-3,min:1},par:180,night:1,mt:0x3a4468},
{n:'L’aurore sur l’étang',top:0x06121f,mid:0x14605a,bot:0x7fdcb0,fog:0x2c665f,sun:0xd6fff0,amb:0x8fc4c0,mu:{bpm:148,tr:5,min:0},par:200,night:1,mt:0x23524f},
{n:'Le sommet du père Noël',top:0x33295c,mid:0xb95775,bot:0xffd59c,fog:0xd39a9b,sun:0xffe2c4,amb:0xd9c6dc,mu:{bpm:156,tr:-1,min:1},par:240,mt:0xe6c3c4},
{n:'La montagne des loups',top:0x0a0d24,mid:0x2b2d63,bot:0x8a7fb8,fog:0x3b3d6b,sun:0xdfe2ff,amb:0x9aa0d8,mu:{bpm:164,tr:-5,min:1},par:240,night:1,mt:0x474a80}];
let save={open:1,best:{}};try{save=Object.assign(save,JSON.parse(localStorage.getItem('gravelnoel')||'{}'))}catch(e){}
const store=()=>{try{localStorage.setItem('gravelnoel',JSON.stringify(save))}catch(e){}};
/* ----- rendu ----- */
const R=new THREE.WebGLRenderer({canvas:$('v'),antialias:true});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const cam=new THREE.PerspectiveCamera(55,1,.1,400);let sc,sun,hemi,santa,blob,snow,burst,moon,W=null;
function size(){const w=innerWidth,h=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?74:55;cam.updateProjectionMatrix()}addEventListener('resize',size);
function bake(g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),P=[],N=[],K=[];g.traverse(m=>{if(!m.isMesh)return;const q=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld)),c=m.material.color,p=q.attributes.position.array,n=q.attributes.normal.array;for(let i=0;i<p.length;i++){P.push(p[i]);N.push(n[i])}for(let i=0;i<p.length/3;i++)K.push(c.r,c.g,c.b)});const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));o.setAttribute('color',new THREE.Float32BufferAttribute(K,3));return o}
const vm=new THREE.MeshLambertMaterial({vertexColors:true}),geos={gift:[0,1,2,3].map(i=>bake(mkGift(i))),tree:bake(mkTree()),snowman:bake(mkSnowman())};
const vmesh=g=>{const m=new THREE.Mesh(g,vm);m.castShadow=true;return m};
function ctex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const stripes=ctex(64,64,(c)=>{c.fillStyle='#F6F4EF';c.fillRect(0,0,64,64);c.fillStyle='#F26A1B';for(let i=-1;i<2;i++){c.beginPath();c.moveTo(i*64,64);c.lineTo(i*64+32,64);c.lineTo(i*64+96,0);c.lineTo(i*64+64,0);c.fill()}});stripes.wrapS=stripes.wrapT=THREE.RepeatWrapping;
const PM={snow:[mat(0xF4F3F0),mat(0x7A5C4B)],ice:[new THREE.MeshPhongMaterial({color:0xA9DDF2,shininess:120,specular:0xffffff,transparent:true,opacity:.92}),mat(0x5E93B4)],crumble:[mat(0xE2B98F),mat(0x7D4C2C)],tramp:[mat(0xF26A1B),mat(0x14181F)],mv:[mat(0xF4F3F0),new THREE.MeshLambertMaterial({map:stripes})]};
function slab(w,d,h,r,bev){const a=w/2-bev,b=d/2-bev,s=new THREE.Shape();r=Math.min(r,a,b);s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);const g=new THREE.ExtrudeGeometry(s,{depth:h-2*bev,bevelSize:bev,bevelThickness:bev,bevelSegments:3,curveSegments:5});g.rotateX(-Math.PI/2);g.translate(0,-h+bev,0);return g}
function mkPlat(p){const g=G(),k=p.mv?'mv':p.t,[a,b]=PM[k];const m1=new THREE.Mesh(slab(p.w+.16,p.d+.16,.42,.7,.14),a),m2=new THREE.Mesh(slab(p.w-.1,p.d-.1,k=='tramp'?.7:p.mv?.75:1.15,.7,.08),b);if(p.mv){const q=m2.geometry.attributes.uv;for(let i=0;i<q.count;i++)q.setXY(i,q.getX(i)*.6,q.getY(i)*.6)}m2.position.y=-.3;m1.receiveShadow=m2.receiveShadow=true;m1.castShadow=true;g.add(m1,m2);
 if(k=='snow'||k=='ice'){const m3=new THREE.Mesh(slab(p.w*.66,p.d*.72,1.1,.6,.2),b);m3.position.y=-1.35;g.add(m3)}
 if(k=='tramp'){const t=new THREE.Mesh(new THREE.TorusGeometry(Math.min(p.w,p.d)*.33,.12,8,28),mat(C.cream));t.rotation.x=Math.PI/2;t.position.y=.03;g.add(t)}
 if(k=='crumble')for(let i=0;i<3;i++){const q=new THREE.Mesh(BG,mat(0x7D4C2C));q.scale.set(.05,.02,p.d*.35);q.position.set((i-1)*p.w*.22,.015,(i%2-.5)*.5);q.rotation.y=(i-1)*.8+.3;g.add(q)}
 return g}
function sky(l){const g=new THREE.SphereGeometry(300,24,16),c=[],p=g.attributes.position,a=new THREE.Color(l.top),b=new THREE.Color(l.mid),d=new THREE.Color(l.bot),q=new THREE.Color();for(let i=0;i<p.count;i++){const y=p.getY(i)/300;y>.22?q.lerpColors(b,a,cl((y-.22)/.35,0,1)):q.lerpColors(d,b,cl((y+.05)/.27,0,1));c.push(q.r,q.g,q.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}))}
let moonT;function mkMoon(){moonT=ctex(512,512,c=>{const g=c.createRadialGradient(256,256,150,256,256,256);g.addColorStop(0,'rgba(251,217,195,.75)');g.addColorStop(1,'rgba(251,217,195,0)');c.fillStyle=g;c.fillRect(0,0,512,512);c.fillStyle='#FEFEFC';c.beginPath();c.arc(256,256,168,0,TAU);c.fill();c.globalCompositeOperation='multiply';c.save();c.clip();c.drawImage($('logo'),60,215,905,480,110,178,292,155);c.restore()})}
/* ----- construction d'un niveau ----- */
const dummy=new THREE.Object3D();
function load(n,view=true){const l=LV[n],D=buildLevel(n);if(sc)sc.traverse(o=>{if(o.isMesh&&![SG,BG,...geos.gift,geos.tree,geos.snowman].includes(o.geometry))o.geometry.dispose();if(o.isInstancedMesh)o.dispose()});
 sc=new THREE.Scene();sc.fog=new THREE.Fog(l.fog,32,120);const sk=sky(l);sc.add(sk);hemi=new THREE.HemisphereLight(l.amb,0x8a7468,l.night?2.1:1.9);sc.add(hemi);sun=new THREE.DirectionalLight(l.sun,l.night?2:2.4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-20,right:20,top:22,bottom:-22,near:1,far:70});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sc.add(sun,sun.target);
 moon=new THREE.Sprite(new THREE.SpriteMaterial({map:moonT,fog:false,depthWrite:false}));moon.scale.set(74,74,1);sc.add(moon);
 const last=D.fin.z,flo=new THREE.Mesh(new THREE.PlaneGeometry(500,-last+500),new THREE.MeshLambertMaterial({color:l.night?0x9aa5cc:0xEDE6E2}));flo.rotation.x=-Math.PI/2;flo.position.set(0,-24,last/2);sc.add(flo);
 const NT=420,im=new THREE.InstancedMesh(geos.tree,vm,NT);for(let i=0;i<NT;i++){const s=2.2+rnd(i+9)*3.4,x=(rnd(i)-.5)*170;dummy.position.set(x,-24,40+(last-110)*rnd(i+500));dummy.scale.setScalar(s*(Math.abs(x)<14?.75:1.25));dummy.rotation.y=i;dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix)}im.frustumCulled=false;sc.add(im);
 for(let i=0;i<16;i++){const h=26+rnd(i+70)*30,m=new THREE.Mesh(new THREE.ConeGeometry(h*.9,h*1.5,6),new THREE.MeshLambertMaterial({color:l.mt||(n==1?0xdfe9f0:0xa87f73),flatShading:true})),s=i%2?1:-1;m.position.set(s*(105+rnd(i)*50),-24+h*.55,40+(last-160)*i/15);m.rotation.y=i;sc.add(m)}
 D.P.forEach(p=>{p.bx=p.x;p.by=p.y;p.g=mkPlat(p);p.dx=p.dy=0;p.tm=0;p.off=0;sc.add(p.g);
  if(!p.mv&&p.t=='snow'&&p.w>=5&&p.i)for(const s of[-1,1])if(rnd(p.i*3+s)>.35){const m=vmesh(geos.tree);const q=.55+rnd(p.i+s*7)*.3;m.scale.setScalar(q);m.position.set(s*(p.w/2-.45),-.05,(rnd(p.i*5+s)-.5)*(p.d-1.4));p.g.add(m)}});
 D.G=D.G.map((q,i)=>{const m=vmesh(geos.gift[i%4]);m.position.set(q[0],q[1],q[2]);sc.add(m);return{x:q[0],y:q[1],z:q[2],p:q[3],m,i}});
 D.E.forEach(e=>{e.m=mkBoar();sc.add(e.m);e.dir=1;e.pos=0;e.dead=0;e.x=e.p.x+(e.ax=='x'?0:e.off);e.z=e.p.z+(e.ax=='x'?e.off:0);e.y=e.p.y});
 D.L.forEach(e=>{e.m=mkWolf();sc.add(e.m);wolfHome(e)});
 D.B.forEach(b=>{const s=vmesh(geos.snowman),r=G();s.position.set(b.x-b.s*(b.w/2+3.2),b.y-.6,b.z);s.rotation.y=b.s*Math.PI/2;b.g=s;sc.add(s);r.add(new THREE.Mesh(slab(2.4,2.4,.9,.8,.15),PM.snow[0]));r.position.set(s.position.x,b.y-.58,b.z);sc.add(r);b.m=new THREE.Mesh(SG,mat(0xffffff));b.m.scale.setScalar(.55);b.m.castShadow=true;sc.add(b.m)});
 D.D.forEach(d=>{d.m=mkDog(d.k);d.m.position.set(d.x,d.y,d.z);sc.add(d.m);d.f=0});
 D.K=D.K.map(k=>{const m=mkBike();m.position.set(k[0],k[1]+.35,k[2]);m.scale.setScalar(1.15);sc.add(m);return{x:k[0],y:k[1],z:k[2],m,cd:0}});
 D.CP.forEach(c=>{const g=G();for(const s of[-1,1]){const h=c.p.w/2-.5;add(g,new THREE.CylinderGeometry(.07,.07,1.7,8),C.night,s*h,.85,0)}c.f=add(g,BG,new THREE.MeshLambertMaterial({color:C.grey}),-(c.p.w/2-.5)+.4,1.4,0,.75,.5,.05);g.position.set(c.x,c.y,c.z);sc.add(g);c.on=0});
 const F=D.fin,fg=G();for(const s of[-1,1])add(fg,new THREE.CylinderGeometry(.2,.2,4,12),new THREE.MeshLambertMaterial({map:stripes}),s*2.6,2,0);const ban=ctex(1024,200,(c,w,h)=>{c.fillStyle='#F26A1B';c.fillRect(0,0,w,h);c.fillStyle='#F6F4EF';c.font='900 118px NS';c.textAlign='center';c.textBaseline='middle';c.fillText('ARRIVÉE',w/2,h/2+8)});add(fg,BG,new THREE.MeshLambertMaterial({map:ban}),0,3.7,0,5.6,1.09,.2);fg.position.set(F.x,F.y,F.z);sc.add(fg);
 const big=mkTree(1.9);for(let i=0;i<26;i++){const a=i*2.4,y=.8+i*.085;ball(big,[C.or,0xFFC46B,0xD42B45][i%3],Math.cos(a)*(1.02-i*.032),y,Math.sin(a)*(1.02-i*.032),.075)}ball(big,0xFFC46B,0,3.3,0,.16);big.position.set(F.x,F.y,F.z-3);sc.add(big);
 santa=mkSanta();sc.add(santa);blob=new THREE.Mesh(new THREE.CircleGeometry(.48,24),new THREE.MeshBasicMaterial({color:0x14181F,transparent:true,opacity:.38,depthWrite:false}));blob.rotation.x=-Math.PI/2;sc.add(blob);
 const sg=new THREE.BufferGeometry(),sp=new Float32Array(1500);for(let i=0;i<500;i++){sp[i*3]=rnd(i)*50;sp[i*3+1]=rnd(i+900)*30;sp[i*3+2]=rnd(i+1800)*50}sg.setAttribute('position',new THREE.BufferAttribute(sp,3));snow=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:.13,transparent:true,opacity:.9,map:ctex(32,32,c=>{c.fillStyle='#fff';c.beginPath();c.arc(16,16,15,0,TAU);c.fill()}),alphaTest:.4}));snow.frustumCulled=false;sc.add(snow);
 burst=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.1,0),new THREE.MeshLambertMaterial(),90);burst.frustumCulled=false;burst.q=Array.from({length:90},()=>({l:0,x:0,y:0,z:0,a:0,b:0,c:0}));burst.n=0;for(let i=0;i<90;i++)burst.setColorAt(i,new THREE.Color(1,1,1));sc.add(burst);
 W={n,l,...D,sk,t:0,time:0,lives:5,got:0,dogs:{},score:0,combo:0,cT:0,cp:{x:0,y:0,z:1.5},pl:{x:0,y:0,z:1.5,vx:0,vy:0,vz:0,g:null,co:0,jb:0,inv:0,bike:0,face:Math.PI,sq:0,fall:0,air:0},yaw:0,st:'play',end:0};snapCam();hud()}
/* ----- commandes ----- */
const key={},inp={x:0,z:0,j:0},bot={on:0,x:0,z:0,j:0};let touch={x:0,z:0,j:0};
const jumpK=['Space'],isJ=c=>jumpK.includes(c);
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT')return;if(/^Arrow|^Space$/.test(e.code)&&mode=='play')e.preventDefault();if(e.repeat)return;key[e.code]=1;if(mode=='play'&&isJ(e.code)&&W)W.pl.jb=.13;if(e.code=='Escape'){mode=='play'?pause(1):mode=='pause'&&pause(0)}if(e.key=='m'||e.key=='M')mute()});
addEventListener('keyup',e=>{key[e.code]=0});addEventListener('blur',()=>{for(const k in key)key[k]=0;if(mode=='play'&&!document.body.classList.contains('touch'))pause(1)});
function stick(){const b=$('js'),on=!!touch.id;b.className=on?'on':'';b.style.left=on?touch.ox-65+'px':'';b.style.top=on?touch.oy-65+'px':'';b.style.bottom=on?'auto':'';const l=Math.max(1,Math.hypot(touch.x,touch.z));$('jk').style.transform='translate('+touch.x/l*40+'px,'+touch.z/l*40+'px)'}
/* plein écran (Android et ordinateur ; l'iPhone passe par l'écran d'accueil) */
const fsOK=!!(document.documentElement.requestFullscreen&&document.fullscreenEnabled),isTouch=()=>document.body.classList.contains('touch');
async function full(v){if(!fsOK)return;try{if(v){if(!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:'hide'});if(isTouch())await screen.orientation.lock('landscape')}else await document.exitFullscreen()}catch(_){}}
document.addEventListener('fullscreenchange',()=>{const t=document.fullscreenElement?'Quitter le plein écran':'Plein écran';for(const i of['fs1','fs2'])$(i).textContent=t;size()});
let drag=null;$('v').addEventListener('pointerdown',e=>{if(e.pointerType=='touch'){if(e.clientX<innerWidth*.5&&!touch.id){touch.id=e.pointerId;touch.ox=e.clientX;touch.oy=e.clientY}else if(W){touch.jid=e.pointerId;touch.j=1;W.pl.jb=.13}}else{drag=e.clientX}try{$('v').setPointerCapture(e.pointerId)}catch(_){}stick()});
$('v').addEventListener('pointermove',e=>{if(e.pointerId===touch.id){const k=46;touch.x=cl((e.clientX-touch.ox)/k,-1,1);touch.z=cl((e.clientY-touch.oy)/k,-1,1);stick()}else if(drag!==null&&W){W.yaw-=(e.clientX-drag)*.006;drag=e.clientX}});
const pu=e=>{if(e.pointerId===touch.id){touch.id=0;touch.x=touch.z=0;stick()}if(e.pointerId===touch.jid){touch.jid=0;touch.j=0}drag=null};$('v').addEventListener('pointerup',pu);$('v').addEventListener('pointercancel',pu);
/*PAD*/
/* ----- simulation ----- */
const GR=26,JV=10.4,PR=.3;
function platMove(p,dt){let nx=p.bx,ny=p.by;if(p.mv){const v=p.mv[1]*Math.sin(TAU*W.t/p.mv[2]);p.mv[0]=='x'?nx+=v:ny+=v}if(p.t=='crumble'){if(p.tm>0){p.tm+=dt;if(p.tm>.75)p.off+=dt*(4+p.off*3);if(p.tm>3.6){p.tm=0;p.off=0}}ny-=p.off}p.dx=nx-p.x;p.dy=ny-p.y;p.x=nx;p.y=ny}
const over=(p,x,z,r=PR)=>Math.abs(x-p.x)<p.w/2+r-.12&&Math.abs(z-p.z)<p.d/2+r-.12;
function pop(x,y,z,c,n=10,v=3){for(let i=0;i<n;i++){const q=burst.q[burst.n],a=Math.random()*TAU;Object.assign(q,{l:.7,x,y,z,a:Math.cos(a)*v*Math.random(),b:v*(.4+Math.random()),c:Math.sin(a)*v*Math.random()});burst.setColorAt(burst.n,new THREE.Color(c));burst.n=(burst.n+1)%90}burst.instanceColor.needsUpdate=true}
function hurt(fall){const p=W.pl;if(!fall&&p.inv>0||W.st!='play')return;if(bot.god&&!fall)return;W.lives--;W.deaths=(W.deaths||0)+1;Snd.fx('hit');hud();W.st='down';W.end=fall?.7:1;if(!fall){p.vy=7;p.vx*=-.6;p.vz=4;p.g=null}}
function respawn(){if(W.lives<=0){W.st='over';Snd.fx('over');return finish(false)}const c=W.cp;Object.assign(W.pl,{x:c.x,y:c.y+.6,z:c.z,vx:0,vy:0,vz:0,g:null,inv:2,bike:0,face:Math.PI});W.P.forEach(p=>{if(p.t=='crumble'){p.tm=0;p.off=0}});W.L.forEach(e=>{if(!e.dead)wolfHome(e)});W.st='play'}
/* ----- loups : ils attendent, puis poursuivent le père Noël de plateforme en plateforme dans leur zone ----- */
function wolfHome(e){Object.assign(e,{x:e.hx,y:e.hy,z:e.hz,vx:0,vy:0,vz:0,g:e.p,run:0,dead:0,face:e.front?0:Math.PI,cd:0})}
function wolves(dt){const p=W.pl;for(const e of W.L){if(e.dead){e.dead+=dt;continue}
  const dx=p.x-e.x,dz=p.z-e.z,D=Math.hypot(dx,dz),here=p.g&&p.g.wz==e.wz;
  if(!e.run){if(W.st=='play'&&here&&(e.front?dz<14.5:dz<-1.6)){e.run=1;e.cd=.35;Snd.fx('howl');if(!W.wolf){W.wolf=1;say('Les loups ! Cours !')}}else continue}
  if(e.cd>0){e.cd-=dt;continue}
  if(e.g){const q=e.g,ax=q.w/2-.35,az=q.d/2-.35,v=W.st!='play'?0:D>12?9:D>5?7.6:6.5,k=1-Math.exp(-(q.t=='ice'?3.5:7)*dt);e.y=q.y;
   let tx=D>.1?dx/D:0,tz=D>.1?dz/D:0;for(const f of W.L)if(f!=e&&!f.dead){const a=e.x-f.x,b=e.z-f.z,r=Math.hypot(a,b);if(r<1.1){tx+=(r>.01?a/r:.5)*.9;tz+=(r>.01?b/r:0)*.3}}
   e.vx+=(tx*v-e.vx)*k;e.vz+=(tz*v-e.vz)*k;let nx=e.x+e.vx*dt,nz=e.z+e.vz*dt;const out=nz<q.z-az||nz>q.z+az;
   if(out&&W.st=='play'){let best=null,bd=1e9;for(const r of W.P){if(r==q||r.wz!=e.wz||(r.z-q.z)*dz<=0)continue;const x=cl(e.x+(p.x-e.x)*.3,r.x-r.w/2+.6,r.x+r.w/2-.6),z=cl(e.z,r.z-r.d/2+.8,r.z+r.d/2-.8),s=Math.hypot(x-e.x,z-e.z);if(s<6.5&&s<bd){bd=s;best={x,z,r}}}
    if(best){const vy=9.4,t=(vy+Math.sqrt(Math.max(0,vy*vy-52*(best.r.y-e.y))))/26;e.vy=vy;e.vx=(best.x-e.x)/t;e.vz=(best.z-e.z)/t;e.g=null;e.to=best.r;continue}}
   e.x=cl(nx,q.x-ax,q.x+ax);e.z=cl(nz,q.z-az,q.z+az);if(e.x!=nx)e.vx=0;if(e.z!=nz)e.vz=0}
  else{e.vy-=GR*dt;e.x+=e.vx*dt;e.z+=e.vz*dt;e.y+=e.vy*dt;if(e.vy<0&&e.y<=e.to.y){e.y=e.to.y;e.g=e.to;e.vy=0}}
  const s=Math.hypot(e.vx,e.vz);if(s>.5)e.face+=Math.atan2(Math.sin(Math.atan2(e.vx,e.vz)-e.face),Math.cos(Math.atan2(e.vx,e.vz)-e.face))*(1-Math.exp(-12*dt));
  const h=p.y-e.y;if(W.st=='play'&&Math.hypot(p.x-e.x,p.z-e.z)<.85&&h<1.15&&h>-.9){if(p.vy<0&&h>.3){e.dead=.001;p.vy=key.Space||touch.j||pad.j||bot.j?11:7.5;p.sq=-.3;Snd.fx('stomp');pop(e.x,e.y+.7,e.z,0x6B7486,14,4)}else hurt()}}}
function step(dt){const p=W.pl;W.t+=dt;W.P.forEach(q=>platMove(q,dt));if(W.st=='win'){W.end-=dt}else if(W.st=='play')W.time+=dt;
 let ix=0,iz=0,jh=0;if(W.st=='play'){if(bot.on){ix=bot.x;iz=bot.z;jh=bot.j}else{ix=(key.ArrowRight||key.KeyD?1:0)-(key.ArrowLeft||key.KeyA?1:0)+touch.x+pad.x;iz=(key.ArrowDown||key.KeyS?1:0)-(key.ArrowUp||key.KeyW?1:0)+touch.z+pad.z;jh=key.Space||touch.j||pad.j;const c=Math.cos(W.yaw),s=Math.sin(W.yaw);[ix,iz]=[ix*c+iz*s,iz*c-ix*s]}}
 const L=Math.hypot(ix,iz);if(L>1){ix/=L;iz/=L}const sp=p.bike>0?11:7,ac=p.g?(p.g.t=='ice'?2.1:13):6.5,k=1-Math.exp(-ac*dt);
 if(W.st!='down'){p.vx+=(ix*sp-p.vx)*k;p.vz+=(iz*sp-p.vz)*k}if(L>.15)p.face+=Math.atan2(Math.sin(Math.atan2(ix,iz)-p.face),Math.cos(Math.atan2(ix,iz)-p.face))*(1-Math.exp(-14*dt));
 if(p.g){p.x+=p.g.dx;p.y=p.g.y;p.co=.11}else p.co-=dt;p.jb-=dt;
 if(p.jb>0&&p.co>0&&W.st=='play'){p.vy=JV;p.g=null;p.co=0;p.jb=0;p.jp=1;p.sq=-.25;Snd.fx('jump')}
 if(p.jp&&!jh&&p.vy>4.5){p.vy=4.5}if(p.vy<=0)p.jp=0;
 const py=p.y;p.x+=p.vx*dt;p.z+=p.vz*dt;
 if(W.st!='down')for(const q of W.P){if(q.off>.4||!over(q,p.x,p.z))continue;if(p.y<q.y-.38&&p.y+1.5>q.y-1){const a=p.x-q.x,b=p.z-q.z,ex=q.w/2+PR-.12-Math.abs(a),ez=q.d/2+PR-.12-Math.abs(b);if(ex<ez){p.x+=Math.sign(a)*ex;p.vx=0}else{p.z+=Math.sign(b)*ez;p.vz=0}}}
 if(p.g){if(!over(p.g,p.x,p.z)||p.g.off>.4){p.g=null}}
 if(!p.g){p.vy-=GR*dt;p.y+=p.vy*dt;p.air+=dt;if(p.vy<=0&&W.st!='down')for(const q of W.P){if(q.off>.4||!over(q,p.x,p.z))continue;const top=q.y;if(p.y<=top&&py>=top-Math.max(0,q.dy)-.38){p.y=top;if(q.t=='tramp'){p.vy=16.2;p.sq=-.4;p.jp=0;Snd.fx('bounce');pop(p.x,p.y,p.z,0xF26A1B)}else{p.g=q;p.vy=0;if(p.air>.25){p.sq=.3;Snd.fx('land');pop(p.x,p.y+.1,p.z,0xffffff,5,1.6)}if(q.t=='crumble'&&!q.tm){q.tm=.001;Snd.fx('crack')}}p.air=0;break}}}
 if(p.inv>0)p.inv-=dt;if(p.bike>0){p.bike-=dt}W.cT-=dt;if(W.cT<=0)W.combo=0;
 const near=(a,b,c,r)=>(p.x-a)**2+(p.y+.7-b)**2+(p.z-c)**2<r*r;
 if(W.st=='play'){for(const g of W.G){if(g.x_)continue;let gx=g.x,gy=g.y;if(g.p){gx+=g.p.x-g.p.bx;gy+=g.p.y-g.p.by}g.cx=gx;g.cy=gy;if(near(gx,gy,g.z,1)){g.x_=1;g.m.visible=false;W.got++;W.combo++;W.cT=1.2;Snd.fx('gift',W.combo-1);pop(gx,gy,g.z,0xFFC46B,7,2.6);if(W.got%25==0){W.lives++;Snd.fx('life');say('Une vie en plus')}hud()}}
  for(const d of W.D)if(!d.f&&near(d.x,d.y+.5,d.z,1.5)){d.f=1;W.dogs[d.k]=1;Snd.fx('bark',d.k=='E');pop(d.x,d.y+1,d.z,0xF08A93,16,4);say(d.k=='T'?'Tessie est retrouvée':'Eliott est retrouvé');hud()}
  for(const b of W.K){b.cd-=dt;if(b.cd<=0&&near(b.x,b.y+.7,b.z,1.2)){p.bike=7;b.cd=9;Snd.fx('bell');say('En selle')}}
  for(const c of W.CP)if(!c.on&&p.g==c.p){W.CP.forEach(q=>{if(W.CP.indexOf(q)<=W.CP.indexOf(c))q.on=1});W.cp={x:c.x,y:c.y,z:c.z};Snd.fx('cp');pop(c.x,c.y+1.5,c.z,0xF26A1B,14,4)}
  if(near(W.fin.x,W.fin.y+.7,W.fin.z,2)){W.st='win';W.end=2.6;Snd.music(null);Snd.fx('win');for(let i=0;i<5;i++)pop(p.x+(i-2),p.y+2,p.z,[0xF26A1B,0xFFC46B,0xF6F4EF][i%3],14,6)}
  if(p.y<Math.min(W.cp.y,p.gy??0)-13)hurt(true);if(p.g)p.gy=p.y}
 for(const e of W.E){if(e.dead){e.dead+=dt;continue}const v=e.sp*dt;e.pos+=e.dir*v;if(Math.abs(e.pos)>e.a){e.pos=Math.sign(e.pos)*e.a;e.dir*=-1}e.x=e.p.x+(e.ax=='x'?e.pos:e.off);e.z=e.p.z+(e.ax=='x'?e.off:e.pos);e.y=e.p.y;const dx=Math.abs(p.x-e.x),dz=Math.abs(p.z-e.z),h=p.y-e.y,lx=e.ax=='x'?.95:.65,lz=e.ax=='x'?.65:.95;if(W.st=='play'&&dx<lx&&dz<lz&&h<1.05&&h>-.9){if(p.vy<0&&h>.35){e.dead=.001;p.vy=key.Space||touch.j||pad.j||bot.j?11:7.5;p.sq=-.3;Snd.fx('stomp');pop(e.x,e.y+.6,e.z,0x7D5B4A,12,4)}else hurt()}}
 wolves(dt);
 for(const b of W.B){const T=2.9,u=((W.t+b.ph)%T)/T,sx=b.x-b.s*(b.w/2+2.4),L=b.w+7,d=u*L;let y=b.y+.55;if(d>b.w+2.6)y-=((d-b.w-2.6)*1.1)**2;else if(d<2.4)y+=.7*(1-d/2.4);b.cx=sx+b.s*d;b.cy=y;if(W.st=='play'&&Math.hypot(p.x-b.cx,p.z-b.z)<.8&&Math.abs(p.y+.6-y)<1.05)hurt()}
 for(const q of burst.q)if(q.l>0){q.l-=dt;q.b-=9*dt;q.x+=q.a*dt;q.y+=q.b*dt;q.z+=q.c*dt}
 if(W.st=='down'){W.end-=dt;if(W.end<=0)respawn()}else if(W.st=='win'&&W.end<=0&&!W.fini){W.fini=1;finish(true)}}
/* ----- affichage ----- */
const camP=new THREE.Vector3(),look=new THREE.Vector3();function camT(o){const p=W.pl,y=Math.max(p.y,Math.min(W.cp.y,p.gy??0)-7),d=innerWidth<innerHeight?10.5:9.2;o.set(p.x+Math.sin(W.yaw)*d,y+5.4,p.z+Math.cos(W.yaw)*d);return y}
function snapCam(){const y=camT(camP);look.set(W.pl.x,y+1.1,W.pl.z-3)}
const v3=new THREE.Vector3();
function draw(dt){const p=W.pl,t=W.t,y=camT(v3);camP.lerp(v3,1-Math.exp(-6*dt));v3.set(p.x-Math.sin(W.yaw)*3,y+1.1,p.z-Math.cos(W.yaw)*3);look.lerp(v3,1-Math.exp(-8*dt));cam.position.copy(camP);cam.lookAt(look);W.sk.position.copy(camP);
 v3.set(26,0,-130).applyAxisAngle(new THREE.Vector3(0,1,0),0);moon.position.set(camP.x+36,camP.y+2,camP.z-190);sun.position.set(p.x+7,y+26,p.z+9);sun.target.position.set(p.x,y,p.z-4);
 for(const q of W.P){q.g.position.set(q.x+(q.tm>0&&q.tm<.75?Math.sin(t*70)*.05:0),q.y,q.z);q.g.visible=q.off<30}
 for(const g of W.G)if(!g.x_){g.m.position.set(g.cx??g.x,(g.cy??g.y)+Math.sin(t*3+g.i)*.1,g.z);g.m.rotation.y=t*1.8+g.i*.5}
 const u=santa.userData,v=Math.hypot(p.vx,p.vz),run=p.g?cl(v/7,0,1.3):0,ph=(W.rp=(W.rp||0)+dt*v*1.75);p.sq+=(0-p.sq)*(1-Math.exp(-11*dt));
 santa.position.set(p.x,p.y,p.z);santa.rotation.y=p.face;santa.scale.set(1+p.sq*.5,1-p.sq,1+p.sq*.5);santa.visible=!(p.inv>0&&Math.sin(t*28)>.35);
 const bk=p.bike>0;u.v.visible=bk;u.s.visible=true;u.b.position.set(0,bk?.52:Math.abs(Math.sin(ph))*.07*run,bk?-.24:0);u.b.rotation.x=bk?.28:run*.12;u.b.rotation.z=bk?0:Math.sin(ph)*.05*run;
 u.L.forEach((l,i)=>{const s=i?1:-1;l.rotation.x=bk?-.75+Math.sin(ph*.9)*.45*s:p.g?Math.sin(ph)*.95*s*run:s*.5});u.A.forEach((a,i)=>{const s=i?1:-1;a.rotation.set(bk?-1.25:p.g?-Math.sin(ph)*.9*s*run:-.4,0,bk?0:p.g?s*.16:s*1.5)});if(bk)u.v.userData.W.forEach(w=>w.rotation.x+=dt*v/.4);
 if(W.st=='win'){santa.rotation.y=t*5;santa.position.y=p.y+Math.abs(Math.sin(t*8))*.6;u.A.forEach((a,i)=>a.rotation.z=(i?1:-1)*2.6)}if(W.st=='down')santa.rotation.x=(1-W.end)*-3;else santa.rotation.x=0;
 const hh=u.h.userData.hat.userData;hh.p.position.y=.5+Math.sin(ph*2)*.05*run+cl(-p.vy*.02,-.2,.25);
 let by=-99;for(const q of W.P)if(q.off<.4&&over(q,p.x,p.z)&&q.y<=p.y+.3)by=Math.max(by,q.y);blob.visible=by>-50;blob.position.set(p.x,by+.045,p.z);const bs=cl(1.15-(p.y-by)*.09,.45,1.15);blob.scale.setScalar(bs);
 for(const e of W.E){const m=e.m;if(e.dead){m.scale.y=Math.max(.12,1-e.dead*7);m.visible=e.dead<1.1;continue}m.position.set(e.x??0,(e.y??0)+Math.abs(Math.sin(t*9+e.off))*.05,e.z??0);const a=e.ax=='x'?e.dir*Math.PI/2:e.dir>0?0:Math.PI;m.rotation.y+=Math.atan2(Math.sin(a-m.rotation.y),Math.cos(a-m.rotation.y))*Math.min(1,dt*9);m.userData.L.forEach((l,i)=>l.rotation.x=Math.sin(t*11+(i==0||i==3?0:Math.PI))*.55)}
 for(const e of W.L){const m=e.m,u=m.userData;if(e.dead){m.scale.y=Math.max(.12,1-e.dead*7);m.visible=e.dead<1.1;continue}const s=Math.hypot(e.vx,e.vz),a=(e.ph=(e.ph||0)+dt*s*1.9);m.position.set(e.x,e.y,e.z);m.rotation.y=e.face;const sit=!e.run;u.b.rotation.x=sit?-.42:e.g?Math.sin(a)*.09:-.18;u.b.position.y=sit?-.1:e.g?Math.abs(Math.sin(a))*.08*Math.min(1,s/4):0;u.h.rotation.x=e.cd>0&&e.run?-.9:sit?.4:0;u.t.rotation.x=sit?.5:-.25;u.L.forEach((l,i)=>l.rotation.x=sit?(i%2?.42:1.1):e.g?Math.sin(a+(i%2?0:2.4)+(i>1?.5:0))*.85*Math.min(1,s/4):i%2?-1:1)}
 for(const b of W.B){b.m.position.set(b.cx??b.x,b.cy??-50,b.z);b.g.rotation.x=0}
 for(const d of W.D){const j=d.f?Math.abs(Math.sin(t*9))*.5:Math.abs(Math.sin(t*3))*.05;d.m.position.y=d.y+j;const a=Math.atan2(p.x-d.x,p.z-d.z);d.m.rotation.y+=Math.atan2(Math.sin(a-d.m.rotation.y),Math.cos(a-d.m.rotation.y))*Math.min(1,dt*6);d.m.userData.b.userData.t.rotation.z=Math.sin(t*(d.f?22:10))*.35}
 for(const k of W.K){k.m.visible=k.cd<=0;k.m.rotation.y=t*1.6;k.m.position.y=k.y+.35+Math.sin(t*2.5)*.12}
 for(const c of W.CP)c.f.material.color.setHex(c.on?C.or:C.grey);
 const s=snow.geometry.attributes.position.array;for(let i=0;i<500;i++){s[i*3+1]-=dt*(1.3+rnd(i)*1.2);s[i*3]+=dt*Math.sin(t+i)*.5;for(const[k,o,r]of[[0,camP.x,50],[1,camP.y-4,30],[2,camP.z-16,50]]){const q=s[i*3+k]-o+r/2;s[i*3+k]=o-r/2+((q%r)+r)%r}}snow.geometry.attributes.position.needsUpdate=true;
 burst.q.forEach((q,i)=>{dummy.position.set(q.x,q.l>0?q.y:-999,q.z);dummy.rotation.set(0,0,0);dummy.scale.setScalar(Math.max(.01,q.l*1.4));dummy.updateMatrix();burst.setMatrixAt(i,dummy.matrix)});burst.instanceMatrix.needsUpdate=true;
 R.render(sc,cam);$('time').textContent=fmt(W.time);$('boost').style.transform='scaleX('+cl(p.bike/7,0,1)+')'}
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function hud(){$('gifts').textContent=W.got+' / '+W.G.length;$('lives').textContent=W.lives;for(const k of'TE')$('d'+k).className=W.dogs[k]?'on':''}
let sayT;function say(s){$('say').textContent=s;$('say').className='on';clearTimeout(sayT);sayT=setTimeout(()=>$('say').className='',1700)}
/* ----- écrans ----- */
let mode='menu',cur=0,muted=false;
/* une partie : 5 vies pour tous les niveaux, à la suite */
const PAR=LV.map(l=>l.par);let run={lives:5,done:[]};
const recPts=r=>r.gifts*100+r.dogs*500+Math.max(0,Math.round(PAR[r.level]-r.time_ms/1000))*10,runPts=()=>run.done.reduce((s,r)=>s+recPts(r),0);
const newRun=name=>{run={lives:5,done:[],name};start(0)};
function show(id){for(const s of['menu','pause','end','rank','cal','name'])$(s).hidden=s!=id;$('hud').hidden=mode!='play';const b=id&&$(id).querySelector('button.main');if(b)b.focus()}
function menu(){mode='menu';load(0);W.got=0;Snd.music(null);$('top').textContent=save.top?'Ta meilleure partie : '+save.top.toLocaleString('fr-FR')+' points.':'';show('menu')}
function start(i){if(isTouch())full(1);Snd.init();Snd.hold(false);cur=i;load(i);W.lives=run.lives;hud();mode='play';show(null);document.activeElement.blur();Snd.music(LV[i].mu);say(LV[i].n)}
function pause(v){mode=v?'pause':'play';Snd.hold(v);show(v?'pause':null);if(!v){document.activeElement.blur();lastT=0}}
function mute(){muted=!muted;Snd.mute(muted);$('mute').textContent=muted?'Remettre le son':'Couper le son'}
function finish(ok){mode='end';if(!ok)Snd.music(null);run.lives=W.lives;const dogs=Object.keys(W.dogs).length,par=PAR[cur]*1000;let t=Math.round(W.time*1000);if(t==par)t++;
 /* niveau non terminé : temps de référence, donc aucun bonus de temps */
 run.done[cur]={level:cur,gifts:W.got,dogs,time_ms:ok?t:par,real:W.time};run.tot=run.tot||[];run.tot[cur]=W.G.length;
 const over=!ok||cur==LV.length-1,D=over?run.done:[run.done[cur]],sum=k=>D.reduce((s,r)=>s+r[k],0),p=runPts();
 $('eT').textContent=!over?'Niveau terminé':ok?'Joyeux Noël !':W.lives>0?'Partie terminée':'Plus de vies';$('eS').textContent=!over?LV[cur].n:ok?'Tous les cadeaux sont en route. Bravo de la part de BikeXplore.':W.lives>0?'Partie arrêtée au niveau '+(cur+1)+'.':'Le père Noël a besoin d’un vin chaud. La partie s’arrête au niveau '+(cur+1)+'.';
 $('eG').textContent=sum('gifts')+' / '+(over?run.tot.reduce((a,b)=>a+b,0):W.G.length);$('eC').textContent=over?sum('dogs')+' / '+run.done.length*2:dogs==2?'Tessie et Eliott':dogs==1?(W.dogs.T?'Tessie':'Eliott'):'Aucun';$('eM').textContent=fmt(sum('real'));$('eV').textContent=run.lives;$('eP').textContent=p.toLocaleString('fr-FR');
 $('eN').textContent=over?'Nouvelle partie':'Niveau suivant';$('eN').onclick=over?askName:()=>start(cur+1);$('eK').hidden=!(over&&hasAPI);$('eM2').hidden=!over;if(over&&!bot.on&&p>(save.top||0)){save.top=p;store()}show('end');record(over&&!bot.on)}
let lastT=0,acc=0;function frame(now){requestAnimationFrame(frame);if(window.__hold)return;const dt=lastT?Math.min(.05,(now-lastT)/1000):.016;lastT=now;if(!W)return;padPoll(dt);if(mode=='play'){acc+=dt;while(acc>=1/120){step(1/120);acc-=1/120;if(mode!='play')break}}else if(mode=='menu'){W.t+=dt;W.P.forEach(q=>platMove(q,dt));W.yaw=Math.sin(W.t*.25)*.5}if(mode!='pause')draw(dt)}
$('go').onclick=askName;$('pR').onclick=()=>pause(0);$('pM').onclick=()=>{Snd.hold(false);finish(false)};$('eM2').onclick=()=>{Snd.hold(false);menu()};$('mute').onclick=mute;for(const i of['fs1','fs2']){$(i).hidden=!fsOK;$(i).onclick=()=>full(!document.fullscreenElement)}$('pb').onclick=()=>mode=='play'&&pause(1);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode=='play')pause(1)});
/*SCORES*/
(async()=>{await $('logo').decode().catch(()=>0);await document.fonts.load('900 40px NS').catch(()=>0);mkMoon();size();if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');$('go').disabled=false;$('go').textContent='Jouer';menu();requestAnimationFrame(frame);window.ok=1})();
