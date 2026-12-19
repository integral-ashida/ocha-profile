'use strict';
// この版は、三人が館に入って題名が出るところまで。
(()=>{
 const $=s=>document.getElementById(s),stage=$('stage'),canvas=$('screen');
 const start=$('start'),again=$('again'),play=$('play'),mute=$('mute'),full=$('full');
 const track=new Audio('yunagi/morning.mp3?v=pl1');
 track.preload='auto';
 let scene,mode='loading',elapsed=0,origin=0,noTrack=false,serial=0,shown='',prev=-1;
 const clock=()=>performance.now()/1000;
 function image(name){
   return new Promise((ok,fail)=>{
     const im=new Image();
     im.onload=()=>ok(im);im.onerror=fail;
     im.src='yunagi/'+name
   })
 }
 function labels(){
   const loading=mode==='loading',ended=mode==='ended',idle=mode==='idle';
   start.hidden=!(loading||idle);
   start.disabled=loading;
   play.disabled=loading||ended;
   play.textContent=mode==='playing'?'一時停止':ended?'上映終了':'再生';
   again.disabled=loading||idle;
   $('info').textContent=ended?'窓の外は夕暮れ':'プロローグ';
   mute.textContent=track.muted?'消音':'音あり'
 }
 function render(t){
   const msg=scene.frame(t);
   if(shown!==msg){shown=msg;$('text').textContent=msg}
 }
 function resume(reset){
   if(!scene)return;
   const id=++serial;
   if(reset){track.pause();elapsed=0;prev=-1;try{track.currentTime=0}catch{}}
   mode='playing';origin=clock()-elapsed;labels();
   if(!noTrack)track.play().catch(()=>{
      if(id!==serial)return;
      origin=clock()-elapsed;noTrack=true;track.pause();
      mute.textContent='音声なし';mute.disabled=true
   });
 }
 function pause(){
   if(mode!=='playing')return;
   serial++;mode='paused';track.pause();labels()
 }
 function toggle(){
   if(mode==='playing')pause();
   else if(mode==='idle'||mode==='paused')resume(mode==='idle')
 }
 function tick(){
   if(mode==='playing'){
     elapsed=noTrack?clock()-origin:track.currentTime;
     if(elapsed>=68||track.ended){
       render(68);track.pause();mode='ended';labels();
     }else if(elapsed-prev>=1/30){render(elapsed);prev=elapsed}
   }
   requestAnimationFrame(tick)
 }
 stage.onclick=toggle;
 play.onclick=toggle;
 again.onclick=()=>resume(true);
 mute.onclick=()=>{track.muted=!track.muted;labels()};
 full.hidden=!document.fullscreenEnabled;
 full.onclick=async()=>{try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen()
 }catch{full.hidden=true}};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 document.addEventListener('keydown',e=>{
   if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
   if(e.code==='Space'||e.code==='Enter'){
     if(e.code==='Enter'&&document.activeElement?.tagName==='BUTTON')return;
     e.preventDefault();toggle()
   }
   if(e.code==='KeyR'&&!again.disabled)resume(true);
   if(e.code==='KeyF'&&!full.hidden)full.click();
   if(e.code==='KeyM')mute.click()
 });
 labels();
 Promise.all([image('garden.webp'),...['akari','sou','sana'].map(k=>image('actors/'+k+'.png'))]).then(([garden,...kids])=>{
    scene=makePrologue(canvas,{garden,kids},(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c});
    render(0);mode='idle';start.textContent='はじめる';labels();requestAnimationFrame(tick)
 }).catch(e=>{console.error(e);start.textContent='画像を読み込めませんでした'});
})();
