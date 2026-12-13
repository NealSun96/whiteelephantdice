import { ACTIONS, randomAction, makeDodecahedron, faceOrientation, transform, rotation, multiply, dot } from './dice.js';
import { randomPhoto } from './photos.js';

const $ = id => document.getElementById(id);
const canvas = $('canvas'), ctx = canvas.getContext('2d');
const die = $('die');
const photo = $('sunnie-photo');
photo.addEventListener('error', () => {
  photo.hidden = true;
  $('result-card').classList.remove('has-photo');
});
const geometry = makeDodecahedron();
// Layout is invariant: measure each face once instead of on every animation frame.
if(ctx) ctx.font='600 12px Arial';
for(const [index,face] of geometry.faces.entries()) {
  face.center=face.normal.map(n=>n*.7946544723);
  face.label=String(index+1).padStart(2,'0');
  face.lines=[];
  let line='';
  for(const word of ACTIONS[index].replace(/\.$/,'').split(' ')) {
    const next=line?line+' '+word:word;
    if(ctx&&ctx.measureText(next).width>97&&line){face.lines.push(line);line=word;}else line=next;
  }
  if(line)face.lines.push(line);
}
let renderScaleX=1,renderScaleY=1,shadow;
const faceGradients=[];
function resizeCanvas() {
  if(!ctx)return;
  // Match the displayed size, with a 2x cap rather than a fixed 420px at 3x.
  const pixelWidth=Math.max(1,Math.round((canvas.clientWidth||420)*Math.min(devicePixelRatio||1,2)));
  canvas.width=pixelWidth;
  canvas.height=Math.round(pixelWidth*340/420);
  renderScaleX=canvas.width/420;renderScaleY=canvas.height/340;
  ctx.setTransform(renderScaleX,0,0,renderScaleY,0,0);
  shadow=ctx.createRadialGradient(210,282,1,210,282,105);
  shadow.addColorStop(0,'rgba(64,32,27,1)');shadow.addColorStop(1,'rgba(64,32,27,0)');
  faceGradients.length=0;
  for(let step=0;step<32;step++) {
    const light=step/31,gradient=ctx.createLinearGradient(0,50,300,300);
    gradient.addColorStop(0,`rgb(${148+light*55},${23+light*22},${41+light*23})`);
    gradient.addColorStop(1,`rgb(${119+light*55},${14+light*19},${34+light*18})`);
    faceGradients.push(gradient);
  }
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let orientation = multiply(rotation(-.21,.24,-.12), faceOrientation(geometry.faces[2]));
let rolling = false;

function draw(matrix, bounce=0) {
  if(!ctx) return;
  const width=420,height=340;
  ctx.setTransform(renderScaleX,0,0,renderScaleY,0,0);
  ctx.clearRect(0,0,width,height);
  ctx.save();ctx.globalAlpha=.2-bounce*.07;ctx.translate(0,282);ctx.scale(1,.2);ctx.translate(0,-282);ctx.fillStyle=shadow;ctx.fillRect(95,172,230,220);ctx.restore();
  const scale=126,center=[210,159-bounce*28];
  const project=p=>[center[0]+p[0]*scale,center[1]-p[1]*scale];
  const vertices=geometry.vertices.map(v=>transform(matrix,v));
  const faces=geometry.faces.map((face,index)=>({...face,index,n:transform(matrix,face.normal)})).filter(f=>f.n[2]>0).sort((a,b)=>a.n[2]-b.n[2]);
  for(const face of faces){
    const points=face.indices.map(i=>project(vertices[i]));
    ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();
    const light=Math.max(0,dot(face.n,[-.35,.5,.75]));
    ctx.fillStyle=faceGradients[Math.min(31,Math.round(light*31))];ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(255,179,156,.35)';ctx.stroke();
    // Face text is projected in the same plane as its pentagon.
    const c=project(transform(matrix,face.center));
    const r=transform(matrix,face.right),u=transform(matrix,face.up);
    ctx.save();ctx.transform(r[0],-r[1],-u[0],u[1],...c);
    ctx.fillStyle='#fff8e9';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='11px Georgia';ctx.fillText('✧',0,-39);
    ctx.font='600 12px Arial';
    face.lines.forEach((text,i)=>ctx.fillText(text,0,(i-(face.lines.length-1)/2)*15));
    ctx.font='9px Arial';ctx.globalAlpha=.7;ctx.fillText(face.label,0,39);ctx.restore();
  }
}

function finish(index){
  rolling=false;
  die.disabled=false;
  $('result').textContent=ACTIONS[index];
  photo.hidden=photo.complete && photo.naturalWidth===0;
  $('result-card').classList.toggle('has-photo',!photo.hidden);
  $('tap-hint').textContent='Tap to roll again';
  die.setAttribute('aria-label',`Roll again. Last result: ${ACTIONS[index]}`);
  $('result-card').classList.add('reveal');
  if(navigator.vibrate&&!reducedMotion.matches)navigator.vibrate(25);
}

function roll(){
  if(rolling)return;
  rolling=true;die.disabled=true;
  $('result-card').classList.remove('reveal');
  const index=randomAction();
  const selectedPhoto=randomPhoto();
  photo.hidden=true;
  photo.style.objectPosition=selectedPhoto.position;
  photo.alt=selectedPhoto.alt;
  photo.src=selectedPhoto.src;
  const target=faceOrientation(geometry.faces[index]);
  $('result').textContent='Rolling…';
  $('tap-hint').textContent='Rolling…';
  const start=performance.now(),duration=reducedMotion.matches?160:1650;
  const original=orientation;
  const settleStart=multiply(rotation(8.7,11.1,3.2),original);
  function frame(now){
    const t=Math.min(1,(now-start)/duration);
    if(!reducedMotion.matches){
      if(t<.65){const spin=t/.65;orientation=multiply(rotation(spin*8.7,spin*11.1,spin*3.2),original);}
      else {
        // Smoothly settle from the last spinning orientation onto the chosen face.
        orientation=slerpMatrices(settleStart,target,(t-.65)/.35);
      }
      draw(orientation,Math.sin(Math.PI*t)*(1-t));
    }
    if(t<1)requestAnimationFrame(frame);else {orientation=target;draw(orientation);finish(index);}
  }
  requestAnimationFrame(frame);
}

function quaternion(m){
  const trace=m[0][0]+m[1][1]+m[2][2];let q;
  if(trace>0){const s=Math.sqrt(trace+1)*2;q=[(m[2][1]-m[1][2])/s,(m[0][2]-m[2][0])/s,(m[1][0]-m[0][1])/s,s/4];}
  else {let i=m[1][1]>m[0][0]?1:0;if(m[2][2]>m[i][i])i=2;const j=(i+1)%3,k=(i+2)%3,s=Math.sqrt(1+m[i][i]-m[j][j]-m[k][k])*2;q=[0,0,0,(m[k][j]-m[j][k])/s];q[i]=s/4;q[j]=(m[j][i]+m[i][j])/s;q[k]=(m[k][i]+m[i][k])/s;}
  return q;
}
function slerpMatrices(a,b,t){
  const qa=quaternion(a);let qb=quaternion(b),cos=dot(qa,qb);if(cos<0){qb=qb.map(n=>-n);cos=-cos;}
  t=1-(1-t)**3;let q;
  if(cos>.9995)q=qa.map((n,i)=>n+(qb[i]-n)*t);
  else {const theta=Math.acos(Math.min(1,cos)),sin=Math.sin(theta);q=qa.map((n,i)=>(n*Math.sin((1-t)*theta)+qb[i]*Math.sin(t*theta))/sin);}
  const length=Math.hypot(...q);const [x,y,z,w]=q.map(n=>n/length);
  return [[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]];
}

die.addEventListener('click',roll);
resizeCanvas();
draw(orientation);
window.addEventListener('resize',()=>{resizeCanvas();if(!rolling)draw(orientation);});
// Offline caching should not compete with the initial page and artwork downloads.
if('serviceWorker' in navigator) {
  const register=()=>navigator.serviceWorker.register('./sw.js').catch(()=>{});
  const schedule=()=>{if('requestIdleCallback' in window)window.requestIdleCallback(register,{timeout:5000});else setTimeout(register,1500);};
  if(document.readyState==='complete')schedule();else window.addEventListener('load',schedule,{once:true});
}
