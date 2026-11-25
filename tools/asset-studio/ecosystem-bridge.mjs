// Artifice ecosystem ABI v1. JSON only; never evaluate remote code.
const ID=/^[a-z][a-z0-9._-]{0,63}$/;
const vec=v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=100000);
const require=(ok,msg)=>{if(!ok)throw new Error(msg)};
const id=(v,name)=>{require(typeof v==='string'&&ID.test(v),'Invalid '+name);return v};
const str=(v,max=4096)=>typeof v==='string'&&v.length<=max;
const copy=v=>JSON.parse(JSON.stringify(v));
const allowedKeys=(v,keys)=>{require(v&&typeof v==='object'&&!Array.isArray(v),'Expected record');for(const k of Object.keys(v))require(keys.includes(k),'Unexpected field '+k)};
function unique(items,name){require(Array.isArray(items)&&items.length<=10000,'Invalid '+name);const map=new Map();for(const item of items){id(item.id,name+' id');require(!map.has(item.id),'Duplicate '+item.id);map.set(item.id,item)}return map}
export function validateScene(scene){
 allowedKeys(scene,['version','sceneId','units','up','assets','entities','spawn']);require(scene.version===1&&scene.units==='m'&&scene.up==='Y','Unsupported scene ABI');id(scene.sceneId,'sceneId');require(vec(scene.spawn),'Invalid spawn');
 const assets=unique(scene.assets,'assets'),entities=unique(scene.entities,'entities');
 for(const a of assets.values()){allowedKeys(a,['id','uri','sha256','license']);require(typeof a.uri==='string'&&a.uri.length<256&&/^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_.-]+)*\.(?:glb|gltf)$/.test(a.uri)&&!a.uri.split('/').some(p=>p==='..'||p==='.'),'Asset must be a local GLTF path');require(typeof a.sha256==='string'&&/^[a-f0-9]{64}$/.test(a.sha256),'Missing asset hash');require(str(a.license,128)&&a.license.length>0,'Missing license')}
 for(const e of entities.values()){allowedKeys(e,['id','asset','kind','position','rotation','scale','characterId','tags']);require(assets.has(e.asset),'Missing asset '+e.asset);require(['static','dynamic','character','trigger'].includes(e.kind),'Unknown entity kind');require(vec(e.position)&&vec(e.rotation)&&vec(e.scale)&&e.scale.every(n=>n>0&&n<=1000),'Invalid transform');if(e.characterId!==undefined)id(e.characterId,'characterId');if(e.tags!==undefined)require(Array.isArray(e.tags)&&e.tags.length<=32&&e.tags.every(x=>typeof x==='string'&&ID.test(x)),'Invalid tags')}
 return copy(scene)
}
const commandFields={move:['direction'],interact:['target'],attack:['target'],dialogue:['speaker','line','text'],quest:['quest','state'],spawn:['entity']};
const eventFields={ready:[],contact:['other'],hit:['target','damage'],picked:['item'],dialogue_end:['line'],quest_state:['quest','state'],arrived:['target']};
const ids=new Set(['target','speaker','line','quest','entity','other','item']);
function payload(type,v,table){require(Object.hasOwn(table,type),'Unknown message '+type);allowedKeys(v,table[type]);for(const k of table[type]){require(Object.hasOwn(v,k),'Missing '+k);if(ids.has(k))id(v[k],k);else if(k==='direction')require(vec(v[k])&&Math.hypot(...v[k])<=1.001,'Invalid move direction');else if(k==='damage')require(Number.isFinite(v[k])&&v[k]>=0&&v[k]<=100000,'Invalid damage');else if(k==='state')require(['active','completed','failed'].includes(v[k]),'Invalid quest state');else if(k==='text')require(str(v[k]),'Invalid text')}return copy(v)}
export function createBridge({scene,capacity=512}){
 const data=validateScene(scene),known=new Set(data.entities.map(e=>e.id));require(Number.isInteger(capacity)&&capacity>=1&&capacity<=4096,'Invalid capacity');
 let tick=0,seq=0;const queue=[],events=[],lastBySource=new Map();
 function enqueue(message){allowedKeys(message,['version','source','seq','tick','entity','type','payload']);require(message.version===1&&['prism','mythos'].includes(message.source),'Unsupported source');require(Number.isSafeInteger(message.seq)&&message.seq>0,'Invalid sequence');require(Number.isSafeInteger(message.tick)&&message.tick>=tick&&message.tick<=tick+3600,'Invalid tick');require(known.has(message.entity),'Unknown entity');require(message.seq>(lastBySource.get(message.source)??0),'Duplicate or reordered command');require(message.source!=='mythos'||['dialogue','quest'].includes(message.type),'Mythos cannot control physics');require(queue.length<capacity,'Queue full');const clean={...message,payload:payload(message.type,message.payload,commandFields)};queue.push(clean);lastBySource.set(message.source,message.seq)}
 function advance(next,handlers){require(Number.isSafeInteger(next)&&next>=tick,'Invalid tick');tick=next;const due=queue.filter(c=>c.tick<=tick).sort((a,b)=>a.tick-b.tick||a.source.localeCompare(b.source)||a.seq-b.seq);for(const c of due){const handler=handlers[c.type];require(typeof handler==='function','Missing handler '+c.type);handler(copy(c));queue.splice(queue.indexOf(c),1)}return due.length}
 function emit(entity,type,data){require(known.has(entity),'Unknown entity');require(events.length<capacity,'Event queue full');events.push({version:1,source:'artifice',seq:++seq,tick,entity,type,payload:payload(type,data,eventFields)})}
 return {scene:data,enqueue,advance,emit,drain:()=>events.splice(0).map(copy),get tick(){return tick},get pending(){return queue.length}}
}
