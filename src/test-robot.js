window.runBot=function(n,god=1,max=240){__hold=1;bot.on=1;bot.god=god;cur=n;load(n);W.lives=99;mode='play';show(null);let log=[],last=-1,stuck=0,deathsAt={};const M=W.P.filter(p=>p.main);let wait=0,ld=0;
 for(let i=0;i<max*120&&mode=='play';i++){const p=W.pl;if(p.g&&p.g.main){const k=M.indexOf(p.g);if(k!=last){last=k;stuck=0}}stuck+=1/120;if(!p.g&&p.vy>14){const k=M.findIndex(q=>q.t=='tramp'&&Math.abs(p.x-q.x)<q.w/2+.5&&Math.abs(p.z-q.z)<q.d/2+.5&&Math.abs(p.y-q.y)<1.5);if(k>=0&&k!=last){last=k;stuck=0}}
  if((W.deaths||0)>ld){ld=W.deaths;deathsAt[last]=(deathsAt[last]||0)+1;last=-1;if(deathsAt[Object.keys(deathsAt).pop()]>12)break}
  const cp=last<0?M.findIndex(q=>Math.abs(q.bx-W.cp.x)<.1&&Math.abs(q.bz??q.z-W.cp.z)<.1):last,k=last<0?Math.max(0,cp):last,a=M[k],b=M[k+1]||null;let tx,tz;
  if(!b){tx=W.fin.x;tz=W.fin.z;bot.j=0}else if(p.g){const ez=a.z-a.d/2+.12;const ov=x=>Math.max(b.x-b.w/2+.5,Math.min(b.x+b.w/2-.5,x));tx=Math.max(a.x-a.w/2+.3,Math.min(a.x+a.w/2-.3,ov(p.x)));tz=ez;
    const Tn=.62,fx=b.mv&&b.mv[0]=='x'?b.bx+b.mv[1]*Math.sin(6.2832*(W.t+Tn)/b.mv[2]):b.x,fy=b.mv&&b.mv[0]=='y'?Math.max(b.y,b.by+b.mv[1]*Math.sin(6.2832*(W.t+Tn)/b.mv[2])):b.y;const near=p.z-ez<.55;const okx=Math.abs(p.x-fx)<b.w/2+1.6,oky=fy-p.y<1.45;
    if(near&&okx&&oky){p.jb=.05;bot.j=1}else if(near){tz=p.z+.12}
    else if(a.t=='ice'&&p.z-ez<2){}
   }else{tx=Math.max(b.x-b.w/2+.6,Math.min(b.x+b.w/2-.6,p.x));tz=Math.min(p.z,b.z+b.d/2-.9);if(p.vy<-1&&p.z<b.z+b.d/2-.9)tz=p.z;if(b.mv&&b.mv[0]=='x')tx=b.x;bot.j=1}
  const dx=tx-p.x-p.vx*(p.g&&p.g.t=='ice'?.3:.05),dz=tz-p.z;bot.x=Math.max(-1,Math.min(1,dx*2.5));bot.z=Math.max(-1,Math.min(1,dz*2.5));
  step(1/120);if(stuck>25){log.push('bloqué sur '+last+' vers '+JSON.stringify(b&&{t:b.t,mv:b.mv,gap:a.z-a.d/2-b.z-b.d/2,dy:b.y-a.y,dx:b.x-a.x})+' pos '+[p.x,p.y,p.z].map(v=>v.toFixed(1)));break}}
 return{n,win:!!W.fini,t:+W.time.toFixed(1),deaths:W.deaths||0,deathsAt,got:W.got+'/'+W.G.length,plat:M.length,log}}
