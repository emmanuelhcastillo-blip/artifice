/* ARTÍFICE | original indexed asset geometry, mobile-first.
   Uses existing MDL_REG/type 9 adapter; no GL allocations or SDF at authoring time.
   One immutable geometry per asset, recolorable main material, existing pivots preserved. */
const MODELOS_TALLER = (() => {
 const STEEL=0x9caebc,DARK=0x263039,EDGE=0xdce5ed,WOOD=0x805232,GOLD=0xc4a15c,GLASS=0x487a90;
 const cache=new Map();
 function mesh(){
  const p=[],n=[],c=[],s=[],i=[];
  function tri(a,b,d,col,slot=0,normal){
   const u=b.map((v,k)=>v-a[k]),v=d.map((x,k)=>x-a[k]);
   let nn=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
   if(normal&&nn.reduce((sum,x,k)=>sum+x*normal[k],0)<0){[b,d]=[d,b];nn=nn.map(x=>-x)}
   const len=Math.hypot(...nn);if(len<1e-9)return;
   const base=p.length/3;for(const pt of [a,b,d]){p.push(...pt);n.push(...nn.map(x=>x/len));c.push((col>>16&255)/255,(col>>8&255)/255,(col&255)/255);s.push(slot)}
   i.push(base,base+1,base+2);
  }
  function quad(a,b,d,e,col,slot,normal){tri(a,b,d,col,slot,normal);tri(a,d,e,col,slot,normal)}
  // Closed elliptical or chamfered rectangular ring profile; Y axis.
  function rings(rows,sides,col,slot=0,axis='y',offset=[0,0,0],rect=false){
   const xf=(x,y,z)=>{const q=axis==='z'?[x,z,y]:[x,y,z];return q.map((v,k)=>v+offset[k])};
   const nf=(x,y,z)=>axis==='z'?[x,z,y]:[x,y,z];
   const vertices=rows.map(([y,rx,rz])=>Array.from({length:sides},(_,k)=>{
    let a=k*2*Math.PI/sides+(rect?Math.PI/8:0),x=Math.cos(a),z=Math.sin(a);
    if(rect){x/=Math.cos(Math.PI/8);z/=Math.cos(Math.PI/8)}
    return xf(x*rx,y,z*rz);
   }));
   for(let r=0;r<rows.length-1;r++)for(let k=0;k<sides;k++){
    const j=(k+1)%sides,a=(k+.5)*Math.PI*2/sides+(rect?Math.PI/8:0);
    quad(vertices[r][k],vertices[r][j],vertices[r+1][j],vertices[r+1][k],col,slot,nf(Math.cos(a),0,Math.sin(a)));
   }
   for(const r of [0,rows.length-1])for(let k=0;k<sides;k++)tri(xf(0,rows[r][0],0),vertices[r][k],vertices[r][(k+1)%sides],col,slot,nf(0,r?1:-1,0));
  }
  function box(x,y,z,w,h,d,col,slot=0){
   const a=[x-w/2,y-h/2,z-d/2],b=[x+w/2,y+h/2,z+d/2],v=(X,Y,Z)=>[X?b[0]:a[0],Y?b[1]:a[1],Z?b[2]:a[2]];
   for(const [ids,normal] of [[[0,1,3,2],[0,0,-1]],[[4,6,7,5],[0,0,1]],[[0,2,6,4],[-1,0,0]],[[1,5,7,3],[1,0,0]],[[0,4,5,1],[0,-1,0]],[[2,3,7,6],[0,1,0]]]){
    const q=ids.map(j=>v(j&1,j&2,j&4));quad(...q,col,slot,normal);
   }
  }
  return {p,n,c,s,i,tri,quad,rings,box};
 }
 function blade(g,curve=false,short=false){
  const L=short?.39:1.15,rows=curve?9:5;
  const sections=Array.from({length:rows},(_,j)=>{const t=j/(rows-1),z=-.06-L*t,y=curve?.09*t*t:0,w=(short?.065:.085)*(1-.25*t)*(j===rows-1?.02:1);
   return [[0,y-w,z],[.017*(1-t*.7),y,z],[0,y+w,z],[-.017*(1-t*.7),y,z]];
  });
  for(let j=0;j<rows-1;j++)for(let k=0;k<4;k++){const q=(k+1)%4;g.quad(sections[j][k],sections[j][q],sections[j+1][q],sections[j+1][k],k%2?EDGE:STEEL,0,[k<2?1:-1,k===0||k===3?-1:1,0])}
  g.rings([[-.06,.029,.029],[.19,.029,.029],[.23,.038,.038]],10,DARK,0,'z');
  g.rings([[-.09,.09,.09],[-.06,.075,.075]],10,GOLD,7,'z');
  for(let k=0;k<6;k++){let z=.0+k*.027;g.rings([[z,.031,.031],[z+.008,.031,.031]],8,WOOD,0,'z')}
  if(!curve){g.box(0,0,-.065,.075,.29,.055,GOLD,7);for(const y of [-.14,.14])g.rings([[-.04,.035,.035],[.015,.025,.025]],8,GOLD,7,'z',[0,y,-.065])}
 }
 const full={
  espada:g=>blade(g),katana:g=>blade(g,true),daga:g=>blade(g,false,true),
  barril:g=>{g.rings([[0,.40,.40],[.10,.45,.45],[.35,.51,.51],[.85,.51,.51],[1.10,.45,.45],[1.2,.40,.40]],16,WOOD,7);
   for(const y of [.19,.92])g.rings([[y,.48,.48],[y+.09,.52,.52]],16,DARK);
   g.rings([[1.18,.37,.37],[1.205,.37,.37]],16,0x52351f);for(let k=0;k<4;k++)g.box(0,1.207,(k-1.5)*.14,.65,.008,.012,0x402b20);},
  cofre:g=>{g.rings([[0,.68,.44],[.08,.72,.47],[.65,.72,.47]],8,WOOD,7,'y',[0,0,0],true);
   g.rings([[.65,.72,.47],[.88,.68,.44],[1.03,.51,.32]],8,WOOD,7,'y',[0,0,0],true);
   for(const x of [-.45,.45]){g.box(x,.51,-.468,.075,.9,.026,DARK);g.box(x,.51,.468,.075,.9,.026,DARK);g.box(x,.99,0,.075,.06,.68,DARK)}
   g.box(0,.66,-.49,.22,.25,.05,GOLD);g.box(0,.67,-.52,.045,.09,.02,DARK);},
  caja:g=>{g.box(0,.6,0,1.17,1.17,1.17,WOOD,7);
   for(const x of [-.52,.52])for(const z of [-.59,.59])g.box(x,.6,z,.12,1.18,.045,DARK);
   for(const y of [.06,1.14]){g.box(0,y,0,1.23,.12,1.23,WOOD);for(const z of [-.60,.60])g.box(0,y,z,1.18,.065,.04,DARK)}
   for(let k=1;k<4;k++)for(const z of [-.59,.59])g.box(0,k*.3,z,1.03,.013,.018,0x402b20);},
  cristal:g=>{for(const [x,z,h,w] of [[0,0,1.7,.34],[-.39,.2,.92,.21],[.39,-.17,1.17,.23]]){
   g.rings([[0,w*.7,w*.7],[h*.16,w,w],[h*.76,w*.83,w*.83],[h,.012,.012]],6,0x65b8ca,7,'y',[x,0,z]);g.rings([[h*.08,w*.91,w*.91],[h*.13,w*1.01,w*1.01]],6,0x305969,0,'y',[x,0,z]);}},
  casa:g=>{g.box(0,1.5,0,6,3,6,0xd8c7a6,7);g.box(0,.18,0,6.16,.36,6.16,0x7a7670);
   // Gabled roof: actual sloping faces, not stacked cubes.
   const a=[-3.35,3,-3.3],b=[3.35,3,-3.3],c=[0,4.65,-3.3],d=[-3.35,3,3.3],e=[3.35,3,3.3],f=[0,4.65,3.3];
   g.tri(a,b,c,0xd8c7a6,7,[0,0,-1]);g.tri(d,f,e,0xd8c7a6,7,[0,0,1]);g.quad(a,c,f,d,0x914739,0,[-1,1,0]);g.quad(c,b,e,f,0x914739,0,[1,1,0]);
   g.box(2.1,4.42,.8,.65,1.35,.65,0x8b6754);g.box(0,1.02,-3.04,1.15,2.04,.11,WOOD);
   for(const z of [-3.05,3.05])for(const x of [-1.9,1.9]){g.box(x,1.77,z,1.16,1.05,.10,DARK);g.box(x,1.77,z+Math.sign(z)*.06,.94,.83,.025,GLASS);g.box(x,1.77,z+Math.sign(z)*.08,.045,.9,.04,EDGE)}
  },
  torre:g=>{g.rings([[0,1.7,1.7],[.5,1.7,1.7],[.7,1.4,1.4],[9.5,1.25,1.25],[10,1.9,1.9],[10.5,1.9,1.9]],8,0x9eaab0,7);
   for(let k=0;k<8;k++){const a=k*Math.PI/4;g.box(Math.cos(a)*1.65,10.88,Math.sin(a)*1.65,.52,.8,.52,DARK)}
   for(const y of [2.4,5.5,8.5]){g.box(0,y,-1.44,.35,1.0,.11,DARK);g.rings([[y-.61,1.44,1.44],[y-.48,1.44,1.44]],8,0x707f87)}
  },
  templo:g=>{for(let k=0;k<3;k++){const y=k*.27;g.box(0,y+.135,0,8-k*.5,.27,8-k*.5,0xa09680)}
   g.box(0,2.1,0,5.7,2.7,5.7,0xa34e3d,7);for(const x of [-2.8,-.95,.95,2.8])for(const z of [-3.12,3.12])g.rings([[.81,.24,.24],[3.2,.21,.21],[3.3,.31,.31]],10,0xd3ba88,0,'y',[x,0,z]);
   for(let k=0;k<3;k++){const y=3.3+k*1.23,r=4.25-k*.83;g.rings([[y,r,r],[y+.12,r,r],[y+.66,r*.64,r*.64],[y+.78,r*.49,r*.49]],8,0x394c51,0,'y',[0,0,0],true);if(k<2)g.box(0,y+.95,0,r*.84,.46,r*.84,0xa34e3d,7)}
   g.rings([[6.54,.34,.34],[7.19,.08,.08],[7.4,.01,.01]],8,GOLD);g.box(0,1.75,-2.91,1.55,1.9,.10,DARK);
  }
 };
 // Armor/scales/fur ridges are additive to existing articulated part; they move with that part.
 const details={
  dragon:g=>{for(let k=0;k<7;k++){const z=-.42+k*.14,h=.12+.11*Math.sin((k+1)*Math.PI/8);g.tri([-.09,0,z-.06],[.09,0,z-.06],[0,h,z+.07],0xe2c47d,0,[0,1,-1]);g.tri([.09,0,z-.06],[.09,0,z+.08],[0,h,z+.07],DARK,7,[1,1,0]);g.tri([-.09,0,z+.08],[-.09,0,z-.06],[0,h,z+.07],DARK,7,[-1,1,0]);}},
  lobo:g=>{for(let k=0;k<6;k++){const z=-.42+k*.16;for(const x of [-.09,.09]){g.tri([x-.08,0,z-.06],[x+.08,0,z-.06],[x,.13,z+.09],0x79818a,7,[0,1,-1]);g.tri([x+.08,0,z-.06],[x+.05,0,z+.12],[x,.13,z+.09],0x414952,7,[1,1,0]);}}},
  arana:g=>{for(let k=0;k<5;k++){const z=-.35+k*.17;g.rings([[0,.18,.08],[.07,.19,.09],[.11,.14,.06]],8,0x57415e,7,'y',[0,0,z]);}}
 };
 function entry(id,fn,main){
  if(cache.has(id))return cache.get(id);const g=mesh();fn(g);if(!g.i.length)throw Error('Empty asset '+id);
  const mn=[Infinity,Infinity,Infinity],mx=[-Infinity,-Infinity,-Infinity];for(let j=0;j<g.p.length;j++){const k=j%3;mn[k]=Math.min(mn[k],g.p[j]);mx[k]=Math.max(mx[k],g.p[j]);}
  const dim=mn.map((x,k)=>Math.max(.001,mx[k]-x)),center=mn.map((x,k)=>(x+mx[k])/2);
  const e={p:new Float32Array(g.p),n:new Float32Array(g.n),c:new Float32Array(g.c),s:new Uint8Array(g.s),i:new Uint16Array(g.i),w:dim[0],h:dim[1],d:dim[2],cx:center[0],cy:center[1],cz:center[2],mc:main,ms:7};
  const index=MDL_REG.push(e)-1;const asset={index,e};cache.set(id,asset);return asset;
 }
 function fitted(id,fn,main,pal,bounds){
  const {index,e}=entry(id,fn,main);
  // Force palette slot 7 through the existing recolor adapter; other material slots stay intact.
  return [(bounds.x0+bounds.x1)/2,(bounds.y0+bounds.y1)/2,(bounds.z0+bounds.z1)/2,Math.max(.001,bounds.x1-bounds.x0),Math.max(.001,bounds.y1-bounds.y0),Math.max(.001,bounds.z1-bounds.z0),pal===e.mc?pal^1:pal,9,index];
 }
 function install(){
  for(const [id,fn] of Object.entries(full)){const B=BASES[id];if(!B)continue;const old=B.b;B.b=p=>{const bt=old(p),bounds=extents(bt.parts);return {...bt,parts:[Pt(bt.parts[0].role,bt.parts[0].pv,[fitted(id,fn,B.pal.m,p.m,bounds)])]}}}
  for(const [id,fn] of Object.entries(details)){const B=BASES[id];if(!B)continue;const old=B.b;B.b=p=>{const bt=old(p),part=bt.parts.find(x=>x.role==='body');if(!part)return bt;const b=extents([part]),w=b.x1-b.x0,h=b.y1-b.y0,d=b.z1-b.z0;const cx=(b.x0+b.x1)/2;
   const bounds={x0:cx-w*.29,x1:cx+w*.29,y0:b.y1-h*.10,y1:b.y1+h*.09,z0:b.z0+d*.12,z1:b.z1-d*.12};part.boxes.push(fitted(id,fn,B.pal.m,p.m,bounds));return bt}}
  for(const k of Object.keys(eCache))delete eCache[k];
 }
 install();return {full:Object.keys(full),details:Object.keys(details)};
})();