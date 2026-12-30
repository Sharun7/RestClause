import * as T from 'three';
const holder=document.querySelector('#sculpture');
const canvas=holder.querySelector('canvas');
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:false});
const gl=renderer.getContext(),ext=gl.getExtension("WEBGL_debug_renderer_info");
const limited=!ext||/swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,3,-3,.1,100);
camera.position.set(5,5.4,8);camera.lookAt(0,0,0);
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
const studio=document.createElement('canvas');studio.width=1024;studio.height=512;
const ctx=studio.getContext('2d');
ctx.fillStyle='#19191e';ctx.fillRect(0,0,1024,512);
for(const [x,y,w,h,c] of [[0,10,1024,80,'#fff'],[30,85,190,175,'#fff4d9'],[310,80,50,310,'#ffffff'],[570,60,240,120,'#eeeaff'],[850,160,50,230,'#ffe6c8'],[200,375,720,30,'#bd7758']]){
ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
const env=new T.CanvasTexture(studio);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;scene.environment=env;
scene.add(new T.HemisphereLight(0xffeee0,0x59473d,1.35));
for(const [x,y,z,c,v] of [[5,8,2,0xffeac5,2.8],[-4,4,-4,0xffc3a0,4],[-5,1,4,0xc6d9ff,1.6]]){
 const l=new T.DirectionalLight(c,v);l.position.set(x,y,z);scene.add(l)}
const object=new T.Group();scene.add(object);
function surface(color,metalness=.85,roughness=.24,other={}){return new T.MeshStandardMaterial({color,metalness,roughness,...other})}
const dark=surface(0x353841,.86,.32),brass=surface(0xe5a167,.86,.22),gold=surface(0xffce89,.74,.24),edge=surface(0xc3b6a7,.96,.17),glow=surface(0xfa6e22,.3,.28,{emissive:0xff5b12,emissiveIntensity:1.6});
function mesh(g,mat,parent,y=0){let a=new T.Mesh(g,mat);a.position.y=y;parent.add(a);return a}
function rounded(w,r){
 let s=new T.Shape(),a=w/2,b=a-r;
 s.moveTo(-b,-a);s.lineTo(b,-a);s.quadraticCurveTo(a,-a,a,-b);s.lineTo(a,b);s.quadraticCurveTo(a,a,b,a);s.lineTo(-b,a);s.quadraticCurveTo(-a,a,-a,b);s.lineTo(-a,-b);s.quadraticCurveTo(-a,-a,-b,-a);return s}
function extrude(s,depth,bevel,mat,parent,y){
 const g=new T.ExtrudeGeometry(s,{depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:5,curveSegments:20});g.rotateX(-Math.PI/2);return mesh(g,mat,parent,y)}
const layers=[];
for(let i=0;i<3;i++){
 const p=new T.Group();layers.push(p);object.add(p);
 extrude(rounded(3.34,.39),.17,.065,i===1?brass:dark,p,-.15);
 extrude(rounded(3.39,.4),.025,.018,i===1?glow:edge,p,-.086);
 extrude(rounded(3.22,.36),.016,.02,i===1?gold:edge,p,.068);
 extrude(rounded(3.155,.34),.02,.018,i===1?brass:dark,p,.089);
 for(let j=0;j<25;j++){
 const pin=mesh(new T.BoxGeometry(j%6===0?.028:.012,.016,j%6===0?.138:.078),i===1?dark:edge,p,.139);pin.position.set((j-12)*.103,.139,1.375)}
 for(const x of [-1.34,1.34])mesh(new T.CylinderGeometry(.048,.048,.015,20),gold,p,.14).position.x=x;
}
const top=layers[2];
for(const [r,h,d,m] of [[1.21,.14,.04,edge],[1.18,.17,.045,brass],[1.11,.2,.028,dark],[1.02,.226,.018,brass],[.99,.24,.02,gold]]){
 mesh(new T.CylinderGeometry(r,r,d,112),m,top,h)}
for(let j=0;j<72;j++){
 const a=j*Math.PI/36;const tick=mesh(new T.BoxGeometry(.015,.012,.06),gold,top,.224);tick.position.set(Math.sin(a)*1.06,.224,Math.cos(a)*1.06);tick.rotation.y=a}
const symbol=new T.Shape();symbol.moveTo(-.45,.62);symbol.lineTo(.5,.62);symbol.lineTo(.4,.47);symbol.lineTo(.16,.47);symbol.lineTo(.24,.31);symbol.lineTo(.5,.31);symbol.lineTo(.4,.16);symbol.lineTo(.25,.16);symbol.quadraticCurveTo(.22,-.12,-.16,-.17);symbol.lineTo(.37,-.72);symbol.lineTo(.08,-.72);symbol.lineTo(-.45,-.14);symbol.lineTo(-.45,-.02);symbol.quadraticCurveTo(-.05,-.04,.01,.16);symbol.lineTo(-.48,.16);symbol.lineTo(-.38,.31);symbol.lineTo(.01,.31);symbol.quadraticCurveTo(-.03,.47,-.34,.47);symbol.lineTo(-.55,.47);symbol.closePath();
extrude(symbol,.043,.009,surface(0x221715,.58,.37),top,.255);
let visible=true,tx=0,ty=0,spread=0,last=0,requested=0;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const button=holder.querySelector('button');
function render(t){
 requested=0;if(!visible)return;
 if(t-last<(limited?96:42)&&!reduce.matches){request();return}
 last=t;const still=reduce.matches||limited;
 const target=button.getAttribute('aria-pressed')==='true'?1:0;
 spread+=(target-spread)*(still?1:.12);
 object.rotation.y+=((-.15+tx+(still?0:.12*Math.sin(t*.00068)))-object.rotation.y)*(still?1:.1);
 object.rotation.x=.1+ty;object.position.y=-.14+(still?0:.06*Math.sin(t*.0013));
 layers.forEach((p,i)=>{p.position.y=(i-1)*(.84+spread*.43);p.rotation.y=(i-1)*(.07+spread*.19)});
 renderer.render(scene,camera);canvas.style.opacity=1;
 if(!still)request()
}
function request(){if(!requested)requested=requestAnimationFrame(render)}
button.hidden=false;button.onclick=()=>{if(limited&&!reduce.matches)canvas.animate([{transform:'translateY(0)'},{transform:'translateY(-9px)'},{transform:'translateY(0)'}],{duration:420});const on=button.getAttribute('aria-pressed')!=='true';button.setAttribute('aria-pressed',String(on));button.textContent=on?'−  Bring layers together':'+  Separate layers';request()};
holder.onpointermove=e=>{if(reduce.matches||limited)return;const r=holder.getBoundingClientRect();tx=(e.clientX-r.left)/r.width-.5;ty=((e.clientY-r.top)/r.height-.5)*.28;request()};
holder.onpointerleave=()=>{if(!limited){tx=ty=0;request()}};
new ResizeObserver(()=>{const w=Math.min(limited?540:980,Math.round(canvas.clientWidth*Math.min(1.5,devicePixelRatio)));if(w>0)renderer.setSize(w,w,false);request()}).observe(canvas);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request()}).observe(holder);
reduce.onchange=request;request();
