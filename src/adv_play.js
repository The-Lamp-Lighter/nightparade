/* ===================================================================
   MODO AVENTURA — jogo: controles, combate, inimigos, objetos, desenho
   =================================================================== */
const AIN={atk:false,rng:false};
let advAcc=0,advLast=0;
const ACOL=['cinza','azul','branca','vermelha','laranja'];
addEventListener('keydown',e=>{if(GK!=='adv'||!A)return;const k=e.key.toLowerCase();
 if(k==='j'||k===' ')AIN.atk=true;if(k==='k')AIN.rng=true;if(k==='l'||k==='shift')advRoll();if(k==='e'||k==='q')advPotion();if(k==='1')advArt(0);if(k==='2')advArt(1);if(k==='3')advArt(2);if(k==='f')advUse();if(k==='m')advMap()});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='j'||k===' ')AIN.atk=false;if(k==='k')AIN.rng=false});
function advLoop(dt,now){
 if(A&&A.intro&&mode==='play'){const f=A.intro;A.intro=null;f()}
 if(mode==='play'){if(A.hs>0){A.hs-=dt;advAcc=0}else{advAcc+=dt;let n=0;while(advAcc>=1/60&&n<4&&mode==='play'){advUpdate(1/60);advAcc-=1/60;n++}if(n>=4)advAcc=0}}
 if(A){if(R3&&R3.level)r3Draw(now,dt);else advDraw(now)}if(mode==='play'&&A)advHudUpdate()}
/* ---------- ações do jogador ---------- */
function nearestEnemy(x,y,R,needLOS){let best=null,bd=R;for(const e of A.E){if(e.dead||e.rare)continue;const d=Math.hypot(e.x-x,e.y-y);if(d<bd&&(!needLOS||lineClear(x,y-6,e.x,e.y-6))){bd=d;best=e}}return best}
function advSwing(){const P=A.P,m=A.st.melee;if(P.cd>0||P.roll>0)return;
 const tg=nearestEnemy(P.x,P.y,m.rg+18,true);const ang=tg?Math.atan2(tg.y-P.y,tg.x-P.x):P.ang;P.ang=ang;P.dir=dirOf(Math.cos(ang),Math.sin(ang));
 P.combo=P.comboT>0?(P.combo+1)%m.combo:0;P.comboT=.75;const fin=m.combo>1&&P.combo===m.combo-1;
 const dmg=m.dmg*(fin?1.5:1),kn=fin?160:70;
 for(const e of A.E){if(e.dead)continue;const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy);if(d>m.rg+e.r)continue;const a=Math.atan2(dy,dx);if(m.arc<6&&Math.abs(angDiff(a,ang))>m.arc/2+.2)continue;advHit(e,dmg,Math.cos(a)*kn,Math.sin(a)*kn,{melee:true})}
 for(const o of A.L.objs){if(o.gone)continue;if(o.k!=='pot'&&o.k!=='spawner')continue;const d=Math.hypot(o.x-P.x,o.y-4-P.y);if(d<m.rg+8)advHitObj(o,dmg)}
 for(const dd of [10,18,m.rg]){const tx=Math.floor((P.x+Math.cos(ang)*dd)/TS),ty=Math.floor((P.y-4+Math.sin(ang)*dd)/TS);if(tAt(A.L,tx,ty)===4){crackHit(tx,ty);break}}
 P.cd=m.cd;P.atkT=.2;A.FX.push({k:'slash',ang,r:m.rg,t:0,life:.22,big:fin,arc:m.arc});sfxA('sw',{big:fin})}
function crackHit(tx,ty){const L=A.L;L.crack=L.crack||{};const i=ty*L.W+tx;L.crack[i]=(L.crack[i]||0)+1;A.shake=.12;sfxA('pot');for(let j=0;j<4;j++)A.PRT.push({x:tx*TS+8,y:ty*TS+8,vx:rnd(-40,40),vy:rnd(-60,-10),t:rnd(.3,.5),c:'#8a7a6a'});
 if(L.crack[i]>=3){for(const sr of L.sides)if(sr.door&&sr.door.some(([x,y])=>x===tx&&y===ty)){for(const [x,y] of sr.door){L.t[y*L.W+x]=1;paintFloor(x,y);FX2('anim','x_smoke',x*TS+8,y*TS+12,.4)}A.secrets++;sfxA('secret');sfxA('stone');toast('Passagem secreta!',2000)}}}
function paintFloor(x,y){r3Dirty(x,y);const L=A.L;if(!L.cv)return;const g=L.cv.getContext('2d');const fk=L.M.floor;let base=fk.startsWith('g_')?IMG[fk+'_base']:IMG[fk];if(L.M.tint)base=tintOf(base,L.M.tint);g.fillStyle=g.createPattern(base,'repeat');g.fillRect(x*TS,y*TS,TS,TS)}
function advHitObj(o,dmg){if(o.k==='pot'){o.gone=true;sfxA('pot');FX2('anim','p_Vase',o.x,o.y+2,.4);const r=Math.random();if(r<.3)advDrop('coin',o.x,o.y,ri(1,3));else if(r<.45)advDrop('arrows',o.x,o.y,ri(3,6));else if(r<.55)advDrop('food',o.x,o.y);return}
 if(o.k==='spawner'){o.hp=(o.hp||0)+dmg;o.fl=.1;sfxA('hit');const max=60*(1+(A.L.lv-1)*.17);if(o.hp>=max){o.gone=true;sfxA('explo');FX2('anim','x_explosion',o.x,o.y+4,.45,{s:2});A.shake=.3;stepProgress('spawners');advDrop('coin',o.x,o.y,ri(3,6))}}}
function advShoot(){const P=A.P,r=A.st.ranged;if(!r||P.rcd>0||P.roll>0)return;if(A.ammo<=0){if(!A.noAmmoT||A.T-A.noAmmoT>2){A.noAmmoT=A.T;toast('Sem munição! Quebre vasos e derrote inimigos.',1600)}return}
 const tg=nearestEnemy(P.x,P.y,210,true);const ang=tg?Math.atan2(tg.y-P.y,tg.x-P.x):P.ang;P.ang=ang;P.dir=dirOf(Math.cos(ang),Math.sin(ang));
 const E=A.st.E;const n=(E.multi&&Math.random()<E.multi?3:1)+A.st.amt;
 for(let i=0;i<n;i++){const a=ang+(i-(n-1)/2)*.18;A.PR.push({x:P.x,y:P.y-6,vx:Math.cos(a)*r.sp,vy:Math.sin(a)*r.sp,dmg:r.dmg,pi:(r.pierce||0)+(E.perfura||0),b:r.bounce||0,k:r.proj,t:0,life:1.1,hit:new Set(),ex:E.explosivo||0})}
 A.ammo--;P.rcd=r.cd;P.atkT=.18;sfxA('bow')}
function advRoll(){const P=A&&A.P;if(!P||mode!=='play'||P.rollCd>0)return;const [dx,dy]=inputVec();const a=Math.hypot(dx,dy)>.1?Math.atan2(dy,dx):P.ang;P.roll=.26;P.rvx=Math.cos(a)*210;P.rvy=Math.sin(a)*210;P.rollCd=A.st.rollCd;P.inv=Math.max(P.inv,.3);sfxA('roll');for(let i=0;i<5;i++)A.PRT.push({x:P.x,y:P.y,vx:rnd(-20,20),vy:rnd(-20,0),t:.3,c:'rgba(255,255,255,.6)'})}
function advPotion(){const P=A&&A.P;if(!P||mode!=='play')return;if(P.pot>0){toast('A poção ainda está enchendo',1000);return}if(P.hp>=P.max){toast('Vida cheia',900);return}
 P.heal=(P.heal||0)+P.max*.65;P.pot=A.st.potCd;sfxA('heal');FX2('anim','x_boost',P.x,P.y+6,.6,{s:2})}
function advArt(i){const P=A&&A.P;if(!P||mode!=='play')return;const it=itemById(advSave().eq['a'+i]);if(!it)return;if(P.arts[i]>0)return;const k=it.k,ap=pmul(it.p);P.arts[i]=ARTS[k].cd*A.st.artCd;
 const AoE=(r,dmg,kn,o={})=>{for(const e of A.E){if(e.dead)continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<r+e.r){const a=Math.atan2(e.y-P.y,e.x-P.x);advHit(e,dmg,Math.cos(a)*kn,Math.sin(a)*kn);if(o.stun)e.stun=Math.max(e.stun,o.stun);if(o.burn){e.burn=Math.max(e.burn,dmg*.3);e.burnT=3}}}};
 switch(k){
  case 'cura':A.zones=A.zones||[];A.zones.push({k:'heal',x:P.x,y:P.y,r:42,t:0,life:4.5,amt:P.max*.13*ap/ap});sfxA('heal');break;
  case 'fogo':AoE(55,28*ap,140,{burn:1});A.FX.push({k:'boom',x:P.x,y:P.y-6,r:55,t:0,life:.35,gl:'red'});for(let j=0;j<8;j++){const a=j/8*TAU;FX2('anim','x_explosion',P.x+Math.cos(a)*30,P.y+Math.sin(a)*22,.45,{t:-j*.03})}A.shake=.3;sfxA('fire');sfxA('explo');break;
  case 'trovao':{const tgs=A.E.filter(e=>!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<160).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y)).slice(0,5);for(const e of tgs){FX2('bolt',null,e.x,e.y,.25);FX2('anim','x_spark',e.x,e.y+10,.3);advHit(e,36*ap)}A.flash=.1;sfxA('magic');break}
  case 'sino':AoE(75,10*ap,260,{stun:2});A.FX.push({k:'ring',x:P.x,y:P.y-4,r:75,t:0,life:.45});sfxA('bell');break;
  case 'gelo':for(const e of A.E){if(e.dead)continue;if(Math.hypot(e.x-P.x,e.y-P.y)<80){e.stun=Math.max(e.stun,e.boss?1:3);e.slow=4;advHit(e,8*ap)}}for(let j=0;j<10;j++){const a=j/10*TAU;FX2('anim','x_ice',P.x+Math.cos(a)*45,P.y+Math.sin(a)*32+8,.6)}sfxA('ice');break;
  case 'vento':P.buff.vento=4;sfxA('roll');toast('Velocidade!',900);break;
  case 'raposa':A.orbit=[0,1,2].map(j=>({a:j/3*TAU,hit:new Map()}));A.orbitT=10;A.orbitD=12*ap;sfxA('fire');break;
  case 'fuma':{const tg=nearestEnemy(P.x,P.y,180,false);const a=tg?Math.atan2(tg.y-P.y,tg.x-P.x):P.ang;A.PR.push({k:'fuma',x:P.x,y:P.y-6,a,out:true,d:0,D:120,dmg:24*ap,t:0,life:6,hitT:new Map()});sfxA('bow');break}
  case 'escudo':P.buff.escudo=5;sfxA('magic');FX2('anim','x_shieldY',P.x,P.y+6,.5,{s:2});break;
  case 'moedas':{const tg=nearestEnemy(P.x,P.y,150,false);A.PR.push({k:'coin',x:tg?tg.x:P.x+Math.cos(P.ang)*50,y:tg?tg.y:P.y+Math.sin(P.ang)*50,t:0,life:.6,dmg:55*ap,r:46});break}
  case 'aliados':for(let j=0;j<2;j++)A.ALLY.push({x:P.x+(j?12:-12),y:P.y,t:0,life:12,dmg:10*ap,cd:0,dir:0,ph:0,spr:j?'c_NinjaGreen':'c_NinjaGray'});FX2('anim','x_smoke',P.x-12,P.y+4,.4);FX2('anim','x_smoke',P.x+12,P.y+4,.4);sfxA('portal');break}
 const b=$('aart'+i);if(b){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}}
function interactables(){const P=A.P;let best=null,bd=22;for(const o of A.L.objs){if(o.gone)continue;let ok=false;
  switch(o.k){case 'chest':ok=!o.open;break;case 'brazier':ok=!o.lit;break;case 'orb':ok=!o.lit;break;case 'cage':ok=!o.free;break;case 'lever':ok=!o.used;break;case 'npc':case 'scroll':case 'mural':ok=true;break;case 'portal':ok=true;break}
  if(!ok)continue;const d=Math.hypot(o.x-P.x,o.y-4-P.y)+(o.k==='npc'||o.k==='scroll'||o.k==='mural'?(o.read?14:6):0);if(d<bd){bd=d;best=o}}
 if(!best&&A.P.keys>0){for(const g of A.L.gates)if(g.lock&&!g.open){const c=g.cells[1];const d=Math.hypot(c[0]*TS+8-P.x,c[1]*TS+8-P.y);if(d<30)return{k:'lockgate',g,x:c[0]*TS+8,y:c[1]*TS+8}}}
 if(!best)for(const g of A.L.gates)if(g.lock&&!g.open){const c=g.cells[1];if(Math.hypot(c[0]*TS+8-P.x,c[1]*TS+8-P.y)<30)return{k:'lockgate',g,x:c[0]*TS+8,y:c[1]*TS+8}}
 return best}
const USELBL={chest:'Abrir',brazier:'Acender',orb:'Tocar',cage:'Libertar',lever:'Puxar',npc:'Falar',scroll:'Ler',mural:'Ler',portal:'Sair',lockgate:'Destrancar'};
function advUse(){if(!A||mode!=='play')return;const o=interactables();if(!o)return;const P=A.P;
 switch(o.k){
  case 'chest':openChest(o);break;
  case 'brazier':o.lit=1;sfxA('fire');FX2('anim','x_flam',o.x,o.y-6,.5);stepProgress('braziers');break;
  case 'orb':{const st=A.L.steps[o.step];if(st.done)break;if(o.c===st.order[st.pos]){o.lit=1;st.pos++;sfxA('bell');stepProgress('orbs')}else{if(A.T<(A.orbCd||0))break;A.orbCd=A.T+2.5;for(const q of A.L.objs)if(q.k==='orb')q.lit=0;st.pos=0;st.n=0;updObjective();sfxA('hurt');toast('Ordem errada! As esferas apagaram.',1800);for(let j=0;j<(A.E.length<60?3:0);j++){const a=j/3*TAU;const e=advSpawn(pick(A.L.M.tab),o.x+Math.cos(a)*30,o.y+Math.sin(a)*30,{awake:true});if(e)FX2('anim','x_smoke',e.x,e.y+4,.4)}}break}
  case 'mural':{const st=A.L.steps[o.step];st.read=1;o.read=1;advDialog([{spr:null,name:'Mural antigo',text:'As pinturas mostram esferas acesas nesta ordem: '+st.order.map(c=>ACOL[c]).join(', ')+'.'}]);break}
  case 'cage':o.free=1;(A.rescued=A.rescued||[]).push(o.spr);sfxA('stone');sfxA('success');stepProgress('rescue');advDrop('coin',o.x,o.y,ri(3,6));advDialog([{spr:o.spr,name:'Aldeão',text:pick(['Obrigado, herói! Eu volto para o acampamento.','Você me salvou! Cuidado, os monstros vieram daquela direção.','Pensei que nunca sairia daqui… obrigado!'])}]);break;
  case 'lever':o.used=1;sfx('click');openSecret(o.door);break;
  case 'npc':o.read=1;advDialog([{spr:o.spr,name:guideOf(A.mi).name,text:o.talk}]);break;
  case 'scroll':o.read=1;advDialog([{spr:null,name:'Pergaminho',text:o.talk}]);break;
  case 'portal':advFinish(true);break;
  case 'lockgate':if(A.P.keys>0){A.P.keys--;o.g.lock=0;openGate(o.g);toast('Porta destrancada!',1500);stepProgress('key')}else toast('Está trancada. Encontre a chave.',1500);break}}
function openSecret(door){const L=A.L;for(const [x,y] of door){L.t[y*L.W+x]=1;paintFloor(x,y);FX2('anim','x_smoke',x*TS+8,y*TS+12,.4)}A.secrets++;A.shake=.25;sfxA('secret');sfxA('stone');toast('Uma passagem secreta se abriu!',2200)}
function openChest(o0){o0.open=1;A.chests++;sfxA('chest');const L=A.L,lv=L.lv,luck=A.st.coin;FX2('rays',null,o0.x,o0.y-6,.9);const o={x:o0.x,y:o0.y+15,size:o0.size,key:o0.key};
 const cm=o.size===3?ri(15,25):o.size===2?ri(8,12):ri(3,6);advDrop('coin',o.x,o.y,cm);if(Math.random()<.6)advDrop('arrows',o.x+6,o.y,ri(5,9));
 if(o.key){advDrop('key',o.x,o.y+4);return}
 if(o.size===3){advLoot(rollItem(lv+1,2.2,null,1),o.x-10,o.y);advLoot(rollItem(lv+1,1.6),o.x+10,o.y)}
 else if(o.size===2){advLoot(rollItem(lv,1.5),o.x-8,o.y);advLoot(rollItem(lv,1.2),o.x+8,o.y)}
 else if(Math.random()<.65)advLoot(rollItem(lv,1),o.x,o.y)}
/* ---------- diálogos ---------- */
function advDialog(lines,cb){if(!A)return;A.dlg={lines,i:0,cb};mode='dialog';AIN.atk=AIN.rng=false;joy=null;showDlg()}
function showDlg(){const d=A.dlg,l=d.lines[d.i];const el=$('adlg');el.className='on';el.innerHTML=`${l.spr?`<img src="${face(l.spr)}" alt="">`:`<img src="${icon('scroll')}" alt="" style="padding:8px">`}<div><b>${l.name}</b><p>${l.text}</p><small>Toque para continuar</small></div>`}
function dlgNext(){const d=A&&A.dlg;if(!d)return;d.i++;if(d.i>=d.lines.length){A.dlg=null;$('adlg').className='';mode='play';advLast=performance.now();if(d.cb)d.cb()}else showDlg()}
/* ---------- atualização ---------- */
function advUpdate(dt){
 const P=A.P,L=A.L,st=A.st;A.T+=dt;
 // movimento
 for(const k in P.buff){P.buff[k]-=dt;if(P.buff[k]<=0)delete P.buff[k]}
 if(P.roll>0){P.roll-=dt;moveC(P,P.rvx*dt,P.rvy*dt,P.r)}
 else{const [dx,dy]=inputVec();const m=Math.hypot(dx,dy);P.moving=m>.1;const sp=st.spd*(P.buff.vento?1.8:1)*(P.atkT>0?.55:1);
  if(P.moving){moveC(P,dx*sp*dt,dy*sp*dt,P.r);if(P.atkT<=0){P.ang=Math.atan2(dy,dx);P.dir=dirOf(dx,dy)}P.walk+=dt*m;if(Math.random()<.1)A.PRT.push({x:P.x+rnd(-3,3),y:P.y,vx:rnd(-6,6),vy:-rnd(4,10),t:.3,c:'rgba(255,255,255,.45)'})}}
 for(const k of ['cd','rcd','rollCd','pot','inv','atkT','comboT'])if(P[k]>0)P[k]-=dt;for(let i=0;i<3;i++)if(P.arts[i]>0)P.arts[i]-=dt;
 if(AIN.atk)advSwing();if(AIN.rng)advShoot();
 if(A.st.regen&&P.hp<P.max)P.hp=Math.min(P.max,P.hp+A.st.regen*dt*1.5);if(P.heal>0){const h=Math.min(P.heal,dt*60);P.hp=Math.min(P.max,P.hp+h);P.heal-=h}
 // salas
 const rm=roomAt(P.x,P.y);if(rm&&rm!==A.lastRoom){A.lastRoom=rm;wakeRoom(rm);
  if(L.path.includes(rm)&&rm.kind!=='boss')A.check={x:rm.cx*TS+8,y:rm.cy*TS+8};
  if(rm.ambush!=null&&!rm.amb){rm.amb=1;startAmbush(rm)}
  if(rm.bossRoom&&!A.boss&&!A.bossDead)startBoss(rm)}
 A.revT=(A.revT||0)-dt;if(A.revT<=0){A.revT=.2;advRevealAround()}
 // placas
 for(const o of L.objs)if(o.k==='plate'&&!o.on&&Math.hypot(o.x-P.x,o.y-4-P.y)<9){o.on=1;sfx('click');stepProgress('plates')}
 // emboscada
 if(A.amb){const a=A.amb;const alive=A.E.some(e=>!e.dead&&e.amb);if(alive&&A.T-(a.t0||0)>20){a.t0=A.T;const rm=a.room;for(const e of A.E)if(e.amb&&!e.dead&&(e.x<rm.x0*TS||e.x>rm.x1*TS+TS||e.y<rm.y0*TS||e.y>rm.y1*TS+TS||Math.hypot(e.x-A.P.x,e.y-A.P.y)>90)){e.x=rm.cx*TS+8+rnd(-30,30);e.y=rm.cy*TS+8+rnd(-20,20);if(blockedAt(e.x,e.y,4)){e.x=rm.cx*TS+8;e.y=rm.cy*TS+8}FX2('anim','x_smoke',e.x,e.y+4,.4)}}if(!alive){a.wave++;const st2=L.steps[a.step];st2.n=a.wave;updObjective();if(a.wave>=3){A.amb=null;completeStep('ambush');playMus(MISSIONS[A.mi].mus);for(const g of L.gates)if(g.ambLock){g.ambLock=0;if(g.wasOpen)openGate(g)}}else spawnWave(a)}}
 // geradores
 for(const o of L.objs){if(o.k!=='spawner'||o.gone)continue;if(o.fl>0)o.fl-=dt;o.t-=dt;if(o.t<=0&&Math.hypot(o.x-P.x,o.y-P.y)<170){o.t=4.5;const n=A.E.filter(e=>!e.dead&&e.src===o).length;if(n<4){const e=advSpawn(pick(L.M.tab),o.x+rnd(-14,14),o.y+rnd(-6,14),{awake:true});if(e){e.src=o;FX2('anim','x_smoke',e.x,e.y+4,.4)}}}}
 // zonas de cura
 if(A.zones)for(const z of A.zones){z.t+=dt;if(Math.hypot(P.x-z.x,P.y-z.y)<z.r)P.hp=Math.min(P.max,P.hp+z.amt/z.life*dt*1.2)}if(A.zones)A.zones=A.zones.filter(z=>z.t<z.life);
 // chamas em órbita
 if(A.orbit){A.orbitT-=dt;if(A.orbitT<=0)A.orbit=null;else for(const o of A.orbit){o.a+=3.2*dt;o.x=P.x+Math.cos(o.a)*28;o.y=P.y-4+Math.sin(o.a)*22;for(const e of A.E){if(e.dead)continue;if(Math.hypot(e.x-o.x,e.y-o.y)<e.r+6){const lt=o.hit.get(e)||-9;if(A.T-lt<.5)continue;o.hit.set(e,A.T);advHit(e,A.orbitD,0,0)}}}}
 updAllies(dt);updEnemies2(dt);updProj(dt);updLoot(dt);
 if(A.boss&&!A.boss.dead)bossAI2(A.boss,dt);
 for(const p of A.PRT){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*dt}A.PRT=A.PRT.filter(p=>p.t>0);if(A.PRT.length>300)A.PRT.splice(0,A.PRT.length-300);
 for(const f of A.FX)f.t+=dt;A.FX=A.FX.filter(f=>f.t<f.life);for(const n of A.NUM)n.t+=dt;A.NUM=A.NUM.filter(n=>n.t<.6);
 if(A.shake>0)A.shake-=dt;if(A.flash>0)A.flash-=dt;
 // brasa da armadura
 if(st.E.brasa){A.brasaT=(A.brasaT||0)-dt;if(A.brasaT<=0){A.brasaT=1;for(const e of A.E)if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<26)advHit(e,st.E.brasa)}}
 // derrota
 if(P.hp<=0){A.lives--;if(A.lives>0){P.hp=P.max;P.x=A.check.x;P.y=A.check.y;P.inv=2.5;A.flash=.6;sfxA('heal');toast(`Você caiu! Restam ${A.lives} vida${A.lives>1?'s':''}.`,2200);for(const e of A.E)if(!e.dead&&!e.boss&&Math.hypot(e.x-P.x,e.y-P.y)<90){e.x+=(e.x-P.x)*.8;e.y+=(e.y-P.y)*.8}}else advFinish(false)}
}
function advHurt(d,src){const P=A.P;if(P.inv>0||P.roll>0||A.done)return;d=d*(1-A.st.def)*(P.buff.escudo?.4:1);d=Math.max(1,Math.round(d));P.hp-=d;P.inv=.5;A.shake=Math.max(A.shake,.18);sfxA('hurt');vib(25);if(SAVE.opt.nums)A.NUM.push({x:P.x,y:P.y-22,v:d,t:0,c:'r'});if(A.st.E.espinhos&&src&&!src.dead)advHit(src,d*A.st.E.espinhos)}
function roomCheck(rm){for(const dy of [2,1,3,0,-1]){const x=rm.cx*TS+8,y=(rm.cy+dy)*TS+8;if(!blockedAt(x,y,5)){A.check={x,y};return}}}
function startAmbush(rm){const L=A.L;const si=rm.ambush;roomCheck(rm);A.amb={room:rm,wave:0,step:si};
 for(const g of L.gates){const touches=g.cells.some(([x,y])=>Math.abs(x-rm.cx)<=SL/2+1&&Math.abs(y-rm.cy)<=SL/2+1);if(touches){g.ambLock=1;g.wasOpen=g.open;if(g.open){g.open=false;for(const [x,y] of g.cells)L.t[y*L.W+x]=2}}}
 toast('Emboscada! Sobreviva a 3 ondas.',2200);sfxA('alert');playMus('atense');spawnWave(A.amb)}
function spawnWave(a){const rm=a.room,n=4+a.wave*2+A.L.threat;a.t0=A.T;const tab=A.L.M.tab.filter(k=>EN[k]&&EN[k].beh!=='flee'&&!EN[k].prop);for(let i=0;i<n;i++){let x,y,g=0;do{x=ri(rm.x0+1,rm.x1-1);y=ri(rm.y0+1,rm.y1-1);g++}while(solidT(tAt(A.L,x,y))&&g<20);const e=advSpawn(pick(tab.length?tab:A.L.M.tab),x*TS+8,y*TS+8,{awake:true,force:true,elite:a.wave===2&&i===0});if(e){e.amb=1;FX2('anim','x_smoke',e.x,e.y+4,.4)}}}
function startBoss(rm){const L=A.L,k=L.M.boss;roomCheck(rm);const g=L.gates[L.path.length-2];if(g&&g.open){g.open=false;g.bossLock=1;for(const [x,y] of g.cells)L.t[y*L.W+x]=2}
 const b=advSpawn(k,rm.cx*TS+8,(rm.cy-2)*TS+8,{awake:true,force:true});b.hp=b.max=Math.round(BOSS[k].hp*.28*(1+(L.lv-1)*.13)*(1+L.threat*.15));b.st=0;b.stT=2;A.boss=b;A.flash=.5;A.shake=.4;A.bossIntro=1.8;sfxA('boss');vib(120);playMus('afight');
 toast(EN[k].n,2600)}
/* ---------- inimigos ---------- */
function updEnemies2(dt){const P=A.P;
 for(const e of A.E){if(e.dead)continue;e.ph+=dt;if(e.flash>0)e.flash-=dt;if(e.slow>0)e.slow-=dt;if(e.spawnT>0){e.spawnT-=dt;continue}
  if(e.burnT>0){e.burnT-=dt;e.burnTick=(e.burnTick||0)-dt;if(e.burnTick<=0){e.burnTick=1;advHit(e,e.burn);if(Math.random()<.5)A.PRT.push({x:e.x,y:e.y-8,vx:0,vy:-20,t:.4,c:'#ff8a3a'})}}
  const kk=Math.min(1,dt*9);if(e.kx||e.ky){moveC(e,e.kx*dt,e.ky*dt,e.r*.8);e.kx-=e.kx*kk;e.ky-=e.ky*kk}
  if(e.stun>0){e.stun-=dt;continue}if(e.boss)continue;
  const d=EN[e.type];let dx=P.x-e.x,dy=P.y-e.y;const dist=Math.hypot(dx,dy)||1;dx/=dist;dy/=dist;
  if(!e.awake){if(dist<95&&lineClear(e.x,e.y-6,P.x,P.y-6)){e.awake=true;if(e.room)wakeRoom(e.room)}else{e.stT-=dt;if(e.stT<=0){e.stT=rnd(1.5,3);e.wa=rnd(0,TAU);e.wm=Math.random()<.5}if(e.wm){const hx=e.home.x-e.x,hy=e.home.y-e.y;const ax=Math.cos(e.wa)+hx*.02,ay=Math.sin(e.wa)+hy*.02;moveC(e,ax*e.spd*.3*dt,ay*e.spd*.3*dt,e.r*.8);e.dir=dirOf(ax,ay)}continue}}
  if(d.beh==='flee'){moveC(e,-dx*e.spd*dt,-dy*e.spd*dt,e.r*.8);e.dir=dirOf(-dx,-dy);continue}
  let sp=e.spd*(e.slow>0?.45:1),mx=dx,my=dy;
  const shooter=d.beh==='shootIce'||d.beh==='shootFire'||d.beh==='shootKunai'||d.beh==='shoot3';
  if(shooter){const want=dist<58?-1:dist>92?1:0;mx*=want;my*=want;e.shot-=dt;if(e.shot<=0&&dist<190&&lineClear(e.x,e.y-6,P.x,P.y-6)){e.shot=2.4;const a=Math.atan2(P.y-e.y,P.x-e.x);const k=d.beh==='shootIce'?'ice':d.beh==='shootFire'?'fire':d.beh==='shootKunai'?'kunai':'water';const ns=d.beh==='shoot3'?3:1;for(let j=0;j<ns;j++){const aa=a+(j-(ns-1)/2)*.3;A.EP=A.EP||[];A.EP.push({k,x:e.x,y:e.y-8,vx:Math.cos(aa)*80,vy:Math.sin(aa)*80,dmg:e.dmg,t:0,life:3})}}}
  else{ // corpo a corpo com aviso
   if(e.st===1){sp=0;e.stT-=dt;if(e.stT<=0){e.st=0;e.cd=1.1;const reach=e.r+P.r+15;if(dist<reach)advHurt(e.dmg,e);e.kx+=dx*90;e.ky+=dy*90}}
   else{e.cd-=dt;if(dist<e.r+P.r+9&&e.cd<=0){e.st=1;e.stT=.38;sp=0}
    if(d.beh==='zig'||d.beh==='swoop'){const w=Math.sin(e.ph*(d.beh==='zig'?3:4))*(d.beh==='zig'?.6:1);mx=dx-dy*w;my=dy+dx*w}
    if(d.beh==='hop')sp*=Math.sin(e.ph*6)>0?1.4:.35;
    if(d.beh==='dash'||d.beh==='dashZ'){e.stT-=dt;if(e.stT<=0){e.dsh=e.dsh?0:1;e.stT=e.dsh?.3:rnd(2.5,4)}if(e.dsh)sp*=2.2}}}
  if(sp>0){const hit=moveC(e,mx*sp*dt,my*sp*dt,e.r*.8);e.dir=dirOf(mx,my);if(hit){e.stuck=(e.stuck||0)+dt;if(e.stuck>.5){e.stuck=0;const s2=Math.random()<.5?1:-1;e.kx+=-dy*s2*60;e.ky+=dx*s2*60}}}
 }
 // separação simples
 const al=A.E.filter(e=>!e.dead&&e.awake&&!e.boss);for(let i=0;i<al.length;i++)for(let j=i+1;j<al.length;j++){const a=al[i],b=al[j],dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy)||.01,ov=(a.r+b.r)*.8-d;if(ov>0){const f=ov*.5/d;moveC(a,dx*f,dy*f,a.r*.8);moveC(b,-dx*f,-dy*f,b.r*.8)}}
 A.E=A.E.filter(e=>!e.dead);
 // projéteis inimigos
 if(A.EP){for(const p of A.EP){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.t>p.life||solidT(tAt(A.L,Math.floor(p.x/TS),Math.floor((p.y+6)/TS)))){p.dead=true;FX2('spark',null,p.x,p.y,.14);continue}if(Math.hypot(p.x-P.x,p.y-(P.y-6))<6){p.dead=true;advHurt(p.dmg)}}A.EP=A.EP.filter(p=>!p.dead)}}
function bossAI2(e,dt){const P=A.P,B=BOSS[e.type];let dx=P.x-e.x,dy=P.y-e.y;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;e.stT-=dt;
 if(e.st===0){moveC(e,dx*e.spd*dt,dy*e.spd*dt,e.r*.7);e.dir=dirOf(dx,dy);if(d<e.r+P.r+4){e.cd-=dt;if(e.cd<=0){advHurt(e.dmg,e);e.cd=1}}
  if(e.stT<=0){e.atk=pick(B.atk);e.st=1;e.stT=e.atk==='slam'?.9:.65;e.cdir=[dx,dy];e.sr=e.r>=16?56:46;if(e.atk==='slam')FX2('warn',null,e.x,e.y,.9,{r:e.sr})}}
 else if(e.st===1){if(e.stT<=0){
   if(e.atk==='charge'){e.st=2;e.stT=.75}
   else if(e.atk==='slam'){if(Math.hypot(P.x-e.x,P.y-e.y)<e.sr+P.r)advHurt(e.dmg*1.2,e);A.FX.push({k:'shock',x:e.x,y:e.y,r:e.sr,t:0,life:.4});for(let i=0;i<6;i++){const a=i/6*TAU;FX2('anim','x_rockspike',e.x+Math.cos(a)*e.sr*.7,e.y+Math.sin(a)*e.sr*.45+8,.5)}A.shake=.35;sfxA('explo');e.st=0;e.stT=rnd(1.8,2.6)}
   else if(e.atk==='summon'){const mt=B.min||'hitodama';for(let i=0;i<3;i++){const a=i/3*TAU+e.ph;const m=advSpawn(mt==='kintanuki'?'tanuki':mt,e.x+Math.cos(a)*26,e.y+Math.sin(a)*26,{awake:true});if(m){m.minion=1;FX2('anim','x_smoke',m.x,m.y+4,.35)}}sfxA('bell');e.st=0;e.stT=rnd(2.2,3)}
   else{const k=e.atk==='water'?'water':e.atk==='ice'?'ice':'fire';A.EP=A.EP||[];const n=e.atk==='water'?16:12;for(let i=0;i<n;i++){const a=i/n*TAU+e.ph;A.EP.push({k,x:e.x,y:e.y-16,vx:Math.cos(a)*62,vy:Math.sin(a)*62,dmg:Math.round(e.dmg*.55),t:0,life:3})}sfx(k==='water'?'water':k==='ice'?'ice':'fire');e.st=0;e.stT=rnd(1.8,2.5)}}}
 else if(e.st===2){const hit=moveC(e,e.cdir[0]*(B.cs||170)*dt,e.cdir[1]*(B.cs||170)*dt,e.r*.7);if(Math.hypot(P.x-e.x,P.y-e.y)<e.r+P.r+2)advHurt(e.dmg,e);if(hit||e.stT<=0){if(hit){A.shake=.25;e.stun=.6}e.st=0;e.stT=rnd(1.4,2.4)}}}
function updAllies(dt){for(const a of A.ALLY){a.t+=dt;a.ph+=dt;a.cd-=dt;const tg=nearestEnemy(a.x,a.y,140,false);if(tg){const dx=tg.x-a.x,dy=tg.y-a.y,d=Math.hypot(dx,dy)||1;if(d>14)moveC(a,dx/d*70*dt,dy/d*70*dt,5);a.dir=dirOf(dx,dy);if(d<20&&a.cd<=0){a.cd=.5;advHit(tg,a.dmg,dx/d*60,dy/d*60);A.FX.push({k:'slash',ang:Math.atan2(dy,dx),r:20,t:0,life:.2,ox:a.x,oy:a.y})}}else{const dx=A.P.x-a.x,dy=A.P.y-a.y,d=Math.hypot(dx,dy);if(d>30)moveC(a,dx/d*70*dt,dy/d*70*dt,5)}}
 A.ALLY=A.ALLY.filter(a=>{if(a.t>=a.life){FX2('anim','x_smoke',a.x,a.y+4,.4);return false}return true})}
function updProj(dt){const P=A.P;
 for(const o of A.PR){o.t+=dt;if(o.t>=o.life){o.dead=true;if(o.k==='coin'){advAoE(o.x,o.y,o.r,o.dmg);A.shake=.2}continue}
  if(o.k==='coin')continue;
  if(o.k==='fuma'){if(o.out){const nx=o.x+Math.cos(o.a)*150*dt,ny=o.y+Math.sin(o.a)*150*dt;o.d+=150*dt;if(o.d>=o.D||solidT(tAt(A.L,Math.floor(nx/TS),Math.floor((ny+6)/TS))))o.out=false;else{o.x=nx;o.y=ny}}else{const dx=P.x-o.x,dy=P.y-6-o.y,d=Math.hypot(dx,dy)||1;o.x+=dx/d*180*dt;o.y+=dy/d*180*dt;if(d<10)o.dead=true}
   for(const e of A.E){if(e.dead)continue;if(Math.hypot(e.x-o.x,e.y-o.y)<e.r+12){const lt=o.hitT.get(e)||-9;if(A.T-lt<.3)continue;o.hitT.set(e,A.T);advHit(e,o.dmg,Math.cos(o.a)*60,Math.sin(o.a)*60)}}continue}
  o.x+=o.vx*dt;o.y+=o.vy*dt;
  if(solidT(tAt(A.L,Math.floor(o.x/TS),Math.floor((o.y+6)/TS)))){const tx=Math.floor(o.x/TS),ty=Math.floor((o.y+6)/TS);if(tAt(A.L,tx,ty)===4)crackHit(tx,ty);o.dead=true;FX2('spark',null,o.x,o.y,.14);if(o.ex)advAoE(o.x,o.y,26,o.dmg*o.ex);continue}
  for(const ob of A.L.objs){if(ob.gone)continue;if((ob.k==='pot'||ob.k==='spawner')&&Math.hypot(ob.x-o.x,ob.y-6-o.y)<8){advHitObj(ob,o.dmg);o.dead=true;break}}if(o.dead)continue;
  for(const e of A.E){if(e.dead||o.hit.has(e))continue;if(Math.hypot(e.x-o.x,e.y-e.r-o.y)<e.r+3){o.hit.add(e);advHit(e,o.dmg,o.vx*.25,o.vy*.25);if(o.ex)advAoE(e.x,e.y,26,o.dmg*o.ex,e);
    if(o.b>0){o.b--;let nb=null,bd=90;for(const q of A.E){if(q.dead||o.hit.has(q))continue;const dd=Math.hypot(q.x-e.x,q.y-e.y);if(dd<bd){bd=dd;nb=q}}if(nb){const a=Math.atan2(nb.y-o.y,nb.x-o.x),sp=Math.hypot(o.vx,o.vy);o.vx=Math.cos(a)*sp;o.vy=Math.sin(a)*sp;o.life=o.t+1;break}}
    if(o.pi>0){o.pi--;continue}o.dead=true;break}}}
 A.PR=A.PR.filter(o=>!o.dead)}
function advAoE(x,y,r,dmg,skip){for(const e of A.E){if(e.dead||e===skip)continue;if(Math.hypot(e.x-x,e.y-y)<r+e.r){const a=Math.atan2(e.y-y,e.x-x);advHit(e,dmg,Math.cos(a)*90,Math.sin(a)*90)}}A.FX.push({k:'boom',x,y,r,t:0,life:.3,gl:'gold'});FX2('anim','x_explosion',x,y+r*.4,.45,{s:Math.max(1,Math.round(r/20))});sfxA('explo')}
function updLoot(dt){const P=A.P;const s=advSave();
 for(const l of A.LOOT){l.t+=dt;if(l.vy!=null){l.z=Math.max(0,(l.z||0)-l.vy*dt);l.vy-=260*dt;if(l.z<=0&&l.vy<0){l.vy=null;l.z=0}}
  const d=Math.hypot(l.x-P.x,l.y-4-P.y);if(l.t<.4)continue;
  const mg=A.st.mag||1;if(((l.k==='coin'||l.k==='arrows')&&d<34*mg)||d<22*mg){l.x+=(P.x-l.x)*dt*8;l.y+=(P.y-4-l.y)*dt*8}
  if(d<13){l.got=true;switch(l.k){
   case 'coin':A.coins+=Math.round(l.v*A.st.coin);sfxA('coin');break;
   case 'arrows':A.ammo=Math.min(99,A.ammo+l.v);sfxA('coin');A.NUM.push({x:P.x,y:P.y-22,v:l.v,t:0,c:'b'});break;
   case 'food':P.heal=(P.heal||0)+P.max*.25;sfxA('heal');break;
   case 'key':P.keys++;sfxA('gold');toast('Chave dourada! Leve até a porta trancada.',2200);updObjective();break;
   case 'frag':A.frag=1;sfxA('uniq');A.flash=.5;toast('Fragmento da Lanterna Eterna!',2600);break;
   case 'mappiece':{const mm=l.v;s.secrets['m'+mm]=1;sfxA('secret');toast('Mapa rasgado! Uma missão secreta apareceu no mapa.',2800);break}
   case 'item':{const it=l.it;s.inv.push(it);A.found.push(it);sfx(it.r>=1?'chest':'coin');toast(`${RAR[it.r].n}: ${itemName(it)} (Poder ${it.p})`,1800);break}}}}
 A.LOOT=A.LOOT.filter(l=>!l.got);
 for(const o of A.L.objs){if(o.gone)continue;if(o.k==='keyitem'&&Math.hypot(o.x-P.x,o.y-4-P.y)<10){o.gone=true;P.keys++;sfxA('gold');toast('Chave dourada! Leve até a porta trancada.',2200);updObjective()}
  if(o.k==='mappiece'&&Math.hypot(o.x-P.x,o.y-4-P.y)<10){o.gone=true;advDrop('mappiece',o.x,o.y,o.mission);A.LOOT[A.LOOT.length-1].t=1}}}
/* ---------- desenho ---------- */
let acx=0,acy=0;
function advDraw(now){
 const L=A.L,P=A.P,M=L.M;const sk=A.shake>0&&SAVE.opt.shake;
 let cx=Math.round(P.x-VW/2)+(sk?ri(-2,2):0),cy=Math.round(P.y-VH/2-10)+(sk?ri(-2,2):0);acx=cx;acy=cy;
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 ctx.fillStyle=M.bg||'#000';ctx.fillRect(0,0,VW,VH);
 const sx=clamp(cx,0,L.cv.width),sy=clamp(cy,0,L.cv.height),sw=Math.min(VW,L.cv.width-sx),sh=Math.min(VH,L.cv.height-sy);if(sw>0&&sh>0)ctx.drawImage(L.cv,sx,sy,sw,sh,sx-cx,sy-cy,sw,sh);
 // chão dinâmico: portões, rachaduras, placas, zonas
 const tx0=Math.floor(cx/TS)-1,tx1=Math.floor((cx+VW)/TS)+1,ty0=Math.floor(cy/TS)-1,ty1=Math.floor((cy+VH)/TS)+1;
 for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){const v=tAt(L,tx,ty);const X=tx*TS-cx,Y=ty*TS-cy;
  if(v===2){ctx.drawImage(IMG.o_block,X,Y);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(X,Y+14,16,2)}
  else if(v===4){ctx.fillStyle=M.wallTop||M.wall;ctx.fillRect(X,Y,TS,TS);ctx.fillStyle=M.rim;ctx.fillRect(X,Y,TS,2);ctx.fillStyle='rgba(0,0,0,.55)';const c=(L.crack&&L.crack[ty*L.W+tx])||0;ctx.fillRect(X+5,Y+3,1,5);ctx.fillRect(X+6,Y+8,1,4);ctx.fillRect(X+7,Y+11,3,1);ctx.fillRect(X+10,Y+5,1,4);if(c>=1){ctx.fillRect(X+3,Y+10,4,1);ctx.fillRect(X+11,Y+9,2,1)}if(c>=2){ctx.fillRect(X+8,Y+2,1,6);ctx.fillRect(X+12,Y+12,1,3)}
   if(Math.sin(now*2+tx*3)>.96){ctx.fillStyle='#fff';ctx.fillRect(X+7,Y+7,1,1)}}}
 for(const g of L.gates)if(g.lock&&!g.open){const c=g.cells[1];ctx.drawImage(IMG.o_lock,c[0]*TS-cx,c[1]*TS-cy)}
 if(A.zones)for(const z of A.zones){const a=Math.min(1,(z.life-z.t)*2);ctx.globalAlpha=.35*a;pxEllipse(z.x-cx,z.y-cy,z.r,z.r*.6,'#6fe07a');ctx.globalAlpha=.8*a;pxRing(z.x-cx,z.y-cy,z.r,'#c8ffb0',.6);ctx.globalAlpha=1;if(Math.random()<.3)A.PRT.push({x:z.x+rnd(-z.r,z.r)*.7,y:z.y,vx:0,vy:-20,t:.6,c:'#a8ffa0'})}
 for(const o of L.objs){if(o.k!=='plate')continue;ctx.drawImage(o.on?IMG.o_plate2:IMG.o_plate,o.x-8-cx,o.y-12-cy)}
 for(const f of A.FX)if(f.k==='warn'){const k=f.t/f.life;ctx.globalAlpha=.22+.3*Math.abs(Math.sin(f.t*14));pxEllipse(f.x-cx,f.y-cy,f.r,f.r*.6,'#ff2a2a');ctx.globalAlpha=1}
 // lista ordenada por Y
 const list=[];const inV=(x,y,m=40)=>x>cx-m&&x<cx+VW+m&&y>cy-m&&y<cy+VH+m+30;
 for(const o of L.objs)if(!o.gone&&o.k!=='plate'&&inV(o.x,o.y))list.push({y:o.y,o});
 for(const e of A.E)if(inV(e.x,e.y))list.push({y:e.y,e});
 for(const a of A.ALLY)list.push({y:a.y,a});
 for(const ed of L.edge)if(inV(ed.x,ed.y,48))list.push({y:ed.y,ed});
 for(const l of A.LOOT)if(inV(l.x,l.y))list.push({y:l.y-1,l});
 list.push({y:P.y,p:1});list.sort((a,b)=>a.y-b.y);
 for(const it of list){if(it.p)drawAdvPlayer(cx,cy,now);else if(it.e)drawAdvEnemy(it.e,cx,cy,now);else if(it.o)drawObj(it.o,cx,cy,now);else if(it.a)drawAlly(it.a,cx,cy,now);else if(it.l)drawLoot(it.l,cx,cy,now);else{const d=it.ed;ctx.drawImage(d.im,Math.round(d.x-d.im.width/2-cx),Math.round(d.y-d.im.height-cy))}}
 // projéteis
 for(const o of A.PR){const X=Math.round(o.x-cx),Y=Math.round(o.y-cy);
  if(o.k==='arrow')frame('x_arrowp',0,0,X,Y,{rot:Math.atan2(o.vy,o.vx)});else if(o.k==='kunai')frame('x_kunai',0,0,X,Y,{rot:Math.atan2(o.vy,o.vx)});else if(o.k==='shuri')frame('x_shuriken',Math.floor(o.t*24),0,X,Y+8);
  else if(o.k==='fuma')frame('x_bigshuriken',Math.floor(o.t*16),0,X,Y+14,{s:1.4});
  else if(o.k==='coin'){const k=o.t/o.life;ctx.globalAlpha=.3+.4*k;pxEllipse(X,Y,o.r*.6*(.5+k*.5),o.r*.3*(.5+k*.5),'#000');ctx.globalAlpha=1;const yy=Math.round(Y-(1-k)*140);glow('gold','m',X,yy-10,.6);frame('i_coins',Math.floor(o.t*12),0,X,yy,{s:3})}}
 if(A.orbit)for(const o of A.orbit){if(o.x==null)continue;glow('gold','m',o.x-cx,o.y-cy,.45);frame('x_fireball',Math.floor(now*12),0,o.x-cx,o.y-cy+8)}
 if(A.EP)for(const p of A.EP){const X=Math.round(p.x-cx),Y=Math.round(p.y-cy),a=Math.atan2(p.vy,p.vx);if(p.k==='ice'){glow('blue','s',X,Y,.7);frame('x_icespike',Math.floor(p.t*12)%3,0,X,Y,{rot:a})}else if(p.k==='water'){glow('blue','s',X,Y,.6);ctx.drawImage(ART.water,X-2,Y-2)}else if(p.k==='kunai')frame('x_kunai',0,0,X,Y,{rot:a});else{glow('red','s',X,Y,.8);frame('x_fireball',Math.floor(p.t*12),0,X,Y,{rot:a+Math.PI})}}
 // efeitos
 for(const f of A.FX){if(f.t<0)continue;const X=Math.round(f.x-cx),Y=Math.round(f.y-cy),k=f.t/f.life;
  switch(f.k){
   case 'slash':{const ox=(f.ox!=null?f.ox:P.x)-cx,oy=(f.oy!=null?f.oy:P.y)-7-cy;const s=Math.min(f.big?1.4:1.15,f.r/26);const key=f.arc>=6?'x_slashBig':f.big?'x_slashBig':'x_slash';const n=nFrames(key);const off=f.arc>=6?0:Math.min(f.r,34)*.45;frame(key,Math.min(n-1,Math.floor(k*n)),0,ox+Math.cos(f.ang)*off,oy+Math.sin(f.ang)*off,{rot:f.ang,s,a:.9});break}
   case 'spark':{ctx.fillStyle='#fff';const r=Math.round(1+k*4);ctx.fillRect(X-r,Y,r*2+1,1);ctx.fillRect(X,Y-r,1,r*2+1);ctx.fillStyle='#ffe08a';ctx.fillRect(X-1,Y-1,3,3);break}
   case 'anim':{const kk=f.a;if(!IMG[kk])break;const n=nFrames(kk);frame(kk,Math.min(n-1,Math.floor(k*n)),0,X,Y,{s:f.s||1});break}
   case 'boom':glow(f.gl||'gold','l',X,Y,(1-k)*.8);break;
   case 'ring':ctx.globalAlpha=1-k;pxRing(X,Y,f.r*(.3+.7*k),'#fff0b0',.75);pxRing(X,Y,f.r*(.25+.65*k),'#9fe0ff',.75);ctx.globalAlpha=1;break;
   case 'shock':ctx.globalAlpha=1-k;pxRing(X,Y,f.r*(.5+.6*k),'#ffd0a0',.6);pxRing(X,Y,f.r*(.3+.5*k),'#ff6a3a',.6);ctx.globalAlpha=1;break;
   case 'rays':{ctx.save();ctx.translate(X,Y);ctx.rotate(now*1.5);ctx.globalAlpha=(1-k)*.55;ctx.fillStyle='#fff2b0';for(let i=0;i<8;i++){ctx.rotate(TAU/8);ctx.fillRect(-1,0,3,22+k*10)}ctx.restore();ctx.globalAlpha=1;glow('gold','l',X,Y,(1-k)*.7);break}
   case 'bolt':{glow('gold','l',X,Y,(1-k)*.8);ctx.strokeStyle=Math.floor(f.t*30)%2?'#ffffff':'#ffe84a';ctx.lineWidth=2;ctx.beginPath();if(f.from){ctx.moveTo(f.from[0]-cx,f.from[1]-cy);ctx.lineTo(X+rnd(-4,4),(Y+f.from[1]-cy)/2);ctx.lineTo(X,Y)}else{let yy=Y-110;ctx.moveTo(X,yy);for(let i=0;i<6;i++){yy+=18;ctx.lineTo(X+rnd(-5,5),Math.min(yy,Y))}ctx.lineTo(X,Y)}ctx.stroke();break}}}
 for(const p of A.PRT){ctx.fillStyle=p.c;ctx.fillRect(Math.round(p.x-cx),Math.round(p.y-cy),1,1)}
 // escuridão
 if(M.dark){nctx.globalCompositeOperation='source-over';nctx.clearRect(0,0,VW,VH);nctx.fillStyle=`rgba(6,4,14,${.82*M.dark})`;nctx.fillRect(0,0,VW,VH);nctx.globalCompositeOperation='destination-out';
  const hole=(x,y,r,a)=>{if(x<-r||y<-r||x>VW+r||y>VH+r)return;const g=nctx.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');nctx.fillStyle=g;nctx.fillRect(x-r,y-r,r*2,r*2)};
  hole(P.x-cx,P.y-8-cy,105,1);for(const o of L.objs){if(o.gone)continue;if((o.k==='brazier'&&o.lit)||o.k==='portal'||o.k==='camp')hole(o.x-cx,o.y-10-cy,78,.95);else if(o.k==='orb'&&o.lit||o.k==='spawner')hole(o.x-cx,o.y-8-cy,34,.7)}
  for(const p of A.PR)hole(p.x-cx,p.y-cy,18,.5);if(A.orbit)for(const o of A.orbit)hole(o.x-cx,o.y-cy,26,.8);for(const l of A.LOOT)if(l.k==='item')hole(l.x-cx,l.y-8-cy,26,.7);
  ctx.drawImage(night,0,0)}
 // seta do objetivo
 const tg=objTarget();if(tg){const dx=tg.x-P.x,dy=tg.y-P.y,d=Math.hypot(dx,dy);if(d>70){const a=Math.atan2(dy,dx);const ax=VW/2+Math.cos(a)*Math.min(VW/2-14,d),ay=VH/2+Math.sin(a)*Math.min(VH/2-40,d);const bob=Math.sin(now*5)*2;ctx.save();ctx.translate(Math.round(ax+Math.cos(a)*bob),Math.round(ay+Math.sin(a)*bob));ctx.rotate(a);ctx.fillStyle='#000';ctx.fillRect(-4,-3,9,7);ctx.fillStyle='#ffcf4a';ctx.fillRect(-3,-2,4,5);ctx.fillRect(1,-1,3,3);ctx.fillRect(4,0,1,1);ctx.restore()}}
 if(SAVE.opt.nums)for(const n of A.NUM)drawNum(n.v,Math.round(n.x-cx),Math.round(n.y-cy-n.t*20),n.c,1);
 if(P.hp/P.max<.3&&VIG){ctx.globalAlpha=.6+.4*Math.sin(now*6);ctx.drawImage(VIG,0,0);ctx.globalAlpha=1}
 if(A.flash>0){ctx.globalAlpha=Math.min(.6,A.flash);ctx.fillStyle='#fff';ctx.fillRect(0,0,VW,VH);ctx.globalAlpha=1}
 if(joy&&mode==='play'){const r=cv.getBoundingClientRect(),k=VW/r.width;const ox=(joy.ox-r.left)*k,oy=(joy.oy-r.top)*k,jx=(joy.x-r.left)*k,jy=(joy.y-r.top)*k;ctx.globalAlpha=.35;pxRing(ox,oy,16,'#ffffff',1);const vx=jx-ox,vy=jy-oy,l=Math.hypot(vx,vy),m=Math.min(l,16);ctx.fillStyle='#fff';ctx.globalAlpha=.5;ctx.fillRect(Math.round(ox+(l?vx/l*m:0))-3,Math.round(oy+(l?vy/l*m:0))-3,6,6);ctx.globalAlpha=1}
}
function objTarget(){const L=A.L,s=curStep();if(!s){const p=L.objs.find(o=>o.k==='portal');return p?{x:p.x,y:p.y}:null}
 const pick2=k=>{let best=null,bd=1e9;for(const o of L.objs){if(o.gone)continue;if(!k(o))continue;const d=Math.hypot(o.x-A.P.x,o.y-A.P.y);if(d<bd){bd=d;best=o}}return best};
 let o=null;switch(s.k){case 'braziers':o=pick2(o=>o.k==='brazier'&&!o.lit);break;case 'plates':o=pick2(o=>o.k==='plate'&&!o.on);break;case 'orbs':o=s.read?pick2(q=>q.k==='orb'&&!q.lit):pick2(q=>q.k==='mural');break;
  case 'key':if(A.P.keys>0){const g=L.gates.find(g=>g.lock&&!g.open);if(g)return{x:g.cells[1][0]*TS+8,y:g.cells[1][1]*TS+8}}o=pick2(o=>(o.k==='chest'&&o.key&&!o.open)||o.k==='keyitem');if(!o){const k=A.LOOT.find(l=>l.k==='key');if(k)return k}break;
  case 'spawners':o=pick2(o=>o.k==='spawner');break;case 'rescue':o=pick2(o=>o.k==='cage'&&!o.free);break;
  case 'ambush':case 'boss':{const r=L.path[s.room];return{x:r.cx*TS+8,y:r.cy*TS+8}}}
 return o}
function drawAdvPlayer(cx,cy,now){const P=A.P,X=Math.round(P.x-cx),Y=Math.round(P.y-cy);const hurt=P.inv>0&&P.roll<=0&&Math.floor(now*20)%2;
 const spr='c_'+A.st.look;const row=P.atkT>0?4:P.roll>0?5:P.moving?Math.floor(P.walk*9)%4:0;
 ctx.drawImage(ART.shadow,X-7,Y-3);if(P.buff.escudo)glow('gold','m',X,Y-8,.5);if(P.buff.vento&&Math.random()<.4)A.PRT.push({x:P.x,y:P.y-4,vx:rnd(-10,10),vy:-5,t:.25,c:'#c8f0ff'});
 if(P.atkT>0){const ic=baseOf(itemById(advSave().eq.melee)||{t:'melee',k:'katana'}).ic;const k=1-P.atkT/.2;const a=P.ang+(-1.2+k*2.4);const wx=X+Math.cos(a)*9,wy=Y-7+Math.sin(a)*9;if(IMG[ic])frame(ic,0,0,wx,wy,{rot:a+Math.PI/2})}
 frame(spr,P.dir,row,X,Y+1,{white:hurt})}
function drawAlly(a,cx,cy,now){const X=Math.round(a.x-cx),Y=Math.round(a.y-cy);ctx.drawImage(ART.shadow,X-7,Y-3);ctx.globalAlpha=Math.min(1,(a.life-a.t)*2);frame(a.spr,a.dir,Math.floor(a.ph*9)%4,X,Y+1);ctx.globalAlpha=1;glow('purple','s',X,Y-8,.3)}
function drawAdvEnemy(e,cx,cy,now){const X=Math.round(e.x-cx),Y=Math.round(e.y-cy),d=EN[e.type];if(e.spawnT>0)ctx.globalAlpha=1-e.spawnT/.45;
 const o={white:e.flash>0||(e.st===1&&!e.boss&&Math.floor(now*16)%2),ice:e.stun>0&&!e.flash};
 if(e.boss){const k=d.s,n=nFrames(k);ctx.drawImage(ART.shadow,X-22,Y-4,44,8);glow(d.gl,'l',X,Y-20,.18);frame(k,Math.floor(now*8)%n,0,X,Y+4,o);if(e.st===1)frame(k,Math.floor(now*8)%n,0,X,Y+4,{white:1,a:.15+.25*Math.abs(Math.sin(now*18))});ctx.globalAlpha=1;return}
 const bob=d.fly?-3+Math.round(Math.sin(e.ph*4)*2):d.beh==='hop'?-Math.round(Math.max(0,Math.sin(e.ph*6))*4):0;
 ctx.drawImage(ART.shadow,X-7,Y-3);if(e.elite){glow('purple','m',X,Y-8,.45+.15*Math.sin(now*5));if(Math.random()<.2)A.PRT.push({x:e.x+rnd(-6,6),y:e.y-rnd(0,14),vx:0,vy:-12,t:.4,c:'#d8a0ff'})}
 if(d.fly&&d.gl)glow(d.gl,'m',X,Y-8+bob,.25);
 frame(d.s,e.dir,e.awake?Math.floor(e.ph*7)%4:0,X,Y+1+bob,o);
 if(e.hp<e.max){const w=e.elite?18:14;ctx.fillStyle='#000';ctx.fillRect(X-w/2-1,Y-20+bob-(e.elite?2:0),w+2,3);ctx.fillStyle=e.elite?'#d8a0ff':'#e0504a';ctx.fillRect(X-w/2,Y-19+bob-(e.elite?2:0),Math.round(w*e.hp/e.max),1)}
 ctx.globalAlpha=1}
function drawLoot(l,cx,cy,now){const X=Math.round(l.x-cx),Y=Math.round(l.y-cy-(l.z||0));const b=Math.round(Math.sin(now*4+l.x)*1);
 switch(l.k){case 'coin':ctx.drawImage(IMG.i_coin,X-3,Y-7+b);break;case 'arrows':frame('x_arrowp',0,0,X-2,Y-6+b,{rot:-.6});frame('x_arrowp',0,0,X+2,Y-5+b,{rot:-.4});break;
  case 'food':ctx.drawImage(IMG.i_onigiri,X-8,Y-14+b);break;case 'key':glow('gold','m',X,Y-6,.6);ctx.drawImage(IMG.i_goldkey,X-(IMG.i_goldkey.width>>1),Y-10+b);break;
  case 'frag':{glow('gold','l',X,Y-10,.6+.2*Math.sin(now*4));ctx.save();ctx.globalAlpha=.5;ctx.fillStyle='#fff2b0';for(let i=0;i<6;i++){ctx.fillRect(X-1,Y-60+i*4,3,3)}ctx.restore();ctx.drawImage(IMG.i_star,X-(IMG.i_star.width>>1),Y-16+b);break}
  case 'mappiece':glow('gold','m',X,Y-6,.6);ctx.drawImage(IMG.i_scroll,X-8,Y-14+b);break;
  case 'item':{const it=l.it,R=RAR[it.r];// feixe de luz colorido
   ctx.globalAlpha=.25+.1*Math.sin(now*3);ctx.fillStyle=R.c;ctx.fillRect(X-2,Y-70,5,64);ctx.globalAlpha=.5;ctx.fillRect(X-1,Y-70,3,64);ctx.globalAlpha=1;glow(R.g,'m',X,Y-8,.6);
   const b2=baseOf(it);let im=null;if(it.t==='art')im=IMG['ic_'+b2.ic];else if(it.t==='armor')im=IMG.ic_armadura;else im=IMG[b2.ic];if(im){const s=im.width>16?.75:1;ctx.drawImage(im,Math.round(X-im.width*s/2),Math.round(Y-8-im.height*s/2+b),Math.round(im.width*s),Math.round(im.height*s))}break}}}
function drawObj(o,cx,cy,now){const X=Math.round(o.x-cx),Y=Math.round(o.y-cy);
 switch(o.k){
  case 'chest':{const big=o.size>=2;if(o.size===3)glow('gold','m',X,Y-6,.5+.2*Math.sin(now*3));ctx.drawImage(ART.shadow,X-7,Y-3);frame(big?'i_bigchest2':'i_chest',o.open?1:0,0,X,Y+2);if(o.size===3&&!o.open&&Math.random()<.1)A.PRT.push({x:o.x+rnd(-6,6),y:o.y-rnd(4,12),vx:0,vy:-10,t:.5,c:'#ffe08a'});break}
  case 'pot':ctx.drawImage(ART.shadow,X-7,Y-3);ctx.drawImage(IMG.d_pot2,X-(IMG.d_pot2.width>>1),Y-IMG.d_pot2.height+1);break;
  case 'deco':{const im=IMG[o.img]||IMG.d_jizo;ctx.drawImage(im,X-(im.width>>1),Y-im.height+2);break}
  case 'brazier':ctx.drawImage(o.lit?IMG.o_brazOn:IMG.o_brazOff,X-8,Y-14);if(o.lit){glow('gold','m',X,Y-12,.7);frame('x_flam',Math.floor(now*10)%8,0,X,Y-8)}else if(Math.sin(now*4)>.6){ctx.fillStyle='#ffcf4a';ctx.fillRect(X,Y-20,1,2)}break;
  case 'orb':{ctx.drawImage(IMG['o_orb'+o.c],X-8,Y-14);if(o.lit){glow(['white','blue','white','red','gold'][o.c],'m',X,Y-12,.8)}break}
  case 'mural':{ctx.fillStyle='#000';ctx.fillRect(X-15,Y-22,30,16);ctx.fillStyle='#e8d8b0';ctx.fillRect(X-14,Y-21,28,14);const st=A.L.steps[o.step];const cols=['#9a9a9a','#4ab0f0','#f0f0f0','#e8503a','#ffa83a'];st.order.forEach((c,i)=>{ctx.fillStyle='#000';ctx.fillRect(X-12+i*7,Y-17,6,6);ctx.fillStyle=cols[c];ctx.fillRect(X-11+i*7,Y-16,4,4)});break}
  case 'cage':{ctx.drawImage(ART.shadow,X-7,Y-3);if(!o.free){frame('c_'+o.spr,0,Math.floor(now*2)%2?0:0,X,Y+1);ctx.fillStyle='#2a1a10';for(let i=-6;i<=6;i+=3)ctx.fillRect(X+i,Y-17,1,17);ctx.fillRect(X-8,Y-18,17,2);ctx.fillRect(X-8,Y-1,17,2);if(Math.sin(now*3+o.x)>.7){ctx.fillStyle='#fff';ctx.fillRect(X+7,Y-24,1,3);ctx.fillRect(X+7,Y-20,1,1)}}else{o.fade=(o.fade||0)+1/60;if(o.fade<1.5){ctx.globalAlpha=1-o.fade/1.5;frame('c_'+o.spr,1,Math.floor(now*9)%4,X,Y+1-o.fade*14);ctx.globalAlpha=1}}break}
  case 'spawner':{const pulse=.5+.3*Math.sin(now*5);glow('purple','m',X,Y-10,pulse);ctx.drawImage(o.fl>0?whiteOf('d_jizo'):IMG.d_jizo,X-(IMG.d_jizo.width>>1),Y-IMG.d_jizo.height+1);frame('x_spirit',Math.floor(now*8),0,X,Y-4);const max=60*(1+(A.L.lv-1)*.17);if(o.hp>0){ctx.fillStyle='#000';ctx.fillRect(X-8,Y-22,16,3);ctx.fillStyle='#d8a0ff';ctx.fillRect(X-7,Y-21,Math.round(14*(1-o.hp/max)),1)}break}
  case 'lever':{ctx.fillStyle='#000';ctx.fillRect(X-4,Y-3,9,3);ctx.fillStyle='#6a5a4a';ctx.fillRect(X-3,Y-2,7,1);ctx.save();ctx.translate(X,Y-2);ctx.rotate(o.used?.6:-.6);ctx.fillStyle='#000';ctx.fillRect(-1,-11,3,11);ctx.fillStyle='#c8b090';ctx.fillRect(0,-10,1,10);ctx.fillStyle='#e8503a';ctx.fillRect(-1,-13,3,3);ctx.restore();break}
  case 'npc':ctx.drawImage(ART.shadow,X-7,Y-3);frame('c_'+o.spr,0,0,X,Y+1);if(Math.sin(now*3)>0){ctx.fillStyle='#000';ctx.fillRect(X-2,Y-26,5,7);ctx.fillStyle='#ffcf4a';ctx.fillRect(X-1,Y-25,3,3);ctx.fillRect(X-1,Y-21,3,1)}break;
  case 'scroll':ctx.drawImage(IMG.i_scroll,X-8,Y-14+Math.round(Math.sin(now*3)));break;
  case 'camp':glow('gold','l',X,Y-12,.5);frame('x_campfire',Math.floor(now*10)%12,0,X,Y+8);break;
  case 'portal':{const t=now*2;glow('purple','l',X,Y-14,.7);glow('cyan','m',X,Y-14,.6);for(let i=0;i<3;i++){ctx.globalAlpha=.8-i*.2;pxRing(X,Y-14,10+i*5+Math.sin(t+i)*2,i%2?'#c8a0ff':'#9fe0ff',1.3)}ctx.globalAlpha=1;frame('x_circleW',Math.floor(now*8)%4,0,X,Y+2,{s:2,a:.7});if(Math.random()<.3)A.PRT.push({x:o.x+rnd(-10,10),y:o.y-rnd(0,26),vx:0,vy:-14,t:.6,c:'#c8a0ff'});break}
  case 'keyitem':glow('gold','m',X,Y-6,.6);ctx.drawImage(IMG.i_goldkey,X-(IMG.i_goldkey.width>>1),Y-10+Math.round(Math.sin(now*4)));break;
  case 'mappiece':glow('gold','m',X,Y-6,.6);ctx.drawImage(IMG.i_scroll,X-8,Y-14);break}}
