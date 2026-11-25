import {DefaultLoadingManager} from 'three';
export function assetKey(raw,base){
 if(typeof raw!=='string')throw Error('Invalid asset URL');if(/^(blob:|data:)/i.test(raw))return null;
 const b=new URL('.',base),u=new URL(raw,b);if(u.protocol!==b.protocol||u.host!==b.host||!u.pathname.startsWith(b.pathname))throw Error('Outside standalone asset root: '+raw);
 const key=decodeURIComponent(u.pathname.slice(b.pathname.length));if(!key||key.split('/').some(x=>x==='..'||x==='.'))throw Error('Invalid asset key: '+raw);return key
}
export function installOfflineAssets(doc=globalThis.document){
 const node=doc?.getElementById('artifice-offline-assets');if(!node)return false;
 const data=JSON.parse(node.textContent);node.remove();const cache=new Map();
 DefaultLoadingManager.setURLModifier(raw=>{const key=assetKey(raw,doc.baseURI);if(key===null)return raw;if(cache.has(key))return cache.get(key);
 const entry=data[key];if(!entry)throw Error('Missing embedded asset: '+key);
 const binary=atob(entry.data),bytes=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
 const url=URL.createObjectURL(new Blob([bytes],{type:entry.mime}));cache.set(key,url);delete entry.data;return url});
 globalThis.addEventListener?.('pagehide',e=>{if(!e.persisted)for(const url of cache.values())URL.revokeObjectURL(url)});
 return true;
}
