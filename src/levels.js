/* Niveaux : chaque plateforme est placée devant la précédente (gap = vide entre les bords). */
function buildLevel(n){const P=[],G=[],E=[],B=[],D=[],K=[],CP=[],L=[];let c={x:0,y:0,z:0,w:8,d:8},fin=null;
 const add=(x,y,z,w,d,o)=>{const p={x,y,z,w,d,t:o.t||'snow',mv:o.mv,main:!o.side,wz:o.wz||0};P.push(p);p.i=P.length-1;
  if(o.g=='row'){const k=Math.max(2,Math.round(d/2));for(let i=0;i<k;i++)G.push([x,y+.8,z+d/2-(i+.5)*d/k,p])}
  if(o.g=='ring')for(let i=0;i<6;i++)G.push([x+Math.cos(i*1.047)*w*.3,y+.8,z+Math.sin(i*1.047)*d*.3,p]);
  if(o.g=='one')G.push([x,y+.8,z,p]);
  if(o.cp)CP.push({x,y,z,p});if(o.dog)D.push({x,y,z,k:o.dog,p});if(o.bike)K.push([x,y+.2,z+d*.3]);
  (o.e||[]).forEach(q=>E.push({p,ax:q[0],off:q[1]||0,a:(q[0]=='x'?w:d)/2-1.1,sp:q[2]||2}));
  /* loups : [décalage x, décalage z (fraction), 1 s'il attend de face] */
  (o.wolves||[]).forEach(q=>L.push({p,hx:x+q[0],hy:y,hz:z+q[1]*d,wz:o.wz,front:q[2]||0}));
  (o.balls||[]).forEach((oz,i)=>B.push({p,z:z+oz*d,x,w,y,ph:i*1.1,s:i%2?-1:1}));return p};
 const go=(gap,w,d,o={})=>{const x=c.x+(o.x||0),y=c.y+(o.y||0),z=c.z-c.d/2-gap-d/2;
  if(o.arc)for(let i=0;i<3;i++)G.push([c.x+(x-c.x)*(i+1)/4,Math.max(c.y,y)+1.5+(i==1?.5:0),c.z-c.d/2-gap*(i+.5)/3,null]);
  const p=add(x,y,z,w,d,o);c={x,y,z,w,d};if(o.fin)fin={x,y,z:z-d*.12,p};return p};
 const side=(s,gap,w,d,o={})=>add(c.x+s*(c.w/2+gap+w/2),c.y+(o.y||0),c.z+(o.z||0),w,d,{...o,side:1});
 add(0,0,0,8,8,{});
 if(n==0){
  go(1.6,5,5,{g:'row'});go(1.8,4,4,{y:.6,arc:1});go(2,6,11,{x:1,g:'row',e:[['x',-1]]});go(2,3.4,3.4,{y:.8,arc:1});go(2,3.4,3.4,{y:.8,x:-1.6,g:'one'});
  go(2,7,7,{cp:1});side(-1,2,3.6,3.6,{y:.4,dog:'E',g:'ring'});
  go(2,4,4,{mv:['x',2.6,5],g:'one'});go(2,5,5,{arc:1});go(1.8,2.6,13,{g:'row'});go(1.8,5,5,{t:'tramp'});go(1.6,6,6,{y:3.6,g:'ring'});
  go(2,8,13,{g:'row',e:[['x',-2.5],['x',3]],cp:1});go(2,4,16,{g:'row',bike:1});go(3.2,4,14,{x:1.5,g:'row',arc:1});go(3.2,5,12,{x:-1.5,g:'row'});
  go(2,6,6,{cp:1});side(1,2.2,3.6,3.6,{y:.6,dog:'T',g:'ring'});
  for(let i=0;i<4;i++)go(1.7,2.8,2.8,{t:'crumble',x:i%2?1.2:-1.2,g:'one'});
  go(1.8,4,4,{mv:['y',1.4,5],y:.8,g:'one'});go(1.8,12,12,{y:1.2,fin:1,g:'ring'})}
 if(n==1){
  go(1.8,5,8,{t:'ice',g:'row'});go(2,4,4,{y:.8,arc:1});go(2,6,16,{t:'ice',g:'row',balls:[.2,-.2]});go(2,6,6,{cp:1});
  side(1,2.2,3.4,3.4,{y:1,g:'one'});go(2.2,3.6,3.6,{mv:['x',3,4.6],g:'one'});go(2.2,3.6,3.6,{mv:['x',-3,4.6],g:'one'});go(2.2,5,5,{y:.6,g:'ring'});
  side(-1,2.4,3.6,3.6,{y:.6,dog:'T',g:'ring'});go(2,2.6,12,{t:'ice',g:'row'});go(2,7,14,{g:'row',e:[['x',-3,2.8],['x',2,2.4]],cp:1});
  go(1.8,4.6,4.6,{t:'tramp'});go(1.5,5,5,{y:3.6,t:'tramp'});go(1.5,6,6,{y:3.6,g:'ring',cp:1});
  go(2,4,18,{t:'ice',g:'row',bike:1});go(4,5,16,{y:-1,g:'row',arc:1});go(4,5,14,{y:-1,g:'row',balls:[0],arc:1});
  go(2.2,6,6,{cp:1});for(let i=0;i<5;i++)go(1.9,2.7,2.7,{t:'crumble',x:[1.4,1.4,-1.4,-1.4,1][i],y:.4,g:'one'});
  go(2,5,5,{y:.4,g:'ring'});side(1,2.4,3.6,3.6,{y:.9,dog:'E',g:'ring'});go(2,3.6,3.6,{mv:['y',1.7,4.6],y:1,g:'one'});go(2,12,12,{y:1.4,fin:1,g:'ring'})}
 if(n==2){
  go(2.2,4,4,{y:.8,arc:1});go(2.2,3.2,3.2,{y:.9,x:2,g:'one'});go(2.2,3.2,3.2,{y:.9,x:-2,g:'one'});go(2,8,16,{g:'row',e:[['x',-5,3.2],['x',0,2.8],['x',5,3.4]]});
  go(2.2,3.4,3.4,{mv:['x',3.2,4],g:'one'});go(2.2,3.4,3.4,{mv:['y',1.5,4],y:.8,g:'one'});go(2.2,6,6,{y:1,cp:1,g:'ring'});side(-1,2.6,3.4,3.4,{y:1,dog:'E',g:'ring'});
  for(let i=0;i<4;i++)go(2.1,2.6,2.6,{t:'crumble',x:i%2?1.8:-1.8,y:.5,g:'one'});go(2,7,18,{t:'ice',g:'row',balls:[.3,0,-.3]});go(2,6,6,{cp:1});
  go(2.2,2.4,14,{g:'row'});go(2,4.4,4.4,{t:'tramp'});go(1.6,4.4,4.4,{y:3.6,t:'tramp'});go(1.6,6,6,{y:3.6,g:'ring',cp:1});side(1,2.6,3.4,3.4,{y:1,dog:'T',g:'ring'});
  go(2.2,3.2,3.2,{mv:['x',3.4,3.8],g:'one'});go(2.4,3.2,3.2,{mv:['x',-3.4,3.8],g:'one'});go(2.2,8,14,{g:'row',e:[['x',-4,3.6],['x',3,3.4]],balls:[0]});go(2,5,5,{cp:1});
  go(2,4,18,{g:'row',bike:1});go(4.6,4.4,14,{x:1.5,g:'row',arc:1});go(4.6,4.4,14,{x:-1.5,y:-.6,g:'row',arc:1,balls:[0]});go(4.4,5,12,{y:.6,g:'row',arc:1});
  go(2,6,6,{cp:1});for(let i=0;i<4;i++)go(2.1,2.8,2.8,{t:i%2?'ice':'crumble',x:i%2?1.4:-1.4,y:.8,g:'one'});go(2,3.6,3.6,{mv:['y',1.8,4.4],y:1.2,g:'one'});go(2,13,13,{y:1.6,fin:1,g:'ring'})}
 if(n==3){
  go(2,5,10,{t:'ice',g:'row'});go(2,3.4,3.4,{t:'ice',x:1.6,y:.6,g:'one'});go(2,3.4,3.4,{t:'ice',x:-1.6,y:.6,g:'one'});go(2,7,16,{t:'ice',g:'row',balls:[.3,-.1]});
  go(2,6,6,{cp:1,g:'ring'});side(1,2.4,3.6,3.6,{y:.8,dog:'T',g:'ring'});go(2.2,3.4,3.4,{mv:['x',3.2,4.2],g:'one'});go(2.2,3.2,3.2,{t:'crumble',g:'one'});go(2.2,3.4,3.4,{mv:['x',-3.2,4.2],g:'one'});
  go(2,7,14,{g:'row',e:[['x',-3.5,3],['x',2.5,3.2]],cp:1});go(1.8,4.6,4.6,{t:'tramp'});go(1.5,6,6,{y:3.6,g:'ring'});go(3,5,5,{y:-1.8,x:1.5,arc:1});go(3,5,5,{y:-1.8,x:-1.5,arc:1,cp:1});
  go(2,4.4,18,{t:'ice',g:'row',bike:1});go(4.2,4.8,14,{t:'ice',x:1.4,g:'row',arc:1});go(4.2,4.8,14,{x:-1.4,g:'row',arc:1,balls:[0]});go(2.2,6,6,{cp:1});
  for(let i=0;i<5;i++)go(2,2.7,2.7,{t:'crumble',x:[1.6,-1.6,-1.6,1.6,1.2][i],y:.5,g:'one'});go(2,6,6,{cp:1,g:'ring'});side(-1,2.5,3.5,3.5,{y:.9,dog:'E',g:'ring'});
  go(2,2.6,12,{t:'ice',g:'row'});go(2.2,3.6,3.6,{mv:['y',1.7,4.4],y:1,g:'one'});go(2,12,12,{y:1.4,fin:1,g:'ring'})}
 if(n==4){
  go(2.2,4,4,{y:.9,arc:1});go(2.2,3.4,3.4,{mv:['y',1.6,4.2],y:1,g:'one'});go(2,8,15,{y:1,g:'row',e:[['x',-4.5,3.2],['x',0,3.4],['x',4.5,3]],cp:1});
  go(1.8,4.4,4.4,{t:'tramp'});go(1.6,4.4,4.4,{y:3.6,t:'tramp'});go(1.6,4.4,4.4,{y:3.6,t:'tramp'});go(1.6,6,6,{y:3.6,g:'ring',cp:1});side(-1,2.6,3.4,3.4,{y:1,dog:'E',g:'ring'});
  for(let i=0;i<5;i++)go(2.1,2.8,2.8,{t:i%2?'ice':'crumble',x:i%2?1.6:-1.6,y:.6,g:'one'});go(2,6,6,{cp:1});go(2.2,2.6,14,{g:'row',balls:[0]});
  go(2.2,3.3,3.3,{mv:['x',3.4,3.9],g:'one'});go(2.3,3.3,3.3,{mv:['x',-3.4,3.9],g:'one'});go(2.3,3.3,3.3,{mv:['x',3.4,3.9],y:.5,g:'one'});go(2.2,6,6,{cp:1,g:'ring'});
  go(2,8,20,{g:'row',e:[['x',-7,3.4],['x',-2.5,3.6],['x',2.5,3.4]],balls:[.38,0]});go(2,6,6,{cp:1});side(1,2.6,3.4,3.4,{y:1,dog:'T',g:'ring'});
  go(2,4,18,{g:'row',bike:1});go(4.4,4.4,13,{x:1.5,y:.4,g:'row',arc:1});go(4.4,4.4,13,{t:'ice',x:-1.5,g:'row',arc:1});go(4.4,4.4,13,{x:1.5,y:-.5,g:'row',arc:1,balls:[0]});go(4.2,5,12,{x:-1,g:'row',arc:1});
  go(2,6,6,{cp:1});for(let i=0;i<5;i++)go(2.1,2.7,2.7,{t:'crumble',x:[1.7,-1.7,1.7,1.2,-1.7][i],y:.8,g:'one'});go(2,3.6,3.6,{mv:['y',1.8,4.4],y:1.2,g:'one'});go(1.8,4.6,4.6,{y:1,t:'tramp'});go(1.6,14,14,{y:3.6,fin:1,g:'ring'})}
 if(n==5){
  go(2,5,5,{y:.4,g:'ring'});go(2,7,7,{cp:1});go(2,7,26,{g:'row',wz:1,wolves:[[2.5,.4]]});go(2.2,6,6,{cp:1,g:'ring'});side(1,2.4,3.5,3.5,{y:.8,dog:'T',g:'ring'});
  go(2,7,14,{g:'row',wz:2,wolves:[[-2.6,.36],[2.6,.36]]});go(2.2,5,12,{x:1.4,g:'row',wz:2});go(2.2,5,12,{x:-1.4,y:.5,g:'row',wz:2});go(2.2,6,6,{cp:1});
  go(2.2,3.4,3.4,{mv:['x',3.2,4],g:'one'});go(2.2,4.5,4.5,{t:'tramp'});go(1.6,6,6,{y:3.6,g:'ring',cp:1});
  go(2,7,22,{t:'ice',g:'row',wz:3,wolves:[[-2.6,.4],[2.6,.4]]});go(2.2,5,12,{y:.5,g:'row',wz:3});go(2.2,6,6,{cp:1});side(-1,2.5,3.5,3.5,{y:.9,dog:'E',g:'ring'});
  for(let i=0;i<4;i++)go(2,2.8,2.8,{t:'crumble',x:i%2?1.5:-1.5,y:.6,g:'one'});go(2,6,6,{cp:1});
  go(2,11,18,{g:'row',wz:4,wolves:[[-3.5,-.3,1],[3.5,-.3,1]]});go(2.2,6,6,{cp:1,g:'ring'});go(2.2,3.6,3.6,{mv:['y',1.7,4.4],y:1,g:'one'});go(2.2,6,6,{y:1,cp:1});
  go(2,5,20,{g:'row',bike:1,wz:5,wolves:[[-1.7,.42],[1.7,.42]]});go(4.2,5,15,{x:1.4,g:'row',arc:1,wz:5});go(4.2,5,15,{x:-1.4,g:'row',arc:1,wz:5});go(4,6,14,{g:'row',arc:1,wz:5,balls:[-.1]});
  go(2.2,6,6,{cp:1});go(2,3.6,3.6,{mv:['y',1.7,4.4],y:1,g:'one'});go(2,14,14,{y:1.4,fin:1,g:'ring'})}
 return{P,G,E,B,D,K,CP,L,fin}}
