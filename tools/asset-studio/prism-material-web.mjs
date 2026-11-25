// Web adaptation of PRISM studio-01 skin_mobile, hair_cards and eye_mobile shader parameters.
// Does not imply the native Godot/Vulkan implementation is running in the browser.
export function applyPrismMaterialProfile(root,renderer){const stats={skin:0,hair:0,eyes:0};const seen=new Set();root.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m?.map||seen.has(m))continue;seen.add(m);m.map.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);const role=m.name==='young_caucasian_male'?'skin':m.name==='brown'?'eyes':m.alphaTest>0?'hair':null;if(!role)continue;stats[role]++;m.metalness=0;
 if(role==='skin'){m.roughness=.53;m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 #ifdef USE_MAP
 float warmth=0.16*clamp(diffuseColor.r-diffuseColor.g,0.0,1.0);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.95,.38,.30),warmth);
 #endif`)};m.customProgramCacheKey=()=> 'prism_skin_web_01'}
 if(role==='hair'){m.roughness=.54;m.alphaTest=.28;m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 #ifdef USE_MAP
 diffuseColor.rgb*=mix(vec3(.58,.53,.50),vec3(1.0,.94,.86),clamp(vMapUv.y,0.0,1.0));
 #endif`)};m.customProgramCacheKey=()=> 'prism_hair_web_01'}
 if(role==='eyes')m.roughness=.16;m.needsUpdate=true;
 }});return stats}
