import * as T from 'three';
import {validate} from './scene-data.mjs';
// Three.js native PBR lighting; only the material sample is replaced.
export async function loadTerrainMaterial(renderer,{mobile=false}={}){
 const loader=new T.TextureLoader(),sets=await Promise.all([0,1,2].map(async i=>{
  const textures=await Promise.all(['diff','nor_gl','rough'].map(k=>loader.loadAsync('./terrain-assets/'+i+'-'+k+'.jpg')));
  textures.forEach((t,n)=>{t.colorSpace=n===0?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(16,16);t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())});return textures
 }));
 const mat=new T.MeshStandardMaterial({map:sets[0][0],normalMap:mobile?null:sets[0][1],roughnessMap:mobile?null:sets[0][2],roughness:mobile?.93:1,color:0xffffff,metalness:0});
 mat.onBeforeCompile=shader=>{
  for(let i=1;i<3;i++){shader.uniforms['diff'+i]={value:sets[i][0]};shader.uniforms['norm'+i]={value:sets[i][1]};shader.uniforms['rough'+i]={value:sets[i][2]}}
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 terrainWeights;\nvarying vec3 vTerrainWeights;').replace('#include <begin_vertex>','#include <begin_vertex>\nvTerrainWeights=terrainWeights;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vTerrainWeights;\nuniform sampler2D diff1,diff2,norm1,norm2,rough1,rough2;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',T.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )','(texture2D( map, vMapUv )*vTerrainWeights.x+texture2D(diff1,vMapUv)*vTerrainWeights.y+texture2D(diff2,vMapUv)*vTerrainWeights.z)'));
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps.replace('texture2D( normalMap, vNormalMapUv ).xyz','(texture2D(normalMap,vNormalMapUv).xyz*vTerrainWeights.x+texture2D(norm1,vNormalMapUv).xyz*vTerrainWeights.y+texture2D(norm2,vNormalMapUv).xyz*vTerrainWeights.z)'));
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',T.ShaderChunk.roughnessmap_fragment.replace('texture2D( roughnessMap, vRoughnessMapUv )','(texture2D(roughnessMap,vRoughnessMapUv)*vTerrainWeights.x+texture2D(rough1,vRoughnessMapUv)*vTerrainWeights.y+texture2D(rough2,vRoughnessMapUv)*vTerrainWeights.z)'));
 };
 mat.customProgramCacheKey=()=> mobile?'artifice-terrain-diffuse-3-v1':'artifice-terrain-pbr-3-v1';return mat;
}
export function applyTerrainWeights(geometry,data){validate(data);if(geometry.attributes.position.count*3!==data.paint.length)throw Error('Terrain weight count mismatch');let a=geometry.getAttribute('terrainWeights');if(!a){a=new T.Float32BufferAttribute(data.paint,3);geometry.setAttribute('terrainWeights',a)}else{a.array.set(data.paint);a.needsUpdate=true}}
