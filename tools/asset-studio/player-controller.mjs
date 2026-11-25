import R from '@dimforge/rapier3d-compat';
export const FOOT_HEIGHT=.85,GROUND_CENTER=.875;
export function configureController(world,{flat=true}={}){const c=world.createCharacterController(.025);if(!flat){c.enableSnapToGround(.12);c.enableAutostep(.18,.2,false)}c.setApplyImpulsesToDynamicBodies(false);return c}
// Flat ground is an analytic unilateral constraint. The Rapier floor stays
// solid for every other body, but cannot introduce snap/depenetration drift
// in the player's character-controller query.
export function computePlayerMotion(cc,collider,p,requested,{floor=null,flat=true}={}){
 const dy=flat?Math.max(requested.y,GROUND_CENTER-p.y):requested.y;
 cc.computeColliderMovement(collider,{x:requested.x,y:dy,z:requested.z},R.QueryFilterFlags.EXCLUDE_SENSORS,undefined,c=>!flat||c.handle!==floor?.handle);
 const computed=cc.computedMovement();const m={x:computed.x,y:computed.y,z:computed.z};
 if(flat)m.y=Math.max(m.y,GROUND_CENTER-p.y);
 const atFloor=flat&&p.y+m.y<=GROUND_CENTER+.004&&requested.y<=0;
 return {movement:m,grounded:atFloor||cc.computedGrounded()};
}
