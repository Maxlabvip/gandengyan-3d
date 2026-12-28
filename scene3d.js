/* 干瞪眼 3D 牌室：自带的迷你 WebGL2 引擎，四位对手是代码搭建的卡通 3D 人物。整段放在一个块里，避免和游戏变量重名。不支持 WebGL2 时自动退回 2D 牌桌。 */
{
/* 迷你 3D 引擎：低多边形网格、一盏带阴影的主光、最多 8 盏台灯。不依赖任何库。 */
const M4={
 id:()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
 mul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
 t:(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],
 s:(x,y=x,z=x)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1],
 rx(a){const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},
 ry(a){const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},
 rz(a){const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]},
 chain:(...m)=>m.reduce((a,b)=>M4.mul(a,b)),
 persp(f,asp,n,r){const t=1/Math.tan(f/2);return[t/asp,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0]},
 ortho:(w,n,f)=>[1/w,0,0,0,0,1/w,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1],
 look(e,t){const n=(a)=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const z=n([e[0]-t[0],e[1]-t[1],e[2]-t[2]]),r=n(x([0,1,0],z)),u=x(z,r);return[r[0],u[0],z[0],0,r[1],u[1],z[1],0,r[2],u[2],z[2],0,-d(r,e),-d(u,e),-d(z,e),1]},
 pt(m,p){const w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[0,1,2].map(i=>(m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i])/w).concat(w)}
};
const lin=h=>[h>>16&255,h>>8&255,h&255].map(v=>Math.pow(v/255,2.2));
/* 网格搭建器。颜色后可带发光强度 e。 */
class Build{
 constructor(){this.v=[];this.m=M4.id()}
 at(m,f){const o=this.m;this.m=M4.mul(o,m);f(this);this.m=o;return this}
 p(x,y,z,a,b,c,k,e){const m=this.m;let nx=m[0]*a+m[4]*b+m[8]*c,ny=m[1]*a+m[5]*b+m[9]*c,nz=m[2]*a+m[6]*b+m[10]*c;const l=Math.hypot(nx,ny,nz)||1;
  this.v.push(m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14],nx/l,ny/l,nz/l,k[0],k[1],k[2],e)}
 grid(P,nu,nv,k,e){for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=P[j*(nu+1)+i],b=P[j*(nu+1)+i+1],c=P[(j+1)*(nu+1)+i+1],d=P[(j+1)*(nu+1)+i];for(const q of[a,b,c,a,c,d])this.p(...q,k,e)}}
 ball(x,y,z,rx,ry,rz,c,e=0,n=14){const k=lin(c),P=[],nv=n>>1;for(let j=0;j<=nv;j++)for(let i=0;i<=n;i++){const v=(j/nv-.5)*Math.PI,u=i/n*Math.PI*2,a=Math.cos(v)*Math.cos(u),b=Math.sin(v),d=Math.cos(v)*Math.sin(u);P.push([x+a*rx,y+b*ry,z+d*rz,a/rx,b/ry,d/rz])}this.grid(P,n,nv,k,e);return this}
 quad(a,b,c,d,n,k,e){for(const q of[a,b,c,a,c,d])this.p(...q,...n,k,e)}
 box(x,y,z,w,h,d,c,r=0,e=0){const k=lin(c),X=w/2,Y=h/2,Z=d/2;r=Math.min(r,X,Y,Z);
  if(!r){for(const[ax,s]of[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]]){const n=[0,0,0];n[ax]=s;const H=[X,Y,Z],u=(ax+1)%3,v=(ax+2)%3,f=(i,j)=>{const o=[0,0,0];o[ax]=s*H[ax];o[u]=i*H[u];o[v]=j*H[v];return[x+o[0],y+o[1],z+o[2]]};this.quad(f(-1,-1),f(1,-1),f(1,1),f(-1,1),n,k,e)}return this}
  const U=[],V=[],S=3;for(let q=0;q<4;q++)for(let i=0;i<=S;i++)U.push([(q+i/S)*Math.PI/2,q==0||q==3?1:-1,q<2?1:-1]);U.push([0,1,1]);for(let h2=0;h2<2;h2++)for(let i=0;i<=S;i++)V.push([(h2-1+i/S)*Math.PI/2,h2?1:-1]);
  const P=[];for(const[v,sy]of V)for(const[u,sx,sz]of U){const a=Math.cos(v)*Math.cos(u),b=Math.sin(v),g=Math.cos(v)*Math.sin(u);P.push([x+sx*(X-r)+a*r,y+sy*(Y-r)+b*r,z+sz*(Z-r)+g*r,a,b,g])}
  this.grid(P,U.length-1,V.length-1,k,e);for(const s of[1,-1])this.quad([x-X+r,y+s*Y,z-Z+r],[x+X-r,y+s*Y,z-Z+r],[x+X-r,y+s*Y,z+Z-r],[x-X+r,y+s*Y,z+Z-r],[0,s,0],k,e);return this}
 cyl(x,y,z,r0,r1,h,c,e=0,n=14){const k=lin(c);for(let i=0;i<n;i++){const a=i/n*6.28319,b=(i+1)/n*6.28319,A=[Math.cos(a),Math.sin(a)],B=[Math.cos(b),Math.sin(b)],s=(r0-r1)/h,y0=y-h/2,y1=y+h/2;
  const q=(d,r,yy)=>[x+d[0]*r,yy,z+d[1]*r,d[0],s,d[1]];for(const o of[q(A,r0,y0),q(B,r0,y0),q(B,r1,y1),q(A,r0,y0),q(B,r1,y1),q(A,r1,y1)])this.p(...o,k,e);
  for(const o of[[x,y1,z],[x+A[0]*r1,y1,z+A[1]*r1],[x+B[0]*r1,y1,z+B[1]*r1]])this.p(...o,0,1,0,k,e);for(const o of[[x,y0,z],[x+A[0]*r0,y0,z+A[1]*r0],[x+B[0]*r0,y0,z+B[1]*r0]])this.p(...o,0,-1,0,k,e)}return this}
 ring(x,y,z,R,r,c,a0=0,a1=6.28319,n=16,ry=R){const k=lin(c),P=[];for(let j=0;j<=6;j++)for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,t=j/6*6.28319,q=Math.cos(t);P.push([x+Math.cos(a)*(R+q*r),y+Math.sin(a)*(ry+q*r),z+Math.sin(t)*r,Math.cos(a)*q,Math.sin(a)*q,Math.sin(t)])}this.grid(P,n,6,k,0);return this}
 sky(z,w,y0,y1,c0,c1){const a=lin(c0),b=lin(c1),q=(x,y,k)=>this.p(x,y,z,0,0,1,k,1);q(-w,y0,a);q(w,y0,a);q(w,y1,b);q(-w,y0,a);q(w,y1,b);q(-w,y1,b);return this}
}
class Engine{
 constructor(cv){this.cv=cv;const g=this.g=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:false});if(!g)throw Error('no webgl2');
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;\n'+s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o};
  const pr=(v,f)=>{const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,v));g.attachShader(p,sh(g.FRAGMENT_SHADER,f));g.bindAttribLocation(p,0,'p');g.bindAttribLocation(p,1,'n');g.bindAttribLocation(p,2,'c');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));const u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i).name.replace('[0]','');u[a]=g.getUniformLocation(p,a)}return{p,u}};
  this.main=pr(`in vec3 p;in vec3 n;in vec4 c;uniform mat4 VP,M,L;out vec3 w,N;out vec4 C,S;void main(){vec4 q=M*vec4(p,1.);w=q.xyz;N=mat3(M)*n;C=c;S=L*vec4(q.xyz+normalize(N)*.03,1.);gl_Position=VP*q;}`,
  `in vec3 w,N;in vec4 C,S;uniform vec3 D,sun,up,dn,lamp,eye;uniform vec4 P[8];uniform sampler2DShadow T;out vec4 o;
  void main(){vec3 n=normalize(N);vec3 s=S.xyz*.5+.5;float k=0.;for(int i=0;i<4;i++)k+=texture(T,vec3(s.xy+(vec2(i&1,i>>1)-.5)*.0011,s.z-.0012));k*=.25;if(any(greaterThan(abs(s-.5),vec3(.5))))k=1.;
  vec3 l=mix(dn,up,n.y*.5+.5)+sun*max(dot(n,D),0.)*k;
  for(int i=0;i<8;i++){vec3 d=P[i].xyz-w;float q=dot(d,d);l+=lamp*P[i].w*(max(dot(n,normalize(d)),0.)*.85+.15)/(1.+q*2.4);}
  float rim=pow(1.-max(dot(n,normalize(eye-w)),0.),3.)*.10;
  vec3 r=mix(C.rgb*l+rim*up,C.rgb,C.a);r=r/(1.+max(r-.75,0.)*.6);o=vec4(pow(clamp(r,0.,1.),vec3(1./2.2)),1.);}`);
  this.dep=pr(`in vec3 p;uniform mat4 L,M;void main(){gl_Position=L*M*vec4(p,1.);}`,`void main(){}`);
  const S=this.S=1536;this.tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.tex);g.texImage2D(g.TEXTURE_2D,0,g.DEPTH_COMPONENT24,S,S,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);
  for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE]])g.texParameteri(g.TEXTURE_2D,k,v);
  this.fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,this.tex,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);g.bindFramebuffer(g.FRAMEBUFFER,null);g.enable(g.DEPTH_TEST)}
 mesh(f){const b=new Build();f(b);const g=this.g,a=g.createVertexArray(),v=g.createBuffer();g.bindVertexArray(a);g.bindBuffer(g.ARRAY_BUFFER,v);g.bufferData(g.ARRAY_BUFFER,new Float32Array(b.v),g.STATIC_DRAW);[[3,0],[3,12],[4,24]].forEach(([n,o],i)=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,40,o)});g.bindVertexArray(null);return{a,v,n:b.v.length/10}}
 free(m){this.g.deleteVertexArray(m.a);this.g.deleteBuffer(m.v)}
 /* list: [mesh, matrix, 不投影] */
 render(list,cam,env,vp){const g=this.g,l=Math.hypot(...env.dir),D=env.dir.map(v=>v/l),L=M4.mul(M4.ortho(8.5,1,40),M4.look(D.map(v=>v*18),[0,0,0]));
  g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.viewport(0,0,this.S,this.S);g.clear(g.DEPTH_BUFFER_BIT);g.useProgram(this.dep.p);g.uniformMatrix4fv(this.dep.u.L,false,L);
  for(const[m,x,ns]of list)if(!ns){g.uniformMatrix4fv(this.dep.u.M,false,x);g.bindVertexArray(m.a);g.drawArrays(g.TRIANGLES,0,m.n)}
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(...vp);const b=env.bg;g.clearColor(b[0],b[1],b[2],b[3]);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  const{p,u}=this.main;g.useProgram(p);g.uniformMatrix4fv(u.VP,false,cam.vp);g.uniformMatrix4fv(u.L,false,L);g.uniform3fv(u.D,D);for(const k of['sun','up','dn','lamp'])g.uniform3fv(u[k],env[k]);g.uniform3fv(u.eye,cam.eye);
  const P=new Float32Array(32);(env.lamps||[]).slice(0,8).forEach((q,i)=>P.set(q,i*4));g.uniform4fv(u.P,P);g.bindTexture(g.TEXTURE_2D,this.tex);g.uniform1i(u.T,0);
  for(const[m,x]of list){g.uniformMatrix4fv(u.M,false,x);g.bindVertexArray(m.a);g.drawArrays(g.TRIANGLES,0,m.n)}}
}

/* ---- 房间零件 ---- */
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
function plant(b,x,z,s=1,y=0){b.at(M4.chain(M4.t(x,y,z),M4.s(s)),b=>{b.cyl(0,.25,0,.24,.32,.5,0xd9774a);for(let i=0;i<9;i++)b.at(M4.chain(M4.t(0,.5,0),M4.ry(i*2.4),M4.rz(.35+i%3*.22)),b=>b.ball(0,.5+(i%2)*.14,0,.12,.5,.05,i%2?0x4c9a5b:0x63b56c))})}
const chair=(c,d)=>(b,x,z)=>{b.box(x,.42,z-.05,.78,.12,.72,c,.05).box(x,1.02,z-.46,.8,1.1,.12,c,.06);for(const i of[-.3,.3])for(const j of[-.34,.24])b.box(x+i,.19,z+j,.08,.38,.08,d)};
/* ---- 四位女士：按照片做成卡通 3D 人物（代码搭建） ---- */
const SKIN=0xffdcc8,SKIN2=0xf5c2aa;
const LADY={
 1:{name:'婉清',hair:0x3a2418,style:'wavy',top:0xf6f1ea,trim:0xe9dccb,skirt:0x2f3b5a,legs:SKIN,shoe:0x3a2a2a,acc:'pearl'},
 2:{name:'小蕾',hair:0x1d1512,style:'straight',top:0xfaf6f0,trim:0xffffff,skirt:0x30263a,legs:SKIN,shoe:0x8a2232,acc:'clip',off:1},
 3:{name:'思琪',hair:0x1a1311,style:'half',top:0x1f2d55,trim:0xffffff,skirt:0x23305c,legs:0x2b2b38,shoe:0x221a18,acc:'bowtie'},
 4:{name:'朵朵',hair:0x24180f,style:'pony',top:0xfbf7f2,trim:0xf0e6da,skirt:0x6b4a7a,legs:SKIN,shoe:0xf3ede4,acc:'none'}};
function ladyBody(b,L){
 // legs: thighs forward on the chair, shins down, shoes
 for(const s of[-1,1]){b.ball(s*.15,.47,.2,.14,.12,.3,L.skirt).box(s*.15,.24,.44,.13,.42,.13,L.legs,.06).ball(s*.15,.04,.5,.09,.06,.14,L.shoe)}
 b.cyl(0,.6,.02,.36,.3,.32,L.skirt,0,18);
 b.ball(0,1.0,0,.33,.42,.27,L.top);
 if(L.off){b.ball(0,1.27,0,.36,.12,.25,SKIN);b.cyl(0,1.18,0,.35,.36,.09,L.top,0,18)}
 if(L.acc==='bowtie'){b.box(0,1.1,.24,.14,.34,.04,L.trim,.03);b.ball(-.07,1.26,.29,.07,.045,.035,0xd7263d).ball(.07,1.26,.29,.07,.045,.035,0xd7263d).ball(0,1.26,.3,.03,.03,.03,0xb51d32);for(const s of[-1,1])b.box(s*.12,1.12,.25,.06,.3,.03,0x18234a,.02)}
 if(L.acc==='pearl')for(let i=0;i<9;i++){const a=-.9+i*.225;b.ball(Math.sin(a)*.2,1.3-Math.cos(a)*.06,.17+Math.cos(a)*.06,.025,.025,.025,0xfff8ee,0,6)}
 b.cyl(0,1.43,0,.085,.075,.16,SKIN,0,10)}
function ladyHead(b,L,shut){
 const H=L.hair,D=0x2b1d18;
 b.ball(0,0,0,.46,.5,.43,SKIN,0,20);
 // hair volume behind and on top, leaves the face open
 b.ball(0,.1,-.1,.52,.55,.46,H,0,20);
 b.ball(-.1,.25,.26,.34,.19,.2,H).ball(.2,.29,.25,.26,.15,.18,H).ball(-.36,.06,.24,.1,.2,.1,H);
 for(const s of[-1,1])b.ball(s*.4,-.12,.08,.11,.36,.15,H);
 if(L.style==='straight'||L.style==='half'){b.ball(0,-.45,-.22,.46,.62,.24,H);for(const s of[-1,1])b.ball(s*.36,-.55,.02,.11,.42,.11,H)}
 if(L.style==='wavy'){for(let i=0;i<5;i++){const y=-.35-i*.17,w=.44+(i%2)*.05;b.ball(0,y,-.2,w,.13,.26,H)}for(const s of[-1,1])for(let i=0;i<3;i++)b.ball(s*(.37+(i%2)*.04),-.45-i*.18,.04,.12,.12,.12,H)}
 if(L.style==='pony'){b.ball(0,.32,-.48,.15,.15,.15,H).ball(0,-.1,-.6,.14,.42,.13,H).ball(0,.32,-.42,.1,.06,.1,0xd7263d)}
 if(L.style==='half'){b.ball(0,.18,-.5,.13,.13,.13,H).ball(0,.2,-.44,.09,.05,.09,0x1f2d55)}
 // face
 for(const s of[-1,1]){
  if(shut)b.ring(s*.17,-.02,.42,.07,.016,D,Math.PI,2*Math.PI,8);
  else{b.ball(s*.17,-.02,.4,.075,.1,.04,D).ball(s*.17,-.035,.43,.05,.07,.02,0x5a3a2a).ball(s*.17+.025,.02,.44,.022,.026,.012,0xffffff,1,8);b.ring(s*.17,.03,.42,.085,.012,D,Math.PI*.15,Math.PI*.85,8)}
  b.ball(s*.27,-.15,.36,.075,.045,.04,0xff9e9e)}
 b.ball(0,-.1,.45,.025,.02,.02,SKIN2);
 b.ring(0,-.2,.43,.055,.013,0xc4545e,Math.PI*1.15,Math.PI*1.85,8);
 if(L.acc==='clip')b.box(.28,.28,.3,.16,.05,.05,0xd7263d,.02);
 if(L.acc==='pearl')for(const s of[-1,1])b.ball(s*.45,-.12,.05,.035,.035,.035,0xfff8ee,0,6)}
function ladyArm(b,L){b.ball(0,-.18,0,.09,.25,.09,L.off?SKIN:L.top).ball(0,-.42,0,.075,.075,.075,SKIN)}

/* ============ 3D 牌室：四位对手围坐在牌桌旁 ============ */
const PI2=Math.PI*2;
const cv=document.createElement('canvas');cv.id='gl3d';cv.setAttribute('aria-label','3D 牌桌，四位对手围坐在桌旁');
const tbl=document.querySelector('.table');tbl.prepend(cv);
let E=null;try{E=new Engine(cv)}catch(e){cv.remove();E=null}
if(E){
document.body.classList.add('td3');
const cache={},mesh=(k,f)=>cache[k]||(cache[k]=E.mesh(f)),I=M4.id(),clock=()=>performance.now()/1e3;
const CAST=LADY;
const POS={1:[4.05,-.15],2:[1.65,-2.6],3:[-1.65,-2.6],4:[-4.05,-.15]},ME=[0,3.4];
const face=p=>{const[x,z]=POS[p];return Math.atan2(-x,-z)};
const TOP=.92;
/* ---- meshes ---- */
const roomM=()=>mesh('room',b=>{const wood=0x7a4426,dk=0x4e2a16,red=0x7e2a26,gold=0xe2b46c,r=rnd(9);
 /* floor: beige tiles */
 b.box(0,-.15,0,16.4,.3,13,0xbfae94);for(let i=0;i<16;i++)for(let j=0;j<12;j++)b.box(-7.5+i,.004,-5.5+j,.97,.012,.97,(i+j)%2?0xd8c9ad:0xcab89a);
 /* rug under the main table */
 b.box(0,.02,-.3,10.6,.02,6.6,0x6e1f22,.05).box(0,.03,-.3,10.2,.02,6.2,gold,.05).box(0,.04,-.3,9.9,.02,5.9,0x8c2a2c,.05);
 /* back wall: wainscot + red wall + gold rail, with a window opening */
 const wall=(x,w,y0,y1)=>{b.box(x,(y0+y1)/2,-5.2,w,y1-y0,.24,red)};
 wall(-4.6,6.8,0,5.2);wall(4.6,6.8,0,5.2);wall(0,2.4,0,1.2);wall(0,2.4,4.2,5.2);
 b.box(0,.6,-5.06,16,1.2,.06,wood).box(0,1.24,-5.03,16,.08,.1,gold).box(0,4.95,-5.06,16,.2,.06,wood);
 for(let x=-7.5;x<=7.5;x+=1.5)if(Math.abs(x)>1.4)b.box(x,.6,-5.02,.06,1.1,.04,dk);
 /* chinese lattice window */
 b.box(0,1.22,-5.0,2.6,.14,.5,wood,.03).box(-1.18,2.7,-5.08,.14,3,.3,wood).box(1.18,2.7,-5.08,.14,3,.3,wood).box(0,4.18,-5.08,2.5,.16,.3,wood);
 for(const x of[-.6,0,.6])b.box(x,2.7,-5.1,.05,2.9,.06,wood);for(const y of[1.9,2.7,3.5])b.box(0,y,-5.1,2.3,.05,.06,wood);
 /* banners and scrolls on the back wall */
 b.box(0,4.62,-5.05,3.4,.5,.04,0xb8222a,.02).box(0,4.62,-5.07,3.6,.62,.02,gold);for(let i=0;i<4;i++)b.box(-1.05+i*.7,4.62,-5.02,.34,.3,.02,0xf3d27a);
 for(const x of[-3.2,3.2]){b.box(x,3.0,-5.05,1.0,2.4,.03,0xf3ead6).box(x,4.24,-5.04,1.15,.08,.06,dk).box(x,1.78,-5.04,1.15,.08,.06,dk);for(let k=0;k<5;k++)b.box(x+(r()-.5)*.25,3.8-k*.38,-5.02,.18+r()*.2,.14,.01,0x2b2018)}
 /* side walls */
 for(const s of[-1,1]){b.box(s*7.9,2.6,0,.24,5.2,13,red).box(s*7.82,.6,0,.06,1.2,13,wood).box(s*7.8,1.24,0,.1,.08,13,gold)}
 /* mahjong table, back left */
 b.at(M4.t(-5.4,0,-3.3),b=>{b.box(0,.78,0,1.9,.12,1.9,wood,.04).box(0,.85,0,1.66,.03,1.66,0x2f7d4a);for(const[i,j]of[[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]])b.box(i,.38,j,.12,.76,.12,dk);
  for(let s=0;s<4;s++)b.at(M4.ry(s*Math.PI/2),b=>{for(let k=0;k<9;k++)b.box(-.56+k*.14,.9,.55,.12,.08,.09,0xf6f1e4,.01).box(-.56+k*.14,.9,.6,.12,.08,.01,0x3f9d6a)});
  for(const[i,j]of[[0,-1.35],[0,1.35],[-1.35,0],[1.35,0]])b.cyl(i,.25,j,.28,.24,.5,0x8a4a26,0,14)});
 /* xiangqi table, back right */
 b.at(M4.t(5.4,0,-3.3),b=>{b.box(0,.7,0,1.5,.1,1.5,wood,.04);for(const[i,j]of[[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]])b.box(i,.35,j,.1,.7,.1,dk);
  b.box(0,.77,0,1.1,.04,1.2,0xe8c27a,.02);for(let i=0;i<9;i++)b.box(-.48+i*.12,.795,0,.008,.005,1.08,0x5b3520);for(let j=0;j<10;j++)b.box(0,.795,-.54+j*.12,.96,.005,.008,0x5b3520);
  for(let k=0;k<12;k++){const red2=k<6;b.cyl(-.42+(k%6)*.17,.81,red2?.42:-.42,.06,.06,.03,0xf3e3c3,0,12).cyl(-.42+(k%6)*.17,.83,red2?.42:-.42,.04,.04,.005,red2?0xc0392b:0x2b2b2b,0,12)}
  for(const j of[-1.1,1.1])b.cyl(0,.25,j,.24,.2,.5,0x8a4a26,0,14)});
 /* tea cabinet with teapot and cups, right wall */
 b.box(7.3,.55,-1.6,.9,1.1,2.2,wood,.04).box(7.3,1.12,-1.6,1.0,.06,2.3,dk,.02);b.ball(7.25,1.3,-2.0,.18,.15,.18,0x6b8f6b).cyl(7.25,1.48,-2.0,.06,.04,.06,0x6b8f6b).cyl(7.1,1.32,-1.8,.02,.04,.18,0x6b8f6b);for(let i=0;i<3;i++)b.cyl(7.25,1.2,-1.4+i*.22,.05,.06,.1,0xf6f1e4,0,10);
 /* water cooler, left wall */
 b.box(-7.3,.55,-1.4,.6,1.1,.6,0xe9ecef,.06).cyl(-7.3,1.4,-1.4,.22,.22,.6,0x9fd3f0,.25,16);
 plant(b,-6.9,-4.4,1.2);plant(b,6.9,-4.4,1.1);
 /* square pendant lamp over the main table */
 b.cyl(0,4.75,-.2,.02,.02,1.3,0x2b2350).box(0,4.05,-.2,1.9,.1,1.2,dk,.03).box(0,3.92,-.2,1.7,.2,1.0,0xf3d27a,.04,.6).box(0,3.82,-.2,1.6,.02,.9,0xfff4d0,0,1)});
/* red lanterns hang from the ceiling */
const lanternM=()=>mesh('lantern',b=>{b.cyl(0,.75,0,.01,.01,.7,0x2b2350).cyl(0,.38,0,.16,.16,.08,0xe2b46c,.2).ball(0,0,0,.36,.4,.36,0xd7263d,.55,16).cyl(0,-.38,0,.16,.16,.08,0xe2b46c,.2);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;b.box(Math.cos(a)*.31,0,Math.sin(a)*.31,.015,.7,.015,0xa81c2c)}b.cyl(0,-.6,0,.04,.08,.34,0xe2b46c,.3)});
const LANTERNS=[[-5.4,2.75,-3.3],[5.4,2.75,-3.3],[-2.4,3.05,-4.55],[2.4,3.05,-4.55]];
const skyM=()=>mesh('sky',b=>{b.sky(-14,24,-4,12,0x33427a,0x121838);const r=rnd(11);for(let i=-7;i<8;i++){const h=3+r()*4,z=-11+r()*2,c=[0x2c3a62,0x34446e][i&1];b.box(i*2,h/2-1,z,1.8,h,1,c,0,.55);for(let y=0;y<h-1.4;y+=.6)for(const q of[-.5,0,.5])if(r()>.55)b.box(i*2+q,y,z+.52,.24,.3,.02,0xffd98a,0,1)}b.ball(3,4.4,-12,.4,.4,.1,0xfff1c4,1)});
const tableM=()=>mesh('table',b=>{b.at(M4.s(1.78,1,1),b=>{b.cyl(0,TOP-.08,0,1.98,1.98,.16,0x6b3a1e,0,56).cyl(0,TOP+.005,0,1.86,1.86,.03,0xe9c77f,.1,56).cyl(0,TOP+.02,0,1.80,1.80,.03,0x5a3218,0,56).cyl(0,TOP+.03,0,1.66,1.66,.03,0x1d4aa0,0,56).cyl(0,TOP+.045,0,1.40,1.40,.004,0x2457b4,0,56)});
 b.cyl(0,.45,0,.32,.55,.8,0x4a2a14,0,20).cyl(0,.06,0,1.1,1.2,.12,0x3b220f,0,24)});
const chairM=()=>mesh('chair',b=>chair(0xb04a3a,0x6b3a26)(b,0,0));
const fanM=n=>mesh('fan'+n,b=>{for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.2;b.at(M4.chain(M4.rz(-a),M4.t(0,.17,i*.006)),b=>b.box(0,0,0,.24,.34,.012,0xe9c77f,.02).box(0,0,.008,.2,.3,.004,0x24448f))}});
const deckM=n=>mesh('deck'+n,b=>{const h=Math.max(1,Math.ceil(n/3));for(let i=0;i<h;i++)b.box(0,i*.022,0,.42,.02,.6,i%2?0xe9c77f:0xd8b66c,.01);b.box(0,h*.022+.002,0,.36,.004,.54,0x24448f)});
const lampLight=[0,3.7,-.2,2.4];
const ENV={bg:[.06,.05,.08,1],dir:[3,7,6],sun:[.6,.52,.46],up:[.42,.36,.36],dn:[.24,.16,.14],lamp:[2.4,1.6,.85]};
/* ---- animation state ---- */
let ANIM={};const look={1:0,2:0,3:0,4:0};
function setAnim(p,k,dur){ANIM[p]={k,t0:clock(),until:clock()+dur}}
function actor(id,T,still){const p=CAST[id],[x,z]=still?[0,0]:POS[id],a=still?0:face(id),t=T+id*1.7,L=[];
 let bob=Math.sin(t*1.6)*.012,hx=.05,hy=0,hz=0,al=-1.05,ar=-1.05,az=.3,shut=0,fy=1.12,fz=.5,frx=-1.0;
 const an=!still&&ANIM[id]&&ANIM[id].until>T?ANIM[id]:null,u=an?T-an.t0:0,k=an?an.k:'';
 if(!still&&g&&g.winner===null){const tp=g.turn,[tx,tz]=tp===0?ME:tp===id?[0,0]:POS[tp];let want=Math.atan2(tx-x,tz-z)-a;want=((want+Math.PI)%PI2+PI2)%PI2-Math.PI;want=Math.max(-.9,Math.min(.9,want));look[id]+=(want-look[id])*.12;hy=look[id]+Math.sin(t*.6)*.06;
  if(tp===id&&!k){hx=.32+Math.sin(t*.9)*.04;hz=Math.sin(t*1.3)*.07;fy=1.22;fz=.46;frx=-.62}}
 if(still){al=ar=-.35;az=.3}
 else if(k==='play'){const s=Math.sin(Math.min(1,u/.7)*Math.PI);ar=-1.05-1.4*s;az=.3+.2*s;hx=.05+.3*s}
 else if(k==='pass'){hy+=Math.sin(u*18)*.38*(1-u/.8);al=ar=-.55;az=.95}
 else if(k==='bomb'||k==='win'){bob=Math.abs(Math.sin(T*7))*.12;al=ar=-2.8+Math.sin(T*14)*.2;az=.35;hy=0}
 else if(k==='lose'){hx=.38;al=ar=-.45;az=-.15;bob=0}
 if((t*.31%1)<.035)shut=1;
 const B=M4.chain(M4.t(x,bob,z),M4.ry(a));
 L.push([mesh('lb'+id,b=>ladyBody(b,p)),B]);
 L.push([mesh('lh'+id+shut,b=>ladyHead(b,p,shut)),M4.chain(B,M4.t(0,1.92,.02),M4.ry(hy),M4.rx(hx),M4.rz(hz))]);
 const A=mesh('la'+id,b=>ladyArm(b,p));
 L.push([A,M4.chain(B,M4.t(.33,1.28,.04),M4.rz(-az+.1),M4.rx(ar))],[A,M4.chain(B,M4.t(-.33,1.28,.04),M4.rz(az*.6),M4.rx(al))]);
 if(!still&&g){const n=Math.max(0,Math.min(8,g.hands[id].length-((typeof hold!=='undefined'&&hold.has&&hold.has(id))?1:0)));if(n&&k!=='win'&&k!=='bomb')L.push([fanM(n),M4.chain(B,M4.t(0,fy,fz),M4.rx(frx))])}
 return L}
/* ---- camera + layout ---- */
const FOV=.62;let W=1,H=1,C=null;
function camera(){const asp=W/H,d=asp>2.6?7.4:asp>1.9?8.3:asp>1.5?9.2:11;const tgt=[0,1.15,-.75],eye=[0,1.15+d*Math.sin(.56),-.75+d*Math.cos(.56)];return{eye,vp:M4.mul(M4.persp(FOV,asp,.3,90),M4.look(eye,tgt)),pitch:.56}}
function size(){const d=Math.min(devicePixelRatio||1,1.5),w=tbl.clientWidth,h=tbl.clientHeight;if(!w||!h)return false;if(w!==W||h!==H||!C){W=w;H=h;cv.width=Math.round(w*d);cv.height=Math.round(h*d);C=camera();place()}return true}
const scr=p=>{const q=M4.pt(C.vp,p);return[(q[0]*.5+.5)*W,(.5-q[1]*.5)*H,q[3]]};
function place(){const pl=scr([0,TOP+.05,-.15]),dk=scr([0,TOP+.05,-1.5]),wh=scr([0,TOP+.05,1.25]);
 tbl.style.setProperty('--pileX',pl[0]+'px');tbl.style.setProperty('--pileY',pl[1]+'px');tbl.style.setProperty('--dkX',dk[0]+'px');tbl.style.setProperty('--dkY',dk[1]+'px');tbl.style.setProperty('--whoX',wh[0]+'px');tbl.style.setProperty('--whoY',wh[1]+'px');
 tbl.style.setProperty('--tilt',(90-C.pitch*180/Math.PI-18).toFixed(1)+'deg')}
function plates(){const fb=document.getElementById('fsbar');let R=null;if(document.body.classList.contains('fsmode')&&fb){const q=fb.getBoundingClientRect(),t=tbl.getBoundingClientRect();R=[q.left-t.left,q.top-t.top,q.right-t.left,q.bottom-t.top]}for(let p=1;p<=4;p++){const s=document.getElementById('seat'+p);if(!s)continue;const[x,z]=POS[p],h=scr([x,2.95,z]),w=s.offsetWidth,hh=s.offsetHeight;
 let X=h[0]-w/2,Y=h[1]-hh;X=Math.max(6,Math.min(W-w-6,X));Y=Math.max(4,Math.min(H-hh-4,Y));if(R&&X<R[2]+6&&X+w>R[0]-6&&Y<R[3]+4&&Y+hh>R[1])Y=R[3]+6;s.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`}}
/* ---- portrait renderer (kept for debugging via window.__g3d.thumb) ---- */
const thumbs={};
function thumb(id,full){const k=id+(full?'f':'h');if(thumbs[k])return thumbs[k];const n=168;if(cv.width<n||cv.height<n)return'';
 const y=full?1.35:1.98,e=[1.1,y+.35,full?5.6:4.2];
 E.render(actor(id,0,true),{eye:e,vp:M4.mul(M4.persp(.46,1,.3,30),M4.look(e,[0,y,0]))},{bg:[0,0,0,0],dir:[2,5,6],sun:[.75,.7,.65],up:[.6,.58,.65],dn:[.35,.3,.35],lamp:[0,0,0]},[0,0,n,n]);
 const c=document.createElement('canvas');c.width=c.height=n;c.getContext('2d').drawImage(cv,0,cv.height-n,n,n,0,0,n,n);return thumbs[k]=c.toDataURL()}
function portraits(){}
/* ---- game hooks ---- */
{const _a=act;act=async function(p,cards){try{if(p>0){let k=cards?'play':'pass';if(cards){const m=resolve(cards,g.last);if(m&&m.type==='bomb')k='bomb'}setAnim(p,k,k==='bomb'?1.4:.8)}}catch(e){}return _a(p,cards)}}
{const _w=win;win=function(){try{const w=g.winner;for(let p=1;p<=4;p++)setAnim(p,p===w?'win':'lose',7)}catch(e){}return _w.apply(this,arguments)}}
{const _ng=newGame;newGame=function(r){ANIM={};const o=_ng(r);setTimeout(portraits,0);return o}}
{const _bs=buildSeats;buildSeats=function(){const o=_bs.apply(this,arguments);setTimeout(portraits,0);return o}}
/* ---- frame loop ---- */
let last=0;const ov=document.getElementById('ov');
function frame(ms){requestAnimationFrame(frame);if(document.hidden||ms-last<30)return;last=ms;if(ov&&ov.style.display!=='none'&&getComputedStyle(ov).display!=='none')return;if(!size())return;
 const T=clock(),L=[[roomM(),I],[skyM(),I,1],[tableM(),I]];for(const[x,y,z]of LANTERNS)L.push([lanternM(),M4.chain(M4.t(x,y,z),M4.rz(Math.sin(T*.8+x)*.04))]);
 for(let p=1;p<=4;p++){const[x,z]=POS[p];L.push([chairM(),M4.chain(M4.t(x,0,z),M4.ry(face(p)))]);L.push(...actor(p,T))}
 if(g&&g.deck&&g.deck.length)L.push([deckM(g.deck.length),M4.t(0,TOP+.05,-1.5)]);
 E.render(L,C,{...ENV,lamps:[lampLight,...LANTERNS.map(([x,y,z])=>[x,y,z+.3,.35])]},[0,0,cv.width,cv.height]);plates()}
addEventListener('resize',()=>{C=null});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault()});
cv.addEventListener('webglcontextrestored',()=>{try{for(const k in cache)delete cache[k];for(const k in thumbs)delete thumbs[k];E=new Engine(cv);C=null}catch(e){console.error(e)}});
setTimeout(portraits,50);requestAnimationFrame(frame);
window.__g3d={E,thumb,scr:p=>C&&scr(p),POS};
}

}
