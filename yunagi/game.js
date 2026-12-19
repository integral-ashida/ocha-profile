'use strict';
(async()=>{
 const fail=where=>{throw new Error('serifu.js の「'+where+'」を確認してください。')};
 if(typeof Serifu==='undefined')fail('引用符・カンマ・括弧');
 for(const key of ['冒頭','合流前のそう','後ろからの声','さなと合流','合流後のそう','合流後のさな','ベンチ','あじさい','赤い花','館の前','数え終わり']){
   const section=Serifu[key];
   if(!Array.isArray(section))fail(key);
   for(const [j,line] of section.entries()){
     if(!Array.isArray(line)||line.length!==2||!['','あかり','そう','さな'].includes(line[0])||typeof line[1]!=='string')
       fail(key+' の '+(j+1)+' 行目')
   }
 }
 if(typeof Serifu.数える前!=='string')fail('数える前');
 if(!Array.isArray(Serifu.数える)||Serifu.数える.length!==10||Array.from(Serifu.数える).some(n=>typeof n!=='string'||!n.trim()))fail('数える・十行');
 const el=id=>document.getElementById(id),display=el('screen'),held=new Set();
 let store=null;try{store=localStorage}catch{}
 const assets={};
 await Promise.all(Object.entries(Field.assets).map(([k,path])=>new Promise((ok,no)=>{
    const img=new Image();img.onload=()=>{assets[k]=img;ok()};img.onerror=no;
    img.src='yunagi/'+path+'?v=walk4'
 })));
 const author=el('author');
 const renderer=stageRenderer(display,assets,(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c},el('logo'));
 const game=prologue(store,Sound,assets),s=game.s;
 const touch=matchMedia('(pointer:coarse)').matches;
 let old='',last=0;
<<<<<<< HEAD
 document.addEventListener('visibilitychange',()=>{held.clear();last=0});
 function update(){
   let info='',key='';
   const credit=!!s.menu?.title&&s.menuAlpha>.02;
   if(author.hidden===credit)author.hidden=!credit;
   if(credit&&author.style.opacity!==String(s.menuAlpha))author.style.opacity=String(s.menuAlpha);
   if(s.menu?.title&&s.menuAlpha<.45){info=''}
   else if(s.menu){info=touch?'項目をタップ':'↑ ↓　選択　　　Space　決定';key=s.menu.back?'戻る':''}
   else if(s.mode==='play'){
     const action=s.cue?.kind==='post'?'セーブ':(s.cue?.name?'調べる（'+s.cue.name+'）':'調べる');
     info=touch?(s.cue?.name||'行き先をタップ'):innerWidth<720?'矢印　移動　／　Space　'+action:'方向キー　移動　　　Space　'+action+'　　Shift　走る　　X　メニュー';
     key='メニュー'
   }else if(s.mode==='count'&&s.number<10){
     info=touch?'タップでひとつ数える':'Space　ひとつ数える'
   }else if(s.mode==='count'&&!s.countDone){info=''}
   else if(s.typing&&s.mode==='talk'){info=touch?'タップで全文表示':'Space ／ クリックで全文表示'}
   else if(s.line||s.mode==='end'){info=touch?'タップで進む':'Space ／ クリックで進む'}
=======

 // 操作案内
 el('guide').textContent=touch
   ?'タップで移動・決定・調べる'
   :'↑↓←→ 移動 ｜ Space 調べる ｜ +Shift 走る ｜ X メニュー';

 function update(){
   let key='';
   if(s.menu?.title&&s.menuAlpha<.45){key=''}
   else if(s.menu){key=s.menu.back?'戻る':''}
   else if(s.mode==='play'){key='メニュー'}

>>>>>>> 474d515c983292734b6196d2f11c04e2fd57a5c3
   const cue=s.line?.[1]||s.menu?.rows[s.menu.index]?.[0]||'';
   let id=[key,cue,s.cue?.kind,s.cue?.id,s.mode,Sound.enabled].join('/');
   if(id===old)return;
<<<<<<< HEAD
   old=id;el('guide').textContent=info;el('menu').hidden=!key;el('menu').textContent=key;
=======
   old=id;
   el('menu').hidden=!key;
   el('menu').textContent=key;
   el('sound').textContent=Sound.enabled?'音あり':'消音';
>>>>>>> 474d515c983292734b6196d2f11c04e2fd57a5c3
   if(el('announce').textContent!==cue)el('announce').textContent=cue;
   el('talk').hidden=!touch||s.mode!=='play'||!!s.menu;
   el('talk').textContent=s.cue?.kind==='post'?'セーブ':s.cue?.to?'移動':'調べる'
 }
 function run(now){
    const dt=Math.min(.08,Math.max(0,(now-(last||now))/1000));last=now;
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
    if(!s.menu||(s.menu.title&&s.menuAlpha<.45)||e.pointerType!=='mouse')return;
    let i=renderer.hit(...point(e));if(i>=0&&!s.menu.rows[i]?.[2])s.menu.index=i
 };
 display.onpointerdown=e=>{
   if(e.button!==0)return;
   e.preventDefault();Sound.unlock();held.clear();
   const pt=point(e);
   if(s.menu?.title&&s.menuAlpha<.45)return;
   else if(s.menu){let i=renderer.hit(...pt);if(i>=0)game.choose(i)}
   else game.click(...renderer.world(...pt));
   renderer.paint(s);update()
 };
 window.onkeydown=e=>{
    if(e.target?.tagName==='A'&&e.code==='Enter')return;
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

 el('full').hidden=!document.fullscreenEnabled;
 el('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{el('full').hidden=true}};
 el('loading').hidden=true;renderer.paint(s);update();requestAnimationFrame(run)
})().catch(err=>{console.error(err);document.getElementById('loading').textContent=err?.message?.startsWith('serifu.js')?err.message:'読み込めませんでした。ZIPを展開して開いてください。'});
