const svg = document.getElementById('s');
const rc = rough.svg(svg);
const G = '#3d3d3d', L = '#9a9a9a', O = '#FF6F00', DARK = '#bdbdbd';
let ox = 0, oy = 0; // frame origin
const add = n => (svg.appendChild(n), n);
const P = (o={}) => Object.assign({stroke:G, strokeWidth:1.3, roughness:1.4, bowing:1.2}, o);
function rect(x,y,w,h,o){ return add(rc.rectangle(ox+x,oy+y,w,h,P(o))); }
function line(x1,y1,x2,y2,o){ return add(rc.line(ox+x1,oy+y1,ox+x2,oy+y2,P(o))); }
function circ(x,y,d,o){ return add(rc.circle(ox+x,oy+y,d,P(o))); }
function ell(x,y,w,h,o){ return add(rc.ellipse(ox+x,oy+y,w,h,P(o))); }
function path(d,o){ const g=add(rc.path(d,P(o))); g.setAttribute('transform',`translate(${ox},${oy})`); return g; }
function arc(x,y,w,h,a,b,o){ return add(rc.arc(ox+x,oy+y,w,h,a,b,false,P(o))); }
function txt(x,y,s,o={}){
  const t=document.createElementNS('http://www.w3.org/2000/svg','text');
  t.setAttribute('x',ox+x); t.setAttribute('y',oy+y);
  t.setAttribute('font-size',o.size||14);
  if(o.font) t.style.fontFamily=o.font;
  if(o.weight) t.setAttribute('font-weight',o.weight);
  if(o.fill) t.style.fill=o.fill;
  if(o.anchor) t.setAttribute('text-anchor',o.anchor);
  if(o.ls) t.setAttribute('letter-spacing',o.ls);
  if(o.op) t.setAttribute('opacity',o.op);
  if(o.blur){ t.setAttribute('filter','url(#blur)'); }
  t.textContent=s; return add(t);
}
function pill(x,y,w,h,label,o={}){
  rect(x,y,w,h,{fill:o.fill, fillStyle:o.fillStyle||'solid', stroke:o.stroke||G, roughness:1.1, fillWeight:1});
  txt(x+w/2,y+h/2+5,label,{size:o.size||13,anchor:'middle',fill:o.tfill||G,weight:o.weight});
}
function scribble(x,y,w,n=1,gap=10,o={}){ for(let i=0;i<n;i++){ line(x,y+i*gap,x+w*(i==n-1&&n>1?0.65:1),y+i*gap,{stroke:o.stroke||L,strokeWidth:1,roughness:2}); } }
function dashed(x1,y1,x2,y2,o={}){ const n=Math.floor(Math.hypot(x2-x1,y2-y1)/9); for(let i=0;i<n;i+=1){ if(i%2) continue; const a=i/n,b=(i+1)/n; line(x1+(x2-x1)*a,y1+(y2-y1)*a,x1+(x2-x1)*b,y1+(y2-y1)*b,{stroke:o.stroke||L,roughness:.4,strokeWidth:1.2}); } }
function plane(x,y,s=1,rot=0,col=O){ const pts=[[13,0],[10,-1.6],[2,-1.8],[-4,-11],[-7,-11],[-3,-1.8],[-9,-1.6],[-12,-6],[-14,-6],[-12,0]]; const all=pts.concat(pts.slice(1,-1).reverse().map(([a,b])=>[a,-b])); const d='M'+all.map(([a,b])=>`${x+a*s},${y+b*s}`).join(' L')+' Z'; const g=path(d,{stroke:col,fill:col,fillStyle:'solid',strokeWidth:1,roughness:.3}); if(rot) g.setAttribute('transform',`translate(${ox},${oy}) rotate(${rot},${x},${y})`); return g; }
function barcode(x,y,w,h){ let cx=x; let i=0; while(cx<x+w){ const bw=(i*7%3)+1; line(cx,y,cx,y+h,{strokeWidth:bw*0.9,roughness:.3}); cx+=bw+2+(i%2); i++; } }
function stars(w,h,n=40){ for(let i=0;i<n;i++){ const a=(i*97)%w, b=((i*53)%(h-40))+30; circ(a,b,2,{stroke:L,roughness:.2,strokeWidth:.8}); } }
function darkBg(x,y,w,h){ rect(x,y,w,h,{fill:DARK,fillStyle:'hachure',hachureGap:11,hachureAngle:-41,fillWeight:.6,stroke:G}); }
function glow(cx,cy,r){ for(let k=0;k<3;k++) arc(cx,cy,r+k*38,r+k*38,Math.PI*1.04,Math.PI*1.46,{stroke:O,strokeWidth:2-k*.5,roughness:.5}); }
function arrow(x1,y1,x2,y2,o={}){ path(`M${x1},${y1} Q${(x1+x2)/2+(o.bend||20)},${(y1+y2)/2-(o.bend||20)} ${x2},${y2}`,{stroke:o.stroke||G,strokeWidth:1.1,roughness:.8}); const a=Math.atan2(y2-y1,x2-x1); line(x2,y2,x2-9*Math.cos(a-0.5),y2-9*Math.sin(a-0.5),{stroke:o.stroke||G,roughness:.3}); line(x2,y2,x2-9*Math.cos(a+0.5),y2-9*Math.sin(a+0.5),{stroke:o.stroke||G,roughness:.3}); }
function logo(x,y,s=1){ rect(x,y,14*s,14*s,{fill:O,fillStyle:'solid',stroke:O,roughness:.5}); rect(x+7*s,y+7*s,5*s,5*s,{fill:'#fff',fillStyle:'solid',stroke:'#fff',roughness:.2}); txt(x+20*s,y+12*s,'TheBlock. Capital',{size:13*s}); }
function bottomNav(cx,y,active){ const items=['Route','Itinerary','Departures','FAQ']; let x=cx-190; rect(x-6,y-4,290,30,{roughness:1,stroke:L}); items.forEach((t,i)=>{ pill(x,y,64,22,t,{size:11,stroke:i===active?O:L}); x+=70; }); pill(x+12,y-2,88,26,'Board now ✈',{fill:O,stroke:O,tfill:'#fff',size:12,weight:700}); }
function topProgress(w,p){ txt(w/2-150,32,'DXB',{size:11,font:'Kalam',weight:700}); dashed(w/2-118,28,w/2+118,28,{stroke:L}); line(w/2-118,28,w/2-118+236*p,28,{stroke:O,strokeWidth:2,roughness:.4}); plane(w/2-118+236*p,28,.55); txt(w/2+124,32,'GLOBAL',{size:11,weight:700}); }
function boardingPass(x,y,w,h,o={}){
  rect(x,y,w,h,{fill:'#fff',fillStyle:'solid',stroke:G,roughness:1});
  rect(x,y,w,8,{fill:O,fillStyle:'solid',stroke:O,roughness:.5});
  if(!o.noHead){ txt(x+16,y+30,'BOARDING PASS',{size:11,fill:O,weight:700,ls:2});
  if(!o.small) txt(x+w-16,y+30,'FLIGHT TBC 001',{size:11,anchor:'end',ls:2}); }
  const py=y+h-(o.stub||70); dashed(x+12,py,x+w-12,py);
  arc(x,py,22,22,-Math.PI/2,Math.PI/2,{stroke:G,roughness:.6}); arc(x+w,py,22,22,Math.PI/2,Math.PI*1.5,{stroke:G,roughness:.6});
  barcode(x+w-120,py+14,100,(o.stub||70)-26);
  return py;
}
// frame scaffolding
const FW=720, FH=430;
function frame(col,row,num,title,notes,opts={}){
  const colX=[40,820][col]; const rowY=150+row*(FH+190);
  ox=colX; oy=rowY;
  txt(0,-16,num,{size:30,font:'Caveat',weight:700,fill:O});
  txt(num.length*16+14,-16,title,{size:30,font:'Caveat',weight:700,fill:'#262626'});
  rect(0,0,FW,FH,{strokeWidth:1.8,roughness:1});
  (notes||[]).forEach((n,i)=>txt(4,FH+30+i*24,'→ '+n,{size:15.5,fill:'#444'}));
  ox=colX; oy=rowY;
}
function header(title,sub){
  ox=0;oy=0;
  txt(40,62,title,{size:44,font:'Caveat',weight:700,fill:'#222'});
  txt(40,98,sub,{size:17,fill:'#555'});
  line(40,112,1560,112,{stroke:L,roughness:2});
}
const defs=document.createElementNS('http://www.w3.org/2000/svg','defs');
defs.innerHTML='<filter id="blur"><feGaussianBlur stdDeviation="2.2"/></filter>'; svg.appendChild(defs);

