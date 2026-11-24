export const FEATURES={nose:'nose-scale-horiz',chin:'chin-width',mouth:'mouth-scale-horiz',fullness:'head-fat'};
export function neutral(){return {version:1,nose:0,chin:0,mouth:0,fullness:0}}
export function validatePreset(p){if(!p||p.version!==1)throw Error('Invalid face preset version');const out=neutral();for(const k of Object.keys(FEATURES)){const v=p[k];if(!Number.isFinite(v)||v< -1||v>1)throw Error('Invalid face value: '+k);out[k]=v}return out}
export function weights(p){p=validatePreset(p);const out={};for(const [k,n] of Object.entries(FEATURES)){out[n+'-incr']=Math.max(0,p[k]);out[n+'-decr']=Math.max(0,-p[k])}return out}
export function applyPreset(mesh,p){const w=weights(p);for(const [name,value] of Object.entries(w)){const index=mesh.morphTargetDictionary?.[name];if(!Number.isInteger(index)||index>=mesh.morphTargetInfluences?.length)throw Error('Missing authored morph '+name);mesh.morphTargetInfluences[index]=value}return w}
