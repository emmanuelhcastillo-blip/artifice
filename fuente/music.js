/* ---- música procedural (WebAudio) ---- */
const MUS={on:true,th:'',nextT:0,step:0,bar:0,master:null,cmb:0};
const SCALES={day:[0,2,4,6,7,9,11],night:[0,2,3,5,7,8,10],war:[0,1,3,5,7,8,10],space:[0,2,4,7,9]};
const PROG={day:[0,3,4,5],night:[0,5,3,4],war:[0,0,5,4],space:[0,2,4,1]};
const mf=n=>440*Math.pow(2,(n-69)/12);
function mNote(t,n,d,type,v,lp){const a=AC;if(!a||!MUS.master)return;const o=a.createOscillator(),g=a.createGain(),f=a.createBiquadFilter();o.type=type;o.frequency.value=mf(n);f.type='lowpass';f.frequency.value=lp||2200;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.06,d*.3));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(f).connect(g).connect(MUS.master);o.start(t);o.stop(t+d+.05)}
function mKick(t,v){const a=AC,o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(40,t+.16);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(g).connect(MUS.master);o.start(t);o.stop(t+.22)}
function mHat(t,v){const a=AC;if(!NB)return;const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=NB;f.type='highpass';f.frequency.value=7000;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.05);s.connect(f).connect(g).connect(MUS.master);s.start(t);s.stop(t+.06)}
function musTheme(){if(G.state==='menu')return'day';if(G.space>.3)return'space';let near=0;for(const e of ents)if(e.team==='enemy'&&Math.hypot(e.x-P.x,e.z-P.z)<45)near++;MUS.cmb+=((near>0?1:0)-MUS.cmb)*.02;if(MUS.cmb>.5)return'war';return(G.day!==undefined&&G.day<.3)?'night':zoneTheme()}
const ZB={ind:{b:'war',bpm:104,root:41,sc:'night'},res:{b:'day',bpm:86,root:52,sc:'space'},hist:{b:'day',bpm:76,root:50,sc:'day'},com:{b:'day',bpm:112,root:48,sc:'day'},fin:{b:'night',bpm:96,root:46,sc:'day'}};
function zoneTheme(){if(!G.open||(G.world||0)!==0)return'day';const i=Math.round(P.x/BLK),j=Math.round(P.z/BLK),bo=bioOf(i,j);if(bo!=='centro'&&bo!=='urbano')return'day';return['ind','res','hist','com','fin'][BAR.indexOf(barrio(i,j))]||'day'}
function musicTick(dt){if(!AC||!MUS.on||G.paused)return;if(!MUS.master){MUS.master=AC.createGain();MUS.master.gain.value=.22*GFX.mus;MUS.master.connect(AC.destination)}
 const th=musTheme();if(th!==MUS.th){MUS.th=th;MUS.step=0;MUS.bar=0;MUS.nextT=Math.max(MUS.nextT,AC.currentTime+.1)}
 const Z=ZB[th],bs=Z?Z.b:th,bpm=Z?Z.bpm:{day:96,night:70,war:138,space:60}[th],sd=60/bpm/2;
 while(MUS.nextT<AC.currentTime+.25){const t=MUS.nextT,s=MUS.step%16,sc=SCALES[Z?Z.sc:th],pr=PROG[bs],deg=pr[MUS.bar%4],root=(Z?Z.root:({day:48,night:45,war:40,space:43})[th])+sc[deg%sc.length];
  const nt=k=>root+12*Math.floor(k/sc.length)+sc[((k%sc.length)+sc.length)%sc.length]-sc[deg%sc.length];
  if(s===0){const pad=bs==='war'?.03:.05;for(const k of[0,2,4])mNote(t,root+12+sc[(deg+k)%sc.length]-sc[deg%sc.length]+(k>=sc.length?12:0),sd*16*1.02,bs==='space'?'sine':'triangle',pad,bs==='night'?900:1400)}
  if(bs==='war'){if(s%4===0)mKick(t,.5);if(s%2===1)mHat(t,.07);if(s%8===4)mHat(t,.12);mNote(t,root-12+(s%8===0?0:s%8===6?7:0),sd*.9,'sawtooth',.07,500+MUS.bar%4*200);if(s%2===0&&Math.random()<.5)mNote(t,nt(deg+[0,2,4,6,5,3][(s>>1)%6])+24,sd*1.4,'square',.025,2500)}
  else if(bs==='day'){if(s%4===0)mNote(t,root-12,sd*3.5,'sine',.12,300);if(s%2===0&&Math.random()<.75)mNote(t,nt(deg+[0,2,4,7,4,2,5,3][(s>>1)%8])+24,sd*2.4,'triangle',.05,3000);if(s%8===0)mHat(t,.03)}
  else if(bs==='night'){if(s===0)mNote(t,root-12,sd*14,'sine',.12,250);if(s%4===2&&Math.random()<.55)mNote(t,nt(deg+[0,4,2,6][(s>>2)%4]+7)+24,sd*5,'sine',.045,2600)}
  else{if(s===0)mNote(t,root,sd*16,'sine',.1,400);if(s%6===3&&Math.random()<.6)mNote(t,nt(deg+[0,2,4,1,3][(s>>1)%5])+36,sd*6,'sine',.04,3500)}
  MUS.nextT+=sd;MUS.step++;if(MUS.step%16===0)MUS.bar++}
 }
