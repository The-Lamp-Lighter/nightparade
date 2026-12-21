// ===== Abertura da F4RS1DE // 0 =====
// A logo (vetorizada de verdade em tools/make_splash_art.py) aparece no "papel" com o mapa topográfico,
// as letras são carimbadas uma a uma e, no fim, a noite cai: o papel vira o roxo do Night Parade,
// a lua fica dourada e o sino do templo toca. Toque (ou botão voltar) pula.
/*SPLASH_ART*/
let SPLASH_ON=false,SPLASH_RES=null,SPLASH_P=Promise.resolve();
function splashEnd(fast){
  const d=document.getElementById('splash');if(!d||d.__end)return;d.__end=1;SPLASH_ON=false;
  d.style.transition='opacity '+(fast?'.15s':'.35s')+' ease-in';d.style.opacity='0';
  setTimeout(()=>{d.remove();if(SPLASH_RES){const r=SPLASH_RES;SPLASH_RES=null;r()}},fast?200:400);
}
function splashStart(){
  let off=false;try{off=navigator.webdriver&&!/[?&]splash=1/.test(location.search)}catch(e){}
  if(off)return;
  SPLASH_P=new Promise(r=>{SPLASH_RES=r});setTimeout(()=>{if(SPLASH_RES){const r=SPLASH_RES;SPLASH_RES=null;r()}},7000);
  const A=SPLASH_ART,sv=(k,cls,extra)=>{const v=A[k],b=v.vb,ds=Array.isArray(v.d)?v.d:[v.d];
    return`<svg class="${cls}" viewBox="0 0 ${b[2]} ${b[3]}" style="aspect-ratio:${b[2]}/${b[3]}" shape-rendering="geometricPrecision">${extra||''}${ds.map((p,i)=>`<path class="g" style="--i:${i}" fill-rule="evenodd" d="${p}"/>`).join('')}</svg>`};
  const PAT='<defs><pattern id="sphf" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="6" height="6"/><rect x="6" y="6" width="6" height="6"/></pattern></defs>';
  document.head.insertAdjacentHTML('beforeend',`<style>
#splash{--paper:#f3f2ef;--ink:#0e1116;--gr:#6b7280;--ln:rgba(14,17,22,.09);--moon:#0e1116;position:fixed;top:0;bottom:0;left:50%;width:var(--sw,100vw);margin-left:calc(var(--sw,100vw)/-2);z-index:10000;background:var(--paper);display:flex;align-items:center;justify-content:center;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none;transition:background-color .6s steps(6)}
#splash.night{--paper:#120d1c;--ink:#f6efd9;--gr:#9a8fd4;--ln:rgba(154,143,212,.17);--moon:#ffcf4a}
#splash .topo{position:absolute;inset:-4%;background:var(--ln);-webkit-mask:url(${A.topo}) center/cover no-repeat;mask:url(${A.topo}) center/cover no-repeat;opacity:0;will-change:opacity}
#splash.go .topo{animation:sptopo 1.2s ease-out both}
@keyframes sptopo{0%{opacity:0}30%{opacity:1}100%{opacity:1}}
#splash:after{content:"";position:absolute;inset:0;background:radial-gradient(circle at 50% 46%,transparent 40%,rgba(0,0,0,.18) 100%);pointer-events:none}
#splash .grain{position:absolute;inset:0;pointer-events:none;opacity:.5;background:repeating-linear-gradient(180deg,rgba(0,0,0,.035) 0 1px,transparent 1px 3px)}
#splash .lk{position:relative;width:calc(var(--sw,100vw)*.88);display:flex;flex-direction:column;gap:3.2%}
#splash .lk svg{display:block;overflow:visible}
#splash .g{fill:var(--ink);transition:fill .6s steps(6)}
#splash .moon{width:17%;margin-bottom:5%}
#splash .moon .g{fill:var(--moon)}
#splash.night .moon{filter:drop-shadow(0 0 7px rgba(255,200,70,.75)) drop-shadow(0 0 22px rgba(255,190,60,.45))}
#splash .nm{width:100%}
#splash .row{display:flex;justify-content:space-between;align-items:flex-end}
#splash .tag{width:37.5%}
#splash .sz{width:41%}
#splash .sz .g{fill:var(--gr)}
#splash .sz path.g{fill:url(#sphf);color:var(--gr)}
#splash .sz pattern rect{fill:var(--gr);transition:fill .6s steps(6)}
/* carimbo: cada letra cai, bate e assenta */
#splash .nm .g{opacity:0;transform-box:fill-box;transform-origin:50% 100%}
#splash.go .nm .g{animation:spst .3s steps(5) both;animation-delay:calc(.62s + var(--i)*.13s)}
@keyframes spst{0%{opacity:0;transform:translateY(-16%) scaleY(1.18)}30%{opacity:1;transform:translateY(0) scaleY(.9)}60%{transform:scaleY(1.04)}100%{opacity:1;transform:none}}
#splash .moon .g{opacity:0}
#splash.go .moon{animation:spmoon .55s steps(9) .2s both}
#splash.go .moon .g{opacity:1}
@keyframes spmoon{0%{clip-path:inset(-60px 100% -60px 0)}100%{clip-path:inset(-60px -60px -60px -60px)}}
#splash .sz .g{opacity:0}
#splash.go .sz .g{animation:spsl .22s steps(4) both;animation-delay:calc(1.65s + var(--i)*.12s)}
@keyframes spsl{0%{opacity:0;transform:translateX(-30%)}50%{opacity:1}100%{opacity:1;transform:none}}
#splash .sz .g{transform-box:fill-box}
#splash .tag .g{opacity:1}
#splash .tag{clip-path:inset(0 100% 0 0)}
#splash.go .tag{animation:sptg .6s steps(14) 1.95s both}
@keyframes sptg{to{clip-path:inset(0 0 0 0)}}
#splash .scan{position:absolute;top:0;bottom:0;width:2px;left:0;background:var(--ink);opacity:0;box-shadow:0 0 0 1px transparent}
#splash.go .scan{animation:spscan 1.1s cubic-bezier(.5,0,.3,1) .55s both}
@keyframes spscan{0%{opacity:.0;left:0}8%{opacity:.5}92%{opacity:.5}100%{opacity:0;left:100%}}
#splash .tick{position:absolute;left:0;right:0;top:50%;height:2px;background:var(--moon);opacity:0;transform:scaleX(0);box-shadow:0 0 22px 5px rgba(255,200,70,.55)}
#splash.night .tick{animation:sptk .7s ease-out both}
@keyframes sptk{0%{opacity:1;transform:scaleX(0)}55%{opacity:1;transform:scaleX(1)}100%{opacity:0;transform:scaleX(1)}}
</style>`);
  const d=document.createElement('div');d.id='splash';d.className='notr';
  d.innerHTML=`<div class="topo"></div><div class="grain"></div><div class="tick"></div>
  <div class="lk">${sv('moon','moon')}<div style="position:relative">${sv('name','nm')}<div class="scan"></div></div>
  <div class="row">${sv('tag','tag')}${sv('sz','sz',PAT)}</div></div>`;
  document.body.appendChild(d);
  const fitW=()=>d.style.setProperty('--sw',Math.min(innerWidth,innerHeight*.62)+'px');fitW();addEventListener('resize',fitW);
  SPLASH_ON=true;
  const K=1;  // escala de tempo (1 = ritmo normal, ~4s como logos de jogos mobile)
  let done=0,t0=0,night=0,FZ=null;try{const m=location.search.match(/[?&]t=([\d.]+)/);if(m)FZ=+m[1]}catch(e){}  // ?splash=1&t=1.5 congela num instante (para conferir o visual)
  // ---- som (sintetizado) ----
  let au=null,mg=null;
  try{if(!SAVE.mute&&FZ===null){audioInit();au=AC;if(au){mg=au.createGain();mg.connect(au.destination)}}}catch(e){}
  const vol=()=>{try{return clamp(SAVE.opt.sfx,0,1)}catch(e){return .8}};
  const kill=()=>{try{if(mg)mg.gain.setTargetAtTime(0,au.currentTime,.03)}catch(_){}};
  const skip=()=>{done=1;kill();splashEnd(true)};
  d.addEventListener('pointerdown',e=>{e.stopPropagation();skip()},true);d.__skip=skip;
  function tone(f,t,dur,type,g,f2){if(!au)return;const o=au.createOscillator(),gn=au.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(g*vol(),t+.006);gn.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(gn);gn.connect(mg);o.start(t);o.stop(t+dur+.02)}
  function noise(t,dur,type,f0,f1,g,q){if(!au)return;const n=Math.floor(au.sampleRate*dur),b=au.createBuffer(1,n,au.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;const s=au.createBufferSource(),fl=au.createBiquadFilter(),gn=au.createGain();s.buffer=b;fl.type=type;fl.Q.value=q||1;fl.frequency.setValueAtTime(f0,t);if(f1)fl.frequency.exponentialRampToValueAtTime(f1,t+dur);gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(g*vol(),t+Math.min(.01,dur/3));gn.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl);fl.connect(gn);gn.connect(mg);s.start(t)}
  function bell(t,f,g){for(const [m,a,dc] of [[1,1,2.4],[2.01,.45,1.6],[2.76,.5,1.2],[4.1,.22,.8],[5.4,.14,.6]])tone(f*m,t,dc,'sine',g*a)}
  const SC=[392,415.3,523.3,587.3,622.3,784,830.6];    // escala "in" (som de templo)
  function playAll(){
    if(!au||done||!mg)return;const t=au.currentTime+.03;
    tone(330,t+(.2)*K,.5,'sine',.1,494);tone(988,t+(.45)*K,.5,'sine',.04);        // a lua nasce
    for(let i=0;i<7;i++){const x=t+(.62+i*.13+.05)*K;                           // carimbos
      noise(x,.07,'lowpass',900,300,.32);tone(SC[i],x,.16,'triangle',.13);tone(SC[i]*2,x,.06,'square',.025)}
    noise(t+(.6)*K,1.0,'bandpass',500,3800,.03,2);                              // varredura
    tone(1244,t+(1.67)*K,.07,'square',.04);tone(1244,t+(1.79)*K,.07,'square',.04);tone(311,t+(1.9)*K,.2,'triangle',.1);
    for(let i=0;i<14;i++)noise(t+(1.95+i*.043)*K,.025,'highpass',5000,null,.045);  // "GAME STUDIO" digitando
    noise(t+(2.2)*K,.32,'bandpass',300,3200,.09,2);tone(520,t+(2.3)*K,.55,'sine',.07,110);   // a noite cai
    bell(t+(2.52)*K,196,.34);tone(55,t+(2.52)*K,.7,'sine',.5,40);                    // sino do templo
    tone(1568,t+(2.6)*K,1.1,'sine',.028);
  }
  const begin=()=>{if(d.__b||done)return;d.__b=1;d.classList.add('go');d.getAnimations({subtree:true}).forEach(x=>{try{x.playbackRate=1/K}catch(_){}});t0=performance.now();playAll();requestAnimationFrame(frame)};
  function frame(){
    if(done||!document.getElementById('splash'))return;
    if(FZ!==null){document.getAnimations().forEach(a=>{try{a.pause();a.currentTime=FZ*1000}catch(_){}});d.classList.toggle('night',FZ>=2.5);requestAnimationFrame(frame);return}
    const t=(performance.now()-t0)/1000;
    if(t>=2.5*K&&!night){night=1;d.classList.add('night');d.getAnimations({subtree:true}).forEach(x=>{try{x.playbackRate=1/K}catch(_){}})}
    if(t>=4.0*K){done=1;splashEnd();return}
    requestAnimationFrame(frame);
  }
  const pre=new Promise(r=>{try{const im=new Image();im.src=A.topo;(im.decode?im.decode():Promise.reject()).then(r,r)}catch(e){r()}});const lim=new Promise(r=>setTimeout(r,500));
  const go0=()=>Promise.race([pre,lim]);
  go0().then(()=>{
  if(au&&au.state==='suspended'){let ok=0;au.resume().then(()=>{if(!ok){ok=1;begin()}}).catch(()=>{});setTimeout(()=>{if(!ok){ok=1;au=null;begin()}},120)}
  else begin();
  });
}
splashStart();
