'use strict';
// 「雨あがり」 6/8。追跡時も同じ音型を短く切って使う。
const Sound = (() => {
  const melody = [
    [0,0,64,69,71,72], [76,0,0,74,72,0], [71,0,67,64,0,62], [64,0,0,0,0,0],
    [0,0,64,69,71,72], [79,0,76,74,0,72], [71,0,72,74,0,76], [69,0,0,0,0,0],
    [72,0,74,76,0,79], [81,0,79,76,0,72], [74,0,71,67,0,64], [62,0,0,0,0,0],
    [0,0,64,69,71,72], [76,0,74,72,0,69], [71,0,0,68,0,71], [69,0,0,0,0,0]
  ];
  const chords = [[41,48,57],[45,52,60],[40,47,55],[45,52,59],
    [41,48,57],[36,43,52],[43,50,59],[45,52,60],
    [38,45,53],[41,48,57],[40,47,55],[43,50,59],
    [41,48,57],[38,45,53],[40,47,56],[45,52,59]];
  let ctx, out, music, noise, beat=0, next=0, score='', muted=false;
  try { muted=localStorage.getItem('yunagi.mute')==='yes'; } catch {}
  const hz = key => 440 * 2 ** ((key-69)/12);
  function unlock() {
    const Engine = window.AudioContext || window.webkitAudioContext;
    if (!Engine) return;
    if (!ctx) {
      ctx=new Engine();
      out=ctx.createGain();
      out.gain.value=muted?0:1.18;
      const comp=ctx.createDynamicsCompressor();
      comp.threshold.value=-14;
      comp.ratio.value=6;
      comp.attack.value=.004;
      comp.release.value=.23;
      out.connect(comp).connect(ctx.destination);
      noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
      const samples=noise.getChannelData(0);
      for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
      setInterval(schedule,60);
      play(score,true);
    }
    if(ctx.state==='suspended') ctx.resume().catch(()=>{});
  }
  function play(name,restart=false) {
    if(name===score && !restart) return;
    score=name;
    if(!ctx) return;
    if(music) {
      const prior=music;
      prior.gain.setTargetAtTime(0,ctx.currentTime,.024);
      setTimeout(()=>prior.disconnect(),250);
    }
    music=ctx.createGain();
    music.connect(out);
    next=ctx.currentTime+.035;
    beat=0;
    schedule();
  }
  function voice(f,end,level,duration,delay,pan,wave='sine',attack=.006,bus=out) {
    if(!ctx || muted) return;
    const t=ctx.currentTime+Math.max(0,delay);
    let src, node;
    if(wave==='noise') {
      src=ctx.createBufferSource();
      src.buffer=noise;
      src.loop=true;
      node=ctx.createBiquadFilter();
      node.type='bandpass';
      node.Q.value=.72;
      src.connect(node);
    } else {
      src=ctx.createOscillator();
      src.type=wave;
      node=src;
    }
    node.frequency.setValueAtTime(f,t);
    node.frequency.exponentialRampToValueAtTime(end,t+duration);
    const amp=ctx.createGain(), stereo=ctx.createStereoPanner();
    stereo.pan.value=pan;
    amp.gain.setValueAtTime(0,t);
    amp.gain.linearRampToValueAtTime(level,t+attack);
    amp.gain.exponentialRampToValueAtTime(.00006,t+duration);
    node.connect(amp).connect(stereo).connect(bus);
    src.start(t);
    src.stop(t+duration+.01);
  }
  function piano(key,vol,delay=0,pan=0,bus=out,hold=1) {
    const f=hz(key);
    for(const [ratio,v,len] of [[1,1,2.9],[1.003,.31,2.2],[2.001,.31,1.4],[3.005,.16,.95],[4.011,.055,.42]]) {
      voice(f*ratio,f*ratio*.999,vol*v,len*hold,delay,pan,'sine',.008,bus);
    }
    voice(f,f,vol*.17,2.4*hold,delay+.185,-pan,'sine',.065,bus);
  }
  function schedule() {
    if(!ctx || !score || muted || ctx.state!=='running')return;
    next=Math.max(next,ctx.currentTime);
    while(next<ctx.currentTime+.16) {
      const t=next-ctx.currentTime;
      const bar=Math.floor(beat/6)%16, i=beat%6;
      const n=melody[bar][i], chord=chords[bar];
      if(score==='chase') {
        const bass=[40,40,41,40,38,41,36,35][bar%8];
        const f=hz(bass+[12,19,24,25,24,19][i]);
        voice(f,f*.975,.081,.24,t,i%2?.45:-.45,'sawtooth',.015,music);
        if(i===0 || i===3) {
          voice(142,36,.45,.32,t,0,'sine',.004,music);
          voice(hz(bass),hz(bass),.25,.4,t,0,'triangle',.01,music);
          voice(730,113,.29,.3,t,0,'noise',.003,music);
        }
        if(n) piano(n,.117,t,.05,music,.39);
        if(!i) voice(997,1020,.044,1.1,t,.25,'triangle',.185,music);
        next+=.109;
      } else if(score==='dusk'||score==='return') {
        const late=score==='return';
        if(n) piano(n,late?.12:.145,t,.18,music,late?1.4:1);
        if(!late || !i) piano(chord[[0,1,2,1,2,1][i]],i?.057:.116,t,-.28,music);
        if(i===0 && bar>=8) voice(hz(chord[2]),hz(chord[2])*.997,.043,2.1,t,-.45,'triangle',.32,music);
        next+=late?.412:.269;
      } else {
        if(!i) {
          voice(59,55,.15,4,t,-.18,'sine',.48,music);
          voice(118,121,.055,3.6,t,.2,'triangle',.76,music);
          voice(630,123,.062,3,t,.1,'noise',.54,music);
        }
        if(score==='memory' && n && i%2===0) piano(n-12,.085,t,.32,music,1.3);
        if(score==='tape' && i%2===0) voice(3800,3600,.028,1.65,t,0,'noise',.18,music);
        next+=.37;
      }
      beat++;
    }
  }
  function effect(name,pan=0) {
    const sound=(a,b,v,d,t=0,type='sine',attack=.005)=>voice(a,b,v,d,t,pan,type,attack);
    switch(name) {
      case 'step':
        sound(780,280,.19,.16,0,'noise'); sound(142,65,.094,.13); break;
      case 'drag':
        sound(370,85,.39,.57,0,'noise',.08); sound(92,44,.24,.48);break;
      case 'cloth':
        sound(1250,540,.205,.79,0,'noise',.08);break;
      case 'knock':
        sound(145,67,.35,.27);sound(720,530,.24,.15,0,'noise'); break;
      case 'wood':
        sound(360,192,.06,.76,0,'triangle',.1);sound(900,300,.19,.53,0,'noise');sound(85,41,.28,.34,.33);break;
      case 'tape':
        sound(1700,950,.36,.12,0,'noise');sound(270,87,.2,.13,.078);sound(650,370,.3,.16,.1,'noise');break;
      case 'glass':
        for(const f of [1051,1600,1942,2708]) sound(f,f*.99,.06,1.66);
        sound(4900,1250,.265,.54,0,'noise');break;
      case 'scare':
        sound(138,26,.63,1.9);
        sound(3700,158,.59,2.15,.02,'noise');
        for(const f of [189,194,362,752,1261]) {
          sound(f,f*.44,.083,1.7,.02,'sawtooth',.022);
          sound(f*.8,f*1.65,.052,2.1,.1,'triangle',.42);
        }
        sound(106,39,.38,1.3,.24);break;
      case 'tick':sound(650,470,.08,.105);break;
      case 'found': [69,71,72].forEach((k,i)=>piano(k,.09,i*.108));break;
      case 'clock':piano(43,.23);piano(55,.12,.02);break;
    }
  }
  function toggle() {
    muted=!muted;
    if(ctx)out.gain.setTargetAtTime(muted?0:1.18,ctx.currentTime,.015);
    try{localStorage.setItem('yunagi.mute',muted?'yes':'no');}catch{}
  }
  return {play,unlock,effect,toggle,get muted(){return muted;},
    suspend(){if(ctx?.state==='running')ctx.suspend().catch(()=>{});}};
})();
