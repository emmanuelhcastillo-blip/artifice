/* ===== mats: texturas PBR reales (Polyhaven CC0) en arreglos 2D, con carga asíncrona ===== */
const MATS=(()=>{const S=512,NL=16,LV=10,ex=gl.getExtension('EXT_texture_filter_anisotropic'),T=[gl.createTexture(),gl.createTexture()],R={on:false,loaded:0};
 for(let k=0;k<2;k++){gl.activeTexture(gl.TEXTURE2+k);gl.bindTexture(gl.TEXTURE_2D_ARRAY,T[k]);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,LV,gl.RGBA8,S,S,NL);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.REPEAT);
  if(ex)gl.texParameterf(gl.TEXTURE_2D_ARRAY,ex.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(ex.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))}
 gl.activeTexture(gl.TEXTURE0);
 const cp=gl.getParameter(gl.CURRENT_PROGRAM);gl.useProgram(PM);gl.uniform1i(U.uMA,2);gl.uniform1i(U.uMN,3);gl.uniform1f(U.uMatOn,0);gl.useProgram(cp);
 let left=NL*2;
 const fin=()=>{if(--left)return;for(let k=0;k<2;k++){gl.activeTexture(gl.TEXTURE2+k);gl.bindTexture(gl.TEXTURE_2D_ARRAY,T[k]);gl.generateMipmap(gl.TEXTURE_2D_ARRAY)}gl.activeTexture(gl.TEXTURE0);
  const c=gl.getParameter(gl.CURRENT_PROGRAM);gl.useProgram(PM);gl.uniform1f(U.uMatOn,1);gl.useProgram(c);R.on=true};
 [MATB,MATN].forEach((arr,k)=>arr.forEach((src,l)=>{const im=new Image();im.onload=()=>{gl.activeTexture(gl.TEXTURE2+k);gl.bindTexture(gl.TEXTURE_2D_ARRAY,T[k]);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
   gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,l,S,S,1,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.BROWSER_DEFAULT_WEBGL);gl.activeTexture(gl.TEXTURE0);R.loaded++;fin()};im.onerror=()=>{fin()};im.src=src}));
 return R})();
