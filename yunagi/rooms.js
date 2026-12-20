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
   windowAt(301),notebook(301,131),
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
   obj('book',114,147,10,7,'絵本','storyBook',{lift:15}),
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
 const pew=(x,y)=>obj('pew',x,y,38,16,'長椅子','pew'+x);
 const up=(x,to)=>obj('stairs',x,121,23,25,'上り階段','stairs',{to,stair:true});
 const down=(x,h,to)=>obj('down',x,h,23,0,'下り階段','down',{exit:true,to,stair:true});
 for(const k of ('cap passWall nightWall flagstone parquet emptySeat table face0 face1 face2 littleKey shade').split(' '))assets[k]='house/'+k+'.png';
 other('passage','石の通路',222,451,'#242238',[
    go(163,'atrium','奥の扉'),light(123),
    back(57,451,'foyer','玄関へ')
 ],[[108,96,222,310],[0,235,222,310],[0,235,114,451]]);
 other('atrium','１階　吹き抜け',642,269,'#233642',[
    go(64,'west','西廊下'),light(109),win(212),
    wall('lily',314,94,25,'lily','百合の窓'),win(416),
    wall('plaque',502,73,25,'plan','案内板'),obj('openGate',580,98,31,3,'崩れた表階段','ruin'),
    pew(192,211),notebook(421,207),
    back(314,269,'passage','石の通路へ')
 ],[[0,96,642,188],[143,160,487,269]]);
 other('west','１階　西廊下',636,214,'#2d222e',[
   go(57,'supper','食堂'),light(111),wall('art',183,65,17,'fruitFrame','静物画'),
   go(272,'parlor','応接室'),win(381),go(480,'pantry','配膳室','door'),
   obj('coat',603,118,11,10,'コート掛け'),back(573,214,'atrium','吹き抜けへ')
 ],[[0,96,636,178],[517,158,636,214]]);
 other('parlor','１階　応接室',246,244,'#4c2733',[
    go(51,'green','冬庭'),wall('portrait',132,72,19,'portrait','肖像画'),
    obj('shelf',201,110,30,13,'本棚','stories'),obj('gram',56,187,17,16,'蓄音機','parlorGram'),
    obj('sofa',163,145,44,17,'ソファ','parlorSofa'),obj('stool',184,193,16,10,'オットマン','ottoman'),
    back(109,244,'west','西廊下へ')
 ]);
 other('green','１階　冬庭',298,270,'#16343c',[
    wall('orangery',149,95,105,'glasshouse','ガラス屋根'),
    obj('angel',152,130,17,12,'天使の像'),obj('basin',152,194,57,44,'水盤'),
    obj('palm',45,156,19,23,'やしの木'),obj('basket',256,214,19,19,'じょうろ'),
    back(151,270,'parlor','応接室へ')
 ]);
 other('supper','１階　食堂',304,296,'#431c2b',[
    win(60),win(244),wall('plaque',152,73,23,'menuCard','食堂の献立'),
    ...[0,1,2].map(seat=>obj('seat'+seat,86+66*seat,191,33,63,'人形','seat'+seat,{seat,raise:24})),
    obj('trolley',41,253,19,13,'給仕台','cart'),
    back(152,296,'west','西廊下へ')
 ]);
 other('pantry','１階　配膳室',185,287,'#3a2d31',[
    up(51,'upper'),obj('shelf',131,115,30,14,'棚','dishes'),
    obj('cases',134,163,17,14,'革の鞄','pantryCases'),
    obj('chest',48,230,22,14,'戸棚','plates'),
    back(131,287,'west','西廊下へ')
 ]);
 other('upper','２階　踊り場',382,217,'#222339',[
    down(51,217,'pantry'),obj('angel',44,118,16,13,'天使の像','angel2'),
    wall('mist',112,94,25,'veil','青いカーテン'),obj('openGate',193,98,31,3,'崩れた表階段','ruin'),light(265),go(328,'east','渡り廊下'),
    back(325,217,'vest','階段室へ')
 ]);
 other('vest','２階　階段室',156,208,'#372e37',[
    obj('twin',78,99,43,4,'両開きの扉','three'),back(78,208,'upper','踊り場へ')
 ]);
 other('east','２階　渡り廊下',872,211,'#16213a',[
    light(53),win(146),wall('blossom',245,63,14,'floral','押し花'),
    win(345),wall('longGlass',548,93,95,'inGlass','内窓'),
    light(702),go(790,'sick','寝室'),
    back(63,211,'upper','踊り場へ')
 ],[[0,96,872,179],[0,163,128,211]]);
 other('sick','２階　寝室',257,232,'#362433',[
    obj('bed',47,157,23,48,'ベッド','linen'),
    obj('wheels',90,165,14,13,'車椅子'),wall('land',60,56,22,'landscape','風景画'),
    obj('wardrobe',207,111,25,14,'衣装棚','closet',{to:'laundry'}),
    obj('spool',135,114,19,13,'裁縫箱','sewing'),back(154,232,'east','廊下へ')
 ]);
 other('laundry','２階　衣装棚の裏',161,317,'#241e35',[
    go(81,'service','奥の扉'),
    obj('coat',131,200,10,11,'白い上着','raincoat'),
    obj('cases',35,177,16,12,'鞄','luggage'),
    back(82,317,'sick','寝室へ')
 ],[[0,96,161,242],[27,184,134,317]]);
 // 衣装棚から続く、渡り廊下の内窓の反対側。右から左へたどる。
 other('service','２階　使用人通路',510,210,'#242636',[
    wall('plaque',72,87,53,'bells','呼び鈴'),
    wall('longGlass',238,93,97,'reverseGlass','内窓'),
    wall('plaque',386,69,28,'roster','当番表'),
    light(460), back(464,210,'laundry','衣装棚の裏へ')
 ],[[0,96,510,177],[411,161,510,210]]);
 function active(o,s){return true}
 for(const m of Object.values(rooms)){
    for(const o of m.items)o.room=m.key;
    m.solid=m.items.filter(o=>!o.track&&!o.flat&&!o.wall&&!o.exit&&!o.lift);
 }
 function blocked(m,x,y){
    if(x<19||x>m.w-19||y<104||y>m.h-7)return true;
    if(m.zones&&!m.zones.some(([l,t,r,b])=>x>=l+16&&x<=r-16&&y>=t+7&&y<=b-7))return true;
    return m.solid.some(o=>Math.abs(o.x-x)<o.w+6&&y>o.y-o.d-4&&y<o.y+5)
 }
 function distance(p,o){
   if(o.seat!=null)return Math.hypot(Math.max(0,Math.abs(o.x-p.x)-33),Math.max(0,p.y-o.y,o.y-65-p.y));
   const behindDesk=o.key==='window'&&rooms[o.room].items.some(item=>item.kind==='notebook'&&item.x===o.x);
   const edge=o.y===56||behindDesk?139:126;
   return Math.hypot(Math.max(0,Math.abs(o.x-p.x)-o.w),o.wall?Math.max(0,p.y-edge):Math.max(0,p.y-o.y,o.y-o.d-p.y))
 }
 function near(m,p,s){
   let choice=null,best=1e3;
   for(let o of m.items){
     if(!active(o,s))continue;
     if(o.stair&&(Math.abs(p.x-o.x)>passage||!o.exit&&p.y<o.y))continue;
     let d=distance(p,o);
     if(d>23)continue;
     const tx=o.x-p.x,ty=(o.wall?99:o.y-o.d*.5)-p.y;
     const dot={up:-ty,down:ty,left:-tx,right:tx}[p.dir];
     // 同じ窓の手前に物がある場合、正面は家具、離れた位置からは窓。
     const front=o.kind==='notebook'&&Math.abs(tx)<=o.w+1&&p.y>=o.y&&d<=20;
     const behind=o.wall&&p.dir==='up'&&Math.abs(tx)<=o.w&&m.solid.some(item=>
       Math.abs(item.x-o.x)<15&&p.y>=item.y+(item.kind==='notebook'?21:11));
     const seatMatch=o.seat!=null&&Math.abs(tx)<=33&&p.y>=o.y-4;
     const portrait=o.id.startsWith('art')&&o.wall&&p.dir==='up'&&Math.abs(tx)<30&&p.y<=130;
     const board=o.wall&&Math.abs(tx)<o.w+2&&p.dir==='up'&&p.y<130;
     const score=board&&['menuCard','bells','reverseGlass'].includes(o.id)?-16:seatMatch?-15+Math.abs(tx)/100:portrait?-15:front?-3:o.lift&&Math.abs(tx)<=o.w+2&&dot>=0?-2:behind?-1:d+(dot<0?11:0)+(o.wall?10:0);
     if(score<best){best=score;choice=o}
   }
   return choice
 }
 function hit(m,x,y,images,s){
   return m.items.filter(o=>{
     if(!active(o,s))return false;
     if(o.key==='down')return Math.abs(x-o.x)<images.landing.width/2+2&&y>=o.y-20&&y<=o.y+24;
     if(o.seat!=null)return Math.abs(o.x-x)<=33&&y>o.y-91&&y<=o.y+6;
     if(o.id==='bells')return Math.abs(x-o.x)<=56&&y>=8&&y<92;
     if(o.id==='menuCard')return Math.abs(x-o.x)<=24&&y>=24&&y<76;
     if(o.id==='veil')return Math.abs(x-o.x)<=36&&y>=7&&y<98;
     if(o.key==='longGlass')return Math.abs(o.x-x)<105&&y>10&&y<95;
     const im=images[o.key],h=o.exit?32:im.height,w=o.exit?o.w:im.width/2;
     const bottom=o.y-(o.lift||0)+(o.flat?17:0);
     return Math.abs(x-o.x)<w+3&&y>bottom-h-3&&y<bottom+(o.exit?36:4)
   }).sort((a,b)=>b.y-a.y||(b.lift||0)-(a.lift||0))[0]
 }
 function look(m,s,o){
   let v=s.examined[m.key+'/'+o.id]||0;
   if(o.id==='closet')return s.dusk.closet?'open':'wardrobe';
   if(o.key==='wardrobe'&&(s.found||s.opened))return 'open';
   if(o.key==='chest'&&v%2)return 'empty';
   const d=s.dusk;
   if(!d)return o.key;
   if(o.id==='plates'&&d.seen['pantry/plates']%2)return 'empty';
   if(o.seat!=null&&(d.gone||d.pick===o.seat))return 'emptySeat';
   if(o.seat!=null)return (d.turned?'face':'seat')+d.seats[o.seat];
   return o.key
 }
 return {meet,rooms,assets,blocked,near,hit,distance,look,active}
})();
