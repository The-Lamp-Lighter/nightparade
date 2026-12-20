/* ===================================================================
   MODO AVENTURA — HUD, mapa, acampamento, inventário, mercador
   e telas gerais (início, carregamento, sair)
   =================================================================== */
(function injectCss(){const st=document.createElement('style');st.textContent=`
#advhud{position:absolute;inset:0;pointer-events:none;display:none;padding:calc(env(safe-area-inset-top) + 6px) 8px 0}
#advhud.on{display:block}
.atop{position:absolute;left:8px;top:calc(env(safe-area-inset-top) + 6px);right:104px}
.ahp{display:flex;align-items:center;gap:4px}.ahp>img{width:16px;height:14px}
.hpbar{flex:1;height:14px;border:2px solid #000;background:#3a1418;position:relative;box-shadow:inset 0 0 0 1px #6a2a2a}
.hpbar i{display:block;height:100%;width:100%;background:linear-gradient(180deg,#ff9a8a 0 30%,#d83a3a 30% 75%,#a82828 75%);transition:width .15s}
.hpbar b{position:absolute;inset:0;text-align:center;font:9px NP;line-height:12px;color:#fff;text-shadow:1px 1px 0 #000}
#alives{display:flex;gap:1px}#alives img{width:11px;height:10px}
#aobj{margin-top:5px;font:9px NP;color:#ffe9b0;text-shadow:1px 1px 0 #000,-1px 0 0 #000;background:rgba(10,6,18,.55);border-left:3px solid #ffcf4a;padding:4px 6px;display:inline-block;max-width:100%}
.arow{display:flex;gap:8px;margin-top:5px;font:9px NP;color:#fff;text-shadow:1px 1px 0 #000}.arow span{display:flex;align-items:center;gap:2px}.arow img{width:11px;height:11px}
#amini{position:absolute;right:8px;top:calc(env(safe-area-inset-top) + 6px);width:88px;height:88px;border:2px solid #000;box-shadow:inset 0 0 0 2px #4a3a66,0 0 0 1px #4a3a66;background:#0c0814;pointer-events:auto;image-rendering:pixelated}
#apause{position:absolute;right:100px;top:calc(env(safe-area-inset-top) + 64px);pointer-events:auto;width:34px;height:30px;min-height:0;padding:0;font:18px NP}
#abossw{position:absolute;left:10%;right:10%;top:calc(env(safe-area-inset-top) + 104px);display:none;text-align:center}#abossw.on{display:block}
#abossn{font:9px NP;color:#ffb3a8;text-shadow:1px 1px 0 #000;margin-bottom:2px}#abossw .b{height:8px;border:2px solid #000;background:#140c1e}#abossw .b i{display:block;height:100%;background:linear-gradient(180deg,#ff9a8a 0 30%,#d8302a 30%)}
.abtn{position:absolute;pointer-events:auto;border-radius:50%;padding:0;min-height:0;display:flex;align-items:center;justify-content:center;background:rgba(36,27,51,.78);border:2px solid #000;box-shadow:inset 0 0 0 2px rgba(255,255,255,.25),0 3px 0 rgba(0,0,0,.5);touch-action:none;overflow:hidden}
.abtn img{width:60%;height:60%;pointer-events:none}.abtn:active,.abtn.dn{transform:scale(.92);background:rgba(80,60,110,.85)}
.abtn .cdv{position:absolute;left:0;right:0;bottom:0;height:0;background:rgba(0,0,0,.62);pointer-events:none}
.abtn em{position:absolute;bottom:3px;right:6px;font:9px NP;font-style:normal;color:#fff;text-shadow:1px 1px 0 #000}
.abtn.lg{width:78px;height:78px;right:14px;bottom:calc(env(safe-area-inset-bottom) + 26px);background:rgba(160,60,40,.8)}
.abtn.md{width:56px;height:56px;right:98px;bottom:calc(env(safe-area-inset-bottom) + 20px)}
.abtn.sm{width:44px;height:44px}
#aroll{right:22px;bottom:calc(env(safe-area-inset-bottom) + 116px)}
#apot{right:74px;bottom:calc(env(safe-area-inset-bottom) + 92px)}
#aart0{right:122px;bottom:calc(env(safe-area-inset-bottom) + 82px)}#aart1{right:128px;bottom:calc(env(safe-area-inset-bottom) + 132px)}#aart2{right:80px;bottom:calc(env(safe-area-inset-bottom) + 146px)}
.abtn.pop{animation:pop .35s}@keyframes pop{0%{transform:scale(1.25);box-shadow:0 0 0 4px #ffcf4a}100%{transform:scale(1)}}
#ause{right:16px;bottom:calc(env(safe-area-inset-bottom) + 170px);width:auto;height:40px;border-radius:20px;padding:0 12px 0 6px;gap:4px;display:none;background:rgba(232,165,42,.92);font:9px NP;color:#2a1608}
#ause.on{display:flex;animation:pop .3s}#ause img{width:24px;height:24px}
#adlg{position:absolute;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom) + 14px);display:none;gap:10px;align-items:flex-start;background:rgba(20,12,30,.95);border:2px solid #000;box-shadow:inset 0 0 0 2px #ffcf4a;padding:10px;pointer-events:auto}
#adlg.on{display:flex;animation:dlgin .25s ease-out}@keyframes dlgin{from{transform:translateY(20px);opacity:0}}
#adlg img{width:56px;height:56px;border:2px solid #000;background:#3a2c52;flex:none}#adlg b{font:18px NP;color:#ffcf4a}#adlg p{margin:3px 0;font-size:14px;line-height:1.45}#adlg small{color:var(--mut);font-size:11px}
#amap{position:absolute;inset:0;background:rgba(8,5,14,.94);display:none;pointer-events:auto;flex-direction:column;align-items:center;justify-content:center;padding:20px}#amap.on{display:flex}
#amap canvas{max-width:100%;max-height:78%;image-rendering:pixelated;border:2px solid #000;box-shadow:0 0 0 2px #4a3a66}#amap p{font:9px NP;color:var(--mut)}#amap h2{margin:0 0 10px}
.modes{display:grid;gap:10px;margin-top:6px}
.mode{position:relative;display:flex;align-items:flex-end;min-height:122px;border:2px solid #000;box-shadow:inset 0 0 0 2px var(--line),0 5px 0 #000;cursor:pointer;overflow:hidden;background-size:cover;background-position:center;image-rendering:pixelated}
.mode:active{transform:translateY(3px);box-shadow:inset 0 0 0 2px var(--line),0 2px 0 #000}
.mode .mt{position:relative;width:100%;padding:28px 12px 10px;background:linear-gradient(180deg,rgba(10,6,18,0),rgba(10,6,18,.92) 55%)}
.mode b{display:block;font:27px NP;color:#fff;text-shadow:2px 2px 0 #000}.mode span{font-size:13px;color:#e2dbee}
.mode .tag{position:absolute;top:8px;left:8px;font:9px NP;padding:3px 6px;background:#ffcf4a;color:#2a1608;border:2px solid #000}
.mode.adv{box-shadow:inset 0 0 0 2px #6fe07a,0 5px 0 #000}.mode.adv .tag{background:#6fe07a}
.grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:10px}.grid3 button{min-height:52px;padding:6px 4px 9px;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:9px}.grid3 button img{width:22px;height:22px}
#ovl.camp{display:flex;flex-direction:column;background:none}#ovl.camp>*{flex:none}
#ldscr{position:absolute;inset:0;z-index:50;background:#0c0814;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px;text-align:center;transition:opacity .35s}
#ldscr.out{opacity:0;pointer-events:none}
#ldscr .lart{width:min(260px,70vw);aspect-ratio:1;border:3px solid #000;box-shadow:0 0 0 2px #4a3a66,0 0 40px rgba(255,180,80,.15);image-rendering:pixelated;background-size:cover;background-position:center;position:relative;overflow:hidden}
#ldscr .lart::after{content:'';position:absolute;inset:0;background:radial-gradient(circle at 50% 40%,transparent 40%,rgba(12,8,20,.85))}
#ldscr h2{margin:6px 0 0;font:36px/1 NP}#ldscr .lsub{font:18px NP;color:var(--mut)}
#ldscr .lbar{width:min(260px,70vw);height:10px;border:2px solid #000;background:#140c1e;box-shadow:inset 0 0 0 1px #4a3a66}#ldscr .lbar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffb83a,#fff0a8);transition:width .6s ease-out}
#ldscr .ltip{max-width:300px;font-size:13px;color:#cfc4e0;line-height:1.5;min-height:3em}
#ldscr canvas{width:64px;height:64px;image-rendering:pixelated}
.inv2{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}
.it{position:relative;aspect-ratio:1;background:#1a1226;border:2px solid #000;box-shadow:inset 0 0 0 2px var(--rc,#4a3a66);display:flex;align-items:center;justify-content:center;cursor:pointer}
.it img{width:62%;height:62%;object-fit:contain}.it.eq::before{content:'E';position:absolute;left:3px;top:2px;font:9px NP;color:#ffcf4a;text-shadow:1px 1px 0 #000}
.it b{position:absolute;right:3px;bottom:1px;font:9px NP;color:#fff;text-shadow:1px 1px 0 #000}.it.sel{outline:2px solid #fff}.it .nwd{position:absolute;right:3px;top:3px;width:6px;height:6px;background:#8ff0b0;border:1px solid #000}
.eqrow{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px}
.eqs{aspect-ratio:1;background:#120c1c;border:2px dashed #4a3a66;display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative}.eqs img{width:60%;height:60%;object-fit:contain}.eqs small{position:absolute;bottom:1px;font:9px NP;color:var(--mut)}
.idet{margin-top:10px}.idet .nm{font:27px/1 NP}.idet .rr{font:9px NP}.idet ul{margin:6px 0;padding-left:16px;font-size:13px;color:#e2dbee}
.ench{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:6px}.ench button{min-height:40px;font-size:9px;padding:5px 4px 8px;line-height:1.3}.ench button.on{box-shadow:inset 0 0 0 2px #b46af0,inset 0 -4px 0 #1a1226;color:#e8c8ff}.ench button small{display:block;font:11px system-ui;color:var(--mut)}
.wmap{position:relative;width:100%;aspect-ratio:3/4;border:3px solid #000;box-shadow:0 0 0 2px #6a4a2a;margin-top:6px;overflow:hidden}
.wmap canvas{width:100%;height:100%;image-rendering:pixelated;display:block}
.node{position:absolute;transform:translate(-50%,-50%);width:15%;aspect-ratio:1;border-radius:50%;border:3px solid #000;background-size:cover;background-position:center;cursor:pointer;box-shadow:0 0 0 2px #e8d8b0,0 4px 0 #000;image-rendering:pixelated}
.node.lock{filter:grayscale(1) brightness(.45)}.node.av{animation:pulse 1.6s infinite}.node.sel{box-shadow:0 0 0 3px #ffcf4a,0 4px 0 #000}
.node em{position:absolute;bottom:-14px;left:50%;transform:translateX(-50%);white-space:nowrap;font:9px NP;font-style:normal;color:#2a1608;background:#e8d8b0;border:2px solid #000;padding:1px 4px}
.node i{position:absolute;top:-6px;right:-6px;width:18px;height:18px;background:#6fe07a;border:2px solid #000;font:9px NP;font-style:normal;color:#000;display:flex;align-items:center;justify-content:center}
@keyframes pulse{50%{box-shadow:0 0 0 5px #ffcf4a,0 4px 0 #000}}
.choice2{position:relative;display:flex;gap:12px;align-items:center;background:linear-gradient(90deg,var(--cbg,#2a2040),#1e1630);border:2px solid #000;box-shadow:inset 0 0 0 2px var(--cc,#4a3a66),0 5px 0 #000;padding:10px 10px 10px 8px;margin-top:10px;cursor:pointer;opacity:0;transform:translateX(30px);animation:cin .34s ease-out forwards}
.choice2:active{transform:translateY(3px)!important;box-shadow:inset 0 0 0 2px var(--cc),0 2px 0 #000}
@keyframes cin{to{opacity:1;transform:none}}
.choice2 .ib{flex:none;width:58px;height:58px;border:2px solid #000;background:radial-gradient(circle,var(--cg,#6a5a8a) 0,#140c1e 72%);display:flex;align-items:center;justify-content:center}
.choice2 .ib img{width:44px;height:44px}.choice2 b{display:block;font:18px NP}.choice2 p{margin:3px 0 0;font-size:13px;color:#e2dbee}
.choice2 .tg{position:absolute;top:-9px;right:8px;font:9px NP;padding:2px 6px;border:2px solid #000;background:var(--cc,#4a3a66);color:#140c1e}
.lvpips{display:flex;gap:3px;margin-top:4px}.lvpips i{width:12px;height:5px;background:#140c1e;border:1px solid #000}.lvpips i.f{background:var(--cc)}.lvpips i.n{background:#fff;animation:blink .6s infinite alternate}
@keyframes blink{to{background:var(--cc)}}
.lvhead{text-align:center;margin-top:6px}.lvhead b{display:block;font:45px/1 NP;color:#ffcf4a;text-shadow:3px 3px 0 #a8641a,5px 5px 0 #000;animation:lvpop .5s ease-out}.lvhead span{font:18px NP;color:var(--mut)}
@keyframes lvpop{0%{transform:scale(.4);opacity:0}60%{transform:scale(1.15)}100%{transform:scale(1)}}
.chestbox{position:relative;height:130px;display:flex;align-items:center;justify-content:center}
.chestbox .ray{position:absolute;width:260px;height:260px;background:repeating-conic-gradient(rgba(255,230,150,.35) 0 10deg,transparent 10deg 30deg);border-radius:50%;animation:spin 6s linear infinite;mask:radial-gradient(circle,#000 20%,transparent 70%);-webkit-mask:radial-gradient(circle,#000 20%,transparent 70%)}
.chestbox img{position:relative;width:96px;height:96px;animation:shake .5s 2}@keyframes spin{to{transform:rotate(360deg)}}@keyframes shake{25%{transform:rotate(-6deg)}75%{transform:rotate(6deg)}}
`;document.head.appendChild(st)})();
/* ---------- tela de carregamento ---------- */
const TIPS=['Enxame: os ataques miram sozinhos. Concentre-se em andar e pegar almas.','Enxame: arma no nível 5 + o item certo = evolução no próximo baú.','Aventura: role (botão da bota) para passar pelos ataques sem levar dano.','Aventura: paredes rachadas escondem salas secretas. Bata nelas!','Aventura: itens Únicos brilham em dourado e já vêm com poderes especiais.','Aventura: gaste pontos de encantamento no Equipamento do acampamento.','Aventura: inimigos encantados brilham roxo e soltam itens melhores.','A conta sobe de nível jogando os dois modos.','Sobreviva numa lua para liberar a próxima. Depois da Lua de Sangue vêm os eclipses.','Toque no minimapa para abrir o mapa completo da masmorra.'];
let ldT=0,LOADING=false;
function showLoading(o,cb){if(LOADING)return;LOADING=true;let el=$('ldscr');if(el)el.remove();el=document.createElement('div');el.id='ldscr';
 el.innerHTML=`<div class="lart" style="background-image:url(${o.art||''})"></div><h2>${o.title||''}</h2><div class="lsub">${o.sub||''}</div><canvas width="32" height="32"></canvas><div class="lbar"><i></i></div><div class="ltip">${pick(TIPS)}</div>`;
 $('stage').appendChild(el);const c=el.querySelector('canvas'),g=c.getContext('2d');g.imageSmoothingEnabled=false;let fr=0;const spr='c_'+(o.spr||CH[SAVE.char].spr);
 const anim=setInterval(()=>{g.clearRect(0,0,32,32);const im=IMG[spr];if(im)g.drawImage(im,3*16,(fr++%4)*16,16,16,8,10,16,16)},110);
 requestAnimationFrame(()=>{el.querySelector('.lbar i').style.width='70%'});
 setTimeout(()=>{LOADING=false;try{cb()}catch(e){console.error(e)}el.querySelector('.lbar i').style.width='100%';setTimeout(()=>{el.classList.add('out');clearInterval(anim);setTimeout(()=>el.remove(),400)},280)},o.min||650)}
/* miniaturas para os cartões do menu */
function modeArt(kind){const [c,g]=cnv(120,70);
 if(kind==='horde'){const st=STAGES[0];const b=IMG.g_dgrass_base;for(let y=0;y<70;y+=16)for(let x=0;x<120;x+=16)g.drawImage(b,x,y);g.drawImage(IMG.d_bamboo,6,8);g.drawImage(IMG.d_bamboo,100,2);g.drawImage(IMG.d_tree,82,30);
  const mons=['m_Spirit','m_Slime','m_KappaGreen','m_LanternRed','m_Mushroom','m_Spirit2','m_Racoon','m_Slime','m_Spirit'];mons.forEach((m,i)=>{const a=i/mons.length*TAU;const x=60+Math.cos(a)*34,y=40+Math.sin(a)*20;g.drawImage(IMG[m],(x<60?3:2)*16,0,16,16,Math.round(x-8),Math.round(y-12),16,16)});g.drawImage(IMG.c_NinjaRed,0,64,16,16,52,30,16,16)}
 else{const f=IMG.fl_cobble;for(let y=0;y<70;y+=32)for(let x=0;x<120;x+=32)g.drawImage(f,x,y);g.fillStyle='#15121c';g.fillRect(0,0,120,4);for(let x=0;x<120;x+=16)g.drawImage(IMG.w_face_g,16,32,16,16,x,4,16,16);
  g.fillStyle='rgba(10,6,20,.35)';g.fillRect(0,20,120,50);
  const lit=(x,y,r,a)=>{const gl=g.createRadialGradient(x,y,0,x,y,r);gl.addColorStop(0,`rgba(255,200,110,${a})`);gl.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gl;g.fillRect(0,0,120,70)};lit(18,24,30,.45);lit(102,24,30,.45);lit(60,30,26,.5);
  g.drawImage(IMG.o_brazOn,10,14);g.drawImage(IMG.o_brazOn,94,14);g.drawImage(IMG.i_bigchest2,16,0,16,14,52,22,16,14);
  for(let k=0;k<5;k++){g.fillStyle='#fff6c0';g.fillRect(56+k*2,16-k%2*3,1,4)}
  g.drawImage(IMG.c_NinjaRed,3*16,0,16,16,34,24,16,16);g.drawImage(IMG.m_SkullBlue,2*16,0,16,16,76,24,16,16)}
 return c.toDataURL()}
let MODEART=null;
/* ---------- tela inicial (dois modos) ---------- */
H.menu=()=>{
 $('toast').classList.remove('on');r3Leave();stopAmb();mode='menu';screen='home';GK='menu';A=null;MB=null;hud.classList.remove('on');hideAdvHud();ovl.className='on menu';bg(1);playMus('menu');
 if(!PROFS.cur||!SAVE.profile.name){H.newProfile(true);return}
 if(!THUMBS)THUMBS=STAGES.map((_,i)=>stageThumb(i));if(!MODEART)MODEART={h:modeArt('horde'),a:modeArt('adv')};
 if(!heroOpen(SAVE.char))SAVE.char='akane';
 const P2=SAVE.profile;const newH=Object.keys(CH).filter(k=>CH[k].un&&heroOpen(k)&&!SAVE.seen[k]).length;const s=advSave();const nAch=Object.keys(SAVE.ach).length;
 ovl.innerHTML=`<div class="logo"><b>NIGHT<br>PARADE</b><span>Sobreviva ao desfile dos cem demônios</span></div>
 ${UPD?`<div class="card upd" onclick="H.applyUpd()"><img src="${icon('star')}" alt=""><div><b>Atualização pronta: versão ${UPD.version}</b><p>${UPD.notes||'Toque para reiniciar e aplicar.'}</p></div></div>`:''}
 ${APKUPD?`<div class="card upd" onclick="H.openApk()"><img src="${icon('helmet')}" alt=""><div><b>Novo aplicativo disponível</b><p>Esta mudança precisa de um APK novo. Toque para baixar.</p></div></div>`:''}
 <div class="pnl prof" onclick="H.profile()">${avatarImg(60)}<div style="flex:1"><b>${esc(P2.name)}</b><small>${titleName()}</small><div class="accbar"><i style="width:${Math.round(P2.xp/accNeed(P2.lvl)*100)}%"></i></div><small>Conta nível ${P2.lvl} · <span class="coins">${CI} ${SAVE.coins}</span></small></div></div>
 <h3>Escolha o modo</h3>
 <div class="modes">
  <div class="mode" style="background-image:url(${MODEART.h})" onclick="H.horde()"><span class="tag">ENXAME</span><div class="mt"><b>Enxame</b><span>Sobreviva 10 minutos à horda de yokais. Partidas rápidas, melhorias a cada nível.</span></div></div>
  <div class="mode adv" style="background-image:url(${MODEART.a})" onclick="H.adv()"><span class="tag">AVENTURA</span><div class="mt"><b>Aventura</b><span>Explore masmorras, resolva enigmas, ache baús e salas secretas. ${Object.keys(s.frags).length}/8 fragmentos.</span></div></div>
 </div>
 <div class="grid3"><button onclick="H.heroes('menu')"><img src="${face(CH[SAVE.char].spr)}" alt="">Heróis${newH?` (${newH})`:''}</button><button onclick="H.achievements()"><img src="${icon('star')}" alt="">Conquistas ${nAch}</button><button onclick="H.options('menu')"><img src="${icon('foco')}" alt="">Opções</button></div>
 <div class="row"><button class="red" onclick="H.exitAsk()" style="min-height:40px">Sair do jogo</button></div>
 <p class="ver">Night Parade v${GAME_VERSION} · arte e música: Ninja Adventure, de Pixel-boy e AAA (CC0)</p>`;ovl.scrollTop=0};
H.horde=()=>{sfx('click');screen='horde';mode='menu';GK='menu';bg(1);const dc=dailyCfg(),db=SAVE.daily[dc.dkey];
 ovl.innerHTML=`<h2>Enxame</h2><p class="hint" style="margin-top:-4px">A horda não para de crescer. Aguente até o amanhecer.</p>
 <div class="row"><button class="pri big" onclick="H.setup('run')">Jogar</button></div>
 <div class="row"><button class="big2" onclick="H.setup('inf')">Modo Infinito</button></div>
 <div class="card" onclick="H.daily()"><img src="${icon('sun')}" alt=""><div><b>Desafio do dia</b><p>${STAGES[dc.stage].n} · ${CH[dc.char].n} · ${moonName(dc.moon)} · ${MODS[dc.mod].n}: ${MODS[dc.mod].d}. Moedas +50%.</p><small>${db?'Seu melhor hoje: '+fmt(db)+(db>=300?' · concluído':''):'Aguente 5 minutos para concluir. Muda todo dia.'}</small></div></div>
 <div class="row"><button onclick="H.shop()">Santuário</button><button onclick="H.bestiary()">Bestiário</button></div>
 <div class="row"><button class="pri" onclick="H.menu()">Voltar</button></div>`;ovl.scrollTop=0};
H.exitAsk=()=>{sfx('click');screen='exit';ovl.innerHTML=`<div class="logo"><b>NIGHT<br>PARADE</b></div><h2 style="margin-top:20px">Sair do jogo?</h2><p class="hint" style="font-size:15px">Seu progresso já está salvo.</p><div class="row"><button onclick="H.menu()">Ficar</button><button class="red" onclick="H.exit()">Sair</button></div>`};
H.exit=()=>{save();let ok=false;try{if(HOST&&HOST.exit){HOST.exit();ok=true}}catch(e){}if(!ok){try{window.close()}catch(e){}setTimeout(()=>{ovl.innerHTML=`<div class="logo"><b>NIGHT<br>PARADE</b></div><h2 style="margin-top:20px">Até a próxima noite!</h2><p class="hint" style="font-size:15px">No navegador, é só fechar esta aba. Seu progresso está salvo.</p><div class="row"><button class="pri" onclick="H.menu()">Voltar ao jogo</button></div>`},150)}};
/* ---------- HUD da aventura ---------- */
function hideAdvHud(){const h=$('advhud');if(h)h.classList.remove('on')}
function buildAdvHud(){let h=$('advhud');if(!h){h=document.createElement('div');h.id='advhud';$('stage').insertBefore(h,$('toast'))}
 const s=advSave(),st=A.st;const mi=itemById(s.eq.melee);const mic=mi?baseOf(mi).ic:'wp_Katana';
 h.innerHTML=`<div class="atop"><div class="ahp"><img src="${ASSETS.i_heart.u}" alt=""><div class="hpbar"><i id="ahpb"></i><b id="ahpt"></b></div></div><div id="alives"></div><div id="aobj"></div><div class="arow"><span><img src="${ASSETS.i_coin.u}" alt=""><i id="acoin" style="font-style:normal">0</i></span><span id="akeys"></span></div></div>
 <canvas id="amini" width="44" height="44"></canvas><button id="apause">II</button>
 <div id="abossw"><div id="abossn"></div><div class="b"><i id="abossb"></i></div></div>
 ${[0,1,2].map(i=>{const it=itemById(s.eq['a'+i]);return`<button class="abtn sm" id="aart${i}" ${it?'':'style="opacity:.35"'}>${it?`<img src="${icon(ARTS[it.k].ic)}" alt="">`:''}<i class="cdv"></i></button>`}).join('')}
 <button class="abtn sm" id="apot"><img src="${ASSETS.i_lifepot.u}" alt=""><i class="cdv"></i></button>
 <button class="abtn sm" id="aroll"><img src="${icon('boot')}" alt=""><i class="cdv"></i></button>
 <button class="abtn md" id="arng"><img src="${ASSETS.wp_Bow.u}" alt=""><em id="aammo"></em><i class="cdv"></i></button>
 <button class="abtn lg" id="aatk"><img src="${ASSETS[mic]?ASSETS[mic].u:icon('katana')}" alt="" style="transform:rotate(45deg)"></button>
 <button class="abtn" id="ause"><img src="${icon('interact')}" alt=""><span>Usar</span></button>
 <div id="adlg"></div><div id="amap"><h2>Mapa</h2><canvas id="amapc"></canvas><p>Toque para fechar</p></div>`;
 const hold=(id,k)=>{const b=$(id);const on=e=>{e.preventDefault();e.stopPropagation();AIN[k]=true;b.classList.add('dn');audioInit()};const off=e=>{AIN[k]=false;b.classList.remove('dn')};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off);b.addEventListener('pointercancel',off)};
 hold('aatk','atk');hold('arng','rng');
 const tap=(id,fn)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioInit();fn()});
 tap('aroll',advRoll);tap('apot',advPotion);tap('aart0',()=>advArt(0));tap('aart1',()=>advArt(1));tap('aart2',()=>advArt(2));tap('ause',advUse);tap('amini',advMap);tap('apause',H.advPause);
 $('adlg').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();dlgNext()});$('amap').addEventListener('pointerdown',e=>{e.preventDefault();closeMap()});
 h.classList.add('on');advHudV={}}
let advHudV={},miniT=0;
function aset(id,k,v,prop){if(advHudV[k]===v)return;advHudV[k]=v;const el=$(id);if(!el)return;if(prop)el.style[prop]=v;else el.textContent=v}
function advHudUpdate(){const P=A.P,s=advSave();
 aset('ahpb','hpw',Math.max(0,P.hp/P.max*100).toFixed(1)+'%','width');aset('ahpt','hpt',Math.max(0,Math.ceil(P.hp))+' / '+P.max);aset('acoin','co',A.coins);aset('aammo','am',A.ammo);
 if(advHudV.lv!==A.lives){advHudV.lv=A.lives;$('alives').innerHTML=Array.from({length:3},(_,i)=>`<img src="${ASSETS.i_heart.u}" alt="" style="${i<A.lives?'':'filter:grayscale(1) brightness(.4)'}">`).join('')}
 aset('akeys','ky',P.keys?`🗝 ${P.keys}`:'');aset('aobj','ob',A.msg);
 const cd=(id,k,v,max)=>aset(id+'c',k,(max>0?clamp(v/max,0,1)*100:0).toFixed(0)+'%','height');
 const cdEl=(id,v,max)=>{const el=$(id);if(!el)return;const c=el.querySelector('.cdv');const h=(max>0?clamp(v/max,0,1)*100:0).toFixed(0)+'%';if(c.dataset.h!==h){c.dataset.h=h;c.style.height=h}};
 cdEl('apot',P.pot,A.st.potCd);cdEl('aroll',P.rollCd,A.st.rollCd);cdEl('arng',P.rcd,A.st.ranged?A.st.ranged.cd:1);
 for(let i=0;i<3;i++){const it=itemById(s.eq['a'+i]);cdEl('aart'+i,P.arts[i],it?ARTS[it.k].cd*A.st.artCd:1)}
 const u=interactables();const lbl=u?USELBL[u.k]:'';if(advHudV.use!==lbl){advHudV.use=lbl;const b=$('ause');b.classList.toggle('on',!!lbl);b.querySelector('span').textContent=lbl}
 const bo=A.boss&&!A.boss.dead;if(advHudV.bo!==bo){advHudV.bo=bo;$('abossw').classList.toggle('on',bo);if(bo)$('abossn').textContent=EN[A.boss.type].n}if(bo)aset('abossb','bb',(A.boss.hp/A.boss.max*100).toFixed(1)+'%','width');
 miniT-=1/60;if(miniT<=0){miniT=.2;drawMini()}}
function drawMini(){const c=$('amini');if(!c)return;const g=c.getContext('2d'),L=A.L,P=A.P;g.imageSmoothingEnabled=false;g.fillStyle='#0c0814';g.fillRect(0,0,44,44);
 const tx=Math.floor(P.x/TS),ty=Math.floor(P.y/TS);g.drawImage(L.mm,tx-22,ty-22,44,44,0,0,44,44);
 const tg=objTarget();if(tg){const ox=Math.floor(tg.x/TS)-tx+22,oy=Math.floor(tg.y/TS)-ty+22;g.fillStyle='#ffcf4a';g.fillRect(clamp(ox,1,42)-1,clamp(oy,1,42)-1,3,3)}
 for(const o of L.objs)if(o.k==='chest'&&!o.open&&L.ex[o.ty*L.W+o.tx]){g.fillStyle='#ff9a3a';g.fillRect(o.tx-tx+22,o.ty-ty+22,1,1)}
 g.fillStyle=Math.floor(performance.now()/300)%2?'#fff':'#6fe07a';g.fillRect(21,21,2,2)}
function advMap(){if(!A||mode!=='play')return;mode='map';AIN.atk=AIN.rng=false;joy=null;const L=A.L;const c=$('amapc');const S=4;c.width=L.W*S;c.height=L.H*S;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 g.fillStyle='#0c0814';g.fillRect(0,0,c.width,c.height);g.drawImage(L.mm,0,0,L.W*S,L.H*S);
 for(const o of L.objs){if(!L.ex[o.ty*L.W+o.tx]||o.gone)continue;const col=o.k==='chest'&&!o.open?(o.size===3?'#ffd84a':'#ff9a3a'):o.k==='portal'?'#c8a0ff':o.k==='brazier'?(o.lit?'#ffcf4a':'#8a6a3a'):o.k==='cage'&&!o.free?'#8ff0b0':o.k==='spawner'?'#d8a0ff':o.k==='camp'?'#ff8a3a':null;if(col){g.fillStyle='#000';g.fillRect(o.tx*S-2,o.ty*S-2,S+4,S+4);g.fillStyle=col;g.fillRect(o.tx*S-1,o.ty*S-1,S+2,S+2)}}
 for(const gt of L.gates)if(!gt.open){const c2=gt.cells[1];if(L.ex[c2[1]*L.W+c2[0]]){g.fillStyle=gt.lock?'#ffcf4a':'#e8503a';g.fillRect(c2[0]*S-2,c2[1]*S-2,S+4,S+4)}}
 const tg=objTarget();if(tg){g.strokeStyle='#ffcf4a';g.lineWidth=2;g.strokeRect(Math.floor(tg.x/TS)*S-6,Math.floor(tg.y/TS)*S-6,S+12,S+12)}
 g.fillStyle='#fff';g.fillRect(Math.floor(A.P.x/TS)*S-3,Math.floor(A.P.y/TS)*S-3,S+6,S+6);g.fillStyle='#6fe07a';g.fillRect(Math.floor(A.P.x/TS)*S-1,Math.floor(A.P.y/TS)*S-1,S+2,S+2);
 $('amap').querySelector('h2').textContent=L.M.n;$('amap').classList.add('on')}
function closeMap(){$('amap').classList.remove('on');if(mode==='map')mode='play'}
H.advPause=()=>{if(!A||A.done)return;if(mode==='pause'){H.advResume();return}if(mode!=='play')return;mode='pause';screen='advpause';AIN.atk=AIN.rng=false;joy=null;sfx('click');ovl.className='on';ovl.style.background='';
 const L=A.L;const st=L.steps.map((s,i)=>`<div class="shop"><div><b>${s.done?'✓ ':''}${STEPTXT[s.k]}</b><span>${s.done?'Concluído':i===L.step?'Agora':'Depois'}</span></div></div>`).join('');
 ovl.innerHTML=`<h2>Pausa</h2><p class="hint" style="margin-top:-4px">${L.M.n} · Ameaça ${A.threat+1}</p><h3>Objetivos</h3>${st}
 <div class="stat st3"><div><b>${A.kills}</b><span>derrotados</span></div><div><b>${A.chests}/${L.chestsTotal}</b><span>baús</span></div><div><b>${A.secrets}/${L.secretsTotal}</b><span>segredos</span></div></div>
 <div class="row"><button onclick="H.advInv('run')">Equipamento</button><button onclick="H.options('advpause')">Opções</button></div>
 <div class="row"><button class="red" onclick="H.advQuitAsk()">Abandonar</button><button class="pri" onclick="H.advResume()">Continuar</button></div>`};
H.advResume=()=>{ovl.className='';ovl.innerHTML='';if(A){A.st=advStats();A.P.max=A.st.hp;A.P.hp=Math.min(A.P.hp,A.P.max);buildAdvHud()}mode='play';advAcc=0};
H.advQuitAsk=()=>{screen='advquit';ovl.innerHTML=`<h2>Abandonar a missão?</h2><p class="hint" style="font-size:15px">Você volta ao acampamento com os itens e moedas que já pegou, mas a missão não conta como concluída.</p><div class="row"><button onclick="H.advPause2()">Voltar</button><button class="red" onclick="H.advQuit()">Abandonar</button></div>`};
H.advPause2=()=>{mode='play';H.advPause()};
H.advQuit=()=>{ovl.className="";ovl.innerHTML="";advFinish(false,true)};
/* ---------- fim da missão ---------- */
function advFinish(win,quit){if(!A||A.done)return;A.done=true;mode='over';AIN.atk=AIN.rng=false;joy=null;hideAdvHud();
 const s=advSave(),mi=A.mi,L=A.L,M=L.M;const first=win&&s.done[mi]==null;
 const coins=Math.round((A.coins+(win?30+M.lvl*4+A.threat*15:0)));SAVE.coins+=coins;SAVE.st.coinsTotal+=coins;
 const xp=A.xp+(win?60+M.lvl*8+A.threat*20:0);const ups=advAddXp(xp);s.ammo=Math.max(20,A.ammo);
 SAVE.st.kills+=A.kills;if(A.bossDead)SAVE.st.bosses++;SAVE.st.advSecrets=(SAVE.st.advSecrets||0)+A.secrets;if(A.found.some(i=>i.r===2))SAVE.st.advUniq=1;
 let notes='';
 if(win){s.done[mi]=Math.max(s.done[mi]??-1,A.threat);s.threat[mi]=Math.min((s.threat[mi]||0),9);if(A.frag||A.bossDead)s.frags[mi]=1;SAVE.st.advWins=(SAVE.st.advWins||0)+1;
  if(mi<7&&s.unl<mi+2){s.unl=mi+2;notes+=`<p class="hint" style="color:#8ff0b0;font-size:15px">Nova missão no mapa: ${MISSIONS[mi+1].n}</p>`}
  if(s.done[mi]===A.threat&&A.threat<9)notes+=`<p class="hint" style="color:#ffcf4a;font-size:15px">Ameaça ${A.threat+2} liberada nesta missão</p>`}
 s.merch=[];const accXp=Math.round(xp*.8);let aups=addAccXp(accXp);const achs=checkAch();for(const a of achs)aups=aups.concat(addAccXp(a.xp));
 for(const a of achs)notes+=`<div class="card evo" style="cursor:default"><img src="${icon(a.ic)}" alt=""><div><b>Conquista: ${a.n}</b><p>${a.d}</p></div></div>`;
 for(const u of aups)notes+=`<div class="card upd" style="cursor:default"><img src="${icon('star')}" alt=""><div><b>Conta nível ${u.lvl}!</b><p>+${u.coins} moedas${u.title?` · título: ${u.title}`:''}</p></div></div>`;
 const resc=A.rescued||[];if(resc.length){vilaSave().vila.ppl.push(...resc);notes+=`<div class="card" style="cursor:default"><img src="${face(resc[0])}" alt=""><div><b>${resc.length} aldeão${resc.length>1?'s':''} a caminho do acampamento</b><p>Construa casas na Vila para eles morarem.</p></div></div>`}
 {const sv=vilaSave();let fl=0,exn=0;for(let i=0;i<L.W*L.H;i++)if(L.t[i]===1||L.t[i]===2){fl++;if(L.ex[i])exn++}const b=sv.best[mi]||{};sv.best[mi]={ex:Math.max(b.ex||0,Math.round(exn/Math.max(1,fl)*100)),ch:Math.max(b.ch||0,A.chests),chT:L.chestsTotal,sec:Math.max(b.sec||0,A.secrets),secT:Math.max(b.secT||0,L.secretsTotal)}}
 save();sfx(win?'win':'lose');MUS.pause();musKey='';
 const end=win&&mi===7&&first;
 const A0=A;setTimeout(()=>{if(A!==A0||mode!=='over')return;ovl.className='on';ovl.style.background='';ovl.innerHTML=`<h2>${win?'Missão concluída!':quit?'Missão abandonada':'Você caiu…'}</h2><p class="hint" style="margin-top:-4px">${M.n} · Ameaça ${A.threat+1}</p>
 ${win&&(A.frag||A.bossDead)&&M.secret!==1?`<div class="chestbox"><div class="ray"></div><img src="${ASSETS.i_star.u}" alt=""></div><p class="hint" style="color:#ffcf4a;font-size:15px;margin-top:0">Fragmento da Lanterna recuperado (${Object.keys(s.frags).length}/8)</p>`:''}
 ${end?`<div class="pnl" style="margin-top:8px"><p style="margin:0;font-size:14px;line-height:1.5">${STORY_END}</p></div>`:''}
 <div class="stat"><div><b>${fmt(A.T)}</b><span>tempo</span></div><div><b>${A.kills}</b><span>derrotados</span></div><div><b>${A.chests}/${L.chestsTotal}</b><span>baús abertos</span></div><div><b>${A.secrets}/${L.secretsTotal}</b><span>segredos</span></div><div><b class="coins">+${coins}</b><span>moedas</span></div><div><b>+${xp}</b><span>XP de aventura${ups?` · +${ups} ponto${ups>1?'s':''}`:''}</span></div></div>
 ${A.found.length?`<h3>Itens encontrados</h3><div class="inv2">${A.found.map(it=>`<div class="it" style="--rc:${RAR[it.r].c}"><img src="${itemIcon(it)}" alt=""><b>${it.p}</b></div>`).join('')}</div>`:''}
 ${notes}<div class="row"><button class="pri" onclick="H.adv()">Voltar ao acampamento</button></div>`;ovl.scrollTop=0},win?600:900)}
/* ---------- acampamento ---------- */
let campNpc=null;
function drawCampBg(now){ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;const b=IMG.g_grass_base;for(let y=0;y<VH;y+=16)for(let x=0;x<VW;x+=16){ctx.drawImage(b,x,y);if(hash2(x,y,5)<.12)ctx.drawImage(IMG.g_grass_det,Math.floor(hash2(x,y,6)*4)*16,0,16,16,x,y,16,16)}
 const cx=VW/2,cy=VH*.5;const items=[{im:IMG.d_tent,x:cx-50,y:cy-30},{im:IMG.d_tent2,x:cx+48,y:cy-34},{im:IMG.d_tree,x:20,y:cy-70},{im:IMG.d_pines,x:VW-20,y:cy-90},{im:IMG.d_tree2,x:VW-30,y:cy+70},{im:IMG.d_sign,x:cx+30,y:cy+20},{im:IMG.d_mapscroll,x:cx-40,y:cy+40},{im:IMG.d_oak,x:16,y:cy+90}];
 for(const it of items)if(it.im)ctx.drawImage(it.im,Math.round(it.x-it.im.width/2),Math.round(it.y-it.im.height));
 glow('gold','l',cx,cy-8,.5+.1*Math.sin(now*7));frame('x_campfire',Math.floor(now*10)%12,0,cx,cy+18);
 const st=advStats?advStats():null;frame('c_'+(st?st.look:CH[SAVE.char].spr),2,0,cx+18,cy+6);frame('c_Master',3,0,cx-20,cy+4);
 const s=advSave();const nf=Object.keys(s.frags).length;for(let i=0;i<8;i++){const a=-Math.PI/2+i/8*TAU;const x=cx+Math.cos(a)*14,y=cy-58+Math.sin(a)*8;if(i<nf){glow('gold','s',x,y,.7+.2*Math.sin(now*3+i));ctx.fillStyle='#fff2b0';ctx.fillRect(Math.round(x)-1,Math.round(y)-1,3,3)}else{ctx.fillStyle='#4a3a66';ctx.fillRect(Math.round(x),Math.round(y),2,2)}}
 ctx.fillStyle='rgba(14,10,40,.5)';ctx.fillRect(0,0,VW,VH);ctx.globalCompositeOperation='lighter';glow('gold','l',cx,cy+4,.35+.08*Math.sin(now*9));ctx.globalCompositeOperation='source-over';
 for(let i=0;i<6;i++){const t=(now*.6+i/6)%1;ctx.fillStyle=`rgba(255,${180+i*10|0},90,${1-t})`;ctx.fillRect(Math.round(cx+Math.sin(now*2+i*2)*5*t),Math.round(cy+8-t*40),1,1)}}
H.adv=()=>{sfx('click');if(R3&&R3.level&&!R3.camp)r3Leave();stopAmb();GK='advmenu';A=null;mode='menu';screen='adv';hud.classList.remove('on');hideAdvHud();ovl.className='on menu';bg(0);playMus('camp');const s=advSave(),st=advStats();const ok3=r3Camp();const HC=CH[SAVE.char],HL=HERO_LORE[SAVE.char];
 const nNew=s.inv.filter(i=>i.nw).length;const nf=Object.keys(s.frags).length;
 ovl.className='on menu camp';ovl.innerHTML=`<h2 style="margin-top:4px">Acampamento</h2><p class="hint" style="margin-top:-6px">${nf<8?`Fragmentos da Lanterna Eterna: ${nf}/8`:'A Lanterna Eterna foi restaurada!'}</p>
 <div class="pnl prof" onclick="H.advHero()"><img src="${face(st.look)}" alt="" style="width:64px;height:64px;border:3px solid #000;background:#3a2c52"><div style="flex:1"><b>${HC.n} <span style="font:9px NP;color:var(--mut)">Nv ${s.lvl}</span></b><small style="color:#ffcf4a">${HL?HL.h:HC.t} · trocar ▸</small><div class="accbar"><i style="width:${Math.round(s.xp/advNeed(s.lvl)*100)}%"></i></div><small>Poder ${st.power} · ${s.pts} ponto${s.pts!==1?'s':''} de encantamento · <span class="coins">${CI} ${SAVE.coins}</span></small></div></div>
 <div style="flex:1;min-height:min(${ok3?260:170}px,${ok3?34:20}vh)"></div>
 <div class="row"><button class="pri big" onclick="H.advWorld()">Mapa da Jornada</button></div>
 <p class="hint" style="margin:0 0 2px">Toque na sua cabana, na mesa de mapas ou no mercador.</p><div class="row"><button onclick="H.vila()">Vila${vilaSave().vila.ppl.length>vilaCap()?` <span style="color:#ffcf4a">(${vilaSave().vila.ppl.length-vilaCap()} sem casa)</span>`:''}</button><button onclick="H.casa()">Cabana</button></div>
 <div class="row"><button onclick="H.advInv('camp')">Equipamento${nNew?` <span style="color:#8ff0b0">(${nNew} novo${nNew>1?'s':''})</span>`:''}</button><button onclick="H.advShop()">Mercador</button></div>
 <div class="row"><button onclick="H.menu()">Voltar ao início</button></div>`;ovl.scrollTop=0};
/* ---------- escolha do herói ---------- */
let heroSel=null;
H.advHero=()=>{sfx('click');screen='advhero';if(heroSel==null)heroSel=SAVE.char;bg(0);
 ovl.className='on menu';ovl.innerHTML=`<h2>Heróis</h2><p class="hint" style="margin-top:-6px">Cada herói tem sua história e um jeito próprio de lutar. Os mesmos heróis valem no Enxame.</p>
 <div class="grid">${Object.keys(CH).map(k=>{const o=heroOpen(k);return`<div class="gi ${heroSel===k?'sel':''}" style="${heroSel===k?'box-shadow:inset 0 0 0 2px #ffcf4a':''}" onclick="H.advHeroPick('${k}')"><img src="${face(CH[k].spr)}" alt="" style="${o?'':'filter:brightness(0) opacity(.5)'}"><b style="font:9px NP;display:block;margin-top:3px">${o?CH[k].n:'???'}</b></div>`}).join('')}</div>
 <div id="hdet"></div><div class="row"><button onclick="H.adv()">Voltar</button></div>`;H.advHeroPick(heroSel,1)};
H.advHeroPick=(k,silent)=>{if(!silent)sfx('click');heroSel=k;document.querySelectorAll('.grid .gi').forEach((el,i)=>{const kk=Object.keys(CH)[i];el.style.boxShadow=kk===k?'inset 0 0 0 2px #ffcf4a':''});
 const c=CH[k],o=heroOpen(k),HL=HERO_LORE[k];const pk=Object.keys(c.perk||{}).map(p=>HERO_ADV[p]).filter(Boolean);
 const bar=(v,mx)=>`<span style="display:inline-block;width:70px;height:6px;background:#140c1e;border:1px solid #000;vertical-align:middle"><i style="display:block;height:100%;width:${Math.round(clamp(v/mx,0,1)*100)}%;background:#ffcf4a"></i></span>`;
 $('hdet').innerHTML=`<div class="pnl" style="margin-top:10px"><div style="display:flex;gap:10px;align-items:center"><img src="${face(c.spr)}" alt="" style="width:72px;height:72px;border:3px solid #000;background:#3a2c52;${o?'':'filter:brightness(0) opacity(.5)'}"><div><b style="font:27px NP;display:block">${o?c.n:'???'}</b><small style="color:#ffcf4a">${o&&HL?HL.h:c.t}</small></div></div>
 ${o?`<p style="font-size:14px;line-height:1.55;margin:8px 0">${HL?HL.s:c.d}</p>${HL?`<p style="font-size:13px;color:#cfc4e0;font-style:italic;margin:4px 0">"${HL.q}"</p>`:''}
 <div style="font-size:12px;color:var(--mut);display:grid;grid-template-columns:auto auto;gap:3px 10px;margin-top:6px"><span>Vida</span>${bar(c.hp,180)}<span>Velocidade</span>${bar(c.spd,1.3)}<span>Força</span>${bar(c.dmg,1.3)}<span>Armadura</span>${bar(c.armor,3)}</div>
 ${pk.length?`<p style="font-size:13px;margin:8px 0 0;color:#8ff0b0">Na Aventura: ${pk.join(' · ')}</p>`:''}
 <div class="row"><button class="pri" onclick="H.advHeroSet('${k}')" ${SAVE.char===k?'disabled':''}>${SAVE.char===k?'Escolhido':'Escolher '+c.n}</button></div>`:`<p class="hint" style="font-size:14px">Para liberar: ${c.un.t}${c.un.k==='buy'?` (no Enxame, tela de Heróis)`:''}</p>`}</div>`};
H.advHeroSet=k=>{if(!heroOpen(k))return;SAVE.char=k;SAVE.seen[k]=1;save();sfx('buy');if(R3&&R3.camp)campHero();toast(`${CH[k].n} vai para a aventura!`,1400);H.advHeroPick(k,1)};
/* ---------- mapa da jornada ---------- */
const NODEPOS=[[.22,.86],[.55,.8],[.8,.66],[.5,.56],[.2,.5],[.32,.3],[.66,.32],[.5,.12],[.85,.9],[.12,.17]];
let wsel=null;
function worldMapCanvas(){const W=240,Hh=320;const [c,g]=cnv(W,Hh);g.fillStyle='#2a5a7a';g.fillRect(0,0,W,Hh);
 for(let i=0;i<220;i++){g.fillStyle=Math.random()<.5?'#2f6488':'#25506e';g.fillRect(Math.floor(Math.random()*W),Math.floor(Math.random()*Hh),3,1)}
 const land=(x,y,r,col)=>{g.fillStyle=col;for(let yy=-r;yy<=r;yy++){const w=Math.round(Math.sqrt(r*r-yy*yy)*(1+.15*Math.sin(yy*.7+x)));g.fillRect(Math.round(x-w),Math.round(y+yy),w*2,1)}};
 // continente principal
 const s=advSave();
 for(let i=0;i<8;i++){const [nx,ny]=NODEPOS[i];land(nx*W,ny*Hh,34,'#c8b080')}for(let i=0;i<8;i++){const [nx,ny]=NODEPOS[i];land(nx*W,ny*Hh,30,'#8ab060')}
 for(let i=0;i<8;i++){const M=MISSIONS[i];const [nx,ny]=NODEPOS[i];let b=M.floor.startsWith('g_')?IMG[M.floor+'_base']:IMG[M.floor];if(M.tint)b=tintOf(b,M.tint);g.save();g.beginPath();g.arc(nx*W,ny*Hh,24,0,TAU);g.clip();g.fillStyle=g.createPattern(b,'repeat');g.fillRect(nx*W-30,ny*Hh-30,60,60);g.restore();
  const dk=M.deco&&M.deco.map(k=>IMG['d_'+k]).filter(Boolean);if(dk)for(let j=0;j<4;j++){const im=dk[j%dk.length];const a=j/4*TAU+.6;g.drawImage(im,Math.round(nx*W+Math.cos(a)*16-im.width/2*.6),Math.round(ny*Hh+Math.sin(a)*12-im.height*.6),Math.round(im.width*.6),Math.round(im.height*.6))}}
 for(let i=8;i<10;i++){if(!s.secrets['m'+i])continue;const [nx,ny]=NODEPOS[i];land(nx*W,ny*Hh,20,'#c8b080');land(nx*W,ny*Hh,17,'#e8c870')}
 // caminhos pontilhados
 g.fillStyle='#3a2410';for(let i=0;i<7;i++){if(i+1>=s.unl+0&&i+1>s.unl-1&&i+1>=s.unl)continue;const [ax,ay]=NODEPOS[i],[bx,by]=NODEPOS[i+1];const n=14;for(let k=1;k<n;k++){if(k%2)continue;g.fillRect(Math.round((ax+(bx-ax)*k/n)*W)-1,Math.round((ay+(by-ay)*k/n)*Hh)-1,3,3)}}
 // caminhos percorridos em dourado
 g.fillStyle='#ffd24a';for(let i=0;i<7;i++){if(s.done[i]==null||s.done[i+1]==null&&i+1>=s.unl)continue;if(s.done[i]==null)continue;const [ax,ay]=NODEPOS[i],[bx,by]=NODEPOS[i+1];if(i+1>=s.unl)continue;const n=14;for(let k=1;k<n;k++){if(k%2)continue;g.fillRect(Math.round((ax+(bx-ax)*k/n)*W)-1,Math.round((ay+(by-ay)*k/n)*Hh)-1,3,3)}}
 // névoa onde ainda não fomos
 for(let i=0;i<8;i++){if(i<s.unl)continue;const [nx,ny]=NODEPOS[i];for(let j=0;j<14;j++){const a=j/14*TAU,r=8+hash2(i,j,3)*16;const gr=g.createRadialGradient(nx*W+Math.cos(a)*r,ny*Hh+Math.sin(a)*r*.7,0,nx*W+Math.cos(a)*r,ny*Hh+Math.sin(a)*r*.7,18);gr.addColorStop(0,'rgba(230,236,245,.55)');gr.addColorStop(1,'rgba(230,236,245,0)');g.fillStyle=gr;g.fillRect(0,0,W,Hh)}}
 // moldura
 g.strokeStyle='#6a4a2a';g.lineWidth=4;g.strokeRect(2,2,W-4,Hh-4);g.fillStyle='#e8d8b0';g.font='9px NP';
 return c.toDataURL()}
H.advWorld=()=>{sfx('click');screen='advworld';bg(0);ovl.className='on menu';const s=advSave();
 const nodes=MISSIONS.map((M,i)=>{const sec=i>=8;if(sec&&!s.secrets['m'+i])return'';const lock=!sec&&i>=s.unl;const done=s.done[i]!=null;const [x,y]=NODEPOS[i];const th=THUMBS?THUMBS[M.st]:'';
  return`<div class="node ${lock?'lock':''} ${!lock&&!done?'av':''} ${wsel===i?'sel':''}" style="left:${x*100}%;top:${y*100}%;background-image:url(${th})" onclick="H.advPick(${i})">${done?`<i>${s.done[i]+1}</i>`:''}<em>${lock?'???':(sec?'★ ':'')+M.n.replace(/^(Vila|Templo|Picos|Gruta|Forja|Cripta|Portões|Covil|Jardim|Bosque) (d[aoe]s? )?/,'')}</em></div>`}).join('');
 ovl.innerHTML=`<h2>Mapa da Jornada</h2><div class="wmap"><canvas id="wmc"></canvas>${nodes}</div><div id="mcard"></div><div class="row"><button onclick="H.adv()">Voltar ao acampamento</button></div>`;
 const img=new Image();img.onload=()=>{const c=$('wmc');if(!c)return;c.width=240;c.height=320;c.getContext('2d').drawImage(img,0,0)};img.src=worldMapCanvas();
 if(wsel==null)wsel=Math.min(s.unl-1,7);H.advPick(wsel,1)};
H.advPick=(i,silent)=>{const s=advSave();if(i<8&&i>=s.unl)return;if(!silent)sfx('click');wsel=i;for(const n of document.querySelectorAll('.node'))n.classList.remove('sel');const nd=document.querySelectorAll('.node')[i];if(nd)nd.classList.add('sel');
 const M=MISSIONS[i],st=advStats();const maxT=Math.min(9,(s.done[i]??-1)+1);let th=clamp(s.threat[i]||0,0,maxT);s.threat[i]=th;const rec=M.lvl+th*3;
 $('mcard').innerHTML=`<div class="pnl" style="margin-top:10px"><b style="font:27px NP;display:block">${M.secret?'★ ':''}${M.n}</b><p style="font-size:13px;line-height:1.5;margin:6px 0">${M.intro}</p>
 <div style="display:flex;gap:6px;flex-wrap:wrap;font-size:12px;color:var(--mut)"><span>Objetivos: ${M.steps.map(k=>STEPTXT[k].split(' ').slice(0,2).join(' ')).join(' → ')}</span></div>
 <div class="stg" style="cursor:default;margin-top:8px"><button onclick="H.advThreat(${i},-1)" ${th<=0?'disabled':''}>◀</button><div style="flex:1;text-align:center"><b>Ameaça ${th+1}</b><span>Poder recomendado ${rec} · o seu é <span style="color:${st.power>=rec?'#8ff0b0':'#ff8a7a'}">${st.power}</span></span></div><button onclick="H.advThreat(${i},1)" ${th>=maxT?'disabled':''}>▶</button></div>
 ${(()=>{const b=vilaSave().best[i];if(!b)return'<p class="hint" style="margin:6px 0 0">Ainda não explorada.</p>';const pc=b.ex;return`<div style="margin-top:8px"><div style="display:flex;justify-content:space-between;font-size:12px;color:var(--mut)"><span>Explorado</span><span>${pc}%</span></div><div class="accbar"><i style="width:${pc}%"></i></div><div style="display:flex;gap:12px;font-size:12px;margin-top:4px;color:#e2dbee"><span>📦 Baús ${b.ch}/${b.chT}</span><span>✦ Segredos ${b.sec}/${b.secT}</span></div></div>`})()}
 <div class="row"><button class="pri big" onclick="H.advGo(${i})">Partir</button></div>${s.done[i]!=null?`<p class="hint">Concluída até a Ameaça ${s.done[i]+1}. Ameaças maiores dão itens mais fortes.</p>`:''}</div>`};
H.advThreat=(i,d)=>{const s=advSave();const maxT=Math.min(9,(s.done[i]??-1)+1);s.threat[i]=clamp((s.threat[i]||0)+d,0,maxT);save();sfx('click');H.advPick(i,1)};
H.advGo=i=>{sfx('click');const s=advSave(),M=MISSIONS[i];save();showLoading({title:M.n,sub:`Ameaça ${(s.threat[i]||0)+1}`,art:THUMBS?THUMBS[M.st]:'',spr:advStats().look,min:900},()=>{ovl.className='';ovl.innerHTML='';advStartMission(i,s.threat[i]||0)})};
/* ---------- equipamento ---------- */
let invSel=null,invBack='camp';
const SLOTN={melee:'Corpo a corpo',ranged:'À distância',armor:'Armadura',art:'Artefato'};
function equippedSlot(it){const s=advSave();for(const k in s.eq)if(s.eq[k]===it.id)return k;return null}
function itemLines(it){const b=baseOf(it),pm=pmul(it.p);const L=[];
 if(it.t==='melee'){L.push(`Dano ${Math.round(b.dmg*pm)} por golpe · ${b.combo} golpe${b.combo>1?'s':''} no combo`);L.push(b.arc>=6?'Ataca em volta de si':b.rg>=34?'Longo alcance':b.cd<=.2?'Muito rápida':b.cd>=.6?'Lenta e pesada':'Velocidade média');if(b.crit)L.push(`+${Math.round(b.crit*100)}% de chance de crítico`);if(b.stun)L.push('Atordoa os inimigos')}
 if(it.t==='ranged'){L.push(`Dano ${Math.round(b.dmg*pm)} por disparo`);if(b.pierce)L.push('Atravessa inimigos');if(b.bounce)L.push(`Ricocheteia ${b.bounce} vezes`)}
 if(it.t==='armor'){L.push(`+${Math.round(90+it.p*7+(b.hp||0))} de vida no total`);if(b.def)L.push(`${Math.round(b.def*100)}% menos dano recebido`);if(b.spd)L.push(`${b.spd>0?'+':''}${Math.round(b.spd*100)}% de velocidade`);if(b.pot)L.push(`Poção ${Math.round(b.pot*100)}% mais rápida`);if(b.art)L.push(`Artefatos ${Math.round(b.art*100)}% mais rápidos`);if(b.roll)L.push('Rolamento recarrega mais rápido')}
 if(it.t==='art'){L.push(b.d);L.push(`Recarga ${b.cd}s · força ×${pm.toFixed(2)}`)}
 if(b.uniq&&b.ench)for(const e of b.ench)L.push(`<span style="color:#ffb83a">Poder único: ${ENCH[e].n} — ${ENCH[e].d(ENCH[e].v[1])}</span>`);
 return L}
H.advInv=back=>{if(back)invBack=back;sfx('click');bg(0);screen='advinv';if(!A)ovl.className='on menu';const s=advSave(),st=advStats();
 const slots=[['melee','Arma'],['ranged','Arco'],['armor','Armad.'],['a0','Art. 1'],['a1','Art. 2'],['a2','Art. 3']];
 const ord={melee:0,ranged:1,armor:2,art:3};const items=s.inv.slice().sort((a,b)=>ord[a.t]-ord[b.t]||b.p-a.p||b.r-a.r);
 ovl.innerHTML=`<h2>Equipamento</h2><p class="hint" style="margin-top:-6px">Poder ${st.power} · Vida ${st.hp} · ${s.pts} ponto${s.pts!==1?'s':''} de encantamento</p>
 <div class="eqrow">${slots.map(([k,n])=>{const it=itemById(s.eq[k]);return`<div class="eqs" style="${it?`border-style:solid;border-color:${RAR[it.r].c}`:''}" onclick="${it?`H.invPick(${it.id})`:''}">${it?`<img src="${itemIcon(it)}" alt="">`:''}<small>${n}</small></div>`}).join('')}</div>
 <div id="idet"></div><h3>Mochila (${items.length})</h3>
 <div class="inv2">${items.map(it=>`<div class="it ${equippedSlot(it)?'eq':''} ${invSel===it.id?'sel':''}" style="--rc:${RAR[it.r].c}" onclick="H.invPick(${it.id})"><img src="${itemIcon(it)}" alt="">${it.nw?'<span class="nwd"></span>':''}<b>${it.p}</b></div>`).join('')}</div>
 <div class="row"><button class="pri" onclick="H.invDone()">${invBack==='run'?'Voltar ao jogo':'Voltar'}</button></div>`;
 if(invSel&&itemById(invSel))H.invPick(invSel,1);else if(items.length)H.invPick(itemById(s.eq.melee)?s.eq.melee:items[0].id,1)};
H.invDone=()=>{save();if(invBack==='run'){H.advPause2()}else H.adv()};
H.invPick=(id,silent)=>{const s=advSave(),it=itemById(id);if(!it)return;if(!silent)sfx('click');invSel=id;if(it.nw){it.nw=0;save()}
 for(const el of document.querySelectorAll('.it'))el.classList.toggle('sel',el.getAttribute('onclick')===`H.invPick(${id})`);
 const b=baseOf(it),eqs=equippedSlot(it);const cur=it.t==='art'?null:itemById(s.eq[it.t]);const diff=cur&&cur!==it?it.p-cur.p:null;
 const en=it.en.map((e,j)=>{if(e.k){const E=ENCH[e.k];const next=e.l<3?e.l+1:null;return`<div class="ench" style="grid-template-columns:1fr"><button class="on" ${next&&s.pts>=next?`onclick="H.enchUp(${id},${j})"`:'disabled'}>${E.n} ${'●'.repeat(e.l)}${'○'.repeat(3-e.l)}<small>${E.d(E.v[e.l-1])}${next?` · subir custa ${next} ponto${next>1?'s':''}`:' · máximo'}</small></button></div>`}
  return`<div class="ench">${e.o.map(k=>`<button ${s.pts>=1?`onclick="H.enchPick(${id},${j},'${k}')"`:'disabled'}>${ENCH[k].n}<small>${ENCH[k].d(ENCH[k].v[0])}</small></button>`).join('')}</div>`}).join('');
 $('idet').innerHTML=`<div class="pnl idet"><div style="display:flex;gap:10px;align-items:center"><div class="it" style="--rc:${RAR[it.r].c};width:56px;flex:none"><img src="${itemIcon(it)}" alt=""></div><div><div class="nm" style="color:${RAR[it.r].c}">${b.n}</div><div class="rr">${RAR[it.r].n} · ${SLOTN[it.t]} · Poder ${it.p}${diff!=null?` <span style="color:${diff>0?'#8ff0b0':diff<0?'#ff8a7a':'#b9aecb'}">(${diff>0?'+':''}${diff})</span>`:''}</div></div></div>
 <p style="font-size:13px;margin:6px 0 0;color:var(--mut)">${b.d||''}</p><ul>${itemLines(it).map(l=>`<li>${l}</li>`).join('')}</ul>
 ${it.en.length?`<h3 style="margin-top:6px">Encantamentos</h3>${en}`:''}
 <div class="row">${it.t==='art'?[0,1,2].map(k=>`<button class="${s.eq['a'+k]===id?'pri':''}" onclick="H.equip(${id},'a${k}')">Espaço ${k+1}</button>`).join(''):`<button class="${eqs?'':'pri'}" onclick="H.equip(${id},'${it.t}')" ${eqs?'disabled':''}>${eqs?'Equipado':'Equipar'}</button>`}<button class="red" onclick="H.salvage(${id})" ${eqs?'disabled':''}>Desmontar</button></div></div>`};
H.equip=(id,slot)=>{const s=advSave();for(const k in s.eq)if(s.eq[k]===id)s.eq[k]=null;s.eq[slot]=id;save();sfx('buy');const y=ovl.scrollTop;H.advInv();ovl.scrollTop=y};
H.enchPick=(id,j,k)=>{const s=advSave(),it=itemById(id);if(s.pts<1||it.en[j].k)return;s.pts-=1;it.en[j].k=k;it.en[j].l=1;save();sfx('evo');const y=ovl.scrollTop;H.advInv();ovl.scrollTop=y};
H.enchUp=(id,j)=>{const s=advSave(),it=itemById(id),e=it.en[j];const c=e.l+1;if(e.l>=3||s.pts<c)return;s.pts-=c;e.l++;save();sfx('evo');const y=ovl.scrollTop;H.advInv();ovl.scrollTop=y};
H.salvage=id=>{const s=advSave(),it=itemById(id);if(!it||equippedSlot(it))return;const back=it.en.reduce((t,e)=>t+(e.l*(e.l+1)/2),0);const c=Math.round(5+it.p*2*(it.r+1));
 ovl.querySelector('#idet').insertAdjacentHTML('beforeend',`<div class="pnl" style="margin-top:6px"><p style="margin:0;font-size:14px">Desmontar dá <b class="coins">${c} moedas</b>${back?` e devolve <b>${back} ponto${back>1?'s':''}</b>`:''}. Não dá para desfazer.</p><div class="row"><button onclick="H.invPick(${id})">Cancelar</button><button class="red" onclick="H.salvageOk(${id})">Desmontar</button></div></div>`)};
H.salvageOk=id=>{const s=advSave(),it=itemById(id);if(!it||equippedSlot(it))return;const back=it.en.reduce((t,e)=>t+(e.l*(e.l+1)/2),0);SAVE.coins+=Math.round(5+it.p*2*(it.r+1));s.pts+=back;s.inv=s.inv.filter(x=>x.id!==id);invSel=null;save();sfx('coin');H.advInv()};
/* ---------- mercador ---------- */
const itemPrice=it=>Math.round((25+it.p*7)*Math.pow(it.r+1,1.5)*(1-(vilaBonus().shop||0)));
H.advShop=()=>{sfx('click');bg(0);screen='advshop';ovl.className='on menu';const s=advSave();const lv=Math.max(1,...Object.keys(s.done).map(k=>MISSIONS[k].lvl+s.done[k]*3),1);
 if(!s.merch||!s.merch.length){s.merch=[rollItem(lv,1.3,"melee"),rollItem(lv,1.3,"ranged"),rollItem(lv,1.3,"armor"),rollItem(lv,1.3,"art")];if(vilaBonus().slot)s.merch.push(rollItem(lv,1.8));save()}
 const myst=60+lv*8;
 ovl.innerHTML=`<h2>Mercador</h2><p class="hint" style="margin-top:-6px">O estoque muda depois de cada missão. Você tem <span class="coins">${CI} ${SAVE.coins}</span>.</p>
 ${s.merch.map((it,j)=>it?`<div class="shop"><div class="it" style="--rc:${RAR[it.r].c};width:48px;flex:none"><img src="${itemIcon(it)}" alt=""><b>${it.p}</b></div><div><b style="color:${RAR[it.r].c}">${itemName(it)}</b><span>${RAR[it.r].n} · ${SLOTN[it.t]} · Poder ${it.p}</span></div><button onclick="H.mBuy(${j})" ${SAVE.coins<itemPrice(it)?'disabled':''}>${itemPrice(it)}</button></div>`:`<div class="shop"><div><b>Vendido</b></div></div>`).join('')}
 <div class="shop"><div style="flex:none;width:44px;height:38px;background:url(${ASSETS.i_bigchest2.u}) 0 0/200% 100% no-repeat;image-rendering:pixelated"></div><div><b>Baú misterioso</b><span>Um item aleatório, com mais chance de Raro ou Único</span></div><button onclick="H.mMyst(${myst})" ${SAVE.coins<myst?'disabled':''}>${myst}</button></div>
 <div class="row"><button onclick="H.mRefresh()" ${SAVE.coins<25?'disabled':''}>Trocar estoque · 25</button></div>
 <div class="row"><button class="pri" onclick="H.adv()">Voltar</button></div>`};
H.mBuy=j=>{const s=advSave(),it=s.merch[j];if(!it||SAVE.coins<itemPrice(it))return;SAVE.coins-=itemPrice(it);it.nw=1;s.inv.push(it);s.merch[j]=null;save();sfx('buy');toast(`Comprou: ${itemName(it)}`,1500);H.advShop()};
H.mMyst=c=>{const s=advSave();if(SAVE.coins<c)return;SAVE.coins-=c;const lv=Math.max(1,...Object.keys(s.done).map(k=>MISSIONS[k].lvl+s.done[k]*3),1);const it=rollItem(lv+1,2.5);s.inv.push(it);save();sfx('chest');
 ovl.innerHTML=`<h2>Baú misterioso</h2><div class="chestbox"><div class="ray"></div><img src="${itemIcon(it)}" alt="" style="width:72px;height:72px"></div><h2 style="color:${RAR[it.r].c}">${itemName(it)}</h2><p class="hint" style="margin-top:-6px">${RAR[it.r].n} · ${SLOTN[it.t]} · Poder ${it.p}</p><div class="row"><button onclick="H.advShop()">Mercador</button><button class="pri" onclick="invSel=${it.id};H.advInv('camp')">Ver no equipamento</button></div>`};
H.mRefresh=()=>{const s=advSave();if(SAVE.coins<25)return;SAVE.coins-=25;s.merch=[];save();sfx('coin');H.advShop()};
/* conquistas da aventura */
ACH.push(['adv1','Primeira expedição','Conclua uma missão da Aventura.','ofuda',s=>(s.advWins||0)>=1,100,80],['adv8','Lanterna restaurada','Recupere os 8 fragmentos.','light',()=>Object.keys(advSave().frags).length>=8,500,500],['segredo','Olhos atentos','Encontre uma sala secreta.','vision',s=>(s.advSecrets||0)>=1,100,80],['unico','Tesouro único','Encontre um item Único.','gold',s=>!!s.advUniq,150,120]);
