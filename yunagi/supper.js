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
 function chair(b,x,y,id,back,pleased){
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
     sprite(x+(id===2?(back?2:-2):0),y-10-Math.ceil(rows.length/2),animal.ink,back&&id===0?flip(rows):rows)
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
 function seat(g,images,s,t,o){
   const d=s.dusk,idx=o.seat,gone=!!d.gone;
   const id=gone||d.pick===idx?null:d.seats[idx];
   const back=!!d.turned||(s.fx?.kind==='turn'&&s.fx.u>=turn.chairs);
   // 作り直すのは座らせる人形や料理が変わったときだけ。
   const source=images.littleKey;
   let cache=layers.get(source);
   if(!cache){cache=new Map();layers.set(source,cache)}
   const stamp=[idx,id,back,gone].join('/');
   let c=cache.get(stamp);
   if(!c){
     c=g.canvas.ownerDocument?.createElement('canvas')||new g.canvas.constructor(52,72);
     c.width=52;c.height=72;
     const b=tools(c.getContext('2d'));
     chair(b,26,31,id,back,id===[1,2,0][idx]);
     table(b,26,68,idx,gone);
     cache.set(stamp,c)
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
   // 鍵は献立の額縁の下に仕込まれている。留め金が左右に離れる。
   const u=s.fx?.kind==='turn'?s.fx.u:0;
   const gap=s.dusk.turned?10:Math.max(0,Math.min(10,Math.round((u-turn.chairs)*80)));
   rect(x-12,y+19,25,6,'#281a1d');rect(x-10,y+20,21,4,'#100c19');
   for(const sign of [-1,1]){
     const a=x+sign*(gap+1);
     rect(sign<0?x-11:a,y+20,11-gap,4,'#9a6943');
     rect(sign<0?x-11:a,y+20,11-gap,1,'#d49d60');
     rect(a,y+21,1,3,'#e6b76c')
   }
 }
 // 金属音の頭を最初の着地に合わせる。食器も椅子も鍵を拾う判定には使わない。
 const turn={duration:2.55,chairs:.34,release:.55,impact:.81};
 function key(g,images,s,t,o,spark){
   const p=s.kids[0],u=s.fx?.kind==='turn'?s.fx.u:1;
   if(u<turn.chairs+.045)return;
   const dt=(u-turn.impact)*turn.duration;
   // 最後に触った人形の位置によらず、明莉と重ならない側から床の中央へ。
   const side=p.x>o.x?-1:1;
   let dx=0,h=0,angle=0;
   if(dt<0){
     const a=Math.max(0,(u-turn.release)/(turn.impact-turn.release));
     const slide=Math.max(0,Math.min(1,(u-turn.chairs-.045)/.14));
     h=(o.y-6-72-7*slide)*(1-a*a);
     dx=9*a+49*Math.sin(Math.PI*a);
     angle=side*a*Math.PI*2
   }else if(dt<.238){
     // 音に合わせて三度、小さくなりながら弾む。
     const [start,end,lo,hi,rise]=dt<.122?[0,.122,9,3,7]:dt<.196?[.122,.196,3,1,3]:[.196,.238,1,0,1];
     const a=(dt-start)/(end-start);
     dx=lo+(hi-lo)*a;h=4*rise*a*(1-a);angle=-side*h*.065
   }
   const x=o.x+side*Math.round(dx),base=o.y-6,y=base-Math.round(h);
   const {span}=tools(g);
   g.save();g.beginPath();g.rect(0,0,House.rooms.supper.w,House.rooms.supper.h);g.clip();
   // 鍵が床から遠いうちは影を薄く、接地したら歯の下まで引き締める。
   const r=8+Math.round(h*.025);
   g.globalAlpha=Math.max(0,1-h/175);
   span(x,base+3,-r,r,'#0d081969');span(x,base+2,1-r,r-1,'#0d08198f');
   span(x,base+4,4-r,r-4,'#0d081957');
   g.globalAlpha=Math.max(0,Math.min(1,(u-turn.chairs-.045)*14));
   g.save();g.translate(x,y);g.rotate(angle);
   g.drawImage(images.littleKey,-9,-4);g.restore();
   if(dt<0)spark(g,x-5*Math.cos(angle),y-5*Math.sin(angle),t);
   else spark(g,x-6,y-3,t);
   g.restore()
 }
 // 食べ終わった椅子に、赤い糸だけが引っ掛かっている。
 // 明莉が振り向くと椅子に座っていたときの顔へ戻る。
 function loose(g,s,t){
    if(!s.dusk.gone||s.dusk.escapedHare)return;
    const {rect:r,dot,sprite}=tools(g),a=s.rush?.type==='hare'?s.rush:s.fx?.kind==='cotton'?s.fx:null;
    const round=Math.round,ink='#170f1c';
    if(!a){
       for(let i=0;i<22;i++){
          let x=75+round(2*Math.sin(i*.32))+Math.min(0,i-11);
          dot(x,149-i,'#962831');if(i<4)dot(x+1,149-i,'#d34644')
       }
       r(62,127,5,2,'#ec8873');if(Math.sin(t*4)>.55){r(63,125,1,5,'#ffdac9');r(61,127,5,1,'#fff9d4')}
       return
    }
    let hop=Math.max(0,Math.sin(Math.PI*a.cycle)),k=a.size;
    const x=round(a.x),y=round(a.y),f=round(4*hop);
    const contact=a.hit||0;
    g.save();g.translate(x,y);
    g.fillStyle='#08020ac4';g.beginPath();g.ellipse(0,0,10+k*4,4,0,0,Math.PI*2);g.fill();
    g.translate(0,-f);
    if(k<.05){sprite(0,-10,rabbit,dolls[1].front);g.restore();return}
    // 断ち切れた縫い糸と縫い目。前足が落ちてから顎が開く。
    const sine=Math.sin(t*18),dir=a.sign||1;
    let jaw=round(k*(7+hop*4+contact*3));
    g.translate(0,-8-jaw);g.scale(dir,1);
    for(let d of [-1,1]){
      let reach=round(6+k*(9+5*hop+contact*10));
      for(let j=0;j<=reach;j++){
        let u=j/reach,yy=round((jaw+6+f)*(1-(1-u)**2)-4*Math.sin(u*Math.PI));
        r(d*j-2,yy-2,5,6,ink);r(d*j-1,yy-1,3,4,'#79525a');r(d*j-1,yy-1,2,2,j%5===1?'#4e3138':'#c79474');
        if(j===reach){r(d*j-3,yy,7,3,ink);for(let i=0;i<3;i++)r(d*(j+i)-1,yy+i,3,1,'#d7a47c')}
      }
    }
    g.save();g.scale(1+k*.67,1+k*.62);
    sprite(0,-5,rabbit,dolls[1].front.slice(0,11));g.restore();
    let w=round(4+k*5);
    for(let j=0;j<jaw+3;j++){
       const z=w-round(j*.32);r(-z-1,j-2,z*2+3,1,'#531827');r(-z,j-2,2*z+1,1,'#170915')
    }
    for(let i=-w+1;i<w;i+=3){r(i,-2,2,1,'#b48667');r(i,-1,1,2+(i%2===0?1:0),'#f3dcbe')}
    r(-w+1,jaw+1,2*w-2,2,'#cca28d');
    for(let i=-w+3;i<w-2;i+=3)r(i,jaw-1,1,2,'#d4b78b');
    for(const d of [-1,1]){
      r(4*d-2,-7,5,4,ink);r(d*4-1,-7,3,5,ink);dot(4*d,-6,'#ff7460');
      r(4*d,-8,1,2,'#613331');r(4*d,-4,1,3,'#621223');
      let h=round(7+(sine+d)*2);
      for(let j=0;j<h;j++)dot(w*d+round(Math.sin(j*.47+t*8)),j,'#b8343e')
    }
    if(k>.1){r(-4,jaw+3,8,3,'#8b2430');r(-3,jaw+3,3,1,'#e14939')}
    g.restore()
 }
 return {seat,hold,card,key,turn,loose}
})();
