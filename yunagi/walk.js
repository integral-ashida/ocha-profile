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
   // 第１６～１８版の別館のセーブは、同じ進行度で安全な広間に戻す。
   if(data?.room&&[16,17,18].includes(data.layout)&&
      (!House.rooms[data.room]||House.rooms[data.room].shadow)&&data.room!=='passage'){
      data.room='atrium';data.kids=[actor(0,310,193,'up')];data.trail=[{x:310,y:193}];
      data.dusk={...data.dusk,called:true,calledOut:true,open:true,pick:null}
   }
   if(data?.room&&![16,17,18,19,20,21,22].includes(data.layout)&&(!House.rooms[data.room]||House.rooms[data.room].shadow)){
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
    store.setItem(key(n),JSON.stringify({layout:22,dusk:s.dusk,room:s.room,found:s.found,examined:s.examined,searched:s.searched,kids,trail,birds:birds.map(a=>a===null?null:-5),joined,talks,clues,date:Date.now()}));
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
   s.logo=smooth(clamp((titleTime-.55)/3.37,0,1));
   s.menuAlpha=smooth(clamp((titleTime-3.15)/.85,0,1))
 }
 // 一度見た結末だけ見返せる。進行セーブと分け、アルバムで遊んでもゲームは上書きしない。
 const viewed=new Set();
 for(const id of Object.keys(Story.endings)){
   try{if((store.getItem('mado.end22.'+id)||store.getItem('mado.end21.'+id)||store.getItem('mado.end20.'+id))==='1')viewed.add(id)}catch{}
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
   s.cine={cut:({bad:'window',true:'quiet',normal:'path',special:'home'})[id],ending:id,u:id==='special'?1:0};
   audio.effect('turnpage');audio.score(id==='true'||id==='normal'?'last':'wrong');
   if(id==='special')s.still=s.t;
   if(id==='true')s.fx={kind:'returnPrint',u:0,note:0}
 }
 function recollect(){
   const t=s.t-s.rememberAt;
   if(s.ending!=='special')s.cine.u=Math.min(1,t/(s.ending==='normal'?7:8));
   if(s.fx){s.fx.u=Math.min(1,t/5.2);s.fx.note=clamp((t-5.2)/2.56,0,1)}
 }
 function home(){
   const returning=s.title&&!!s.menu;
   titleTime=returning?4:0;
   resetInside();s.title=true;s.fade=0;s.logo=0;s.hint='';s.door=0;s.kids=[];s.menu=null;
   mode('title');titleStep(0);audio.room(true);
   if(prologueOnly){menu('',[['はじめから',()=>begin()],['設定',()=>settings(home)]],null,true);return}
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
   if(d.photo)item('photo',d.revealed?'母子の写真':'古い写真',d.revealed?'窓辺で男の子を抱きしめる　黒い服の人。\n裏に鉛筆の跡がある。':'応接間にあった写真。\n日の光に透かせば　何か見えそう。');
   if(d.raw&&!d.loaded)item('plate',d.developed?'館のガラス写真':'乾板の入った箱',d.developed?'灯りのともった館が写っている。\n幻灯機に収まりそうな大きさだ。':'写真機から外した　光の入らない箱。\n「暗室で開けること」');
   if(d.lens&&!d.fitted)item('lens','幻灯機のレンズ','真鍮の輪の中で　ガラスが青く光っている。');
   if(d.handle&&!d.rescued)item('handle','巻き上げハンドル','先が四角い　鉄のハンドル。\nオルゴールから抜くと　ずっしり重い。');
   if(d.hammer&&!d.broken)item('hammer','金槌','柄が少し欠けている。\nガラスぐらいなら割れそうだ。');
   if(d.letter)item('letter','折り畳んだ手紙','何度も開いたあとがある。\n使うと読み返せる。');
   item('phone','スマートフォン',d.callDone?'最後の着信　瀬底　紗名\n圏外。カメラはまだ使える。':'青い海の写真を　待ち受けにしている。');
   return list
 }
 function inventory(preferred){
   if(prologueOnly)return;
   if(s.menu?.layout==='bag'){close();return}
   if(s.mode!=='play'||s.menu||s.searching||s.chase||s.exposure||s.rush||s.dusk.pick!=null)return;
   const items=belongings(),dest=nearby();
   const rows=items.map(it=>[it.name,()=>{close();use(it.id,dest)}]);
   rows.push(['戻る',close]);items.push({id:'back',desc:''});
   menu('持ち物',rows,close,false,'bag');s.menu.items=items;
   s.menu.index=Math.max(0,items.findIndex(it=>it.id===preferred));audio.rustle()
 }
 function offer(id){play();inventory(id)}
 function use(id,o){
   const d=s.dusk,k=o?.id;
   if(id==='key'&&s.room==='atrium'&&k==='pantry')return stairDoor(o,true);
   if(id==='key')return narrate('階段室……　広間の真ん中の扉だ');
   if(id==='photo'&&s.room==='four'&&k==='sunset'||id==='photo'&&s.room==='attic'&&k==='sunset')return reveal();
   if(id==='plate'&&k==='basin'&&!d.developed)return develop();
   if(id==='lens'&&k==='lantern'&&!d.fitted||id==='plate'&&d.developed&&k==='lantern'&&!d.loaded)return install(id);
   if(id==='handle'&&k==='blind'&&!d.rescued)return rescue();
   if(id==='cap'&&d.rescued&&!d.returned)return giveCap();
   if(id==='letter')return tell('letter');
   if(k==='lastMirror'&&['phone','photo','hammer'].includes(id))return decide(id);
   if(id==='phone'){
      if(d.callDone)return msgList([['','圏外だ　電話がつながらない']],play);
      if(d.called)return narrate('電話をかけてみたけど　つながらない');
      return narrate('お母さんからのメッセージだ\n「お昼までには帰ってね」')
   }
   if(id==='photo')return seeFamily();
   if(id==='plate'&&d.developed&&d.lit)return board('image');
   const t=belongings().find(i=>i.id===id);
   if(t)narrate(t.desc);else play()
 }
 function pause(){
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
 function begin(data){
   if(prologueOnly&&data)return home();
   close();resetInside();s.title=false;s.fade=1;s.logo=0;s.door=0;s.hint='';s.cue=null;
   audio.room(false);s.birds=[null,null];s.joined=false;s.talks=[0,0,0];s.clues={};s.kids=[actor(0,path(1082),1082),actor(1,path(1082),1116)];
   if(data){for(let k of ['kids','birds','joined','talks','clues'])s[k]=data[k];trail=data.trail;
      if(data.room){s.room=data.room;s.found=data.found;s.examined=data.examined||{};s.searched=data.searched||{};
        // 配置変更より前の記録を読み込むときも、解いた仕掛けや取得した鍵を維持する。
        if([17,18,19,20,21,22].includes(data.layout)){
          Object.assign(s.dusk,data.dusk||{});
          if(data.layout<=21&&['studio','four'].includes(s.room)){
            const book=map().items.find(o=>o.kind==='notebook');
            s.kids=[actor(0,book.x,book.y+18,'up')];resetTrail()
          }
          if(data.layout<19)delete s.dusk.brass;
          if(data.layout<=20&&s.dusk.lit)s.dusk.burnt=true;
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
   if(data?.room){resumeScore();if(s.dusk.rescued)brother()}
   s.endAlpha=0;s.cam={x:hero().x,y:hero().y-10};
   transition(0,.72,()=>{
     if(data){play();return}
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
     const x=path(y),ny=y+204;
     let n=actor(2,path(ny),ny);s.kids.push(n);
     positions([{x:x-18,y},{x:x+18,y:y+11},{x:path(y+52),y:y+52}],85,1.85,()=>{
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
    if(s.menu)return choose();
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
    if(s.chase)return;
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
   anim=null;callback=null;target=null;
   Object.assign(s,{thirdStart:0,echoAt:0,echoLast:0,paneY:0,rush:null,shiver:null,cine:null,board:null,exposure:null,searching:null,ending:null,still:null,creditAt:0,mirrorFocus:0,chimeAt:0,veilTime:0,chase:null,onPhone:false,fromUp:false,dusk:{called:false,open:false,seats:[2,0,1],seen:{},pick:null},fx:null,ghost:null,projection:null,room:null,changing:false,entryShot:false,found:false,opened:false,examined:{},searched:{},playingUntil:0,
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
   if(s.room==='attic'&&s.dusk.rescued&&!s.dusk.returned&&s.dusk.cap)return giveCap(()=>travel(o));
   const from=s.room,dest=o.to;
   const m=House.rooms[dest],gate=m?.items.find(a=>a.to===from)||(dest==='foyer'?m?.items.find(a=>a.id==='mirror'):null);
   if(!gate){console.warn('扉の行き先を確認してください',from,dest);return narrate('扉が開かない')}
   s.changing=true;
   if(o.stair)return takeStairs(o);
   if(dest==='passage'||from==='passage')audio.stairs();else audio.door();
   transition(1,.34,()=>{

     if(from==='supper'&&s.dusk.key)s.dusk.gone=true;
     if(gate.side)place(dest,gate.x+(gate.side==='left'?42:-42),gate.y,gate.side==='left'?'right':'left');
     else if(gate.exit)place(dest,gate.x,dest==='bridge'||dest==='row'?148:m.h-47,'up');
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
     p.dir='up';msgList(Kan.発見前,showSana)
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
   if(s.room==='hall'&&s.found&&!d.called&&(from==='study'||from==='music'))return downstairs();
   if(!d.called)return play();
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
   if(s.room==='sick'&&d.callDone&&!d.firstKnock){
      d.firstKnock=true;
      return arrivalScare('thump',1.83,[[.28,'palm'],[.46,'palm'],[.50,'palm'],[.73,'near',-1]])
   }
   if(s.room==='spine'){audio.score('hush');s.echoAt=0;s.echoLast=0}
   if(s.room==='vest'&&from==='spine')audio.score('hush');
   if(map().floor>=3)return lateArrival(from);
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
     waitFor(.44,()=>{
       audio.effect('bloom');
       tween(4.45,u=>{s.fx={kind:'bloom',u}},()=>{
         s.fx=null;d.open=true;
         waitFor(.38,()=>lines('鏡奥'))
       })
     })
   },o.y)
 }
 function inspectText(id,texts){
    const key=s.room+'/'+id,seen=s.dusk.seen;
    const n=seen[key]||0;seen[key]=n+1;
    narrate(texts[n%texts.length])
 }
 function hat(next=play){
    if(s.dusk.cap)return next();
    s.dusk.cap=true;audio.rustle();lines('帽子',next)
 }
 function stairDoor(o,using=false){
   const d=s.dusk;
   if(d.unlocked)return travel(o);
   hat(()=>{
     hero().dir='up';
     if(!d.key){audio.effect('metal');return lines('階段室')}
     if(!using)return offer('key');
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
    hero().dir='down';s.hint='';audio.score('hush');
    const keys=[[.14,'chew'],[.31,'turnneck',.51],[.47,'melt'],[.68,'heavy',.64],[.78,'chew'],[.86,'chew'],[.91,'chew']];
    let i=0;
    tween(4.67,u=>{
      s.fx={kind:'poison',u,plate};
      while(i<keys.length&&u>=keys[i][0]){let [,sound,k]=keys[i++];audio.effect(sound,k)}
    },()=>transition(1,.47,deadMeal))
 }
 function afterMeal(){
    const p=hero();
    audio.score('hush');s.hint='';
    const x=p.x<150?226:78;
    p.dir=x>p.x?'right':'left';
    audio.effect('chew',.58);
    let pop=0;
    tween(1.96,u=>{
      s.fx={kind:'cotton',x,y:112+12*u,cycle:0,size:smooth(clamp((u-.49)/.28,0,1)),sign:p.x>x?1:-1};
      if(!pop&&u>.48){pop=1;audio.effect('turnneck')}
      if(pop===1&&u>.77){pop++;audio.effect('snap')}
    },()=>{
      s.fx=null;s.rush={type:'hare',x,y:124,size:1,cycle:0,time:0,beat:0,sign:p.x>x?1:-1,path:[],refresh:0};
      audio.score('sprint');play()
    })
 }
 function hareTick(dt){
    const a=s.rush,p=hero(),d=len(a,p);
    a.time+=dt;
    const sight={left:p.x-a.x,right:a.x-p.x,up:p.y-a.y,down:a.y-p.y}[p.dir];
    const looking=sight>d*.69&&clear(p,a);
    const prev=a.size;
    a.size=clamp(a.size+(looking?-6:5)*dt,0,1);
    if(prev>=.06&&a.size<.06)audio.effect('dry');
    if(looking||a.time<.68)return false;
    a.cycle+=dt*2.3;
    if(a.cycle>=1){a.cycle-=1;audio.effect('childstep',.88)}
    const direct=clear(a,p);
    if(!direct&&(a.time>=a.refresh||!a.path.length)){
       a.path=route(a,p);a.refresh=a.time+.18
    }
    if(direct)a.path.length=0;
    const q=a.path[0]||p,dd=len(a,q);
    const step=dt*(d>90?210:d>48?166:127)*(.5+Math.sin(a.cycle*Math.PI)*.81);
    const k=Math.min(1,step/Math.max(.01,dd));
    if(Math.abs(a.x-q.x)>.8)a.sign=q.x>a.x?1:-1;
    const x=a.x+(q.x-a.x)*k,y=a.y+(q.y-a.y)*k;
    if(!blocked(x,y)){a.x=x;a.y=y}else a.path.length=0;
    if(k===1&&a.path.length)a.path.shift();
    if(direct&&d<15){
       s.rush=null;audio.score('hush');audio.effect('recoil');
       let snap=false;
       tween(1.34,u=>{
         const q=smooth(Math.min(1,u/.31));
         s.fx={kind:'cotton',cycle:.5,x:a.x+(p.x-a.x)*q,y:a.y+(p.y-a.y)*q+4*q,hit:q,size:1,sign:a.sign};
         if(u>.27&&!snap){snap=true;audio.effect('chew')}
         s.fade=smooth(clamp((u-.28)/.6,0,1))
       },deadMeal);
       return true
    }
    return false
 }
 function deadMeal(){
    s.fx=null;mode('caught');
    function dead(){
      menu('食堂',[['セーブデータから',()=>slots(false,dead),!saved()],['タイトル画面へ',home]],null)
    }
    dead()
 }
 function dinner(j){
   const d=s.dusk,need=[1,2,0],k=d.pick;
   const status=i=>Yoi.人形[d.seats[i]]+'の人形だ\n'+
     (d.seats[i]===need[i]?Yoi.うれしい:Yoi.不機嫌)[d.seats[i]];
   if(d.gone){
      if(j===0&&!d.escapedHare){
         return narrate('椅子の背に　赤い糸が引っかかってる',()=>ask('糸の先は　机の下だ',[
           ['そのままにする',play],['引っぱる',afterMeal]
         ]))
      }
      return narrate(Yoi.残り[j])
   }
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
   const p=hero(),start=s.cam.x,n=actor(2,523,144,'right');
   s.dusk.met=true;p.dir='right';s.kids.push(n);
   let opened=false,shut=false;
   tween(4.52,u=>{
     const k=clamp((u-.045)/.69,0,1),v=clamp((u-.745)/.153,0,1);
     step(n,{x:523+267*k,y:144-52*v},false);
     if(k===1)n.dir='up';
     n.alpha=1-smooth(clamp((u-.832)/.062,0,1));
     const door=smooth(clamp((u-.65)/.12,0,1))-smooth(clamp((u-.89)/.1,0,1));
     s.fx={kind:'follow',u,door};
     if(!opened&&u>.65){audio.door();opened=true}
     if(!shut&&u>.94){audio.door(false);shut=true}
     s.cam.x=start+(661-start)*smooth(clamp(u/.75,0,1))
   },()=>{
     s.kids.length=1;s.fx=null;
     lines('気配',()=>tween(.86,v=>{s.cam.x=661+(p.x-661)*smooth(v)},play))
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
      if(strikes<2&&u>=.29+.082*strikes)audio.effect('scratch',strikes++);
    },()=>{s.fx.u=1;mode('goal')})
 }
 // 扉から出るのは、ほんの少し前、電話口にいたはずの子。
 function traceToBedroom(){
   audio.score('hush');
   const p=hero(),start=s.cam.x;
   p.dir='right';audio.effect('childstep',.78,.75);let phase=0;
   tween(3.16,u=>{
     s.fx={kind:'press',u};
     s.cam.x=start+(619-start)*smooth(clamp((u-.05)/.39,0,1));
     if(phase===0&&u>.36){phase++;audio.effect('swing')}
     if(phase===1&&u>.64){phase++;audio.effect('childstep',.95,.68)}
     if(phase===2&&u>.82){phase++;audio.effect('dry')}
   },()=>msgList([['あかり','……てるは？'],['','返事のかわりに　私の声がした。'],['','「てるは？」']],()=>startRun(false)))
 }
 function startRun(retry){
   if(retry){
     place('east',439,148,'left');s.cam.x=560;s.cam.y=126;
     s.labelUntil=0;s.fade=0;s.fx=null
   }
   const p=hero(),cx=s.cam.x;
   p.dir='right';if(retry)audio.hunt(true,.12);
   let cue=0;
   tween(retry?.7:2.05,u=>{
     const k=retry?.75+u*.25:u;
     s.cam.x=cx+(p.x+42-cx)*smooth(u);
     s.fx={kind:'slam',u:k};
     // 指先がこちらを向いてから一気に詰める。左に向き直るまでは判定なし。
     if(k>.22&&cue===0){cue++;if(!retry)audio.effect('turnneck',1,.58)}
     if(k>.37&&cue===1){cue++;if(!retry){audio.effect('emerge');audio.hunt(true,.12)}}
     if(k>.62&&cue===2){cue++;audio.effect('heavy',.68)}
     if(k>.80&&cue===3){cue++;audio.effect('heavy',.81)}
     if(k>.93&&cue===4){cue++;audio.effect('heavy',.92)}
     if(k>.67)p.dir='left'
   },()=>{
     s.fx=null;s.chase={time:0,x:568,y:148,stride:194};
     audio.hunt(true,.18);play()
   })
 }
 // 逃げ始めた後は、左へ走れば抜けられる。歩行（毎秒６０）より速く、近づくと踏み切りを待つ。
 function flight(dt,dx,dy,boost){
   const p=hero(),c=s.chase;c.time+=dt;
   p.go=false;
   if(dx||dy){
     s.route=[];const v=dt*pace(boost)/Math.hypot(dx,dy);
     step(p,{x:clamp(p.x+dx*v,20,850),y:clamp(p.y+dy*v,107,171)})
   }else if(s.route.length)progress(p,s.route,dt*pace(boost));
   if(p.x<=94){escape();return}
   if(c.time>1.14||p.x<406){
     const gap=c.x-p.x;
     const speed=gap>139?178:gap>82?167:gap>48?143:103;
     const d=dt*speed,foot=Math.floor(c.stride/48);
     c.stride+=d;c.x-=d;
     c.y+=(p.y-c.y)*(1-Math.exp(-dt*9));
     if(Math.floor(c.stride/48)>foot)audio.effect('heavy',.48+.42*clamp((149-gap)/100,0,1));
     audio.hunt(true,1-clamp((gap-16)/152,0,1));
     if(c.x-p.x<=9){caught(false);return}
   }
   followCam(dt)
 }
 function caught(onLanding){
   const p=hero(),x=onLanding?304:s.chase.x,y=onLanding?101:s.chase.y;
   s.chase=null;s.searching=null;audio.hunt(false);audio.score('hush');
   s.hint='';p.dir=x<p.x?'left':'right';
   let hit=false;
   const rush=onLanding?.19+Math.hypot(x-p.x,y-p.y)/410:.22;
   tween(rush+.89,u=>{
     const jump=Math.min(1,u*(rush+.89)/rush);
     if(!hit&&jump>=.92){hit=true;audio.effect('caught')}
     s.fx={kind:'caught',u:Math.max(0,(u*(rush+.89)-rush+.12)/1.01),jump,x,y,onLanding}
   },()=>{
     s.fx=null;s.fade=1;mode('caught');
     menu(onLanding?'踊り場':'渡り廊下',[['直前からやり直す',()=>{
       close();
       if(onLanding){
         place('upper',328,131,'left');s.labelUntil=0;
         audio.hunt(true,.12);
         return transition(0,.38,()=>landingRun(true))
       }
       startRun(true)
     }],['タイトル画面へ',home]],null)
   })
 }
 function escape(){
   s.chase=null;
   const p=hero(),a={...p};
   tween(.38,u=>{step(p,{x:a.x+(63-a.x)*u,y:a.y+(208-a.y)*u},false);s.fade=smooth(u)},()=>{
     audio.door(false);place('upper',328,131,'left');s.labelUntil=0;
     transition(0,.36,()=>landingRun(false))
   })
 }
 // 自分で行き先を選ぶ。先に布を閉めておいた場合も自動では隠れない。
 function landingRun(retry){
   s.fx=null;s.searching={time:0,limit:retry?17:13.5,beat:0,wrong:null,last:-2};
   audio.hunt(true,.55);audio.effect('lockClick');
   play()
 }
 // メニュー中は止まる。背後から近づく足音、鍵束、揺れる扉が残り時間の手掛かり。
 function seekTick(dt){
   const a=s.searching;
   const r=(a.time+=dt)/a.limit;
   audio.hunt(true,.55+.45*r);
   switch(a.beat){
     case 0:if(r>.12){a.beat++;audio.effect('heavy',.48)}break;
     case 1:if(r>.24){a.beat++;audio.effect('heavy',.54)}break;
     case 2:if(r>.32){a.beat++;audio.effect('keyring',.46)}break;
     case 3:if(r>.42){a.beat++;audio.effect('heavy',.68)}break;
     case 4:if(r>.52){a.beat++;audio.effect('heavy',.77)}break;
     case 5:if(r>.61){a.beat++;audio.effect('strain')}break;
     case 6:if(r>.715){a.beat++;audio.effect('keyring',.85)}break;
     case 7:if(r>.82){a.beat++;audio.effect('strain')}break;
     case 8:if(r>.93){a.beat++;audio.effect('lockClick')}break;
     case 9:if(r>.978){a.beat++;audio.effect('swing')}break
   }
   if(r>=1){caught(true);return true}
   return false
 }
 function seekCheck(o){
   if(o.id==='veil'){slipBehind();return true}
   const a=s.searching;
   if(!o.to)return true;
   // 出口を押し続けても操作を止めず、音と短い文を一度だけ返す。
   if(a.wrong!==o.id||a.time-a.last>2.2){
     a.wrong=o.id;a.last=a.time;audio.effect('move');
     message(o.stair?'格子が下りてる！':'開かない！',1.3)
   }
   return true
 }
 function changeVeil(shut,next){
   audio.effect('blind');
   tween(.67,u=>{s.fx={kind:'veil',u:shut?smooth(u):1-smooth(u)}},()=>{
     s.dusk.covered=shut;s.fx=null;next()
   })
 }
 function slipBehind(){
   const closed=!!s.dusk.covered,p=hero(),x=p.x,y=p.y;
   s.searching=null;s.hint='';p.dir='up';
   if(!closed)audio.effect('blind');else audio.rustle();
   const approach=Math.hypot(x-112,y-112)/170;
   tween(approach+.69,u=>{
     const sec=u*(approach+.69);
     const slide=clamp((sec-approach)/.69,0,1);
     const opening=closed?1-.34*Math.sin(Math.PI*slide):smooth(clamp((slide-.18)/.79,0,1));
     s.fx={kind:'hide',u,opening,entering:true};
     if(sec<approach)step(p,{x:x+(112-x)*sec/approach,y:y+(112-y)*sec/approach},false);
     else{
       // 布が合わさるまで窓の手前。最後に左へ寄って裾まで身体を隠す。
       const tuck=smooth(clamp((slide-.36)/.54,0,1));
       step(p,{x:112-10*tuck,y:112-16*smooth(Math.min(1,slide*1.68))-5*smooth(clamp((slide-.79)/.21,0,1))},false)
     }
   },()=>{
      p.alpha=0;p.go=false;s.dusk.covered=true;audio.hunt(false);audio.score('hush');
      // 入室。近づく足音がカーテンの前で途切れる。服がかすかに擦れてから遠ざかる。
      let cue=0;
      const marks=[[.068,'swing'],[.158,'heavy',.65],[.215,'heavy',.73],[.27,'keyring',.54],
         [.311,'heavy',.87],[.362,'heavy',.95],[.47,'near',-1],[.521,'cloth'],[.69,'keyring',.31],
         [.736,'heavy',.79],[.801,'heavy',.68],[.855,'heavy',.54],[.915,'keyring',.38],[.948,'close']];
      tween(7.85,u=>{
        s.fx={kind:'search',u};
        if(cue>=marks.length||u<marks[cue][0])return;
        const [,name,v]=marks[cue++];
        if(name==='close')audio.door(false);
        else if(name==='cloth')audio.rustle();
        else audio.effect(name,v)
      },()=>{
        audio.rustle();p.alpha=1;
        tween(.76,u=>{
          const k=smooth(u);s.fx={kind:'hide',u,opening:1-.46*Math.sin(u*Math.PI)};
          step(p,{x:102+10*smooth(Math.min(1,u*2.3)),y:91+40*k},false)
        },()=>{
          s.fx=null;p.alpha=1;p.go=false;resetTrail();breathe()
        })
      })
   })
 }
 function breathe(){
    s.dusk.safe=true;hero().dir='down';s.notice=0;
    audio.score('hush');audio.effect('breath');
    waitFor(.97,()=>msgList([['あかり','……なに　あれ……']],play))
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
 function resumeScore(){
    if(!s.room)return;
    if(map().floor>=4)audio.score('dusk');
    else if(map().floor===3)audio.score(s.room==='dark'?'hush':'archive')
 }
 function albumPhoto(){
   let d=s.dusk;
   if(d.photo)return narrate('額の裏には　写真を貼っていた跡がある');
   d.photo=true;audio.effect('turnpage');tell('album',seeFamily)
 }
 function seeFamily(){board('family')}
 function board(type,index=0){
   s.hint='';mode('board');
   s.board=type==='music'?MusicBox.start():type==='family'?{type}:Plates.start(type,index)
 }
 function boardKey(action){
   const b=s.board;
   if(!b||!action)return;
   const type=b.type;
   const result=type==='family'?(['ok','back'].includes(action)?'close':null):
      (type==='music'?MusicBox:Plates).input(b,action);
   if(result==='close'){
      s.board=null;
      if(type==='image'&&!s.dusk.burnt&&s.room==='projection')return redLight();
      play();return
   }
   if(result==='wrong'){audio.effect('move');return}
   if(result==='click')audio.tickle();
   if(result!=='solved')return;
   if(type==='music')audio.effect('chime',0);else audio.effect('latch');
   s.board=null;const d=s.dusk;
   if(type==='order'){
     d.lens=true;return waitFor(.43,()=>tell('lens'))
   }
   if(type==='windows'){
     d.way=true;
     return waitFor(.35,()=>lateText('扉の中で　重い錠が外れた',play))
   }
   if(type==='music'){d.handle=true;return waitFor(.63,()=>{audio.effect('metal');tell('handle')})}
 }
 function lateArrival(from){
   resumeScore();
   const d=s.dusk;
   if(s.room==='glass'&&from==='row'&&d.rowClear&&!d.glassBreath){
      d.glassBreath=true;audio.score('hush');audio.effect('breath');hero().dir='down';
      return waitFor(1.24,()=>{hero().dir='up';play()})
   }
   if(s.room==='row'){
     audio.score('hush');
     if(!d.rescued&&!d.warned){d.warned=true;return tell('emptyHall')}
   }
   if(s.room==='studio'&&!d.studio){
      d.studio=true;audio.effect('knock');
      return waitFor(.73,()=>{audio.effect('knock');tell('studio')})
   }
   if(s.room==='bridge'){
     if(!d.crossedHall){
       const go=()=>{s.exposure={time:0,count:0,flash:0,warn:false,echo:null,mark:0};audio.score('hush');play()};
       return tell('signal',go)
     }
   }
   if(s.room==='four'&&!d.west){
      d.west=true;d.crossedHall=true;audio.effect('gust');
      return tell('west',()=>{audio.effect('knock');waitFor(.52,()=>{audio.effect('knock');hero().dir='up';play()})})
   }
   play()
 }
 function lateCheck(o){
   const d=s.dusk,id=o.id,m=s.room;
   if(o.kind==='notebook')return false;
   if(m==='bridge'){
      if(o.to){s.exposure=null;return false}
      if(!s.exposure)narrate('灯りは消えている');else message('赤い間は　動かない',1.5);
      return true
   }
   if(id.startsWith('pane'))narrate(d.rowClear?'枠の中には　もう何もない':'鏡の中でだけ　廊下が続いてる');
   else if(id.startsWith('obstacle'))narrate('重くて動かせない');
   else if(id==='bridge'){
     if(d.way)return false;
     if(!d.lit)narrate('６つの窓がついた扉だ\n「幻灯と同じ　灯りをともせ」');
     else board('windows')
   }
   else if(o.to)return false;
   else if(id==='filmRack'){
      if(d.burnt)narrate('同じ写真が　端から順に真っ黒になっている');
      else if(d.callDone)tell('rack');else narrate('焼き増しの写真だ')
   }
   else if(id==='tripod'){
      if(d.raw)narrate('レンズは　まっすぐ玄関のほうを向いている');
      else{d.raw=true;audio.effect('slide');tell('tripod')}
   }
   else if(/^plate[0-3]$/.test(id))board('photo',Number(id.slice(-1)));
   else if(id==='lensCase'){
     if(d.lens)narrate('ふたの裏に　「幻灯室」とある');else board('order')
   }
   else if(id==='filmLine'){audio.effect('turnpage');tell('film')}
   else if(id==='ledger')tell('ledger');
   else if(id==='safeLight')narrate('赤い電球だ　手を近づけると熱い');
   else if(id==='basin'){
     if(!d.raw)narrate('現像液が張ってある\n「撮影室の写真機から　箱を取り外すこと」');
     else if(!d.developed)offer('plate');else narrate('さっきまでなかった　小さな指の跡がある')
   }
   else if(id==='audience')narrate('座面のほこりに　小さなお尻の跡がひとつ');
   else if(id==='lantern'){
     if(d.lit)board('image');
     else if(!d.fitted){if(!d.lens)tell('lantern');else offer('lens')}
     else if(!d.developed)narrate('横の溝に　ガラス写真を入れるみたい\n暗室に　何かないかな');
     else offer('plate')
   }
   else if(id==='screenGlass'){if(d.lit)board('image');else narrate('白い幕だ　向かいに幻灯機がある')}
   else if(id==='sunset'){if(d.photo&&!d.revealed)offer('photo');else tell('sunset')}
   else if(id==='mist145'&&m==='studio')narrate('窓枠に　画びょうで留めた札がある\n「写真室は左。暗室と幻灯室は右の廊下」');
   else if(id==='tools'){
     if(d.hammer)narrate('ガラスの破片が　隅に残っている');
     else{d.hammer=true;audio.effect('metal');tell('tools')}
   }
   else if(id==='blind'){
     if(d.rescued)narrate('狭い物置だ　内側には取っ手がない');
     else if(!d.heardBoy){d.heardBoy=true;audio.effect('knock');tell('blind',()=>{if(d.handle)offer('handle');else play()})}
     else if(d.handle)offer('handle');
     else narrate('鎧戸の横の四角い穴に\n何か差し込んで　回せそうだ')
   }
   else if(id==='luggage')narrate('箱に丸い跡が４つ\n「鳥のオルゴール　子ども部屋へ」');
   else if(id==='box'){
     if(d.handle)narrate('もう　ねじを巻くことはできない');
     else tell('music',()=>board('music'))
   }
   else if(id==='childBed'){
     if(d.letter)tell('letter');else{d.letter=true;audio.effect('turnpage');tell('letterFound',()=>tell('letter'))}
   }
   else if(id==='album')tell('albumPage');
   else if(id==='crayon')narrate('母の日の絵だ\nお母さんの顔のところだけ　白い');
   else if(id==='lastMirror')atGlass();
   else if(id==='smallChair')narrate('椅子の上に　子どもの靴の跡がある\n鏡に手が届かなかったのかな');
   else if(id.startsWith('sconce'))narrate('ろうが　壁に沿って固まっている');
   else narrate('外の光が　少しずつ赤くなっていく');
   return true
 }
 function develop(){
    let d=s.dusk;d.developed=true;audio.effect('slide');let stop=false;
    tween(3.1,u=>{s.fx={kind:'develop',u};if(!stop&&u>.72){stop=true;audio.effect('knock')}},()=>{s.fx=null;tell('develop',()=>{if(d.readLamp)return play();d.readLamp=true;tell('redNotice')})})
 }
 function install(id){
   const d=s.dusk;
   if(id==='plate'&&!d.fitted)return narrate('先にレンズを取り付けないと　写らない');
   audio.effect('slide');if(id==='lens')d.fitted=true;else d.loaded=true;
   tell(id==='lens'?'lensIn':'plateIn',()=>{
     if(!d.loaded)return play();
     d.lit=true;audio.effect('shutter');waitFor(.62,()=>tell('plateOn',()=>board('image')))
   })
 }
 // 連絡廊下。赤くなってから実際に切れるまでは１秒以上ある。停止中は安全。
 function exposureTick(dt,moved){
    const a=s.exposure,p=hero();a.time+=dt;
    a.flash=Math.max(0,a.flash-3.5*dt);
    if(a.time>=2.35&&!a.warn){
      a.warn=true;audio.effect('strain');a.mark=p.x
    }
    if(a.time<3.76)return false;
    audio.effect('shutter');a.flash=1;a.warn=false;a.time=0;
    if(!moved)return false;
    if(!a.echo){
       a.echo={x:p.x+(p.x>=a.mark?-36:36),y:p.y};audio.effect('flinch');
       s.route=[];target=null;audio.effect('breath');message('……今の　私？',2.3);
       return false
    }
    s.exposure=null;s.hint='';audio.effect('caught');
    const x=a.echo.x;
    tween(1.48,u=>{s.fx={kind:'negative',x,u};s.fade=easeFrom(u,.6,1)},()=>{
       s.fx=null;mode('caught');
       menu('赤い灯りの間は　動かない',[
          ['廊下の手前から',()=>{
            close();place('bridge',59,157,'right');
            transition(0,.45,()=>lateArrival('studio'))
          }],['タイトル画面へ',home]
       ],null)
    });
    return true
 }
 function easeFrom(u,a,b){return smooth(clamp((u-a)/(b-a),0,1))}
 function brother(){
    if(!s.dusk.rescued||!s.room)return;
    let p=hero();s.kids.length=1;
    for(const [x,y] of [[0,28],[-28,0],[28,0],[0,-28]]){
      const b={x:p.x+x,y:p.y+y};if(!clear(p,b))continue;
      s.kids.push(actor(1,b.x,b.y,face(b,p)));break
    }
    if(s.kids.length===1)s.kids.push(actor(1,p.x,p.y,p.dir));
    resetTrail()
 }
 function rescue(){
    const p=hero(),d=s.dusk;
    positions([{x:235,y:145}],54,.25,()=>{
      p.dir='up';audio.effect('latch');let n=0;
      tween(2.55,u=>{
        s.fx={kind:'unroll',u};
        if(u>.15+n*.22&&n<4){audio.effect('move');n++}
      },()=>{
        d.rescued=true;s.fx=null;
        const k=actor(1,235,93,'down');s.kids.push(k);audio.score('hush');
        tween(1.12,u=>{step(k,{x:235,y:93+32*easeFrom(u,.15,.85)},false)},()=>{
           resetTrail();tell('reunion',()=>waitFor(.8,()=>tell('teru',()=>{
              audio.score('dusk');p.dir='up';if(d.revealed)tell('recognize');else play()
           })))
        })
      })
    },124)
 }
 function giveCap(next=play){
   const a=hero(),k=s.kids[1];
   if(k){a.dir=face(a,k);k.dir=face(k,a)}
   audio.rustle();tell('cap',()=>{s.dusk.returned=true;waitFor(.32,next)})
 }
 function reveal(){
    const d=s.dusk;
    
    if(d.revealed)return seeFamily();
    d.revealed=true;audio.effect('turnpage');msgList(d.rescued?[...Story.reveal,...Story.recognize]:Story.reveal,seeFamily)
 }
 // 映写幕から走り出す明莉の陰画。投影を済ませたところから、暗室の赤灯までが一続きの追跡。
 function closeEncounter(done){
    s.dusk.glassSeen=true;
    let i=0;
    const cues=[[.342,'palm'],[.494,'snap'],[.75,'near']];
    tween(3.6,u=>{
      s.fx={kind:'visage',u};
      if(i<cues.length&&u>=cues[i][0])audio.effect(cues[i++][1])
    },()=>{s.fx=null;tell('palm',done)})
 }
 function arrivalScare(kind,length,cues,done=play){
    let i=0;
    tween(length,u=>{
      s.fx={kind,u};
      if(kind==='atPane')s.cam.y=s.paneY+(268-s.paneY)*smooth(clamp(u/.33,0,1));
      while(i<cues.length&&u>=cues[i][0]){
        const [,which,k]=cues[i++];audio.effect(which,k)
      }
    },()=>{s.fx=null;done()})
 }
 function callWard(){
   let p=hero(),pt={x:p.x,y:p.y};
   audio.score('hush');audio.effect('dry');
   p.dir='up';s.hint='';
   arrivalScare('string',3.5,[[.08,'keyring',.6],[.38,'rattle'],[.63,'near',-1],[.78,'flinch'],[.88,'recoil']],()=>{
      s.fade=1;mode('caught');
      menu('寝室',[
        ['引き出しの前から',()=>{
           close();place('sick',pt.x,pt.y,'up');s.dusk.seen['sick/drawer']=2;
           audio.score(s.dusk.callDone?'dread':'normal');transition(0,.55,play)
        }],['タイトル画面へ',home]
      ],null)
   })
 }
 function redLight(retry=false){
    s.hint='';s.rush=null;audio.score('hush');
    const run=()=>{
      hero().dir='up';
      if(retry)audio.effect('dry');
      arrivalScare('filmOut',retry?.88:2.2,[[.08,'slip'],[.16,'emerge'],[.58,'snap']],()=>{
         s.rush={type:'film',time:0,beat:0,dir:'down',x:159,y:102,trail:[],retry};
         audio.score('sprint');play()
      })
    };
    if(retry){
       place('projection',109,158,'up');
       transition(0,.34,run)
    }else positions([{x:109,y:158}],68,.35,run,148)
 }
 function filmDoors(o){
    const a=s.rush;
    if(!o.to)return;
    if(s.room==='arc'&&o.to!=='dark'){
       if(a.denied!==o.id){audio.effect('rattle');message('開かない！',.85);a.denied=o.id}
       return
    }
    const dest=o.to;s.changing=true;audio.door();
    transition(1,.145,()=>{
      if(dest==='arc'){
        place('arc',64,131,'down');a.time=0;a.x=64;a.y=104;a.dir='down';a.trail=[];a.beat=0;
        transition(0,.16,()=>{s.changing=false;play()})
      }else{
        place('dark',68,174,'left');s.dusk.burnt=true;s.rush=null;
        s.changing=false;audio.score('hush');
        transition(0,.19,()=>{
          hero().dir='left';audio.effect('flood');
          arrivalScare('burn',2.17,[[.09,'snap'],[.84,'slip']],()=>{
             audio.door(false);
             waitFor(.64,()=>tell('afterPrint'))
          })
        })
      }
    })
 }
 function filmTick(dt){
    const a=s.rush,p=hero(),isRoom=s.room==='projection';
    a.time+=dt;
    // 追跡は最後に通った角を記憶。幻灯機を通り抜けて主人公を挟み込まない。
    let tail=a.trail[a.trail.length-1];
    if(!tail||len(tail,p)>3)a.trail.push({x:p.x,y:p.y});
    if(a.time<(isRoom?.88:1.37)+(a.retry?(isRoom?.52:.18):0))return false;
    const b=a.trail;
    while(b.length>1&&clear(a,b[1]))b.shift();
    let point=b[0]||p;
    if(!clear(a,point)){
       const pts=route(a,p);point=pts[0]||p
    }
    let gap=len(a,p),speed=(isRoom?(gap>110?84:gap>55?63:44):(gap>110?127:gap>55?117:108))*(a.retry?(isRoom?.86:.96):1);
    let q=Math.min(1,speed*dt/Math.max(.01,len(a,point)));
    a.dir=face(a,point);a.x+=(point.x-a.x)*q;a.y+=(point.y-a.y)*q;
    if(q>=1&&b.length)b.shift();
    if(a.time>1.2+a.beat*.37){a.beat++;audio.effect(a.beat%4?'slip':'dry')}
    if(len(a,p)<=18&&clear(a,p)){caughtShade();return true}
    return false
 }
 // ４階。廊下の手前の鏡には二人、先の鏡には一人余分に映る。
 function openRow(again){
    const p=hero();
    s.hint='';s.rush=null;p.dir='left';
    audio.score('hush');
    const begin=()=>{
      hero().dir='right';
      arrivalScare('otherSide',again?.94:2.86,[[.11,'near',-1],[.46,'palm'],[.67,'snap'],[.89,'emerge']],()=>{
        s.rush={type:'row',time:0,x:118,y:154,beat:0,dir:'right',retry:again};
        audio.score('sprint');play()
      })
    };
    if(again){
       place('row',245,148,'right');s.kids[1].x=211;s.kids[1].y=148;resetTrail();
       transition(0,.34,begin)
    }else{
       const b=s.kids[1];b.dir='left';
       audio.effect('dry');waitFor(.62,()=>tell('twoOfUs',begin))
    }
 }
 function rowTick(dt){
    const a=s.rush,p=hero(),b=s.kids[1];
    a.time+=dt;
    if(a.time>(a.retry?1.8:1)){
       const gap=p.x-a.x;
       const speed=gap>157?160:gap>123?140:gap>95?127:108;
       a.x+=speed*dt*(a.retry?.93:1);
       a.y+=(b.y-a.y)*(1-Math.exp(-dt*6));
       if(a.x>125+148*a.beat){audio.effect(a.beat%2?'rattle':'snap');a.beat++}
       if(p.x-a.x<34){
          caughtShade();return true
       }
    }
    return false
 }
 function rowDoors(o){
    if(o.to==='glass'){
       s.rush=null;s.dusk.rowClear=true;s.hint='';
       audio.score('hush');audio.effect('rattle');return travel(o)
    }
 }
 function caughtShade(){
    const a=s.rush,row=a.type==='row',p=hero();
    s.rush=null;s.hint='';audio.score('hush');audio.effect('recoil');
    tween(1.28,u=>{
       s.fx={kind:'grab',row,x:a.x,y:a.y,dir:row?'right':face(a,p),u};
       s.fade=easeFrom(u,.39,.81)
    },()=>{
       s.fx=null;mode('caught');
       menu(row?'鏡の廊下':'幻灯室',[
          [row?'弟ともう一度走る':'赤いランプの部屋へ逃げる',()=>{close();row?openRow(true):redLight(true)}],
          ['タイトル画面へ',home]
       ],null)
    })
 }
 function atGlass(){
    const d=s.dusk;
    if(!d.rescued)return tell('mirrorAlone');
    const chooseGlass=()=>ask('鏡の前で',[
      ['手を重ねる',()=>decide('hand')],['持ち物を使う',()=>offer('')],['離れる',play]
    ]);
    if(d.glassSeen)return chooseGlass();
    audio.score('hush');audio.effect('glassHit',.51);
    tell('mirrorHere',()=>waitFor(.42,()=>closeEncounter(chooseGlass)))
 }
 function decide(item){
    const d=s.dusk;
    if(!d.rescued)return tell('mirrorAlone');
    if(!d.glassSeen)return atGlass();
    if(item==='photo'&&!d.revealed)
       return narrate('色が抜けて　顔が見えない\nもっと強い光に　透かしてみよう');
    const options={
      hand:['ガラスに手を当てる？','手を重ねる','bad'],
      hammer:['姿見を割る？','金槌を振り下ろす','normal'],
      photo:['あの子に　写真を見せる？','写真を重ねる','true'],
      phone:['鏡の中の子を撮る？','撮る','special']
    };
    const [q,yes,end]=options[item];
    ask(q,[[yes,()=>beginEnding(end)],['やめる',play]])
 }
 function beginEnding(end){
   s.ending=end;s.labelUntil=0;s.hint='';s.finish=true;
   const d=s.dusk;
   audio.score('hush');
   positions([{x:155,y:123},{x:191,y:143}],65,.54,()=>{
      for(const k of s.kids)k.dir='up';
      if(end==='normal'){
         return tell('smash',()=>{
           s.kids[1].dir='right';audio.effect('breakGlass');
           tween(1.4,u=>{s.fx={kind:'crack',u};if(u>.69)d.broken=true},()=>{
              s.fx=null;audio.effect('gust');waitFor(.75,leaveHouse)
           })
         })
      }
      if(end==='bad'){
         audio.effect('glassHit',.87);
         return tween(2.06,u=>{
            s.fx={kind:'swap',u};s.fade=easeFrom(u,.64,.94)
         },()=>{s.fx=null;audio.effect('breath');waitFor(1.25,leaveHouse)})
      }
      if(end==='special'){
         audio.effect('shutter');
         return tween(1.12,u=>{s.fx={kind:'flash',u}},()=>{
           s.fx=null;d.dismissed=true;waitFor(.92,leaveHouse)
         })
      }
      msgList([...Story.prayer,...Story.photoReturn],()=>{
        audio.effect('turnpage');
        tween(1.64,u=>{s.fx={kind:'child',u}},()=>{
          d.dismissed=true;s.fx=null;audio.effect('chime',0);
          tween(5.2,u=>{s.fx={kind:'returnPrint',u}},()=>{
             s.fx={kind:'returnPrint',u:1,note:0};
             audio.write();
             tween(3.2,u=>{s.fx.note=Math.min(1,u*1.25)},()=>{
               tell('mother',()=>{d.broken=true;audio.effect('gust');waitFor(.55,leaveHouse)})
             })
          })
        })
      })
   },129)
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
      const bad=s.ending==='bad',good=s.ending==='true';
      audio.score(good?'home':bad?'hush':'wrong');
      const steps=[[.22,'open'],[1.36,'close']];
      for(let t=.84;t<5.5;t+=.33){steps.push([t,'step',.45],[t+.12,'step',.23])}
      cut('path',7,steps.sort((a,b)=>a[0]-b[0]),()=>{
        if(bad){
          audio.effect('glassHit',.55);
          return tell('badEnd',()=>transition(1,.6,()=>{
            audio.score('wrong');
            const hits=[.62,1.10,3.28,3.67,4.02,5.45,5.80,6.34].map((n,i)=>[n,'glassHit',i<2?.62:1]);
            cut('window',8,hits,()=>waitFor(1.18,credits))
          }))
        }
        if(s.ending==='normal')return tell('normalEnd',()=>waitFor(1.34,credits));
        if(good){
          return tell('trueEnd',()=>transition(1,.81,()=>{
             cut('home',8,[[3.6,'step',.4],[4.1,'step',.48],[4.5,'step',.38],[5,'step',.43],[5.6,'step',.36]],()=>{
                tell('friend',()=>waitFor(1.45,()=>tell('lastIce',credits)))
             })
          }))
        }
        transition(1,.68,()=>{
          audio.score('home');cut('home',8,[],()=>{
             audio.score('hush');s.still=s.t;
             let q=0;tween(3.5,u=>{
               if(u>.38+q*.37&&q<2){q++;audio.effect('shutter')}
             },()=>tell('phoneEnd',credits))
          })
        })
      })
    })
 }
 function credits(){
   transition(1,1.38,()=>{
     s.cine={cut:'quiet',ending:s.ending,u:1};s.still=0;
     audio.score(['true','normal'].includes(s.ending)?'last':'wrong');
     viewed.add(s.ending);try{store.setItem('mado.end22.'+s.ending,'1')}catch{}
     transition(0,1.24,()=>{s.creditAt=s.t;mode('credits')})
   })
 }
 function finishCard(){mode('end')}

 function duskCheck(o){
   if(s.searching)return seekCheck(o);
   if(s.rush){
      if(s.rush.type==='film')filmDoors(o);
      else if(s.rush.type==='hare'){
        if(o.to==='atrium'){
          s.rush=null;s.dusk.escapedHare=true;audio.score('hush');audio.effect('latch');travel(o)
        }
      }else rowDoors(o);
      return true
   }
   if(map().floor>=3)return lateCheck(o);
   const id=o.id,d=s.dusk;
   if(id==='wetPane')narrate(d.atPane?'……こっち側が　濡れてる':'風もないのに　シーツが揺れてる');
   else if(id==='mirror')mirrorEvent(o);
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
   else if(id==='menuCard')lines(d.gone?'食後':'献立');
   else if(id==='floorKey'&&House.active(o,s)){d.key=true;audio.effect('metal');lines('鍵')}
   else if(id==='veil'){
     if(d.safe)narrate('布の向こうは　もう静かだ');
     else changeVeil(!d.covered,play)
   }
   else if(id==='three'){
      if(d.safe)upstairs(o);else inspectText('three',Yoi.物.three)
   }
   else if(s.room==='parlor'&&id==='stories')tell('supperHint');
   else if(s.room==='parlor'&&id==='portrait')albumPhoto();
   else if(s.room==='parlor'&&id==='parlorSofa')tell('cushion');
   else if(s.room==='east'&&id==='portrait'&&d.callDone){
      if(!d.noticed){d.noticed=true;audio.effect('keyring',.52);tell('vacant')}
      else narrate('椅子の上に　鍵の束が残っている')
   }
   else if(id==='pantry'&&s.room==='atrium')stairDoor(o);
   else if(id==='east'&&d.safe){audio.effect('keyring',.42);narrate('ドアの向こうで　鍵が鳴った')}
   else if(o.to)return false;
   else if(o.seat!=null)dinner(o.seat);
   else if(id==='parlorGram'){
     if(!d.recordPlayed){d.recordPlayed=true;audio.effect('turnpage');tell('record')}else inspectText(id,Yoi.物[id])
   }else if(id==='drawer'){
     audio.door(!(d.seen['sick/drawer']%2));
     let n=d.seen['sick/drawer']||0;d.seen['sick/drawer']=n+1;
     if(n%2)narrate('引き出しを閉めた');
     else tell('string',()=>ask('赤い紐',[['触らない',play],['引く',callWard]]))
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
      if(o.id==='wetPane'||o.id==='filmRack'){x=o.x;y=o.y+13}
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
     else if(s.rush?.type==='film'&&s.room==='projection'&&dy>0&&y>=m.h-10&&x>97&&x<220){
       // 貼り付いた壁際からは開口部へ沿って進める。
       x+=Math.sign(159-x)*k
     }
     if(x!==p.x||y!==p.y)step(p,{x,y});else p.dir=face(p,{x:x+dx,y:y+dy})
   }else if(s.route.length)progress(p,s.route,amount);
   followCam(dt);
   if(s.dusk.rescued&&s.kids.length>1){s.kids[1].go=false;if(p.go)follow(p.distance-before)}
   // 一度だけ、歩いていないはずの三人目がこちら側の窓を移る。
   if(s.room==='four'&&s.dusk.rescued&&!s.dusk.triple&&p.x>=283&&p.y<240){
      s.dusk.triple=true;s.thirdStart=s.t;audio.effect('childstep',.68,.7)
   }
   if(s.thirdStart&&s.room==='four'&&s.t>s.thirdStart+1.39){
      audio.effect('palm',.5);s.thirdStart=0
   }
   if(s.room==='spine'&&!s.dusk.atPane){
      if(p.go&&!s.echoAt&&p.distance-s.echoLast>=28){
        s.echoLast=p.distance;s.echoAt=s.t+.22;
      }
      if(s.echoAt&&s.t>=s.echoAt){audio.effect('childstep',.67,-.65);s.echoAt=0}
      if(p.x>=168){
         const old=target,point=s.route[s.route.length-1];
         p.dir='up';s.hint='';
         s.paneY=s.cam.y;arrivalScare('atPane',3,[[.085,'palm'],[.236,'palm'],[.367,'palm'],[.419,'palm'],[.505,'pane'],[.683,'snap'],[.91,'slip',.26]],()=>{
           s.dusk.atPane=true;play();
           if(old)indoorClick(old.x,old.y-5);
           else if(point)indoorClick(point.x,point.y)
         });return
      }
   }
   if(s.exposure&&exposureTick(dt,p.distance>before))return;
   if(s.rush&&(s.rush.type==='film'?filmTick(dt):s.rush.type==='hare'?hareTick(dt):rowTick(dt)))return;
   if(!s.rush&&s.room==='row'&&s.dusk.rescued&&!s.dusk.rowClear&&p.x>=245)return openRow(false);
   if(!s.rush&&s.room==='supper'&&s.dusk.gone&&!s.dusk.underTable&&p.y<226){
      s.dusk.underTable=true;
      audio.score('hush');return arrivalScare('crawl',1.9,[[.14,'drag'],[.62,'flinch'],[.86,'slip']])
   }
   if(s.room==='east'){
     if(!s.dusk.met&&p.x>=376&&!s.dusk.callDone)return glimpse();
     if(s.dusk.callDone&&!s.dusk.safe&&p.x<=439)return traceToBedroom()
   }
   if(s.room==='upper'&&s.dusk.safe&&!s.dusk.heard&&p.x>250){
      const goal=target;
      s.dusk.heard=true;audio.effect('lockClick');p.dir='down';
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
   if(s.cue?.id==='mirror'&&s.dusk.open&&dy<0&&p.y<=119&&Math.abs(p.x-104)<17)return examine(s.cue);
   if(s.cue?.to){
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
   if(s.mode==='recall'){recollect();return}
   if(s.chimeAt&&s.t>=s.chimeAt){
      s.chimeAt=0;
      if(s.room==='sick'&&!s.changing)audio.effect('keyring',.58)
   }
   if(s.board){if(s.board.type==='music')MusicBox.tick(s,audio);return}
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
