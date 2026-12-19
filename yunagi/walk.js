'use strict';
// 進行と移動。背景描画、音、操作ボタンからは独立させる。
function fullWidth(text){
 return String(text).replace(/[｡-ﾟ]+/g,m=>m.normalize('NFKC')).replace(/[ \t]/g,'　').replace(/[!-~]/g,c=>String.fromCharCode(c.charCodeAt(0)+0xfee0))
}
function prologue(store,audio,images={}){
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
 const pace=running=>running?141:s.fast?78:60;
 const blocked=(x,y)=>s.room?shut(x)||House.blocked(map(),x,y)||(s.room==='foyer'&&s.found&&!s.dusk.called&&Math.hypot(x-House.meet.x,y-House.meet.y)<14):Field.blocked(x,y);
 const len=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const face=(a,b)=>Math.abs(a.x-b.x)>Math.abs(a.y-b.y)?(b.x>a.x?'right':'left'):(b.y>a.y?'down':'up');
 const actor=(id,x,y,dir='up')=>({id,x,y,dir,go:false,distance:0,alpha:1});
 const clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),smooth=u=>u*u*(3-2*u);
 const s={title:true,kids:[],cam:{x:320,y:240},door:0,birds:[null,null],t:0,fade:0,logo:0,mode:'title',menu:null,line:null,route:[],flag:0,hint:'',hintEnd:0};
 const dashKey='mado.dash';
 s.autoRun=false;
 try{s.autoRun=store.getItem(dashKey)==='on'}catch{}
 let callback=null,anim=null,trail=[],target=null,after=0;
 const hero=()=>s.kids[0],key=n=>'mado.prologue4.'+n;
 const read=n=>{try{let data=JSON.parse(store.getItem(key(n)));return data&&data.kids?.length>=1&&(!data.room||House.rooms[data.room])&&data.trail?.length?data:null}catch{return null}};
 const saved=()=>[1,2,3].some(n=>read(n));
 function message(text,duration=2){s.hint=fullWidth(text);s.hintEnd=s.t+duration}
 function save(n){
  if(![1,2,3].includes(n)||!(s.room?map().items.some(o=>o.kind==='notebook'&&House.distance(hero(),o)<=23):nearby()?.kind==='post'))return;
  try{
    const {kids,birds,joined,talks,clues}=s;
    store.setItem(key(n),JSON.stringify({layout:14,dusk:s.dusk,room:s.room,found:s.found,examined:s.examined,searched:s.searched,kids,trail,birds:birds.map(a=>a===null?null:-5),joined,talks,clues,date:Date.now()}));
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
 function home(){
   const returning=s.title&&!!s.menu;
   titleTime=returning?4:0;
   resetInside();s.title=true;s.fade=0;s.logo=0;s.hint='';s.door=0;s.kids=[];s.menu=null;
   mode('title');titleStep(0);audio.room(true);
   menu('',[['はじめから',()=>begin()],['つづきから',()=>slots(false,home),!saved()],['設定',()=>settings(home)]],null,true)
 }
 function menu(name,rows,back,title=false,layout=''){
    rows=rows.map(([label,fn,off])=>[fullWidth(label),fn,off]);
    inactive();s.menu={name,rows,back,title,layout,index:rows.findIndex(r=>!r[2])}
 }
 function close(){s.menu=null;inactive()}
 function settings(back){
   menu('設定',[['音　　'+(audio.enabled?'あり':'なし'),()=>{audio.toggle();settings(back)}],['歩く速さ　　'+(s.fast?'はやい':'ふつう'),()=>{s.fast=!s.fast;settings(back);s.menu.index=1}],
     ['常時ダッシュ　　'+(s.autoRun?'ＯＮ':'ＯＦＦ'),()=>{
       s.autoRun=!s.autoRun;
       try{store.setItem(dashKey,s.autoRun?'on':'off')}catch{}
       settings(back);s.menu.index=2
     }],['戻る',back]],back)
 }
 function slots(write,back){
   const rows=[];
   for(let n=1;n<=3;n++){
     const d=read(n),title='記録　'+n,date=d&&new Date(d.date);
     const stamp=d?('0'+date.getHours()).slice(-2)+'時'+('0'+date.getMinutes()).slice(-2)+'分　'+(d.room?House.rooms[d.room].name.split('　')[1]:(d.joined?'三人で':'姉弟で')):'空き';
     const run=()=>{close();if(write){save(n);play()}else begin(d)};
     rows.push([title+'　　'+stamp,()=>{
       if(write&&d)menu('上書きしますか？',[['戻る',()=>slots(true,back)],['上書きする',run]],()=>slots(true,back));else run()
     },!d&&!write])
   }
   rows.push(['戻る',back]);menu(write?(s.room?'自由帳に記録を残す':'ポストに記録を残す'):'つづきから',rows,back)
 }
 function pause(){
   if(s.menu){s.menu.back?.();return}
   if(s.mode==='film')return quitFilm();
   if(s.mode==='end'){home();return}
   if(s.mode!=='play')return;
   menu('ひとやすみ',[
     ['ゲームに戻る',close],['ロード',()=>slots(false,pauseMenu),!saved()],['設定',()=>settings(pauseMenu)],
     ['タイトル画面へ',()=>menu('記録せずに戻りますか？',[['戻る',pauseMenu],['タイトル画面へ',home]],pauseMenu)]
   ],close,false,'rest')
 }
 function pauseMenu(){close();pause()}
 function choose(i=s.menu?.index){
    if(s.menu?.title&&s.menuAlpha<.45)return;
    let r=s.menu?.rows[i];if(!r||r[2])return;audio.tickle();r[1]()
 }
 function moveMenu(d){
   let m=s.menu;if(!m||m.title&&s.menuAlpha<.45)return;
   do m.index=(m.index+d+m.rows.length)%m.rows.length;while(m.rows[m.index][2]);audio.tickle()
 }
 function begin(data){
   close();resetInside();s.title=false;s.fade=1;s.logo=0;s.door=0;s.hint='';s.cue=null;
   audio.room(false);s.birds=[null,null];s.joined=false;s.talks=[0,0,0];s.clues={};s.kids=[actor(0,path(1082),1082),actor(1,path(1082),1116)];
   if(data){for(let k of ['kids','birds','joined','talks','clues'])s[k]=data[k];trail=data.trail;
      if(data.room){s.room=data.room;s.found=data.found;s.examined=data.examined||{};s.searched=data.searched||{};
        // 旧版は同じ階にある自由帳の前から再開する。屋外の座標は変更しない。
        Object.assign(s.dusk,data.dusk||{});
        if(![12,14].includes(data.layout)||blocked(hero().x,hero().y)){
          const m=map(),book=m.items.find(o=>o.kind==='notebook'),gate=m.items.find(o=>o.exit);
          if(book||blocked(hero().x,hero().y)){
            s.kids=[actor(0,book?book.x:gate.x,book?book.y+15:m.h-47,'up')];resetTrail()
          }
        }
        s.roomLabel=map().name;s.labelUntil=s.t+2.6;audio.inside();if(s.dusk.called)audio.below(true)}
   }
   else resetTrail();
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
        if(seen.has(id))continue;seen.add(id);
        if(y<Math.min(a.y,b.y)-90||y>Math.max(a.y,b.y)+90||blocked(x,y))continue;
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
   msgList(D.壁ごし,()=>{b.dir='down';msgList(D.後ろからの声,()=>{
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
   })})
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
   if(o.kind==='post')return slots(true,close);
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
    if(s.t<after)return;
    if(s.mode==='film')return project();
    if(s.mode==='threshold')return entrance();
    if(s.mode==='end')return home();
    if(s.mode==='talk'){callback();return}
    if(s.mode==='play'){inactive();check(nearby())}
 }
 function click(x,y){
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
   },()=>mode('threshold'))
 }
 // 館内のイベント。各部屋で調べた履歴と、紗名発見後の捜索状況は別に記録する。
 function resetInside(){
   Object.assign(s,{dusk:{called:false,sunset:false,open:false,seats:[1,2,0],notes:[],checked:[],misheard:0,missed:0},fx:null,ghost:null,projection:null,room:null,changing:false,entryShot:false,found:false,opened:false,examined:{},searched:{},playingUntil:0,
     roomLabel:'',labelUntil:0,finish:false,notice:0,voice:false,sanaLeaving:false,blackout:0,exitLock:false,backLock:false})
 }
 function map(){return House.rooms[s.room]}
 function place(room,x,y,dir){
   s.memory=null;s.ghost=null;s.room=room;s.kids=[actor(0,x,y,dir)];resetTrail();s.cam={x,y:y-13};
   s.roomLabel=map().name;s.labelUntil=s.t+1.9;s.hint='';s.playingUntil=0
 }
 function entrance(){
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
     },()=>{s.changing=false;arrived(from)})
   })
 }
 function travel(o){
   const from=s.room,dest=o.to;
   s.changing=true;
   if(o.stair)return takeStairs(o);
   audio.door();
   transition(1,.34,()=>{
     const m=House.rooms[dest],gate=m.items.find(a=>a.to===from)||(dest==='foyer'?m.items.find(a=>a.id==='mirror'):m.items.find(a=>a.id===(dest==='atrium'?'seal':s.dusk.way)));
     if(gate.exit)place(dest,gate.x,m.h-47,'up');
     else place(dest,gate.x,gate.y+31,'down');
     transition(0,.38,()=>{s.changing=false;arrived(from)})
   })
 }
 function houseNear(){
   if(s.room==='foyer'&&s.found&&!s.dusk.called&&len(hero(),House.meet)<=26)
     return House.meet;
   return House.near(map(),hero())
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
 // 夕暮れ以降の進行。dusk に置くのは部屋をまたぐ事実だけ。演出の時刻は保存しない。
 function lines(key,next=play){msgList(Yoi[key],next)}
 function narrate(text,next=play){msgList([['',text]],next)}
 function ask(name,rows,cancel=play){
    const go=fn=>()=>{close();fn()};
    menu(name,rows.map(([label,fn])=>[label,go(fn)]),go(cancel))
 }
 function arrived(from){
    const d=s.dusk;
    if(s.room==='hall'&&s.found&&!d.called&&(from==='study'||from==='music'))return downstairs();
    if(!d.called)return play();
    if(s.room==='foyer'&&!d.sunset){
       return tween(.68,u=>{if(u>.5)hero().dir='right'},()=>{
         lines('呼ぶ',()=>{
           audio.effect('dusk');
           tween(1.45,u=>{
             s.blackout=Math.sin(Math.PI*u)**2*.81;
             if(u>=.48){d.sunset=true;hero().dir='right'}
           },()=>{s.blackout=0;lines('西日')})
         })
       })
    }
    if(s.room==='echo')return enterEcho();
   const event={atrium:'広間',supper:'食堂',aviary:'鳥の間',gallery:'五つの窓',attic:'映写室'}[s.room];
    if(!event||d['been'+s.room])return play();
    d['been'+s.room]=true;
    if(s.room==='gallery')audio.effect('glass');
    if(s.room==='aviary')audio.birds();
    tween(.66,()=>{},()=>lines(event))
 }
 // こちらの合図とガラスの向こうの返事を、音と波紋の両方で伝える。
 function knocks(x,y,first,answer,next,extra={}){
   const gap=.35,split=.52+gap*first,total=split+gap*answer+.48;
   const f=s.fx={kind:'answer',x,y,...extra};
   let last=-1;
   tween(total,u=>{
     const a=u*total;f.u=u;f.other=a>=split;
     const phase=a-(f.other?split:.13);
     let n=Math.floor(phase/gap);
     if(extra.replyX)f.x=f.other?extra.replyX:x;
     f.tap=phase>=0&&n<(f.other?answer:first)?n+1:0;
     f.beat=phase/gap-n;
     if(f.tap&&last!==n+(f.other?8:0)){
        last=n+(f.other?8:0);audio.effect(f.other?'reply':'knock')
     }
   },()=>{s.fx=null;next()})
 }
 function pickBeats(fn){
   ask('ガラスをたたく',[['１回',()=>fn(1)],['２回',()=>fn(2)],['３回',()=>fn(3)],['やめる',play]])
 }
 function mirrorEvent(o){
   const d=s.dusk,p=hero();
   if(d.open)return travel({to:'passage'});
   function tryKnock(){
     pickBeats(n=>knocks(o.x,o.y-40,n,n===2?3:n,()=>{
       if(n!==2)return lines('返事違い',play);
       lines('返ってきた',()=>{
         audio.effect('slide');
         tween(1.14,u=>{s.fx={kind:'slide',u}},()=>{
           s.fx=null;d.open=true;lines('隠し戸')
         })
       })
     }))
   }
   positions([{x:o.x,y:o.y+18}],61,.22,()=>{
     p.dir='up';
     if(d.mirror)return tryKnock();
     d.mirror=true;
     lines('鏡',()=>{
       let rap=false;
       tween(1.36,u=>{
         s.fx={kind:'mirror',u};
         if(!rap&&u>.53){rap=true;audio.effect('snap')}
       },()=>{s.fx=null;tryKnock()})
     })
   },o.y)
 }
 function visitOld(o){
   const d=s.dusk;
   if(o.id==='entrance'&&!d.door&&!d.open){
     d.door=true;audio.door(false);
     return lines('戸口',()=>{
       hero().dir='up';
       knocks(104,74,0,3,()=>lines('戸口の音'))
     })
   }
   if(o.key==='mirror')return mirrorEvent(o);
   if(o.id==='entrance'&&d.open)return narrate('玄関は　まだ開かない');
   const high=['hall','guest','study','music'].includes(s.room);
   const key='夜/'+s.room+'/'+o.id,n=s.examined[key]||0;s.examined[key]=n+1;
   let list=Yoi.物[o.id]||Yoi.物[high&&o.key==='window'?'rear':o.key];
   if(!list)return readItem(o);
   const id=s.room+'/'+o.id;
   if(['tv','curtain','chest'].includes(o.key))s.examined[id]=(s.examined[id]||0)+1;
   if(o.key==='tv'||o.key==='radio')audio.effect('glass');else audio.rustle();
   narrate(list[['curtain','chest'].includes(o.key)?(s.examined[id]-1)%2:Math.min(n,list.length-1)])
 }
 function hallSeal(){
   const d=s.dusk;
   if(d.through)return travel({to:'gallery'});
   if(!d.blue&&!d.green)return lines('封じ戸');
   d.left=d.green;d.right=d.blue;
   if(!d.green)return narrate('右に　青の取っ手がはまっている\n左のくぼみに　白いパンくずが残っている');
   if(!d.blue)return narrate('左に　緑の取っ手がはまっている\n右のくぼみに　青い羽が残っている');
   audio.effect('slide');
   tween(1.8,u=>{if(u>.79)d.through=true},()=>lines('開門',()=>travel({to:'gallery'})))
 }
 // 食堂。入れ替えは２脚を指定して完了。ヒントは常に再読可。
 function dining(o){
   const d=s.dusk;
   if(o.id==='plan'){
     d.plan=true;s.projection='plan';
     return msgList(d.turned?[['','窓の中だけ　ひとり増えてる']]:Yoi.のぞく,()=>{s.projection=null;play()})
   }
   if(o.id==='dish'){
      if(d.green)return lines('空いた席');
      if(!d.turned)return lines('食卓');
      d.green=true;audio.effect('metal');return lines('緑')
   }
   if(o.id==='candle')return lines('燭台');
   const i=o.seat,names=['ねこ','うさぎ','きつね'];
   if(d.turned)return narrate('ガラスの目が　私を見ている');
   if(d.pick==null){
     if(!d.plan&&!d.askSeat){
       d.askSeat=true;
       return narrate('ぬいぐるみの首もとに\n「配膳窓のとおりに」と札がある')
     }
     d.pick=i;audio.rustle();
     return narrate(names[d.seats[i]]+'を　抱き上げた\n入れ替える椅子を　もう一つ調べよう')
   }
   const k=d.pick;d.pick=null;
   if(k===i)return narrate('もとの椅子に戻した');
   const a=d.seats;
   [a[i],a[k]]=[a[k],a[i]];audio.effect('move');
   if(!a.every((id,j)=>j===id)){
     d.missed++;
     if(d.missed>=3)return narrate('窓の中の燭台は　左端。こっちは　右端。\n燭台に近いほうから　きつね　うさぎ　ねこ');
     return narrate('ぬいぐるみを　入れ替えた\n左から　'+a.map(j=>names[j]).join('　'))
   }
   let cue=false;
   tween(1.28,u=>{
     if(u>.26&&!cue){cue=true;d.turned=true;audio.effect('china')}
     s.blackout=.82*clamp((u-.04)*8,0,1)*clamp((.42-u)*9,0,1)
   },()=>{s.blackout=0;lines('ぴたり',()=>lines('給仕'))})
 }
 const tune=[2,0,2,1],tags=['丸','ひし形','星'];
 function organ(){
   const d=s.dusk;
   function start(){
     d.heard=true;d.notes=[];
     const a=s.fx={kind:'tune',bell:-1};
     let prev=-1;
     const score=[[2,0],[2,1],[0,0],[0,1],[2,0],[1,0],[1,1]];
     tween(7.4,u=>{
       const at=(u*7.4-.38)/.935,idx=Math.floor(at);
       a.u=u;a.bell=-1;
       if(idx<0||idx>=score.length)return;
       const [bell,shade]=score[idx];
       if(prev!==idx){prev=idx;audio.effect('note',bell,shade)}
       a.shade=!!shade;
       if(at-idx<.81)a.bell=bell
     },()=>{
       s.fx=null;
       narrate('星　影　丸　影　星　ひし形　影\n鳥籠のベルで　光った鳥の音だけ返そう')
     })
   }
   if(!d.heard)return lines('オルガン',start);
   ask('ハンドルを回す？',[['もう一度聞く',start],['やめる',play]])
 }
 function birdsRoom(o){
   const d=s.dusk;
   if(o.id==='score'){
     if(d.misheard>=2)return narrate('書き込みの下に　小さく番号が振ってある\n星　丸　星　ひし形');
     return lines('五線紙')
   }
   if(d.sung){
     if(o.bell===1&&!d.blue){d.blue=true;audio.effect('metal');return lines('青')}
     return narrate(d.blue?'鳥籠は　空になった':'真ん中の鳥籠で　何かが光っている')
   }
   if(o.id==='organ')return organ();
   const j=o.bell;
   if(!d.heard)return lines('鳥籠');
   audio.effect('note',j);d.notes.push(j);
   if(j!==tune[d.notes.length-1]){
     d.misheard++;d.notes=[];
     return tween(.38,()=>{},()=>{audio.effect('glass');narrate('今の音を　影がまねた\n楽譜を見て　最初の音からやり直そう')})
   }
   if(d.notes.length<tune.length){
     message(d.notes.map(k=>tags[k]).join('　・　'),3.6);
     return play()
   }
   s.hint='';d.sung=true;
   tween(.65,()=>{},()=>{audio.birds();lines('羽音')})
 }
 function gallery(o){
   const d=s.dusk,i=o.pane;
   if(o.id===d.way)return travel({to:'echo'});
   if(d.way)return narrate('窓の中には　だれもいない');
   if(d.checked.includes(i))return narrate('私が何をしても　もう背中しか見えない');
   pickBeats(n=>{
      const real=i===3&&n===2;
      knocks(o.x,59,n,real?3:n,()=>{
        if(real){
           return lines('違う',()=>{
             audio.effect('slide');d.way=o.id;
             tween(.8,()=>{},()=>lines('開いた窓',()=>travel({to:'echo'})))
           })
        }
        if(i===3||n!==2)return narrate('同じ数だけ　音が返ってきた\n私が　てるに送る合図は……');
        d.checked.push(i);
        if(d.checked.length===1){
          return lines('同じ',()=>{
             let on=false;
             tween(1.55,u=>{
               s.fx={kind:'burst',u};if(u>.33&&!on){on=true;audio.effect('snap')}
             },()=>{s.fx=null;play()})
          })
        }
        if(d.checked.length>=3)return narrate('今　右から２番目の窓で\n緑色のものが　動いた気がする');
        lines('同じ')
      },{j:i,real})
   })
 }
 // 投影したいひとコマを光の前に送る。時間制限は設けない。
 function viewStrip(){
   s.frame=s.dusk.frame||0;s.projection='film';mode('film')
 }
 function turnFilm(dir){
   if(s.mode!=='film')return;
   s.dusk.frame=s.frame=((s.frame||0)+dir+10)%10;audio.effect('move')
 }
 function quitFilm(){
    s.projection=null;play()
 }
 function project(){
   const d=s.dusk,n=s.frame||0;
   if(n!==7){
     const text=n===6?'てるが　ガラスに手をついている\nこの次のコマは……':n===9||n===8?'もう　誰もいない\n少しだけ　巻き戻してみよう':'ここじゃない　てるが\n鏡の中にだけ映ってるところ……';
     return narrate(text,viewStrip)
   }
   msgList(Yoi['８コマ目'],()=>{
     s.projection=null;d.lit=true;
     audio.effect('film');tween(1.2,()=>{},()=>lines('始動',()=>lines('透かし')))
   })
 }
 function clickFilm(x,y){
   if(y<737||y>897)return;
   if(x<352)turnFilm(-1);else if(x>900)turnFilm(1);else if(s.t>=after)project()
 }
 function screenOn(){
   const d=s.dusk;
   audio.effect('film');d.spinning=true;
   s.frame=0;
   tween(1.08,()=>{},()=>lines('試写',viewStrip))
 }
 function movieRoom(o){
   const d=s.dusk;
   switch(o.id){
     case 'can':
       if(d.can)return narrate('缶のふたの裏に　丸い鏡が張ってある');
       d.can=true;audio.effect('metal');return lines('空缶');
     case 'rack':
       if(!d.rack){d.rack=true;return lines('棚')}
       return narrate(Yoi.物.rack[0]);
     case 'ticket':return lines('観客');
     case 'lever':
       if(d.spinning)return narrate('スイッチは　もう戻らない');
       d.power=!d.power;audio.switchOn(d.power);
       if(d.reel&&d.power)return screenOn();
       return narrate(d.power?'電気が通った　映写機の軸だけが回ってる':'スイッチを切った');
     case 'lens':
       if(d.spinning&&!d.lit)return viewStrip();
       if(!d.can)return narrate('巻き取るほうのリールがない\n足元に　丸い缶が転がっている');
       if(!d.reel){
          d.reel=true;audio.effect('metal');
          return narrate('空のリールを　軸に取りつけた',d.power?screenOn:()=>narrate('右の壁まで　太い電線がのびている'))
       }
       if(!d.power)return narrate('右の壁まで　太い電線がのびている');
       return narrate('まっさらだったフィルムに\n私の姿が　ひとコマずつ増えてる');
     case 'screenWall':
       if(d.spinning&&!d.lit)return viewStrip();
       if(!d.lit)return narrate('ガラスのすぐ向こうに　人の気配がある\n映写機の光を当てたら　見えるかな');
       return narrate('映写機の左に　小さな光の印がある\nあの上に立ってみよう')
   }
 }
 function exposure(){
    const d=s.dusk,p=hero();
    d.copy=true;
    positions([{x:158,y:146}],49,.35,()=>{
       p.dir='up';audio.effect('film');
       tween(1.35,()=>{},()=>lines('二人',()=>{
          knocks(157,57,2,3,()=>{
             audio.effect('snap');
             positions([{x:102,y:161}],47,1.35,()=>{
                p.dir='up';
                lines('焼きつき',()=>{
                   // プレイヤーが光から抜けたあと、影の側から、同じ合図が始まる。
                   knocks(157,57,2,3,()=>{
                     let cue=false;
                     tween(3.15,u=>{
                       s.fx={kind:'copy',u};
                       if(u>.76&&!cue){audio.effect('cut');cue=true}
                     },()=>{
                       s.fx=null;d.black=true;
                       lines('四度目',ring)
                     })
                   },{replyX:241})
                })
             },145)
          },{replyX:241})
       }))
    },142)
 }
 function ring(){
   audio.effect('phone');
   tween(1.5,u=>{s.notice=u>.17&&u<.69?u-.16:0},()=>{
     s.notice=0;
     lines('電話',()=>{
       audio.effect('phone');s.finish=true;
       tween(3.9,u=>{s.fx={kind:'phone',u}},()=>{
          s.fx=null;s.fade=1;s.endAt=s.t;mode('end')
       })
     })
   })
 }
 function duskCheck(o){
   if(o.to||o.kind==='notebook')return false;
   const d=s.dusk;
   if(!map().shadow){
     if(!d.sunset){
       if(o.id==='gram'||o.id==='piano'){narrate('音が出ない');return true}
       return false
     }
     visitOld(o);return true
   }
   if(s.room==='echo'){
      if(o.id==='lowGlass'||o.id==='lowGlass2')narrate('私の姿が　半歩ずつ遅れて映る');
      else echoAdvice(o)
   }
   else if(o.id==='seal')hallSeal();
   else if(o.id==='trace')lines('通路');
   else if(o.seat!=null||['plan','dish','candle'].includes(o.id))dining(o);
   else if(o.bell!=null||['organ','score'].includes(o.id))birdsRoom(o);
   else if(o.pane!=null)gallery(o);
   else if(s.room==='attic')movieRoom(o);
   else visitOld(o);
   return true
 }
 // ガラスに残った歩み。会話・設定中は時計を止め、常時ダッシュでも遅れは同じ秒数。
 function shut(x){
   if(s.room!=='echo')return false;
   const e=s.memory,d=s.dusk;
   return (!d.first&&!e?.lift&&Math.abs(x-249)<13)||(!d.second&&Math.abs(x-557)<13)
 }
 function enterEcho(){
   s.memory={t:0,frames:[],lift:false,last:0};s.ghost=null;
   if(s.dusk.second)return play();
   if(s.dusk.learned)return play();
   s.dusk.learned=true;
   msgList(Yoi.影踏み,play)
 }
 function runEcho(dt){
   const d=s.dusk,e=s.memory,p=hero();
   if(!e||d.second)return;
   e.t+=dt;
   e.frames.push({t:e.t,x:p.x,y:p.y,dir:p.dir,distance:p.distance,go:p.go});
   const ago=e.t-3.4;
   while(e.frames.length>1&&e.frames[1].t<=ago)e.frames.shift();
   if(ago<0)return;
   const q=e.frames[0];
   s.ghost={...q,id:0,alpha:.68,shade:true};
   const on=(a,x,y)=>Math.abs(a.x-x)<23&&Math.abs(a.y-y)<18;
   if(!d.first){
      const held=on(q,139,159);
      if(p.x>262){
        d.first=true;e.lift=false;audio.effect('metal')
      }else if(held!==e.lift){
        if(!held&&p.x>=235)return;
        e.lift=held;audio.effect(held?'move':'knock');
        if(held)message('格子が上がった',1.8)
      }
   }
   if(d.first&&on(q,360,167)&&on(p,469,132)){
      d.second=true;s.ghost=null;
      audio.effect('slide');s.hint='';
      return true
   }
 }
 function echoAdvice(o){
   const d=s.dusk;
   if(d.second)return narrate('さっきまで一緒にいた影が　もういない');
   if(o.id==='rule1'||o.id==='rule2')return lines(o.id==='rule1'?'黒い靴':'白い靴');
   if(o.key==='shadePad'&&o.x===139&&d.first)return narrate('格子は　開いている');
   if(o.key==='sunPad'&&!d.second)return narrate('白い足跡は　私の靴にぴったり合う');
   return lines('黒い靴')
 }

 function duskStep(p){
   const d=s.dusk;
   if(s.room==='passage'&&!d.crossed&&p.y<311){
      d.crossed=true;
      const behind=actor(0,p.x,448);
      behind.alpha=.55;s.ghost=behind;p.dir='down';
      let cut=false;
      tween(2.88,u=>{
         const y=448-u*312;step(behind,{x:p.x,y},false);
         behind.alpha=.58*Math.min(1,Math.sin(u*Math.PI)*2);
         s.fx={kind:'foot',u};
         if(y<p.y&&!cut){cut=true;audio.effect('cut');p.dir='up'}
         if(u===0)audio.effect('hurry')
      },()=>{s.ghost=null;s.fx=null;lines('通り過ぎる')});
      return true
   }
   if(s.room==='echo'){
     if(!d.first&&p.x>=232&&!s.memory.lift&&s.hintEnd<s.t)message('黒い足跡で　影を待とう',2.7);
     if(d.first&&!d.second&&p.x>=538&&s.hintEnd<s.t)message('黒に影を　白に私を',2.7)
   }
   if(s.room==='echo'&&d.first&&!d.second&&s.ghost&&Math.abs(s.ghost.x-360)<23&&Math.abs(s.ghost.y-167)<18&&Math.abs(p.x-360)<24&&s.hintEnd<s.t)message('白い足跡へ',1.7);
   if(s.room==='attic'&&d.lit&&!d.copy&&Math.abs(p.x-157)<12&&Math.abs(p.y-146)<12){
     exposure();return true
   }
   return false
 }

 function examine(o){
   if(!o)return;
   const p=hero();p.dir=o.exit?'down':o.wall?'up':face(p,o);
   if(s.room==='supper'&&o.exit)s.dusk.pick=null;
   if(s.room==='echo'&&o.to==='attic'&&!s.dusk.second)return lines('白い靴');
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
   const lines=(o.key==='window'&&['hall','guest','study','music'].includes(s.room)&&Kan.調べる.rear)||Kan.調べる[o.id]||Kan.調べる[o.key]||['ここには　いない'];
   const cycle=['floorlamp','chest','lamp','tv','radio'].includes(o.id)||o.key==='curtain';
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
    let o=House.hit(m,x,y,images);
    if(s.room==='foyer'&&s.found&&!s.dusk.called&&Math.abs(x-House.meet.x)<14&&y>=House.meet.y-32&&y<House.meet.y+5)o=House.meet;
    target=null;s.route=[];
    if(o?.flat){
      x=o.x;y=o.y;o=null;
      message(x===469?'白い足跡　私':'黒い足跡　影',1.9)
    }
    if(o){
      if(!o.stair&&House.distance(p,o)<=23)return examine(o);
      x=o.x;y=o.exit?m.h-12:o.wall?113:o.y+(o.key==='mirror'?17:14);target=o
    }
    if(s.room==='echo'){
      const gate=!s.dusk.first&&!s.memory?.lift?249:!s.dusk.second?557:0;
      if(gate&&x>gate-13){
        x=gate-17;target=null;
        message(gate===249?'黒い足跡で　影を待とう':'黒に影を　白に私を',2.6)
      }
    }
    s.route=route(p,{x:clamp(x,19,m.w-19),y:clamp(y,104,m.h-7)});
    if(!s.route.length)target=null
 }
 function indoorMove(dt,dx,dy,boost){
   const p=hero(),m=map(),amount=dt*(pace(boost));
   p.go=false;
   if(dx||dy){
     s.route=[];target=null;
     let {x,y}=p;const k=amount/Math.hypot(dx,dy);
     if(!blocked(x+dx*k,y))x+=dx*k;
     if(!blocked(x,y+dy*k))y+=dy*k;
     if(x!==p.x||y!==p.y)step(p,{x,y});else p.dir=face(p,{x:x+dx,y:y+dy})
   }else if(s.route.length)progress(p,s.route,amount);
   followCam(dt);
   if(s.room==='echo')runEcho(dt);
   if(!s.route.length&&target){
      let o=target;target=null;if(House.distance(p,o)<=23)return examine(o)
   }
   if(s.dusk.called&&duskStep(p))return;
   s.cue=houseNear();
   if(s.cue?.to){
     const a=s.cue;
     if(a.exit&&dy>0&&p.y>=m.h-9&&Math.abs(p.x-a.x)<a.w)return examine(a);
     if(!a.exit&&dy<0&&p.y<=a.y+10&&Math.abs(p.x-a.x)<a.w-3)return examine(a)
   }
 }
 function tick(dt,dx=0,dy=0,boost=false){
   if(s.menu&&!s.title)return;
   s.t+=dt;
   if(s.menu){if(s.menu.title)titleStep(dt);return}
   if(s.typing)print();
   if(anim){
     let q=anim;q.time+=dt;let k=Math.min(1,q.time/q.sec);q.draw(k);
     if(k>=1){anim=null;q.next()}
   }else if(s.mode==='count')hiding(dt);
   else if(s.mode==='play'){
     const n=Math.max(1,Math.ceil(dt*60));
     for(let i=0;i<n&&s.mode==='play'&&!s.menu;i++)moving(dt/n,dx,dy,!!boost!==s.autoRun)
   }
 }
 home();
 return {s,tick,choose,moveMenu,interact,pause,click,home,read,turnFilm,clickFilm}
}
