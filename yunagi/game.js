"use strict";
const fx=Sound.effect;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const names=['あかり','そう','さな','なぎ'];
const held=new Set();
const storageKey='yunagi.june.2.';
const initial=()=>({room:0,x:320,y:242,dir:'up',phase:'first',order:[],found:[],flags:{}});
const chapters={first:'かくれんぼ',wait:'遅いなあ',second:'もう1回',mirror:'布の向こう',chase:'足音',office:'12年後',night:'もういいかい',last:'鏡の図書室'};
let state=initial(), scene={}, mode='loading', time=0, shade=0;
let loaded=false, menuItems=[], cancel=null, selected=0, saveUntil=0;
let next=null, timer=null, hunter=null, checkpoint=null;
let stride=0, walkFrame=0, idle=0, lastRoom=0, runNumber=0;
const has=id=>state.found.includes(id);
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
function opposite(dir) {return {up:'down',down:'up',left:'right',right:'left'}[dir];}
function facing(a,b) {
  const dx=b.x-a.x,dy=b.y-a.y;
  if(Math.abs(dx)>Math.abs(dy))return dx<0?'left':'right';
  return dy<0?'up':'down';
}
function notifySave(message) {
  $('stamp').textContent=message;
  saveUntil=time+1.65;
}
function setMode(name) {
  mode=name;
  for(const [id,show] of Object.entries({title:'title',words:'talk',panel:'menu',veil:'menu',cut:'cut'}))$(id).hidden=name!==show;
  $('prompt').textContent='';
  $('guide').textContent={
    title:'↑ ↓　選択　　Space　決定　　PC推奨・突然の音や追跡あり',
    menu:'↑ ↓　選択　　Space　決定　　Esc　戻る',
    talk:'Space　次へ', play:'方向キー　移動　　Space　調べる ／ 長押しで走る　　Esc　手帳',
    chase:'Space または Shift ＋ 方向キー　走る　　Space　隠れる',
    cut:'Space　次へ'
  }[name]||'';
}
function resetScene() {
  scene={}; hunter=null; timer=null; next=null;
  shade=0; walkFrame=0; stride=0; idle=time;
  $('stamp').textContent='';
}
function save(slot=0) {
  try {
    localStorage.setItem(storageKey+slot,JSON.stringify({...state,date:Date.now()}));
    if(slot)notifySave('記録しました');
    return true;
  } catch {
    notifySave('保存できません。ブラウザの設定をご確認ください。');
    return false;
  }
}
function read(slot) {
  try {
    const data=JSON.parse(localStorage.getItem(storageKey+slot));
    if(data && Object.hasOwn(chapters,data.phase) && maps[data.room] && Array.isArray(data.found) &&
      data.flags && Array.isArray(data.order) && Number.isFinite(data.x) && Number.isFinite(data.y))return data;
  } catch {}
  return null;
}
function load(slot) {
  const data=read(slot);
  if(!data)return notifySave('記録を読み込めません');
  resetScene(); state=data;
  save();
  if(state.phase==='chase')launchChase();
  else explore();
}
function select(index) {
  selected=index;
  for (const [i,el] of menuItems.entries()) el.classList.toggle('selected',i===selected);
}
function choices(container,items,index=0) {
  container.replaceChildren();
  menuItems=items.map(([label,fn],i)=>{
    const el=document.createElement('button');
    el.textContent=label;
    el.disabled=!fn;
    el.onpointermove=()=>{ if(fn && selected!==i) select(i); };
    el.onfocus=()=>select(i);
    el.onclick=()=>{ Sound.unlock(); fx('tick'); fn(); };
    container.append(el);
    return el;
  });
  select(index);
}
function menu(topic,body,items,back,index=0) {
  setMode('menu');
  $('heading').textContent=topic;
  $('details').textContent=body;
  if(!back)$('guide').textContent='↑ ↓　選択　　Space　決定';
  cancel=back;

  choices($('buttons'),items,index);
}
function startTitle() {
  resetScene();
  runNumber=0;
  state=initial();
  Sound.play('');
  setMode('title');
  const hasSave=[0,1,2,3].some(i=>read(i));
  const begin=()=>read(0)?menu('はじめから','自動記録を上書きして始めます。手動の記録は残ります。',
    [['戻る',startTitle],['始める',intro]],startTitle):intro();
  choices($('titleMenu'),[
    ['はじめから',begin],['つづきから',hasSave?()=>slots(false,startTitle):null],
    ['遊びかた',()=>help(startTitle)]
  ],hasSave?1:0);
}
function slots(write,back) {
  const items=[];
  for(let i=write?1:0;i<4;i++) {
    const data=read(i);
    const prefix=i?'手動 '+i:'自動　';
    const date=data?new Date(data.date).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'';
    const place=chapters[data?.phase];
    const label=prefix+'　 '+(data?date+'　'+place:'空き');
    function commit() {
      if(write) {
        if(save(i)) explore();
        else menu('記録できません','保存領域が使えません。',[['戻る',back]],back);
      } else load(i);
    }
    function pick() {
      if(data && (write || back!==startTitle)) {
        const no=()=>slots(write,back);
        menu(write?'上書きしますか？':'記録を読み込みますか？',label,
          [['戻る',no],[write?'上書きする':'読み込む',commit]],no);
      } else commit();
    }
    items.push([label,data||write?pick:null]);
  }
  items.push(['戻る',back]);
  menu(write?'記録する':'つづきから','',items,back,items.findIndex(item=>item[1]));
}

function help(back) {
  menu('遊びかた','方向キー・WASD　歩く\nSpace　調べる・決定・次へ\nSpace または Shift を押しながら移動　走る\nX・Esc　手帳 ／ 戻る　　H　手がかり\nM　消音　　F　全画面\n\n部屋の移動時や発見時に自動で記録します。\n記録はこのブラウザに保存されます。',[['戻る',back]],back);
}
function objective() {
  switch(state.phase) {
    case 'first':return 'あと'+(3-state.found.length)+'人。1階で探そう。';
    case 'wait':return 'さなが呼びに行った子、誰だろう。';
    case 'second':return 'あと'+(4-state.found.length)+'人。あかり、そう、さな、なぎを探そう。';
    case 'mirror':return '2階から、さなの声がした。';
    case 'office':return '先生の残したものを調べよう。';
    case 'last':return '鏡の中。2人を探そう。';
    case 'night':return '2階の鏡の前でテープを聴こう。';
  }
}
function hint(back) {
  let text;
  switch(state.phase) {
    case 'first':
      text=!has(0)?'玄関の階段の左。長椅子の下に靴が見える。':!has(1)?
        '玄関から左の音楽室へ。赤いカーテンが動いた。':'玄関から右の図書室へ。奥の戸棚で音がする。';
      break;
    case 'wait':text='玄関から右の図書室で、さなが隠れていた戸棚を開けよう。';break;
    case 'second':
      text=!has(1)?'音楽室のピアノの陰から、頭が見える。':!has(0)?
        '図書室の机の向こうに、黄色い髪留めが見える。':'玄関の長椅子の下。靴が見えなくても、のぞいてみよう。';
      break;
    case 'mirror':text='玄関中央の階段を上がり、右端の布を調べよう。';break;
    case 'office':text='職員室の机の左右に、捜索記録とさなの日記がある。\n両方を読んで、右の出口から廊下へ。';break;
    case 'last':text='奥の本棚と戸棚を調べよう。';break;
    case 'night':text='右の鏡へ。さなを待っていたときの数え方を思い出そう。';break;
  }
  menu('手がかり',text,[['戻る',back]],back);
}
function notebook() {
  const found=state.found.map(i=>names[i]).join('、');
  const log=[objective()];
  if(['first','second'].includes(state.phase)&&found)log.push('見つけた子　'+found);
  menu('いろはの手帳',log.join('\n'),[
    ['戻る',explore],['手がかり',()=>hint(notebook)],['記録する',()=>slots(true,notebook)],
    ['記録を読む',()=>slots(false,notebook)],['遊びかた',()=>help(notebook)],
    ['タイトルへ',()=>menu('タイトルに戻りますか？','最後の記録以降の進行は失われます。',[['戻る',notebook],['タイトルへ',startTitle]],notebook)]
  ],explore);
}
// Story actions run on the game clock. Only fresh key presses turn a page.
function wait(seconds,update) {
  setMode('wait');
  return new Promise(resolve=>{timer={start:time,seconds,resolve,update};});
}
function page(name,body) {
  setMode('talk');
  $('words').classList.toggle('upper',!scene.tape&&!scene.dark&&state.y>263);
  $('speaker').textContent=name;
  $('bodyText').textContent=body;
  return new Promise(resolve=>{next=resolve;});
}
async function say(...lines) {
  for(const line of lines) {
    if(typeof line==='string')await page('',line);
    else await page(...line);
  }
}
function card(body,ending=false) {
  setMode('cut');
  $('cut').className=ending?'ending':'';
  $('cut').textContent=body;
  return new Promise(resolve=>{next=resolve;});
}
function ask(topic,labels) {
  return new Promise(resolve=>{
    menu(topic,'',labels.map((label,i)=>[label,()=>{setMode('wait');resolve(i);}]),null);
  });
}
function place(room,x,y,dir='up') {
  Object.assign(state,{room,x,y,dir});
  lastRoom=time;
  walkFrame=0;
  scene={};
}
function explore() {
  setMode('play');
  idle=time;
  Sound.play(({first:'dusk',wait:'',second:'memory',mirror:'low',office:'memory',night:'low',last:'return'})[state.phase]);
}
function resumePlay() {
  scene={};
  explore();
  save();
}
const person=(id,x,y,dir='down')=>({id,x,y,dir});
function friends() {
  if(state.phase==='last'&&has(3))return [person(3,253,250,'right')];
  if(state.room!==0 || state.phase==='chase')return [];
  const line=[person(0,246,286,'right'),person(1,394,286,'left'),person(2,354,304,'up'),person(3,354,304,'up')];
  return line.filter(p=>has(p.id) && !(state.phase==='wait'&&p.id===2));
}
function facePair(p) {
  state.dir=facing(state,p);
  p.dir=opposite(state.dir);
}
async function walk(p,x,y,speed=111) {
  const start={x:p.x,y:p.y};
  const duration=Math.hypot(x-p.x,y-p.y)/speed;
  if(duration<.01)return;
  p.dir=facing(p,{x,y});
  let step=-1;
  await wait(duration,t=>{
    p.x=start.x+(x-start.x)*t;
    p.y=start.y+(y-start.y)*t;
    const frame=Math.floor(t*duration*9);
    if(frame!==step && frame%2)fx('step',clamp(p.x/320-1,-1,1));
    step=frame;
    if(p===state) walkFrame=step%4;
    else p.y-=step%2;
  });
  p.x=x;p.y=y;walkFrame=0;
}
async function intro() {
  resetScene();
  state=initial();
  scene.tape=true;
  setMode('still');
  $('prompt').textContent='Space　再生';
  await new Promise(resolve=>{next=resolve;});
  fx('tape');Sound.play('tape');scene.rolling=true;
  await wait(.66);
  await say(['いろは','27、28、29、29、30！'],['そう','また29、2回言った！'],['さな','しーっ。声、入っちゃうよ。']);
  Sound.play('');fx('tape');
  scene={};shade=1;
  await wait(.84,t=>shade=1-t);
  await say(['いろは','もういいかーい！'],['3人','もーう、いいよー！']);
  state.dir='down';
  await say(['いろは','わたしが鬼だ。3人とも見つけるぞ。']);
  resumePlay();
}
async function gather() {
  shade=1;
  place(0,310,267,'up');
  scene.people=[person(0,244,232,'right'),person(1,377,232,'left'),person(2,315,213)];
  await wait(.6,t=>shade=1-t);
  const first=state.order[0];
  const caller=first===1?0:1;
  const child=scene.people.find(p=>p.id===caller);
  child.dir=facing(child,scene.people[first]);
  await say([names[caller],names[first]+'、次、鬼ね。']);
  state.dir='up';
  await say(['さな','ねえ、もう1人入れていい？']);
  scene.people[0].dir='up';scene.people[1].dir='up';
  await say(['あかり','誰？'],['さな','呼んでくる！']);
  const sana=scene.people[2];
  await walk(sana,592,234,148);
  fx('wood',.7);
  state.dir='right';
  scene.people.pop();
  const [akari,so]=scene.people;
  so.dir='left';akari.dir='right';
  state.dir='up';
  await wait(.68);
  await say(['そう','明日、さな、引っ越しだろ。'],['あかり','うん。だから今日は晩ごはんまで遊ぶの。'],
    ['そう','いろは。さなにあげるテープ、ちゃんと録れてる？'],['いろは','うん。ほら、まだ回ってる。']);
  Sound.play('');
  await wait(.8);
  akari.dir=facing(akari,state);
  state.dir=facing(state,akari);
  await say(['あかり','遅いね。図書室、見てきてくれる？']);
  state.phase='wait';
  resumePlay();
}
async function discover(id,x,y,lines) {
  const first=state.phase==='first';
  if(first)state.order.push(id);
  const friend=person(id,x,y);
  scene.people=[...friends(),friend];
  state.found.push(id);
  if(Math.abs(state.x-x)<24 && Math.abs(state.y-y)<26)state.y=y+31;
  facePair(friend);
  fx('found');
  await say(...lines);
  if(id===3) {
    await wait(.5);
    await say(['なぎ','もう1回。'],['いろは','え？'],['なぎ','もう1回、言って。'],['いろは','なぎ、みーつけた。']);
    await wait(.5);
    await say(['なぎ','へへ。']);
  }
  if(state.found.length===3) {
    if(first)return gather();
    return missing();
  }
  const destination=state.room===0?friends().find(p=>p.id===id):{x:state.room===1?535:152,y:237};
  await walk(friend,destination.x,destination.y,155);
  resumePlay();
}
async function stranger() {
  scene.open=true;fx('wood');
  await say('誰もいない。');
  scene.open=false;
  state.dir='left';
  await wait(.7);
  fx('cloth',.58);
  await say(['？？？','へたくそ。']);
  state.dir='up';
  scene.open=true;
  const boy=person(3,431,183);
  scene.people=[boy];fx('wood');
  if(state.y<214)state.y=220;
  facePair(boy);
  await say(['いろは','あれ？　きみ、誰？'],['なぎ','なぎ。'],['いろは','さなは？'],['なぎ','もう隠れたよ。ぼくも入れて。']);
  await card('2014年6月7日　16:45');
  place(0,320,202);
  scene.people=[person(0,248,257,'right'),person(1,380,257,'left'),person(3,320,276,'up')];
  state.dir='down';
  scene.people[1].dir='up';
  await say(['そう','いろは、また鬼やってくれんの？'],['いろは','うん。今度は4人ね。'],['なぎ','見つけたら、名前、呼んでね。']);
  state.dir='up';
  shade=0;
  await wait(.34,t=>shade=t);
  scene.people=[];
  fx('step',-.6);
  await wait(.4);
  fx('step',.65);
  await say(['いろは','28、29、29、30！']);
  await wait(.46,t=>shade=1-t);
  state.phase='second';state.found=[];state.dir='down';
  resumePlay();
}
async function missing() {
  place(0,320,255);
  scene.people=[person(0,232,249,'right'),person(1,403,249,'left'),person(3,330,208)];
  state.dir='right';
  await say(['そう','あと、さなだけか。']);
  Sound.play('');
  await wait(.7);
  fx('glass',.24);
  await say(['さな','なぎー。そろそろ、かわってよ。']);
  state.dir='up';scene.people.forEach(p=>p.dir='up');
  await say(['あかり','今の、2階だよね。']);
  facePair(scene.people[0]);
  await say(['いろは','あかり、先生呼んできて。']);
  await walk(scene.people[0],57,239,197);
  state.dir='up';
  state.phase='mirror';state.found=[3];
  resumePlay();
}

// Furniture uses the same locations for searching, hiding and the pursuer's replay.
const hidingPlaces=[['seat',156],['curtain',320],['wardrobe',431]];
const roomObjects=[
  [['flowers',501,35],['clock',430,29],['stairs',320,69],['seat',156,64],['exit',566,27]],
  [['piano',196,62],['curtain',320,62],['portrait',444,60]],
  [['books',211,53],['desk',310,46],['wardrobe',431,54]],
  [['drawing',222,52],['mirror',538,59]],
  [['records',171,72],['tape',320,72],['diary',455,65]],
  [['drawing',222,52],['mirror',538,59]]
];
function target() {
  const map=maps[state.room];
  const list=[];
  for(const [key,x,w] of roomObjects[state.room]) {
    const dx=Math.abs(x-state.x),dy=state.y-map.floor;
    if(dx>w+9 || dy>65)continue;
    const facingAway=state.dir==='down' || state.dir==='left' && x>state.x+w/2 || state.dir==='right' && x<state.x-w/2;
    if(facingAway && dy>29)continue;
    list.push({key,score:dx+dy+(facingAway?23:0)});
  }
  for(const p of friends()) {
    const distance=Math.hypot(p.x-state.x,p.y-state.y);
    if(distance<54)list.push({key:p.id,score:distance+(state.dir===facing(state,p)?0:23)});
  }
  return list.sort((a,b)=>a.score-b.score)[0]?.key;
}
async function examine() {
  const key=target();
  if(key===undefined) {
    const map=maps[state.room];
    if(state.x<map.bounds[0]+37 && map.left!==undefined)return go(map.left);
    if(state.x>map.bounds[0]+map.bounds[2]-37 && map.right!==undefined)return go(map.right);
    return;
  }
  const first=state.phase==='first', second=state.phase==='second', flags=state.flags;
  if(typeof key==='number') {
    scene.people=friends();
    facePair(scene.people.find(p=>p.id===key));
    await say([names[key],['そう、昨日もカーテンだったよ。','あかり、隠れてるときのほうが声でかいよな。','明日からも、手紙書いてね。','ぼく、今、返事しなかった。'][key]]);
    scene={};explore();return;
  }
  state.dir='up';
  switch(key) {
    case 'seat':
      if(first && !has(0)) {
        await say('長椅子の下をのぞいた。',['あかり','なんでわかったの？'],['いろは','足。']);
        scene.tucked=true;fx('cloth');
        await wait(.42);
        return discover(0,156,191,[['あかり','じゃあ、もう1回！']]);
      }
      if(second && !has(3))return discover(3,156,191,[['いろは','なぎ、みーつけた。']]);
      await say('長椅子の裏に、ガムがくっついてる。');break;
    case 'curtain':
      fx('cloth');
      if(first && !has(1))return discover(1,320,197,[['そう','うわっ！'],['いろは','こっちがびっくりした。'],['そう','あかりに聞いた？'],['いろは','聞いてないよ。']]);
      scene.shut=true;
      await say('窓の鍵は、かかってる。');break;
    case 'wardrobe':
      if(state.phase==='wait')return stranger();
      scene.open=true;fx('wood');
      if(first && !has(2))return discover(2,431,187,[['さな','あーあ。'],['いろは','さな、みーつけた。'],['さな','ここ、前は2人で入れたのにね。']]);
      await say('扉の内側に、背くらべの跡がある。','いろは　118 cm\nさな　118.5 cm');break;
    case 'piano':
      if(second && !has(1))return discover(1,201,196,[['そう','しーっ。'],['いろは','そう、みーつけた！'],['そう','……あーあ。']]);
      fx('found');
      await say('「おやつのあとは、手を洗ってから」');break;
    case 'desk':
      if(second && !has(0))return discover(0,310,193,[['あかり','今度は足、見えてなかったでしょ。'],['いろは','うん。髪留めが見えた。']]);
      await say(['日記（2014年6月6日）','明日、いろはがみんなの声を録ってくれる。\n新しい家でも聞けるように。'],['日記（2014年6月6日）','こんどは、あの子も隠れるほう。']);break;
    case 'portrait':
      if(flags.portrait && (state.phase==='second'||state.phase==='mirror')) {
        scene.empty=true;fx('cloth');
        await say('絵の裏で、誰かが息をした。');
        flags.turned=true;
      } else {
        flags.portrait=true;
        await say('女の人の絵。','どこに立っても、目が合う。');
      }
      break;
    case 'flowers':
      await say(flags.flower?'花びらに見えるのは、がくだって。\nさなが教えてくれた。':'あじさい。昨日より青い。');
      flags.flower=true;break;
    case 'books':
      await say('『夕凪の家　遊びのしおり』','鬼が決まらないときは、鏡に向かって\n「そっちが鬼ね」と言います。','最後の行は、鉛筆で消してある。');
      flags.book=true;break;
    case 'clock':
      await say('柱時計。夕ごはんのベルは17時。');break;
    case 'exit':
      await say('「ペンキぬりたて」','黄色い指のあとが、5つ。');break;
    case 'stairs':
      if(state.phase==='mirror')return go(3);
      await say(['いろは','今日は1階だけ、って決めたんだ。']);break;
    case 'drawing':
      if(state.room===5) {
        flags.promise=true;
        await say('破れた絵の裏に、私の字が残ってる。','さなが「まだ」って言ったら\n何回でも29って言ってあげる。');
      } else await say('玄関で遊ぶ4人の絵。','紙の端に、白い髪の子が描き足されている。');
      break;
    case 'mirror':
      if(state.room===5)return finalGame();
      return glass();
    case 'records':
      flags.records=true;
      await say(['捜索記録（2014年6月7日）','16:59　鏡の中のさなを見て、すぐに\n同僚に通報と避難を頼んだ。'],
        ['捜索記録（2014年6月7日）','17:00　私が鬼を代わった途端、鏡の中の私が\nひとりでに動き出した。'],
        ['捜索記録（2014年6月7日）','17:03　白い髪の子が私の影を連れて鏡に消えた。\n鏡を外したが、裏は壁だった。'],
        ['捜索記録（2014年6月7日）','戸棚を壊し、床板を剥がした。\nいろはの録音機は、テープだけが抜けていた。'],
        ['先生の手紙','あの冬、子どもたちを別の施設に移してからも、\n毎年6月7日、あなたとここで数えたね。'],
        ['先生の手紙','昨日、解体前に額縁をばらしたら、\n中からあのテープが出てきたの。'],
        ['先生の手紙','再生したら、鏡が曇った。\nやっと、あの日のあなたの声が届いたよ。']);
      break;
    case 'diary':
      flags.diary=true;
      await say(['日記（2014年5月18日）','鏡の子に、隠れるのきらい？って聞いた。\nやったことないって。'],
        ['日記（2014年5月19日）','ずっと昔から、ここの子が鬼を押しつけるたび\n鏡の中で、少しずつ、ぼくができたんだって。'],
        ['日記（2014年5月20日）','夕凪の家から、名前を半分あげた。\n呼んだら、何回も「もう1回」って言う。'],
        ['日記（2014年6月7日）','明日はお迎えの日。今日だけ、手を合わせて\nなぎと場所をかわってあげる。'],
        ['日記（2014年6月7日）','鏡の中でかくれたら、鬼に名前を呼んでもらう。\n呼ばれた子だけ、こっちに帰れる。'],
        ['日記（2014年6月7日）','「まだ」のうちに30まで数えると、\n鏡の鬼が先に来ちゃうんだって。']);
      break;
    case 'tape':
      flags.confession=true;fx('tape');
      await say(['録音テープ　B面','……あと、1回だけ。'],['なぎ','ほんとは、すぐにかわれたよ。'],['なぎ','でも、また誰もぼくを探してくれなくなる。'],
        ['さな','なぎ！　そっち行っちゃだめ！'],['なぎ','さなを見つけたら、ぼくも呼んで。']);
      fx('tape');break;
  }
  resumePlay();
}
async function glass() {
  await card('2014年6月7日　16:58');
  place(3,511,244,'up');
  const nagi=person(3,563,248,'left');
  scene.people=[nagi];
  await say(['いろは','この布、なぎがかけたの？']);
  fx('cloth');scene.uncovered=true;scene.reflection=2;
  nagi.dir='up';
  await wait(.55);
  await say(['さな','なぎ、もういいでしょ。'],['なぎ','あと、1回だけ。'],['さな','手、合わせてよ。こっち、まっくらだよ。']);
  const teacher=person('teacher',65,239,'right');
  scene.people.push(teacher);
  await walk(teacher,468,234,200);
  teacher.dir='up';
  await say(['先生','さな！　手、出せる？']);
  await walk(teacher,499,214,124);
  teacher.dir='up';
  fx('glass');
  await wait(.35);
  teacher.dir='left';
  await say(['先生','警察呼んで！　あかりとそうを外へ！']);
  teacher.dir='down';state.dir='up';
  await say(['いろは','先生、わたし、まださなを……'],['先生','先生がかわる。私が鬼をやるから。']);
  teacher.dir='up';
  Sound.play('');scene.reflection='teacher';
  await wait(.75);
  scene.face='right';
  await wait(.64);
  await say(['いろは','先生。今、横向いた？']);
  scene.face='down';scene.reflection=4;
  fx('scare');scene.shake=true;
  await wait(.29);scene.shake=false;
  scene.absent=true;scene.reflection=undefined;
  const double=person(4,538,217,'left');
  scene.people.push(double);
  teacher.dir='down';state.dir='right';
  await wait(.47);
  await say(['先生','いろは、逃げて！']);
  await card('階段は左の突き当たり。\n1階で、みんなが隠れた場所に隠れる。\n\n方向キー ＋ Shift で走る　　Space で隠れる');
  place(3,427,240,'left');
  state.phase='chase';
  save(); launchChase();
}

function launchChase() {
  resetScene();
  checkpoint=structuredClone(state);
  hunter=person(4,550,229,'left');
  hunter.start=time+1.05+Math.min(runNumber*.45,2);
  hunter.noise=time;
  setMode('chase');
  Sound.play('chase',true);
}
function pauseChase() {
  const start=time;
  Sound.play('');
  const resume=()=>{
    hunter.start+=time-start;
    setMode('chase');
    Sound.play('chase');
  };
  menu('一時停止','1階の長椅子、カーテン、戸棚のどれかに隠れる。',[
    ['続ける',resume],['追跡の直前から',retry],['タイトルへ',startTitle]
  ],resume);
}
function retry() {
  state=structuredClone(checkpoint);
  launchChase();
}
function pursue(dt) {
  if(time<hunter.start)return;
  const dx=state.x-hunter.x,dy=state.y-hunter.y;
  const dist=Math.hypot(dx,dy);
  if(dist<19)return caught();
  hunter.dir=facing(hunter,state);
  const speed=Math.max(106,142-9*runNumber);
  hunter.x+=dx/dist*speed*dt;
  hunter.y+=dy/dist*speed*dt;
  if(time>hunter.noise) {
    fx('drag',clamp(dx/(-225),-1,1));
    hunter.noise=time+.355;
  }
}
async function caught() {
  runNumber++;
  Sound.play('');fx('scare');scene.shake=true;
  const side=hunter.x>state.x?1:-1;
  const ix=state.x,hx=hunter.x;
  await wait(.39,k=>{state.x=ix+k*k*side*700; hunter.x=hx+k*k*side*700;});
  scene={invisible:true,dim:true};hunter=null;
  await wait(.91);
  scene.dark=true;
  fx('cloth');
  await say(['　','みーつけた。']);
  menu('もう1回','移動中も Shift を押したまま走れます。\n1階では長椅子のすぐ下で Space。',[
    ['追跡の直前から',retry],['タイトルへ',startTitle]
  ],retry);
}
async function hide(id) {
  Sound.play('');
  hunter=null;
  fx(['cloth','cloth','wood'][id]);
  scene={dark:true,invisible:true};
  await wait(.86);
  // The double repeats the player's original search, in the recorded order.
  for(const room of state.order) {
    state.room=room;
    const [key,x]=hidingPlaces[room];
    const side=room===1?1:-1;
    scene={invisible:true,dim:true,hide:room===id,shut:room===1,people:[]};
    hunter=person(4,x+side*128,240,side===1?'left':'right');
    fx('drag',side*.65);
    await walk(hunter,x,229,120);
    hunter.dir='up';
    await wait(.43);
    if(room===id) {
      hunter.dir='down';
      await wait(.91);
      fx('drag',.3);
      await wait(.45);
      fx('glass',-.7);
      hunter.dir='left';
      await wait(.31);
      await walk(hunter,x-125,237,198);
      break;
    }
    if(key==='wardrobe')scene.open=true;
    if(key==='curtain')scene.shut=false;
    fx(key==='curtain'?'cloth':'wood');
    await wait(.56);
    scene.dark=true;await wait(.32);
  }
  hunter=null;scene={dark:true};
  fx('clock');
  await wait(1.1);
  await say(['なぎ','こっち！　ぼく、ここだよ！']);
  fx('glass');
  fx('scare');await wait(.7);fx('tape');
  await wait(.58);
  await card('2026年6月7日');
  place(4,320,263);
  state.phase='office';state.found=[];
  Sound.play('memory');
  await say(['いろは','ここでテープが止まる。'],['いろは','12年か。'],['いろは','先生の記録と、さなの日記。\n机の両側に置いてくれたんだ。']);
  resumePlay();
}
async function finalGame() {
  place(5,523,243);
  Sound.play('');
  scene.tape=true;
  await say('あの日と同じ場所で、再生ボタンを押した。');
  fx('tape');scene.rolling=true;
  Sound.play('tape');
  await say(['録音テープ','27、28、29、29、30！']);
  scene={reflection:2};Sound.play('');
  fx('glass');
  await wait(.89);
  await say(['さな','いろは？　なんでそんなに背、おっきいの？'],['いろは','さな……？'],
    ['さな','まだ4分しか、たってないのに。']);
  scene.reflection=4;fx('drag');
  await say(['さな','しっ。またあの先生が探しに来る。']);
  scene.reflection=undefined;scene.absent=true;
  await wait(.52);
  await say(['いろは','先生にかわってもらったままだ。'],['いろは','……わたしが鬼だ。']);
  fx('tape');
  await say(['いろは','先生、もういいよ。わたしが探す。']);
  scene.reflection='i';
  await wait(.71);
  scene.reflection=undefined;
  await say(['いろは','27、28、29。'],['さな','待って！']);
  const count=await ask('扉の閉まる音がした。',['30','29']);
  if(count===0)return lost();
  await say(['いろは','29。'],['さな','まだだよ。']);
  const again=await ask('鏡の奥で、靴音がする。',['29','30']);
  if(again===1)return lost();
  await say(['いろは','29。']);
  await wait(.84);
  fx('cloth');
  await say(['いろは','29。'],['さな','……もういいよ！']);
  // Let the player find the last two children in the reflection.
  place(2,197,239,'right');
  state.phase='last';
  state.found=[];
  scene={};
  Sound.play('return');
  await say(['いろは','30。'],['いろは','あの日の図書室だ。']);
  resumePlay();
}
async function lost() {
  await say(['いろは','30。']);
  fx('scare');scene.reflection=4;
  await wait(.33);
  scene.invisible=true;scene.reflection='adult';
  await wait(1.13);
  scene.dark=true;
  await say(['録音テープ','いろは、みーつけた。']);
  await end('BAD END','今度は、わたし');
}
async function lastSearch(key) {
  state.dir='up';
  if(key==='books') {
    if(!has(3)) {
      scene.people=[person(3,210,193)];
      facePair(scene.people[0]);fx('cloth');
      if(state.y<219)state.y=224;
      await say(['なぎ','あいつ、いろはを見つけそうだったから、\nぼく、こっちまで引っぱってきたんだ。'],
        ['なぎ','でも、さなを、ここに連れてきたのはぼくだよ。']);
      const choice=await ask('白い髪の子が、顔を伏せた。',['なぎ、みーつけた。','さなを先に探す']);
      if(choice===0) {
        state.found.push(3);fx('found');
        await say(['なぎ','……覚えてたの？'],['いろは','もう1回、言おうか？']);
      }
    } else await say(['なぎ','さな、戸棚の中だよ。']);
  } else if(key==='wardrobe') {
    scene.open=true;fx('wood');
    scene.people=[person(2,431,188),...friends()];
    if(state.y<222)state.y=224;
    facePair(scene.people[0]);
    await say(['さな','ねえ、ちゃんとみんな見つけた？']);
    if(!has(3) && await ask('戸棚の中から、手が伸びてきた。',['もう少し探す','さな、みーつけた。'])===0) {
      resumePlay();return;
    }
    await say(['いろは','さな、みーつけた。']);
    fx('found');
    await wait(.48);
    scene={dark:true};
    await say(['さな','遅いよ。']);
    fx('tape');Sound.play('');
    await wait(1.06);
    place(5,481,245,'right');
    scene.people=[person(2,527,245,'left')];
    scene.absent=true;
    Sound.play('return');
    if(!has(3)) {
      await say(['さな','あれ？　なぎは？']);
      scene.reflection=3;
      await wait(.9);
      await say(['なぎ','1、2、3、4……']);
      return end('NORMAL END','もう1人');
    }
    scene.people.push(person(3,569,245,'left'));
    await say(['さな','いろは。手、貸して。']);
    await walk(scene.people[0],507,245,64);
    scene.people[0].dir='left';
    await say(['さな','……ほんとに、おっきくなったんだね。']);
    await wait(.55);
    await card('2026年6月8日');
    await sayOnBlack(['あかり','ねえ、写真撮るよ。もっと寄って。'],['そう','なぎ。そっちじゃないよ。'],['そう','こっち。写るほう。']);
    fx('tape');
    await wait(.92);
    return end('TRUE END','5人');
  } else {
    await say('机の下に、小さな本が落ちている。','本棚の奥から、息をひそめる音がする。');
  }
  resumePlay();
}
async function sayOnBlack(...lines) {
  scene={dark:true};
  await say(...lines);
}
async function end(label,title) {
  await card('夕凪のかくれんぼ\n'+label+'　「'+title+'」\n\n短編体験版　　制作　お茶。',true);
  menu('おしまい','',[[ '鏡の前から',()=>{
    resetScene();state.phase='night';state.found=[];place(5,452,245,'right');resumePlay();
  }],['タイトルへ',startTitle]],startTitle);
}

async function go(room) {
  if(room===undefined||time-lastRoom<.28)return;
  const from=state.room;
  if(from===4 && (!state.flags.records||!state.flags.diary)) {
    await say(['いろは','先生の記録と日記、読んでおこう。']);
    explore();return;
  }
  const map=maps[room];
  const [x,,w]=map.bounds;
  if(room===3)place(3,63,242,'right');
  else if(from===3)place(0,320,211,'down');
  else if(from===map.left)place(room,x+28,241,'right');
  else place(room,x+w-28,241,'left');
  shade=.68;fx('step');
  if(mode==='chase') {
    const delay=clamp(Math.hypot(hunter.x-(from===3?30:room===1?40:601),hunter.y-240)/158,.38,1.48);
    hunter=from===3?person(4,320,178):person(4,state.x+(state.dir==='right'?-36:36),241,state.dir);
    hunter.start=time+delay;hunter.noise=hunter.start;
    return;
  }
  if(room===5)state.phase='night';
  if(room===4)state.phase='office';
  resumePlay();
}
const directions={arrowup:'up',arrowdown:'down',arrowright:'right',arrowleft:'left',w:'up',s:'down',a:'left',d:'right'};
let spaceAt=null, travel=0;
const down=dir=>[...held].some(key=>directions[key]===dir);
function move(dt) {
  const dx=Number(down('right'))-Number(down('left'));
  const dy=Number(down('down'))-Number(down('up'));
  if(!dx && !dy){walkFrame=0;stride=0;return;}
  const run=held.has('shift')||held.has(' ')||held.has('z');
  const speed=(run?213:115)*dt/Math.hypot(dx,dy);
  const map=maps[state.room];
  const [x,,w]=map.bounds;
  const oldX=state.x,oldY=state.y;
  state.dir=dy?(dy>0?'down':'up'):(dx>0?'right':'left');
  state.x=clamp(state.x+dx*speed,x+14,x+w-14);
  state.y=clamp(state.y+dy*speed,map.floor,map.bottom);
  const dist=Math.hypot(state.x-oldX,state.y-oldY);
  travel+=dist;
  const prev=stride;
  stride+=dist/12;
  walkFrame=dist>.02?Math.floor(stride)%4:0;
  if(Math.floor(prev/2)!==Math.floor(stride/2))fx('step',clamp(state.x/480-.66,-1,1));
  if(state.phase==='last')return;
  if(state.y>196 && state.y<284) {
    if(state.x===x+14 && dx<0 && map.left!==undefined)return go(map.left);
    if(state.x===x+w-14 && dx>0 && map.right!==undefined)return go(map.right);
  }
  if(dy<0 && state.room===0 && state.phase==='mirror' && state.y===map.floor && Math.abs(state.x-320)<47)go(3);
}
function action() {
  if(mode==='play') {
    walkFrame=0;
    if(state.phase==='last') {
      const key=target();
      if(key)lastSearch(key);
    } else examine();
  } else if(mode==='chase') {
    const hideSpot=hidingPlaces[state.room];
    if(hideSpot && Math.abs(state.x-hideSpot[1])<83 && state.y<maps[state.room].floor+92)hide(state.room);
  }
}
function advance() {
  const done=next;
  next=null;
  if(done){setMode('wait');done();}
}
function press(key) {
  const accept=[' ','enter','z'].includes(key);
  const back=key==='x'||key==='escape';
  if(['talk','cut','still'].includes(mode) && accept)return advance();
  if(mode==='menu'||mode==='title') {
    if(mode==='menu' && back && cancel){fx('tick');cancel();}
    else if(accept)menuItems[selected]?.click();
    else if(directions[key]) {
      const step=['down','right'].includes(directions[key])?1:-1;
      let i=selected;
      do{i=(i+step+menuItems.length)%menuItems.length;}while(menuItems[i].disabled && i!==selected);
      select(i);fx('tick');
    }
    return;
  }
  if(mode!=='play' && mode!=='chase')return;
  if(back)return mode==='chase'?pauseChase():notebook();
  if(key==='h' && mode==='play')return hint(explore);
  if(key===' ') {
    spaceAt=time;travel=0;
  } else if(accept)action();
}
function toggleSound() {
  Sound.unlock();Sound.toggle();
  $('mute').textContent=Sound.muted?'消音中':'音あり';
}
async function full() {
  try {
    if(document.fullscreenElement)await document.exitFullscreen();
    else await $('frame').requestFullscreen();
  }catch{notifySave('このブラウザでは全画面にできません');}
}
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'元の表示':'全画面';});
document.addEventListener('keydown',e=>{
  const key=e.key.toLowerCase();
  if(!loaded||e.ctrlKey||e.metaKey||e.altKey)return;
  if(!directions[key]&&!['z','x','h','m','f','enter',' ','shift','escape'].includes(key))return;
  if(e.target.id==='back' && key==='enter')return;
  e.preventDefault();
  if(e.repeat || held.has(key))return;
  held.add(key);Sound.unlock();
  if(key==='m')return toggleSound();
  if(key==='f')return full();
  press(key);
});
document.addEventListener('keyup',e=>{
  const key=e.key.toLowerCase();
  held.delete(key);
  if(key===' ' && spaceAt!==null) {
    const tap=time-spaceAt<.24||travel<8;
    spaceAt=null;
    if(tap || mode==='chase')action();
  }
});
function blurGame() {
  held.clear();spaceAt=null;
  if(mode==='chase')pauseChase();
}
window.addEventListener('blur',blurGame);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){blurGame();Sound.suspend();}
  else if(loaded)Sound.unlock();
});
$('mute').onclick=toggleSound;
$('mute').textContent=Sound.muted?'消音中':'音あり';
$('full').onclick=full;
$('stage').addEventListener('click',e=>{
  if(e.target.closest('button,a'))return;
  Sound.unlock();
  if(['talk','cut','still'].includes(mode))advance();
});
let last=0;
function frame(now) {
  const dt=Math.min(.05,(now-last)/1000);
  last=now;
  time+=dt;
  if(timer) {
    const t=Math.min(1,(time-timer.start)/timer.seconds);
    timer.update?.(t);
    if(t>=1) {
      const done=timer.resolve;
      timer=null;
      done();
    }
  }
  if(time>=saveUntil)$('stamp').textContent='';
  if(mode==='play'||mode==='chase') {
    shade=Math.max(0,shade-dt*5);
    if(mode==='play' && state.phase==='first' && state.room===2 && !has(2)) {
      if(scene.nextKnock===undefined)scene.nextKnock=time+.45;
      if(time>=scene.nextKnock) {
        fx('knock',.66);
        scene.nextKnock=time+4.3;
      }
    }
    move(dt);
    if(mode==='chase')pursue(dt);
    if(mode==='play' && time-idle>38 && !state.flags.helpSeen) {
      state.flags.helpSeen=true;
      notifySave('迷ったら H で手がかり');
    }
  }
  if(mode!=='title' && mode!=='cut')paint();
  requestAnimationFrame(frame);
}
loadArt().then(()=>{
  loaded=true;startTitle();requestAnimationFrame(frame);
}).catch(()=>{
  $('guide').textContent='画像を読み込めません。yunagi フォルダを確認してください。';
});
