'use strict';
// 進行と移動。背景描画、音、操作ボタンからは独立させる。
function fullWidth(text){
 return String(text).replace(/[｡-ﾟ]+/g,m=>m.normalize('NFKC')).replace(/[\u3001 \t]/g,'　').replace(/[!-~]/g,c=>String.fromCharCode(c.charCodeAt(0)+0xfee0))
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
       if('。！？…」』）'.includes(chars[end]))end++;
       if('「『（'.includes(chars[end-1]))end--;
       lines.push(chars.splice(0,end).join('').trimEnd());
       while(chars[0]==='　')chars.shift()
     }
     if(chars.length||!line.length)lines.push(chars.join('').trimEnd())
   }
   const out=[];
   while(lines.length)out.push([id,lines.splice(0,2).join('\n')]);
   return out
 }
 const {path,spots,gx}=Field;
 const trailGap=29;
 const pace=running=>running?141:60;
 const blocked=(x,y)=>s.room?House.blocked(map(),x,y,s)||(s.room==='foyer'&&s.found&&!s.dusk.called&&Math.hypot(x-House.meet.x,y-House.meet.y)<14):Field.blocked(x,y);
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
   if(data?.room && data.layout<=28 && data.dusk){
     const d=data.dusk;
     if(['orangery27','paddock27','fireBook27','tool27','wheel27','pearlHall27','pearlDesk27','pearlBox27','pearlSalon27'].includes(data.room)){
        if(['tool27','wheel27'].includes(data.room))d.vines27=true;
        data.room='orangery27';data.kids=[actor(0,566,154,'down')];data.trail=[{x:566,y:154}];
     }
     if(data.room==='kiln27')d.vines27=true;
     if(d.paste27||d.pearl27||d.replica27||d.pearlPaid27)d.needle28=true;
     for(const id of ['gloves27','prick27','wheel27','paste27','pearl27','replica27','pearlPaid27'])delete d[id];
   }
   if(data?.room && data.layout<=27 && data.dusk){
     const d=data.dusk,m=House.rooms[data.room];
     if(!m&&['sunGarden','sunBird','starNeedle','starSilk'].includes(data.room)){
        data.room='rose';data.kids=[actor(0,198,216,'up')];data.trail=[{x:198,y:216}];
     }
     if(d.lunaSet)d.starSilver=true;
     if(d.sunSet)d.starGold=true;
     if(d.starWoven||d.star||d.starSet)d.starGold=d.starSilver=d.starReady=true;
     if(m?.floor===4||d.unlatched||d.dawn27){
       d.sun=d.luna=d.star=d.starWoven=d.starReady=d.starSilver=d.starGold=d.sunSet=d.lunaSet=d.starSet=d.unlatched=true
     }
   }
   if(data?.room&&(data.layout<=30&&data.room==='arch26'||data.layout<=28&&data.room==='court')){
      const q=data.kids?.[0],m=House.rooms[data.room];
      if(!q||House.blocked(m,q.x,q.y)){
         const [x,y]=m.key==='court'?[299,228]:[86,338];
         data.kids=[actor(0,x,y,'up')];data.trail=[{x,y}]
      }
   }
   if(data?.room&&data.layout<=28){
      const warp29=(room,x,y)=>{data.room=room;data.kids=[actor(0,x,y,'up')];data.trail=[{x,y}]};
      if(data.room==='rose')warp29('rose',552,265);
      if(data.room==='toys25'||data.room==='starVault')warp29('rose',185,141);
      if(data.room==='bay26'||data.room==='desk26')warp29('desk26',462,250);
      if(data.room==='moonPump')warp29('basin25',413,127);
      else if(data.room==='basin25'&&data.kids[0].x>200)warp29('basin25',177,159);
      if(data.room==='time25')warp29('time25',180,145);
   }
   if(data?.room&&data.dusk&&data.layout<=30){
      const d=data.dusk;
      if(d.starWoven&&d.sunSet&&d.lunaSet&&!d.star)d.spill31=true;
      if(d.sunSet&&d.lunaSet)d.starReady=true;
      if(data.room==='time25'){
         data.kids=[actor(0,58,178,'right')];data.trail=[{x:58,y:178}];
      }
      if(data.room==='rose'&&data.layout<29){
         data.kids=[actor(0,552,265,'up')];data.trail=[{x:552,y:265}];
      }
   }
   if(data?.room&&![16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33].includes(data.layout)&&(!House.rooms[data.room]||House.rooms[data.room].shadow)){
     data.room='foyer';data.kids=[actor(0,104,131,'up')];data.trail=[{x:104,y:131}];data.found=true;
     data.dusk={called:true,calledOut:true,open:false}
   }
   if(data?.layout<=30&&['basin25','watch25'].includes(data.room)){
      data.room='basin25';data.kids=[actor(0,61,198)];data.trail=[{x:61,y:198}];
   }
   return data&&data.kids?.length>=1&&(!data.room||House.rooms[data.room])&&data.trail?.length?data:null}catch{return null}};
 const saved=()=>[1,2,3].some(n=>read(n));
 function message(text,duration=2){s.hint=fullWidth(text);s.hintEnd=s.t+duration}
 function save(n){
  if(prologueOnly)return;
  if(![1,2,3].includes(n)||!(s.room?map().items.some(o=>o.kind==='notebook'&&House.distance(hero(),o)<=23):nearby()?.kind==='post'))return;
  try{
    const {kids,birds,joined,talks,clues}=s;
    store.setItem(key(n),JSON.stringify({layout:33,dusk:s.dusk,room:s.room,found:s.found,examined:s.examined,searched:s.searched,kids,trail,birds:birds.map(a=>a===null?null:-5),joined,talks,clues,date:Date.now()}));
    if(n){message('記録　'+n+'　に保存しました');audio.write()}
  }catch{if(n)message('このブラウザには保存できません')}
 }
 function inactive(){
  s.route=[];target=null;s.kids.forEach(a=>a.go=false);
  
 }
 // 会話の進行と、文字の表示を分けて管理する。時間は秒。
 const interval=.052;
 const graphemes=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ja',{granularity:'grapheme'}):null;
 let glyphs=[],cursor=0,printAt=0;
 function show(line,keep=false){
   line=[line[0],s.mode==='count'?line[1]:fullWidth(line[1])];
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
     const pause=/[。！？!?]/.test(ch)?.21:ch==='…'?.175:ch==='\u3001'?.12:ch==='\n'?.105:/[，　 ]/.test(ch)?.095:0;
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
   const rows=Object.entries(Story.endings).filter(([id])=>id!=='walk46'||viewed.has(id)).map(([id,[name,num]])=>[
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
   s.cine={cut:id==='walk46'?'garden46':id==='bad'?'window':'home',ending:id,u:0};
   audio.effect('turnpage');audio.score(id==='bad'?'wrong':'last')
 }
 function recollect(){
    const t=s.t-s.rememberAt;
    if(s.ending==='true'){
       s.fade=t<12.5?easeFrom(t,11.78,12.5):1-easeFrom(t,12.5,13.36);
       s.cine.cut=t<12.5?'home':'porch49';
       s.cine.u=t<12.5?Math.min(1,t/12):Math.min(1,(t-12.5)/5);
       return
    }
    if(s.ending==='walk46'){
       const before=s.cine.u*Story.after50;
       const at=Math.min(1,t/Story.after50);
       for(const [when,effect,level] of Story.cues50){
          if(before<when&&at*Story.after50>=when)audio.effect(effect,level)
       }
       s.cine.u=at;return
    }
    s.cine.u=Math.min(1,t/8)
 }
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
   audio.hunt(false);audio.score('hush');
   close();anim=null;callback=null;mode('over');
   Object.assign(s,{fade:1,fx:null,cine:null,chase:null,rush:null,searching:null,exposure:null,hint:'',changing:false,overAt:s.t});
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
   sunBag31(item,d);
   if(d.box31)item('box31','オルゴール','ふたを開けると　子守唄が流れる\n底に　滑り止めの赤い布');
   function item(id,name,desc){list.push({id,name,desc})}
   if(d.cap&&!d.returned)item('cap','てるの帽子','緑色の野球帽　つばの裏に　てるの名前\nつばの先が　少し曲がっている');
   if(d.key&&!d.unlocked)item('key','階段室の鍵','食堂で拾った小さな鍵\n「階段室」と彫ってある');
   for(const [id,mark] of [['luna','月'],['sun','太陽'],['star','星']]){
      if(d[id]&&!d[id+'Set'])item(id,mark+'のガラス','光に透ける　'+mark+'の形のガラス\n３階の大窓と　同じ縁取り')
   }
   if(d.rabbit33&&!d.letter33)item('rabbit33','赤い紙のうさぎ','耳の裏に　小さな字で「おかあさんへ」');
   if(d.reply46&&!d.sill46)item('reply46','白い紙のうさぎ','「明日は　窓をあけて　歌うね」');
   if(d.needle28&&!d.lullaby28)item('needle28','蓄音機の針','小さな紙袋に　「子供部屋」とある');
   if(d.deskKey&&!d.caseOpen)item('deskKey','小箱の鍵','木札に「書斎」と焼き印がある');
   if((d.latch25&&!d.rescued)||(d.spare48&&!d.panel48))item('latch25','窓の取っ手','真鍮の取っ手　裏に　小さな四角い突起');

   if(d.hay28)item('hay28','牧草','ほどいた束から　草の匂いがする');
   if(d.match27&&!d.vines27)item('match27','マッチ','小さな赤い箱　まだ何本も残っている');
   if(d.pluck27>(d.tufts27||0)&&!d.vines27)item('wool27','アルパカの毛　'+'０１２３'[d.pluck27-(d.tufts27||0)]+'房','軽くて　指の間からこぼれそうだ');
   item('phone','スマートフォン',d.callDone?'最後の着信　瀬底　紗名\n圏外':'青い海の写真を待ち受けにしている');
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
   if(sunUse31(id,o))return;
   if(id==='box31'&&s.room==='rose'&&o?.id==='balcony29')return bait31();
   if(id==='box31'&&moonUse31(o))return;
   if(gardenUse27(id,o,s.dusk))return;
   const d=s.dusk,k=o?.id;
   if(id==='reply46'&&d.escaped27&&s.room==='foyer'&&o?.key==='window'){
     if(!d.lullaby28)return narrate('耳の裏に　小さな音符が描いてある');
     return windowsill46()
   }
   if(id==='rabbit33'&&k==='mitten32')return deliver33();
   if(id==='rabbit33'&&k==='walk32')return narrate('同じ折り方だ　絵のうさぎは　白い');
   if(id==='needle28'&&k==='music26')return record28();
   if(id==='key'&&s.room==='atrium'&&k==='pantry')return stairDoor(o,true);
   if(id==='key')return narrate('「階段室」って彫ってある');
   if(['star','luna','sun'].includes(id)&&k==='westRose')return setPiece(id);
   if(id==='deskKey'&&k==='case26'){
      audio.effect('lockClick');d.caseOpen=d.latch25=true;
      return cut25('box26',.85,[[.46,'metal',.72]],()=>narrate('窓の取っ手を　入手した！'))
   }
   if(id==='latch25'){
      if(k==='panel48'&&d.spare48&&!d.panel48){
         hero().dir='up';
         return cut25('panel48',.93,[[.04,'metal',.47],[.29,'lockClick',.62],[.39,'strain',.42]],()=>{
           d.panel48=true;play()
         })
      }
      if(k==='lockWindow'&&!d.rescued)return unseal();
      if(k==='lockWindow')return narrate('窓は　もう開いている')
   }
   if(id==='cap'&&k==='westRose'&&!d.unlatched&&!d.rescued){
      if(d.hatAtWindow31)return narrate('ガラスに　指の跡が残っている');
      d.hatAtWindow31=true;
      audio.rustle();
      return cut25('breath31',3.82,[[.18,'knock',.48],[.23,'breath',.32],[.36,'dry',.3],[.61,'dry',.28]],()=>{
         s.fx={kind:'breath31',u:1};
         msgList([['あかり','（……てるの字だ）']],()=>{s.fx=null;play()})
      })
   }
   if(id==='phone'){
      if(d.called)return narrate('圏外だ');
      return narrate('お母さんからのメッセージだ\n「お昼までには帰ってね」')
   }
   const item=belongings().find(it=>it.id===id);
   if(item)narrate(item.desc);else play()
 }
 function pause(){
   if(s.mode==='notice')return home();
   if(s.mode==='threshold'&&prologueOnly)return entrance();
   if(s.mode==='recall')return gallery();
   if(s.fx?.kind==='film35')return stopFilm35(false);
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
   audio.room(false);s.birds=[null,null];s.joined=false;s.talks=[0,0,0];s.clues={};s.kids=[actor(0,path(1082),1082),actor(1,path(1082),1082+trailGap)];
   if(data){for(let k of ['kids','birds','joined','talks','clues'])s[k]=data[k];trail=data.trail;
      if(data.room){s.room=data.room;s.found=data.found;s.examined=data.examined||{};s.searched=data.searched||{};
        // 配置変更より前の記録を読み込むときも、解いた仕掛けや取得した鍵を維持する。
        if([17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33].includes(data.layout)){
          Object.assign(s.dusk,data.dusk||{});
          // 旧版の入室回数では食前と食後が区別できないため、食後の再訪を新たに数える。
          delete s.dusk.mealTrips;
          const v=s.dusk;
          delete v.mirror25;delete v.rattles26;
          if(v.rescued&&v.returned!==false)v.cap=v.returned=true;
          // 旧版の窓を調べてから窓廊下の手前で保存した記録にも、閉める機会を残す。
          if(!v.dawn27&&!v.sealed&&v.changed&&s.room!=='arch26'&&s.room!=='lantern27')v.changed=v.found46=false;
          if(v.rescued&&(v.eastOpen||v.sawMorning||v.dawn27||['watchRoom26','porch25','arch26','dressing25'].includes(s.room)))v.high43=true;
          if(data.layout<32){
            // 以前の分岐を確定済みの記録はそのまま。旧・採光室でも扉を出られる。
            if(v.sealed)v.held32=true;
            if(v.dawn27||s.room==='lantern27')v.changed=!v.sealed;
          }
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
        if(s.room==='orangery27')resetLala28();
        if(s.room==='watchRoom26'&&blocked(hero().x,hero().y)){s.kids=[actor(0,94,199,'up')];resetTrail()}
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
     if(data&&s.room==='lantern27'&&!s.dusk.dawn27)return stairReturn32();
     if(data){if(s.dusk.relocated){delete s.dusk.relocated;message('旧版の記録　３階の大窓から再開します',3.8)}play();return}
     msgList(D.冒頭,play)
   })
 }
 // 通った道を短い線分で保存し、同じ道を一人ずつ遅れて歩かせる。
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
   const gap=s.room?34:trailGap;
   for(let i=1;i<s.kids.length;i++){
     const near=s.room==='arch26'&&s.dusk.held32&&hero().x<518;
     let a=s.kids[i],v=previous((near?15:gap)*i);
     // 折り返しで前の子と重なる場合、道が空いている側に半歩よける。
     for(let j=0;j<i;j++){
       const b=s.kids[j],d=len(v,b);
       if(d>=(near?12:28))continue;
       const h=previous(gap*i-4),dx=h.x-v.x,dy=h.y-v.y,l=Math.hypot(dx,dy)||1;
       const side=a.side||1,shift=18*(1-smooth(d/28));
       for(let sign of [side,-side]){
         let u={x:v.x-sign*dy/l*shift,y:v.y+sign*dx/l*shift};
         if(clear(v,u)){a.side=sign;v=u;break}
       }
     }
     const dl=len(a,v),limit=lastTravel*1.6;
     if(dl>limit)v={x:a.x+(v.x-a.x)*limit/dl,y:a.y+(v.y-a.y)*limit/dl};
     if(clear(a,v))step(a,v);
     else step(a,previous(gap*i))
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
   const a=hero(),b=s.kids[1],y=a.y,x=path(y);
   b.dir=face(b,a);
   msgList(D.合流前の雑談.slice(0,1),()=>{
     a.dir=face(a,b);
     msgList(D.合流前の雑談.slice(1),()=>waitFor(.22,arrive))
   });
   function arrive(){
     b.dir='down';
     msgList(D.後ろからの声,()=>{
       const ny=y+181,n=actor(2,path(ny),ny);s.kids.push(n);
       positions([{x:x-18,y},{x:x+18,y:y+11},{x:path(y+52),y:y+52}],pace(false),1.85,()=>{
         a.dir=b.dir='down';n.dir='up';
         msgList(D.さなと合流,()=>{
           positions([{x,y},{x,y:y+trailGap},{x,y:y+trailGap*2}],52,.57,()=>{
             s.joined=true;s.talks[1]=0;for(let c of s.kids)c.dir='up';resetTrail();play()
           },y-10)
         })
       },y+30)
     })
   }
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
    if(s.fx?.kind==='past43'&&s.finishPast43&&s.fx.u>.13){const done=s.finishPast43;s.finishPast43=null;anim=null;return done()}
    if(s.mode==='notice')return begin(null,true);
    if(s.menu)return choose();
    if(s.mode==='over'){if(s.t-s.overAt>.68)deathSlots();return}
    if(s.mode==='count')return countNext();
    if(s.mode==='talk'&&s.typing){
      s.visible=s.line[1];s.typing=false;after=s.t;return
    }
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
    if(s.mode==='play'){
       // 会話を送るキーでは分岐させない。照のところまで歩いたときだけ合流。
       if(s.room==='arch26'&&s.dusk.wait32)return;
       inactive();const o=nearby();
       if(!o&&speakToTeru31())return;
       check(o)
    }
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
   if(s.tag31)audio.hunt(false);
   s.lastIt31=s.tag31=s.below30=null;s.bootPath31=s.puddle31=null;
   stopNursery31();
   s.trace31=null;
   s.touch50=s.tap26=null;s.after48=s.third48=s.wall28=s.patrol27=s.portrait46=null;
   Object.assign(s,{peekRoom:false,eye:null,hitToy:null,missUntil:0,solvedPanes:false});

   s.overAt=0;s.mealPeekAt=null;s.rabbitAt47=s.glassRun46=null;s.rabbitNear47=false;
   s.solvedPanes=null;
   anim=null;callback=null;target=null;
   Object.assign(s,{thirdStart:0,hallShotAt:-10,rush:null,shiver:null,cine:null,exposure:null,searching:null,ending:null,still:null,creditAt:0,mirrorFocus:0,chimeAt:0,veilTime:0,chase:null,onPhone:false,fromUp:false,dusk:{called:false,open:false,seats:[2,0,1],seen:{},pick:null},fx:null,ghost:null,projection:null,room:null,changing:false,entryShot:false,found:false,opened:false,examined:{},searched:{},playingUntil:0,
     roomLabel:'',labelUntil:0,finish:false,notice:0,voice:false,sanaLeaving:false,blackout:0,exitLock:false,backLock:false})
 }
 function map(){return House.rooms[s.room]}
 function place(room,x,y,dir,record=true){
   s.touch50=s.tap26=null;s.after48=s.third48=s.wall28=null;
   s.trace31=null;s.parted32=null;s.dusk.wait32=s.dusk.pass32=false;
   if(room==='orangery27')resetLala28();
   if(room==='kiln27')seedShadows28();else s.patrol27=null;
   if(record&&s.room&&s.room!==room){
      // 実際にくぐった戸だけを記録する。同じ二部屋をつなぐ左右の戸は別々。
      const from=s.room, d=s.dusk;
      const gates=House.rooms[room].items.filter(o=>o.to===from);
      const distance=o=>Math.hypot(o.x-x,o.y-y);
      const gate=gates.sort((a,b)=>distance(a)-distance(b))[0];
      const pair=gate?.pair||'';
      const marks=d.doors30??={};
      marks[from+'/'+room+'/'+pair]=marks[room+'/'+from+'/'+pair]=true;
      d.entry29={room,from,x,y,pair}
   }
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
     const first=entry.y+(entry.exit?2:-12);
     const end=entry.y+(s.dusk.rescued?(entry.exit?-41:39):(entry.exit?-33:29));
     // 足元の最終位置に二人の間隔を確保。照が上の段から追いつくまでカメラは明莉を追う。
     place(o.to,entry.x,end,dir);
     const boy=s.kids[1],behind=boy?.y;
     tween(boy ? .56 : .38,u=>{
       const y=first+(end-first)*u;
       step(hero(),{x:entry.x,y},false);
       s.cam.y=y-13;
       if(boy){
         step(boy,{x:entry.x,y:behind+y-end},false);
         boy.alpha=smooth(clamp((u-.64)/.33,0,1))
       }
       s.fade=1-smooth(u)
     },()=>{s.changing=false;s.exitLock=false;resetTrail();arrived(from)})
   })
 }
 function travel(o){
   
   const from=s.room,dest=o.to;
   if(from==='rose'){endTag31();s.below30=null}
   const m=House.rooms[dest],gate=m?.items.find(a=>a.to===from&&(!o.pair||o.pair===a.pair))||(dest==='foyer'?m?.items.find(a=>a.id==='mirror'):null);
   if(!gate){console.warn('扉の行き先を確認してください',from,dest);return narrate('扉が開かない')}
   if(from==='watch25')stopNursery31();
   s.eye=null;s.changing=true;
   if(o.stair)return takeStairs(o);
   if(dest==='passage'&&from==='foyer')audio.stairs();else audio.door();
   // 食堂を出る足に重ねる。通常の暗転もマップ切替も同じタイミング。
   const leave=from==='supper',p=hero(),sx=p.x,sy=p.y;
   const runOut=leave?pace(dashing&&p.go):0;
   const d=s.dusk,startFade=s.fade;
   if(leave&&d.key&&d.turned&&!d.gone&&!d.mealReturns&&!d.dawn27)s.rabbitAt47=s.t;
   tween(.34,u=>{
     if(leave&&!u)p.go=true;
     if(leave&&u>0){
       const dist=runOut*.34*u;
       step(p,{x:sx+clamp(154-sx,-dist*.38,dist*.38),y:sy+dist},false)
     }
     s.fade=startFade+(1-startFade)*smooth(u)
   },()=>{
     if(from==='supper'){
       if(s.dusk.key)s.dusk.gone=true;
       s.rabbitAt47=null;s.rabbitNear47=false;s.mealPeekAt=null
     }
     if(dest==='supper'&&(d.key||d.dawn27||d.rescued)){
       d.gone=true;
       // 照と帰るときは空席だけ。復路の到着処理では襲撃を再生しない。
       d.mealReturns=(d.dawn27||d.rescued)?0:(d.mealReturns||0)+1;
       s.mealPeekAt=d.mealReturns===1?s.t:null;
       if(d.mealReturns===2){
         s.fx={kind:'fifthMeal',u:0};
         audio.score('hush')
       }
     }
     // 帰り道は敷居と明莉の間に照の一歩ぶんを残す。
     const side=s.dusk.rescued?53:42;
     if(gate.side)place(dest,gate.x+(gate.side==='left'?side:-side),gate.y,gate.side==='left'?'right':'left');
     else if(gate.exit)place(dest,gate.x,m.h-47,'up');
     else place(dest,gate.x,gate.y+(s.dusk.rescued?40:31),'down');
     transition(0,.38,()=>{s.changing=false;s.exitLock=false;arrived(from)})
   })
 }
 function speakToTeru31(byClick=false){
   const p=hero(),b=s.kids[1],d=s.dusk,r=s.room;
   if(!r||!d.rescued||b?.id!==1||!b.alpha||len(p,b)>46||!clear(p,b))return false;
   if(r==='arch26'&&d.wait32)return false;
   if(!byClick&&face(p,b)!==p.dir)return false;
   const old=p.dir;
   p.dir=face(p,b);b.dir=face(b,p);
   let words;
   if(r==='lane26'&&d.count43)words='……誰もいなかったよね';
   else if(r==='lane26'&&d.pane26)words='ぼく　何も言ってないよ';
   else if(r==='lane26'&&d.hit50)words='……ぼく　こっちにいるよ';
   else if(d.dawn27)words=House.wayHome(s)?.line||'ぼく　今度はちゃんとついてくから';
   else if(r==='porch25')words='お姉ちゃん　ぼくの後ろに誰かいる？';
   else if(r==='dressing25')words=d.letter33?'……あの絵　さっきから　３人いた？':d.rabbit33?'あれ　色ちがいだね':'あのポケット　うさぎの耳が出てるよ';
   else if(r==='arch26'&&d.held32)words='……もう　はなさないでね';
   else if(r==='watchRoom26'&&d.watched35)words='……木の陰から出てきたとき\nリボン　してなかったよね';
   else if(r==='watchRoom26'&&!d.eastOpen){
      if(d.sawMorning)words='あの窓　まだ音がする';
      else words='あのベンチ　今朝通ったとこだよね'
   }else if(r==='loft26'&&!d.high43)words='あの扉　金具がついてるね';
   else if(r==='cot26'&&d.lullaby28)words='最後の声　誰の声？';
   else if(r==='lane26'||r==='watchRoom26')words='ぼく　もう窓のほう見たくない';
   else words='お姉ちゃん　帰ろ';
   msgList([['てる',words]],()=>{p.dir=old;play()});
   return true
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
   play();menu(name,rows.map(([label,fn])=>[label,go(fn)]),go(cancel),false,'choice')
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
   if(s.room==='foyer'&&!d.open)d.walk31=[[Math.round(p.x),Math.round(p.y)]];
   if(s.room==='foyer'&&!d.calledOut){
     d.calledOut=true;
     return tween(.52,u=>{if(u>.5)p.dir='right'},()=>lines('玄関'))
   }
   if(s.room==='atrium')d.crossed=true;
   if(s.room==='orangery27')audio.score('normal');
   if(s.room==='spine'||s.room==='vest'&&from==='spine')audio.score('hush');
   play()
 }
 function mealMusic(){
    const d=s.dusk;audio.score(d.gone?'empty':d.turned?'hush':'supper')
 }
 // 明莉の足が最初の段に乗ってから木が軋む。上階でも同じ方向に歩き続ける。
 function climbMirror29(o){
   const p=hero(),landing=House.rooms.passage.items.find(it=>it.to==='foyer');
   s.changing=true;
   positions([{x:o.x,y:o.y+5}],68,.06,()=>{
      const start=p.y;
      p.dir='up';s.fx={kind:'climb29',u:0};
      tween(.17,u=>step(p,{x:o.x,y:start+(o.y-5-start)*u},false),()=>{
         audio.stairs();
         tween(.7,u=>{
            const phase=u*4,b=Math.floor(phase),k=smooth(Math.min(1,(phase-b)*1.22));
            step(p,{x:o.x,y:o.y-5-(b+k)*7},false);
            p.dir='up';p.go=true;p.alpha=1-easeFrom(u,.67,1);
            s.fx.u=u;s.fade=easeFrom(u,.4,1)
         },()=>{
            place('passage',landing.x,landing.y-7,'up');
            s.dusk.crossed=false;
            tween(.76,u=>{
               const q=smooth(u);
               s.fx={kind:'landing29',u};s.fade=1-easeFrom(u,0,.43);
               step(hero(),{x:landing.x,y:landing.y-7-40*q},false);
               s.cam.y=hero().y-13
            },()=>{
               s.dusk.crossed=true;s.fx=null;s.changing=false;s.exitLock=false;
               resetTrail();arrived('foyer')
            })
         })
      })
   },o.y)
 }

 function mirrorEvent(o){
   const d=s.dusk;
   if(d.open)return climbMirror29(o);
   positions([{x:o.x,y:o.y+22}],65,.21,()=>{
     hero().dir='up';remember31(hero(),true);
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
   if(d.turned)return narrate('３匹とも　じっと私を見ている');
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
 // 鍵の音が止み、紗名が目を合わせる。ひと呼吸だけ、いつもの顔のまま。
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
   },()=>waitFor(.64,()=>{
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
     if(Math.abs(c.x-p.x)<=11&&Math.abs(c.y-p.y)<=11){caught();return}
   }
   followCam(dt)
 }
 function endInHall(){
    s.fade=1;s.fx=null;s.changing=false;s.searching=null;s.chase=null;
    audio.hunt(false);audio.score('hush');gameOver()
 }
 function caught(){
   const p=hero(),{x,y}=s.chase;
   s.chase=null;s.searching=null;audio.hunt(false);audio.score('hush');
   s.hint='';p.dir=x<p.x?'left':'right';
   let hit=false;
   const rush=.12;
   tween(rush+1.25,u=>{
     const sec=u*(rush+1.25),jump=Math.min(1,sec/rush),hold=clamp((sec-rush)/1.25,0,1);
     if(!hit&&jump>=.95){hit=true;audio.effect('caught')}
     if(hold>.08)p.alpha=0;
     s.fx={kind:'seized',u:hold,jump,x,y};s.fade=smooth(clamp((hold-.68)/.31,0,1))
   },endInHall)
 }
 function escape(){
   // 二人が同じ角を順に曲がる。明莉が敷居を越えるまで画面は暗くしない。
   const p=hero(),a={...p},h=s.chase,origin={...h};
   const corner=63,across=a.x-corner,behind=origin.x-corner;
   const length=across+(234-a.y);
   s.chase=null;s.changing=true;
   tween(length/154,u=>{
     const d=u*length;
     step(p,{x:a.x-Math.min(d,across),y:a.y+Math.max(0,d-across)},false);
     const run=Math.min(d,Math.max(0,behind+204-origin.y));
     h.x=origin.x-Math.min(run,behind);h.y=origin.y+Math.max(0,run-behind);
     h.facing=run>behind?0:1;
     const prev=h.stride;h.stride=origin.stride+run;
     if(Math.floor(h.stride/35)>Math.floor(prev/35))audio.effect('heavy',.65);
     s.fx={kind:'turn46',hunter:h};s.fade=easeFrom(p.y,211,234)
   },()=>{
     s.fx=null;audio.hunt(false);audio.score('hush');
     place('upper',328,131,'left');s.labelUntil=0;
     transition(0,.26,landingRun)
   })
 }
 function landingRun(){
   // 追跡終了。ここでは時間をかけて隠れ場所を選べる。
   s.changing=false;s.fx=null;s.searching={time:0};play()
 }
 function seekCheck(o){
   const p=hero();
   if(o.id==='veil'||o.id==='curtain26'){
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
   s.searching=null;
   s.hint='';p.dir='up';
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
   const p=hero();s.searching=null;
   s.hint='';p.dir='up';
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
      audio.effect('latch');transition(1,.21,()=>{s.fx=null;checkCloset()})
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
        },()=>lines('遠い足音',()=>waitFor(.57,emerge)))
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
    waitFor(.68,()=>lines('息をつく'))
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
   // 明莉が入ってきた方へ戻って照を置く。机のそばで再開した場合だけ斜め後ろや横に寄せる。
   const [dx,dy]={up:[0,1],down:[0,-1],left:[1,0],right:[-1,0]}[p.dir]||[0,1];
   const offsets=[[34,0],[30,0],[26,0],[23,15],[23,-15],[17,21],[17,-21],[0,25],[0,-25],[0,18],[0,-18]];
   let b;
   for(const [back,side] of offsets){
     const point={x:p.x+back*dx-side*dy,y:p.y+back*dy+side*dx};
     if(clear(p,point)){b=point;break}
   }
   // 鏡をくぐる間だけ足元が壁の中にある。出る動きは専用のカットで描く。
   b??=p;
   s.kids.push(actor(1,b.x,b.y,p.dir));
   resetTrail()
 }
 function cut25(kind,seconds,cues,next,extra={}){
   let i=0;
   s.fx={kind,u:0,...extra};
   tween(seconds,u=>{
     s.fx.u=u;
     galleryPan29(kind,u);
     if(kind==='count43'){
       // 照が先に振り返る。ふたりの背後に足音の主はいない。
       for(const [j,p] of s.kids.entries()){
          const k=u+(j?.048:0);
          p.dir=k<.60||k>.94?'up':k<.65||k>.89?(j?'left':'right'):'down'
       }
     }
     while(i<cues.length&&u>=cues[i][0]){
       const [,effect,v,pan]=cues[i++];audio.effect(effect,v,pan)
     }
   },()=>{s.fx=null;next()})
 }
 // 離れた場所の変化も同じ空間のまま目で追えるよう、カメラを往復させる。
 function galleryPan29(kind,u){
    const goal=({help25:[197,150],invite25:[578,123],ready31:[239,165],door32:[738,142]})[kind];
    if(!goal)return;
    const c=s.fx.origin29??={...s.cam},a=smooth(clamp(u/.39,0,1))*smooth(clamp((1-u)/.25,0,1));
    s.cam.x=c.x+(goal[0]-c.x)*a;
    s.cam.y=c.y+(goal[1]-c.y)*a
 }

 function arrive25(from){
   const d=s.dusk,p=hero();
   s.eye=null;s.hitToy=null;s.hint='';resumeScore();
   if(s.room==='rose'&&!d.westSeen&&!d.rescued){
     d.westSeen=true;p.dir='up';
     audio.effect('knock',.67,-.32);
     return cut25('invite25',2.25,[[.23,'knock',.53],[.54,'reply',.51]],play)
   }
   if(s.room==='court'&&!d.metAtPane40&&!d.rescued){
     d.seenCourtyard=true;audio.effect('glassHit',.52);
     return cut25('help25',1.8,[[.42,'knock'],[.66,'knock']],throughPane40)
   }
   if(s.room==='porch25'&&!d.breeze){
      d.breeze=true;p.dir='up';audio.effect('gust',.5);
      return msgList([['てる','……ここ　風が通ってる']],play)
   }
   if(s.room==='lantern27'&&!d.dawn27)return stairReturn32();
   if((wing26()==='moon'&&moonArrive(from))||(wing26()==='sun'&&sunArrive(from)))return;
   play()
 }
 function wing26(){
    
    if(s.room==='time25'||s.room.startsWith('sun'))return 'sun';
    if(['basin25','watch25'].includes(s.room))return 'moon';
    return ''
 }
 // ビデオを再生しても、窓と扉の進行には触らない。Ｘでどのコマからでも停止する。
 const call35='（……あのリボンがあったの　この窓だ）';
 function offer35(){
    s.dusk.offered35=true;
    s.hint='';s.labelUntil=0;s.fx={kind:'offer35'};
    const putBack=()=>{s.fx=null;play()};
    ask('ホームビデオがある　見てみる？',[['見る',playFilm35],['やめる',putBack]],putBack)
 }
 function stopFilm35(complete){
    anim=null;callback=null;s.fade=0;s.fx=null;
    const first=complete&&!s.dusk.watched35;
    if(complete)s.dusk.watched35=true;
    audio.effect('dry',.23);resumeScore();
    if(first&&s.dusk.sawMorning){
       const view=map().items.find(o=>o.id==='peephole');
       if(view)hero().dir=face(hero(),view);
       return msgList([['あかり',call35]],play)
    }
    play()
 }
 function playFilm35(){
    audio.score('hush');audio.effect('dry',.28);
    const film=s.fx={kind:'film35',at:0,u:0};
    function clip(to,then,hits=[]){
       const from=film.at;
       let i=0;
       tween(to-from,u=>{
          film.at=from+u*(to-from);film.u=film.at/13.75;
          while(i<hits.length&&film.at>=hits[i][0]){
             const [,sound,volume,pan=0]=hits[i++];audio.effect(sound,volume,pan)
          }
       },then)
    }
    clip(1.58,()=>narrate('「お父さーん　見て！\n　お母さんが　リボン結んでくれたの」',()=>{
       clip(10.55,()=>narrate('「お母さん！　わたし　こっちだよ！」',()=>{
          clip(13.75,()=>stopFilm35(true),[[10.92,'glassHit',.27,-.2],[11.31,'glassHit',.2,-.2]])
       }),[[2.58,'childstep',.26],[3.05,'childstep',.18],[3.5,'childstep',.18],[5.97,'glassHit',.28,-.18],[7.97,'glassHit',.34,-.2],[8.32,'glassHit',.29,-.2]])
    }))
 }
 // この扉の掛け金は子供の手の届かない高さにある。ガラスの記憶とは独立。
 function highDoor43(o){
    const d=s.dusk,a=hero(),b=s.kids[1];
    if(d.rescued&&(d.high43||d.eastOpen))return travel(o);
    s.route=[];target=null;s.hint='';s.cue=null;
    if(!d.rescued||!b){
       return positions([{x:270,y:106}],69,.10,()=>{
          a.dir='up';
          cut25('reach43',1.64,[[.24,'dry',.14],[.79,'dry',.11]],()=>{
             d.reach43=true;
             narrate('背伸びしても　掛け金に手が届かない')
          })
       },138)
    }
    // 先にひとりで試したときは同じ失敗を繰り返さない
    positions([{x:270,y:106},{x:245,y:115}],66,.22,()=>{
       a.dir=b.dir='up';resetTrail();
       if(d.reach43)return suggest('ここの掛け金　私じゃ届かなかったの');
       cut25('try46',1.64,[[.23,'dry',.12],[.53,'childstep',.20]],()=>{
          d.reach43=true;suggest('……届かない')
       })
    },138);
    function suggest(line){
       msgList([['あかり',line]],()=>{
          b.dir='right';
          msgList([['てる','ぼくが肩に乗ったら　届くかも']],()=>{
             a.dir='left';
             msgList([['あかり','うん　やってみよう']],()=>{
                positions([{x:275,y:115},{x:258,y:111}],47,.32,()=>{
                   a.dir='left';b.dir='up';resetTrail();
                   waitFor(.23,carry)
                },133)
             })
          })
       })
    }
    function carry(){
          const cues=[[.39,'childstep',.18],[.78,'dry',.14],[1.21,'dry',.20],[1.74,'childstep',.13],
             [2.28,'dry',.16],[2.80,'childstep',.20],[3.49,'metal',.15],[3.98,'lockClick',.45],
             [4.52,'childstep',.18],[5.28,'dry',.18],[5.69,'childstep',.31],[6.13,'childstep',.17]];
          cut25('lift43',6.50,cues.map(([n,id,v])=>[n/6.50,id,v]),()=>{
             d.high43=true;a.dir='up';b.dir='right';resetTrail();
             waitFor(.2,()=>travel(o))
          })
    }
 }
 // 廊下の小窓は、それぞれ別の日の同じ庭。もう一度調べてもよい。
 function yesterday43(index){
    const d=s.dusk;
    s.hint='';s.labelUntil=0;hero().dir='up';
    const done=()=>{
       d.days43=(d.days43||0)|(1<<index);
       s.fx=null;s.fade=0;play()
    };
    let n=0;
    const cues=index===0?[.049,.249,.449,.649,.849]:[.124,.624];
    const fx=s.fx={kind:'past43',index,u:0};
    s.finishPast43=done;
    tween(5.5,u=>{
       fx.u=u;
       if(n<cues.length&&u>=cues[n]){
          if(index===0)audio.effect('childstep',.25,-.14);
          else audio.effect('drip',.27,.12);
          n++
       }
    },()=>{s.finishPast43=null;done()})
 }
 // もう一度見たとき、ガラスの前は二人のまま。
 function darkPane43(){
    const d=s.dusk;
    if(!d.rescued)return positions([{x:hero().x<507?487:518,y:120}],71,.08,()=>{
       hero().dir='up';
       narrate('外は真っ暗だ\nガラスに私だけが映っている')
    },129);

    positions([{x:485,y:120},{x:522,y:120}],74,.15,()=>{
       for(const p of s.kids)p.dir='up';
       resetTrail();
       if(d.count43)return narrate('ガラスに映るのは　私とてるだけ');
       cut25('count43',3.93,[[.353,'childstep',.36,.53],[.435,'childstep',.31,.19],[.568,'dry',.32],[.791,'glassHit',.45]],()=>{
          d.count43=true;for(const p of s.kids)p.dir='up';play()
       })
    },129)
 }
 // 鏡の外への通り道。窓を調べずに通り過ぎたときだけ、照が先に朝の庭に気づく。
 function lookBack43(){
    const a=hero(),b=s.kids[1];
    if(!b)return lastMorning26();
    b.dir='left';a.dir='left';
    audio.effect('childstep',.36,-.45);
    msgList([['てる','……お姉ちゃん　あそこだけ　朝だよ']],()=>{
       positions([{x:137,y:127},{x:163,y:129}],75,.21,()=>{
          a.dir=b.dir='up';resetTrail();lastMorning26()
       },132)
    })
 }
 function afterPane43(){
    const d=s.dusk;
    d.eastOpen=true;delete d.lastPane31;
    resumeScore();
    if(d.offered35||d.watched35)return play();
    // 電源が入ったことだけを知らせる。再生の確認はデッキを調べたときに限る。
    audio.effect('dry',.25,.35);
    narrate('ホームビデオがついた')
 }
 function locked32(){
    audio.effect('rattle',.52);
    narrate('鍵がかかって　開かない！')
 }
 function lastMorning26(){
    const d=s.dusk;
    if(d.sawMorning&&!d.eastOpen)return afterPane43();
    audio.score('hush');s.hint='';s.labelUntil=0;
    transition(1,.46,()=>{
       s.fade=0;
       // 庭の足音と硝子に触れる音は、余韻の長さに関わらず同じ秒に置く。
       const cues=[[1.105,'childstep',.23],[2.635,'childstep',.24],[4.378,'childstep',.3],
          [4.76,'childstep',.37],[5.083,'childstep',.44],[5.474,'childstep',.49],
          [5.95,'childstep',.5],[6.435,'childstep',.46],[7.48,'childstep',.31],[7.78,'childstep',.26],
          [7.92,'glassHit',.48],[8.28,'childstep',.16],[8.59,'childstep',.12]];
       cut25('morning26',MORNING_LENGTH,cues.map(([t,...cue])=>[t/MORNING_LENGTH,...cue]),()=>{
          s.fade=1;resumeScore();transition(0,.56,()=>{
            if(d.eastOpen)return play();
            d.sawMorning=true;
            msgList([['てる','……あれ　今朝のぼくたちだ'],
               ['あかり',d.watched35?call35:'（あのとき　さなちゃんだけが振り向いた）']],afterPane43)
          })
       })
    })
 }
 // 紙のうさぎ。ぬいぐるみの鍵や、弟を連れ帰るときの選択とは独立している。
 function rabbit33(){
   const d=s.dusk;
   if(d.letter33){
      audio.rustle();
      if(d.reply46)return narrate('小さな台だ');
      return narrate('白い紙のうさぎが　置いてある',()=>page33('answer',()=>{
        d.reply46=true;audio.rustle();
        narrate('白い紙のうさぎを　入手した！')
      }))
   }
   if(d.rabbit33)return narrate('小さな台だ');
   audio.rustle();
   cut25('take33',.47,[],()=>{
     d.rabbit33=true;
     narrate('赤い紙のうさぎを　入手した！',()=>{
       narrate('耳の裏に　小さな字で「おかあさんへ」')
     })
   })
 }
 function page33(page,done=play){
    const text={
      white:'「おかあさんへ\n　あしたも　おさんぽ　いこうね」',
      red:'「おかあさんへ\n　きょう　だれと　てを　つないでたの？」',
      answer:'大人の字で　一行だけ\n「明日は　窓をあけて　歌うね」'
    };
    cut25('note33',.55,[[.16,'turnpage',.28]],()=>{
      s.fx={kind:'note33',page,u:1,at:s.t};
      if(page==='white')s.dusk.white33=true;
      narrate(text[page],()=>{s.fx=null;done()})
    },{page})
 }
 function coat33(){
   const d=s.dusk;
   if(d.letter33)return page33('white',()=>page33('red'));
   audio.rustle();
   narrate('ポケットに　白い紙のうさぎが\n何羽も入っている',()=>page33('white'))
 }
 function deliver33(){
   const d=s.dusk;
   if(!d.rabbit33||d.letter33)return play();
   function tuck(){
      audio.rustle();
      cut25('tuck33',1.76,[[.56,'dry',.18]],()=>{
         d.rabbit33=false;d.letter33=true;
         page33('red',()=>{audio.effect('glassHit',.18,-.35);play()})
      })
   }
   if(d.white33)return tuck();
   narrate('ポケットから　白い紙のうさぎが落ちた',()=>page33('white',tuck))
 }
 // 蓄音機にだけ残った母子のやりとり。
 function record28(){
    const d=s.dusk;
    audio.score('hush');s.cue=null;s.labelUntil=0;s.hint='';
    cut25('record28',4.93,[[0,'lockClick',.45],[.095,'wax28'],[.82,'dry',.3]],()=>{
       const mark=page=>{s.fx={kind:'record28',u:1,page,t0:s.t}};
       d.lullaby28=true;mark(1);
       narrate('歌が終わったあと\n小さな女の子の声が　入っている',()=>{
          mark(2);narrate('「お母さん　どうしていつも\n　窓をあけて歌うの？」',()=>{
             audio.effect('turnpage',.28);
             mark(3);waitFor(1.18,()=>{
                narrate('「……閉めてたら　あの子に\n　聞こえないでしょう」',()=>{
                   mark(4);audio.effect('glassHit',.29,-.55);waitFor(.83,()=>{
                      audio.effect('glassHit',.23,-.55);
                      waitFor(.84,()=>{s.fx=null;resumeScore();play()})
                   })
                })
             })
          })
       })
    })
 }


 function lateCheck(o){
    const d=s.dusk,id=o.id;
    if(o.kind==='notebook')return false;
    switch(wing26()){
       case 'sun':return sunCheck(o);
       case 'moon':return moonCheck(o)
    }
    if(s.room==='rose'){
       if(o.side31){
         const sign=o.side31;
         hero().dir=sign===1?'right':'left';
         cut25('echoTin31',1.72,[[.01,'tin31',.58,sign*.35],[.32,'metal',.23,sign*.43],[.58,'tin31',.55,sign*.42],[.91,'dry',.22]],play,{sign});
         return true
       }
       if(['can31','height31','stars31','balcony29','score31'].includes(id)){
         westCheck31(o);return true
       }
    }
    if(id==='panel48'&&!d.panel48){
       if(d.dawn27&&!d.spare48)narrate('風は　もう吹いていない');
       else narrate('壁紙が　少しはがれている\n下に　四角い穴がある',()=>{
         if(d.spare48||d.noticed48||!d.rescued)return play();
         d.noticed48=true;msgList([['てる','ぼくがいた窓にも　これあったよ']],play)
       })
    }
    else if(id==='reverse48'){
       if(d.sealed)narrate('布の向こうで　何かが動いた');
       else if(d.dawn27)narrate('向こう側は　誰もいない');
       else msgList([['てる','……あのときも　ああやって\nぼくに手を振ったんだ']],play)
    }
    else if(id==='cord48'){
       if(d.sealed)narrate('引きひもは　もう動かない');
       else if(d.dawn27)narrate('ひもが　途中で切れている');
       else ask('カーテンを閉める？',[['そのままにする',play],['閉める',drawBlind48]])
    }
    else if(id==='westRose')revisitGlass();
    else if(o.to==='court'&&s.room==='rose'&&!d.unlatched)locked32();
    else if(s.room==='loft26'&&o.to==='watchRoom26')highDoor43(o);
    else if(s.room==='watchRoom26'&&o.to==='porch25'&&!d.eastOpen)lookBack43();
    else if(o.to)return false;
    else if(id==='peephole')lastMorning26();
    else if(id==='tape35')offer35();
    else if(id==='sketch32')narrate('同じ服の女の子がふたり\n窓の中の子だけ　消しかけてある');
    else if(id==='cloth32')narrate('ハンカチの隅に　赤いリボンの刺繍');
    else if(id==='mitten32')coat33();
    else if(id==='walk32'){
       if(d.letter33)narrate('絵の下に　小さな字で\n「おかあさんと　わたし」');
       else narrate('女の子が　お母さんのコートのポケットに\n白い紙のうさぎを入れている')
    }
    else if(id==='mist134'&&s.room==='lantern27')narrate('窓の向こうに　１階の廊下が見える\n階段の下から　光が差している');
    else if(id==='gallery29')narrate('下に　さっきの大窓が見える');
    else if(id==='paper29')rabbit33();
    else if(id==='rail26'&&d.sealed)narrate('向こうから　カーテンが引いてある');
    else if(id==='rail26'&&d.changed&&!d.dawn27&&s.room==='arch26'&&
            Math.abs(hero().x-(d.found46?306:397))<=24){
       if(d.found46)return narrate('ガラスの向こうで　こちらを見ている');
       const [a,b]=s.kids;
       a.dir=b.dir='up';audio.effect('glassHit',.35);
       d.found46=true;s.glassRun46=s.t;
       // 姉の顔を見比べるのは照だけ。手前の明莉は動かさない。
       waitFor(.91,()=>{b.dir='left';play()})
    }
    else if(id==='mirror31'){
       if(d.dawn27)narrate('外が明るくなった');
       else if(s.trace31?.mirror){
          audio.effect('underGlass31',.35);
          narrate('ガラスの向こうから　爪の当たる音がする')
       }else{
          audio.effect('dry',.25);
          narrate('ガラスの下のほうに　指の跡がある',()=>{
             play();replay31()
          })
       }
    }
    else if(id==='echoStair31')narrate('階段は　絵だった\n板に絵の具で描いてある');
    else if(id==='echoClock31'){
       if(d.dawn27)narrate('時計が止まっている');
       else{audio.effect('dry',.23);narrate('振り子に触れた',()=>{play();replay31()})}
    }
    else if(id==='amber31')narrate(d.dawn27?'朝の庭だ':'庭の向こうに　同じ窓がある');
    else if(id==='echoFlower31')narrate('あじさいの葉が　かさかさに乾いている');
    else if(id==='echoBench31'||id==='bag31'){
       audio.rustle();narrate('てるのランドセルだ\n名札の字が　裏返しになってる')
    }
    else if(id==='lockWindow')inspectPane40();
    else if(id==='lastGlass'){
       if(d.dawn27)narrate('鏡の中は　空っぽだ');
       else {audio.effect('dry',.24);narrate(d.count43?'……さっきの窓より　近い':'てるの後ろに　さなちゃんがいる\n……鏡の中だけ')}
    }
    else if(id==='case26')narrate(d.caseOpen?'中は空っぽだ':'「窓の取っ手」\n小箱には　鍵がかかっている');
    else if(id==='music26'){
       if(d.lullaby28)record28();
       else {audio.effect('dry',.4);narrate('「八月十二日　母と娘」\n針が折れていて　再生できない')}
    }
    else if(id==='bureau26')narrate('引き出しに　曲がったねじが４本\n白いペンキがついている');
    else if(id==='pin26'){audio.rustle();narrate('糸巻きの下に　私と同じ赤い髪留め\n……何個もある')}
    else if(id==='rabbit26'){
       if(d.deskKey)narrate('片方の耳が　軽くなった');
       else{
         audio.rustle();
         narrate('片耳だけ　赤い糸で繕ってある\nふると　中で何かが鳴った',()=>{
           audio.effect('metal',.27);
           ask('縫い目をほどく？',[['ほどく',()=>{
             d.deskKey=d.rabbit26=true;audio.effect('metal',.56);
             narrate('小箱の鍵を　入手した！')
           }],['やめる',play]])
         })
       }
    }
    else if(id==='glassA'||id==='glassB')yesterday43(id==='glassB'?1:0);
    else if(id==='glassD')darkPane43();
    else if(id==='glassC'&&!d.rescued)narrate('窓の外に　さっきの部屋が見える\nてるが　まだ窓をたたいてる');
    else if(id==='glassC'){
       // 目の前の照とは別に、クローゼットの外と同じ声がする。
       s.touch50=null;d.pane26=true;audio.effect('glassHit',.42);
       waitFor(.52,()=>msgList([['','「おねえちゃん！　あけて！\n　オレだよ！」']],()=>{
          ask('窓の留め金に　手が届く',[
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
    else narrate(({
       blind26:'窓の外は　高い塀だ',cotBed:'白い枕に　くぼみが残っている',
       family26:'女の子がひとり　両親の手を握っている',archive26:'木工の本が　ぎっしり並んでいる',
       fatherClock:'文字盤の扉が開いてる　中はからっぽ',blueprint26:'窓の取っ手の図面だ\nねじ穴のところに　赤い丸が４つ',
       wood26:'小さなねじと　窓枠の木くず',ward26:'さなちゃんと同じ水色のワンピース\nすそにまだ　待ち針がついてる',
       shoe26:'てるのと同じスニーカー\n靴底に土がついてない',
       rail26:'庭がすぐそこに見える\n触ると　冷たいガラスだ',pew:'ほこりが立った',mist66:'夕焼けだ'
    })[id]||'火が　小さく揺れている');
    return true
 }


 function setPiece(id){
   const d=s.dusk;d[id+'Set']=true;
   if(id==='sun')d.starGold=true;
   if(id==='luna')d.starSilver=true;
   const count=+!!d.lunaSet + +!!d.starSet + +!!d.sunSet;
   audio.effect('note',{luna:0,sun:1,star:2}[id]);
   if(count!==3)return cut25('inlay',1.32,[[.15,'lockClick',.54],[.69,'turnpage',.33,-.8]],()=>{
      if(d.sunSet&&d.lunaSet&&!d.star&&!d.litStitch28){
         d.litStitch28=true;
         return tinFall31()
      }
      play()
   },{piece:id});
   cut25('inlay',1.06,[[.15,'lockClick',.54]],()=>{
      hero().dir='up';
      cut25('door32',2.10,[[.33,'lockClick',.66,.58],[.42,'latch',.44,.58],[.49,'strain',.37,.6],[.66,'dry',.34,.64]],()=>{
        d.unlatched=true;play()
      })
   },{piece:id})
 }
 function revisitGlass(){
    const d=s.dusk;
    if(d.unlatched)return narrate('３つの石の向こうに　夕焼けが透けて見える');
    s.fx={kind:'window25',u:0};s.solvedPanes=true;
    const end=()=>{s.fx=null;s.solvedPanes=false;play()};
    const empty=['月','太陽','星'].filter((v,i)=>!d[['lunaSet','sunSet','starSet'][i]]);
    if(!d.inspected&&empty.length===3){
      d.inspected=true;audio.effect('knock',.39);
      if(d.hatAtWindow31)tell('firstGlass',end);
      else msgList([['あかり','（誰かが　向こうからたたいてる）'],...Story.firstGlass],end)
    }
    else narrate(empty.join('　')+'の形のくぼみがある',end)
 }
 // 初めのカメラ移動の行き先と、調べる窓、救出時の窓は同じマップ物件。
 function throughPane40(next=play){
    const d=s.dusk;
    d.metAtPane40=true;
    s.fx={kind:'pane40',u:0};s.labelUntil=0;
    tell('throughPane',()=>{
       const done=()=>{s.fx=null;next()};
       if(d.latch25)done();else tell('glassMissing',done)
    })
 }
 // 取っ手の再利用だけでは分岐させない。向こう側の子が隠れ切ったところで確定。
 function drawBlind48(){
    const d=s.dusk;
    for(const a of s.kids){a.go=false;a.dir='up'}
    cut25('shut48',1.74,[[.03,'metal',.36,.56],[.13,'blind',.63,.35],[.67,'glassHit',.72,-.41],[.76,'glassHit',.52,-.43]],()=>{
       d.sealed=true;d.held32=true;d.wait32=d.changed=d.found46=false;
       s.parted32=s.glassRun46=s.trace31=null;
       resetTrail();play()
    })
 }
 function inspectPane40(){
    const d=s.dusk;
    if(d.rescued&&!d.dawn27&&!d.spare48&&!d.sealed){
       return ask('取っ手が　ぐらぐらしている',[
          ['そのままにする',play],['外す',()=>{
             d.spare48=true;audio.effect('lockClick',.5);
             narrate('窓の取っ手を　入手した！')
          }]
       ])
    }
    if(d.rescued)return narrate('窓の奥には　小さな部屋がある\nドアの枠の中まで　れんがが積んである');
    if(!d.metAtPane40)return throughPane40();
    if(d.latch25)return tell('glassReady');
    return tell('glassMissing')
 }
 function unseal(){
    const d=s.dusk,p=hero();
    if(d.rescued)return play();
    if(!d.metAtPane40)return throughPane40(unseal);
    audio.score('hush');
    positions([{x:205,y:152}],69,.22,()=>{
      p.dir='up';
      cut25('open25',3.45,[[.09,'knock'],[.17,'knock'],[.25,'knock'],[.405,'metal'],[.53,'latch'],[.63,'gust']],()=>{
        d.rescued=true;
        const k=actor(1,218,97,'down');s.kids.push(k);
        // 窓台から駆け下りた照が明莉の前で立ち止まる。
        let stepNo=0;
        tween(.94,u=>{
           const a=smooth(clamp((u-.17)/.83,0,1)),b=smooth(u);
           step(p,{x:205+4*a,y:152-12*a},false);
           step(k,{x:218+8*b,y:97+43*b},false);
           if(u>.53)p.dir='right';
           if(u>.82)k.dir='left';
           if(u>=[.28,.51,.70][stepNo]){audio.step('wood',.34-stepNo*.06);stepNo++}
        },()=>{
           p.dir='right';k.dir='left';resetTrail();
           waitFor(.14,()=>tell('reunion',()=>waitFor(.36,returnCap40)))
        })
      })
    },120)
 }

 function returnCap40(){
    const [a,b]=s.kids,d=s.dusk;
    // 帽子を見せてから照が気づく。話すあいだも胸もとに持ち、同じ位置から持ち上げる。
    // 現在の階段室では必ず拾う。旧セーブだけは帽子のない記録も読み込める。
    if(!d.cap){
       d.returned=false;
       return msgList([['あかり','一緒に帰ろう　てる']],()=>{audio.score('still');play()})
    }
    const hold=.21;
    s.fx={kind:'cap32',u:0};
    audio.effect('dry',.14);
    tween(.44,u=>s.fx.u=hold*u,()=>{
       s.fx.u=hold;
       tell('findBrim',()=>{
          tween(1.61,u=>s.fx.u=hold+(1-hold)*u,()=>{
             s.fx=null;d.returned=true;
             a.dir='right';b.dir='left';resetTrail();
             waitFor(.14,()=>tell('brim',()=>{
                audio.score('still');play()
             }))
          })
       })
    })
 }
 // 消灯すると鏡の月に手が届く。音の主に惹かれる子は、衣装戸から一歩ずつ近づく。
 // 曲が切れるまでは足音よりも子守唄を優先する。置き場所も、逃げ方もプレイヤーに任せる。
 function nursery31(){
   return s.moon31??={dark:false,dim:0,song:0,piano:0,shift:-1,girl:null,breath:0,stroke:0,reveal:0}
 }
 function stopNursery31(){
   if(s.moon31?.song>0)audio.effect('boxStop31');
   s.moon31=null
 }
 function moonArrive(){
   if(s.room==='watch25')nursery31();
   return false
 }
 function startBox31(){
    const a=nursery31();
    if(a.song)audio.effect('boxStop31');
    audio.effect('lockClick',.38);
    audio.effect('box31',.95,s.dusk.cradle31==='bed31'?-.47:.63);
    a.song=16;a.piano=0;a.stroke=.63;
    if(!a.dark&&!s.dusk.luna)audio.effect('ward31',.52,.16);
    play()
 }
 function getBox31(){
    const d=s.dusk,a=nursery31();
    if(a.song)audio.effect('boxStop31');
    a.song=0;d.box31=true;d.gotBox31=true;d.cradle31='';
    audio.effect('dry',.28);narrate('オルゴールを　入手した！')
 }
 function moonUse31(o){
    if(!['watch25','basin25'].includes(s.room))return false;
    const d=s.dusk;
    if(s.room==='watch25'&&['sill31','bed31','quilt31'].includes(o?.id)){
       d.box31=false;d.cradle31=o.id==='sill31'?'sill31':'bed31';
       startBox31()
    }else{
       audio.effect('boxSample31',.77,0);
       if(s.room==='watch25'&&!d.luna&&!nursery31().dark)nursery31().stroke=.69;
       narrate('手を離すと　ふたが閉じた\n平らなところに置けそうだ')
    }
    return true
 }
 function moonLamp31(){
   const a=nursery31(),d=s.dusk;
   audio.effect('switch31',.88,-.21);
   a.dark=!a.dark;a.shift=s.t;a.reveal=0;
   if(a.dark&&!d.luna){
     a.girl={x:230,y:117,step:0,dir:1,age:0,warm:.97,urgent:0,tap:.39};
     audio.score('hush')
   }else{
     if(a.girl){a.bleach={...a.girl};audio.effect('ward31',.47,.14)}
     a.girl=null;resumeScore()
   }
   play()
 }
 function moonGlass31(){
    const d=s.dusk,a=nursery31(),z=a.girl;
    if(!d.luna&&a.dark){
       if(!z||!z.away){
          audio.effect('underGlass31',.63,.61);
          return narrate('三日月の端を　向こうから\n黒い指がつかんでいる')
       }
       audio.effect('metal',.69,.6);
       d.luna=d.drain=true;a.reveal=1;
       if(a.song)audio.effect('boxStop31');
       a.song=a.piano=0;
       z.warm=2.64;z.away=false;z.urgent=0;z.dir=1;
       return narrate('月のガラスを　入手した！',()=>{
          audio.effect('turnneck',.52,(z.x-203)/222);
          play()
       })
    }
    if(d.cradle31==='sill31')return boxChoice31();
    if(d.luna)return narrate('鏡の中の私は　手ぶらだ');
    narrate('スタンドの光がまぶしい\n奥に　三日月みたいな影が見える')
 }
 function boxChoice31(){
    const a=nursery31();
    ask('オルゴール',[ [a.song>0?'巻き直す':'鳴らす',startBox31],['持っていく',getBox31],['やめる',play] ])
 }
 function moonCheck(o){
   const d=s.dusk,id=o.id;
   if(o.to||o.kind==='notebook')return false;
   if(s.room==='basin25'){
      if(id==='tune31'){
        if(!d.gotBox31&&!d.box31&&!d.cradle31){
          audio.effect('boxSample31',.86,-.50);s.nurseryBeat31=s.t;
          waitFor(1.32,()=>{
             if(!d.luna)audio.effect('underGlass31',.51,.47);
             getBox31()
          })
        }else narrate('「おやすみ」\nふたの裏に　曲の名前がある')
      }else if(id==='cushion31')narrate('座面が　まだ少しあたたかい');
      else if(id==='rock31'){
        audio.effect('ward31',.43,.2);s.rock31=s.t;
        narrate('手を離しても　揺れている')
      }else if(id==='sisters31')narrate('枕もとで　母親が子守唄を歌っている\n女の子の目は　開いたままだ');
      else narrate('ガラスの向こうは　もう暗い');
      return true
   }
   const a=nursery31();
   if(id==='lamp31')moonLamp31();
   else if(id==='bed31'){
      if(d.cradle31===id)boxChoice31();
      else if(d.luna)narrate('台に小さな　爪の跡がある');
      else narrate('枕もとの台\n赤い布の毛が　四角く残っている')
   }else if(id==='sill31')moonGlass31();
   else if(id==='cup31'){
      if(d.luna)narrate('空っぽだ');
      else if(a.dark)narrate('扉が　内側から開いてる');
      else {audio.effect('ward31',.76,.17);a.stroke=.74;narrate('耳を当てると　寝息が止んだ')}
   }else if(id==='keys31'){
      audio.effect('boxSample31',1,.3);a.piano=3.65;a.stroke=.54;
      if(!a.dark&&!d.luna)audio.effect('ward31',.52,.14);
      play()
   }else if(id==='quilt31'){
      if(!d.luna||a.girl)narrate('枕の上に　細い髪の毛が何本もある');
      else if(d.tucked31)narrate('まだ　ぬくもりが残ってる');
      else narrate('掛け布団が　ゆっくり上下してる',()=>{
         ask('布団をめくる？',[['そのままにする',play],['めくる',()=>{
            d.tucked31=true;a.dark=false;a.dim=0;
            if(a.song)audio.effect('boxStop31');
            a.song=0;audio.rustle();audio.score('hush');
            cut25('blanket31',2.47,[[.27,'switch31',.84],[.59,'below31',.59,.19],[.72,'below31',.75,-.23],[.89,'ward31',.87,-.44]],()=>{
               resumeScore();play()
            })
         }]])
      })
   }
   else narrate('厚い布を　窓枠に縫いつけてある');
   return true
 }
 // 用具をすり抜けず、縦横だけを歩く。描画速度が変わっても最短手順は同じ。
 function nextBoard31(z,x,y){
    const w=82,h=56,n=w*h;
    if(!z.grid){
       const grid=z.grid=new Uint8Array(n);
       for(let i=0;i<n;i++)grid[i]=+!blocked(i%w*5,Math.floor(i/w)*5);
       z.order=new Int16Array(n);z.links=new Int16Array(n)
    }
    const ix=(x,y)=>Math.round(x/5)+Math.round(y/5)*w;
    const start=ix(z.x,z.y),link=z.links,q=z.order;
    link.fill(-1);q[0]=start;link[start]=start;
    let k=1,best=start,d2=1e8;
    for(let i=0;i<k;i++){
       const j=q[i],dd=(j%w*5-x)**2+(Math.floor(j/w)*5-y)**2;
       if(dd<d2){d2=dd;best=j;if(dd<=13)break}
       for(let v of [j-1,j+1,j-w,j+w]){
          if(!z.grid[v]||link[v]!==-1)continue;
          q[k++]=v;link[v]=j
       }
    }
    if(best===start)return null;
    while(link[best]!==start)best=link[best];
    return {x:best%w*5,y:Math.floor(best/w)*5}
 }
 function moonTick(dt,dist){
   const a=nursery31(),z=a.girl,d=s.dusk,p=hero();
   a.dim=clamp(a.dim+(a.dark?6:-8)*dt,0,1);a.stroke=Math.max(0,a.stroke-dt);
   a.piano=Math.max(0,a.piano-dt);
   if(a.song>0&&(a.song-=dt)<=0){
      a.song=0;audio.effect('boxStop31');audio.effect('dry',.38);
      if(z){z.warm=1.15;z.away=false;audio.effect('turnneck',.41,(z.x-203)/222)}
   }
   if(!z||!a.dark)return false;
   z.age+=dt;
   if(!z.opened&&z.age>.25){z.opened=true;audio.effect('ward31',.82,.1)}
   const bed=a.song&&d.cradle31==='bed31',key=a.piano>0,
      bait=bed||key||a.song>0;
   // 手を離すのは、鏡台を離れた場所で音に聞き入っている間だけ。
   z.away=!!((bed&&z.x<175)||(key&&z.y>165));
   const dx=key?250:bed?105:a.song?335:p.x,dy=key?207:bed?140:a.song?135:p.y;
   if(z.warm>0){
      const old=z.warm;z.warm-=dt;
      if(d.luna&&old>1.23&&z.warm<=1.23)audio.effect('ward31',.96,(z.x-203)/233);
      return false
   }
   if(!bait&&z.urgent===0){z.urgent=1;audio.effect('breath',.57,(z.x-203)/228)}
   if(bait)z.urgent=0;
   if(!z.next&&(Math.abs(z.x-dx)>3||Math.abs(z.y-dy)>3))z.next=nextBoard31(z,dx,dy);
   if(z.next){
      const wx=z.next.x-z.x,wy=z.next.y-z.y,move=Math.min(Math.abs(wx||wy),dt*(bait?79:d.luna?159:126));
      if(wx){z.x+=Math.sign(wx)*move;z.dir=Math.sign(wx)}
      else{z.y+=Math.sign(wy)*move;z.dir=0}
      z.step+=move;
      if(z.x===z.next.x&&z.y===z.next.y)z.next=null;
      if((z.tap-=dt)<=0){
         audio.effect('below31',bait?.52:.83,(z.x-203)/230);z.tap=bait?.24:.145
      }
   }else z.dir=key?0:bed?-1:1;
   if(Math.abs(p.x-z.x)<14&&Math.abs(p.y-z.y)<13){
     if(a.song)audio.effect('boxStop31');a.song=0;
     audio.score('hush');
     cut25('darkChild31',1.63,[[.01,'ward31',1.1],[.34,'underGlass31',1],[.61,'switch31',.93]],gameOver);
     return true
   }
   return false
 }

 // 回廊の両側を実際に走る。追う子の道は床の当たり判定から作る。
 // 見えない直線を引かず、手すりにも壁にも沿って曲がる。
 function canReady31(d){return d.sunSet&&d.lunaSet&&!d.star&&!d.spill31}
 const grid31={};
 function turn31(a,b){
    const size=5,w=160,n=w*70,m=House.rooms.rose;
    let g=grid31;
    if(!g.nav){
       g.nav=new Uint8Array(n);g.toward=new Int32Array(n);g.list=new Int32Array(n);
       for(let i=0;i<n;i++)g.nav[i]=+!House.blocked(m,(i%w)*size,Math.floor(i/w)*size,s)
    }
    const at=(x,y)=>Math.round(y/size)*w+Math.round(x/size);
    let start=at(a.x,a.y),goal=at(b.x,b.y);
    if(start===goal)return b;
    const via=g.toward,queue=g.list;
    via.fill(-1);via[start]=start;queue[0]=start;
    let best=start,dd=Infinity,tail=1;
    for(let i=0;i<tail;i++){
       const j=queue[i],x=j%w,y=Math.floor(j/w);
       const score=Math.abs(x*size-b.x)+Math.abs(y*size-b.y);
       if(score<dd){dd=score;best=j;if(dd<=4)break}
       const hor=b.x>x*size?1:-1,ver=b.y>y*size?w:-w;
       const dirs=Math.abs(b.x-x*size)>Math.abs(b.y-y*size)?[hor,ver,-ver,-hor]:[ver,hor,-hor,-ver];
       for(let k=0;k<4;k++){
          let u=j+dirs[k];
          if(g.nav[u]&&via[u]===-1){via[u]=j;queue[tail++]=u}
       }
    }
    while(via[best]!==start&&best!==start)best=via[best];
    return best===start?b:{x:(best%w)*size,y:Math.floor(best/w)*size}
 }
 function runCopy31(a,point,speed,dt){
    let length=speed*dt;
    while(length>.001){
       if(!a.to||len(a,a.to)<.001)a.to=turn31(a,point);
       const dx=a.to.x-a.x,dy=a.to.y-a.y;
       if(Math.abs(dx)+Math.abs(dy)<.001)break;
       const hor=Math.abs(dx)>.001;
       const n=Math.min(length,Math.abs(hor?dx:dy));
       if(hor)a.x+=Math.sign(dx)*n;else a.y+=Math.sign(dy)*n;
       a.dir=hor?dx>0?'right':'left':dy>0?'down':'up';a.step+=n;length-=n
    }
 }
 function endTag31(){
   if(s.tag31){audio.effect('boxStop31');audio.hunt(false);s.tag31=null;resumeScore()}
 }
 function bait31(){
    const d=s.dusk;
    if(d.star||d.spill31){audio.effect('boxSample31',.55);return narrate('曲が終わっても　下は静かなままだ')}
    if(!canReady31(d)){audio.effect('boxSample31',.57);return narrate('下の階で　誰かが駆けてくる')}
    if(s.tag31&&s.tag31.bait)return play();
    inactive();s.below30=null;audio.hunt(false);audio.score('hush');
    const a=s.tag31||{x:200,y:125,step:0,dir:'down'};
    s.tag31={...a,bait:true,to:null,elapsed:0,next:0,calm:0,aim:{x:290,y:285}};
    audio.effect('box31',.66,-.3);play()
 }
 function kick31(){
    const d=s.dusk,p=hero();
    const sign=p.x>=200?-1:1;
    const scored=canReady31(d);
    if(scored){
      const a=s.tag31;
      if(a)s.lastIt31={x:a.x,y:a.y,dir:a.dir,step:a.step};
      endTag31();audio.score('hush')
    }
    p.dir=sign<0?'left':'right';
    cut25('tinKick31',scored?1.54:1.07,[[.01,'tin31',.85,sign*.42],...(scored?[[.4,'metal',.52],[.7,'ward31',.5]]:[])],()=>{
       s.lastIt31=null;
       if(scored){d.spill31=true;d.kick31=sign;resumeScore();play()}
       else {d.practiced31=true;play()}
    },{sign,scored})
 }
 function westCheck31(o){
    const d=s.dusk,id=o.id;
    if(id==='can31'){
       if(d.star)return narrate('床に　星の形の跡がついている');
       if(d.spill31){
          d.star=true;audio.effect('metal',.54);
          return narrate('星のガラスを　入手した！',()=>{
             audio.effect('underGlass31',.38,.45);play()
          })
       }
       if(canReady31(d))return kick31();
       if(d.practiced31)return kick31();
       return ask('底のへこんだ　ブリキの缶だ',[['蹴ってみる',kick31],['やめる',play]])
    }
    if(id==='stars31')return narrate(d.star||d.spill31||canReady31(d)?'壁に　星の形の日焼けが残っている':'星のガラスが　はめこまれている\n高くて　手が届かない');
    if(id==='score31'){
       if(d.star)return narrate('点数の下に　私の名前が増えている');
       return msgList([['','かんけりの絵だ'],['','「おにに　つかまるまえに\n　かんを　けったら　わたしのかち」']],play)
    }
    if(id==='height31'){
       if(!d.measure31){d.measure31=true;audio.effect('dry',.32);return narrate('柱に　毎年　背を測った跡がある\n八月十一日　私と同じくらいだ')}
       return narrate(d.star?'……私の名前が彫ってある':'同じ高さに　もう一つ　傷がある')
    }
    if(id==='balcony29'){
       if(d.star||d.spill31)return narrate(d.rail29?'手すりの裏に　赤い髪留めが挟まっている':'下の階は　真っ暗だ');
       if(canReady31(d))return narrate(d.box31?'手すりの上に　オルゴールの底と同じ赤い布':'下からは　もう何も聞こえない');
       if(!d.rail29){
          d.rail29=true;audio.effect('underGlass31',.5);s.glance30=s.t;
          return waitFor(.84,()=>narrate('（……私の髪留め？）'))
       }
       if(d.box31){audio.effect('boxSample31',.24,-.5);return narrate('下から　オルゴールと同じ鼻歌が聞こえる')}
       audio.effect('dry',.21);return narrate('真下からも　爪の音がした')
    }
 }
 function tinFall31(){
    const d=s.dusk;d.starReady=true;s.below30=null;
    audio.score('hush');
    const start={...s.cam};let beat=0;
    const cues=[[.27,'underGlass31',.51],[.425,'lockClick',.6],[.55,'metal',.57],[.57,'tin31',.43],[.72,'ward31',.6]];
    tween(4.05,u=>{
       const q=smooth(clamp(u/.29,0,1))*smooth(clamp((1-u)/.19,0,1));
       s.cam={x:start.x+q*(218-start.x),y:start.y+q*(148-start.y)};
       s.fx={kind:'tinFall31',u};
       while(beat<cues.length&&u>=cues[beat][0]){
           const [,k,v]=cues[beat++];audio.effect(k,v,-.26)
       }
    },()=>{
       s.fx=null;
       narrate('星のガラスが　缶の中に落ちた',()=>{resumeScore();play()})
    })
 }
 function caught31(a){
    const p=hero();
    audio.hunt(false);audio.score('hush');s.tag31=null;
    s.lastIt31={x:a.x,y:a.y,dir:a.dir,step:a.step};
    cut25('caught31',1.84,[[.02,'heavy',.7],[.24,'ward31',.72],[.42,'glassHit',.71],[.69,'underGlass31',.72]],()=>{
       s.lastIt31=null;gameOver()
    })
 }
 function playTag31(dt){
    const d=s.dusk,p=hero();
    if(!canReady31(d))return false;
    if(!s.tag31){
       // どちら側から近づいても、吹き抜けを挟んだまま相手の姿を見せる。
       if(!(p.x<332&&p.y<204||p.x<239&&p.y>=204))return false;
       const a=s.tag31={x:200,y:125,dir:p.y>=204?'left':'right',step:0,elapsed:0,next:0};
       audio.score('hush');s.labelUntil=0;
       const origin={...s.cam};
       return cut25('ready31',1.29,[[.08,'underGlass31',.71],[.57,'dry',.62]],()=>{
          s.fx=null;s.cam=origin;audio.hunt(true,.32);play()
       },{origin})||true
    }
    const a=s.tag31;
    a.elapsed+=dt;
    if(a.bait){

       if(len(a,a.aim)>5)runCopy31(a,a.aim,108,dt);
       else {a.calm+=dt;a.dir='up'}
       if(a.calm<5.8)return false;
       a.bait=false;a.to=null;audio.effect('boxStop31');audio.hunt(true,.26);
    }
    if(a.elapsed>.14)runCopy31(a,p,102+Math.min(11,a.elapsed*.85),dt);
    if(len(a,p)<18){caught31(a);return true}
    if(p.x>518&&a.x<464||p.x>604){
       endTag31();return false
    }
    return false
 }

 function sunBag31(item,d){
    if(d.can31&&!d.fare31&&!d.sun)item('umbrella31','赤い傘','ふたり入れる　大きな傘\n持ち手が　かぎの形に曲がっている');
    if(d.boot31&&!d.paired31&&!d.sun)item('boot31','赤い長靴','子供用の左の長靴　内側に　白い花のシール')
 }
 function sunArrive(){
    const d=s.dusk;
    if(s.room==='sunPorch31'){
       d.raised31=false;s.puddle31=null;s.wet31=0;
       if(d.sun)d.fare31=true
    }
    return false
 }
 // 真下から近づいた時だけ半歩よける。持ち物を使える距離は保つ。
 function aside31(o,then){
    const p=hero();
    if(Math.abs(p.x-o.x)>15||p.y<o.y-2)return false;
    positions([{x:o.x-25,y:o.y+12}],94,.12,()=>{hero().dir='right';then()});
    return true
 }
 // 左に半歩ずれて、たたんだ傘で長靴の輪を持ち上げる。
 function reachBoot31(o){
    positions([{x:o.x-18,y:105}],115,.06,()=>{
       hero().dir='right';audio.rustle();
       cut25('unhook49',1.61,[[.35,'metal',.29],[.58,'dry',.23],[.89,'below31',.31]],()=>{
          s.dusk.boot31=true;
          narrate('赤い長靴を　入手した！')
       },{peg:o})
    })
 }
 function sunUse31(id,o){
    const d=s.dusk,k=o?.id;
    if((id==='umbrella31'||id==='boot31')&&!d.under31&&k==='sunPrint31'&&aside31(o,()=>sunUse31(id,o)))return true;
    if(id==='umbrella31'){
       if(k==='sunPeg49'&&!d.boot31&&!d.sun){
          reachBoot31(o)
       }else if(s.room==='sunPorch31'){
          if(d.under31){narrate('小さな手が　私の手を握っている');return true}
          if(k==='sunPrint31'&&d.paired31){
             sunLead31()
          }else if(k==='sunPrint31'){
             audio.effect('umbrella31',.7);narrate('右足でぴょん　と跳ねて　座り込んだ\n左足が　裸足だ')
          }else if(!d.raised31){
             audio.effect('umbrella31',.88);d.raised31=true;play()
          }else{d.raised31=false;audio.rustle();play()}
       }else if(k==='sunPeg49')narrate('フックには　もう何も掛かっていない');
       else narrate('大きな赤い傘\n持ち手が　かぎの形に曲がっている');
       return true
    }
    if(id==='boot31'&&k==='sunPrint31'){
       d.paired31=true;
       cut25('boots31',1.68,[[.13,'below31',.52],[.45,'below31',.54],[.66,'below31',.53]],()=>{
          if(d.raised31)sunLead31();
          else narrate('左右の長靴が　私のほうを向いた')
       });
       return true
    }
    return false
 }
 function sunLead31(){
    const d=s.dusk,p=hero();
    d.raised31=d.under31=true;
    s.wet31=0;s.puddle31=null;s.dry31=null;s.bootPath31=[{x:p.x,y:p.y},{x:p.x+13,y:p.y}];s.tap31=p.distance;
    audio.effect('umbrella31',.95);p.dir='left';
    cut25('lead31',1.58,[[.32,'below31',.66,.28],[.58,'below31',.57,.16],[.82,'thunder31',.51,-.6]],play)
 }
 function sunBack31(){
    const d=s.dusk;
    d.raised31=d.under31=false;
    s.wet31=0;s.puddle31=null;hero().dir='up';
    cut25('home31',4.55,[[.08,'below31',.57],[.18,'below31',.5],[.27,'below31',.47],[.36,'below31',.33],[.46,'lockClick',.66],[.57,'ward31',.48],[.79,'glassHit',.45],[.88,'metal',.48]],()=>{
       d.fare31=true;play()
    })
 }
 function sunCheck(o){
   if(o.to||o.kind==='notebook')return false;
   const d=s.dusk,id=o.id,p=hero();
   if(!d.under31&&id==='sunPrint31'&&aside31(o,()=>sunCheck(o)))return true;
   if(id==='sunCan31'){
     if(d.sun||d.fare31)narrate('傘立ての下に　水の輪がふたつ');
     else if(d.can31)narrate('錆びて　底が抜けそうだ');
     else{d.can31=true;audio.rustle();narrate('赤い傘を　入手した！')}
   }
   else if(id==='sunPeg49'){
      if(d.sun||d.boot31)narrate('フックの下に　うっすら泥の跡がある');
      else narrate('壁の高いところに　赤い長靴が片方だけ\n背伸びしても　ひもに手が届かない')
   }else if(id==='sunDrawing31'){
      if(d.sun||d.fare31)narrate('夕焼け　小さな赤い傘が　遠くにひとつ');
      else narrate('「あめのひは　おむかえ」\n赤い傘の下に　お母さんと女の子')
   }
   else if(id==='sunLocker31')narrate(d.sun?'濡れた長靴が　きちんと並んでいる':'小さな長靴のところだけ　空いている\n白い花のシールが貼ってある');
   else if(id==='sunSeat31')narrate('乾いたタオルが　ふたつ\n大きいのと　小さいの');
   else if(id==='sunPrint31'){
      if(d.fare31||d.sun||d.under31)narrate('小さな足跡が　残っている');
      else if(d.paired31&&d.raised31)sunLead31();
      else if(d.paired31)narrate('長靴は　ひさしの端で止まった\n雨が降り込んでいる');
      else{audio.effect('below31',.52);s.stamp31=s.t;narrate('右の長靴だけが　とん　と鳴った\nその隣に　裸足の跡がある')}
   }
   else if(id==='sunGate31'){
      if(d.sun)narrate('戸の向こうは　壁だ');
      else if(d.fare31){
         d.sun=true;audio.effect('metal');narrate('太陽のガラスを　入手した！')
      }else if(d.under31)sunBack31();
      else narrate('すりガラスの向こうに　太陽の飾り\n「おむかえ」と　紙が貼ってある')
   }
   else if(id.startsWith('sunRain31')){
      if(d.under31){
         audio.effect('underGlass31',.6);s.sunKnock31=s.t;
         narrate('窓の向こうにも　赤い傘が並んでいる')
      }else if(d.fare31||d.sun)narrate('雨が上がった');
      else narrate('ひび割れた天井から　雨が落ちてくる')
   }
   else if(id.startsWith('sunPool31')){
      if(d.fare31||d.sun)narrate('水たまりに　空が映っている');
      else if(d.under31)narrate('水の中の手が　私の足首を探している');
      else{
         audio.effect('drip',.46);s.poolTap31=s.t;narrate('私が立ち止まっても　水に映った足は\nまだ　歩いている')
      }
   }else narrate('火が　小さく揺れている');
   return true
 }
 function sunTick(dt){
   if(s.room!=='sunPorch31')return false;
   const p=hero(),d=s.dusk;
   if(d.sun||d.fare31)return false;
   const pool=Sun26.poolAt(p.x,p.y);
   if(!d.under31){
     if(pool!==null&&pool!==s.puddle31)audio.effect('drip',.42);
     s.puddle31=pool;
     if(p.x>452&&!d.firstTap31){
        d.firstTap31=true;s.stamp31=s.t;audio.effect('below31',.54,.74);
     }
     if(d.paired31&&d.raised31&&Math.hypot(p.x-659,p.y-171)<33){sunLead31();return true}
     return false
   }
   if(p.x<112&&p.y<178){sunBack31();return true}
   const path=s.bootPath31??=[{x:p.x+11,y:p.y}];
   if(Math.hypot(path[0].x-p.x,path[0].y-p.y)>=1.5){
      path.unshift({x:p.x,y:p.y});if(path.length>9)path.length=9
   }
   if(p.distance-(s.tap31||0)>21){
      s.tap31=p.distance;audio.effect('below31',.42,.14)
   }
   if(pool===null){
      s.dry31={x:p.x,y:p.y};s.puddle31=null;s.wet31=0;return false
   }
   if(pool!==s.puddle31){s.puddle31=pool;s.wet31=0;audio.effect('glassHit',.29)}
   s.wet31+=dt;
   if(s.wet31<.34)return false;
   const q=s.dry31||{x:620,y:172};
   if(!d.snag31){
      // 最初の一歩は連れの子が引き戻す。それ以降も縁を踏んだだけなら離れられる。
      d.snag31=true;
      cut25('snag31',1.2,[[.03,'strain',.43],[.36,'below31',.79],[.59,'slip',.42],[.77,'thunder31',.67]],()=>{
         p.x=q.x;p.y=q.y;s.bootPath31=[{x:q.x+12,y:q.y}];s.puddle31=null;s.wet31=0;
         narrate('水の中から　足をつかまれた\n小さな手が　私を引き戻してくれた')
      },{x:q.x,y:q.y});
   }else{
      p.alpha=0;audio.score('hush');
      cut25('sink31',1.97,[[.04,'strain',.56],[.16,'glassHit',.38],[.32,'flood',.55],[.55,'heavy',.6],[.63,'thunder31',.48],[.85,'drip',.84]],gameOver)
   }
   return true
 }

 // 帰りの渡り廊下。三人目は足取りだけを借りる。隊列・当たり判定・セーブには加えない。
 function thirdStep48(dt){
   const [a,b]=s.kids,d=s.dusk;
   if(!b)return;
   if(!s.third48){
     if(d.third48||a.x>138||a.y>365||!a.go)return;
     const back=previous(76);
     if(back.x<=a.x+20||len(b,back)<30)return;
     d.third48=true;
     s.third48={...back,sana50:d.sealed&&!d.changed,dir:'left',distance:0,gap:76,age:0,rest:0,fade:0}
   }
   const v=s.third48;
   v.age+=dt;
   // 立ち止まるともう一歩だけ進む。振り向いたときは石畳に沈む。
   const turned=a.dir==='up'&&a.y>v.y+8||a.dir==='right'&&a.x<v.x-8;
   if(v.fade||turned||a.y>451||len(a,v)<29){
     v.go=false;
     if((v.fade+=dt/.34)>=1)s.third48=null;
     return
   }
   v.rest=a.go?0:v.rest+dt;
   const old=v.gap;
   if(a.go)v.gap=Math.min(76,old+dt*15);
   else if(v.rest>.06)v.gap=Math.max(65,old-dt*59);
   step(v,previous(v.gap),false);
   if(old>65&&v.gap===65&&!v.heard){
     v.heard=true;audio.step('wood',.29)
   }
 }
 function crossing25(dt){
   if(s.dusk.dawn27)return thirdStep48(dt);
   const p=hero(),d=s.dusk;
   if(!d.echoed&&p.x>108&&p.y<355){
     d.echoed=d.prints27=true;
     s.wall28={at:s.t,n:0}
   }
   const evt=s.wall28;
   if(!evt)return;
   while(evt.n<3&&s.t-evt.at>=evt.n*.082)audio.effect('hand27',evt.n++);
   if(s.t-evt.at>1.9)s.wall28=null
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
 // 道を教えると約束した電話の続き。立ち止まってから台詞を出し、読み終わるまで次の足を出さない。
 function road49(){
    s.cine={cut:'home',u:0,ending:'true'};s.fade=1;s.still=0;
    const steps=[];
    for(const [from,to,pace,vol] of [[.48,3.12,.36,.25],[.59,3.12,.36,.19],[2.26,5.71,.28,.27],
       [4.62,5.04,.32,.19],[6.9,9.32,.196,.32],[7.1,7.64,.25,.23],[8.19,11.49,.31,.28],[8.71,11.8,.31,.19]]){
       for(let t=from;t<=to;t+=pace)steps.push([t,vol])
    }
    steps.sort((a,b)=>a[0]-b[0]);
    let i=0,at=0;
    function leg(end,words,next){
       const start=at;at=end;
       tween(end-start,u=>{
          const t=start+(end-start)*u;
          s.cine.u=t/12;s.fade=1-easeFrom(t,0,.86);
          while(i<steps.length&&steps[i][0]<=t){
             const [beat,vol]=steps[i++];audio.step('path',vol*(1-.85*easeFrom(beat,8.2,11.7)))
          }
       },()=>words?tell(words,next):next())
    }
    function kitchen(){
       transition(1,.77,()=>{
          cut('porch49',2.2,[[.53,'latch',.28],[1.03,'step',.18],[1.32,'step',.21]],()=>{
             tell('back49',()=>waitFor(1.12,credits))
          })
       })
    }
    leg(4.5,'call49',()=>leg(5.98,'home',()=>leg(6.47,'reply49',()=>
       leg(6.87,'run49',()=>leg(12,null,kitchen)))))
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
       if(s.ending==='walk46')return transition(1,.84,()=>{
          audio.score('hush');
          cut('garden46',Story.after50,Story.cues50,credits)
       });
       tell('noon',()=>transition(1,.81,road49))
     })
   })
 }
 function credits(){
   transition(1,1.38,()=>{
     s.cine={cut:'quiet',ending:s.ending,u:1};s.still=0;
     audio.score(s.ending==='bad'?'wrong':'last');
     viewed.add(s.ending);caps.set(s.ending,!!s.dusk.returned);
     try{store.setItem('mado.end26.'+s.ending,'1');store.setItem('mado.hat26.'+s.ending,s.dusk.returned?'1':'0')}catch{}
     transition(0,1.24,()=>{s.creditAt=s.t;mode('credits')})
   })
 }
 function finishCard(){mode('end')}

 // 冬庭。燃え残りをその場に残すので、一度に三房むしらなくても進める。
 // 一度桶に移ったララは、部屋を出ても食べ続ける。旧版で餌切れになった記録も引き継ぐ。
 function resetLala28(){
    const d=s.dusk;
    if(d.lalaAt28)d.forage28=11;
    House.rooms.orangery27.items.find(o=>o.id==='lala27').x=d.lalaAt28?153:235
 }
 function eatLala28(dt){
    const d=s.dusk;
    if(!d.sung29&&d.pluck27&&hero().x>297&&hero().x<345){
       d.sung29=true;s.singing29=s.t;audio.effect('humming29');
    }
    if(d.forage28>0&&hero().x<270&&Math.floor(s.t/2.34)!==Math.floor((s.t-dt)/2.34))
      audio.effect('graze28',Math.floor(s.t/2.34))
 }
 function feedLala28(){
    const d=s.dusk,o=map().items.find(o=>o.id==='lala27');
    if(d.forage28>0)return narrate('桶には　まだ牧草が残っている');
    s.cue=null;
    positions([{x:78,y:199}],86,.16,()=>{
       const start=o.x,first=!d.lalaAt28;
       hero().dir='right';d.hay28=false;
       const cues=first?[[.035,'hay28'],[.16,'halter28'],[.215,'hoof28'],[.348,'hoof28'],[.48,'hoof28'],[.61,'hoof28'],[.74,'hoof28'],[.893,'graze28',6]]:[[.06,'hay28'],[.39,'halter28'],[.8,'graze28',6]];
       let cue=0;
       s.fx={kind:'supper28',u:0,first};
       tween(first?2.24:1.02,u=>{
          s.fx.u=u;
          o.x=start+(153-start)*easeFrom(u,.177,.822);
          while(cue<cues.length&&u>=cues[cue][0]){
             const [,k,arg]=cues[cue++];audio.effect(k,arg)
          }
       },()=>{
          d.lalaAt28=true;o.x=153;d.forage28=11;
          s.fx=null;play()
       })
    })
 }
 function touchLala28(o){
    const d=s.dusk,n=d.pluck27||0;
    const pull=()=>ask('毛をむしりますか？',[['はい',()=>{
       const fed=d.forage28>0;
       s.cue=null;
       // 尻尾より手前、毛の長いわき腹に手を伸ばす。
       positions([{x:o.x+28,y:o.y+6}],87,.11,()=>{
          hero().dir='left';
          if(!fed||n>=3){
             audio.score('hush');s.hint='';s.labelUntil=0;
             // 耳が伏せる。半歩下がったところで飛び込む。落ちた髪留めの音のあと、また草を噛む。
             return cut25('maw27',3.24,[
               [.012,fed?'hay28':'hoof28'],[.091,'halter28'],[.184,'stepBack32'],[.315,'fissure28'],
               [.367,'hoof28'],[.412,'jaw32'],[.537,'swallow28'],[.607,'pin28'],
               [.708,'hoof28'],[.826,'halter28'],[.909,fed?'graze28':'halter28',2]
             ],gameOver,{fed})
          }
          d.pluck27=n+1;
          cut25('pluck27',.59,[[.03,'bell27',n+1]],()=>narrate('アルパカの毛を　入手した！'))
       })
    }],['いいえ',play]]);
    if(n===0)narrate('アルパカだ　ララちゃんという名札を付けている\n毛がふさふさしていて　触ると気持ちいい',pull);
    else if(n===1)narrate('アルパカは　やや不満そうだ',pull);
    else if(n===2)narrate('アルパカは　いまにも襲ってきそうだ',pull);
    else pull()
 }

 function gardenUse27(id,o,d){
    if(id==='hay28'&&d.hay28&&o?.id==='trough27'){feedLala28();return true}
    if(!o)return false;
    if(s.room==='orangery27'&&o.to==='kiln27'&&!d.vines27){
       if(id==='wool27'&&d.pluck27>(d.tufts27||0)){
         const old=d.tufts27||0;
         d.tufts27=d.pluck27;audio.rustle();
         narrate(old?'燃え残った毛に　もう少し重ねた':'ツルの根元に　毛を詰めた');
         return true
       }
       if(id==='match27'&&d.match27){
         if(!d.tufts27){audio.effect('dry');narrate('マッチはあるが　燃やすものがない');return true}
         const full=d.tufts27===3;
         const cues=full?[[.01,'kindle27',1],[.25,'splinter',.42],[.35,'dry'],[.39,'cut',.73],[.47,'dry'],[.54,'snap',.84],[.74,'drag',.47],[.82,'dry']]:[[.01,'kindle27',0],[.46,'dry']];
         cut25(full?'vineFlare27':'vineEmber27',full?3.45:1.58,cues,()=>{
            if(full){d.vines27=true;play()}
            else{d.singe27=true;narrate('毛が少なくて　火がすぐに消えてしまった！\n焦げた毛が　まだ残っている')}
         })
         return true
       }
    }
    return false
 }
 function gardenCheck27(o){
    const d=s.dusk,id=o.id;
    if(s.room==='orangery27'&&o.to==='kiln27'&&!d.vines27){
       narrate(d.tufts27?'枯れたツルの下に　毛がある':'ツルで道が塞がれている！\n根元のほうは　乾いている')
    }
    else if(id==='shelf27'){
       audio.effect('turnpage',.68);
       msgList([['','「ララの毛はよく燃える\n　暖炉のたきつけに取っておく」'],
                ['','「毛刈りの前に　飼い葉桶をいっぱいに\n　去年は　はさみの柄まで食われた」']],play)
    }
    else if(id==='matchbox27'){
       if(!d.match27){d.match27=true;audio.rustle();narrate('マッチを　入手した！')}
       else narrate('引き出しの中は　マッチの燃えかすばかりだ')
    }
    else if(id==='hay27'){
       if(d.hay28||d.lalaAt28)narrate('牧草の束が　まだいくつもある');
       else{d.hay28=true;audio.rustle();narrate('牧草を　入手した！')}
    }
    else if(id==='trough27'){
       narrate(d.forage28>0?'牧草を　夢中で食べている':'空っぽの飼い葉桶だ\n縁に　深い歯形がついている')
    }
    else if(id==='lala27')touchLala28(o);
    else if(id==='pass29'){
       if(s.t-(s.singing29??-100)<3)narrate('……歌ってる')
       else narrate('ガラスに　小さな指のあとがついている\n……外側だ')
    }
    else if(id==='planter27')narrate('土の上に　白い毛が落ちている')
    else if(id==='fence27')narrate('板戸のすきまから　風が吹き込んでくる')
    else if(id==='crate27')narrate('子供の字で　「ララに食べさせないで」')
    else return false;
    return true
 }

 // 工房の二人。作業台の周りと型の脇を、それぞれ違う間でゆっくり漂う。
 // ランプを吹き消すと足元に落ちて止まる。再点灯が明莉と重なっても即死させない。
 function seedShadows28(){
   const worker=(path,speed,child)=>{
     const [x,y]=path[0];
     return {path,x,y,next:1,dir:path[1][0]>x?1:0,step:0,still:0,speed,child,clear:true}
   };
   s.patrol27={dim:0,folk:[
      worker([[171,230],[311,230],[311,142],[257,142],[257,120],[215,120],[215,140],[171,140]],15.5,false),
      worker([[366,126],[366,215],[422,215],[422,263],[473,263],[473,176],[391,176],[391,126]],12.25,true)
   ]};
 }
 function inWorkshop27(){
   if(!s.patrol27)seedShadows28();
   audio.score(s.dusk.dawn27?'still':'hush')
 }
 function workshopTick27(dt){
   if(s.room!=='kiln27'||s.dusk.dawn27)return false;
   if(!s.patrol27)inWorkshop27();
   const patrol=s.patrol27,p=hero();
   if(patrol.dim>0){
      patrol.dim=Math.max(0,patrol.dim-dt);
      if(!patrol.dim){
         for(const a of patrol.folk)a.clear=Math.abs(a.x-p.x)>15||Math.abs(a.y-p.y)>14;
         audio.effect('dry',.45)
      }
      return false
   }
   for(const a of patrol.folk){
      if(a.still>0)a.still=Math.max(0,a.still-dt);
      else{
        const [x,y]=a.path[a.next],dx=x-a.x,dy=y-a.y;
        const r=Math.abs(dx||dy),n=Math.min(r,dt*a.speed);
        a.step+=n;
        if(dx){a.dir=dx>0?1:3;a.x+=Math.sign(dx)*n}
        else{a.dir=dy>0?0:2;a.y+=Math.sign(dy)*n}
        if(n>=r){
           a.x=x;a.y=y;
           a.still=(a.next%3===0?.82:.29)*(a.child?1.16:1);
           a.next=(a.next+1)%a.path.length
        }
      }
      const hx=Math.abs(a.x-p.x),hy=Math.abs(a.y-p.y);
      if(!a.clear){
         if(hx>15||hy>14)a.clear=true;
         else continue
      }
      if(hx>(a.child?9:10)||hy>(a.child?8:9))continue;
      audio.score('hush');s.labelUntil=0;s.cue=null;s.hint='';s.route=[];target=null;
      p.go=false;
      cut25('blackGlass27',2.14,[[.012,'flinch'],[.19,'strain',.62],[.425,'heavy'],[.48,'snap',.8],[.72,'glassHit',.42]],gameOver,{caught:patrol.folk.indexOf(a)});
      return true
   }
   return false
 }

 // 他の窓と同じく違う場所が映る。二人が見た階段と実際の帰り道は同じマップ。
 function stairReturn32(){
    const d=s.dusk,[a,b]=s.kids;
    s.cue=null;s.hint='';s.labelUntil=0;audio.score('hush');
    // 人物と窓の両方が見える位置で足を止める。
    positions([{x:247,y:176},{x:266,y:196}],88,.16,()=>{
      a.dir='up';if(b)b.dir='left';
      audio.effect('knock',.36,-.56);
      s.fx={kind:'reveal45',u:0};
      tween(.57,u=>s.fx.u=u,()=>{
        a.dir='left';
        msgList([['てる','お姉ちゃん　あの窓……']],()=>{
          positions([{x:121,y:129},{x:147,y:129}],90,.20,()=>{
            a.dir='up';if(b)b.dir='up';resetTrail();
            waitFor(.29,()=>transition(1,.29,showStairs))
          },137)
        })
      })
    },138)
    function showStairs(){
       s.fade=0;d.changed=!d.sealed;
       s.roomLabel='１階';s.labelUntil=s.t+3.55;
       cut25('return32',3.86,[[.17,'below31',.44,-.28],[.30,'below31',.51,-.52],[.435,'latch',.58],[.54,'strain',.48],[.69,'gust',.33],[.78,'dry',.34]],()=>{
         d.dawn27=true;d.crossed=false;s.fade=1;s.fx={kind:'way33',u:0};
         s.roomLabel='';s.labelUntil=0;
         transition(0,.52,()=>{
           audio.score('still');
           msgList([['あかり','１階の廊下だ……\n消えてた階段が　戻ってる']],()=>{
             if(b)b.dir='left';
             msgList([['てる','あの階段を下りたら　玄関の鏡に戻れる？']],()=>{
               a.dir='right';
               msgList([['あかり','うん　１階に下りよう']],()=>{
                 a.dir='down';if(b)b.dir='down';
                 cut25('way33',1.35,[[.05,'latch',.46,-.53],[.15,'strain',.32,-.54],[.58,'gust',.31,-.42]],play)
               })
             })
           })
         })
       })
    }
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
          waitFor(.54,()=>{audio.effect('gust',.36);girl.dir=boy.dir='down';if(d.reply46&&d.lullaby28)audio.effect('wax28',.18,.6);play()})
       })
     })
   })
 }
 // 戻った玄関だけが、同じ庭に面している。
 function windowsill46(){
   const [a,b]=s.kids;
   positions([{x:301,y:125},{x:275,y:143}],72,.17,()=>{
      a.dir=b.dir='up';resetTrail();audio.rustle();
      cut25('sill46',1.92,[[.35,'lockClick',.32],[.42,'strain',.24],[.65,'gust',.28]],()=>{
        s.dusk.sill46=true;play()
      })
   },127)
 }
 function finishHome27(){
   if(s.finish)return;
   s.finish=true;s.ending=s.dusk.sill46?'walk46':s.dusk.sealed?'true':'bad';s.cue=null;s.labelUntil=0;s.hint='';
   positions([{x:176,y:226},{x:176,y:200}],83,.24,()=>{
     const a=hero(),b=s.kids[1];a.dir=b.dir='down';
     tween(.8,u=>{
       step(a,{x:176,y:226+34*u},false);a.alpha=1-easeFrom(u,.22,.67);
       step(b,{x:176,y:200+50*u},false);b.alpha=1-easeFrom(u,.62,1)
     },()=>{
        // 二人のあとで玄関が閉まる。窓の内側に残った子の音だけが、戸口まで届く。
        s.kids[0].alpha=s.kids[1].alpha=0;
        const trapped=s.ending==='bad';
        const knocks=trapped?[[.36,'glassHit',.22,.34],[.49,'glassHit',.18,.34]]:[];
        cut25('third32',trapped?2.56:1.47,[...knocks,[.68,'latch',.37],[.73,'heavy',.32]],leaveHouse)
     })
   })
 }
 function dawnCheck27(o){
   const d=s.dusk,k=o.id;
   if(s.room==='court'&&o.to==='lantern27'&&!d.dawn27){
     locked32();
     return true
   }
   if(s.room==='kiln27'){
      if(k==='cache28'){
         if(d.needle28){narrate('封筒には　「四階　子供部屋へ」とある');return true}
         d.needle28=true;audio.effect('metal',.55);
         msgList([['','「四階　子供部屋へ」\n小さな封筒に　針が一本入っている'],['','蓄音機の針を　入手した！']],play)
      }
      else if(k==='lamp27'||k==='lampB27'){
         if(d.dawn27)narrate('芯が　燃え尽きている');
         else ask('ランプの火を吹き消す？',[['吹き消す',()=>{
            audio.effect('gust',.6);s.patrol27.dim=6.8;play()
         }],['やめる',play]])
      }
      else if(k==='bench27')narrate('『修理伝票』\n「二重窓に替えても　歌が聞こえる」');
      else if(k==='furnace27')narrate(d.dawn27?'窯の底まで　光が差している':'火の消えた窯に　人の形のすすが残っている');
      else if(k==='mould27')narrate('月と太陽と星\n型のふちに　色ガラスがこびりついてる');
      else return false;
      return true
   }
   if(!d.dawn27)return false;
   if(k==='veil'){
     narrate(d.knocked48?'内側に　小さな爪の跡がある':'あのとき　私が隠れたところだ');
     return true
   }
   if(k==='lastGlass'){
     narrate('鏡の中は　空っぽだ');
     return true
   }
   if(o.stair&&o.exit&&map().shadow){travel(o);return true}
   if(s.room==='passage'&&o.to==='foyer'){throughGlass27();return true}
   if(s.room==='foyer'&&d.escaped27){
      if(k==='entrance')finishHome27();
      else if(k==='mirror')narrate('鏡の奥に　もう階段はない');
      else if(o.to)narrate('（もう　外に出よう）');
      else if(o.kind==='notebook')return false;
      else if(o.key==='window'){
        if(d.sill46)narrate('窓辺に　白い紙のうさぎが座っている');
        else if(d.lullaby28&&d.reply46){audio.effect('wax28',.27);narrate('窓の外から　あの子守唄が聞こえる')}
        else narrate('葉っぱに　まだ朝露が残ってる')
      }
      else if(o.key==='clock')narrate('さっきと　同じ時刻だ');
      else return false;
      return true
   }
   return false
 }


 function duskCheck(o){
   if(o.stair&&o.exit&&((s.room==='court'&&o.to==='rose')||(s.room==='time25'&&o.to==='orangery27')||(s.room==='rose'&&o.to==='spine'))){travel(o);return true}
   if(dawnCheck27(o))return true;
   if(gardenCheck27(o))return true;
   if(s.searching)return seekCheck(o);
   if(s.room==='passage'&&o.to==='foyer'){
      s.dusk.crossed=true;
      narrate('階段が　なくなっている');return true
   }
   // 追跡中の階段は seekCheck で扱う。普段は踊り場から来た道を下りられる。
   if(o.stair&&o.exit&&map().shadow){travel(o);return true}
   if(map().floor>=3)return lateCheck(o);
   const id=o.id,d=s.dusk;
   if(id==='mirror')mirrorEvent(o);
   else if(o.kind==='notebook')return false;
   else if(id==='cap')hat();
   else if(id==='uniform'){
     if(d.callDone)lines('空の衣桁');
     else{audio.effect('keyring',.79);lines('仕事着')}
   }
   else if(id==='diary')lines('置き手紙');
   else if(id==='out'&&s.room==='duty'&&!d.callDone)phone();
   else if(o.plate!=null){
      if(d.gone)narrate(Yoi.残り[o.plate]);
      else if(d.pick!=null)narrate('ここからだと　椅子に手が届かない');
      else narrate(Yoi.お皿[o.plate]+'\nお皿のふちに　小さく「人形用」とある',()=>ask('ひと口　食べる？',[
        ['やめておく',play],['食べてみる',()=>supperDeath(o.plate)]
      ]));
   }
   else if(id==='menuCard')lines(d.gone?'食後':'献立',()=>{
      if(d.gone&&d.mealReturns===1)narrate('紙の端に　小さな歯形がふたつ\n「おかわり　まだ？」');
      else play()
   });
   else if(id==='floorKey'&&House.active(o,s)){d.mealReturns=0;audio.effect('metal');firstPickup('key','鍵')}
   else if(id==='veil')inspectCloset();
   else if(id==='curtain26'){
      audio.rustle();narrate('厚いカーテンだ　裾が少し短い')
   }
   else if(id==='three'){
      if(d.safe)upstairs(o);else inspectText('three',Yoi.物.three)
   }
   else if(s.room==='parlor'&&id==='stories')tell('supperHint');
   else if(s.room==='parlor'&&id==='portrait')narrate('色あせた肖像画　髪の花だけ　鮮やかだ');
   else if(s.room==='parlor'&&id==='parlorSofa')inspectText(id,Yoi.物.parlorSofa);
   else if(s.room==='east'&&id==='portrait'&&d.callDone){
      if(!d.noticed&&d.seen['east/portrait']){d.noticed=true;tell('turnedAway29')}
      else narrate('女の人の　後ろ姿\n髪に　赤い花が挿してある')
   }
   else if(id==='pantry'&&s.room==='atrium')stairDoor(o);
   else if(id==='east'&&d.safe)narrate('扉が開かない！');
   else if(o.to)return false;
   else if(o.seat!=null)dinner(o.seat);
   else if(id==='parlorGram'){
     if(!d.recordPlayed){d.recordPlayed=true;audio.effect('turnpage');narrate('針が　同じところを行ったり来たりしてる')}else inspectText(id,Yoi.物[id])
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
   if(s.tag31&&o.id!=='can31'&&!o.to)return;
    const p=hero();
    // 横を通過しながらの会話送りではガラスを調べない。
    if(o.id==='rail26'&&s.room==='arch26'&&s.dusk.changed&&p.dir!=='up'&&Math.abs(p.x-397)<=24)return;
    p.dir=o.exit?'down':o.wall?'up':face(p,o);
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
    const boy=s.kids[1];
    if(s.room==='arch26'&&o?.id==='rail26'&&s.dusk.changed&&!s.dusk.found46&&Math.abs(x-397)<=24){
      s.route=route(p,{x:397,y:118});target=o;
      if(!s.route.length){target=null;if(Math.abs(p.x-397)<=24&&p.y<=136){p.dir='up';examine(o)}}
      return
    }
    if(boy&&Math.abs(x-boy.x)<11&&y>boy.y-31&&y<=boy.y+3){
      if(s.room==='arch26'&&s.dusk.wait32){
        target=null;
        if(len(p,boy)<23&&clear(p,boy))return stay32();
        s.route=route(p,{x:boy.x,y:boy.y});return
      }
      if(!o&&speakToTeru31(true))return
    }
    if(s.room==='foyer'&&s.found&&!s.dusk.called&&Math.abs(x-House.meet.x)<14&&y>=House.meet.y-32&&y<House.meet.y+5)o=House.meet;
    target=null;s.route=[];
    if(o){
      if(House.distance(p,o)<=23&&(!o.stair||Math.abs(p.x-o.x)<18))return examine(o);
      x=o.x;y=o.exit?m.h-12:o.wall?113:o.y+(o.key==='mirror'?17:14);target=o;
      
      if(o.id==='balcony29')y=291;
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
 // １階で明莉を自分で動かしたときの、鏡までの足どり。
 // 最後の約１０歩だけをゲームのセーブに含める。メニュー操作や待ち時間は記録しない。
 function stay32(){
    const d=s.dusk,p=hero(),b=s.kids[1];
    d.wait32=false;d.held32=true;s.route=[];target=null;
    p.go=b.go=false;p.dir=face(p,b);b.dir=face(b,p);
    const x=p.x-14,y=p.y;
    // 柱の手前で立ち止まった弟のところへ戻った。二人で同じ柱を通る。
    const ox=b.x,oy=b.y;
    tween(.38,u=>step(b,{x:ox+(x-ox)*smooth(u),y:oy+(y-oy)*smooth(u)},false),()=>{
        b.go=false;b.dir='right';p.dir='left';resetTrail();audio.rustle();
        msgList([['てる','ちょっとだけ　袖　つかんでていい？'],['あかり','うん']],()=>{p.dir='right';play()})
    })
 }
 function remember31(p,end){
    const path=(s.dusk.walk31??=[]),x=Math.round(p.x),y=Math.round(p.y);
    const last=path[path.length-1];
    if(last&&Math.hypot(last[0]-x,last[1]-y)<(end?1:2.45))return;
    path.push([x,y]);if(path.length>85)path.shift()
 }
 function replay31(){
    const d=s.dusk;
    // 前の版からの再開や場面選択時は、玄関の階段から姿見までまっすぐ進む。
    const w=d.walk31;
    const src=w?.length>2?w:[[46,150],[104,150],[104,131]];
    const points=src.map(([x,y])=>({x:924-x,y})),a=points[0];
    let len=0;
    for(let i=1;i<points.length;i++)len+=Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y);
    s.trace31={age:0,speed:clamp(len/2.45,39,102),foot:0,points,i:1,
      echo:{...actor(0,a.x,a.y,'left'),reflection31:true,alpha:0}}
 }
 function echoStep31(dt,p){
    if(!s.trace31&&p.x>=677&&p.y<349)replay31();
    const tr=s.trace31;if(!tr)return;
    const a=tr.echo;
    if(!a)return;
    tr.age+=dt;
    if(tr.age<.45){
       a.alpha=.76*smooth(tr.age/.45);
       return
    }
    if(tr.i<tr.points.length){
       let rest=tr.speed*dt;
       while(rest>.001&&tr.i<tr.points.length){
          const b=tr.points[tr.i],len=Math.hypot(b.x-a.x,b.y-a.y),k=len<=rest?1:rest/len;
          if(len>.001){
             step(a,{x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k},false);
             rest-=len*k
          }
          if(k===1)tr.i++;else break
       }
       if(a.distance>=tr.foot){
          audio.effect('below31',.26,clamp((a.x-p.x)/185,-.85,.85));
          tr.foot=a.distance+24
       }
       return
    }
    a.go=false;a.dir='up';const t=tr.still=(tr.still||0)+dt;
    if(t>.24){
       a.alpha=.76*(1-smooth(clamp((t-.24)/.57,0,1)));
       a.y=131-21*smooth(clamp((t-.24)/.57,0,1))
    }
    if(t>.82){
       tr.echo=null;
       if(s.dusk.changed){
          // こちらが離れても、向こうの子はそのまま。
          tr.mirror={id:0,alpha:1,x:820,y:124,dir:'up',go:false};
          audio.effect('underGlass31',.48,clamp((820-p.x)/160,-.8,.8));tr.knock=s.t
       }
    }
 }
 // 扉をまたいだときにイベント用の時計を捨てる。復路では一度も入力を止めない。
 function homeSteps48(p){
   const d=s.dusk;
   if(s.room==='upper'){
     if(!d.knocked48&&p.x<=192){
        d.knocked48=true;s.after48={at:s.t,snap:false};
        audio.effect('closetRattle',.56,-.5)
     }
     if(s.after48&&!s.after48.snap&&s.t-s.after48.at>=1.09){
        s.after48.snap=true;audio.effect('latch',.72,-.25)
     }
   }
   if(s.room==='passage'&&!d.leftBehind48&&p.x<102&&p.y>172){
       d.leftBehind48=true;s.after48={at:s.t}
   }
 }
 function indoorMove(dt,dx,dy,boost){
   if(s.room==='orangery27')eatLala28(dt);
   const p=hero(),m=map(),amount=dt*(pace(boost));
   if(s.chase)return flight(dt,dx,dy,boost);
   if(s.searching)s.searching.time=Math.min(.5,s.searching.time+dt);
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
   if(s.dusk.dawn27)homeSteps48(p);
   if(s.dusk.rescued&&s.kids.length>1){
     s.kids[1].go=false;
     if(p.go&&!s.dusk.wait32)follow(p.distance-before)
   }
   if(sunTick(dt))return;
   if(workshopTick27(dt))return;
   if(s.room==='rose'&&!s.dusk.dawn27&&playTag31(dt))return;
   if(s.room==='rose'&&!s.dusk.dawn27&&p.y>258&&p.x>=136&&p.x<=450&&!s.dusk.star&&!s.dusk.spill31&&!canReady31(s.dusk)){
      const a=s.below30??={x:p.x,step:0,stop:0,dir:'down',t:s.t};
      // 同じ速さで歩き、明莉が足を止めても数歩ぶん進み続ける。
      if(p.go&&dx!==0||p.go&&s.route.length&&Math.abs(p.x-a.x)>1){
         a.stop=s.t+.58;a.dx=p.dir==='left'?-1:p.dir==='right'?1:0;
      }
      const dst=clamp(p.x+(a.dx||0)*Math.max(0,1-(a.stop-s.t)/.58)*18,161,419);
      const n=clamp(dst-a.x,-dt*116,dt*116);a.x+=n;a.step+=Math.abs(n);
      a.dir=Math.abs(n)>.1?n>0?'right':'left':s.t-a.stop>0?'down':a.dir;
      a.t=s.t;
   }else s.below30=null;
   if(s.room==='supper'){
     // 出口に向かう最後の一歩で右耳が先に動く。引き返すと顔は向けない。
     const dtLeft=(m.h-10-p.y)/pace(boost);
     s.rabbitNear47=p.go&&p.dir==='down'&&Math.abs(p.x-154)<30&&dtLeft<=.09
   }
   if(s.room==='spine')crossing25(dt);
   if(s.room==='watch25'&&moonTick(dt,p.distance-before))return;
   if(s.room==='lane26'&&s.dusk.rescued){
      const d=s.dusk;
      if(!d.tapPane26&&p.x>=271&&p.x<=471){
         s.tap26=s.t;d.tapPane26=true;audio.effect('knock',.32,p.x<377?.52:-.52)
      }
      if(!d.pane26&&!d.hit50&&Math.abs(p.x-377)<=28){
         d.hit50=true;s.touch50={at:s.t,impact:false}
      }
      if(s.touch50&&!s.touch50.impact&&s.t-s.touch50.at>=.116){
         s.touch50.impact=true;
         audio.effect('pane50',.86,clamp((377-p.x)/151,-.6,.6))
      }
   }
   if(s.room==='foyer'&&s.dusk.calledOut&&!s.dusk.open&&p.go)remember31(p,false);
   if(s.room==='arch26'&&!s.dusk.dawn27){
     const d=s.dusk,b=s.kids[1];
     if(b&&!d.sealed&&!d.changed){
        if(!d.wait32&&!d.pass32&&!d.held32&&p.x>=243&&p.x<330){
           d.wait32=true;d.peak32=len(p,b);
           b.dir='right';b.go=false;p.go=false;s.route=[];target=null;
           audio.effect('dry',.24,-.3);
           return msgList([['てる','……お姉ちゃん']],play)
        }
        if(d.wait32){
           const gap=len(p,b);
           d.peak32=Math.max(d.peak32,gap);
           if(p.go&&gap<d.peak32-5&&gap<30&&clear(p,b))return stay32();
           if(p.x<b.x-18){d.pass32=true;d.wait32=false;resetTrail()}
        }
        // 柱に隠れた一瞬で交代する。袖をつかんだことだけでは戻れない。
        if(p.x>=353){
           if(d.held32)audio.effect('dry',.18);
           d.wait32=false;d.held32=false;d.changed=true;s.parted32=s.t;s.glassTap46=0;resetTrail();
        }
     }
     // 行きと帰りで柱の前後が入れ替わる。単に戻っても、次に渡るときはまた狙われる。
     if(d.changed&&!d.sealed&&p.x<=345){
        d.changed=d.found46=false;d.pass32=true;
        s.parted32=s.glassRun46=s.trace31=null;
     }
     if(d.changed&&!d.sealed&&b){
       if(s.parted32!=null&&s.glassTap46<2&&s.t-s.parted32>=.58+.24*s.glassTap46){
          s.glassTap46++;audio.effect('glassHit',.23,clamp((397-p.x)/170,-.7,.7))
       }
     }
     echoStep31(dt,p)
   }
   
   if(s.room==='east'){
     if(!s.dusk.met&&p.x>=588&&!s.dusk.callDone)return glimpse();
     // 電話を切ったあとの帰り道。女の絵が見えたところで一度だけ。
     if(s.dusk.callDone&&!s.dusk.safe&&!s.dusk.taps46&&p.x<=676){
       s.dusk.taps46=true;s.portrait46={at:s.t,n:1};audio.effect('hand27',0)
     }
     if(s.dusk.callDone&&!s.dusk.safe&&p.x<=439)return traceToBedroom()
   }
   if(!s.route.length&&target){
      let o=target;target=null;if(o.id==='rail26')p.dir='up';if(House.distance(p,o)<=23)return examine(o)
   }

   if(dy<=0)s.passageHeld28=false;
   if(dy>=0)s.exitLock=false;
   s.cue=houseNear();
   if(s.cue?.id==='mirror'&&s.dusk.open&&!s.dusk.escaped27&&dy<0&&p.y<=119&&Math.abs(p.x-104)<17)return examine(s.cue);
   if(s.cue?.to||s.cue?.threshold||s.cue?.id==='entrance'&&s.dusk.escaped27){
     const a=s.cue;
     // 一歩の最長距離は走行時に２．３５ドット。壁の手前に止まる端数も出口に含める。
     if(a.id==='panel48'&&!s.dusk.panel48)return;
     if(a.side){
       const dir=a.side==='left'?-1:1;
       if(dx*dir>0&&Math.abs(p.x-a.x)<=22&&Math.abs(p.y-a.y)<=26)return examine(a);
       return
     }
     if(a.exit&&dy>0&&p.y>=m.h-10&&Math.abs(p.x-a.x)<a.w){
       if(s.room==='passage'&&a.to==='foyer'&&!s.dusk.dawn27){
         if(s.passageHeld28)return;
         s.passageHeld28=true
       }
       return examine(a)
     }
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
   if(s.portrait46){
     const a=s.portrait46;
     while(a.n<3&&s.t-a.at>=a.n*.082)audio.effect('hand27',a.n++);
     if(s.t-a.at>1.9)s.portrait46=null
   }
   if(s.chimeAt&&s.t>=s.chimeAt){
      s.chimeAt=0;
      if(s.room==='sick'&&!s.changing)audio.effect('keyring',.58)
   }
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
 return {s,tick,choose,moveMenu,interact,pause,click,home,read,inventory,belongings}
}
