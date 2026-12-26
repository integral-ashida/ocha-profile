'use strict';
// 食堂の卓上。食べ残しも料理もマップと同じ１ドットで描く。
const SupperArt=(()=>{
 const layers=new WeakMap();
 function tools(g){
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const dot=(x,y,c)=>rect(x,y,1,1,c);
   const span=(x,y,a,b,c)=>rect(x+a,y,b-a+1,1,c);
   function sprite(cx,cy,p,rows){
     const y=cy-Math.floor(rows.length/2),x=cx-Math.floor(Math.max(...rows.map(r=>r.length))/2);
     rows.forEach((row,i)=>{
       for(let j=0;j<row.length;){
         const c=row[j],start=j++;while(row[j]===c)j++;
         if(p[c])span(x,y+i,start,j-1,p[c])
       }
     })
   }
   return {rect,dot,span,sprite}
 }
 // ぬいぐるみの足はひじ掛けより１ドット上。振り向いたときにも同じ椅子に座らせる。
 const thread={
   K:'#211322',b:'#752435',r:'#c43847',p:'#fd7475',
   k:'#101019',w:'#fff9df',i:'#f3d9ad',
   h:'#cf855c',e:'#e89e93',n:'#6a3643'
 };
 const rabbit={...thread,D:'#704d54',d:'#9d7670',a:'#c39c85',m:'#e6c6ae',l:'#ffe9cc',q:'#fba194'};
 const cat={...thread,D:'#292337',d:'#473e54',a:'#665f76',m:'#aba1aa',l:'#d6c7af',q:'#ede0c9',f:'#f3d285'};
 const squirrel={...thread,D:'#532722',d:'#843a26',a:'#ac5127',m:'#d17533',l:'#f49c48',q:'#ffd491'};
 const dolls=[
  {ink:cat,front:[
   '.KK.........KK.',
   '.KmK..KKK..KmK.',
   '.KleKKmmmKKelK.',
   '.KmemamadamemK.',
   '.KalmdmddmmlaK.',
   '.KmlmamalamlmK.',
   'KamqkmmwmmkqmaK',
   'KdmlkqlwlqklmdK',
   '.KmawwwnwwwamK.',
   '..KaliiqiilaK..',
   '...KdbprpbdK...',
   '..KmarpfrpamKK.',
   '..KlmmiwimmlKaK',
   '..KaaKlllKaaKmK',
   '.KiqmKdddKmiqK.',
   '..KKK.....KKK..'
  ],back:[
   '.KK.........KK.',
   '.KmK..KKK..KmK.',
   '.KlmKKmmmKKmlK.',
   '.KmamaadaamamK.',
   '.KalmmdadmmlaK.',
   '.KmldmdddmmlaK.',
   'KdamamlallmamdK',
   'KadmmmmaammmdaK',
   '.KdaddaaaddadK.',
   '..KdaadddaaDK..',
   '...KbrpprrbK...',
   '..KmalaaalamKK.',
   '..KmaadadalmKaK',
   '..KaadmmmadaKmK',
   '..KdddaddmmlaK.',
   '...KKKKKKKKKK..'
  ]},
  {ink:rabbit,front:[
   '...KK.....KK...',
   '..KlqK...KqlK..',
   '..KlelK.KlelK..',
   '..KmelK.KlemK..',
   '...KmlKKKlmK...',
   '..KllwwwwwllK..',
   '..KllwllllllK..',
   '.KlllklllklllK.',
   '.KlllklllkllmK.',
   '.KmqqllnllqqmK.',
   '..KmmlllllmmK..',
   '...KabrprbaK...',
   '..KlKprwprKlK..',
   '..KwmKrlrKmwK..',
   '...KlmllmlmK...',
   '..KllKmaaKllK..',
   '..KmmKdddKmmK..',
   '...KK.....KK...'
  ],back:[
   '...KK.....KK...',
   '..KwlK...KlwK..',
   '..KwlmK.KmlwK..',
   '..KllmK.KmllK..',
   '...KmlKKKlmK...',
   '..KllwwlwwllK..',
   '..KllwlmlwllK..',
   '.KlllllmlllllK.',
   '.KmllllmllllmK.',
   '.KmmlllllllmmK.',
   '..KammmmmmmaK..',
   '...KbrppprbK...',
   '..KllmlllmllK..',
   '..KmlldddllmK..',
   '...KmdwwwdmK...',
   '...KdwlwlwdK...',
   '...KddlllddK...',
   '....KKdddKK....'
  ]},
  {ink:squirrel,front:[
   '..KK.....KK..',
   '.KlmKKKKKmlK.',
   '.KedmlqlmdeK.',
   '..KllmamlmK..',
   '.KllmldlmlmK.',
   '.KlmmlalmamK.',
   'KlmwkmqmwkmaK',
   'KmqkklwlkkqaK',
   'KmlqwwKwwqlmK',
   '.KmqwiiiwqaK.',
   '..KdbrrrbdK..',
   '..KlmlqllmK..',
   '.KqlamwmamqK.',
   '.KmmKiwqiKmK.',
   '.KqlKiiiKqlK.',
   '..KKKdddKKK..'
  ],back:[
   '..KK.....KK..',
   '.KlmKKKKKmlK.',
   '.KmdmlqlmdmK.',
   '..KlladalmK..',
   '.KlmalDlamaK.',
   '.KmaqlDlqmaK.',
   'KmmqadDdaqlmK',
   'KlmqldDdlqmaK',
   'KammdlDldmmaK',
   '.KdamaqamadK.',
   '..KbrpprbbK..',
   '..KmlqDqlmK..',
   '.KmadqDqdamK.',
   '.KmmadammdmK.',
   '..KadddddaK..',
   '...KKKKKKK...'
  ]}
 ];
 const tail=[
   '....KKKKK..',
   '...KlqllmK.',
   '..KllmadamK',
   '..KlaKKKamK',
   '..KmdK.KdmK',
   '...KK.KalmK',
   '.....KamlaK',
   '....KallaDK',
   '...KalqmaK.',
   '..KmmqmaDK.',
   '.KammmaaK..',
   'KddaaaDK...',
   '.KKKKKK....'
 ];
 // 座らせたお皿に合わせて、耳・鼻先・しっぽの向きだけを変える。
 const sulk=dolls.map(d=>d.front.slice());
 sulk[0].splice(0,5,
   '...............',
   '.....KKKKK.....',
   '...KKmmmmmKK...',
   'KKKmamadamamKKK',
   'KelmmdmddmmmeK.'
 );
 sulk[1].splice(7,4,
   '.KllklllkllllK.',
   '.KllklllklllmK.',
   '.KqqlnllqqllmK.',
   '..KmlllllmmmK..'
 );
 const curled=[
   '........KKKKK.',
   '....KKKKlqllmK',
   '..KKllqllmamDK',
   '.KmlqllmmadDK.',
   'KammmmaaddDK..',
   '.KdddddDKKK...',
   '..KKKKKK......'
 ];
 // 座面と背もたれの間に影、真鍮の鋲。空席のときも椅子はそのまま残す。
 // 横顔を一拍だけ挟む。耳の根元は動かさず先をしならせる。
 function glance47(elapsed){
   if(elapsed<0)return 0;
   if(elapsed<.024)return 1;
   if(elapsed<.056)return 2;
   if(elapsed<.098)return 3;
   if(elapsed<.128)return 4;
   if(elapsed<.162)return 2;
   if(elapsed<.203)return 5;
   return 2
 }
 const bunnySide47=[
    '.....KK..KK....',
    '....KwlKKlmK...',
    '....KwlmKlmK...',
    '....KllmKllK...',
    '.....KllmlmK...',
    '....KllwwlllK..',
    '...KllwlllllmK.',
    '..KllwlllklllK.',
    '..KmlllllklmllK',
    '..KmmllllqqllnK',
    '...KammmmmmmmK.',
    '....KbrppprbK..'
 ];
 function turned47(b,x,y,pose){
   const {sprite,rect,dot,span}=b;
   if(pose===6){
     sprite(x,y-19,rabbit,[
        '...KK.......KK.',
        '..KwlK.....KlK.',
        '..KwlmK...KmwK.',
        '..KllmK..KmlK..',
        '...KmlKKKlmK...',
        ...dolls[1].back.slice(5)
     ]);
     return
   }
   if(pose===1){
     sprite(x,y-19,rabbit,[...bunnySide47,...dolls[1].back.slice(12)]);
     return
   }
   // 座面に残る縫い目としっぽ。頬を右に寄せて中央の出口を見る。
   const rows=dolls[1].front.slice(5,11);
   rows[2]='.KllllklllkllK.';rows[3]='.KmlllklllkllK.';
   rows[4]='.KmqqlllnlqqmK.';
   sprite(x,y-19,rabbit,[...Array(5).fill(''),...rows,'...KbrppprbK...',...dolls[1].back.slice(12)]);
   const spread=pose===3||pose===5;
   for(const side of [-1,1]){
      const bent=side===1&&spread||side===-1&&pose===5;
      const soft=side===1&&pose===4||side===-1&&pose===3;
      const ear=bent?
         ['.....KKK','...KKllK','..KleeK.','.KlemK..','KllmK...']:
         soft?['...KK..','..KllK.','.KlelK.','.KlemK.','KllmK..']:
              ['..KK..','.KllK.','.KlelK','.KlelK','KllmK.'];
      for(let i=0;i<ear.length;i++){
        for(let j=0;j<ear[i].length;j++){
          const c=rabbit[ear[i][j]];
          if(c)dot(x+side*(1+j),y-28+i,c)
        }
      }
   }
   span(x,y-24,-1,1,rabbit.K);
 }
 function chair(b,x,y,id,back,pleased,glance){
   const {rect,dot,span,sprite}=b;
   const edge='#1b1019',mahogany='#643729',gloss='#ac7141',velvet='#521e31';
   for(let i=0;i<5;i++)rect(x-9-i,y-10,20+i*2,9+i,'#0a071925');
   for(let i=0;i<4;i++)span(x,y-1+i,i-12,13-i,'#0a07194d');
   for(const side of [-1,1]){
     let a=x+side*9;
     rect(a-1,y-11,3,12,edge);rect(a,y-9,1,8,mahogany);
     dot(a,y-7,gloss);dot(a,y-2,'#875636');
     rect(a-1,y-27,3,16,edge);rect(a,y-26,1,14,mahogany);
     rect(a,y-24,1,5,gloss)
   }
   for(let i=0;i<18;i++){
     const r=[4,7,8,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9][i];
     span(x,y-29+i,-r,r,edge);
     if(!i)continue;
     span(x,y-29+i,1-r,r-1,i<3?gloss:mahogany);
     if(i<3)continue;
     span(x,y-29+i,2-r,r-2,i===3?'#351726':i===4?'#aa5352':i>14?'#38182a':velvet);
     if(i<5)continue;
     for(let j=2-r;j<r-1;j++)if((j+i)%6===0||(j-i)%6===0)dot(x+j,y-29+i,'#682238')
   }
   for(let a=-6;a<=6;a+=3){dot(x+a,y-26+Math.floor(Math.abs(a)/3),'#c59052');dot(x+a,y-25+Math.floor(Math.abs(a)/3),'#88422e')}
   for(let j=0;j<6;j++){
     const r=9+Math.floor(j/2);
     span(x,y-14+j,-r,r,edge);span(x,y-14+j,1-r,r-1,['#82303c','#933846','#ae5050','#8b3842','#542034','#3e1728'][j])
   }
   span(x,y-8,-10,10,edge);span(x,y-7,-10,10,mahogany);span(x,y-6,-10,10,edge);
   for(let a=-9;a<=9;a+=3)dot(x+a,y-7,gloss);
   if(id!=null){
     const animal=dolls[id],rows=back?animal.back:pleased?animal.front:sulk[id];
     span(x,y-11,-7,7,'#240f20ab');span(x,y-10,-5,6,'#240f2084');
     const flip=a=>a.map(row=>Array.from(row).reverse().join(''));
     if(id===2)sprite(x+(back?-6:6),y-18,squirrel,back?flip(tail):tail);
     if(glance)turned47(b,x,y,glance);
     else sprite(x+(id===2?(back?2:-2):0),y-10-Math.ceil(rows.length/2),animal.ink,back&&id===0?flip(rows):rows)
     if(id===2&&!back&&!pleased){
       sprite(x+2,y-13,squirrel,curled);
       span(x,y-15,-5,-3,squirrel.q);span(x,y-15,0,2,squirrel.q)
     }
   }
   for(const side of [-1,1]){
     const a=x+side*10;
     rect(a-1,y-17,3,8,edge);rect(a,y-16,1,6,mahogany);
     dot(a,y-16,gloss);dot(a,y-12,'#986142')
   }
 }
 const carrot={X:'#562921',r:'#a53718',o:'#e65a17',a:'#ff8817',h:'#ffb43e',w:'#ffe8a0',G:'#25371d',g:'#3a7026',l:'#77a833',y:'#c1d955'};
 const nut={K:'#421e18',D:'#66402a',d:'#a36831',a:'#c48239',m:'#ecaa58',l:'#eece85',w:'#fff4c4',g:'#66612e',p:'#9d9b41'};
 const fish={K:'#232033',s:'#223551',b:'#215588',m:'#3a8aa7',l:'#6abdd0',i:'#afdddf',w:'#faffea'};
 const bone={K:'#392d38',s:'#625566',l:'#c49868',i:'#8a725f',w:'#f0ca91'};
 function meal(b,x,y,n,gone){
   const {span,sprite,dot}=b;
   span(x,y+3,-8,8,'#9d8977');
   if(n===0){
     if(!gone)sprite(x,y-1,carrot,[
      '...G.GG..............',
      '.G.lGygG.............',
      'GlGGllG.XXXX.........',
      'GyyggGXhwwhaXXX......',
      '.GGglXhaahaaaaoXXX...',
      'GlyggXaaoaaaoaaaaoXX.',
      '.GGGGXooaoaoooaaooorX',
      '......XororrroorroXX.',
      '.......XXXXXXXXXXX...'
     ]);
     else{
       sprite(x-4,y,carrot,[
        '..G.GG....',
        'GGgGygG...',
        'GylglGXXX.',
        '.GGggXahhX',
        'GllggXoao.',
        '.GGGGXrooX',
        '......XXX.'
       ]);
       for(const [i,j] of [[1,1],[3,0],[4,-2],[8,1],[11,3]]){
          dot(x+i,y+j,carrot.r);dot(x+i,y+j-1,carrot.a)
       }
     }
   }else if(n===1){
     // どんぐりの帽子と、二つに割った木の実。
     if(!gone){
       for(const i of [-6,1])sprite(x+i,y-(i<0?0:2),nut,[
         '...K...',
         '.KKDKK.',
         'KgdmpgK',
         'KDDDDDK',
         'KwlmaaK',
         'KmlaadK',
         '.KmadK.',
         '..KaK..',
         '...K...'
       ]);
       sprite(x+6,y+1,nut,[
        '....KK..',
        '..KKlwK.',
        '.KlwwwlK',
        'KmlllmmK',
        'KDddaaDK',
        '.KDDDDK.',
        '..KKKK..'
       ])
     }else{
       sprite(x+1,y+1,nut,[
         '...........KK...',
         '.K...K....KlK...',
         'KlKKKlK..KlmK...',
         'KmmllDK..KmDK...',
         '.KddDK...KDK....',
         '..KKK.....K.....'
       ]);
       sprite(x-6,y-2,nut,['.KKDKK.','KpgdpgK','.KKKKK.']);
       for(const [i,j] of [[3,-2],[5,-1],[-1,0],[3,2],[7,4],[11,5],[-6,1]]){
         dot(x+i,y+j,nut.K);dot(x+i,y+j-1,nut.a)
       }
     }
   }else{
     if(!gone)sprite(x,y,fish,[
       '........KKKK........K',
       '.....KKKbbbmKK...KKmK',
       '...KKbbblbbmbmKKKlmK.',
       '.KKilmmlmmlmllmbblmK.',
       'KiwKwlmliilmilmmlmbK.',
       'KiwwwiwiwwiwiilKKbmmK',
       '.KKiwwwwwwiiKKK..KKbK',
       '...KKKKKKKKK.......KK'
     ]);
     else sprite(x,y,bone,[
       '.................KKK',
       '..KK..K..K..K...KwlK',
       '.KwwK..s..s..s.KwKK.',
       'KwKwKlllillillliK...',
       'KiwwKsssssssssssK...',
       '.KllK..s..s..s.KwKK.',
       '..KK..K..K..K...KwlK',
       '.................KKK'
     ])
   }
 }
 function plate(b,x,y){
   const {span,dot}=b;
   const rim=[6,10,12,13,13,13,13,13,12,10,6];
   for(const [j,r] of rim.entries()){
     const h=y-5+j;
     span(x,h+2,-r,r,'#29172983');
     span(x,h+1,-r,r,'#523943');
     span(x,h,-r,r,'#774e42');
     if(j===0||j===10)continue;
     span(x,h,1-r,r-1,j>8?'#c9bfb1':'#f8ecd2');
     if(j===1||j===9)continue;
     span(x,h,2-r,r-2,'#647793');
     span(x,h,3-r,r-3,j<4?'#d3c6b6':'#fff4e0')
   }
   span(x,y-4,-6,6,'#fffbe9');span(x,y+4,-6,6,'#e8ddc7');
   dot(x-11,y-2,'#fffdf4');dot(x+11,y+1,'#fff4dc')
 }
 function table(b,x,y,j,gone){
   const {span,rect,dot}=b;
   const ink='#1b1118';
   for(let i=0;i<5;i++)rect(x-20-i,y-23,42+i*2,22+i,'#0a06192d');
   for(let i=0;i<6;i++)span(x,y-3+i,-23+Math.abs(3-i),25-Math.abs(3-i),'#0c071940');
   // 前脚、奥の脚、天板の幕板の順。脚は床の寄せ木に落ちる影まで描く。
   for(const side of [-1,1]){
     const a=x+side*19;
     rect(a-3,y-1,7,2,'#100a18a6');
     rect(a-2,y-17,5,18,ink);
     rect(a-1,y-12,3,11,'#4b2321');rect(a-1,y-12,1,9,'#87412e');
     rect(a-1,y-10,3,2,'#ac6740');dot(a-1,y-10,'#e3a653');
     rect(a-1,y-7,2,3,'#74362a');
     rect(a-1,y-3,3,1,'#ca8645');rect(a-1,y-2,3,1,'#7f4232');
     rect(a-3*side-1,y-17,3,11,ink);rect(a-3*side,y-15,1,8,'#623428')
   }
   rect(x-22,y-18,45,6,ink);
   rect(x-21,y-17,43,4,'#683126');
   rect(x-20,y-16,41,2,'#3e1b1e');
   rect(x-23,y-35,47,19,ink);
   rect(x-22,y-34,45,17,'#a3643a');
   rect(x-22,y-33,45,15,'#7b422b');rect(x-21,y-33,43,15,'#88452c');
   span(x,y-18,-22,22,'#b87d45');span(x,y-17,-22,22,'#663124');
   for(const h of [-31,-28,-23,-21])span(x,y+h,-21,21,'#60312a88');
   for(const a of [-20,20]){dot(x+a,y-14,'#ca8e4a');dot(x+a,y-15,'#e3bf77')}
   // 小さな麻布。縁に二重の刺繍と、真ん中にだけ房を付ける。
   rect(x-17,y-34,35,20,'#643b32');rect(x-16,y-34,33,15,'#d3af83');
   rect(x-16,y-19,33,1,'#f3dca9');rect(x-16,y-18,33,4,'#aa7e62');
   for(const a of [-15,15]){
     rect(x+a,y-34,1,20,'#a15546');
     rect(x+a+Math.sign(a),y-34,1,20,'#e0be8a')
   }
   span(x,y-15,-16,16,'#713832');
   for(let i=-16;i<17;i+=2){
     dot(x+i,y-14,'#e6bf93');dot(x+i,y-13,'#c89f73')
   }
   for(let i=-8;i<=8;i+=4){dot(x+i,y-12,'#edc99a');dot(x+i,y-11,'#b5845e')}
   // 銀器は一膳ずつ置く。食後にはナイフとフォークが少しずれている。
   for(const side of [-1,1]){
     for(let k=0;k<11;k++){
       const a=x+19*side+(gone?Math.round((k-4)*side/4):0),h=y-31+k;
       rect(a,h,2,1,'#3c2630');dot(a,h,k<5?'#f6e3ba':'#c5b6a0');
       if(k<4&&side===-1){
         dot(a+1,h,'#d4cbae');dot(a-1,h,'#f1e3ca');
         if(k<3)dot(a,h,'#694f4c')
       }
       if(k<6&&side===1)dot(a-1,h,'#aca9a1')
     }
   }
   const cx=x+(gone?[-1,1,1][j]:0),cy=y-26+(gone?[0,0,1][j]:0);
   plate(b,cx,cy);meal(b,cx,cy,j,gone)
 }
 const ears=[
   ['.KK..','KlqK.','KleK.','KlelK','KmqlK','.KllK','.KmlK','.KmmK'],
   ['..KK.','.KqlK','.KleK','KlelK','KlqmK','KllK.','KlmK.','KmmK.']
 ];
 function seat(g,images,s,t,o){
   const d=s.dusk,idx=o.seat,gone=!!d.gone;
   const id=gone||d.pick===idx?null:d.seats[idx];
   const back=!!d.turned||(s.fx?.kind==='turn'&&s.fx.u>=turn.chairs);
   // 作り直すのは座らせる人形や料理が変わったときだけ。
   const source=images.littleKey;
   let cache=layers.get(source);
   if(!cache){cache=new Map();layers.set(source,cache)}
   const glance=back&&id===1&&d.key&&!d.mealReturns&&!d.dawn27?
      (s.rabbitAt47!=null?glance47(t-s.rabbitAt47):s.mode==='play'&&s.rabbitNear47?6:0):0;
   const stamp=[idx,id,back,gone,glance].join('/');
   let c=cache.get(stamp);
   if(!c){
     c=g.canvas.ownerDocument?.createElement('canvas')||new g.canvas.constructor(52,72);
     c.width=52;c.height=72;
     const b=tools(c.getContext('2d'));
     chair(b,26,31,id,back,id===[1,2,0][idx],glance);
     table(b,26,68,idx,gone);
     cache.set(stamp,c)
   }
   // 鍵を拾って初めて戻ったときだけ、背もたれから耳がのぞく。
   // 一瞬だけ入口をうかがって、明莉が近づく前に引っ込む。
   if(gone&&idx===0&&d.mealReturns===1&&s.mealPeekAt!=null){
     const elapsed=t-s.mealPeekAt;
     if(elapsed>=0&&elapsed<2.13){
       const peek=Math.max(0,Math.min(1,(2.13-elapsed)/.19));
       const top=o.y-66-Math.round(9*peek);
       const flick=elapsed>.70&&elapsed<.82?1:0;
       const b=tools(g);
       b.sprite(o.x-3-flick,top+4+flick,rabbit,ears[0]);
       b.sprite(o.x+3,top+4,rabbit,ears[1])
     }
   }
   g.drawImage(c,o.x-26,o.y-68)
 }
 // 片腕に抱いた人形。向きに応じて胴体と前後関係を入れ替える。
 function hold(g,s,p){
   const id=s.dusk.seats[s.dusk.pick],d=dolls[id],b=tools(g);
   const side=p.dir==='left'?-1:p.dir==='right'?1:0;
   const x=Math.round(p.x)+(side?side*8:-4);
   const y=Math.round(p.y)-10-(p.go&&Math.floor(p.distance/7)%2?1:0);
   const rows=p.dir==='up'?d.back:d.front;
   g.save();g.translate(x,y);g.scale(side===1?-1:1,1);
   // 頭とリボンは元のドットのまま。足の部分は腕の内側に隠れる。
   if(id===2)b.sprite(4,-1,squirrel,tail);
   b.sprite(0,0,d.ink,rows.slice(0,14));
   if(p.dir!=='up'){
     b.rect(2,1,6,5,'#381e26');b.rect(3,2,4,3,'#da8560');
     b.rect(2,2,4,2,'#ffce96');b.rect(6,1,2,3,'#ffe2b3');
     if(!side){b.rect(-6,3,4,3,'#49242a');b.rect(-5,3,3,2,'#f2ad7d')}
   }
   g.restore()
 }
 function card(g,x,y,gone,s){
   const {rect,dot,span}=tools(g);
   rect(x-20,y-20,45,47,'#110e1988');rect(x-22,y-23,45,47,'#170f17');
   rect(x-21,y-22,43,45,'#846048');rect(x-21,y-22,43,1,'#bd8962');
   rect(x-20,y-20,41,42,'#462627');rect(x-19,y-19,39,39,'#99673c');
   rect(x-18,y-18,37,37,'#28171d');
   rect(x-15,y-15,31,32,'#65422e');rect(x-15,y-16,31,32,'#ad8050');
   rect(x-14,y-15,29,30,'#eac792');
   rect(x-13,y-14,27,28,'#e5d0a9');
   rect(x-11,y-12,23,24,'#f5dfb3');rect(x-12,y-12,1,24,'#c09c74');
   rect(x-11,y-8,23,1,'#a1745b');
   span(x,y-11,-4,4,'#784430');dot(x-6,y-10,'#966046');dot(x+6,y-10,'#966046');
   for(let k=0;k<6;k++)span(x,y+9+k,14-k,14,'#89633d');
   for(let k=0;k<5;k++)span(x,y+9+k,9,13-k,'#ffecca');
   const script=[
     [0,1,2,0,-1,2,0,-1,0,1,0,2,1,0],
     [1,0,-1,0,1,2,0,-1,1,2,0],
     [0,-1,2,1,0,-1,2,0,-1,0,1,0,-1]
   ];
   for(let i=0;i<3;i++){
     const t=y-5+5*i;
     rect(x-9,t,2,2,'#9a5039');
     for(let j=0;j<script[i].length;j++){
       const h=script[i][j];
       if(h===2)continue;
       dot(x-5+j,t,(j+i)%5===1?'#ab7e54':'#61392e');
       if(h)dot(x-5+j,t+h,'#79503c')
     }
     if(gone){
       for(let j=0;j<21;j++)dot(x-10+j,t+1-Math.round(j/9),'#8e3526')
     }
   }
   for(let i of [-1,1])for(let j of [-1,1]){
     const a=x+19*i,h=y+20*j;
     rect(x+(i<0?-17:11),h+j,7,1,'#966642');
     rect(a+i,y+(j<0?-18:12),1,7,'#765138');
     rect(a-1,h-1,3,3,'#6d402b');dot(a,h,'#f8ca82');dot(a-i,h-j,'#c4975e')
   }
   span(x,y+10,-2,2,'#a36747');
   // 食べ残しのある日にだけ、赤いひとことと、二本の前歯の跡。
   if(gone&&s.dusk.mealReturns>=1){
     for(let i=0;i<17;i++){
       if(i===3||i===7||i===13)continue;
       dot(x-10+i,y+8+(i%3===0?1:0),'#9e2831');
       if(i%2===1)dot(x-10+i,y+9,'#9e2831')
     }
     for(const h of [-6,-3]){
       rect(x+h-1,y+13,3,4,'#bd9365');
       rect(x+h,y+13,2,4,'#4a2626');
       dot(x+h+1,y+12,'#a35241')
     }
   }
 }
 // 背後を向く人形の椅子が鳴り止んでから、手前の空中に鍵が現れて真下へ落ちる。
 const turn={duration:2.08,chairs:.29,release:.47,impact:.70};
 function key(g,images,s,t,o,spark){
   const u=s.fx?.kind==='turn'?s.fx.u:1;
   if(u<turn.release)return;
   const dt=(u-turn.impact)*turn.duration;
   const a=Math.min(1,(u-turn.release)/(turn.impact-turn.release));
   let h=38*(1-a*a);
   // 着地後の跳ねは効果音の二打目、三打目にそろえる。
   if(dt>=0&&dt<.196){
     const v=dt<.122?dt/.122:(dt-.122)/.074;
     h=4*v*(1-v)*(dt<.122?4:1)
   }
   const x=o.x,base=o.y-6,y=base-Math.round(h);
   const {span,dot,rect}=tools(g);
   g.save();
   const r=8-Math.round(h*.1);
   g.globalAlpha=1-h/42;
   span(x,base+3,-r,r,'#0d081969');span(x,base+2,1-r,r-1,'#0d08198f');
   span(x,base+4,4-r,r-4,'#0d081957');
   g.globalAlpha=Math.min(1,a*5);
   g.drawImage(images.littleKey,x-9,y-4);
   // 輪の上は通常のアイテムと共通の光。歯の先は別の拍子で一瞬光る。
   spark(g,x-6,y-3,t);
   const shine=dt>=0&&dt<.28?Math.sin(Math.PI*dt/.28):Math.max(0,Math.cos(t*3.1+.72))**10;
   if(shine>.008){
      const n=1+Math.round(2*shine);
      g.globalAlpha=shine;
      span(x+7,y+1,-n,n,'#ffe7a2');rect(x+7,y-n,1,2*n+3,'#ffe7a2');
      dot(x+7,y+1,'#fffdeb');dot(x+10,y-2,'#ffdf90')
   }
   g.restore()
 }
 // 食後、二度目のおかわり。飛び乗るまでいつものぬいぐるみ。
 const snout=[
   '...KK.............KK...',
   '..KmlK...........KmlK..',
   '..KlqlK.........KlqlK..',
   '..KlrqK.........KqrlK..',
   '...KqqK.........KqqK...',
   '...KlqK.........KqlK...',
   '...KlelK.......KlelK...',
   '...KmerK.......KremK...',
   '...KmerlK.....KlremK...',
   '....KmmllKKKKKllmmK....',
   '....KlwwwwwwwwwlllK....',
   '...KllwwlllllllllllK...',
   '..KmlmDDmmlllmmDDmlmK..',
   '..KmDkkkDDmmmDDkkkDmK..',
   '.KmdkkwkkDmamDkkwkkdmK.',
   '.KmdkkkkkDmmmDkkkkkdmK.',
   '.KmDqkkkqllnllqkkkqDmK.',
   '.KmdmmmmllnbnllmmmmdmK.',
   '..KaDaalmmlllmmlladaK..',
   '...KKdddDDaaaDDdddKK...',
   '.....KKKKKKKKKKKKK.....'
 ];
 const wound='#8f1931',drop='#bd3545',velvet='#510e21',night='#190a18';
 const fall=[
   '..............KKKKKK.............',
   '.......KKKKKKKmbmrmK...KKKKKK....',
   '......KmmmmmiKbbarrKKKKbiimrK....',
   '.....KmmiiillDbrrmbbbiimmmrK.....',
   '....KbmiKaammDrmbabKKKKKKKK......',
   '..KrbbKmmmiilDrmaarbKilllrrKK....',
   '.KbbabmbmllllKbbmabK.dillmrrK....',
   '..KKKbKmmammiDrbabbbK.KKKKKK.....',
   '....KaamillllDmrbbbaK............',
   '....KimmKKKKKKKKKKKK.............',
   '...KmmdK.........................',
   '..KmmKK..........................',
   '...KK............................'
 ];
 const blouse={K:'#241220',b:'#692331',r:'#aa4441',a:'#823637',m:'#d99e74',d:'#804537',i:'#f1cb98',l:'#fff0d1',D:'#482334'};
 const round=Math.round, pi=Math.PI;
 function fifth(g,img,s){
    const {rect:r,dot,sprite,span}=tools(g),u=s.fx.u;
    const t=(a,b)=>Math.min(1,Math.max(0,(u-a)/(b-a)));
    const ease=(a,b)=>{const q=t(a,b);return q*q*(3-q*2)};
    const jump=t(.27,.38),hit=ease(.396,.438),kick=ease(.447,.464)*(1-ease(.47,.56));
    const chew1=ease(.518,.552)*(1-ease(.555,.586));
    const stagger=ease(.478,.68),slump=ease(.602,.673);
    const landing=t(.58,.745),spit=t(.806,.884);
    const x=round(s.kids[0].x),y=round(s.kids[0].y);
    const dark=ease(.235,.41)*.48;
    const shadowW=round(7-4*Math.sin(pi*jump)+3*chew1-3*Math.sin(pi*landing));
    const shadowX=round(17*landing),shadowY=round(-34+33*jump+3*landing);
    g.save();g.translate(x,y);g.imageSmoothingEnabled=false;
    r(shadowX-shadowW,shadowY,2*shadowW+1,2,'#0b041383');
    r(shadowX-shadowW+2,shadowY-1,2*shadowW-3,4,'#0b041355');
    // 明莉の足元の陰と血溜まり。肉体の着地より半拍遅れて床の溝を伝う。
    if(dark){
       const v=g.createRadialGradient(0,-17,31,0,-17,185);
       v.addColorStop(0,'#0b081400');v.addColorStop(.66,'rgba(34,7,29,'+dark*.66+')');
       v.addColorStop(1,'rgba(5,2,11,'+dark+')');
       r(-x,-y,308,297,v)
    }
    const stain=ease(.562,.835);
    const ripple=ease(.68,.97);
    if(stain>0){
       for(let j=-5;j<=5;j++){
          const w=round((1-(j/6)**2)*stain*15);
          if(w<1)continue;
          span(-11,j,-w-1,w,'#290d1b');
          span(-11,j,-w,w-1,j<-1?velvet:'#65132a');
          if(j%4===1)span(-11,j,-w-1-round(ripple*7),-2,'#76162d')
       }
       for(let i=0;i<24;i++){
          const a=i*2.4,dy=round(stain*Math.sin(a)*7),dx=round(stain*Math.cos(a)*15);
          dot(-12+dx,dy+1,i%3?velvet:wound)
       }
    }
    r(-8,-2,16,3,'#140d1ca6');r(-6,-3,12,5,'#14071875');
    // 髪を飲み込む前はいつもの後ろ姿。首元まで噛んだあと膝が折れる。
    const twitch=(u>.369&&u<.424?Math.sign(Math.sin(u*310)):0)+round(2*kick);
    if(hit<.55){
       g.drawImage(img.akari,32,96,32,32,-16+twitch,-31,32,32)
    }else if(slump<.61){
       g.save();g.translate(twitch-round(4*stagger),round(stagger*2));
       g.rotate(-stagger*.82);
       g.drawImage(img.akari,32,114,32,14,-16,-13,32,14);
       r(-5,-12,10,2,'#eed6b8');r(-3,-14,6,4,velvet);
       r(-2,-13,4,3,wound);r(-1,-13,2,1,'#e39e79');
       for(let j=0;j<4;j++)r(-3+2*j,-12,1,round((2+3*(j%2))*stagger),wound);
       g.restore()
    }else{
       r(-17,0,30,3,'#1c081bb5');
       sprite(-3,-1-round(2*Math.sin(pi*t(.676,.716))),blouse,fall)
    }
    // 縫い目が開いて、下あごが帽子のように頭全体を覆う。胴は軌道の後ろを追う。
    const arms=round(ease(.292,.365)*3);
    const a=round(17*landing+twitch*(1-landing));
    const b=round(-43+12*jump-8*Math.sin(pi*jump)+23*landing-7*Math.sin(pi*landing)+2*hit+2*chew1);
    const bite=t(.318,.37)*(1-hit);
    const chew=t(.409,.428)*(1-ease(.55,.63));
    const rest=round(ease(.77,.795)*2*(1-ease(.8,.827)));
    const w=round(8+3*bite);
    const mouth=round(bite*14+5*chew+2*chew1);
    g.save();g.translate(a,b);
    if(u<.317||u>=.692){
       const shot=u<.317, crouch=shot?round(2*t(.24,.27)*(1-jump)):rest;
       if(!shot&&u>=.883){
          // 残ったリボンと髪留めだけが赤い。
          r(-6,7,13,2,velvet);
          for(let i=0;i<9;i++)dot((i*7%17)-7,7+(i*3%5),wound)
       }
       const face=dolls[1].front.slice();
       if(u>.174){
          face[7]='.KlllkkllkkllK.';face[8]='.KlllklllkllmK.';
          if(u>.66){
             face[9]='.KmqqmbrbmqqmK.';face[10]='..KmmbrbbmmmK..';
             face[11]='...KarbrbbaK...';face[12]='..KlKbrwprKlK..';
             face[13]='..KwmKblrKmwK..'
          }
       }
       sprite(0,crouch,rabbit,face);
       if(!shot){
          r(-3,crouch+1,6,1,night);r(-3,crouch+2,3,1,wound);
          if(!spit){r(-4,crouch+2,4,1,'#d44e3f');dot(-1,crouch+3,'#ffb28d')}
       }
    }else{
       const jaw=round(3+mouth);
       // 縫い目と歯は左右対称にしない。開いたときには頭の両側にだけ歯がかかる。
       // 広がる唇に沿って、髪のうち実際に覆われた位置だけを内側に戻す。
       for(let j=0;j<=jaw;j++){
          const v=j/jaw;
          const edge=Math.max(2,w-round((v-.42)**2*18));
          span(0,j,-edge-2,edge+2,night);
          span(0,j,-edge,edge,'#410f1d');
          span(0,j,-edge+1,edge-1,night);
          const width=edge-1-round(t(.408,.421)*edge),sy=31+b+j;
          if(width>0&&sy>=0&&sy<18){
            g.drawImage(img.akari,48-width+a-twitch,96+sy,2*width,1,-width,j,2*width,1)
          }
          for(const dir of [-1,1]){
             const f=dir*edge;
             span(0,j,f-1,f+1,dir<0?'#dca295':'#9e776e');
             dot(f-dir,j,j%3===1?'#ecc9a1':'#744041');
             dot(f-2*dir,j,j%5===2?drop:velvet);
             if(j>2&&j<jaw-3&&(j+(dir===1?1:0))%4===0){
                dot(f-2*dir,j,'#e6cdaf');dot(f-3*dir,j,'#aa866e')
             }
          }
       }
       sprite(0,-9,rabbit,snout);
       span(0,jaw,-w+5,w-5,'#dab49f');span(0,jaw+1,-w+6,w-6,'#754552');
       for(let j=-6;j<7;j+=3){
          const k=round((6-Math.abs(j))/3);
          r(j,1,2,1,'#c26f64');r(j,2,1,2+(j%2===0?1:0),'#f7e3bd');
          if(mouth>5)r(j,jaw-4+k,1,2,'#e7ba97')
       }
       for(let dir of [-1,1]){
          const dx=(2+arms)*dir;
          r(dx-2,jaw-1,4,5,night);r(dx-1,jaw-1,3,4,'#d6aca2');
          r(dx-1,jaw+2,2,1,'#fff2cd')
       }
       if(u>.414){
          span(0,jaw,-6,6,velvet);r(-5,jaw,7,1,drop);
          for(let i=0;i<4;i++)r(-5+i*3,jaw+1,1,1+round((1+Math.sin(i*9))*3*chew),wound)
       }
    }
    g.restore();
    // 飛沫は全部同時に止めず、少しずつ床に落とす。
    if(u>.417)for(let i=0;i<30;i++){
       const v=t(.417+(i%5)*.002,.49+(i%7)*.022);
       if(v===0)continue;
       const xx=round((i&1?1:-1)*v*(10+25*Math.abs(Math.cos(i*7))));
       const yy=round(-16+(15+(i*13%17)-7)*v-(8+(i*19%13))*Math.sin(v*pi));
       const col=i%2?velvet:v<.77?drop:wound;
       r(xx,yy,v<.58||i%4===0?2:1,i%3===0?2:1,col)
    }
    if(spit){
       const ax=round(14-9*spit),ay=round(-3+13*spit-5*Math.sin(pi*spit)-1.8*Math.sin(pi*t(.89,.948)));
       r(ax-1,ay,6,2,night);r(ax,ay,4,1,'#ff6852');dot(ax+1,ay,'#ffd5a9')
    }
    g.restore()
 }
 return {seat,hold,card,key,turn,fifth}
})();
