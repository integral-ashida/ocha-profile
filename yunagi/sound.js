// 夕凪の家の音。全てブラウザ内で合成する。
const Sound = (() => {
  let ctx, master, music, noise, beat = 0, next = 0, score = '';
  let muted = false;
  try { muted = localStorage.getItem('yunagi.mute') === 'yes'; } catch {}
  const notes = [60,62,64,67,69];
  const hz = key => 440 * 2 ** ((key - 69) / 12);
  const motif = [
    76,0,79,0,81,0,0,79, 76,0,0,72,0,0,0,0,
    74,0,76,0,79,0,0,76, 71,0,0,0,0,0,0,0,
    69,0,72,0,76,0,0,79, 81,0,0,83,0,81,0,0,
    79,0,76,0,74,0,0,71, 69,0,0,0,0,0,0,0
  ];
  function unlock() {
    if (!window.AudioContext && !window.webkitAudioContext) return;
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : .52;
      const limit = ctx.createDynamicsCompressor();
      master.connect(limit).connect(ctx.destination);
      noise = ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i=0;i<data.length;i++) data[i] = Math.random()*2 - 1;
      setInterval(schedule,65);
      play(score,true);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(()=>{});
  }
  function play(name, reset=false) {
    if (name === score && !reset) return;
    score = name;
    if (!ctx) return;
    if (music) {
      const prior = music;
      prior.gain.setTargetAtTime(0,ctx.currentTime,.023);
      setTimeout(()=>prior.disconnect(),230);
    }
    music = ctx.createGain();
    music.connect(master);
    next = ctx.currentTime + .04;
    beat = 0;
    schedule();
  }
  function tone(freq,vol,len,when=0,wave='sine',end=freq,bus=master,pan=0,attack=.008) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator(), amp = ctx.createGain();
    osc.type=wave;
    osc.frequency.setValueAtTime(freq,t);
    osc.frequency.exponentialRampToValueAtTime(end,t+len);
    amp.gain.setValueAtTime(0,t);
    amp.gain.linearRampToValueAtTime(vol,t+attack);
    amp.gain.exponentialRampToValueAtTime(.0001,t+len);
    const stereo=ctx.createStereoPanner();
    stereo.pan.value=pan;
    osc.connect(amp).connect(stereo).connect(bus);
    osc.start(t);
    osc.stop(t+len+.02);
  }
  function rustle(freq,vol,len,when=0,pan=0) {
    if (!ctx || muted) return;
    const src=ctx.createBufferSource(), filter=ctx.createBiquadFilter();
    const amp=ctx.createGain(), stereo=ctx.createStereoPanner();
    const t=ctx.currentTime+when;
    src.buffer=noise;
    filter.type='lowpass';
    filter.frequency.value=freq;
    stereo.pan.value=pan;
    amp.gain.setValueAtTime(vol,t);
    amp.gain.exponentialRampToValueAtTime(.0001,t+len);
    src.connect(filter).connect(amp).connect(stereo).connect(master);
    src.start(t,0,Math.min(len,1));
  }
  function bell(key,vol=.17,delay=0,bus=master) {
    const f=hz(key);
    tone(f,vol,1.95,delay,'sine',f,bus);
    tone(f*2.004,vol*.27,.75,delay,'sine',f*2,bus,.18);
    tone(f*3.01,vol*.09,.34,delay,'sine',f*3,bus,-.2);
    tone(f,vol*.16,1.75,delay+.27,'sine',f,bus,-.35);
  }
  function schedule() {
    if (!ctx || !score || muted || ctx.state !== 'running') return;
    next=Math.max(next,ctx.currentTime);
    while (next < ctx.currentTime+.2) {
      const t=next-ctx.currentTime;
      const n=beat%64;
      if (score==='run') {
        const bass=[40,40,41,38,40,40,43,35][Math.floor(n/8)];
        if (n%2===0) {
          tone(125,.32,.24,t,'sine',34,music);
          tone(hz(bass),.19,.22,t,'triangle',hz(bass-1),music);
        }
        const pitch=hz(bass+[12,19,24,25,24,19,15,13][n%8]);
        tone(pitch,.052,.16,t,'sawtooth',pitch,music,(n%3-1)*.35);
        if (n%16===0) tone(987,.056,1.76,t,'triangle',1050,music,.5,.45);
        next+=.122;
      } else if (score==='dusk') {
        const bass=[45,41,43,40,41,38,40,45][Math.floor(n/8)];
        if (n%4===0) bell(bass+(n%8===0?0:7),.10,t,music);
        if (motif[n]) bell(motif[n],.108,t,music);
        if (n%8===2) bell(bass+12,.055,t,music);
        next+=.297;
      } else {
        if (n%8===0) {
          tone(56,.12,4.5,t,'sine',54,music,-.28,.9);
          tone(83,.074,4.6,t,'triangle',85,music,.28,1.2);
        }
        if (score==='mirror' && motif[63-n]) bell(motif[63-n]-12,.055,t,music);
        next+=.38;
      }
      beat++;
    }
  }
  function effect(name,pan=0) {
    if (name==='tick') tone(660,.047,.07,0,'sine',550);
    if (name==='text') tone(370,.021,.049,0,'triangle',220);
    if (name==='step') {
      rustle(600,.16,.14,0,pan);
      tone(120,.068,.105,0,'sine',62,master,pan);
    }
    if (name==='knock' || name==='echo') {
      const pitch=name==='knock'?210:166;
      rustle(1800,.3,.09,0,pan);
      tone(pitch,.39,.25,0,'sine',pitch*.54,master,pan);
      tone(pitch*.55,.115,.42,.04,'triangle',pitch*.47,master,pan);
    }
    if (name==='door') {
      tone(300,.049,.44,0,'triangle',133);
      rustle(710,.39,.25,.12);
      tone(87,.2,.16,.13,'sine',41);
    }
    if (name==='snap') {
      rustle(3300,.56,.32);
      tone(159,.47,.58,0,'triangle',35);
    }
    if (name==='scare') {
      rustle(4400,.72,.82);
      [161,170,330,510].forEach(f=>tone(f,.10,.9,0,'sawtooth',f*.55));
      tone(105,.53,.83,0,'sine',26);
    }
    if (name==='found') [72,76,81].forEach((k,i)=>bell(k,.1,i*.12));
    if (name==='wrong') tone(138,.15,.45,0,'triangle',91);
    if (name==='tape') {rustle(950,.24,.78);tone(116,.09,.85,0,'triangle',144);}
  }
  function toggle() {
    muted=!muted;
    if (ctx) master.gain.setTargetAtTime(muted?0:.52,ctx.currentTime,.015);
    try { localStorage.setItem('yunagi.mute',muted?'yes':'no'); } catch {}
  }
  return {unlock,play,effect,toggle,key:i=>bell(notes[i]),get muted(){return muted;},
    suspend(){ if(ctx && ctx.state==='running') ctx.suspend().catch(()=>{}); }};
})();
