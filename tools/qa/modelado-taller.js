// Standalone geometry validation with the existing engine interfaces mocked.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ids=['espada','katana','daga','barril','cofre','caja','cristal','casa','torre','templo','dragon','lobo','arana'];
const Pt=(role,pv,boxes)=>({role,pv,boxes});
const extents=parts=>{const b={x0:Infinity,y0:Infinity,z0:Infinity,x1:-Infinity,y1:-Infinity,z1:-Infinity};for(const p of parts)for(const x of p.boxes)for(let k=0;k<3;k++){const a='xyz'[k];b[a+'0']=Math.min(b[a+'0'],x[k]-x[k+3]/2);b[a+'1']=Math.max(b[a+'1'],x[k]+x[k+3]/2)}return b};
const BASES=Object.fromEntries(ids.map(id=>[id,{pal:{m:0x654321},b:p=>({parts:[Pt('body',[0,0,0],[[0,1,0,2,2,2,p.m,0]]),...(ids.slice(-3).includes(id)?[Pt('legR',[1,0,0],[[1,.5,0,.2,1,.2,p.m,0]])]:[])],hand:[0,0,0],muzzle:[0,0,-1]})}]));
const MDL_REG=[],eCache={a:1};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../fuente/modelado-taller.js'),'utf8'),{BASES,Pt,extents,MDL_REG,eCache});
for(const id of ids){const a=BASES[id].b({m:0xff0088}),b=BASES[id].b({m:0x006655});const mesh=a.parts[0].boxes.find(x=>x[7]===9),other=b.parts[0].boxes.find(x=>x[7]===9);
assert(mesh&&other,id);assert.equal(mesh[8],other[8]);assert.notEqual(mesh[6],other[6]);assert.equal(a.muzzle[2],-1);if(ids.slice(-3).includes(id))assert.equal(a.parts.length,2);
const m=MDL_REG[mesh[8]],nv=m.p.length/3;assert(nv>0&&nv<65536);assert(m.i.length%3===0&&m.i.length/3<3000);assert.equal(m.n.length,m.p.length);assert.equal(m.c.length,m.p.length);assert.equal(m.s.length,nv);
for(const k of m.i)assert(k<nv);for(const v of [...m.p,...m.n,...m.c])assert(Number.isFinite(v));for(let k=0;k<m.n.length;k+=3)assert(Math.abs(Math.hypot(m.n[k],m.n[k+1],m.n[k+2])-1)<1e-5);console.log(id,m.i.length/3,'triangles',nv,'vertices');}
assert.equal(MDL_REG.length,ids.length);assert.equal(Object.keys(eCache).length,0);console.log('Validated',ids.length,'assets');