'use strict';
const $ = id => document.getElementById(id);
const ctx = $('screen').getContext('2d');
ctx.imageSmoothingEnabled = false;
const fx = Sound.effect;
const art = {};
const names = ['長谷川 明莉','東雲 颯','水瀬 琴葉','花岡 虹郎','白石 伊織','夕 凪','紗名','鈴木 彩葉'];
const first = names.map(s => s.split(' ').pop());
const reading = ['はせがわ あかり','しののめ そう','みなせ ことは','はなおか にじろう','しらいし いおり','ゆう なぎ'];
const keys = ['ド','レ','ミ','ソ','ラ'];
const locations = ['玄関ホール','音楽室','図書室','地下室','寝室','二階の廊下','二階の廊下','職員室'];
const waitingPlaces=[103,157,211,450,504];
const floor = [208,215,183,237,236,222,224,248];
const exits = [
  {left:2,right:1}, {left:0}, {right:0}, {}, {left:5}, {left:0}, {}, {}
];
const controls = '移動　方向キー / WASD　　調べる　Z　　走る　Shift　　手帳　X';
const clamp = (x,min,max) => Math.max(min,Math.min(x,max));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const held = new Set();
const storageKey = 'yunagi.prologue.1.';
const initial = () => ({
  room:0, x:320, y:300, dir:'up', found:[], flags:{}, knocks:[], melody:[],
  trail:[], checkpoint:'play', visits:{}
});
let state=initial(), mode='title', time=0, loaded=false;
let menuItems=[], selected=0, cancel=null, command=null, menuMove=null;
let queue=[], finish=null, typing=0, currentLine='', eventTime=0, sceneTime=0;
let doorShade=0, fright=0, shake=0, echoLight=0, step=0, stride=0;
let actor=null, hunter=null, caught=0, replay=null, pianoLit=-1;
let flicker=0, labelUntil=0, saveUntil=0, lastStamp='';
let timers=[], nextFootprint=0, idle=0;
function later(seconds,fn) { timers.push({due:time+seconds,fn}); }
function status(message) {
  lastStamp=message;
  saveUntil=time+2.4;
}
function setMode(name) {
  mode=name;
  eventTime=time;
  held.clear();
  $('title').hidden=name!=='title' && name!=='loading';
  $('words').hidden=name!=='talk';
  $('panel').hidden=name!=='menu';
  $('veil').hidden=name!=='menu';
  $('cut').hidden=name!=='cut';
  $('prompt').textContent='';
  $('goal').textContent='';
  $('roomName').style.opacity=0;
  $('guide').textContent={
    title:'↑ ↓　選択　　Z / Enter　決定　　PC推奨・突然の音や追跡あり',
    talk:'Z / Enter　読み進める　　Shift　早送り',
    menu:'方向キー　選択　　Z　決定　　X / Esc　戻る',
    play:controls, chase:'Shift　走る　　Z　調べる・入る　　Esc　一時停止',
    cut:'Z / Enter　次へ', knock:'Z / Enter　机を叩く', dead:'Z / Enter　やり直す'
  }[name] || '';
}
function clearScene() {
  timers=[]; actor=hunter=replay=null; menuMove=null;
  fright=shake=echoLight=flicker=doorShade=0;
  pianoLit=-1; saveUntil=0; labelUntil=0; step=0; idle=time; sceneTime=time;
  nextFootprint=time;
  $('stamp').textContent='';
  $('cut').className='';
}
function mark(key) {
  const old=state.flags[key];
  state.flags[key]=true;
  return !old;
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
  $('panel').className='';
  cancel=back;
  menuMove=null;
  choices($('buttons'),items,index);
}
function say(lines,after=explore) {
  setMode('talk');
  $('words').classList.toggle('upper',state.y>280 && state.room!==7 && !state.flags.hiding);
  queue=lines.slice();
  finish=after;
  nextLine();
}
function nextLine() {
  if (!queue.length) { finish(); return; }
  const line=queue.shift();
  const [speaker,body]=Array.isArray(line)?line:['',line];
  $('speaker').textContent=speaker;
  $('bodyText').textContent='';
  $('more').hidden=true;
  currentLine=body;
  typing=0;
  eventTime=time;
}
function advance() {
  if (typing<currentLine.length) {
    typing=currentLine.length;
    $('bodyText').textContent=currentLine;
    $('more').hidden=false;
  } else nextLine();
}
function cut(text,after,ending=false) {
  setMode('cut');
  $('cut').className=ending?'ending':'';
  $('cut').textContent=text;
  const hint=document.createElement('small');
  hint.textContent=ending?'Z　タイトルへ':'Z　▶';
  $('cut').append(hint);
  command=after;
}
function startTitle() {
  clearScene();
  caught=0;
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
function help(back) {
  menu('遊びかた','方向キー・WASD　歩く　　Shift を押しながら走る\nZ・Enter・Space　調べる／決定／会話を送る\nX・Esc　手帳／取り消し　　H　手がかり\nM　音の切替　　F　全画面\n\n光る場所に近づくと、調べられる物の名前が出ます。\n室内の左右の矢印には歩いて進めます。\n記録は今のブラウザに保存されます。', [['戻る',back]],back);
}
function read(slot) {
  try {
    const data=JSON.parse(localStorage.getItem(storageKey+slot));
    if (data && Number.isInteger(data.room) && data.room>=0 && data.room<locations.length &&
        data.flags && data.visits && Array.isArray(data.melody) &&
        ['play','run','office'].includes(data.checkpoint) &&
        Array.isArray(data.found) && Array.isArray(data.knocks) && Array.isArray(data.trail) &&
        Number.isFinite(data.x) && Number.isFinite(data.y)) return data;
  } catch {}
  return null;
}
function save(slot=0) {
  try {
    localStorage.setItem(storageKey+slot,JSON.stringify({...state,date:Date.now()}));
    status(slot?'記録しました':'自動記録');
    return true;
  } catch {
    status('保存できません。ブラウザの設定を確認してください');
    return false;
  }
}
function load(slot) {
  const data=read(slot);
  if (!data) { status('記録を読み込めません'); return; }
  clearScene();
  state=data;
  if (state.checkpoint==='run') {save();prepareRun();}
  else if (state.checkpoint==='office') {save();office();}
  else {
    explore();
    reveal();
    if (state.room===5 && state.flags.picture && !state.found.includes(1)) summon();
    save();
  }
}
function slots(write,back) {
  const items=[];
  for(let i=write?1:0;i<4;i++) {
    const data=read(i);
    const prefix=i?'手動 '+i:'自動　';
    const date=data?new Date(data.date).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'';
    const place=data?.checkpoint==='run'?'足音':locations[data?.room];
    const label=prefix+'　 '+(data?date+'　'+place+'　'+data.found.length+'人':'空き');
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
function notebook() {
  const found=state.found.map(i=>first[i]).join('、');
  const flags=state.flags;
  const log=['見つけた子　'+(found||'まだいない')];
  if (flags.order) log.push('糸の順番　黄 → 赤 → 青');
  if (flags.red || flags.blue || flags.yellow) log.push('寝台　赤 '+(flags.red?'６':'？')+'　青 '+(flags.blue?'３':'？')+'　黄 '+(flags.yellow?'８':'？'));
  if (flags.sheet) log.push('琴葉の楽譜　レ・ソ・ミ・ド　「鏡の中からお返事して」');
  if (flags.key) log.push('持ち物　地下室の鍵');
  if (flags.cloth) log.push('持ち物　白い布');
  menu('彩葉の手帳',log.join('\n'),[
    ['探索に戻る',explore],['手がかり',()=>hint(notebook)],['記録する',()=>slots(true,notebook)],
    ['記録を読む',()=>slots(false,notebook)],['遊びかた',()=>help(notebook)],
    ['タイトルへ',()=>menu('タイトルに戻りますか？','最後の記録以降の進行は失われます。',[['戻る',notebook],['タイトルへ',startTitle]],notebook)]
  ],explore);
}
function hint(back) {
  const f=state.flags, has=i=>state.found.includes(i);
  let pair;
  if (!has(0)) pair=['玄関で花のにおいがする。','階段の左、ベンチを調べる。'];
  else if (!has(1)) pair=['二階の絵を調べて。颯はいつも、私の後ろを歩いていた。','絵を調べた後、絵から左右に離れて廊下で立ち止まる。颯が近づいたら Z。'];
  else if (!has(3)) pair=['二階の右奥は寝室。誰かがぬいぐるみを抱えている。','真ん中の寝台を調べる。'];
  else if (!has(4)) pair=['寝室で三つの寝台の番号を確かめて、玄関左の図書室でミシンを調べる。','本棚の錠は 黄・赤・青 の順。８６３。'];
  else if (!has(2)) pair=['玄関右の音楽室。肖像画の下の楽譜を、右から読んでみよう。','ピアノで ド・ミ・ソ・レ。数字キーなら 1 3 4 2。'];
  else if (!f.key) pair=['五人そろったら玄関の柱時計を調べる。','手帳の「見つけた子」の左端が、最初に見つけた子。'];
  else if (state.room!==3) pair=['玄関の柱時計より右の扉へ。','黄色い傘の右が地下室の扉。'];
  else pair=['木箱の布で姿見の曇りを拭う。','左の木箱、中央の鏡、右の衣装棚、もう一度鏡の順。'];
  menu('手がかり',pair[0],[['もう少し詳しく',()=>menu('手がかり',pair[1],[['戻る',back]],back)],['戻る',back]],back,1);
}
function explore() {
  setMode('play');
  Sound.play(state.room===3?'mirror':state.room===7?'low':'dusk');
}
function reveal() {
  $('roomName').textContent=locations[state.room];
  labelUntil=time+2.3;
}
function go(room,x,y,dir='up') {
  state.room=room; state.x=x; state.y=y; state.dir=dir; sceneTime=time;
  actor=null; replay=null; idle=time;
  doorShade=.3;
  fx('door');
  if (mode==='chase') {spawnHunter();return;}
  explore();
  reveal();
  save();
  if (room===1 && state.flags.recital && mark('encore')) reprise();
  if (room===5 && state.flags.picture && !state.found.includes(1)) summon();
}
function intro() {
  clearScene();
  state=initial();
  state.room=7;
  Sound.play('low');
  cut('あの子がいなくなって、十二年。\nきのう、かくれんぼの返事が来た。',()=>{
    say([
      ['先生からの手紙','鈴木 彩葉（すずき いろは）さんへ。\n解体の人が、階段の下で録音機を見つけました。'],
      ['先生からの手紙','あのとき、床板まで剥がして探したのにね。\n中のテープを、あなたにも聴いてほしい。'],
      ['先生からの手紙','ひとつだけ、確かめてほしいことがあります。\n再生する前に、机を三回、叩いてください。']
    ],()=>{setMode('knock');});
  });
}
function knock() {
  fx('knock',-.36); shake=.08;
  state.knocks.push(time);
  if (state.knocks.length<3) return;
  // Keep the player's rhythm, with enough space to hear each answer separately.
  const [a,b,c]=state.knocks;
  const beat=clamp(b-a,.16,1.1);
  state.knocks=[0,beat,beat+clamp(c-b,.16,1.1)];
  setMode('wait'); Sound.play('');
  later(.55,()=>fx('tape'));
  answer(.93,()=>{
    say([['彩葉','……四回。'],['録音テープ','にじゅうはち、にじゅうく、にじゅうく、さんじゅう。\n……もう、いいかい？'],['彩葉','私の声だ。二十九を二回言うの、直らなかったっけ。'],
      ['　','……まあだだよ。']],()=>{
      cut('二〇一四年　九月二十一日\n午後四時三十分　　夕凪の家',()=>{
        go(0,320,302);
        say([['彩葉','もういいかーい！'],['あちこちから','もーう、いいよー！'],
          ['彩葉','見つけた子は、玄関の赤い絨毯で待つこと。\n……あれ。窓のほう、いま笑ったよね？'],
          '方向キーで歩き、光る場所のそばで Z を押す。\nX で手帳とセーブ。迷ったら H で手がかり。'],()=>{explore();reveal();});
      });
    });
  });
}
function answer(delay,after) {
  const beats=state.knocks;
  const last=beats[2]||0;
  for (const t of [...beats,last+.55]) later(delay+t,()=>{fx('echo',.52);echoLight=.18;});
  later(delay+last+1.26,after);
}

// Coordinates are floor positions at the feet of a sprite, in the 640 x 360 world.
function points() {
  const objects=[
    [[57,223,'ステンドグラス',glass],[145,205,'ベンチ',bench],[319,210,'二階へ',()=>go(5,60,269,'right')],
     [438,205,'柱時計',clock],[510,206,'下駄箱',shoes],[596,202,'地下室の扉',basement]],
    [[154,225,'ピアノ',piano],[315,205,'窓',windowMusic],[479,206,'肖像画と引き出し',portrait],[569,207,'チェロ',cello]],
    [[115,180,'本棚の錠',bookcase],[338,188,'日誌',diary],[540,178,'ミシン',sewing]],
    [[157,237,'木箱',crates],[320,236,'姿見',mirror],[517,237,'衣装棚',wardrobe],[320,331,'玄関に戻る',()=>go(0,596,236,'down')]],
    [[98,240,'左の寝台',()=>bed(0)],[204,240,'くまのいる寝台',()=>bed(1)],[311,240,'右の寝台',()=>bed(2)],
     [406,229,'衣装棚',closet],[541,228,'積み木',blocks]],
    [[225,220,'子どもの絵',picture],[398,222,'窓ガラス',reflection],[580,221,'寝室の扉',()=>go(4,54,280,'right')]],
    [], []
  ][state.room];
  if (state.room===5 && actor?.id===1 && !actor.hidden) objects.unshift([actor.x,actor.y,'颯を見つける',catchSou]);
  return objects;
}
function nearby() {
  if (state.room===0 && state.y>=252) {
    const index=waitingPlaces.findIndex(x=>Math.hypot(state.x-x,state.y-270)<35);
    if(index>=0 && index<state.found.length) {
      const id=state.found[index];
      return [waitingPlaces[index],257,first[id]+'と話す',()=>talkToChild(id)];
    }
  }
  let nearest=null, best=68;
  for(const obj of points()) {
    const dist=Math.hypot(state.x-obj[0],(state.y-obj[1])*.8);
    if(obj[3]===catchSou && dist<47) return obj;
    if(dist<best) { best=dist; nearest=obj; }
  }
  return nearest;
}
function interact() {
  const item=nearby();
  if(item) {
    if(item[3]!==catchSou) state.dir=item[1]<state.y+10?'up':'down';
    fx('tick');
    item[3]();
  } else status('光る場所の近くで Z');
}
function findChild(i,lines) {
  actor={id:i,x:clamp(state.x+(state.x>460?-52:52),55,580),y:state.y};
  fx('found');
  say([...lines,[names[i]+'　／　'+reading[i],first[i]+'、見つけた。']],()=>{
    actor=null;
    state.found.push(i);
    save();
    if(state.found.length===5) {
      fx('echo');
      say([['明莉','ねえ、時計の中から音がする。\nあの子、また鍵を振り子の裏に隠したんじゃない？']]);
    } else explore();
  });
}
function talkToChild(id) {
  const comments=[
    '日が落ちると、階段の窓に明かりがつくの。\n三回点いて、ちょっと待って、もう一回。今度、外から見てみて。',
    'さっきから足音がひとつ多いんだ。\n……僕が止まっても、右の靴だけキュッて鳴る。',
    'ピアノの鍵盤、戻ってるかな。\n一緒に行ってくれる？　……やっぱり、ここで聴いてる。',
    'くまの服は、伊織が縫ったんだ。\nミシンのところに余った糸があるよ。黄色と赤と青。',
    'あの子の名札、ほどかずに済んだよ。\n靴の中敷きをめくって、裏に縫いつけたから。'
  ];
  if(id===2 && state.flags.encore) return say([['琴葉','ねえ。今、誰と弾いてたの？　最後だけ、連弾になってたよ。']]);
  if(id===4 && state.flags.tag) return say([['伊織','同じ靴を二人で履けるわけないよね。\n……でも、足跡は一人ぶんだった。']]);
  say([[first[id],comments[id]]]);
}
function glass() {
  if (state.found.length===5 && mark('glass')) {
    fx('knock',-.72);
    say(['窓に映る子の数を数えた。\n私を入れて、七人。','一人だけ、窓の外に立っていた。']);
  } else say(['窓の模様が床に落ちている。\n明莉はここを「もうひとつのお庭」と呼んでいた。']);
}
function bench() {
  if (state.found.includes(0)) return say(['座面がまだ、少しあたたかい。']);
  findChild(0,[['彩葉','明莉。スカート、木の隙間に挟まってるよ。'],['明莉','やだ。引っ張らないで。去年もここ、縫ったんだから。'],
    ['明莉','颯は二階に行ったよ。あの子、誰かの後ろを\nこっそりついてくるのが好きなのよね。'],
    ['明莉','階段で二階。左の廊下は図書室、右は音楽室。\n私はここで、みんなが帰ってくるのを待つね。']]);
}
function shoes() {
  if(state.found.includes(4) && state.flags.shoes && mark('tag')) {
    fx('echo',.7);
    return say(['赤い靴の中敷きが浮いている。裏に、名札が二枚。\n一針ずつ、同じ穴に糸が通してある。',
      ['表の名札','瀬底 紗名　　せそこ さな'],['裏の名札','夕 凪　　ゆう なぎ']]);
  }
  if (!mark('shoes')) return say(['私たちの靴のほかに、先生たちの外履き。\n……赤い靴の中に、濡れた土が詰まっている。']);
  say(['一足ずつ名前を読んでみる。\nあかり、そう、ことは、にじろう、いおり、さな、いろは。','私の名前は、いつもいちばん最後。']);
}
function clock() {
  const f=state.flags;
  if(f.key) return say(['振り子が止まっている。\n……音だけは、ずっと続いている。']);
  if(state.found.length<5) return say(['振り子が何かに当たって、かすかに鳴っている。\nガラスに紙が貼られている。',['紗名の字','五人そろったら、いちばんに見つかった子に\nここをあけてもらってね。']]);
  const children=[0,1,2,3,4].map(i=>[first[i],()=>{
    if(state.found[0]!==i) {
      fx('wrong');
      say([[first[i],'私より先に、もう誰か玄関にいたよ。'], '手帳に、見つけた順に名前を書いてある。']);
    } else {
      f.key=true;
      fx('door');
      say([[first[i],'ああ、これ。鬼にいちばんに見つかったら、\nこのガラスを開けてって頼まれたんだ。'],
        '振り子の裏から、小さな鍵を外した。',['紗名の字','さいごは　あたしを　さがしにきてね。'],
        ['彩葉','地下室だ。黄色い傘の右の扉。']],()=>{explore();save();});
    }
  }]);
  menu('いちばんに見つけたのは？','',children,explore);
}
function basement() {
  if (!state.flags.key) return say(['鍵がかかっている。取っ手に紙切れが結んである。\n「かぎは　ちくたく　ちくたく」']);
  go(3,317,299);
}
function summon() {
  actor={id:1,x:225,y:234,hidden:true};
  idle=0;
}
function picture() {
  if (state.found.includes(1)) return say(['絵の裏に小さく「ぼくはずっと、鬼のうしろ」とある。']);
  state.flags.picture=true;
  say([['絵の下の走り書き','いち、に、さん、うしろのしょうめん、だあれ。'],
    '絵の向こうで誰かが笑った。\n少し離れたところで、足を止めてみよう。'],()=>{explore();summon();});
}
function reflection() {
  if(!state.found.includes(1)) return say(['私が動くと、額縁の子もこっちへ動く。\n私が止まったら、どうなるだろう。']);
  if(mark('ghostWindow')) {
    fx('echo',1);
    flicker=.34;
    say(['窓に映った私は、まだ歩いていた。']);
  } else say(['もう、私と同じ動きしかしない。']);
}
function catchSou() {
  findChild(1,[['颯','えっ。いつから気づいてた？'],['彩葉','上履き。右だけキュッていうもん。'],
    ['颯','さっき向こうの窓で、もう一人鬼を見た。\nあいつも、右だけキュッていった。']]);
}
function bed(i) {
  const color=['赤','青','黄'][i], num=['６','３','８'][i];
  mark(['red','blue','yellow'][i]);
  const label='枕の端に、'+color+'色の糸で「'+num+'」と縫ってある。';
  if(i!==1 || state.found.includes(3)) return say([label,i===1?'くまのお腹が、さっきより痩せている。':'布団をめくってみた。誰もいない。']);
  findChild(3,[label,'くまの下から、くぐもったくしゃみ。',['虹郎','……いまのは、くま。'],
    ['彩葉','花岡さんちのくま、靴下はくんだね。'],['虹郎','……伊織のやつ、図書室の本棚に隠れたよ。\n鍵の番号は、ここの枕の数字なんだって。']]);
}
function blocks() {
  say(['三つの積み木が、針に糸を通すように並んでいる。\n黄、赤、青。',['虹郎の字','いおりへ　まくらのばんごう、わすれたらミシンを見て。']]);
}
function closet() {
  state.visits.closet=(state.visits.closet||0)+1;
  if (state.visits.closet===2) {
    fx('knock',.6);
    return say(['内側から、一回。','開けてみた。ハンガーが一本、揺れている。']);
  }
  say(['奥行きのある衣装棚。子どもが一人、すっぽり入れる。\n中からも取っ手を引けるよう、紐をつけてある。']);
}
function diary() {
  say([['先生の日誌　九月十八日','伊織がまた、本棚の下段を抜いて隠れ家を作った。\n錠をかけても、中から必ず開くようにしておくこと。'],
    ['九月二十日','紗名が新しい子の名札を縫ってほしいと言う。\n名簿を見せたら、玄関の看板を指さした。'],
    ['九月二十一日','姿見に布を戻した。念のため、地下室に鍵をかける。\n合鍵が一本、見当たらない。']]);
}
function sewing() {
  state.flags.order=true;
  say(['針の下に、細い布が残っている。\n三色の糸。左から、黄、赤、青。',['伊織のメモ','寝室の枕の数字を、糸の順に。\n色のついた数字は手帳にも書いておこう。']]);
}
function bookcase() {
  if(state.found.includes(4)) return say(['一番奥の板に、爪の跡。\n本棚の裏にも、うちと同じ廊下が見える。']);
  const digits=[0,0,0];
  function refresh(i) {
    const f=state.flags;
    const memo='糸の順　'+(f.order?'黄 → 赤 → 青':'ミシンのそばに手がかりがありそう。')+
      '\n寝台　赤 '+(f.red?'６':'？')+'　青 '+(f.blue?'３':'？')+'　黄 '+(f.yellow?'８':'？');
    const rows=digits.map((v,n)=>[String(v),()=>{digits[n]=(v+1)%10;refresh(n);}]);
    rows.push(['開く',()=>{
      if(digits.join('')==='863') {
        fx('door');
        findChild(4,[['伊織','よくわかったね。ここ、すごく広いんだよ。'],['伊織','……ねえ、彩葉。名前をほどいてって頼まれたら、\nどうすればいいと思う？'],['彩葉','誰に？'],['伊織','やっぱりいい。ほら、向こうを見て。\nぼくより先に、ぼくの影が出ていく。']]);
      } else {fx('wrong');status('錠は開かない');refresh(0);}
    }]);
    menu('本棚の錠',memo+'\n← → で桁を選び、↑ ↓ で数字を変える。',rows,explore,i);
    $('panel').className='keys';
    menuMove=dir=>{
      if(selected===3 || Math.abs(dir)===1) return false;
      digits[selected]=(digits[selected]+(dir===-2?1:9))%10;
      refresh(selected);
      return true;
    };
  }
  refresh(0);
}
function portrait() {
  if(mark('sheet')) {
    return say(['額の中の女の人は、横を向いている。\n引き出しの中に楽譜があった。',['琴葉の楽譜','レ　ソ　ミ　ド\n「鏡の中からお返事して。最後から、ひとつずつ」']]);
  }
  if(mark('emptyFrame')) {
    Sound.play('');
    fx('snap'); flicker=.35;
    say(['……額縁の中が、空っぽだ。','背中に、髪の毛が触れた。'],()=>{
      setMode('wait');
      later(.45,()=>{fright=.46;fx('scare');});
      later(1.05,explore);
    });
  } else say(['額の裏に楽譜を挟んだ。\nレ　ソ　ミ　ド　「鏡の中からお返事して」']);
}
function windowMusic() {
  say(['窓の中では、鍵盤の右と左が逆に見える。\nピアノの下に、緑のスカートが少しだけ見えた。']);
}
function cello() {
  fx('echo',.64);
  say(['弦に指を触れた。','同じ音が、壁の向こうから一度だけ返ってきた。']);
}
function piano() {
  const played=[];
  const leave=()=>{ pianoLit=-1; explore(); };
  function render(i) {
    const prompt=state.flags.sheet?'レ　ソ　ミ　ド　を最後から順に。':'鍵盤にメモがある。「楽譜は肖像画の下」';
    const history=played.slice(-8).map(k=>keys[k]).join('　')||'　';
    menu('古いピアノ',prompt+'\n数字 1〜5 または ← → と Z で弾く。X で離れる。\n\n'+history,keys.map((label,k)=>[label,()=>{
      Sound.key(k);
      played.push(k);
      pianoLit=k;
      if(state.melody.length<10) state.melody.push(k);
      if(!state.found.includes(2) && played.slice(-4).join('')==='0231') {
        state.flags.recital=true;
        pianoLit=-1;
        findChild(2,[['琴葉','……もっと弾いててよかったのに。'],['彩葉','かくれんぼ中に、伴奏を頼む人っている？'],
          ['琴葉','私がここで何か弾くとね。\n次の日、鍵盤が勝手に同じのを弾くんだよ。']]);
        return;
      }
      render(k);
    }]),leave,i);
    $('panel').className='keys';
    menuMove=null;
  }
  Sound.play(''); render(0);
}
function reprise() {
  Sound.play('');
  setMode('wait');
  state.melody.forEach((k,i)=>later(.55+i*.34,()=>{
    Sound.key(k);
    pianoLit=k;
    if(i===state.melody.length-1) Sound.key((k+3)%keys.length);
  }));
  later(.8+state.melody.length*.34,()=>{
    pianoLit=-1;
    say(['誰も座っていない。\n私がさっき弾いた通りに、鍵盤だけが沈んだ。']);
  });
}
function crates() {
  if(!mark('cloth')) return say(['真っ白な布を持っている。隅に「姿見」とある。']);
  say(['木箱を覆っていた布を取った。\n鏡の幅にぴったり合いそうだ。']);
}
function mirror() {
  const f=state.flags;
  if(!f.cloth) return say(['息を吹きかけたように曇っている。\n何か拭くものがあれば……。']);
  if(mark('wiped')) {
    fx('tape');
    return say(['白い布で、鏡を拭いた。','鏡の中の衣装棚が、ほんの少し開いている。\n隙間から、白い髪が見えた。']);
  }
  if(!f.twin) return say(['右の衣装棚から、爪で木を引っかくような音がする。']);
  Sound.play('');
  setMode('wait');
  answer(.35,()=>{
    actor={x:382,y:250,id:5};
    say([['白い髪の子','三回叩いたら、四回返す。\n紗名ちゃんと決めたの。ひとつ多いのが、わたし。'],
      ['彩葉','……あなた、紗名がいつも話してる……。'],
      ['夕 凪　／　ゆう なぎ','うん。玄関の看板から、ふたつもらったんだ。'],
      ['凪','かくれんぼ、好き。\n隠れてるあいだは、誰かがわたしのこと考えてくれるでしょ。'],
      ['彩葉','……凪、見つけた。']],counting);
  });
}
function wardrobe() {
  if(!state.flags.wiped) return say(['鏡に向かって置かれた衣装棚。鍵穴に白い糸が詰まっている。']);
  if(!mark('twin')) return say(['背中のほうで、誰かが笑う。']);
  fx('door');
  say(['誰もいない。\nなのに鏡の中では、まだ扉が閉じている。',
    ['　','こっち。鏡のほう。']]);
}
function counting() {
  state.found.push(5);
  fx('found');
  actor=null;
  state.x=321;state.y=301;state.dir='up';
  say([['明莉','いち、に、さん、し、ご、ろく。彩葉で七人。\n……ほら、みんな揃った。'],
    ['虹郎','……じゃあ、紗名は？'],
    ['凪','紗名ちゃんなら、わたしが隠してあげたよ。'],
    '鏡の中で、紗名が手を振った。\nその後ろから、先生が一人、歩いてくる。',
    ['先生の声　／　背後','彩葉、鏡から離れて。……ああ、だめ、あの子の後ろ！'],
    ['先生の声　／　背後','紗名ちゃん、衣装棚！　あそこにいなさい！\nみんなは二階の寝室へ！　早く！']],()=>{
      state.checkpoint='run';
      save();
      prepareRun(true);
    });
}

const escapePath={
  3:[320,334,'下へ　玄関'],
  0:[320,212,'中央階段へ'],
  6:[577,224,'右奥　寝室へ'],
  4:[408,236,'衣装棚へ隠れる']
};
function prepareRun(firstTime=false) {
  state.room=3;state.x=320;state.y=248;state.dir='down';
  hunter=replay=null;
  step=0;
  Sound.play('');
  setMode('wait');
  later(.25,()=>{ fx('snap'); shake=.23; });
  later(.92,()=>{
    function run() {
      setMode('chase'); spawnHunter(); Sound.play('run');
      fx('scare');shake=.32;
      hunter.waiting=true;
    }
    if(firstTime) run();
    else menu('廊下を走る足音','二階の寝室の衣装棚まで逃げる。\n地下室の手前 → 玄関中央の階段 → 廊下の右奥 → 衣装棚\n\nShift で走る。赤い印の近くで Z。\n追跡直前から何度でも再挑戦できます。',[['走る',run]],null);
  });
}
function spawnHunter() {
  const [x,y,wait]=({3:[320,222,1.8],0:[614,234,1.35],6:[-6,270,1.3],4:[-8,280,1.24]})[state.room];
  hunter={x,y,begin:time+wait,pace:time+wait};
}
function runThrough() {
  if(state.room===3) go(0,575,250,'left');
  else if(state.room===0) go(6,50,262,'right');
  else if(state.room===6) go(4,45,278,'right');
  else hide();
}
function escapeDistance() {
  const [x,y]=escapePath[state.room];
  return Math.hypot(x-state.x,(y-state.y)*.76);
}
function pursue(dt) {
  if (hunter?.waiting) {
    if (!['up','down','left','right'].some(dir=>held.has(dir))) return;
    hunter.waiting=false;
    hunter.begin=hunter.pace=time+1.45;
  }
  if(!hunter || time<hunter.begin) return;
  const dx=state.x-hunter.x,dy=state.y-hunter.y;
  const dist=Math.max(1,Math.hypot(dx,dy));
  const speed=state.room===3?68:Math.max(90,151-caught*12);
  hunter.x+=dx/dist*speed*dt;hunter.y+=dy/dist*speed*dt;
  if(time>hunter.pace) {
    fx('knock',clamp(hunter.x/320-1,-1,1));hunter.pace=time+.37;
  }
  if(dist<24) {
    Sound.play('');fx('scare');fright=.9;shake=.5;
    caught++;setMode('dead');
    later(1.1,retry);
  }
}
function retry() {
  hunter=null;
  menu('見つかった','赤い印に近づいて Z。左右の移動だけでも、扉に手が届く。'+
      (caught>=2?'\n足音が少し遠ざかった。':''),
    [['追跡からやり直す',prepareRun],['タイトルへ',startTitle]],null);
}
function hide() {
  fx('snap');
  Sound.play('');
  hunter=null;
  setMode('wait');
  state.flags.hiding=true;
  later(.7,()=>fx('step',-.9));
  later(1.36,()=>fx('step',-.43));
  later(2,()=>fx('step',-.12));
  later(2.9,()=>say([['先生の声','……もういいよ。\n先生が迎えに来たよ。'],
    '声がする。扉の外だ。\nだけど、廊下の足音はまだこちらに向かっている。'],closetChoice));
}
function closetChoice() {
  menu('衣装棚の中','襟元が、誰かの息であたたかい。',
    [['紐を引いて外を見る',()=>{
      fx('scare');fright=.55;shake=.23;setMode('wait');
      later(.86,()=>say(['扉の隙間に、白い顔がぴったりと張り付いていた。\n……誰かが内側から、私の手を引いた。'],inside));
    }],['息を止める',inside]],null);
}
function inside() {
  Sound.play('low');
  say([['　','彩葉。こっち向いちゃ、だめ。'],
    ['彩葉','……紗名？　どうして、ここに……。'],
    ['紗名','あたし、まだ地下にいるよ。\nこのふたつの棚、奥でつながってるの。'],
    '壁に手を伸ばす。小さな指が、私の爪を叩いた。'],()=>{
    setMode('wait');
    answer(.24,()=>{
      fx('tape');
      state.flags.hiding=false;
      state.room=7;state.checkpoint='office';
      save();
      cut('二〇二六年　九月二十一日\n午後四時五十九分　　旧職員室',office);
    });
  });
}
function office() {
  clearScene();
  state.room=7;
  Sound.play('low');
  say([['彩葉','……ここでテープが切れてる。\n私、あのとき紗名の手を握ってたんだ。'],
    '机の左右に、十二年ぶんの捜索記録が積まれている。'],desk);
}
function desk() {
  const items=[['左の書類棚　捜索記録',records],['右の端末　修復した音声',files],
    ['録音機　テープを裏返す',lastTape]];
  if(state.flags.tag) items.push(['封筒　赤い靴の写真',()=>{
    fx('snap');
    say(['赤い靴が片方ずつ、別々の透明な袋に入っている。',
      ['写真の裏　先生の字','どちらも右足。\n一つは地下室、もう一つは二階の寝室で見つかりました。']],desk);
  }]);
  menu('旧職員室',state.flags.records?'捜索記録を読んだ。':'机の上のものを調べる。',items,null);
}
function records() {
  state.flags.records=true;
  say([['先生の手帳　2014年9月21日　16時58分','地下室に駆け下りた。鏡を叩いた。\n向こうの紗名も同じ場所を叩いていた。'],
    ['同日　16時59分','子どもたちを二階へ逃がした。鏡の向こうの私が紗名に手を伸ばした。\n衣装棚に隠れるよう叫んだ。あの子が扉を閉じるまで見た。'],
    ['同日　17時00分','衣装棚は空だった。鏡を壁から引き剥がした。\n後ろは煉瓦だった。手のひらの皮がずるりと剥けた。'],
    ['同日　17時03分','通報を済ませた同僚が、寝室で彩葉を保護した。\n彩葉は手を握ったまま「まだここにいる」と繰り返していた。'],
    ['同日　19時40分','救助隊が二つの衣装棚を解体。地下と二階の間に通路なし。\nどちらの背板にも、同じ形の小さな手の跡があった。'],
    ['2015年3月31日　閉鎖の日','捜索中に見つかった地下の亀裂。建て直しの予算は下りなかった。\n今日は六人とも戻ってきた。もう一度、同じ時刻に数えた。何も起きない。'],
    ['2026年9月20日　昨日','解体中、階段の石の中から録音機が出た。\n石を割った人は、継ぎ目ひとつなかったと言う。'],
    ['先生の手帳　最後の頁','裏面に、紗名の声。\n「先生、あたし、まだ四分しか待ってないよ」']],desk);
}
function files() {
  state.flags.files=true;
  say([['音声修復の記録','少女の数え声の裏に、ごく小さく別の声が重なる。\n二十九を二度言ったように聞こえるのは、二人いるため。'],
    ['彩葉','ずっと、私の癖だと思ってた。'] ],()=>{
    setMode('wait');
    const original=state.melody.length?state.melody:[0,2,3,1];
    original.forEach((k,i)=>later(.22+i*.32,()=>Sound.key(k)));
    later(.8+original.length*.32,()=>say(['この音。あの日、私がピアノで弾いた……。'],desk));
  });
}
function lastTape() {
  if(!state.flags.records) return say(['再生ボタンに付箋が貼ってある。',['先生の字','先に、左の棚の手帳を読んでください。']],desk);
  fx('tape');Sound.play('');
  say([['録音テープ　Ｂ面','彩葉。まだ、そこにいる？'],['彩葉','……いるよ。'],['録音テープ　Ｂ面','じゃあ、あのときの続きをしよう。\n今度は、あたしが数えるね。']],()=>{
    setMode('wait');
    later(.6,()=>{fx('knock',-.5);});
    later(1.25,()=>{fx('knock',0);});
    later(1.9,()=>{fx('knock',.5);});
    later(2.8,()=>{fx('snap');state.flags.officeShadow=true;});
    later(3.3,()=>cut('「いーち」\n\n声は、机の下から聞こえた。',ending));
  });
}
function ending() {
  Sound.play('mirror');
  cut('夕凪のかくれんぼ\n序章　　ふたつの二十九\n\n体験版　ここまで',startTitle,true);
}
function pause() {
  if(mode==='chase') {
    Sound.play('');
    const pausedAt=time;
    const resume=()=>{
      const elapsed=time-pausedAt;
      hunter.begin+=elapsed;
      hunter.pace+=elapsed;
      sceneTime+=elapsed;
      setMode('chase');
      Sound.play('run');
    };
    menu('一時停止','赤い印に近づき、Z で先へ進む。',[['逃げる',resume],['追跡からやり直す',prepareRun],['タイトルへ',startTitle]],resume);
  } else notebook();
}

// Atlas rectangles use the actual painted sprite bounds, not equal frame widths.
const feet=[
  [[122,16,174,322],[460,16,180,322],[807,16,178,322],[1150,16,175,322]],
  [[122,375,174,322],[456,375,190,318],[811,375,172,322],[1147,375,187,318]],
  [[123,738,172,332],[461,738,182,332],[811,738,173,332],[1149,738,179,332]]
];
const children=[
  [76,19,261,480],[445,7,260,493],[799,18,289,481],[1191,2,251,487],
  [84,513,247,503],[441,518,243,500],[805,519,245,499],[1182,495,267,523]
];
const rooms=[];
function makeFrames() {
  for (let n=0;n<8;n++) {
    const c=document.createElement('canvas');
    c.width=640;c.height=360;
    const draw=c.getContext('2d');
    draw.imageSmoothingQuality='high';
    draw.drawImage(n<4?art.house:art.annex,2+(n%2)*836,2+(n%4>=2?471:0),832,466,0,0,640,360);
    rooms.push(c);
  }
}
function light(x,y,r,color) {
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');
  ctx.fillStyle=g;
  ctx.fillRect(x-r,y-r,r*2,r*2);
}
function shade(color) {
  ctx.fillStyle=color;
  ctx.fillRect(0,0,640,360);
}
function drawSprite(img,rect,x,y,h,flip=false,alpha=1) {
  const w=Math.round(h*rect[2]/rect[3]);
  ctx.save();ctx.globalAlpha=alpha;
  ctx.translate(Math.round(x),Math.round(y));
  if(flip) ctx.scale(-1,1);
  ctx.fillStyle='#09061365';
  ctx.beginPath();ctx.ellipse(0,-2,w*.47,4,0,0,Math.PI*2);ctx.fill();
  ctx.imageSmoothingEnabled=true;
  ctx.drawImage(img,...rect,-Math.round(w/2),-h,w,h);
  ctx.restore();
}
function girl(x,y,dir,walk,alpha=1) {
  const row=dir==='up'?2:dir==='down'?0:1;
  const bounce=(walk%2 ? 1 : Math.round(Math.sin(time*2)*.55));
  drawSprite(art.iroha,feet[row][walk],x,y,72+bounce,dir==='left',alpha);
}
function child(id,x,y,alpha=1,h=71) {
  drawSprite(art.cast,children[id],x,y,h+Math.round(Math.sin(time*2+id)*.64),false,alpha);
}
function markPoint(x,y,active,danger=false) {
  const c=danger?'#ff4b39':'#ffde8d';
  const s=active?4:2;
  const v=y+Math.round(1.4*Math.sin(time*3+x));
  ctx.save();
  ctx.globalAlpha=active?1:.68+.22*Math.sin(time*3.1+x);
  light(x,v,active?17:9,danger?'#ff162eac':'#ffbc4b8a');
  ctx.fillStyle=c;
  ctx.fillRect(x-s,v,s*2+1,1);ctx.fillRect(x,v-s,1,2*s+1);
  ctx.fillStyle='#fffadc';ctx.fillRect(x-1,v-1,3,3);
  ctx.restore();
}
function edgeLabel(label,x,y) {
  ctx.save();
  ctx.font='bold 12px sans-serif';
  ctx.textAlign='center';
  const width=ctx.measureText(label).width+16;
  ctx.fillStyle='#080814c9';ctx.fillRect(x-width/2,y-14,width,22);
  ctx.fillStyle='#fff1ce';ctx.fillText(label,x,y+1);
  ctx.restore();
}
function ambience(room) {
  if(room===0) {
    ctx.save();
    ctx.translate(438,87);
    ctx.rotate(state.flags.key?0:Math.sin(time*3.1)*.19);
    ctx.drawImage(rooms[0],427,88,22,41,-11,0,22,41);
    ctx.restore();
  }
  if(room===1 && state.flags.emptyFrame) {
    ctx.fillStyle='#180e1b';
    ctx.beginPath();ctx.ellipse(484,54,30,39,0,0,Math.PI*2);ctx.fill();
  }
  if(room===1 && pianoLit>=0) {
    const x=106+18*pianoLit;
    light(x,143,21,'#ffc65ec5');
    ctx.fillStyle='#fff8ae';ctx.fillRect(x-2,138,5,6);
  }
  if(room===3 && state.flags.wiped) {
    ctx.save();
    ctx.beginPath();ctx.rect(282,64,80,134);ctx.clip();
    if(state.flags.twin && !state.found.includes(5)) child(5,339,189,.8,55);
    if(state.found.includes(5) && !hunter) {
      if (state.checkpoint==='run' || queue.length<=2) child(7,311,193,.75,110);
      child(6,335,194,.96,55);
    } else if(!hunter) girl(320+(state.x-320)*.64,192,'down',step,.68);
    if(echoLight>0) light(321,154,68,'#95defd88');
    ctx.restore();
  }
  if(room===7 && state.flags.officeShadow) child(7,329,342,.92,128);
  if(room===5 && state.flags.picture) {
    if(state.found.includes(1)) {
      ctx.save();
      ctx.translate(225,110);ctx.rotate(-.095);
      ctx.drawImage(rooms[5],179,71,91,79,-45,-39,91,79);
      ctx.restore();
    } else if(!actor || actor.hidden) child(1,240,135,.7,28);
  }
  if(time<idle+9 || room!==4 || reduced || state.checkpoint==='run') return;
  child(5,406,183,.25,55);
}
function paintPeople(room) {
  const people=[];
  if (room===0 && mode!=='chase' && state.checkpoint!=='run') {
    state.found.forEach((id,n)=>people.push({id,x:waitingPlaces[n],y:257}));
  }
  if (room===3 && state.found.includes(5) && state.checkpoint!=='run') {
    for (const [n,id] of state.found.entries()) people.push({id,x:[72,144,216,428,500,572][n],y:298});
  }
  if (actor && !actor.hidden) people.push(actor);
  if (hunter) {
    const p=room===3?1:clamp(1-(hunter.begin-time)/1.3,0,1);
    people.push({id:7,x:hunter.x+Math.sin(time*26)*2,y:hunter.y,h:112,alpha:p});
  }
  if (replay) people.push({...replay,ghost:true});
  people.push({x:state.x,y:state.y,hero:true});
  for (const person of people.sort((a,b)=>a.y-b.y)) {
    if (person.hero) girl(person.x,person.y,state.dir,step);
    else if (person.ghost) girl(person.x,person.y,person.dir,person.step,.38);
    else child(person.id,person.x,person.y,person.alpha,person.h);
  }
}
function paint() {
  if(mode==='title'||mode==='loading'||mode==='cut') return;
  const room=state.room;
  ctx.save();
  if(shake>0 && !reduced) ctx.translate(Math.round(Math.random()*6-3),Math.round(Math.random()*4-2));
  ctx.drawImage(rooms[room],0,0);
  ambience(room);
  if(!reduced) {
    for(let i=0;i<33;i++) {
      const x=(i*139+time*3)%640, y=(i*77+time*6)%360;
      ctx.fillStyle='rgba(255,237,167,'+(.21+.2*Math.sin(i*.3+time))+')';
      ctx.fillRect(x,y,1.5,1.5);
    }
  }
  if (room!==7) paintPeople(room);
  if(hunter) {
    const g=ctx.createRadialGradient(state.x,state.y-28,44,state.x,state.y-28,410);
    g.addColorStop(0,'#16082425');g.addColorStop(1,'#11061cd4');
    ctx.fillStyle=g;ctx.fillRect(0,0,640,360);
    light(hunter.x,hunter.y-58,85,'#c214392e');
  }
  if(room===7) {
    shade('#02091942');
    light(388,134,107,'#ffa43835');
    if(echoLight>0) light(311,106,135,'#fb983daa');
    if(mode==='knock') light(322,164,72,'#ffc36346');
  }
  const g=ctx.createRadialGradient(320,178,152,320,178,385);
  g.addColorStop(0,'transparent');g.addColorStop(1,'#03021c9e');
  ctx.fillStyle=g;ctx.fillRect(0,0,640,360);
  if(state.flags.hiding) {
    ctx.fillStyle='#03020b';ctx.fillRect(0,0,640,167);ctx.fillRect(0,179,640,181);
    shade('#090315aa');
  }
  if(mode==='play') {
    const item=nearby();
    for(const p of points()) {
      markPoint(p[0],p[1]-15,p[2]===item?.[2]);
    }
    if(exits[room].left!==undefined) edgeLabel('◀ '+locations[exits[room].left],52,283);
    if(exits[room].right!==undefined) edgeLabel(locations[exits[room].right]+' ▶',590,283);
    $('prompt').textContent=item?'Z　'+item[2]:'';
    $('roomName').style.opacity=time<labelUntil?1:0;
  } else if(mode==='chase') {
    const [x,y,label]=escapePath[room];
    markPoint(x,y-18,true,true);
    edgeLabel('▼ '+label,x,y-42);
    if (hunter.waiting) $('goal').textContent='↓　手前の扉へ　　Shift で走る　　赤い印で Z';
    else $('goal').textContent=escapeDistance()<62?'Z　'+label:'走れ　　'+label;
  } else if(mode==='knock') $('prompt').textContent='Z　机を叩く　　'+state.knocks.length+' / 3';
  if(doorShade>0) shade('rgba(3,3,10,'+Math.min(doorShade*3.1,1)+')');
  if(flicker>0) {
    shade('#040419a1');child(7,405,163,.94,109);
  }
  if (fright>0) {
    shade('#180013dc');
    ctx.drawImage(art.cast,1191,501,240,207,1,-22,638,547);
    shade('#b3132f30');
  }
  ctx.restore();
}
function move(dt) {
  const horizontal=Number(held.has('right'))-Number(held.has('left'));
  const vertical=Number(held.has('down'))-Number(held.has('up'));
  const run=held.has('shift');
  const speed=(run?211:116)*dt/(horizontal && vertical?Math.SQRT2:1);
  if(horizontal || vertical) {
    state.dir=horizontal?(horizontal>0?'right':'left'):(vertical>0?'down':'up');
    state.x=clamp(state.x+horizontal*speed,22,618);
    state.y=clamp(state.y+vertical*speed,floor[state.room],332);
    const old=stride;
    stride+=speed/14;
    if (Math.floor(stride/2)!==Math.floor(old/2)) fx('step',(state.x-320)/540);
    step=Math.floor(stride)%4;idle=time;
    if (mode==='play') {
      const door=exits[state.room];
      if(state.x<=22 && horizontal<0 && door.left!==undefined) {
        if(state.room===5) go(0,320,236,'down');
        else go(door.left,580,274,'left');
        return;
      }
      if(state.x>=618 && horizontal>0 && door.right!==undefined) {
        go(door.right,60,274,'right');
        return;
      }
      if(state.room===5 && state.trail.length<1200 && time>=nextFootprint) {
        state.trail.push([Math.round(state.x),Math.round(state.y),state.dir,step]);
        nextFootprint=time+.05;
      }
    }
  } else step=0;
  if(mode==='play' && actor && actor.id===1) {
    if(Math.abs(state.x-225)>68 && actor.hidden) {actor.hidden=false;fx('step');}
    if(!actor.hidden && time-idle>.24) {
      const dx=state.x-actor.x,dy=state.y-actor.y;
      const dist=Math.hypot(dx,dy);
      if(dist>33) {actor.x+=dx/dist*103*dt;actor.y+=dy/dist*103*dt;}
    }
  }
  if(mode==='chase') {
    if(state.room===6 && state.trail.length) {
      const i=Math.floor((time-sceneTime)*20);
      if(i<state.trail.length) {
        const [x,y,dir,s]=state.trail[i];replay={x,y,dir,step:s};
      } else replay=null;
    }
    pursue(dt);
  }
}
function frame(now) {
  const dt=Math.min((now-lastTime)/1000,.05);
  lastTime=now;
  if(!document.hidden) {
    time+=dt;
    for (const timer of timers.slice()) {
      if(time<timer.due || !timers.includes(timer)) continue;
      timers.splice(timers.indexOf(timer),1);
      timer.fn();
    }
    if(mode==='play'||mode==='chase') move(dt);
    if(mode==='talk') {
      if(typing<currentLine.length) {
        const old=Math.floor(typing);
        typing=Math.min(currentLine.length,typing+dt*(held.has('shift')?180:39));
        if(old!==Math.floor(typing) && Math.floor(typing)%3===1) fx('text');
        $('bodyText').textContent=currentLine.slice(0,Math.floor(typing));
        $('more').hidden=typing<currentLine.length;
      } else if(held.has('shift') && time-eventTime>.5) nextLine();
    }
    fright-=dt;shake-=dt;doorShade-=dt;flicker-=dt;echoLight-=dt;
    $('stamp').textContent=time<saveUntil?lastStamp:'';
    paint();
  }
  requestAnimationFrame(frame);
}
const directions={arrowup:'up',arrowdown:'down',arrowright:'right',arrowleft:'left',w:'up',s:'down',a:'left',d:'right'};
function press(key) {
  const accept=['z','enter',' '].includes(key);
  const back=key==='x'||key==='escape';
  const dir=directions[key];
  if(mode==='talk' && accept) advance();
  else if(mode==='cut' && accept && time-eventTime>.18) command();
  else if(mode==='knock' && accept) knock();
  else if(mode==='menu'||mode==='title') {
    if(mode==='menu' && back && cancel) { fx('tick');cancel(); }
    else if(accept) menuItems[selected]?.click();
    else if(mode==='menu' && $('panel').classList.contains('keys') && menuItems.length===5 && /^[1-5]$/.test(key)) menuItems[Number(key)-1].click();
    else if(dir) {
      fx('tick');
      const n={left:-1,right:1,up:-2,down:2}[dir];
      if(mode==='menu' && menuMove && menuMove(n)) return;
      let i=selected;
      do {i=(i+Math.sign(n)+menuItems.length)%menuItems.length;} while(menuItems[i].disabled && i!==selected);
      select(i);
    }
  } else if(mode==='play'||mode==='chase') {
    if(back) pause();
    else if(accept && mode==='play') interact();
    else if(accept && escapeDistance()<62) runThrough();
    else if(key==='h' && mode==='play') hint(explore);
  }
}
function soundLabel() { $('mute').textContent=Sound.muted?'消音中':'音あり'; }
function soundToggle() {Sound.unlock();Sound.toggle();soundLabel();fx('tick');}
async function full() {
  try {
    if(document.fullscreenElement) await document.exitFullscreen();
    else await $('frame').requestFullscreen();
  } catch {status('ブラウザの全画面表示をお使いください');}
}
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'元の表示':'全画面';});
document.addEventListener('keydown',event=>{
  if(!loaded||event.ctrlKey||event.metaKey||event.altKey) return;
  const key=event.key.toLowerCase();
  if(!directions[key] && !['z','x','h','m','f','enter',' ','shift','escape','1','2','3','4','5'].includes(key)) return;
  if (event.target.id==='back' && key==='enter') return;
  event.preventDefault();
  if(event.repeat) return;
  Sound.unlock();
  if(key==='m') {soundToggle();return;}
  if(key==='f') {full();return;}
  held.add(directions[key]||key);
  press(key);
});
document.addEventListener('keyup',e=>{
  const key=e.key.toLowerCase();
  held.delete(directions[key]||key);
});
window.addEventListener('blur',()=>{held.clear();if(mode==='chase')pause();});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden) Sound.suspend();
  else if(mode!=='title') Sound.unlock();
});
$('mute').onclick=soundToggle;
$('full').onclick=full;
$('words').onclick=()=>press('z');
$('cut').onclick=()=>press('z');
$('screen').onclick=()=>{if(mode==='knock')knock();};
let lastTime=performance.now();
async function boot() {
  soundLabel();setMode('loading');
  $('titleMenu').textContent='読み込み中…';
  try {
    await Promise.all(['cover','house','annex','iroha','cast'].map(async key=>{
      const img=new Image();
      img.src='yunagi/'+key+'.png';
      await img.decode();
      art[key]=img;
    }));
    makeFrames();loaded=true;startTitle();requestAnimationFrame(frame);
  } catch {
    $('titleMenu').textContent='画像を読み込めません。ファイル一式をご確認ください。';
  }
}
boot();
