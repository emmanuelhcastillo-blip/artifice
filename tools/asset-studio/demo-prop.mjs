import * as T from 'three';
// Original stylized fantasy emitter. Decorative art, not a physical weapon design.
// Lofted curved profiles, shared UVs, painted wear and PBR surfaces.
export function createAethercaster(){
 const root=new T.Group();root.name='Aethercaster';let seed=137;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 function tex(base,rough=false){const n=256,buf=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,grain=(rnd()-.5)*14,brush=Math.sin(x*.8)*3+Math.sin(y*.11+x*.13)*4,wear=(x%64<2||y%48<2)?-.18:0;for(let c=0;c<3;c++)buf[i+c]=Math.max(0,Math.min(255,(rough?118:base[c])*(1+wear)+grain+brush));buf[i+3]=255}const t=new T.DataTexture(buf,n,n);t.colorSpace=rough?T.NoColorSpace:T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
 function mat(base,metal,emissive=0){return new T.MeshStandardMaterial({map:tex(base),roughnessMap:tex(base,true),metalness:metal,roughness:.85,emissive,emissiveIntensity:emissive?1.8:0})}
 const dark=mat([65,76,80],.76),bronze=mat([151,102,52],.7),leather=mat([58,39,30],.04),crystal=mat([48,155,183],.28,0x1ac6ff);
 function loft(name,rings,m,sides=20,offset=0){const verts=[],uv=[],indices=[];for(let i=0;i<rings.length;i++){const [z,y,rx,ry]=rings[i];for(let j=0;j<=sides;j++){const a=2*Math.PI*j/sides,f=1+.035*Math.cos(4*a);verts.push(offset+Math.cos(a)*rx*f,y+Math.sin(a)*ry*f,z);uv.push(j/sides,i/(rings.length-1))}}
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<sides;j++){const a=i*(sides+1)+j,b=a+sides+1;indices.push(a,b,a+1,a+1,b,b+1)}for(const end of [0,rings.length-1]){const [z,y]=rings[end],c=verts.length/3;verts.push(offset,y,z);uv.push(.5,.5);for(let j=0;j<sides;j++){const a=end*(sides+1)+j;indices.push(c,...(end===0?[a,a+1]:[a+1,a]))}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();const o=new T.Mesh(g,m);o.name=name;o.castShadow=true;o.receiveShadow=true;root.add(o)}
 loft('Carved obsidian housing',[[.25,.02,.035,.035],[.21,.025,.06,.055],[.12,.025,.08,.07],[0,.045,.075,.065],[-.12,.045,.063,.05],[-.22,.05,.046,.043],[-.28,.055,.026,.029]],dark);
 loft('Patinated bronze crown',[[.23,.069,.024,.012],[.17,.092,.046,.024],[.04,.109,.052,.025],[-.1,.1,.038,.018],[-.19,.081,.015,.008]],bronze);
 loft('Luminous aether spine',[[.17,.101,.016,.012],[.09,.121,.027,.017],[-.025,.123,.03,.017],[-.12,.104,.017,.011]],crystal,16);
 loft('Woven curved grip',[[.23,-.15,.027,.018],[.2,-.18,.035,.029],[.17,-.13,.036,.042],[.15,-.08,.045,.048],[.18,-.03,.047,.028]],leather,20);
 for(let i=0;i<4;i++){const z=.18-i*.12,rx=.068-i*.006,ry=.062-i*.004;loft('Bronze engraved band '+i,[[z+.012,.04,rx,ry],[z,.04,rx+.007,ry+.005],[z-.012,.04,rx,ry]],bronze,24)}
 for(const side of [-1,1])loft('Aether side inlay '+side,[[.14,.035,.008,.012],[.06,.04,.009,.016],[-.04,.045,.009,.014],[-.13,.045,.006,.008]],crystal,12,side*.064);
 root.userData={originalArt:true,materials:4,textures:8,triangles:root.children.reduce((s,m)=>s+m.geometry.index.count/3,0)};return root;
}
