/* Musique et bruitages originaux, synthétisés en direct */
const Snd=(()=>{let ac,mg,sg,lead,bass,mv=1,timer=0,step=0,next=0,cfg=null,noise;
 /* Air original « Gravel Noël » : degrés de la gamme, 8 croches par mesure ; couplet A, pont B, refrain C */
 const SE=[0,2,4,5,7,9,11],T=(m,c)=>({m:m.replace(/\|/g,' ').trim().split(/\s+/),c}),
 SA=T('4 - 2 4 - 6 4 -|6 - 4 2 - 4 - -|7 - 5 7 - 9 8 7|5 - - 3 - 5 - -|3 - 1 3 - 5 3 -|6 - 8 6 - 4 3 1|2 - 4 - 7 - 6 4|8 - 6 - 4 - - -',[0,2,5,3,1,4,0,4]),
 SB=T('5 - - - 7 - - -|6 - - - 8 - - -|9 - - 8 - - 6 -|7 - - - - - 4 5|7 - - - 5 - - -|8 - - - 6 - - -|8 - 7 - 5 - 3 -|6 - 6 - 8 - 8 -',[3,4,2,5,3,4,1,4]),
 SC=T('7 7 - 9 - 7 5 -|10 - 9 7 - 5 - -|9 - 7 4 - 7 8 9|8 - - 6 - 4 - -|7 7 - 9 - 11 9 -|10 - 12 10 - 9 7 -|8 - 10 8 - 7 5 3|6 - 8 - 11 - - -',[5,3,0,4,5,3,1,4]),
 FORM=[[SA,1],[SA,2],[SB,0],[SC,3],[SA,2],[SB,0],[SC,3],[SC,3]];
 const deg=(d,o,min,dom)=>{const k=((d%7)+7)%7;return 12*(o+1+Math.floor(d/7))+SE[k]-(min&&(k==2||k==5||(k==6&&!dom))?1:0)},hz=(m,tr)=>440*2**((m+tr-69)/12);
 function osc(f,t,d,g,type='sine',dst=mg,f2){const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(g,t+.006);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(dst);o.start(t);o.stop(t+d+.02)}
 function nz(t,d,g,f,q=1,dst=mg,type='bandpass'){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise;b.type=type;b.frequency.value=f;b.Q.value=q;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(a).connect(dst);s.start(t,Math.random()*.5,d+.02)}
 function play(i,t){const{tr,min}=cfg,b=Math.floor(i/8)%64,s=i%8,[P,v]=FORM[b>>3],q=b%8,n=P.m[q*8+s],e=60/cfg.bpm/2,c=P.c[q],N=(d,o)=>hz(deg(d,o,min,c==4),tr),roll=!v&&q==7;
  if(n!='-'){let l=1;while(s+l<8&&P.m[q*8+s+l]=='-')l++;const f=N(+n,4),d=Math.min(l,3)*e*.95;
   if(v)for(const k of[.995,1.005])osc(f*k,t,d,v==3?.075:.055,'sawtooth',lead);else osc(f,t,l*e,.12,'triangle');
   osc(f*2,t,.45,.06);osc(f*4,t,.16,.022);if(v==3)osc(f*2,t,d,.022,'square',lead)}
  /* basse à contretemps, accords et arpège */
  if(s%2)osc(N(c,2),t,e*.9,.2,'sawtooth',bass);else if(!v&&s==0)osc(N(c,2),t,e*7,.16,'triangle');
  if(v?s==0||s==3||s==6:s==0)for(const k of[0,2,4])osc(N(c+k,3),t,v?.22:e*7,v?.035:.04,v?'square':'triangle');
  if(v>1)for(const j of[0,1])osc(N(c+[0,2,4,7][(s*2+j)%4],5),t+j*e/2,.09,.018,'square');
  /* rythme : caisse à chaque temps, claquement, charleston, grelots, roulement avant le refrain */
  if(s%2==0&&(v||q>3))osc(150,t,.14,.34,'sine',mg,42);if(v&&s%4==2){nz(t,.12,.17,1700,.7);nz(t+.012,.09,.09,2300,.8)}
  if(v&&s%2)nz(t,.06,.07,8800,1.5);nz(t,.05,s%2?.03:.06,6400,4);if(v>1)nz(t+e/2,.03,.022,7600,3);
  if(roll)for(const j of s<4?[0]:[0,1])nz(t+j*e/2,.08,.05+s*.014,1500+s*140,.7);if(v==3&&q==0&&s==0)nz(t,.9,.12,6000,.5)}
 function tick(){if(!cfg||!ac)return;if(next<ac.currentTime-.3)next=ac.currentTime+.05;while(next<ac.currentTime+.16){play(step,next);const e=60/cfg.bpm/2;next+=step%2?e*.97:e*1.03;step++}}
 /* iPhone : sans cela, le mode silencieux coupe le son des jeux web */
 let sil,held=false;function session(){try{if(navigator.audioSession){navigator.audioSession.type='playback';return}}catch(_){}
  if(!/iP(hone|ad|od)/.test(navigator.userAgent)&&!(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1))return;
  if(!sil){const n=4000,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),w=(o,t)=>[...t].forEach((c,i)=>b[o+i]=c.charCodeAt(0));w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);sil=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));sil.loop=true}sil.play().catch(()=>0)}
 for(const e of['touchend','pointerup','click','keydown'])addEventListener(e,()=>{if(ac&&!held&&ac.state!='running')ac.resume().catch(()=>0)},true);
 return{state:()=>ac&&ac.state,init(){session();held=false;if(ac){ac.resume();return}ac=new(window.AudioContext||window.webkitAudioContext)();const cp=ac.createDynamicsCompressor();cp.connect(ac.destination);mg=ac.createGain();sg=ac.createGain();mg.gain.value=.55*mv;sg.gain.value=.8*mv;mg.connect(cp);const lp=(f,q)=>{const n=ac.createBiquadFilter();n.type='lowpass';n.frequency.value=f;n.Q.value=q;n.connect(mg);return n};lead=lp(3600,1.2);bass=lp(620,3);sg.connect(cp);noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;timer=setInterval(tick,40)},
 music(c){cfg=c;step=0;if(ac)next=ac.currentTime+.1},hold(v){held=!!v;if(sil)v?sil.pause():sil.play().catch(()=>0);if(ac)v?ac.suspend():ac.resume()},mute(v){mv=v?0:1;if(ac){mg.gain.value=.55*mv;sg.gain.value=.8*mv}},
 fx(k,v=0){if(!ac)return;const t=ac.currentTime+.005,o=(...a)=>osc(a[0],t+(a[5]||0),a[1],a[2],a[3],sg,a[4]);
  if(k=='jump')o(300,.2,.13,'triangle',720);if(k=='bounce')o(180,.35,.22,'triangle',980);if(k=='land')nz(t,.08,.14,500,.8,sg);
  if(k=='gift'){const f=880*2**(Math.min(v,12)/12);o(f,.16,.12);o(f*1.5,.28,.12,'sine',0,.07)}
  if(k=='hit'){o(420,.4,.2,'sawtooth',90);nz(t,.2,.2,700,.7,sg)}if(k=='stomp'){o(500,.16,.2,'square',120);nz(t,.1,.2,300,.7,sg)}
  if(k=='cp')[523,659,784,1047].forEach((f,i)=>o(f,.3,.12,'sine',0,i*.08));if(k=='life')[659,784,988,1319].forEach((f,i)=>o(f,.25,.12,'triangle',0,i*.07));
  if(k=='howl')for(const[f,q]of[[392,0],[494,.28]]){o(f*.75,.45,.13,'triangle',f*1.5,q);o(f*1.5,1.1,.13,'triangle',f*1.05,q+.4);o(f*3,.9,.03,'sine',f*2.1,q+.4)}
  if(k=='bell')for(const q of[0,.14]){o(2093,.4,.1,'sine',0,q);o(2637,.35,.07,'sine',0,q)}
  if(k=='bark')for(const q of[0,.2]){o(v?760:520,.11,.24,'sawtooth',v?380:240,q);nz(t+q,.09,.18,v?1500:1000,1.2,sg)}
  if(k=='win')[523,523,523,659,784,784,1047].forEach((f,i)=>{o(f,.35,.15,'triangle',0,[0,.13,.26,.39,.58,.76,.94][i]);o(f/2,.35,.1,'square',0,[0,.13,.26,.39,.58,.76,.94][i])});if(k=='over')[392,349,311,262].forEach((f,i)=>o(f,.4,.15,'triangle',0,i*.24));if(k=='crack')nz(t,.25,.16,900,.6,sg)}}})();
