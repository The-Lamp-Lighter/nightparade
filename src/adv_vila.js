/* ===================================================================
   MODO AVENTURA — ACAMPAMENTO, VILA E CABANA
   Os aldeões salvos nas missões vêm morar no acampamento. Com moedas
   o jogador constrói casas, lojas e templos (com bônus) e decora a
   própria cabana. Tudo é montado à mão numa grade, no mesmo palco 2.5D.
   =================================================================== */
// construções: custo em moedas, moradores necessários, casas, bônus
const VB={
 casa1:{n:'Casa de telhado laranja',c:120,cap:2,t:'casa'},casa2:{n:'Casa de barro',c:120,cap:2,t:'casa'},casa3:{n:'Casa de pedra',c:140,cap:2,t:'casa'},
 casa4:{n:'Casa de telhas vermelhas',c:160,cap:3,t:'casa',need:2},casa5:{n:'Casa da colina',c:180,cap:3,t:'casa',need:3},cabana:{n:'Choupana',c:70,cap:1,t:'casa'},
 palhoca:{n:'Palhoça',c:60,cap:1,t:'casa'},iglu:{n:'Iglu',c:90,cap:1,t:'casa',need:2},
 loja:{n:'Loja do mercador',c:300,need:2,t:'func',b:{shop:.15,slot:1},d:'Mercador 15% mais barato e com 1 item a mais'},
 barraca:{n:'Barraca de chá',c:250,need:3,t:'func',b:{pot:.1},d:'Poção enche 10% mais rápido'},
 oficina:{n:'Ferraria',c:450,need:4,t:'func',b:{dmg:.08},d:'+8% de dano'},
 templo:{n:'Templo',c:600,need:6,t:'func',b:{hp:.1},d:'+10% de vida'},
 pagode:{n:'Pagode',c:900,need:8,t:'func',b:{xp:.15,coin:.1},d:'+15% de experiência e +10% de moedas'}};
// decoração: só beleza (algumas brilham à noite)
const VD={torii:{n:'Portal torii',c:80,img:'vb_torii'},estatua:{n:'Estátua do guardião',c:70,img:'vb_estatua'},sapo:{n:'Estátua de sapo',c:50,img:'vb_sapo'},jizo:{n:'Jizō',c:40,img:'vb_jizo'},
 arco:{n:'Arco de pedra',c:90,img:'vb_arco'},band1:{n:'Estandarte vermelho',c:20,img:'vb_band1'},band2:{n:'Estandarte verde',c:20,img:'vb_band2'},band3:{n:'Estandarte roxo',c:20,img:'vb_band3'},band4:{n:'Estandarte amarelo',c:20,img:'vb_band4'},
 braseiro:{n:'Braseiro',c:45,img:'o_brazOn',lit:1},barril:{n:'Barril',c:15,img:'d_barrel'},placa:{n:'Placa',c:15,img:'d_sign'},tenda:{n:'Tenda',c:60,img:'d_tent'},tenda2:{n:'Tenda listrada',c:60,img:'d_tent2'},
 sakura:{n:'Cerejeira',c:55,img:'d_sakura'},arvore:{n:'Árvore',c:35,img:'d_tree'},pinheiro:{n:'Pinheiro',c:35,img:'d_pines'},bambu:{n:'Bambu',c:30,img:'d_bamboo'},arbusto:{n:'Arbusto',c:12,img:'d_bush'},
 flores:{n:'Flores amarelas',c:8,img:'d_flowerY'},flores2:{n:'Flores vermelhas',c:8,img:'d_flowerR'},samambaia:{n:'Samambaia',c:8,img:'d_fern'},pedra:{n:'Pedra',c:10,img:'d_greyrock'},
 lanterna:{n:'Lanterna de pedra',c:40,img:'d_jizo',lit:1},vaso:{n:'Vaso',c:10,img:'d_pot2'}};
// móveis da cabana
const MV={cama_v:{n:'Cama vermelha',c:120},cama_a:{n:'Cama azul',c:120},cama_g:{n:'Cama verde',c:100},futon:{n:'Futon',c:60},planta:{n:'Planta',c:25},gaveta:{n:'Gaveteiro',c:45},armario:{n:'Armário',c:60},
 estante:{n:'Estante',c:70},livros:{n:'Estante de livros',c:110},banco:{n:'Banquinho',c:15},comoda:{n:'Cômoda',c:80},mesa:{n:'Mesa baixa',c:60},cadeira:{n:'Cadeira',c:20},jarro:{n:'Jarro',c:15},
 tapete:{n:'Tapete de palha',c:50,flat:1},esteira:{n:'Esteira',c:25,flat:1},poltrona:{n:'Poltrona',c:90},abajur:{n:'Luminária',c:40,lit:1},banco2:{n:'Banco comprido',c:45},vaso:{n:'Vaso alto',c:30},
 relogio:{n:'Relógio',c:150},bau:{n:'Baú',c:40},lareira:{n:'Fogareiro',c:70,lit:1},globo:{n:'Globo',c:90},bandeira:{n:'Bandeira',c:30}};
function vilaSave(){const s=advSave();if(!s.vila)s.vila={items:[],ppl:[]};if(!s.casa)s.casa={items:[]};if(!s.best)s.best={};return s}
function vilaCap(){const s=vilaSave();return s.vila.items.reduce((t,it)=>t+((VB[it.k]&&VB[it.k].cap)||0),0)}
function vilaMor(){const s=vilaSave();return Math.min(s.vila.ppl.length,vilaCap())}
function vilaBonus(){const s=vilaSave(),b={};for(const it of s.vila.items){const d=VB[it.k];if(d&&d.b)for(const [k,v] of Object.entries(d.b))b[k]=Math.max(b[k]||0,v)}return b}
const footOf=(img,o={})=>{const im=IMG[img];const w=Math.max(1,Math.round(im.width/16));const d=o.t==='casa'||o.t==='func'?2:o.flat?Math.max(1,Math.round(im.height/16)):1;return[w,d]};

/* ---------- cena do acampamento / vila ---------- */
const VW_=26,VH_=20,FIRE=[13,11];
const VCAB={x:6,y:8};                                   // a sua cabana fica sempre aqui
let VED=null;                                          // editor (vila ou cabana) em uso
function campGround(W,H,inside){const M={floor:'g_grass',out:1,wall:'#2a4a2e',rim:'#4a7a4a',bg:'#0e1426'};const L={W,H,M,t:new Uint8Array(W*H),hm:new Float32Array(W*H).fill(NaN),top:new Float32Array(W*H).fill(NaN)};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(inside(x,y)){L.t[i]=1;L.hm[i]=0}else L.top[i]=-.02}return L}
function r3Camp(){if(!r3Init())return false;if(R3.camp&&R3.camp.kind==='vila'){r3Show(true);r3Resize();campRefresh();return true}r3CampLeave();r3Clear();const S=R3.scene;
 R3.blobG=R3.blobG||(()=>{const g=new THREE.CircleGeometry(.4,16);g.rotateX(-Math.PI/2);return g})();R3.blobM=R3.blobM||new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.38,depthWrite:false});
 const inside=(x,y)=>{const dx=(x+.5-VW_/2)/(VW_/2-1.2),dy=(y+.5-VH_/2)/(VH_/2-1.4);return dx*dx+dy*dy+(hash2(x,y,3)-.5)*.12<1};
 const L=campGround(VW_,VH_,inside);
 const lv={all:[],chunks:{},torches:[],camp:1,kind:'vila',L,inside,dyn:[],ppl:[],pan:new THREE.Vector3()};R3.level=lv;R3.camp=lv;
 const wmat=new THREE.MeshLambertMaterial({map:buildAtlas(L.M),vertexColors:true});for(let cx=0;cx<2;cx++)for(let cy=0;cy<2;cy++){const m=new THREE.Mesh(buildChunk(L,cx,cy),wmat);m.receiveShadow=true;m.userData.own=1;S.add(m);lv.all.push(m)}
 const put=(k,x,z,o={})=>{if(!IMG[k])return null;const c=card(k,{s:o.s||.11});c.position.set(x,0,z);if(o.flip)c.scale.x=-1;S.add(c);lv.all.push(c);return c};
 // mata em volta da clareira
 for(let y=0;y<VH_;y++)for(let x=0;x<VW_;x++){if(inside(x,y))continue;let near=false;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)if(inside(x+dx,y+dy))near=true;if(!near)continue;const south=[1,2,3].some(dy=>inside(x,y-dy));
  if(south){if(hash2(x,y,9)<.4)put('d_'+pick(['bush','bush2','fern']),x+.5,y+.5,{s:.09});continue}
  if(hash2(x,y,9)<.8)put('d_'+pick(['tree','pines','tree2','oak','bush']),x+hash2(x,y,2),y+hash2(y,x,2),{s:.12+hash2(x,y,5)*.03,flip:hash2(x,y,6)<.5})}
 // fogueira no centro
 put('d_logs',FIRE[0]+.5,FIRE[1]+.6,{s:.06});const fire=animCard('x_campfire',{s:.06});if(fire){fire.position.set(FIRE[0]+.5,.05,FIRE[1]+.65);fire.rotation.x=LEAN;S.add(fire);lv.all.push(fire);lv.fire=fire}
 const gl=glow3(0xff9a3a,4.6,.6);gl.position.set(FIRE[0]+.5,.9,FIRE[1]+.5);S.add(gl);lv.all.push(gl);lv.gl=gl;
 // sua cabana e a mesa de mapas (fixas)
 lv.cabin=put('vb_casa2',VCAB.x+1.5,VCAB.y+2,{s:.1});lv.map=put('d_mapscroll',FIRE[0]-3,FIRE[1]+2.6,{s:.09});
 lv.master=npcCard('Master',FIRE[0]-1.6,FIRE[1]+.2,3);lv.merchant=npcCard('Villager2',FIRE[0]+3.6,FIRE[1]+1.4,2);
 lv.frags=[];for(let i=0;i<8;i++){const f=card('i_star',{s:.045,lean:0});cardMat(f,'g');S.add(f);lv.all.push(f);lv.frags.push(f)}
 S.background=new THREE.Color(0x0a0e1c);S.fog=new THREE.Fog(0x0a0e1c,48,95);
 R3.amb.color.set(0x8a9ad8);R3.amb.groundColor.set(0x2a2a3a);R3.amb.intensity=.9;R3.sun.color.set(0x9ab8ff);R3.sun.intensity=.65;R3.plight.intensity=0;
 if(R3.post){const c=R3.post.comp.uniforms;c.tint.value.set(1.02,.98,1.05);c.lift.value.set(.01,.01,.04);c.vig.value=.7;c.bloom.value=1.05;c.hurt.value=0;c.flash.value=0}
 r3Show(true);r3Resize();campRefresh();return true}
function npcCard(spr,x,z,dir){const S=R3.scene,lv=R3.camp;const b=card('c_'+spr,{});setCard(b,dir,0);b.position.set(x,0,z);S.add(b);lv.all.push(b);const bl=blob(1.1);bl.position.set(x,.015,z);S.add(bl);lv.all.push(bl);return b}
// reconstrói construções, decoração e moradores
function campRefresh(){const lv=R3&&R3.camp;if(!lv||lv.kind!=='vila')return;const S=R3.scene,s=vilaSave();for(const o of lv.dyn)disposeObj(o);lv.dyn=[];lv.lights=[];
 for(const it of s.vila.items){const o=itemObj(it,'vila');if(o){S.add(o);lv.dyn.push(o)}}
 // herói
 const h=card('c_'+CH[SAVE.char].spr,{});setCard(h,2,0);h.position.set(FIRE[0]+1.9,0,FIRE[1]+1.3);S.add(h);lv.dyn.push(h);lv.heroM=h;const hb=blob(1.1);hb.position.copy(h.position);S.add(hb);lv.dyn.push(hb);
 // moradores: quem tem casa passeia, quem não tem espera na fogueira
 lv.ppl=[];const cap=vilaCap();s.vila.ppl.forEach((spr,i)=>{const c=card('c_'+spr,{});const g=new THREE.Group();g.add(c);g.add(blob(1));const home=i<cap;const a=i/Math.max(1,s.vila.ppl.length)*TAU;
  const p={g,c,home,x:home?FIRE[0]+rnd(-6,6):FIRE[0]+.5+Math.cos(a)*2.2,z:home?FIRE[1]+rnd(-4,4):FIRE[1]+.5+Math.sin(a)*1.6,tx:0,tz:0,t:rnd(0,3),ph:rnd(0,9)};if(home)vilaWalkTarget(p);g.position.set(p.x,0,p.z);S.add(g);lv.dyn.push(g);lv.ppl.push(p)});
 const nf=Object.keys(advSave().frags).length;lv.frags.forEach((f,i)=>f.visible=i<nf)}
function vilaWalkTarget(p){const lv=R3.camp;for(let g=0;g<20;g++){const x=rnd(3,VW_-3),z=rnd(3,VH_-3);if(lv.inside(Math.floor(x),Math.floor(z))&&!cellBusy('vila',Math.floor(x),Math.floor(z))){p.tx=x;p.tz=z;return}}p.tx=p.x;p.tz=p.z}
function campHero(){campRefresh()}
function itemObj(it,where){const d=where==='vila'?(VB[it.k]?{img:'vb_'+it.k,...VB[it.k]}:VD[it.k]):Object.assign({img:'hf_'+it.k},MV[it.k]);if(!d||!IMG[d.img])return null;
 const [fw,fd]=footOf(d.img,d);const g=new THREE.Group();const big=d.t==='casa'||d.t==='func';
 const c=card(d.img,{s:where==='casa'?.075:big?.1:.1,flat:d.flat,shadow:!d.flat});if(it.flip)c.scale.x=-1;c.position.set(0,d.flat?.02:0,0);g.add(c);if(!d.flat)g.add(blob(Math.min(3,fw)*.9,.3));
 if(d.lit){const gl=glow3(where==='casa'?0xffd080:0xffa040,where==='casa'?1.8:2.6,.6);gl.position.y=d.img==='o_brazOn'?1.2:.8;g.add(gl);(R3.camp.lights=R3.camp.lights||[]).push(g)}
 g.position.set(it.x+fw/2,0,it.y+(d.flat?fd/2:fd-.3));g.userData.it=it;g.userData.body=c;return g}
function cellBusy(where,x,y,skip){const s=vilaSave();const items=where==='vila'?s.vila.items:s.casa.items;for(const it of items){if(it===skip)continue;const d=where==='vila'?(VB[it.k]?{img:'vb_'+it.k,...VB[it.k]}:VD[it.k]):Object.assign({img:'hf_'+it.k},MV[it.k]);if(!d||!IMG[d.img])continue;if(where==='casa'&&d.flat)continue;const [fw,fd]=footOf(d.img,d);if(x>=it.x&&x<it.x+fw&&y>=it.y&&y<it.y+fd)return it}
 if(where==='vila'){if(Math.abs(x-FIRE[0])<=1&&Math.abs(y-FIRE[1])<=1)return true;if(x>=VCAB.x&&x<VCAB.x+3&&y>=VCAB.y&&y<VCAB.y+2)return true}return null}
function r3CampDraw(now,dt){const lv=R3.camp,S=R3.scene;if(R3.post)R3.post.comp.uniforms.tilt.value=VED?0:.6;R3.amb.intensity=lv.kind==='casa'?(VED?1:.75):(VED?1.35:.9);if(lv.kind==='casa')return casaDraw(now,dt);const t=now*.12;
 const a=R3.cam.aspect;const d=Math.min(70,(a<1?(VED?19:16):24)/(2*Math.tan(R3.cam.fov*Math.PI/360)*a));const cx=FIRE[0]+.5+lv.pan.x+(VED?0:Math.sin(t)*.6),cz=FIRE[1]+.5+lv.pan.z+(VED?3:0);
 R3.cam.position.set(cx,d*.72,cz+d*.6);R3.cam.lookAt(cx,0,cz-(a<1?1.5:.6));R3.sun.position.set(cx-6,20,cz+12);R3.sun.target.position.set(cx,0,cz);
 // luzes: fogueira + braseiros/lanternas construídos
 const ls=[{x:FIRE[0]+.5,y:1.3,z:FIRE[1]+.7,c:0xff8a3a,i:34*(.85+.15*Math.sin(now*13))}];for(const g of lv.lights||[])ls.push({x:g.position.x,y:1.2,z:g.position.z+.2,c:0xffa04a,i:9*(.9+.1*Math.sin(now*11+g.position.x))});
 R3.lights.forEach((l,i)=>{const s=ls[i];if(!s){l.intensity=0;return}l.position.set(s.x,s.y,s.z);l.color.setHex(s.c);l.intensity=s.i;l.decay=1.3;l.distance=i===0?16:8});
 if(lv.fire)setCard(lv.fire,Math.floor(now*10)%nFr('x_campfire'),0);lv.gl.material.opacity=.5+.12*Math.sin(now*9);
 if(Math.random()<.5)part(FIRE[0]+.5+rnd(-.2,.2),.9,FIRE[1]+.6+rnd(-.2,.2),{vy:2.2,g:-1,c:pick([0xffa040,0xffd060,0xff6a20]),life:1,s:.06,glow:1});
 if(Math.random()<.12)part(rnd(3,VW_-3),rnd(.5,2.5),rnd(3,VH_-3),{vx:rnd(-.3,.3),vy:rnd(-.2,.2),g:0,c:0xc8ff6a,life:2.5,s:.05,glow:1});
 lv.frags.forEach((f,i)=>{const a2=now*.6+i/8*TAU;f.position.set(FIRE[0]+.5+Math.cos(a2)*.9,2.4+Math.sin(now*2+i)*.12,FIRE[1]+.5+Math.sin(a2)*.5);f.scale.x=Math.cos(now*2+i)});
 if(lv.heroM)lv.heroM.scale.y=1+Math.sin(now*3)*.02;
 // moradores andando
 for(const p of lv.ppl){p.t-=dt;p.ph+=dt;if(p.home){const dx=p.tx-p.x,dz=p.tz-p.z,dd=Math.hypot(dx,dz);if(dd>.1&&p.t<=0){const sp=Math.min(dd,dt*1.1);p.x+=dx/dd*sp;p.z+=dz/dd*sp;setCard(p.c,Math.abs(dx)>Math.abs(dz)?(dx<0?2:3):(dz<0?1:0),Math.floor(p.ph*8)%4);p.c.position.y=Math.abs(Math.sin(p.ph*12))*.05}else{setCard(p.c,0,0);p.c.position.y=0;if(p.t<=0){p.t=rnd(1.5,5);vilaWalkTarget(p)}}}else{setCard(p.c,Math.cos(Math.atan2(FIRE[1]+.5-p.z,FIRE[0]+.5-p.x))>0?3:2,0)}p.g.position.set(p.x,0,p.z)}
 if(VED)vedDraw(now);
 updParts(dt);renderPost(S,R3.cam);R3.octx.clearRect(0,0,VW,VH);if(VED)vedOverlay()}
function r3CampLeave(){if(!R3||!R3.camp)return;const lv=R3.camp;for(const o of [...lv.all,...(lv.dyn||[])])disposeObj(o);R3.camp=null;R3.level=null;R3.parts.length=0;R3.gparts.length=0;r3Show(false);VED=null}

/* ---------- cabana por dentro ---------- */
const CW=9,CD=7;
function r3Casa(){if(!r3Init())return false;r3CampLeave();r3Clear();const S=R3.scene;
 R3.blobG=R3.blobG||(()=>{const g=new THREE.CircleGeometry(.4,16);g.rotateX(-Math.PI/2);return g})();R3.blobM=R3.blobM||new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.38,depthWrite:false});
 const M={floor:'fl_temple',out:0,wall:'#4a2e1c',rim:'#8a5a3a',face:'w_face_b',wallTop:'#2a1a10'};const L={W:CW+2,H:CD+2,M,t:new Uint8Array((CW+2)*(CD+2)),hm:new Float32Array((CW+2)*(CD+2)).fill(NaN),top:new Float32Array((CW+2)*(CD+2)).fill(NaN)};
 for(let y=0;y<CD+2;y++)for(let x=0;x<CW+2;x++){const i=y*(CW+2)+x;const ins=x>0&&x<=CW&&y>0&&y<=CD;if(ins){L.t[i]=1;L.hm[i]=0}else if(y<=CD)L.top[i]=y===0?2.6:2.6}
 const lv={all:[],chunks:{},torches:[],camp:1,kind:'casa',L,dyn:[],pan:new THREE.Vector3()};R3.level=lv;R3.camp=lv;
 const m=new THREE.Mesh(buildChunk(L,0,0),new THREE.MeshLambertMaterial({map:buildAtlas(M),vertexColors:true}));m.receiveShadow=true;m.castShadow=true;m.userData.own=1;S.add(m);lv.all.push(m);
 // janela com luar
 const win=glow3(0x8ab0ff,2.2,.35);win.position.set(CW/2+1,1.7,1.05);S.add(win);lv.all.push(win);
 S.background=new THREE.Color(0x07060c);S.fog=new THREE.Fog(0x07060c,30,60);
 R3.amb.color.set(0xd8c0a0);R3.amb.groundColor.set(0x3a2a20);R3.amb.intensity=.75;R3.sun.color.set(0xa8b8ff);R3.sun.intensity=.35;R3.plight.intensity=0;
 if(R3.post){const c=R3.post.comp.uniforms;c.tint.value.set(1.06,.98,.9);c.lift.value.set(.02,.01,0);c.vig.value=.75;c.bloom.value=1;c.hurt.value=0;c.flash.value=0}
 r3Show(true);r3Resize();casaRefresh();return true}
function casaRefresh(){const lv=R3&&R3.camp;if(!lv||lv.kind!=='casa')return;const S=R3.scene,s=vilaSave();for(const o of lv.dyn)disposeObj(o);lv.dyn=[];lv.lights=[];
 for(const it of s.casa.items){const o=itemObj(it,'casa');if(o){o.position.x+=1;o.position.z+=1;S.add(o);lv.dyn.push(o)}}
 const h=card('c_'+CH[SAVE.char].spr,{});setCard(h,0,0);h.position.set(CW/2+1,0,CD-.5);S.add(h);lv.dyn.push(h);lv.heroM=h;const hb=blob(1.1);hb.position.copy(h.position);S.add(hb);lv.dyn.push(hb);
 // fragmentos da lanterna como troféus na parede
 const nf=Object.keys(advSave().frags).length;for(let i=0;i<nf;i++){const f=card('i_star',{s:.05,lean:0});cardMat(f,'g');f.position.set(2+i*.9,1.5,1.06);S.add(f);lv.dyn.push(f)}}
function casaDraw(now,dt){const lv=R3.camp,S=R3.scene;const a=R3.cam.aspect;const d=Math.min(60,(a<1?11:16)/(2*Math.tan(R3.cam.fov*Math.PI/360)*a));const cx=CW/2+1+lv.pan.x,cz=CD/2+1+lv.pan.z;
 R3.cam.position.set(cx,d*.75,cz+d*.6);R3.cam.lookAt(cx,0,cz-.3);R3.sun.position.set(cx+4,14,cz+8);R3.sun.target.position.set(cx,0,cz);
 const ls=[{x:CW/2+1,y:2.2,z:CD/2+1,c:0xffc080,i:14}];for(const g of lv.lights||[])ls.push({x:g.position.x,y:1,z:g.position.z+.2,c:0xffb060,i:7});
 R3.lights.forEach((l,i)=>{const s=ls[i];if(!s){l.intensity=0;return}l.position.set(s.x,s.y,s.z);l.color.setHex(s.c);l.intensity=s.i*(.95+.05*Math.sin(now*9+i));l.decay=1.3;l.distance=12});
 if(Math.random()<.05)part(rnd(2,CW),rnd(.5,2.2),rnd(2,CD),{vx:rnd(-.1,.1),vy:rnd(-.05,.05),g:0,c:0xffe8c0,life:4,s:.03,glow:1});
 if(lv.heroM)lv.heroM.scale.y=1+Math.sin(now*3)*.02;
 if(VED)vedDraw(now);updParts(dt);renderPost(S,R3.cam);R3.octx.clearRect(0,0,VW,VH);if(VED)vedOverlay()}

/* ---------- editor: escolher, posicionar, mover, guardar ---------- */
function vedHit(cx,cy){const r=cv.getBoundingClientRect();const x=(cx-r.left)/r.width*2-1,y=-(cy-r.top)/r.height*2+1;const v=new THREE.Vector3(x,y,.5).unproject(R3.cam);const o=R3.cam.position;const dir=v.sub(o).normalize();if(Math.abs(dir.y)<1e-4)return null;const t=-o.y/dir.y;return{x:o.x+dir.x*t,z:o.z+dir.z*t}}
function vedDef(k){return VED.where==='vila'?(VB[k]?{img:'vb_'+k,...VB[k]}:VD[k]):Object.assign({img:'hf_'+k},MV[k])}
function vedValid(k,x,y,skip){const d=vedDef(k);const [fw,fd]=footOf(d.img,d);const lv=R3.camp;const off=VED.where==='casa'?1:0;
 for(let yy=y;yy<y+fd;yy++)for(let xx=x;xx<x+fw;xx++){if(VED.where==='vila'){if(!lv.inside(xx,yy))return false}else{if(xx<0||yy<0||xx>=CW||yy>=CD)return false;if(d.flat)continue}if(cellBusy(VED.where,xx,yy,skip))return false}return true}
function vedSetGhost(){const lv=R3.camp,S=R3.scene;if(VED.ghost){disposeObj(VED.ghost);VED.ghost=null}if(!VED.sel)return;const it={k:VED.sel,x:VED.gx,y:VED.gy,flip:VED.flip};const g=itemObj(it,VED.where);if(!g)return;
 if(VED.where==='casa'){g.position.x+=1;g.position.z+=1}g.traverse(c=>{if(c.material&&c.isMesh&&c.userData.mats){c.material=c.userData.mats.u.clone();c.material.transparent=true;c.material.opacity=.75;c.userData.ownMat=1}});S.add(g);VED.ghost=g;
 const [fw,fd]=footOf(vedDef(VED.sel).img,vedDef(VED.sel));const ok=vedValid(VED.sel,VED.gx,VED.gy,VED.moving);VED.ok=ok;
 const pad=new THREE.Mesh(new THREE.PlaneGeometry(fw,fd),new THREE.MeshBasicMaterial({color:ok?0x6fe07a:0xff4a3a,transparent:true,opacity:.35,depthWrite:false}));pad.rotation.x=-Math.PI/2;pad.position.set(0,.03,-(vedDef(VED.sel).flat?0:fd/2-.3));pad.userData={own:1,ownMat:1};g.add(pad);
 const b=$('vedok');if(b)b.disabled=!ok}
function vedDraw(now){if(VED.ghost)VED.ghost.position.y=.05+Math.abs(Math.sin(now*4))*.05}
function vedOverlay(){}
function vedStart(where){VED={where,tab:where==='vila'?'b':'m',sel:null,gx:0,gy:0,flip:false,moving:null,drag:null};}
// toques na tela durante a edição
function vedPointer(e,type){if(!VED||!R3||!R3.camp)return;const lv=R3.camp;
 if(type==='down'){VED.drag={x:e.clientX,y:e.clientY,px:lv.pan.x,pz:lv.pan.z,moved:false};return}
 if(!VED.drag)return;const dx=e.clientX-VED.drag.x,dy=e.clientY-VED.drag.y;if(Math.hypot(dx,dy)>8)VED.drag.moved=true;
 if(type==='move'){if(VED.sel){const h=vedHit(e.clientX,e.clientY);if(h)vedPlaceAt(h)}else if(VED.drag.moved){const r=cv.getBoundingClientRect();const k=(VED.where==='vila'?19:11)/r.width;lv.pan.x=clamp(VED.drag.px-dx*k,-8,8);lv.pan.z=clamp(VED.drag.pz-dy*k*1.2,-6,6)}return}
 if(type==='up'){if(!VED.drag.moved){const h=vedHit(e.clientX,e.clientY);if(h){if(VED.sel)vedPlaceAt(h);else vedPick(h)}}VED.drag=null}}
function vedPlaceAt(h){const d=vedDef(VED.sel);const [fw,fd]=footOf(d.img,d);const off=VED.where==='casa'?1:0;VED.gx=Math.round(h.x-off-fw/2);VED.gy=Math.round(h.z-off-(d.flat?fd/2:fd-.3));vedSetGhost()}
function vedPick(h){const off=VED.where==='casa'?1:0;const x=Math.floor(h.x-off),y=Math.floor(h.z-off);
 if(VED.where==='vila'&&x>=VCAB.x&&x<VCAB.x+3&&y>=VCAB.y&&y<VCAB.y+2){H.casa();return}
 const s=vilaSave();const items=VED.where==='vila'?s.vila.items:s.casa.items;let it=cellBusy(VED.where,x,y);if(VED.where==='casa'&&!it)it=items.find(q=>{const d=vedDef(q.k);if(!d||!d.flat)return false;const [fw,fd]=footOf(d.img,d);return x>=q.x&&x<q.x+fw&&y>=q.y&&y<q.y+fd});
 if(it&&it!==true){VED.picked=it;sfx('click');vedPanel()}}
cv.addEventListener('pointerdown',e=>{if(VED&&mode==='menu')vedPointer(e,'down')});
// no acampamento: tocar na cabana, na mesa de mapas ou no mercador
cv.addEventListener('pointerup',e=>{if(VED||mode!=='menu'||screen!=='adv'||!R3||!R3.camp||R3.camp.kind!=='vila')return;const h=vedHit(e.clientX,e.clientY);if(!h)return;const near=(x,z,r)=>Math.hypot(h.x-x,h.z-z)<r;
 if(h.x>=VCAB.x-.5&&h.x<=VCAB.x+3.5&&h.z>=VCAB.y-1&&h.z<=VCAB.y+2.5)H.casa();else if(near(FIRE[0]-3,FIRE[1]+2.4,1.2))H.advWorld();else if(near(FIRE[0]+3.6,FIRE[1]+1.2,1.2))H.advShop()});cv.addEventListener('pointermove',e=>{if(VED&&mode==='menu')vedPointer(e,'move')});cv.addEventListener('pointerup',e=>{if(VED&&mode==='menu')vedPointer(e,'up')});

/* ---------- telas (painel de baixo) ---------- */
H.vila=()=>{sfx('click');if(!r3Camp())return;vedStart('vila');screen='vila';vedPanel()};
H.casa=()=>{sfx('click');if(!r3Casa())return;vedStart('casa');screen='casa';vedPanel()};
H.vedTab=t=>{VED.tab=t;VED.picked=null;sfx('click');vedPanel()};
H.vedSel=k=>{const s=vilaSave(),d=vedDef(k);if(SAVE.coins<d.c){toast('Moedas insuficientes',1200);return}if(d.need&&vilaMor()<d.need){toast(`Precisa de ${d.need} moradores com casa`,1600);return}if(VED.where==='vila'&&VB[k]&&VB[k].t==='func'&&s.vila.items.some(q=>q.k===k)){toast('Você já tem esta construção',1400);return}
 VED.sel=k;VED.moving=null;VED.flip=false;const lv=R3.camp;const c=VED.where==='vila'?{x:FIRE[0]+lv.pan.x-2,z:FIRE[1]+lv.pan.z+2.5}:{x:CW/2+1,z:CD/2+1};vedPlaceAt(c);sfx('click');vedPanel()};
H.vedFlip=()=>{VED.flip=!VED.flip;vedSetGhost()};
H.vedCancel=()=>{if(VED.ghost){disposeObj(VED.ghost);VED.ghost=null}VED.sel=null;VED.moving=null;VED.picked=null;sfx('back');vedPanel()};
H.vedOk=()=>{if(!VED.sel||!VED.ok)return;const s=vilaSave(),items=VED.where==='vila'?s.vila.items:s.casa.items;const d=vedDef(VED.sel);
 if(VED.moving){VED.moving.x=VED.gx;VED.moving.y=VED.gy;VED.moving.flip=VED.flip}else{SAVE.coins-=d.c;items.push({k:VED.sel,x:VED.gx,y:VED.gy,flip:VED.flip})}
 save();sfx('buy');const lv=R3.camp;const off=VED.where==='casa'?1:0;burst(VED.gx+off+1,.2,VED.gy+off+1,[0xffe08a,0xffffff,0xd8c8a0],18,2.2,{glow:1,s:.7});
 const wasMove=!!VED.moving;if(VED.ghost){disposeObj(VED.ghost);VED.ghost=null}if(!wasMove&&d.t==='func')toast(`${d.n}: ${d.d}`,2400);VED.sel=null;VED.moving=null;VED.picked=null;
 if(VED.where==='vila')campRefresh();else casaRefresh();vedPanel()};
H.vedMove=()=>{const it=VED.picked;if(!it)return;VED.moving=it;VED.sel=it.k;VED.flip=!!it.flip;VED.gx=it.x;VED.gy=it.y;VED.picked=null;vedSetGhost();vedPanel()};
H.vedStore=()=>{const it=VED.picked;if(!it)return;const s=vilaSave(),items=VED.where==='vila'?s.vila.items:s.casa.items;const d=vedDef(it.k);
 if(VED.where==='vila'&&d.cap){const capAfter=vilaCap()-d.cap;if(capAfter<0){return}}
 items.splice(items.indexOf(it),1);const back=Math.round(d.c*.5);SAVE.coins+=back;save();sfx('coin');toast(`Guardado: +${back} moedas`,1300);VED.picked=null;if(VED.where==='vila')campRefresh();else casaRefresh();vedPanel()};
H.vedDone=()=>{if(VED&&VED.ghost)disposeObj(VED.ghost);const w=VED&&VED.where;VED=null;if(w==='casa'){r3CampLeave();}H.adv()};
function vedPanel(){const s=vilaSave(),where=VED.where;ovl.className='on ved';const d0=VED.sel?vedDef(VED.sel):null;
 const tabs=where==='vila'?[['b','Construções'],['d','Decoração']]:[['m','Móveis']];
 const list=where==='vila'?(VED.tab==='b'?Object.keys(VB):Object.keys(VD)):Object.keys(MV);
 const mor=vilaMor(),cap=vilaCap(),ppl=s.vila.ppl.length;
 const head=where==='vila'?`<div class="vtop"><b>Vila</b><span>👥 ${ppl} aldeões · 🏠 ${mor}/${cap} com casa${ppl>cap?` · <i style="color:#ffcf4a;font-style:normal">${ppl-cap} sem casa</i>`:''}</span><span class="coins">${CI} ${SAVE.coins}</span></div>`:`<div class="vtop"><b>Sua cabana</b><span>Toque num móvel para mover ou guardar</span><span class="coins">${CI} ${SAVE.coins}</span></div>`;
 let body;
 if(VED.sel){body=`<div class="vsel"><img src="${ASSETS[d0.img].u}" alt=""><div><b>${d0.n}</b><small>${VED.moving?'Movendo — arraste no mapa':'Arraste no mapa para escolher o lugar'}${!VED.moving?` · ${CI} ${d0.c}`:''}</small></div></div><div class="row"><button onclick="H.vedCancel()">Cancelar</button><button onclick="H.vedFlip()">Espelhar</button><button class="pri" id="vedok" onclick="H.vedOk()" ${VED.ok?'':'disabled'}>${VED.moving?'Colocar':'Construir'}</button></div>`}
 else if(VED.picked){const d=vedDef(VED.picked.k);const blocked=where==='vila'&&d.cap&&vilaCap()-d.cap<0;body=`<div class="vsel"><img src="${ASSETS[d.img].u}" alt=""><div><b>${d.n}</b><small>${d.d||(d.cap?`Abriga ${d.cap} ${d.cap>1?'aldeões':'aldeão'}`:'Decoração')}</small></div></div><div class="row"><button onclick="H.vedCancel()">Fechar</button><button onclick="H.vedMove()">Mover</button><button class="red" onclick="H.vedStore()" ${blocked?'disabled':''}>Guardar (+${Math.round(d.c*.5)})</button></div>`}
 else{body=`<div class="vtabs">${tabs.map(([k,n])=>`<button class="${VED.tab===k?'pri':''}" onclick="H.vedTab('${k}')">${n}</button>`).join('')}<button onclick="H.vedDone()">Pronto</button></div>
  <div class="vlist">${list.map(k=>{const d=vedDef(k);if(!IMG[d.img])return'';const have=where==='vila'&&VB[k]&&VB[k].t==='func'&&s.vila.items.some(q=>q.k===k);const lock=d.need&&mor<d.need;const poor=SAVE.coins<d.c;
   return`<div class="vit ${lock||have?'lk':''}" onclick="H.vedSel('${k}')"><img src="${ASSETS[d.img].u}" alt=""><b>${d.n}</b><small>${have?'Construído':lock?`🔒 ${d.need} moradores`:d.cap?`🏠 ${d.cap} · `+'':''}${d.t==='func'&&!have&&!lock?d.d:''}</small><span class="coins" style="${poor?'color:#ff8a7a':''}">${CI} ${d.c}</span></div>`}).join('')}</div>
  <p class="hint" style="margin:4px 0 0">${where==='vila'?'Toque na sua cabana para entrar. Toque numa construção para mover ou guardar. Arraste para olhar em volta.':'Arraste para olhar. Os fragmentos da Lanterna ficam expostos na parede.'}</p>`}
 ovl.innerHTML=`<div class="vpanel">${head}${body}</div>`}
(function(){const st=document.createElement('style');st.textContent=`
#ovl.ved{display:flex;flex-direction:column;justify-content:flex-end;background:none;pointer-events:none;padding:0}
#ovl.ved .vpanel{pointer-events:auto;background:linear-gradient(180deg,rgba(24,18,34,.94),rgba(14,10,22,.98));border-top:3px solid #000;box-shadow:0 -2px 0 #4a3a66;padding:10px 10px calc(env(safe-area-inset-bottom) + 10px)}
.vtop{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--mut)}.vtop b{font:18px NP;color:#ffcf4a}.vtop span:nth-child(2){flex:1}
.vtabs{display:flex;gap:6px;margin-top:8px}.vtabs button{flex:1;min-height:38px;font-size:9px;padding:6px 4px 9px}
.vlist{display:flex;gap:6px;overflow-x:auto;margin-top:8px;padding-bottom:4px;scroll-snap-type:x mandatory}
.vit{flex:none;width:96px;scroll-snap-align:start;background:#1e1630;border:2px solid #000;box-shadow:inset 0 0 0 2px #4a3a66;padding:6px;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;text-align:center}
.vit>img{height:44px;max-width:80px;object-fit:contain;image-rendering:pixelated}.vit b{font:9px NP;line-height:1.3}.vit small{font-size:10px;color:var(--mut);line-height:1.25;min-height:2.5em}.vit .coins{font:9px NP}
.vit.lk{opacity:.5}.vsel{display:flex;gap:10px;align-items:center;margin-top:8px}.vsel>img{width:56px;height:56px;object-fit:contain;image-rendering:pixelated;background:#1e1630;border:2px solid #000}.vsel b{display:block;font:18px NP}.vsel small{color:var(--mut);font-size:12px}
`;document.head.appendChild(st)})();
H._ved={VB,VD,MV,get VED(){return VED},vedSetGhost:()=>vedSetGhost(),vilaSave:()=>vilaSave()};
