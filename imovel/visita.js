// Visita 3D montada a partir das fotos do anúncio. Sem biblioteca: WebGL2 puro.
const $=(s,e=document)=>e.querySelector(s),cv=$('#cena'),base=document.body.dataset.pasta;
const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
const parado=matchMedia('(prefers-reduced-motion:reduce)').matches;
const V=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in float z;layout(location=1)in float q;
uniform mat4 vp;uniform mat3 R;uniform vec3 C;uniform vec4 K;uniform vec4 G;uniform float zm,vies;
out vec2 uv;out float qq;out vec3 P;invariant gl_Position;
void main(){int gw=int(G.x);vec2 g=vec2(gl_VertexID%gw,gl_VertexID/gw);
 uv=(floor(g/(G.xy-1.)*(G.zw-1.)+.5)+.5)/G.zw;qq=q;float d=z*zm;
 P=C+transpose(R)*(d*vec3((uv-K.zw)/K.xy,1.));gl_Position=vp*vec4(P,1.);gl_Position.z+=vies*gl_Position.w;}`;
const F=`#version 300 es
precision highp float;in vec2 uv;in float qq;out vec4 cor;
uniform sampler2D t;uniform float corte,alfa,borda,luz;uniform vec3 ganho,olho;
void main(){if(qq<corte)discard;
 vec2 b=smoothstep(vec2(0),vec2(borda),min(uv,1.-uv));float a=mix(1.,b.x*b.y,step(.001,borda));
 cor=vec4(pow(texture(t,uv).rgb,vec3(1))*ganho*luz,alfa*a);}`;
const prog=(()=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,V],[gl.FRAGMENT_SHADER,F]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);return p})();
gl.useProgram(prog);const U=new Proxy({},{get:(o,n)=>o[n]??=gl.getUniformLocation(prog,n)});
// planta: chão e paredes pintados com as fotos; o que nenhuma foto mostra fica apagado, só com o fio
const prog2=(()=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec4 a;uniform mat4 vp;out vec4 v;out vec3 P;void main(){v=a;P=p;gl_Position=vp*vec4(p,1.);}`],[gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec4 v;in vec3 P;out vec4 cor;uniform sampler2D t;uniform float luz[8];uniform float alfa;uniform float fio;
void main(){float l=luz[int(v.z+.5)];if(fio>.5){cor=vec4(1.,.76,.49,(.25+.75*l)*alfa);return;}
vec4 c=texture(t,v.xy);vec3 b=mix(vec3(.03,.075,.19),vec3(.045,.105,.25),v.w);cor=vec4(mix(b,c.rgb*(.86+.14*v.w),c.a*l),alfa);}`]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);return p})();
const L=n=>gl.getUniformLocation(prog2,n),U2={vp:L('vp'),luz:L('luz'),alfa:L('alfa'),fio:L('fio')};let planta=null;
function pintaPlanta(alfa){if(!planta)return;gl.useProgram(prog2);gl.uniformMatrix4fv(U2.vp,false,vp);gl.uniform1fv(U2.luz,planta.luz);gl.uniform1f(U2.alfa,alfa);gl.bindVertexArray(planta.vao);gl.bindTexture(gl.TEXTURE_2D,planta.tex);
 gl.enable(gl.CULL_FACE);gl.uniform1f(U2.fio,0);gl.drawArrays(gl.TRIANGLES,0,planta.n);gl.disable(gl.CULL_FACE);gl.uniform1f(U2.fio,1);gl.drawArrays(gl.TRIANGLES,planta.n,planta.m);gl.useProgram(prog)}
function montaPlanta(j,im){const d=[],nomes=Object.keys(j.salas),q=(a,b,c,e,uv,k,w,vira)=>{for(const[i,p]of vira?[[0,a],[1,b],[3,e],[1,b],[2,c],[3,e]]:[[0,a],[3,e],[1,b],[1,b],[3,e],[2,c]])d.push(...p,...uv[i],k,w)};
 const soma=(...v)=>[0,1,2].map(i=>v.reduce((s,x)=>s+x[i],0));
 for(const f of j.faces){const[x,y,w,h]=f.r,a=[(x+.7)/j.w,(y+.7)/j.h],b=[(x+w-.7)/j.w,(y+h-.7)/j.h];q(f.o,soma(f.o,f.u),soma(f.o,f.u,f.v),soma(f.o,f.v),[a,[b[0],a[1]],b,[a[0],b[1]]],nomes.indexOf(f.a),f.t==='chao'?1:Math.abs(f.n[0])*.6,f.t==='chao')}
 const n=d.length/7,E=.014;
 for(const[k,[x0,x1,z0,z1]]of Object.entries(j.salas)){const i=nomes.indexOf(k),z=[[0,0],[0,0],[0,0],[0,0]];const fita=(a,b,c,e,y)=>q([a,y,c],[b,y,c],[b,y,e],[a,y,e],z,i,1);for(const y of[2.302]){fita(x0-E,x1+E,z0-E,z0+E,y);fita(x0-E,x1+E,z1-E,z1+E,y);fita(x0-E,x0+E,z0,z1,y);fita(x1-E,x1+E,z0,z1,y)}}
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12);
 return{vao,n,m:d.length/7-n,luz:new Float32Array(8),nomes,tex:textura(im)}}
const ani=gl.getExtension('EXT_texture_filter_anisotropic');
function textura(im){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(ani)gl.texParameterf(gl.TEXTURE_2D,ani.TEXTURE_MAX_ANISOTROPY_EXT,8);im.close?.();return t}
const foto=async u=>createImageBitmap(await(await fetch(u)).blob(),{premultiplyAlpha:'none'});
// contas
const V3={d:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],x:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],n:a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},m:(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),s:(a,b)=>a.map((v,i)=>v-b[i])};
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let l=0;l<4;l++)for(let k=0;k<4;k++)o[c*4+l]+=a[k*4+l]*b[c*4+k];return o};
const suave=t=>t*t*(3-2*t),lim=(v,a,b)=>Math.min(b,Math.max(a,v)),giro=a=>Math.atan2(Math.sin(a),Math.cos(a));
// câmera: posição, guinada, inclinação
const frente=(y,p)=>[Math.cos(p)*Math.sin(y),Math.sin(p),Math.cos(p)*Math.cos(y)];
let cam={c:[0,1.5,0],y:0,p:0,f:1},atual=0,indo=null,modo='maquete',fotos=[],GW,GH,nIdx,W,H,vp,sujo=true,vel=[0,0],orb={y:-.55,p:.98,r:18},centro=[3.5,0,4.6];
const CORES={};
function mede(){const d=Math.min(devicePixelRatio||1,innerWidth<700?2:1.75);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;gl.viewport(0,0,cv.width,cv.height);sujo=true}
// o campo de visão cobre a tela inteira com a foto, sem moldura
const campo=f=>{const vy=.5/f.k[1],vx=.5/f.k[0];return Math.min(vy,vx/(W/H))*.965};
const campoMaq=()=>Math.max(.36,.43/(W/H));
function matriz(){const w=V3.n(frente(cam.y,cam.p)),r=V3.n(V3.x(w,[0,1,0])).map(v=>v),u=V3.x(r,w),c=cam.c;
 const v=[r[0],u[0],-w[0],0,r[1],u[1],-w[1],0,r[2],u[2],-w[2],0,-V3.d(r,c),-V3.d(u,c),V3.d(w,c),1];
 const n=.08,f=60,t=1/cam.f,P=[t/(W/H),0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0];vp=mul(P,v)}
const naTela=p=>{const m=vp,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[((m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w*.5+.5)*W,(.5-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w*.5)*H,w]};
function malha(f,{corte=0,alfa=1,borda=0,vies=0,luz=1,so=false}){if(!f.tex)return;
 gl.bindVertexArray(f.vao);gl.bindTexture(gl.TEXTURE_2D,f.tex);gl.uniformMatrix4fv(U.vp,false,vp);gl.uniformMatrix3fv(U.R,true,f.r);gl.uniform3fv(U.C,f.c);gl.uniform4fv(U.K,f.k);gl.uniform4f(U.G,GW,GH,504,322);
 gl.uniform1f(U.zm,f.zm);gl.uniform1f(U.vies,vies);gl.uniform1f(U.corte,corte);gl.uniform1f(U.alfa,alfa);gl.uniform1f(U.borda,borda);gl.uniform1f(U.luz,luz);gl.uniform3fv(U.ganho,f.g||[1,1,1]);
 if(so)gl.colorMask(false,false,false,false);gl.drawElements(gl.TRIANGLES,nIdx,gl.UNSIGNED_SHORT,0);if(so)gl.colorMask(true,true,true,true)}
function porCima(f,alfa,corte){if(alfa<.004)return;gl.clear(gl.DEPTH_BUFFER_BIT);malha(f,{corte,so:true});gl.depthFunc(gl.LEQUAL);malha(f,{corte,alfa,borda:.05,vies:-2e-5});gl.depthFunc(gl.LESS)}
function pinta(){gl.clearColor(0,.032,.13,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const w=frente(cam.y,cam.p);
 const nota=f=>{const s=V3.s(f.c,cam.c);return Math.hypot(...s)*.6+(1-V3.d(f.w,w))*1.6};
 if(indo?.voa){pintaPlanta(1);porCima(fotos[atual],1-suave(lim(indo.s/.09,0,1)),0);porCima(fotos[indo.para],suave(lim((indo.s-.91)/.09,0,1)),0)}
 else if(modo==='maquete'||indo?.sobe!==undefined){pintaPlanta(1);if(indo?.sobe!==undefined){const s=indo.sobe?1-indo.s:indo.s,k=suave(lim((s-.8)/.2,0,1));porCima(fotos[indo.para],k,.4*(1-k))}}
 else{const a=fotos[atual],b=indo?fotos[indo.para]:null,ord=[...fotos].sort((x,y)=>nota(y)-nota(x));
  pintaPlanta(1);ord.forEach((f,i)=>{if((GRUPO[f.a]===GRUPO[a.a]||b&&GRUPO[f.a]===GRUPO[b.a]))malha(f,{corte:.5,vies:-.004-(i/ord.length)*.012})});
  const t=indo?indo.s:0;if(b)porCima(b,suave(lim(t*1.7-.25,0,1)),.4*(1-t));porCima(a,1-suave(lim(t*1.7-.45,0,1)),.4*Math.min(1,t*2))}
 rotulos()}
// marcas no chão e nomes dos ambientes
const marcas=$('#marcas');let pontos=[],nomes=[];
function monta(){const usados=[];fotos.forEach((f,i)=>{const g=usados.find(u=>Math.hypot(u.c[0]-f.c[0],u.c[2]-f.c[2])<.9);if(g)g.ids.push(i);else usados.push({c:[f.c[0],0,f.c[2]],ids:[i]})});
 pontos=usados.map(u=>{const b=document.createElement('button');b.className='passo';b.setAttribute('aria-label','Andar até '+fotos[u.ids[0]].a.toLowerCase());b.onclick=()=>vai(melhor(u.ids));marcas.append(b);return{...u,b}});
 const lista=[...new Set(fotos.map(f=>f.a))],nav=$('#ambientes');
 for(const a of lista){const ids=fotos.flatMap((f,i)=>f.a===a?[i]:[]),b=document.createElement('button');b.textContent=a;b.onclick=()=>vai(+(document.body.dataset['ini'+a]??ids[0]),true);nav.append(b);
  const e=document.createElement('button');e.className='nome g';e.textContent=a;e.onclick=b.onclick;e.tabIndex=-1;marcas.append(e);
  const alvo={Entrada:[1.1,0,1.2],Sala:[4.6,0,1.4],Varanda:[8.9,0,2.6],Quarto:[4.3,0,4.5],Cozinha:[-1.5,0,3.3],'Suíte':[.4,0,8.5]}[a];nomes.push({a,b,e,p:alvo})}}
const melhor=ids=>{const w=frente(cam.y,0);return ids.slice().sort((a,b)=>V3.d(fotos[b].w,w)-V3.d(fotos[a].w,w))[0]};
function rotulos(){const m=modo==='maquete',anda=!!indo;
 for(const p of pontos){const d=Math.hypot(p.c[0]-cam.c[0],p.c[2]-cam.c[2]);let x,y,w,ok=false;
  // se o chão ficou fora do quadro, a marca sobe até aparecer
  if(!anda&&!m&&d>.9&&d<9)for(const alt of[0,.3,.6,.9]){const q=[p.c[0],alt,p.c[2]];[x,y,w]=naTela(q);if(w>.3&&x>34&&x<W-34&&y>120&&y<H-(W<700?190:140)&&visivel(q)){ok=true;break}}
  p.b.classList.toggle('on',!!ok);if(ok)p.b.style.transform=`translate(${x}px,${y}px) scale(${lim(3.2/w,.55,1.5)})`}
 if(!anda)document.body.classList.toggle('anda',!m&&pontos.some(p=>p.b.classList.contains('on')));
 for(const n of nomes){n.b.setAttribute('aria-current',!m&&fotos[indo?indo.para:atual].a===n.a);const[x,y,w]=naTela([n.p[0],1.1,n.p[2]]);n.e.classList.toggle('on',m&&!anda&&n.aceso!==false);const l=(n.e.offsetWidth||80)/2+4;n.e.style.transform=`translate(${lim(x,l,W-l)}px,${y}px) translate(-50%,-50%)`}}
// uma marca só aparece se o chão dela está à vista na foto atual
function visivel(q){const f=fotos[atual],s=V3.s(q,f.c),X=V3.d(f.r.slice(0,3),s),Y=V3.d(f.r.slice(3,6),s),Z=V3.d(f.r.slice(6),s);if(Z<=.2)return false;const u=X/Z*f.k[0]+f.k[2],v=Y/Z*f.k[1]+f.k[3];if(u<.02||u>.98||v<0||v>.99)return false;const i=Math.round(v*(GH-1))*GW+Math.round(u*(GW-1));return f.z[i]/65535*f.zm>Z*.8}
const dentro=()=>{document.body.dataset.modo=modo;$('#maquete').textContent=modo==='maquete'?'Entrar':'Ver de cima'};
function vai(i,salto){if(indo||i==null)return;vel=[0,0];const f=fotos[i];
 if(modo==='maquete'){indo={de:{...cam},ate:{c:f.c,y:f.y,p:f.p,f:campo(f)},para:i,t:0,s:0,dur:parado?.01:2.1,sobe:false};return}
 const d=Math.hypot(...V3.s(f.c,cam.c));if(i===atual&&d<.01){indo={de:{...cam},ate:{c:f.c,y:f.y,p:f.p,f:campo(f)},para:i,t:0,s:0,dur:.5};return}
 if(GRUPO[f.a]!==GRUPO[fotos[atual].a]){indo={de:{...cam},ate:{c:f.c,y:f.y,p:f.p,f:campo(f)},para:i,t:0,s:0,dur:parado?.01:2.6,voa:true};return}
 indo={de:{...cam},ate:{c:f.c,y:f.y,p:f.p,f:campo(f)},para:i,t:0,s:0,dur:parado?.01:lim(.55+d*.22+Math.abs(giro(f.y-cam.y))*.22,.8,2)}}
function orbita(){const p=orb.p,r=orb.r*(W/H<1?1.02:1);return{c:[centro[0]-Math.sin(orb.y)*Math.cos(p)*r,Math.sin(p)*r,centro[2]-Math.cos(orb.y)*Math.cos(p)*r],y:orb.y,p:-p-(W<H?.1:0),f:campoMaq()}}
function sobe(){if(indo)return;if(modo==='maquete'){vai(+(document.body.dataset.iniSala||0));return}orb.y=cam.y;indo={de:{...cam},ate:orbita(),para:atual,t:0,s:0,dur:parado?.01:1.8,sobe:true}}
let antes=0;function quadro(ag){requestAnimationFrame(quadro);const dt=Math.min(.05,(ag-antes)/1000);antes=ag;
 if(indo){indo.t+=dt/indo.dur;const s=indo.s=suave(lim(indo.t,0,1)),a=indo.de,b=indo.ate;cam={c:V3.m(a.c,b.c,s),y:a.y+giro(b.y-a.y)*s,p:a.p+(b.p-a.p)*s,f:a.f+(b.f-a.f)*s};if(indo.voa){const h=Math.sin(Math.PI*s);cam.c[1]+=h*8;cam.p-=h*1.05}if(indo.sobe===false){const h=1-s;cam.c[1]=b.c[1]+(a.c[1]-b.c[1])*h*h}
  if(indo.t>=1){atual=indo.para;if(indo.sobe===true)modo='maquete';if(indo.sobe===false)modo='dentro';indo=null;dentro()}sujo=true}
 else if(modo==='maquete'){if(!dedos.size&&!parado){orb.y+=dt*.06;sujo=true}if(Math.abs(vel[0])>1e-4){orb.y+=vel[0];vel[0]*=.92;sujo=true}Object.assign(cam,orbita())}
 else if(!dedos.size&&(Math.abs(vel[0])+Math.abs(vel[1])>2e-5)){cam.y+=vel[0];cam.p=lim(cam.p+vel[1],-.75,.6);vel=vel.map(v=>v*.92);sujo=true;if(Math.abs(vel[0])<2e-4)procura()}
 if(acende<1e3&&modo==='maquete'){acende+=dt;planta.nomes.forEach((n,i)=>planta.luz[i]=suave(lim((acende-.5-ORDEM.indexOf(n)*.42)/.7,0,1)));nomes.forEach(n=>n.aceso=acende>.9+.42*ORDEM.indexOf(n.a));sujo=true;if(acende>9)acende=1e3}
 if(sujo){sujo=false;matriz();pinta()}}
let acende=0;const GRUPO={Entrada:1,Sala:1,Varanda:1,Quarto:2,Cozinha:3,'Suíte':4},ORDEM=['Entrada','Sala','Varanda','Cozinha','Corredor','Quarto','Suíte'];
// ao olhar para longe da foto, passa sozinho para a foto que mostra aquele lado
function procura(){if(indo||modo!=='dentro')return;const w=frente(cam.y,0),a=fotos[atual],n=f=>V3.d(V3.n([f.w[0],0,f.w[2]]),w);if(n(a)>.8)return;let m=null,mn=n(a)+.25;fotos.forEach((f,i)=>{const d=Math.hypot(...V3.s(f.c,cam.c));if(d<3.4&&n(f)-d*.1>mn){mn=n(f)-d*.1;m=i}});if(m!=null)vai(m)}
const dedos=new Map();let abre=0,andou=0;
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);dedos.set(e.pointerId,[e.clientX,e.clientY]);vel=[0,0];andou=0;$('#dica').classList.add('fora')};
cv.onpointermove=e=>{const d=dedos.get(e.pointerId);if(!d||indo)return;const dx=e.clientX-d[0],dy=e.clientY-d[1];
 if(dedos.size===2){const o=[...dedos].find(([k])=>k!==e.pointerId)[1],n=Math.hypot(e.clientX-o[0],e.clientY-o[1]);if(abre&&n<abre*.72&&modo==='dentro'){dedos.clear();abre=0;return sobe()}if(abre&&n>abre*1.35&&modo==='maquete'){dedos.clear();abre=0;return sobe()}abre||=n;dedos.set(e.pointerId,[e.clientX,e.clientY]);return}
 andou+=Math.abs(dx)+Math.abs(dy);dedos.set(e.pointerId,[e.clientX,e.clientY]);const k=2*cam.f/H;
 if(modo==='maquete'){vel=[dx*.004,0];orb.y+=vel[0];orb.p=lim(orb.p+dy*.004,.55,1.45)}else{vel=[dx*k,dy*k];cam.y+=vel[0];cam.p=lim(cam.p+vel[1],-.75,.6)}sujo=true};
cv.onpointerup=cv.onpointercancel=e=>{const tinha=dedos.delete(e.pointerId);abre=0;if(!tinha||indo)return;if(andou<7&&modo==='dentro'){const t=pontos.filter(p=>p.b.classList.contains('on')).map(p=>{const[x,y]=naTela(p.c);return[Math.hypot(x-e.clientX,y-e.clientY),p]}).sort((a,b)=>a[0]-b[0])[0];if(t&&t[0]<150)vai(melhor(t[1].ids))}else procura()};
cv.addEventListener('wheel',e=>{e.preventDefault();if(indo)return;if(e.deltaY>18&&modo==='dentro')sobe();else if(e.deltaY<-18&&modo==='maquete')sobe()},{passive:false});
addEventListener('keydown',e=>{if(indo||e.metaKey||e.ctrlKey)return;const k=e.key;if(k==='ArrowLeft'||k==='ArrowRight'){const s=k==='ArrowLeft'?1:-1;if(modo==='maquete')orb.y+=s*.15;else vel=[s*.045,0];sujo=true}if(k==='ArrowUp'&&modo==='dentro'){const w=frente(cam.y,0),c=pontos.map(p=>{const s=V3.s(p.c,cam.c),d=Math.hypot(s[0],s[2]);return[d>.9&&d<5?V3.d([s[0]/d,0,s[2]/d],w)-d*.05:-9,p]}).sort((a,b)=>b[0]-a[0])[0];if(c[0]>.6)vai(melhor(c[1].ids))}if(k==='ArrowDown'&&modo==='dentro')sobe()});
$('#maquete').onclick=sobe;addEventListener('resize',()=>{mede();if(modo==='dentro'&&fotos[atual])cam.f=campo(fotos[atual])});
async function carrega(){const[j,b]=await Promise.all([fetch(base+'cena.json').then(r=>r.json()),fetch(base+'formas.bin').then(r=>r.arrayBuffer())]);GW=j.gw;GH=j.gh;const n=GW*GH,idx=new Uint16Array((GW-1)*(GH-1)*6);let k=0;
 for(let y=0;y<GH-1;y++)for(let x=0;x<GW-1;x++){const a=y*GW+x;idx.set([a,a+GW,a+1,a+1,a+GW,a+GW+1],k);k+=6}nIdx=k;
 const ib=gl.createBuffer(),vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
 fotos=j.fotos.map((f,i)=>{f.vao=gl.createVertexArray();gl.bindVertexArray(f.vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,1,gl.UNSIGNED_SHORT,true,0,i*n*3);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,1,gl.UNSIGNED_BYTE,true,0,i*n*3+n*2);
  f.z=new Uint16Array(b.slice(i*n*3,i*n*3+n*2));f.w=f.r.slice(6);f.y=Math.atan2(f.w[0],f.w[2]);f.p=Math.asin(f.w[1]);f.peso=-i;return f});
 monta();
 let prontas=0;const conta=()=>{$('#andamento').style.transform=`scaleX(${++prontas/(fotos.length+1)})`;sujo=true};
 const pj=await(await fetch(base+'planta.json')).json();planta=montaPlanta(pj,await foto(base+'planta.webp'));conta();
 const resto=Promise.all(fotos.map(async f=>{f.tex=textura(await foto(base+f.n+'.webp'));conta()}));
 document.body.classList.add('pronta');dentro();window.visita={vai,sobe,fotos,estado:()=>({modo,atual,indo:!!indo,cam}),olha:(y,p=0)=>{cam.y+=y;cam.p+=p;sujo=true}}}
gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);mede();dentro();await carrega();requestAnimationFrame(quadro);
