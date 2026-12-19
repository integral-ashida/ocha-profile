'use strict';
// 部屋の寸法、家具の位置と当たり判定。座標は絵の下辺中央。１ドットは人物と同じ。
// id は調べた回数を保存する名前。見た目は同じでも別の id を指定できる。
const House=(()=>{
 const rooms={},assets={};
 for(const key of 'boards panel column runner rail hem tapestry red blue open empty closed book'.split(' '))assets[key]='house/'+key+'.png';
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
 const curtain=x=>obj('curtain',x,94,22,0,'カーテン','curtain'+x,{wall:true,hide:true});
 const meet={x:150,y:239,id:'sana',name:'さな',w:8,d:9};
 add('foyer','１階　玄関ホール',388,270,null,'#604030',[
   door(47,'playroom','居間'),
   obj('stairs',194,152,65,58,'２階へ','stairs',{to:'hall'}),
   obj('clock',284,112,14,11,'振り子時計'),windowAt(338),
   obj('stand',334,145,28,18,'受付のノート'),
   plant(118,224),notebook(319,225),
   bench(65,226),obj('bag',80,226,10,12,'ランドセル','bag',{lift:16}),
   obj('mirror',101,105,16,10,'姿見'),fern(274,225),
   obj('out',194,270,27,0,'玄関の扉','entrance',{exit:true})
 ]);
 add('hall','２階　廊下',488,202,'runner','#273842',[
   fern(29,116),door(74,'study','書斎'),windowAt(149),frame(199,'blossom'),
   door(244,'guest','客室'),frame(288,'land'),windowAt(339),
   door(414,'music','音楽室'),plant(459,119),
   bench(148,125),notebook(295,122),obj('stand',351,125,27,16,'廊下のノート','guide'),
   obj('down',244,202,40,0,'１階へ','down',{exit:true,to:'foyer'})
 ]);
 add('guest','２階　客室',346,247,'blue','#243453',[
   frame(47),frame(128,'blossom'),windowAt(186),
   obj('bed',47,141,23,42,'左のベッド','bedL'),obj('lamp',88,119,11,12,'読書灯'),
   obj('bed',128,141,23,42,'右のベッド','bedR'),
   obj('dresser',235,121,21,20,'鏡台'),obj('wardrobe',294,110,25,13,'クローゼット'),
   obj('table',81,210,34,23,'小さなテーブル','tea'),plant(31,213),
   obj('sew',298,212,23,15,'ミシン'),back(173,247,'hall','廊下へ')
 ]);
 add('study','２階　書斎',306,231,'tapestry','#364039',[
   obj('books',49,106,32,9,'はしごのある本棚','books',{hide:true}),
   obj('shelf',114,106,32,9,'本棚','shelf',{hide:true}),windowAt(192),
   obj('globe',193,128,33,19,'地球儀と机','globe',{hide:true}),curtain(265),
   obj('chest',260,208,23,15,'戸棚','chest',{hide:true}),
   obj('desk',67,202,34,20,'読書机','desk',{hide:true}),
   obj('bin',113,206,6,7,'くずかご'),back(153,231,'hall','廊下へ')
 ]);
 add('music','２階　音楽室',322,242,'red','#662e31',[
   frame(66,'fruit'),windowAt(136),curtain(193),frame(241,'portrait'),
   obj('piano',65,134,34,27,'グランドピアノ','piano',{hide:true}),
   obj('stool',252,163,15,10,'演奏用の椅子'),
   plant(121,131),obj('gram',229,120,17,13,'蓄音機'),obj('strings',282,133,20,13,'チェロとバイオリン'),
   bench(70,226),obj('screen',260,212,37,9,'屏風','fold',{hide:true}),
   back(161,242,'hall','廊下へ')
 ]);
 add('playroom','１階　居間',318,246,'tapestry','#574833',[
   windowAt(55),frame(115,'land'),windowAt(184),frame(263,'fruit'),
   obj('tv',104,119,32,16,'テレビ'),fern(43,123),
   obj('coffee',113,167,24,14,'ローテーブル'),
   obj('sofa',113,216,43,21,'ソファ'),obj('floorlamp',45,197,9,9,'フロアランプ'),
   obj('chest',265,120,23,14,'戸棚'),obj('table',257,211,34,22,'ラジオのある机','radioTable'),
   back(201,246,'foyer','玄関ホールへ')
 ]);
 assets.radio='house/radio.png';
 for(const m of Object.values(rooms)){
    for(const o of m.items)o.room=m.key;
    m.solid=m.items.filter(o=>!o.wall&&!o.exit);
 }
 function blocked(m,x,y){
    if(x<19||x>m.w-19||y<104||y>m.h-7)return true;
    return m.solid.some(o=>Math.abs(o.x-x)<o.w+6&&y>o.y-o.d-4&&y<o.y+5)
 }
 function distance(p,o){
   return Math.hypot(Math.max(0,Math.abs(o.x-p.x)-o.w),o.wall?Math.max(0,p.y-(o.y===56?139:126)):Math.max(0,p.y-o.y,o.y-o.d-p.y))
 }
 function near(m,p){
   let choice=null,best=1e3;
   for(let o of m.items){
     if(o.key==='stairs'&&(p.y<o.y||Math.abs(p.x-o.x)>o.w-6))continue;
     let d=distance(p,o);
     if(d>23)continue;
     const tx=o.x-p.x,ty=(o.wall?99:o.y-o.d*.5)-p.y;
     // 廊下の自由帳と、その奥の壁の額縁を距離で調べ分ける。
     if(o.kind==='notebook'&&p.dir==='up'&&Math.abs(tx)<o.w-3&&p.y>=o.y&&p.y<o.y+19)return o;
     const dot={up:-ty,down:ty,left:-tx,right:tx}[p.dir];
     const behind=o.wall&&p.dir==="up"&&Math.abs(tx)<=o.w&&m.solid.some(item=>Math.abs(item.x-o.x)<15&&item.y>130&&p.y>=item.y+10);
     const score=o.id==='bag'&&Math.abs(tx)<=12?-2:behind?-1:d+(dot<0?11:0)+(o.wall?10:0);
     if(score<best){best=score;choice=o}
   }
   return choice
 }
 function hit(m,x,y,images){
   return m.items.filter(o=>{
     const im=images[o.key],h=o.exit?32:im.height,w=o.exit?o.w:im.width/2;
     const bottom=o.y-(o.lift||0);
     return Math.abs(x-o.x)<w+3&&y>bottom-h-3&&y<bottom+(o.exit?36:4)
   }).sort((a,b)=>b.y-a.y||(b.lift||0)-(a.lift||0))[0]
 }
 function look(m,s,o){
   let v=s.examined[m.key+'/'+o.id]||0;
   if(o.key==='wardrobe'&&(s.found||s.opened))return 'open';
   if(o.key==='curtain'&&v%2)return 'closed';
   if(o.key==='chest'&&v%2)return 'empty';
   return o.key
 }
 return {meet,rooms,assets,blocked,near,hit,distance,look}
})();
