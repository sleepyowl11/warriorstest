/* Warriors 3D view: reads game state, never changes it. Falls back to the 2D renderer if WebGL fails. */
var V3={ok:false,k:1,P1:{x:0,y:0}};
(function(){
if(!window.THREE)return;
const T=THREE,mats={},geo={},pool={},act=new Map(),inst={},heroU={},shotP=[],eshotP=[],chestP=[],dropP=[],bladeP=[],compP=[],telP=[],cc=new Map(),A=new T.Vector3();
let R,gl=document.getElementById('gl'),ww=2800,wh=2800,cx=1400,cz=1400,lastT=0,fr=0,iw=1,ih=1,ZZ=1,envKey=-9,gtex=null,gcv={},pB=0,hm=0,shadows=0,npcM=null,goalM=null;
try{R=new T.WebGLRenderer({canvas:gl,antialias:false,powerPreference:'high-performance'});if(!R.getContext())return}catch(e){return}
const sc=new T.Scene(),cam=new T.PerspectiveCamera(50,1,10,4200),hemi=new T.HemisphereLight(0xcfe6ff,0x4a5a2a,.95),sun=new T.DirectionalLight(0xfff1c8,1.05),gmat=new T.MeshLambertMaterial({color:0xffffff});
sc.add(hemi,sun,sun.target);const sh=sun.shadow.camera;sh.left=sh.bottom=-560;sh.right=sh.top=560;sh.near=100;sh.far=1700;sun.shadow.mapSize.set(1024,1024);
const ENV=[{sky:'#a9cdeb',tint:'rgba(0,0,0,0)',sun:'#fff1c8',hi:1,fog:.0005,mix:0,tc:'#4c8a3a'},{sky:'#a9cdeb',tint:'rgba(0,0,0,0)',sun:'#fff1c8',hi:1,fog:.0005,mix:0,tc:'#4c8a3a'},
{sky:'#d4e6f4',tint:'rgba(238,246,255,.78)',sun:'#e8f2ff',hi:1.05,fog:.0006,mix:.55,tc:'#e8f2ff'},{sky:'#e8cf9e',tint:'rgba(222,184,112,.72)',sun:'#ffe2a8',hi:1.1,fog:.0006,mix:.4,tc:'#c9a35a'},
{sky:'#1e1a3c',tint:'rgba(30,30,70,.55)',sun:'#8a8ad8',hi:.6,fog:.0011,mix:.45,tc:'#2a2a50'},{sky:'#3a1818',tint:'rgba(70,64,74,.7)',sun:'#ffb090',hi:.75,fog:.0009,mix:.5,tc:'#4a4048'}];
const BL=new T.InstancedMesh(new T.CircleGeometry(1,14).rotateX(-1.5708),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.3,depthWrite:false}),200);BL.frustumCulled=false;sc.add(BL);let nb=0;const bm=new T.Matrix4(),blob=(x,z,r)=>{if(nb<200){bm.makeScale(r,1,r);bm.setPosition(x,.3,z);BL.setMatrixAt(nb++,bm)}},VCM=new T.MeshLambertMaterial({vertexColors:true});
const mat=(c,m,d)=>{const k=c+(m?'m':'')+(d?'d':'');return mats[k]||(mats[k]=m?new T.MeshPhongMaterial({color:c,shininess:70,specular:0x777777,flatShading:true}):new T.MeshLambertMaterial({color:c,side:d?T.DoubleSide:T.FrontSide}))};
const G=(k,f)=>geo[k]||(geo[k]=f()),CY=(a,b,h,s)=>G('c'+a+b+h+s,()=>new T.CylinderGeometry(a,b,h,s||8)),BX=(x,y,z)=>G('b'+x+y+z,()=>new T.BoxGeometry(x,y,z)),SP=(r,s)=>G('s'+r+s,()=>new T.SphereGeometry(r,s||10,s?s-2:8)),CN=(r,h,s)=>G('n'+r+h+s,()=>new T.ConeGeometry(r,h,s||8));
const bas=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:o<1,opacity:o||1,depthWrite:o>=1||!o,side:T.DoubleSide});
function fin(p,cast){const L=p.userData.L;if(!L||!L.length)return;let n=0;const gs=L.map(it=>{it.o.updateMatrix();const g=it.geom.index?it.geom.toNonIndexed():it.geom.clone();g.applyMatrix4(it.o.matrix);n+=g.attributes.position.count;return g}),pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let k=0;
L.forEach((it,i)=>{const g=gs[i],c=col3(it.c),cnt=g.attributes.position.count;pos.set(g.attributes.position.array,k*3);nor.set(g.attributes.normal.array,k*3);for(let j=0;j<cnt;j++){col[(k+j)*3]=c.r;col[(k+j)*3+1]=c.g;col[(k+j)*3+2]=c.b}k+=cnt;g.dispose()});
const bg=new T.BufferGeometry();bg.setAttribute('position',new T.BufferAttribute(pos,3));bg.setAttribute('normal',new T.BufferAttribute(nor,3));bg.setAttribute('color',new T.BufferAttribute(col,3));const m=new T.Mesh(bg,VCM);m.castShadow=!!cast;p.add(m);p.userData.L=null}
function hum(o){const g=new T.Group(),P={},bk=o.bulk||1,skin=o.skin||'#e8b894';
const add=(p,geom,c,x,y,z)=>{const me=new T.Object3D();me.position.set(x,y,z);p.userData.L.push({geom,c,o:me});return me},pv=(p,x,y,z)=>{const q=new T.Group();q.position.set(x,y,z);q.userData.L=[];p.add(q);return q};
P.lL=pv(g,-4*bk,12,0);P.lR=pv(g,4*bk,12,0);
for(const l of[P.lL,P.lR]){add(l,CY(3*bk,2.6*bk,12,6),o.leg||'#4a3a2a',0,-6,0);add(l,BX(5*bk,3,8*bk),'#2a2018',0,-11,1.5)}
P.tor=pv(g,0,12,0);add(P.tor,CY(6*bk,7*bk,14,8),o.body,0,7,0,o.metal);add(P.tor,BX(13*bk,2.6,9*bk),o.belt||'#6a4a22',0,1,0);
if(o.cape){const c=new T.Mesh(G('cape',()=>new T.PlaneGeometry(12,20)),mat(o.cape,0,1));c.position.set(0,6,-6.5);c.rotation.x=.12;P.tor.add(c)}
P.hd=pv(P.tor,0,16,0);add(P.hd,SP(6.2),skin,0,5,0);add(P.hd,SP(.9,6),o.eye||'#111',-2.2,5.5,5.6);add(P.hd,SP(.9,6),o.eye||'#111',2.2,5.5,5.6);
const hg=o.head;
if(hg=='plume'){add(P.hd,G('hm',()=>new T.SphereGeometry(6.9,10,8,0,6.283,0,1.9)),'#aab4c6',0,5.2,0,1);add(P.hd,BX(7,1.4,1),'#1a1a22',0,5,6.4);add(P.hd,SP(2.4,6),'#d83a3a',0,12.5,-1).scale.set(.7,1.7,1.9)}
else if(hg=='hood'){const hc=o.hood||'#2f6a3a';add(P.hd,CN(7,11,8),hc,0,11,-.5);add(P.hd,SP(6.6,8),hc,0,4.6,-1.2).scale.set(1,1,.9)}
else if(hg=='hat'){add(P.hd,CY(10,10,.8,12),'#4a2a80',0,8.6,0);add(P.hd,CN(6.2,16,10),'#5a35a0',0,17,0).rotation.z=.15}
else if(hg=='horns'){add(P.hd,G('hm2',()=>new T.SphereGeometry(6.6,10,8,0,6.283,0,1.6)),o.helm||'#6a6f7a',0,5.4,0,1);for(const k of[-1,1])add(P.hd,CN(1.8,8,6),'#efe8cf',k*6,10,0).rotation.z=-k*.7}
else if(hg=='crown'){add(P.hd,CY(5.4,5.8,3,8),'#e6b83a',0,10.5,0,1);for(let i=0;i<6;i++)add(P.hd,CN(1,3,4),'#e6b83a',Math.cos(i*1.047)*4.6,13.2,Math.sin(i*1.047)*4.6,1);for(const k of[-1,1])add(P.hd,CN(2,11,6),'#efe8cf',k*6.5,9,0).rotation.z=-k*.8}
P.aL=pv(P.tor,-8.5*bk,13,0);P.aR=pv(P.tor,8.5*bk,13,0);
for(const a of[P.aL,P.aR]){add(a,CY(2.4*bk,2.1*bk,11,6),o.sleeve||o.body,0,-5,0,o.metal);add(a,SP(2.5*bk,6),skin,0,-11,0)}
if(o.metal)for(const k of[-1,1])add(P.tor,SP(4.6,8),'#c9d2e0',k*8.5*bk,13.5,0,1);
const w=o.wpn,hd=P.aR;
if(w=='sword'){add(hd,BX(1.4,18,.8),'#e8edf5',0,-21,0,1);add(hd,BX(7,1.4,1.6),'#d9b04a',0,-12,0,1)}
else if(w=='club'){add(hd,CY(1.4,2.6,16,6),'#6a4a22',0,-17,0);add(hd,SP(3.6,6),'#5a3a1a',0,-26,0)}
else if(w=='axe'){add(hd,CY(1.2,1.2,20,6),'#5a3a1a',0,-18,0);add(hd,BX(9,6,1.4),'#9aa0aa',0,-27,0,1)}
else if(w=='dagger')add(hd,BX(1.2,9,.7),'#d8dde6',0,-16,0,1);
else if(w=='hammer'){add(hd,CY(1.2,1.2,20,6),'#5a3a1a',0,-18,0);add(hd,BX(11,7,7),'#6a6f7a',0,-29,0,1)}
else if(w=='sling')add(hd,SP(2.2,6),'#8a6a3a',0,-14,2);
else if(w=='staff'){add(hd,CY(.9,1.1,34,6),'#6a4a2a',0,-5,0);const ob=new T.Mesh(SP(3.6,8),bas(0x8fd8ff));ob.position.set(0,14,0);hd.add(ob);P.orb=ob}
else if(w=='bow'){const b=add(P.aL,G('bow',()=>new T.TorusGeometry(11,.9,5,14,3.2)),'#7a5a2a',0,-10,.3);b.rotation.set(0,-1.5708,-1.6);add(P.aL,BX(.3,22,.3),'#eeeeee',0,-10,0)}
if(o.off=='dagger2')add(P.aL,BX(1.2,9,.7),'#d8dde6',0,-16,0);
if(o.off=='shield'){add(P.aL,CY(8.5,8.5,1.6,10),'#3a5f9a',0,-8,4.5).rotation.x=1.5708;add(P.aL,SP(2.6,6),'#d9b04a',0,-8,5.6,1);P.sh=1}
if(o.off=='quiver'){add(P.tor,CY(2.6,2.6,14,6),'#5a3a1a',-3,9,-7.5).rotation.x=.3;for(let i=0;i<3;i++)add(P.tor,CN(.8,3,4),'#eeeeee',-3+(i-1)*1.2,17,-8.6)}

const fl=new T.Mesh(SP(15,8),bas(0xffffff,.5));fl.position.y=20;fl.visible=false;g.add(fl);P.fl=fl;
const te=new T.Mesh(G('tele',()=>new T.RingGeometry(15,18,24)),bas(0xff3a3a,.8));te.rotation.x=-1.5708;te.position.y=.6;te.visible=false;g.add(te);P.te=te;
for(const p of[P.lL,P.lR,P.tor,P.hd,P.aL,P.aR])fin(p,o.cast);g.userData.P=P;sc.add(g);return g}
const SPEC={h0:{body:'#8da2c0',metal:1,head:'plume',wpn:'sword',off:'shield',cape:'#a02828',bulk:1.15},h1:{body:'#4a7a45',sleeve:'#7a5a30',head:'hood',wpn:'bow',off:'quiver',cape:'#2f5a35'},h3:{body:'#7a5a2a',leg:'#3a2a1a',head:'hood',hood:'#2a2a2a',wpn:'dagger',off:'dagger2',cape:'#3a3a3a',bulk:.95},h4:{body:'#e8e0b0',metal:1,head:'plume',wpn:'sword',off:'shield',cape:'#f0e6a0',bulk:1.15},h2:{body:'#6a3aa8',leg:'#3a2a60',head:'hat',wpn:'staff',cape:'#3a2370',bulk:1.05},
goblin:{skin:'#6aa04a',body:'#d9b04a',head:'hood',hood:'#8a6a1a',wpn:'dagger',bulk:.8,eye:'#ffdf6a'},grunt:{skin:'#7fa05a',body:'#b8423c',head:'horns',wpn:'club',eye:'#ffdf6a'},runner:{skin:'#c9a07a',body:'#e08a30',head:'hood',hood:'#8a4a1a',wpn:'dagger',bulk:.8,eye:'#ffdf6a'},
brute:{skin:'#9a7a9a',body:'#7a3f9a',metal:1,head:'horns',helm:'#4a4f5a',wpn:'hammer',bulk:1.5,eye:'#ff6a4a'},slinger:{skin:'#c9b07a',body:'#c9a23c',head:'hood',hood:'#7a6a2a',wpn:'sling',bulk:.9,eye:'#ffdf6a'}};
const BSPEC=[{skin:'#c9a07a',body:'#8a3a2a',head:'horns',helm:'#5a3a22',wpn:'axe',bulk:1.5,cape:'#5a1a1a',eye:'#ff6a3a'},{skin:'#b8d8f0',body:'#6a8ab0',metal:1,head:'horns',helm:'#dfeeff',wpn:'hammer',bulk:1.8,eye:'#9fe8ff',cape:'#3a5a8a'},{skin:'#c9a870',body:'#a98a5a',metal:1,head:'horns',helm:'#8a7040',wpn:'hammer',bulk:2,eye:'#ff9a3a'},0,{skin:'#8a6a7a',body:'#2a2030',metal:1,head:'crown',wpn:'sword',bulk:1.7,cape:'#401020',eye:'#ff2a2a'}];
function ext(g,P){const fl=new T.Mesh(SP(15,8),bas(0xffffff,.5));fl.position.y=20;fl.visible=false;g.add(fl);P.fl=fl;const te=new T.Mesh(G('tele',()=>new T.RingGeometry(15,18,24)),bas(0xff3a3a,.8));te.rotation.x=-1.5708;te.position.y=.6;te.visible=false;g.add(te);P.te=te}
function dragon(){const g=new T.Group(),P={},add=(p,geom,c,x,y,z,m)=>{const me=new T.Mesh(geom,mat(c,m));me.position.set(x,y,z);me.castShadow=true;p.add(me);return me},eye=x=>{const e=new T.Mesh(SP(1.1,6),bas(0xff4a2a));e.position.set(x,34,25);g.add(e)};
add(g,SP(10),'#3a2a55',0,20,0,1).scale.set(1.2,.9,2.3);add(g,CY(3,5,14,6),'#3a2a55',0,26,16,1).rotation.x=.9;add(g,CN(5,12,6),'#4a3a6a',0,32,24,1).rotation.x=1.5708;eye(-2.4);eye(2.4);
add(g,CN(5,26,6),'#3a2a55',0,18,-26,1).rotation.x=-1.5708;for(const k of[-1,1])add(g,CN(1.2,8,5),'#d8d0c0',k*3,38,22).rotation.z=-k*.4;
P.wings=[];for(const k of[-1,1]){const w=new T.Group();w.position.set(k*8,26,0);const m=new T.Mesh(G('wing',()=>new T.PlaneGeometry(30,22)),mat('#5a3a8a',0,1));m.position.set(k*15,0,-2);m.rotation.x=-1.5708;w.add(m);g.add(w);P.wings.push(w)}
P.dragon=1;P.lL=new T.Group();P.lR=new T.Group();P.aL=new T.Group();P.aR=new T.Group();P.tor=new T.Group();ext(g,P);g.userData.P=P;sc.add(g);return g}
function getU(key,col,fin){const L=pool[key]||(pool[key]=[]);let u=L.pop();if(!u){u=key=='B3'?dragon():hum(key[0]=='B'?Object.assign({cast:1},BSPEC[+key.slice(1)]):key[0]=='E'?Object.assign({},SPEC[key.slice(1)],{body:'#d9b04a',metal:1,helm:'#e6b83a',head:'horns'}):SPEC[key]||SPEC.grunt)}u.userData.key=key;u.visible=true;return u}
function relU(u){u.visible=false;pool[u.userData.key].push(u)}
function anim(u,mv,t,sw){const P=u.userData.P,s=Math.sin(t*10)*.8*mv;P.lL.rotation.x=s;P.lR.rotation.x=-s;P.aL.rotation.x=-s*.7-(P.sh?.35:.1);P.aR.rotation.x=sw>0?-2.4+(1-sw/.25)*3.2:s*.7-.4;P.tor.position.y=12+Math.abs(Math.sin(t*10))*1.2*mv;P.tor.rotation.z=Math.sin(t*5)*.05*mv}
function face(u,a,dt){let d=a-u.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));u.rotation.y+=d*Math.min(1,dt*14)}
function mkShot(){const g=new T.Group(),a=new T.Mesh(G('cap',()=>new T.CapsuleGeometry(1.6,9,2,6)),bas(0xe0c080)),o=new T.Mesh(SP(4,8),bas(0xff8a2a)),w=new T.Mesh(G('wv',()=>new T.TorusGeometry(8,1.8,4,10,2.6)),bas(0xcfe8ff));a.rotation.x=1.5708;w.rotation.set(1.5708,0,.27);g.add(a,o,w);g.userData={a,o,w};sc.add(g);return g}
function mkChest(){const g=new T.Group(),m=(geom,c,y)=>{const me=new T.Mesh(geom,mat(c,c=='#d9b04a'));me.position.y=y;g.add(me);return me};m(BX(26,14,18),'#8a5a1c',7);m(BX(27,6,19),'#b8782a',16);m(BX(4,15,19.5),'#d9b04a',8);const b=new T.Mesh(CY(5,5,160,8),bas(0xffd24a,.22));b.position.y=80;g.add(b);g.userData.b=b;sc.add(g);return g}
function mk(geom,c,o){const m=new T.Mesh(geom,bas(c,o));sc.add(m);return m}
const ring=(r0,r1,c,o,y)=>{const m=new T.Mesh(new T.RingGeometry(r0,r1,48),bas(c,o));m.rotation.x=-1.5708;m.position.y=y;m.visible=false;sc.add(m);return m},aura=ring(104,110,0xffb23a,.5,1),rng=ring(.985,1,0xffffff,.2,.8),shl=new T.Mesh(new T.SphereGeometry(1,16,12),bas(0x78c8ff,.25));shl.visible=false;sc.add(shl);
const NP=170,pg=new T.BufferGeometry(),pp=new Float32Array(NP*3),pc=new Float32Array(NP*3);pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('color',new T.BufferAttribute(pc,3));
const PTS=new T.Points(pg,new T.PointsMaterial({size:6,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));PTS.frustumCulled=false;sc.add(PTS);
const col3=c=>{let v=cc.get(c);if(!v){v=new T.Color(c);cc.set(c,v)}return v};
function paint(m,e){const tc=new T.Color(e.tc),c=new T.Color(),pal=m.userData.pal;for(let i=0;i<m.count;i++){c.set(pal[(i*7)%pal.length]).lerp(tc,e.mix*m.userData.w);m.setColorAt(i,c)}if(m.instanceColor)m.instanceColor.needsUpdate=true}
function env(ek){envKey=ek;const e=ENV[ek+1],c=new T.Color(e.sky);sc.background=c;sc.fog=new T.FogExp2(c,e.fog);sun.color.set(e.sun);sun.intensity=1.05*e.hi;hemi.intensity=.95*e.hi;
let c2=gcv[ek];if(!c2&&window.TILE){c2=document.createElement('canvas');c2.width=TILE.width;c2.height=TILE.height;const g=c2.getContext('2d');g.drawImage(TILE,0,0);g.fillStyle=e.tint;g.fillRect(0,0,c2.width,c2.height);gcv[ek]=c2}
if(c2){if(!gtex){gtex=new T.CanvasTexture(c2);gtex.wrapS=gtex.wrapT=T.RepeatWrapping;gtex.repeat.set((ww+1600)/256,(wh+1600)/256);gtex.anisotropy=4;gmat.map=gtex}else gtex.image=c2;gtex.needsUpdate=true;gmat.needsUpdate=true}
for(const k in inst)paint(inst[k],e)}
V3.setDeco=function(deco,w,h){ww=w;wh=h;const gr=new T.Mesh(new T.PlaneGeometry(w+1600,h+1600),gmat);gr.rotation.x=-1.5708;gr.position.set(w/2,0,h/2);gr.receiveShadow=true;sc.add(gr);
const by=k=>deco.filter(o=>o.k==k),M4=new T.Matrix4(),Qt=new T.Quaternion(),Eu=new T.Euler(),S3=new T.Vector3(),P3=new T.Vector3();
const D=(name,geom,list,pal,wt,fn)=>{const m=new T.InstancedMesh(geom,new T.MeshLambertMaterial({color:0xffffff}),Math.max(1,list.length));list.forEach((o,i)=>{Eu.set(0,(o.x*7.3)%6.28,0);S3.set(o.s,o.s,o.s);fn(o,P3,S3,Eu);o['i'+name]=i;Qt.setFromEuler(Eu);M4.compose(P3,Qt,S3);m.setMatrixAt(i,M4)});m.count=list.length;m.userData={pal,w:wt};m.frustumCulled=false;sc.add(m);inst[name]=m;paint(m,ENV[0])};
const t=by('t'),p=by('p'),tp=t.concat(p);
D('trunk',CY(3,4,20,6),tp,['#5a3a1c','#6a4626','#4a2f17'],.2,(o,P)=>P.set(o.x,10*o.s,o.y));
D('can1',new T.IcosahedronGeometry(17,1),t,['#3f8a3a','#4a9a42','#357a32','#58a84a'],.6,(o,P,S)=>{P.set(o.x,34*o.s,o.y);S.set(o.s,o.s*.85,o.s)});
D('can2',new T.IcosahedronGeometry(12,1),t,['#4a9a42','#5aaa4c','#3f8a3a'],.6,(o,P)=>P.set(o.x+9*o.s,27*o.s,o.y+4*o.s));
D('pine1',new T.ConeGeometry(17,30,7),p,['#1f5a3a','#2a6e45','#245f3c'],.6,(o,P)=>P.set(o.x,26*o.s,o.y));
D('pine2',new T.ConeGeometry(12,26,7),p,['#2a6e45','#368556'],.6,(o,P)=>P.set(o.x,46*o.s,o.y));
D('rock',new T.DodecahedronGeometry(10,0),by('r'),['#8a8f98','#9aa0aa','#767b84'],.25,(o,P,S)=>{P.set(o.x,5*o.s,o.y);S.set(1.3*o.s,.75*o.s,o.s)});
D('bush',new T.IcosahedronGeometry(9,1),by('b'),['#2f6a2c','#3d8a38','#48a043'],.5,(o,P,S)=>{P.set(o.x,6*o.s,o.y);S.set(1.2*o.s,.9*o.s,1.2*o.s)});
D('flower',new T.OctahedronGeometry(2.4),by('f'),['#f5e663','#ffffff','#f58fb4'],0,(o,P)=>P.set(o.x,2.4,o.y));
D('tuft',new T.ConeGeometry(2.2,10,4),by('g'),['#2f6a2c','#3d8a38'],.4,(o,P)=>P.set(o.x,5,o.y));
D('pillar',new T.CylinderGeometry(8,9.5,36,8),by('c'),['#9aa0aa','#8a909a','#a8aeb8'],.25,(o,P,S)=>{P.set(o.x,18,o.y);S.set(1,1,1)});
D('crate',new T.BoxGeometry(18,16,18),by('x'),['#8a5a1c','#9a6a2c','#7a4a14'],.1,(o,P,S)=>{P.set(o.x,8,o.y);S.set(1,1,1)});
D('pool',new T.CircleGeometry(30,20).rotateX(-1.5708),by('z'),['#3fae5a','#4aa86a'],.7,(o,P)=>P.set(o.x,.7,o.y));
inst.crate.userData.orig=inst.crate.instanceMatrix.array.slice();envKey=-9};
V3.hide=function(o){const m=inst.crate;if(!m)return;const q=new T.Matrix4().makeScale(0,0,0);m.setMatrixAt(o.icrate,q);m.instanceMatrix.needsUpdate=true};
V3.resetCrates=function(){const m=inst.crate;if(m&&m.userData.orig){m.instanceMatrix.array.set(m.userData.orig);m.instanceMatrix.needsUpdate=true}};
V3.resize=function(w,h,Z,Q){const QL=Q;iw=w;ih=h;ZZ=Z;R.setPixelRatio(Math.min(window.devicePixelRatio||1,[1,1.25,1.75][QL]));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();gcv={};envKey=-9;if(!shadows){shadows=1;R.shadowMap.enabled=QL==2;sun.castShadow=QL==2}};
V3.pr=function(x,y,z){A.set(x,y,z).project(cam);const o=V3.P1;o.x=(A.x*.5+.5)*iw/ZZ;o.y=(-A.y*.5+.5)*ih/ZZ;return o};
V3.off=function(){gl.style.display='none';V3.ok=false};
V3.render=function(S,play,TM,shake){nb=0;const h=S.hero,dt=Math.min(.05,TM-lastT)||.016;lastT=TM;fr++;
const ek=S.ci==null?-1:S.ci;if(ek!=envKey)env(ek);
const tx=play?h.x:ww/2+Math.cos(TM*.1)*220,tz=play?h.y:wh/2+Math.sin(TM*.1)*220,k=Math.min(1,dt*7);cx+=(tx-cx)*k;cz+=(tz-cz)*k;
const asp=iw/ih,dist=Math.min(900,Math.max(520,340/(asp*.9))),sx=(Math.random()-.5)*shake*14,sz=(Math.random()-.5)*shake*14;
if(play)cam.position.set(cx+sx,dist*.82,cz+dist*.57+sz);else cam.position.set(cx+Math.sin(TM*.1)*260,300,cz+Math.cos(TM*.1)*260);
cam.lookAt(cx,0,play?cz-30:cz);sun.position.set(cx-260,560,cz+160);sun.target.position.set(cx,0,cz);
V3.pr(h.x+100,0,h.y);const x1=V3.P1.x;V3.pr(h.x,0,h.y);V3.k=Math.abs(x1-V3.P1.x)/100;
for(const c in heroU)heroU[c].visible=false;
if(play){const hu=heroU[h.cls]||(heroU[h.cls]=hum(Object.assign({cast:1},SPEC['h'+h.cls])));hu.visible=true;hu.position.set(h.x,0,h.y);blob(h.x,h.y,h.r*1.1);hu.scale.setScalar(h.r/10);
const mvn=Math.abs(h.bob-pB)>.001?1:0;pB=h.bob;hm+=(mvn-hm)*Math.min(1,dt*10);face(hu,Math.atan2(h.dx,h.dy),dt);anim(hu,hm,TM,h.sw);hu.rotation.x=h.dashT>0?.45:0;
const P=hu.userData.P;P.fl.visible=h.hit>0;if(P.orb)P.orb.scale.setScalar(1+Math.sin(TM*6)*.12)}
for(const e of S.en){const key=e.boss?'B'+e.bid:e.el?'E'+e.k:e.k;let u=act.get(e);if(u&&u.userData.key!=key){relU(u);u=null}if(!u){u=getU(key,e.col,e.fin);act.set(e,u)}u.userData.fr=fr;blob(e.x,e.y,e.r*1.15);
u.position.set(e.x,u.userData.P.dragon?24+Math.sin(TM*2)*3:0,e.y);u.scale.setScalar(e.r/10*(e.fl>0?1.1:1));face(u,Math.atan2(h.x-e.x,h.y-e.y),dt);anim(u,e.k=='slinger'&&e.tl>=0?1:1,e.f,0);const P=u.userData.P,tn=e.fl>0?0xffffff:e.bn>0?0xff7a1a:e.fz>0?0x7ad0ff:e.pz>0?0x6adf4a:0;P.fl.visible=tn>0;if(tn){P.fl.material.color.setHex(tn);P.fl.material.opacity=e.fl>0?.5:.3}P.te.visible=e.tl>0;if(P.wings){const fw=Math.sin(TM*6)*.5;P.wings[0].rotation.z=fw;P.wings[1].rotation.z=-fw}
if(e.tl>0)P.aR.rotation.x=-2.8;u.rotation.x=e.ch>0?.35:0}
for(const[e,u]of act)if(u.userData.fr!=fr){relU(u);act.delete(e)}
const ex=(arr,n,mkf)=>{while(arr.length<n)arr.push(mkf());return arr};
let n=Math.min(S.shots.length,64);ex(shotP,n,mkShot);
for(let i=0;i<shotP.length;i++){const m=shotP[i];m.visible=i<n;if(i<n){const b=S.shots[i],u=m.userData;m.position.set(b.x,14,b.y);m.rotation.y=Math.atan2(b.vx,b.vy);m.scale.setScalar(b.big?2.2:b.cr?1.3:1);u.a.visible=h.cls==1||h.cls==3;u.o.visible=h.cls==2;u.w.visible=h.cls==0||h.cls==4}}
n=Math.min(S.eps.length,48);ex(eshotP,n,()=>mk(SP(5,8),0x6a3a12));for(let i=0;i<eshotP.length;i++){const m=eshotP[i];m.visible=i<n;if(i<n){m.position.set(S.eps[i].x,12,S.eps[i].y)}}
n=Math.min(S.chests.length,4);ex(chestP,n,mkChest);for(let i=0;i<chestP.length;i++){const m=chestP[i];m.visible=i<n;if(i<n){const c=S.chests[i];m.position.set(c.x,Math.sin(TM*3)*1.5,c.y);m.rotation.y=TM;m.userData.b.material.opacity=.15+.1*Math.sin(TM*5)}}
n=Math.min(S.tel.length,14);ex(telP,n,()=>{const g=new T.Group(),a=new T.Mesh(new T.CircleGeometry(1,28),bas(0xff5a3c,.28)),b=new T.Mesh(new T.RingGeometry(.94,1,40),bas(0xff5a3c,.9)),c=new T.Mesh(new T.CircleGeometry(1,28),bas(0xff5a3c,.35));[a,b,c].forEach((m,i)=>{m.rotation.x=-1.5708;m.position.y=.9+i*.1;g.add(m)});g.userData={a,b,c};sc.add(g);return g});
for(let i=0;i<telP.length;i++){const g=telP[i];g.visible=i<n;if(i<n){const t=S.tel[i],u=g.userData,k=1-t.t/t.t0;g.position.set(t.x,0,t.y);for(const m of[u.a,u.b,u.c])m.material.color.setHex(t.hx);u.a.scale.setScalar(t.r);u.b.scale.setScalar(t.r);u.c.scale.setScalar(Math.max(.01,t.r*k))}}
if(S.npc){if(!npcM){npcM=new T.Group();const m=(geom,c,x,y,z)=>{const me=new T.Mesh(geom,mat(c));me.position.set(x,y,z);npcM.add(me);return me};m(BX(28,10,16),'#7a5a2a',0,10,0);m(BX(20,8,12),'#d8c89a',0,19,0);for(const z of[-9,9])for(const x of[-9,9])m(CY(5,5,2.5,10),'#4a3a1a',x,5,z).rotation.x=1.5708;sc.add(npcM);goalM=new T.Mesh(CY(6,6,200,8),bas(0x7fe08a,.25));sc.add(goalM)}
npcM.visible=goalM.visible=true;npcM.position.set(S.npc.x,0,S.npc.y);goalM.position.set(S.npc.gx,100,S.npc.gy)}else if(npcM)npcM.visible=goalM.visible=false;
n=Math.min(S.drops.length,24);ex(dropP,n,()=>mk(SP(5,8),0xff3a5a));for(let i=0;i<dropP.length;i++){const m=dropP[i];m.visible=i<n;if(i<n){const d=S.drops[i];m.position.set(d.x,9+Math.sin(TM*5+i)*2,d.y);m.scale.setScalar(1+Math.sin(TM*8)*.15)}}
n=play?Math.min(h.orb,6):0;ex(bladeP,n,()=>{const g=new T.Group();g.add(new T.Mesh(BX(3,16,1),mat('#e8edf5',1)),new T.Mesh(BX(5,3,1.4),mat('#d9b04a',1)));sc.add(g);return g});
for(let i=0;i<bladeP.length;i++){const m=bladeP[i];m.visible=i<n;if(i<n){const a=h.ang+i*6.283/h.orb;m.position.set(h.x+Math.cos(a)*62,14,h.y+Math.sin(a)*62);m.rotation.y=-a}}
n=play?Math.min(h.comp,3):0;ex(compP,n,()=>mk(SP(4,8),0x9fe8ff));for(let i=0;i<compP.length;i++){const m=compP[i];m.visible=i<n;if(i<n){const a=h.ang2+i*6.283/h.comp;m.position.set(h.x+Math.cos(a)*44,20+Math.sin(TM*4+i)*3,h.y+Math.sin(a)*44)}}
aura.visible=play&&h.aura>0;aura.position.x=h.x;aura.position.z=h.y;rng.visible=play;rng.position.set(h.x,.8,h.y);rng.scale.setScalar(h.range);
shl.visible=play&&h.shT>0;shl.position.set(h.x,18,h.y);shl.scale.setScalar(h.r+10);
let c=0;for(const f of S.fx)if(f.t=='p'&&c<NP){pp[c*3]=f.x;pp[c*3+1]=8+(.5-f.life)*30;pp[c*3+2]=f.y;const q=col3(f.c);pc[c*3]=q.r;pc[c*3+1]=q.g;pc[c*3+2]=q.b;c++}
pg.setDrawRange(0,c);pg.attributes.position.needsUpdate=true;pg.attributes.color.needsUpdate=true;
BL.count=nb;BL.instanceMatrix.needsUpdate=true;R.render(sc,cam)};
V3.ok=true})();
