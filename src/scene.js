// 3D-сцена: фигура, кольцо, спираль жизни, органы
import * as THREE from 'three';
import MALE from '../mesh/mesh.json';
import FEMALE from '../mesh/meshF.json';
import DOG from '../mesh/meshDog.json';
import CAT from '../mesh/meshCat.json';
import RABBIT from '../mesh/meshRabbit.json';
import FERRET from '../mesh/meshFerret.json';
import RODENT from '../mesh/meshRodent.json';
import BIRD from '../mesh/meshBird.json';
import {P,OWN} from './profiles.js';

// чья фигура: мужская, женская или своего вида; для прочих животных стоит кошка
export const ANIMAL=P.kind!=='human';
const MESH=ANIMAL?{dog:DOG,rabbit:RABBIT,ferret:FERRET,rodent:RODENT,bird:BIRD}[P.kind]||CAT:P.sex==='f'?FEMALE:MALE,BEAST_YAW=52*Math.PI/180;

const b64=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer);};
const lerp=(a,b,k)=>a+(b-a)*k, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export const DARK={bg:'#211f1a',ink:'#d9d2bb',acc:'#e2714f'}, LIGHT={bg:'#cdc7b1',ink:'#3d3930',acc:'#a33e22'};
const HMAX=1.75;                         // условный рост фигуры в конце шкалы, м
const RING_R=1.13, HELIX_R=.70, HELIX_H=1.86;

const U={uInk:{value:new THREE.Color(DARK.ink)},uAcc:{value:new THREE.Color(DARK.acc)},uBg:{value:new THREE.Color(DARK.bg)},
  uTime:{value:0},uTheme:{value:0},uScan:{value:-1},uAge:{value:new THREE.Vector3(0,0,1)},uH:{value:HMAX},
  uBuild:{value:0},uMorph:{value:0},uT:{value:1},uRing:{value:1},uHover:{value:0},uDim:{value:1},uDense:{value:1},uLod:{value:0}};

/* ---------- возраст: смесь трёх форм и рост ---------- */
export const REC_H=[]; // [возраст, метры] из карты, заполняется из main
const SCHEMA=[[5,1.09],[8,1.27],[11,1.43],[13,1.55],[15,1.68],[17.44,P.sex==='f'?1.64:HMAX]]; // условная кривая там, где замеров нет
function heightAt(a){ // записанный рост, дальше условная кривая, продолженная от последнего замера
  if(ANIMAL)return interp([[0,.62],[.25,.85],[.5,1.05],[1,1.3]],a)*SHOW;
  if(!curve){const rec=[...REC_H].sort((x,y)=>x[0]-y[0]),base=[[0,.52],[1,.76],[2,.87],[3,.95],...SCHEMA],f=rec[0],l=rec[rec.length-1],k=l?l[1]/interp(base,l[0]):1;curve=rec.length?[...base.filter(p=>p[0]<f[0]-.3).map(p=>[p[0],Math.min(f[1],p[1]*f[1]/interp(base,f[0]))]),...rec,...base.filter(p=>p[0]>l[0]+.3).map(p=>[p[0],Math.max(l[1],p[1]*k)])]:base;}
  return interp(curve,a)*SHOW;}
/* В добавленных профилях фигуру увеличиваем, чтобы младенец или котёнок не терялся в кольце. */
let SHOW=1;
let curve=null;function interp(p,a){if(a<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(a<=p[i][0])return lerp(p[i-1][1],p[i][1],(a-p[i-1][0])/(p[i][0]-p[i-1][0]||1));return p[p.length-1][1];}
function weights(a){ // младенец ~1 год, ребёнок ~11, взрослый ~22
  if(ANIMAL){a=clamp(a)*2;return a<1?[1-a,a,0]:[0,2-a,a-1];}
  if(a<1)return[1,0,0];if(a<11){const k=Math.pow((a-1)/10,.62);return[1-k,k,0];}
  const k=clamp((a-11)/9);return[0,1-k,k];}

const J=MESH.joints;let W=[0,0,1],H=HMAX,ANG=0;
const joint=(n,w=W)=>[0,1,2].map(i=>J[n][0][i]*w[0]+J[n][1][i]*w[1]+J[n][2][i]*w[2]);
// перенос точки из «взрослых» координат в текущую форму по суставам позвоночника
const CH=['ground','pelvis','spine-4','spine-3','spine-2','spine-1','neck','head','head-2'];
function warp(p){let[x,y,z]=p;const w1=[0,0,1];let i=1;while(i<CH.length-1&&J[CH[i]][2][1]<y)i++;
  const a=J[CH[i-1]][2],b=J[CH[i]][2],k=(y-a[1])/(b[1]-a[1]),A=joint(CH[i-1]),B=joint(CH[i]);
  const s=y>.86?lerp(1,joint('l-eye')[0]/J['l-eye'][2][0],clamp((y-.86)/.05)):joint('l-shoulder')[0]/J['l-shoulder'][2][0];
  return[x*s,lerp(A[1],B[1],k),lerp(A[2],B[2],k)+(z-lerp(a[2],b[2],k))*s,s];}
export function resolve(a){ // якорь -> мировые координаты без поворота
  let p;if(typeof a==='string')p=joint(a);else if(a.j){const q=joint(a.j);p=[q[0]+a.o[0],q[1]+a.o[1],q[2]+a.o[2]];}else p=warp(a);
  return new THREE.Vector3(p[0]*H,p[1]*H,p[2]*H);}

/* ---------- фигура ---------- */
function bodyGeo(){
  const idx=b64(MESH.idx,Uint16Array),g=new THREE.BufferGeometry();g.setIndex(new THREE.BufferAttribute(idx,1));
  ['pA','pB','pC'].forEach((n,k)=>{const q=b64(MESH.pos[k],Int16Array),f=new Float32Array(q.length);for(let i=0;i<q.length;i++)f[i]=q[i]/(MESH.k||32000);
    const t=new THREE.BufferGeometry();t.setIndex(g.index);t.setAttribute('position',new THREE.BufferAttribute(f,3));t.computeVertexNormals();
    g.setAttribute(n,t.attributes.position);g.setAttribute('n'+n[1],t.attributes.normal);if(k===2)g.setAttribute('position',t.attributes.position);});
  return g;}
const BODY_V=`
attribute vec3 pA,pB,pC,nA,nB,nC;uniform vec3 uAge;uniform float uH,uScan,uTime;
varying vec3 vN,vV,vL;varying float vY,vMat;
void main(){vec3 p=pA*uAge.x+pB*uAge.y+pC*uAge.z;vec3 n=normalize(nA*uAge.x+nB*uAge.y+nC*uAge.z);
 vMat=pC.y;p*=uH;vL=p;
 float d=abs(p.y-uScan);float g=smoothstep(.05,0.,d);p.x+=g*.012*sin(p.y*260.+uTime*30.);
 vec4 w=modelMatrix*vec4(p,1.);vY=w.y;vN=normalize(mat3(modelMatrix)*n);vV=normalize(cameraPosition-w.xyz);
 gl_Position=projectionMatrix*viewMatrix*w;}`;
const BODY_F=`
precision highp float;
uniform vec3 uInk,uAcc,uBg;uniform float uTheme,uScan,uBuild,uTime,uDim,uH,uXray,uShow;uniform vec4 uSpot[32];uniform float uSpotR[32];
varying vec3 vN,vV,vL;varying float vY,vMat;uniform float uLod;
float hatch(float c,float th){float w=fwidth(c);return mix(1.-smoothstep(th-w*1.4,th+w*1.4,abs(fract(c)-.5)*2.),th,smoothstep(.45,1.1,w));}
void main(){
 float top=uBuild*(uH+.1);if(vL.y>top)discard;
 vec3 n=normalize(vN),v=normalize(vV);float f=1.-abs(dot(n,v));
 vec3 L=normalize(vec3(-.55,.75,.65));float lam=dot(n,L)*.5+.5;lam=mix(lam,1.,.0);
 float tone=mix(lam*lam,1.-lam*.85,uTheme);                   // гравюра: толщина штриха = свет или тень
 float th=mix(.06,.80,tone);float l0=floor(uLod);
 float line=mix(hatch(vMat*150.*exp2(l0),th),hatch(vMat*300.*exp2(l0),th),smoothstep(.35,.65,uLod-l0));
 float rim=pow(f,2.6);
 float a=line*mix(.62,.60,uTheme)+rim*.75;
 vec3 col=mix(uBg,uInk,clamp(a*uDim,0.,1.));
 float hi=0.;
 for(int i=0;i<32;i++){float d=distance(vL,uSpot[i].xyz);float r=uSpotR[i];
  hi+=uSpot[i].w*(smoothstep(r,0.,d)*.9+smoothstep(.006,0.,abs(d-r*(.75+.25*sin(uTime*2.+float(i)))))*.5);}
 col=mix(col,uAcc,clamp(hi,0.,1.)*clamp(.25+line*.75,0.,1.));
 float s=vL.y-uScan;float band=smoothstep(.006,0.,abs(s))+smoothstep(.22,0.,s)*step(0.,s)*.35*step(0.,uScan);
 col=mix(col,uAcc,clamp(band,0.,1.)*step(0.,uScan));
 float edge=smoothstep(.05,0.,top-vL.y)*step(uBuild,.999);col=mix(col,uAcc,edge);
 gl_FragColor=vec4(col,mix(1.,.72+rim*.28,uXray)*uShow);
 #include <colorspace_fragment>
}`;

/* ---------- кольцо, которое разворачивается в спираль ---------- */
const TICK_V=`
attribute vec4 aD;attribute float aS;uniform float uMorph,uT,uTime,uHover,uRing,uDense,uBuild;varying float vA,vK;varying vec2 vQ;
void main(){vec3 p=position;float u=aD.x,len=aD.y,tt=aD.z,seas=aD.w;
 float m=clamp(uMorph*1.9-(1.-tt)*.9,0.,1.);m=m*m*(3.-2.*m);
 float a=1.5707963-6.2831853*u-uTime*.012*(1.-m);
 float wave=.5+.5*sin(uTime*1.3-u*37.7);
 float L=.028+len*.16+uHover*.05*(.4+wave)+wave*.012;
 vec3 d=vec3(cos(a),sin(a),0.),t=vec3(-sin(a),cos(a),0.);
 vec3 R=d*(${RING_R}+p.x*L*uBuild)+t*p.y*.0065+vec3(0.,__CY__,0.);
 float h=6.2831853*seas;vec3 dh=vec3(sin(h),0.,cos(h)),th=vec3(cos(h),0.,-sin(h));
 vec3 X=dh*${HELIX_R}+th*p.y*.012+vec3(0.,tt*${HELIX_H}+p.x*(.012+len*.075)*uDense,0.);
 vec3 q=mix(R,X,m);q.xz*=1.+sin(m*3.14159)*.25;
 vA=mix(uRing*(.38+.62*len+uHover*.25)*step(u,uBuild*1.001),step(tt,uT)*.85+.12,m);vK=aS*m;vQ=p.xy;
 gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(q,1.);}`;
const TICK_F=`uniform vec3 uInk,uAcc;uniform float uFade;varying float vA,vK;void main(){gl_FragColor=vec4(uInk,clamp(vA,0.,1.)*uFade);
 #include <colorspace_fragment>
}`;

const basic=(o,extra={})=>new THREE.ShaderMaterial({uniforms:{...U,uFade:{value:1},...extra},transparent:true,depthWrite:false,side:THREE.DoubleSide,...o});

export class Scene{
  constructor(canvas,data){
    this.data=data;this.canvas=canvas;if(OWN||ANIMAL){const h=heightAt(data.years),to=ANIMAL?1.3:1.5;if(h<to)SHOW=to/h;}this.CY=OWN||ANIMAL?Math.min(.89,heightAt(data.years)*.51*(MESH.top||1)):.89;U.uDense.value=Math.min(1,17.4/data.years);
    const r=this.r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
    r.setClearColor(0,0);this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(28,1,.05,30);
    this.goal={yaw:0,pitch:.02,dist:5.1,x:0,y:this.CY,ox:0,oy:0};this.cur={...this.goal,dist:6.2};
    this.age=this.ageGoal=data.years;this.theme=0;this.themeGoal=0;this.morphGoal=0;this.ringGoal=1;this.hover=0;this.spin=0;this.auto=1;this.userYaw=0;this.build=0;this.scanT=-1;this.xray=0;this.xrayGoal=0;
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.root=new THREE.Group();this.scene.add(this.root);
    this.makeBody();this.makeTicks();this.makeRing();this.makeOrgans();this.makeNodes();this.makeFloor();
    this.resize();addEventListener('resize',()=>this.resize());
  }
  makeBody(){const g=bodyGeo();this.spots=Array.from({length:32},()=>new THREE.Vector4(0,-9,0,0));this.spotR=new Float32Array(32).fill(.1);
    const mk=o=>new THREE.ShaderMaterial({uniforms:{...U,uSpot:{value:this.spots},uSpotR:{value:this.spotR},uXray:this.uX||(this.uX={value:0}),uShow:this.uShow||(this.uShow={value:1})},vertexShader:BODY_V,fragmentShader:BODY_F,...o});
    const pre=new THREE.Mesh(g,mk({colorWrite:false}));pre.renderOrder=0;
    const m=new THREE.Mesh(g,mk({transparent:true,depthFunc:THREE.LessEqualDepth}));m.renderOrder=2;
    pre.frustumCulled=m.frustumCulled=false;this.root.add(pre,m);this.bodyPre=pre;this.bodyMesh=m;this.bodyGoal=1;}
  makeTicks(){const{months}=this.data,n=months.length,g=new THREE.InstancedBufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,-.5,0,1,-.5,0,1,.5,0,0,.5,0]),3));g.setIndex([0,1,2,0,2,3]);
    const d=new Float32Array(n*4),s=new Float32Array(n);const mx=Math.max(1,...months.map(m=>m.n));
    months.forEach((m,i)=>{d.set([(m.u),Math.sqrt(m.n/mx),m.t,m.season],i*4);s[i]=m.ill?1:0;});
    g.setAttribute('aD',new THREE.InstancedBufferAttribute(d,4));g.setAttribute('aS',new THREE.InstancedBufferAttribute(s,1));g.instanceCount=n;
    const m=this.ticks=new THREE.Mesh(g,basic({vertexShader:TICK_V.replace('__CY__',this.CY.toFixed(3)),fragmentShader:TICK_F}));m.frustumCulled=false;m.renderOrder=3;this.scene.add(m);
    // нить спирали
    const N=1400,p=new Float32Array(N*3);for(let i=0;i<N;i++){const t=i/(N-1);const q=this.helix(t);p.set([q.x,q.y,q.z],i*3);}
    const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(p,3));const tt=new Float32Array(N);for(let i=0;i<N;i++)tt[i]=i/(N-1);lg.setAttribute('aT',new THREE.BufferAttribute(tt,1));
    this.thread=new THREE.Line(lg,basic({vertexShader:`attribute float aT;varying float t;void main(){t=aT;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform vec3 uInk;uniform float uT,uMorph;varying float t;void main(){float r=smoothstep(.75,1.,uMorph)*step(t,(uMorph-.75)*4.);gl_FragColor=vec4(uInk,(t<uT?.55:.12)*r);
 #include <colorspace_fragment>
}`}));this.thread.frustumCulled=false;this.thread.renderOrder=3;this.scene.add(this.thread);
    // бегунок-ободок текущего возраста
    const hr=new THREE.Mesh(new THREE.RingGeometry(HELIX_R-.004,HELIX_R+.004,160),basic({vertexShader:`void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,fragmentShader:`uniform vec3 uAcc;uniform float uMorph;void main(){gl_FragColor=vec4(uAcc,smoothstep(.8,1.,uMorph)*.8);
 #include <colorspace_fragment>
}`}));hr.rotation.x=-Math.PI/2;hr.renderOrder=3;this.halo=hr;this.scene.add(hr);}
  helix(t){const y0=this.data.t0Year;const yr=y0+t*this.data.years;const h=(yr%1)*Math.PI*2;return new THREE.Vector3(Math.sin(h)*HELIX_R,t*HELIX_H,Math.cos(h)*HELIX_R);}
  makeRing(){const g=this.ring=new THREE.Group();g.position.y=this.CY;
    const arc=(r,w,a0,a1,op,sp)=>{const m=new THREE.Mesh(new THREE.RingGeometry(r,r+w,Math.max(8,Math.round((a1-a0)*40)),1,a0,a1-a0),
      basic({vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform vec3 uInk;uniform float uRing,uBuild,uO,uHover;varying vec2 q;void main(){gl_FragColor=vec4(uInk,uO*uRing*(1.+uHover*.5));
 #include <colorspace_fragment>
}`},{uO:{value:op}}));m.userData.sp=sp;m.renderOrder=1;g.add(m);return m;};
    arc(RING_R-.02,.0028,0,Math.PI*2,.75,0);arc(RING_R-.135,.0022,0,Math.PI*2,.4,0);arc(RING_R+.235,.002,0,Math.PI*2,.28,0);
    for(let i=0;i<3;i++)arc(RING_R+.227,.018,i*2.094,i*2.094+.42,.55,.09);
    for(let i=0;i<48;i++)arc(RING_R-.158,.008,i*Math.PI/24,i*Math.PI/24+.045,.4,-.05);
    this.bandMat=basic({vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform sampler2D uTex;uniform vec3 uInk,uAcc;uniform float uRing,uHover,uTime;uniform vec2 uSec;varying vec2 vU;void main(){float a=texture2D(uTex,vU).a,on=step(uSec.x,vU.x)*step(vU.x,uSec.y);gl_FragColor=vec4(uInk,a*uRing*mix(.72,mix(.3,1.,on),uHover));
 #include <colorspace_fragment>
}`},{uTex:{value:null},uSec:{value:new THREE.Vector2(0,1)}});
    // лента с надписью: углы и uv считаем сами, чтобы текст шёл по кругу
    const N=240,p=[],u=[],ix=[],r0=RING_R-.118,r1=RING_R-.034;for(let i=0;i<=N;i++){const k=i/N,a=Math.PI/2-k*Math.PI*2;p.push(Math.cos(a)*r0,Math.sin(a)*r0,0,Math.cos(a)*r1,Math.sin(a)*r1,0);u.push(k,0,k,1);if(i<N){const b=i*2;ix.push(b,b+1,b+2,b+1,b+3,b+2);}}
    const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));bg.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));bg.setIndex(ix);
    this.band=new THREE.Mesh(bg,this.bandMat);this.band.renderOrder=1;g.add(this.band);this.scene.add(g);}
  drawBand(sections){ // каждый раздел занимает свою дугу; один раздел = весь круг
    const c=document.createElement('canvas');c.width=8192;c.height=100;const x=c.getContext('2d');x.fillStyle='#fff';x.textBaseline='middle';
    const n=sections.length,seg=c.width/n;
    sections.forEach((s,i)=>{const rep=Math.max(1,Math.round(4/n));for(let k=0;k<rep;k++){const x0=i*seg+k*seg/rep,w=seg/rep;
      x.font='600 72px Jura,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';x.letterSpacing='30px';x.textAlign='center';const t=s.name.toUpperCase();x.fillText(t,x0+w/2,54);const tw=x.measureText(t).width/2+50;
      x.font='500 40px Jura,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';x.letterSpacing='10px';x.globalAlpha=.8;x.textAlign='center';x.fillText(s.left,x0+w*.13,54);x.fillText(s.right,x0+w*.87,54);x.globalAlpha=1;
      const e=s.left?w*.13+90:40;x.fillRect(x0+e,51,Math.max(0,w/2-tw-e),5);x.fillRect(x0+w/2+tw,51,Math.max(0,w/2-tw-e),5);x.fillRect(x0-7,43,14,14+8);}});
    const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.generateMipmaps=true;this.bandMat.uniforms.uTex.value?.dispose?.();this.bandMat.uniforms.uTex.value=t;}
  pickSection(i,n){this.bandMat.uniforms.uSec.value.set(i/n,(i+1)/n);}
  makeOrgans(){
    this.organs=new THREE.Group();this.root.add(this.organs);const L=[];
    const mat=()=>new THREE.ShaderMaterial({uniforms:{...U,uOn:{value:0},uX:this.uX},transparent:true,depthTest:false,depthWrite:false,
      vertexShader:`varying vec3 n,v,q;void main(){mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=modelMatrix*instanceMatrix;
#endif
vec4 w=M*vec4(position,1.);q=position;mat3 m3=mat3(M);n=normalize(m3*(normal/vec3(dot(m3[0],m3[0]),dot(m3[1],m3[1]),dot(m3[2],m3[2]))));v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:`uniform vec3 uInk,uAcc;uniform float uOn,uX;varying vec3 n,v,q;void main(){float d=dot(normalize(n),v);if(d<0.)discard;float f=1.-d;float c=q.y*9.;float w=fwidth(c);float l=1.-smoothstep(.16-w,.16+w,abs(fract(c)-.5)*2.-.0);
       float a=(pow(f,2.)*.85+l*.35+.07);gl_FragColor=vec4(mix(uInk,uAcc,uOn),a*uX*mix(.42,1.,uOn));
 #include <colorspace_fragment>
}`});
    const ball=(def)=>{const g=new THREE.SphereGeometry(1,36,28),p=g.attributes.position;if(def)for(let i=0;i<p.count;i++){const q=def(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,...q);}g.computeVertexNormals();return g;};
    const add=(sys,c,r,def,rot=0)=>{const m=new THREE.Mesh(ball(def),mat());m.renderOrder=4;m.userData={sys,c,r,rot};this.organs.add(m);L.push(m);};
    const lung=s=>(x,y,z)=>{const t=(y+1)/2;const k=lerp(1.08,.5,t*t);return[(x*k)*(x*s<0?.62:1),y,z*k*(y<-.6?.9:1)];};
    if(ANIMAL){const k=P.kind==='dog'?1:MESH.o?Math.min(1.15,MESH.o*.9):.9,q=MESH.o?k:1;for(const s of['l','r']){add('resp',s+'-lung',[.052*k,.062*k,.115*k]);add('uro',s+'-kid',[.018*q,.018*q,.030*q]);add('eye',s+'-eye',[.013,.013,.013]);}
      add('blood','heart',[.034*k,.042*k,.036*k]);add('gi','liver',[.062*k,.052*k,.036*k]);add('gi','stomach',[.040*k,.034*k,.046*k]);add('uro','bladder',[.022*q,.020*q,.028*q]);add('neuro','brain',[.038*q,.032*q,.046*q]);}
    else{
    add('resp',[.047,.742,-.035],[.040,.078,.044],lung(1));add('resp',[-.047,.742,-.035],[.040,.078,.044],lung(-1));
    add('resp',[0,.832,-.035],[.007,.045,.007]);
    add('blood',[.012,.716,-.004],[.024,.031,.022],(x,y,z)=>[x*(.65+.35*y)+.25*(1-y)*.6,y,z*(.7+.3*y)]);
    add('gi',[-.024,.668,-.022],[.052,.026,.036],(x,y,z)=>[x,y*(x>0?1-.65*x:1),z]);
    add('gi',[.034,.652,-.012],[.022,.036,.019],(x,y,z)=>[x*(.7+.4*y)-.35*(1-y*y)+.3,y,z*(.8+.25*y)]);
    add('gi',[-.028,.642,.012],[.0085,.015,.0085],(x,y,z)=>[x*(1-.4*y),y,z*(1-.4*y)]);
    add('gi',[.008,.632,-.035],[.034,.007,.009]);
    add('uro',[.042,.624,-.068],[.015,.030,.013],(x,y,z)=>[x-.35*(1-y*y),y,z]);add('uro',[-.042,.624,-.068],[.015,.030,.013],(x,y,z)=>[x+.35*(1-y*y),y,z]);
    add('uro',[0,.527,-.01],[.018,.015,.016]);
    add('neuro',[0,.952,-.043],[.036,.032,.047],(x,y,z)=>[x*(1-.12*Math.exp(-x*x*60))+.0,y*(y<0?.7:1),z]);
    add('eye','l-eye',[.0085,.0085,.0085]);add('eye','r-eye',[.0085,.0085,.0085]);}
    // кишечник: трубка-змейка
    const cv=new THREE.CatmullRomCurve3(Array.from({length:44},(_,i)=>{const k=i/43,row=Math.floor(k*6),f=(k*6)%1;const x=(row%2?1-f:f)*2-1;return new THREE.Vector3(x*.85+.1*Math.sin(i*2.1),1-k*2,Math.sin(i*1.7)*.35);}));
    const tg=new THREE.TubeGeometry(cv,220,.17,8);const tm=new THREE.Mesh(tg,mat());tm.userData={sys:'gi',c:ANIMAL?'gut':[0,.578,-.01],r:ANIMAL?[.060,.050,.120].map(x=>x*(MESH.o?Math.min(1.1,MESH.o*.85):1)):[.044,.036,.036],rot:0};tm.renderOrder=4;this.organs.add(tm);L.push(tm);
    this.organList=L;
    // скелетная схема
    const s=ANIMAL?[['nose','head'],['head','neckt'],['neckt','neckb'],['neckb','sp1'],...['l','r'].flatMap(k=>[['sp1','shoulder'],['shoulder','elbow'],['elbow','hand'],['hand','paw'],['sp4','hip'],['hip','knee'],['knee','ankle'],['ankle','hpaw']].map(([a,b])=>[a[0]==='s'&&a[1]==='p'?a:k+'-'+a,k+'-'+b]))]:['l','r'].flatMap(k=>[['neck',k+'-clavicle'],[k+'-clavicle',k+'-shoulder'],[k+'-shoulder',k+'-elbow'],[k+'-elbow',k+'-hand'],['pelvis',k+'-upper-leg'],[k+'-upper-leg',k+'-knee'],[k+'-knee',k+'-ankle'],[k+'-ankle',k+'-foot-1'],[k+'-foot-1',k+'-foot-2'],...[1,2,3,4,5].flatMap(f=>[[k+'-hand',`${k}-finger-${f}-1`],[`${k}-finger-${f}-1`,`${k}-finger-${f}-4`]])]);
    this.bones=s;const bg=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,14),mat(),s.length+26);bg.frustumCulled=false;bg.renderOrder=4;bg.userData={sys:'bone'};this.boneMesh=bg;this.root.add(bg);this.organList.push(bg);}
  placeOrgans(){const M=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0);
    for(const m of this.organs.children){const{c,r}=m.userData;let p,s=1;if(typeof c==='string'){p=resolve(c);s=ANIMAL?1:W[0]*1.7+W[1]*1.15+W[2];if(ANIMAL)m.rotation.y=BEAST_YAW;}
      else{const w=warp(c);p=new THREE.Vector3(w[0]*H,w[1]*H,w[2]*H);s=w[3];}
      const a=ANIMAL?0:warp([0,.62,0]),b=ANIMAL?0:warp([0,.74,0]),sy=typeof c==='string'?s:c[1]>.86?s:(b[1]-a[1])/.12;
      m.position.copy(p);m.scale.set(r[0]*H*s,r[1]*H*sy,r[2]*H*s);}
    this.bones.forEach(([a,b],i)=>{const A=resolve(a),B=resolve(b),d=B.clone().sub(A),l=d.length();q.setFromUnitVectors(up,d.normalize());const t=Math.min(.016*H*.6,l*.12);M.compose(A.add(B).multiplyScalar(.5),q,new THREE.Vector3(t,l*.5,t));this.boneMesh.setMatrixAt(i,M);});
    q.identity();const n=this.bones.length;if(ANIMAL)return this.placeBeast(M,q,n);for(let i=0;i<24;i++){const y=lerp(.548,.86,i/23),p=resolve([0,y,this.spineZ(y)]);M.compose(p,q,new THREE.Vector3(lerp(.013,.008,i/23)*H,.0048*H,.010*H));this.boneMesh.setMatrixAt(n+i,M);}
    const sk=resolve('head');M.compose(resolve([0,.945,-.043]),q,new THREE.Vector3(.044,.047,.056).multiplyScalar(H*(W[0]*1.6+W[1]*1.12+W[2])));this.boneMesh.setMatrixAt(n+24,M);
    M.compose(resolve('pelvis'),q,new THREE.Vector3(.055*H,.022*H,.03*H));this.boneMesh.setMatrixAt(n+25,M);this.boneMesh.instanceMatrix.needsUpdate=true;}
  placeBeast(M,q,n){const g=MESH.o?Math.min(1,MESH.o):1,k=['neckt','neckb','sp1','sp2','sp3','sp4','t1','t2'].map(resolve);q.setFromAxisAngle(new THREE.Vector3(0,1,0),BEAST_YAW);
    for(let i=0;i<24;i++){const f=i/23*(k.length-1),j=Math.min(k.length-2,Math.floor(f)),t=1-Math.max(0,f-5)*.38;M.compose(k[j].clone().lerp(k[j+1],f-j),q,new THREE.Vector3(.016*t,.015*t,.013*t).multiplyScalar(H));this.boneMesh.setMatrixAt(n+i,M);}
    M.compose(resolve('brain'),q,new THREE.Vector3(.048,.042,.058).multiplyScalar(H*g));this.boneMesh.setMatrixAt(n+24,M);M.compose(resolve('sp4'),q,new THREE.Vector3(.05,.026,.05).multiplyScalar(H*g));this.boneMesh.setMatrixAt(n+25,M);this.boneMesh.instanceMatrix.needsUpdate=true;}
  spineZ(y){let i=1;while(i<CH.length-1&&J[CH[i]][2][1]<y)i++;const a=J[CH[i-1]][2],b=J[CH[i]][2];return lerp(a[2],b[2],(y-a[1])/(b[1]-a[1]));}
  makeNodes(){const e=this.data.nodes,n=e.length,g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,-1,0,1,0,0,0,1,0,-1,0,0]),3));g.setIndex([0,1,2,0,2,3]);
    const p=new Float32Array(n*3),d=new Float32Array(n*3);this.nodePos=e.map((x,i)=>{const v=this.helix(x.t);v.y+=.045;p.set([v.x,v.y,v.z],i*3);d.set([x.t,x.r,x.kind],i*3);return v;});
    g.setAttribute('aP',new THREE.InstancedBufferAttribute(p,3));g.setAttribute('aD',new THREE.InstancedBufferAttribute(d,3));g.instanceCount=n;
    this.nodes=new THREE.Mesh(g,basic({vertexShader:`attribute vec3 aP,aD;uniform float uT,uMorph,uTime,uSel;varying vec2 q;varying float k,o;void main(){q=position.xy;k=aD.z;float on=smoothstep(aD.x-.001,aD.x+.004,uT);o=mix(.1,1.,on);float fl=exp(-max(uT-aD.x,0.)*60.)*on;float s=aD.y*(1.+fl*1.6)*smoothstep(.8,1.,uMorph);vec4 v=viewMatrix*modelMatrix*vec4(aP,1.);v.xy+=position.xy*s;gl_Position=projectionMatrix*v;}`,
      fragmentShader:`uniform vec3 uInk,uAcc,uBg;varying vec2 q;varying float k,o;void main(){float d=abs(q.x)+abs(q.y);vec3 c=k>.5?uInk:uAcc;float hole=k>.5?step(.62,d):1.;gl_FragColor=vec4(mix(uBg,c,max(hole,0.)),o);
 #include <colorspace_fragment>
}`}));this.nodes.frustumCulled=false;this.nodes.renderOrder=5;this.scene.add(this.nodes);}
  makeFloor(){const v=[];for(const r of[.3,.5,.9])for(let i=0;i<120;i++){if(r===.5&&i%2)continue;const a=i/120*6.2832,b=(i+1)/120*6.2832;v.push(Math.cos(a)*r,0,Math.sin(a)*r,Math.cos(b)*r,0,Math.sin(b)*r);}
    for(let i=0;i<12;i++){const a=i/12*6.2832;v.push(Math.sin(a)*.86,0,Math.cos(a)*.86,Math.sin(a)*.94,0,Math.cos(a)*.94);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
    this.floor=new THREE.LineSegments(g,basic({vertexShader:`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform vec3 uInk;uniform float uTheme;void main(){gl_FragColor=vec4(uInk,.08+.27*uTheme);
 #include <colorspace_fragment>
}`}));this.floor.renderOrder=-1;this.scene.add(this.floor);
    const N=260,p=new Float32Array(N*3);for(let i=0;i<N;i++){const a=Math.random()*6.28,r=.5+Math.random()*1.7;p.set([Math.cos(a)*r,Math.random()*2.2-.2,Math.sin(a)*r-.3],i*3);}
    const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(p,3));
    this.dust=new THREE.Points(pg,basic({vertexShader:`uniform float uTime;varying float a;void main(){vec3 p=position;p.y=mod(p.y+.2+uTime*.02,2.2)-.2;a=smoothstep(-.2,.2,p.y)*smoothstep(2.,1.6,p.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=2.;}`,fragmentShader:`uniform vec3 uInk;uniform float uTheme;varying float a;void main(){gl_FragColor=vec4(uInk,a*.28*(1.-uTheme));
 #include <colorspace_fragment>
}`}));this.dust.frustumCulled=false;this.scene.add(this.dust);}
  setAge(a,instant){this.ageGoal=clamp(a,0,this.data.years);if(instant)this.age=this.ageGoal;}
  scan(){this.scanT=0;}
  /* показать на спирали только часть: какие узлы видны и сколько записей в каждом месяце */
  only(node,mon){const a=this.nodes.geometry.getAttribute('aD');this.data.nodes.forEach((x,i)=>a.setY(i,node(x)?x.r:0));a.needsUpdate=true;
    const g=this.ticks.geometry,d=g.getAttribute('aD'),s=g.getAttribute('aS'),M=this.data.months.map(mon),mx=Math.max(1,...M.map(m=>m.n));M.forEach((m,i)=>{d.setY(i,Math.sqrt(m.n/mx));s.setX(i,m.ill?1:0);});d.needsUpdate=s.needsUpdate=true;}
  setSystem(s){this.sys=s;}
  resize(){const w=innerWidth,h=innerHeight;this.r.setPixelRatio(Math.min(devicePixelRatio||1,2));this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();this.w=w;this.h=h;}
  project(v,rot=true){const p=v.clone();if(rot)p.applyMatrix4(this.root.matrixWorld);const q=p.clone().project(this.cam);return{x:(q.x*.5+.5)*this.w,y:(-q.y*.5+.5)*this.h,z:q.z,wz:p};}
  step(dt,now){
    const k=this.reduced?1:1-Math.exp(-dt*4.2),k2=this.reduced?1:1-Math.exp(-dt*9),kt=this.reduced?1:1-Math.exp(-dt*3);
    U.uTime.value=this.reduced?0:now;
    this.age=Math.abs(this.ageGoal-this.age)<.001?this.ageGoal:lerp(this.age,this.ageGoal,k2);W=weights(this.age);H=heightAt(this.age);U.uAge.value.set(...W);U.uH.value=H;this.H=H;
    this.theme=lerp(this.theme,this.themeGoal,kt);U.uTheme.value=this.theme;for(const[n,c]of[['uInk','ink'],['uAcc','acc'],['uBg','bg']])U[n].value.set(DARK[c]).lerp(new THREE.Color(LIGHT[c]),this.theme);
    const dm=this.morphGoal-U.uMorph.value;U.uMorph.value=this.reduced?this.morphGoal:U.uMorph.value+Math.sign(dm)*Math.min(Math.abs(dm),dt/1.7);
    U.uRing.value=lerp(U.uRing.value,this.ringGoal,k);U.uHover.value=lerp(U.uHover.value,this.hover,k);
    this.build=this.reduced?1:Math.min(1,this.build+dt/2.1);U.uBuild.value=smooth(this.build);
    // на траектории фигуры нет: она тает и не закрывает дальнюю сторону спирали
    const sh=this.uShow.value=Math.abs(this.bodyGoal-this.uShow.value)<.01?this.bodyGoal:lerp(this.uShow.value,this.bodyGoal,k);this.bodyMesh.visible=sh>0;this.bodyPre.visible=sh>.5;
    this.xray=lerp(this.xray,this.xrayGoal,k);this.uX.value=this.xray;
    if(this.scanT>=0){this.scanT+=dt/1.9;U.uScan.value=this.scanT>1?-1:lerp(H*1.05,-.02,smooth(this.scanT));if(this.scanT>1)this.scanT=-1;}
    U.uT.value=this.age/this.data.years;
    this.ticks.visible=this.ticksOn!==false;this.ticks.material.uniforms.uFade.value=lerp(this.ticks.material.uniforms.uFade.value,this.tickFade??1,k);
    this.halo.position.y=U.uT.value*HELIX_H;this.halo.visible=this.thread.visible=this.nodes.visible=U.uMorph.value>.7;
    this.ring.visible=U.uRing.value>.01;
    this.ring.children.forEach(m=>{if(m.userData.sp)m.rotation.z=U.uTime.value*m.userData.sp*(1+U.uHover.value*2);});this.band.rotation.z=-U.uTime.value*.02;
    this.floor.scale.setScalar(1);
    if(this.auto&&!this.reduced)this.spin+=dt*this.auto*.16;
    const g=this.goal,c=this.cur;for(const n in g)c[n]=lerp(c[n],g[n],k);
    this.swayK=lerp(this.swayK||0,this.sway?1:0,k);this.root.rotation.y=c.yaw+this.userYaw+this.spin+(this.reduced?0:Math.sin(now*.45)*.38*this.swayK);
    U.uLod.value=clamp(Math.log2(4.6/c.dist)+.05,0,2.9);const pit=c.pitch;this.cam.position.set(c.x+Math.sin(this.px||0)*.0,c.y+Math.sin(pit)*c.dist,Math.cos(pit)*c.dist);
    this.cam.lookAt(c.x,c.y,0);
    // сцена спирали вращается вместе с фигурой
    this.cam.setViewOffset(this.w,this.h,-c.ox*this.w,-c.oy*this.h,this.w,this.h);
    const hr=U.uMorph.value>.02?this.root.rotation.y*smooth(U.uMorph.value):0;this.hrot=hr;
    this.applyHelixRot(hr);
    if(this.lastA!==this.age){this.placeOrgans();this.lastA=this.age;}
    for(const o of this.organList){const u=o.material.uniforms.uOn;u.value=lerp(u.value,o.userData.sys===this.sys?1:0,k);o.visible=this.xray>.02;}
    this.boneMesh.material.uniforms.uX=this.boneU||(this.boneU={value:0});this.boneU.value=this.xray*(.25+.75*this.boneMesh.material.uniforms.uOn.value);
    this.r.render(this.scene,this.cam);}
  applyHelixRot(a){ // кольцо плоское, спираль крутится: вращаем только при развёртке
    for(const m of[this.thread,this.nodes,this.floor])m.rotation.y=a;this.ticks.rotation.y=a;this.halo.updateMatrixWorld();}
  helixWorld(v){return v.clone().applyAxisAngle(new THREE.Vector3(0,1,0),this.hrot||0);}
}
