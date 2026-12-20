'use strict';
// 部屋の寸法、家具の位置と当たり判定。座標は絵の下辺中央。１ドットは人物と同じ。
// id は調べた回数を保存する名前。見た目は同じでも別の id を指定できる。
const House=(()=>{
 const rooms={},assets={};
 for(const key of 'boards panel column runner hem tapestry red blue open empty book glass landing'.split(' '))assets[key]='house/'+key+'.png';
 const add=(key,name,w,h,rug,tone,items)=>rooms[key]={key,name,w,h,rug,tone,items};
 function obj(key,x,y,w,d,name,id=key,extra={}){
    if(!['down','out','post'].includes(key))assets[key]='house/'+key+'.png';
    return {key,id,x,y,w,d,name,...extra}
 }
 const notebook=(x,y)=>obj('notebook',x,y,22,16,'自由帳','notebook',{kind:'notebook'});
 const windowAt=(x)=>obj('window',x,89,26,0,'窓','window'+x,{wall:true});
 const door=(x,where,name)=>obj('door',x,98,21,2,name,where,{to:where});
 const back=(x,b,to,name)=>obj('out',x,b,30,0,name,'out',{to,exit:true});
 const plant=(x,y)=>obj('hydra',x,y,13,11,'あじさい','hydra'+x);
 const fern=(x,y)=>obj('fern',x,y,10,10,'鉢植え','fern'+x);
 const bench=(x,y)=>obj('bench',x,y,31,13,'長椅子','bench'+x);
 const frame=(x,key='art')=>obj(key,x,56,18,0,'額縁',key+x,{wall:true});
 // 机と自由帳は１階と通路の先だけ。２階廊下に机は置かない。
 // 同じ階段なので、左壁からの位置と通れる幅は上下階で共有する。
 const stairX=46,passage=17;
 const meet={x:143,y:207,id:'sana',name:'さな',w:8,d:9};
 add('foyer','１階　玄関ホール',352,242,null,'#604030',[
   obj('stairs',stairX,121,23,26,'２階へ','stairs',{to:'hall',stair:true}),
   obj('mirror',104,109,20,11,'姿見'),
   door(176,'playroom','居間'),
   obj('clock',241,110,14,12,'振り子時計'),
   windowAt(301),
   bench(98,210),obj('bag',110,210,10,12,'ランドセル','bag',{lift:16}),
   plant(300,210),
   obj('out',176,242,26,0,'玄関の扉','entrance',{exit:true})
 ]);
 add('hall','２階　廊下',448,198,'runner','#273842',[
   windowAt(stairX),door(104,'study','書斎'),frame(164,'blossom'),
   door(224,'guest','客室'),frame(284,'land'),door(344,'music','音楽室'),
   windowAt(398),
   obj('down',stairX,198,23,0,'１階へ','down',{exit:true,to:'foyer',stair:true})
 ]);
 add('guest','２階　客室',312,219,'blue','#243453',[
   frame(46),frame(116,'blossom'),windowAt(183),
   obj('bed',46,147,23,46,'左のベッド','bedL'),obj('lamp',81,117,10,12,'読書灯'),
   obj('bed',116,147,23,46,'右のベッド','bedR'),
   obj('book',114,148,10,7,'絵本','storyBook',{lift:16}),
   obj('wardrobe',259,111,25,14,'クローゼット'),
   plant(45,195),back(156,219,'hall','廊下へ')
 ]);
 add('study','２階　書斎',282,215,'tapestry','#364039',[
   obj('books',49,106,32,9,'はしごのある本棚','books',{hide:true}),
   obj('shelf',114,106,32,9,'本棚','shelf',{hide:true}),
   windowAt(183),
   obj('globeStand',185,141,15,14,'地球儀','globe',{hide:true}),
   obj('chest',48,188,23,14,'戸棚','chest',{hide:true}),obj('bin',88,189,6,7,'くずかご'),
   back(141,215,'hall','廊下へ')
 ]);
 add('music','２階　音楽室',306,223,'red','#662e31',[
   frame(65,'portrait'),windowAt(126),
   obj('piano',65,132,34,27,'グランドピアノ','piano',{hide:true}),
   obj('stool',65,162,15,10,'演奏用の椅子'),
   obj('gram',178,119,17,13,'蓄音機'),obj('strings',268,130,20,13,'チェロとバイオリン'),
   obj('screen',249,196,37,9,'屏風','fold',{hide:true}),
   back(153,223,'hall','廊下へ')
 ]);
 add('playroom','１階　居間',286,236,'tapestry','#574833',[
   windowAt(46),frame(103,'land'),windowAt(171),frame(235,'fruit'),
   obj('tv',103,117,32,16,'テレビ'),fern(44,119),
   obj('coffee',103,162,24,14,'ローテーブル'),
   obj('sofa',103,207,43,21,'ソファ'),obj('floorlamp',41,197,9,9,'フロアランプ'),
   obj('chest',235,120,23,14,'戸棚'),obj('radio',225,120,9,7,'ラジオ','radio',{lift:38}),
   back(177,236,'foyer','玄関ホールへ')
 ]);
 // 鏡の奥。zones は床の輪郭 [左端,奥,右端,手前]。何もない範囲は黒く、歩けない。
 function other(id,name,w,h,tone,items,zones=null){
    add(id,name,w,h,null,tone,items);Object.assign(rooms[id],{shadow:true,zones})
 }
 const go=(x,to,name,k='oakDoor')=>obj(k,x,98,20,3,name,to,{to});
 const wall=(key,x,y,w,id,name)=>obj(key,x,y,w,0,name,id,{wall:true});
 const light=x=>wall('bracket',x,69,10,'sconce'+x,'壁の燭台');
 const win=x=>wall('mist',x,94,21,'mist'+x,'磨りガラス');
 // 西・東の開口部。xは外壁、yは通過できる帯の中心。横から入ると手前の間が見える。
 const side=(x,y,to,name,side=x?'right':'left')=>({key:'side',id:to,x,y,to,name,side,w:9,d:0,flat:true,exit:false});
 const up=(x,to)=>obj('stairs',x,121,23,25,'上り階段','stairs',{to,stair:true});
 const down=(x,h,to)=>obj('down',x,h,23,0,'下り階段','down',{exit:true,to,stair:true});
 for(const k of 'cap passWall nightWall flagstone parquet littleKey'.split(' '))assets[k]='house/'+k+'.png';
 // １階。短い通路を抜けると食堂、階段室、応接間の扉を一度に見渡せる。
 other('passage','石の通路',222,359,'#242238',[
    go(163,'atrium','奥の扉'),light(123),
    back(57,359,'foyer','玄関へ')
 ],[[108,96,222,245],[0,172,222,245],[0,172,114,359]]);
 other('atrium','１階　広間',372,231,'#342834',[
    go(50,'supper','食堂'),light(119),go(186,'pantry','階段室'),light(253),go(320,'parlor','応接間'),
    obj('cap',162,118,10,7,'緑の帽子','cap',{flat:true}),
    obj('pew',64,178,29,11,'長椅子','pew'),notebook(310,175),
    back(186,231,'passage','石の通路へ')
 ]);
 other('parlor','１階　応接間',254,221,'#442738',[
    light(51),wall('portrait',126,72,19,'portrait','肖像画'),win(205),
    obj('shelf',48,119,25,12,'本棚','stories'),
    obj('sofa',127,136,36,14,'ソファ','parlorSofa'),
    obj('gram',208,150,15,13,'蓄音機','parlorGram'),
    back(128,221,'atrium','広間へ')
 ]);
 other('supper','１階　食堂',308,297,'#422132',[
    win(62),win(246),wall('plaque',154,73,23,'menuCard','献立'),
    ...[0,1,2].flatMap(i=>[
      {key:'place',seat:i,id:'seat'+i,x:77+77*i,y:208,w:23,d:48,name:'人形'},
      {key:'plate',plate:i,id:'plate'+i,x:77+77*i,y:208,w:23,d:23,name:'皿',flat:true}
    ]),
    obj('littleKey',154,253,9,8,'小さな鍵','floorKey',{flat:true}),
    back(154,297,'atrium','広間へ')
 ]);
 other('pantry','１階　階段室',160,193,'#342835',[
    up(51,'upper'),light(116),back(111,193,'atrium','広間へ')
 ]);
 // ２階。左の窓を通って右の扉へ。奥の寝室までは曲がり角も脇道もない。
 other('upper','２階　踊り場',382,217,'#222339',[
    down(51,217,'pantry'),light(44),
    wall('wardrobe',112,96,25,'veil','クローゼット'),
    wall('land',193,64,22,'landscape','風景画'),light(265),go(328,'east','渡り廊下'),
    back(325,217,'vest','３階へ続く扉')
 ]);
 other('vest','２階　階段室',175,208,'#372e37',[
    obj('oakDoor',87,98,20,3,'３階への扉','three'),light(137),
    back(87,208,'upper','踊り場へ')
 ]);
 other('east','２階　渡り廊下',872,211,'#16213a',[
    light(53),win(146),wall('blossom',245,63,14,'floral','押し花'),win(345),
    light(445),wall('portrait',549,72,19,'portrait','肖像画'),win(649),light(719),
    go(790,'sick','寝室'),back(63,211,'upper','踊り場へ')
 ],[[0,96,872,179],[0,163,128,211]]);
 other('sick','２階　寝室',268,233,'#362433',[
    obj('bed',54,154,23,44,'ベッド','linen'),win(54),light(126),
    obj('chest',125,123,20,11,'引き出し','drawer'),
    go(207,'duty','奥の小部屋','door'),notebook(222,184),
    back(146,233,'east','廊下へ')
 ]);
 other('duty','２階　奥の小部屋',256,216,'#362534',[
    wall('plaque',64,94,39,'uniform','黒い服'),
    light(127),win(205),
    obj('bed',206,154,23,46,'寝台','cot'),
    obj('book',207,155,10,7,'日誌','diary',{lift:23}),
    obj('stool',46,166,15,10,'腰掛け','dutySeat'),
    back(128,216,'sick','寝室へ')
 ]);
 // 庭側の渡り廊下。上端の階段を昇るまで二階のまま。
 // 三階には三つの色ガラス。どの部屋から回ってもよい。
 rooms.vest.items[0].to='spine';
 rooms.vest.items[0].name='渡り廊下';
 const art=(id,x,y,w,h,d,name)=>({key:id,id,x,y,w:w/2,h,d,art:true,name,wall:!d});
 other('spine','２階　渡り廊下の奥',352,524,'#182136',[
    up(296,'rose'),back(55,524,'vest','階段室へ')
 ],[[240,96,352,358],[0,269,352,358],[0,269,110,524]]);
 other('rose','３階　西の大窓',416,277,'#262337',[
    light(107),art('westRose',198,98,128,90,0,'ステンドグラス'),light(289),
    go(53,'basin25','水の音がする部屋'),up(359,'court'),
    side(0,192,'toys25','おもちゃの部屋'), side(416,178,'time25','時計の部屋'),
    notebook(93,165),down(296,277,'spine')
 ],[[0,96,416,231],[236,184,356,277]]);
 other('toys25','３階　おもちゃの部屋',348,264,'#482637',[
    light(45),art('toySong',159,87,138,56,0,'汽車の絵'),light(282),
    art('rockHorse',61,157,58,50,18,'木馬'),art('sailBoat',257,206,48,39,17,'帆船'),
    art('toyDrum',88,237,28,24,14,'太鼓'),art('skyBox',190,145,50,38,16,'星のオルゴール'),
    side(348,192,'rose','大窓へ')
 ]);
 other('time25','３階　時計の部屋',252,243,'#3a2936',[
    light(48),art('brassSun',130,116,43,86,16,'振り子時計'),light(199),
    side(0,178,'rose','大窓へ'),obj('pew',195,201,29,11,'長椅子','pew')
 ]);
 other('basin25','３階　水盤の間',283,231,'#152944',[
    light(47),win(121),light(201),
    art('wellMoon',120,149,80,52,17,'水盤'),side(283,155,'watch25','水道管の続く廊下'),
    back(61,231,'rose','大窓へ')
 ]);
 const panes=(n,offset,gap)=>Array.from({length:n},(_,i)=>art('eyePane'+i,offset+i*gap,94,74,84,0,'窓'));
 other('watch25','３階　水道の廊下',766,202,'#1a2036',[
    side(0,155,'basin25','水盤の間'),...panes(5,113,131),art('grate',705,147,36,38,12,'水抜きのハンドル')
 ]);
 // 四階　窓の裏手に回る。雨戸の奥の隠し部屋は先に見てもいい。
 other('court','４階　夕映えの回廊',448,282,'#422636',[
    side(0,162,'twins25','鏡の扉'),win(66),light(123),
    art('lockWindow',215,97,124,90,0,'庭に面した窓'),light(304),
    side(448,161,'run25','玄関へ'),notebook(364,145),
    down(359,282,'rose')
 ],[[0,96,448,216],[284,189,416,282]]);
 other('twins25','４階　鏡の扉',270,228,'#302239',[
    light(49),art('twins',133,97,86,80,0,'双子の扉'),light(216),
    side(270,162,'court','回廊へ')
 ]);
 other('run25','４階　ガラスの廊下',1192,210,'#231c32',[
    side(0,160,'court','回廊へ'),...panes(8,80,148),side(1192,160,'porch25','玄関へ'),
    obj('chest',418,145,22,15,'棚','broken1'),obj('chest',759,201,22,17,'棚','broken2')
 ]);
 other('porch25','４階　もうひとつの玄関',352,252,'#352432',[
   side(0,160,'run25','ガラスの廊下へ'),light(32),
   art('lastGlass',116,96,112,90,0,'大きな姿見'),light(212),go(280,'outside25','玄関の扉'),
   back(98,252,'dressing25','鏡台のある部屋へ')
 ]);
 // 玄関の扉は外へのイベント専用。通常の部屋接続から外す。
 const exit25=rooms.porch25.items.find(o=>o.id==='outside25');
 delete exit25.to;exit25.threshold=true;
 other('dressing25','４階　鏡台のある部屋',246,224,'#3c2844',[
   go(98,'porch25','玄関へ'),light(43),art('etching25',164,81,60,55,0,'銅版画'),
   art('handGlass',213,147,38,30,14,'手鏡'),obj('pew',55,193,29,11,'長椅子','pew')
 ]);

 for(const r of Object.values(rooms))r.floor={'２':2,'３':3,'４':4}[r.name[0]]||1;
 function active(o,s){
   if(o.id==='cap'&&s)return !s.dusk?.cap;
   if(o.id==='floorKey'&&s)return !!s.dusk?.turned&&!s.dusk.key&&!s.dusk.gone;
   return true
 }
 for(const m of Object.values(rooms)){
    for(const o of m.items)o.room=m.key;
    m.solid=m.items.filter(o=>o.id!=='smallChair'&&!o.track&&!o.flat&&!o.wall&&!o.exit&&!o.lift);
 }
 function blocked(m,x,y){
    if(x<19||x>m.w-19||y<104||y>m.h-7)return true;
    if(m.zones&&!m.zones.some(([l,t,r,b])=>x>=l+16&&x<=r-16&&y>=t+7&&y<=b-7))return true;
    return m.solid.some(o=>Math.abs(o.x-x)<o.w+6&&y>o.y-o.d-4&&y<o.y+5)
 }
 function distance(p,o){
   const ax=Math.abs(o.x-p.x);
   if(o.side)return Math.hypot(Math.max(0,ax-8),Math.max(0,Math.abs(o.y-p.y)-14));
   if(o.id==='westRose'&&p.y>142)return Infinity;
   // 調べる距離の基準を、椅子は背もたれ、料理は机の手前の縁に分ける。
   if(o.seat!=null){
     if(p.y>o.y-51||ax>30)return Infinity;
     return Math.hypot(Math.max(0,ax-13),o.y-50-p.y)
   }
   if(o.plate!=null){
     if(p.y<o.y-22||ax>35)return Infinity;
     return Math.hypot(Math.max(0,ax-23),Math.max(0,p.y-o.y))
   }
   const behindDesk=o.key==='window'&&rooms[o.room].items.some(item=>item.kind==='notebook'&&item.x===o.x);
   const edge=o.art?113:o.y===56||behindDesk?139:126;
   return Math.hypot(Math.max(0,Math.abs(o.x-p.x)-o.w),o.wall?Math.max(0,p.y-edge):Math.max(0,p.y-o.y,o.y-o.d-p.y))
 }
 function near(m,p,s){
   let choice=null,best=1e3;
   for(let o of m.items){
     if(!active(o,s))continue;
     if(o.id==='outside25'&&p.y>128)continue;
     if(o.stair&&(Math.abs(p.x-o.x)>passage||!o.exit&&p.y<o.y))continue;
     let d=distance(p,o);
     if(d>23)continue;
     const tx=o.x-p.x,ty=(o.wall?99:o.y-o.d*.5)-p.y;
     const dot={up:-ty,down:ty,left:-tx,right:tx}[p.dir];
     // 同じ窓の手前に物がある場合、正面は家具、離れた位置からは窓。
     const front=o.kind==='notebook'&&Math.abs(tx)<=o.w+1&&p.y>=o.y&&d<=20;
     const behind=o.wall&&p.dir==='up'&&Math.abs(tx)<=o.w&&m.solid.some(item=>
       Math.abs(item.x-o.x)<15&&p.y>=item.y+(item.kind==='notebook'?21:11));
     const seatMatch=o.seat!=null&&(p.dir!=='up'||s.dusk?.pick!=null);
     const portrait=o.id.startsWith('art')&&o.wall&&p.dir==='up'&&Math.abs(tx)<30&&p.y<=130;
     const board=o.wall&&Math.abs(tx)<o.w+2&&p.dir==='up'&&p.y<130;
     const score=board&&o.id==='menuCard'?-16:seatMatch?-15+Math.abs(tx)/100:portrait?-15:front?-3:o.lift&&Math.abs(tx)<=o.w+2&&dot>=0?-2:behind?-1:d+(dot<0?11:0)+(o.wall?10:0);
     if(score<best){best=score;choice=o}
   }
   return choice
 }
 function hit(m,x,y,images,s){
   return m.items.filter(o=>{
     if(!active(o,s))return false;
     if(o.side)return Math.abs(x-o.x)<=25&&Math.abs(y-o.y)<=31;
     if(o.id==='safeLight'&&Math.abs(o.x-x)<=15&&y>=o.y&&y<=o.y+21)return true;
     if(o.art)return Math.abs(x-o.x)<=o.w+4&&y>=o.y-o.h-3&&y<=o.y+4;
     if(o.key==='down')return Math.abs(x-o.x)<images.landing.width/2+2&&y>=o.y-20&&y<=o.y+24;
     if(o.seat!=null)return Math.abs(o.x-x)<=16&&y>=o.y-69&&y<o.y-35;
     if(o.plate!=null)return Math.abs(o.x-x)<=24&&y>=o.y-35&&y<=o.y+3;
     if(o.id==='cap')return Math.abs(o.x-x)<14&&y>=o.y-14&&y<=o.y+6;
     if(o.id==='floorKey')return Math.abs(o.x-x)<=17&&Math.abs(o.y-6-y)<=15;
     if(o.id==='uniform')return Math.abs(x-o.x)<=41&&y>=9&&y<97;
     if(o.id==='menuCard')return Math.abs(x-o.x)<=24&&y>=24&&y<76;
     if(o.id==='veil')return Math.abs(x-o.x)<=29&&y>=24&&y<100;
     const im=images[o.key],h=o.exit?32:im.height,w=o.exit?o.w:im.width/2;
     const bottom=o.y-(o.lift||0)+(o.flat?17:0);
     return Math.abs(x-o.x)<w+3&&y>bottom-h-3&&y<bottom+(o.exit?36:4)
   }).sort((a,b)=>(b.lift||0)-(a.lift||0)||b.y-a.y)[0]
 }
 function look(m,s,o){
   let v=s.examined[m.key+'/'+o.id]||0;
   if(o.key==='wardrobe'&&o.id!=='veil'&&(s.found||s.opened))return 'open';
   if(o.key==='chest'&&v%2)return 'empty';
   const d=s.dusk;
   if(!d)return o.key;
   if(o.id==='drawer'&&d.seen['sick/drawer']%2)return 'empty';
   return o.key
 }
 return {meet,rooms,assets,blocked,near,hit,distance,look,active}
})();
