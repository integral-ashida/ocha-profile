'use strict';
(async()=>{
 // 編集したセリフの誤記を、該当箇所が分かるように案内する。
 const fail=where=>{throw new Error('serifu.js の「'+where+'」を確認してください。')};
 if(typeof Kan==='undefined'||!Array.isArray(Kan['１階'])||!Array.isArray(Kan.明莉の返事))throw new Error('kan-serifu.js　の「１階」と「明莉の返事」を確認してください。');
 if(typeof Serifu==='undefined')fail('引用符・カンマ・括弧');
 for(const key of ['冒頭','合流前のてる','合流前の雑談','後ろからの声','さなと合流','合流後のてる','合流後のさな','ベンチ','あじさい','赤い花','館の前','数え終わり']){
   const section=Serifu[key];
   if(!Array.isArray(section))fail(key);
   for(const [j,line] of section.entries()){
     if(!Array.isArray(line)||line.length!==2||!['','あかり','てる','さな'].includes(line[0])||typeof line[1]!=='string')
       fail(key+' の '+(j+1)+' 行目')
   }
 }
 if(typeof Serifu.数える前!=='string')fail('数える前');
 if(!Array.isArray(Serifu.数える)||Serifu.数える.length!==10||Array.from(Serifu.数える).some(n=>typeof n!=='string'||!n.trim()))fail('数える・十行');
 const el=id=>document.getElementById(id),display=el('screen'),held=new Set();
 let store=null;try{store=localStorage}catch{}
 // 通常は個々の画像を使う。応答がない、または取得できない時だけ予備データで補う。
 // 端末の種類で序章を区切る。ウィンドウサイズやタッチ対応だけでＰＣを除外しない。
 const prologueOnly=/iPhone|iPod|iPad|Android|Windows Phone/i.test(navigator.userAgent+' '+navigator.platform)||
    (navigator.maxTouchPoints>1&&/MacIntel|Macintosh/.test(navigator.platform+' '+navigator.userAgent))||
    navigator.userAgentData?.mobile===true;
 if(prologueOnly)display.setAttribute('aria-label','窓の外は夕暮れ。タップで移動と会話。スマートフォンでは序章を遊べます。');
 const assets={},entries=Object.entries(Field.assets).filter(([k])=>!prologueOnly||(!(k in House.assets))),pending=new Map(),boot=window.madoBoot;
 let done=0,idx=0,backup=null,backupMode=new URL(location.href).searchParams.has("retry");
 const note=()=>{
    const first=pending.keys().next().value||'画像';
    boot.progress(backupMode?'画像を復元中':'読み込み中',first+' の読み込みに時間がかかっています。',done/entries.length)
 };
 function loadImage(path,url,ms){
   return new Promise((resolve,reject)=>{
     const img=new Image();pending.set(path,img);
     let finished=false;
     function settle(ok){
       if(finished)return;
       finished=true;clearTimeout(timer);clearInterval(poll);
       pending.delete(path);img.onload=img.onerror=null;
       if(ok)resolve(img);
       else{img.removeAttribute('src');reject(new Error('画像を読み込めませんでした。　'+path))}
     }
     const check=()=>{if(img.complete&&img.naturalWidth>0)settle(true)};
     const timer=setTimeout(()=>settle(false),ms),poll=setInterval(check,150);
     img.onload=()=>settle(img.naturalWidth>0);img.onerror=()=>settle(false);
     img.src=url;check()
   })
 }
 function reserve(){
    if(backup)return backup;
    backupMode=true;note();
    backup=new Promise((resolve,reject)=>{
       const node=document.createElement('script');
       function finish(){
         node.onload=node.onerror=null;clearTimeout(timer);node.remove();
         if(window.madoArt)resolve(window.madoArt);else reject(new Error('復元できませんでした'))
       }
       const timer=setTimeout(finish,11000);
       node.setAttribute('data-optional','');node.onload=node.onerror=finish;
       node.src='yunagi/reserve.js?v=yugure25r';document.head.appendChild(node)
    });
    return backup
 }
 // 通常の画像通信が全て詰まっても予備データを取りに行けるように同時取得は8件。
 async function worker(){
    while(idx<entries.length){
      const [k,path]=entries[idx++];
      if(!backupMode){
        try{assets[k]=await loadImage(path,'yunagi/'+path+'?v=yugure25r',5200)}catch(e){console.warn(e.message)}
      }
      if(!assets[k]){
         try{
           const url=(await reserve())[path];
           if(!url)throw new Error(path);
           assets[k]=await loadImage(path,url,4000)
         }catch(e){throw new Error('画像を読み込めませんでした。　'+path)}
      }
      done++;note()
    }
 }
 note();
 await Promise.all(Array.from({length:8},()=>worker()));
 if(backup){backup=null;window.madoArt=null}
 boot.progress('タイトルを準備しています');
 const author=el('author');
 const renderer=stageRenderer(display,assets,(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c},el('logo'));
 const game=prologue(store,Sound,assets,prologueOnly),s=game.s;
 const touch=prologueOnly||matchMedia('(pointer:coarse)').matches;
 let old='',last=0;
 document.addEventListener('visibilitychange',()=>{held.clear();last=0});
 function update(){
   let info='';
   const credit=!!s.menu?.title&&s.menuAlpha>.02;
   if(author.hidden===credit)author.hidden=!credit;
   if(credit&&author.style.opacity!==String(s.menuAlpha))author.style.opacity=String(s.menuAlpha);
   if(s.menu?.title&&s.menuAlpha<.45)info='';
   else if(prologueOnly&&s.menu?.title)info='タップ　決定｜スマホ版は序章まで';
   else if(prologueOnly&&s.mode==='threshold')info=s.t-s.thresholdAt>=1.35?'タップ　タイトルに戻る':'';
   else if(prologueOnly&&s.mode==='play'&&!s.menu)info='タップ　移動・調べる｜明莉をタップ　メニュー';
   else if(s.mode==='notice')info=touch?'タップ　進む':'Space　進む｜X　戻る';
   else if(s.mode==='over')info='';
   else if(s.mode==='recall')info=touch?'タップ　戻る':'Space　戻る';
   else if(s.menu?.layout==='bag')info=touch?'タップ　使う':'↑↓←→　選択｜Space　使う｜Ｅ　閉じる';
   else if(s.menu)info=touch?'タップ　決定':'↑↓　選択｜Space　決定';
   else if(s.board){
     const b=s.board.type;
     info=b==='august26'?'←→　窓を移る　｜　Space　調べる　｜　X　閉じる':b==='diary26'?'←　前の頁　｜　Space　次の頁　｜　X　閉じる':
          b==='moonPipe'?'↑↓←→　選ぶ　｜　Space　回す　｜　X　戻る':
          b==='starLoom'?'↑↓←→　選ぶ　｜　Space　回す　｜　X　戻る':
          b==='starStitch'?'↑↓←→　縫う　｜　Space　ひと針戻す　｜　X　戻る':
          b.startsWith('sun')?'↑↓　選ぶ　｜　←→　回す　｜　Space　決定　｜　X　戻る':'Space　戻る';
   }
   else if(s.exposure&&s.mode==='play')info=touch?'タップ　移動｜移動中にタップ　止まる':'↑↓←→　移動｜X　メニュー';
   else if(s.mode==='credits'&&s.t-s.creditAt>2.5)info=touch?'タップ　スキップ':'Space　スキップ';
   else if(s.rush&&s.mode==='play')info=touch?(s.autoRun?'タップ　走る':'明莉をタップ　設定から常時ダッシュ'):(s.autoRun?'↑↓←→　走る':'Shift ＋ ↑↓←→　走る')+'｜X　メニュー';
   else if(s.chase)info=touch?'タップ　移動':(s.autoRun?'↑↓←→　移動':'↑↓←→　移動｜+Shift　走る');
   else if(s.mode==='ring')info=touch?'タップ　電話に出る':'Space　電話に出る';
   else if(s.room==='supper'&&s.mode==='play'&&s.dusk.pick!=null)
      info=touch?'座らせる椅子をタップ':'↑↓←→　移動｜Space　座らせる｜X　元に戻す';
   else if(s.mode==='play')info=touch?'タップ　移動・調べる｜明莉をタップ　メニュー':'↑↓←→　移動｜Space　調べる'+(s.autoRun?'':'｜+Shift　走る')+(s.searching?'':'｜E　持ち物')+'｜X　メニュー';
   else if(s.mode==='count'&&s.number<10)info=touch?'タップ　数える':'Space　数える';
   else if(s.mode==='count'&&!s.countDone)info='';
   else if(s.line||s.mode==='end'||s.mode==='threshold'||s.mode==='goal')info=touch?'タップ　進む':'Space　進む';
   info=info.replace(/｜/g,'　｜　');
   if(s.mode==='play'&&!s.menu&&!s.line&&s.cue?.kind==='notebook'&&!s.searching&&!s.chase)info=info.replace('調べる','セーブ');
   const pack=el('pocket');
   if(pack)pack.hidden=prologueOnly||!touch||s.mode!=='play'||!!(s.rush||s.exposure||s.searching||s.chase||s.menu||s.dusk.pick!=null);
   const cue=s.mode==='notice'?'この物語はフィクションです。突然の音や光、流血表現を含みます。アイテムは自動で使用されません。':s.mode==='over'?'ゲームオーバー':prologueOnly&&s.mode==='threshold'&&s.t-s.thresholdAt>=1.35?'続きはＰＣでプレイ':s.line?.[1]||s.menu?.rows[s.menu.index]?.[0]||
      (s.mode==='goal'?Yoi.目的:s.mode==='ring'?'着信　瀬底　紗名':'');
   const id=[info,cue,s.title].join('/');
   if(id===old)return;
   old=id;el('guide').textContent=info;el('guide').style.color=s.mode==='notice'?'#fff':'';
   el('homepage').hidden=!s.title;
   if(el('announce').textContent!==cue)el('announce').textContent=cue;
 }
 // 出現の演出中に押された方向キーも、離されていなければ逃走の一歩目に使える。
 const buffering=()=>['slam','race25'].includes(s.fx?.kind);
 function clearMoves(){
   for(const code of held)if(!code.startsWith('Shift'))held.delete(code)
 }
 // 表示処理が途中で止まった場合にも、真っ黒な画面に操作を閉じ込めない。
 let errors=0;
 function run(now){
   try{frame(now);errors=0}
   catch(e){
     console.error(e);last=0;held.clear();
     if(++errors<=2){requestAnimationFrame(run);return}
     if(!s.title){
       try{
         game.home();s.hint='画面を復帰しました　つづきから再開できます';s.hintEnd=s.t+6;
         renderer.paint(s);update();errors=0;requestAnimationFrame(run);return
       }catch(err){console.error(err)}
     }
     const panel=el('loading');panel.hidden=false;panel.style.display='block';
     el('progress').textContent='画面を表示できませんでした';
     el('retry').hidden=false
   }
 }
 function frame(now){
    const dt=Math.min(.08,Math.max(0,(now-(last||now))/1000));last=now;
    if(!document.hidden){
      if((s.mode!=='play'&&!s.changing&&!buffering())||s.menu)clearMoves();
      const axis=(k,n)=>Number(held.has(k)||held.has(n));
      const x=axis('ArrowRight','KeyD')-axis('ArrowLeft','KeyA'),y=axis('ArrowDown','KeyS')-axis('ArrowUp','KeyW');
      game.tick(dt,x,y,!!axis('ShiftLeft','ShiftRight'));
      const tv=s.room==='playroom'&&s.examined['playroom/tv']%2===1;
      Sound.tick(dt,!!s.menu&&!s.title&&!s.menu.name.endsWith("の人形"),tv);renderer.paint(s);update()
    }
    requestAnimationFrame(run)
 }
 function point(e){
    let r=display.getBoundingClientRect();
    return [(e.clientX-r.left)*1248/r.width,(e.clientY-r.top)*936/r.height]
 }
 const bagButton=el('pocket');
 if(bagButton)bagButton.onclick=()=>{Sound.unlock();clearMoves();game.inventory();renderer.paint(s);update()};
 display.addEventListener('wheel',e=>{
    if(s.menu?.layout!=='bag'||s.menu.items.length<=13||!e.deltaY)return;
    e.preventDefault();Pocket.scroll(s.menu,e.deltaY);renderer.paint(s);update()
 },{passive:false});
 display.onpointermove=e=>{
    if(!s.menu||(s.menu.title&&s.menuAlpha<.45)||e.pointerType!=='mouse')return;
    let i=renderer.hit(...point(e));if(i>=0&&!s.menu.rows[i]?.[2])s.menu.index=i
 };
 display.onpointerdown=e=>{
   if(e.button!==0)return;
   e.preventDefault();Sound.unlock();clearMoves();
   const pt=point(e);
   if(s.menu?.title&&s.menuAlpha<.45)return;

   else if(s.board){
     let b=s.board;
     if(b.type.startsWith('star'))game.boardKey(Star26.hit(s,...pt));
     else if(b.type==='august26')game.boardKey(pt[0]<269?'left':b.i===2?'ok':'right');
     else if(b.type==='diary26')game.boardKey(pt[0]<364?'left':'ok');
     else if(b.type.startsWith('sun')||b.type==='moonPipe')game.boardKey(pt[0]<402?'left':pt[0]>846?'right':pt[1]<260?'up':pt[1]>676?'down':'ok');
     else game.boardKey('ok')
   }
   else if(s.menu){let i=renderer.hit(...pt);if(i>=0)game.choose(i)}
   else{
     const [x,y]=renderer.world(...pt),p=s.kids[0];
     const atFeet=s.room==='supper'&&s.dusk.turned&&!s.dusk.key&&House.hit(House.rooms.supper,x,y,assets,s)?.id==='floorKey';
     if(s.exposure&&s.route.length){s.route.length=0;game.click(p.x,p.y)}
     else if(touch&&s.mode==='play'&&p&&!atFeet&&Math.abs(x-p.x)<13&&y>=p.y-32&&y<=p.y+3)game.pause();
     else game.click(x,y)
   }
   renderer.paint(s);update()
 };
 window.onkeydown=e=>{
    if(e.target?.tagName==='A'&&e.code==='Enter')return;
    if(e.ctrlKey||e.metaKey||e.altKey||!(/^(Arrow(Left|Right|Up|Down)|Shift(Left|Right)|Key[WASDZMXFE]|Space|Enter|Escape|Backspace)$/.test(e.code)))return;
    e.preventDefault();if(e.repeat)return;Sound.unlock();
    const k=e.code;
    if(s.board){
      const a={Space:'ok',Enter:'ok',KeyZ:'ok',KeyX:'back',Escape:'back',Backspace:'back',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyA:'left',KeyD:'right',KeyS:'down',KeyW:'up'}[k];
      if(a)game.boardKey(a);return
    }
    if(k==='KeyE'){clearMoves();game.inventory();return}
    if(k.startsWith('Shift'))held.add(k);
    else if(k==='KeyM')Sound.toggle();
    else if(k==='KeyF')el('full').click();
    else if(['Escape','KeyX','Backspace'].includes(k))game.pause();
    else if(['Space','Enter','KeyZ'].includes(k))game.interact();

    else if(s.menu){if(!k.startsWith('Shift'))game.moveMenu(['ArrowUp','KeyW','ArrowLeft','KeyA'].includes(k)?-1:1,['ArrowUp','ArrowDown','KeyW','KeyS'].includes(k))}
    else if(s.mode==='play'||s.changing||buffering())held.add(k)
 };
 window.onkeyup=e=>held.delete(e.code);
 window.onblur=()=>held.clear();
 el('full').hidden=!document.fullscreenEnabled;
 el('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{el('full').hidden=true}};
 renderer.paint(s);update();requestAnimationFrame(run);window.madoBoot.finish()
})().catch(err=>{
 console.error(err);
 const msg=err&&err.message||'';
 window.madoBoot.fail(/^((kan-)?serifu\.js|画像)/.test(msg)?msg:'ゲームの起動に失敗しました。もう一度お試しください。')
});
