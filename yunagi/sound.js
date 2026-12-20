'use strict';
// フィールドの音と効果音は Web Audio で合成する。鏡の先は音色と楽譜も同梱する。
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
 let musicGain;const piano=new Audio();piano.preload='none';piano.src='yunagi/asa.mp3?v=summer20';
 piano.loop=true;piano.volume=0;
 try{enabled=localStorage.getItem('mado.oto')!=='off'}catch{}
 function refresh(){
   if(master&&ctx)master.gain.setTargetAtTime(enabled?.8:0,ctx.currentTime,.045);
   if(!enabled){stopDefeat();quietWing()}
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
       if(enabled&&!(typeof navigator!=='undefined'&&/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)))setTimeout(warm,80)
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
   // 駒ぎわに弓を押し付けた、擦れの強い高弦。低い倍音を抑える。
   yield* instrument('wire',74,1.8,.056,1.14,[
     [1,.193,1.15],[1.02,.118,.81],[2,.237,1.1],[2.013,.106,.81],
     [3,.215,1.17],[3.027,.088,.58],[4,.181,.84],[4.018,.099,.73],
     [5,.155,.96],[6.07,.089,.78],[7.04,.083,.7],[8,.074,.55],
     [9.07,.053,.59],[10.04,.046,.44],[11,.047,.46],[13.14,.043,.38]
   ],2.16);
   // 木箱に張った弦と真鍮の板。弓を返す時に音が裏返り、元の音に戻る。
   // 追跡中に毎回ノイズを合成せず、３種類の奏法をあらかじめ録る。
   function* press(name,base,sec){
     const n=Math.round(hz*sec),buffer=ctx.createBuffer(1,n,hz),wave=buffer.getChannelData(0);
     const f=440*2**((base-69)/12),course=name==='rasp',scrape=name==='saw',iron=name==='claw';
     const overtones=iron?[[1,.28,.18],[1.036,.17,.24],[1.91,.21,.14],[2.67,.29,.08],[3.53,.12,.07],[5.44,.08,.041],[7.19,.12,.063],[8.52,.087,.034]]:
       scrape?[[1,.22,.92],[1.017,.16,.56],[1.94,.13,.44],[2,.18,1.1],[3.02,.21,.81],[4.022,.085,.6],[5.016,.077,.43],[6.09,.082,.3],[7.15,.073,.36],[8,.06,.49]]:
       [[1,.51,.78],[1.009,.21,.9],[1.997,.25,.72],[2.014,.14,.48],[3.016,.23,.37],[4.019,.144,.23],[5.1,.09,.46],[6.02,.059,.14],[7.01,.065,.28],[8.11,.06,.143],[11.27,.036,.103],[14.09,.038,.08]];
     for(const [h,p,d] of overtones){
       let phase=random()*3,amp=p,jitter=random(),step=2*Math.PI*h*f/hz;
       const decay=Math.exp(-1/(hz*d)),vib=(scrape?.043:course?.016:.008);
       for(let i=0;i<n;i++){
         const t=i/hz;jitter+=.004*(random()-jitter);
         phase+=step*(1+vib*(.6*Math.sin(t*(42+h*.46))+.32*Math.sin(17*t+h)+4*jitter));
         wave[i]+=amp*Math.sin(phase);amp*=decay;
         if((i&8191)===8191)yield
       }
     }
     let l=0,a=0,r=0;
     for(let i=0;i<n;i++){
       const t=i/hz,bite=Math.min(1,t/(scrape?.048:iron?.0019:.006));
       l+=.35*(random()-l);a+=.091*(l-a);r+=.015*(a-r);
       const crack=iron?Math.exp(-115*t):course?.41*Math.exp(-t*3)*(1+.38*Math.sin(179*t)):.6*Math.exp(-t*2.1);
       const signal=wave[i]+crack*(1.24*(l-a)+1.88*(a-r));
       const texture=iron?1:scrape?.89+.12*Math.sin(24*t)+.14*Math.sin(105*t):.86+.14*Math.sin(31*t);
       wave[i]=bite*texture*.72*Math.tanh(signal*1.41)*Math.min(1,(n-i)/475);
       if((i&8191)===8191)yield
     }
     table[name]={base,buffer}
   }
   yield* press('rasp',40,1.85);
   yield* press('saw',70,1.62);
   yield* press('claw',65,.79);
   // 効果音の短い原音も分割して作っておく。帯域雑音、音程の変わる泡、
   // ガラスの固有振動のどれも、再生時は１つのバッファで鳴る。
   function* foley(name,duration,peak,layers){
     const buffer=ctx.createBuffer(1,Math.ceil(duration*hz),hz),wave=buffer.getChannelData(0);
     for(let [time,len,vol,f1,f2,attack,air=false,bite=0] of layers){
       const first=Math.round(time*hz),n=Math.min(Math.round(len*hz),wave.length-first);
       const pi=2*Math.PI/hz;
       const high=Math.min(1,pi*f2),low=Math.min(1,pi*f1);
       const damper=Math.exp(-6.1/Math.max(1,n-attack*hz)),rise=Math.max(1,attack*hz);
       let i=0,x=0,y=0,r=0,amp=vol,phase=0;
       for(;i<n;i++){
          const t=i/hz;
          let v;
          if(air){
            x+=high*(random()-x);y+=low*(x-y);v=x-y
          }else{
            phase+=pi*(f1+(f2-f1)*i/n);
            v=Math.sin(phase)
          }
          if(bite){
             r+=.012*(random()-r);
             v*=1+bite*(Math.sin(t*83)+.63*Math.sin(t*151)+21*r)
          }
          wave[first+i]+=v*amp*Math.min(1,i/rise,(n-i)/27);
          if(i>=rise)amp*=damper;
          if(++work>10000){work=0;yield}
       }
     }
     let max=.0001;
     for(let i=0;i<wave.length;i++){
       wave[i]=Math.tanh(wave[i]);max=Math.max(Math.abs(wave[i]),max);
       if((i&8191)===8191)yield
     }
     const gain=peak/max;
     for(let i=0;i<wave.length;i++)wave[i]*=gain;
     table[name]={buffer}
   }
   // 上あごに当たる軟らかい音のあと、唇を離したときに細かな音が連なる。
   const bite=[
     [0,.091,.9,153,1850,.007,true],[.003,.098,.27,432,119,.009],
     [.026,.126,.77,635,3680,.039,true,.28],[.054,.123,.36,248,136,.011],
     [.068,.132,.91,235,1420,.033,true,.2],[.164,.129,.63,520,2800,.008,true],
     [.19,.13,.37,145,900,.008,true],[.192,.063,.16,695,1357,.002]
   ];
   for(let i=0;i<16;i++){
      const f=478+(random()+.5)*1830;
      bite.push([.034+.126*(.5+random()),.019+.023*(.5+random()),.117+.12*random(),f,f*(1.39+random()*.6),.001])
   }
   bite.push([.014,.18,.21,162,62,.016],[.038,.13,.37,436,2963,.008,true,.26],[.05,.13,.18,212,85,.021]);
   yield* foley('chew',.32,.269,bite);
   const drops=[
     [0,1.44,1.14,817,3350,.144,true,.25],[.12,1.29,.62,1340,4680,.55,true,.27],
     [.062,1.39,1.94,97,703,.33,true,.25],[.59,.89,1.37,93,730,.15,true,.21],
     [.38,.93,.103,337,70,.14,false,.23],[.73,.75,.086,148,70,.14,false,.28]
   ];
   for(let i=0;i<179;i++){
     const p=random()+.5,u=.985*p*p,high=i%4!==0;
     const f=(high?370:90)*(1+(random()+.5)*6)*(1-u*.61);
     drops.push([.035+u,.017+(random()+.5)*.091,(.078+random()*.11)*(high?1:1.5),f,f*(1.25+random()*.65),.0015])
   }
   yield* foley('melt',1.51,.299,drops);
   // 同じ窓に複数の異なる大きさの手。桟が震え、叩き終わっても硝子に響きが残る。
   const panes=[];
   for(const [t,w,k] of [[.001,1,1],[.089,.54,1.06],[.186,.88,.97],[.218,.62,1],[.29,.53,1.07],[.427,1.09,.98]]){
      panes.push([t,.167,1.25*w,290,3120,.004,true],[t,.224,.46*w,k*149,68,.005]);
      for(const [freq,a,life] of [[184,.23,.26],[310,.207,.188],[466,.096,.233],[742,.087,.113],[928,.053,.194],[1817,.046,.2],[2398,.023,.163],[2901,.015,.24]])
         panes.push([t+.003,life,a*w,freq,freq*.999,.002]);
      for(let j=0;j<4;j++)panes.push([t+.049+j*.013,.032,.45*w/(j+1),510,3190,.001,true])
   }
   yield* foley('pane',.69,.343,panes);
   yield* foley('childstep',.36,.159,[
     [0,.174,.17,173,98,.008],[0,.105,.72,165,1970,.006,true],
     [.021,.124,.93,274,3350,.003,true],[.021,.088,.19,451,237,.002],
     [.025,.16,.17,246,135,.003],[.04,.127,.6,175,880,.008,true],
     [.059,.071,.39,1200,3427,.002,true],[.062,.041,.039,883,1715,.001],
     [.122,.215,.36,285,1090,.021,true],[.121,.14,.032,178,151,.01]
   ]);
   const nail=[];
   for(const [t,k] of [[.001,.38],[.148,.5],[.24,.72],[.405,1]]){
     nail.push([t,.67,.94*k,380,2820,.096,true,.47],[t,.61,.63*k,1257,3892,.25,true,.23],
       [t+.05,.62,.099*k,892/k,744,.056,false,.45],[t+.095,.7,.073*k,1612/k,1100,.101,false,.37],
       [t+.1,.62,.09*k,460,263,.13,false,.4],[t+.17,.38,.17*k,282,129,.16,false,.29])
   }
   yield* foley('scrape',1.23,.292,nail);
   const neck=[
      [0,.186,.91,105,1762,.037,true,.27],[.088,.21,.38,263,93,.006],
      [.119,.31,1.39,184,1149,.045,true,.15],[.123,.226,.22,105,67,.008]
   ];
   for(const [t,w] of [[.007,.29],[.028,.46],[.053,.38],[.06,.65],[.089,1],[.128,.63],[.149,.49],[.206,.18]]){
     neck.push([t,.053,2*w,275,3590,.0007,true],[t+.005,.071,.28*w,664,329,.002],
       [t,.056,.19*w,1348,803,.0006],[t,.109,.27*w,273,102,.0007])
   }
   yield* foley('turnneck',.46,.309,neck);
   // 駒の近くで鳴らす弦の群れ。右と左は原音から別々に作る。
   // 強く噛んだ弓が弦を離れる瞬間にだけ上の倍音を立てる。
   function* strings(name,midi,hall){
     const span=hall?.97:.38,n=Math.round(span*hz);
     const buffer=ctx.createBuffer(1,n,hz),wave=buffer.getChannelData(0);
     const freq=440*2**((midi-69)/12),w=Math.PI*2/hz;
     for(const k of [-2,-1,0,1,2]){
       let phase=random()*3,rate=1+(.0056*k+.001*random()),roll=.73*k,jitter=0;
       const vibrato=37+random()*7,slide=hall?1.7:-1.5;
       const origin=Math.round(hz*.0028*(k+2));
       for(let i=origin;i<n;i++){
         const t=(i-origin)/hz;
         jitter+=.036*(random()-jitter);
         const shake=.011*Math.sin(vibrato*t+roll)+.008*Math.sin(19*t+5*roll);
         phase+=freq*w*rate*(1+shake+.074*jitter+slide*.073*Math.exp(-t*58));
         const glow=Math.exp(-t*16)+.11;
         const bite=Math.sin(phase*3.001+.28+roll)*.21+Math.sin(phase*5.013)*.12+Math.sin(phase*7.036)*.081;
         const bow=Math.sin(phase)+.53*Math.sin(2.001*phase+1.19)+bite*(1+glow*1.75);
         wave[i]+=bow*(.56+.17*Math.sin(31*t+roll)+.12*Math.sin(67*t+roll))*Math.min(1,t/.005);
         if((i&2047)===2047)yield
       }
     }
     let body=0,wood=0,air=0;
     for(let i=0;i<n;i++){
       const t=i/hz,raw=random();
       body+=.71*(raw-body);wood+=.1*(body-wood);air+=.15*(raw-air);
       const rasp=(body-wood)*(.24+.61*Math.exp(-54*t))+air*.05;
       const pulse=hall?.8+.17*Math.sin(88*t+1):1;
       const amp=Math.min(1,t/.003,(n-i)/720)*pulse*Math.exp(-t*(hall?1.1:10.5));
       wave[i]=.79*amp*Math.tanh(.58*wave[i]+rasp);
       if((i&4095)===4095)yield
     }
     table[name]={base:midi,buffer}
   }
   yield* strings('knife',73,true);
   yield* strings('stroke',55,false);
   // 回り続けるリール。皮とバネの音をあらかじめ重ね、一音で鳴らす。
   yield* foley('ram',.72,.89,[
     [0,.038,.65,225,72,.001],[0,.66,.59,73,42,.010],
     [.002,.51,.42,119,73,.002],[.001,.31,.33,173,79,.002],
     [.004,.37,.42,252,142,.006],[.01,.41,.20,331,151,.004],
     [0,.094,1.24,160,4200,.002,true],[.005,.46,1.7,160,930,.008,true],
     [.042,.26,.72,443,2500,.013,true]
   ]);table.ram.base=36;
   yield* foley('latch',.27,.82,[
     [0,.053,.76,1420,3380,.001,true],[.018,.085,.54,370,2380,.006,true],
     [.011,.19,.23,384,146,.003],[.024,.062,.21,3426,3238,.002],
     [.021,.21,.071,2117,2055,.004],[.056,.11,.29,490,2430,.005,true],
     [.113,.057,.20,330,2130,.001,true],[.117,.085,.12,709,540,.003]
   ]);table.latch.base=68;
   // 現像バット。板の縁をなぞる水、ぽたりと同じ液面へ落ちる最後の一滴。
   const bath=[
      [0,.093,.18,783,1713,.004,true],[.027,.45,.96,383,2870,.042,true,.29],
      [.091,.54,.91,90,790,.076,true,.34],[.009,.18,.13,290,116,.015],
      [.37,.31,.45,260,1620,.048,true],[.79,.092,.22,390,1360,.008,true],
      [.795,.126,.128,618,1653,.003],[.798,.21,.079,566,835,.003]
   ];
   for(let i=0;i<36;i++){
     const pitch=320+1260*(.5+random());
     bath.push([.02+.49*(.5+random()),.064+.034*random(),.082+.043*random(),pitch,pitch*1.93,.002])
   }
   yield* foley('bath',1.05,.229,bath);
   // 吊り箱。低く唸る木枠、滑車の周回と鎖の継ぎ目。弛んだ瞬間に二度当たる。
   const rope=[[.024,1.81,.67,73,380,.62,true,.27],[.083,1.74,.056,139,179,.49,false,.43],
     [.11,1.62,.49,274,1180,.58,true,.35],[.2,1.68,.039,683,553,.28,false,.3]];
   for(let i=0;i<17;i++){
      const t=.047+i*.095,r=.77+.24*Math.sin(i*.89),p=441+111*random();
      rope.push([t,.109,.35*r,1390,4650,.005,true],[t+.021,.156,.24*r,184,1223,.013,true],
         [t+.01,.169,.13*r,p,p*.87,.002],[t+.009,.111,.064*r,p*3.17,p*3,.002])
   }
   for(let [t,v]of [[0,.74],[1.58,1],[1.705,.58],[1.79,.23]]){
      rope.push([t,.208,v,150,865,.009,true],[t+.004,.35,v*.41,127,79,.006],
          [t,.28,v*.2,245,198,.004],[t+.026,.12,v*.37,812,3660,.003,true])
   }
   yield* foley('pulley',2.01,.286,rope);
   const pulls=[];
   for(let [t,v,p]of [[0,.89,1.04],[.056,.41,1.26],[.283,1,.97],[.334,.49,1.16],[.47,.95,1],[.509,.46,1.29],[.578,.23,.89]]){
     pulls.push([t,.18,.79*v,168,783,.009,true,.11],[t+.004,.22,.33*v,135*p,109*p,.004],
       [t+.01,.16,.31*v,239*p,197*p,.004],[t,.082,.49*v,726,3310,.003,true],
       [t+.022,.17,.12*v,438*p,467*p,.008],[t+.026,.13,.067*v,1373,1577,.003],
       [t+.037,.053,.29*v,1512,4922,.002,true])
   }
   yield* foley('closetRattle',.729,.386,pulls);
   // 走り寄る一息。音程の違う弓を左右から同時に跳ね上げる。
   const spring=[
     [0,.162,1.15,420,3400,.014,true,.25],[.003,.39,.43,144,52,.012],
     [.008,.29,.35,213,81,.008],[.034,.346,.36,101,46,.048],
     [.04,.34,.72,310,2231,.098,true,.33],[.162,.217,.81,254,887,.006,true]
   ];
   for(let f of [281,284,369,389,562,701,869]){
     for(let n=1;n<=4;n++)spring.push([.007+(.5+random())*.022,.34,.15/n,f*n,(f*2.09+random()*129)*n,.104,false,.13])
   }
   yield* foley('sanaRush',.407,.43,spring);
   // ゲームオーバー。止まるフィルムと短い暗転。低弦だけがピッチを失う。
   const stop=[
      [0,.08,1.43,1254,3228,.002,true],[0,.75,.72,130,53,.005],
      [.012,.89,.55,78,39,.01],[0,.32,1.12,188,1308,.006,true],
      [.031,.59,.34,235,81,.006],[.023,.62,.29,149,85,.015],
      [.088,.19,.32,854,1890,.006,true],[.012,1.03,.91,113,687,.075,true]
   ];
   for(let i=0;i<4;i++){
     const t=.21+.084*i+.019*i*i;
     stop.push([t,.057,.63/(1+.27*i),1778,4384,.002,true],[t,.118,.23/(1+.27*i),619,219,.004])
   }
   for(let f of [48.2,49,72,96.8,119.47,124.12,190.13,193,288.18]){
     stop.push([.031,1.59,.182,f,f*.55,.18,false,.138],[.042,1.28,.079,f*2.003,f*1.09,.157])
   }
   yield* foley('gameover',1.66,.51,stop);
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
    if(mode!=='hush')stopDefeat();
    if(mood===mode)return;
    const fast=['sprint','row'].includes(mood)||['sprint','row'].includes(mode);
    mood=mode;
    if(!hunting)silenceScore(fast?.024:mode==='hush'?.095:.055,true)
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
    for(const [key,pan] of Object.entries({felt:.08,low:-.18,box:.23,voice:.33,bow:-.36,viola:-.1,dig:-.27,skin:0,wire:.32,rasp:-.16,saw:-.48,claw:.43,stroke:.19,knife:-.44,ram:-.03,latch:.48})){
       const line=parts[key]=ctx.createGain();stereo(line,pan,section)
    }
    let send=section;
    for(const [f,reflections] of [
       [2580,[[.026,.139,-.61],[.047,.153,.78],[.081,.175,-.24],[.126,.129,.27]]],
       [1650,[[.093,.365,.68],[.137,.347,-.37],[.191,.328,-.72],[.283,.27,.57],[.392,.141,0]]]
    ]){
       const wall=ctx.createBiquadFilter(),mix=ctx.createGain();
       wall.type='lowpass';wall.frequency.value=f;wall.Q.value=.31;
       mix.gain.value=hunting||mood==='sprint'||mood==='row'?.53:1;
       send.connect(wall);
       for(const [sec,v,pan] of reflections){
         const d=ctx.createDelay(.43),a=ctx.createGain();d.delayTime.value=sec;a.gain.value=v;
         wall.connect(d);d.connect(a);stereo(a,pan,mix)
       }
       mix.connect(out);send=mix
    }
    ensemble={parts,out,alert,soon:[]}
 }
 function note({at,midi,timbre,volume,length,near,slide}){
    const start=Math.max(at,ctx.currentTime+.004);
    const bus=near?ensemble.alert:ensemble.parts[timbre];
    if(!bank){
      // 音を切ったまま鏡の先まで進み、初めて音を入れた場合の仮音色。
      const f=440*2**((midi-69)/12);
      osc(f,f,length*2+.18,volume*.77,start-ctx.currentTime,'triangle',.009,bus);
      return
    }
    const s=ctx.createBufferSource(),g=ctx.createGain(),sample=bank[timbre];
    s.buffer=sample.buffer;
    const speed=2**((midi-sample.base)/12);
    s.playbackRate.value=speed;
    if(slide){
      s.playbackRate.setValueAtTime(speed,start);
      s.playbackRate.exponentialRampToValueAtTime(speed*2**(slide/12),start+length)
    }
    const release=hunting||mood==='sprint'||mood==='row'?(timbre==='dig'||timbre==='stroke'?.012:timbre==='ram'||timbre==='skin'||timbre==='low'?.049:.017):
        timbre==='bow'||timbre==='voice'?.259:timbre==='box'?.135:.21;
    g.gain.setValueAtTime(volume,start);
    g.gain.setTargetAtTime(0,start+length,release);
    s.connect(g);g.connect(bus);s.start(start);s.stop(start+length+release*6)
 }
 // ２階「その子の声」。２＋２＋３と３＋３＋２の食い違い。
 // ３階「感光」。シャッターと低音に対し、弦が一拍早く先に入る。
 // ４階「走るふたり」。冒頭の５音を逆から重ねて、鏡の反対側から鳴らす。
 const flight=[
   [38,78,72,76,71],[39,79,73,77,72],[35,74,68,73,66],[34,72,73,77,68],
   [39,82,75,80,74],[38,80,79,74,73],[32,77,70,76,69],[33,73,74,79,82]
 ];
 const fugue=[
   [35,71,72,77,75],[36,72,79,75,71],[39,75,74,72,69],[33,74,75,69,70],
   [34,70,71,77,78],[32,68,69,74,76],[36,72,73,79,74],[35,78,75,71,69]
 ];
 const double=[
   [38,74,69,72,68],[39,67,74,69,72],[34,68,67,79,74],[33,77,71,70,76],
   [38,86,81,84,80],[37,79,74,69,72],[35,68,67,80,74],[33,73,81,85,79]
 ];
 const parsePart=part=>part?part.split(' ').map(n=>[parseInt(n,10),pitch(n.replace(/^\d+/,''))]):[];
 const voicePart=(part,fn)=>{
    const a=parsePart(part);
    a.forEach(([beat,key],j)=>fn(beat,key,(a[j+1]?.[0]??12)-beat,j))
 };
 function queue(at,midi,timbre,volume,length,near=false,slide=0){
   pending.push({at,midi,timbre,volume,length,near,slide})
 }
 function chaseMusic(track,level){
   const index=bar++,start=nextBar,a=track===flight,b=track===fugue;
   const [bass,...notes]=track[index%track.length];
   const bpm=a?181:b?193:174,unit=15/(bpm+Math.min(23,index*5));
   const hit=(at,p,timbre,v,d,bend=0,near=false)=>
     queue(start+unit*at,p,timbre,v*level,d*unit,near,bend);
   // 鋭い強奏。追跡開始後の一歩目ですでに拍を取れるよう、前奏を置かない。
   if(index%8===0){
     hit(0,71,'knife',.115,4.1,9.5);hit(.16,75.13,'wire',.079,5.1,6.36);
     hit(.07,55,'saw',.092,4.2,11);hit(.45,67,'claw',.086,.77,-1);
   }
   const drum=a?[0,4,7,10,13]:b?[0,3,6,8,12,15]:[0,4,8,11,14];
   const groups=a?[0,2,4,7,10,13]:b?[0,3,6,9,12,14]:[0,3,5,8,11,13];
   // 緊張がほどける直前に４分の１拍詰める。
   const end=a&&index%2===1?15:b&&index%4===3?14:16;
   const close=a&&landing;
   for(let j=0;j<16;j++){
     if(j>=end)break;
     const punch=drum.includes(j),strong=groups.includes(j);
     if(punch){
       const big=j===0||j===7||j===8;
       hit(j,35+(big?0:5),'ram',big?.209:.157,big?2.86:1.8,-2.1);
       hit(j+.042,bass+(big?0:6),'rasp',big?.132:.087,1.94,-1.18);
       if(big)hit(j+.095,Math.max(23,bass-11),'low',.078,3.02);
     }
     const delta=(b?[0,7,1,6,7,1,0,6,1,0,7,6,0,8,7,0]:[0,1,6,1,0,7,1,0,1,8,6,0,1,0,7,1])[j];
     const key=bass+delta+(a?12:b&&j%2?19:12);
     const vel=(strong?1:.56)*(j%2?.87:1);
     hit(j+.012,key,'stroke',.142*vel,strong?.92:.72,j%2?.24:-.52);
     if(j%2===0||b)hit(j+.051,key-12,'dig',.111*vel,.87,-.58);
     if((j%4===2||b&&j%2===1||!b&&j===15)&&!close){
       hit(j+.098,64+(j%3)*3,'latch',.068*(j%4===2?1:.61),.92,-1.35);
     }
     if(!strong)continue;
     const n=groups.indexOf(j),m=notes[[0,1,2,0,1,3][n]],short=n===1||n===3||n===4;
     const hold=short?1.06:1.72;
     // 短い弓の破裂と、不協和音を引きずる線。転調は音域を跳んで毎小節。
     hit(j+.033,m-12,'stroke',.157,hold,short?.28:-.66);
     if(!close){
       hit(j+.052,m,'knife',short?.096:.142,hold,short?-.42:1.29);
       hit(j+.09,m+(a?.91:b?-1.14:.74),'viola',.116,hold+.15,-.72);
     }
     if(a&&j%2===0)hit(j+.295,m-6,'saw',.096,1.69,-2.3,true);
     if(b&&short)hit(j+.68,m-11.2,'wire',.057,1.51,-1);
   }
   if(!close){
     if(a||b){
       const u=notes[0]-6;
       hit(6.76,u,'wire',.078,5.84,7.1);hit(7.24,u+.97,'saw',.083,6.59,7.5);
       if(index%2)hit(12.1,u+6,'knife',.053,2.47,-6.8);
     }else{
       [67,68,72,69,74].forEach((n,i)=>hit([.5,3.5,6.5,10.5,13.5][i],n+bass-38,'wire',.059,2.58,-.87));
       hit(4.29,notes[0]-14,'saw',.08,7.48,-7.7)
     }
   }
   pending.sort((a,b)=>a.at-b.at);nextBar+=unit*end
 }
 function pursue(){chaseMusic(flight,landing?.93:1.18)}
 function sprint(){chaseMusic(mood==='row'?double:fugue,1.184)}
 // 電話を切ると、フィルムの巻き音だけが先に走りだす。
 function negativeRoom(){
   const start=nextBar,n=bar++,i=n%8,r=[38,37,33,32,35,31,32,37][i],unit=.116;
   const hit=(b,p,k,g,d,s=0)=>queue(start+b*unit,p,k,g,unit*d,false,s);
   hit(0,r,'bow',.104,15,-.52);hit(.043,r+13.17,'saw',.055,11,.92);
   for(let j of [0,3,6,8,11,14]){
     hit(j,r+(j%2?1:0),'dig',j%2?.062:.089,1.52,-.93);
     if(j%2===0)hit(j+.16,r+7,'rasp',.032,1.04,1.34);
     hit(j+.58,j%2?64:58,'latch',.062,1.36,-1)
   }
   hit(0,34,'ram',.086,3,-1.13);hit(1.68,40,'skin',.087,1.44,-2.1);
   if(i%2===0){
      hit(4.54,r+24,'felt',.059,5.27);hit(7.04,r+25,'viola',.056,3.02,-.92);
   }else{
      hit(8,r+34,'saw',.049,5.13,4.81);hit(9.94,r+35,'wire',.038,4.82,4.18)
   }
   pending.sort((a,b)=>a.at-b.at);nextBar+=16*unit
 }
 // ３階「銀の箱」。ひとりで鳴らすピアノ。奥の部屋から機械の拍が１拍遅れて届く。
 const archive=[
    ['0A4 1C5 2B4 5E4 9F4','0A2 3E3 6C4 9B3','0A3 6G#3','7E5 8G5 9F#5'],
    ['0E4 3B4 5C5 6G4','0F2 4C3 6A3','0F3 9E3','11B4'],
    ['0E5 2B4 3D5 5Bb4 6A4','0D2 3A2 5E3 9F3','0F3 5E3','8C5 9B4'],
    ['3G#4 6D4 8E4','0E2 1B2 6F3 9B2','0D3 3C3 6B2'],
    ['0A4 2C5 3B4 5E4 6F4 9A4','0A2 3E3 6B3 10E3','0C3 6E3','9F5'],
    ['1E4 3C5 5D5 6G4 11A4','0G2 3D3 6B3 9G3','0B3 6F3','8G5'],
    ['0F5 2E5 3C5 6B4 8D5 9C5','0F2 3C3 6D2 9A2','0A3 6F3','6E4 7G4 8F#4'],
    ['0F4 3G#4 6A4','0E2 2B2 3F3 6A2','0B3 6C4','11B4'],
    ['0A3 1C4 2B3 5E3','0A2 6G2','0C4 6B3','0E5 1G5 2F#5 5B4 9C5'],
    ['3A3 6E4 9B3','0F2 3C3 6E2','0A3 6G#3','0B4 3C5 6E5'],
    ['0D4 2A3 3C4 5Ab3 6G3','0D2 3A2 6F2 9C3','0F3 6A3','4E5 6D5 9A4'],
    ['0B3 2C4 3G#3 9B3','0E2 4G#2 7B2','0F3 6E3','1B4 2C5 3F5'],
    ['0C5 1E5 2D5 6A4 11B4','0C2 3G2 6D3 8E3','0G3 6F3','7E4 9C4'],
    ['0G4 2B4 3A4 6F4','0B1 3F2 6A2 9D3','0B3 3A3 6F3','9C5 10E5 11D5'],
    ['0E4 3F4 6B4 7C5 8B4','0Bb1 2F2 3D3 6E2','0A3 6G#3','3C5 6D5'],
    ['0G#4 3A4','0A2 2E3 6Bb2','0F3 6E3']
 ];
 // ４階「茜の縁」。持続する変イ音、外の鳥の音程を写した二重唱。
 const dusk=[
    ['0C5 4Bb4 5Ab4 9G4','0Ab2 3Eb3 6C4','0C3 6Eb3','3G4 8Eb4'],
    ['0F4 5G4 6Ab4 8C5 9D5','0Db2 4Ab2 7F3','0F3 6G3','0Eb4 6F4'],
    ['0Eb5 3Bb4 4Db5 6A4 8Ab4','0C2 3G2 6F2 9C3','0Eb3 6F3','2Bb4 6C5 10Ab4'],
    ['0G4 3F4 9Bb3','0Bb1 3F2 6Eb2','0Db3 3C3 6Bb2','5G4 6F4'],
    ['0C5 5Bb4 6Ab4 8G4 9Eb4','0Ab2 1Eb3 2G3 6C4','0C3 6Eb3','4C4 6Bb3'],
    ['0F4 2Ab4 3Eb5 6Db5 8C5 9Ab4','0F2 2C3 3Eb3 6Db2','0Ab3 6F3','0Ab4 6Bb4'],
    ['0G4 3F4 6Eb4 9D4','0C2 3G2 6B1 9F#2','0Eb3 6D3','0Eb5 6D5'],
    ['0Db4 3Bb3 6C4','0Bb1 3F2 6Ab2','0Db3 6C3','0Db5 3Bb4 6Ab4'],
    ['6A3 9D4','0D2 6Ab2','0Ab3 6A3','0D5 2A4 3C5 5Ab4 6G4'],
    ['3Bb3 6Ab3','0Eb2 9G2','0G3 6F3','0Eb4 3F4 6Ab4 9Bb4'],
    ['0C4 3Db4 6Eb4 9G4','0Db2 3Ab2 6Eb2 9Bb2','0F3 6G3','0C5 3Ab4 6Bb4 9G4'],
    ['0Ab4','0Ab2 2Eb3 6G2','0C3 6Db3','0C5 6Bb4']
 ];
 // 帰り道「ぬるいソーダ」。最初の５音を長調にひらき、跳ねる伴奏に載せる。
 const home=[
    ['0D5 2A4 3C#5 5B4 6A4 9F#4','0D3 2A3 3F#4 5A3 6C#3 8A3 9E4','0F#3 6E3'],
    ['0B4 1A4 2F#4 3D4 6G4 8A4 9B4','0B2 2F#3 3D4 5F#3 6G2 8D3 9B3 11D3','0D3 6B2','5A4 9D5'],
    ['0D5 2B4 3A4 5F#4 6E4 8G4 9F#4','0G2 2D3 3B3 5D3 6F#2 8D3 9A3','0B2 6A2','2F#5'],
    ['0G4 2B4 3A4 5F#4 6E4','0E2 2B2 3G3 6A2 8E3 9C#4','0G3 6E3','8A4 9B4 11C#5'],
    ['0D5 2A4 3C#5 5B4 6A4 8B4 9D5','0D3 2A3 3F#4 6F#2 8C#3 9A3 11C#3','0F#3 6C#3'],
    ['0E5 1F#5 2E5 3D5 6B4 8D5 9A4','0B2 2F#3 3D4 6E2 8B2 9G3','0D3 6G3','0B4 3F#4 6G4'],
    ['0G4 1F#4 2E4 3D4 6E4 8F#4 9A4','0G2 2D3 3B3 6A2 8E3 9C#4 11E3','0B2 6C#3','6D5 9C#5'],
    ['0F#4 3E4 6D4','0D3 2A3 3D4 6D3','0A2 6D3','0A4 3G4 6F#4']
 ];
 // 最後の夏。「もーいーかい」の返事。四小節ごとに音を受け渡す。
 const last=[
    ['0D5 2A4 3C5 5G4 6F4 10E4','0D2 1A2 3F3 6C3 8G3','0F3 6E3'],
    ['0D4 2E4 3F4 6A4 9G4','0Bb2 2F3 3C4 6A2 9E3','0D3 6C3','6E4 9C4'],
    ['0C5 3Bb4 4A4 6G4 9E4','0G2 2D3 3Bb3 6C3 8G3 9Bb3','0Bb2 6G3','0E4 6C4'],
    ['0F4 3G4 5A4 6C5','0F2 2C3 3A3 6F2 8C3 10G3','0A3 6G3','3C4 6E4 10F4'],
    ['0D5 2A4 3C5 5G4 6F4 9D4 11E4','0Bb2 1F3 2A3 3C4 6A2 9F3','0D3 6C3','0A4 3F4 6C4'],
    ['0F4 3G4 5A4 6D5 8E5 9F5','0G2 1D3 3Bb3 6F2 8C3 9A3','0Bb2 6A2','2A4 6Bb4 9C5'],
    ['0E5 3C5 4Bb4 6A4 8G4 9F4','0E2 2Bb2 3G3 6A2 8E3 9C#4','0G3 6E3','3G4 6E4 9D4'],
    ['0E4 3C#4 6D4','0D2 2A2 4D3 6D2','0F3 6D3','1A4 3G4 6F4'],
    ['3D4 5A3 6C4 8G3 9F3','0Bb2 2F3 6F2 8C3','0D3 6A2','0D5 2A4 3C5 5G4 6F4'],
    ['0G3 3A3 6Bb3 9C4','0G2 3D3 6C3 9G3','0Bb2 6G2','0E4 3F4 6G4 9C5'],
    ['0D4 3C4 6Bb3 9A3','0F2 2C3 6E2 8Bb2','0A2 6G2','0A4 3F4 6G4 9E4'],
    ['0G3 3E3 6A3','0A2 3E3 6A2','0G3 6C#3','0D4 3C#4 6E4 9A4'],
    ['0D5 2A4 3C#5 5B4 6A4 9F#4','0D2 1A2 3F#3 6C#3 8A3 9E4','0F#3 6E3','0A4 6F#4'],
    ['0B4 3D5 6E5 8C#5 9A4','0B2 2F#3 3D4 6A2 8E3 9C#4','0D3 6C#3','3F#4 6G4 9E4'],
    ['0B4 3A4 4G4 6F#4 8E4 9C#4','0G2 2D3 3B3 6A2 9E3','0G3 6E3','0D5 3B4 6A4 9G4'],
    ['0D4 6A4','0D2 1A2 2D3 3F#3 6D2','0D3','0F#4 6E4']
 ];
 // 外から聞こえる、半音ずれたオルゴール。
 const wrong=[
    [question,'0D2 6Eb2','0A3 6Ab3','4C5 9B4'],
    ['0F4 3E4 6D4','0D2','0F3 6E3','0Ab4 6G4'],
    ['0D5 2A4 3C5','0C#2 6D2','0G3 6F#3','3A4'],
    ['6Ab4 9G4','0Bb1 6A1','0F3 6Eb3','6C5 9B4'],
    ['0D4 2A3 3C4 5Ab3 6G3','0D2 6Eb2','0D3 6C#3','0A4 5Ab4'],
    ['0F3 3E3 6D3','0D2','0F3 6E3'],
    ['0D5 2A4 3C5','0D2 6Ab1','0A3 8Ab3','9G4'],
    ['','0D2','0D3']
 ];
 const albums={
   archive:{lines:archive,unit:.338,level:1.23},
   dusk:{lines:dusk,unit:.428,level:1.29},
   home:{lines:home,unit:.286,level:1.01},
   last:{lines:last,unit:.365,level:1.13},
   wrong:{lines:wrong,unit:.450,level:1.30}
 };
 function photograph(song){
    const i=bar++%song.lines.length,[melody,piano,bass,echo]=song.lines[i];
    const light=mood==='home',still=mood==='archive',distorted=mood==='wrong';
    const sunset=mood==='dusk',credits=mood==='last';
    const start=nextBar,t=song.unit*[1.008,.99,.975,1.034,1,.98,.968,1.056][i%8];
    const hit=(b,p,k,v,d)=>queue(start+b*t,p,k,v*song.level,d*t);
    voicePart(melody,(b,p,d,j)=>{
      const tilt=(b===0?1:b%3===0?.91:.77)*(.94+.06*Math.cos(i*3.7+b));
      const dt=.034*(1+Math.sin(i*.9+b*5));
      if(distorted){
         hit(b+dt,p-.26,'box',tilt*.068,2.5);
         hit(b+.068,p,'felt',tilt*.056,d+.61)
      }else if(still){
         hit(b+dt,p,'felt',tilt*.090,d+.42);
         hit(b+.011,p,'dig',.028,.925);
         if(!j)hit(b+.34,p+12,'box',.012,1.84)
      }else{
         hit(b+dt,p,'felt',tilt*(sunset?.078:.085),d+.62);
         if(sunset&&b===0)hit(b+.04,p,'voice',.032,4.15);
         if(light&&(j===0||b===6))hit(b+.019,p+12,'box',.018,3);
         if(credits&&i>=12&&i<=14)hit(b+.035,p,'voice',tilt*.031,d+.17)
      }
    });
    voicePart(piano,(b,p,d,j)=>{
       const dx=.013+.014*(j%3)+.009*Math.sin(j*1.4);
       hit(b+dx,p,p<56?'low':'felt',j===0?.062:b%6===0?.053:.042,d+1.45);
       if(light)hit(b+.037,p,'dig',.035,.98)
    });
    voicePart(bass,(b,p,d,j)=>{
       hit(b+.033,p,'bow',light?.029:sunset?.045:.038,d-.1);
       if(distorted)hit(b+.49,p+.32,'bow',.031,d-.3)
    });
    voicePart(echo,(b,p,d,j)=>{
       if(still)hit(b+.081,p,'box',.033,2.2);
       else if(distorted)hit(b+.063,p-.31,'voice',.027,d+.16);
       else hit(b+.156,p,'voice',sunset?.048:light?.025:i>=8&&i<12?.058:.035,d+.31)
    });
    if(still){
       for(const b of [2,5,8,11]){
          hit(b+.04,60+b%2,'skin',.029,.6);
          hit(b+.08,67-b%2,'dig',.012,.42)
       }
    }
    pending.sort((a,b)=>a.at-b.at);nextBar+=12*t
 }
 function arrange(){
    if(mood==='sprint'||mood==='row')return sprint();
    if(mood==='dread')return negativeRoom();
    if(albums[mood])return photograph(albums[mood]);
    const clock=mood==='supper',silent=mood==='empty';
    const book=clock||silent?supper:evening;
    const i=bar++%book.length,start=nextBar;
    const t=clock?.307:silent?.431:
        .411+[.006,.009,-.009,.024,-.015,-.007,.006,.026][i%8];
    const [tune,left,cello,reply]=book[i],gain=silent?2:clock?1.65:i<4?1.19:i<8?1.21:i<16?1.35:1.16;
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
         hit(b+Math.max(0,dt),p,p<55?'low':'felt',vel*.089,Math.max(d+.43,1.82));
         if(i%4===0&&j===0)hit(b+.061,p+12,'box',.018,2.9);
       });
       voicePart(left,(b,p,d,j)=>{
          const delta=.027*Math.sin(4*i+7*j)+.049*(j%2);
          const v=!j?.057:b%6===0?.048:.035;
          hit(b+Math.max(.002,delta),p,p<56?'low':'felt',v,d+1.86)
       });
       voicePart(cello,(b,p,d)=>{
          hit(b+.09,p,'bow',.034,d-.27);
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
     if(!hunting&&mood!=='sprint'&&mood!=='row')return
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
 let draft=0,beat=0,elapsed=0,danger=null,landing=false;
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
   stopDefeat();
   if(on&&!ending)below(true);
   if(inWing===!!on)return;
   inWing=!!on;
   hunt(false);quietWing();silenceScore(.015,true);mood='normal';
   wind=0
 }
 function hunt(on,proximity){
   if(on)stopDefeat();
   if(on&&!inWing)wing(true);
   if(hunting!==!!on){
     hunting=!!on;quietHunt();silenceScore(hunting?.027:.014,true);
     danger=null;elapsed=0;beat=.09;landing=false
   }
   if(Number.isFinite(proximity))danger=Math.min(1,Math.max(0,proximity))
 }
 function wingTick(dt){
   if(!ctx)return;
   musicTick();
   const bus=ambience||(ambience=stream());
   if(!hunting&&mood==='home'){
     if((chirp-=dt)<=0){bird();chirp=5.8+Math.random()*6.7}
     if((kanakana-=dt)<=0){cicada();kanakana=9.8+Math.random()*6.1}
   }
   if((draft-=dt)<=0){
     const f=200+Math.random()*90;
     air(f,.6,5.4,.021,0,1.96,bus);
     air(f*3.2,2.8,4.8,.014,.35,1.46,bus);
     air(1650,.68,4.1,.004,.75,1.3,bus);
     draft=2.5+Math.random()*1.35
   }
   if(!hunting)return;
   const chase=pursuit||(pursuit=stream());
   const k=danger??Math.min(.97,elapsed/6.5);
   if(!elapsed){
     // 静止から走り出す切れ目を、押し寄せて途切れる風と一打で知らせる。
     air(310,.74,.92,.097,0,.072,chase);
     air(2840,1.23,.68,.047,.026,.174,chase);
     air(1180,.88,.71,.043,.095,.095,chase);
     osc(112,42,.87,.064,0,'sine',.019,chase);
     osc(211,104,.66,.038,.035,'sine',.018,chase);
     osc(342,171,.34,.029,.05,'sine',.009,chase)
   }
   const prev=elapsed;elapsed+=dt;
   ensemble?.alert.gain.setTargetAtTime(.1+.9*k*k,ctx.currentTime,.056);
   if(!landing){
     // 怪異の足元から、右肩へ。追いつく直前にもう一息。
     if(prev<.49&&elapsed>=.49)whisper(chase,1,2.62);
     if(prev<2.81&&elapsed>=2.81)whisper(chase,1,1.74+1.5*k);
     if(prev<4.56&&elapsed>=4.56)whisper(chase,-1,1.5+k*.87)
   }
   if((beat-=dt)<=0){
     const a=.043+.031*k,b=.15-.058*k;
     for(let [delay,v,f] of [[0,a,1],[b,a*.63,1.28]]){
       osc(95*f,47,.334,v,delay,'sine',.023,chase);
       osc(179*f,104,.166,v*.58,delay,'sine',.014,chase);
       osc(285*f,116,.117,v*.28,delay+.009,'triangle',.014,chase);
       air(190,.87,.26,v*.88,delay,.026,chase)
     }
     beat+=.534-.219*k
   }
   // 踊り場で追跡者が一度立ち止まったら
   // 廊下の音楽を遠のかせ、鍵束や足音の位置が聞き取れるようにする。
   if(landing&&ensemble&&!ensemble.hall){
     ensemble.hall=true;
     ensemble.out.gain.setTargetAtTime(.72,ctx.currentTime,.135)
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
 // 隣の部屋の物音と、肩越しに聞こえる息は、距離と反射を別にする。
 function side(bus,pan,end=pan,time=.38){
   if(!ctx.createStereoPanner)return bus;
   const p=ctx.createStereoPanner(),t=ctx.currentTime;
   p.pan.setValueAtTime(pan,t);p.pan.linearRampToValueAtTime(end,t+time);p.connect(bus);return p
 }
 // 語尾だけを耳元で聞かせる。声帯音と、口の開閉で動く三つの共鳴。
 function whisper(bus,direction=1,amp=1){
    const out=side(bus,.86*direction,.29*direction,.91);
    const mirror=side(bus,-.63*direction);
    const start=ctx.currentTime+.008;
    const breath=ctx.createBufferSource(),level=ctx.createGain();
    breath.buffer=noise;breath.loop=true;breath.connect(level);
    for(const [t,v] of [[0,0],[.037,.47],[.079,.18],[.145,.66],[.18,.13],[.241,.95],[.354,.84],[.379,.19],[.463,.57],[.682,.20],[.812,.45],[1.03,.12],[1.19,0]])
      level.gain.linearRampToValueAtTime(v*amp,start+t);
    for(const [lo,hi,tail,q,gain] of [[331,701,357,3.1,.29],[2260,1050,2070,4.4,.185],[3190,2820,3540,5.3,.088],[4720,2320,3280,1.9,.031]]){
      const f=ctx.createBiquadFilter(),volume=ctx.createGain();
      f.type='bandpass';f.Q.value=q;volume.gain.value=gain;
      f.frequency.setValueAtTime(lo,start);
      f.frequency.exponentialRampToValueAtTime(hi,start+.335);
      f.frequency.exponentialRampToValueAtTime(tail,start+.91);
      level.connect(f).connect(volume).connect(out)
    }
    breath.start(start,Math.random());breath.stop(start+1.21);
    osc(298,147,.66,.014*amp,.258,'triangle',.13,out);
    osc(331,139,.79,.009*amp,.31,'sine',.167,out);
    air(950,1.37,.83,.039*amp,.28,.18,mirror);
    air(2720,1.7,.55,.024*amp,.17,.117,mirror)
 }
 // 冒頭の打撃と、声に近い不協和な弦の持続をわずかにずらす。
 function snag(bus,delay,volume,up=true){
   const t=ctx.currentTime+delay+.004;
   const left=side(bus,-.64,-.24,.41),right=side(bus,.66,.1,.65);
   for(const [k,m,g,r,out] of [['saw',71,.108,7.13,left],['wire',72.21,.098,5.45,right],['viola',61.34,.086,3.1,right],['saw',59.48,.081,-1.28,left]]){
     if(!bank){
       const f=440*2**((m-69)/12);osc(f,f*.86,.39,g*volume*.48,delay,'triangle',.049,out);continue
     }
     const sample=bank[k],source=ctx.createBufferSource(),a=ctx.createGain();
     source.buffer=sample.buffer;
     const speed=2**((m-sample.base)/12);
     source.playbackRate.setValueAtTime(speed,t);
     source.playbackRate.exponentialRampToValueAtTime(speed*2**((up?1:-1)*r/12),t+.49);
     a.gain.setValueAtTime(volume*g,t);
     a.gain.setTargetAtTime(0,t+.225,.095);
     source.connect(a).connect(out);source.start(t);source.stop(t+.95)
   }
 }
 let defeatBus=null;
 function stopDefeat(){if(defeatBus){fadeBus(defeatBus);defeatBus=null}}
 function effect(id,j,shade){
   if(id==='lockClick'&&hunting)landing=true;
   if(!ctx||!enabled)return;
   const bus=inWing?(ambience||(ambience=stream())):master;
   const hit=(time,hz,duration,volume,tail=hz,attack=.002)=>
     osc(hz,tail,duration,volume,time,'sine',attack,bus);
   const rub=(time,hz,duration,volume,attack=.009,q=.77)=>
     air(hz,q,duration,volume,time,attack,bus);
   switch(id){
     case 'bath':case 'pulley':case 'closetRattle':case 'sanaRush':case 'gameover':{
       let output=bus;
       if(id==='gameover'){
         // 敗北メニューが即時に開いても鳴らし、再開時には止める。
         stopDefeat();output=defeatBus=stream()
       }
       if(!bank?.[id]){
          air(id==='bath'?1860:873,.73,.34,.134,0,.012,output);
          osc(id==='bath'?503:154,id==='bath'?814:58,.48,.098,0,'sine',.007,output);
          break
       }
       const src=ctx.createBufferSource(),gain=ctx.createGain();
       src.buffer=bank[id].buffer;gain.gain.value=Number.isFinite(j)?Math.max(0,Math.min(1.2,j)):1;
       src.connect(gain);gain.connect(output);src.start(ctx.currentTime);break
     }
     case 'chew':case 'melt':case 'pane':case 'childstep':case 'scrape':case 'turnneck':{
       const amount=Number.isFinite(j)?Math.min(1.2,Math.max(0,j)):1;
       const pan=Number.isFinite(shade)?Math.max(-1,Math.min(1,shade)):null;
       const bend=id==='scrape',turn=id==='turnneck',pace=id==='childstep',knock=id==='pane';
       const left=pan??(bend?-.71:turn?.49:pace?-.27:knock?.42:0);
       const right=pan??(bend?.53:turn?.23:pace?-.1:knock?-.35:0);
       const out=side(bus,left,right,bend?.83:.52);
       if(!bank?.[id]){
         // 音を初めて有効にした直後、原音がまだ用意できていない間。
         air(pace||knock?770:1980,.67,pace?.18:turn?.27:.65,.143*amount,.001,bend?.09:.003,out);
         osc(knock?179:246,88,.24,.071*amount,.013,'sine',.005,out);break
       }
       const src=ctx.createBufferSource(),g=ctx.createGain();
       src.buffer=bank[id].buffer;
       src.playbackRate.value=1+(Math.random()-.5)*(pace||id==='chew'?.32:.05);
       g.gain.value=amount;
       src.connect(g);g.connect(out);src.start(ctx.currentTime);
       break
     }
     case 'heavy':{
       // かかと、靴底、床鳴り。奥でひとつ反射してから消える。
       const scale=Number.isFinite(j)?Math.min(1.2,Math.max(0,j)):1;
       const weight=.93+.15*Math.random();
       for(const [t,l] of [[.002,1],[.082,.28],[.167,.14]]){
         const a=l*scale;
         rub(t,490*weight,.187,.142*a,.005,.72);
         rub(t+.012,1760,.093,.052*a,.001);
         hit(t,125*weight,.517,.118*a,84,.006);
         hit(t+.004,229*weight,.23,.049*a,178,.007);
         hit(t+.027,323,.35,.029*a,265,.002);
         rub(t+.062,277,.315,.096*a,.016,.87);
         hit(t+.067,95,.451,.067*a,76,.006)
       }
       if(hunting&&!landing&&scale>.61){
         hit(.066,1856,.146,.013*scale,1853);
         hit(.123,1346,.154,.012*scale,1344);
         hit(.152,2281,.112,.008*scale,2279)
       }
       rub(.086,716,.43,.035*scale,.08,2.8);break
     }
     case 'strain':{
       // 蝶番が少しずつ浮き、枠が二度しなる。大きい音が出る手前で切れる。
       for(const [t,k,p] of [[0,.33,1.37],[.051,.5,1.23],[.092,.31,1.2],[.113,.65,1.1],[.157,.57,1.23],
          [.285,.31,1.20],[.458,.5,1.1],[.52,.63,1.12],[.555,.72,1.28],[.57,.53,1.09],[.585,.72,1.05],[.634,1,.88]]){
         rub(t,704*p,.119,.069*k,.004);
         hit(t,300*p,.182,.024*k,248*p);
         hit(t+.003,186*p,.232,.041*k,139*p);
         hit(t+.006,522*p,.118,.015*k,509*p)
       }
       rub(.02,180,.89,.096,.28);rub(.401,242,.59,.082,.175);
       hit(.402,114,.518,.056,69,.275);
       hit(.655,841,.24,.017,790);break
     }
     case 'breath':{
       // 息を吸う短い摩擦、吐くときに下がる共鳴。
       const v=1.35*(Number.isFinite(j)?Math.min(1,Math.max(0,j)):1);
       for(const [t,k] of [[0,1],[.594,.65]]){
         rub(t,1474,.322,.048*k*v,.088,1.7);
         rub(t+.03,2312,.27,.043*k*v,.132,1.8);
         rub(t+.025,935,.28,.047*k*v,.123,1.5);
         rub(t+.162,1240,.568,.053*k*v,.09,1.94);
         rub(t+.198,788,.58,.075*k*v,.096,1.43);
         rub(t+.2,418,.582,.068*k*v,.133,.89);
         rub(t+.25,294,.518,.053*k*v,.176,.94)
       }
       break
     }
     case 'shutter':{
       // 古いカメラの爪、布幕、最後に遅れて戻るばね。
       for(const [t,k,f] of [[0,.82,1],[.022,.44,1.17],[.068,.67,.84],[.174,1,.71],[.193,.57,.84],[.277,.26,.93]]){
         rub(t,2420*f,.058,.139*k,.001,.91);
         rub(t,811*f,.076,.099*k,.002);
         hit(t+.002,460*f,.129,.045*k,408*f);
         hit(t+.003,224*f,.189,.062*k,159*f);
         hit(t+.006,1537*f,.114,.029*k,1508*f)
       }
       rub(.061,870,.279,.113,.048,.96);
       for(let i=0;i<6;i++){
         const t=.256+i*.021+.0014*i*i;
         rub(t,1902,.055,.039-i*.004,.002,1.66);
         hit(t,1330-27*i,.056,.013-i*.001)
       }
       break
     }
     case 'slide':{
       // 幻灯機のレール上を滑るガラスと切替爪。
       rub(0,622,.315,.090,.116,1.17);rub(.025,1573,.307,.054,.117,1.69);
       for(const [t,k] of [[0,.41],[.176,1],[.193,.63],[.261,.51]]){
         rub(t,1381,.085,.117*k,.001);
         hit(t,387,.147,.043*k,327);hit(t+.002,211,.15,.059*k,180);
         hit(t+.006,1293,.207,.021*k);hit(t+.007,2192,.125,.011*k)
       }
       break
     }
     case 'gust':{
       for(const [t,k] of [[0,.52],[.44,1],[1.34,.51]]){
         rub(t,247,2.46,.161*k,.561,.59);
         rub(t+.054,663,1.91,.095*k,.42,.87);
         rub(t+.075,2603,1.81,.031*k,.43,.7);
         rub(t+.235,1104,1.83,.036*k,.58,3.4)
       }
       break
     }
     case 'turnpage':{
       rub(0,1696,.184,.052,.032);
       rub(.041,812,.318,.081,.104,.83);
       rub(.082,3470,.218,.036,.113,1.51);
       rub(.148,1349,.29,.076,.081,1.07);
       rub(.218,545,.156,.086,.003);
       hit(.218,216,.173,.037,134);break
     }
     case 'glassHit':{
       // 窓を内側から拳で叩く一打。初めに低くたわみ、すぐ後で桟が鳴る。
       const v=Number.isFinite(j)?Math.min(1.1,Math.max(0,j)):1;
       const k=.97+Math.random()*.06;
       for(const [t,a] of [[0,1],[.056,.22],[.146,.1]]){
          rub(t,425,.133,.101*v*a,.002,1.14);
          rub(t+.003,1804,.061,.061*v*a,.002,1.13);
          hit(t,164*k,.364,.094*v*a,121,.005);
          hit(t+.001,292*k,.221,.055*v*a,263,.004);
          hit(t+.004,611,.486,.031*v*a,606,.003);
          hit(t+.005,919,.249,.016*v*a,917,.002);
          hit(t+.008,1472,.201,.009*v*a,1469,.004)
       }
       for(const [t,a] of [[.024,1],[.038,.65],[.064,.44],[.092,.18]]){
          rub(t,1389,.047,.06*v*a,.002,1.8);
          hit(t,399,.106,.022*v*a,336)
       }
       break
     }
     case 'chime':{
       // 鳥の小さなぜんまい。帰り道のニ長調に合わせ、レ、ファ♯、ラ、シ。
       // ボタン選択中に背景の曲を止めても、つまびいた櫛歯は響き終える。
       const n=Number.isInteger(j)&&j>=0&&j<4?j:0;
       const f=[587.33,739.99,880,987.77][n],v=[1,.96,.91,.87][n];
       const tooth=(t,ratio,amp,d,a=.003)=>{
         osc(f*ratio,f*ratio*.99965,d,amp*v,t,'sine',a,master)
       };
       air(2910,1.53,.051,.042,.002,.001,master);
       air(661,1.41,.075,.037,0,.002,master);
       tooth(.009,1,.082,2.14,.005);
       tooth(.011,1.0013,.025,1.74,.007);
       tooth(.012,2.006,.031,1.08);
       tooth(.009,3.021,.012,.42);
       tooth(.009,5.37,.008,.14);
       tooth(.013,.5,.037,1.03);
       tooth(.072,1.0007,.009,1.40,.023);
       tooth(.154,2.01,.005,1.09,.039);
       break
     }
     case 'latch':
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
     case 'breakGlass':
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
     case 'drag':{
       // 塗装のはがれた脚が滑り、木の継ぎ目ごとに引っかかる。
       const o=side(bus,-.51,.29,.52);
       const voices=[[180,.052],[258,.042],[391,.035],[684,.022],[899,.017]];
       for(const [base,a] of voices){
         const src=ctx.createOscillator(),vol=ctx.createGain(),t=ctx.currentTime+.002;
         const f=base*(.966+.074*Math.random());
         src.type='triangle';vol.gain.value=0;
         for(const [d,l,p] of [[0,0,.95],[.018,.86,1.02],[.062,.08,.99],[.095,.74,.935],[.19,1,1.22],[.209,.22,1.16],[.282,.91,1.17],[.344,.48,.96],[.386,.68,.85],[.425,.03,.87],[.491,.59,.96],[.552,0,.81]]){
            src.frequency.linearRampToValueAtTime(f*p,t+d);
            vol.gain.linearRampToValueAtTime(l*a,t+d)
         }
         src.connect(vol).connect(o);src.start(t);src.stop(t+.57)
       }
       for(let i=0;i<14;i++){
          const t=i*.032+.00093*i*i;
          air(946+i*48,1.36,.145,.066,t,.006,o);
          osc(171+i%3*28,117,.169,.041,t,'sine',.003,o)
       }
       rub(.012,402,.74,.163,.23);rub(.524,470,.202,.139,.004);
       hit(.53,211,.36,.062,123);hit(.537,94,.47,.066,68);
       break
     }
     case 'rattle':{
       const at=side(bus,.43);
       for(const [d,a] of [[0,1],[.054,.57],[.132,.9],[.206,.81],[.313,1],[.441,.71],[.532,.45]]){
         air(1770,.93,.123,.15*a,d,.001,at);air(743,.72,.177,.097*a,d+.004,.003,at);
         osc(326,275,.128,.071*a,d+.001,'triangle',.003,at);
         osc(707,682,.082,.046*a,d+.006,'sine',.002,at);
         osc(1782,1767,.101,.018*a,d+.015,'sine',.002,at);
         hit(d+.005,132,.214,.096*a,95,.006);
         hit(d+.023,264,.142,.04*a,231,.003)
       }
       rub(.042,211,.517,.11,.053,.94);rub(.281,193,.531,.16,.075,1.2);
       break
     }
     case 'dry':{
       const k=.966+.09*Math.random();
       rub(0,2670,.053,.079,.001,1.13);
       hit(.001,323*k,.235,.058,310*k);hit(.002,816*k,.258,.049,814*k);
       hit(.003,1735*k,.154,.017);hit(.004,1138,.226,.025);
       hit(.053,817*k,.41,.011,812*k);hit(.113,318,.43,.009);
       break
     }
     case 'flinch':{
       snag(bus,.011,.98);
       rub(0,834,.243,.163,.004);rub(.01,2961,.254,.095,.009,1.1);
       hit(.004,161,.62,.134,58,.005);hit(.016,247,.42,.092,131,.009);
       hit(.009,378,.181,.046,301,.004);
       rub(.179,297,.741,.143,.08);
       break
     }
     case 'snap':{
       // 破断点を起点に、裂け目の音が左右に別れて走る。
       const l=side(bus,0,-.82,.23),r=side(bus,0,.82,.17);
       hit(.001,268,.23,.105,133);hit(.005,108,.59,.118,62,.004);
       hit(.004,738,.286,.041);hit(.009,1237,.261,.028);
       rub(0,3480,.159,.157,.001,.82);rub(.004,910,.233,.164,.002);
       for(let i=0;i<16;i++){
         const o=(i&1)?l:r,t=.01+.0064*i+.00082*i*i;
         const k=(16-i)/15,f=1175+(i*1226)%2391;
         air(2450+(i%3)*511,.79,.055,.064*k,t,.002,o);
         osc(f,f*.989,.182,.018*k,t,'sine',.001,o);
         osc(f*.52,f*.51,.23,.022*k,t+.004,'sine',.003,o)
       }
       rub(.15,571,.681,.069,.035);hit(.237,764,.71,.007);
       break
     }
     case 'near':whisper(bus,j<0?-1:1,1.85);break;
     case 'palm':{
       // 開いた手、指の先、桟が震える順。高さだけを一打ごとにわずかに変える。
       const k=.959+.089*Math.random(),a=Number.isFinite(j)?Math.min(1.12,Math.max(.2,j)):1;
       rub(.001,1268,.083,.173*a,.001,.81);rub(.003,497,.194,.145*a,.005);
       hit(.001,208*k,.316,.099*a,159,.003);hit(.007,114*k,.36,.09*a,102,.004);
       hit(.003,363,.218,.056*a,347);hit(.009,770,.44,.034*a,767);
       hit(.013,1147,.236,.019*a);hit(.001,1549,.237,.011*a);
       for(const d of [.026,.039,.057,.083,.14]){
          rub(d,2040,.053,.038*a,.002);hit(d,586,.094,.014*a,522)
       }
       hit(.072,171*k,.456,.032*a,145,.008);hit(.159,360,.298,.014*a,345);
       break
     }
     case 'recoil':{
       hit(.005,155,.84,.19,39,.006);hit(.011,211,.61,.107,77,.003);
       hit(.034,89,.95,.127,41,.009);
       rub(.001,309,.49,.235,.01,.67);rub(.004,1049,.18,.147,.002,.91);
       hit(.046,392,.29,.031,134,.018);rub(.13,186,.72,.169,.18);
       rub(.281,315,.618,.068,.14);hit(.235,91,.82,.038,54,.12);
       break
     }
     case 'emerge':{
       // 近くの紙、床を通る低音、奥から迫って来る弦。頂点は約１秒後。
       const o=side(bus,.87,.04,1.05);
       for(const [t,f,a] of [[0,672,.081],[.038,2280,.051],[.093,937,.058]])
         air(f,1.43,.284,a,t,.011,o);
       for(const [f,z,a,d] of [[75,42,.098,.84],[166,87,.046,.96],[293,495,.033,.99],[309,480,.033,.82]]){
          osc(f,z,1.37,a,.018,'triangle',d,o)
       }
       air(378,.63,1.36,.198,.062,.89,o);air(1289,1.2,1.33,.119,.12,.88,o);
       air(2790,1,1.11,.053,.32,.61,o);
       snag(bus,.846,.87,false);hit(.998,141,.68,.139,65,.007);
       rub(.978,530,.261,.178,.009);hit(1.052,235,.312,.065,174,.007);
       break
     }
     case 'slip':{
       const o=side(bus,-.52,.57,.34);
       for(const [t,a,f] of [[0,.72,3060],[.025,1,2500],[.061,.62,4780],[.126,.94,3520],[.166,.63,2610],[.247,.63,3280],[.318,.56,1580],[.362,.48,4230]]){
         air(f,1.17,.128,.108*a,t,.009,o);air(f*.374,.79,.164,.148*a,t,.013,o)
       }
       rub(.044,707,.415,.128,.072,.77);hit(.319,304,.19,.051,231);break
     }
     case 'flood':{
       // 赤いランプの接点、弦が裏返り、残った倍音だけが上へ向かう。
       rub(0,2440,.1,.132,.002);hit(.002,531,.071,.055,411);
       hit(.031,171,.42,.095,83);rub(.023,749,.47,.162,.019);
       for(const [d,f,p,a] of [[.038,442,-.68,.041],[.046,453,.64,.037],[.052,884,.46,.031],[.12,1098,-.48,.021],[.142,1762,.43,.013]]){
         const o=side(bus,0,p,.55);
         osc(f,f*1.012,1.73,a,d,'sine',.17,o);
         air(f,4.67,1.39,.098,d,.234,o)
       }
       rub(.036,274,.988,.173,.108,.73);rub(.132,3066,1.17,.058,.256);
       hit(.063,131,.984,.083,39,.224);
       break
     }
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
