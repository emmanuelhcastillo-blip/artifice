export function readGLB(buffer) {
 const v=new DataView(buffer);if(v.byteLength<20||v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==v.byteLength)throw Error("GLB 2.0 inválido");
 let offset=12,json=null,bin=0;
 while(offset<v.byteLength){if(offset+8>v.byteLength)throw Error("Cabecera truncada");const n=v.getUint32(offset,true),t=v.getUint32(offset+4,true);offset+=8;if(n%4||offset+n>v.byteLength)throw Error("Chunk truncado");if(t===0x4e4f534a){if(json)throw Error("JSON duplicado");json=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,offset,n)).trim())}else if(t===0x004e4942)bin=n;offset+=n;}
 if(!json||json.asset?.version!=="2.0")throw Error("Falta documento glTF 2.0");return {json,bin};
}
export function audit(g,bytes=0){
 const a=g.accessors||[],meshes=g.meshes||[],skins=g.skins||[],m=g.materials||[],images=g.images||[],textures=g.textures||[];
 let vertices=0,triangles=0,primitives=0,uv=0,weighted=0;const errors=[],warnings=[];
 const count=i=>a[i]?.count||0;
 for(const mesh of meshes)for(const p of mesh.primitives||[]){primitives++;let n=count(p.attributes?.POSITION);vertices+=n;if(!n)errors.push("Primitiva sin POSITION");let mode=p.mode??4,ic=p.indices==null?n:count(p.indices);if(mode===4)triangles+=Math.floor(ic/3);else if(mode===5||mode===6)triangles+=Math.max(0,ic-2);if(p.attributes?.TEXCOORD_0!=null)uv++;if(p.attributes?.JOINTS_0!=null&&p.attributes?.WEIGHTS_0!=null)weighted++;}
 const maps={base:0,normal:0,orm:0,alpha:0};for(const x of m){if(x.pbrMetallicRoughness?.baseColorTexture)maps.base++;if(x.normalTexture)maps.normal++;if(x.pbrMetallicRoughness?.metallicRoughnessTexture||x.occlusionTexture)maps.orm++;if(x.alphaMode==="MASK"||x.alphaMode==="BLEND")maps.alpha++;}
 for(const x of [...(g.buffers||[]),...images])if(x.uri&&!x.uri.startsWith("data:"))errors.push("Dependencia externa: GLB debe ser autocontenido");
 if(skins.length&&!weighted)errors.push("Esqueleto sin atributos de pesos");
 if(!maps.base)warnings.push("Sin textura de color base; no confundir material uniforme con arte texturizado.");
 if(!maps.normal)warnings.push("Sin mapas normales.");
 if(triangles>150000)warnings.push("Más de 150k triángulos: generar LODs antes de uso en Android.");
 if(primitives>24)warnings.push("Más de 24 primitivas: revisar llamadas de dibujo y atlas.");
 if(bytes>25*1024*1024)warnings.push("GLB >25 MiB: revisar compresión y streaming.");
 return {vertices,triangles,primitives,uv,weighted,materials:m.length,images:images.length,textures:textures.length,joints:skins.reduce((n,s)=>n+(s.joints?.length||0),0),skins:skins.length,animations:g.animations?.length||0,maps,errors,warnings};
}