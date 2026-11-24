/* ===== modelado por campo de distancias (malla continua y suave, estilo PS2) ===== */
let MQ=1,KO=null,LIMO=0;const SZ=20;
function xtra(b,sx,sy,sz){return b[7]===3?[b[8]*sx,b[9]*sy,b[10]*sz]:b.slice(8)}
function Cap(x,y,z,x2,y2,z2,r1,r2,c){return[x,y,z,r1*2,r2*2,0,c,3,x2-x,y2-y,z2-z]}
function Ell(x,y,z,rx,ry,rz,c){return[x,y,z,rx*2,ry*2,rz*2,c,2]}

function sdfBake(boxes,pv,role,lod,org,raw,cso){const n=boxes.length;if(!n)return null;
 const B=new Float64Array(n*SZ);let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
 for(let i=0;i<n;i++){const b=boxes[i],t=b[7]|0,cx=b[0]-pv[0],cy=b[1]-pv[1],cz=b[2]-pv[2];let hx=b[3]/2,hy=b[4]/2,hz=b[5]/2;if(t===1){hy=hz=b[4]/2}
  const o=i*SZ;B[o]=cx;B[o+1]=cy;B[o+2]=cz;B[o+3]=hx;B[o+4]=hy;B[o+5]=hz;B[o+6]=0;B[o+7]=t;const c=rgb(b[6]);B[o+8]=c[0];B[o+9]=c[1];B[o+10]=c[2];B[o+11]=(hx*hy*hz<.0006)?1:0;
  if(t===3){const ex=cx+b[8],ey=cy+b[9],ez=cz+b[10];B[o+12]=b[8];B[o+13]=b[9];B[o+14]=b[10];hz=hy;B[o+5]=hz;const r1=hx,r2=hy;B[o+11]=0;
   mn[0]=Math.min(mn[0],cx-r1,ex-r2);mn[1]=Math.min(mn[1],cy-r1,ey-r2);mn[2]=Math.min(mn[2],cz-r1,ez-r2);mx[0]=Math.max(mx[0],cx+r1,ex+r2);mx[1]=Math.max(mx[1],cy+r1,ey+r2);mx[2]=Math.max(mx[2],cz+r1,ez+r2);continue}
  if(t===2)B[o+11]=0;
  mn[0]=Math.min(mn[0],cx-hx);mn[1]=Math.min(mn[1],cy-hy);mn[2]=Math.min(mn[2],cz-hz);mx[0]=Math.max(mx[0],cx+hx);mx[1]=Math.max(mx[1],cy+hy);mx[2]=Math.max(mx[2],cz+hz)}
 const ext=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]);if(!(ext>0))return null;
 let cs=lod?clamp(ext/16,.09,.3):clamp(ext/(36*MQ),.008,.09);
 if(cso)cs=cso;
 const K=KO!==null?KO:(org?clamp(ext*.05,.006,.1):clamp(ext*.022,.006,.05))*(lod?1.5:1),mg=cs*2+K;
 const dims=()=>[Math.ceil((mx[0]-mn[0]+2*mg)/cs)+1,Math.ceil((mx[1]-mn[1]+2*mg)/cs)+1,Math.ceil((mx[2]-mn[2]+2*mg)/cs)+1];
 let D=dims();while(D[0]*D[1]*D[2]*n>(LIMO||(lod?2e6:6e6))&&cs<.6){cs*=1.12;D=dims()}
 const hmin=cs*.5;for(let i=0;i<n;i++){const o=i*SZ;for(let a=3;a<6;a++)B[o+a]=Math.max(B[o+a],hmin);const m=Math.min(B[o+3],B[o+4],B[o+5]);B[o+6]=org?Math.min(m*(role==='head'?.93:.86),role==='head'?.26:.2):Math.min(m*(role==='head'?.6:.3),role==='head'?.14:.06)}
 const nx=D[0],ny=D[1],nz=D[2],x0=mn[0]-mg,y0=mn[1]-mg,z0=mn[2]-mg;
 const bd=(o,x,y,z)=>{const px=x-B[o],py=y-B[o+1],pz=z-B[o+2],r=B[o+6],T=B[o+7];
  if(T===2){const ax=px/B[o+3],ay2=py/B[o+4],az=pz/B[o+5],k0=Math.hypot(ax,ay2,az);if(k0<1e-6)return-Math.min(B[o+3],B[o+4],B[o+5]);const k1=Math.hypot(px/(B[o+3]*B[o+3]),py/(B[o+4]*B[o+4]),pz/(B[o+5]*B[o+5]));return k0*(k0-1)/k1}
  if(T===3){const bx=B[o+12],by=B[o+13],bz=B[o+14],r1=B[o+3],r2=B[o+4],l2=bx*bx+by*by+bz*bz;if(l2<1e-9)return Math.hypot(px,py,pz)-r1;const rr=r1-r2,a2=l2-rr*rr,il2=1/l2,y1=px*bx+py*by+pz*bz,z=y1-l2;
   const qx=px*l2-bx*y1,qy=py*l2-by*y1,qz=pz*l2-bz*y1,x2=qx*qx+qy*qy+qz*qz,y2=y1*y1*l2,z2=z*z*l2,k=Math.sign(rr)*rr*rr*x2;
   if(Math.sign(z)*a2*z2>k)return Math.sqrt(x2+z2)*il2-r2;if(Math.sign(y1)*a2*y2<k)return Math.sqrt(x2+y2)*il2-r1;return(Math.sqrt(x2*a2*il2)+y1*rr)*il2-r1}
  if(T===1){const a=Math.hypot(py,pz)-(B[o+4]-r),b2=Math.abs(px)-(B[o+3]-r);return Math.min(Math.max(a,b2),0)+Math.hypot(Math.max(a,0),Math.max(b2,0))-r}
  const qx=Math.abs(px)-(B[o+3]-r),qy=Math.abs(py)-(B[o+4]-r),qz=Math.abs(pz)-(B[o+5]-r);
  return Math.hypot(Math.max(qx,0),Math.max(qy,0),Math.max(qz,0))+Math.min(Math.max(qx,qy,qz),0)-r};
 const field=(x,y,z)=>{let d=1e9;for(let i=0;i<n;i++){const e=bd(i*SZ,x,y,z);if(d>1e8)d=e;else{const h=Math.max(K-Math.abs(d-e),0)/K;d=Math.min(d,e)-h*h*K*.25}}return d};
 const F=new Float32Array(nx*ny*nz);for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)F[i+nx*(j+ny*k)]=field(x0+i*cs,y0+j*cs,z0+k*cs);
 const idx=(i,j,k)=>i+nx*(j+ny*k),cellV=new Int32Array(nx*ny*nz).fill(-1),V=[];
 const CO=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],ED=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],f=new Float32Array(8);
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let mask=0;for(let c=0;c<8;c++){const v=F[idx(i+CO[c][0],j+CO[c][1],k+CO[c][2])];f[c]=v;if(v<0)mask|=1<<c}
  if(mask===0||mask===255)continue;let sx=0,sy=0,sz=0,cnt=0;
  for(const[a,b]of ED)if(((mask>>a)&1)!==((mask>>b)&1)){const t=f[a]/(f[a]-f[b]),pa=CO[a],pb=CO[b];sx+=pa[0]+(pb[0]-pa[0])*t;sy+=pa[1]+(pb[1]-pa[1])*t;sz+=pa[2]+(pb[2]-pa[2])*t;cnt++}
  cellV[idx(i,j,k)]=V.length/3;V.push(x0+(i+sx/cnt)*cs,y0+(j+sy/cnt)*cs,z0+(k+sz/cnt)*cs)}
 if(!V.length)return null;
 const I=[],quad=(a,b,c,d,inside,ax)=>{const ia=a*3,ib=b*3,ic=c*3;const ux=V[ib]-V[ia],uy=V[ib+1]-V[ia+1],uz=V[ib+2]-V[ia+2],vx=V[ic]-V[ia],vy=V[ic+1]-V[ia+1],vz=V[ic+2]-V[ia+2];
  const nxn=uy*vz-uz*vy,nyn=uz*vx-ux*vz,nzn=ux*vy-uy*vx,s=inside?1:-1,dot=(ax===0?nxn:ax===1?nyn:nzn)*s;
  if(dot>=0)I.push(a,b,c,a,c,d);else I.push(a,c,b,a,d,c)};
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const v0=F[idx(i,j,k)]<0;
  if(i<nx-1&&j>=1&&k>=1&&v0!==(F[idx(i+1,j,k)]<0))quad(cellV[idx(i,j-1,k-1)],cellV[idx(i,j,k-1)],cellV[idx(i,j,k)],cellV[idx(i,j-1,k)],v0,0);
  if(j<ny-1&&i>=1&&k>=1&&v0!==(F[idx(i,j+1,k)]<0))quad(cellV[idx(i-1,j,k-1)],cellV[idx(i,j,k-1)],cellV[idx(i,j,k)],cellV[idx(i-1,j,k)],v0,1);
  if(k<nz-1&&i>=1&&j>=1&&v0!==(F[idx(i,j,k+1)]<0))quad(cellV[idx(i-1,j-1,k)],cellV[idx(i,j-1,k)],cellV[idx(i,j,k)],cellV[idx(i-1,j,k)],v0,2)}
 const sF=(x,y,z)=>{const fx=(x-x0)/cs,fy=(y-y0)/cs,fz=(z-z0)/cs,i=clamp(Math.floor(fx),0,nx-2),j=clamp(Math.floor(fy),0,ny-2),k=clamp(Math.floor(fz),0,nz-2),tx=clamp(fx-i,0,1),ty=clamp(fy-j,0,1),tz=clamp(fz-k,0,1),b=i+nx*(j+ny*k),sy=nx,sz=nx*ny;
  const a=F[b]*(1-tx)+F[b+1]*tx,c=F[b+sy]*(1-tx)+F[b+sy+1]*tx,d=F[b+sz]*(1-tx)+F[b+sz+1]*tx,e=F[b+sy+sz]*(1-tx)+F[b+sy+sz+1]*tx;return(a*(1-ty)+c*ty)*(1-tz)+(d*(1-ty)+e*ty)*tz};
 const G2=new GB(),nv=V.length/3,h=cs*.7,ay=Math.max(mx[1]-mn[1],.01);
 for(let v=0;v<nv;v++){const x=V[v*3],y=V[v*3+1],z=V[v*3+2];
  let gx=sF(x+h,y,z)-sF(x-h,y,z),gy=sF(x,y+h,z)-sF(x,y-h,z),gz=sF(x,y,z+h)-sF(x,y,z-h);const gl_=Math.hypot(gx,gy,gz)||1;gx/=gl_;gy/=gl_;gz/=gl_;
  let dm=1e9;const ds=new Float32Array(n);for(let i=0;i<n;i++){let d=bd(i*SZ,x,y,z);if(B[i*SZ+11])d-=.014;ds[i]=d;if(d<dm)dm=d}
  let wr=0,wg=0,wb=0,ws=0;for(let i=0;i<n;i++){const w=Math.exp(-(ds[i]-dm)*(lod?35:org?190:80));wr+=w*B[i*SZ+8];wg+=w*B[i*SZ+9];wb+=w*B[i*SZ+10];ws+=w}
  const hh=.075,occ=clamp((hh-sF(x+gx*hh,y+gy*hh,z+gz*hh))/hh,0,1),ty=clamp((y-mn[1])/ay,0,1),k=(.8+.2*ty)*(1-.5*occ)*(gy<-.4?.82:1);
  G2.p.push(x,y,z);G2.n.push(gx,gy,gz);G2.c.push(wr/ws*k,wg/ws*k,wb/ws*k);G2.u.push(0,0)}
 G2.i=I;return raw?G2:G2.mesh()}
