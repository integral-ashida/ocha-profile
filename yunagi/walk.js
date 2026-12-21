'use strict';
// 進行と移動。背景描画、音、操作ボタンからは独立させる。
function fullWidth(text){
 return String(text).replace(/[｡-ﾟ]+/g,m=>m.normalize('NFKC')).replace(/[ \t]/g,'　').replace(/[!-~]/g,c=>String.fromCharCode(c.charCodeAt(0)+0xfee0))
}
function prologue(store,audio,images={},prologueOnly=false){
 const D=Serifu;
 // 表示幅を超える文章を２行ずつに区切る。句読点が行頭に残らないよう調整。
 function pages([name,text]){
   text=fullWidth(text);
   const id=name?['あかり','てる','さな'].indexOf(name):null;
   const lines=[],limit=name?21:23;
   for(const line of text.split('\n')){
     const chars=Array.from(line);
     while(chars.length>limit){
       let end=limit;
       if('、。！？…」』）'.includes(chars[end]))end++;
       if('「『（'.includes(chars[end-1]))end--;
       lines.push(chars.splice(0,end).join(''))
     }
     lines.push(chars.join(''))
   }
   const out=[];
   while(lines.length)out.push([id,lines.splice(0,2).join('\n')]);
   return out
 }
 const {path,spots,gx}=Field;
 const pace=running=>running?141:60;
 const blocked=(x,y)=>s.room?House.blocked(map(),x,y)||(s.room==='foyer'&&s.found&&!s.dusk.called&&Math.hypot(x-House.meet.x,y-House.meet.y)<14):Field.blocked(x,y);
 const len=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const face=(a,b)=>Math.abs(a.x-b.x)>Math.abs(a.y-b.y)?(b.x>a.x?'right':'left'):(b.y>a.y?'down':'up');
 const actor=(id,x,y,dir='up')=>({id,x,y,dir,go:false,distance:0,alpha:1});
 const clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),smooth=u=>u*u*(3-2*u);
 const s={prologueOnly,thresholdAt:0,title:true,kids:[],cam:{x:320,y:240},door:0,birds:[null,null],t:0,fade:0,logo:0,mode:'title',menu:null,line:null,route:[],flag:0,hint:'',hintEnd:0};
 const dashKey='mado.dash';
 s.autoRun=false;
 try{s.autoRun=store.getItem(dashKey)==='on'}catch{}
 let callback=null,anim=null,trail=[],target=null,after=0;
 const hero=()=>s.kids[0],key=n=>'mado.prologue4.'+n;
 const read=n=>{if(prologueOnly)return null;try{let data=JSON.parse(store.getItem(key(n)));
   if(data?.room && data.layout<=25 && data.dusk){
      const d=data.dusk;
      if(['court','porch25','dressing25','run25','twins25'].includes(data.room)){
         data.room='court';data.kids=[actor(0,364,165,'up')];data.trail=[{x:364,y:165}];
         Object.assign(d,{rescued:false,returned:false,sealed:false,latch25:false,mirror25:false,seenCourtyard:true});
      }
      if(d.star||d.starSet)Object.assign(d,{starGold:true,starSilver:true,starReady:true,starWoven:true});
      if(d.sun||d.sunSet)Object.assign(d,{sunWingDone:true,sunFlowerDone:true,sunBoth:true});
      if(d.drain||d.luna||d.lunaSet)Object.assign(d,{drain:true,moonTap:3});
   }
   if(data?.room && data.layout>=16 && data.layout<25 && !House.rooms[data.room]){
      // 後半の地形が変わった記録は新しい三階の自由帳へ。元データは保存操作まで書き換えない。
      data.room='rose';data.layout=25;data.kids=[actor(0,93,185)];data.trail=[{x:93,y:185}];
      data.dusk={called:true,calledOut:true,open:true,key:true,cap:true,unlocked:true,seats:[1,2,0],turned:true,gone:true,
        seen:{},met:true,callDone:true,safe:true,heard:true,up:true,pick:null,mealReturns:data.dusk?.mealReturns===1?1:0,relocated:true}
   }
   // 第１６～１８版の別館のセーブは、同じ進行度で安全な広間に戻す。
   if(data?.room&&[16,17,18].includes(data.layout)&&
      (!House.rooms[data.room]||House.rooms[data.room].shadow)&&data.room!=='passage'){
      data.room='atrium';data.kids=[actor(0,310,193,'up')];data.trail=[{x:310,y:193}];
      data.dusk={...data.dusk,called:true,calledOut:true,open:true,pick:null}
   }
   // 以前の版で既に上ってきた階に、取りに戻れない必需品を残さない。
   if(data?.room&&data.layout<=26&&data.dusk){
      const d=data.dusk,m=House.rooms[data.room];
      if(m?.floor>=3||m?.key==='spine'){
        Object.assign(d,{vines27:true,wheel27:true,match27:true,gloves27:true,pluck27:3,tufts27:3});
      }
      if(m?.floor===3)d.paste27=true;
      if(m?.floor===4)Object.assign(d,{pearlPaid27:true,replica27:true,paste27:false});
   }
   if(data?.room&&![16,17,18,19,20,21,22,23,24,25,26,27].includes(data.layout)&&(!House.rooms[data.room]||House.rooms[data.room].shadow)){
     data.room='foyer';data.kids=[actor(0,104,131,'up')];data.trail=[{x:104,y:131}];data.found=true;
     data.dusk={called:true,calledOut:true,open:false}
   }
   return data&&data.kids?.length>=1&&(!data.room||House.rooms[data.room])&&data.trail?.length?data:null}catch{return null}};
 const saved=()=>[1,2,3].some(n=>read(n));
 function message(text,duration=2){s.hint=fullWidth(text);s.hintEnd=s.t+duration}
 function save(n){
  if(prologueOnly)return;
  if(![1,2,3].includes(n)||!(s.room?map().items.some(o=>o.kind==='notebook'&&House.distance(hero(),o)<=23):nearby()?.kind==='post'))return;
  try{
    const {kids,birds,joined,talks,clues}=s;
    store.setItem(key(n),JSON.stringify({layout:27,dusk:s.dusk,room:s.room,found:s.found,examined:s.examined,searched:s.searched,kids,trail,birds:birds.map(a=>a===null?null:-5),joined,talks,clues,date:Date.now()}));
    if(n){message('記録　'+n+'　に保存しました。');audio.write()}
  }catch{if(n)message('このブラウザには保存できません。')}
 }
 function inactive(){
  s.route=[];target=null;s.kids.forEach(a=>a.go=false);
  
 }
 // 会話の進行と、文字の表示を分けて管理する。時間は秒。
 const interval=.052;
 const graphemes=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ja',{granularity:'grapheme'}):null;
 let glyphs=[],cursor=0,printAt=0;
 function show(line,keep=false){
   line=[line[0],fullWidth(line[1])];
   const earlier=keep&&s.line?s.line[1]:'';
   s.line=line;
   const text=line[1];
   s.visible=earlier&&text.startsWith(earlier)?earlier:'';
   const rest=text.slice(s.visible.length);
   glyphs=graphemes?Array.from(graphemes.segment(rest),a=>a.segment):Array.from(rest);
   cursor=0;printAt=s.t+.035;s.typing=glyphs.length>0
 }
 function print(){
   while(s.typing&&s.t>=printAt){
     const ch=glyphs[cursor++];s.visible+=ch;
     s.typing=cursor<glyphs.length;
     const pause=/[。！？!?]/.test(ch)?.21:ch==='…'?.175:ch==='\n'?.105:/[、，　 ]/.test(ch)?.095:0;
     printAt+=(s.mode==='count'?.046:interval)+pause
   }
 }
 function mode(m){s.mode=m;inactive();s.line=null;s.typing=false;s.visible='';after=s.t+.12}
 function msgList(arr,next){
   let q=arr.flatMap(pages);
   function pop(){
     if(!q.length){s.line=null;callback=null;next();return}
     mode('talk');show(q.shift());callback=pop
   }
   pop()
 }
 function tween(sec,draw,next){mode('scene');anim={sec,draw,next,time:0};draw(0)}
 function transition(to,sec,next){const a=s.fade;tween(sec,u=>s.fade=a+(to-a)*smooth(u),next)}
 function play(){mode('play');s.cue=nearby()}
 let titleTime=0;
 function titleStep(dt){
   titleTime+=dt;
   s.logo=.8+.2*smooth(clamp(titleTime/.52,0,1));
   s.menuAlpha=1
 }
 // 一度見た結末だけ見返せる。進行セーブと分け、アルバムで遊んでもゲームは上書きしない。
 const viewed=new Set(),caps=new Map();
 for(const id of Object.keys(Story.endings)){
   try{if(store.getItem('mado.end26.'+id)==='1')viewed.add(id)}catch{}
 }
 function gallery(){
   const last=s.ending;
   s.cine=null;s.ending=null;s.still=0;s.fx=null;s.title=true;s.fade=0;
   mode('title');titleTime=4;titleStep(0);audio.room(true);
   const rows=Object.entries(Story.endings).map(([id,[name,num]])=>[
     num+'　　'+(viewed.has(id)?name:'未開封'),()=>recall(id),!viewed.has(id)
   ]);
   menu('アルバム',[...rows,['戻る',home]],home);
   if(last)s.menu.index=Object.keys(Story.endings).indexOf(last)
 }
 function recall(id){
   close();mode('recall');s.title=false;s.logo=0;s.still=0;s.ending=id;s.rememberAt=s.t;
   let hat=caps.get(id);
   if(hat==null)try{hat=store.getItem('mado.hat26.'+id)!=='0'}catch{hat=true}
   s.dusk.rescued=true;s.dusk.returned=hat;
   s.cine={cut:id==='bad'?'window':'home',ending:id,u:0};
   audio.effect('turnpage');audio.score(id==='true'?'last':'wrong')
 }
 function recollect(){s.cine.u=Math.min(1,(s.t-s.rememberAt)/8)}
 function home(){
   const returning=s.title&&!!s.menu;
   titleTime=returning?4:0;
   resetInside();s.title=true;s.fade=0;s.logo=0;s.hint='';s.door=0;s.kids=[];s.menu=null;
   mode('title');titleStep(0);audio.room(true);
   if(prologueOnly){
      const rows=[['はじめから',()=>begin()],['つづきから',null,true],['設定',()=>settings(home)]];
      menu('',rows,null,true);return
   }
   menu('',[['はじめから',()=>begin()],['つづきから',()=>slots(false,home),!saved()],['設定',()=>settings(home)],...(viewed.size?[['アルバム',gallery]]:[])],null,true)
 }
 function menu(name,rows,back,title=false,layout=''){
    rows=rows.map(([label,fn,off])=>[fullWidth(label),fn,off]);
    inactive();s.menu={name,rows,back,title,layout,index:rows.findIndex(r=>!r[2])}
 }
 function close(){s.menu=null;inactive()}
 function settings(back){
   menu('設定',[['音　　'+(audio.enabled?'あり':'なし'),()=>{audio.toggle();settings(back)}],
     ['常時ダッシュ　　'+(s.autoRun?'ＯＮ':'ＯＦＦ'),()=>{
       s.autoRun=!s.autoRun;
       try{store.setItem(dashKey,s.autoRun?'on':'off')}catch{}
       settings(back);s.menu.index=1
     }],['戻る',back]],back)
 }
 function spotsave(d){
   if(!d)return null;
   const t=new Date(d.date),pad=n=>String(n).padStart(2,'0');
   const date=Number.isFinite(t.getTime())?t.getFullYear()+'/'+(t.getMonth()+1)+'/'+t.getDate()+'　'+pad(t.getHours())+':'+pad(t.getMinutes()):'日時不明';
   return {place:d.room?House.rooms[d.room].name:'森の小道　門の前',date}
 }
 function gameOver(){
   audio.hunt(false);audio.score('hush');audio.effect('gameover');
   close();anim=null;callback=null;mode('over');
   Object.assign(s,{fade:1,fx:null,board:null,cine:null,chase:null,rush:null,searching:null,exposure:null,hint:'',changing:false,overAt:s.t});
 }
 function deathSlots(){
   mode('caught');slots(false,home);
   const m=s.menu;
   m.name=saved()?'セーブデータを選ぶ':'セーブデータがありません';
   m.rows[3][0]='タイトル画面へ';
   let best=-1;
   for(let i=0;i<3;i++){
     const rec=read(i+1);
     if(rec&&Number(rec.date)>best){best=Number(rec.date);m.index=i}
   }
 }
 function slots(write,back){
   if(prologueOnly)return;
   const rows=[],files=[];
   for(let n=1;n<=3;n++){
     const d=read(n),f=spotsave(d),title='記録　'+n;
     files.push(f);
     const run=()=>{close();if(write){save(n);play()}else begin(d)};
     const cancel=()=>{slots(true,back);s.menu.index=n-1};
     rows.push([title+'　'+(d?f.place+'　'+f.date:'空き'),()=>{
       if(write&&d)menu('上書きしますか？',[['上書きする',run],['戻る',cancel]],cancel);else run()
     },!d&&!write])
   }
   rows.push(['戻る',back]);menu(write?(s.room?'自由帳に記録を残す':'ポストに記録を残す'):'つづきから',rows,back,false,'records');
   s.menu.files=files
 }
  // 持ち物は進行フラグから毎回組み直す。旧版で拾ったものも同じ場所で使える。
 function belongings(){
   const d=s.dusk,list=[];
   function item(id,name,desc){list.push({id,name,desc})}
   if(d.cap&&!d.returned)item('cap','てるの帽子','緑色の野球帽。つばの裏に　てるの名前。\n大事なものだから　手渡してあげよう。');
   if(d.key&&!d.unlocked)item('key','階段室の鍵','食堂で拾った小さな鍵。\n「階段室」と彫ってある。');
   for(const [id,mark] of [['luna','月'],['sun','太陽'],['star','星']]){
      if(d[id]&&!d[id+'Set'])item(id,mark+'のガラス','光に透ける　'+mark+'の形のガラス。\n３階の大窓と　同じ縁取り。')
   }
   if(d.paste27)item('paste27','ガラスの耳飾り','金のかぎに　白いガラスが下がっている。\n角度を変えると　青く光る。');
   if(d.pearl27)item('pearl27','真珠の耳飾り','女性の肖像画についていた。\nほんのり桜色の　ひと粒の真珠。');
   if(d.deskKey&&!d.caseOpen)item('deskKey','小箱の鍵','木札に「工作室」と焼き印がある。');
   if(d.latch25&&!d.rescued)item('latch25','窓の取っ手','真鍮の取っ手。裏に　小さな四角い突起。');
   if(d.mirror25&&!d.sealed)item('mirror25','手鏡','背中に浅い傷がある。\n丸い台に立てられそう。');
   if(d.match27&&!d.vines27)item('match27','マッチ','小さな赤い箱。まだ何本も残っている。');
   if(d.pluck27>(d.tufts27||0)&&!d.vines27)item('wool27','アルパカの毛　'+'０１２３'[d.pluck27-(d.tufts27||0)]+'房','指にくっつく。松やにの匂いだ。');
   if(d.gloves27&&!d.wheel27)item('gloves27','革手袋','厚い革を二枚重ねて縫ってある。');
   item('phone','スマートフォン',d.callDone?'最後の着信　瀬底　紗名\n圏外。':'青い海の写真を待ち受けにしている。');
   return list
 }
 function inventory(){
   if(prologueOnly)return;
   if(s.menu?.layout==='bag'){close();return}
   if(s.mode!=='play'||s.menu||s.searching||s.chase||s.rush||s.dusk.pick!=null)return;
   const items=belongings(),dest=nearby();
   const rows=items.map(it=>[it.name,()=>{close();use(it.id,dest)}]);
   rows.push(['戻る',close]);items.push({id:'back',desc:''});
   menu('持ち物',rows,close,false,'bag');s.menu.items=items;
   s.menu.index=0;audio.rustle()
 }
 function use(id,o){
   if((id==='pearl27'||id==='paste27')&&pearlUse27(id,o))return;
   if(gardenUse27(id,o,s.dusk))return;
   const d=s.dusk,k=o?.id;
   if(id==='key'&&s.room==='atrium'&&k==='pantry')return stairDoor(o,true);
   if(id==='key')return narrate('「階段室」って彫ってある。');
   if(['star','luna','sun'].includes(id)&&k==='westRose')return setPiece(id);
   if(id==='deskKey'&&k==='case26'){
      audio.effect('lockClick');d.caseOpen=d.latch25=true;
      return cut25('box26',.85,[[.46,'metal',.72]],()=>narrate('窓の取っ手を　入手した！'))
   }
   if(id==='latch25'&&k==='lockWindow')return unseal();
   if(id==='mirror25'&&k==='lastGlass'&&d.dawn27)return narrate('もう　朝の庭しか映っていない。');
   if(id==='mirror25'&&k==='lastGlass')return trap();
   if(id==='cap'&&d.rescued&&!d.returned&&s.kids[1]&&len(hero(),s.kids[1])<=50){
      d.returned=true;audio.rustle();s.kids[1].dir=face(s.kids[1],hero());
      return msgList([['てる','……ありがと。']],play)
   }
   if(id==='phone'){
      if(d.called)return narrate('圏外だ。');
      return narrate('お母さんからのメッセージだ\n「お昼までには帰ってね」')
   }
   const item=belongings().find(it=>it.id===id);
   if(item)narrate(item.desc);else play()
 }
 function pause(){
   if(s.mode==='notice')return home();
   if(s.mode==='threshold'&&prologueOnly)return entrance();
   if(s.mode==='recall')return gallery();
   if(s.board)return boardKey('back');
   if(s.menu){s.menu.back?.();return}
   if(s.room==='supper'&&s.dusk.pick!=null&&s.mode==='play'){s.dusk.pick=null;audio.rustle();return}
   if(s.mode==='end'){home();return}
   if(s.mode!=='play')return;
   if(prologueOnly){menu('ひとやすみ',[['ゲームに戻る',close],['設定',()=>settings(pauseMenu)],['タイトル画面へ',()=>menu('タイトルに戻りますか？',[['戻る',pauseMenu],['タイトル画面へ',home]],pauseMenu)]],close,false,'rest');return}
   menu('ひとやすみ',[
     ['ゲームに戻る',close],['持ち物',()=>{close();inventory()},!!(s.searching||s.chase||s.exposure||s.rush)],['ロード',()=>slots(false,pauseMenu),!saved()],['設定',()=>settings(pauseMenu)],
     ['タイトル画面へ',()=>menu('記録せずに戻りますか？',[['戻る',pauseMenu],['タイトル画面へ',home]],pauseMenu)]
   ],close,false,'rest')
 }
 function pauseMenu(){close();pause()}
 function choose(i=s.menu?.index){
    if(s.menu?.title&&s.menuAlpha<.45)return;
    let r=s.menu?.rows[i];if(!r||r[2])return;audio.tickle();r[1]()
 }
 function moveMenu(d,vertical=false){
   let m=s.menu;if(!m||m.title&&s.menuAlpha<.45)return;
   if(m.layout==='bag'&&vertical){m.index=Pocket.move(m,d);audio.tickle();return}
   do m.index=(m.index+d+m.rows.length)%m.rows.length;while(m.rows[m.index][2]);audio.tickle()
 }
 function begin(data,ack=false){
   if(!data&&!ack){
     close();resetInside();s.title=false;s.fade=s.logo=s.door=0;s.hint='';s.cue=null;
     mode('notice');return
   }
   if(prologueOnly&&data)return home();
   close();resetInside();s.title=false;s.fade=1;s.logo=0;s.door=0;s.hint='';s.cue=null;
   audio.room(false);s.birds=[null,null];s.joined=false;s.talks=[0,0,0];s.clues={};s.kids=[actor(0,path(1082),1082),actor(1,path(1082),1116)];
   if(data){for(let k of ['kids','birds','joined','talks','clues'])s[k]=data[k];trail=data.trail;
      if(data.room){s.room=data.room;s.found=data.found;s.examined=data.examined||{};s.searched=data.searched||{};
        // 配置変更より前の記録を読み込むときも、解いた仕掛けや取得した鍵を維持する。
        if([17,18,19,20,21,22,23,24,25,26,27].includes(data.layout)){
          Object.assign(s.dusk,data.dusk||{});
          // 旧版の入室回数では食前と食後が区別できないため、食後の再訪を新たに数える。
          delete s.dusk.mealTrips;
          s.dusk.mealReturns=s.dusk.key&&s.dusk.mealReturns===1?1:0;
          if(data.layout<25&&s.room==='spine'){s.kids=[actor(0,55,465)];resetTrail()}
        }
        else if(data.layout===16){
          const old=data.dusk||{},d=s.dusk;
          // 旧版の表階段と別館のイベントフラグを新しい状態へ対応させる。
          for(const k of ['called','calledOut','open','seats','turned','key','unlocked','seen','closet','safe','cap'])
            if(old[k]!==undefined)d[k]=old[k];
          if(d.key)d.gone=true;
          if(d.safe)Object.assign(d,{cap:true,met:true,callDone:true,covered:true});
          if(d.closet)d.met=true;
        }
        else if(map().shadow){
          s.room='foyer';s.found=true;s.kids=[actor(0,104,131,'up')];resetTrail();
          Object.assign(s.dusk,{called:true,calledOut:true,open:false})
        }else{
          const d=data.dusk||{};
          Object.assign(s.dusk,{called:!!d.called,calledOut:!!d.calledOut,open:!!d.open})
        }
        if(map().shadow){
          const d=s.dusk;
          if(data.layout<19&&d.unlocked)d.key=true;
          if(data.layout<19&&d.key)Object.assign(d,{turned:true,gone:true,seats:[1,2,0]});
          if(d.safe)Object.assign(d,{called:true,calledOut:true,key:true,unlocked:true,cap:true,met:true,callDone:true});
          if(s.room==='passage'&&blocked(hero().x,hero().y)){hero().x=57;hero().y=315}
          s.kids=[{...hero(),id:0,alpha:1}];resetTrail()
        }
        if(blocked(hero().x,hero().y)){
          const book=map().items.find(o=>o.kind==='notebook');
          if(book){s.kids=[actor(0,book.x,book.y+16,'up')];resetTrail()}
        }
        audio.wing(!!map().shadow);
        s.roomLabel='';s.labelUntil=0;audio.inside();if(s.dusk.called)audio.below(true);
        if(s.room==='supper')mealMusic();
        if(map().shadow&&s.dusk.callDone&&!s.dusk.safe){
          audio.score('dread')
        }}
   }
   else resetTrail();
   if(s.room==='kiln27')inWorkshop27();
   if(data?.room){resumeScore();if(s.dusk.rescued)brother()}
   s.endAlpha=0;s.cam={x:hero().x,y:hero().y-10};
   transition(0,.72,()=>{
     if(data){if(s.dusk.relocated){delete s.dusk.relocated;message('旧版の記録　３階の大窓から再開します',3.8)}play();return}
     msgList(D.冒頭,play)
   })
 }
 // 通った道を短い線分で保存し、同じ道を一人ずつ、34ドットずつ遅れて歩かせる。
 function resetTrail(){trail=s.kids.map(({x,y})=>({x,y}))}
 function remember(){
   const a=hero(),pt={x:a.x,y:a.y};
   if(trail.length>1&&len(trail[0],trail[1])<2.5)trail[0]=pt;else trail.unshift(pt);
   if(trail.length>110)trail.length=110
 }
 function previous(d){
   let a=trail[0];for(let i=1;i<trail.length;i++){
      const b=trail[i],n=len(a,b);
      if(n>0&&n>=d)return {x:a.x+(b.x-a.x)*d/n,y:a.y+(b.y-a.y)*d/n};
      d-=n;a=b
   }
   return a
 }
 let dashing=false;
 function step(a,b,sound=true){
   let dist=len(a,b);if(dist<.02){a.go=false;return}
   const run=dashing&&s.mode==='play',stride=run?28:14;
   let foot=Math.floor(a.distance/stride);
   a.dir=face(a,b);a.distance+=dist;a.go=true;a.x=b.x;a.y=b.y;
   if(sound&&Math.floor(a.distance/stride)!==foot){
     const level=a.id===0?(s.room?.63:.70):.26;
     audio.step(s.room?'wood':'path',level*(run?.53:1))
   }
 }
 function follow(lastTravel){
   remember();
   for(let i=1;i<s.kids.length;i++){
     let a=s.kids[i],v=previous(34*i);
     // 折り返しで前の子と重なる場合、道が空いている側に半歩よける。
     for(let j=0;j<i;j++){
       const b=s.kids[j],d=len(v,b);
       if(d>=28)continue;
       const h=previous(34*i-4),dx=h.x-v.x,dy=h.y-v.y,l=Math.hypot(dx,dy)||1;
       const side=a.side||1,shift=18*(1-smooth(d/28));
       for(let sign of [side,-side]){
         let u={x:v.x-sign*dy/l*shift,y:v.y+sign*dx/l*shift};
         if(clear(v,u)){a.side=sign;v=u;break}
       }
     }
     const dl=len(a,v),limit=lastTravel*1.6;
     if(dl>limit)v={x:a.x+(v.x-a.x)*limit/dl,y:a.y+(v.y-a.y)*limit/dl};
     if(clear(a,v))step(a,v);
     else step(a,previous(34*i))
   }
 }
 function followCam(dt){
    const p=hero(),k=1-Math.exp(-dt*9);
    s.cam.x+=(p.x-s.cam.x)*k;s.cam.y+=(p.y-10-s.cam.y)*k
 }
 // 直線移動できないときは4ドットの格子で障害物をよける。
 function clear(a,b){
    const n=Math.ceil(len(a,b)/2);
    for(let i=1;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;
    return true
 }
 function route(a,b){
    if(clear(a,b))return [b];
    const seen=new Set(),q=[{x:a.x,y:a.y}],dirs=[[0,-4],[0,4],[4,0],[-4,0],[4,-4],[-4,-4],[4,4],[-4,4]];
    let near=q[0],best=len(a,b);
    for(let i=0;i<q.length&&i<28500;i++){
      let u=q[i],d=len(u,b);if(d<best){near=u;best=d}
      if(d<4)break;
      for(let [dx,dy] of dirs){
        let x=u.x+dx,y=u.y+dy,id=Math.round(y)*1000+Math.round(x);
        if(seen.has(id))continue;
        if(dx&&dy&&(blocked(x,u.y)||blocked(u.x,y)))continue;
        seen.add(id);
        if(blocked(x,y))continue;
        q.push({x,y,prev:u})
      }
    }
    let arr=[];for(let w=near;w.prev;w=w.prev)arr.unshift({x:w.x,y:w.y});
    const out=[];let from=a;
    while(arr.length){let i=arr.length-1;while(i>0&&!clear(from,arr[i]))i--;out.push(arr[i]);from=arr[i];arr.splice(0,i+1)}
    if(best<5&&clear(from,b))out.push(b);return out
 }
 function to(a,b,speed){
    let list=route(a,b),v=0;
    for(let q of list){v+=len(a,q);a=q}
    return {list,speed,length:v}
 }
 function progress(a,path,d){
    while(path.length&&d>0){
       const b=path[0],l=len(a,b);
       if(l<=d){step(a,b);path.shift();d-=l}
       else{step(a,{x:a.x+(b.x-a.x)*d/l,y:a.y+(b.y-a.y)*d/l});d=0}
    }
 }
 function positions(points,speed,duration,next,camY){
    const plans=points.map((b,i)=>b?to(s.kids[i],b,speed):null);
    const sec=Math.max(duration,...plans.map(p=>p?p.length/p.speed:0));
    if(camY==null)camY=points[0].y-13;
    const origin={...s.cam};let last=0;
    tween(sec,u=>{
      for(let [i,p] of plans.entries())if(p){
        let a=s.kids[i];if(p.list.length)progress(a,p.list,p.speed*(u-last)*sec+.001);
        if(!p.list.length)a.go=false
      }
      last=u;s.cam.x=origin.x+(points[0].x-origin.x)*smooth(u);
      s.cam.y=origin.y+(camY-origin.y)*smooth(u)
    },next)
 }
 function meet(){
   const a=hero(),b=s.kids[1],y=a.y;
   a.dir='down';b.dir='up';
   msgList(D.合流前の雑談,()=>{
     waitFor(.28,()=>{
       b.dir='down';msgList(D.後ろからの声,()=>{
     const x=path(y),ny=y+181;
     let n=actor(2,path(ny),ny);s.kids.push(n);
     positions([{x:x-18,y},{x:x+18,y:y+11},{x:path(y+52),y:y+52}],pace(false),1.85,()=>{
       a.dir=b.dir='down';n.dir='up';
       msgList(D.さなと合流,()=>{
         positions([{x,y},{x,y:y+34},{x,y:y+68}],52,.57,()=>{
            s.joined=true;s.talks[1]=0;for(let c of s.kids)c.dir='up';resetTrail();play()
         },y-10)
       })
     },y+30)
   })})})
 }
 function companion(a){
   const p=hero(),dir=p.dir;let n=s.talks[a.id]++;
   p.dir=face(p,a);a.dir=face(a,p);
   const words=a.id===1?(s.joined?D.合流後のてる:D.合流前のてる):D.合流後のさな;
   if(!words.length){p.dir=dir;return}
   msgList([words[n%words.length]],()=>{p.dir=dir;play()})
 }
 function check(o){
   if(!o)return;
   if(s.room)return examine(o);
   if(typeof o.id==='number')return companion(o);
   if(o.kind==='post')return prologueOnly?msgList([['','古いポストだ　中は空っぽだ']],play):slots(true,close);
   const lines={bench:D.ベンチ,flowers:D.あじさい,red:D.赤い花}[o.kind];
   if(!lines?.length)return;
   let i=s.clues[o.kind]||0;s.clues[o.kind]=i+1;
   msgList([lines[Math.min(lines.length-1,i)]],play)
 }
 function nearby(){
   if(s.room)return houseNear();
   let p=hero(),obj=spots.find(o=>len(p,o)<o.w+17);
   let party=s.kids.slice(1).filter(k=>len(p,k)<45);
   return obj||party.find(k=>face(p,k)===p.dir)||party[0]||s.kids.slice(1).find(k=>len(p,k)<75)
 }
 function interact(){
    if(s.mode==='notice')return begin(null,true);
    if(s.menu)return choose();
    if(s.mode==='over'){if(s.t-s.overAt>.68)deathSlots();return}
    if(s.mode==='count')return countNext();
    if(s.mode==='talk'&&s.typing){
      s.visible=s.line[1];s.typing=false;after=s.t;return
    }
    if(s.board)return boardKey('ok');
    if(s.mode==='credits'){if(s.t-s.creditAt>2.5)finishCard();return}
    if(s.t<after)return;
    if(s.mode==='recall')return gallery();
    if(s.mode==='ring')return pickUp();
    if(s.mode==='goal'){
      s.fx=null;audio.score('dread');
      hero().dir='down';return play()
    }
    if(s.chase||s.rush)return;
    if(s.mode==='threshold')return entrance();
    if(s.mode==='end')return home();
    if(s.mode==='talk'){callback();return}
    if(s.mode==='play'){inactive();check(nearby())}
 }
 function click(x,y){
   if(s.exposure&&!s.menu&&s.mode==='play'&&s.route.length&&s.exposure.warn){s.route=[];target=null;return}
   if(s.chase&&!s.menu){if(x<hero().x){s.route=[{x:63,y:150}];target=null}return}
   if(s.menu)return;
   if(s.mode!=='play')return interact();
   if(s.room)return indoorClick(x,y);
   if(hero().y>=1075&&y>hero().y+18&&Math.abs(x-hero().x)<65&&!(Math.abs(x-s.kids[1].x)<13&&y<s.kids[1].y+5&&y>s.kids[1].y-33))return boundary();
   const a=hero(),obj=spots.find(o=>Math.abs(x-o.x)<o.w+6&&y>=o.y-40&&y<=o.y+7);
   const member=s.kids.slice(1).find(k=>Math.abs(x-k.x)<13&&y>k.y-33&&y<k.y+5);
   if(member)return check(member);
   if(obj&&len(a,obj)<obj.w+17)return check(obj);
   if(obj){x=obj.x;y=obj.y+obj.h+10}
   if(y<317)y=317;
   if(y===317)x=320;
   s.route=route(a,{x,y});target=obj;
 }
 function boundary(){
   s.backLock=true;hero().dir='down';
   msgList(Kan.引き返す,()=>{hero().dir='up';play()})
 }
 function moving(dt,dx,dy,boost){
   dashing=boost;
   if(s.room)return indoorMove(dt,dx,dy,boost);
   if(dy<=0)s.backLock=false;
   if(dy>0&&hero().y>=1081&&!s.backLock)return boundary();
   let p=hero(),x=p.x,y=p.y,oldDistance=p.distance;
   const amount=pace(boost)*dt;
   for(let a of s.kids)a.go=false;
   if(dx||dy){
      s.route=[];target=null;
      let unit=amount/Math.hypot(dx,dy);
      if(!blocked(x+dx*unit,y))x+=dx*unit;
      if(!blocked(x,y+dy*unit))y+=dy*unit;
      if(x===p.x&&y===p.y)p.dir=face(p,{x:x+dx,y:y+dy});
      else step(p,{x,y})
   }else if(s.route.length)progress(p,s.route,amount);
   if(p.go)follow(p.distance-oldDistance);
   if(p.y>=1087&&!s.backLock)return boundary();
   if(!s.route.length&&target){let o=target;target=null;if(len(p,o)<o.w+18)return check(o)}
   followCam(dt);
   if(!s.joined&&p.y<=772)return meet();
   if(s.joined&&p.y<=365&&Math.abs(p.x-320)<=51)return arrive();
   for(let [i,by] of [971,457].entries())if(s.birds[i]===null&&p.y<by+60){s.birds[i]=s.t;audio.birds()}
   s.cue=nearby()
 }
 function arrive(){
   positions([{x:301,y:371},{x:315,y:330},{x:353,y:344}],72,1,()=>{
     let [a,b,n]=s.kids;a.dir='up';b.dir='down';n.dir='left';s.entryShot=true;
     msgList(D.館の前,()=>{a.dir='down';b.dir=n.dir='up';count()})
   },303)
 }
 // 数字だけを入力で進める。「いち」でふたりが走り出したあとは足を止めない。
 let hideTime=0;
 function count(){
   mode('count');s.number=0;s.countDone=false;show([0,D.数える前]);hideTime=0
 }
 function countNext(){
   if(s.number<10){
     show([0,D.数える[s.number++]],true);
     if(s.number===10)after=s.t+.3;
   }else if(s.countDone&&!s.typing&&s.t>=after){
     hero().dir='up';msgList(D.数え終わり,enter)
   }
 }
 function hiding(dt){
     if(!s.number||s.countDone)return;
     const [,b,n]=s.kids,last=hideTime,t=hideTime+=dt;
     for(let [i,k] of [b,n].entries()){
       let v=clamp((t-.3-i*1.17)/(i?2.08:1.94),0,1);
       if(v>0&&v<1)step(k,{x:(i?353:315)+(i?-36:8)*Math.min(1,v*1.45),y:(i?344:330)-(i?72:58)*v});
       else k.go=false;
       k.alpha=1-smooth(clamp((v-.8)/.2,0,1))
     }
     if(last<.76&&t>=.76)audio.door()
     s.door=smooth(clamp((t-.76)/.6,0,1))-smooth(clamp((t-3.68)/.62,0,1));
     if(t>=4.31){audio.door(false);s.door=0;s.countDone=true}
 }
 function enter(){
   let a=hero(),open=false,shut=false;
   tween(13.05,u=>{
     const t=u*13.05,f=(l,r)=>clamp((t-l)/(r-l),0,1);
     const y=371-76*f(.43,2.6)-24*f(3.85,4.77);
     step(a,{x:301+19*f(.43,1.35),y});
     if(t>=2.9&&!open){audio.door();open=true}
     s.door=smooth(f(2.9,3.77))-smooth(f(5.1,5.98));
     a.alpha=1-smooth(f(4.32,4.76));
     if(t>=5.98&&!shut){shut=true;audio.door(false);audio.room(true)}
     s.cam.x=301+19*smooth(f(0,2.6));s.cam.y=303-15*smooth(f(.45,3))-53*smooth(f(6.36,9.1));
     s.logo=smooth(f(9.68,13.05))
   },()=>{s.thresholdAt=s.t;mode('threshold')})
 }
 // 館内のイベント。各部屋で調べた履歴と、紗名発見後の捜索状況は別に記録する。
 function resetInside(){
   Object.assign(s,{peekRoom:false,eye:null,hitToy:null,missUntil:0,solvedPanes:false});

   s.overAt=0;s.mealPeekAt=null;
   s.solvedPanes=null;
   anim=null;callback=null;target=null;
   Object.assign(s,{thirdStart:0,hallShotAt:-10,rush:null,shiver:null,cine:null,board:null,exposure:null,searching:null,ending:null,still:null,creditAt:0,mirrorFocus:0,chimeAt:0,veilTime:0,chase:null,onPhone:false,fromUp:false,dusk:{called:false,open:false,seats:[2,0,1],seen:{},pick:null},fx:null,ghost:null,projection:null,room:null,changing:false,entryShot:false,found:false,opened:false,examined:{},searched:{},playingUntil:0,
     roomLabel:'',labelUntil:0,finish:false,notice:0,voice:false,sanaLeaving:false,blackout:0,exitLock:false,backLock:false})
 }
 function map(){return House.rooms[s.room]}
 function place(room,x,y,dir){
   const otherFloor=s.room&&map().floor!==House.rooms[room].floor;
   s.thirdStart=0;s.memory=null;s.ghost=null;s.room=room;s.kids=[actor(0,x,y,dir)];resetTrail();s.cam={x,y:y-13};
   s.roomLabel=otherFloor?fullWidth(map().floor+'階'):'';s.labelUntil=otherFloor?s.t+2.3:0;s.hint='';s.playingUntil=0;s.exitLock=false;if(s.dusk.rescued)brother()
 }
 function entrance(){
   if(prologueOnly){
     if(s.t-s.thresholdAt>=1.35)home();
     return
   }
   // 館のタイトルが浮かび終わってから暗転。背景とロゴを一緒に消す。
   tween(.86,u=>{s.blackout=smooth(u)},()=>{
     s.fade=1;s.blackout=0;s.logo=0;s.entryShot=false;s.door=0;
     place('foyer',House.rooms.foyer.w/2,House.rooms.foyer.h-40,'up');audio.inside();
     transition(0,.95,()=>msgList(Kan.玄関,play))
   })
 }
 // 上下階で踏み板の中心をつなぐ。移動中の靴音は階段の効果音だけにする。
 function takeStairs(o){
   const from=s.room,p=hero(),x=p.x,y=p.y,dir=o.exit?'down':'up';
   const last=o.y+(o.exit?10:-14);
   audio.stairs();
   tween(.34,u=>{
     step(p,{x:x+(o.x-x)*smooth(u),y:y+(last-y)*u},false);
     p.dir=dir;s.fade=smooth(u)
   },()=>{
     const entry=House.rooms[o.to].items.find(g=>g.stair&&g.to===from);
     const first=entry.y+(entry.exit?2:-12),end=entry.y+(entry.exit?-33:29);
     place(o.to,entry.x,first,dir);
     tween(.38,u=>{
       step(hero(),{x:entry.x,y:first+(end-first)*u},false);
       s.fade=1-smooth(u)
     },()=>{s.changing=false;s.exitLock=false;if(s.dusk.rescued)brother();arrived(from)})
   })
 }
 function travel(o){
   
   const from=s.room,dest=o.to;
   const m=House.rooms[dest],gate=m?.items.find(a=>a.to===from)||(dest==='foyer'?m?.items.find(a=>a.id==='mirror'):null);
   if(!gate){console.warn('扉の行き先を確認してください',from,dest);return narrate('扉が開かない')}
   s.eye=null;s.changing=true;
   if(o.stair)return takeStairs(o);
   if(dest==='passage'&&from==='foyer')audio.stairs();else audio.door();
   transition(1,.34,()=>{

     if(from==='supper'&&s.dusk.key)s.dusk.gone=true;
     if(dest==='supper'&&s.dusk.key){
       const d=s.dusk;
       d.gone=true;
       d.mealReturns=(d.mealReturns||0)+1;
       s.mealPeekAt=d.mealReturns===1?s.t:null;
       if(d.mealReturns===2){
         s.fx={kind:'fifthMeal',u:0};
         audio.score('hush')
       }
     }
     if(gate.side)place(dest,gate.x+(gate.side==='left'?42:-42),gate.y,gate.side==='left'?'right':'left');
     else if(gate.exit)place(dest,gate.x,m.h-47,'up');
     else place(dest,gate.x,gate.y+31,'down');
     transition(0,.38,()=>{s.changing=false;s.exitLock=false;arrived(from)})
   })
 }
 function houseNear(){
   if(s.room==='foyer'&&s.found&&!s.dusk.called&&len(hero(),House.meet)<=26)
     return House.meet;
   return House.near(map(),hero(),s)
 }
 function findSana(){
   const p=hero(),m=map(),{x,y}=m.items.find(o=>o.key==='wardrobe'),exit=m.items.find(o=>o.exit);
   const showSana=()=>{
     audio.door();s.opened=true;
     const n=actor(2,x,y-2,'down');n.alpha=0;s.kids.push(n);
     tween(1.12,u=>{
       n.alpha=smooth(clamp(u*4,0,1));
       step(n,{x:x-34*smooth(clamp((u-.3)/.7,0,1)),y:y-2+36*smooth(clamp(u*1.7,0,1))},false);
       if(u>.4)p.dir='left'
     },()=>{
       p.dir='left';n.dir='right';n.go=false;
       msgList(Kan.発見,()=>{
         s.found=true;s.sanaLeaving=true;
         const way=[{x:x-62,y:y+56},{x:exit.x,y:exit.y-53},{x:exit.x,y:exit.y-7}];
         let prior=0;
         tween(2.25,u=>{
           if(way.length)progress(n,way,(u-prior)*2.25*72);else n.go=false;
           prior=u;n.alpha=1-smooth(clamp((u-.88)/.12,0,1));
           p.dir=face(p,n);

         },()=>{
           s.kids.length=1;s.sanaLeaving=false;audio.door(false);
           tween(.4,()=>{},play)
         })
       })
     })
   };
   positions([{x,y:y+41}],60,.22,()=>{
     p.dir='up';msgList(Kan.発見前,()=>waitFor(.26,showSana))
   },y+28)
 }
 function downstairs(){
   const p=hero();
   s.dusk.called=true;s.playingUntil=0;audio.below();
   // 二階の画面を保ったまま、足音 → ！ → 短い間 → いつもの会話窓。
   tween(1.75,u=>{
     const t=u*1.75;
     if(t>=.57)p.dir='down';
     s.notice=t>=.57&&t<1.45?t-.57+.001:0
   },()=>{
     s.notice=0;s.voice=true;
     msgList(Kan['１階'],()=>{
       s.voice=false;
       msgList(Kan.明莉の返事,play)
     })
   })
 }
 // １階へ戻ってから。セーブには、あとで変化を再現するための事実だけを残す。
 function lines(key,next=play){msgList(Yoi[key],next)}
 function narrate(text,next=play){msgList([['',text]],next)}
 function ask(name,rows,cancel=play){
   const go=fn=>()=>{close();fn()};
   play();menu(name,rows.map(([label,fn])=>[label,go(fn)]),go(cancel))
 }
 // 鏡から先。戻れる道、部屋の変化と現在の会話は個別に管理する。
 function waitFor(sec,fn){tween(sec,()=>{},fn)}
 function arrived(from){
   const d=s.dusk,p=hero();
   audio.wing(!!map().shadow);
   if(s.room==='kiln27')inWorkshop27();
   if(d.dawn27){
      audio.score('still');
      if(s.room==='passage')audio.effect('gust',.38);
      return play()
   }
   if(map().floor>=3)return arrive25(from);
   if(s.room==='pantry'&&d.followedDown)return takenOnStairs();
   if(s.room==='hall'&&s.found&&!d.called&&(from==='study'||from==='music'))return downstairs();
   if(!d.called)return play();
   if(s.room==='supper'&&s.fx?.kind==='fifthMeal')return fifthMeal();
   if(s.room==='supper')mealMusic();
   else if(from==='supper')audio.score('normal');
   if(s.room==='sick'&&from==='duty'&&d.callDone&&!d.keysBehind){
     d.keysBehind=true;s.chimeAt=s.t+.78
   }
   if(s.room==='east'&&from==='sick')p.dir='left';
   if(d.safe&&s.room==='pantry')audio.score('normal');
   if(s.room==='foyer'&&!d.calledOut){
     d.calledOut=true;
     return tween(.52,u=>{if(u>.5)p.dir='right'},()=>lines('玄関'))
   }
   if(s.room==='atrium')d.crossed=true;
   if(['orangery27','wheel27'].includes(s.room))audio.score('normal');
   if(s.room==='spine'||s.room==='vest'&&from==='spine')audio.score('hush');
   play()
 }
 function mealMusic(){
    const d=s.dusk;audio.score(d.gone?'empty':d.turned?'hush':'supper')
 }
 function mirrorEvent(o){
   const d=s.dusk;
   if(d.open)return travel({to:'passage'});
   positions([{x:o.x,y:o.y+22}],65,.21,()=>{
     hero().dir='up';
     waitFor(.28,()=>transition(1,.13,()=>{
       d.open=true;s.fx={kind:'sunken',u:0};audio.effect('joist27');
       waitFor(.7,()=>transition(0,.54,()=>{
         audio.effect('settle27');
         waitFor(.56,()=>lines('鏡奥',()=>{
           tween(.39,u=>{s.fx.u=u},()=>{s.fx=null;play()})
         }))
       }))
     }))
   },o.y)
 }
 function inspectText(id,texts){
    const key=s.room+'/'+id,seen=s.dusk.seen;
    const n=seen[key]||0;seen[key]=n+1;
    narrate(texts[n%texts.length])
 }
 // 最初に拾うのは帽子か鍵。初期所持のスマートフォンは数えない。
 function firstPickup(id,title,next=play){
    const d=s.dusk,first=!d.cap&&!d.key;
    d[id]=true;
    lines(title,first?()=>lines('初めての持ち物',next):next)
 }
 function hat(next=play){
    if(s.dusk.cap)return next();
    audio.rustle();firstPickup('cap','帽子',next)
 }
 function stairDoor(o,using=false){
   const d=s.dusk;
   if(d.unlocked)return travel(o);
   hat(()=>{
     hero().dir='up';
     if(!d.key){audio.effect('metal');return lines('階段室')}
     if(!using){
       // この階の鍵を持ったまま、同じ錠を三度確かめたときだけ思い出してもらう。
       const check=s.room==='atrium'&&o.id==='pantry';
       if(check)d.keyChecks=(d.keyChecks||0)+1;
       return narrate('「階段室」　鍵がかかっている',
         check&&d.keyChecks%3===0?()=>lines('初めての持ち物'):play)
     }
     lines('鍵を使う',()=>{
       let turned=false;
       tween(1.08,u=>{
         s.fx={kind:'unlock',u};
         if(!turned&&u>.46){audio.effect('lockClick');turned=true;d.unlocked=true}
       },()=>{s.fx=null;lines('開錠',()=>travel(o))})
     })
   })
 }
 // お皿の位置は固定。抱き上げて別の椅子を調べると交換。戻す操作は同じ椅子かＸ。
 function supperDeath(plate){
    hero().dir='up';s.hint='';audio.score('hush');
    const keys=[[.14,'chew'],[.31,'turnneck',.51],[.47,'melt'],[.68,'heavy',.64],[.78,'chew'],[.86,'chew'],[.91,'chew']];
    let i=0;
    tween(4.67,u=>{
      s.fx={kind:'poison',u,plate};
      while(i<keys.length&&u>=keys[i][0]){let [,sound,k]=keys[i++];audio.effect(sound,k)}
    },()=>transition(1,.47,gameOver))
 }
 function fifthMeal(){
    const beats=[[.177,'dry',.7],[.273,'childstep',.7],[.318,'recoil'],[.412,'snap'],[.424,'chew'],[.551,'chew',.75],[.676,'heavy',.65],[.74,'childstep'],[.794,'chew',.83],[.876,'metal',.39]];
    let i=0;
    s.hint='';
    tween(3.5,u=>{
       s.fx={kind:'fifthMeal',u};
       while(i<beats.length&&u>=beats[i][0]){const [,id,v]=beats[i++];audio.effect(id,v)}
    },()=>{
       transition(1,.42,gameOver)
    })
 }
 function dinner(j){
   const d=s.dusk,need=[1,2,0],k=d.pick;
   const status=i=>Yoi.人形[d.seats[i]]+'の人形だ\n'+
     (d.seats[i]===need[i]?Yoi.うれしい:Yoi.不機嫌)[d.seats[i]];
   if(d.gone)return narrate(Yoi.残り[j]);
   if(d.turned)return narrate('さっきから　ずっとこっちを見てる');
   if(k==null){
     return narrate(status(j),()=>ask(Yoi.人形[d.seats[j]]+'の人形',[
       ['抱き上げる',()=>{d.pick=j;audio.rustle();play()}],['そのままにする',play]
     ]))
   }
   d.pick=null;
   const held=d.seats[k];
   if(k===j){audio.rustle();return play()}
   [d.seats[k],d.seats[j]]=[d.seats[j],d.seats[k]];
   audio.effect('move');
   if(!need.every((a,i)=>d.seats[i]===a))return narrate(Yoi.人形[held]+'を　'+Yoi.料理[need[j]]+'の前に座らせた\n'+
        (held===need[j]?Yoi.うれしい:Yoi.不機嫌)[held]);
   hero().dir='down';
   const cue=SupperArt.turn;
   let phase=0;
   tween(cue.duration,u=>{
     s.fx={kind:'turn',u};
     if(!phase&&u>=cue.chairs){audio.score('hush');audio.effect('chairs');phase++}
     if(phase===1&&u>=cue.impact){
       hero().dir=face(hero(),map().items.find(o=>o.id==='floorKey'));
       audio.effect('keyfall');phase++
     }
   },()=>{s.fx=null;d.turned=true;play()})
 }
 // 同じ廊下の先に、見覚えのある水色のワンピース。実際に右端の扉を通る。
 function glimpse(){
   // 扉のすぐ手前にだけ姿を見せる。行き先を見失わないよう、カメラは明莉を画面内に残す。
   const p=hero(),start=s.cam.x,n=actor(2,754,125,'right');
   // 走りの設定は操作中だけ。扉までの距離を短くし、普通の歩幅で入る。
   const duration=69/pace(false)+.25;
   const final=Math.min(661,p.x+53);
   s.dusk.met=true;p.dir='right';s.kids.push(n);let sounded=false;
   tween(duration,u=>{
     const dist=clamp((duration*u-.12)*pace(false),0,69);
     step(n,{x:754+Math.min(36,dist),y:125-Math.max(0,dist-36)},false);
     if(dist>=36)n.dir='up';
     n.alpha=smooth(clamp(u/.085,0,1))*(1-smooth(clamp((u-.808)/.104,0,1)));
     s.fx={kind:'follow',u,door:smooth(clamp((u-.41)/.14,0,1))*(1-smooth(clamp((u-.92)/.08,0,1)))};
     if(!sounded&&u>.5){audio.door();sounded=true}
     s.cam.x=start+(final-start)*smooth(clamp(u/.46,0,1))
   },()=>{
     s.kids.length=1;s.fx=null;
     lines('気配',()=>tween(.32,v=>{s.cam.x=final+(p.x-final)*smooth(v)},play))
   })
 }
 function phone(){
    const p=hero(),doorway=128;
    s.labelUntil=0;audio.score('hush');
    positions([{x:doorway,y:170}],62,.25,()=>{
      p.dir='down';audio.effect('phoneBuzz');
      tween(1.18,u=>{s.notice=u>.12&&u<.79?u-.1:0},()=>{
        s.notice=0;s.fx={kind:'phone',u:0};audio.effect('phoneBuzz');
        tween(.65,u=>{s.fx.u=.37*u},()=>{mode('ring');s.rang=s.t})
      })
    },129)
 }
 function pickUp(){
    audio.tickle();
    tween(.42,u=>{s.fx.u=.66+.34*u},()=>{
       s.dusk.callDone=true;s.fx=null;s.onPhone=true;
       lines('受話',()=>waitFor(1.36,()=>lines('確認',()=>{
         hero().dir='up';
         waitFor(.82,()=>lines('返事',()=>{
           waitFor(1.16,()=>lines('終話',()=>{
             s.onPhone=false;audio.tickle();s.fx=null;
             waitFor(1.04,changeGoal)
           }))
         }))
       })))
    })
 }
 function changeGoal(){
    let strikes=0;
    tween(3.64,u=>{
      s.fx={kind:'goal',u};
      if(!strikes&&u>=.305)audio.effect('scratch',strikes++);
    },()=>{s.fx.u=1;mode('goal')})
 }
 // 鍵の音が止み、紗名が目を合わせる。話し終えるまでは顔も声もいつものまま。
 function traceToBedroom(){
   const p=hero(),cx=s.cam.x;
   audio.score('hush');audio.effect('childstep',.73,.68);
   p.dir='right';s.hint='';let cue=0;
   tween(1.23,k=>{
     const u=k*.65;
     s.cam.x=cx+(499-cx)*smooth(clamp(u/.42,0,1));
     s.fx={kind:'press',u};
     if(cue===0&&u>.197){cue++;audio.effect('childstep',.68,.5)}
     if(cue===1&&u>.363){cue++;audio.effect('keyring',.75)}
   },()=>lines('廊下の声',()=>{
     tween(.84,k=>{
       const u=.65+k*.35;
       s.fx={kind:'press',u};
       if(cue===2&&u>.70){cue++;audio.effect('dry',.58)}
     },startRun)
   }))
 }
 function startRun(){
   const p=hero(),cx=s.cam.x;
   let cue=0;
   audio.hunt(true,.31);audio.effect('sanaRush');
   tween(.73,u=>{
      s.cam.x=cx+(p.x+39-cx)*smooth(u);s.fx={kind:'slam',u};
      if(!cue&&u>.28){cue++;p.dir='left';audio.effect('heavy',.74)}
      if(cue===1&&u>.73){cue++;audio.effect('heavy',.87)}
   },()=>{
      s.fx=null;s.chase={time:0,x:544,y:p.y,stride:0};
      play()
   })
 }
 // 歩行６０、走行１４１。逃げ始めた明莉に対し、残り数歩まで実際に距離を詰める。
 function flight(dt,dx,dy,boost){
   const p=hero(),c=s.chase;c.time+=dt;
   p.go=false;
   if(dx||dy){
     s.route=[];const v=dt*pace(boost)/Math.hypot(dx,dy);
     step(p,{x:clamp(p.x+dx*v,20,850),y:clamp(p.y+dy*v,107,171)})
   }else if(s.route.length)progress(p,s.route,dt*pace(boost));
   if(p.x<=94){escape();return}
   if(c.time>.94||p.x<406||c.stride>0){
     // １フレームの中では一方の軸しか進まない。曲がるたびに進行方向を描き替える。
     const gap=c.x-p.x,dx=Math.abs(gap),dy=Math.abs(p.y-c.y),foot=Math.floor(c.stride/35);
     if(c.decideAt!==s.t){
       c.decideAt=s.t;
       if((dx<27||c.vertical&&dx<45)&&dy>7){
         c.vertical=true;c.facing=c.y>p.y?3:0
       }else{
         c.vertical=false;c.facing=gap>0?1:2
       }
     }
     const speed=c.vertical?217:dx>114?209:dx>66?187:dx>36?169:152;
     const step=Math.min(c.vertical?dy:dx,dt*speed);c.stride+=step;
     if(c.vertical)c.y+=Math.sign(p.y-c.y)*step;else c.x-=Math.sign(gap)*step;
     const dist=Math.hypot(p.x-c.x,p.y-c.y);
     if(Math.floor(c.stride/35)>foot)audio.effect('heavy',.48+.42*clamp((149-dist)/100,0,1));
     audio.hunt(true,1-clamp((dist-16)/135,0,1));
     if(Math.abs(c.x-p.x)<=11&&Math.abs(c.y-p.y)<=11){caught(false);return}
   }
   followCam(dt)
 }
 function endInHall(){
    s.fade=1;s.fx=null;s.changing=false;s.searching=null;s.chase=null;
    audio.hunt(false);audio.score('hush');gameOver()
 }
 function caught(onLanding){
   const p=hero(),x=onLanding?328:s.chase.x,y=onLanding?121:s.chase.y;
   s.chase=null;s.searching=null;audio.hunt(false);audio.score('hush');
   s.hint='';p.dir=x<p.x?'left':'right';
   let hit=false;
   const rush=onLanding?.13+(Math.abs(x-p.x)+Math.abs(y-p.y))/493:.12;
   tween(rush+1.25,u=>{
     const sec=u*(rush+1.25),jump=Math.min(1,sec/rush),hold=clamp((sec-rush)/1.25,0,1);
     if(!hit&&jump>=.95){hit=true;audio.effect('caught')}
     if(hold>.08)p.alpha=0;
     s.fx={kind:'seized',u:hold,jump,x,y};s.fade=smooth(clamp((hold-.68)/.31,0,1))
   },endInHall)
 }
 function escape(){
   s.chase=null;
   const p=hero(),a={...p};
   tween(.34,u=>{step(p,{x:a.x+(63-a.x)*u,y:a.y+(208-a.y)*u},false);s.fade=smooth(u)},()=>{
     place('upper',328,131,'left');s.labelUntil=0;
     transition(0,.26,landingRun)
   })
 }
 function landingRun(){
   s.fx=null;s.searching={time:0,limit:6.75,beat:0};
   audio.hunt(true,.56);play()
 }
 // 話している間とメニューでは時計を止める。奥の扉を一度調べても隠れる時間は残る。
 function seekTick(dt){
   const a=s.searching,r=(a.time+=dt)/a.limit;
   audio.hunt(true,.56+.44*r);
   if(r>=(a.beat+1)/16){
      a.beat++;audio.effect(a.beat===11?'keyring':'heavy',.46+.48*r)
   }
   if(r>=1){caught(true);return true}
   return false
 }
 function seekCheck(o){
   const p=hero();
   if(o.id==='veil'||o.id==='curtain26'){
      // ask の間は tick が止まる。やめても猶予や足音の拍は元のまま。
      ask(o.name,[['隠れる',o.id==='veil'?slipBehind:()=>behindCloth(o)],['やめる',play]],play);
      return true
   }
   if(o.stair){
      s.searching=null;s.dusk.followedDown=true;travel(o);return true
   }
   if(o.to){
      audio.effect('rattle',.42);
      narrate('扉が開かない！',()=>{
         if(o.exit&&p.y>=198)p.y=193;
         if(!o.exit&&p.y<116)p.y=116;
         play()
      })
   }
   return true
 }
 // 上から来たものを振り切れないまま、幅の狭い階段へ逃げてしまった。
 function takenOnStairs(){
   s.labelUntil=0;s.dusk.followedDown=false;
   const p=hero();p.dir='up';
   let cue=0;
   tween(2.44,u=>{
      s.fx={kind:'snare',u};
      const k=smooth(clamp((u-.546)/.294,0,1));
      p.x=51+Math.sin(k*29)*3;p.y=150-104*k;
      p.alpha=1-smooth(clamp((k-.61)/.29,0,1));
      if(!cue&&u>.08){cue++;audio.effect('heavy',.95)}
      if(cue===1&&u>.183){cue++;audio.effect('sanaRush')}
      if(cue===2&&u>.4){cue++;audio.hunt(false);audio.effect('caught')}
      if(cue===3&&u>.54){cue++;p.dir='down';audio.effect('drag')}
      if(cue===4&&u>.79){cue++;audio.effect('snap')}
      s.fade=smooth(clamp((u-.86)/.14,0,1))
   },endInHall)
 }
 function inspectCloset(){
   audio.rustle();
   tween(.35,u=>{s.fx={kind:'closet',opening:smooth(u)}},()=>{
      narrate(s.dusk.safe?'留め金が　少し曲がってる':'空っぽのクローゼットだ\n扉の内側に　留め金がついている',()=>{
         tween(.31,u=>{s.fx.opening=1-smooth(u)},()=>{s.fx=null;play()})
      })
   })
 }
 function behindCloth(o){
   const p=hero(),x=p.x,y=p.y,cx=o.x;
   s.searching=null;s.hint='';p.dir='up';
   const approach=Math.hypot(x-cx,y-117)/170;
   let spoke=false;
   tween(approach+.77,u=>{
      const sec=(approach+.77)*u,k=clamp((sec-approach)/.77,0,1);
      if(sec<approach)step(p,{x:x+(cx-x)*sec/approach,y:y+(117-y)*sec/approach},false);
      else{
         if(!spoke){spoke=true;audio.rustle()}
         p.y=117-16*smooth(clamp((k-.22)/.4,0,1));
         if(k>=.47){p.dir='down';p.alpha=0}
      }
      s.fx={kind:'curtainIn',u:k,cx}
   },()=>{
      // 一度は通り過ぎる。裾の下に赤い靴が残っている。
      p.alpha=0;p.go=false;audio.hunt(false);audio.score('hush');
      const cues=[[.026,'keyring',.43,.86],[.099,'childstep',.46,.74],[.149,'childstep',.52,.5],
                  [.206,'childstep',.59,.2],[.26,'childstep',.65,.03],[.32,'childstep',.67,-.19],
                  [.40,'keyring',.42,-.23],[.506,'turnneck',.55],[.649,'lunge',.68],
                  [.685,'caught',.74],[.723,'drag',.63],[.766,'snap',.73],[.861,'dry',.51]];
      let i=0;
      tween(5.66,u=>{
         s.fx={kind:'curtainFall',u,cx};
         while(i<cues.length&&u>=cues[i][0]){
            const [,id,v,pan]=cues[i++];audio.effect(id,v,pan)
         }
         s.fade=smooth(clamp((u-.915)/.085,0,1))
      },endInHall)
   })
 }
 function slipBehind(){
   const p=hero();
   s.searching=null;s.hint='';p.dir='up';
   const x=p.x,y=p.y;
   const approach=Math.hypot(x-112,y-112)/170;
   tween(approach+.7,u=>{
     const sec=u*(approach+.7);
     const slide=clamp((sec-approach)/.7,0,1);
     s.fx={kind:'hide',u,opening:smooth(clamp(slide/.28,0,1))*(1-smooth(clamp((slide-.71)/.29,0,1)))};
     if(sec<approach)step(p,{x:x+(112-x)*sec/approach,y:y+(112-y)*sec/approach},false);
     else{
       step(p,{x:112,y:112-24*smooth(clamp((slide-.21)/.52,0,1))},false);
       p.alpha=1-smooth(clamp((slide-.62)/.17,0,1))
     }
   },()=>{
      p.alpha=0;p.go=false;s.dusk.covered=true;audio.hunt(false);audio.score('hush');
      audio.effect('latch');s.fx=null;transition(1,.21,checkCloset)
   })
 }
 function checkCloset(){
   // クローゼットの中で見えるのは暗闇だけ。軽くなる足音と金具の音を聞き分ける。
   let cue=0;
   const marks=[[.06,'heavy',.58,.86],[.153,'heavy',.66,.58],[.235,'heavy',.73,.32],[.321,'heavy',.79,.13],[.397,'childstep',.78,0],[.483,'keyring',.56],[.575,'closetRattle',.84]];
   tween(2.37,u=>{
      if(cue<marks.length&&u>=marks[cue][0]){
         const [,name,v,pos]=marks[cue++];audio.effect(name,v,pos)
      }
   },()=>lines('戸口の声',()=>ask('クローゼットの中',[['息をひそめる',quiet],['外に出る',letIn]],quiet)))
 }
 function letIn(){
   const p=hero();
   audio.effect('latch');let cue=0;p.dir='down';
   tween(2.86,u=>{
      const move=smooth(clamp((u-.075)/.195,0,1));
      s.fx={kind:'letIn',u,opening:smooth(clamp(u/.133,0,1))*(1-smooth(clamp((u-.258)/.16,0,1)))};
      s.fade=1-smooth(clamp((u-.037)/.109,0,1))+smooth(clamp((u-.859)/.141,0,1));
      step(p,{x:112,y:88+42*move},false);
      p.alpha=u<.614?smooth(clamp((u-.082)/.10,0,1)):0;
      if(u>.26)p.dir='right';
      if(!cue&&u>.215){cue++;audio.effect('childstep',.64)}
      if(cue===1&&u>.409){cue++;audio.effect('keyring',.63)}
      if(cue===2&&u>.54){cue++;audio.effect('sanaRush')}
      if(cue===3&&u>.614){cue++;audio.effect('caught')}
      if(cue===4&&u>.752){cue++;audio.effect('drip')}
   },endInHall)
 }
 function quiet(){
   const p=hero();
   let cue=0;
   const marks=[[.063,'closetRattle'],[.251,'childstep',.72],[.324,'childstep',.76],[.402,'childstep',.75],[.482,'childstep',.67],[.56,'childstep',.6],[.633,'childstep',.53],[.678,'keyring',.63],[.757,'lockClick'],[.935,'childstep',.46]];
   tween(4.31,u=>{
      s.fade=1-smooth(clamp((u-.319)/.24,0,1));
      s.fx={kind:'gone',u};
      if(cue<marks.length&&u>=marks[cue][0]){
         const [,name,v]=marks[cue++];audio.effect(name,v)
      }
   },()=>{
      // 姿が消えても明莉はまだ中。足音が遠のき、完全に途切れてから留め金に触れる。
      s.fx=null;
      lines('解錠の音',()=>{
        let next=0;
        const steps=[[.08,.44,.62],[.46,.32,.71],[.86,.235,.77],[1.31,.135,.83]];
        tween(2.64,u=>{
           s.fade=smooth(clamp(u/.19,0,1));
           if(next<steps.length&&u*2.64>=steps[next][0]){
              const [,level,pan]=steps[next++];audio.effect('childstep',level,pan)
           }
        },()=>lines('息をつく',()=>waitFor(.72,()=>lines('遠い足音',()=>waitFor(.49,emerge)))))
      })
   });
   function emerge(){
      audio.rustle();
      tween(1.04,u=>{
         s.fade=1-smooth(clamp(u/.24,0,1));
         const k=smooth(u);s.fx={kind:'hide',u,opening:Math.min(1,1.39*Math.sin(u*Math.PI))};
         p.alpha=smooth(clamp((u-.15)/.18,0,1));step(p,{x:112,y:88+43*k},false)
      },()=>{
         s.fx=null;p.alpha=1;p.go=false;resetTrail();breathe()
      })
   }
 }
 function breathe(){
    s.dusk.safe=true;s.dusk.covered=false;hero().dir='down';s.notice=0;
    audio.score('hush');audio.effect('breath');
    waitFor(.48,play)
 }
 function tell(name,next=play){msgList(Story[name],next)}
 function lateText(str,next=play){msgList([['',str]],next)}
 function upstairs(o){
   const p=hero();p.dir='up';
   if(s.dusk.up)return travel(o);
   s.dusk.up=true;
   positions([{x:87,y:130}],53,.3,()=>{
     p.dir='up';audio.door();
     tween(1.14,u=>{s.fx={kind:'ajar',u}},()=>{s.fx=null;travel(o)})
   },120)
 }
 // ３階以降。幕が上がったら、音だけでなく現物と床の光で変化を知らせる。
 function resumeScore(){
   if(!s.room)return;
   if(s.dusk.dawn27)return audio.score('still');
   if(s.room==='kiln27')return audio.score('hush');
   if(map().floor>=3)audio.score(s.room==='watch25'&&!s.dusk.drain?'hush':map().floor===4?'still':'pane');
   else if(map().shadow&&s.dusk.safe)audio.score('normal')
 }
 function easeFrom(u,a,b){return smooth(clamp((u-a)/(b-a),0,1))}
 function brother(){
   if(!s.dusk.rescued||!s.room)return;
   const p=hero();s.kids.length=1;
   for(const [x,y] of [[0,29],[-29,0],[29,0],[0,-29],[0,0]]){
     const b={x:p.x+x,y:p.y+y};
     if((x||y)&&!clear(p,b))continue;
     s.kids.push(actor(1,b.x,b.y,face(b,p)));break
   }
   resetTrail()
 }
 function cut25(kind,seconds,cues,next,extra={}){
   let i=0;
   s.fx={kind,u:0,...extra};
   tween(seconds,u=>{
     s.fx.u=u;
     while(i<cues.length&&u>=cues[i][0]){
       const [,effect,v,pan]=cues[i++];audio.effect(effect,v,pan)
     }
   },()=>{s.fx=null;next()})
 }
 function arrive25(from){
   const d=s.dusk,p=hero();
   s.eye=null;s.hitToy=null;s.hint='';resumeScore();
   if(s.room==='rose'&&!d.westSeen){
     d.westSeen=true;p.dir='up';
     audio.effect('knock',.67,-.32);
     return cut25('invite25',1.65,[[.23,'knock',.53],[.54,'reply',.51]],play)
   }
   if(s.room==='court'&&!d.seenCourtyard){
     d.seenCourtyard=true;audio.effect('glassHit',.52);
     return cut25('help25',1.04,[[.26,'knock'],[.66,'knock']],play)
   }
   if(s.room==='porch25'&&!d.breeze){
      d.breeze=true;p.dir='up';audio.effect('gust',.5);
      return msgList([['てる','お姉ちゃん。風、吹いてる。'],['あかり','この風、朝の匂いがする。'],['あかり','てる、私のそばにいてね。']],play)
   }
   if(s.room==='arch26'&&!d.dawn27)d.changed=false;
   if((wing26()==='moon'&&moonArrive(from))||(wing26()==='star'&&starArrive(from))||(wing26()==='sun'&&sunArrive(from)))return;
   play()
 }
 function wing26(){
    if(s.room==='toys25'||s.room.startsWith('star'))return 'star';
    if(s.room==='time25'||s.room.startsWith('sun'))return 'sun';
    if(['basin25','watch25','moonPump'].includes(s.room))return 'moon';
    return ''
 }
 function boardKey(action){
    const b=s.board;
    if(!b||!action||b.clear)return;
    if(b.type.startsWith('star'))return starKey(action);
    if(b.type.startsWith('sun'))return sunKey(action);
    if(b.type==='moonPipe')return moonKey(action);
    if(b.type==='diary26')return turn26(action);
    if(b.type==='august26'){
       if(b.out)return;
       if(action==='back')return endAugust();
       if(s.t-b.at<1.65)return;
       if(action==='ok'&&b.i===2){
          b.out=b.tap=s.t;audio.effect('glassHit',.52);return
       }
       const step=action==='left'||action==='up'?-1:1;
       if(b.i+step<0||b.i+step>2)return;
       b.x0=b.pos;b.prev=b.i;b.i+=step;b.at=s.t;audio.effect('childstep',.41);return
    }
    if(action==='back'||action==='ok'){s.fx=null;s.board=null;play()}
 }
 function updateBoard25(dt){
    const b=s.board;
    if(!b)return;
    if(b.type==='august26'){
       if(b.out){
          const sec=s.t-b.out;
          if(!b.turned&&sec>.74){b.turned=true;audio.effect('dry',.28)}
          if(sec>3.55)s.fade=Math.min(1,(sec-3.55)/.9);
          if(sec>=4.45)endAugust()
       }
       return
    }
    if(b.type.startsWith('star'))return starBoard(dt);
    if(b.type.startsWith('sun'))return sunBoard(dt);
    if(b.type==='moonPipe')return moonBoard(dt)
 }
 function peril26(k){
    audio.score('hush');s.labelUntil=0;s.cue=null;s.hint='';s.route=[];target=null;
    if(k==='void26')return cut25(k,2.60,[[.015,'dry',.75],[.14,'strain',.6],[.255,'fracture',.69],[.39,'fall'],[.83,'heavy',.4]],gameOver);
    if(k==='book26')return cut25(k,3.15,[[.025,'turnpage'],[.25,'scratch',.65],[.45,'breath',.5],[.61,'chew',.82],[.733,'snap'],[.84,'turnpage']],gameOver);
    cut25(k,1.92,[[.016,'bolt'],[.09,'drag',.68],[.45,'dry'],[.555,'heavy',.94],[.564,'snap'],[.745,'metal',.28]],gameOver)
 }
 function east26(){
    const d=s.dusk;
    if(!d.eastOpen&&d.readLast&&d.sawMorning){
       audio.score('hush');s.hint='';s.labelUntil=0;
       return transition(1,.55,()=>{
          s.fade=0;mode('board');
          s.board={type:'august26',i:0,at:s.t,prev:0,x0:102,pos:102,tap:-20}
       })
    }
    play()
 }
 function endAugust(){
    s.board=null;s.dusk.eastOpen=true;s.fade=1;
    audio.effect('lockClick',.67,.76);
    transition(0,.68,()=>{
        resumeScore();audio.effect('gust',.38,.88);
        msgList([['','扉の開く音がした。'],['てる','お姉ちゃん。……手、どうしたの？']],play)
    })
 }
 // A rattled lock remembers the door. The dining room key uses a different, safe counter.
 function rattle26(o,line){
    const counts=s.dusk.rattles26??={},id=s.room+'/'+o.to;
    const n=counts[id]=(counts[id]||0)+1;
    audio.effect('rattle',.63);
    if(n===1)return narrate(line);
    if(n===2)return waitFor(.31,()=>{
      audio.effect('scrape',.48);
      narrate('……頭のすぐ上で、何かがこすれた。')
    });
    audio.score('hush');s.labelUntil=0;s.cue=null;s.hint='';s.route=[];target=null;
    return cut25('worm26',2.50,[[.16,'splinter'],[.195,'lunge'],[.34,'snap'],[.418,'chew'],[.55,'chew',.76],[.68,'scrape',.6],[.8,'dry'],[.89,'drip']],gameOver,{doorX:o.x,doorY:o.y})
 }
 function read26(last){
    mode('board');s.labelUntil=0;s.hint='';audio.effect('turnpage');
    s.board={type:'diary26',last,page:0,at:s.t}
 }
 function turn26(action){
    const b=s.board,d=s.dusk,n=Fourth26.pages[+b.last].length;
    if(action==='left'||action==='up'){
      if(b.page>0){b.page--;b.at=s.t;audio.effect('turnpage',.63)}
      return
    }
    if(action!=='back'&&++b.page<n){b.at=s.t;audio.effect('turnpage',.58);return}
    s.board=null;audio.rustle();
    if(b.page<n-1)return play();
    if(b.last){d.readLast=true;return east26()}
    if(d.readSummer)return play();
    d.readSummer=true;d.deskKey=true;audio.effect('metal',.7);
    narrate('しおりのひもに　小さな鍵が結んである。\n小箱の鍵を　入手した！')
 }
 function lastMorning26(){
    const d=s.dusk;
    audio.score('hush');s.hint='';s.labelUntil=0;
    transition(1,.46,()=>{
       s.fade=0;
       cut25('morning26',8.5,[[.13,'childstep',.23],[.31,'childstep',.24],[.515,'childstep',.3],[.56,'childstep',.37],[.598,'childstep',.44],[.644,'childstep',.49],[.7,'childstep',.5],[.757,'childstep',.46],[.932,'glassHit',.25]],()=>{
          s.fade=1;resumeScore();transition(0,.56,()=>{
            if(d.sawMorning)return east26();
            d.sawMorning=true;
            msgList([['てる','……あれ、ぼくらだ。']],east26)
          })
       })
    })
 }
 function lateCheck(o){
    const d=s.dusk,id=o.id;
    if(o.kind==='notebook')return false;
    switch(wing26()){
       case 'star':return starCheck(o);
       case 'sun':return sunCheck(o);
       case 'moon':return moonCheck(o)
    }
    if(id==='westRose')revisitGlass();
    else if(o.to==='court'&&s.room==='rose'&&!d.pearlPaid27){rattle26(o,d.unlatched?'鉄格子から伸びたひもが　大窓の奥へ続いている。':'鉄格子に　月と太陽と星。\n大窓と同じ並びだ。')}
    else if(o.to==='lane26'&&s.room==='court'&&!d.rescued)narrate('（先に　てるを助けなきゃ）');
    else if(o.to==='porch25'&&s.room==='loft26'&&!d.eastOpen){
       rattle26(o,'扉は開かない。\n鍵穴から　かすかに風が吹いてくる。')
    }
    else if(o.to)return false;
    else if(id==='summerBook'||id==='lastBook')read26(id==='lastBook');
    else if(id==='peephole')lastMorning26();
    else if(id==='mouth26')ask('「声に出して　お読みください」',[
       ['元に戻す',play],['声に出して読む',()=>peril26('book26')]
    ]);
    else if(id==='redCord')ask('赤いひもが　天井から下がっている。',[
       ['離す',play],['引く',()=>peril26('crush26')]
    ]);
    else if(id==='lockWindow'){
       if(d.rescued)narrate('すぐ向こうは　れんがの壁だ。');
       else{audio.effect('knock');narrate('てるが　向こうから押してる！\nこっち側の取っ手がない。')}
    }
    else if(id==='lastGlass'){
       if(d.sealed)narrate('どこまでも　廊下が続いている。');
       else narrate('姿見の前に　丸い台がある。\n小さな鏡を立てる溝がついてる。')
    }
    else if(id==='handGlass'){
       if(d.mirror25)narrate('ふちの形に　ほこりが残っている。');
       else{d.mirror25=true;audio.effect('metal');narrate('手鏡を　入手した！')}
    }
    else if(id==='etching25'){mode('board');s.labelUntil=0;s.hint='';s.board={type:id};s.fx={kind:id,u:0}}
     else if(id==='case26')narrate(d.caseOpen?'中は空っぽだ。':'「窓の取っ手」\n小箱には　鍵がかかっている。');
    else if(id==='music26'){
       if(!d.song26){d.song26=true;audio.effect('note',1);waitFor(.55,()=>{audio.effect('note',0);play()})}
       else narrate('針が　折れている。')
    }
    else if(id==='bureau26')msgList([['','父親の書き置きだ。'],['','「娘が窓から出ようとする。\n　取っ手を外して　工作室の小箱にしまう」'],['','「小箱の鍵がない。\n　あの子は　どこへ隠したのだろう」']],play);
    else if(id==='pin26'){audio.rustle();narrate('赤い髪留め。\n私のと同じのが　いくつも入ってる。')}
    else if(id==='rabbit26'){audio.effect('dry',.47);narrate(d.rabbit26?'耳が　ぴんと立っている。':'耳が取れかけている。');d.rabbit26=true}
    else if(id==='glassC'){
       // 目の前の照とは別に、クローゼットの外と同じ声がする。
       d.pane26=true;audio.effect('glassHit',.42);
       waitFor(.52,()=>msgList([['','「おねえちゃん！　あけて！\n　オレだよ！」']],()=>{
          ask('窓の留め金に　手が届く。',[
             ['離れる',play],
             ['窓を開ける',()=>{
               audio.score('hush');s.labelUntil=0;s.hint='';s.cue=null;
               positions([{x:362,y:121},{x:401,y:152}],71,.27,()=>{
                  hero().dir=s.kids[1].dir='up';hero().alpha=0;
                  cut25('otherSide26',4.52,[[.052,'lockClick'],[.107,'strain',.55],[.191,'gust'],[.284,'breath'],[.326,'slip'],[.448,'heavy'],[.516,'glassHit'],[.59,'glassHit',.75],[.631,'knock',.6,-.81],[.698,'knock',.74,-.77],[.777,'knock',.93,.8],[.82,'knock',.78,.78],[.91,'glassHit',.94]],gameOver)
               })
             }]
          ])
       }))
    }
    else if(id.startsWith('glass'))narrate(['一度も　風が吹かない。','庭の木に　ブランコが下がっている。','向こうの窓にも　誰かいる。','窓の向こうに　もう一枚、窓がある。']['ABCD'.indexOf(id.slice(-1))]);
    else narrate(({
       blind26:'窓の外は　高い塀だ。',cotBed:'白い枕に　くぼみが残っている。',
       family26:'女の子がひとり。両親の手を握っている。',archive26:'同じ女の子の名前が　どの背にもある。',
       fatherClock:'針は夕方の５時半で止まっている。',blueprint26:'窓から射す光を　鏡で曲げて、\n寝台から庭が見えるようにしてある。',
       wood26:'小さなねじと　窓枠の木くず。',ward26:'さなちゃんのワンピースと　同じ色だ。',
       shoe26:'小さな靴。底に　土がついていない。',chalk26:'髪も服も違うのに、\n顔だけは　みんな同じだ。',
       rail26:'庭がすぐそこに見える。\n触ると　冷たいガラスだ。',pew:'ほこりが立った。',mist66:'夕焼けだ。'
    })[id]||'火が　小さく揺れている。');
    return true
 }


 function setPiece(id){
   const d=s.dusk;d[id+'Set']=true;
   const count=+!!d.lunaSet + +!!d.starSet + +!!d.sunSet;
   audio.effect('note',{luna:0,sun:1,star:2}[id]);
   if(count!==3)return cut25('inlay',.73,[[.15,'lockClick',.54]],play,{piece:id});
   d.unlatched=true;audio.score('hush');
   cut25('window25',4.1,[[.03,'lockClick'],[.09,'chime'],[.61,'knock'],[.70,'knock'],[.81,'knock']],()=>{
      s.fx={kind:'window25',u:1};s.solvedPanes=true;
      msgList([Story.boy[0]],()=>{
         s.fx=null;s.solvedPanes=false;hero().dir='up';
         cut25('part27',1.99,[[.04,'latch'],[.16,'move'],[.66,'note',1],[.77,'note',0]],()=>{resumeScore();narrate('大窓の奥に　廊下がある。')})
      })
   })
 }
 function revisitGlass(){
    const d=s.dusk;
    if(d.unlatched){
      audio.score('hush');
      return cut25('again25',2.23,[[.3,'knock'],[.62,'palm'],[.78,'glassHit']],()=>{resumeScore();play()})
    }
    s.fx={kind:'window25',u:0};s.solvedPanes=true;
    const end=()=>{s.fx=null;s.solvedPanes=false;play()};
    const empty=['月','太陽','星'].filter((v,i)=>!d[['lunaSet','sunSet','starSet'][i]]);
    if(!d.inspected&&empty.length===3){d.inspected=true;tell('firstGlass',end)}
    else narrate(empty.join('、')+'の形のくぼみがある。',end)
 }
 function unseal(){
    const d=s.dusk,p=hero();audio.score('hush');
    positions([{x:215,y:153}],69,.22,()=>{
      p.dir='up';
      cut25('open25',4.2,[[.09,'knock'],[.17,'knock'],[.25,'knock'],[.405,'metal'],[.53,'latch'],[.63,'gust']],()=>{
        d.rescued=true;const k=actor(1,215,95,'down');s.kids.push(k);
        tween(.78,u=>{step(k,{x:215,y:95+32*smooth(u)},false)},()=>{
          resetTrail();k.go=false;
          tell('reunion',()=>tell('behind',()=>{
            p.dir=k.dir='right';audio.effect('dry');waitFor(.43,()=>{audio.score('still');play()})
          }))
        })
      })
    },120)
 }
 function trap(){
    audio.score('hush');
    cut25('seal25',4.36,[[.2,'metal'],[.37,'dry'],[.49,'breath'],[.58,'slip'],[.78,'splinter'],[.86,'glassHit',.8]],()=>{
       s.dusk.sealed=true;audio.effect('gust',.43);
       waitFor(.72,()=>{resumeScore();play()})
    })
 }
 // だるまが振り向く合図で丸窓の目が開く。バルブを回すたびに間が詰まる。
 function moonArrive(from){
   const d=s.dusk;
   if(s.room!=='watch25'||d.drain)return false;
   audio.score('hush');
   const a=s.eye={phase:'back',clock:0,turns:0,alarm:0,u:0};
   if(d.moonIntro)return false;
   d.moonIntro=true;
   const start=s.cam.x;
   tween(.75,u=>s.cam.x=start+(710-start)*smooth(u),()=>{
     a.phase='look';a.u=.5;audio.effect('knock',.64);
     narrate('「だるまさんが　ころんだ」',()=>{
       a.phase='away';
       tween(1.34,u=>{
         a.u=Math.min(1,u*3.5);
         s.cam.x=710+(start-710)*smooth(u)
       },()=>{a.phase='back';a.u=0;play()})
     })
   });
   return true
 }
 function moonTick(dt,dist){
   const p=hero(),a=s.eye,d=s.dusk;
   if(s.room!=='watch25'||!a||d.drain)return false;
   if(!a.span)a.span=[2.2,1.62,2.08,1.28,1.92,1.55][a.turns%6]*(d.moonTap===3?.75:d.moonTap?.84:1);
   a.clock+=dt;
   if(a.clock>=a.span+2.23){a.clock=0;a.turns++;a.span=0;a.phase='back';a.u=0;return false}
   const t=a.clock-a.span,phase=t<0?'back':t<.63?'turn':t<1.84?'look':'away';
   if(a.phase!==phase){
      if(phase==='turn')audio.effect('keyring',.67);
      if(phase==='look')audio.effect('knock',.82);
      if(phase==='away')audio.effect('drip',.55);
      a.phase=phase
   }
   a.u=phase==='back'?a.clock/a.span:phase==='turn'?t/.63:phase==='look'?(t-.63)/1.21:(t-1.84)/.39;
   if(phase==='look'&&t>.68&&dist>.01&&p.x>63&&p.x<742){
     a.alarm+=dt*5.65;
     if(a.alarm>=1){
       s.eye=null;audio.score('hush');
       cut25('moonCaught',1.85,[[.02,'flinch'],[.25,'lunge'],[.51,'snap'],[.58,'chew'],[.77,'drip']],gameOver);
       return true
     }
   }else a.alarm=Math.max(0,a.alarm-dt*2.9);
   return false
 }
 function moonCheck(o){
   const d=s.dusk,id=o.id;
   if(o.to==='moonPump'&&d.moonTap!==3&&!d.drain){
     rattle26(o,'鉄の棒が　扉をふさいでいる。\n赤いバルブの印がある。')
   }else if(o.to||o.kind==='notebook')return false;
   else if(id==='wellMoon'){
     if(d.luna)narrate('水盤の底に　ひびが入っている。');
     else if(!d.drain){audio.effect('drip');narrate('冷たい。底まで手が届かない。')}
     else{d.luna=true;audio.effect('metal');narrate('月のガラスを　入手した！')}
   }
   else if(id.startsWith('moonTap')){
     const bit=Number(id.slice(-1));
     if((d.moonTap&bit)||d.drain)narrate('もう　回らない。');
     else{
       d.moonTap=(d.moonTap||0)|bit;
       cut25('moonTwist',.7,[[0,'move'],[.47,'lockClick'],[.68,'bolt']],()=>{
         const start=s.cam.x;
         tween(.5,u=>s.cam.x=start+(735-start)*smooth(u),()=>{
            cut25('moonBolt',.75,[[.14,'slide'],[.5,'heavy',.48]],()=>{
              tween(.5,u=>s.cam.x=735+(start-735)*smooth(u),play)
            },{bit})
         })
       },{bit})
     }
   }
   else if(id==='moonRed')narrate(d.drain?'だるまの目に　水がたまっている。':'両目に　ガラスがはまっている。');
   else if(id.startsWith('moonEye'))narrate(d.drain?'誰もいない。':'ガラスの内側が　ぬれている。');
   else if(id==='moonPanel'){
     if(d.drain)narrate('水の音がやんだ。');
     else{
       d.plumbing=d.plumbing||[5,3,9,6,3,12,10,10,6,5,6,9];
       s.hint='';s.labelUntil=0;mode('board');
       s.board={type:'moonPipe',index:0,filled:Moon26.flow(d.plumbing)}
     }
   }else narrate(id.startsWith('mist')?'白く曇っている。':'火が小さく揺れている。');
   return true
 }
 function moonKey(action){
   const b=s.board,d=s.dusk;
   if(!b||b.clear||!action)return;
   if(action==='back'){s.board=null;play();return}
   if(action==='ok'){
      const j=b.index,q=d.plumbing[j];
      d.plumbing[j]=(q<<1&15)|(q>>3);
      audio.effect('lockClick',.66);b.filled=Moon26.flow(d.plumbing);
      if(b.filled.length===13){b.clear=true;b.since=s.t;audio.effect('flood')}
   }else{
      let x=b.index%4,y=(b.index/4)|0;
      x=(x+4+(action==='left'?-1:action==='right'?1:0))%4;
      y=(y+3+(action==='up'?-1:action==='down'?1:0))%3;
      b.index=y*4+x;audio.tickle()
   }
 }
 function moonBoard(dt){
   const b=s.board;
   if(!b?.clear||s.t-b.since<1.34)return;
   s.board=null;s.dusk.drain=true;audio.effect('latch');
   transition(1,.32,()=>{
     s.peekRoom=true;s.fade=0;
     cut25('drain',2.2,[[.11,'drip'],[.42,'drip'],[.86,'metal']],()=>{
       s.peekRoom=false;s.fade=1;resumeScore();transition(0,.36,play)
     })
   })
 }

 // 星の仕立て部屋。二つの織機と、一筆で縫う刺繍枠。
 function starArrive(from){
   const d=s.dusk;
   if(s.room==='toys25'&&d.starGold&&d.starSilver&&!d.starReady){
     d.starReady=true;
     cut25('starGlow',1.47,[[.02,'note',0],[.32,'note',1],[.65,'note',2],[.78,'latch']],play);
     return true
   }
   return false
 }
 function starBegin(i){
   const d=s.dusk;
   mode('board');s.hint='';s.labelUntil=0;
   if(i===2){
     const path=d.starLine||(d.starLine=[0]);
     s.board={type:'starStitch',path,ended:false}
   }else{
     const name=i?'starSpoolsS':'starSpoolsG',p=Star26.grids[i];
     const turns=d[name]||(d[name]=p.initial.slice());
     s.board={type:'starLoom',i,turns,n:p.n,pos:p.path[0]}
   }
   audio.rustle()
 }
 function starCheck(o){
   const d=s.dusk,id=o.id;
   if(s.room==='toys25'&&o.to==='starVault'&&!d.starWoven){
     audio.effect('metal',.43);narrate('太い糸が　何重にも張ってある。')
   }else if(o.to||o.kind==='notebook')return false;
   else if(id==='starBridal'){
     if(!d.starLoose){
       d.starLoose=true;audio.effect('dry');
       narrate('人形の口を縫った糸が　ほつれている。',()=>{
         cut25('starStir',1.12,[[.17,'scrape',.48],[.61,'chew',.52]],play)
       })
     }else ask('口の糸を　引き抜く？',[['やめる',play],['引き抜く',()=>{
       audio.score('hush');
       cut25('starBite',2.32,[[.06,'dry'],[.17,'turnneck'],[.43,'sanaRush',.6],[.63,'chew'],[.72,'snap'],[.84,'heavy']],gameOver)
     }]])
   }
   else if(id==='starSilkMill'||id==='starNeedleMill'){
     const i=+(id==='starNeedleMill');
     if(i?d.starSilver:d.starGold)narrate('糸は　隣の部屋まで続いている。');
     else starBegin(i)
   }else if(id==='starHoop'){
      if(d.starWoven)narrate('縫い目の奥に　髪の毛が混じっている。');
      else if(d.starGold&&d.starSilver)starBegin(2);
      else narrate(!d.starGold&&!d.starSilver?'刺繍枠の両端に　切れた糸がある。':d.starGold?'銀の糸が切れている。':'金の糸が切れている。')
   }else if(id==='starBrooch'){
      if(!d.star){d.star=true;audio.effect('metal');narrate('星のガラスを　入手した！',()=>{
        cut25('starDress',1.29,[[.32,'scrape',.22],[.65,'dry']],play)
      })}
      else narrate('星の形に　色が残っている。')
   }else if(id.startsWith('starDress')){
      narrate(d.star?'……袖が　あったかい。':id==='starDress1'?'私のスカートと　同じ色だ。':'水色のワンピース。')
   }else narrate('細い糸が　焦げている。');
   return true
 }
 function starKey(action){
    const b=s.board;
    if(!b||b.ended||!action)return;
    if(action==='back'){s.board=null;s.fx=null;return play()}
    const a=['up','right','down','left'].indexOf(action);
    if(b.type==='starLoom'){
       const p=Star26.grids[b.i],n=p.n;
       if(a>=0){
         const k=Star26.move(n,b.pos,a);if(k>=0){b.pos=k;audio.tickle()}
         return
       }
       if(typeof action==='number'){b.pos=action-1;if(b.pos<0||b.pos>=n*n){b.pos=p.path[0];return}}
       else if(action!=='ok')return;
       b.turns[b.pos]=(b.turns[b.pos]+1)%4;
       const now=Star26.trace(p,b.turns);audio.effect('lockClick',.45);b.flash=s.t;
       if(!now.won)return;
    }else{
       const path=b.path;
       if(action==='ok'){
          if(path.length>1){path.pop();audio.effect('dry',.55)}return
       }
       if(a<0)return;
       const j=Star26.next(path,a);
       if(j<0){b.miss=s.t;audio.effect('dry',.3);return}
       path.push(j);audio.effect('note',j%3);
       if(path.length!==Star26.edges.length+1)return;
    }
    b.ended=true;b.finish=s.t;audio.effect('chime',.67)
 }
 function starBoard(dt){
    const b=s.board;
    if(!b.ended||s.t-b.finish<1.17)return;
    const d=s.dusk;
    s.board=null;s.fx=null;
    if(b.type==='starStitch'){
       d.starWoven=true;
       cut25('starCut',1.64,[[.07,'move'],[.31,'dry'],[.51,'snap'],[.68,'latch']],play)
    }else{
       if(b.i)d.starSilver=true;else d.starGold=true;
       cut25('starSend',1.13,[[.13,'scrape',.3],[.64,'note',0]],play)
    }
 }

 // 左右で一つの影をずらし、上下で操作する歯車を切り替える。矢印の先は逆回転。
 function sunArrive(from){
   const d=s.dusk;
   if(s.room==='time25'&&d.sunWingDone&&d.sunFlowerDone&&!d.sunBoth){
     d.sunBoth=true;audio.score('hush');
     cut25('sunWake',1.28,[[.16,'dry'],[.43,'lockClick'],[.63,'rattle',.47]],()=>{resumeScore();play()});
     return true
   }
   return false
 }
 function sunOpen(type){
   s.hint='';s.labelUntil=0;mode('board');s.fx=null;
   const d=s.dusk;
   if(type==='sunClock')d.sunClock??=[0,6];
   else d[type]??=Sun26.puzzles[type].start.slice();
   s.board={type,idx:0,at:s.t};
   if(d[type+'Done'])s.board.shown=true
 }
 function sunCheck(o){
   if(o.to||o.kind==='notebook')return false;
   const d=s.dusk,id=o.id;
   if(id==='sunCase'){
     if(d.sun)narrate('振り子が　抜け落ちている。');
     else sunOpen('sunClock')
   }else if(id==='sunFlower'||id==='sunWing')sunOpen(id);
   else if(id==='sunPlant')narrate(d.sunFlowerDone?'花びらが全部　散っている。':'花は枯れてるのに　影だけ咲いてる。');
   else if(id==='sunBirdcage')narrate(d.sunWingDone?'扉は閉まったままだ。':'空っぽなのに　羽音がする。');
   else if(id==='sunCuckoo'){
     if(!d.sunPeck){d.sunPeck=true;audio.effect('scratch');narrate('鳩時計だ。小窓のふちに　歯形がある。')}
     else ask('小窓をのぞく？',[['やめておく',play],['のぞく',()=>{
       positions([{x:o.x,y:116}],73,.21,()=>{
         hero().dir='up';audio.score('hush');
         cut25('sunBite',2.18,[[.06,'dry'],[.33,'lockClick'],[.47,'snap'],[.54,'cut'],[.65,'chew'],[.83,'dry']],gameOver)
       })
     }]])
   }else narrate('ロウが　垂れている。');
   return true
 }
 function sunKey(action){
   const d=s.dusk,b=s.board,k=b.type,clock=k==='sunClock',v=d[k];
   if(b.clear)return;
   if(action==='back'||b.shown&&action==='ok'){s.board=null;s.fx=null;play();return}
   if(b.shown)return;
   if(action==='up'||action==='down'){b.idx=(b.idx+v.length+(action==='up'?-1:1))%v.length;audio.tickle();return}
   if(action==='left'||action==='right'){
     const dir=action==='right'?1:-1;
     if(clock)v[b.idx]=(v[b.idx]+12+dir)%12;
     else{
       const advance=(j,q)=>v[j]=(v[j]+7+q)%5-2;
       advance(b.idx,dir);
       for(const n of Sun26.puzzles[k].link[b.idx])advance(n,-dir)
     }
     b.turn=s.t;audio.effect('dry',.5);return
   }
   if(action!=='ok')return;
   const done=clock?d.sunFlowerDone&&d.sunWingDone&&v[0]===2&&v[1]===8:v.every((x,i)=>x===Sun26.puzzles[k].end[i]);
   if(!done){b.miss=s.t;audio.effect('dry');return}
   b.clear=true;b.match=s.t;audio.effect('lockClick')
 }
 function sunBoard(dt){
   const b=s.board,d=s.dusk;if(!b.clear)return;
   const u=s.t-b.match;
   if(u>.55&&!b.cue){b.cue=true;audio.effect(b.type==='sunClock'?'move':'chime')}
   if(b.type==='sunClock'){
     if(u>1.95){d.sun=true;s.board=null;s.fx=null;audio.effect('metal');narrate('太陽のガラスを　入手した！')}
   }else if(u>1.45){
     b.shown=true;b.clear=false;d[b.type+'Done']=true
   }
 }
 function sunTick(){return false}

 function crossing25(){
   const p=hero(),d=s.dusk;
   if(!d.echoed&&p.x>131&&p.y<355){
     d.echoed=d.prints27=true;
     const start=p.dir;p.dir='up';p.go=false;
     const strikes=[.125,.224,.32],cy=s.cam.y;
     let n=0;s.fx={kind:'palms27',u:0};
     tween(1.72,u=>{
       s.fx.u=u;
       if(n<3&&u>=strikes[n])audio.effect('hand27',n++);
       const q=(u-strikes[n-1])/.073;
       s.cam.y=cy+(n&&q<1?2.6*(1-q)*Math.sin(q*12+1):0)
     },()=>{
       s.cam.y=cy;s.fx=null;p.dir=start;play()
     });
     return true
   }
   return false
 }
 function cut(name,duration,cues,next){
    const ending=s.ending;
    s.cine={cut:name,u:0,ending};s.fade=1;s.still=0;
    let beat=0;
    tween(duration,u=>{
       s.cine.u=u;s.fade=1-easeFrom(u*duration,0,.86);
       while(beat<cues.length&&u*duration>=cues[beat][0]){
          const [,effect,level]=cues[beat++];
          if(effect==='open')audio.door();
          else if(effect==='close')audio.door(false);
          else if(effect==='step')audio.step('path',level);
          else audio.effect(effect,level)
       }
    },next)
 }
 function leaveHouse(){
   transition(1,.78,()=>{
     s.fx=null;
     const bad=s.ending==='bad';
     audio.score(bad?'hush':'home');
     const steps=[[.22,'open'],[1.36,'close']];
     for(let t=.84;t<5.5;t+=.33){
        steps.push([t,'step',.4]);
        if(!bad||t+.12<4.45)steps.push([t+.12,'step',.23])
     }
     if(bad)steps.push([4.36,'glassHit',.28],[4.78,'glassHit',.25]);
     cut('path',7,steps.sort((a,b)=>a[0]-b[0]),()=>{
       if(bad)return transition(1,.64,()=>{
          cut('window',8,[[5.62,'glassHit',.22]],()=>waitFor(.88,credits))
       });
       tell('noon',()=>transition(1,.81,()=>{
          cut('home',8,[[3.6,'step',.4],[4.1,'step',.48],[4.5,'step',.36],[5,'step',.41],[5.6,'step',.33]],()=>{
            tell('home',()=>waitFor(1.55,credits))
          })
       }))
     })
   })
 }
 function credits(){
   transition(1,1.38,()=>{
     s.cine={cut:'quiet',ending:s.ending,u:1};s.still=0;
     audio.score(s.ending==='true'?'last':'wrong');
     viewed.add(s.ending);caps.set(s.ending,!!s.dusk.returned);
     try{store.setItem('mado.end26.'+s.ending,'1');store.setItem('mado.hat26.'+s.ending,s.dusk.returned?'1':'0')}catch{}
     transition(0,1.24,()=>{s.creditAt=s.t;mode('credits')})
   })
 }
 function finishCard(){mode('end')}

 // 冬庭。燃え残りをその場に残すので、一度に三房むしらなくても進める。
 function gardenUse27(id,o,d){
    if(!o)return false;
    if(s.room==='orangery27'&&o.to==='wheel27'&&!d.vines27){
       if(id==='wool27'&&d.pluck27>(d.tufts27||0)){
         const old=d.tufts27||0;
         d.tufts27=d.pluck27;audio.rustle();
         narrate(old?'燃え残った毛に　もう少し重ねた。':'ツルの根元に　毛を詰めた。');
         return true
       }
       if(id==='match27'&&d.match27){
         if(!d.tufts27){audio.effect('dry');narrate('マッチはあるが　燃やすものがない。');return true}
         const full=d.tufts27===3;
         const cues=full?[[.01,'kindle27',1],[.25,'splinter',.42],[.35,'dry'],[.39,'cut',.73],[.47,'dry'],[.54,'snap',.84],[.74,'drag',.47],[.82,'dry']]:[[.01,'kindle27',0],[.46,'dry']];
         cut25(full?'vineFlare27':'vineEmber27',full?3.45:1.58,cues,()=>{
            if(full){d.vines27=true;play()}
            else{d.singe27=true;narrate('毛が少なくて　火がすぐに消えてしまった！\n焦げた毛が　まだ残っている。')}
         })
         return true
       }
    }
    if(id==='gloves27'&&o.id==='briar27'&&d.gloves27&&!d.wheel27){
       hero().dir='up';
       cut25('uncoil27',3.28,[[.026,'dry'],[.142,'strain',.47],[.28,'move'],[.48,'latch'],[.64,'pulley'],[.87,'bolt']],()=>{
          d.wheel27=true;narrate('手袋は　トゲに引っかかって破れた。')
       });
       return true
    }
    return false
 }
 function gardenCheck27(o){
    const d=s.dusk,id=o.id;
    if(s.room==='orangery27'&&o.to==='wheel27'&&!d.vines27){
       narrate(d.tufts27?'枯れたツルの下に　毛がある。':'ツルで道が塞がれている！\n根元のほうは　乾いている。')
    }
    else if(s.room==='wheel27'&&o.to==='spine'&&!d.wheel27){
       audio.effect('rattle',.49);narrate('巻き上げ式の鉄格子だ。\n鎖が　左の壁に続いている。')
    }
    else if(id==='shelf27'){
       audio.effect('turnpage',.68);
       msgList([['','『冬庭の飼育日誌』'],['','「ララは　松に体をこすりつける。\n　おかげで　毛は松やにだらけだ。」'],['','「この毛は　よく燃える。\n　冬のあいだ　暖炉のたきつけに使った。」']],play)
    }
    else if(id==='matchbox27'){
       if(!d.match27){d.match27=true;audio.rustle();narrate('マッチを　入手した！')}
       else narrate('引き出しの中は　マッチの燃えかすばかりだ。')
    }
    else if(id==='peg27'){
       if(!d.gloves27){
          d.gloves27=true;audio.rustle();
          msgList([['','革手袋を　入手した！'],['','指先に　バラのトゲが刺さっていた。']],play)
       }else narrate('刃が欠けた　剪定ばさみだ。')
    }
    else if(id==='lala27'){
       const n=d.pluck27||0;
       const pull=()=>ask('毛をむしりますか？',[['はい',()=>{
           if(n===3){
              audio.score('hush');s.cue=null;s.hint='';s.labelUntil=0;
              positions([{x:188,y:184}],63,.24,()=>{
                 hero().dir='up';
                 cut25('maw27',2.51,[[.042,'dry'],[.18,'turnneck'],[.31,'lunge'],[.42,'snap'],[.49,'chew'],[.63,'chew'],[.78,'drip'],[.86,'chew',.43]],gameOver)
              },157);
              return
           }
           d.pluck27=n+1;
           cut25('pluck27',.58,[[.03,'bell27',n+1]],()=>narrate('アルパカの毛を　入手した！'))
       }],['いいえ',play]]);
       if(n===0)narrate('アルパカだ　ララちゃんという名札を付けている\n毛がふさふさしていて　触ると気持ちいい。',pull);
       else if(n===1)narrate('アルパカは　やや不満そうだ。',pull);
       else if(n===2)narrate('アルパカは　いまにも襲ってきそうだ。',pull);
       else pull()
    }
    else if(id==='briar27'){
       if(d.wheel27)narrate('トゲに　手袋の切れ端が残っている。');
       else narrate('バラの茎で編んだ　ハンドルだ。',()=>ask(d.prick27?'もう一度　素手で回す？':'素手で回す？',[
          ['やめる',play],['回す',()=>{
            hero().dir='up';
            if(d.prick27){
               audio.score('hush');s.cue=null;s.hint='';s.labelUntil=0;
               positions([{x:83,y:127}],65,.31,()=>{
                  hero().dir='up';
                  cut25('bramble27',2.52,[[.02,'cut'],[.14,'strain'],[.29,'snap'],[.38,'chew'],[.66,'dry'],[.81,'drip']],gameOver)
               });return
            }
            d.prick27=true;
            cut25('thorn27',.91,[[.12,'cut'],[.32,'flinch'],[.76,'drip']],()=>msgList([['あかり','痛っ！'],['','トゲが　手のひらに刺さった。\n血を吸ったつぼみが　ひとつ開いた。']],play))
          }]
       ]))
    }else{
       const txt=({
          coldL27:'ガラスに　蔓の影が揺れている。',coldR27:'夕焼けの奥に　松林が見える。',planter27:'土の上に　白い毛が落ちている。',
          press27:'乾いたバラに　虫食いの穴がある。',hay27:'ひと束ぜんぶ　芯まで湿っている。',fence27:'板戸のすきまから　風が吹き込んでくる。',
          trough27:'木のえさ箱だ。\n大きな歯形が　底にまで届いている。',cut27:'水は濁っているのに　バラはしおれていない。',crate27:'根は　どれも鉢を突き破っている。'
       })[id];
       if(!txt)return false;
       narrate(txt)
    }
    return true
 }


 // 耳飾り。外すと額の中の様子が変わる。画面を閉じただけでは危険にならない。
 function pearlFall27(){
   s.route=[];target=null;s.cue=null;s.hint='';s.labelUntil=0;audio.score('hush');
   cut25('oil27',2.88,[[.03,'dry'],[.11,'strain',.51],[.235,'turnneck'],[.28,'scrape',.73],
     [.328,'lunge'],[.497,'snap'],[.57,'heavy'],[.75,'drip'],[.84,'drip',.6]],gameOver)
 }
 function pearlLies27(){
   s.cue=null;s.hint='';s.labelUntil=0;audio.score('hush');
   cut25('pinch27',2.89,[[.018,'lockClick'],[.07,'note',0],[.18,'note',1],[.25,'note',0],[.31,'turnneck'],
      [.39,'sanaRush',.57],[.516,'heavy'],[.532,'snap'],[.70,'keyring',.65],[.88,'note',1]],gameOver)
 }
 function pearlUse27(id,o){
   const d=s.dusk,p=hero(),fake=id==='paste27';
   if(o?.id==='pearlKeeper27'&&!d.pearlPaid27){
      positions([{x:158,y:157}],72,.2,()=>{
         p.dir='up';audio.effect('lockClick',.47);
         if(fake){
            return waitFor(.45,()=>narrate('「……これ、本物じゃない」',pearlLies27))
         }
         d.pearlPaid27=true;d.pearl27=false;
         audio.score('hush');s.cue=null;s.hint='';s.labelUntil=0;
         cut25('dance27',4.45,[[.04,'note',1],[.145,'note',2],[.243,'note',1],[.31,'note',0],[.4,'note',1],
             [.49,'note',2],[.62,'keyring',.75],[.66,'latch'],[.70,'move'],[.85,'reply',.67,-.94]],()=>{
            resumeScore();narrate('大窓の方で　鉄格子の上がる音がした。')
         })
      });return true
   }
   if(o?.id==='pearlLady27'){
      if(!d.pearl27||d.replica27){narrate('耳にはもう　飾りがついている。');return true}
      audio.effect('lockClick',.54);p.dir='up';
      if(fake){d.paste27=false;d.replica27=true}
      else d.pearl27=false;
      s.cue=null;
      cut25('dress27',1.36,[[.11,'dry',.43],[.73,'breath',.26]],()=>narrate('女性の口もとが　少しゆるんだ。'));
      return true
   }
   return false
 }
 function pearlRead27(o){
   const d=s.dusk,p=hero();
   switch(o.id){
   case 'pearlLady27':
      if(d.replica27){narrate('耳もとで　ガラスが光っている。');break}
      if(d.pearl27){narrate('額のふちに　黒い絵の具がたまっている。');break}
      positions([{x:140,y:123}],64,.22,()=>{
         p.dir='up';
         narrate('女性の絵だ。耳飾りが　取れそうだ。',()=>{
             ask('耳飾りを取る？',[
               ['はい',()=>{
                  d.pearl27=true;audio.effect('metal',.58);
                  narrate('耳飾りを　入手した！',()=>{
                     audio.effect('dry',.35);s.tearsAt27=s.t;
                     narrate('女性は　悲しそうな表情をしている')
                  })
               }],['いいえ',play]
             ])
         })
      });break;
   case 'pearlKeeper27':
      if(d.pearlPaid27){narrate('左右の耳から　真珠がひとつずつ下がっている。');break}
      audio.effect('note',1);
      msgList([['','踊り子が　片方の耳を指さした。'],['','「わたしの耳飾り、どこ？\n　片方ないと　うまく回れないの」']],play);
      break;
   case 'pearlFrame27':narrate('横を向いた女性の絵。\n片耳だけ　絵の具がはげている。');break;
   case 'pearlShoes27':narrate('くつ底に　金具がついてる。\n細いひもが　階段の方へ伸びている。');break;
   case 'pearlPalette27':
      audio.effect('turnpage');
      msgList([['','『肖像画の修復記録』'],['','「白い絵の具では　光が足りない。\n　踊り子から　真珠をひとつ借りた」'],
           ['','「耳の手入れをしようと外したら、\n　帰り道にずっと　油のにおいがした」'],
           ['','「今日は　代わりにガラスを留めた。\n　廊下を拭かずにすんだ」']],play);
      break;
   case 'pearlStill27':narrate('キャンバスを裏返すと\n女性の横顔が描いてある。');break;
   case 'pearlVase27':narrate('花びらをさわったら　指に白い絵の具がついた。');break;
   case 'pearlScore27':narrate('「真珠のワルツ」\n踊り子が一周すると　鉄格子が上がる。');break;
   default:return false
   }
   return true
 }

 // ガラス職人の影は、作業台を回って同じ床板を踏む。時間は操作中だけ進む。
 function inWorkshop27(){
    s.patrol27={x:187,y:114,dir:0,clock:0,step:0,corner:0,dim:0};audio.score(s.dusk.dawn27?'still':'hush')
 }
 function workshopTick27(dt){
    if(s.room!=='kiln27'||s.dusk.dawn27)return false;
    if(!s.patrol27)inWorkshop27();
    const sh=s.patrol27,p=hero();
    if(sh.dim>0){
       sh.dim-=dt;if(sh.dim<=0)audio.effect('dry',.58);
       return false
    }
    const points=[[187,230],[360,230],[360,114],[187,114]];
    const [a,b]=points[sh.dir],dx=a-sh.x,dy=b-sh.y,r=Math.abs(dx)+Math.abs(dy),n=Math.min(dt*82,r);
    if(sh.corner>0){sh.corner-=dt}
    else{
       const beat=Math.floor(sh.step/34);
       sh.step+=n;
       if(r>0){sh.x+=Math.sign(dx)*n;sh.y+=Math.sign(dy)*n}
       if(n>=r){sh.dir=(sh.dir+1)%4;sh.corner=.19}
       if(beat!==Math.floor(sh.step/34))audio.effect('childstep',.31,(sh.x-p.x)/380)
    }
    if(Math.abs(sh.x-p.x)>13||Math.abs(sh.y-p.y)>12)return false;
    audio.score('hush');s.labelUntil=0;s.cue=null;s.hint='';s.route=[];target=null;
    p.go=false;
    cut25('blackGlass27',2.14,[[.012,'flinch'],[.19,'strain',.62],[.425,'heavy'],[.48,'snap',.8],[.72,'glassHit',.42]],gameOver);
    return true
 }
 function openSkylight27(){
    const d=s.dusk;
    s.cue=null;s.hint='';s.labelUntil=0;audio.score('hush');
    // 一続きの映像で光の行き先を示す。写真や別の館は使わない。
    positions([{x:150,y:132},{x:199,y:152}],65,.35,()=>{
       hero().dir=s.kids[1].dir='up';
       cut25('slats27',3.36,[[.06,'latch'],[.154,'drag',.66],[.35,'dry'],[.51,'gust'],[.78,'glassHit',.37]],()=>{
         d.dawn27=true;d.crossed=false;d.changed=!d.sealed;
         transition(1,.38,()=>{
           s.fade=0;
           cut25('shaft27',5.06,[[.09,'gust',.29],[.21,'glassHit',.28],[.37,'glassHit',.27],[.52,'glassHit',.36],[.645,'latch'],[.723,'strain',.44],[.846,'heavy',.62],[.91,'reply',.36]],()=>{
             s.fade=1;
             transition(0,.58,()=>{
               audio.effect('lockClick',.68);audio.score('still');
               msgList([['てる','……あっ。玄関の鏡！'],['あかり','階段が戻ってる。１階まで下りよう。']],play)
             })
           })
         })
       })
    })
 }
 function throughGlass27(){
   const d=s.dusk;s.changing=true;
   const a=hero(),b=s.kids[1];
   audio.score('hush');
   positions([{x:57,y:345},{x:57,y:317}],80,.2,()=>{
     a.dir=b.dir='down';audio.stairs();
     tween(.91,u=>{
       step(a,{x:57,y:345+29*u},false);a.alpha=1-easeFrom(u,.09,.53);
       step(b,{x:57,y:317+44*u},false);b.alpha=1-easeFrom(u,.58,.96);
       s.fade=easeFrom(u,.6,1)
     },()=>{
       d.escaped27=true;
       place('foyer',104,102,'down');
       const girl=hero(),boy=s.kids[1];
       s.labelUntil=0;audio.wing(false);audio.below(false);
       girl.alpha=boy.alpha=0;boy.dir='down';
       const f={kind:'homeGlass27',u:0};s.fx=f;
       tween(2.16,u=>{
          f.u=u;s.fade=1-easeFrom(u,0,.26);
          girl.alpha=easeFrom(u,.20,.35);boy.alpha=easeFrom(u,.51,.66);
          step(girl,{x:104,y:102+58*clamp((u-.18)/.61,0,1)},false);
          step(boy,{x:104,y:102+29*clamp((u-.49)/.31,0,1)},false)
       },()=>{
          d.open=false;s.fx=null;s.changing=false;resetTrail();
          girl.go=boy.go=false;girl.dir='up';boy.dir='down';audio.effect('dry',.44);
          waitFor(.54,()=>{audio.effect('gust',.36);girl.dir='right';play()})
       })
     })
   })
 }
 function finishHome27(){
   if(s.finish)return;
   s.finish=true;s.ending=s.dusk.sealed?'true':'bad';s.cue=null;s.labelUntil=0;s.hint='';
   positions([{x:176,y:226},{x:176,y:200}],83,.24,()=>{
     const a=hero(),b=s.kids[1];a.dir=b.dir='down';
     tween(.8,u=>{
       step(a,{x:176,y:226+34*u},false);a.alpha=1-easeFrom(u,.22,.67);
       step(b,{x:176,y:200+50*u},false);b.alpha=1-easeFrom(u,.62,1)
     },leaveHouse)
   })
 }
 function dawnCheck27(o){
   const d=s.dusk,k=o.id;
   if(s.room==='court'&&o.to==='lantern27'&&!d.dawn27){
     rattle26(o,'扉は　向こう側から閉じられている。');
     return true
   }
   if(s.room==='kiln27'){
      if(o.to==='rose'&&!d.paste27&&!d.pearlPaid27&&!d.replica27){
         d.paste27=true;audio.effect('metal',.55);
         msgList([['','一段目のすきまに　何か光っている。'],['','ガラスの耳飾りを　入手した！']],play)
      }
      else if(k==='lamp27'||k==='lampB27'){
         if(d.dawn27)narrate('芯が　燃え尽きている。');
         else ask('ランプの火を吹き消す？',[['吹き消す',()=>{
            audio.effect('gust',.6);s.patrol27.dim=6.8;play()
         }],['やめる',play]])
      }
      else if(k==='bench27')narrate('「奥様の真珠と　寸分違わず。\n　重さだけは　どうにもならぬ」');
      else if(k==='furnace27')narrate(d.dawn27?'窯の底まで　光が差している。':'火の消えた窯に　人の形のすすが残っている。');
      else if(k==='mould27')narrate('しずくの形をした型だ。\n細い金具が　いくつも並んでいる。');
      else return false;
      return true
   }
   if(s.room==='lantern27'){
      if(k==='shutter27'){
        if(d.dawn27)narrate('外は　まだ朝だ。');
        else ask('鎧戸の留め金を外す？',[['外す',openSkylight27],['やめる',play]])
      }
      else if(k==='plan27'){
        msgList([['','４階の天窓から　１階の姿見まで、\n鏡を伝って光が届くように描かれている。'],['','隅に　子供の字がある。\n「ここを開けると　お母さんが来る」']],play)
      }
      else if(k==='scope27')narrate(d.dawn27?'玄関の床が　見える。':'……ずっと下に　玄関の鏡が見える。');
      else if(o.to==='court'&&!d.dawn27)narrate('板戸の下から　細い光が漏れている。');
      else return false;
      return true
   }
   if(!d.dawn27)return false;
   if(k==='lastGlass'){
     narrate('もう　朝の庭しか映っていない。');
     return true
   }
   if(o.stair&&o.exit&&map().shadow){travel(o);return true}
   if(s.room==='passage'&&o.to==='foyer'){throughGlass27();return true}
   if(s.room==='foyer'&&d.escaped27){
      if(k==='entrance')finishHome27();
      else if(k==='mirror')narrate('朝の光の中に　ふたりが映っている。');
      else if(o.to)narrate('（もう、外に出よう）');
      else if(o.kind==='notebook')return false;
      else if(o.key==='window')narrate('葉っぱに　まだ朝露が残ってる。');
      else if(o.key==='clock')narrate('さっきと　同じ時刻だ。');
      else return false;
      return true
   }
   return false
 }


 function duskCheck(o){
   if(dawnCheck27(o))return true;
   if(typeof o.id==='string'&&o.id.startsWith('pearl')&&pearlRead27(o))return true;
   if(gardenCheck27(o))return true;
   if(s.searching)return seekCheck(o);
   if(s.room==='passage'&&o.to==='foyer'){
      audio.score('hush');s.dusk.crossed=true;
      narrate('階段が　なくなっている。',()=>peril26('void26'));return true
   }
   if(o.stair&&o.exit&&map().shadow){peril26('crush26');return true}
   if(map().floor>=3)return lateCheck(o);
   const id=o.id,d=s.dusk;
   if(id==='mirror')mirrorEvent(o);
   else if(o.kind==='notebook')return false;
   else if(id==='cap')hat();
   else if(id==='uniform'){
     if(d.callDone)lines('空の衣桁');
     else{audio.effect('keyring',.79);lines('仕事着')}
   }
   else if(id==='diary')lines('日誌');
   else if(id==='out'&&s.room==='duty'&&!d.callDone)phone();
   else if(o.plate!=null){
      if(d.gone)narrate(Yoi.残り[o.plate]);
      else if(d.pick!=null)narrate('ここからだと　椅子に手が届かない');
      else narrate(Yoi.お皿[o.plate]+'\nお皿のふちに　小さく「人形用」とある',()=>ask('ひと口　食べる？',[
        ['やめておく',play],['食べてみる',()=>supperDeath(o.plate)]
      ]));
   }
   else if(id==='menuCard')lines(d.gone?'食後':'献立',()=>{
      if(d.gone&&d.mealReturns===1)narrate('紙の端に　小さな歯形がふたつ。\n「おかわり　まだ？」');
      else play()
   });
   else if(id==='floorKey'&&House.active(o,s)){d.mealReturns=0;audio.effect('metal');firstPickup('key','鍵')}
   else if(id==='veil')inspectCloset();
   else if(id==='curtain26'){
      audio.rustle();narrate('厚いカーテンだ。裾が少し短い。')
   }
   else if(id==='three'){
      if(d.safe)upstairs(o);else inspectText('three',Yoi.物.three)
   }
   else if(s.room==='parlor'&&id==='stories')tell('supperHint');
   else if(s.room==='parlor'&&id==='portrait')narrate('黒い服の女の人。手には　鍵の束。');
   else if(s.room==='parlor'&&id==='parlorSofa')inspectText(id,Yoi.物.parlorSofa);
   else if(s.room==='east'&&id==='portrait'&&d.callDone){
      if(!d.noticed){d.noticed=true;audio.effect('keyring',.52);tell('vacant')}
      else narrate('椅子の上に　鍵の束が残っている')
   }
   else if(id==='pantry'&&s.room==='atrium')stairDoor(o);
   else if(id==='east'&&d.safe)narrate('扉が開かない！');
   else if(o.to)return false;
   else if(o.seat!=null)dinner(o.seat);
   else if(id==='parlorGram'){
     if(!d.recordPlayed){d.recordPlayed=true;audio.effect('turnpage');narrate('針が　同じところを行ったり来たりしてる。')}else inspectText(id,Yoi.物[id])
   }else if(id==='drawer'){
     const n=d.seen['sick/drawer']||0;
     d.seen['sick/drawer']=n+1;audio.rustle();
     narrate(Yoi.物.drawer[n%2])
   }else{
     const a=Yoi.物[id]||Yoi.物[id.replace(/[0-9]+$/,'')]||Yoi.物[o.key];
     if(!a||(!map().shadow&&id!=='entrance'))return false;
     inspectText(id,a)
   }
   return true
 }
 function examine(o){
   if(!o)return;
   const p=hero();p.dir=o.exit?'down':o.wall?'up':face(p,o);
   if(o.seat!=null)p.dir='down';
   if(s.room==='supper'&&o.to)s.dusk.pick=null;
   if(s.dusk.called&&duskCheck(o))return;
   if(o.to)return travel(o);
   if(o.kind==='notebook')return slots(true,close);
   if(o.id==='sana')return msgList(Kan.待ち合わせ,play);
   if(o.key==='mirror'){
     return positions([{x:o.x,y:o.y+17}],54,.22,()=>{p.dir='up';readItem(o)},o.y)
   }
   readItem(o)
 }
 function readItem(o){
   if(o.key==='wardrobe'&&!s.found)return findSana();
   const key=s.room+'/'+o.id,n=s.examined[key]||0;s.examined[key]=n+1;
   const lines=(o.key==='window'&&['hall','guest','study','music'].includes(s.room)&&Kan.調べる.rear)||Kan.調べる[o.id]||Kan.調べる[o.key]||Kan.調べる[o.key.replace(/[0-9]+$/,'')]||['ここには　いない'];
   const cycle=['floorlamp','chest','lamp','tv','radio'].includes(o.id);
   const text=lines[cycle?n%lines.length:Math.min(n,lines.length-1)];
   switch(o.id){
     case 'gram': audio.gramophone();s.playingUntil=s.t+4.5;break;
     case 'piano': audio.melody(n>0);break;
     case 'tv':case 'radio':audio.switchOn(n%2===0);break;
     case 'floorlamp':audio.tickle();break;
     case 'clock':audio.bell();break;
     case 'lamp':audio.tickle();break;
     case 'chest':audio.door(n%2===0);break;
     default:audio.rustle()
   }
   msgList([['',text]],play)
 }
 function indoorClick(x,y){
    const m=map(),p=hero();
    if(x<0||x>=m.w||y<0||y>m.h+24)return;
    let o=House.hit(m,x,y,images,s);
    if(s.room==='foyer'&&s.found&&!s.dusk.called&&Math.abs(x-House.meet.x)<14&&y>=House.meet.y-32&&y<House.meet.y+5)o=House.meet;
    target=null;s.route=[];
    if(o){
      if(House.distance(p,o)<=23&&(!o.stair||Math.abs(p.x-o.x)<18))return examine(o);
      x=o.x;y=o.exit?m.h-12:o.wall?113:o.y+(o.key==='mirror'?17:14);target=o;
      if(o.side){x=o.x+(o.side==='left'?21:-21);y=o.y}
      if(o.key==='window'&&m.key==='foyer')y=143;
      if(o.seat!=null)y=o.y-61;
      if(o.plate!=null)y=o.y+14;
      if(o.id==='diary')y=169;
      if(o.id==='stories'){x=o.x+22;y=115}
    }
    s.route=route(p,{x:clamp(x,19,m.w-19),y:clamp(y,104,m.h-7)});
    if(!s.route.length){target=null;if(o&&House.distance(p,o)<=23)return examine(o)}
 }
 function indoorMove(dt,dx,dy,boost){
   const p=hero(),m=map(),amount=dt*(pace(boost));
   if(s.chase)return flight(dt,dx,dy,boost);
   if(s.searching&&seekTick(dt))return;
   const before=p.distance;
   p.go=false;
   if(dx||dy){
     s.route=[];target=null;
     let {x,y}=p;const k=amount/Math.hypot(dx,dy);
     if(!blocked(x+dx*k,y))x+=dx*k;
     else if(dx&&!dy){
       // 横の開口部の敷居に沿って数ドットだけ寄せる。
       const door=m.items.find(o=>o.side===(dx<0?'left':'right')&&Math.abs(x-o.x)<24&&Math.abs(y-o.y)<39);
       if(door&&Math.abs(y-door.y)>16){
         const ny=y+Math.sign(door.y-y)*k;if(!blocked(x,ny))y=ny
       }
     }
     if(!blocked(x,y+dy*k))y+=dy*k;
     if(x!==p.x||y!==p.y)step(p,{x,y});else p.dir=face(p,{x:x+dx,y:y+dy})
   }else if(s.route.length)progress(p,s.route,amount);
   followCam(dt);
   if(s.dusk.rescued&&s.kids.length>1){s.kids[1].go=false;if(p.go)follow(p.distance-before)}
   if(s.room==='pearlSalon27'&&s.dusk.pearl27&&!s.dusk.replica27&&(Math.abs(p.x-140)>21||p.y>136))return pearlFall27();
   if(workshopTick27(dt))return;
   if(s.room==='spine'&&crossing25())return;
   if(s.eye&&moonTick(dt,p.distance-before))return;
   if(s.room==='lane26'&&!s.dusk.tapPane26&&p.x>=271&&p.x<=471){
      s.tap26=s.t;s.dusk.tapPane26=true;audio.effect('knock',.44,p.x<377?.52:-.52)
   }
   if(s.room==='arch26'&&!s.dusk.dawn27)s.dusk.changed=!s.dusk.sealed&&p.x>353;
   if(s.eye&&s.eye.phase==='look'&&s.eye.alarm>.15&&s.route.length){s.route=[];target=null}
   if(s.room==='east'){
     if(!s.dusk.met&&p.x>=588&&!s.dusk.callDone)return glimpse();
     if(s.dusk.callDone&&!s.dusk.safe&&p.x<=439)return traceToBedroom()
   }
   if(s.room==='upper'&&s.dusk.safe&&!s.dusk.heard&&p.x>250){
      const goal=target;
      s.dusk.heard=true;audio.effect('childstep',.44,.78);p.dir='down';
      return waitFor(.55,()=>lines('呼び声',()=>{
        play();
        if(goal?.to==='vest')indoorClick(goal.x,goal.y+3)
      }))
   }
   if(!s.route.length&&target){
      let o=target;target=null;if(House.distance(p,o)<=23)return examine(o)
   }

   if(dy>=0)s.exitLock=false;
   s.cue=houseNear();
   if(s.cue?.id==='mirror'&&s.dusk.open&&!s.dusk.escaped27&&dy<0&&p.y<=119&&Math.abs(p.x-104)<17)return examine(s.cue);
   if(s.cue?.to||s.cue?.threshold||s.cue?.id==='entrance'&&s.dusk.escaped27){
     const a=s.cue;
     // 一歩の最長距離は走行時に２．３５ドット。壁の手前に止まる端数も出口に含める。
     if(a.side){
       const dir=a.side==='left'?-1:1;
       if(dx*dir>0&&Math.abs(p.x-a.x)<=22&&Math.abs(p.y-a.y)<=26)return examine(a);
       return
     }
     if(a.exit&&dy>0&&p.y>=m.h-10&&Math.abs(p.x-a.x)<a.w)return examine(a);
     if(!a.exit&&dy<0&&p.y<=a.y+10&&Math.abs(p.x-a.x)<a.w-3){
       if(!s.exitLock){s.exitLock=true;return examine(a)}
     }
   }
 }
 function tick(dt,dx=0,dy=0,boost=false){
   if(s.menu&&!s.title)return;
   s.t+=dt;
   if(s.mode==='over'){if(s.t-s.overAt>=2.68)deathSlots();return}
   if(s.mode==='recall'){recollect();return}
   if(s.chimeAt&&s.t>=s.chimeAt){
      s.chimeAt=0;
      if(s.room==='sick'&&!s.changing)audio.effect('keyring',.58)
   }
   if(s.board){updateBoard25(dt);return}
   if(s.mode==='credits'){if(s.t-s.creditAt>27)finishCard();return}
   if(s.mode==='ring'&&s.t-s.rang>=2.8){s.rang=s.t;audio.effect('phoneBuzz')}
   if(s.menu){if(s.menu.title)titleStep(dt);return}
   if(s.typing)print();
   if(anim){
     let q=anim;q.time+=dt;let k=Math.min(1,q.time/q.sec);q.draw(k);
     if(k>=1){anim=null;q.next()}
   }else if(s.mode==='count')hiding(dt);
   else if(s.mode==='play'){
     const n=Math.max(1,Math.ceil(dt*60));
     for(let i=0;i<n&&s.mode==='play'&&!s.menu;i++)moving(dt/n,dx,dy,!!boost||s.autoRun)
   }
 }
 home();
 return {s,tick,choose,moveMenu,interact,pause,click,home,read,inventory,boardKey,belongings}
}
