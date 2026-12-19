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
 const blocked=(x,y)=>s.room?House.blocked(map(),x,y)||(s.room==='foyer'&&s.found&&Math.hypot(x-House.meet.x,y-House.meet.y)<14):Field.blocked(x,y);
 const len=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const face=(a,b)=>Math.abs(a.x-b.x)>Math.abs(a.y-b.y)?(b.x>a.x?'right':'left'):(b.y>a.y?'down':'up');
 const actor=(id,x,y,dir='up')=>({id,x,y,dir,go:false,distance:0,alpha:1});
 const clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),smooth=u=>u*u*(3-2*u);
 const s={title:true,kids:[],cam:{x:320,y:240},door:0,birds:[null,null],t:0,fade:0,logo:0,mode:'title',menu:null,line:null,route:[],flag:0,hint:'',hintEnd:0};
 let callback=null,anim=null,trail=[],target=null,after=0;
 const hero=()=>s.kids[0],key=n=>'mado.prologue4.'+n;
 const read=n=>{try{let data=JSON.parse(store.getItem(key(n)));return data&&data.kids?.length>=1&&(!data.room||House.rooms[data.room])&&data.trail?.length?data:null}catch{return null}};
 const saved=()=>[1,2,3].some(n=>read(n));
 function message(text,duration=2){s.hint=fullWidth(text);s.hintEnd=s.t+duration}
 function save(n){
  if(![1,2,3].includes(n)||!(s.room?map().items.some(o=>o.kind==='notebook'&&House.distance(hero(),o)<=23):nearby()?.kind==='post'))return;
  try{
    const {kids,birds,joined,talks,clues}=s;
    store.setItem(key(n),JSON.stringify({layout:12,room:s.room,found:s.found,examined:s.examined,searched:s.searched,kids,trail,birds:birds.map(a=>a===null?null:-5),joined,talks,clues,date:Date.now()}));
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
   menu('設定',[['音　　'+(audio.enabled?'あり':'なし'),()=>{audio.toggle();settings(back)}],['歩く速さ　　'+(s.fast?'はやい':'ふつう'),()=>{s.fast=!s.fast;settings(back);s.menu.index=1}],['戻る',back]],back)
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
        if(data.layout!==12){
          const m=map(),book=m.items.find(o=>o.kind==='notebook'),gate=m.items.find(o=>o.exit);
          if(book||blocked(hero().x,hero().y)){
            s.kids=[actor(0,book?book.x:gate.x,book?book.y+15:m.h-47,'up')];resetTrail()
          }
        }
        s.roomLabel=map().name;s.labelUntil=s.t+2.6;audio.inside()}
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
   a.dir='down';b.dir='down';
   msgList(D.後ろからの声,()=>{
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
   })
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
   tween(13.8,u=>{
     const t=u*13.8,f=(l,r)=>clamp((t-l)/(r-l),0,1);
     const y=371-76*f(.43,2.6)-24*f(3.85,4.77);
     step(a,{x:301+19*f(.43,1.35),y});
     if(t>=2.9&&!open){audio.door();open=true}
     s.door=smooth(f(2.9,3.77))-smooth(f(5.1,5.98));
     a.alpha=1-smooth(f(4.32,4.76));
     if(t>=5.98&&!shut){shut=true;audio.door(false);audio.room(true)}
     s.cam.x=301+19*smooth(f(0,2.6));s.cam.y=303-15*smooth(f(.45,3))-53*smooth(f(6.36,9.1));
     s.logo=smooth(f(9.68,13.05))
   },entrance)
 }
 // 館内のイベント。各部屋で調べた履歴と、紗名発見後の捜索状況は別に記録する。
 function resetInside(){
   Object.assign(s,{room:null,changing:false,entryShot:false,found:false,opened:false,examined:{},searched:{},playingUntil:0,
     roomLabel:'',labelUntil:0,finish:false,notice:0,voice:false,sanaLeaving:false,blackout:0,exitLock:false,backLock:false})
 }
 function map(){return House.rooms[s.room]}
 function place(room,x,y,dir){
   s.room=room;s.kids=[actor(0,x,y,dir)];resetTrail();s.cam={x,y:y-13};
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
     },()=>{s.changing=false;play()})
   })
 }
 function travel(o){
   const from=s.room,dest=o.to;
   s.changing=true;
   if(o.stair)return takeStairs(o);
   audio.door();
   transition(1,.34,()=>{
     const m=House.rooms[dest],gate=m.items.find(a=>a.to===from);
     if(gate.exit)place(dest,gate.x,m.h-47,'up');
     else place(dest,gate.x,gate.y+31,'down');
     transition(0,.38,()=>{s.changing=false;play()})
   })
 }
 function houseNear(){
   if(s.room==='foyer'&&s.found&&len(hero(),House.meet)<=26)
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
   s.playingUntil=0;audio.below();
   // 二階の画面を保ったまま、足音 → ！ → 短い間 → いつもの会話窓。
   tween(1.75,u=>{
     const t=u*1.75;
     if(t>=.57)p.dir='down';
     s.notice=t>=.57&&t<1.45?t-.57+.001:0
   },()=>{
     s.notice=0;s.voice=true;
     msgList(Kan['１階'],()=>{
       s.voice=false;
       msgList(Kan.明莉の返事,()=>{
         s.finish=true;
         tween(1.45,u=>s.fade=.96*smooth(u),()=>{s.endAt=s.t;mode('end')})
       })
     })
   })
 }
 function examine(o){
   if(!o)return;
   const p=hero();p.dir=o.exit?'down':o.wall?'up':face(p,o);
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
   msgList([['',text]],()=>{
     if(s.found&&o.hide&&['study','music'].includes(s.room)){
       s.searched[s.room]=true;
       if(s.searched.study&&s.searched.music)return downstairs()
     }
     play()
   })
 }
 function indoorClick(x,y){
    const m=map(),p=hero();
    if(x<0||x>=m.w||y<0||y>m.h+24)return;
    let o=House.hit(m,x,y,images);
    if(s.room==='foyer'&&s.found&&Math.abs(x-House.meet.x)<14&&y>=House.meet.y-32&&y<House.meet.y+5)o=House.meet;
    target=null;s.route=[];
    if(o){
      if(!o.stair&&House.distance(p,o)<=23)return examine(o);
      x=o.x;y=o.exit?m.h-12:o.wall?113:o.y+(o.key==='mirror'?17:14);target=o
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
   if(!s.route.length&&target){
      let o=target;target=null;if(House.distance(p,o)<=23)return examine(o)
   }
   s.cue=houseNear();
   if(s.cue?.to){
     const a=s.cue;
     if(a.exit&&dy>0&&p.y>=m.h-9&&Math.abs(p.x-a.x)<a.w)return travel(a);
     if(!a.exit&&dy<0&&p.y<=a.y+10&&Math.abs(p.x-a.x)<a.w-3)return travel(a)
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
     for(let i=0;i<n&&s.mode==='play'&&!s.menu;i++)moving(dt/n,dx,dy,boost)
   }
 }
 home();
 return {s,tick,choose,moveMenu,interact,pause,click,home,read}
}
