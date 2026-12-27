/* ---------- маскот Feiluna: глянцевый синий шар, глаза-звёзды, золотое кольцо ----------
 Все шары рисует один общий WebGL-холст, на страницу попадает готовая картинка. Невидимые шары не считаются. */
/* L: короткие новые тексты сразу на трёх языках */
const L=(e,r,k)=>st.lang==='ru'?r:st.lang==='kk'?(k||r):e;
const BM={hi:'hi',wave:'hi',win:'joy',joy:'joy',front:'',side:'',read:'read',sad:'sad',back:'sad',wait:'think',think:'think',speak:'speak'};
const ball=(m='',s=120)=>`<nihao-orb class="ball ${s<60?'sm':''}" data-m="${BM[m]??''}" style="--s:${s}px" aria-hidden="true"></nihao-orb>`;
const panda=(m='wave',s=150)=>ball(m,Math.round(s*.92)),face=(s=40)=>ball('front',s),say1=(m,t,s=96)=>`<div class="mas">${ball(m,s)}<p class="bub">${t}</p></div>`;
const ORX={
fs:`#version 300 es
precision highp float;out vec4 o;
uniform vec2 R;uniform float H,CY,T,BL,TH,JO,SP,SA,SK,SM,SQ,BG;uniform vec2 LK;
mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float star(vec2 p,vec2 r,float k){vec2 q=abs(p)/r;return pow(pow(q.x+1e-4,k)+pow(q.y+1e-4,k),1./k);}
void over(inout vec4 a,vec3 c,float k){k=clamp(k,0.,1.);a=vec4(a.rgb*(1.-k)+c*k,a.a+(1.-a.a)*k);}
float box(vec2 q,vec2 a,vec2 b,float s){vec2 l=smoothstep(a-s,a+s,q)*(1.-smoothstep(b-s,b+s,q));return l.x*l.y;}
void main(){
 float px=2.*H/R.y;vec2 p0=(gl_FragCoord.xy-.5*R)/R.y*2.*H;vec2 p=p0;p.y-=CY;
 vec4 c=vec4(0.);
 /* тень под шаром */
 if(SM<.5){vec2 q=(p0-vec2(0.,-1.13))/vec2(.62-.9*(CY-.1),.085);float k=exp(-dot(q,q)*1.5)*(.42-.9*(CY-.1));over(c,vec3(.10,.20,.55),k);}
 p.y=(p.y+1.)/SQ-1.;p.x*=mix(1.,SQ,.6);
 float d=length(p);
 /* волна голоса */
 if(SP>.01){float an=atan(p.y,p.x),r=1.2+.055*sin(an*8.+T*2.2)+.045*sin(an*5.-T*3.1)*sin(T*5.)+.03*SP;float e=(r-d);
  over(c,vec3(.62,.84,1.),SP*(smoothstep(0.,px*1.5,e)*(.20+.25*exp(-e*9.))));
  float x=abs(p.x);if(x>1.22&&x<2.05){float en=sin((x-1.22)/.83*3.1416);float y=(.30*en)*sin(x*26.-T*11.)*(.55+.45*sin(T*7.+x*4.));over(c,vec3(.36,.62,.98),SP*smoothstep(px*3.,px*.6,abs(p.y-y))*en*.9);}}
 /* ореол */
 if(d>1.){float g=exp(-(d-1.)*(5.5-1.6*BG));over(c,vec3(.23,.42,.98),g*(.16+.14*BG+.18*TH));}
 /* кольцо: дальняя половина */
 float ti=.30+.035*sin(T*.6)-LK.x*.10;vec2 rc=vec2(-.17,.72+.10*TH),ab=vec2(.98,.205+LK.y*.10+.02*sin(T*.45));
 vec2 q=rt(ti*(1.-TH*.75))*(p-rc);float f=length(q/ab),dd=f*(f-1.)/max(length(q/(ab*ab)),1e-3),w=max(mix(.0165,.030,SM),px*.62);
 float ta=atan(q.y/ab.y,q.x/ab.x),sp=T*mix(.5,4.5,TH);
 float hl=pow(.5+.5*cos(ta-sp),6.)+.8*pow(.5+.5*cos(ta-sp+2.6),10.),pr=clamp(dd/w,-1.,1.);
 vec3 gold=mix(vec3(.50,.36,.20),vec3(.93,.78,.55),.45+.4*pr)+vec3(1.,.92,.74)*(hl*.55+.35*smoothstep(.5,.0,abs(pr-.35)));
 vec3 ice=vec3(.66,.90,1.)+.25*hl;vec3 rcx=mix(gold,ice,TH);
 float ra=smoothstep(w+px*.7,w-px*.7,abs(dd)),rg=TH*exp(-abs(dd)*16.)*.75;
 bool fr=q.y<0.;
 if(!fr){over(c,vec3(.45,.78,1.),rg);over(c,rcx,ra);}
 /* шар */
 float sa=smoothstep(px*.75,-px*.75,d-1.);
 if(sa>0.){
  float z=sqrt(max(0.,1.-min(d*d,1.)));vec3 N=vec3(p,z);
  vec3 col=mix(vec3(.022,.036,.125),vec3(.070,.120,.385),smoothstep(-.75,.8,N.y*.35+z*.55-.08));
  col+=vec3(.03,.06,.20)*pow(max(0.,dot(N,normalize(vec3(-.2,.5,.8)))),3.);
  col*=mix(1.,.58,smoothstep(.55,-.65,N.y)*smoothstep(1.,.2,d));
  /* свет снизу справа и рассеянный снизу */
  vec2 b1=rt(.62)*(p-vec2(.52,-.50));col+=vec3(.16,.36,1.)*exp(-(b1.x*b1.x*26.+b1.y*b1.y*6.))*.62;
  col+=vec3(.10,.22,.85)*exp(-dot(p-vec2(-.1,-.9),p-vec2(-.1,-.9))*4.)*.34;
  /* отражения окон студии */
  vec3 r=2.*N.z*N-vec3(0.,0.,1.);
  if(r.y>.02){vec2 u=r.xz/r.y;float w1=box(u,vec2(-1.75,-.55),vec2(-.42,1.05),.10),w2=box(u,vec2(-.25,-1.9),vec2(1.05,-.62),.12);
   col+=vec3(.62,.74,1.)*(w1*(.46+.10*u.x)+w2*.34);}
  float fa=pow(1.-z,2.6);col+=vec3(.16,.30,.80)*fa*.62;col+=vec3(.62,.80,1.)*pow(1.-z,7.)*.62*smoothstep(-1.2,.6,N.y+abs(N.x)*.6);
  col+=vec3(1.)*exp(-dot(p-vec2(-.36,.62),p-vec2(-.36,.62))*90.)*.30;
  /* тень кольца */
  vec2 q2=rt(ti*(1.-TH*.75))*(p-rc+vec2(-.02,.085));float f2=length(q2/ab),d2=f2*(f2-1.)/max(length(q2/(ab*ab)),1e-3);if(q2.y<0.)col*=1.-.38*exp(-d2*d2*900.)*(1.-TH)*(1.-SM);
  /* глаза лежат на поверхности и поворачиваются вместе с шаром */
  vec3 n=N;n.xz=rt(-LK.x)*n.xz;n.yz=rt(-LK.y)*n.yz;
  if(n.z>0.){vec2 e=vec2(atan(n.x,n.z),asin(clamp(n.y,-1.,1.)));float sd=e.x<0.?-1.:1.;e.x=abs(e.x)-.425;e.x*=sd;e.y-=.035-.05*SA;
   float sc=mix(1.,1.16,SM);vec2 g=e/sc;g.y/=max(BL,.05);if(SA>.01)g=rt(-.22*SA*sd)*g;
   float pu=.5+.5*sin(T*6.+sd*1.3);
   float s1=star(g,vec2(.262,.300)*(1.-.12*SA),.66),w1=max(fwidth(s1),1e-4),m1=smoothstep(1.+w1*.8,1.-w1*.8,s1);
   float s2=length(e)/(.075+.035*pu),w2=max(fwidth(s2),1e-4),m2=smoothstep(1.+w2,1.-w2,s2);
   vec2 h=vec2(abs(e.x),e.y+.13);float s3=(h.x*.60>h.y*.80?length(h-vec2(.8,.6)*.205):abs(length(h)-.205))-.040;float m3=smoothstep(-px,px,-s3);
   float ws=(1.-TH)*(1.-JO),m=m1*ws+m2*TH*(1.-JO)+m3*JO;
   float gl=ws*(.45*exp(-max(s1-1.,0.)*3.2)+.75*exp(-dot(g,g)*17.))*min(1.,BL*1.4)+TH*(1.-JO)*exp(-max(s2-1.,0.)*.85)*.9+JO*exp(-max(s3,0.)*13.);
   col+=vec3(.20,.55,1.)*gl*.62;
   vec3 ey=mix(vec3(.74,.93,1.),vec3(.965,.995,1.),smoothstep(1.,.15,mix(s1,.3,TH+JO)));col=mix(col,ey,clamp(m,0.,1.));}
  over(c,col,sa);}
 /* кольцо: ближняя половина */
 if(fr){over(c,vec3(.45,.78,1.),rg);over(c,rcx,ra);}
 /* искры радости */
 if(SK>0.&&SK<1.){for(int i=0;i<8;i++){float an=float(i)*.785+.3,rd=1.05+SK*(.55+.25*fract(sin(float(i)*12.9)*43758.5));vec2 g=p-vec2(cos(an),sin(an))*rd;float s=star(g,vec2(.13*(1.-SK)+.01),.6);over(c,vec3(.55,.80,1.),smoothstep(1.25,.8,s)*(1.-SK));}}
 /* редкие звёздочки вокруг большого шара */
 if(BG>.5){for(int i=0;i<5;i++){float k=float(i);vec2 s0=vec2(sin(k*2.4+.6)*1.52,cos(k*2.4+.6)*1.12);float tw=.5+.5*sin(T*1.3+k*2.1);float s=star(p0-s0,vec2(.045+.035*fract(k*.37)),.6);over(c,vec3(.80,.92,1.),smoothstep(1.3,.7,s)*tw*.9);}}
 o=vec4(min(c.rgb,vec3(c.a)),c.a);
}`,
un:'R H CY T BL TH JO SP SA SK SM SQ BG LK'.split(' '),
init(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power'});if(!g)return this.bad=1;
 const s=(t,x)=>{const h=g.createShader(t);g.shaderSource(h,x);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS)&&!g.isContextLost()){console.warn(g.getShaderInfoLog(h));this.bad=1}return h},P=g.createProgram();
 g.attachShader(P,s(g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}'));g.attachShader(P,s(g.FRAGMENT_SHADER,this.fs));g.linkProgram(P);if(this.bad)return;g.useProgram(P);
 this.u={};for(const n of this.un)this.u[n]=g.getUniformLocation(P,n);c.addEventListener('webglcontextlost',e=>{e.preventDefault();this.g=null;this.ok=0});c.addEventListener('webglcontextrestored',()=>this.init());this.c=c;this.g=g;this.ok=1},
/* без WebGL: простой, но узнаваемый шар */
flat(x,W,b){const r=W/2/b.H,cx=W/2,cy=W/2-b.cy*r;x.clearRect(0,0,W,W);let g=x.createRadialGradient(cx-r*.3,cy-r*.45,r*.1,cx,cy,r);g.addColorStop(0,'#4866D8');g.addColorStop(.45,'#1D3594');g.addColorStop(1,'#0E1738');
 const rg=f=>{x.strokeStyle='#CFAE78';x.lineWidth=Math.max(1,r*.035);x.beginPath();x.ellipse(cx-r*.17,cy-r*.72,r*.98,r*.2,-.3,f?0:Math.PI,f?Math.PI:2*Math.PI);x.stroke()};rg(0);x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();rg(1);
 x.fillStyle='#EAF6FF';for(const s of [-1,1]){const ex=cx+r*(s*.4+b.x*.5),ey=cy-r*(.03+b.y*.4),a=r*.25,h=r*.29*Math.max(.06,b.bl);x.beginPath();x.moveTo(ex,ey-h);x.quadraticCurveTo(ex,ey,ex+a,ey);x.quadraticCurveTo(ex,ey,ex,ey+h);x.quadraticCurveTo(ex,ey,ex-a,ey);x.quadraticCurveTo(ex,ey,ex,ey-h);x.fill()}}
};
const orbs=new Set();let orT=0,orP=null,orPt=0,orSy=0,orSl=0;
const orIO=new IntersectionObserver(a=>{for(const e of a){const b=e.target;b.on=e.isIntersecting;if(b.on){b.siz();b.dirty=1;orGo()}}},{rootMargin:'40px'});
class NihaoOrb extends HTMLElement{
 connectedCallback(){if(!this.cv){const n=performance.now();Object.assign(this,{x:0,y:0,bl:1,th:0,jo:0,sp:0,sa:0,sk:1,sq:1,nb:n+1500+Math.random()*4000,nd:n+30000+Math.random()*10000,ph:Math.random()*6,gx:0,gy:0,ng:0,hop:-1,t0:n,m0:this.dataset.m||''});this.cv=document.createElement('canvas');this.append(this.cv);if(this.m0==='hi')this.fx=n+1700;this.addEventListener('click',()=>this.joy(1500,1))}
  orbs.add(this);orIO.observe(this)}
 disconnectedCallback(){orbs.delete(this);orIO.unobserve(this)}
 /* состояние: think, joy, speak, sad или пусто */
 set(m){this.m0=m;this.dirty=1;orGo()}
 joy(ms=1500,hop){this.fx=performance.now()+ms;if(hop!==undefined&&!calm){this.hop=performance.now();this.sk=0}this.dirty=1;orGo()}
 siz(){const s=this.clientWidth||+this.style.getPropertyValue('--s').replace('px','')||60;if(s===this.s)return;this.s=s;this.sm=s<60;this.k=this.sm?1:1.5;const d=Math.min(2,devicePixelRatio||1),W=Math.max(16,Math.round(s*this.k*d));this.cv.width=this.cv.height=W;this.cv.style.cssText=`width:${this.k*100}%;height:${this.k*100}%;left:${(1-this.k)*50}%;top:${(1-this.k)*50}%`;this.H=(this.sm?1.17:1.34)*this.k;this.x2=this.cv.getContext('2d');this.dirty=1}
 step(n,dt){const m=this.fx>n?'joy':this.m0==='hi'||this.m0==='read'?'':this.m0,e=1-Math.pow(.86,dt/16.7),e2=1-Math.pow(.82,dt/16.7),k=(v,t,q=e2)=>Math.abs(t-v)<.002?t:v+(t-v)*q,o=[this.x,this.y,this.th,this.jo,this.sp,this.sa,this.bl].join();
  /* куда смотреть: мышь, касание или сам оглядывается */
  let tx=0,ty=0;if(orP&&n-orPt<(orP.t?2600:3e4)){const r=this.getBoundingClientRect(),dx=orP.x-r.left-r.width/2,dy=orP.y-r.top-r.height/2,d=Math.hypot(dx,dy)||1,q=1-Math.exp(-d/(70+this.s*.55));tx=dx/d*q*.66;ty=-dy/d*q*.52}
  else{if(n>this.ng){this.ng=n+1600+Math.random()*3200;const z=Math.random();this.gx=z<.4?0:(Math.random()-.5)*.8;this.gy=z<.4?0:(Math.random()-.5)*.4}tx=this.gx;ty=this.gy}
  if(this.m0==='read')ty-=.3;if(this.m0==='sad')ty-=.18;if(m==='think'){tx+=Math.sin(n/520)*.12;ty+=.14}ty+=orSl;
  this.x=k(this.x,tx,e);this.y=k(this.y,ty,e);this.th=k(this.th,+(m==='think'));this.jo=k(this.jo,+(m==='joy'));this.sp=k(this.sp,+(m==='speak'));this.sa=k(this.sa,+(m==='sad'));
  /* моргание: 120 мс раз в 3–6 с, двойное раз в 30–40 с */
  if(n>this.nb){this.b0=n;this.bn=1;if(n>this.nd){this.bn=2;this.nd=n+30000+Math.random()*10000}this.nb=n+3000+Math.random()*3000}
  this.bl=1;if(this.b0){const q=(n-this.b0)/170;if(q>=this.bn)this.b0=0;else this.bl=Math.max(.05,Math.abs(Math.cos(Math.min(1,(q%1))*Math.PI)))}
  let y=this.sm?-.02:.1+Math.sin(n/1000*1.7+this.ph)*.045;this.sq=1;if(this.hop>=0){const q=(n-this.hop)/620;if(q>=1)this.hop=-1;else{y+=Math.sin(q*Math.PI)*.17;this.sq=1+Math.sin(q*Math.PI*2)*.06}}this.cy=y;
  /* весь шар чуть тянется туда, куда смотрит */
  const ln=this.x*this.s*(this.sm?.04:.07),lt=-this.y*this.s*(this.sm?.04:.06);if(Math.abs(ln-(this.lx||0))+Math.abs(lt-(this.ly||0))>.05){this.lx=ln;this.ly=lt;this.cv.style.transform=`translate(${ln.toFixed(2)}px,${lt.toFixed(2)}px) rotate(${(this.x*5).toFixed(2)}deg)`}
  if(this.sk<1)this.sk=Math.min(1,this.sk+dt/900);
  if(!this.sm||o!==[this.x,this.y,this.th,this.jo,this.sp,this.sa,this.bl].join()||m==='think'||m==='speak')this.dirty=1}
 draw(n){this.dirty=0;const W=this.cv.width;if(!ORX.ok&&!ORX.bad)ORX.init();if(ORX.bad)return ORX.flat(this.x2,W,this);if(!ORX.ok)return;
  const g=ORX.g,c=ORX.c,u=ORX.u;if(c.width<W||c.height<W){c.width=c.height=Math.max(W,c.width)}g.viewport(0,0,W,W);g.enable(g.SCISSOR_TEST);g.scissor(0,0,W,W);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);
  g.uniform2f(u.R,W,W);g.uniform1f(u.H,this.H);g.uniform1f(u.CY,this.cy);g.uniform1f(u.T,calm?1.2:(n-this.t0)/1000+this.ph);g.uniform1f(u.BL,this.bl);g.uniform1f(u.TH,this.th);g.uniform1f(u.JO,this.jo);g.uniform1f(u.SP,this.sp);g.uniform1f(u.SA,this.sa);g.uniform1f(u.SK,this.sk);g.uniform1f(u.SM,+this.sm);g.uniform1f(u.SQ,this.sq);g.uniform1f(u.BG,+(this.s>=170));g.uniform2f(u.LK,this.x,this.y);
  g.drawArrays(g.TRIANGLES,0,3);this.x2.clearRect(0,0,W,W);this.x2.drawImage(c,0,c.height-W,W,W,0,0,W,W)}
}
/* один кадр на всех. Если кадры идут медленно, рисуем через раз */
let orR=0,orA=16,orN=0;
function orLoop(n){orR=0;const dt=Math.min(80,n-orT||16);orT=n;if(document.hidden)return;orA+=(dt-orA)*.05;orSl*=.9;const sk=orA>27&&(orN++&1);let any=0;
 for(const b of orbs){if(!b.on||!b.s)continue;any=1;if(calm){const m=b.m0;b.th=+(m==='think');b.jo=+(m==='joy');b.sp=+(m==='speak');b.sa=+(m==='sad');b.cy=b.sm?-.02:.1;if(b.dirty)b.draw(n);continue}b.step(n,dt);if(b.dirty&&!sk)b.draw(n)}
 if(any&&!calm)orGo()}
const orGo=()=>{if(!orR)orR=requestAnimationFrame(orLoop)};
customElements.define('nihao-orb',NihaoOrb);
addEventListener('visibilitychange',orGo);
new ResizeObserver(()=>{for(const b of orbs)if(b.on)b.siz();orGo()}).observe(document.documentElement);
{const mv=e=>{orP={x:e.clientX,y:e.clientY,t:e.pointerType==='touch'};orPt=performance.now()};addEventListener('pointermove',mv,{passive:true});addEventListener('pointerdown',mv,{passive:true});
let ly=scrollY;addEventListener('scroll',()=>{const d=scrollY-ly;ly=scrollY;orSl=Math.max(-.3,Math.min(.3,orSl-d*.0025))},{passive:true});
/* наклон телефона, где браузер отдаёт его без отдельного разрешения */
if(matchMedia('(pointer:coarse)').matches&&window.DeviceOrientationEvent&&!DeviceOrientationEvent.requestPermission)addEventListener('deviceorientation',e=>{if(e.gamma==null)return;for(const b of orbs){b.gx=Math.max(-.5,Math.min(.5,e.gamma/45));b.gy=Math.max(-.35,Math.min(.35,(45-e.beta)/70));b.ng=performance.now()+800}},{passive:true})}
/* верный ответ: радуются все видимые шары */
const orbJoy=()=>{for(const b of orbs)if(b.on&&b.s)b.joy(1500,1)},orbSet=(s,m)=>$$(s).forEach(b=>b.set?.(m));
