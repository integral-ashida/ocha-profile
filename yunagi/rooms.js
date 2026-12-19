'use strict';
// 部屋の寸法、家具の位置と当たり判定。座標は絵の下辺中央。１ドットは人物と同じ。
// id は調べた回数を保存する名前。見た目は同じでも別の id を指定できる。
const House=(()=>{
 const rooms={},assets={};
 for(const key of 'boards panel column runner hallrug tapestry red blue open empty closed book shoes'.split(' '))assets[key]='house/'+key+'.png';
 const add=(key,name,w,h,rug,tone,items)=>rooms[key]={key,name,w,h,rug,tone,items};
 function obj(key,x,y,w,d,name,id=key,extra={}){
    if(!['down','out','post'].includes(key))assets[key]='house/'+key+'.png';
    return {key,id,x,y,w,d,name,...extra}
 }
 const post=(x,y)=>obj('post',x,y,9,10,'赤いポスト','post',{kind:'post'});
 const windowAt=(x)=>obj('window',x,89,26,0,'窓','window'+x,{wall:true});
 const door=(x,where,name)=>obj('door',x,98,21,2,name,where,{to:where});
 const back=(x,b,to,name)=>obj('out',x,b,30,0,name,'out',{to,exit:true});
 const plant=(x,y)=>obj('hydra',x,y,13,11,'あじさい','hydra'+x);
 const fern=(x,y)=>obj('fern',x,y,10,10,'鉢植え','fern'+x);
 const bench=(x,y)=>obj('bench',x,y,31,13,'長椅子','bench'+x);
 const frame=(x,key='art')=>obj(key,x,56,18,0,'額縁',key+x,{wall:true});
 const curtain=x=>obj('curtain',x,94,22,0,'カーテン','curtain'+x,{wall:true,hide:true});
 const stairX=270;
 add('foyer','一階　玄関ホール',540,354,'hallrug','#63372c',[
   door(61,'playroom','遊戯室'),windowAt(139),
   obj('stairs',stairX,143,56,50,'二階へ','stairs',{to:'hall'}),
   obj('clock',376,106,14,11,'振り子時計'),windowAt(456),
   obj('stand',455,128,28,18,'受付のノート'),fern(509,116),
   plant(49,205),bench(121,188),post(363,241),
   obj('screen',465,246,37,9,'屏風'),obj('bag',441,264,9,9,'ランドセル'),
   obj('mirror',66,300,15,10,'姿見'),bench(156,299),
   obj('out',270,354,28,0,'玄関の扉','entrance',{exit:true})
 ]);
 add('hall','二階　廊下',664,298,'runner','#273842',[
   fern(32,111),door(100,'study','書斎'),windowAt(193),frame(265,'blossom'),
   door(332,'guest','客室'),frame(401,'land'),windowAt(470),
   door(564,'music','音楽室'),plant(628,116),
   bench(193,131),post(263,148),obj('stand',470,127,28,17,'廊下のノート','guide'),
   obj('sew',55,254,23,15,'ミシン'),bench(560,251),fern(622,256),
   obj('down',332,298,44,0,'一階へ','down',{exit:true,to:'foyer'})
 ]);
 add('guest','二階　客室',478,327,'blue','#243453',[
   frame(59),frame(143,'blossom'),windowAt(234),frame(314,'land'),
   obj('bed',60,136,23,38,'左のベッド','bedL'),obj('lamp',101,114,11,12,'読書灯'),
   obj('bed',143,136,23,38,'右のベッド','bedR'),plant(201,119),
   obj('dresser',310,123,22,22,'鏡台'),obj('wardrobe',413,111,25,13,'クローゼット'),
   obj('table',97,234,35,25,'小さなテーブル','tea'),bench(372,253),
   fern(439,260),back(239,327,'hall','廊下へ')
 ]);
 add('study','二階　書斎',482,328,'tapestry','#364039',[
   obj('books',61,105,32,9,'はしごのある本棚','books',{hide:true}),
   obj('shelf',126,105,32,9,'本棚','shelf',{hide:true}),windowAt(218),
   obj('globe',218,136,34,20,'地球儀と机','globe',{hide:true}),frame(306,'land'),
   obj('chest',319,114,23,15,'戸棚','chest',{hide:true}),
   curtain(406),fern(452,133),obj('desk',94,244,34,20,'読書机','desk',{hide:true}),
   obj('bin',145,248,6,7,'くずかご'),bench(386,252),plant(449,257),
   back(241,328,'hall','廊下へ')
 ]);
 add('music','二階　音楽室',496,334,'red','#662e31',[
   frame(53,'fruit'),windowAt(145),windowAt(244),frame(341,'portrait'),curtain(428),
   obj('piano',99,156,34,27,'グランドピアノ','piano',{hide:true}),
   plant(190,118),obj('gram',340,121,18,15,'蓄音機'),obj('strings',455,176,21,13,'チェロとバイオリン'),
   bench(99,259),obj('screen',396,252,38,9,'屏風','fold',{hide:true}),
   back(248,334,'hall','廊下へ')
 ]);
 add('playroom','一階　遊戯室',466,323,null,'#524727',[
   windowAt(75),frame(179,'land'),windowAt(266),frame(370,'fruit'),
   obj('tv',178,127,32,16,'テレビ'),obj('bin',228,128,6,7,'くずかご'),
   obj('chest',371,115,23,14,'戸棚'),obj('ping',145,229,43,39,'卓球台'),
   obj('table',341,231,35,23,'ラジオのある机','radioTable'),bench(324,281),fern(427,267),
   back(233,323,'foyer','玄関ホールへ')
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
   return Math.hypot(Math.max(0,Math.abs(o.x-p.x)-o.w),o.wall?Math.max(0,p.y-126):Math.max(0,p.y-o.y,o.y-o.d-p.y))
 }
 function near(m,p){
   let choice=null,best=1e3;
   for(let o of m.items){
     let d=distance(p,o);
     if(d>23)continue;
     const tx=o.x-p.x,ty=(o.wall?99:o.y-o.d*.5)-p.y;
     const dot={up:-ty,down:ty,left:-tx,right:tx}[p.dir];
     const score=d+(dot<0?11:0)+(o.wall?6:0);
     if(score<best){best=score;choice=o}
   }
   return choice
 }
 function hit(m,x,y,images){
   return m.items.filter(o=>{
     const im=images[o.key],h=o.exit?32:im.height,w=o.exit?o.w:im.width/2;
     return Math.abs(x-o.x)<w+3&&y>o.y-h-3&&y<o.y+(o.exit?36:4)
   }).sort((a,b)=>b.y-a.y)[0]
 }
 function look(m,s,o){
   let v=s.examined[m.key+'/'+o.id]||0;
   if(o.key==='wardrobe'&&(s.found||s.opened))return 'open';
   if(o.key==='curtain'&&v%2)return 'closed';
   if(o.key==='chest'&&v%2)return 'empty';
   return o.key
 }
 return {rooms,assets,blocked,near,hit,distance,look}
})();
