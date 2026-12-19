'use strict';
// フィールドの音と効果音は Web Audio で合成する。楽曲は「朝」。
const Sound=(()=>{
 let ctx,master,noise,enabled=true,inside=false,awake=false,started=false;
 let wind=0,chirp=0,kanakana=0,quiet=0,record=0;
 const piano=new Audio('yunagi/asa.mp3?v=mado1');
 piano.loop=true;piano.volume=0;
 try{enabled=localStorage.getItem('mado.oto')!=='off'}catch{}
 function refresh(){
   if(master)master.gain.setTargetAtTime(enabled?.8:0,ctx.currentTime,.045);
   piano.muted=!enabled;
 }
 function unlock(){
   if(!awake){
     awake=true;
     try{
       ctx=new (window.AudioContext||window.webkitAudioContext)();
       master=ctx.createGain();master.connect(ctx.destination);
       noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
       const v=noise.getChannelData(0);
       for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1;
     }catch{ctx=null}
     refresh();
   }
   if(ctx?.state==='suspended')ctx.resume().catch(()=>{});
   if(piano.paused&&!document.hidden)piano.play().catch(()=>{});
 }
 function osc(f,to,d,v,delay=0,type='sine',attack=.012){
   if(!ctx||!enabled)return;
   let s=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
   s.type=type;s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(to,t+d);
   g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(v,t+attack);
   g.gain.exponentialRampToValueAtTime(.00001,t+d);
   s.connect(g).connect(master);s.start(t);s.stop(t+d+.02)
 }
 function air(freq,q,d,v,delay=0,attack=.017){
   if(!ctx||!enabled)return;
   let s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime+delay;
   s.buffer=noise;s.loop=true;b.type='bandpass';b.frequency.value=freq;b.Q.value=q;
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+attack);g.gain.exponentialRampToValueAtTime(.00001,t+d);
   s.connect(b).connect(g).connect(master);s.start(t,Math.random());s.stop(t+d+.02)
 }
 function step(ground='wood',light=1){
   let pitch=.9+Math.random()*.2;
   if(ground==='path'){air(1500*pitch,.55,.26,.09*light);air(4200,1.2,.19,.04*light,.04)}
   else {osc(144*pitch,81,.22,.082*light,0,'sine',.009);air(470*pitch,.85,.16,.073*light);air(1300,1.1,.21,.024*light,.033)}
 }
 function door(open=true){
   osc(315,145,.16,.09);air(850,2,.21,.12);
   if(open){air(385,3,.68,.11,.05,.13);osc(247,350,.59,.018,.06,'triangle',.09)}
   else {osc(105,60,.4,.16,.06);air(250,.8,.26,.21,.067)}
 }
 function birds(){
   for(let j=0;j<6;j++)air(730+j*93,.9,.24,.105-j*.012,j*.113,.05);
 }
 function bird(){
   let f=2400+Math.random()*650;
   osc(f,f*1.38,.21,.034,0,'sine',.046);osc(f*1.5,f*.91,.29,.027,.12,'sine',.058);
   if(Math.random()<.6)osc(f*1.24,f*.82,.25,.021,.42,'sine',.038)
 }
 function cicada(){
   let f=3500+Math.random()*220;
   for(let i=0;i<11;i++){
     let t=.155*i+.003*i*i,k=f*(1-i*.014),a=.012*Math.sin((i+1)*Math.PI/12);
     osc(k,k*.9,.23,a,t,'sine',.048);osc(k*1.018,k*.917,.235,a*.64,t,'sine',.05);air(k,30,.29,a*.6,t)
   }
 }
 function tick(dt,paused){
   if(!awake)return;
   let target=paused?.09:inside?.36:.19;
   if(!started&&inside){started=true;try{piano.currentTime=0}catch{}}
   piano.volume+= (target-piano.volume)*Math.min(1,dt*1.3);
   if(!enabled||paused)return;
   quiet-=dt;
   if((wind-=dt)<=0){air(580,.82,4.8,inside?.006:.021,0,1.22);air(3800,.7,5,inside?.003:.009,0,1.4);wind=1.88}
   if(!inside){
     if((chirp-=dt)<=0){bird();chirp=3+Math.random()*5}
     if((kanakana-=dt)<=0){cicada();kanakana=6.3+Math.random()*4}
   }
   record=Math.max(0,record-dt)
 }
 function key(i){
   let f=[293.66,329.63,369.99,440,493.88,587.33,659.25,739.99][i%8];
   quiet=1.6;osc(f,f,2.5,.14);osc(f*2.003,f*2.003,1.6,.053);osc(f*3,f*3,.7,.021);
 }
 function gramophone(){
   if(record>0)return;record=5;quiet=5;
   air(2300,1,6,.026,0,.4);
   [392,493.88,587.3,659,587.3,493.88,440,392].forEach((n,i)=>osc(n,n*.997,1.24,.045,i*.43,'triangle',.09))
 }
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){piano.pause();ctx?.suspend().catch(()=>{})}else if(awake)unlock()
 });
 return {unlock,tick,step,birds,bird,door,key,gramophone,
 get enabled(){return enabled},toggle(){enabled=!enabled;refresh();try{localStorage.setItem('mado.oto',enabled?'on':'off')}catch{}},
 room(v){inside=v;if(!v)started=false},
 tickle:()=>osc(820,785,.1,.024),
 rustle:()=>air(2110,.6,.53,.055,0,.079),
 write:()=>{air(4150,1.3,.52,.073);air(3500,1.3,.33,.07,.3);osc(988,988,.87,.025,.5)},
 ping:()=>{[0,.23,.39].forEach((t,i)=>osc(735+74*i,556,.14,.062-i*.012,t))},
 bell:()=>{osc(2093,2093,2.2,.049);osc(3163,3163,1.7,.019,.04)}}
})();
