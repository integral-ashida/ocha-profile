'use strict';
// フィールドの音と効果音は Web Audio で合成する。楽曲は「朝」「もーいーかい」「お行儀よく」「こっち」。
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
 let musicGain;const piano=new Audio();piano.preload='none';piano.src='yunagi/asa.mp3?v=summer19';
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
       if(enabled)setTimeout(warm,80)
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
 // 「もーいーかい」。呼ぶ側の５音はレ・ラ・ド・変イ・ソ。
 // 別の声部が応えるまでの空白も譜面に含む。１行は４分の３拍子２小節。
 // 数字は８分音符の位置。右手、左手、チェロ、遠くの声の順。
 const question='0D5 2A4 3C5 5Ab4 6G4';
 const evening=[
   [question,'0D2 0A2 1F3 3E4 6Bb2 7F3 8D4','6G3'],
   ['1A4 3F4 5E4 6D4','0G2 1Bb3 4A3 6D3 7A3 8F4','0F3 4E3 6D3'],
   ['0A4 2E4 3G4 5Eb4 6D4 10A3','0F2 1C3 3E3 6Bb2 7F3 8C4','6Bb3','2A4 6F4'],
   ['0F4 3E4 6C#4','0G2 1D3 2Bb3 6A2 7E3 8G3','0Bb2 6A2'],
   [question,'0D3 1A3 2F4 6Bb2 7D3 9C4 10F3','0F3 3E3 6D3','6G4'],
   ['0F4 1G4 3A4 5C5 6Bb4 9A4 11F4','0G2 1D3 3Bb3 6C3 7G3 8E4','0Bb2 3D3 6E3'],
   ['0E4 2A4 3D5 5C5 6G4 8F4','0F2 1C3 3A3 6E2 7C3 8Bb3','0A3 6G3','3D4 6E4'],
   ['0E4 3D4 5C#4 6A3','0A2 1E3 2Bb3 6A2 8E3','0F3 3E3 6C#3'],
   // 返事は別の部屋から。細い声が高音で先行し、ピアノが追いかける。
   ['3D5 5A4 6C5 8Ab4 9G4','0Bb2 1F3 3A3 6G2 7D3 9Bb3','0D3 6G3','0D5 2A4 3C5 6Bb4 9D4'],
   ['0A4 2Bb4 3D5 6E5 8C5 9A4','0F2 1C3 3A3 6A2 7E3 9C4','0F3 4A3 6E3','0C4 6G4'],
   ['0F5 2C5 3E5 5B4 6Bb4','0D2 1A2 2F3 3C4 6Bb2 7F3 8D4 9A3','0D3 3F3 6D3','2A4 6F4 9D4'],
   ['0A4 3G4 4A4 6F4 9E4','0Eb2 1Bb2 3D3 6A2 7E3 9C#4','0G3 6C#3','0F4 6Bb3 8A3'],
   ['0D5 1C5 3A4 5G4 6F4 8D4 9E4','0D2 1A2 2F3 3C4 5E4 6F2 7C3 9A3','0F3 3E3 6D3','0A4 3G4 6A4'],
   ['0G4 2D5 3Bb4 6A4 8E4','0G2 1Bb2 2F3 4Bb3 6A2 7E3 9C4','0Bb2 3D3 6E3','0D4 3F4 6G4'],
   ['0G4 2Bb4 3F4 5E4 6D4 9C4','0Bb2 1F3 2D4 6Eb2 7Bb2 9G3','0D3 6G3','0F4 3D4 6Bb3'],
   ['0Bb3 2D4 3C#4 6E4','0A2 1E3 2G3 6A2 7G3','0D3 3C#3 6A2'],
   // ピアノが遠ざかり、低い弦から最初の５音が戻る。
   ['0D4 2A3 3C4 5Ab3 6G3','0D2 3A2 6Bb2','0D3 6D3','6D5 8A4 9C5 11Ab4'],
   ['0A3 3F3 6E3','0G2 2D3 6A2','0Bb2 6A2','0G4 3F4 6E4'],
   ['0D5 2A4 3C5 5Ab4 6G4 9F4','0D3 1A3 2F4 6Bb2 7F3 8D4','0D3 3C3 6Bb2'],
   ['0E4 3D4 5A3 6C#4 9G4','0G2 1D3 2Bb3 6A2 7E3 9G3','0G3 6E3'],
   ['0A4 2E4 3G4 5Eb4 6D4','0F2 3C3 6Bb2 8F3','0F3 6D3','0C4 6A3'],
   ['0Bb3 2D4 3G4 6F4 9D4','0G2 1D3 3A3 6F2 7C3','0G3 6A3'],
   ['0E4 3C#4 6A3','0A2 1E3 2G3 6A2','0Bb3 3G3 6E3'],
   ['0D4','0D2 1A2 3F3','0D3']
 ];
 // 食堂「お行儀よく」。同じ５音をオルゴールに移し、空席には歯の欠けた音を残す。
 const supper=[
   [question,'0D4 2A4 4F4 6Bb3 8F4 10D4'],
   ['0F4 2G4 3A4 6D4','0G3 2D4 4Bb3 6D4 8A4 10F4'],
   ['0A4 2E4 3G4 5Eb4 6D4 9F4','0F3 2C4 4A3 6Bb3 8F4 10D4'],
   ['0E4 2F4 3D4 5C#4 6A3','0G3 2Bb3 4D4 6A3 9E4'],
   ['0D5 2A4 3C5 5Ab4 6G4 9Bb4','0D4 2A4 4F4 6Bb3 8F4 10D4'],
   ['0C5 3A4 4Bb4 6G4 8E4 9D4','0F3 3C4 6E3 8Bb3 10G3'],
   ['0Bb4 2F4 3A4 5E4 6F4 9E4','0G3 2D4 4Bb3 6F3 8C4 10A3'],
   ['0C#4 2E4 3A4 6D4','0A3 2C#4 4E4 6D4']
 ];
 // 電話のあとは、音程を外した低い弦と答えのない呼びかけ。
 const lost=[
   ['0D5 2A4 3C5','0D2 6Eb2','0A3 6Ab3'],
   ['5Ab4 6G4','0D2','0G3 6F#3'],
   ['0C#5 2A4 3C5','0D2 6C#2','0F3 6E3'],
   ['6G4','0D2','0Eb3'],
   ['0D4 2A3 3C4 5Ab3','0D2 6Bb1','0F3 6D3'],
   ['1Ab3 5Ab3 9Ab3','0A1 6A2','0Eb3 6E3']
 ];
 const pitch=name=>12*(1+Number(name.slice(-1)))+({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[name[0]])+
     (name[1]==='#'?1:name[1]==='b'?-1:0);
 // １音ずつ叩いた原音を作り、楽器ごとに使い回す。電波状況に左右されないよう
 // サンプルはすべて端末で合成。数ミリ秒ごとに描画や入力へ制御を返す。
 let bank=null,recording=null;
 function warm(){
   if(!ctx||bank)return;
   if(!recording)recording=makeBank();
   const end=performance.now()+2.5;
   do{
     const step=recording.next();
     if(step.done){bank=step.value;recording=null;return}
   }while(performance.now()<end);
   setTimeout(warm,7)
 }
 function* makeBank(){
   const hz=24000,table={};let seed=35927,work=0;
   const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296-.5);
   // 倍音のずれ、打鍵の雑音、弓の押し加減を別に指定する。弦は１音に複数張る。
   function* instrument(name,base,seconds,attack,hammer,partials,bowed=0){
     const count=Math.round(hz*seconds),f=440*2**((base-69)/12);
     const buffer=ctx.createBuffer(1,count,hz),wave=buffer.getChannelData(0);
     const raw=bowed?new Float32Array(count):wave;
     for(const [harmonic,power,life] of partials){
       const d=2*Math.PI*f*harmonic/hz,c=2*Math.cos(d),damp=Math.exp(-1/(hz*life));
       let a=power,z=-Math.sin(d),p=0;
       for(let i=0;i<count;i++){
         raw[i]+=a*p;
         const k=c*p-z;z=p;p=k;a*=damp
       }
       work+=count;
       if(work>98000){work=0;yield}
     }
     let tap=hammer,lp=0,smooth=0,phase=0;
     const decay=Math.exp(-1/(hz*.011));
     for(let i=0;i<count;i++){
       const t=i/hz;
       const start=Math.min(1,t/attack),tail=Math.min(1,(seconds-t)*6);
       lp+=.37*(random()-lp);smooth+=.11*(lp-smooth);
       let a=raw[i];
       if(bowed){
         const slow=Math.sin(9*t+.7),vib=Math.sin(31*t+slow*.25);
         // はじめは弓の重みで僅かに低く、そのあと自然なビブラートをつける。
         phase+=1+bowed*(.0023*vib*start-.0067*Math.max(0,1-t*9)+.00038*slow);
         const j=phase|0,q=phase-j;
         if(j+1<count)a=raw[j]+q*(raw[j+1]-raw[j]);
         a=a*(.93+.046*slow-.039*vib)+.041*(lp-smooth);
       }
       wave[i]=tail*(a*start*(2-start)+(lp*.42+smooth*.88)*tap*Math.min(1,t*650));
       tap*=decay;
       if(i&&i%12000===0)yield
     }
     table[name]={base,buffer}
   }
   yield* instrument('felt',69,5.3,.006,.39,[
     [1,.47,1.24],[1.0011,.21,.91],[.998,.11,.78],[2.001,.254,.68],
     [1.997,.125,.47],[3.005,.128,.40],[3.011,.048,.28],[4.021,.049,.29],
     [5.033,.053,.15],[6.057,.023,.088],[7.12,.014,.063],[8.16,.017,.079],
     [10.22,.036,.026],[12.36,.012,.034]
   ]);
   yield* instrument('low',47,5.7,.007,.40,[
     [1,.38,1.52],[1.002,.139,1.24],[2.0004,.247,1.2],[2.004,.097,.83],
     [3.0023,.168,1.14],[3.0081,.051,.70],[3.997,.083,.52],[4.006,.041,.58],
     [5.014,.062,.35],[6.031,.042,.23],[7.051,.034,.18],[8.079,.032,.15],
     [10.127,.025,.08],[11.142,.022,.059],[15.325,.018,.058],[18.56,.015,.024]
   ]);
   yield* instrument('box',80,3.05,.003,1.13,[
     [1,.548,.65],[.9984,.167,.53],[1.0046,.067,.51],[2.004,.032,.31],
     [3.02,.066,.123],[5.81,.082,.078],[6.25,.045,.058],[10.41,.041,.018],
     [.51,.069,.052],[.36,.086,.021]
   ]);
   yield* instrument('bow',50,6.6,.41,.038,[
     [1,.38,7.8],[1.005,.13,7],[2,.24,5.8],[2.007,.082,5.5],
     [3,.108,5],[3.018,.039,4.1],[4,.071,4.6],[5,.092,3.35],[6,.047,2.98],
     [7,.026,2.7],[8,.024,2.3],[9,.017,1.57],[10,.029,1.42],[11,.021,1.24],
     [12,.011,1.12],[13,.011,1.03]
   ],1);
   yield* instrument('voice',68,5.6,.36,0,[
     [1,.465,5],[.997,.14,5.9],[1.008,.085,4],[2,.12,3.5],[2.019,.053,3.3],
     [3,.028,3.5],[5,.028,2.9],[6,.06,2.1],[6.04,.021,2],[7,.029,2],[8,.009,1.7]
   ],1.47);
   yield* instrument('viola',67,1.92,.029,.24,[
     [1,.39,1.28],[.995,.174,1.01],[1.007,.144,.9],[2,.269,.7],
     [1.991,.088,.85],[2.011,.068,.92],[3,.146,.54],[3.016,.088,.73],
     [4,.077,.63],[3.986,.068,.55],[5,.045,.51],[6,.058,.47],[6.021,.04,.35],
     [7,.037,.37],[8,.026,.25],[9,.022,.17],[10,.014,.12],[13,.016,.05]
   ],1.32);
   yield* instrument('dig',47,.79,.008,.89,[
     [1,.505,.16],[1.008,.125,.24],[2,.288,.17],[1.991,.092,.12],
     [3,.165,.19],[3.017,.084,.11],[4,.104,.109],[5,.082,.089],[6,.064,.084],
     [7,.056,.072],[8,.045,.063],[10,.049,.057],[12,.035,.059],[16,.029,.043],
     [17,.02,.034],[23,.018,.036]
   ]);
   yield* instrument('skin',39,1.43,.003,1.1,[
     [1,.64,.158],[1.057,.235,.086],[1.62,.266,.16],[2.13,.18,.098],
     [2.72,.16,.061],[3.53,.116,.048],[4.24,.12,.024],[6.42,.081,.018]
   ]);
   return table
 }
 // 音符は発音直前の短い範囲だけを予約する。一時停止時は
 // その時点での曲中位置を保存し、残響を含めた音量をすぐに落とす。
 let mood='normal',ensemble=null,bar=0,pending=[],nextBar=0,pausedAt=null;
 function silenceScore(fade=.015,reset=false){
    if(ensemble){
       const now=ctx.currentTime;
       ensemble.out.gain.setTargetAtTime(0,now,fade);
       if(!reset){
         pausedAt=now;
         pending=[...ensemble.soon.filter(n=>n.at>now),...pending]
       }
       ensemble=null
    }
    if(reset){bar=0;nextBar=0;pending=[];pausedAt=null}
 }
 function score(mode='normal'){
    if(mood===mode)return;
    mood=mode;
    if(!hunting)silenceScore(mode==='hush'?.095:.055,true)
 }
 function startScore(){
    const out=stream(),now=ctx.currentTime;
    if(pausedAt!==null){
      const skipped=now-pausedAt;
      nextBar+=skipped;
      for(const e of pending)e.at+=skipped;
      pausedAt=null
    }else nextBar=now+.021;
    // 初期反射から奥の部屋へ、２段の拡散。フィードバックを使わないため
    // 会話開始・ゲームオーバー・非表示の際も古い再生音が残らない。
    const section=ctx.createGain(),alert=ctx.createGain(),parts={};
    const stereo=(from,pan,to)=>{
      if(!ctx.createStereoPanner){from.connect(to);return}
      const l=ctx.createStereoPanner();l.pan.value=pan;from.connect(l);l.connect(to)
    };
    section.connect(out);alert.gain.value=0;stereo(alert,.36,section);
    for(const [key,pan] of Object.entries({felt:.08,low:-.18,box:.23,voice:.33,bow:-.36,viola:-.1,dig:-.27,skin:0})){
       const line=parts[key]=ctx.createGain();stereo(line,pan,section)
    }
    let send=section;
    for(const [f,reflections] of [
       [2580,[[.026,.139,-.61],[.047,.153,.78],[.081,.175,-.24],[.126,.129,.27]]],
       [1650,[[.093,.365,.68],[.137,.347,-.37],[.191,.328,-.72],[.283,.27,.57],[.392,.141,0]]]
    ]){
       const wall=ctx.createBiquadFilter(),mix=ctx.createGain();
       wall.type='lowpass';wall.frequency.value=f;wall.Q.value=.31;
       mix.gain.value=hunting?.73:1;
       send.connect(wall);
       for(const [sec,v,pan] of reflections){
         const d=ctx.createDelay(.43),a=ctx.createGain();d.delayTime.value=sec;a.gain.value=v;
         wall.connect(d);d.connect(a);stereo(a,pan,mix)
       }
       mix.connect(out);send=mix
    }
    ensemble={parts,out,alert,soon:[]}
 }
 function note({at,midi,timbre,volume,length,near}){
    const start=Math.max(at,ctx.currentTime+.004);
    const bus=near?ensemble.alert:ensemble.parts[timbre];
    if(!bank){
      // 音を切ったまま鏡の先まで進み、初めて音を入れた場合の仮音色。
      const f=440*2**((midi-69)/12);
      osc(f,f,length*2+.18,volume*.77,start-ctx.currentTime,'triangle',.009,bus);
      return
    }
    const s=ctx.createBufferSource(),g=ctx.createGain(),sample=bank[timbre];
    s.buffer=sample.buffer;s.playbackRate.value=2**((midi-sample.base)/12);
    const release=hunting?(timbre==='dig'?.018:timbre==='viola'?.031:.094):
        timbre==='bow'||timbre==='voice'?.259:timbre==='box'?.135:.21;
    g.gain.setValueAtTime(volume,start);
    g.gain.setTargetAtTime(0,start+length,release);
    s.connect(g);g.connect(bus);s.start(start);s.stop(start+length+release*6)
 }
 // 「こっち」。同じ５音を３音ずつの低弦の刻みに載せる。
 // 低弦は反復、主旋律は伸ばし、距離が詰まると高い対旋律が忍び込む。
 const flight=[
   [question+' 8F4 9E4 11Eb4','D2','D3 Ab3 A3 Eb3','0F4 3Ab4 6Bb4 9A4'],
   ['0D4 2A4 3Bb4 5A4 6C#5 9D5','Bb1','D3 A3 F3 E3','0F4 3E4 6F4 9A4'],
   ['0F5 2C5 3E5 5B4 6Bb4 9A4 10G4','G1','D3 Ab3 F3 A3','0Bb4 3G4 6D4 9F4'],
   ['0E4 2F4 3G4 5Bb4 6A4 8G4 9C#5','A1','E3 Bb3 C#3 Eb3','0C#4 3E4 6Bb4 9E4'],
   [question+' 9Ab4 11A4','D2','D3 A3 Ab3 G3','0F4 3E4 6D4 9C#4'],
   ['0Bb4 3D5 5C5 6F5 8E5 9Eb5','Eb2','G3 Bb3 E3 Eb3','0D4 3F4 6G4 9Bb4'],
   ['0D5 2A4 3C5 5Ab4 6G4 8F4 9E4 11C4','G1','D3 Ab3 Bb3 G3','0F4 3G4 6Bb4 9D5'],
   ['0C#4 2E4 3G4 5A4 6Bb4 8A4 9C#5','A1','E3 C#3 F3 Bb3','0Bb3 3E4 6G4 9E4']
 ];
 const parsePart=part=>part?part.split(' ').map(n=>[parseInt(n,10),pitch(n.replace(/^\d+/,''))]):[];
 const voicePart=(part,fn)=>{
    const a=parsePart(part);
    a.forEach(([beat,key],j)=>fn(beat,key,(a[j+1]?.[0]??12)-beat,j))
 };
 function queue(at,midi,timbre,volume,length,near=false){
   pending.push({at,midi,timbre,volume,length,near})
 }
 function pursue(){
    const i=bar++%flight.length,[melody,root,pattern,answer]=flight[i];
    const t=.132,start=nextBar,low=pitch(root),cell=pattern.split(' ').map(pitch);
    const hit=(b,p,k,v,d,near=false)=>queue(start+t*b,p,k,v*1.46,d*t,near);
    voicePart(melody,(b,p,d)=>{
      hit(b,p,'viola',b%3===0?.064:.052,d-.17);
      if(b%3===0||i===0)hit(b+.045,p,'felt',.044,d+.9);
      if(b===0||b===6)hit(b+.06,p+12,'box',.019,2.55)
    });
    voicePart(answer,(b,p,d)=>hit(b+.029,p+12,'viola',.042,d-.64,true));
    for(let j=0;j<12;j++){
       if(j%3===0){
          const strong=j%6===0;
          hit(j,strong?38:44,'skin',strong?.092:.052,2.33);
          hit(j,low+(strong?0:12),'low',strong?.058:.044,2.23)
       }
       // 本当の足音と重ならないよう裏に拍を置く。
       const p=cell[Math.floor(j/3)],bass=j%3===0?low+12:j%3===1?p:low+19;
       hit(j+.017,bass,'dig',j%3===0?.058:j%3===1?.045:.041,.7);
       if(j%3===2)hit(j+.48,p+7,'dig',.044,.37,true)
    }
    pending.sort((a,b)=>a.at-b.at);nextBar+=12*t
 }
 function arrange(){
    const clock=mood==='supper',silent=mood==='empty',dark=mood==='dread';
    const book=clock||silent?supper:dark?lost:evening;
    const i=bar++%book.length,start=nextBar;
    const t=clock?.307:silent?.431:dark?.385:
        .411+[.006,.009,-.009,.024,-.015,-.007,.006,.026][i%8];
    const [tune,left,cello,reply]=book[i],gain=dark?1.09:silent?2:clock?1.65:i<4?1.19:i<8?1.21:i<16?1.35:1.16;
    const hit=(b,p,k,v,d)=>queue(start+t*b,p,k,v*gain,d*t);
    if(clock||silent){
       voicePart(tune,(b,p,d,j)=>{
          if(silent&&(j>2||i%2===1))return;
          const pos=b+.013*Math.sin(i*7+j)*2;
          hit(Math.max(0,pos),p+12,'box',(b%3===0?.062:.051)*(silent?.69:1),d+1.45);
          if(!j&&!silent)hit(b+.063,p,'felt',.037,3.9)
       });
       if(clock){
         voicePart(left,(b,p,d,j)=>{
            hit(b+.052,p,'box',j%3===0?.034:.022,1.99);
            hit(b+.023,p-12,'dig',j%3===0?.059:.037,1.18)
         });
         if(i>=4)hit(.11,pitch(['D3','F3','Bb2','A2'][i-4]),'bow',.028,8.8)
       }else{
         hit(.018,i%2?39:38,'bow',.031,7.6);
         hit(6.035,55,'dig',.039,.8)
       }
    }else{
       voicePart(tune,(b,p,d,j)=>{
         const dt=.034+.035*Math.sin(i*3.78+b*.892);
         const vel=(b===0?1:b===6?.94:b%3===0?.9:b%2===0?.82:.71);
         hit(b+Math.max(0,dt),p,p<55?'low':'felt',vel*(dark?.068:.089),Math.max(d+.43,1.82));
         if(i%4===0&&j===0&&!dark)hit(b+.061,p+12,'box',.018,2.9);
         if(dark){
            hit(b+.105,p-.38,'box',.021,2.6);
            if(!j)hit(b+.25,p,'voice',.026,3.98)
         }
       });
       voicePart(left,(b,p,d,j)=>{
          const delta=.027*Math.sin(4*i+7*j)+.049*(j%2);
          const v=!j?.057:b%6===0?.048:.035;
          hit(b+Math.max(.002,delta),p,p<56?'low':'felt',v,d+1.86)
       });
       voicePart(cello,(b,p,d)=>{
          hit(b+.09,p,'bow',dark?.045:.034,d-.27);
          if(dark)hit(b+.39,p-.28,'bow',.024,d-.51)
       });
       voicePart(reply,(b,p,d)=>hit(b+.13,p,'voice',.028,d));
    }
    pending.sort((a,b)=>a.at-b.at);nextBar+=12*t
 }
 function musicTick(){
   if(!ctx||(!hunting&&mood==='hush'))return;
   if(!bank){
     // 鏡世界の記録から直に再開された場合も、音色が揃った時点で鳴らす。
     if(!recording)warm();
     if(!hunting)return
   }
   if(!ensemble)startScore();
   const now=ctx.currentTime;
   // タブや描画の停止後に過去の音符をまとめて鳴らさない。
   if(nextBar<now-.35){pending=[];nextBar=now+.02}
   if(nextBar<now+.16){if(hunting)pursue();else arrange()}
   ensemble.soon=ensemble.soon.filter(n=>n.at>now);
   while(pending.length&&pending[0].at<now+.16){
      const n=pending.shift();
      if(n.at>=now-.075){
         note(n);if(n.at>now)ensemble.soon.push(n)
      }
   }
 }
 // 鏡の向こうの楽曲、空気、追跡音を別々に制御する。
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
   ambience=null;draft=0;quietHunt();silenceScore()
 }
 function wing(on){
   if(on&&!ending)below(true);
   if(inWing===!!on)return;
   inWing=!!on;
   hunt(false);quietWing();silenceScore(.015,true);mood='normal';
   wind=0
 }
 function hunt(on,proximity){
   if(on&&!inWing)wing(true);
   if(hunting!==!!on){
     hunting=!!on;quietHunt();silenceScore(hunting?.027:.014,true);
     danger=null;elapsed=0;beat=.09;foot=.21;left=false
   }
   if(Number.isFinite(proximity))danger=Math.min(1,Math.max(0,proximity))
 }
 function wingTick(dt){
   if(!ctx)return;
   musicTick();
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
   // 音楽の速さを崩さず、追い手が近づいたときだけ別声部が迫る。
   ensemble?.alert.gain.setTargetAtTime(k*k,ctx.currentTime,.056);
   if((beat-=dt)<=0){
     const a=.014+.020*k,b=.14-.046*k;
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
   if(!enabled||paused){if(ambience||pursuit||ensemble)quietWing();return}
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
     case 'lockClick':{
       // 古い錠。差し込んだ鍵と鍵穴の縁が触れ、奥のばねが外れ、木枠で止まる。
       const brass=(t,size,k)=>{
          rub(t,2460,.043,.065*size,.001,1.32);
          for(const [hz,v,len] of [[672,.027,.082],[1176,.026,.24],[1927,.017,.14],[3157,.012,.18],[4171,.009,.07]]){
             hit(t,hz*k,len,v*size,hz*k*.997,.001)
          }
       };
       brass(0,.64,1.014);brass(.047,.59,.992);brass(.132,.39,1.003);
       rub(.051,1260,.163,.047,.022,1.7);
       rub(.194,421,.211,.081,.056,1.1);
       rub(.214,1692,.19,.054,.046,1.24);
       for(let n=0;n<4;n++)brass(.236+n*.037,.24+n*.063,.90+n*.026);
       // 錠の舌が戻る低い音を先に置き、すぐあとに乾いた「カチッ」を重ねる。
       for(const [t,a] of [[.383,1],[.451,.49],[.533,.19]]){
          rub(t,468,.117,.143*a,.001,.91);
          hit(t,172,.203,.082*a,121,.002);
          hit(t,317,.151,.041*a,280,.002);
          hit(t+.003,534,.101,.032*a,482,.001);
          brass(t+.018,a,.94)
       }
       rub(.391,235,.40,.057,.017);hit(.449,179,.342,.011,150);
       break
     }
     case 'bloom':{
       // 水面の一滴、奥の光、まばらに光る段、最後にニ短調の響き。
       // 各粒の音程を固定し、左右の壁と天井で短く反射させる。
       const glass=ctx.createGain();glass.connect(bus);
       for(const [d,v,p] of [[.071,.28,-.66],[.128,.21,.56],[.217,.13,-.27],[.344,.068,.35]]){
         const delay=ctx.createDelay(.39),reflect=ctx.createGain();
         delay.delayTime.value=d;reflect.gain.value=v;
         glass.connect(delay);delay.connect(reflect);
         if(ctx.createStereoPanner){
           const pan=ctx.createStereoPanner();pan.pan.value=p;reflect.connect(pan);pan.connect(bus)
         }else reflect.connect(bus)
       }
       const drop=(t,f,v,len,a=.006)=>osc(f,f,len,v,t,'sine',a,glass);
       rub(.027,1490,.073,.065,.001,1.35);
       rub(.045,673,.23,.052,.006,1.65);
       drop(.03,572,.062,.136,.003);drop(.034,1810,.024,.085,.002);
       drop(.048,865,.048,.19,.009);drop(.071,1168,.027,.356,.012);
       drop(.194,1310,.013,.19);drop(.43,877,.009,.47,.011);
       // ガラスの打音と、少し遅れて残る不揃いな倍音。
       function grain(t,f,v,d){
          drop(t,f,v*1.45,d,.012);
          drop(t+.017,f*1.0032,v*.41,d*.86,.019);
          drop(t+.004,f*2.014,v*.30,d*.48);
          drop(t+.002,f*3.71,v*.15,d*.22,.003)
       }
       grain(1.24,880,.021,1.47);
       grain(1.689,1174.66,.017,.81);grain(1.98,698.46,.021,1.32);
       grain(2.296,1318.51,.012,.91);grain(2.45,880,.014,1.02);
       grain(2.87,587.33,.025,1.61);grain(3.264,1046.50,.017,.93);
       grain(3.523,880,.02,1.04);
       grain(3.882,293.665,.031,1.81);grain(3.917,440,.022,1.61);
       grain(3.942,698.46,.017,1.48);grain(4.008,1318.51,.008,1.02);
       break
     }
     case 'swing':{
       // 寝室の戸。ラッチが外れ、扉が空気を押し、壁に当たって跳ね返る。
       rub(0,1680,.071,.084,.002,1.1);hit(.003,635,.108,.044,583);
       rub(.028,670,.095,.061,.004);hit(.029,326,.141,.041,277);
       rub(.037,328,.394,.103,.132,.63);rub(.077,805,.208,.057,.061,1.52);
       for(const [t,a] of [[.189,1],[.207,.38],[.264,.27],[.357,.19],[.446,.08]]){
          rub(t,687,.148,.163*a,.002,.72);rub(t+.003,2160,.085,.085*a,.002);
          hit(t,113,.648,.132*a,99,.004);hit(t+.004,195,.427,.079*a,183,.002);
          hit(t+.002,316,.333,.046*a,308);hit(t+.009,461,.185,.021*a,452)
       }
       rub(.213,225,.71,.123,.071,.97);rub(.386,1137,.085,.048,.004);
       break
     }
     case 'chairs':
       // 三脚の椅子は一度に動く。距離と重さによる僅かなずれだけ残す。
       for(const [t,h,a] of [[0,272,1],[.013,346,.76],[.021,429,.78]]){
          rub(t,h*2.7,.15,.062*a,.019,1.1);
          hit(t,h,.13,.019*a,h*.65,.009);
          rub(t+.084,h*5,.088,.043*a,.003);
          hit(t+.092,h*.74,.26,.038*a,h*.58,.004)
       }
       rub(.167,665,.42,.036,.019,2);break;
     case 'fracture':{
       // 罅、砕ける板ガラス、細片が床を滑って落ち着くまで。
       rub(0,3540,.121,.077,.002);
       hit(.004,1770,.34,.019,1587);hit(.018,898,.23,.022,825);
       for(const [t,v] of [[.093,.7],[.143,1],[.279,.6],[.396,.33]]){
         rub(t,1326,.38,.126*v,.002,.62);
         rub(t,4520,.494,.046*v,.003,1.11);
         hit(t+.004,174,.46,.083*v,74,.014);
         hit(t+.008,293,.386,.043*v,222,.006)
       }
       for(let i=0;i<12;i++){
          const t=.112+.032*i+.005*i*i,f=1295+(i*1471)%2869,v=.015/(1+i*.134);
          rub(t,2540,.171,v*1.94,.002,1.8);
          hit(t,f,.327,v,f*.992);hit(t+.003,1.615*f,.213,v*.41)
       }
       rub(.25,410,.99,.135,.21,1.15);hit(.24,105,.98,.064,53,.13);
       break
     }
     case 'blind':
       // 布とカーテンリング。
       rub(0,516,.68,.094,.21,.66);rub(.1,1682,.52,.041,.128,.94);
       for(let i=0;i<7;i++){
         const t=.028+i*.043+i*i*.003;
         hit(t,1127+i*34,.129,.011,1098+i*16);rub(t,2860,.094,.03,.004,1.46)
       }
       hit(.434,185,.352,.034,111);rub(.451,425,.42,.063,.053);break;
     case 'cold':
       rub(0,1710,.61,.034,.087,1.7);rub(.155,316,.85,.088,.154,1.1);
       hit(0,556,1.33,.025,510,.096);hit(.035,550,1.42,.021,521,.124);
       hit(.125,134,1.79,.069,72,.126);hit(.203,169,1.18,.029,91,.139);
       break;
     case 'fall':
       for(const [t,a] of [[0,1],[.156,.58],[.25,.43],[.31,.25],[.36,.17]]){
         rub(t,2109,.093,.084*a,.001,.97);
         hit(t,316,.094,.056*a,207);hit(t,1270,.48,.028*a);
         hit(t+.004,2291,.29,.017*a);hit(t+.017,1762,.208,.009*a)
       }
       hit(.077,1272,.677,.013);hit(.201,2290,.6,.006);break;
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
     case 'keyring':{
       const scale=Number.isFinite(j)?j:1;
       for(const [t,f,k] of [[0,1856,.53],[.058,1346,.89],[.094,2281,.62],[.225,1458,1],[.272,2070,.7],[.44,1856,.25]]){
         rub(t,3830,.05,.027*k*scale,.002,1.5);
         hit(t, f,.192,.020*k*scale,f*.999);
         hit(t+.003, f*1.41,.098,.008*k*scale);
         hit(t+.086,f,.25,.0038*k*scale,f*.995);
       }
       break
     }
     case 'scratch':{
       // 往復を一筆ずつ。線の始点と、ペン先が紙を離れる位置を合わせる。
       for(let i=0;i<8;i++){
         const q=i/7,a=.48+.52*Math.sin(Math.PI*q);
         rub(i*.022,1340+(j?1-q:q)*1700,.06,a*.064,.005,.74);
         rub(.009+i*.022,3900+650*q,.043,.018*a,.004,1.38)
       }
       rub(0,1260,.071,.052,.002);hit(0,j?273:230,.083,.021,149);
       break
     }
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

 return {effect,unlock,tick,step,birds,bird,door,key,gramophone,stairs,below,melody,switchOn,wing,hunt,score,
 inside(){inside=true;started=true;quiet=1.35},
 get enabled(){return enabled},toggle(){enabled=!enabled;refresh();try{localStorage.setItem('mado.oto',enabled?'on':'off')}catch{}},
 room(v){
   wing(false);score('normal');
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
