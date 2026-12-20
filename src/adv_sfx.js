/* ===================================================================
   MODO AVENTURA — SONS
   Cada evento mistura um som do pacote (cortado seco) com uma camada
   sintetizada (peso do golpe, brilho das moedas, rangido do baú) e
   varia o tom um pouco, para nunca soar repetido.
   =================================================================== */
let NOISE=null;
function noiseBuf(){if(NOISE||!AC)return NOISE;const n=AC.sampleRate;const b=AC.createBuffer(1,n,n);const d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return NOISE=b}
const SLAST={};
function vol(){return clamp(SAVE.opt.sfx==null?1:SAVE.opt.sfx,0,1)*(SAVE.mute?0:1)}
function smp(k,v=.4,rate=1){if(!AC||!SB[k])return;try{const s=AC.createBufferSource(),g=AC.createGain();s.buffer=SB[k];s.playbackRate.value=rate;g.gain.value=v*vol();s.connect(g);g.connect(AC.destination);s.start()}catch(e){}}
// camadas sintetizadas
function thump(f0=140,f1=45,d=.13,v=.5){if(!AC)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v*vol(),t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}
function nz(d=.12,v=.3,type='lowpass',f=900,f2=null,q=1){if(!AC)return;const t=AC.currentTime,s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf();fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);fl.Q.value=q;g.gain.setValueAtTime(v*vol(),t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(g);g.connect(AC.destination);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
function chime(f=1568,d=.18,v=.18,type='sine'){if(!AC)return;const t=AC.currentTime;for(const [m,a] of [[1,1],[2.01,.35],[3.02,.12]]){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a*vol(),t+.004);g.gain.exponentialRampToValueAtTime(.001,t+d*(m===1?1:.6));o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}}
function creak(){if(!AC)return;const t=AC.currentTime,o=AC.createOscillator(),fl=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(70,t);o.frequency.linearRampToValueAtTime(120,t+.22);o.frequency.linearRampToValueAtTime(60,t+.32);fl.type='bandpass';fl.frequency.value=700;fl.Q.value=6;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22*vol(),t+.03);g.gain.linearRampToValueAtTime(0,t+.34);o.connect(fl);fl.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.36)}
let coinCombo=0,coinT=0;
const NOTES=[1047,1175,1319,1568,1760,2093,2349,2637];
function sfxA(k,o={}){if(!AC||SAVE.mute)return;if(AC.state==='suspended')AC.resume();const now=AC.currentTime;const gap={hit:.035,sw:.06,kill:.04,coin:.03,poof:.05,ehit:.06,step:.12}[k]||.05;if(SLAST[k]&&now-SLAST[k]<gap)return;SLAST[k]=now;
 const r=(a=.08)=>1+rnd(-a,a);
 switch(k){
  case 'sw':smp(pick(['a_sw1','a_sw2','a_sw3']),.28,r(.1)*(o.big?.85:1));nz(.12,.1,'bandpass',2400,900,1.5);break;
  case 'hit':smp(pick(['a_hit1','a_hit2','a_hit3']),o.crit?.5:.34,r()*(o.crit?.85:1));thump(o.crit?190:150,40,o.crit?.18:.11,o.crit?.6:.42);nz(.06,.18,'highpass',2500);if(o.crit)chime(2637,.2,.08,'triangle');break;
  case 'kill':smp('a_kill',.3,r());thump(110,35,.16,.4);break;
  case 'poof':nz(.22,.22,'lowpass',1800,200);break;
  case 'ehit':smp('a_ehit',.25,r());break;
  case 'hurt':smp('a_hurt',.5,r(.05));thump(120,50,.2,.5);nz(.15,.2,'lowpass',1200,300);break;
  case 'roll':smp('a_roll',.32,r(.1));nz(.2,.12,'bandpass',800,2400,1.2);break;
  case 'bow':smp('a_bow',.6,r(.06));{const t=AC.currentTime,os=AC.createOscillator(),g=AC.createGain();os.type='triangle';os.frequency.setValueAtTime(330,t);os.frequency.exponentialRampToValueAtTime(140,t+.12);g.gain.setValueAtTime(.18*vol(),t);g.gain.exponentialRampToValueAtTime(.001,t+.15);os.connect(g);g.connect(AC.destination);os.start(t);os.stop(t+.16)}nz(.1,.12,'highpass',3000);break;
  case 'coin':{if(performance.now()-coinT>700)coinCombo=0;coinT=performance.now();const f=NOTES[Math.min(NOTES.length-1,coinCombo++)];chime(f,.22,.14);smp('a_coin',.12,1+coinCombo*.03);break}
  case 'gold':smp('a_gold',.35);chime(2093,.3,.1);break;
  case 'chest':creak();setTimeout(()=>{smp('a_open',.5);chime(1568,.4,.12);setTimeout(()=>chime(2093,.5,.1),90);setTimeout(()=>chime(2637,.6,.08),180)},230);break;
  case 'rare':smp('a_rare',.5);break;
  case 'uniq':smp('a_uniq',.55);chime(1319,.8,.1,'triangle');setTimeout(()=>chime(1976,.9,.1,'triangle'),120);break;
  case 'secret':smp('a_secret',.55);break;
  case 'pot':smp('a_pot',.35,r(.12));nz(.14,.3,'highpass',1800);break;
  case 'stone':thump(90,30,.4,.45);nz(.5,.25,'lowpass',500,120);break;
  case 'lvl':smp('a_lvl',.55);break;
  case 'alert':smp('a_alert',.5);thump(80,30,.5,.5);break;
  case 'boss':smp('a_boss',.55);thump(60,25,.9,.6);nz(.9,.2,'lowpass',400,80);break;
  case 'fire':smp('a_fire',.35,r());break;
  case 'ice':smp('a_ice',.35,r());chime(2349,.25,.06);break;
  case 'magic':smp('a_magic',.35,r());break;
  case 'heal':smp('a_heal',.45);chime(1319,.35,.08);break;
  case 'portal':smp('a_portal',.45);break;
  case 'explo':smp('a_explo',.45,r());thump(100,28,.35,.6);break;
  case 'water':smp('a_water',.35,r());break;
  case 'bell':smp('a_bell',.4);break;
  case 'success':smp('a_success',.6);break;
  case 'step':nz(.05,.04,'lowpass',600);break;
  default:sfx(k)}}
// som ambiente em loop (vento, rio, chuva…) por baixo da música
const AMB=new Audio();AMB.loop=true;AMB.volume=.35;let ambKey='';
function playAmb(k){if(!k||!SAVE.music){AMB.pause();ambKey='';return}if(k===ambKey&&!AMB.paused)return;ambKey=k;AMB.src=assetURL('music/'+k+'.ogg');AMB.currentTime=0;const p=AMB.play();if(p)p.catch(()=>{ambKey=''})}
function stopAmb(){AMB.pause();ambKey=''}
