import {summarizeFrames} from './engine-benchmark.mjs';
const finite=n=>Number.isFinite(n)&&n>=0;
export function createTelemetry({capacity=108000}={}){
 if(!Number.isInteger(capacity)||capacity<60||capacity>216000)throw Error('Invalid telemetry capacity');
 const interval=new Float32Array(capacity),update=new Float32Array(capacity),submit=new Float32Array(capacity);
 let active=false,count=0,write=0,total=0,invalid=0,excluded=0,peakDraws=0,peakTriangles=0,peakTextures=0,droppedSimMs=0,steps=0,meta={};
 function start(m={}){meta={...m};active=true;count=write=total=invalid=excluded=peakDraws=peakTriangles=peakTextures=droppedSimMs=steps=0}
 function sample(x){if(!active)return;if(x.hidden){excluded++;return}if(!finite(x.intervalMs)||x.intervalMs===0||!finite(x.updateMs)||!finite(x.submitMs)){invalid++;return}interval[write]=x.intervalMs;update[write]=x.updateMs;submit[write]=x.submitMs;write=(write+1)%capacity;count=Math.min(count+1,capacity);total++;peakDraws=Math.max(peakDraws,x.draws||0);peakTriangles=Math.max(peakTriangles,x.triangles||0);peakTextures=Math.max(peakTextures,x.textures||0);droppedSimMs+=x.droppedSimMs||0;steps+=x.steps||0}
 function values(a){return Array.from({length:count},(_,i)=>a[(write-count+i+capacity)%capacity])}
 function stats(a){if(!a.length)return null;const sorted=[...a].sort((x,y)=>x-y);return {mean:sorted.reduce((s,n)=>s+n,0)/a.length,p95:sorted[Math.ceil(a.length*.95)-1],max:sorted.at(-1)}}
 function report(extra={}){const frames=values(interval);return {...meta,...extra,schema:1,environment:'browser-unverified',active,recordedFrames:count,totalFrames:total,overwritten:total-count,excludedHiddenFrames:excluded,invalidSamples:invalid,frames:count>=60?summarizeFrames(frames):null,cpuUpdateMs:stats(values(update)),cpuRenderSubmissionMs:stats(values(submit)),peakDraws,peakTriangles,peakTextureObjects:peakTextures,droppedSimulationMs:droppedSimMs,simulationSteps:steps,limitations:['CPU update includes input, fixed simulation, camera and scene preparation','CPU submission is not GPU execution time','Texture count is not resident memory','Browser telemetry does not establish physical device or thermal evidence','Ring buffer retains latest intervals']}}
 return {start,sample,stop(){active=false},report,get active(){return active},get count(){return count}}
}
