'use strict';
// フィールドの音と効果音は Web Audio で合成する。楽曲は「朝」。
// ドアの取っ手、木枠と小さな反響。音程の上下する軋みは使わない。
function timber(open,rate){
 const wave=new Float32Array(Math.ceil(rate*.84));
 let seed=75;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296-.5);
 function tap(start,vol,scale,decay){
   let index=Math.floor(start*rate),low=0;
   for(let i=0;i<rate*decay*6&&i+index<wave.length;i++){
     const t=i/rate,u=t*Math.PI*2*scale,attack=Math.min(1,t/.0012),n=rnd();low+=.24*(n-low);
     let v=low*1.8+.34*Math.sin(137*u)+.23*Math.sin(244*u+.1)+.17*Math.sin(346*u)+.08*Math.sin(691*u);
     wave[index+i]+=vol*attack*(v*Math.exp(-t/decay)+n*1.4*Math.exp(-t/.006));
   }
 }
 if(open){tap(.002,.31,3.4,.014);tap(.058,.17,5.1,.01);tap(.121,.41,1.1,.042);tap(.158,.096,1.8,.025)}
 else{tap(.025,.5,.78,.056);tap(.037,.24,1.25,.028);tap(.106,.25,3,.017)}
 let a=0,b=0;
 for(let i=0;i<wave.length;i++){
   const t=i/rate,n=rnd();
   a+=.043*(n-a);b+=.11*(n-b);
   if(open&&t>.13&&t<.56)wave[i]+=(b-a)*.18*Math.sin((t-.13)/.43*Math.PI)**2;
   for(const [lag,amp] of [[.037,.105],[.073,.09],[.121,.046]])wave[i]+=(wave[i-Math.floor(lag*rate)]||0)*amp
 }
 return wave
}
const Sound=(()=>{
 let ctx,master,instruments,noise,enabled=true,inside=false,awake=false,started=false;
 // １階からの足音を合図に曲を終える。経過時間による自動復帰はしない。
 let ending=false,fadeTime=0;
 const mix={open:.23,close:.16,stairs:.84,bell:.59,gram:.80,keys:.32,room:.197,garden:.168};
 let wind=0,chirp=0,kanakana=0,quiet=0,record=0;
 let musicGain;const piano=new Audio();piano.preload='none';piano.src='yunagi/asa.mp3?v=summer16';
 piano.loop=true;piano.volume=0;
 try{enabled=localStorage.getItem('mado.oto')!=='off'}catch{}
 function refresh(){
   if(master&&ctx)master.gain.setTargetAtTime(enabled?.8:0,ctx.currentTime,.045);
   if(!enabled)quietWing();
   piano.muted=!enabled||ending&&fadeTime>=.8;
 }
 function unlock(){
   if(!awake){
     awake=true;
     try{
       ctx=new (window.AudioContext||window.webkitAudioContext)();
       master=ctx.createGain();master.gain.value=enabled?.8:0;master.connect(ctx.destination);
       instruments=ctx.createGain();instruments.connect(master);
       // iOS では要素の volume が効かない場合もあるため、公開時は音楽にもゲインを使う。
       if(typeof location!=='undefined'&&/^https?:$/.test(location.protocol)&&ctx.createMediaElementSource){
         try{
           const gain=ctx.createGain();gain.gain.value=0;
           const media=ctx.createMediaElementSource(piano);media.connect(gain);gain.connect(ctx.destination);
           musicGain=gain;piano.volume=1
         }catch{}
       }
       noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
       const v=noise.getChannelData(0);
       for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1;
     }catch{ctx=null}
     refresh();
   }
   if(ctx?.state==='suspended'||ctx?.state==='interrupted')ctx.resume()?.catch(()=>{});
   if(!ending&&piano.paused&&!document.hidden)piano.play()?.catch(()=>{});
 }
 function osc(f,to,d,v,delay=0,type='sine',attack=.012,bus=master){
   if(!ctx||!enabled)return;
   let s=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
   s.type=type;s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(to,t+d);
   g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(v,t+attack);
   g.gain.exponentialRampToValueAtTime(.00001,t+d);
   s.connect(g).connect(bus);s.start(t);s.stop(t+d+.02)
 }
 function air(freq,q,d,v,delay=0,attack=.017,bus=master){
   if(!ctx||!enabled)return;
   let s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime+delay;
   s.buffer=noise;s.loop=true;b.type='bandpass';b.frequency.value=freq;b.Q.value=q;
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+attack);g.gain.exponentialRampToValueAtTime(.00001,t+d);
   s.connect(b).connect(g).connect(bus);s.start(t,Math.random());s.stop(t+d+.02)
 }
 function step(ground='wood',light=1){
   let pitch=.9+Math.random()*.2;
   if(ground==='path'){air(1500*pitch,.55,.26,.09*light);air(4200,1.2,.19,.04*light,.04)}
   else {osc(144*pitch,81,.22,.082*light,0,'sine',.009);air(470*pitch,.85,.16,.073*light);air(1300,1.1,.21,.024*light,.033)}
 }
 const knocks={};
 function door(open=true){
   if(!ctx||!enabled)return;
   if(!knocks[open]){
     const samples=timber(open,ctx.sampleRate),buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate);
     const out=buffer.getChannelData(0),level=open?mix.open:mix.close;
     for(let i=0;i<samples.length;i++)out[i]=samples[i]*level;
     knocks[open]=buffer
   }
   const source=ctx.createBufferSource();source.buffer=knocks[open];source.connect(master);source.start()
 }
 function stairs(){
   for(let i=0;i<4;i++){air(285+i*11,1,.17,.09*mix.stairs,i*.145);osc(129+i*3,85,.15,.038*mix.stairs,.145*i)}
 }
 function below(silent=false){
   ending=true;fadeTime=0;quiet=record=0;
   if(ctx){
     // ピアノや蓄音機を直前に調べた場合も、予約した音までまとめて消す。
     instruments.gain.setTargetAtTime(0,ctx.currentTime,.11);
     if(musicGain)musicGain.gain.setTargetAtTime(0,ctx.currentTime,.11);
   }
   if(silent){
     // 記録から直接再開したときは「朝」の冒頭も鳴らさない。
     fadeTime=1;piano.muted=true;piano.pause();return
   }
   for(let i=0;i<3;i++){
     const d=.21+i*.33;
     air(230,1,.32,.076,d);osc(99,79,.23,.047,d)
   }
 }
 function melody(chord){
   (chord?[261.63,329.63,392]:[392]).forEach((f,i)=>{
     osc(f,f,1.95,.14*mix.keys,i*.29,'sine',.012,instruments);
     osc(f*2,f*2,1.18,.044*mix.keys,i*.29,'sine',.012,instruments);
     osc(f*3,f*3,.7,.013*mix.keys,i*.29,'sine',.012,instruments)
   })
 }
 function switchOn(on){air(1840,.55,.07,.072);if(on)air(2130,.6,.89,.039,.07,.13)}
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
 // テレビのスイッチと入退室に合わせて、砂嵐の音もフェードする。
 let hiss,television=false;
 function televisionSound(on){
   if(!ctx||!noise||television===on)return;
   if(!hiss){
     const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
     source.buffer=noise;source.loop=true;filter.type='bandpass';filter.frequency.value=2500;filter.Q.value=.7;
     hiss=ctx.createGain();hiss.gain.value=0;source.connect(filter).connect(hiss).connect(master);source.start()
   }
   hiss.gain.setTargetAtTime(on?.015:0,ctx.currentTime,on?.11:.042);television=on
 }
 // 鏡の向こうでは曲を使わず、空気と追跡音を別々に制御する。
 // 音はどれも有限長。一時停止、再挑戦、ロード時に予約分まで短く減衰させる。
 let inWing=false,hunting=false,ambience=null,pursuit=null;
 let draft=0,beat=0,foot=0,elapsed=0,danger=null,left=false;
 function stream(){
   const g=ctx.createGain();g.connect(master);return g
 }
 function quietHunt(){
   if(pursuit)fadeBus(pursuit);
   pursuit=null
 }
 function fadeBus(g){g.gain.setTargetAtTime(0,ctx.currentTime,.013)}
 function quietWing(){
   if(ambience)fadeBus(ambience);
   ambience=null;draft=0;quietHunt()
 }
 function wing(on){
   if(on&&!ending)below(true);
   if(inWing===!!on)return;
   inWing=!!on;
   hunt(false);quietWing();
   wind=0
 }
 function hunt(on,proximity){
   if(on&&!inWing)wing(true);
   if(hunting!==!!on){
     hunting=!!on;quietHunt();
     danger=null;elapsed=0;beat=.09;foot=.21;left=false
   }
   if(Number.isFinite(proximity))danger=Math.min(1,Math.max(0,proximity))
 }
 function wingTick(dt){
   if(!ctx)return;
   const bus=ambience||(ambience=stream());
   if((draft-=dt)<=0){
     const f=200+Math.random()*90;
     air(f,.6,5.4,.021,0,1.96,bus);
     air(f*3.2,2.8,4.8,.014,.35,1.46,bus);
     air(1650,.68,4.1,.004,.75,1.3,bus);
     draft=2.5+Math.random()*1.35
   }
   if(!hunting)return;
   const chase=pursuit||(pursuit=stream());
   elapsed+=dt;
   const k=danger??Math.min(.97,elapsed/6.5);
   if((beat-=dt)<=0){
     const a=.031+.024*k,b=.14-.046*k;
     for(let [delay,v,f] of [[0,a,1],[b,a*.63,1.32]]){
       osc(91*f,46,.34,v,delay,'sine',.022,chase);
       osc(179*f,104,.17,v*.36,delay,'sine',.016,chase);
       air(181,.87,.33,v*.78,delay,.032,chase)
     }
     beat+=.585-.214*k
   }
   // 追い手は明莉の靴音より低く。左右の足で重さを変え、心拍からずらす。
   if((foot-=dt)<=0){
     left=!left;
     const a=(.015+.024*k)*(left?1:.81);
     air(left?304:265,.75,.26,a*2,0,.014,chase);
     osc(left?117:105,64,.245,a,0,'sine',.009,chase);
     air(610,1.2,.22,a,.049,.011,chase);
     foot+=.275-.055*k+(left?.009:-.009)
   }
 }
 function tick(dt,paused,tv=false){
   if(!awake)return;
   televisionSound(!!tv&&!paused&&enabled);
   let target=ending?0:quiet>0?.042:paused?.08:inside?mix.room:mix.garden;
   if(!started&&inside){started=true;try{piano.currentTime=0}catch{}}
   if(ending){
     fadeTime+=dt;
     if(!musicGain)piano.volume*=Math.exp(-dt/.11);
     if(fadeTime>=.8&&!piano.muted){piano.muted=true}
     if(fadeTime>=.8&&!piano.paused)piano.pause()
   }else if(musicGain)musicGain.gain.setTargetAtTime(enabled?target:0,ctx.currentTime,.36);
   else piano.volume=Math.max(0,Math.min(1,piano.volume+(target-piano.volume)*Math.min(1,dt*1.3)));
   if(!enabled||paused){if(ambience||pursuit)quietWing();return}
   quiet-=dt;
   if(inWing){wingTick(dt);return}
   if((wind-=dt)<=0){air(580,.82,4.8,inside?.006:.021,0,1.22);air(3800,.7,5,inside?.003:.009,0,1.4);wind=1.88}
   if(!inside){
     if((chirp-=dt)<=0){bird();chirp=3+Math.random()*5}
     if((kanakana-=dt)<=0){cicada();kanakana=6.3+Math.random()*4}
   }
   record=Math.max(0,record-dt)
 }
 function key(i){
   let f=[293.66,329.63,369.99,440,493.88,587.33,659.25,739.99][i%8];
   quiet=1.6;osc(f,f,2.5,.14*mix.keys,0,'sine',.012,instruments);
   osc(f*2.003,f*2.003,1.6,.053*mix.keys,0,'sine',.012,instruments);
   osc(f*3,f*3,.7,.021*mix.keys,0,'sine',.012,instruments);
 }
 function gramophone(){
   if(record>0)return;record=5;quiet=5;
   air(2300,1,6,.026*mix.gram,0,.4,instruments);
   [392,493.88,587.3,659,587.3,493.88,440,392].forEach((n,i)=>osc(n,n*.997,1.24,.045*mix.gram,i*.43,'triangle',.09,instruments))
 }
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){quietWing();piano.pause();ctx?.suspend()?.catch(()=>{})}else if(awake)unlock()
 });
 // 個々の物音を短い反射音と合わせる。音楽を止めた後も物音だけは残す。
 function effect(id,j,shade){
   if(!ctx||!enabled)return;
   const bus=inWing?(ambience||(ambience=stream())):master;
   const hit=(time,hz,duration,volume,tail=hz,attack=.002)=>
     osc(hz,tail,duration,volume,time,'sine',attack,bus);
   const rub=(time,hz,duration,volume,attack=.009,q=.77)=>
     air(hz,q,duration,volume,time,attack,bus);
   switch(id){
     case 'drip':{
       const h=596+Math.random()*95;
       rub(0,1040,.085,.028,.003);
       hit(.006,h,.079,.038,h*1.84);
       hit(.014,h*1.47,.20,.013,h*1.76);
       hit(.122,h,.21,.008,h*1.71,.009);
       rub(.105,802,.61,.023,.012,1.4);
       break
     }
     case 'keyfall':
       // 平たい鍵が硬い床で跳ね、輪が最後に一度だけ当たる。
       for(const [t,a] of [[0,1],[.122,.66],[.196,.4],[.238,.26],[.42,.17]]){
         rub(t,2950,.076,.075*a,.001,1.04);
         hit(t,365,.124,.039*a,286);
         hit(t,1297,.43,.021*a,1286);
         hit(t+.002,2581,.347,.009*a);
         hit(t+.006,3477,.175,.007*a)
       }
       break;
     case 'bolt':
       rub(0,1658,.088,.066,.002);hit(0,675,.154,.023);
       rub(.052,728,.238,.074,.078,1.4);
       rub(.076,1843,.211,.04,.083);
       rub(.182,828,.137,.118,.002);
       hit(.183,230,.251,.061,166);
       hit(.185,914,.189,.021);hit(.207,442,.22,.03);break;
     case 'scratch':
       // 一筆の中で筆圧を変える。紙の繊維の擦れだけを残す。
       for(let i=0;i<12;i++){
         const a=.53+.47*Math.sin(Math.PI*i/11),t=i*.051;
         rub(t,1810+i*42,.149,a*(.046+.016*Math.sin(i*3)),.023,.64);
         if(i%2===1)rub(t+.013,4600,.093,.021*a,.012,1.1)
       }
       rub(0,1150,.12,.058,.003);hit(0,265,.11,.031,175);break;
     case 'lunge':case 'caught':{
       const slam=id==='caught',t=slam?.28:.052;
       if(slam){
         rub(0,287,.42,.139,.23);
         rub(.048,737,.31,.054,.118);
         for(let n=0;n<4;n++)hit(.044+n*.054,130+n*8,.16,.022,87);
       }else{
         rub(0,1750,.139,.076,.003);hit(0,481,.14,.031,417);
         rub(.061,418,.395,.109,.076)
       }
       // 扉の衝撃と、少し遅れて聞こえる枠のがたつき。
       for(let [dt,a] of [[0,1],[.074,.33],[.156,.21]]){
         rub(t+dt,586,.245,.13*a,.003);
         hit(t+dt,slam?104:131,.51,.11*a,66,.006);
         hit(t+dt+.005,207,.32,.038*a,181);
         hit(t+dt+.012,362,.23,.022*a,316);
         rub(t+dt+.015,1170,.15,.049*a,.002)
       }
       rub(t+.036,230,.71,.094,.052);
       break
     }
     case 'distant':
       for(let [t,a] of [[0,.43],[.32,.8],[.59,1],[.90,.64],[1.23,.31]]){
         rub(t,311,.34,.069*a,.012,1.21);hit(t,117,.32,.031*a,78,.012);
         rub(t+.081,448,.48,.032*a,.044,1.28)
       }
       break;
     case 'phoneBuzz':
       for(const t of [0,.55]){
         // 携帯の振動モーター。短い立ち上がり、平坦な振動、回転の落ち際。
         for(let n=1;n<=3;n++){
           const start=ctx.currentTime+t,src=ctx.createOscillator(),g=ctx.createGain(),v=[0,.041,.016,.006][n];
           src.frequency.setValueAtTime(n*89,start);
           src.frequency.linearRampToValueAtTime(n*137,start+.058);
           src.frequency.linearRampToValueAtTime(n*136,start+.31);
           src.frequency.linearRampToValueAtTime(n*81,start+.394);
           g.gain.setValueAtTime(0,start);
           g.gain.linearRampToValueAtTime(v,start+.066);
           g.gain.linearRampToValueAtTime(v*.91,start+.317);
           g.gain.linearRampToValueAtTime(0,start+.392);
           src.connect(g).connect(bus);src.start(start);src.stop(start+.397)
         }
         rub(t,407,.53,.046,.179,1.61)
       }
       break;
     case 'knock':case 'reply':{
       const far=id==='reply',p=far?176:237;
       osc(p,p*.72,.24,.067,0,'sine',.003);
       osc(p*2.1,p*2,.16,.024,.003,'triangle',.003);
       air(far?540:980,1,.11,.075,0,.003);
       osc(p,p*.92,.33,.021,far?.115:.055);break
     }
     case 'glass':
       rub(0,1280,.087,.066,.002);hit(0,264,.218,.047,231);
       hit(.001,612,.42,.027);hit(.003,971,.329,.014);
       hit(.006,1435,.218,.006);hit(.071,611,.52,.006);break;
     case 'dusk':
       air(366,.8,3.9,.073,0,.88);osc(126,70,3,.048,0,'sine',.76);break;
     case 'snap':
       air(284,.66,.69,.127,0,.006);air(1888,.62,.19,.048,0,.01);
       osc(123,52,.79,.091,0,'sine',.006);osc(825,780,1.3,.023,.02);break;
     case 'slide':
       for(let i=0;i<6;i++){air(330+i*25,2,.55,.062,.125*i,.07);osc(93,74,.45,.034,.133*i)}
       osc(118,81,.38,.06,.81);break;
     case 'china':
       for(const n of [0,1,2]){let o=n*.065;air(5100,2,.13,.056,o,.008);osc(1153+n*83,1117+n*96,1.2,.023,o);osc(295,275,.34,.026,o)}
       break;
     case 'metal':osc(670,670,.74,.031);osc(1448,1450,.98,.019,.028);air(1240,2,.18,.06);break;
     case 'move':air(490,.8,.45,.069,0,.056);osc(168,113,.24,.05,.15);break;
     case 'hurry':
       for(let i=0;i<13;i++){let level=1-Math.abs(i-6)*.135;air(349,1,.27,.087*level,i*.208);osc(133,84,.26,.053*level,.208*i)}
       break;
     case 'cut':air(881,1,.72,.079,0,.19);osc(142,52,.96,.075,0,'sine',.16);break;
     case 'film':
       for(let i=0;i<12;i++){air(901,1,.17,.046,.09*i,.009);osc(211,145,.085,.011,.09*i)}
       break;
     case 'phone':
       for(let i=0;i<2;i++){let n=i*.59;osc(124,122,.55,.048,n,'triangle',.058);osc(247,242,.51,.018,n+.01,'sine',.065);air(319,2,.53,.045,n,.116)}
       break;
     case 'note':{
       let f=[392,493.88,587.33][j],vol=shade?.023:.045;
       osc(f,f*.998,1.5,vol);osc(f*2,f*2.003,1.09,vol*.52);osc(f*3.004,f*3.16,.56,vol*.15);
       air(shade?911:2413,2,.36,.047);break
     }
   }
 }

 return {effect,unlock,tick,step,birds,bird,door,key,gramophone,stairs,below,melody,switchOn,wing,hunt,
 inside(){inside=true;started=true;quiet=1.35},
 get enabled(){return enabled},toggle(){enabled=!enabled;refresh();try{localStorage.setItem('mado.oto',enabled?'on':'off')}catch{}},
 room(v){
   wing(false);
   inside=v;if(!v)started=false;
   if(!ending)return;
   ending=false;fadeTime=0;
   if(ctx){
     instruments.disconnect();instruments=ctx.createGain();instruments.connect(master);
     if(musicGain){musicGain.gain.cancelScheduledValues(ctx.currentTime);musicGain.gain.setValueAtTime(0,ctx.currentTime)}
   }
   if(!musicGain)piano.volume=0;
   refresh();if(awake)unlock()
 },
 tickle:()=>osc(820,785,.1,.024),
 rustle:()=>air(2110,.6,.53,.055,0,.079),
 write:()=>{air(4150,1.3,.52,.073);air(3500,1.3,.33,.07,.3);osc(988,988,.87,.025,.5)},
 bell:()=>{osc(2093,2093,2.2,.049*mix.bell);osc(3163,3163,1.7,.019*mix.bell,.04)}}
})();
