/* Musique et bruitages originaux, synthétisés en direct */
const Snd=(()=>{let ac,mg,sg,mv=1,timer=0,step=0,next=0,cfg=null,noise;
 const S='c d e f g a b'.split(' '),SE=[0,2,4,5,7,9,11];
 const A='e5 g5 - e5 c6 - g5 -|a5 - g5 e5 - c5 e5 -|f5 a5 - f5 c6 - a5 -|b5 - a5 g5 - d5 g5 -|e5 g5 - c6 e6 - d6 c6|a5 - c6 a5 - e5 - -|f5 - a5 d6 - c6 a5 -|g5 b5 d6 - c6 - - -',
 M='a5 - - c6 - a5 f5 -|b5 - - d6 - b5 g5 -|g5 - b5 - e6 - d6 b5|c6 - a5 - e5 - - -|a5 c6 f6 - e6 - c6 -|b5 d6 g6 - f6 - d6 -|e6 - c6 - g5 a5 b5 -|c6 - - - g5 - - -',
 CA=[0,5,3,4,0,5,1,4],CB=[3,4,2,5,3,4,0,0],mel=[A,A,M,A].join('|').split('|').join(' ').split(' '),ch=[...CA,...CA,...CB,...CA];
 const deg=(d,o,min)=>{const k=((d%7)+7)%7;return 12*(o+1+Math.floor(d/7))+SE[k]-(min&&(k==2||k==5)?1:0)},hz=(m,tr)=>440*2**((m+tr-69)/12);
 function osc(f,t,d,g,type='sine',dst=mg,f2){const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(g,t+.006);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(dst);o.start(t);o.stop(t+d+.02)}
 function nz(t,d,g,f,q=1,dst=mg,type='bandpass'){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise;b.type=type;b.frequency.value=f;b.Q.value=q;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(a).connect(dst);s.start(t,Math.random()*.5,d+.02)}
 function play(i,t){const{tr,min}=cfg,b=Math.floor(i/8)%32,s=i%8,n=mel[(b*8+s)%mel.length],e=60/cfg.bpm/2,c=ch[b];
  if(n!='-'){const m=hz(deg(S.indexOf(n[0]),+n[1],min),tr);osc(m,t,.5,.13);osc(m*2,t,.32,.045);osc(m*4,t,.12,.02);if(b>=16)osc(m/2,t,e*1.6,.035,'triangle')}
  if(s%4==0)osc(hz(deg(c+(s==4?4:0),2,min),tr),t,e*1.8,.2,'triangle');
  if(s%2==1)[0,2,4].forEach(k=>osc(hz(deg(c+k,4,min),tr),t,.13,.03,'square'));
  if(s%4==0)osc(130,t,.13,.26,'sine',mg,45);if(s%4==2)nz(t,.11,.1,1900,.7);nz(t,.05,s%2?.035:.075,7800,2.5)}
 function tick(){if(!cfg||!ac)return;if(next<ac.currentTime-.3)next=ac.currentTime+.05;while(next<ac.currentTime+.16){play(step,next);const e=60/cfg.bpm/2;next+=step%2?e*.86:e*1.14;step++}}
 /* iPhone : sans cela, le mode silencieux coupe le son des jeux web */
 let sil,held=false;function session(){try{if(navigator.audioSession){navigator.audioSession.type='playback';return}}catch(_){}
  if(!/iP(hone|ad|od)/.test(navigator.userAgent)&&!(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1))return;
  if(!sil){const n=4000,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),w=(o,t)=>[...t].forEach((c,i)=>b[o+i]=c.charCodeAt(0));w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);sil=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));sil.loop=true}sil.play().catch(()=>0)}
 for(const e of['touchend','pointerup','click','keydown'])addEventListener(e,()=>{if(ac&&!held&&ac.state!='running')ac.resume().catch(()=>0)},true);
 return{state:()=>ac&&ac.state,init(){session();held=false;if(ac){ac.resume();return}ac=new(window.AudioContext||window.webkitAudioContext)();const cp=ac.createDynamicsCompressor();cp.connect(ac.destination);mg=ac.createGain();sg=ac.createGain();mg.gain.value=.55*mv;sg.gain.value=.8*mv;mg.connect(cp);sg.connect(cp);noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;timer=setInterval(tick,40)},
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
