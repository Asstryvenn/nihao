/* ---------- синяя чёрная дыра на первом экране ----------
 Ход лучей вокруг дыры считается один раз и запоминается в текстуру (геодезические Шварцшильда),
 а каждый кадр крутит только узор диска. Поэтому прокрутка не тормозит. */
const BH={
vs:'#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}',
/* луч летит к дыре: запоминаем, где он дважды пересёк диск */
ray:`#version 300 es
precision highp float;layout(location=0)out vec4 o;layout(location=1)out vec4 k;uniform vec2 R;uniform vec3 C;uniform float IN,RO;
void main(){vec2 q=(gl_FragCoord.xy-C.xy)/C.z*2.6;float cr=cos(RO),sr=sin(RO);q=mat2(cr,-sr,sr,cr)*q;
 float D=26.,ci=cos(IN),si=sin(IN);vec3 f=vec3(0.,-si,-ci),u=vec3(0.,ci,-si),r=vec3(1.,0.,0.);vec3 p=-f*D+r*q.x+u*q.y,v=f;
 vec3 h3=cross(p,v);float h2=dot(h3,h3);vec4 hit=vec4(-1.);float n=0.,cap=0.,mn=99.;
 for(int i=0;i<420;i++){float d2=dot(p,p),d=sqrt(d2);mn=min(mn,d);if(d<1.02){cap=1.;break;}if(d>D+3.&&i>30)break;
  float dt=clamp(.075*d,.02,.9);vec3 a=-1.5*h2*p/(d2*d2*d);vec3 v2=v+a*dt*.5,np=p+v2*dt;float e2=dot(np,np),e=sqrt(e2);v=v2-1.5*h2*np/(e2*e2*e)*dt*.5;
  if(p.y*np.y<0.){float t=p.y/(p.y-np.y);vec3 x=mix(p,np,t);float rr=length(x.xz);if(rr>2.2&&rr<13.){float an=atan(x.z,x.x);if(n<.5){hit.xy=vec2(rr,an);n=1.;}else if(n<1.5){hit.zw=vec2(rr,an);n=2.;}}}
  p=np;}
 o=hit;k=vec4(cap,mn,normalize(v).xy);}`,
fs:`#version 300 es
precision highp float;precision highp sampler2D;out vec4 o;uniform sampler2D A,B,N;uniform vec2 R;uniform vec3 C;uniform float T,TX,FA;
float nz(vec2 u){return textureLod(N,u,0.).r;}
float gas(float r,float a){float w=.62*pow(3./r,1.5),q=0.,P=26.;for(int i=0;i<2;i++){float f=fract(T/P+float(i)*.5),t=(f-.5)*P,b=a+w*t,k=1.-abs(2.*f-1.);float s=float(i)*.37;
  float x=b/6.28318;float n=nz(vec2(x*2.,r*.105+s))*.50+nz(vec2(x*4.,r*.31+s*1.7))*.32+nz(vec2(x*9.,r*.72+s))*.18;q+=n*k;}return q;}
vec3 disc(vec2 h,out float al){al=0.;float r=h.x;if(r<0.)return vec3(0.);float g=gas(r,h.y);
 float e=smoothstep(2.55,3.25,r)*smoothstep(12.4,5.2,r);float st=smoothstep(.30,.80,g);float dn=e*(.20+1.25*st*st);
 float tp=pow(3.1/r,1.25);float dp=1./pow(1.-.40*cos(h.y)*sqrt(3./r)*1.,3.)*.72;dp=clamp(dp,.18,2.1);
 vec3 c=mix(vec3(.030,.085,.42),vec3(.115,.305,.86),smoothstep(.12,.42,tp));c=mix(c,vec3(.36,.62,1.),smoothstep(.40,.78,tp));c=mix(c,vec3(.80,.91,1.),smoothstep(.78,1.02,tp)*.9);
 al=clamp(dn*1.25,0.,1.);return c*dn*dp*(.42+1.35*tp);}
void main(){ivec2 i=ivec2(gl_FragCoord.xy/R*TX*vec2(1.));i=ivec2(gl_FragCoord.xy);vec4 h=texelFetch(A,i,0),k=texelFetch(B,i,0);
 vec2 q=(gl_FragCoord.xy-C.xy)/C.z;float d=length(q);
 vec3 c=vec3(.0055,.0085,.020)+vec3(.010,.022,.075)*exp(-d*.42);
 /* звёздная пыль с искажением у края */
 if(d>1.){vec2 w=gl_FragCoord.xy/R.y+k.zw*.55;for(int j=0;j<2;j++){float s=j==0?46.:92.;vec2 g=w*s,id=floor(g),l=fract(g)-.5;vec4 n=texture(N,(id+.5)/256.);float on=step(.962,n.g);vec2 of=(n.ba-.5)*.7;float b=on*exp(-dot(l-of,l-of)*(j==0?170.:95.));c+=vec3(.62,.78,1.)*b*(.45+.55*sin(T*(.6+n.r*1.6)+n.b*40.))*(j==0?.75:.38);}
  float cl=nz(gl_FragCoord.xy/R.y*.22+.1)*nz(gl_FragCoord.xy/R.y*.47-.2);c+=vec3(.020,.052,.17)*smoothstep(.18,.55,cl)*exp(-d*.30);}
 else c=vec3(.004,.006,.015);
 float a2,a1;vec3 l2=disc(h.zw,a2),l1=disc(h.xy,a1);
 /* тонкое кольцо фотонов */
 float ed=1.6/C.z;float ph=exp(-max(d-1.,0.)*34.)*smoothstep(1.-ed,1.+ed,d);c+=vec3(.36,.60,1.)*ph*.85;
 c=c*(1.-a2*.85)+l2;c=c*(1.-a1*.85)+l1;
 /* сияние вокруг */
 c+=vec3(.045,.13,.52)*exp(-abs(d-1.12)*2.3)*(.42+.05*sin(T*.8));
 c=1.-exp(-c*1.4);o=vec4(c*FA,1.);}`,
start(cv){if(this.cv===cv)return;this.stop();const g=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});if(!g||!g.getExtension('EXT_color_buffer_float'))return;
 const P=(a,b)=>{const p=g.createProgram();for(const [t,x] of [[g.VERTEX_SHADER,a],[g.FRAGMENT_SHADER,b]]){const h=g.createShader(t);g.shaderSource(h,x);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS)&&!g.isContextLost())console.warn(g.getShaderInfoLog(h));g.attachShader(p,h)}g.linkProgram(p);return g.getProgramParameter(p,g.LINK_STATUS)?p:null};
 this.p1=P(this.vs,this.ray);this.p2=P(this.vs,this.fs);if(!this.p1||!this.p2)return;
 /* бесшовный шум: сглаженная сетка случайных чисел */
 const n=256,d=new Uint8Array(n*n*4);let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,f=new Float32Array(n*n);for(let o=8,am=.5;o<=128;o*=2,am*=.62){const z=Array.from({length:o*o},rnd),st=n/o;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/st,Y=y/st,i=X|0,j=Y|0,u=X-i,v=Y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),q=(i,j)=>z[(j%o)*o+i%o];f[y*n+x]+=am*((q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b)}}
 let mn=9,mx=0;for(const v of f){if(v<mn)mn=v;if(v>mx)mx=v}for(let i=0;i<n*n;i++){d[i*4]=(f[i]-mn)/(mx-mn)*255;d[i*4+1]=rnd()*255;d[i*4+2]=rnd()*255;d[i*4+3]=rnd()*255}
 this.nt=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.nt);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,n,n,0,g.RGBA,g.UNSIGNED_BYTE,d);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);
 this.cv=cv;this.g=g;this.q=1;this.t=40;this.av=16;this.n=0;this.fz=0;this.vis=true;this.w=0;
 this.io=new IntersectionObserver(e=>{this.vis=e[0].isIntersecting;if(this.vis)this.go()});this.io.observe(cv);this.ro=new ResizeObserver(()=>{this.fit()&&this.go()});this.ro.observe(cv.parentNode);/* событие от прошлого холста приходит уже после запуска нового, его пропускаем */cv.addEventListener('webglcontextlost',e=>{if(this.cv!==cv)return;e.preventDefault();this.g=null},{once:true});cv.addEventListener('webglcontextrestored',()=>{if(this.cv!==cv)return;this.cv=null;this.start(cv)},{once:true});
 this.fit();this.go();cv.classList.add('on')},
stop(){this.io?.disconnect();this.ro?.disconnect();cancelAnimationFrame(this.r);this.r=0;this.g?.getExtension('WEBGL_lose_context')?.loseContext();this.g=this.cv=this.a=this.b=this.fb=null},
/* размер и таблица лучей */
fit(){const g=this.g,cv=this.cv;if(!g)return 0;const W=cv.clientWidth,H=cv.clientHeight,m=innerWidth<700,k=Math.min(m?1.5:1.25,devicePixelRatio||1)*this.q,w=Math.round(W*k),h=Math.round(H*k);if(!w||Math.abs(w-this.w)<2&&Math.abs(h-this.h)<(m?90*k:2))return 0;
 this.w=cv.width=w;this.h=cv.height=h;const rs=(m?Math.min(W*.47,230):Math.min(W*.225,322))*k,cy=(m?.30:.375)*H*k;this.C=[w/2,h-cy,rs];
 for(const x of [this.a,this.b])if(x)g.deleteTexture(x);if(this.fb)g.deleteFramebuffer(this.fb);const tx=()=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA32F,w,h);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);return t};
 this.a=tx();this.b=tx();this.fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.a,0);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT1,g.TEXTURE_2D,this.b,0);g.drawBuffers([g.COLOR_ATTACHMENT0,g.COLOR_ATTACHMENT1]);
 g.useProgram(this.p1);const u=n=>g.getUniformLocation(this.p1,n);g.viewport(0,0,w,h);g.uniform2f(u('R'),w,h);g.uniform3f(u('C'),...this.C);g.uniform1f(u('IN'),.135);g.uniform1f(u('RO'),.10);g.drawArrays(g.TRIANGLES,0,3);g.bindFramebuffer(g.FRAMEBUFFER,null);this.draw();return 1},
draw(){const g=this.g;if(!g)return;const p=this.p2,u=n=>g.getUniformLocation(p,n);g.useProgram(p);g.viewport(0,0,this.w,this.h);[[this.a,'A'],[this.b,'B'],[this.nt,'N']].forEach(([t,n],i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(u(n),i)});g.uniform2f(u('R'),this.w,this.h);g.uniform3f(u('C'),...this.C);g.uniform1f(u('T'),this.t);g.uniform1f(u('FA'),1);g.drawArrays(g.TRIANGLES,0,3)},
go(){if(!this.r&&!calm&&!this.fz)this.r=requestAnimationFrame(t=>this.loop(t))},
/* 30 кадров в секунду. Слабому компьютеру уменьшаем картинку, совсем слабому оставляем неподвижной */
loop(n){this.r=0;if(this.cv&&!this.cv.isConnected)return this.stop();if(!this.g||!this.vis||document.hidden)return;const dt=n-(this.l||n);if(dt>=30||!this.l){this.l=n;if(dt<400){this.t+=dt/1000;this.av+=(dt-this.av)*.06}this.draw();if(++this.n>50&&this.av>58){this.n=0;this.av=34;if(this.q>.7){this.q=.66;this.fit()}else{this.fz=1;return}}}this.go()}
};
addEventListener('visibilitychange',()=>{BH.l=0;BH.go()});
