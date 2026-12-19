'use strict';
// 部屋の寸法、家具の位置と当たり判定。座標は絵の下辺中央。１ドットは人物と同じ。
// id は調べた回数を保存する名前。見た目は同じでも別の id を指定できる。
const House=(()=>{
 const rooms={},assets={};
 for(const key of 'boards panel column runner hem tapestry red blue open empty closed book glass landing'.split(' '))assets[key]='house/'+key+'.png';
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
 // 帳面と机は一枚の透過PNG。配置するのは玄関と廊下の各１台。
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
   windowAt(398),notebook(398,131),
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
   windowAt(183),curtain(239),
   obj('globeStand',185,141,15,14,'地球儀','globe',{hide:true}),
   obj('chest',48,188,23,14,'戸棚','chest',{hide:true}),obj('bin',88,189,6,7,'くずかご'),
   back(141,215,'hall','廊下へ')
 ]);
 add('music','２階　音楽室',306,223,'red','#662e31',[
   frame(65,'portrait'),windowAt(126),curtain(222),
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
 for(const m of Object.values(rooms)){
    for(const o of m.items)o.room=m.key;
    m.solid=m.items.filter(o=>!o.wall&&!o.exit&&!o.lift);
 }
 function blocked(m,x,y){
    if(x<19||x>m.w-19||y<104||y>m.h-7)return true;
    return m.solid.some(o=>Math.abs(o.x-x)<o.w+6&&y>o.y-o.d-4&&y<o.y+5)
 }
 function distance(p,o){
   const behindDesk=o.key==='window'&&rooms[o.room].items.some(item=>item.kind==='notebook'&&item.x===o.x);
   const edge=o.y===56||behindDesk?139:126;
   return Math.hypot(Math.max(0,Math.abs(o.x-p.x)-o.w),o.wall?Math.max(0,p.y-edge):Math.max(0,p.y-o.y,o.y-o.d-p.y))
 }
 function near(m,p){
   let choice=null,best=1e3;
   for(let o of m.items){
     if(o.stair&&(Math.abs(p.x-o.x)>passage||!o.exit&&p.y<o.y))continue;
     let d=distance(p,o);
     if(d>23)continue;
     const tx=o.x-p.x,ty=(o.wall?99:o.y-o.d*.5)-p.y;
     const dot={up:-ty,down:ty,left:-tx,right:tx}[p.dir];
     // 同じ窓の手前に物がある場合、正面は家具、離れた位置からは窓。
     const front=o.kind==='notebook'&&Math.abs(tx)<=o.w+1&&p.y>=o.y&&d<=20;
     const behind=o.wall&&p.dir==='up'&&Math.abs(tx)<=o.w&&m.solid.some(item=>
       Math.abs(item.x-o.x)<15&&p.y>=item.y+(item.kind==='notebook'?21:11));
     const score=front?-3:o.lift&&Math.abs(tx)<=o.w+2&&dot>=0?-2:behind?-1:d+(dot<0?11:0)+(o.wall?10:0);
     if(score<best){best=score;choice=o}
   }
   return choice
 }
 function hit(m,x,y,images){
   return m.items.filter(o=>{
     if(o.key==='down')return Math.abs(x-o.x)<images.landing.width/2+2&&y>=o.y-20&&y<=o.y+24;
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
