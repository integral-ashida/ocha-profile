'use strict';
(async()=>{
 const el=id=>document.getElementById(id),display=el('screen'),held=new Set();
 let store=null;try{store=localStorage}catch{}
 const assets={};
 await Promise.all(Object.entries(Field.assets).map(([k,path])=>new Promise((ok,no)=>{
    const img=new Image();img.onload=()=>{assets[k]=img;ok()};img.onerror=no;
    img.src='yunagi/'+path+'?v=walk4'
 })));
 const renderer=stageRenderer(display,assets,(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c});
 const game=prologue(store,Sound),s=game.s;
 const touch=matchMedia('(pointer:coarse)').matches;
 let old='',last=0;
 function update(){
   let info='',key='';
   if(s.menu){info=touch?'項目をタップ':'↑ ↓　選択　　　Space　決定';key=s.menu.back?'戻る':''}
   else if(s.mode==='play'){
     let action=s.cue?.kind==='post'?'セーブ':s.cue?.kind?'調べる':s.cue?.id===1?'そうに話す':s.cue?.id===2?'さなに話す':'話す';
     info=touch?'行き先をタップ':innerWidth<720?'矢印　移動　／　Space　'+action:'方向キー　移動　　　Space　'+action+'　　　Shift　走る';
     key='メニュー'
   }else if(s.line||s.mode==='end'){info=touch?'タップで進む':'Space ／ クリックで進む'}
   const cue=s.line?.[1]||s.menu?.rows[s.menu.index]?.[0]||'';
   let id=[info,key,cue,s.cue?.kind,s.cue?.id,s.mode,Sound.enabled].join('/');
   if(id===old)return;
   old=id;el('guide').textContent=info;el('menu').hidden=!key;el('menu').textContent=key;
   el('sound').textContent=Sound.enabled?'音あり':'消音';el('announce').textContent=cue;
   el('talk').hidden=!touch||s.mode!=='play'||!!s.menu;
   el('talk').textContent=s.cue?.kind==='post'?'セーブ':s.cue?.kind?'調べる':'話す'
 }
 function run(now){
    const dt=Math.min(.05,Math.max(0,(now-(last||now))/1000));last=now;
    if(!document.hidden){
      if(s.mode!=='play'||s.menu)held.clear();
      const axis=(k,n)=>Number(held.has(k)||held.has(n));
      const x=axis('ArrowRight','KeyD')-axis('ArrowLeft','KeyA'),y=axis('ArrowDown','KeyS')-axis('ArrowUp','KeyW');
      game.tick(dt,x,y,!!axis('ShiftLeft','ShiftRight'));
      Sound.tick(dt,!!s.menu&&!s.title);renderer.paint(s);update()
    }
    requestAnimationFrame(run)
 }
 function point(e){
    let r=display.getBoundingClientRect();
    return [(e.clientX-r.left)*1248/r.width,(e.clientY-r.top)*936/r.height]
 }
 display.onpointermove=e=>{
    if(!s.menu||e.pointerType!=='mouse')return;
    let i=renderer.hit(...point(e));if(i>=0&&!s.menu.rows[i]?.[2])s.menu.index=i
 };
 display.onpointerdown=e=>{
   if(e.button!==0)return;
   e.preventDefault();Sound.unlock();held.clear();
   const pt=point(e);
   if(s.menu){let i=renderer.hit(...pt);if(i>=0)game.choose(i)}
   else game.click(...renderer.world(...pt));
   renderer.paint(s);update()
 };
 window.onkeydown=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||!(/^(Arrow(Left|Right|Up|Down)|Shift(Left|Right)|Key[WASDZMXF]|Space|Enter|Escape|Backspace)$/.test(e.code)))return;
    e.preventDefault();if(e.repeat)return;Sound.unlock();
    const k=e.code;
    if(k==='KeyM')Sound.toggle();
    else if(k==='KeyF')el('full').click();
    else if(['Escape','KeyX','Backspace'].includes(k))game.pause();
    else if(['Space','Enter','KeyZ'].includes(k))game.interact();
    else if(s.menu){if(!k.startsWith('Shift'))game.moveMenu(['ArrowUp','KeyW','ArrowLeft','KeyA'].includes(k)?-1:1)}
    else if(s.mode==='play')held.add(k)
 };
 window.onkeyup=e=>held.delete(e.code);
 window.onblur=()=>held.clear();
 el('talk').onclick=()=>{Sound.unlock();game.interact()};
 el('menu').onclick=()=>{Sound.unlock();game.pause()};
 el('sound').onclick=()=>{Sound.unlock();Sound.toggle();update()};
 el('full').hidden=!document.fullscreenEnabled;
 el('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{el('full').hidden=true}};
 el('loading').hidden=true;renderer.paint(s);update();requestAnimationFrame(run)
})().catch(err=>{console.error(err);document.getElementById('loading').textContent='読み込めませんでした。ZIPを展開して開いてください。'});
