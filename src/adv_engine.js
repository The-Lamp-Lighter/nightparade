/* ===================================================================
   MODO AVENTURA — progresso, itens, geração de masmorras e jogo
   =================================================================== */
const TS=16;
let GK='horde';                 // 'horde' (Enxame) ou 'adv' (Aventura)
let A=null;                     // estado da missão em andamento
/* ---------- progresso salvo ---------- */
function advSave(){
 if(!SAVE.adv){SAVE.adv={lvl:1,xp:0,pts:1,inv:[],eq:{melee:null,ranged:null,armor:null,a0:null,a1:null,a2:null},done:{},unl:1,secrets:{},threat:{},nid:1,merch:[],merchN:0,seen:{},frags:{},ammo:30,story:{}};
  const s=SAVE.adv;const give=(t,k,slot)=>{const it=makeItem(t,k,0,1);s.inv.push(it);s.eq[slot]=it.id};
  give('melee','katana','melee');give('ranged','arco','ranged');give('armor','traje','armor');give('art','cura','a0');give('art','fogo','a1')}
 const s=SAVE.adv;for(const k of ['done','secrets','threat','seen','frags','story'])if(!s[k]||typeof s[k]!=='object')s[k]={};if(!s.eq)s.eq={};if(!Array.isArray(s.inv))s.inv=[];return s}
const advNeed=l=>80+l*60;
function advAddXp(n){const s=advSave();let ups=0;s.xp+=n;while(s.xp>=advNeed(s.lvl)){s.xp-=advNeed(s.lvl);s.lvl++;s.pts++;ups++}return ups}
/* ---------- itens ---------- */
const TBL=t=>t==='melee'?MELEE:t==='ranged'?RANGED:t==='armor'?ARMOR:ARTS;
function baseOf(it){const T=TBL(it.t),b=T[it.k];if(!b)return null;return b.base?Object.assign({},T[b.base],b,{base:b.base}):b}
function makeItem(t,k,r,p){const s=advSave();const T=TBL(t);if(!T[k])k=Object.keys(T)[0];if(T[k].uniq)r=2;
 const it={id:s.nid++,t,k,r,p:Math.max(1,Math.round(p)),en:[],nw:1};
 if(t!=='art'){const pool=Object.keys(ENCH).filter(e=>ENCH[e].s===t);const n=r===0?1:r===1?2:2;for(let i=0;i<n;i++){const a=pick(pool);let b=pick(pool);let g=0;while(b===a&&g++<9)b=pick(pool);it.en.push({o:[a,b],k:null,l:0})}}
 return it}
function rollItem(mlv,luck=1,forceT,minR=0){
 let t=forceT;if(!t){const r=Math.random();t=r<.3?'melee':r<.52?'ranged':r<.76?'armor':'art'}
 const T=TBL(t);let r=Math.random()<.035*luck?2:Math.random()<.22*luck?1:0;r=Math.max(r,minR);
 const keys=Object.keys(T).filter(k=>r===2?!!T[k].uniq:!T[k].uniq);const k=keys.length?pick(keys):pick(Object.keys(T).filter(k=>!T[k].uniq));
 return makeItem(t,k,T[k].uniq?2:r,mlv+ri(0,2)+r)}
const itemName=it=>{const b=TBL(it.t)[it.k];return b?b.n:'?'};
function itemIcon(it){const b=baseOf(it);if(!b)return'';if(it.t==='armor'){const sp=b.spr||CH[SAVE.char].spr;return face(sp)}if(it.t==='art')return icon(b.ic);const k=b.ic;return ASSETS[k]?ASSETS[k].u:icon(k.replace('ic_',''))}
const pmul=p=>1+(p-1)*.13;
const itemById=id=>advSave().inv.find(x=>x.id===id);
/* soma dos encantamentos ativos do equipamento */
function enchTotals(){const s=advSave(),E={};
 for(const slot of ['melee','ranged','armor']){const it=itemById(s.eq[slot]);if(!it)continue;const b=TBL(it.t)[it.k];
  if(b&&b.uniq&&b.ench)for(const e of b.ench)E[e]=(E[e]||0)+ENCH[e].v[1];
  for(const en of it.en)if(en.k&&en.l>0)E[en.k]=(E[en.k]||0)+ENCH[en.k].v[en.l-1]}
 return E}
function advStats(){const s=advSave(),E=enchTotals();const HC=CH[SAVE.char]||CH.akane,pk=HC.perk||{};const VBn=typeof vilaBonus==='function'?vilaBonus():{};
 const mi=itemById(s.eq.melee),ri_=itemById(s.eq.ranged),ar=itemById(s.eq.armor);
 const m=mi?baseOf(mi):MELEE.katana,r=ri_?baseOf(ri_):null,a=ar?baseOf(ar):ARMOR.traje;
 const arts=['a0','a1','a2'].map(k=>itemById(s.eq[k])).filter(Boolean);
 const pw=[mi,ri_,ar,...arts].filter(Boolean);const power=pw.length?Math.round(pw.reduce((t,x)=>t+x.p,0)/pw.length):1;
 return{E,power,pk,hero:HC,melee:{...m,rg:m.rg*(pk.area||1),dmg:m.dmg*pmul(mi?mi.p:1)*(1+(E.afiado||0))*HC.dmg*(1+(VBn.dmg||0))},ranged:r?{...r,dmg:r.dmg*pmul(ri_.p),cd:r.cd*(1-(E.rapido||0))}:null,
  hp:Math.round((90+(ar?ar.p:1)*7+(a.hp||0)+(E.vida||0))*Math.sqrt(HC.hp/100)*(1+(VBn.hp||0))),def:Math.min(.6,(a.def||0)+(HC.armor||0)*.04),spd:54*(1+(a.spd||0)+(E.veloz||0))*Math.sqrt(HC.spd),potCd:24*(1-(a.pot||0))*(1-(E.pocao||0))*(1-(VBn.pot||0)),
  artCd:(1-(a.art||0))*(1-(E.recarga||0))*(pk.cd||1),rollCd:1.1*(1-(a.roll||0)),artP:arts.length?arts.reduce((t,x)=>t+x.p,0)/arts.length:1,look:HC.spr,
  coin:(1+(E.sorte||0))*(pk.coin||1)*(1+(VBn.coin||0)),mag:pk.magnet||1,xpm:(pk.xp||1)*(1+(VBn.xp||0)),regen:pk.regen||0,amt:pk.amt||0}}
/* ---------- geração da masmorra ---------- */
const SL=13,GWD=7;
function genLevel(mi,threat){
 const M=MISSIONS[mi];const W=SL*GWD,Hh=SL*GWD;let t,rooms,path,sides,tries=0;
 do{tries++;t=new Uint8Array(W*Hh);rooms=[];path=[];sides=[];const occ=new Set();const key=(x,y)=>x+','+y;
  let x=ri(0,GWD-1),y=ri(0,GWD-1);path.push([x,y]);occ.add(key(x,y));let fail=0;
  while(path.length<M.rooms&&fail<60){const [cx,cy]=path[path.length-1];const dirs=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>{const nx=cx+dx,ny=cy+dy;return nx>=0&&ny>=0&&nx<GWD&&ny<GWD&&!occ.has(key(nx,ny))});
   if(!dirs.length){fail++;if(path.length>1){occ.delete(key(cx,cy));path.pop()}continue}const [dx,dy]=pick(dirs);path.push([cx+dx,cy+dy]);occ.add(key(cx+dx,cy+dy))}
  if(path.length<M.rooms)continue;
  for(let i=0;i<M.sides*3&&sides.length<M.sides;i++){const pi=ri(1,path.length-2);const [cx,cy]=path[pi];const d=pick([[1,0],[-1,0],[0,1],[0,-1]]);const nx=cx+d[0],ny=cy+d[1];if(nx<0||ny<0||nx>=GWD||ny>=GWD||occ.has(key(nx,ny)))continue;occ.add(key(nx,ny));sides.push({s:[nx,ny],par:pi})}
  break}while(tries<50);
 const set=(x,y,v)=>{if(x>0&&y>0&&x<W-1&&y<Hh-1)t[y*W+x]=v};
 const mkRoom=(sx,sy,kind)=>{const cx=sx*SL+6,cy=sy*SL+6;let hw=ri(3,5),hh=ri(3,4);if(kind==='boss'){hw=5;hh=5}if(kind==='start'){hw=4;hh=3}
  const r={sx,sy,cx,cy,x0:cx-hw,x1:cx+hw,y0:cy-hh,y1:cy+hh,kind,ents:[],seen:0};for(let yy=r.y0;yy<=r.y1;yy++)for(let xx=r.x0;xx<=r.x1;xx++)set(xx,yy,1);
  if(kind==='normal'&&hw>=4&&hh>=3&&Math.random()<.45){for(const [px,py] of [[r.x0+2,r.y0+1],[r.x1-2,r.y0+1],[r.x0+2,r.y1-1],[r.x1-2,r.y1-1]])if(Math.random()<.8)set(px,py,0)}
  rooms.push(r);return r};
 const pr=path.map((p,i)=>mkRoom(p[0],p[1],i===0?'start':i===path.length-1?'boss':'normal'));
 const sr=sides.map(sd=>{const r=mkRoom(sd.s[0],sd.s[1],'side');r.par=sd.par;return r});
 const gates=[];
 const corridor=(a,b,tile)=>{const cells=[];if(a.sy===b.sy){const y=a.cy;const xa=Math.min(a.cx,b.cx),xb=Math.max(a.cx,b.cx);for(let x=xa;x<=xb;x++)for(let dy=-1;dy<=1;dy++){if(t[(y+dy)*W+x]!==1)set(x,y+dy,1)}
   const mx=Math.max(a.sx,b.sx)*SL;for(let dy=-1;dy<=1;dy++)cells.push([mx,y+dy])}
  else{const x=a.cx;const ya=Math.min(a.cy,b.cy),yb=Math.max(a.cy,b.cy);for(let y=ya;y<=yb;y++)for(let dx=-1;dx<=1;dx++){if(t[y*W+x+dx]!==1)set(x+dx,y,1)}
   const my=Math.max(a.sy,b.sy)*SL;for(let dx=-1;dx<=1;dx++)cells.push([x+dx,my])}
  if(tile)for(const [x,y] of cells)set(x,y,tile);return cells};
 for(let i=0;i<pr.length-1;i++)gates.push({cells:corridor(pr[i],pr[i+1]),open:true,i});
 for(const r of sr)r.door=corridor(pr[r.par],r);
 const L={mi,M,W,H:Hh,t,rooms,path:pr,sides:sr,gates,objs:[],ex:new Uint8Array(W*Hh),threat,steps:[],step:0,secretsTotal:0,chestsTotal:0};
 populate(L);
 for(const g of gates)if(!g.open)for(const [x,y] of g.cells)t[y*W+x]=2;
 return L}
/* coloca objetivos, baús, segredos, inimigos */
function populate(L){
 const M=L.M,pr=L.path,sr=L.sides.slice();const O=L.objs;
 const add=(k,tx,ty,o={})=>{const ob=Object.assign({k,x:tx*TS+8,y:ty*TS+12,tx,ty},o);O.push(ob);return ob};
 const free=(r,avoid=[])=>{for(let g=0;g<40;g++){const x=ri(r.x0+1,r.x1-1),y=ri(r.y0+1,r.y1-1);if(L.t[y*L.W+x]!==1)continue;if(Math.abs(x-r.cx)<=1||Math.abs(y-r.cy)<=1)continue;if(O.some(o=>Math.abs(o.tx-x)<2&&Math.abs(o.ty-y)<2))continue;return[x,y]}const ok=(x,y,d)=>L.t[y*L.W+x]===1&&!(Math.abs(x-r.cx)<=1&&Math.abs(y-r.cy)<=1)&&!O.some(o=>Math.abs(o.tx-x)<d&&Math.abs(o.ty-y)<d)&&L.t[(y-1)*L.W+x]!==0||false;for(const d of [2,1])for(let y=r.y0+1;y<r.y1;y++)for(let x=r.x0+1;x<r.x1;x++)if(ok(x,y,d)&&Math.random()<.5)return[x,y];for(let y=r.y0+1;y<r.y1;y++)for(let x=r.x0+1;x<r.x1;x++)if(ok(x,y,1))return[x,y];return[r.cx+ri(-2,2),r.cy+2]};
 const start=pr[0];L.spawn={x:start.cx*TS+8,y:(start.cy+1)*TS+8};add('camp',start.cx,start.cy-1,{solid:7});
 add('npc',start.cx+2,start.cy,{spr:guideOf(L.mi).spr,talk:M.intro,solid:5});
 // objetivos ao longo do caminho
 const steps=M.steps,ns=steps.length-1;const slots=[];for(let i=0;i<ns;i++)slots.push(Math.max(1,Math.round((i+1)*(pr.length-2)/(ns+.6))));
 L.steps=steps.map((k,i)=>({k,room:k==='boss'?pr.length-1:Math.min(pr.length-2,slots[i]),n:0,need:0,done:false}));
 for(let i=0;i<L.steps.length;i++){const st=L.steps[i],r=pr[st.room];
  if(st.k!=='boss')L.gates[st.room].open=false,L.gates[st.room].step=i;
  switch(st.k){
   case 'braziers':st.need=3;for(const [dx,dy] of [[-1,-1],[1,-1],[0,1]]){const x=clamp(r.cx+dx*(r.x1-r.cx-1),r.x0+1,r.x1-1),y=clamp(r.cy+dy*(r.y1-r.cy-1),r.y0+1,r.y1-1);add('brazier',x,y,{lit:0,step:i,solid:5})}break;
   case 'plates':st.need=4;for(const [dx,dy] of [[-1,-1],[1,-1],[-1,1],[1,1]])add('plate',r.cx+dx*Math.max(2,r.x1-r.cx-1),r.cy+dy*Math.max(2,r.y1-r.cy-1),{on:0,step:i});break;
   case 'orbs':{st.need=4;const order=shuffle([0,1,3,4]);st.order=order;st.pos=0;const xs=[-3,-1,1,3];shuffle(xs);
    order.slice().sort(()=>Math.random()-.5).forEach((c,j)=>add('orb',r.cx+xs[j],r.cy-2,{c,step:i,solid:5,lit:0}));add('mural',r.cx,r.y0,{order,step:i,solid:6});break}
   case 'key':{st.need=1;L.gates[st.room].lock=1;let host=sr.find(s=>s.par<=st.room&&!s.used);if(host){host.used='key';const [x,y]=free(host);add('chest',x,y,{size:1,key:1,solid:6})}else{const rr=pr[Math.max(1,st.room-1)];const [x,y]=free(rr);add('keyitem',x,y)}break}
   case 'spawners':{st.need=3;const rs=[pr[st.room],pr[Math.max(1,st.room-1)],pr[st.room]];rs.forEach(rr=>{const [x,y]=free(rr);add('spawner',x,y,{hp:0,step:i,solid:6,t:rnd(1,3)})});break}
   case 'rescue':{st.need=3;const cand=[pr[st.room],pr[Math.max(1,st.room-1)]];const host=sr.find(s=>s.par<=st.room&&!s.used);if(host){host.used='cage';cand.push(host)}else cand.push(pr[st.room]);
    cand.forEach(rr=>{const [x,y]=free(rr);add('cage',x,y,{spr:pick(['Villager','Villager2','Villager3','Woman','OldMan','Child']),step:i,solid:6})});break}
   case 'ambush':st.need=3;st.wave=0;r.ambush=i;break;
   case 'boss':st.need=1;r.bossRoom=1;break}}
 // salas laterais: segredo, baús, pergaminhos
 let secretDone=false;
 for(const r of sr){if(r.used)continue;
  if(!secretDone&&Math.random()<.85){secretDone=true;r.used='secret';L.secretsTotal++;const crack=Math.random()<.5;
   const parent=L.path[r.par];const dc=r.door;const mid=dc.length?dc[1]:null;
   for(const [x,y] of dc)L.t[y*L.W+x]=crack?4:5;
   if(!crack){const [lx,ly]=free(parent);add('lever',lx,ly,{door:dc,solid:4})}
   r.crack=crack;const [x,y]=free(r);add('chest',x,y,{size:3,solid:7});
   if(M.secret!==1&&!advSave().secrets['m'+(8+(L.mi%2))]&&Math.random()<.6&&L.mi>=1){const [x2,y2]=free(r);add('mappiece',x2,y2,{mission:8+(L.mi%2)})}
   continue}
  r.used='loot';const [x,y]=free(r);add('chest',x,y,{size:Math.random()<.35?2:1,solid:6});
  if(Math.random()<.45){const [x3,y3]=free(r);add('scroll',x3,y3,{talk:pick(LORE)})}}
 // baús e vasos espalhados no caminho
 for(let i=1;i<pr.length-1;i++){const r=pr[i];if(Math.random()<.35){const [x,y]=free(r);add('chest',x,y,{size:1,solid:6})}
  const np=ri(1,3);for(let j=0;j<np;j++){const [x,y]=free(r);add('pot',x,y,{solid:5})}
  if(M.deco&&Math.random()<.6){const [x,y]=free(r);add('deco',x,y,{img:'d_'+pick(M.deco),solid:6})}}
 L.chestsTotal=O.filter(o=>o.k==='chest').length;
 // inimigos (dormindo até você chegar perto)
 const lv=M.lvl+L.threat*3;
 for(let i=1;i<pr.length;i++){const r=pr[i];if(r.bossRoom||r.ambush!=null)continue;const area=(r.x1-r.x0)*(r.y1-r.y0);const n=Math.round((5+area/12)*(1+L.threat*.08));
  r.pack=[];for(let j=0;j<n;j++)r.pack.push(pick(M.tab))}
 for(const r of sr){if(r.used==='secret'){r.pack=[pick(M.tab),pick(M.tab),pick(M.tab)];continue}r.pack=[];const n=ri(2,4);for(let j=0;j<n;j++)r.pack.push(pick(M.tab))}
 L.lv=lv}
/* ---------- arte do mapa (pré-desenhada) ---------- */
function solidT(v){return v===0||v===2||v===4||v===5}
function tAt(L,x,y){if(x<0||y<0||x>=L.W||y>=L.H)return 0;return L.t[y*L.W+x]}
function renderMap(L){
 const M=L.M,[c,g]=cnv(L.W*TS,L.H*TS);
 const fk=M.floor;let base,det=null;
 if(fk.startsWith('g_')){base=IMG[fk+'_base'];det=IMG[fk+'_det']}else base=IMG[fk];
 if(M.tint&&base){base=tintOf(base,M.tint);if(det)det=tintOf(det,M.tint)}
 const pat=g.createPattern(base,'repeat');g.fillStyle=M.bg||'#000';g.fillRect(0,0,c.width,c.height);
 // chão
 for(let y=0;y<L.H;y++)for(let x=0;x<L.W;x++){const v=L.t[y*L.W+x];if(v===0)continue;g.fillStyle=pat;g.fillRect(x*TS,y*TS,TS,TS);if(det&&hash2(x,y,7)<.16)g.drawImage(det,Math.floor(hash2(x,y,3)*4)*16,0,16,16,x*TS,y*TS,16,16)}
 // sombras suaves sob as paredes
 g.fillStyle='rgba(0,0,0,.22)';for(let y=1;y<L.H;y++)for(let x=0;x<L.W;x++)if(L.t[y*L.W+x]&&solidWallBase(L,x,y-1))g.fillRect(x*TS,y*TS,TS,5);
 // paredes
 const face=M.out?null:(M.tint?tintOf(IMG[M.face||'w_face_g'],M.tint):IMG[M.face||'w_face_g']);
 const top=M.wallTop||M.wall;
 for(let y=0;y<L.H;y++)for(let x=0;x<L.W;x++){if(!solidWallBase(L,x,y))continue;const X=x*TS,Y=y*TS;
  const fb=!solidWallBase(L,x,y+1)&&tAt(L,x,y+1)!==0,f2=!fb&&solidWallBase(L,x,y+1)&&!solidWallBase(L,x,y+2);
  if(face&&(fb||f2)){const lw=solidWallBase(L,x-1,y)&&(fb?!solidWallBase(L,x-1,y+1):!solidWallBase(L,x-1,y+2)),rw=solidWallBase(L,x+1,y)&&(fb?!solidWallBase(L,x+1,y+1):!solidWallBase(L,x+1,y+2));
   const col=lw&&rw?16:!lw&&rw?0:lw&&!rw?32:16;g.drawImage(face,col,fb?32:0,16,16,X,Y,16,16);continue}
  g.fillStyle=top;g.fillRect(X,Y,TS,TS);
  if(M.out){g.fillStyle=M.rim;if(hash2(x,y,1)<.5)g.fillRect(X+3+Math.floor(hash2(x,y,2)*8),Y+3+Math.floor(hash2(y,x,2)*8),2,2);if(hash2(x,y,4)<.3)g.fillRect(X+9,Y+10,3,2)}
  g.fillStyle=M.rim;const fl=(dx,dy)=>!solidWallBase(L,x+dx,y+dy)&&tAt(L,x+dx,y+dy)!==0;
  if(fl(-1,0))g.fillRect(X,Y,2,TS);if(fl(1,0))g.fillRect(X+TS-2,Y,2,TS);if(fl(0,-1))g.fillRect(X,Y,TS,2);if(fl(0,1))g.fillRect(X,Y+TS-2,TS,2)}
 L.cv=c;
 // árvores/pedras de borda (missões ao ar livre) desenhadas na ordem com os personagens
 L.edge=[];if(M.out&&M.deco){for(let y=0;y<L.H;y++)for(let x=0;x<L.W;x++){if(!solidWallBase(L,x,y))continue;let near=false;for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]])if(tAt(L,x+dx,y+dy)===1)near=true;if(!near||hash2(x,y,9)>.62)continue;
   const k=M.deco[Math.floor(hash2(x,y,11)*M.deco.length)];const im=IMG['d_'+k];if(!im||im.height<14)continue;L.edge.push({im,x:x*TS+8,y:y*TS+15})}}
 // minimapa
 const [mc,mg]=cnv(L.W,L.H);L.mm=mc;L.mmg=mg}
function solidWallBase(L,x,y){const v=tAt(L,x,y);return v===0||v===5}
/* ---------- estado da missão ---------- */
function advStartMission(mi,threat){
 const s=advSave();GK='adv';L0=null;
 const L=genLevel(mi,threat);renderMap(L);const st=advStats();
 A={L,mi,threat,T:0,kills:0,coins:0,xp:0,found:[],lives:3+(st.pk.revive?1:0),chests:0,secrets:0,
  P:{x:L.spawn.x,y:L.spawn.y,r:5,hp:st.hp,max:st.hp,dir:0,ang:Math.PI/2,inv:0,walk:0,moving:false,atkT:0,cd:0,combo:0,comboT:0,rcd:0,roll:0,rollCd:0,rvx:0,rvy:0,pot:0,arts:[0,0,0],buff:{},keys:0,frag:0,slow:0},
  st,E:[],B:[],FX:[],PR:[],NUM:[],PRT:[],LOOT:[],ALLY:[],orbit:[],check:{x:L.spawn.x,y:L.spawn.y},boss:null,done:false,msg:'',dlg:null,mapOpen:false,lastRoom:-1,shake:0,flash:0,bossDead:false,spawnersLeft:0};
 A.ammo=s.ammo;stage=MISSIONS[mi].st;
 hud.classList.remove('on');ovl.className='';ovl.innerHTML='';ovl.style.background='';
 if(!r3Build(L))r3Leave();buildAdvHud();mode='play';playMus(MISSIONS[mi].mus);playAmb(MISSIONS[mi].amb);advRevealAround();updObjective();
 A.intro=()=>{const g=guideOf(mi),hk=SAVE.char,HL=HERO_LORE[hk];const lines=[{spr:g.spr,name:g.name,text:MISSIONS[mi].intro}];if(HL)lines.push({spr:CH[hk].spr,name:CH[hk].n,text:HL.q});advDialog(lines)};
}
function guideOf(mi){const M=MISSIONS[mi];if(M.ally==='OldMan')return{spr:'OldMan',name:'Velho Pescador'};if(SAVE.char==='ichiro')return{spr:'OldWoman',name:'Obaba'};return{spr:'Master',name:'Mestre Ichirō'}}
let L0=null;
/* ---------- colisão com o mapa ---------- */
function blockedAt(x,y,r){const L=A.L;const x0=Math.floor((x-r)/TS),x1=Math.floor((x+r)/TS),y0=Math.floor((y-r)/TS),y1=Math.floor((y+r)/TS);
 for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++)if(solidT(tAt(L,tx,ty)))return true;return false}
function moveC(o,dx,dy,r){let hit=false;if(dx){if(!blockedAt(o.x+dx,o.y,r))o.x+=dx;else hit=true}if(dy){if(!blockedAt(o.x,o.y+dy,r))o.y+=dy;else hit=true}
 for(const ob of A.L.objs){if(!ob.solid||ob.gone)continue;const ddx=o.x-ob.x,ddy=o.y-(ob.y-3),d=Math.hypot(ddx,ddy),m=ob.solid+r;if(d<m&&d>0){o.x=ob.x+ddx/d*m;o.y=ob.y-3+ddy/d*m}}
 return hit}
function lineClear(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/8);for(let i=1;i<n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;if(solidT(tAt(A.L,Math.floor(x/TS),Math.floor(y/TS))))return false}return true}
function roomAt(x,y){const tx=Math.floor(x/TS),ty=Math.floor(y/TS);const L=A.L;for(let i=0;i<L.rooms.length;i++){const r=L.rooms[i];if(tx>=r.x0&&tx<=r.x1&&ty>=r.y0&&ty<=r.y1)return r}return null}
function advRevealAround(){const L=A.L,P=A.P,cx=Math.floor(P.x/TS),cy=Math.floor(P.y/TS),R=7;
 for(let y=cy-R;y<=cy+R;y++)for(let x=cx-R;x<=cx+R;x++){if(x<0||y<0||x>=L.W||y>=L.H)continue;if((x-cx)**2+(y-cy)**2>R*R)continue;const i=y*L.W+x;if(L.ex[i])continue;L.ex[i]=1;const v=L.t[i];
  L.mmg.fillStyle=v===1||v===3?'#d8cbb0':v===2?'#e0a030':v===4||v===5?'#3a3048':'#3a3048';L.mmg.fillRect(x,y,1,1)}}
/* ---------- inimigos ---------- */
function advSpawn(type,x,y,o={}){const d=EN[type];if(!d)return null;if(A.E&&A.E.length>=140&&!o.force)return null;const L=A.L,lvm=1+(L.lv-1)*.17,dm=1+(L.lv-1)*.1;
 const elite=o.elite||(!d.boss&&Math.random()<.08+L.threat*.02);
 const hp=Math.round(d.hp*(d.boss?.55:1.6)*lvm*(elite?2.6:1));
 const e={type,x,y,hp,max:hp,spd:d.spd*.92*(elite?1.1:1),dmg:Math.round(d.dmg*.95*dm*(elite?1.35:1)),r:d.boss?d.r*.8:d.r,boss:!!d.boss,elite,fly:!!d.fly,awake:!!o.awake,home:{x,y},
  st:0,stT:rnd(.5,2),cd:0,flash:0,kx:0,ky:0,ph:rnd(0,TAU),dir:0,slow:0,stun:0,burn:0,burnT:0,shot:rnd(1,2.5),dead:false,room:o.room,minion:o.minion};
 A.E.push(e);return e}
function wakeRoom(r){if(!r||r.woke)return;r.woke=1;if(r.pack)for(const k of r.pack){let x,y,g=0;do{x=ri(r.x0+1,r.x1-1);y=ri(r.y0+1,r.y1-1);g++}while((solidT(tAt(A.L,x,y))||Math.hypot(x*TS-A.P.x,y*TS-A.P.y)<40)&&g<30);const e=advSpawn(k,x*TS+8,y*TS+8,{room:r});if(e){e.awake=true;e.spawnT=.45;FX2('anim','x_smoke',e.x,e.y+4,.4)}}}
function FX2(k,a,x,y,life,o={}){if(A.FX.length<200)A.FX.push(Object.assign({k,a,x,y,t:0,life},o))}
function advHit(e,d,kx=0,ky=0,o={}){
 if(e.dead)return;const st=A.st,E=st.E;let crit=false;
 if(o.melee){const cc=(st.melee.crit||0)+(E.critico||0);if(Math.random()<cc){d*=3;crit=true}}
 d=Math.max(1,Math.round(d*rnd(.9,1.1)));e.hp-=d;e.flash=.1;e.awake=true;if(o.melee)A.hs=Math.max(A.hs||0,crit?.09:.045);
 if(!e.boss){const kb=o.melee?(1+(st.melee.knock||0)+(E.empurrao||0)):1;e.kx+=kx*kb;e.ky+=ky*kb}
 if(SAVE.opt.nums&&A.NUM.length<40)A.NUM.push({x:e.x+rnd(-3,3),y:e.y-e.r*2-4,v:d,t:0,c:crit?'y':'w'});
 FX2('spark',null,e.x+rnd(-3,3),e.y-e.r-rnd(0,4),.14);sfxA(o.melee?'hit':'ehit',{crit});if(crit)A.shake=Math.max(A.shake,.12);
 if(o.melee){if(E.fogo){e.burn=Math.max(e.burn,d*E.fogo);e.burnT=3}if(E.gelo)e.slow=Math.max(e.slow,E.gelo);if(st.melee.stun)e.stun=Math.max(e.stun,st.melee.stun);
  if(E.rajada&&Math.random()<E.rajada){let cur=e;const seen=new Set([e]);for(let c=0;c<3;c++){let best=null,bd=60;for(const q of A.E){if(q.dead||seen.has(q))continue;const dd=Math.hypot(q.x-cur.x,q.y-cur.y);if(dd<bd){bd=dd;best=q}}if(!best)break;seen.add(best);FX2('bolt',null,best.x,best.y,.22,{from:[cur.x,cur.y]});advHit(best,d*.6);cur=best}sfxA('magic')}}
 if(e.hp<=0)advKill(e)}
function advKill(e){e.dead=true;A.kills++;sfxA('kill');A.hs=Math.max(A.hs||0,e.boss?.35:e.elite?.09:.05);FX2('anim','x_smoke',e.x,e.y+4,.36,{s:e.boss?3:e.elite?2:1});
 const st=A.st;if(st.E.vampiro){A.P.hp=Math.min(A.P.max,A.P.hp+st.E.vampiro)}
 A.xp+=Math.round((e.boss?120:e.elite?14:3)*A.st.xpm);liveLevel();
 const L=A.L;if(Math.random()<(e.elite?1:.45))advDrop('coin',e.x,e.y,e.elite?ri(4,8):ri(1,2));if(Math.random()<.1)advDrop('arrows',e.x,e.y,ri(4,8));if(Math.random()<.05)advDrop('food',e.x,e.y);
 if(e.elite&&Math.random()<.5)advLoot(rollItem(L.lv,1.4),e.x,e.y);
 if(e.boss){A.bossDead=true;sfxA('explo');setTimeout(()=>sfxA('success'),500);A.shake=.6;A.flash=.6;for(let i=0;i<5;i++)FX2('anim','x_explosion',e.x+rnd(-20,20),e.y+rnd(-10,10),.45,{s:2,t:-i*.08});
  for(let i=0;i<14;i++)advDrop('coin',e.x+rnd(-24,24),e.y+rnd(-20,20),ri(2,4));advLoot(rollItem(L.lv+2,2,null,1),e.x-14,e.y);advLoot(rollItem(L.lv+2,2),e.x+14,e.y);
  advDrop('frag',e.x,e.y+6);const r=L.path[L.path.length-1];let ptx=r.cx,pty=r.cy+2;search:for(let rad=0;rad<5;rad++)for(let dy=-rad;dy<=rad;dy++)for(let dx=-rad;dx<=rad;dx++){const x=r.cx+dx,y=r.cy+2+dy;if(tAt(L,x,y)===1&&tAt(L,x,y+1)===1&&!L.objs.some(o=>!o.gone&&o.tx===x&&o.ty===y)){ptx=x;pty=y;break search}}L.objs.push({k:'portal',x:ptx*TS+8,y:pty*TS+8,tx:ptx,ty:pty});
  for(const g of L.gates)if(g.bossLock){g.open=true;for(const [x,y] of g.cells)L.t[y*L.W+x]=1}
  completeStep('boss');playMus(MISSIONS[A.mi].mus)}
 if(e.spawner){}}
function advDrop(k,x,y,v){A.LOOT.push({k,x:x+rnd(-4,4),y:y+rnd(-4,4),v,t:0,vy:-40,z:0})}
function advLoot(it,x,y){A.LOOT.push({k:'item',it,x,y,t:0,z:0,vy:-60});if(it.r===2)sfxA('uniq');else if(it.r===1)sfxA('rare')}
/* ---------- objetivos ---------- */
const STEPSHORT={braziers:'Braseiros',plates:'Placas de pressão',orbs:'Esferas',key:'Chave dourada',spawners:'Lanternas malditas',rescue:'Aldeões',ambush:'Emboscada',boss:'Guardião'};
const STEPTXT={braziers:'Acenda os braseiros',plates:'Pise em todas as placas',orbs:'Toque as esferas na ordem do mural',key:'Encontre a chave dourada',spawners:'Destrua as lanternas malditas',rescue:'Liberte os aldeões',ambush:'Sobreviva à emboscada',boss:'Derrote o guardião'};
function curStep(){const L=A.L;return L.steps[L.step]}
function updObjective(){const s=curStep();if(!s){A.msg='Entre no portal para voltar';return}A.msg=s.k==='key'&&A.P&&A.P.keys>0?'Abra a porta trancada':STEPTXT[s.k]+(s.need>1?` (${s.n}/${s.need})`:'');const el=$('aobj');if(el)el.textContent=A.msg}
function stepProgress(kind,amt=1){const s=curStep();const L=A.L;
 // permite progresso de objetivos de etapas futuras? não: só conta a etapa atual (mas guarda para depois)
 const st=L.steps.find(x=>x.k===kind&&!x.done);if(!st)return;st.n=Math.min(st.need,st.n+amt);if(st===s)toast(STEPTXT[kind]+` ${st.n}/${st.need}`,1500);if(st.n>=st.need)completeStep(kind);else updObjective()}
function completeStep(kind){const L=A.L;const st=L.steps.find(x=>x.k===kind&&!x.done);if(!st)return;st.done=true;
 const gi=L.gates.findIndex(g=>g.step===L.steps.indexOf(st));if(gi>=0&&!L.gates[gi].lock)openGate(L.gates[gi]);
 while(L.step<L.steps.length&&L.steps[L.step].done)L.step++;sfxA('success');updObjective();
 if(kind!=='boss')toast('Objetivo concluído! '+(gi>=0&&L.gates[gi].lock?'Agora abra a porta trancada.':'Um caminho se abriu.'),2400)}
function openGate(g){if(g.open)return;g.open=true;const L=A.L;sfxA('stone');for(const [x,y] of g.cells){L.t[y*L.W+x]=1;FX2('anim','x_smoke',x*TS+8,y*TS+12,.4);for(let i=0;i<3;i++)A.PRT.push({x:x*TS+8,y:y*TS+8,vx:rnd(-30,30),vy:rnd(-50,-10),t:rnd(.3,.6),c:'#a89878'})}A.shake=.25}
function closeGates(){const L=A.L;for(const g of L.gates){if(g.open)continue;for(const [x,y] of g.cells)if(L.t[y*L.W+x]===1)L.t[y*L.W+x]=2}}

// sobe de nível no meio da missão (o XP só é gravado no fim, mas a festa é na hora)
function liveLevel(){const s=advSave();let lv=s.lvl,xp=s.xp+A.xp;while(xp>=advNeed(lv)){xp-=advNeed(lv);lv++}if(A.lvSeen==null)A.lvSeen=s.lvl;
 if(lv>A.lvSeen){A.lvSeen=lv;sfxA('lvl');toast(`Nível ${lv}! +1 ponto de encantamento`,2200);A.flash=.25;A.P.heal=(A.P.heal||0)+A.P.max*.3;
  if(typeof R3!=='undefined'&&R3&&R3.level){const x=A.P.x/TS,z=A.P.y/TS,h=hAt(A.P.x,A.P.y);for(let i=0;i<40;i++){const a=i/40*TAU;part(x+Math.cos(a)*.7,h+rnd(0,.3),z+Math.sin(a)*.5,{vy:rnd(3,6),g:1,c:pick([0xffd24a,0xfff0a0,0xffffff]),life:1,s:.09,glow:1})}FX2('ring',null,A.P.x,A.P.y,.6,{r:40})}}}
