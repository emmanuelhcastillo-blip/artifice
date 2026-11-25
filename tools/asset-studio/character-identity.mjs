// Shared, portable TRÍADA identity contract. Visual body is independent of narrative gender.
export const SCHEMA='triad.character.identity';
const token=v=>typeof v==='string'&&/^[a-z][a-z0-9_-]{0,63}$/.test(v);
const text=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.length<=n&&!/[\u0000-\u001f]/.test(v);
export function validateIdentity(raw){
 if(!raw||raw.schema!==SCHEMA||raw.version!==1)throw Error('Unsupported character identity schema');
 if(!token(raw.id)||!text(raw.name,80)||!token(raw.species)||!['male','female','neutral'].includes(raw.body)||!text(raw.gender,40))throw Error('Invalid character identity');
 const pronouns=raw.pronouns??'';if(pronouns!==''&&!text(pronouns,40))throw Error('Invalid pronouns');
 return {schema:SCHEMA,version:1,id:raw.id,name:raw.name.trim(),species:raw.species,body:raw.body,gender:raw.gender.trim(),pronouns:pronouns.trim()};
}
export function makeIdentity({id,name,species='human',body='neutral',gender='unspecified',pronouns=''}){
 return validateIdentity({schema:SCHEMA,version:1,id,name,species,body,gender,pronouns});
}
// Never silently display another body or label a human morph as a separate species.
// A catalog entry must explicitly certify its geometry and its matching rig.
export function resolveVisual(identity,catalog){
 const i=validateIdentity(identity);
 if(!Array.isArray(catalog))throw Error('Invalid visual catalog');
 const matches=catalog.filter(x=>x&&x.species===i.species&&x.body===i.body&&x.geometryVerified===true&&x.rigVerified===true&&token(x.assetId));
 if(matches.length!==1)return {status:matches.length?'ambiguous':'unavailable',assetId:null};
 return {status:'available',assetId:matches[0].assetId};
}
