// Background story: seven civilizations, one for each open window between the page's sections.
// Scrolling sinks one civilization into the ground and raises the next. Needs three.min.js.
{
const cv=document.getElementById("city"),T=window.THREE,V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI;
let R;
try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:/still/.test(document.documentElement.className)})}catch(e){}
if(R){
const small=innerWidth<700,calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.outputEncoding=T.sRGBEncoding;R.setClearColor(0,0);
const S=new T.Scene(),C=new T.PerspectiveCamera(30,1,1,400);
S.fog=new T.Fog(0xf0f0f0,30,80);
S.add(new T.HemisphereLight(0xffffff,0x9a9a9a,.62));
const sun=new T.DirectionalLight(0xffffff,.72);sun.castShadow=true;S.add(sun,sun.target);
sun.shadow.mapSize.set(small?1024:2048,small?1024:2048);sun.shadow.normalBias=.04;sun.shadow.bias=-.0006;sun.shadow.radius=3;
const reach=(w,h)=>{Object.assign(sun.shadow.camera,{left:-w,right:w,top:h,bottom:-h,near:1,far:160});sun.shadow.camera.updateProjectionMatrix()};reach(24,18);
const gm=new T.MeshLambertMaterial({color:0xffffff}),ground=new T.Mesh(new T.PlaneGeometry(900,900),gm);ground.rotation.x=-PI/2;ground.receiveShadow=true;S.add(ground);

// Soft studio light for the glass to reflect.
const env=(()=>{const s=new T.Scene(),g=new T.SphereGeometry(20,24,16),c=[];for(let i=0;i<g.attributes.position.count;i++){const y=g.attributes.position.getY(i)/20,k=y<0?.35:.55+.45*y;c.push(k,k,k)}
 g.setAttribute("color",new T.Float32BufferAttribute(c,3));s.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));
 for(const [x,w,k] of [[-12,5,1],[6,3,1],[13,2,.05],[-3,2,.05]]){const m=new T.Mesh(new T.BoxGeometry(w,26,.2),new T.MeshBasicMaterial({color:new T.Color(k,k,k)}));m.position.set(x,2,13);m.lookAt(0,2,0);s.add(m)}
 const p=new T.PMREMGenerator(R),t=p.fromScene(s,.02).texture;p.dispose();return t})();
const stone=new T.MeshLambertMaterial({vertexColors:true}),glass=new T.MeshStandardMaterial({vertexColors:true,metalness:.85,roughness:.22,envMap:env,envMapIntensity:.95});

let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
let P,O;// parts being collected for the current building, and its placing matrix
const put=(g,m,c,gl)=>P.push([g,O?O.clone().multiply(m):m,c,gl]);
const mat=(x,y,z,sx=1,sy=1,sz=1,ry=0,rx=0,rz=0)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,"YXZ")),V(sx,sy,sz));
const cache={},geo=(k,f)=>cache[k]||(cache[k]=f());
const at=(x,y,z,f,ry=0,s=1)=>{const o=O;O=(o||new T.Matrix4()).clone().multiply(mat(x,y,z,s,s,s,ry));f();O=o};
const box=(x,y,z,w,h,d,c=.9,ry=0,gl)=>put(geo("b",()=>new T.BoxGeometry(1,1,1).translate(0,.5,0)),mat(x,y,z,w,h,d,ry),c,gl);
const cyl=(x,y,z,rt,rb,h,c=.9,n=20,gl)=>{const q=+(rt/rb).toFixed(3);put(geo("c"+q+"|"+n,()=>new T.CylinderGeometry(q,1,1,n).translate(0,.5,0)),mat(x,y,z,rb,h,rb),c,gl)};
const frus=(x,y,z,w,d,h,t,c=.9,gl)=>put(geo("f"+t,()=>new T.CylinderGeometry(Math.SQRT1_2*t,Math.SQRT1_2,1,4,1).rotateY(PI/4).toNonIndexed().translate(0,.5,0)),mat(x,y,z,w,h,d),c,gl);
const dome=(x,y,z,r,h,c=.92,n=28,gl)=>put(geo("d"+n,()=>new T.SphereGeometry(1,n,12,0,PI*2,0,PI/2)),mat(x,y,z,r,h,r),c,gl);
const ball=(x,y,z,r,c=.9)=>put(geo("s",()=>new T.SphereGeometry(1,12,8)),mat(x,y,z,r,r,r),c);
const ring=(x,y,z,r,t,c=.9,rx=PI/2,gl)=>put(geo("r"+(t/r).toFixed(3),()=>new T.TorusGeometry(1,t/r,10,64)),mat(x,y,z,r,r,r,0,rx),c,gl);
const gable=(x,y,z,w,h,d,c=.8,ry=0)=>put(geo("g",()=>{const s=new T.Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(0,1);s.lineTo(-.5,0);return new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false}).translate(0,0,-.5)}),mat(x,y,z,w,h,d,ry),c);
const barrel=(x,y,z,w,h,d,c=.9)=>put(geo("v",()=>new T.CylinderGeometry(1,1,1,20,1,false,-PI/2,PI).rotateZ(PI/2).rotateX(0)),mat(x,y,z,w,h,d),c);
const lathe=(x,y,z,f,h,c=.9,n=40,gl)=>{const p=[];for(let i=0;i<=30;i++)p.push(new T.Vector2(f(i/30),h*i/30));put(new T.LatheGeometry(p,n),mat(x,y,z),c,gl)};
const bar=(a,b,r,c=.3,n=5)=>{const d=b.clone().sub(a),l=d.length(),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize());put(geo("t"+n,()=>new T.CylinderGeometry(1,1,1,n).translate(0,.5,0)),new T.Matrix4().compose(a,q,V(r,l,r)),c)};
// Pointed or round opening; wall() is a slab with a row of arches cut through it.
const archShape=(w,h,pt)=>{const s=new T.Path();s.moveTo(-w/2,0);s.lineTo(-w/2,h);if(pt){s.quadraticCurveTo(-w/2,h+w*.55,0,h+w*.95);s.quadraticCurveTo(w/2,h+w*.55,w/2,h)}else s.absarc(0,h,w/2,PI,0,true);s.lineTo(w/2,0);return s};
const wall=(x,y,z,n,sp,h,d,aw,ah,c=.9,ry=0)=>{const s=new T.Shape(),W=n*sp;s.moveTo(-W/2,0);
 for(let i=0;i<n;i++){const cx=-W/2+sp*(i+.5);s.lineTo(cx-aw/2,0);s.lineTo(cx-aw/2,ah);s.absarc(cx,ah,aw/2,PI,0,true);s.lineTo(cx+aw/2,0)}
 s.lineTo(W/2,0);s.lineTo(W/2,h);s.lineTo(-W/2,h);put(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:10}).translate(0,0,-d/2),mat(x,y,z,1,1,1,ry),c)};
const lancet=(x,y,z,w,h,c=.16,ry=0)=>put(geo("l"+(h/w).toFixed(2),()=>new T.ExtrudeGeometry(new T.Shape(archShape(1,h/w,1).getPoints(8)),{depth:.12,bevelEnabled:false})),mat(x,y,z,w,w,w,ry),c);

const ERAS=[
{name:"Ancient Egypt",when:"about 2500 BC",say:"Stone is cut, dragged and lifted by hand.",sky:.95,sun:[-20,13,12],make(b){
 const pyr=(w,h)=>{const n=46;for(let i=0;i<n;i++){const k=1-i/n;box(0,h*i/n,0,w*k,h/n*1.02,w*k,.88+.05*(i%2))}};
 b(-1.5,-9,()=>pyr(12,7.6),.0);b(10.5,-17,()=>pyr(11,7),0);b(-14,-19,()=>pyr(9,5.6),0);b(-9.6,-6.5,()=>pyr(2.6,1.8));b(-12.6,-7.3,()=>pyr(2.2,1.5));
 b(4.8,-1.5,()=>{for(const s of[-1,1]){at(s*1.75,0,0,()=>{frus(0,0,0,2.5,1.2,2.9,.86,.93);box(0,2.9,0,2.3,.16,1.12,.98);for(const y of[.6,1.25,1.9])box(0,y,.52-y*.03,1.5,.05,.12,.6)});bar(V(s*.75,0,.85),V(s*.75,3.6,.85),.035,.35)}box(0,1.75,0,1.15,.5,.8,.9);box(0,0,-.1,.95,1.75,.5,.14)},-.28);
 const ob=()=>{box(0,0,0,.7,.3,.7,.85);frus(0,.3,0,.42,.42,3.1,.66,.97);frus(0,3.4,0,.28,.28,.32,.02,.6)};b(1.9,1.6,ob);b(5.6,2.9,ob);
 const sph=()=>{box(0,0,0,.62,.26,1.7,.8);box(0,.26,-.1,.44,.36,1.2,.93);box(-.14,.26,.62,.12,.14,.5,.93);box(.14,.26,.62,.12,.14,.5,.93);frus(0,.5,.42,.5,.4,.52,.62,.95);ball(0,.84,.54,.16,.98)};
 for(let i=0;i<4;i++){b(2.1-i*1.05,3.1+i*.95,sph,2.2,.8);b(5.1-i*1.2,4.6+i*1.1,sph,-.9,.8)}
 const palm=()=>{let p=V(0,0,0);for(let i=0;i<5;i++){const q=V(.05*i*i*.4,(i+1)*.36,0);bar(p,q,.055-.005*i,.5,7);p=q}for(let i=0;i<9;i++){const a=i*PI*2/9,m=p.clone().add(V(Math.cos(a)*.42,.16,Math.sin(a)*.42));bar(p,m,.03,.3,4);bar(m,p.clone().add(V(Math.cos(a)*.85,-.22,Math.sin(a)*.85)),.02,.3,4)}};
 for(const[x,z,s]of[[-6.4,1.5,1],[-7.3,2.4,1.25],[-5.6,2.9,.85],[-8.4,.6,1.1],[9.8,1.2,1.1],[10.6,2.2,.9],[-11,2,1.2]])b(x,z,palm,rnd()*6,s);
 for(const[x,z]of[[-4.6,-.6],[-6.3,-1.4],[-3.2,-1.5]])b(x,z,()=>{frus(0,0,0,1.5,1.1,.55,.88,.9);box(0,.55,0,.9,.1,.7,.97);box(0,0,.5,.26,.4,.12,.16)});
}},
{name:"Greece and Rome",when:"about 400 BC to AD 100",say:"Columns, arches and domes let buildings open up.",sky:.96,sun:[-16,17,16],make(b){
 const col=(h,r)=>{box(0,0,0,r*3,.08,r*3,.93);cyl(0,.08,0,r*.82,r,h-.3,.97,12);cyl(0,h-.22,0,r*1.35,r*.85,.12,.95,16);box(0,h-.1,0,r*3,.1,r*3,.96)};
 b(1.6,-3.5,()=>{const W=7.6,D=11,H=3.3;for(let i=0;i<4;i++)box(0,i*.2,0,W+1.8-i*.4,.2,D+1.8-i*.4,.88+i*.02);at(0,.8,0,()=>{for(let i=0;i<8;i++){const x=-W/2+.3+i*(W-.6)/7;at(x,0,D/2-.3,()=>col(H,.24));at(x,0,-D/2+.3,()=>col(H,.24))}for(let i=1;i<11;i++){const z=D/2-.3-i*(D-.6)/11;at(-W/2+.3,0,z,()=>col(H,.24));at(W/2-.3,0,z,()=>col(H,.24))}
  box(0,0,0,W-2.2,H,D-2.6,.84);box(0,0,(D-2.6)/2,1.5,2.5,.06,.13);box(0,H,0,W+.1,.42,D+.1,.95);for(let i=0;i<16;i++)box(-W/2+.25+i*(W-.5)/15,H+.42,D/2,.2,.34,.14,.8);box(0,H+.42,0,W,.36,D,.9);box(0,H+.78,0,W+.5,.12,D+.5,.98);gable(0,H+.9,0,W+.4,1.45,D+.3,.93);gable(0,H+1,D/2+.12,W-1,1.1,.1,.72)})},-.42);
 b(-9,-5,()=>{cyl(0,0,0,3.1,3.1,3.1,.9,48);for(let i=0;i<3;i++)cyl(0,3.1+i*.2,0,3.05-i*.3,3.15-i*.3,.2,.95,48);dome(0,3.6,0,2.5,1.9,.94,48);cyl(0,5.45,0,.4,.45,.1,.4);at(0,0,3.6,()=>{box(0,0,0,4.6,.3,2.2,.9);for(let i=0;i<6;i++)at(-1.95+i*.78,.3,.75,()=>col(2.2,.17));box(0,2.5,0,4.6,.4,2.1,.95);gable(0,2.9,0,4.8,.95,2.2,.9);box(0,.3,-.7,3.9,2.2,.2,.3)})},.35);
 b(-1,-22,()=>{wall(0,0,0,17,3.1,4.6,1.1,2.2,2.6,.9);wall(0,4.6,0,34,1.55,2,.9,1.05,.95,.94);box(0,6.6,0,53,.3,1.1,.97)},.06);
 for(const[x,z,h]of[[7.6,3.4,2.5],[8.7,3.1,1.5],[9.8,2.8,2.9],[-5.4,3.2,1],[-4.3,3.5,2.2]])b(x,z,()=>h>2?col(h,.2):cyl(0,0,0,.18,.2,h,.95,12));
 b(-4.4,3.8,()=>{box(0,0,0,.9,.7,.7,.9);cyl(0,.7,0,.13,.2,.85,.96,10);ball(0,1.7,0,.15,.98)},.4,.9);
 const cyp=()=>{cyl(0,0,0,.04,.05,.3,.3,6);lathe(0,.25,0,t=>.27*Math.sin(PI*Math.min(1,t*.93+.05))*(1-t*.35),2.1,.42,9)};for(const[x,z,s]of[[-13,-1,1.2],[-12,-.2,1],[11,-3,1.3],[12,-2.2,1],[13.2,-3.2,1.2],[-5.3,-9,1.4]])b(x,z,cyp,0,s);
}},
{name:"South Indian temple cities",when:"about AD 1000 to 1600",say:"Towers rise tier by tier, and every tier is carved.",sky:.93,sun:[18,15,14],make(b){
 const gop=(W,D,n,hh)=>{box(0,0,0,W+.5,.35,D+.5,.8);box(0,.35,0,W,1.7,D,.9);for(let i=0;i<9;i++)box(-W/2+.2+i*(W-.4)/8,.35,D/2,.14,1.7,.16,.97);box(0,2.05,0,W+.35,.16,D+.35,.98);box(0,.0,D/2+.02,W*.2,1.55,.14,.1);
  let y=2.2;for(let i=0;i<n;i++){const k=1-i/n*.5,w=W*k*.94,d=D*k*.9,h=hh*(1-i*.035);box(0,y,0,w*.93,h,d*.9,.74);const m=Math.max(5,Math.round(11*k));
   for(let j=0;j<m;j++){const x=-w/2+w*(j+.5)/m,s=w/m;for(const q of[1,-1]){box(x,y,q*d*.45,s*.62,h*.6,.16,.95);dome(x,y+h*.6,q*d*.45,s*.33,h*.3,.98,8)}}
   for(let j=0;j<4;j++)for(const q of[1,-1]){const z=-d*.4+d*.8*(j+.5)/4;box(q*w*.47,y,z,.16,h*.6,d*.13,.93);dome(q*w*.47,y+h*.6,z,d*.08,h*.3,.97,8)}
   box(0,y+.02,d*.46,w*.11,h*.7,.14,.14);box(0,y+h*.92,0,w*1.01,h*.1,d*1.01,.97);y+=h}
  const w=W*.5,d=D*.44;box(0,y,0,w*.9,.25,d*.8,.8);barrel(0,y+.25,0,w,d*.75,d*.62,.95);for(const q of[-1,1])for(const[k,cc]of[[1,.98],[.62,.6]])put(geo("hs",()=>new T.TorusGeometry(1,.09,8,32,PI)),mat(q*w*.5,y+.25,0,d*.62*k,d*.75*k,.8,PI/2),cc);
  for(let i=0;i<7;i++){const x=-w*.42+i*w*.14;cyl(x,y+.2+d*.75,0,.03,.07,.2,.4,8);ball(x,y+.45+d*.75,0,.07,.35);cyl(x,y+.5+d*.75,0,.005,.03,.2,.35,6)}};
 b(0,-3,()=>gop(5.4,3.6,8,.72),-.22);b(-11.5,-14,()=>gop(4.6,3.2,8,.66),.1);
 b(9.6,-8.5,()=>{box(0,0,0,5,.5,5,.85);box(0,.5,0,4.2,2,4.2,.9);let y=2.5;for(let i=0;i<12;i++){const k=1-i/12*.72,h=.52;box(0,y,0,4.2*k,h*.8,4.2*k,.78+.03*(i%2));box(0,y+h*.8,0,4.35*k,h*.2,4.35*k,.98);const m=Math.max(3,7-(i/2|0));for(let j=0;j<m;j++)for(const q of[0,1,2,3])at(0,y,0,()=>box(-2.1*k+4.2*k*(j+.5)/m,0,2.12*k,.28*k+.06,h*.6,.1,.96),q*PI/2);y+=h}cyl(0,y,0,.55,.5,.3,.85,8);dome(0,y+.3,0,.85,.95,.95,8);ball(0,y+1.32,0,.14,.35);cyl(0,y+1.4,0,.01,.05,.35,.35)},.2);
 b(-6.6,-.8,()=>{box(0,0,0,5,.45,3,.85);for(let i=0;i<7;i++)for(let j=0;j<4;j++){const x=-2.2+i*4.4/6,z=-1.2+j*.8;box(x,.45,z,.24,.3,.24,.8);cyl(x,.75,z,.08,.1,.8,.96,8);box(x,1.5,z,.36,.14,.36,.92)}box(0,1.64,0,5.2,.22,3.2,.97);box(0,1.86,0,4.8,.12,2.8,.85);for(let i=0;i<8;i++){box(-2.3+i*4.6/7,1.98,1.35,.3,.2,.16,.95);dome(-2.3+i*4.6/7,2.18,1.35,.16,.14,.97,8)}},.3);
 for(const s of[-1,1])b(s*10.4,-3.4+(s<0?-1:0),()=>{box(0,0,0,12,1.5,.4,.88);box(0,1.5,0,12.1,.1,.55,.97);for(let i=0;i<20;i++)dome(-5.7+i*.6,1.6,0,.15,.22,.95,8)},s*.06);
 b(4.6,1.8,()=>{box(0,0,0,.8,.25,.8,.85);cyl(0,.25,0,.06,.09,3.9,.55,10);for(let i=0;i<9;i++)cyl(0,.6+i*.38,0,.11,.11,.05,.85,10);box(.18,4,0,.5,.05,.05,.4);box(.18,3.8,0,.4,.05,.05,.4)});
 b(3.4,3.6,()=>{for(let i=0;i<5;i++){const w=3.4-i*.5;for(const q of[0,1,2,3])at(0,0,0,()=>box(0,0,w/2+.1,w+.45,.42-i*.08,.24,.9-i*.05),q*PI/2)}box(0,0,0,1.2,.03,1.2,.35)},.35);
}},
{name:"Medieval Europe",when:"about AD 1200",say:"Thin stone ribs carry walls of glass to new heights.",sky:.9,sun:[-18,14,9],make(b){
 const spire=(w,h,r)=>{for(let i=0;i<4;i++){const y=i*h/4,k=1-i*.05;box(0,y,0,w*k,h/4,w*k,.88+i*.02);box(0,y+h/4-.08,0,w*k+.14,.1,w*k+.14,.98);for(const q of[0,1,2,3])at(0,y,0,()=>{for(const x of[-.2,.2])lancet(x*w*k,.22,w*k/2-.06,w*.2,h/4-.75)},q*PI/2)}
  for(const x of[-1,1])for(const z of[-1,1]){box(x*w*.52,0,z*w*.52,w*.16,h*.96,w*.16,.94);frus(x*w*.46,h,z*w*.46,.26,.26,.95,.03,.7)}cyl(0,h,0,.02,w*.46,r,.62,8);bar(V(0,h+r,0),V(0,h+r+.4,0),.02,.2);box(0,h+r+.22,0,.2,.03,.03,.2)};
 b(.4,-3,()=>{at(-2.05,0,4,()=>spire(1.75,6.4,3.3));at(2.05,0,4,()=>spire(1.75,6.4,3.3));box(0,0,3.9,2.4,5,1.4,.92);gable(0,5,3.9,2.4,1.5,1.4,.85);ring(0,3.75,4.62,.72,.07,.99,0);put(geo("q",()=>new T.CylinderGeometry(1,1,.1,32).rotateX(PI/2)),mat(0,3.75,4.6,.7,.7,.5),.14);for(let i=0;i<8;i++){const a=i*PI/8;bar(V(-Math.cos(a)*.7,3.75-Math.sin(a)*.7,4.66),V(Math.cos(a)*.7,3.75+Math.sin(a)*.7,4.66),.022,.97)}
  for(const x of[-.0])for(let i=3;i>=0;i--)lancet(x,0,4.6+(3-i)*.035,.7+i*.22,1.15+i*.12,i%2?.96:.6);lancet(0,0,4.74,.62,1.05,.1);
  box(0,0,-1.8,3.3,4.4,10.5,.9);gable(0,4.4,-1.8,3.6,2,10.6,.52);box(0,0,-1.8,6.2,2,10,.86);gable(0,2,-1.8,6.3,.7,10,.6);
  for(let i=0;i<7;i++){const z=2.4-i*1.45;for(const s of[-1,1]){box(s*3.35,0,z,.55,3,.32,.95);frus(s*3.35,3,z,.32,.32,.9,.03,.7);let p=V(s*3.3,2.8,z);for(let j=1;j<=6;j++){const t=j/6,q=V(s*(3.3-1.65*t),2.8+1.3*Math.sin(t*PI/2),z);bar(p,q,.085,.96,6);p=q}at(s*1.66,2.2,z-.72,()=>lancet(0,.35,-.02,.42,1),s*PI/2);at(s*3.1,.2,z-.72,()=>lancet(0,.1,-.02,.42,.85),s*PI/2)}}cyl(0,6,-3.4,.02,.35,3.2,.45,8)},-.5);
 b(-10.5,-8,()=>{const tw=(x,z,r,h)=>{cyl(x,0,z,r,r*1.08,h,.88,24);cyl(x,h,z,r*1.18,r*1.05,.25,.95,24);for(let i=0;i<10;i++){const a=i*PI/5;box(x+Math.cos(a)*r*1.05,h+.25,z+Math.sin(a)*r*1.05,.24,.26,.24,.95,-a)}cyl(x,h+.2,z,.02,r*.98,r*2,.5,24);box(x,h*.6,z+r,.1,.45,.1,.12)};frus(0,0,0,9,8,1.3,.8,.82);at(0,1.2,0,()=>{tw(-3,2.4,.85,3.6);tw(3,2.4,.85,3.6);tw(-3,-2.4,.8,4.2);tw(3,-2.4,.8,4.2);tw(0,-.6,1.35,6);for(const z of[-2.4,2.4]){box(0,0,z,6,2.4,.45,.9);for(let i=0;i<11;i++)box(-2.6+i*.52,2.4,z,.26,.26,.45,.96)}for(const x of[-3,3])box(x,0,0,.45,2.4,4.8,.86);lancet(0,0,2.58,1,.95,.1)})},.3);
 const house=(h,c)=>()=>{box(0,0,0,1.15,h,1.4,c);box(0,h*.5,0,1.27,h*.5,1.52,c+.05);gable(0,h,0,1.42,1.05,1.66,.45);for(const y of[.55,1.05])for(const x of[-.3,.3])if(y<h)box(x,y*h/1.5,.74,.2,.26,.08,.16);box(.32,h+.4,-.3,.2,.8,.2,.7)};
 for(const[x,z,h,r]of[[7.6,.8,1.5,-.4],[9.1,.2,1.9,-.3],[10.6,-.3,1.6,-.25],[8.6,-2.6,1.8,-.5],[10.3,-3.2,1.5,-.2],[12.2,-1.4,1.9,-.2],[-6.6,1.7,1.5,.5],[-8.1,1,1.8,.45],[-9.6,.6,1.5,.3],[12.6,-4.8,1.7,0],[7.8,3,1.4,-.6]])b(x,z,house(h,.86+rnd()*.08),r);
}},
{name:"The industrial age",when:"about 1780 to 1900",say:"Steam, iron and rail bring machines into every city.",sky:.84,sun:[17,12,15],make(b,L){
 b(.5,-6,()=>{const pr=t=>2.9*Math.pow(1-t,1.75)+.13,H=11.5,N=15;for(let i=0;i<N;i++){const a=i/N,c=(i+1)/N,r=pr(a),q=pr(c),w=r*.24+.05,v=q*.24+.05;for(const x of[-1,1])for(const z of[-1,1]){const cs=(R,W,y)=>[V(x*R,y,z*R),V(x*(R-W),y,z*R),V(x*(R-W),y,z*(R-W)),V(x*R,y,z*(R-W))],A=cs(r,w,H*a),B=cs(q,v,H*c);for(let k=0;k<4;k++){bar(A[k],B[k],.045,.16);bar(A[k],B[(k+1)%4],.022,.22,4);bar(A[(k+1)%4],B[k],.022,.22,4)}}
   if(i>6)for(const s of[-1,1]){bar(V(-r,H*a,s*r),V(q,H*c,s*q),.022,.22,4);bar(V(r,H*a,s*r),V(-q,H*c,s*q),.022,.22,4);bar(V(s*r,H*a,-r),V(s*q,H*c,q),.022,.22,4)}}
  for(const[t,e]of[[.2,.35],[.44,.25],[.93,.14]]){const r=pr(t)+e;box(0,H*t,0,r*2,.16,r*2,.3);box(0,H*t+.16,0,r*2+.1,.05,r*2+.1,.85)}cyl(0,H,0,.02,.09,1.2,.15,6);for(const q of[0,1])at(0,0,0,()=>{for(const s of[-1,1]){let p=V(-2.1,.4,s*2.75);for(let j=1;j<=12;j++){const a=PI-j*PI/12,n=V(Math.cos(a)*2.1,.4+Math.sin(a)*1.75,s*2.75);bar(p,n,.06,.16);p=n}}},q*PI/2)},.5,.9);
 b(-8.2,-3,()=>{for(let i=0;i<5;i++){at(-3+i*1.5,0,0,()=>{box(0,0,0,1.5,1.9,4.6,.72+.05*(i%2));const s=new T.Shape();s.moveTo(-.75,0);s.lineTo(.75,0);s.lineTo(.75,.95);s.lineTo(-.75,0);put(new T.ExtrudeGeometry(s,{depth:4.6,bevelEnabled:false}).translate(0,0,-2.3),mat(0,1.9,0),.55);box(.77,2,0,.04,.72,4.2,.15);for(const x of[-.36,.36]){lancet(x,.45,2.28,.36,.7,.14)}box(0,1.72,2.32,1.5,.1,.1,.92)})}},.35);
 const chim=h=>()=>{box(0,0,0,1,.9,1,.7);cyl(0,.9,0,.24,.42,h,.66,20);for(const k of[.9,.96])cyl(0,.9+h*k,0,.3,.3,.09,.9,20)};
 for(const[x,z,h]of[[-12.6,-5.5,6],[-10.4,-7,7.2],[-5.2,-7.6,5.6],[8.4,-9,6.4]]){b(x,z,chim(h));L.push({t:"smoke",x,z,y:h+1})}
 b(9.6,-4.6,()=>{box(0,0,0,1.7,6.2,1.7,.84);for(let i=0;i<5;i++){box(0,.7+i*1.1,0,1.8,.07,1.8,.96);for(const q of[0,1,2,3])at(0,.85+i*1.1,0,()=>{for(const x of[-.4,0,.4])box(x,0,.84,.16,.7,.06,.2)},q*PI/2)}box(0,6.2,0,2.05,1.7,2.05,.92);for(const q of[0,1,2,3])at(0,7.05,0,()=>{put(geo("q",()=>new T.CylinderGeometry(1,1,.1,32).rotateX(PI/2)),mat(0,0,1.03,.7,.7,1),.99);ring(0,0,1.08,.72,.05,.25,0);box(0,0,1.1,.05,.5,.03,.1);box(.15,0,1.1,.34,.05,.03,.1)},q*PI/2);frus(0,7.9,0,2.1,2.1,2.4,.05,.4);bar(V(0,10.2,0),V(0,11,0),.03,.2)},-.3);
 b(0,2.6,()=>{wall(0,0,0,16,2.3,2,1.3,1.75,.75,.76);box(0,2,0,36.8,.12,1.5,.93);for(const z of[-.28,.28])box(0,2.12,z,36.8,.05,.05,.2);for(const z of[-.72,.72])box(0,2.12,z,36.8,.2,.05,.86)});
 L.push({t:"train"});
 b(5.6,-2.4,()=>{for(let i=0;i<12;i++){const a=i*PI/6;bar(V(Math.cos(a)*1.45,0,Math.sin(a)*1.45),V(Math.cos(a)*1.45,2.7,Math.sin(a)*1.45),.05,.18)}for(const y of[1.3,2.7])ring(0,y,0,1.45,.05,.2);cyl(0,0,0,1.3,1.3,1.9,.74,36);dome(0,1.9,0,1.3,.35,.86,36)});
 for(const[x,z,w,h]of[[13,-3,2.6,2.6],[14,-7,3,3.4],[-15,-1.6,2.6,2.4]])b(x,z,()=>{box(0,0,0,w,h,2.2,.74);box(0,h,0,w+.15,.12,2.35,.93);for(let i=0;i<5;i++)for(let j=0;j<(h/.75|0);j++)box(-w/2+w*(i+.5)/5,.3+j*.75,1.1,.24,.42,.05,.16)},x>0?-.3:.35);
}},
{name:"The modern city",when:"about 1930 to today",say:"Steel frames, lifts and glass turn streets into skylines.",sky:.91,sun:[-17,18,13],make(b,L){
 const tower=(w,d,h,f,gc=.3)=>{box(0,0,0,w,h,d,gc,0,1);const n=Math.round(h/f);for(let i=0;i<=n;i++)box(0,i*h/n-.02,0,w+.07,.045,d+.07,.96);const m=Math.round(w/.42),k=Math.round(d/.42);for(let i=0;i<=m;i++)for(const s of[-1,1])box(-w/2+i*w/m,0,s*d/2,.03,h,.07,.9);for(let i=0;i<=k;i++)for(const s of[-1,1])box(s*w/2,0,-d/2+i*d/k,.07,h,.03,.9)};
 b(-.6,-4.5,()=>{const st=[[4.2,1.6],[3.3,3.6],[2.7,3],[2,1.4],[1.3,.8]];let y=0;for(const[w,h]of st){box(0,y,0,w,h,w,.9);const m=Math.round(w/.3);for(let i=0;i<m;i++)for(const q of[0,1,2,3])at(0,y,0,()=>box(-w/2+w*(i+.5)/m,.1,w/2,.13,h-.25,.05,.2),q*PI/2);box(0,y+h-.06,0,w+.08,.1,w+.08,.98);y+=h}cyl(0,y,0,.25,.5,.9,.85,8);cyl(0,y+.9,0,.02,.12,2,.4,8)},.4);
 b(5,-6.5,()=>{tower(2.6,2.6,10.2,.36,.24);box(0,10.2,0,2,.6,2,.8);bar(V(0,10.8,0),V(0,12.6,0),.04,.3)},.25);
 // wave tower: scalloped balconies that shift by half a wave on every other floor
 b(-5.9,-5,()=>{const w=3,d=2.4,h=8.4,n=17;box(0,0,0,w,h,d,.25,0,1);for(let i=0;i<=5;i++)for(const s of[-1,1])box(-w/2+i*w/5,0,s*d/2,.13,h,.1,.8);for(let i=0;i<=4;i++)for(const s of[-1,1])box(s*w/2,0,-d/2+i*d/4,.1,h,.13,.8);
  const slab=q=>geo("wv"+q,()=>{const s=new T.Shape(),W=w+.24,D=d+.24,m=84,o=(t,k)=>.27+.27*Math.cos((t*k+q/2)*2*PI),pt=[];for(let i=0;i<m;i++){const t=i/m;pt.push([-W/2+W*t,D/2+o(t,3)])}for(let i=0;i<m;i++){const t=i/m;pt.push([W/2+o(t,2),D/2-D*t])}for(let i=0;i<m;i++){const t=i/m;pt.push([W/2-W*t,-D/2-o(t,3)])}for(let i=0;i<m;i++){const t=i/m;pt.push([-W/2-o(t,2),-D/2+D*t])}pt.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));return new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false}).rotateX(-PI/2)});
  for(let i=1;i<=n;i++)put(slab(i%2),mat(0,i*h/n-.06,0,1,.13,1),i%2?.97:.9);box(0,h,0,w*.6,.45,d*.6,.85)},.5);
 b(-10.4,-9,()=>{cyl(0,0,0,1.7,1.7,9.4,.28,48,1);for(let i=0;i<=26;i++)cyl(0,i*.36,0,1.76,1.76,.05,.97,48);cyl(0,9.4,0,1.2,1.2,.5,.9,40)});
 b(10,-9.5,()=>{const n=44;for(let i=0;i<n;i++){const t=i/n,w=2.5*(1-.28*t);box(0,i*.235,0,w,.19,w,.3,t*1.5,1);box(0,i*.235+.18,0,w+.12,.05,w+.12,.97,t*1.5)}},0);
 b(9,-1.8,()=>{tower(3.4,1.6,4.4,.4,.42);box(-.9,4.4,0,.9,.35,.8,.8)},-.3);b(-9.4,-.9,()=>{tower(2.4,2,3.6,.4,.4);box(0,3.6,0,1,.3,1,.85)},.45);
 b(3.4,-13,()=>{tower(3,2,8.4,.4,.45)},.1);b(-15,-6,()=>tower(2.4,2.4,6.4,.4,.38),.3);b(15,-5,()=>tower(2.2,2.8,7,.4,.33),-.2);b(-4,-15,()=>tower(2.4,2.4,10.6,.4,.4),.2);
 b(4.4,.2,()=>{box(0,0,0,3.6,.25,2.2,.9);box(0,.25,0,3.2,1,1.8,.4,0,1);box(0,1.25,.1,3.9,.12,2.5,.98);for(const x of[-1.7,1.7])cyl(x,.25,1.1,.05,.05,1,.95,8)},-.2);
 const tree=()=>{cyl(0,0,0,.035,.045,.4,.3,6);ball(0,.62,0,.3,.6);ball(.14,.52,.1,.2,.66)};for(let i=0;i<9;i++)b(-7+i*1.75,2.2,tree,0,.9+rnd()*.4);
 b(0,3.7,()=>{box(0,.0,0,60,.03,1.7,.62);for(let i=0;i<30;i++)box(-29+i*2,.03,0,.8,.01,.05,.98)});L.push({t:"cars"});
}},
{name:"The near future",when:"what we build next",say:"Buildings that sense, share energy and grow with people.",sky:.985,sun:[14,19,15],make(b,L){
 const flow=(h,r,tw,n=52)=>{for(let i=0;i<n;i++){const t=i/n,k=r*(.62+.38*Math.cos(t*4.2)+.18*(1-t))*(1-.25*t*t);put(geo("e",()=>new T.CylinderGeometry(1,1,1,40).translate(0,.5,0)),mat(0,h*t,0,k*1.05,h/n*.62,k*.72,t*tw),.3,1);put(geo("e"),mat(0,h*(t+.62/n),0,k*1.2,h/n*.38,k*.86,t*tw),.99)}};
 b(-.4,-5,()=>{flow(11.6,1.75,2.4,58);cyl(0,11.6,0,.02,.12,1.3,.9,10)},.3,.88);
 b(-.4,-5,()=>{ring(0,5.4,0,4.6,.16,.98);ring(0,5.4,0,4.05,.07,.4);for(let i=0;i<10;i++){const a=i*PI/5;bar(V(Math.cos(a)*1,5.9,Math.sin(a)*1),V(Math.cos(a)*4.55,5.42,Math.sin(a)*4.55),.022,.6)}for(let i=0;i<20;i++){const a=i*PI/10;ball(Math.cos(a)*4.33,5.52,Math.sin(a)*4.33,.13,.62)}},0);
 b(7.8,-6.5,()=>flow(8.6,1.35,-2.8,44),.8);b(-9.2,-8,()=>{lathe(0,0,0,t=>1.5-.95*Math.sin(t*PI*.62)+t*t*.55,9,.97,56);for(let i=1;i<22;i++){const t=i/22,r=1.5-.95*Math.sin(t*PI*.62)+t*t*.55;ring(0,9*t,0,r+.02,.03,.35)}lathe(0,9,0,t=>1.1*Math.sqrt(1-t*t)+.001,.6,.3,48,1)});
 b(-6.6,-.6,()=>{const g=new T.IcosahedronGeometry(2.5,2),e=new T.EdgesGeometry(g,1).attributes.position;for(let i=0;i<e.count;i+=2){const a=V(e.getX(i),e.getY(i),e.getZ(i)),c=V(e.getX(i+1),e.getY(i+1),e.getZ(i+1));if(a.y>-.1&&c.y>-.1)bar(a,c,.03,.98,5)}cyl(0,0,0,2.6,2.7,.16,.92,48);for(let i=0;i<13;i++){const a=i*2.4,r=.45*Math.sqrt(i);cyl(Math.cos(a)*r,.1,Math.sin(a)*r,.03,.04,.4,.35,6);ball(Math.cos(a)*r,.65+.12*(i%3),Math.sin(a)*r,.26,.55+.05*(i%4))}});
 b(6,-.9,()=>{for(let i=0;i<6;i++){const r=2.1-i*.3;cyl(Math.sin(i)*.12,i*.52,Math.cos(i)*.12,r*.8,r*.82,.34,.32,40,1);cyl(Math.sin(i)*.12,i*.52+.34,Math.cos(i)*.12,r,r,.12,.99,40);for(let j=0;j<9-i;j++){const a=j*PI*2/(9-i)+i;ball(Math.sin(i)*.12+Math.cos(a)*r*.88,i*.52+.56,Math.cos(i)*.12+Math.sin(a)*r*.88,.13,.58)}}});
 b(13,-10,()=>flow(7.2,1.2,2,36));b(-15,-12,()=>flow(9.4,1.4,-2,44));b(3.6,-15,()=>flow(12.6,1.5,3,56));
 for(const[x,z,h]of[[11.6,-2.5,5],[-12.6,-3.4,5.6]]){b(x,z,()=>cyl(0,0,0,.05,.11,h,.97,12));L.push({t:"wind",x,z,y:h})}
 b(0,2.9,()=>{for(let i=0;i<12;i++)at(-22+i*4,0,0,()=>{cyl(0,0,0,.09,.22,1.5,.97,12);frus(0,1.42,0,.3,.3,.2,1,.95)});box(0,1.6,0,52,.12,.42,.99);box(0,1.72,0,52,.04,.14,.3)});L.push({t:"maglev"},{t:"pods"});
}}];
const N=ERAS.length;

function merge(parts,gl){const pos=[],nor=[],col=[],v=V(0,0,0),nm=new T.Matrix3();
 for(const[g0,m,c,q]of parts){if(!!q!==gl)continue;const g=g0.index?(g0.flat||(g0.flat=g0.toNonIndexed())):g0,p=g.attributes.position,n=g.attributes.normal;nm.getNormalMatrix(m);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);const k=Math.pow(c*(gl?1:.8+.2*Math.min(1,v.y/1.1)),2.2);col.push(k,k,k);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();nor.push(v.x,v.y,v.z)}}
 if(!pos.length)return null;const g=new T.BufferGeometry();for(const[k,a]of[["position",pos],["normal",nor],["color",col]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));g.computeBoundingBox();return g}
const solo=f=>{P=[];O=null;f();const g=new T.Group();for(const q of[false,true]){const m=merge(P,q);if(m){const e=new T.Mesh(m,q?glass:stone);e.castShadow=e.receiveShadow=true;e.userData.h=m.boundingBox.max.y;g.add(e)}}return g};
const built=[];
function build(k){
 if(built[k])return built[k];seed=11+k*97;
 const e=ERAS[k],G=new T.Group(),live=[],bs=[];
 e.make((x,z,f,ry=0,s=1)=>{const m=solo(f);m.position.set(x,0,z);m.rotation.y=ry;m.scale.setScalar(s);const h=Math.max(...m.children.map(c=>c.userData.h))*s+.3;bs.push({m,h,d:Math.min(1,(Math.abs(x)*.035+Math.max(0,4-z)*.03))});G.add(m)},live);
 const mv=live.map(l=>{const g=new T.Group();G.add(g);
  if(l.t==="smoke"){const s=new T.SphereGeometry(1,14,10);for(let i=0;i<9;i++){const m=new T.Mesh(s,new T.MeshLambertMaterial({color:0xffffff,transparent:true,depthWrite:false}));g.add(m)}
   return t=>g.children.forEach((m,i)=>{const u=(t*.09+i/9)%1;m.position.set(l.x+u*u*3.4+Math.sin(i*3+t*.3)*.15*u,l.y+u*2.6,l.z-u*.6);m.scale.setScalar(.16+u*.85);m.material.opacity=.75*(1-u)*Math.min(1,u*8)})}
  if(l.t==="train"){g.add(solo(()=>{box(0,.18,0,1.9,.2,.55,.15);at(.2,.62,0,()=>put(geo("tr",()=>new T.CylinderGeometry(1,1,1,18).rotateZ(PI/2)),mat(0,0,0,1.4,.27,.27),.2));cyl(.7,.8,0,.12,.08,.42,.15,12);dome(.2,.86,0,.12,.14,.6,12);box(-.7,.38,0,.55,.8,.6,.24);box(-.7,1.18,0,.72,.06,.7,.85);for(const x of[-.7,-.2,.3,.75])for(const z of[-.3,.3])ring(x,.2,z,.17,.04,.4,0);for(let i=1;i<6;i++)at(-1.75*i-.25,0,0,()=>{box(0,.2,0,1.6,.12,.55,.2);box(0,.32,0,1.55,.66,.6,i%2?.5:.62);box(0,.98,0,1.65,.08,.68,.9);for(let j=0;j<5;j++)box(-.6+j*.3,.55,0,.18,.26,.62,.95);for(const x of[-.5,.5])for(const z of[-.3,.3])ring(x,.17,z,.13,.03,.3,0)})}));g.position.set(0,2.12,2.6);return t=>{g.position.x=((t*1.5+13)%46)-20}}
  if(l.t==="cars"){for(let i=0;i<8;i++){const m=solo(()=>{box(0,.06,0,.75,.16,.34,i%3?.25:.95);box(-.03,.2,0,.42,.14,.3,i%3?.5:.7,0,1)});m.position.set(0,0,3.7+(i%2?.42:-.42));m.userData=i;g.add(m)}return t=>g.children.forEach((m,i)=>{const d=i%2?1:-1;m.position.x=d*(((t*(1.5+.1*i)+i*5.3)%44)-22);m.rotation.y=d>0?0:PI})}
  if(l.t==="wind"){const w=solo(()=>{for(let i=0;i<3;i++){const a=i*PI*2/3;bar(V(0,0,0),V(Math.sin(a)*1.9,Math.cos(a)*1.9,0),.045,.99,6)}ball(0,0,0,.13,.9)});w.position.set(l.x,l.y,l.z+.15);g.add(w);return t=>{w.rotation.z=-t*.9;}}
  if(l.t==="maglev"){g.add(solo(()=>{for(let i=0;i<4;i++)at(-2*i,0,0,()=>{put(geo("mg",()=>new T.CylinderGeometry(1,1,1,24).rotateZ(PI/2)),mat(0,.26,0,1.94,.26,.24),.99);box(0,.26,0,1.6,.14,.485,.15,0,1)});at(.96,.26,0,()=>put(geo("s"),mat(0,0,0,.7,.26,.24),.99));at(-6.96,.26,0,()=>put(geo("s"),mat(0,0,0,.7,.26,.24),.99))}));g.position.set(0,1.74,2.9);return t=>{g.position.x=((t*3.4+16)%56)-22}}
  for(let i=0;i<7;i++)g.add(solo(()=>{put(geo("s"),mat(0,0,0,.34,.1,.2),.99);put(geo("s"),mat(.08,.06,0,.16,.09,.12),.2,1);for(const z of[-.3,.3])ring(0,0,z,.14,.02,.35)}));
  return t=>g.children.forEach((m,i)=>{const d=i%2?1:-1;m.position.set(d*(((t*(.8+i*.09)+i*6.1)%36)-18),4.2+i*.85+Math.sin(t*.6+i)*.15,1.2-i*1.7);m.rotation.y=d>0?0:PI})});
 G.visible=false;S.add(G);return built[k]={G,bs,mv,k};
}
let u=0,want=0,tm=0,run=!calm,last=0,px=0,shown=-1,free=null,mx=0;
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t,sv=V(0,0,0);
function pose(){
 const k=Math.min(N-1,Math.floor(u)),f=u-k;
 for(let i=0;i<N;i++){
  const vis=i===k||(i===k+1&&f>.001);if(!vis){if(built[i])built[i].G.visible=false;continue}
  const e=build(i);e.G.visible=true;
  // the old civilization sinks in the first half, the next rises in the second
  const p=i===k?1-f*1.75:(f-.2)/.8;
  let any=false;for(const o of e.bs){const s=ease(p*(1.6)-(o.d)*.6);o.m.position.y=-o.h*(1-s);o.m.visible=s>.002;any=any||o.m.visible}
  e.G.visible=any;const live=ease(p*2.4-1.4);e.G.children.forEach(c=>{if(!e.bs.some(o=>o.m===c)){c.visible=live>.02;c.scale.setScalar(1);c.userData.y===undefined&&(c.userData.y=c.position.y);c.position.y=c.userData.y-(1-live)*7}});
  if(any)e.mv.forEach(m=>m(tm));
 }
 const a=ERAS[k],b=ERAS[Math.min(N-1,k+1)],g=ease(f),s=mix(a.sky,b.sky,g),c=Math.pow(s,2.2);
 S.fog.color.setRGB(s,s,s);gm.color.setRGB(Math.min(1,c*1.12),Math.min(1,c*1.12),Math.min(1,c*1.12));
 cv.style.background=`linear-gradient(${["#","#"].map((h,i)=>{const v=Math.round(255*(i?s:s*.9)).toString(16).padStart(2,"0");return h+v+v+v}).join(" 0%,")} 62%)`;
 sun.position.set(mix(a.sun[0],b.sun[0],g),mix(a.sun[1],b.sun[1],g),mix(a.sun[2],b.sun[2],g)).multiplyScalar(2);
 if(free)return;
 const tan=Math.tan(C.fov*PI/360),d=Math.max(26.5,5.4/(tan*C.aspect)),an=(calm?0:Math.sin(tm*.07)*.1)+mx*.06+(f-.0)*.35*Math.sin(f*PI)+(k%2?-.06:.06);
 C.position.set(Math.sin(an)*d,3.1+d*.07+Math.sin(f*PI)*2.2,Math.cos(an)*d-1);C.lookAt(0,4.5,-2);S.fog.near=d*1.02;S.fog.far=d*2.7;
}
const draw=()=>{pose();R.render(S,C);const n=Math.min(N-1,Math.round(u));if(n!==shown){shown=n;dispatchEvent(new Event("city"))}};
function size(){const w=innerWidth,h=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,small?1.5:1.75));R.setSize(w,h,false);C.aspect=w/h;C.setViewOffset(w,h,0,-h*.04,w,h);C.updateProjectionMatrix()}
// Each .view window owns one civilization: the change runs while the window comes into sight.
function aim(){
 const w=[...document.querySelectorAll(".view")].filter(e=>e.offsetParent!==null||e.getClientRects().length),h=innerHeight;
 if(w.length<N-1){want=(N-1)*Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-h));return}
 want=0;w.forEach((e,i)=>{const r=e.getBoundingClientRect(),p=(h*.98-r.top)/(Math.min(r.height,h)*.8);if(p>0&&i>=w.length-N+1)want=Math.max(want,i-(w.length-N+1)+ease(p))});
}
const api=window.city={eras:ERAS,get n(){return shown},get run(){return run},
 toggle(){run=!run;last=0;if(run)requestAnimationFrame(tick);dispatchEvent(new Event("city"))},
 set(v){want=u=v;draw()},
 still(w,h,o){run=false;free=1;tm=4;ERAS.forEach((e,k)=>{const q=build(k);q.G.visible=true;q.G.position.x=(k-3)*o.gap;q.mv.forEach(m=>m(tm));q.bs.forEach(b=>{b.m.visible=Math.abs(b.m.position.x)<o.clip;b.m.position.y=0})});
  reach(o.gap*4.2,40);sun.position.set(-40,46,40);gm.color.setRGB(1,1,1);S.fog.color.setRGB(1,1,1);S.fog.near=150;S.fog.far=250;R.setPixelRatio(1);R.setSize(w,h,false);C.clearViewOffset();C.fov=o.f;C.aspect=w/h;C.position.set(0,o.y,o.d);C.lookAt(0,o.t,0);C.updateProjectionMatrix();sun.shadow.mapSize.set(4096,4096);R.render(S,C)}};
let busy=false;
function tick(t){
 if(document.hidden)return;const moving=Math.abs(want-u)>.0015;
 if(!run&&!moving){busy=false;return}
 requestAnimationFrame(tick);busy=true;
 if(t-last<(moving?15:31))return;
 const dt=Math.min(.06,(t-last)/1000||.03);last=t;if(run)tm+=dt;
 u=calm?want:u+(want-u)*Math.min(1,dt*4.5);if(Math.abs(want-u)<.0015)u=want;
 mx+=(px-mx)*Math.min(1,dt*2);draw();
}
const kick=()=>{aim();if(!busy&&!document.hidden){busy=true;requestAnimationFrame(tick)}};
addEventListener("resize",()=>{size();aim();draw()});
addEventListener("scroll",kick,{passive:true});addEventListener("hashchange",()=>setTimeout(kick,60));
addEventListener("pointermove",e=>{if(e.pointerType==="mouse")px=e.clientX/innerWidth*2-1},{passive:true});
document.addEventListener("visibilitychange",()=>{last=0;busy=false;if(!document.hidden)kick()});
if(!/still/.test(document.documentElement.className)){
 size();aim();u=want;draw();cv.classList.add("on");kick();
 const ahead=()=>{const k=[...Array(N).keys()].filter(i=>!built[i]).sort((a,b)=>Math.abs(a-u)-Math.abs(b-u))[0];if(k===undefined)return;build(k);setTimeout(()=>(window.requestIdleCallback||setTimeout)(ahead),250)};setTimeout(ahead,500);
}else size();
dispatchEvent(new Event("city"));
}
}
