/* ===================================================================
   MODO AVENTURA — DIORAMA 2.5D
   Estilo "papel recortado num palco 3D" (Cult of the Lamb) com luz de
   tochas, chão em blocos e brilho mágico (Minecraft Dungeons).
   Personagens, árvores e objetos são cartões com a arte do pacote,
   em pé num mundo 3D iluminado, com sombras de verdade e pós-efeitos
   (brilho, desfoque nas bordas, vinheta e cor).
   =================================================================== */
const PXS=.1;                       // unidades do mundo por pixel da arte
const Q3={q:1};                     // qualidade: 0 leve, 1 média, 2 alta
const LEAN=-.42;                    // inclinação dos cartões para a câmera
let R3=null;
const lin=c=>Math.pow(c/255,2.2);
const W3=px=>px/TS;

/* ---------- texturas e materiais dos cartões ---------- */
const TEX={},MATS={};
function texOf(k){if(TEX[k])return TEX[k];const im=IMG[k];if(!im)return null;const t=new THREE.CanvasTexture(im);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return TEX[k]=t}
function matsOf(k){if(MATS[k])return MATS[k];const map=texOf(k);if(!map)return null;const base={map,alphaTest:.5,side:THREE.DoubleSide};
 const m={n:new THREE.MeshLambertMaterial(base),w:new THREE.MeshLambertMaterial({...base,emissive:0xffffff,emissiveIntensity:1,color:0x000000}),
  e:new THREE.MeshLambertMaterial({...base,emissive:0x8a3aff,emissiveIntensity:.55}),i:new THREE.MeshLambertMaterial({...base,color:0x9fd8ff,emissive:0x1a4a8a,emissiveIntensity:.5}),
  g:new THREE.MeshLambertMaterial({...base,emissive:0xffb02a,emissiveIntensity:.35}),u:new THREE.MeshBasicMaterial({...base}),
  d:new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map,alphaTest:.5})};return MATS[k]=m}
function frameInfo(k){const m=ASSETS[k],im=IMG[k];const fw=(m&&m.fw)||im.width,fh=(m&&m.fh)||im.height;return{fw,fh,W:im.width,H:im.height}}
// cartão: plano com os pés no chão; troca de quadro mexendo nas UVs
function card(k,o={}){const mt=matsOf(k);if(!mt)return null;const f=frameInfo(k);const s=o.s||PXS;const w=f.fw*s,h=f.fh*s;
 const g=new THREE.PlaneGeometry(w,h);g.translate(0,h/2,0);const m=new THREE.Mesh(g,mt.n);m.customDepthMaterial=mt.d;m.castShadow=o.shadow!==false;m.receiveShadow=false;
 m.userData={own:1,k,f,col:-1,row:-1,flip:false,mats:mt};m.rotation.x=o.flat?-Math.PI/2:(o.lean!=null?o.lean:LEAN);setCard(m,o.col||0,o.row||0,o.flip);return m}
function setCard(m,col,row,flip=false){const u=m.userData;if(u.col===col&&u.row===row&&u.flip===flip)return;u.col=col;u.row=row;u.flip=flip;const f=u.f;
 const u0=col*f.fw/f.W,u1=(col+1)*f.fw/f.W,v1=1-row*f.fh/f.H,v0=1-(row+1)*f.fh/f.H;const a=m.geometry.attributes.uv;const L=flip?u1:u0,R=flip?u0:u1;
 a.setXY(0,L,v1);a.setXY(1,R,v1);a.setXY(2,L,v0);a.setXY(3,R,v0);a.needsUpdate=true}
function cardMat(m,which){const mt=m.userData.mats;const t=mt[which]||mt.n;if(m.material!==t)m.material=t}
function nFr(k){const f=frameInfo(k);return Math.max(1,Math.round(f.W/f.fw))}

/* ---------- texturas geradas ---------- */
function radTex(){const [c,g]=cnv(64,64);const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function beamTex(){const [c,g]=cnv(8,64);const gr=g.createLinearGradient(0,64,0,0);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.5,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,8,64);const g2=g.createLinearGradient(0,0,8,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function shaftTex(){const [c,g]=cnv(32,64);const gr=g.createLinearGradient(0,0,32,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,32,64);const v=g.createLinearGradient(0,0,0,64);v.addColorStop(0,'rgba(0,0,0,1)');v.addColorStop(.7,'rgba(0,0,0,.4)');v.addColorStop(1,'rgba(0,0,0,0)');g.globalCompositeOperation='destination-in';g.fillStyle=v;g.fillRect(0,0,32,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function shadeHex(h,k){const n=parseInt(h.slice(1),16);const f=v=>clamp(Math.round(v*k),0,255);return `rgb(${f(n>>16)},${f((n>>8)&255)},${f(n&255)})`}
function noiseFill(g,x,y,base,amt,seed){g.fillStyle=base;g.fillRect(x,y,16,16);for(let i=0;i<34;i++){const px=Math.floor(hash2(i,seed,3)*16),py=Math.floor(hash2(seed,i,5)*16);g.fillStyle=hash2(i,seed,7)<.5?`rgba(0,0,0,${amt})`:`rgba(255,255,255,${amt*.6})`;g.fillRect(x+px,y+py,1+Math.floor(hash2(i,i,seed)*2),1)}}
function buildAtlas(M){const [c,g]=cnv(128,128);g.imageSmoothingEnabled=false;const S=i=>[(i%8)*16,Math.floor(i/8)*16];
 const fk=M.floor;let base,det=null;if(fk.startsWith('g_')){base=IMG[fk+'_base'];det=IMG[fk+'_det']}else base=IMG[fk];if(M.tint&&base){base=tintOf(base,M.tint);if(det)det=tintOf(det,M.tint)}
 for(let i=0;i<4;i++){const [x,y]=S(i);g.drawImage(base,(i%2)*16%base.width,Math.floor(i/2)*16%base.height,16,16,x,y,16,16);if(det&&i>1)g.drawImage(det,((i-1)%4)*16,0,16,16,x,y,16,16)}
 let [x,y]=S(4);if(M.out){noiseFill(g,x,y,shadeHex(M.wall,1.1),.18,1)}else{let face=IMG[M.face||'w_face_g'];if(M.tint)face=tintOf(face,M.tint);g.drawImage(face,16,16,16,16,x,y,16,16)}
 [x,y]=S(5);if(M.out){g.drawImage(base,0,0,16,16,x,y,16,16);g.fillStyle='rgba(0,20,0,.38)';g.fillRect(x,y,16,16)}else{noiseFill(g,x,y,M.wallTop||shadeHex(M.wall,1.5),.22,2);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x,y,16,1)}
 [x,y]=S(6);let face=IMG[M.face||'w_face_g'];if(M.tint)face=tintOf(face,M.tint);g.drawImage(face,16,32,16,16,x,y,16,16);
 [x,y]=S(7);g.drawImage(IMG.o_block,0,0,16,16,x,y,16,16);
 [x,y]=S(8);g.drawImage(c,S(4)[0],S(4)[1],16,16,x,y,16,16);g.fillStyle='rgba(0,0,0,.85)';for(const [a,b,w2,h2] of [[7,1,1,5],[6,6,1,4],[7,10,3,1],[9,4,1,4],[3,9,4,1],[11,9,2,1],[8,13,1,3]])g.fillRect(x+a,y+b,w2,h2);g.fillStyle='rgba(255,230,160,.6)';g.fillRect(x+8,y+7,1,1);
 [x,y]=S(9);g.drawImage(c,S(4)[0],S(4)[1],16,16,x,y,16,16);g.fillStyle='rgba(255,255,255,.07)';g.fillRect(x+2,y+2,12,12);
 const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.colorSpace=THREE.SRGBColorSpace;return t}

/* ---------- terreno: chão plano, paredes de pedra nas masmorras ---------- */
const floorish=v=>v===1||v===2||v===3;
const isWt=v=>v===0||v===4||v===5;
function buildHeights(L){const W=L.W,H=L.H,M=L.M;const hm=new Float32Array(W*H).fill(NaN),top=new Float32Array(W*H).fill(NaN);
 const dist=new Uint8Array(W*H).fill(255);const q=[];for(let i=0;i<W*H;i++)if(!isWt(L.t[i])){dist[i]=0;q.push(i);hm[i]=0}
 for(let k=0;k<q.length;k++){const i=q[k];if(dist[i]>=6)continue;const x=i%W,y=(i/W)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;const j=yy*W+xx;if(dist[j]>dist[i]+1){dist[j]=dist[i]+1;q.push(j)}}}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!isWt(L.t[i]))continue;const d=dist[i];
  if(M.out){if(d<=6)top[i]=-.02;continue}            // ao ar livre: o chão continua e vira mata
  if(d>1)continue;
  const front=floorish(tAt(L,x,y-1))&&isWt(tAt(L,x,y+1))&&L.t[i]===0;top[i]=front?.45:2.4}
 L.hm=hm;L.top=top;L.dist=dist}
function hAt(px,py){return 0}

const CH3=16;
function slotUV(i){const sx=(i%8)*16,sy=Math.floor(i/8)*16;return[(sx+.02)/128,1-(sy+15.98)/128,(sx+15.98)/128,1-(sy+.02)/128]}
function buildChunk(L,cx,cy){const W=L.W,H=L.H;const P=[],N=[],UV=[],C=[];
 const push=(v,n,uv,c)=>{P.push(v[0],v[1],v[2]);N.push(n[0],n[1],n[2]);UV.push(uv[0],uv[1]);C.push(c[0],c[1],c[2])};
 const face=(a,b,c2,d2,n,slot,ca,cb,cc,cd)=>{const [u0,v0,u1,v1]=slotUV(slot);push(a,n,[u0,v0],ca);push(b,n,[u1,v0],cb);push(c2,n,[u1,v1],cc);push(a,n,[u0,v0],ca);push(c2,n,[u1,v1],cc);push(d2,n,[u0,v1],cd)};
 const topOf=(x,y)=>{if(x<0||y<0||x>=W||y>=H)return -2;const i=y*W+x,v=L.t[i];if(!isWt(v))return L.hm[i]||0;const t=L.top[i];return isNaN(t)?-2:t};
 // variação de cor grande (manchas), como chão pintado
 const tint=(x,y,k)=>{const n=(hash2(Math.floor(x/3),Math.floor(y/3),51)+hash2(Math.floor(x/7),Math.floor(y/7),52))*.5;const v=.82+n*.3;return [v*k,v*k*(1.02-n*.04),v*k*(.98+n*.03)]};
 for(let y=cy*CH3;y<Math.min(H,(cy+1)*CH3);y++)for(let x=cx*CH3;x<Math.min(W,(cx+1)*CH3);x++){const i=y*W+x,v=L.t[i];const w=isWt(v);const h=w?L.top[i]:(L.hm[i]||0);if(isNaN(h))continue;
  let ts,ss;if(w){ts=L.M.out?5:5;ss=v===4?8:v===5?9:4}else{ts=hash2(x,y,13)<.62?0:1+Math.floor(hash2(x,y,14)*3);ss=6}
  const occ=(dx,dy)=>{let n=0;for(const [ax,ay] of [[dx,0],[0,dy],[dx,dy]])if(topOf(x+ax,y+ay)>h+.3)n++;return [1,.78,.64,.55][n]};
  const k0=w&&L.M.out?.6:1;const c=(dx,dy)=>{const o=occ(dx,dy);const t=tint(x+(dx>0?1:0),y+(dy>0?1:0),k0*o);return t};
  face([x,h,y+1],[x+1,h,y+1],[x+1,h,y],[x,h,y],[0,1,0],ts,c(-1,1),c(1,1),c(1,-1),c(-1,-1));
  for(const [ax,az,bx,bz,dx,dy,n] of [[x,y+1,x+1,y+1,0,1,[0,0,1]],[x+1,y,x,y,0,-1,[0,0,-1]],[x,y,x,y+1,-1,0,[-1,0,0]],[x+1,y+1,x+1,y,1,0,[1,0,0]]]){const nt=topOf(x+dx,y+dy);if(nt>=h-.001)continue;
   let yt=h;while(yt>nt+.001){const yb=Math.max(nt,yt-1);const lo=yb<=nt+.01?.5:.85;face([ax,yb,az],[bx,yb,bz],[bx,yt,bz],[ax,yt,az],n,ss,[lo,lo,lo],[lo,lo,lo],[1,1,1],[1,1,1]);yt=yb}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g}

/* ---------- pós-efeitos: brilho, desfoque nas bordas, cor e vinheta ---------- */
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
function mkPost(){const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));quad.frustumCulled=false;qs.add(quad);
 const type=THREE.HalfFloatType;const rt=(w,h)=>new THREE.WebGLRenderTarget(w,h,{type,depthBuffer:false});
 const main=new THREE.WebGLRenderTarget(4,4,{type});const a=rt(4,4),b=rt(4,4);
 const blur=new THREE.ShaderMaterial({uniforms:{t:{value:null},d:{value:new THREE.Vector2()}},vertexShader:VS,fragmentShader:'uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*.227;c+=texture2D(t,vUv+d*1.385).rgb*.316;c+=texture2D(t,vUv-d*1.385).rgb*.316;c+=texture2D(t,vUv+d*3.23).rgb*.07;c+=texture2D(t,vUv-d*3.23).rgb*.07;gl_FragColor=vec4(c,1.);}',depthTest:false,depthWrite:false});
 const comp=new THREE.ShaderMaterial({uniforms:{tc:{value:null},tb:{value:null},bloom:{value:.9},tilt:{value:.6},vig:{value:.55},sat:{value:1.12},con:{value:1.06},tint:{value:new THREE.Vector3(1,1,1)},lift:{value:new THREE.Vector3(0,0,0)},hurt:{value:0},flash:{value:0}},vertexShader:VS,
  fragmentShader:`uniform sampler2D tc,tb;uniform float bloom,tilt,vig,sat,con,hurt,flash;uniform vec3 tint,lift;varying vec2 vUv;
  void main(){vec3 c=texture2D(tc,vUv).rgb;vec3 b=texture2D(tb,vUv).rgb;
   float ts=smoothstep(.3,.56,abs(vUv.y-.5))*tilt;c=mix(c,b,ts);
   c+=max(b-vec3(.5),0.)*bloom*1.5+b*bloom*.1;
   float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat);c=max((c-.18)*con+.18,0.);c=c*tint+lift;
   float d=distance(vUv*vec2(1.,1.15),vec2(.5,.55));float v=smoothstep(.35,1.,d);c*=1.-v*vig;c=mix(c,vec3(.55,0.,0.),v*hurt);
   c=mix(c,vec3(1.),flash);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`,depthTest:false,depthWrite:false});
 return{qs,qc,quad,main,a,b,blur,comp}}
function postSize(w,h){const p=R3.post;if(!p)return;p.main.setSize(w,h);const qw=Math.max(16,w>>2),qh=Math.max(16,h>>2);p.a.setSize(qw,qh);p.b.setSize(qw,qh);p.qw=qw;p.qh=qh}
function renderPost(scene,cam){const ren=R3.ren,p=R3.post;if(!p||Q3.q===0){ren.setRenderTarget(null);ren.render(scene,cam);return}
 ren.setRenderTarget(p.main);ren.render(scene,cam);
 const pass=(mat,target)=>{p.quad.material=mat;ren.setRenderTarget(target);ren.render(p.qs,p.qc)};
 p.blur.uniforms.t.value=p.main.texture;p.blur.uniforms.d.value.set(1/p.qw,0);pass(p.blur,p.a);
 p.blur.uniforms.t.value=p.a.texture;p.blur.uniforms.d.value.set(0,1/p.qh);pass(p.blur,p.b);
 p.blur.uniforms.t.value=p.b.texture;p.blur.uniforms.d.value.set(2/p.qw,0);pass(p.blur,p.a);
 p.blur.uniforms.t.value=p.a.texture;p.blur.uniforms.d.value.set(0,2/p.qh);pass(p.blur,p.b);
 p.comp.uniforms.tc.value=p.main.texture;p.comp.uniforms.tb.value=p.b.texture;pass(p.comp,null)}

/* ---------- inicialização ---------- */
function r3Init(){if(R3)return R3;
 const gl=document.createElement('canvas');gl.id='gl3';gl.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:none;pointer-events:none';
 const ov=document.createElement('canvas');ov.id='ov3';ov.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:none;image-rendering:pixelated;pointer-events:none';
 cv.after(gl);gl.after(ov);
 let ren;try{ren=new THREE.WebGLRenderer({canvas:gl,antialias:false,powerPreference:'high-performance',alpha:false})}catch(e){console.error(e);return null}
 ren.outputColorSpace=THREE.SRGBColorSpace;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;
 const scene=new THREE.Scene();const cam=new THREE.PerspectiveCamera(38,1,1,120);
 const amb=new THREE.HemisphereLight(0xffffff,0x444444,1);scene.add(amb);
 const sun=new THREE.DirectionalLight(0xffffff,2);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sc=sun.shadow.camera;sc.left=-14;sc.right=14;sc.top=16;sc.bottom=-16;sc.near=1;sc.far=70;sun.shadow.bias=-.0008;sun.shadow.normalBias=.02;sun.shadow.radius=3;scene.add(sun);scene.add(sun.target);
 const lights=[];for(let i=0;i<6;i++){const l=new THREE.PointLight(0xffaa55,0,9,1.6);scene.add(l);lights.push(l)}
 const plight=new THREE.PointLight(0xffe0b0,0,11,1.4);scene.add(plight);
 const rad=radTex(),beam=beamTex(),shaft=shaftTex();
 const boxG=new THREE.BoxGeometry(1,1,1);
 const mkInst=(mat,n)=>{const m=new THREE.InstancedMesh(boxG,mat,n);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.count=0;m.frustumCulled=false;m.setColorAt(0,new THREE.Color());scene.add(m);return m};
 const pSolid=mkInst(new THREE.MeshLambertMaterial(),900),pGlow=mkInst(new THREE.MeshBasicMaterial({blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}),700);
 R3={gl,ov,octx:ov.getContext('2d'),ren,scene,cam,amb,sun,lights,plight,rad,beam,shaft,pSolid,pGlow,parts:[],gparts:[],level:null,ents:new Map(),fx:new Map(),loot:new Map(),objs:new Map(),pr:new Map(),tmp:new THREE.Object3D(),col:new THREE.Color(),v3:new THREE.Vector3(),camT:new THREE.Vector3(),ft:[],qAuto:0};
 try{R3.post=mkPost()}catch(e){console.warn('sem pós-efeitos',e);R3.post=null}
 R3.octx.imageSmoothingEnabled=false;try{Q3.q=SAVE.opt.gfx!=null?SAVE.opt.gfx:1}catch(e){}r3Quality();return R3}
function r3Quality(){if(!R3)return;const q=Q3.q;R3.ren.shadowMap.enabled=q>=1;R3.sun.castShadow=q>=1;const ms=q>=2?2048:1024;R3.sun.shadow.mapSize.set(ms,ms);if(R3.sun.shadow.map){R3.sun.shadow.map.dispose();R3.sun.shadow.map=null}r3Resize();
 R3.scene.traverse(o=>{if(o.material&&!Array.isArray(o.material))o.material.needsUpdate=true});for(const k in MATS)for(const m of Object.values(MATS[k]))m.needsUpdate=true}
function r3Resize(){if(!R3)return;const st=$('stage');const w=st.clientWidth,h=st.clientHeight;const dpr=Math.min(devicePixelRatio||1,2);const k=[.55,.8,1][Q3.q]||.8;
 R3.ren.setPixelRatio(dpr*k);R3.ren.setSize(w,h,false);R3.cam.aspect=w/h;R3.cam.updateProjectionMatrix();const s=new THREE.Vector2();R3.ren.getDrawingBufferSize(s);postSize(s.x,s.y);R3.ov.width=VW;R3.ov.height=VH;R3.octx.imageSmoothingEnabled=false}
addEventListener('resize',()=>{if(R3)setTimeout(r3Resize,50)});
function r3Show(on){if(!R3)return;R3.gl.style.display=on?'block':'none';R3.ov.style.display=on?'block':'none';cv.style.opacity=on?'0':'1'}
function r3Leave(){if(!R3)return;r3CampLeave();r3Show(false);r3Clear()}
function r3Clear(){if(!R3)return;for(const m of [...R3.ents.values(),...R3.fx.values(),...R3.loot.values(),...R3.objs.values(),...R3.pr.values()])disposeObj(m);R3.ents.clear();R3.fx.clear();R3.loot.clear();R3.objs.clear();R3.pr.clear();
 if(R3.level){for(const o of R3.level.all)disposeObj(o);if(R3.level.gates)for(const m of R3.level.gates.values())disposeObj(m);if(R3.level.zones)for(const m of R3.level.zones.values())disposeObj(m);R3.level=null}R3.parts.length=0;R3.gparts.length=0}
function disposeObj(o){if(!o)return;if(o.parent)o.parent.remove(o);o.traverse&&o.traverse(c=>{if(c.userData&&c.userData.own){if(c.geometry&&!c.userData.sharedGeo)c.geometry.dispose();if(c.material&&c.userData.ownMat){if(c.material.map&&c.userData.ownTex)c.material.map.dispose();c.material.dispose()}}})}
function glow3(color,size,op=.8){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:R3.rad,color,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:op}));s.scale.set(size,size,1);s.userData={own:1,ownMat:1,sharedGeo:1};return s}
function blob(sz=1,op=.38){const m=new THREE.Mesh(R3.blobG,R3.blobM);m.scale.set(sz,sz,sz*.7);m.position.y=.015;m.renderOrder=1;m.userData={sharedGeo:1};if(op!==.38){m.material=R3.blobM.clone();m.material.opacity=op;m.userData={own:1,ownMat:1,sharedGeo:1}}return m}
function animCard(k,o={}){const c=card(k,{...o,shadow:false});if(!c)return null;cardMat(c,'u');if(o.add){c.material=c.userData.mats.u.clone();c.material.blending=THREE.AdditiveBlending;c.material.transparent=true;c.material.depthWrite=false;c.material.alphaTest=.01;c.userData.ownMat=1}return c}

/* ---------- temas de luz e cor ---------- */
function themeOf(M,mi){const out=M.out,dark=M.dark||0;
 const T={0:{grade:[1.06,1.02,.9],lift:[.0,.01,.03],sky:0xfff0c8,gnd:0x3a4a2a,amb:.95,sun:0xffe2a8,sunI:2.6,fog:0x203018,part:'leaf'},
  1:{grade:[.92,1,1.08],lift:[0,.01,.05],sky:0x9ab8e8,gnd:0x23301e,amb:.55,sun:0xa8c0ff,sunI:1.1,fog:0x0e1a1c,part:'firefly'},
  3:{grade:[.88,.95,1.05],lift:[0,.01,.04],sky:0xd8e4f8,gnd:0x6a7890,amb:.75,sun:0xfff0e0,sunI:1.7,fog:0x2a3448,part:'snow'},
  9:{grade:[1.08,.98,1.02],lift:[.03,0,.03],sky:0xffe0f0,gnd:0x4a2a3a,amb:.95,sun:0xffe4d0,sunI:2.4,fog:0x3a1a2a,part:'petal'}}[mi];
 if(T)return T;
 return{grade:mi===5?[1.12,.95,.82]:mi===6?[.9,.95,1.1]:mi===7?[1.1,.88,.95]:mi===4?[.9,1,1.1]:[1.05,.98,.9],lift:mi===6?[.0,.0,.03]:[.01,0,.0],sky:mi===5?0xffb080:0xb8b0d8,gnd:0x3a3040,amb:.95*(1-dark*.5),sun:0xd0d8ff,sunI:.8*(1-dark*.6),fog:mi===5?0x2a0e08:0x06040c,part:mi===5?'ember':mi===4?'drip':'dust'}}

/* ---------- construção do nível ---------- */
function r3Build(L){if(!r3Init())return false;r3CampLeave();r3Clear();const M=L.M,S=R3.scene;buildHeights(L);
 const lv={all:[],chunks:{},torches:[],shafts:[]};R3.level=lv;lv.T=themeOf(M,L.mi);
 R3.blobG=R3.blobG||(()=>{const g=new THREE.CircleGeometry(.4,16);g.rotateX(-Math.PI/2);return g})();R3.blobM=R3.blobM||new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.38,depthWrite:false});
 const tex=buildAtlas(M);const wmat=new THREE.MeshLambertMaterial({map:tex,vertexColors:true});lv.wmat=wmat;
 const cw=Math.ceil(L.W/CH3),chh=Math.ceil(L.H/CH3);
 for(let cy=0;cy<chh;cy++)for(let cx=0;cx<cw;cx++){const m=new THREE.Mesh(buildChunk(L,cx,cy),wmat);m.receiveShadow=true;m.castShadow=!M.out;m.userData.own=1;S.add(m);lv.chunks[cx+','+cy]=m;lv.all.push(m)}
 const T=lv.T;const fogC=new THREE.Color(T.fog);
 const pl=new THREE.Mesh(new THREE.PlaneGeometry(L.W+90,L.H+90),new THREE.MeshLambertMaterial({color:M.out?fogC.clone().multiplyScalar(1.4):0x000000}));pl.rotation.x=-Math.PI/2;pl.position.set(L.W/2,M.out?-.04:-2.02,L.H/2);pl.receiveShadow=true;pl.userData={own:1,ownMat:1};S.add(pl);lv.all.push(pl);
 S.background=fogC;S.fog=new THREE.Fog(T.fog,30,58);
 const dark=M.dark||0;R3.amb.color.set(T.sky);R3.amb.groundColor.set(T.gnd);R3.amb.intensity=T.amb;R3.sun.color.set(T.sun);R3.sun.intensity=T.sunI;
 for(const l of R3.lights){l.decay=1.5;l.distance=10}
 R3.plight.intensity=dark>.3?5+dark*9:M.out?0:2.5;R3.plight.distance=dark>.3?10:7;
 if(R3.post){const c=R3.post.comp.uniforms;c.tint.value.set(...T.grade);c.lift.value.set(...T.lift);c.vig.value=M.out?.45:.65;c.bloom.value=M.out?.45:.8}
 // tochas nas paredes das masmorras
 if(!M.out){lv.torchMeshes=[];for(let y=1;y<L.H-1;y++)for(let x=1;x<L.W-1;x++){const i=y*L.W+x;if(L.t[i]!==0||isNaN(L.top[i])||L.top[i]<2)continue;if(!floorish(L.t[i+L.W]))continue;if(hash2(x,y,31)>.22)continue;
   const tx=x+.5,ty=1.55,tz=y+1.04;lv.torches.push({x:tx,y:ty,z:tz,c:0xffa04a,i:9});const g=new THREE.Group();const st=new THREE.Mesh(new THREE.BoxGeometry(.1,.42,.1),new THREE.MeshLambertMaterial({color:0x3a2818}));st.position.y=-.2;st.rotation.x=.35;st.userData={own:1,ownMat:1};g.add(st);
   const fl=animCard('x_flam',{s:.035,lean:0,add:1});if(fl){fl.position.y=-.05;g.add(fl);g.userData.fl=fl}const gw=glow3(0xffa040,1.3,.75);gw.position.y=.12;g.add(gw);g.userData.gw=gw;
   g.position.set(tx,ty,tz);S.add(g);lv.all.push(g);lv.torchMeshes.push(g)}}
 // mata ao ar livre: árvores e arbustos em camadas (cartões), mais altos ao fundo
 if(M.out&&M.deco){const big=M.deco.filter(k=>IMG['d_'+k]&&IMG['d_'+k].height>=26),small=M.deco.filter(k=>IMG['d_'+k]&&IMG['d_'+k].height<26);const smalls=small.length?small:['bush','bush2'].filter(k=>IMG['d_'+k]);
  const byKey={};const addP=(k,x,z,s)=>{(byKey[k]=byKey[k]||[]).push([x,z,s])};
  for(let y=0;y<L.H;y++)for(let x=0;x<L.W;x++){const i=y*L.W+x;if(!isWt(L.t[i])||L.dist[i]>6)continue;const d=L.dist[i];
   let south=false;for(let dy=1;dy<=5;dy++)for(let dx=-1;dx<=1;dx++){const yy=y-dy,xx=x+dx;if(yy>=0&&xx>=0&&xx<L.W&&floorish(L.t[yy*L.W+xx]))south=true}
   if(south){if(d<=2&&smalls.length&&hash2(x,y,64)<.35)addP(pick(smalls),x+hash2(x,y,61),y+hash2(y,x,62),.7+hash2(x,y,65)*.25);continue}
   if(d===1){if(smalls.length&&hash2(x,y,64)<.6)addP(pick(smalls),x+hash2(x,y,61),y+hash2(y,x,62),.85+hash2(x,y,65)*.3);continue}
   if(hash2(x,y,60)>.55)continue;const k=big.length?big[Math.floor(hash2(x,y,67)*big.length)]:pick(smalls);addP(k,x+hash2(x,y,61),y+hash2(y,x,62),(.85+hash2(x,y,68)*.35)*(d>=3?1.1:1))}
  for(const [k,arr] of Object.entries(byKey)){const key='d_'+k;const mt=matsOf(key);if(!mt)continue;const f=frameInfo(key);const g=new THREE.PlaneGeometry(f.fw*PXS,f.fh*PXS);g.translate(0,f.fh*PXS/2,0);
   const m=new THREE.InstancedMesh(g,mt.n,arr.length);m.customDepthMaterial=mt.d;m.castShadow=true;arr.forEach((p,j)=>{R3.tmp.position.set(p[0],0,p[1]);R3.tmp.rotation.set(LEAN*.9,0,0);R3.tmp.scale.set(p[2]*(hash2(j,3,7)<.5?-1:1),p[2],p[2]);R3.tmp.updateMatrix();m.setMatrixAt(j,R3.tmp.matrix)});m.userData.own=1;S.add(m);lv.all.push(m)}}
 // detalhes no chão: tufos, flores, pedrinhas
 const small=M.out?['grassA','clover','daisy','flowerY','fern','fern2','flowerR']:['pebbles'];const sm={};
 for(let y=0;y<L.H;y++)for(let x=0;x<L.W;x++){const i=y*L.W+x;if(L.t[i]!==1)continue;if(hash2(x,y,41)>(M.out?.16:.04))continue;if(L.objs.some(o=>Math.abs(o.tx-x)<1&&Math.abs(o.ty-y)<1))continue;const k=small[Math.floor(hash2(x,y,42)*small.length)];if(!IMG['d_'+k])continue;(sm[k]=sm[k]||[]).push([x+hash2(x,y,43),y+hash2(y,x,43)])}
 for(const [k,arr] of Object.entries(sm)){const key='d_'+k,mt=matsOf(key),f=frameInfo(key);const g=new THREE.PlaneGeometry(f.fw*.07,f.fh*.07);g.translate(0,f.fh*.035,0);const m=new THREE.InstancedMesh(g,mt.n,arr.length);arr.forEach((p,j)=>{R3.tmp.position.set(p[0],0,p[1]);R3.tmp.rotation.set(LEAN,0,0);R3.tmp.scale.set(1,1,1);R3.tmp.updateMatrix();m.setMatrixAt(j,R3.tmp.matrix)});m.userData.own=1;S.add(m);lv.all.push(m)}
 // raios de luz entre as árvores
 if(M.out&&!dark){for(let i=0;i<14;i++){const r=pick(L.rooms);const m=new THREE.Mesh(new THREE.PlaneGeometry(1.6+Math.random()*1.4,9),new THREE.MeshBasicMaterial({map:R3.shaft,color:T.sun,transparent:true,opacity:.18,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.position.set(r.cx+rnd(-4,4),3.5,r.cy+rnd(-3,3));m.rotation.set(0,rnd(-.3,.3),.42);m.userData={own:1,ownMat:1};S.add(m);lv.all.push(m);lv.shafts.push(m)}}
 // seta do objetivo
 const ag=new THREE.BufferGeometry();ag.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.55, .42,0,.05, .16,0,.05, 0,0,-.55, .16,0,.05, -.16,0,.05, 0,0,-.55, -.16,0,.05, -.42,0,.05, .16,0,.05, .16,0,.45, -.16,0,.45, .16,0,.05, -.16,0,.45, -.16,0,.05],3));
 const arrow=new THREE.Mesh(ag,new THREE.MeshBasicMaterial({color:0xffd23a,transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide}));arrow.userData={own:1,ownMat:1};arrow.renderOrder=5;S.add(arrow);lv.arrow=arrow;lv.all.push(arrow);
 r3Show(true);r3Resize();const P=A.P;R3.camT.set(P.x/TS,0,P.y/TS);return true}
function r3Dirty(x,y){if(!R3||!R3.level||!A)return;const L=A.L;const i=y*L.W+x;if(!isWt(L.t[i]))L.hm[i]=0;
 for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const k2=Math.floor((x+dx)/CH3)+','+Math.floor((y+dy)/CH3);const mm=R3.level.chunks[k2];if(!mm||mm.userData.d)continue;mm.userData.d=1;const [cx,cy]=k2.split(',').map(Number);setTimeout(()=>{mm.geometry.dispose();mm.geometry=buildChunk(L,cx,cy);mm.userData.d=0},0)}}

/* ---------- partículas (pixels brilhantes e pedacinhos) ---------- */
function part(x,y,z,o){const arr=o.glow?R3.gparts:R3.parts;if(arr.length>(o.glow?690:890))arr.shift();arr.push({x,y,z,vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,t:0,life:o.life||.6,s:o.s||.12,c:o.c==null?0xffffff:o.c,g:o.g==null?9:o.g,b:o.b||0,spin:Math.random()*6,grow:o.grow||0})}
function burst(x,y,z,cols,n,sp=3,o={}){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=sp*(.4+Math.random()*.8);part(x+rnd(-.2,.2),y+rnd(0,.5),z+rnd(-.2,.2),{vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:rnd(2,5)*(o.up||1),c:pick(cols),life:rnd(.5,.9)*(o.life||1),s:rnd(.08,.15)*(o.s||1),b:1,glow:o.glow})}}
function updParts(dt){for(const arr of [R3.parts,R3.gparts]){let j=0;for(let i=0;i<arr.length;i++){const p=arr[i];p.t+=dt;if(p.t>=p.life)continue;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.b&&p.y<p.s*.5){p.y=p.s*.5;p.vy*=-.35;p.vx*=.6;p.vz*=.6}arr[j++]=p}arr.length=j}
 for(const [arr,m] of [[R3.parts,R3.pSolid],[R3.gparts,R3.pGlow]]){const n=Math.min(arr.length,m.instanceMatrix.count);for(let i=0;i<n;i++){const p=arr[i],k=1-p.t/p.life;let s=p.s*(p.glow?k:Math.min(1,k*2.5));if(p.grow)s=p.s*(1+p.t/p.life*p.grow)*Math.min(1,k*2);R3.tmp.position.set(p.x,p.y,p.z);R3.tmp.rotation.set(p.spin*p.t,p.spin*p.t*.7,0);R3.tmp.scale.set(s,s,s);R3.tmp.updateMatrix();m.setMatrixAt(i,R3.tmp.matrix);R3.col.setHex(p.c);if(p.glow)R3.col.multiplyScalar(Math.min(1,k*1.5));m.setColorAt(i,R3.col)}
  m.count=n;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}
function ambientParts(now,dt){const lv=R3.level,T=lv.T,P=A.P;const px=W3(P.x),pz=W3(P.y);const r=Math.random;
 switch(T.part){
  case 'leaf':if(r()<.12)part(px+rnd(-7,7),rnd(4,7),pz+rnd(-8,4),{vx:rnd(.2,.8),vy:-.6,g:0,vz:rnd(-.2,.2),c:pick([0x8ac840,0xc8d850,0x6aa83a]),life:6,s:.09});break;
  case 'firefly':if(r()<.15)part(px+rnd(-7,7),rnd(.3,2),pz+rnd(-8,5),{vx:rnd(-.3,.3),vy:rnd(-.1,.2),vz:rnd(-.3,.3),g:0,c:0xd8ff6a,life:3,s:.07,glow:1});break;
  case 'snow':for(let i=0;i<2;i++)if(r()<.5)part(px+rnd(-8,8),rnd(5,8),pz+rnd(-9,5),{vx:rnd(.2,.6),vy:-1,g:0,c:0xffffff,life:7,s:.06,glow:1});break;
  case 'petal':if(r()<.2)part(px+rnd(-7,7),rnd(4,7),pz+rnd(-8,4),{vx:rnd(.3,.9),vy:-.6,g:0,vz:rnd(-.2,.2),c:pick([0xffb0d0,0xff90c0,0xffe0f0]),life:7,s:.08});break;
  case 'ember':if(r()<.25)part(px+rnd(-7,7),rnd(0,1),pz+rnd(-8,5),{vx:rnd(-.2,.2),vy:rnd(.6,1.4),g:0,c:pick([0xff7a2a,0xffb040]),life:3,s:.05,glow:1});break;
  case 'drip':if(r()<.1)part(px+rnd(-7,7),3,pz+rnd(-8,5),{vy:-3,g:6,c:0x9fd8ff,life:.8,s:.05,glow:1});if(r()<.06)part(px+rnd(-7,7),rnd(.5,2),pz+rnd(-8,5),{vx:rnd(-.1,.1),vy:.1,g:0,c:0x8ac8ff,life:3,s:.05,glow:1});break;
  default:if(r()<.08)part(px+rnd(-6,6),rnd(.4,2.2),pz+rnd(-7,5),{vx:rnd(-.15,.15),vy:rnd(-.05,.1),vz:rnd(-.1,.1),g:0,c:0xffe8c0,life:4,s:.04,glow:1})}}

/* ---------- câmera e quadro ---------- */
function camDist(){const a=R3.cam.aspect||.5;const want=a<1?12.5:20;return Math.min(40,want/(2*Math.tan(R3.cam.fov*Math.PI/360)*a))}
function proj(x,y,z){const v=R3.v3.set(x,y,z).project(R3.cam);return[(v.x+1)/2*VW,(1-v.y)/2*VH,v.z<1]}
function r3Draw(now,dt){if(!R3||!R3.level||!A)return;const L=A.L,P=A.P,S=R3.scene,lv=R3.level;dt=Math.min(dt||.016,.05);
 const lead=P.moving?1:0;R3.camT.lerp(R3.v3.set(W3(P.x)+Math.cos(P.ang)*lead*.5,.5,W3(P.y)+Math.sin(P.ang)*lead*.45),1-Math.pow(.003,dt));
 let zoom=1;if(A.bossIntro>0){zoom=.75;A.bossIntro-=dt}if(A.zoomK==null)A.zoomK=1;A.zoomK+=(zoom-A.zoomK)*Math.min(1,dt*3);
 const D=camDist()*A.zoomK;let tx=R3.camT.x,ty=R3.camT.y,tz=R3.camT.z;if(A.boss&&!A.boss.dead&&A.bossIntro>0){tx+=(W3(A.boss.x)-tx)*.6;tz+=(W3(A.boss.y)-tz)*.6}
 const sk=A.shake>0&&SAVE.opt.shake?Math.min(.3,A.shake):0;
 R3.cam.position.set(tx+rnd(-sk,sk)*.5,ty+D*.77+rnd(-sk,sk)*.3,tz+D*.64);R3.cam.lookAt(tx,ty,tz);
 R3.sun.position.set(tx-6,ty+20,tz+7);R3.sun.target.position.set(tx,0,tz-2);
 R3.plight.position.set(W3(P.x),1.6,W3(P.y)+.4);
 const srcs=[...lv.torches];
 for(const o of L.objs){if(o.gone)continue;if(o.k==='brazier'&&o.lit)srcs.push({x:W3(o.x),y:1.3,z:W3(o.y),c:0xff9a3a,i:9});else if(o.k==='camp')srcs.push({x:W3(o.x),y:1,z:W3(o.y),c:0xff8a3a,i:11});else if(o.k==='portal')srcs.push({x:W3(o.x),y:1.2,z:W3(o.y),c:0xb070ff,i:11});else if(o.k==='spawner')srcs.push({x:W3(o.x),y:1,z:W3(o.y),c:0x9a4aff,i:6});else if(o.k==='orb'&&o.lit)srcs.push({x:W3(o.x),y:1,z:W3(o.y),c:[0xffffff,0x4ab0ff,0xffffff,0xff4a3a,0xffa83a][o.c],i:5})}
 for(const p of A.EP||[])srcs.push({x:W3(p.x),y:.8,z:W3(p.y),c:p.k==='ice'||p.k==='water'?0x6ab8ff:0xff6a2a,i:3});
 for(const l of A.LOOT)if(l.k==='item'&&l.it.r>=1)srcs.push({x:W3(l.x),y:.8,z:W3(l.y),c:l.it.r===2?0xffa82a:0x4ac8ff,i:4});
 const px=W3(P.x),pz=W3(P.y);srcs.sort((a,b)=>((a.x-px)**2+(a.z-pz)**2)-((b.x-px)**2+(b.z-pz)**2));
 R3.lights.forEach((l,i)=>{const s=srcs[i];if(!s||((s.x-px)**2+(s.z-pz)**2)>360){l.intensity=0;return}l.position.set(s.x,s.y,s.z);l.color.setHex(s.c);l.intensity=s.i*(.88+.12*Math.sin(now*13+i*2))});
 for(const t of lv.torchMeshes||[]){if(t.userData.fl)setCard(t.userData.fl,Math.floor(now*10+t.position.x)%nFr('x_flam'),0);t.userData.gw.material.opacity=.6+.15*Math.sin(now*11+t.position.x);if(Math.random()<.03)part(t.position.x,t.position.y+.2,t.position.z,{vy:1.4,g:-1,c:0xffa040,life:.7,s:.04,glow:1})}
 for(const sh of lv.shafts)sh.material.opacity=.12+.06*Math.sin(now*.7+sh.position.x);
 ambientParts(now,dt);syncPlayer(now,dt);syncEnemies(now,dt);syncObjs(now,dt);syncLoot(now,dt);syncProj(now,dt);syncFX(now,dt);syncPRT();updParts(dt);
 const tg=objTarget(),ar=lv.arrow;if(tg){const dx=tg.x-P.x,dy=tg.y-P.y,d=Math.hypot(dx,dy);ar.visible=d>60;const a=Math.atan2(dy,dx);ar.position.set(px+Math.cos(a)*1.2,.05,pz+Math.sin(a)*1.2);ar.rotation.y=-a-Math.PI/2;ar.material.opacity=.6+.3*Math.sin(now*5)}else ar.visible=false;
 if(R3.post){const u=R3.post.comp.uniforms;u.hurt.value=P.hp/P.max<.3?.35+.2*Math.sin(now*6):Math.max(0,P.inv>0&&P.roll<=0?.25*P.inv:0);u.flash.value=A.flash>0?Math.min(.5,A.flash):0}
 renderPost(S,R3.cam);drawOverlay(now);perfWatch(dt)}
function perfWatch(dt){const f=R3.ft;f.push(dt);if(f.length>120)f.shift();if(f.length===120&&!R3.qAuto&&Q3.q>0&&(SAVE.opt.gfx==null)){const avg=f.reduce((a,b)=>a+b,0)/f.length;if(avg>1/26){R3.qAuto=1;Q3.q--;r3Quality();toast('Gráficos ajustados para rodar mais liso',1800);f.length=0}}}

/* ---------- jogador e aliados ---------- */
function charCard(spr){return card('c_'+spr,{})}
const DIRMAP=[0,1,2,3];
function syncPlayer(now,dt){const P=A.P;let g=R3.ents.get('P');const look=A.st.look;
 if(!g||g.userData.look!==look){if(g){disposeObj(g)}g=new THREE.Group();g.add(blob(1.1));const b=charCard(look);g.add(b);g.userData.body=b;g.userData.look=look;const w=new THREE.Group();g.add(w);g.userData.wep=w;R3.scene.add(g);R3.ents.set('P',g)}
 const b=g.userData.body;const row=P.atkT>0?4:P.roll>0?5:P.moving?Math.floor(P.walk*9)%4:0;setCard(b,P.dir,row);
 const hurt=P.inv>0&&P.roll<=0&&!A.done&&Math.floor(now*20)%2;cardMat(b,hurt?'w':P.buff.escudo?'g':'n');
 g.position.set(W3(P.x),0,W3(P.y));
 // respiração, passos e golpes com "squash & stretch"
 let sx=1,sy=1,yy=0;if(P.moving){const k=Math.abs(Math.sin(P.walk*9*Math.PI/2));yy=k*.08;sy=1+k*.04;sx=1-k*.03}else{const k=Math.sin(now*3);sy=1+k*.02;sx=1-k*.015}
 if(P.atkT>0){const k=P.atkT/.2;sx=1+k*.12;sy=1-k*.08}if(P.roll>0){const k=1-P.roll/.26;b.rotation.z=(P.rvx>=0?-1:1)*k*TAU;yy=.3*Math.sin(k*Math.PI);sx=.85;sy=.85;if(Math.random()<.6)part(g.position.x+rnd(-.2,.2),.1,g.position.z+rnd(-.2,.2),{vy:.8,g:2,c:0xd8ccb0,life:.4,s:.12})}else b.rotation.z=0;
 b.scale.set(sx,sy,1);b.position.y=yy;
 // arma: cartão girando no golpe
 const w=g.userData.wep;const mi=itemById(advSave().eq.melee);const ic=mi?baseOf(mi).ic:'wp_Katana';if(w.userData.ic!==ic){w.clear();const c=IMG[ic]?card(ic,{s:.075,lean:0}):null;if(c){c.geometry.translate(0,-.15,0);w.add(c)}w.userData.ic=ic}
 const wc=w.children[0];if(wc){if(P.atkT>0){const k=1-P.atkT/.2;w.visible=true;w.position.set(0,.8,.15);w.rotation.set(LEAN,0,0);const sgn=Math.cos(P.ang)>=0?1:-1;wc.rotation.z=sgn*(1.6-k*3.4)-Math.PI/2*0;wc.position.set(Math.cos(P.ang)*.15,0,0)}else{w.visible=true;w.position.set(.42,.55+yy,.12);w.rotation.set(LEAN,0,0);wc.rotation.z=.6;wc.position.set(0,0,0)}}
 if(P.buff.vento&&Math.random()<.4)part(g.position.x,.4,g.position.z,{vy:.5,g:0,c:0xc8f0ff,life:.3,s:.07,glow:1});
 if(P.buff.escudo){if(!g.userData.hex){const hx=new THREE.Mesh(new THREE.RingGeometry(.85,1,6),new THREE.MeshBasicMaterial({color:0xffd24a,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}));hx.rotation.x=-Math.PI/2;hx.position.y=.06;hx.userData={own:1,ownMat:1};g.add(hx);g.userData.hex=hx}g.userData.hex.visible=true;g.userData.hex.rotation.z=now}else if(g.userData.hex)g.userData.hex.visible=false;
 for(const a of A.ALLY){let m=R3.ents.get(a);if(!m){m=new THREE.Group();const c=card(a.spr,{});cardMat(c,'e');m.add(c);m.add(blob(.9));m.userData.body=c;R3.scene.add(m);R3.ents.set(a,m)}m.userData.seen=now;setCard(m.userData.body,a.dir||0,Math.floor(a.ph*9)%4);m.position.set(W3(a.x),0,W3(a.y))}
 for(const [k,m] of R3.ents)if(k!=='P'&&typeof k==='object'&&k.spr&&m.userData.seen!==now){disposeObj(m);R3.ents.delete(k)}}

/* ---------- inimigos ---------- */
function syncEnemies(now,dt){const seen=new Set();
 for(const e of A.E){let g=R3.ents.get(e);const d=EN[e.type];
  if(!g){g=new THREE.Group();const s=e.boss?1.15:1;const c=card(d.s,{s:PXS*s});g.add(c);g.add(blob(e.boss?2.6:e.r>7?1.3:1));g.userData.body=c;g.userData.n=e.boss?nFr(d.s):4;R3.scene.add(g);R3.ents.set(e,g);
   if(e.elite){const gl=glow3(0xb46aff,1.9,.5);gl.position.y=.8;g.add(gl)}if(d.gl&&d.fly){const gl=glow3(d.gl==='red'?0xff6a3a:d.gl==='blue'?0x6ab8ff:0xffe08a,1.5,.45);gl.position.y=.9;g.add(gl)}}
  if(e.dead)continue;seen.add(e);const b=g.userData.body;
  if(e.boss)setCard(b,Math.floor(e.ph*7)%g.userData.n,0);else setCard(b,e.dir||0,e.awake?Math.floor(e.ph*7)%4:0);
  cardMat(b,e.flash>0?'w':e.stun>0?'i':e.elite?'e':'n');
  const fly=d.fly?.45+Math.sin(e.ph*4)*.12:0;const hop=d.beh==='hop'?Math.max(0,Math.sin(e.ph*6))*.35:0;g.position.set(W3(e.x),0,W3(e.y));b.position.y=fly+hop;
  let sx=1,sy=1;if(e.flash>0){sx=1.2;sy=.82}else if(hop>.2){sx=.88;sy=1.14}else{const k=Math.sin(now*4+e.ph);sy=1+k*.025;sx=1-k*.02}if(e.spawnT>0){const k=1-e.spawnT/.45;sx*=k;sy*=k}
  if(e.st===1&&!e.boss){const k=Math.sin(now*34)*.07;sx+=k;sy-=k}b.scale.set(sx,sy,1);
  if(e.elite&&Math.random()<.15)part(g.position.x+rnd(-.4,.4),rnd(.2,1.4),g.position.z+rnd(-.3,.3),{vy:1.2,g:0,c:0xc890ff,life:.6,s:.06,glow:1});
  if(e.burn>0&&Math.random()<.3)part(g.position.x+rnd(-.3,.3),rnd(.3,1),g.position.z,{vy:1.5,g:-1,c:0xff7a2a,life:.4,s:.07,glow:1})}
 for(const [k,g] of R3.ents){if(k==='P'||(typeof k==='object'&&k.spr))continue;if(!seen.has(k)){if(k.dead&&!g.userData.burst){g.userData.burst=1;deathBurst(k,g)}disposeObj(g);R3.ents.delete(k)}}}
const PAL={};
function palOf(k){if(PAL[k])return PAL[k];const im=IMG[k];const d=im.getContext('2d',{willReadFrequently:true}).getImageData(0,0,Math.min(im.width,64),Math.min(im.height,64)).data;const out=[];for(let i=0;i<d.length;i+=4*7)if(d[i+3]>100)out.push((d[i]<<16)|(d[i+1]<<8)|d[i+2]);return PAL[k]=out.length?out:[0x888888]}
function deathBurst(e,g){const cols=palOf(EN[e.type].s);const x=g.position.x,z=g.position.z;const n=e.boss?60:e.elite?26:16;
 burst(x,.3,z,cols,n,e.boss?5:3.2,{s:e.boss?1.8:1.1});for(let i=0;i<(e.boss?14:5);i++)part(x+rnd(-.3,.3),rnd(.2,.8),z+rnd(-.3,.3),{vy:rnd(.6,1.4),g:-.5,c:0xeeeeee,life:rnd(.4,.7),s:rnd(.22,.34)*(e.boss?2:1),grow:1.2});
 if(e.elite)burst(x,.5,z,[0xd8a0ff,0xffffff],14,3,{glow:1,s:.7});sfxA('poof')}

/* ---------- objetos ---------- */
function objMesh(o){const g=new THREE.Group();const add=m=>{if(m)g.add(m);return m};
 switch(o.k){
  case 'chest':{const big=o.size>=2;const k=big?'i_bigchest2':'i_chest';const c=add(card(k,{s:big?.13:.11}));if(o.size===3)cardMat(c,'g');g.userData.body=c;g.add(blob(1.2));if(o.size===3){const gl=glow3(0xffc84a,2.4,.5);gl.position.y=.6;add(gl)}break}
  case 'pot':g.userData.body=add(card('d_pot2',{}));g.add(blob(.8));break;
  case 'deco':g.userData.body=add(card(IMG[o.img]?o.img:'d_jizo',{s:.12}));g.add(blob(1));break;
  case 'brazier':{g.userData.body=add(card(o.lit?'o_brazOn':'o_brazOff',{s:.12}));g.add(blob(1));const f=animCard('x_flam',{s:.06,add:1});if(f){f.position.y=1.15;f.rotation.x=LEAN;add(f);g.userData.fl=f}const gl=glow3(0xffa040,2.8,.6);gl.position.y=1.2;add(gl);g.userData.gl=gl;break}
  case 'orb':{g.userData.body=add(card('o_orb'+o.c,{s:.12}));g.add(blob(.9));const gl=glow3([0xffffff,0x4ab0ff,0xffffff,0xff4a3a,0xffa83a][o.c],1.9,.7);gl.position.y=1;add(gl);g.userData.gl=gl;break}
  case 'mural':{const [c,gg]=cnv(30,16);gg.fillStyle='#000';gg.fillRect(0,0,30,16);gg.fillStyle='#e8d8b0';gg.fillRect(1,1,28,14);const st=A.L.steps[o.step];const cols=['#9a9a9a','#4ab0f0','#f0f0f0','#e8503a','#ffa83a'];st.order.forEach((cc,i)=>{gg.fillStyle='#000';gg.fillRect(2+i*7,5,6,6);gg.fillStyle=cols[cc];gg.fillRect(3+i*7,6,4,4)});
   const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.BoxGeometry(2.4,1.3,.15),new THREE.MeshLambertMaterial({map:t}));m.position.set(0,1.2,.1);m.userData={own:1,ownMat:1,ownTex:1};m.castShadow=true;add(m);break}
  case 'cage':{const c=add(card('c_'+o.spr,{}));g.userData.body=c;g.add(blob(1.1));const bars=new THREE.Group();const bm=new THREE.MeshLambertMaterial({color:0x3a2618});for(let i=0;i<8;i++){const a=i/8*TAU;const bar=new THREE.Mesh(new THREE.BoxGeometry(.07,1.8,.07),bm);bar.position.set(Math.cos(a)*.62,.9,Math.sin(a)*.5);bar.castShadow=true;bar.userData={own:1};bars.add(bar)}const top=new THREE.Mesh(new THREE.CylinderGeometry(.72,.72,.12,8),bm);top.position.y=1.8;top.userData={own:1};bars.add(top);add(bars);g.userData.bars=bars;break}
  case 'spawner':{const c=add(card('d_jizo',{s:.15}));cardMat(c,'e');g.userData.body=c;g.add(blob(1.1));const gl=glow3(0xa050ff,2.6,.6);gl.position.y=1.2;add(gl);g.userData.gl=gl;const sp=animCard('x_spirit',{add:1});if(sp){sp.position.y=1.7;add(sp);g.userData.fl=sp}break}
  case 'lever':{const bm=new THREE.MeshLambertMaterial({color:0x6a5a4a});const base=new THREE.Mesh(new THREE.BoxGeometry(.6,.2,.4),bm);base.position.y=.1;base.userData={own:1,ownMat:1};add(base);const arm=new THREE.Group();const st=new THREE.Mesh(new THREE.BoxGeometry(.08,.8,.08),new THREE.MeshLambertMaterial({color:0xc8b090}));st.position.y=.4;st.userData={own:1,ownMat:1};arm.add(st);const kn=new THREE.Mesh(new THREE.BoxGeometry(.18,.18,.18),new THREE.MeshLambertMaterial({color:0xe8503a}));kn.position.y=.8;kn.userData={own:1,ownMat:1};arm.add(kn);arm.position.y=.15;add(arm);g.userData.arm=arm;break}
  case 'npc':{const c=add(card('c_'+o.spr,{}));g.userData.body=c;g.add(blob(1.1));const ex=new THREE.Mesh(new THREE.BoxGeometry(.14,.38,.04),new THREE.MeshBasicMaterial({color:0xffd23a}));ex.position.y=2.2;ex.userData={own:1,ownMat:1};const dot=new THREE.Mesh(new THREE.BoxGeometry(.14,.14,.04),ex.material);dot.position.y=-.32;dot.userData={own:1};ex.add(dot);add(ex);g.userData.ex=ex;break}
  case 'scroll':case 'mappiece':{g.userData.body=add(card('i_scroll',{s:.08}));g.add(blob(.6));const gl=glow3(0xffe08a,1.5,.5);gl.position.y=.6;add(gl);break}
  case 'keyitem':{const c=add(card('i_goldkey',{s:.1}));cardMat(c,'g');g.userData.body=c;g.add(blob(.6));const gl=glow3(0xffd24a,1.7,.6);gl.position.y=.6;add(gl);break}
  case 'camp':{add(card('d_logs',{s:.06}));g.add(blob(1.3));const f=animCard('x_campfire',{s:.055});if(f){f.position.y=.05;f.rotation.x=LEAN;add(f);g.userData.fl=f}const gl=glow3(0xff9a3a,3.8,.55);gl.position.y=.8;add(gl);break}
  case 'portal':{const mk=(r,c)=>{const m=new THREE.Mesh(new THREE.RingGeometry(r*.8,r,28),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}));m.userData={own:1,ownMat:1};m.position.y=1.3;m.rotation.x=LEAN;return add(m)};g.userData.r1=mk(1.1,0xc8a0ff);g.userData.r2=mk(.8,0x9fe0ff);const disc=new THREE.Mesh(new THREE.CircleGeometry(.85,28),new THREE.MeshBasicMaterial({color:0x6a2aaa,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}));disc.userData={own:1,ownMat:1};disc.position.y=1.3;disc.rotation.x=LEAN;add(disc);const gl=glow3(0xb070ff,4.2,.7);gl.position.y=1.3;add(gl);break}
  case 'plate':{const m=new THREE.Mesh(new THREE.BoxGeometry(.8,.12,.8),new THREE.MeshLambertMaterial({color:0x8a8070}));m.position.y=.06;m.receiveShadow=true;m.userData={own:1,ownMat:1};add(m);g.userData.body=m;break}}
 return g}
function syncObjs(now,dt){const L=A.L,seen=new Set();
 for(const o of L.objs){let g=R3.objs.get(o);
  if(o.gone){if(g&&!g.userData.gone){g.userData.gone=1;const k=g.userData.body&&g.userData.body.userData&&g.userData.body.userData.k;burst(g.position.x,.3,g.position.z,k?palOf(k):[0x8a6a4a],18,2.6);disposeObj(g);R3.objs.delete(o)}continue}
  if(!g){g=objMesh(o);R3.scene.add(g);R3.objs.set(o,g);g.userData.lit=o.lit;g.userData.open=o.open}
  seen.add(o);g.position.set(W3(o.x),0,W3(o.y)-(o.k==='mural'?.45:0));const b=g.userData.body;
  switch(o.k){
   case 'chest':if(o.open&&!g.userData.open){g.userData.open=1;setCard(b,1,0);g.userData.pop=.35;burst(g.position.x,.6,g.position.z,[0xffe08a,0xffffff,0xffc040],26,2.6,{glow:1,s:.8});lightFlash(g.position.x,1,g.position.z,0xffd080,10)}
    if(g.userData.pop>0){g.userData.pop-=dt;const k=g.userData.pop/.35;b.scale.set(1+k*.3,1-k*.2,1)}else b.scale.set(1,1+Math.sin(now*2+o.x)*.01,1);
    if(o.size===3&&!o.open&&Math.random()<.2)part(g.position.x+rnd(-.6,.6),rnd(.3,1.2),g.position.z+rnd(-.3,.3),{vy:.8,g:0,c:0xffe08a,life:.7,s:.06,glow:1});break;
   case 'brazier':if(o.lit!==g.userData.lit){g.userData.lit=o.lit;const nm=card(o.lit?'o_brazOn':'o_brazOff',{s:.12});g.remove(b);disposeObj(b);g.add(nm);g.userData.body=nm;if(o.lit){burst(g.position.x,1.2,g.position.z,[0xffa040,0xffe080],16,2,{glow:1,s:.7});lightFlash(g.position.x,1.4,g.position.z,0xff9a3a,10)}}
    if(g.userData.fl){g.userData.fl.visible=!!o.lit;setCard(g.userData.fl,Math.floor(now*10)%nFr('x_flam'),0)}g.userData.gl.visible=!!o.lit;if(o.lit&&Math.random()<.25)part(g.position.x+rnd(-.15,.15),1.5,g.position.z,{vy:1.6,g:-1,c:pick([0xffa040,0xffd060]),life:.6,s:.05,glow:1});break;
   case 'orb':g.userData.gl.visible=!!o.lit;g.userData.gl.material.opacity=.5+.2*Math.sin(now*4);break;
   case 'cage':if(o.free){g.userData.bars.visible=false;o.fade=(o.fade||0)+dt;b.position.y=o.fade*2;b.rotation.y=o.fade*6;if(o.fade>1.2)g.visible=false}else{b.position.y=Math.abs(Math.sin(now*3+o.x))*.06;setCard(b,0,Math.floor(now*3)%2?0:0)}break;
   case 'spawner':g.userData.gl.material.opacity=.45+.2*Math.sin(now*5);if(g.userData.fl)setCard(g.userData.fl,Math.floor(now*8)%nFr('x_spirit'),0);cardMat(b,o.fl>0?'w':'e');if(Math.random()<.2)part(g.position.x+rnd(-.4,.4),rnd(0,1),g.position.z+rnd(-.3,.3),{vy:1,g:0,c:0xb070ff,life:.8,s:.06,glow:1});break;
   case 'lever':g.userData.arm.rotation.z=o.used?-.7:.7;break;
   case 'npc':g.userData.ex.position.y=2.2+Math.sin(now*4)*.08;g.userData.ex.visible=!o.read;b.scale.set(1,1+Math.sin(now*3)*.02,1);break;
   case 'scroll':case 'mappiece':case 'keyitem':b.position.y=.35+Math.sin(now*3)*.12;b.scale.x=Math.cos(now*2);break;
   case 'camp':if(g.userData.fl)setCard(g.userData.fl,Math.floor(now*10)%nFr('x_campfire'),0);if(Math.random()<.35)part(g.position.x+rnd(-.2,.2),.8,g.position.z+rnd(-.2,.2),{vy:2,g:-1,c:pick([0xffa040,0xffd060,0xff6a20]),life:.8,s:.06,glow:1});break;
   case 'portal':g.userData.r1.rotation.z=now;g.userData.r2.rotation.z=-now*1.4;g.userData.r1.scale.setScalar(1+.06*Math.sin(now*3));if(Math.random()<.5)part(g.position.x+rnd(-.8,.8),rnd(.4,2.2),g.position.z,{vy:1,g:0,c:pick([0xc8a0ff,0x9fe0ff]),life:.8,s:.07,glow:1});break;
   case 'plate':b.position.y=o.on?.01:.06;b.material.color.setHex(o.on?0xe8c05a:0x8a8070);break}}
 for(const [o,g] of R3.objs)if(!seen.has(o)&&!o.gone){disposeObj(g);R3.objs.delete(o)}
 let gm=R3.level.gates;if(!gm)gm=R3.level.gates=new Map();
 for(const gt of A.L.gates)for(const [x,y] of gt.cells){const key=x+','+y;const closed=A.L.t[y*A.L.W+x]===2;let m=gm.get(key);
  if(closed&&!m){m=new THREE.Group();const blk=new THREE.Mesh(new THREE.BoxGeometry(1,1.5,1),new THREE.MeshLambertMaterial({map:texOf('o_block')}));blk.position.y=.75;blk.castShadow=true;blk.receiveShadow=true;blk.userData={own:1,ownMat:1};m.add(blk);
   if(gt.lock&&gt.cells[1][0]===x&&gt.cells[1][1]===y){const lk=card('o_lock',{s:.06,lean:0});if(lk){cardMat(lk,'g');lk.position.set(0,.9,.52);m.add(lk)}}m.position.set(x+.5,0,y+.5);m.userData.rise=0;R3.scene.add(m);gm.set(key,m);burst(x+.5,.1,y+.5,[0x8a8070,0x5a5048],6,1.5)}
  if(m){if(closed){m.userData.rise=Math.min(1,m.userData.rise+dt*4);m.scale.y=Math.max(.01,m.userData.rise);m.visible=true}else{m.userData.rise-=dt*3;m.scale.y=Math.max(.01,m.userData.rise);if(m.userData.rise<=0)m.visible=false;else if(Math.random()<.3)part(x+.5+rnd(-.4,.4),.1,y+.5,{vy:1,g:3,c:0xa89878,life:.4,s:.1})}}}}
function lightFlash(x,y,z,c,i){R3.flashL=R3.flashL||(()=>{const l=new THREE.PointLight(0xffffff,0,10,1.5);R3.scene.add(l);return l})();const l=R3.flashL;l.position.set(x,y,z);l.color.setHex(c);l.intensity=i;l.userData.t=.35}

/* ---------- loot ---------- */
function lootKey(l){switch(l.k){case 'coin':return['i_coin',.12];case 'food':return['i_onigiri',.07];case 'key':return['i_goldkey',.1];case 'frag':return['i_star',.09];case 'mappiece':return['i_scroll',.07];case 'arrows':return['x_arrowp',.08];
 case 'item':{const it=l.it,b=baseOf(it);let k=it.t==='art'?'ic_'+b.ic:it.t==='armor'?'ic_armadura':b.ic;if(!IMG[k])k='i_star';return[k,IMG[k].width>16?.055:.075]}}return['i_coin',.1]}
function syncLoot(now,dt){const seen=new Set();
 for(const l of A.LOOT){let g=R3.loot.get(l);
  if(!g){g=new THREE.Group();const [k,s]=lootKey(l);const c=card(k,{s});if(l.k==='coin'||l.k==='key'||l.k==='frag')cardMat(c,'g');g.add(c);g.userData.m=c;g.add(blob(.45,.3));
   if(l.k==='item'||l.k==='frag'){const col=l.k==='frag'?0xffd24a:[0xe8e0d0,0x5ac8ff,0xffb83a][l.it.r];const bm=new THREE.Mesh(new THREE.CylinderGeometry(.3,.42,8,10,1,true),new THREE.MeshBasicMaterial({map:R3.beam,color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,opacity:.6}));bm.position.y=4;bm.userData={own:1,ownMat:1};g.add(bm);g.userData.beam=bm;
    const ring=new THREE.Mesh(new THREE.RingGeometry(.35,.55,20),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;ring.userData={own:1,ownMat:1};g.add(ring);g.userData.ring=ring;const gl=glow3(col,1.7,.7);gl.position.y=.5;g.add(gl)}
   R3.scene.add(g);R3.loot.set(l,g);if(l.k==='item'&&l.it.r>=1)lightFlash(W3(l.x),1,W3(l.y),l.it.r===2?0xffa82a:0x5ac8ff,9)}
  seen.add(l);g.position.set(W3(l.x),0,W3(l.y));const m=g.userData.m;
  m.position.y=(l.z||0)/TS+.15+(l.k==='coin'?0:Math.sin(now*3+l.x)*.08)+(l.k==='item'?.25:0);m.scale.x=l.k==='coin'?Math.cos(now*5+l.x):1;
  if(g.userData.beam)g.userData.beam.material.opacity=(.5+.2*Math.sin(now*3))*(l.k==='frag'?1.5:1);if(g.userData.ring){const k=(now*.8+l.x)%1;g.userData.ring.scale.setScalar(.6+k*1.2);g.userData.ring.material.opacity=1-k}
  if(l.k==='item'&&Math.random()<.15)part(g.position.x+rnd(-.3,.3),rnd(.2,1.5),g.position.z+rnd(-.2,.2),{vy:1,g:0,c:[0xffffff,0x9fe0ff,0xffd060][l.it.r],life:.8,s:.05,glow:1})}
 for(const [l,g] of R3.loot)if(!seen.has(l)){if(l.got){const c=l.k==='coin'?[0xffd24a,0xfff0a0]:[0xffffff,0xc8f0ff];burst(g.position.x,.4,g.position.z,c,l.k==='coin'?5:10,1.6,{glow:1,s:.6,life:.6})}disposeObj(g);R3.loot.delete(l)}
 if(R3.flashL&&R3.flashL.userData.t>0){R3.flashL.userData.t-=dt;R3.flashL.intensity*=.88;if(R3.flashL.userData.t<=0)R3.flashL.intensity=0}}

/* ---------- projéteis ---------- */
function syncProj(now,dt){const seen=new Set();const mk=(key,fn)=>{let g=R3.pr.get(key);if(!g){g=fn();R3.scene.add(g);R3.pr.set(key,g)}seen.add(key);return g};
 for(const o of A.PR){const g=mk(o,()=>{const g=new THREE.Group();let m;if(o.k==='arrow')m=card('x_arrowp',{s:.08,flat:1,shadow:false});else if(o.k==='kunai')m=card('x_kunai',{s:.08,flat:1,shadow:false});else if(o.k==='shuri'||o.k==='fuma')m=card('x_shuriken',{s:o.k==='fuma'?.12:.07,flat:1,shadow:false});else if(o.k==='coin'){m=card('i_coins',{s:.12});cardMat(m,'g');g.add(glow3(0xffd24a,2,.6))}else m=new THREE.Mesh(new THREE.BoxGeometry(.2,.2,.2),new THREE.MeshBasicMaterial());if(m.geometry&&o.k!=='coin'){m.geometry.center()}g.add(m);g.userData.m=m;return g});
  g.position.set(W3(o.x),.65,W3(o.y));const a=Math.atan2(o.vy,o.vx);
  if(o.k==='arrow'||o.k==='kunai'){g.rotation.y=-a}else if(o.k==='coin'){const k=o.t/o.life;g.position.y=.3+(1-k)*8}else g.rotation.y=now*20;
  if(Math.random()<.5)part(g.position.x,g.position.y,g.position.z,{c:o.k==='coin'?0xffe08a:0xffffff,life:.25,s:.04,g:0,glow:1})}
 if(A.orbit)A.orbit.forEach(o=>{if(o.x==null)return;const g=mk(o,()=>{const g=new THREE.Group();const s=animCard('x_fireball',{add:1});if(s){s.geometry.center();g.add(s);g.userData.s=s}g.add(glow3(0xff8a3a,1.6,.7));return g});g.position.set(W3(o.x),.7,W3(o.y));if(g.userData.s)setCard(g.userData.s,Math.floor(now*12)%nFr('x_fireball'),0);if(Math.random()<.5)part(g.position.x,g.position.y,g.position.z,{c:0xff8a3a,life:.3,s:.06,g:0,glow:1})});
 for(const p of A.EP||[]){const g=mk(p,()=>{const g=new THREE.Group();const col=p.k==='ice'||p.k==='water'?0x6ab8ff:p.k==='kunai'?0xffffff:0xff6a2a;if(p.k==='kunai'){const c=card('x_kunai',{s:.08,flat:1,shadow:false});c.geometry.center();g.add(c)}else{const c=new THREE.Mesh(new THREE.BoxGeometry(.26,.26,.26),new THREE.MeshBasicMaterial({color:col}));c.userData={own:1,ownMat:1};g.add(c);g.userData.m=c}g.add(glow3(col,1.4,.85));return g});
  g.position.set(W3(p.x),.6,W3(p.y));g.rotation.y=-Math.atan2(p.vy,p.vx);if(g.userData.m){g.userData.m.rotation.x=now*8;g.userData.m.rotation.z=now*6}if(Math.random()<.6)part(g.position.x,g.position.y,g.position.z,{c:p.k==='ice'||p.k==='water'?0x9fd8ff:0xff9a4a,life:.3,s:.07,g:0,glow:1})}
 for(const [k,g] of R3.pr)if(!seen.has(k)){disposeObj(g);R3.pr.delete(k)}}

/* ---------- efeitos ---------- */
function syncFX(now,dt){const seen=new Set();const P=A.P;
 for(const f of A.FX){if(f.t<0)continue;let g=R3.fx.get(f);const k=f.t/f.life;
  if(!g){g=fxMesh(f);if(!g)continue;R3.scene.add(g);R3.fx.set(f,g)}seen.add(f);
  switch(f.k){
   case 'slash':{const ox=f.ox!=null?f.ox:P.x,oy=f.oy!=null?f.oy:P.y;g.position.set(W3(ox),.5,W3(oy));g.children[0].material.opacity=(1-k)*.9;g.scale.setScalar(.85+k*.3);break}
   case 'anim':{if(g.userData.n)setCard(g,Math.min(g.userData.n-1,Math.floor(k*g.userData.n)),0);break}
   case 'ring':case 'shock':{const s=f.r/TS*(.3+.8*k);g.scale.set(s,s,s);g.children.forEach(c=>c.material.opacity=1-k);break}
   case 'warn':{g.children[0].material.opacity=.22+.35*Math.abs(Math.sin(f.t*14));break}
   case 'rays':{g.rotation.y=now*1.5;g.children.forEach(c=>{if(c.material)c.material.opacity=(1-k)*.7});break}
   case 'boom':{const s=1+k*3;g.scale.set(s,s,1);g.material.opacity=(1-k)*.9;break}
   case 'bolt':{g.visible=Math.floor(f.t*30)%2===0||k<.5;break}
   case 'spark':{g.scale.setScalar(.6+k*1.2);g.material.opacity=1-k;break}}}
 for(const [f,g] of R3.fx)if(!seen.has(f)){disposeObj(g);R3.fx.delete(f)}
 const zs=A.zones||[];R3.level.zones=R3.level.zones||new Map();const zm=R3.level.zones;const zseen=new Set();
 for(const z of zs){let m=zm.get(z);if(!m){m=new THREE.Mesh(new THREE.CircleGeometry(z.r/TS,28),new THREE.MeshBasicMaterial({color:0x6fe07a,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=-Math.PI/2;m.userData={own:1,ownMat:1};R3.scene.add(m);zm.set(z,m)}zseen.add(z);m.position.set(W3(z.x),.04,W3(z.y));m.material.opacity=.25+.1*Math.sin(now*4);if(Math.random()<.4)part(m.position.x+rnd(-1,1)*z.r/TS*.7,0,m.position.z+rnd(-1,1)*z.r/TS*.7,{vy:1.4,g:0,c:0xa8ffa0,life:.7,s:.06,glow:1})}
 for(const [z,m] of zm)if(!zseen.has(z)){disposeObj(m);zm.delete(z)}}
function fxMesh(f){const pos=(g,y=0)=>{g.position.set(W3(f.x),y,W3(f.y));return g};
 switch(f.k){
  case 'slash':{const g=new THREE.Group();const arc=(f.arc||1.6)>=6?TAU:Math.min(TAU,(f.arc||1.6)+.5);const r=(f.r||24)/TS;const m=new THREE.Mesh(new THREE.RingGeometry(r*.45,r*1.05,24,1,-arc/2,arc),new THREE.MeshBasicMaterial({color:f.big?0xfff0a0:0xffffff,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.rotation.z=-f.ang;m.userData={own:1,ownMat:1};g.add(m);
   const P=A.P;for(let i=0;i<(f.big?10:5);i++){const a=f.ang+rnd(-arc/2,arc/2);part(W3(P.x)+Math.cos(a)*r*.8,.55,W3(P.y)+Math.sin(a)*r*.8,{vx:Math.cos(a)*2,vz:Math.sin(a)*2,vy:rnd(0,1.5),g:4,c:f.big?0xffe08a:0xffffff,life:.25,s:.05,glow:1})}return g}
  case 'anim':{if(f.a==='x_smoke'||f.a==='x_smokeC'){const n=Math.round(6*(f.s||1));for(let i=0;i<n;i++)part(W3(f.x)+rnd(-.35,.35)*(f.s||1),rnd(.1,.6),W3(f.y)+rnd(-.3,.3)*(f.s||1),{vx:rnd(-.8,.8),vz:rnd(-.8,.8),vy:rnd(.5,1.4),g:-.4,c:pick([0xeeeeee,0xd8d8e0,0xc8c8d0]),life:rnd(.35,.6),s:rnd(.16,.26)*(f.s||1),grow:1.5});return null}
   if(/explosion/.test(f.a)){burst(W3(f.x),.4,W3(f.y),[0xffd060,0xff8a2a,0xffffff],10*(f.s||1),3.5,{glow:1,s:1.2});for(let i=0;i<5;i++)part(W3(f.x)+rnd(-.4,.4),rnd(.2,.8),W3(f.y)+rnd(-.3,.3),{vy:rnd(.5,1.4),g:-.5,c:0x555058,life:.7,s:rnd(.22,.34),grow:1.5});lightFlash(W3(f.x),1,W3(f.y),0xff8a3a,9)}
   if(!IMG[f.a])return null;const ground=/rockspike|plant/.test(f.a);const s=animCard(f.a,{s:PXS*(f.s||1)*(/explosion/.test(f.a)?.55:.7),add:!ground});if(!s)return null;s.userData.n=nFr(f.a);s.rotation.x=LEAN;return pos(s,0)}
  case 'ring':case 'shock':{const g=new THREE.Group();const c1=f.k==='ring'?0xfff0b0:0xffd0a0,c2=f.k==='ring'?0x9fe0ff:0xff6a3a;for(const [r,c] of [[1,c1],[.82,c2]]){const m=new THREE.Mesh(new THREE.RingGeometry(r*.86,r,f.k==='ring'?6:32),new THREE.MeshBasicMaterial({color:c,transparent:true,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.userData={own:1,ownMat:1};g.add(m)}return pos(g,.06)}
  case 'warn':{const g=new THREE.Group();const m=new THREE.Mesh(new THREE.CircleGeometry(f.r/TS,28),new THREE.MeshBasicMaterial({color:0xff2a2a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=-Math.PI/2;m.userData={own:1,ownMat:1};g.add(m);const rim=new THREE.Mesh(new THREE.RingGeometry(f.r/TS*.92,f.r/TS,28),new THREE.MeshBasicMaterial({color:0xff6a4a,transparent:true,opacity:.8,depthWrite:false}));rim.rotation.x=-Math.PI/2;rim.userData={own:1,ownMat:1};g.add(rim);return pos(g,.03)}
  case 'rays':{const g=new THREE.Group();for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.22,4),new THREE.MeshBasicMaterial({map:R3.beam,color:0xfff2b0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.position.y=2;m.rotation.y=i/8*Math.PI;m.rotation.z=(i%2?.35:-.35);m.userData={own:1,ownMat:1};g.add(m)}g.add(glow3(0xffe08a,3.6,.8));return pos(g,0)}
  case 'boom':{const s=glow3(f.gl==='red'?0xff5a2a:f.gl==='blue'?0x6ab8ff:0xffd080,2,.9);return pos(s,.6)}
  case 'bolt':{const g=new THREE.Group();const mat=new THREE.MeshBasicMaterial({color:0xfff2a0});const pts=[];if(f.from){const x0=W3(f.from[0]),z0=W3(f.from[1]),x1=W3(f.x),z1=W3(f.y);for(let i=0;i<=5;i++)pts.push([x0+(x1-x0)*i/5+rnd(-.2,.2),.7+rnd(-.2,.2),z0+(z1-z0)*i/5+rnd(-.2,.2)])}else{for(let i=0;i<=6;i++)pts.push([W3(f.x)+rnd(-.35,.35),(6-i)*1.4,W3(f.y)+rnd(-.2,.2)]);burst(W3(f.x),.2,W3(f.y),[0xfff2a0,0xffffff],10,3,{glow:1,s:.6})}
   for(let i=0;i<pts.length-1;i++){const a=new THREE.Vector3(...pts[i]),b=new THREE.Vector3(...pts[i+1]);const l=a.distanceTo(b);const m=new THREE.Mesh(new THREE.BoxGeometry(.09,.09,l),mat);m.position.copy(a).add(b).multiplyScalar(.5);m.lookAt(b);m.userData={own:1};g.add(m)}if(g.children[0])g.children[0].userData.ownMat=1;{const gl=glow3(0xfff2a0,2.4,.8);gl.position.set(...pts[pts.length-1]);g.add(gl)}return g}
  case 'spark':{const s=glow3(0xffffff,.9,1);burst(W3(f.x),.6,W3(f.y),[0xffffff,0xffe08a],4,2.2,{glow:1,s:.5,life:.5});return pos(s,.7)}}
 return null}
function syncPRT(){for(const p of A.PRT){if(p.r3)continue;p.r3=1;const c=p.c&&p.c[0]==='#'?parseInt(p.c.slice(1,7),16):0xeeeeee;part(W3(p.x),.2+Math.max(0,-p.vy)/60,W3(p.y),{vx:p.vx/TS,vy:-p.vy/TS*.8,g:1.5,c,life:p.t,s:.05,glow:p.c&&p.c[0]==='#'})}}

/* ---------- camada 2D: números, barras, joystick ---------- */
function drawOverlay(now){const o=R3.octx,P=A.P;o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,VW,VH);
 for(const e of A.E){if(e.dead||e.boss||e.hp>=e.max)continue;const g=R3.ents.get(e);if(!g)continue;const [x,y,ok]=proj(g.position.x,1.9*(e.r>7?1.3:1),g.position.z);if(!ok||x<0||x>VW||y<0||y>VH)continue;const w=e.elite?18:14;o.fillStyle='#000';o.fillRect(Math.round(x-w/2-1),Math.round(y),w+2,3);o.fillStyle=e.elite?'#d8a0ff':'#e0504a';o.fillRect(Math.round(x-w/2),Math.round(y)+1,Math.round(w*e.hp/e.max),1)}
 if(SAVE.opt.nums){o.textAlign='center';for(const n of A.NUM){const [x,y,ok]=proj(W3(n.x),1.7+n.t*2.2,W3(n.y)+.5);if(!ok)continue;const col=n.c==='y'?'#ffd23a':n.c==='r'?'#ff5a4a':n.c==='b'?'#8fd8ff':'#ffffff';const sc=n.c==='y'?1.6:1;o.font=Math.round(9*sc)+'px NP';o.globalAlpha=Math.min(1,(.6-n.t)*4);o.fillStyle='#000';for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1]])o.fillText(n.v,Math.round(x)+dx,Math.round(y)+dy);o.fillStyle=col;o.fillText(n.v,Math.round(x),Math.round(y))}o.globalAlpha=1}
 if(!R3.post||Q3.q===0){if(P.hp/P.max<.3&&VIG){o.globalAlpha=.6+.4*Math.sin(now*6);o.drawImage(VIG,0,0);o.globalAlpha=1}if(A.flash>0){o.globalAlpha=Math.min(.6,A.flash);o.fillStyle='#fff';o.fillRect(0,0,VW,VH);o.globalAlpha=1}}
 if(A.amb){o.globalAlpha=.12+.06*Math.sin(now*4);o.fillStyle='#ff2a2a';o.fillRect(0,0,VW,3);o.fillRect(0,VH-3,VW,3);o.fillRect(0,0,3,VH);o.fillRect(VW-3,0,3,VH);o.globalAlpha=1}
 if(joy&&mode==='play'){const r=cv.getBoundingClientRect(),k=VW/r.width;const ox=(joy.ox-r.left)*k,oy=(joy.oy-r.top)*k,jx=(joy.x-r.left)*k,jy=(joy.y-r.top)*k;o.globalAlpha=.35;o.strokeStyle='#fff';o.lineWidth=1;o.beginPath();o.arc(ox,oy,16,0,TAU);o.stroke();const vx=jx-ox,vy=jy-oy,l=Math.hypot(vx,vy),m=Math.min(l,16);o.fillStyle='#fff';o.globalAlpha=.5;o.fillRect(Math.round(ox+(l?vx/l*m:0))-3,Math.round(oy+(l?vy/l*m:0))-3,6,6);o.globalAlpha=1}}

