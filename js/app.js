/* Sax 3D CCB — saxofone 3D com partitura transposta e digitação nas chaves.
   Visual, geometria 3D, capa, cartão e gravação: modelo de W (Sax 3D),
   preservado; barítono e voz baixo acrescentados. Biblioteca de 480 hinos e
   extração de vozes SATB: mesma base do Soprano e Acordes CCB (js/mxl.js). */

const W=720,H=1280;let ACC='#a6f01e',ACCV=[.65,.94,.12],RGB='166,240,30';
const gl3=document.createElement('canvas');gl3.width=W;gl3.height=H;
const gl=gl3.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true,alpha:true,premultipliedAlpha:true});
const out=document.getElementById('c'),x2=out.getContext('2d');
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>mul(a,1/(Math.hypot(...a)||1));
const lerp=(a,b,u)=>a+(b-a)*u,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function mmul(a,b){const r=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[j*4+i]+=a[k*4+i]*b[j*4+k];return r}
function look(e,t,up){const z=nrm(sub(e,t)),x=nrm(cross(up,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
function persp(f,a,n,fa){const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0])}
function ortho(s,n,f){return new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1])}
// ---------- geometry
const meshes=[];
function builder(){const P=[],N=[],U=[];return{P,N,U,tri(a,b,c,na,nb,nc,ua=[0,0],ub=[0,0],uc=[0,0]){P.push(...a,...b,...c);N.push(...na,...nb,...nc);U.push(...ua,...ub,...uc)}}}
function M(B,mat,col,extra={}){const vao=gl.createVertexArray();gl.bindVertexArray(vao);[[B.P,3],[B.N,3],[B.U,2]].forEach(([d,n],i)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,0,0)});
 const m=Object.assign({vao,n:B.P.length/3,mat,col},extra);meshes.push(m);return m}
// swept tube; R is number or array per point
function tube(B,pts,R,seg=20,caps=true){let a=null,len=0;const rings=pts.map((p,i)=>{const d=nrm(sub(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)]));
  if(!a)a=nrm(cross(d,Math.abs(d[2])>.9?[1,0,0]:[0,0,1]));else a=nrm(sub(a,mul(d,dot(a,d))));const b=cross(d,a);if(i)len+=Math.hypot(...sub(p,pts[i-1]));
  const r=Array.isArray(R)?R[i]:R,r0=Array.isArray(R)?R[Math.max(i-1,0)]:R,r1=Array.isArray(R)?R[Math.min(i+1,R.length-1)]:R,ds=Math.hypot(...sub(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)]))||1,slope=(r1-r0)/ds;
  const ring=[];for(let j=0;j<=seg;j++){const t=j/seg*Math.PI*2,n=add(mul(a,Math.cos(t)),mul(b,Math.sin(t)));ring.push([add(p,mul(n,r)),nrm(sub(n,mul(d,slope))),[len,j/seg]])}return{ring,d,p}});
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<seg;j++){const a=rings[i].ring[j],b=rings[i+1].ring[j],c=rings[i+1].ring[j+1],d=rings[i].ring[j+1];B.tri(a[0],b[0],c[0],a[1],b[1],c[1],a[2],b[2],c[2]);B.tri(a[0],c[0],d[0],a[1],c[1],d[1],a[2],c[2],d[2])}
 if(caps)for(const[k,s]of[[0,-1],[rings.length-1,1]]){const{ring,d,p}=rings[k],n=mul(d,s);for(let j=0;j<seg;j++)B.tri(p,ring[j][0],ring[j+1][0],n,n,n)}}
const bez=(p0,p1,p2,p3,n)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[0,1,2].map(k=>u*u*u*p0[k]+3*u*u*t*p1[k]+3*u*t*t*p2[k]+t*t*t*p3[k])});
const lathe=(B,o,ax,prof,seg=32)=>tube(B,prof.map(p=>add(o,mul(ax,p[0]))),prof.map(p=>p[1]),seg,false);
const sphere=(B,c,r)=>lathe(B,c,[0,1,0],Array.from({length:11},(_,i)=>{const a=-Math.PI/2+i/10*Math.PI;return[Math.sin(a)*r,Math.max(.001,Math.cos(a)*r)]}),14);
const ringAt=(B,c,axis,R,r,seg=48)=>{const a=nrm(cross(axis,Math.abs(axis[2])>.9?[1,0,0]:[0,0,1])),b=nrm(cross(axis,a));tube(B,Array.from({length:seg+1},(_,i)=>{const t=i/seg*Math.PI*2;return add(c,add(mul(a,Math.cos(t)*R),mul(b,Math.sin(t)*R)))}),r,10,false)};
const GOLD=[.72,.49,.19],GOLD2=[.98,.76,.38],SILVER=[.82,.83,.86],PEARL=[.92,.90,.86],DARK=[.015,.013,.014];
// body radius along the straight tube
const TOP=16;let BOT=2.4,SAX='alto',LITE=false;const saxScale=()=>SAX=='baritone'?1.32:SAX=='tenor'?1.1:1;const rBody=y=>SAX!='soprano'?lerp(1.22,.56,clamp((y-BOT)/(TOP-BOT),0,1))*saxScale():lerp(1.08,.52,clamp((y-BOT)/(TOP-BOT),0,1));
function buildSax(type){SAX=type;BOT=type=='soprano'?1.7:2.4;for(const m of meshes)gl.deleteVertexArray(m.vao);meshes.length=0;for(const id in KEYS)delete KEYS[id];
if(type=='soprano'){let B=builder();const ys=Array.from({length:41},(_,i)=>TOP-(TOP-BOT)*i/40);tube(B,ys.map(y=>[0,y,0]),ys.map(rBody),48,false);
 const path=Array.from({length:25},(_,i)=>[0,BOT-(BOT-.05)*i/24,0]),rad=path.map((_,i)=>{const t=i/24;return 1.08+.12*t+.75*Math.pow(t,4)});tube(B,path,rad,64,false);M(B,0,GOLD);
 B=builder();tube(B,path.slice(6),rad.slice(6).map(r=>r-.05),64,false);M(B,6,[.55,.34,.12]);
 B=builder();ringAt(B,path[24],[0,1,0],rad[24],.1,72);ringAt(B,[0,BOT,0],[0,1,0],1.1,.1);ringAt(B,[0,BOT+.3,0],[0,1,0],rBody(BOT+.3)+.02,.045);ringAt(B,[0,TOP,0],[0,1,0],.56,.1);ringAt(B,[0,TOP-.45,0],[0,1,0],.55,.05);M(B,0,GOLD2);
 BELL={end:[0,.6,0],dir:[0,-1,0],r:rad[24],reach:.4};
 const neck=bez([0,TOP,0],[0,17.1,0],[-.2,17.9,0],[-.75,18.55,0],24);B=builder();tube(B,neck,neck.map((_,i)=>lerp(.5,.26,i/24)),32,false);M(B,0,GOLD);mouth(neck)}
else{const ten=type=='tenor',bari=type=='baritone',G=saxScale();let B=builder();const ys=Array.from({length:41},(_,i)=>TOP-(TOP-BOT)*i/40);tube(B,ys.map(y=>[0,y,0]),ys.map(rBody),48,false);
 // bow
 const bow=Array.from({length:33},(_,i)=>{const a=Math.PI+Math.PI*i/32;return[2.15+2.15*Math.cos(a),BOT+2.15*Math.sin(a),0]});tube(B,bow,bow.map((_,i)=>lerp(1.22,1.42,i/32)*G),48,false);M(B,0,GOLD);
 // bell
 const path=bari?bez([4.3,BOT,0],[4.32,5.6,0],[4.85,8.0,.3],[6.05,10.7,1.05],40):ten?bez([4.3,BOT,0],[4.32,5.2,0],[4.65,7.2,.25],[5.55,9.3,.95],40):bez([4.3,BOT,0],[4.32,4.6,0],[4.6,6.4,.25],[5.35,8.3,.9],40),rad=path.map((_,i)=>{const t=i/40;return(1.42+.30*t+(bari?1.3:1.05)*Math.pow(t,5))*G});
 B=builder();tube(B,path,rad,64,false);M(B,0,GOLD,{engrave:1});B=builder();tube(B,path.slice(8),rad.slice(8).map(r=>r-.05),64,false);M(B,6,[.55,.34,.12]);
 const end=path[40],dir=nrm(sub(end,path[39]));B=builder();ringAt(B,end,dir,rad[40],.11,72);ringAt(B,path[37],nrm(sub(path[38],path[36])),rad[37]+.02,.035,64);
 // joint bands
 ringAt(B,[0,BOT,0],[0,1,0],1.25*G,.12);ringAt(B,[0,BOT+.32,0],[0,1,0],rBody(BOT+.32)+.02,.05);ringAt(B,[4.3,BOT,0],[0,1,0],1.45*G,.12);ringAt(B,[0,TOP,0],[0,1,0],.62*G,.11);ringAt(B,[0,TOP-.45,0],[0,1,0],.6*G,.06);ringAt(B,[0,14.9,0],[0,1,0],rBody(14.9)+.01,.025);M(B,0,GOLD2);
 BELL={end,dir,r:rad[40],reach:4};
 // neck, cork, mouthpiece, ligature, reed
 const neck=bari?(()=>{const up=bez([0,TOP,0],[0,17.5,0],[-.45,18.25,0],[-1.3,18.2,0],18);
 const loop=Array.from({length:37},(_,i)=>{const a=Math.PI/2+i/36*Math.PI*2;return[-1.3+Math.cos(a)*1.02,17.18+Math.sin(a)*1.02,0]});
 const out=bez([-1.3,18.2,0],[-2.3,18.35,0],[-3.1,17.95,0],[-4.15,18.3,0],16);
 return[...up,...loop.slice(1),...out.slice(1)]})()
 :ten?[...bez([0,TOP,0],[0,18.2,0],[-.7,18.75,0],[-1.6,18.15,0],22),...bez([-1.6,18.15,0],[-2.4,17.62,0],[-3.1,17.55,0],[-4.1,17.95,0],18).slice(1)]:bez([0,TOP,0],[0,18.6,0],[-1.3,19.2,0],[-3.4,18.35,0],36);B=builder();tube(B,neck,neck.map((_,i)=>lerp(.55*G,.28,i/(neck.length-1))),32,false);M(B,0,GOLD);mouth(neck)}
 {const B=builder();ringAt(B,[-.95,10.2,-.2],[0,0,1],.28,.075,24);tube(B,[[-.6,8.4,-.75],[-1.15,8.3,-.8],[-1.45,8.6,-.75]],.14,10);M(B,0,GOLD2)}
 buildKeys()}
function mouth(neck){const last=neck.length-1;const dn=nrm(sub(neck[last],neck[last-1]));let B=builder();lathe(B,neck[last],dn,[[-.1,.30],[.55,.30]]);M(B,5,[.55,.38,.22]);
 const mp=add(neck[last],mul(dn,.45));B=builder();lathe(B,mp,dn,[[0,.36],[.15,.40],[.9,.40],[1.5,.34],[2.0,.19],[2.15,.09],[2.17,.001]]);M(B,4,DARK);
 B=builder();lathe(B,mp,dn,[[.6,.42],[.66,.445],[1.12,.43],[1.18,.4]]);const up=nrm([-dn[1],dn[0],0]);const under=up[1]>0?mul(up,-1):up;
 for(const s of[.72,1.04])sphere(B,add(add(mp,mul(dn,s)),[0,0,.47]),.09);M(B,1,SILVER);
 B=builder();tube(B,[0,1,2,3,4].map(i=>add(add(mp,mul(dn,.45+i*.42)),mul(under,.41-.06*i))),[.14,.16,.15,.12,.05],10,true);M(B,5,[.74,.6,.34]);}
// ---------- keys
const KEYS={};let BELL;
const surf=(y,th,off=0)=>{const a=th*Math.PI/180,r=rBody(y)+off;return[Math.sin(a)*r,y,Math.cos(a)*r]};
function key(id,o){const{y,th,r,pearl=0,open=false,pos,nor}=o;const n=nor?nrm(nor):[Math.sin(th*Math.PI/180),0,Math.cos(th*Math.PI/180)],base=pos||surf(y,th,0),c=add(base,mul(n,.34));
 // tone hole chimney stays fixed
 let B=builder();lathe(B,base,n,[[-.1,r*.82],[.2,r*.82],[.22,r*.72]]);ringAt(B,add(base,mul(n,.2)),n,r*.8,.035,32);M(B,0,GOLD);
 const k=KEYS[id]=KEYS[id]||{n,open,meshes:[],c:add(c,mul(n,.2)),r};
 const push=(B,mat,col)=>{const m=M(B,mat,col,{key:id,dir:n,open});k.meshes.push(m)};
 B=builder();lathe(B,c,n,[[-.09,.001],[-.09,r*.86],[-.07,r*.9]]);push(B,5,[.62,.45,.24]);
 B=builder();lathe(B,c,n,[[-.07,r*.86],[-.03,r],[.08,r*1.02],[.15,r*.9],[.19,r*.6],[.205,r*.001]]);push(B,0,GOLD2);
 if(pearl){B=builder();ringAt(B,add(c,mul(n,.21)),n,pearl*1.06,.045,36);push(B,0,GOLD);B=builder();lathe(B,add(c,mul(n,.19)),n,[[0,pearl],[.07,pearl*.92],[.11,pearl*.6],[.125,.001]]);push(B,2,PEARL)}
 else{B=builder();sphere(B,add(c,mul(n,.2)),r*.14);push(B,0,GOLD)}
 if(!pos){const side=th>=0?1:-1,hinge=surf(y-r*.2,clamp(th+side*44,-80,80),.34);B=builder();tube(B,[add(c,mul(n,.08)),add(mul(add(c,hinge),.5),mul(n,.2)),hinge],.085,10);push(B,0,GOLD);
  B=builder();tube(B,[add(hinge,[0,-.75,0]),add(hinge,[0,.75,0])],.11,10);M(B,1,SILVER);B=builder();for(const d of[-.8,.8]){const p=add(hinge,[0,d,0]),q=surf(y-r*.2+d,clamp(th+side*44,-80,80),-.02);tube(B,[q,p],.09,8);sphere(B,p,.15)}M(B,0,GOLD)}}
// front stack
function buildKeys(){const alto=SAX!='soprano';
key('L1',{y:13.55,th:-3,r:.50,pearl:.27});key('Bis',{y:12.75,th:-3,r:.27,pearl:.17});key('L2',{y:11.95,th:-3,r:.58,pearl:.3});key('L3',{y:10.6,th:-3,r:.62,pearl:.31});
key('R1',{y:8.35,th:4,r:.70,pearl:.33});key('R2',{y:6.85,th:4,r:.76,pearl:.34});key('R3',{y:5.35,th:4,r:.82,pearl:.35});
key('Eb',{y:4.0,th:44,r:.66,open:true});key('C',{y:2.6,th:12,r:.85});
key('oct',{pos:SAX=='baritone'?[-.4,18.0,.55]:SAX=='tenor'?[-.55,18.45,.3]:alto?[-.55,18.72,.22]:[-.12,17.25,.44],nor:alto?[-.3,1,.5]:[-.2,.3,1],r:.22,open:true});
// touch pieces worked by thumb, little fingers, side of the hand and palm
function touch(id,label,y,th,w,h,off=.62,side=1){const a=th*Math.PI/180,n=nrm([Math.sin(a)*.6,0,Math.cos(a)*.6+.75]),t=[n[2],0,-n[0]],c=surf(y,th,off);
 const k=KEYS[id]=KEYS[id]||{n,open:true,meshes:[],c,r:w};k.tp={c,n,label,side,w,h};
 const oval=(B,center,sw,sh,sd)=>{const P=(i,j)=>{const u=-Math.PI/2+Math.PI*i/10,v=2*Math.PI*j/28,e=x=>Math.sign(x)*Math.pow(Math.abs(x),.8),lx=e(Math.cos(u)*Math.cos(v)),ly=e(Math.cos(u)*Math.sin(v)),lz=Math.sin(u);
   return[add(center,add(add(mul(t,lx*sw),[0,ly*sh,0]),mul(n,lz*sd))),nrm(add(add(mul(t,lx/sw),[0,ly/sh,0]),mul(n,lz/sd)))]};
  for(let i=0;i<10;i++)for(let j=0;j<28;j++){const A=P(i,j),Bq=P(i+1,j),C=P(i+1,j+1),D=P(i,j+1);B.tri(A[0],Bq[0],C[0],A[1],Bq[1],C[1]);B.tri(A[0],C[0],D[0],A[1],C[1],D[1])}};
 let B=builder();oval(B,c,w,h,.13);k.meshes.push(M(B,0,GOLD2,{key:id,dir:n,open:true,touch:1}));
 B=builder();oval(B,add(c,mul(n,.09)),w*.74,h*.74,.09);k.meshes.push(M(B,2,[.78,.77,.76],{key:id,dir:n,open:true,touch:1}));
 B=builder();tube(B,[surf(y-h*.5,th*.82,0),add(c,mul(n,-.08))],.075,10);M(B,0,GOLD)}
touch('oct','8ª',13.1,-84,.3,.56,.72,-1);if(SAX=='baritone')touch('lowA','Lá',12.15,-84,.3,.5,.78,-1);
touch('pF','F',15.25,44,.2,.46,.55);touch('pD','D',14.5,66,.2,.46,.62);touch('pEb','E♭',13.55,64,.2,.46,.62);touch('hF','F♯',11.35,-64,.18,.34,.55,-1);
touch('sE','E',10.45,-66,.2,.42,.55,-1);touch('sC','C',9.45,-70,.2,.42,.58,-1);touch('sBb','B♭',8.45,-70,.2,.42,.58,-1);touch('Fs','F♯',6.05,-56,.24,.3,.5,-1);
touch('Gs','G♯',9.9,48,.5,.2,.58);touch('Cs','C♯',9.33,37,.3,.22,.72);touch('B','B',9.33,66,.3,.22,.72);touch('Bb','B♭',8.76,52,.5,.2,.68);
touch('Eb','E♭',4.42,-50,.44,.29,.64,-1);touch('C','C',3.68,-50,.44,.29,.64,-1);
{const B=builder();for(const y of[4.05]){const c=surf(y,-22,.66);tube(B,[add(c,[-.42,0,0]),add(c,[.3,0,.05])],.09,12);sphere(B,add(c,[-.42,0,0]),.12);sphere(B,add(c,[.3,0,.05]),.12)}M(B,1,SILVER)}
// bell keys B and Bb
if(!alto){key('B',{y:2.25,th:42,r:.5});key('Bb',{y:1.75,th:-18,r:.5});}else{
const bk=SAX=='baritone'?[[2.42,4.7,.75,1.02],[2.34,6.9,.82,.97]]:SAX=='tenor'?[[2.86,4.15,.55,.85],[2.76,6.0,.62,.8]]:[[3.02,4.15,.55,.85],[2.92,6.0,.62,.8]];
key('B',{pos:bk[0].slice(0,3),nor:[-.85,.05,.55],r:bk[0][3]});key('Bb',{pos:bk[1].slice(0,3),nor:[-.82,0,.6],r:bk[1][3]});}key('Cs',{y:3.75,th:74,r:.55,open:true});
// long rods, pinky tables, guards
{let B=builder();const rod=(th,y0,y1,off=.3)=>{tube(B,Array.from({length:13},(_,i)=>surf(lerp(y0,y1,i/12),th,off)),.075,10);for(let y=y0;y<=y1+.01;y+=(y1-y0)/3){tube(B,[surf(y,th,-.03),surf(y,th,off)],.085,8);sphere(B,surf(y,th,off),.135)}};
 rod(52,4.2,13.8);rod(-48,5,14.2);rod(68,3,8.6,.26);rod(-78,9.8,15.3,.26);rod(30,13.9,15.5,.22);M(B,1,SILVER);
 B=builder();for(const[y,th,sx,sy]of[]){const c=surf(y,th,.5),n=nrm([Math.sin(th*Math.PI/180),0,Math.cos(th*Math.PI/180)]),t=nrm(cross([0,1,0],n));tube(B,[add(c,mul(t,-sx)),add(c,mul(t,sx))],sy*.55,12);tube(B,[surf(y,th,-.02),c],.07,8)}M(B,0,GOLD2);
 if(alto){B=builder();for(const[cx,cy]of(SAX=='baritone'?[[2.42,4.7],[2.34,6.9]]:SAX=='tenor'?[[2.86,4.15],[2.76,6.0]]:[[3.02,4.15],[2.92,6.0]])){const n=nrm([-.83,0,.58]),t=nrm(cross([0,1,0],n));for(const s of[-.45,.45]){const base=add([cx,cy,.58],mul(t,s));tube(B,bez(add(base,[0,-1.05,0]),add(add(base,mul(n,1.25)),[0,-.8,0]),add(add(base,mul(n,1.25)),[0,.8,0]),add(base,[0,1.05,0]),24),.07,8)}}
 tube(B,bez([1.3,6.9,.5],[2,7.3,.9],[2.4,7.3,.9],[3,6.9,.6],16),.09,8);M(B,0,GOLD)}}}
// ---------- textures
function makeTex(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return t}
let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
// red: fine scratches, green: ornamental engraving for the bell
const wearTex=makeTex(1024,1024,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let i=0;i<1500;i++){const x=rnd()*w,y=rnd()*h,a=rnd()<.7?rnd()*.5-.25:rnd()*6.3,l=4+rnd()*rnd()*60;g.strokeStyle=`rgba(255,0,0,${.15+rnd()*.6})`;g.lineWidth=.5+rnd()*.8;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}});
const engTex=makeTex(1024,1024,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineCap='round';
 const curl=(x,y,r,dir,a0)=>{g.beginPath();for(let i=0;i<=50;i++){const t=i/50,a=a0+dir*t*5.6,rr=r*(1-t*.78);const px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;i?g.lineTo(px,py):g.moveTo(px,py)}g.stroke()};
 const leaf=(x,y,a,l)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.5,-l*.3,l,0);g.quadraticCurveTo(l*.5,l*.3,0,0);g.moveTo(0,0);g.lineTo(l*.85,0);g.stroke();g.restore()};
 g.translate(512,512);g.lineWidth=5;for(const s of[1,-1]){g.save();g.scale(1,s);curl(0,120,110,1,-1.57);curl(-150,60,70,-1,0);curl(140,70,80,1,3.14);curl(60,230,60,-1,-1);curl(-90,240,50,1,0);for(let k=0;k<9;k++){const a=k/9*3.14;leaf(Math.cos(a)*190,Math.sin(a)*190+10,a,75)}g.restore()}
 g.lineWidth=4;g.beginPath();g.arc(0,0,48,0,7);g.stroke();for(let k=0;k<8;k++)leaf(0,0,k*.785,42)});
// ---------- shaders
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 u;uniform mat4 VP,SV;uniform vec3 move;uniform float mirror;out vec3 P,N,R;out vec2 U;out vec4 S;
void main(){vec3 w=p+move;P=w;N=n;U=u;S=SV*vec4(w,1);vec3 q=w;if(mirror>.5)q.y=-.6-q.y;R=q;gl_Position=VP*vec4(q,1);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 P,N,R;in vec2 U;in vec4 S;uniform vec3 eye,col,acc;uniform int mat,engrave;uniform float glow,mirror,blen,gamt;uniform vec3 gpos,tint;uniform sampler2DShadow sm;uniform sampler2D wear,eng;out vec4 o;
float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float nz(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float box(vec3 r,vec3 d,vec2 s,float soft){d=normalize(d);vec3 a=normalize(cross(vec3(0,1,0),d)),b=cross(d,a);float z=dot(r,d);if(z<=0.)return 0.;vec2 q=abs(vec2(dot(r,a),dot(r,b))/z)-s;return 1.-smoothstep(-soft,soft,max(q.x,q.y));}
vec3 env(vec3 r,float rough){float k=.04+rough*.9;vec3 c=mix(vec3(.028,.022,.022),vec3(.20,.22,.27),smoothstep(-.5,.8,r.y));
 c+=vec3(3.4,3.1,2.7)*box(r,vec3(-.6,.35,.7),vec2(.16,.8),k);c+=vec3(1.3,1.7,2.4)*box(r,vec3(.9,.15,.25),vec2(.07,1.1),k);
 c+=vec3(2.6,2.4,2.2)*box(r,vec3(.1,1.,.3),vec2(.55,.35),k);c+=vec3(1.7,1.1,.6)*box(r,vec3(-1.,-.05,-.3),vec2(.25,.5),k);c+=vec3(.7,.75,.85)*box(r,vec3(.35,.05,1.),vec2(.05,.9),k);
 c+=vec3(.35,.22,.12)*smoothstep(.1,-.7,r.y);return c;}
const vec2 PD[12]=vec2[](vec2(-.94,-.4),vec2(.95,-.77),vec2(-.09,-.93),vec2(.34,.29),vec2(-.92,.46),vec2(-.38,.28),vec2(.97,.76),vec2(.54,-.47),vec2(-.26,-.42),vec2(.79,.19),vec2(-.24,.99),vec2(.2,.79));
void main(){vec3 n=normalize(N),v=normalize(eye-R);vec3 nn=n;if(mirror>.5)nn.y=-nn.y;if(dot(nn,v)<0.){n=-n;nn=-nn;}
 vec3 base=col;float rough=.12,metal=1.,ao=1.,cut=0.;
 if(mat==0||mat==1||mat==6){float sc=texture(wear,vec2(P.y*.23+P.z*.07,(P.x+P.z)*.31)).r;float pat=nz(P*1.7)*.6+nz(P*5.)*.4;
  rough=(mat==1?.16:.10)+sc*.35+smoothstep(.5,.85,pat)*.10;base*=(.86+.2*pat)*(1.+sc*.35);
  vec3 j=vec3(nz(P*9.),nz(P*9.+7.),nz(P*9.+13.))-.5;n=normalize(n+j*.018+sc*vec3(.04,.02,0.));
  if(mat==6){rough=.34;ao*=.35+.5*nz(P*.8);}
  if(engrave==1){vec2 q=vec2((fract(U.y+.5)-.5)*9.5,U.x-blen*.55);
   // position on the front of the bell
   float a=atan(P.z-.2,-(P.x-4.6));q=vec2((a-1.25)*1.55,P.y-5.6)/3.3+.5;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float e=texture(eng,q).g,ex=texture(eng,q+vec2(.003,0)).g,ey=texture(eng,q+vec2(0,.003)).g;cut=e;n=normalize(n+vec3(e-ex,e-ey,0.)*1.4);rough=mix(rough,.38,e);base*=mix(1.,.62,e);}}}
 if(mat==2){metal=0.;rough=.08;float f=pow(1.-abs(dot(n,v)),2.);base=col*(.86+.2*nz(P*7.))+.09*vec3(sin(P.x*9.+P.y*4.),sin(P.y*8.+2.),sin(P.x*7.+4.))+f*vec3(.1,.0,.12);}
 if(mat==4){metal=0.;rough=.09;}
 if(mat==5){metal=0.;rough=.55;float g=nz(vec3(P.x*3.,P.y*40.,P.z*40.));base*=.75+.45*g;}
 // soft occlusion where keys sit close to the tube
 if(mat==0&&engrave==0)ao*=.72+.28*smoothstep(.2,.75,nz(P*2.3)+.25*n.y+.2);
 vec3 sc=S.xyz/S.w*.5+.5;float sh=0.,rot=h(vec3(gl_FragCoord.xy,1.))*6.283;mat2 M2=mat2(cos(rot),sin(rot),-sin(rot),cos(rot));
 for(int i=0;i<12;i++)sh+=texture(sm,vec3(sc.xy+M2*PD[i]*.0022,sc.z-.0016));sh/=12.;
 float nv=max(dot(n,v),.001);vec3 F0=metal>0.?base:vec3(.045),F=F0+(1.-F0)*pow(1.-nv,5.);
 vec3 c=vec3(0);vec3 LD[2]=vec3[](normalize(vec3(-.5,.6,.65)),normalize(vec3(.8,.3,-.4)));vec3 LC[2]=vec3[](vec3(2.3,2.05,1.75),vec3(.7,1.0,1.6));
 for(int i=0;i<2;i++){float nl=max(dot(n,LD[i]),0.);vec3 hv=normalize(LD[i]+v);float a=max(rough*rough,.02),d=max(dot(n,hv),0.),den=d*d*(a*a-1.)+1.,D=min(a*a/(3.1416*den*den),14.);float s_=i==0?mix(.25,1.,sh):1.;
  c+=(base*(1.-metal)*.85+F*D*(metal>0.?.22:.3))*LC[i]*nl*s_*ao;}
 c+=base*(1.-metal)*mix(vec3(.12,.09,.08),vec3(.36,.40,.50),n.y*.5+.5)*ao;
 vec3 rf=reflect(-v,n);c+=F*env(rf,rough)*(metal>0.?1.:.8)*ao*mix(.62,1.,sh);
 vec3 tl=gpos-P;float dl=length(tl);c+=acc*gamt*(base*1.6+.15)*max(dot(n,tl/dl),.0)/(1.+dl*dl*.8);
 if(mat==2)c*=.55;
 c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));
 if(glow>0.&&mat!=5){vec3 flatc=tint*(.72+.28*max(dot(n,normalize(vec3(-.4,.5,.8))),0.));c=mix(c,flatc,glow);}
 float al=1.;if(mirror>.5)al=.30*clamp(1.-(P.y+.3)/5.5,0.,1.);o=vec4(c*al,al);}`;
const PVS=`#version 300 es
out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}`;
const PFS=`#version 300 es
precision highp float;in vec2 uv;uniform sampler2D ct,dt;uniform float fd;out vec4 o;
float lin(float d){return 400./(202.-(d*2.-1.)*198.);}
float coc(vec2 p){float d=texture(dt,p).r;if(d>.99999)return smoothstep(.2,0.,p.y)*5.+1.;return clamp((abs(lin(d)-fd)-7.)*.4,0.,2.);}
void main(){float r=coc(uv);vec4 s=texture(ct,uv);float w=1.;for(int i=1;i<24;i++){float a=float(i)*2.39996,k=sqrt(float(i)/24.);vec2 q=uv+vec2(cos(a),sin(a))*k*r/vec2(720,1280);s+=texture(ct,q);w+=1.;}o=s/w;}`;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);return p}
const main=prog(VS,FS),depth=prog(VS,`#version 300 es
precision highp float;void main(){}`),post=prog(PVS,PFS);
const SM=2048,smT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,smT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SM,SM);
for(const[k,v]of[['MIN_FILTER',gl.LINEAR],['MAG_FILTER',gl.LINEAR],['COMPARE_MODE',gl.COMPARE_REF_TO_TEXTURE],['WRAP_S',gl.CLAMP_TO_EDGE],['WRAP_T',gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],v);
const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,smT,0);
const msF=gl.createFramebuffer(),rsF=gl.createFramebuffer();
function rb(fmt,att){const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,fmt,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,att,gl.RENDERBUFFER,r)}
gl.bindFramebuffer(gl.FRAMEBUFFER,msF);rb(gl.RGBA8,gl.COLOR_ATTACHMENT0);rb(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT);
function rt(int,att,f){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,int,W,H);for(const[k,v]of[['MIN_FILTER',f],['MAG_FILTER',f],['WRAP_S',gl.CLAMP_TO_EDGE],['WRAP_T',gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],v);gl.framebufferTexture2D(gl.FRAMEBUFFER,att,gl.TEXTURE_2D,t,0);return t}
gl.bindFramebuffer(gl.FRAMEBUFFER,rsF);const colT=rt(gl.RGBA8,gl.COLOR_ATTACHMENT0,gl.LINEAR),depT=rt(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT,gl.NEAREST);
const U=(p,n)=>gl.getUniformLocation(p,n);
let VP,EYE,FDIST,VIEW='keys';
const MAIN=['L1','Bis','L2','L3','R1','R2','R3'];
// fingers on the pearls use the accent colour; thumb, little fingers, side and palm keys use a second one
const LEFT=['oct','lowA','L1','Bis','L2','L3','Gs','Cs','B','Bb','pD','pEb','pF'];
// right hand uses the accent colour, left hand a contrasting one
const leftColor=()=>ACCV[2]>.8&&ACCV[0]<.5?[1,.6,.1]:[.08,.55,1];
const keyColor=id=>LEFT.includes(id)?leftColor():ACCV;
const css=c=>`rgb(${c.map(v=>Math.round(v*255))})`;
function camera(u,T){// u: 0 cover pose, 1 playing pose
 const sway=Math.sin(T*.35)*3,az=lerp(-105+T*9,8+sway*.6,u)*Math.PI/180,el=lerp(3,9,u)*Math.PI/180,dist=lerp(SAX=='baritone'?50:40,VIEW=='keys'?(SAX=='baritone'?54:SAX!='soprano'?42.6:46):(SAX=='baritone'?68:58),u);
 const tgt=[lerp(SAX!='soprano'?1.2:0,SAX!='soprano'?(VIEW=='keys'?.85:1)+(SAX=='tenor'?.15:SAX=='baritone'?.45:0):0,u),lerp(12.5,VIEW=='keys'?(SAX!='soprano'?12.2:11.2):(SAX=='baritone'?12.6:13.2),u),0];EYE=add(tgt,mul([Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)],dist));FDIST=dist-.8;
 VP=mmul(persp(30*Math.PI/180,W/H,2,200),look(EYE,tgt,[0,1,0]))}
function project(p){const v=[0,1,2,3].map(i=>VP[i]*p[0]+VP[4+i]*p[1]+VP[8+i]*p[2]+VP[12+i]);return[(v[0]/v[3]*.5+.5)*W,(.5-v[1]/v[3]*.5)*H]}
function render3d(u,T,press,gp,gamt){camera(u,T);
 const c=[SAX!='soprano'?1:0,9.5,0],SV=mmul(ortho(13,1,70),look(add(c,mul(nrm([-.5,.6,.65]),35)),c,[0,1,0]));
 gl.enable(gl.DEPTH_TEST);
 const draw=(p,mirror)=>{for(const m of meshes){let mv=[0,0,0],g=0;if(m.key){const a=press[m.key]||0;mv=mul(m.dir,a*(m.open?.3:-.2));g=a}
   gl.uniform3fv(U(p,'move'),mv);if(p==main){gl.uniform3fv(U(p,'col'),m.col);gl.uniform1i(U(p,'mat'),m.mat);gl.uniform1i(U(p,'engrave'),m.engrave?1:0);gl.uniform1f(U(p,'glow'),m.key&&KEYS[m.key].tp&&!m.touch?0:g);gl.uniform3fv(U(p,'tint'),m.key?keyColor(m.key):ACCV)}gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n)}};
 if(!LITE){gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SM,SM);gl.useProgram(depth);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(U(depth,'VP'),false,SV);gl.uniform1f(U(depth,'mirror'),0);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);draw(depth)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,msF);gl.viewport(0,0,W,H);gl.useProgram(main);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniformMatrix4fv(U(main,'VP'),false,VP);gl.uniformMatrix4fv(U(main,'SV'),false,SV);[smT,wearTex,engTex].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(U(main,['sm','wear','eng'][i]),i)});
 gl.uniform3fv(U(main,'eye'),EYE);gl.uniform3fv(U(main,'acc'),ACCV);gl.uniform3fv(U(main,'gpos'),gp);gl.uniform1f(U(main,'gamt'),gamt);gl.uniform1f(U(main,'blen'),8);
 if(!LITE){gl.uniform1f(U(main,'mirror'),1);draw(main);gl.clear(gl.DEPTH_BUFFER_BIT)}gl.uniform1f(U(main,'mirror'),0);draw(main);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,msF);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,rsF);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.useProgram(post);gl.bindVertexArray(null);
 [colT,depT,null].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)});gl.uniform1i(U(post,'ct'),0);gl.uniform1i(U(post,'dt'),1);gl.uniform1f(U(post,'fd'),LITE?-99:FDIST);gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null)}
// ---------- overlay
let SONG;
const FONT='"DM Sans",sans-serif';
const txt=(s,x,y,size,color,weight=600,align='center')=>{x2.font=`${weight} ${size}px ${FONT}`;x2.fillStyle=color;x2.textAlign=align;x2.textBaseline='middle';x2.fillText(s,x,y)};
const bloom=document.createElement('canvas');bloom.width=90;bloom.height=160;const bx=bloom.getContext('2d');
const INTRO=4.4,LEADIN=.8;
const PT=['Dó','Dó♯','Ré','Mi♭','Mi','Fá','Fá♯','Sol','Sol♯','Lá','Si♭','Si'];
const fingering=w=>SaxMusic.fingering(w,SAX);
function noteName(w,flat){const n=PT[w%12];return flat?({'Dó♯':'Ré♭','Fá♯':'Sol♭','Sol♯':'Lá♭'})[n]||n:n}
function clef(x,y,s){x2.save();x2.translate(x,y);x2.scale(s/16,s/16);x2.strokeStyle='#dfe3ec';x2.lineWidth=2.6;x2.lineCap='round';x2.beginPath();
 x2.moveTo(1,17);x2.bezierCurveTo(-9,17,-13,8,-11,1);x2.bezierCurveTo(-8,-10,9,-11,12,0);x2.bezierCurveTo(14,10,0,13,-4,6);x2.bezierCurveTo(-7,0,-2,-5,3,-4);
 x2.moveTo(1,17);x2.bezierCurveTo(14,17,22,2,10,-8);x2.moveTo(10,-8);x2.bezierCurveTo(-18,-30,-6,-34,2,-56);x2.bezierCurveTo(9,-74,-8,-70,-4,-48);x2.lineTo(8,28);x2.bezierCurveTo(10,44,-10,44,-9,32);x2.stroke();x2.beginPath();x2.arc(-5,32,5,0,7);x2.fillStyle='#dfe3ec';x2.fill();x2.restore()}
const STEPS=[0,0,1,2,2,3,3,4,4,5,6,6],STEPS_F=[0,1,1,2,2,3,4,4,5,5,6,6];
function panel(t,k,i){if(k<=0)return;const X=40,Y=44,w=640,h=342;x2.save();x2.globalAlpha=k;x2.translate(0,-(1-k)*60);
 x2.save();x2.shadowColor='rgba(0,0,0,.55)';x2.shadowBlur=30;x2.shadowOffsetY=12;x2.beginPath();x2.roundRect(X,Y,w,h,22);x2.fillStyle='rgba(18,21,29,.95)';x2.fill();x2.restore();
 x2.strokeStyle=ACC+'88';x2.lineWidth=1.5;x2.beginPath();x2.roundRect(X,Y,w,h,22);x2.stroke();x2.beginPath();x2.moveTo(X,Y+52);x2.lineTo(X+w,Y+52);x2.stroke();
 x2.letterSpacing='3px';txt('SAX '+({soprano:'SOPRANO',alto:'ALTO',tenor:'TENOR',baritone:'BARÍTONO'}[SAX]||SAX.toUpperCase()),X+24,Y+27,15,ACC,700,'left');txt(SONG.voice.toUpperCase(),X+w-20,Y+27,15,ACC,700,'right');x2.letterSpacing='0px';txt(SONG.handle||SONG.credit,X+w/2,Y+27,17,'#c9ced8',400);
 let ts=34;x2.font=`600 ${ts}px ${FONT}`;while(x2.measureText(SONG.title).width>w-190&&ts>18){ts--;x2.font=`600 ${ts}px ${FONT}`}txt(SONG.title,X+22,Y+86,ts,'#fff',600,'left');
 const n=SONG.notes[i];if(n&&t<n.e+.3)txt(noteName(n.w,SONG.fifths<0),X+w-24,Y+86,40,ACC,700,'right');
 // staff: E4 is the bottom line
 const gap=17,bottom=Y+228,stepY=s=>bottom-(s-30)*gap/2,PH=X+190,SPS=108,tx=s=>PH+(s-t)*SPS;
 x2.strokeStyle='rgba(255,255,255,.3)';x2.lineWidth=1.3;for(let l=0;l<5;l++){x2.beginPath();x2.moveTo(X+16,bottom-l*gap);x2.lineTo(X+w-16,bottom-l*gap);x2.stroke()}
 clef(X+42,bottom-gap,gap);
 const flat=SONG.fifths<0,sig=Math.abs(SONG.fifths),order=flat?[34,37,33,36,32,35,31]:[38,35,39,36,33,37,34],altered=(flat?[6,2,5,1,4,0,3]:[3,0,4,1,5,2,6]).slice(0,sig);
 for(let s=0;s<sig;s++)txt(flat?'♭':'♯',X+70+s*11,stepY(order[s])-(flat?4:0),22,'#dfe3ec',600);
 x2.save();x2.beginPath();x2.rect(X+78+sig*11,Y+108,w-92-sig*11,h-112);x2.clip();
 x2.strokeStyle='rgba(255,255,255,.35)';for(const[bi,b]of SONG.bars.entries()){if(SONG.hidden.includes(bi))continue;const px=tx(b)-24;x2.beginPath();x2.moveTo(px,bottom);x2.lineTo(px,bottom-4*gap);x2.stroke()}
 SONG.notes.forEach((n,ix)=>{const px=tx(n.t);if(px<X-20||px>X+w+20)return;const table=flat?STEPS_F:STEPS,letter=table[n.w%12],step=Math.floor(n.w/12-1)*7+letter,py=stepY(step),cur=ix==i&&t<n.e+.1;
  const natural=[0,2,4,5,7,9,11][letter],alt=((n.w%12)-natural+18)%12-6,keyAlt=altered.includes(letter)?(flat?-1:1):0;
  const color=cur?ACC:'#fff';x2.globalAlpha=k*clamp((X+w-12-px)/70,0,1)*(ix<i?.38:1);x2.fillStyle=x2.strokeStyle=color;x2.lineWidth=1.6;
  for(let s=28;s>=step;s-=2){x2.beginPath();x2.moveTo(px-14,stepY(s));x2.lineTo(px+14,stepY(s));x2.stroke()}for(let s=40;s<=step;s+=2){x2.beginPath();x2.moveTo(px-14,stepY(s));x2.lineTo(px+14,stepY(s));x2.stroke()}
  if(cur){x2.save();x2.shadowColor=ACC;x2.shadowBlur=18}
  x2.beginPath();x2.ellipse(px,py,10,7.6,-.35,0,7);if(n.beats>=1.9){x2.lineWidth=3;x2.stroke()}else x2.fill();
  const up=step<34,sx=up?px+9:px-9,ey=py+(up?-52:52);x2.lineWidth=2.2;x2.beginPath();x2.moveTo(sx,py);x2.lineTo(sx,ey);x2.stroke();
  for(let f=0;f<(n.beats<.3?2:n.beats<.8?1:0);f++){x2.beginPath();x2.moveTo(sx,ey+(up?f*9:-f*9));x2.quadraticCurveTo(sx+14,ey+(up?12+f*9:-12-f*9),sx+9,ey+(up?28+f*9:-28-f*9));x2.stroke()}
  if([.75,1.5,3].some(d=>Math.abs(n.beats-d)<.05)){x2.beginPath();x2.arc(px+17,py-4,2.8,0,7);x2.fill()}
  if(alt!=keyAlt)txt(alt>0?'♯':alt<0?'♭':'♮',px-21,py-(alt<0?4:0),22,color);
  if(cur)x2.restore();txt(noteName(n.w,flat),px,Y+280,17,color,700);
  if(n.lyr){let ls=19;x2.font=`600 ${ls}px ${FONT}`;const wd=x2.measureText(n.lyr).width;if(wd>68){ls=Math.max(11,Math.floor(ls*68/wd));x2.font=`600 ${ls}px ${FONT}`}txt(n.lyr,px,Y+312,ls,cur?'#fff':'rgba(255,255,255,.85)',600)}
  x2.globalAlpha=k});
 x2.restore();x2.save();x2.shadowColor=ACC;x2.shadowBlur=14;x2.strokeStyle=ACC;x2.lineWidth=2.5;x2.beginPath();x2.moveTo(PH,Y+114);x2.lineTo(PH,Y+296);x2.stroke();x2.restore();x2.restore()}
function legend(k){if(k<=0)return;x2.save();x2.globalAlpha=k;const X=398,Y=1210;x2.beginPath();x2.roundRect(X,Y,300,44,22);x2.fillStyle='rgba(10,12,18,.82)';x2.fill();
 for(const[dx,col,label]of[[22,css(leftColor()),'Mão esq.'],[170,ACC,'Mão dir.']]){x2.beginPath();x2.arc(X+dx,Y+22,9,0,7);x2.fillStyle=col;x2.fill();txt(label,X+dx+17,Y+23,19,'#fff',700,'left')}x2.restore()}
function cover(T,a){if(a<=0)return;x2.save();x2.globalAlpha=a;const g=x2.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(6,8,14,.35)');g.addColorStop(.5,'rgba(6,8,14,.68)');g.addColorStop(1,'rgba(6,8,14,.3)');x2.fillStyle=g;x2.fillRect(0,0,W,H);
 let size=112,lines;const words=(SONG.coverTitle||SONG.title).split(/\s+/);for(;size>40;size-=4){x2.font=`800 ${size}px ${FONT}`;lines=[''];for(const w of words){const c=(lines.at(-1)+' '+w).trim();if(x2.measureText(c).width<=620||!lines.at(-1))lines[lines.length-1]=c;else lines.push(w)}if(lines.length<=4&&lines.every(l=>x2.measureText(l).width<=620))break}
 const lh=size*1.08,y0=590-(lines.length-1)*lh/2;x2.shadowColor='rgba(0,0,0,.75)';x2.shadowBlur=26;lines.forEach((l,i)=>txt(l,W/2,y0+i*lh,size,'#fff',800));
 x2.shadowColor=ACC;x2.shadowBlur=18;x2.fillStyle=ACC;x2.fillRect(W/2-70,y0+(lines.length-1)*lh+lh*.72,140,6);x2.shadowBlur=10;x2.shadowColor='#000';
 x2.letterSpacing='6px';txt('SOLO NO SAX '+({soprano:'SOPRANO',alto:'ALTO',tenor:'TENOR',baritone:'BARÍTONO'}[SAX]||SAX.toUpperCase()),W/2,y0-lh*.95,22,ACC,700);txt('VOZ: '+(SONG.voice.toUpperCase()),W/2,y0-lh*.95+34,17,'#dde1ea',600);x2.letterSpacing='0px';const yb=y0+(lines.length-1)*lh+lh*.72+56;if(SONG.credit)txt(SONG.credit,W/2,yb,28,'#dde1ea',500);if(SONG.handle)txt(SONG.handle,W/2,yb+46,24,ACC,600);x2.restore()}
const curIdx=t=>{let i=-1;while(i+1<SONG.notes.length&&SONG.notes[i+1].t<=t)i++;return i};
function frame(T){const t=T-INTRO-LEADIN,m=clamp((T-2.3)/(INTRO-2.3),0,1),u=m<.5?4*m*m*m:1-Math.pow(-2*m+2,3)/2,i=curIdx(t),n=SONG.notes[i];
 // key travel: each key eases from the previous fingering to the current one
 const press={},sounding=n&&t<n.e+.25;if(n){const prev=SONG.notes[i-1],a=prev&&n.t-prev.e<.3?fingering(prev.w):[],b=sounding?fingering(n.w):[],k=clamp((t-n.t)/.07,0,1);
  for(const id of new Set([...a,...b]))press[id]=(a.includes(id)?1-k:0)+(b.includes(id)?k:0)}
 const env=sounding?clamp((t-n.t)/.08,0,1)*clamp((n.e+.25-t)/.25,0,1):0;
 let gp=[0,10,3],c=0,sum=[0,0,0];for(const id in press)if(KEYS[id]&&press[id]>.5){sum=add(sum,KEYS[id].c);c++}if(c)gp=add(mul(sum,1/c),[0,0,1]);
 render3d(u,T,press,gp,0);
 const bg=x2.createRadialGradient(430,700,30,360,700,850);bg.addColorStop(0,'#4a4f61');bg.addColorStop(.45,'#232631');bg.addColorStop(1,'#0c0d12');x2.fillStyle=bg;x2.fillRect(0,0,W,H);
 let q=11;const r=()=>(q=(q*16807)%2147483647)/2147483647;for(let k=0;k<18;k++){const x=r()*W,y=300+r()*900,s=14+r()*50,g=x2.createRadialGradient(x+Math.sin(T*.2+k)*8,y,s*.6,x+Math.sin(T*.2+k)*8,y,s),cl=k%3?RGB:'255,190,120';g.addColorStop(0,`rgba(${cl},${.03+r()*.05})`);g.addColorStop(1,`rgba(${cl},0)`);x2.fillStyle=g;x2.fillRect(x-s-9,y-s,s*2+18,s*2)}
 // spotlight cone and floor
 x2.save();x2.globalCompositeOperation='lighter';const cone=x2.createLinearGradient(0,0,0,1150);cone.addColorStop(0,'rgba(255,225,180,.13)');cone.addColorStop(1,'rgba(255,225,180,0)');x2.fillStyle=cone;x2.beginPath();x2.moveTo(120,0);x2.lineTo(260,0);x2.lineTo(720,1150);x2.lineTo(200,1150);x2.fill();x2.restore();
 const fy=project([SAX!='soprano'?1.5:0,-.3,0])[1],fl=x2.createLinearGradient(0,fy-60,0,H);fl.addColorStop(0,'rgba(0,0,0,0)');fl.addColorStop(.25,'rgba(30,33,44,.55)');fl.addColorStop(1,'rgba(3,3,5,.9)');x2.fillStyle=fl;x2.fillRect(0,fy-60,W,H-fy+60);
 const fp=project([SAX!='soprano'?1.8:0,-.3,0]),sg=x2.createRadialGradient(0,0,10,0,0,190);sg.addColorStop(0,'rgba(0,0,0,.7)');sg.addColorStop(1,'rgba(0,0,0,0)');x2.save();x2.translate(fp[0],fp[1]);x2.scale(1,.22);x2.fillStyle=sg;x2.fillRect(-200,-200,400,400);x2.restore();
 x2.drawImage(gl3,0,0);
 if(!LITE){bx.clearRect(0,0,90,160);bx.drawImage(gl3,0,0,90,160);bx.globalCompositeOperation='multiply';bx.drawImage(bloom,0,0);bx.drawImage(bloom,0,0);bx.globalCompositeOperation='source-over';x2.save();x2.globalCompositeOperation='lighter';x2.globalAlpha=.07;x2.drawImage(bloom,0,0,W,H)}
 // sound leaving the bell
 if(env>0&&u>.98){x2.globalAlpha=1;const e=BELL.end,d=BELL.dir;for(let k=0;k<3;k++){const p=((t*.9+k/3)%1),c0=add(e,mul(d,p*BELL.reach)),a=nrm(cross(d,[0,0,1])),b=cross(d,a),R=BELL.r*(.8+p*.8);x2.strokeStyle=`rgba(${RGB},${(1-p)*.35*env})`;x2.lineWidth=2.5;x2.beginPath();for(let s=0;s<=48;s++){const an=s/48*6.283,pt=project(add(c0,add(mul(a,Math.cos(an)*R),mul(b,Math.sin(an)*R))));s?x2.lineTo(...pt):x2.moveTo(...pt)}x2.stroke()}
  }
 // crisp outline on every finger key, names on the auxiliary ones when pressed
 if(u>.98){x2.globalCompositeOperation='source-over';x2.globalAlpha=1;x2.lineJoin='round';
  for(const id in KEYS){const k=KEYS[id],tp=k.tp;if(!tp&&!MAIN.includes(id))continue;const a=press[id]||0,on=a>.5&&sounding,col=css(keyColor(id));
   const lift=a*(tp||k.open?.3:-.2),c=add(tp?tp.c:k.c,mul(tp?tp.n:k.n,lift+(tp?.1:.05))),t=tp?nrm([tp.n[2],0,-tp.n[0]]):[k.n[2],0,-k.n[0]],w=tp?tp.w:k.r,hh=tp?tp.h:k.r,e=x=>Math.sign(x)*Math.pow(Math.abs(x),tp?.8:1);
   const pts=Array.from({length:33},(_,j)=>{const v=j/32*6.2832;return project(add(c,add(mul(t,e(Math.cos(v))*w),[0,e(Math.sin(v))*hh,0])))});
   const path=()=>{x2.beginPath();pts.forEach((p,j)=>j?x2.lineTo(...p):x2.moveTo(...p));x2.closePath()};
   path();x2.lineWidth=on?6:3;x2.strokeStyle='rgba(8,10,14,.92)';x2.stroke();
   if(on){path();x2.lineWidth=2;x2.strokeStyle='#fff';x2.stroke()}
   if(on&&tp){const xs=pts.map(p=>p[0]),pt=project(c),edge=tp.side<0?Math.min(...xs):Math.max(...xs),lx=edge+tp.side*(id=='Cs'?70:36),ly=pt[1];
    x2.beginPath();x2.moveTo(edge+tp.side*4,ly);x2.lineTo(lx-tp.side*20,ly);x2.lineWidth=2;x2.strokeStyle=col;x2.stroke();
    x2.beginPath();x2.roundRect(lx-21,ly-13,42,26,13);x2.fillStyle=col;x2.fill();x2.lineWidth=2;x2.strokeStyle='#06101a';x2.stroke();txt(tp.label,lx,ly+1,16,'#06101a',800)}}}
 x2.restore();
 const v=x2.createRadialGradient(360,640,400,360,640,880);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.62)');x2.fillStyle=v;x2.fillRect(0,0,W,H);
 panel(t,clamp((T-INTRO+.7)/.7,0,1),i);
 if(SONG.handle){x2.save();x2.globalAlpha=.65;x2.shadowColor='#000';x2.shadowBlur=8;x2.fillStyle=ACC;x2.beginPath();x2.arc(40,1232,6,0,7);x2.fill();txt(SONG.handle,56,1233,28,'#fff',700,'left');x2.restore()}
 legend(clamp((T-INTRO+.3)/.6,0,1));
 cover(T,clamp((3.1-T)/.7,0,1))}


// ---------- arranging: SATB voices from the hymn library (DH.mxl) ----------
// Reusa a extração comprovada do Soprano e Acordes CCB: extractVoices (S/A/T/B
// das 2 partes), normalizeEndings (casas 1,2 / 3 sem pular nota) e unroll
// (um verso só com coro, ou hino inteiro).
function arrange(sc, opt) {
  const lines = DH.mxl.extractVoices(sc);
  const line = lines[SaxMusic.VOICES[opt.voice]] || [];
  if (!line.length) throw Error('Esta partitura não tem a voz de ' + opt.voice + ' separada.');
  const order = DH.mxl.unroll(sc, { verseMode: opt.verseMode });
  const offsets = []; let totalBeats = 0;
  for (const e of order) { offsets.push(totalBeats); totalBeats += sc.measures[e.mi].len; }
  // letra completa (todas as vozes), por compasso+instante, casando o verso
  const lyrByKey = new Map();
  for (const ly of DH.mxl.lyricEvents(sc)) {
    const k = ly.m + '|' + ly.t.toFixed(3);
    if (!lyrByKey.has(k)) lyrByKey.set(k, []);
    lyrByKey.get(k).push(ly);
  }
  const lyricFor = (n, verse) => {
    const list = lyrByKey.get(n.m + '|' + n.t.toFixed(3)) || [];
    const ly = list.find(x => x.verse === verse) || (verse !== 1 ? list.find(x => x.verse === 1) : null);
    return ly ? ly.text + ((ly.syl === 'begin' || ly.syl === 'middle') ? '-' : '') : '';
  };
  const expand = (notes, withLyric) => {
    const byMeasure = new Map();
    for (const n of notes) { if (!byMeasure.has(n.m)) byMeasure.set(n.m, []); byMeasure.get(n.m).push(n); }
    const out = [];
    order.forEach((e, k) => {
      for (const n of byMeasure.get(e.mi) || []) {
        out.push({ tl: offsets[k] + (n.t - sc.measures[e.mi].start), d: n.d, p: n.p, fm: n.fm,
                   lyr: withLyric ? lyricFor(n, e.verse) : '' });
      }
    });
    return out.sort((a, b) => a.tl - b.tl);
  };
  const mel = expand(line, true);
  const octSel = SaxMusic.chooseOctave(mel.map(n => n.p), opt.sax, opt.transpose, opt.voice);
  const oct = octSel.shift;
  const trans = SaxMusic.SAXES[opt.sax].trans;
  // fermatas: pausa curta depois da nota, igual no som e na animação
  const holds = [...new Map(mel.filter(n => n.fm).map(n => [n.tl.toFixed(3), n])).values()];
  const sec = q => q * 60 / opt.bpm + holds.reduce((s, h) =>
    s + (q > h.tl ? Math.min(1, (q - h.tl) / (h.d || 1)) * Math.min(h.d, 1.5) * 60 / opt.bpm : 0), 0);
  let folded = 0;
  const notes = mel.map(n => {
    const wRaw = n.p + opt.transpose + oct + trans;
    const w = SaxMusic.foldWritten(wRaw, opt.sax);      // só notas extremas, se preciso
    if (w !== wRaw) folded++;
    return { t: sec(n.tl), e: sec(n.tl + n.d), beats: n.d, q: n.tl, w, m: w - trans, lyr: n.lyr };
  });
  const seen = new Set(), acc = [];
  for (const v of ['S', 'A', 'T', 'B']) {
    if (v === SaxMusic.VOICES[opt.voice]) continue;
    for (const n of expand(lines[v] || [], false)) {
      const m = n.p + opt.transpose, k = n.tl.toFixed(3) + '|' + m;
      if (seen.has(k)) continue; seen.add(k);
      acc.push({ t: sec(n.tl), e: sec(n.tl + n.d), m });
    }
  }
  return { notes, acc, fifths: SaxMusic.writtenFifths(sc.fifths, opt.sax, opt.transpose),
    voice: opt.voice, sax: opt.sax, octShift: oct, folded, beginnerRule: !!octSel.beginnerRule,
    writtenLo: Math.min(...notes.map(n => n.w)), writtenHi: Math.max(...notes.map(n => n.w)),
    bars: [...offsets.map(sec), sec(totalBeats)], hidden: [], end: sec(totalBeats),
    bpm: opt.bpm, barBeats: [...offsets, totalBeats] };
}

// ---------- som: gravações reais de saxofone + sintetizado de reserva ----------
// Gravações reais (tonejs-instruments/Karoryfer, CC-BY 3.0 — ver
// samples/saxophone/LICENCA.txt), as mesmas do aplicativo antigo. O solo é
// renderizado num buffer único (tela e vídeo leem o mesmo buffer, sincronia
// exata com as chaves): cada nota usa a gravação mais perto, com pitch-shift
// por reamostragem, sustentação em loop com crossfade e envelope sem clique.
// Abaixo da gravação mais grave (Dó#3, MIDI 49) — o barítono soa até 36 —
// esticar a gravação mais de uma oitava para baixo é o que fazia o barítono
// do aplicativo antigo soar falhado; aqui essas notas ganham, misturada em
// proporção crescente, uma fundamental sintetizada com formantes de saxofone
// e filtro passa-baixas proporcional, para o grave ficar contínuo e cheio
// sem buraco, picote nem clique. Sem os sons baixados/sem internet, o solo
// cai para o sintetizado de antes, sem travar.
const SAMPLES = { state: 'idle', data: null, promise: null, failedAt: 0 };
async function loadSamples(onProgress) {
  if (SAMPLES.state === 'ready') return true;
  if (SAMPLES.promise) return SAMPLES.promise;
  SAMPLES.state = 'loading';
  SAMPLES.promise = (async () => {
    try {
      const idx = await (await fetch('samples/saxophone/index.json')).json();
      const ac = audioCtx(), data = new Map(); let done = 0;
      const queue = [...idx.notas];
      await Promise.all(Array.from({ length: 6 }, async () => {
        while (queue.length) {
          const n = queue.shift();
          const r = await fetch('samples/saxophone/' + n.file);
          if (!r.ok) throw Error('sample ' + n.file);
          const buf = await ac.decodeAudioData(await r.arrayBuffer());
          data.set(n.midi, { data: buf.getChannelData(0).slice(), sr: buf.sampleRate });
          if (onProgress) onProgress(++done, idx.notas.length);
        }
      }));
      SAMPLES.data = data; SAMPLES.state = 'ready';
      document.body.dataset.samples = 'ready';
      return true;
    } catch (e) {
      SAMPLES.state = 'failed'; SAMPLES.failedAt = Date.now();
      document.body.dataset.samples = 'failed';
      return false;
    } finally { SAMPLES.promise = null }
  })();
  return SAMPLES.promise;
}
async function ensureSamples(onProgress) {
  if (SAMPLES.state === 'ready') return true;
  if (SAMPLES.state === 'failed' && Date.now() - SAMPLES.failedAt < 60000) return false;
  return loadSamples(onProgress);
}

async function synth(song, backing, samples) {
  const SR = 44100, len = Math.ceil((song.end + INTRO + LEADIN + 2.4) * SR), buf = new Float32Array(len);
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1;
  const bright = { soprano: 1.3, alto: 1, tenor: .74, baritone: .52 }[song.sax];
  const formant = f0 => { const f = f0 / bright; return .25 + 1.3 * Math.exp(-(((f - 650) / 420) ** 2)) + .8 * Math.exp(-(((f - 1500) / 600) ** 2)) + .25 * Math.exp(-(((f - 2900) / 900) ** 2)) };
  const TAB = 2048, sine = Float32Array.from({ length: TAB }, (_, i) => Math.sin(i / TAB * 2 * Math.PI));
  // caráter por saxofone sobre a mesma gravação: filtro passa-baixas de
  // 1 polo misturado ao sinal seco (soprano com presença, barítono escuro)
  const carater = { soprano: { fc: 9500, mix: .12, pres: .45, gain: .95 },
                    alto:     { fc: 6800, mix: .30, pres: .12, gain: 1 },
                    tenor:    { fc: 5000, mix: .55, pres: 0,   gain: 1.05 },
                    baritone: { fc: 3400, mix: .78, pres: 0,   gain: 1.12 } }[song.sax];
  const sampleMidis = samples ? [...samples.keys()].sort((a, b) => a - b) : [];
  const lowest = sampleMidis[0] ?? 49;
  let count = 0;
  for (const n of song.notes) {
    const f = 440 * 2 ** ((n.m - 69) / 12);
    const dur = n.e - n.t + .14, N = dur * SR | 0, at = (n.t + INTRO + LEADIN) * SR | 0;
    // fundamental sintetizada: solo inteiro no modo reserva; só reforço
    // proporcional nas notas abaixo da gravação mais grave (barítono grave)
    const abaixo = samples ? Math.max(0, lowest - n.m) : 0;
    const synthMix = !samples ? 1 : Math.min(.62, abaixo * .055);
    let table = null, mx = 1;
    if (synthMix > 0) {
      const H = Math.min(22, Math.floor(9000 / f)); table = new Float32Array(TAB);
      for (let h = 1; h <= H; h++) { const a = formant(h * f) / Math.pow(h, .95), ph = h * h * 97;
        for (let i = 0; i < TAB; i++) table[i] += a * sine[(i * h + ph) % TAB] }
      mx = 0; for (const v of table) mx = Math.max(mx, Math.abs(v));
    }
    // gravação mais perto + sustentação em loop com crossfade (a gravação tem
    // ~6,3s sustentados; nota longa não acaba antes nem clica na emenda)
    let src = null, rate = 1, loopA = 0, loopB = 0, xfade = 0;
    if (samples) {
      const near = sampleMidis.reduce((a, b) => Math.abs(b - n.m) < Math.abs(a - n.m) ? b : a);
      src = samples.get(near); rate = 2 ** ((n.m - near) / 12) * src.sr / SR;
      loopA = 2.2 * src.sr; loopB = Math.min(4.9 * src.sr, src.data.length - .4 * src.sr);
      xfade = .35 * src.sr;
    }
    const interp = pos => { const k = Math.floor(pos), fr = pos - k;
      const a = src.data[Math.min(k, src.data.length - 1)], b = src.data[Math.min(k + 1, src.data.length - 1)];
      return a + (b - a) * fr };
    const sampleAt = pos => {
      if (pos <= loopB - xfade) return interp(pos);
      const cyc = (pos - (loopB - xfade)) % (loopB - xfade - loopA), q = loopA + cyc;
      if (cyc >= xfade) return interp(q);
      const c = cyc / xfade;   // crossfade de potência igual na emenda
      return interp(loopB - xfade + cyc) * Math.cos(c * Math.PI / 2) + interp(q) * Math.sin(c * Math.PI / 2);
    };
    // anti-aliasing ao subir a altura e escurecimento proporcional ao descer
    const fc = Math.min(carater.fc, rate > 1 ? 15000 / rate : carater.fc);
    const alpha = 1 - Math.exp(-2 * Math.PI * fc / SR);
    let ph = 0, lp = 0, lpN = 0;
    for (let i = 0; i < N && at + i < len; i++) {
      const s = i / SR;
      const env = Math.min(1, s / .035) * Math.min(1, (dur - s) / .12);
      let v = 0;
      if (src) {
        const raw = sampleAt(i * rate);
        lp += alpha * (raw - lp);
        v += (raw * (1 - carater.mix) + lp * carater.mix + (raw - lp) * carater.pres)
             * .78 * carater.gain * (1 - synthMix * .55);
      }
      if (table) {
        const vib = 1 + .0055 * Math.sin(2 * Math.PI * 5.2 * s) * Math.min(1, Math.max(0, (s - .35) / .4));
        const scoop = 1 - .012 * Math.exp(-s * 40);
        ph = (ph + f * vib * scoop * TAB / SR) % TAB;
        const k = ph | 0, tv = table[k] + (table[(k + 1) % TAB] - table[k]) * (ph - k);
        const noise = rnd(); lpN += .25 * (noise - lpN);
        v += (tv / mx * .42 + (noise - lpN) * (.018 + .05 * Math.exp(-s * 30))) * synthMix;
      }
      buf[at + i] += v * env;
    }
    if (++count % 10 == 0) await new Promise(r => setTimeout(r));
  }
  if (backing) for (const n of song.acc) {
    const f = 440 * 2 ** ((n.m - 69) / 12), dur = n.e - n.t + .12, N = dur * SR | 0, at = (n.t + INTRO + LEADIN) * SR | 0;
    for (let i = 0; i < N && at + i < len; i++) { const s = i / SR, p = 2 * Math.PI * f * s;
      const env = Math.min(1, s / .09) * Math.min(1, (dur - s) / .12);
      buf[at + i] += (Math.sin(p) + .3 * Math.sin(2 * p) + .12 * Math.sin(3 * p)) * env * .038 }
    if (++count % 25 == 0) await new Promise(r => setTimeout(r));
  }
  const wet = buf.slice();
  for (const [d, g] of [[.037, .2], [.061, .17], [.097, .13], [.149, .1], [.233, .07], [.347, .045]]) {
    const k = d * SR | 0; for (let i = k; i < len; i++) wet[i] += g * buf[i - k];
  }
  let max = 1e-9; for (const v of wet) max = Math.max(max, Math.abs(v));
  for (let i = 0; i < len; i++) wet[i] *= .85 / max;
  return { data: wet, sr: SR };
}

// ---------- interface ----------
const $ = id => document.getElementById(id);
let score = null, catalog = [], curHymn = null, AC = null, dest = null, gain = null,
    source = null, synthBuf = null, userBuf = null, playing = false, pos = 0, startAt = 0,
    rec = null, recorded = null, version = 0;
const status = m => $('status').textContent = m;
const store = { get() { try { return JSON.parse(localStorage.getItem('sax3d') || '{}') } catch { return {} } },
  set() { try { localStorage.setItem('sax3d', JSON.stringify({ handle: $('handle').value, color: $('color').value, sax: $('sax').value, voice: $('voice').value, view: $('view').value, verse: $('verse').value, lite: $('lite').checked })) } catch {} } };
const total = () => SONG ? INTRO + LEADIN + SONG.end + 1.8 : 0;
/* Pro: hinos 51–480 sem Pro tocam só a prévia — 15s de música depois da capa
   (INTRO+LEADIN não contam). Vale para qualquer voz/saxofone e para a
   gravação: o vídeo de um hino em prévia grava só a prévia. */
const previewLimit = () => window.SaxPro ? SaxPro.previewLimit(curHymn && curHymn.n) : Infinity;
const previewEnd = () => { const lim = previewLimit(); return lim === Infinity ? Infinity : INTRO + LEADIN + lim };
const inPreview = () => previewLimit() !== Infinity && previewEnd() < total();
function setColor(hex) { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); ACC = hex; ACCV = c.map(v => v / 255); RGB = c.join(',') }
function audioCtx() { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); gain = AC.createGain(); gain.connect(AC.destination); if (AC.createMediaStreamDestination) { dest = AC.createMediaStreamDestination(); gain.connect(dest) } } return AC }
function texts() { if (!SONG) return; const t = $('title').value.trim() || 'Sem título';
  SONG.coverTitle = t; SONG.title = (curHymn ? String(curHymn.n).padStart(3, '0') + ' — ' : '') + t;
  SONG.credit = $('credit').value.trim(); SONG.handle = $('handle').value.trim(); draw() }
function draw() { if (SONG) { const t = now(); frame(t); $('seek').max = Math.min(total(), previewEnd()); $('seek').value = t;
  $('time').textContent = `${fmt(t)} / ${fmt(total())}` + (inPreview() ? ' · prévia 0:15' : '') } }
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const now = () => playing ? Math.max(0, AC.currentTime - startAt) : pos;
function stop() { if (playing) { pos = now(); playing = false } try { source?.stop() } catch {} source = null; $('play').textContent = 'Tocar' }
async function build() {
  const v = ++version; stop(); pos = 0; synthBuf = null; recorded = null; $('save').hidden = true; $('share').hidden = true;
  try {
    if ($('sax').value != SAX || !meshes.length) buildSax($('sax').value);
    const a = arrange(score, { sax: $('sax').value, voice: $('voice').value, transpose: +$('transpose').value,
      bpm: +$('bpm').value || 72, verseMode: $('verse').value });
    SONG = { ...a }; texts();
    document.body.dataset.ready = '0';
    status('Preparando o som real do saxofone…');
    const real = await ensureSamples((d, t) => { if (v === version) status(`Baixando os sons do saxofone… ${d}/${t}`) });
    if (v != version) return;
    const s = await synth(a, $('backing').checked, real ? SAMPLES.data : null); if (v != version) return;
    document.body.dataset.sound = real ? 'real' : 'synth';
    synthBuf = audioCtx().createBuffer(1, s.data.length, s.sr); synthBuf.copyToChannel(s.data, 0);
    document.body.dataset.ready = '1';
    document.body.dataset.notes = a.notes.length;
    document.body.dataset.written = a.writtenLo + '-' + a.writtenHi;
    document.body.dataset.oct = a.octShift;
    status(`Pronto: ${a.notes.length} notas no solo` + (a.beginnerRule ? ' (tenor uma oitava abaixo, para iniciantes)' : a.octShift ? ` (oitava ${a.octShift > 0 ? '+' : ''}${a.octShift / 12} para caber na digitação)` : '')
      + (real ? ' Som real de saxofone' : ' Som sintetizado — os sons reais não baixaram; toque em “Baixar sons do sax (offline)”')
      + (a.folded ? `; ${a.folded} nota(s) extrema(s) dobraram de oitava` : '') + '.'
      + (inPreview() ? ' Prévia grátis de 15 segundos — o hino completo é Pro ⭐.' : ''));
    draw();
  } catch (e) { status('Não foi possível preparar: ' + e.message) }
}
async function play() {
  if (!SONG) return; const ac = audioCtx(); await ac.resume();
  if (pos >= total() - .05) pos = 0;
  else if (inPreview() && pos >= previewEnd() - .05) pos = 0;   // rever a prévia do início
  source = ac.createBufferSource(); const user = userBuf && $('useUser').checked;
  if (user) { source.buffer = userBuf; const when = INTRO + LEADIN - (+$('offset').value || 0);
    source.connect(gain); source.start(ac.currentTime + .06 + Math.max(0, when - pos), Math.max(0, pos - when)) }
  else { if (!synthBuf) { status('O som ainda está sendo preparado.'); return }
    source.buffer = synthBuf; source.connect(gain); source.start(ac.currentTime + .06, pos) }
  // relógio único: som e animação leem o mesmo startAt (sincronia chave/som)
  startAt = ac.currentTime + .06 - pos; playing = true; $('play').textContent = 'Pausar';
}
let lastDraw = 0;
/* fim da reprodução/prévia: chamado pelo loop de desenho E por um vigia de
   timer — em aba oculta o requestAnimationFrame para, mas o áudio e a
   gravação continuam, e a prévia não pode vazar por isso */
function checkEnd() {
  if (!playing) return false;
  const end = Math.min(total(), previewEnd());
  if (now() < end) return false;
  const wasPreview = inPreview() && end < total(), wasRec = rec?.state == 'recording';
  stop(); pos = end; if (wasRec) rec.stop(); draw();
  if (wasPreview) {
    status('Fim da prévia gratuita de 15 segundos. O hino completo é Pro ⭐.');
    document.body.dataset.previewStopped = '1';
    if (window.SaxPro) SaxPro.open('preview');
  }
  return true;
}
setInterval(checkEnd, 200);
function loop(ts) {
  if (playing && !checkEnd() && (!LITE || ts - lastDraw >= 33)) { lastDraw = ts; draw() }
  requestAnimationFrame(loop);
}
function loadScore(buf, meta) {
  try {
    score = DH.mxl.parseScore(DH.xml.loadMusicXML(buf));
    curHymn = meta.hymn || null;
    $('title').value = meta.title || score.title || 'Sem título';
    $('credit').value = meta.author || score.composer || '';
    $('bpm').value = Math.round(score.tempo || 72); $('transpose').value = 0;
    userBuf = null; $('audio').value = ''; $('useUser').checked = false;
    $('curHymn').textContent = (curHymn ? `Hino ${String(curHymn.n).padStart(3, '0')} — ${curHymn.title}` : 'Partitura enviada por você')
      + (window.SaxPro && curHymn && SaxPro.isPreviewHymn(curHymn.n) ? ' 🔒 prévia' : '');
    return build();
  } catch (e) { status('Não consegui abrir: ' + e.message) }
}
async function openHymn(n) {
  const h = catalog.find(x => x.n === n) || { n, file: String(n).padStart(3, '0') + '.mxl', title: 'Hino ' + n, author: '' };
  status('Carregando o Hino ' + String(n).padStart(3, '0') + '…');
  try {
    const r = await fetch('hinos/' + h.file); if (!r.ok) throw Error('arquivo não encontrado');
    await loadScore(await r.arrayBuffer(), { hymn: h, title: h.title, author: h.author });
  } catch (e) { status('Não foi possível abrir o hino: ' + e.message) }
}
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function renderCatalog(q) {
  const nq = norm(q);
  $('hymnList').innerHTML = catalog
    .filter(h => !nq || String(h.n).includes(nq) || norm(h.title).includes(nq) || norm(h.author).includes(nq))
    .map(h => `<button class="hymnrow" data-n="${h.n}"><b>${String(h.n).padStart(3, '0')}</b><span>${esc(h.title)}</span><span class="a">${esc(h.author || '')}</span><span class="lock">${window.SaxPro && SaxPro.isPreviewHymn(h.n) ? '🔒' : ''}</span></button>`)
    .join('') || '<p id="status">Nenhum hino encontrado.</p>';
  for (const b of $('hymnList').querySelectorAll('.hymnrow'))
    b.onclick = () => { $('hymnModal').classList.remove('show'); openHymn(+b.dataset.n) };
}
$('openHymns').onclick = () => { $('hymnModal').classList.add('show'); renderCatalog($('hymnSearch').value); $('hymnSearch').focus() };
$('hymnSearch').oninput = e => renderCatalog(e.target.value);
$('closeHymns').onclick = () => $('hymnModal').classList.remove('show');
$('hymnModal').addEventListener('click', e => { if (e.target === $('hymnModal')) $('hymnModal').classList.remove('show') });
$('offline').onclick = async () => {
  const b = $('offline'); b.disabled = true; let ok = 0;
  for (const h of catalog) { try { const r = await fetch('hinos/' + h.file); if (r.ok) ok++ } catch {}
    if (ok % 20 === 0) $('offlineMsg').textContent = ok + ' / ' + catalog.length }
  $('offlineMsg').textContent = ok + ' de ' + catalog.length + ' hinos salvos para uso offline.';
  b.disabled = false;
};
$('samplesBtn').onclick = async () => {
  const b = $('samplesBtn'); b.disabled = true;
  $('samplesMsg').textContent = 'Baixando os sons do saxofone…';
  SAMPLES.failedAt = 0;
  const ok = SAMPLES.state === 'ready' ? true
    : await loadSamples((d, t) => $('samplesMsg').textContent = `Baixando os sons do saxofone… ${d}/${t}`);
  // garante os arquivos no cache do service worker para o uso offline
  if (ok && SAMPLES.data) {
    try { const idx = await (await fetch('samples/saxophone/index.json')).json();
      for (const n of idx.notas) await fetch('samples/saxophone/' + n.file); } catch {}
  }
  $('samplesMsg').textContent = ok ? 'Sons reais do saxofone baixados — funcionam offline.'
    : 'Não consegui baixar os sons agora (sem internet?). O som sintetizado continua funcionando.';
  b.disabled = false;
  if (ok && score) build();
};
$('file').onchange = async e => { const f = e.target.files[0];
  if (f) await loadScore(await f.arrayBuffer(), { title: f.name.replace(/\.\w+$/, '') }); e.target.value = '' };
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', async e => { e.preventDefault(); const f = e.dataTransfer.files[0];
  if (f) loadScore(await f.arrayBuffer(), { title: f.name.replace(/\.\w+$/, '') }) });
$('play').onclick = () => { if (rec?.state == 'recording') return; playing ? stop() : play() };
$('restart').onclick = async () => { if (rec?.state == 'recording') return; stop(); pos = 0; draw(); await play() };
$('seek').oninput = e => { if (rec?.state == 'recording') return; const was = playing; stop();
  pos = Math.min(+e.target.value, previewEnd()); draw(); if (was) play() };
for (const id of ['title', 'credit', 'handle']) $(id).oninput = () => { texts(); store.set() };
$('sax').onchange = $('voice').onchange = $('verse').onchange = () => { store.set(); score && build() };
$('view').onchange = e => { VIEW = e.target.value; store.set(); draw() };
$('lite').onchange = e => { LITE = e.target.checked; store.set(); draw() };
$('color').oninput = e => { setColor(e.target.value); store.set(); draw() };
for (const b of document.querySelectorAll('[data-color]'))
  b.onclick = () => { $('color').value = b.dataset.color; $('color').oninput({ target: $('color') }) };
$('transpose').onchange = () => score && build();
$('bpm').onchange = () => score && build();
$('backing').onchange = () => score && build();
$('audio').onchange = async e => { const f = e.target.files[0]; if (!f) return;
  try { userBuf = await audioCtx().decodeAudioData(await f.arrayBuffer()); $('useUser').checked = true;
    status('Áudio carregado. Ajuste o início da música se precisar.') }
  catch { status('Este áudio não abriu. Tente um MP3 ou WAV.') } };
/* Duração real nos metadados do vídeo gravado: o MediaRecorder do Chrome
   escreve a duração do mdhd em milissegundos ignorando o timescale da
   faixa (ex.: 36441 com timescale 48000 = 0,76s para o player), e galeria/
   TikTok leem o vídeo como se tivesse poucos segundos — mesmo defeito do
   Hinário Fingerstyle. Ao terminar, reescrevemos a duração medida da
   gravação nas caixas mvhd/tkhd/mdhd do MP4 (cada uma no seu timescale) e
   no elemento Duration do WebM. Vale para Salvar e Compartilhar (mesmo blob). */
async function fixMp4Duration(blob, sec) {
  try {
    const buf = new Uint8Array(await blob.arrayBuffer());
    const dv = new DataView(buf.buffer);
    const typeAt = o => String.fromCharCode(buf[o], buf[o + 1], buf[o + 2], buf[o + 3]);
    let movieTs = 1000;
    for (let i = 0; i + 24 < buf.length; i++)
      if (typeAt(i + 4) === 'mvhd') { movieTs = buf[i + 8] === 0 ? dv.getUint32(i + 20) : dv.getUint32(i + 28); break }
    (function walk(start, end) {
      let o = start;
      while (o + 8 <= end) {
        let size = dv.getUint32(o); const type = typeAt(o + 4);
        if (size === 1) size = Number(dv.getBigUint64(o + 8)); else if (size === 0) size = end - o;
        if (size < 8 || o + size > end + 8) break;
        if (type === 'mvhd' || type === 'mdhd') {
          const v = buf[o + 8];
          if (v === 0) { const ts = dv.getUint32(o + 20); if (ts) dv.setUint32(o + 24, Math.round(sec * ts)) }
          else { const ts = dv.getUint32(o + 28); if (ts) dv.setBigUint64(o + 32, BigInt(Math.round(sec * ts))) }
        } else if (type === 'tkhd') {
          const v = buf[o + 8];
          if (v === 0) dv.setUint32(o + 28, Math.round(sec * movieTs));
          else dv.setBigUint64(o + 36, BigInt(Math.round(sec * movieTs)));
        } else if (['moov', 'trak', 'mdia'].includes(type)) walk(o + 8, o + size);
        o += size;
      }
    })(0, buf.length);
    return new Blob([buf], { type: blob.type });
  } catch { return blob }
}
async function fixWebmDuration(blob, sec) {
  try {
    const buf = new Uint8Array(await blob.arrayBuffer());
    const dv = new DataView(buf.buffer);
    /* lê um elemento EBML: id (com os bits de marca) + tamanho (vint) */
    const readEl = o => {
      if (o >= buf.length) return null;
      let len = 1; while (len <= 4 && !(buf[o] & (0x80 >> (len - 1)))) len++;
      if (len > 4 || o + len > buf.length) return null;
      let id = 0; for (let i = 0; i < len; i++) id = id * 256 + buf[o + i];
      const so = o + len; let slen = 1; while (slen <= 8 && !(buf[so] & (0x80 >> (slen - 1)))) slen++;
      if (slen > 8 || so + slen > buf.length) return null;
      let size = buf[so] & (0xFF >> slen), unknown = size === (0xFF >> slen);
      for (let i = 1; i < slen; i++) { size = size * 256 + buf[so + i]; unknown = unknown && buf[so + i] === 0xFF }
      return { id, size: unknown ? -1 : size, head: len + slen, sizeOff: so, sizeLen: slen, data: so + slen };
    };
    const SEGMENT = 0x18538067, INFO = 0x1549A966, DURATION = 0x4489, TSSCALE = 0x2AD7B1;
    let seg = null, info = null, durEl = null, scale = 1e6;   // TimestampScale padrão: 1ms
    for (let o = 0, el; (el = readEl(o)) && o < buf.length;) {
      if (el.id === SEGMENT) { seg = el; o = el.data; continue }
      if (seg && el.id === INFO) {
        info = el;
        for (let p = el.data, ch; p < el.data + el.size && (ch = readEl(p));) {
          if (ch.id === DURATION) durEl = ch;
          if (ch.id === TSSCALE) { scale = 0; for (let i = 0; i < ch.size; i++) scale = scale * 256 + buf[ch.data + i] }
          p = ch.data + Math.max(0, ch.size);
        }
        break;
      }
      if (el.size < 0) break;
      o = el.data + el.size;
    }
    if (!info) return blob;
    const value = sec * 1e9 / scale;                    // Duration é em unidades de TimestampScale
    if (durEl) {                                        // já existe: reescreve no lugar
      if (durEl.size === 8) dv.setFloat64(durEl.data, value);
      else if (durEl.size === 4) dv.setFloat32(durEl.data, value);
      else return blob;
      return new Blob([buf], { type: blob.type });
    }
    /* não existe (caso do MediaRecorder): insere Duration float64 no fim do
       Info e ajusta os tamanhos de Info e Segment (se não forem "unknown") */
    const ins = new Uint8Array(11);
    ins[0] = 0x44; ins[1] = 0x89; ins[2] = 0x88;
    new DataView(ins.buffer).setFloat64(3, value);
    const at = info.data + info.size;
    const out = new Uint8Array(buf.length + ins.length);
    out.set(buf.subarray(0, at)); out.set(ins, at); out.set(buf.subarray(at), at + ins.length);
    const odv = new DataView(out.buffer);
    const bump = el => {                                // soma 11 ao tamanho, se couber no vint
      if (!el || el.size < 0) return true;
      const max = Math.pow(2, 7 * el.sizeLen) - 2;
      if (el.size + ins.length > max) return false;
      let v = el.size + ins.length;
      for (let i = el.sizeLen - 1; i >= 0; i--) { out[el.sizeOff + i] = v & 0xFF; v = Math.floor(v / 256) }
      out[el.sizeOff] |= 0x80 >> (el.sizeLen - 1);
      return true;
    };
    if (!bump(info) || !bump(seg)) return blob;
    return new Blob([out], { type: blob.type });
  } catch { return blob }
}
$('record').onclick = async () => {
  if (rec?.state == 'recording') { rec.onstop = null; rec.stop(); stop(); $('record').textContent = 'Gravar vídeo'; status('Gravação cancelada.'); return }
  if (!SONG || (!synthBuf && !userBuf)) return;
  if (!window.MediaRecorder || !out.captureStream) { status('Este navegador não grava o vídeo. Use o Chrome.'); return }
  stop(); pos = 0; draw(); audioCtx();
  const tracks = [...out.captureStream(30).getVideoTracks(), ...(dest ? dest.stream.getAudioTracks() : [])];
  const type = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm']
    .find(t => MediaRecorder.isTypeSupported(t));
  const chunks = []; rec = new MediaRecorder(new MediaStream(tracks), { mimeType: type, videoBitsPerSecond: 8e6 });
  let recT0 = 0;
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  rec.onstop = async () => {
    const sec = Math.max(.1, (performance.now() - recT0) / 1000);
    let blob = new Blob(chunks, { type });
    blob = type.startsWith('video/mp4') ? await fixMp4Duration(blob, sec) : await fixWebmDuration(blob, sec);
    recorded = { blob, ext: type.startsWith('video/mp4') ? 'mp4' : 'webm' };
    $('save').hidden = false; $('share').hidden = !navigator.canShare;
    $('record').textContent = 'Gravar vídeo';
    status(`Vídeo gravado (${(recorded.blob.size / 1e6).toFixed(1)} MB). Salve ou compartilhe.`) };
  recT0 = performance.now(); rec.start(1000); $('record').textContent = 'Cancelar gravação'; $('save').hidden = true; $('share').hidden = true;
  status('Gravando em tempo real, do início. Deixe esta aba aberta e visível.'
    + (inPreview() ? ' Neste hino, a gravação é só da prévia de 15 segundos (Pro grava completo).' : ''));
  await play();
};
const videoName = () => (SONG.title.replace(/[^\p{L}\p{N} ._-]/gu, '').trim() || 'solo') + '.' + recorded.ext;
$('save').onclick = () => { if (!recorded) return;
  const a = document.createElement('a'); a.href = URL.createObjectURL(recorded.blob);
  a.download = videoName(); a.click(); status('Vídeo salvo.') };
$('share').onclick = async () => { if (!recorded) return;
  const file = new File([recorded.blob], videoName(), { type: recorded.blob.type });
  try { await navigator.share({ files: [file], title: SONG.title }) }
  catch (e) { if (e.name !== 'AbortError') status('Não foi possível compartilhar. Use Salvar vídeo.') } };
/* PDF da partitura transposta: recurso Pro (qualquer hino) */
$('pdfBtn').onclick = () => {
  if (!SONG) return;
  if (window.SaxPro && !SaxPro.guard('pdf')) return;
  try {
    const blob = SaxPdf.generate(SONG, { title: SONG.title, credit: SONG.credit });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = (SONG.title.replace(/[^\p{L}\p{N} ._-]/gu, '').trim() || 'partitura') +
      ' - sax ' + SONG.sax + ' ' + SONG.voice + '.pdf';
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    status('PDF da partitura gerado (' + Math.round(blob.size / 1024) + ' KB).');
  } catch (e) { status('Não foi possível gerar o PDF: ' + e.message) }
};
/* ao ativar o Pro: some o selo, a lista perde os cadeados e o hino atual
   continua de onde a prévia parou (botão Tocar) */
if (window.SaxPro) SaxPro.onUnlock(() => {
  renderCatalog($('hymnSearch').value);
  if (curHymn) $('curHymn').textContent = `Hino ${String(curHymn.n).padStart(3, '0')} — ${curHymn.title}`;
  status('Pro ativo ✓ Os 480 hinos estão liberados. Toque em Tocar para continuar.');
  draw();
});
window.SaxDebug = { buffer: () => synthBuf, song: () => SONG, samples: () => SAMPLES.state };
let installPrompt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; $('install').hidden = false });
$('install').onclick = async () => { if (installPrompt) { installPrompt.prompt(); installPrompt = null; $('install').hidden = true } };
(async () => {
  const q = new URLSearchParams(location.search), s = store.get();
  if (s.handle) $('handle').value = s.handle;
  if (s.color) $('color').value = s.color;
  for (const id of ['sax', 'voice', 'view', 'verse']) if (s[id]) $(id).value = s[id];
  // modo leve: automático em aparelho fraco, sempre trocável no botão
  const weak = (navigator.hardwareConcurrency || 8) <= 4 && matchMedia('(pointer:coarse)').matches
    || (navigator.deviceMemory && navigator.deviceMemory <= 2);
  $('lite').checked = s.lite !== undefined ? s.lite : !!weak;
  LITE = $('lite').checked; VIEW = $('view').value;
  if (q.get('sax')) $('sax').value = q.get('sax');
  if (q.get('voice')) $('voice').value = q.get('voice');
  if (q.get('view')) { $('view').value = q.get('view'); VIEW = q.get('view') }
  if (q.get('verse')) $('verse').value = q.get('verse');
  if (q.get('lite')) { $('lite').checked = q.get('lite') === '1'; LITE = $('lite').checked }
  buildSax($('sax').value); setColor($('color').value);
  try { await document.fonts.load('800 40px "DM Sans"') } catch {}
  try { catalog = await (await fetch('hinos/index.json')).json() } catch {}
  if (!Array.isArray(catalog) || !catalog.length)
    catalog = Array.from({ length: 480 }, (_, i) => ({ n: i + 1, file: String(i + 1).padStart(3, '0') + '.mxl', title: 'Hino ' + (i + 1), author: '' }));
  await openHymn(Math.min(480, Math.max(1, +q.get('hino') || 1)));
  if (q.get('t')) { pos = Math.min(total(), +q.get('t') || 0); draw() }
  if (q.get('hinos')) $('openHymns').onclick();
  requestAnimationFrame(loop);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http'))
    navigator.serviceWorker.register('sw.js').catch(() => {});
})();
