'use strict';
// 写真館の古道具。各部品を原寸の格子に描き、光や操作後の変化だけを重ねる。
const Atelier=(()=>{
 const ink={
   '#':'#0d0a16','@':'#131221',a:'#251820',b:'#3a2028',c:'#502c2b',d:'#6c3a31',
   e:'#90513b',f:'#a96542',g:'#cf8753',h:'#f7b77b',
   A:'#151522',B:'#242234',C:'#383345',D:'#504856',E:'#7a6871',F:'#9a8c8a',G:'#c8b4a2',H:'#f5dec0',
   1:'#351e24',2:'#613222',3:'#865027',4:'#ab6e34',5:'#db9e4c',6:'#ffd27b',7:'#fff2b3',
   i:'#173044',j:'#244e62',k:'#377684',l:'#58a6a5',m:'#a1dcd2',n:'#e3f6d7',
   I:'#3f1325',J:'#69192a',K:'#9d2831',L:'#d53939',M:'#fb6854',N:'#ffab6e',
   X:'#706a87',Y:'#aba9b8',Z:'#e2dfd6'
 };
 const sat=u=>Math.max(0,Math.min(1,u)),floor=Math.floor,R=Math.round;
 const pick=c=>c.length===1?ink[c]:c;
 function box(g,x,y,w,h,c){g.fillStyle=pick(c);g.fillRect(R(x),R(y),w,h)}
 function dot(g,x,y,c){box(g,x,y,1,1,c)}
 function line(g,x0,y0,x1,y1,c){
   const n=Math.max(1,Math.abs(x1-x0),Math.abs(y1-y0));g.fillStyle=pick(c);
   for(let i=0;i<=n;i++)g.fillRect(R(x0+(x1-x0)*i/n),R(y0+(y1-y0)*i/n),1,1)
 }
 function sprite(g,x,y,rows){
   rows.forEach((r,i)=>{
     for(let j=0;j<r.length;){
       let start=j,c=r[j++];
       while(r[j]===c)j++;
       if(c!=='.')box(g,x+start,y+i,j-start,1,c)
     }
   })
 }
 function glow(g,x,y,r,col){
   const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,col);v.addColorStop(1,col.slice(0,7)+'00');
   g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2)
 }
 const pool=new Map();
 function layer(g,key,w,h,paint){
   if(pool.has(key))return pool.get(key);
   const c=g.canvas.ownerDocument?.createElement('canvas')||new g.canvas.constructor(w,h);
   c.width=w;c.height=h;const b=c.getContext('2d');b.imageSmoothingEnabled=false;
   b.translate(floor(w/2),h);paint(b);pool.set(key,c);return c
 }
 function stamp(g,key,w,h,paint,x=0,y=0){
   const im=layer(g,key,w,h,paint);g.drawImage(im,x-floor(w/2),y-h)
 }
 // それぞれ木目や雲を決まった位置に固定。再訪しても細部は変わらない。
 function noise(n){
   return max=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return floor(n/4294967296*max)}
 }
 // 蛇腹の付いた大判カメラ。レンズを向けた方向の脚が少しだけ手前に出る。
 function camera(g){
   for(const side of [-1,1]){
     const leg=side<0?['#','g','e','c','b']:['b','e','d','c','#'];
     leg.forEach((c,k)=>line(g,k-2,-25,side*16+k-2,-4,c));
     for(let j=0;j<3;j++){
       const x=side*(10+Math.floor(j*.7));
       line(g,x-2,-12+j,x+2,-12+j,['3','5','1'][j])
     }
     line(g,side*15,-6,side*16,-4,'B');line(g,side*17,-6,side*17,-3,'#');
     line(g,side*16,-3,side*16,-2,'#')
   }
   for(let k=0;k<5;k++)box(g,k-2,-24,1,22,['a','g','e','d','b'][k]);
   sprite(g,-4,-25,[
    '##bbbb###','a3433432a','a6G66652a','a4544442a','.a22122a.','..####...'
   ]);
   sprite(g,-3,-11,['a44442a','a66554a','aa332aa']);
   sprite(g,-2,-4,['aEECa','aDCCa','.DB#.','.###.']);
   sprite(g,-10,-49,[
    '......aaaaaaa........',
    '.....aEEFFCDBa.......',
    '....aDD#####DBa......',
    '...aC#a.....a#Ba.....',
    'aa3453aaaaaaa4543aa..'
   ]);
   box(g,-17,-45,35,21,'#');box(g,-16,-44,33,19,'d');
   for(let j=0;j<4;j++)box(g,-16,-44+j,33,1,['h','g','f','e'][j]);
   box(g,-15,-40,31,15,'b');box(g,-13,-39,27,13,'a');
   for(let x of [-17,14]){
     box(g,x,-42,4,16,'c');box(g,x+1,-42,1,17,'g');
     for(let y of [-44,-29])sprite(g,x,y,['4653','45a4','53a4','3422']);
     dot(g,x+2,-35,'6');box(g,x+1,-33,2,2,'#')
   }
   for(let i=0;i<4;i++){
     box(g,-12+i,-42+i,25-i*2,16-i,'A');
     box(g,-12+i,-42+i,25-i*2,1,i%2===0?'E':'B');
     box(g,-12+i,-42+i,1,15-i,i%2===0?'D':'B')
   }
   sprite(g,-8,-40,[
    'a544444555544442a',
    '45211116654211143',
    '42Daa45655542aD24',
    '42aa56FGG65432a24',
    '42a45FB@@@@G42224',
    '42a5FAjklj@@53214',
    '42a6Djnmkij@54214',
    '42a5Ekkji#@@F4214',
    '42a4Gi@@#@i@E4214',
    '42a36C####@C42114',
    '42aa466CCC4421a14',
    '42Daa3444431aaD14',
    '342aaaaaaaaaaa123',
    'a244445566544432a'
   ]);
   box(g,-19,-25,39,1,'e');box(g,-19,-24,39,1,'a');
   sprite(g,-21,-37,['.441','6652','6632','.432']);
   sprite(g,17,-38,['111.','2321','4642','2441','111.']);
   line(g,17,-35,19,-27,'a');line(g,19,-27,12,-19,'#');
   sprite(g,9,-21,['...aa.','..aDCa','.aDDBa','.aDCBa','.aCCBa','..aaa.'])
 }
 function chest(g,open){
   for(const x of [-24,18]){
     box(g,x,-4,7,4,'#');box(g,x+1,-3,4,2,'c');box(g,x+1,-3,1,1,'5')
   }
   box(g,-27,-16,54,13,'#');
   for(let i=1;i<13;i++)box(g,-26,-16+i,52,1,['b','g','e','d','d','e','d','c','c','d','c','b','2'][i]);
   for(let x of [-25,-15,11,21]){
     box(g,x-1,-15,6,12,'b');
     for(let i=0;i<4;i++)box(g,x+i,-15,1,11,['6','4','4','2'][i]);
     for(let y of [-14,-7])dot(g,x+1,y,'7')
   }
   sprite(g,-4,-15,['#2665543#','26h676553','256544443','14h3##453','1454##433','1343##343','.24#3322.','..a222a..']);
   if(open){
     box(g,-26,-26,52,12,'#');box(g,-25,-25,50,11,'3');
     box(g,-24,-25,48,1,'6');box(g,-23,-24,46,11,'c');
     box(g,-21,-23,42,10,'I');box(g,-20,-22,40,8,'J');
     for(let k of [-18,-7,5,16])sprite(g,k,-21,['.KJ.','K4II','.II.']);
     box(g,-27,-17,54,5,'1');box(g,-26,-17,52,1,'g');box(g,-24,-16,48,4,'#');
     box(g,-19,-15,38,3,'I');box(g,-8,-15,16,3,'#');box(g,-27,-12,54,1,'5');
     for(let k of [-24,21])sprite(g,k,-17,['a42','675','452','241','221'])
   }else{
     for(let j=0;j<10;j++){
       let w=j<3?23+j:26;
       box(g,-w-1,-26+j,2*w+2,1,'#');box(g,-w,-26+j,2*w,1,['a','e','g','f','g','e','d','e','c','a'][j]);
       for(let k of [-w,-15,11,w-4]) ['4','6','4','2'].forEach((c,n)=>dot(g,k+n,-26+j,j===0?'1':c))
     }
     box(g,-26,-16,52,1,'6');box(g,-3,-21,6,6,'1');
     sprite(g,-2,-21,['6553','4333','6553','5##3','5633','4443']);
     for(let i of [-18,15])dot(g,i,-18,'h')
   }
 }
 function basin(g){
   for(let x of [-32,26]){
     box(g,x,-13,6,13,'#');box(g,x+1,-12,4,11,'b');box(g,x+1,-12,1,10,'e');box(g,x+1,-4,4,1,'4')
   }
   box(g,-34,-26,68,17,'#');box(g,-33,-25,66,15,'d');
   for(let y of [-25,-16,-14,-11])box(g,-33,y,66,1,y===-16?'b':'e');
   box(g,-34,-15,68,1,'g');box(g,-34,-14,68,1,'b');
   box(g,-24,-10,48,1,'a');
   for(let x of [-29,3]){
     box(g,x-1,-26,28,11,'#');box(g,x,-26,26,10,'E');box(g,x,-26,26,1,'H');
     box(g,x+1,-25,24,8,'B');box(g,x+2,-24,22,7,x<0?'i':'I');
     box(g,x+1,-18,23,1,'G');box(g,x+2,-24,12,1,x<0?'k':'K');
     box(g,x,-16,26,1,'C');box(g,x+1,-18,3,1,'H');
     if(x===3){
       for(let i=0;i<4;i++){box(g,x+7+i,-23+i,11,1,'e');box(g,x+8+i,-23+i,4+i,1,'H')}
       line(g,x+4,-20,x+10,-20,'K');line(g,x+17,-21,x+20,-21,'M')
     }else{
       for(let i=0;i<3;i++)box(g,x+13-i,-23+i,7,1,'j');
       box(g,x+3,-22,6,1,'l');box(g,x+12,-20,3,1,'m');
       line(g,x-3,-29,x+11,-20,'E');line(g,x-3,-30,x+10,-22,'H');line(g,x-2,-30,x+4,-28,'G');line(g,x+4,-28,x+9,-23,'D')
     }
   }
 }
 function film(g){
   for(let x=-40;x<=40;x++){
     const y=-28-floor((x/40)**2*7);
     dot(g,x,y,'F');dot(g,x,y+1,'#')
   }
   for(let x of [-41,37])sprite(g,x,-37,['.aa.','a64a','a43a','.aa.']);
   for(let [i,x] of [-32,-16,0,17,33].entries()){
     const y=-28-floor((x/40)**2*7);
     const h=i%2?22:16,w=i%2?10:14;
     box(g,x-w/2,y+4,w,h,'#');box(g,x-w/2+1,y+4,w-2,h-1,i%2?'b':'c');
     for(let j=0;j<h-3;j+=3){
       for(let a of [-1,1])dot(g,x+a*(w/2-1)-(a>0?1:0),y+5+j,'g')
     }
     for(let j=0;j<(i%2?3:2);j++){
       const yy=y+5+j*(i%2?7:6);
       box(g,x-w/2+2,yy,w-4,5,i%2?'E':'f');
       box(g,x-w/2+3,yy+1,w-6,3,i%2?'C':'c');
       box(g,x-1,yy,2,4,i%2?'G':'h');dot(g,x,yy+2,'d')
     }
     sprite(g,x-2,y-3,['ed.cf','gf.de','hfcde','gdade','.a54e','.eddf','.e.de','.a.aa'])
   }
 }
 function lamp(g){
   sprite(g,-9,-33,[
    '......######......','.....#DCFDDB#.....','....#ACDFFDCBA....','...#BBA@@@@ACB#...',
    '..#GFEDDDDCDEFF#..','.#DBAABFFCBBBAAB#.','.#B@aBBEEBBA@@@A#.','#BCDCFGGGGFEEDDCB#',
    '#FA@@@@@@@@@@@@@B#','.#AJKMNNNMMLKKIA#.','.#AIGLMMMMMLKJIA#.','.#AJKMNMNMMMLJIA#.',
    '.#AKLNN7NNNMLKIA#.','.#ALMN777NNNLKJA#.','.#ALM777777NMLJA#.','.#ALM777777NMLJA#.',
    '.#ALM777777NMLJA#.','.#AKMN7777NNMLJA#.','.#AKLMN77NMLLKIA#.','.#AJKLMNNMLLKJIA#.',
    '.#AJKKLMLLLKKJIA#.','.#AIJKLLKKKJJIIA#.','.#AIJJJKKJJII@IA#.','.#BCDDDEFEEDDCCB#.',
    '#CDFEEDDDDCCCCCCB#','#BBA@@AABBBABBAAA#','.#CBBAAABCCCBAAB#.','..#CDEDDDDDDCCB#..',
    '...##BAAABBAD##...','.....#AABAA##.....','......#BDCB#......','.......#CC#.......','........##........'
   ])
 }
 function missing(g,img){
   g.drawImage(img.portrait,-17,-42);
   const rng=noise(802);
   // 楕円の中だけ、椅子の座面に鍵束を残す。
   for(let y=-35;y<=-7;y++){
     const b=10.5*Math.sqrt(Math.max(0,1-((y+21.4)/15.1)**2));
     const from=R(-b-.07*(y+21)),end=R(b-.07*(y+21));
     for(let x=from;x<=end;x++)dot(g,x,y,['#241823','#301e2a','#3a2230','#472d33'][Math.min(3,rng(2)+floor((x-from)/8))])
   }
   sprite(g,-9,-30,[
     '.......aaaaa.......',
     '.....aaffgffaa.....',
     '....aefggghggfea...',
     '..aaefeddddddefa...',
     '..a4deaIIIIIIad4a..',
     '..a3cIJKJJJKJIc3a..',
     '..a3cIJJKKKJJIc3a..',
     '..a3cIJJKJKJJIc3a..',
     '..a3cIJJKJKJJIc3a..',
     '..a3cIJJKJKJJIc3a..',
     '..a3cIJJJKJJJIc3a..',
     '.afecIJJJJJJJIcfa..',
     'aheabIIIIIIIIbaefa.',
     'aedcffdddddddffcea.',
     '.a3JKKKKKKKKKKK3a..',
     '.a2JKKKKKJKKKKJ2a..',
     '..aIJJJJJJJJJJIa...',
     '..aeIIIIIIIIIeaa...',
     '...aeeeeeeeeea.....',
     '....cdcccccdc......',
     '....cd.....dc......'
   ]);
   sprite(g,-6,-19,[
     '.565.........',
     '6...53.......',
     '5...45756....',
     '.565...47564.',
     '...56....4.5.',
     '....45.......',
     '.....565.....',
     '.....45......'
   ])
 }
 function print(g,n){
   const rng=noise(313);
   box(g,-27,-48,55,48,'#');box(g,-26,-47,53,46,'b');
   box(g,-26,-47,53,1,'g');box(g,-26,-47,1,46,'e');
   box(g,-25,-46,51,44,'d');box(g,-24,-45,49,42,'a');
   box(g,-23,-44,47,40,'4');box(g,-22,-43,45,38,'1');
   box(g,-21,-42,43,36,'G');box(g,-20,-41,41,32,'D');
   for(let i=0;i<670;i++){
     const x=rng(41),y=rng(32);
     dot(g,x-20,y-41,rng(3)===0?'#3628374b':'#c1bd9f27')
   }
   for(let q of [-1,1]){
     for(let y of [-47,-4])sprite(g,q<0?-26:24,y,['542','472','323']);
     box(g,q<0?-24:19,-46,6,1,'e')
   }
   // かご、縦のカーテン、蝋の高さと消えゆく青を拡大写真にもそろえる。
   box(g,-20,-41,41,32,'#958a7f');
   box(g,-20,-41,26,4,'#b6aa98');box(g,-20,-37,26,1,'#51413f');
   for(let y=-41;y<=-16;y++){
     const x=4+Math.min(3,floor((y+41)*.22));
     for(let i=x;i<=20;i++)dot(g,i,y,['#332631','#5b4944','#4d3d3c','#3f3233','#392931'][(i-x)%5])
   }
   for(let i=0;i<330;i++)dot(g,rng(41)-20,rng(32)-41,rng(2)?'#2c12371a':'#ffedcd1c');
   box(g,-20,-16,41,1,'#402f32');box(g,-20,-15,41,1,'#c7ae94');
   box(g,-20,-12,41,2,'#786458');box(g,-20,-10,41,1,'#523d3a');
   const x=-7;
   for(let a of [-1,1]){
     line(g,x,-32,x+a*6,-30,'b');line(g,x+a*6,-30,x+a*10,-26,'b');
     line(g,x,-32,x+a*4,-27,'#705b55');line(g,x+a*4,-30,x+a*6,-26,'#604e4b');
     box(g,x+(a<0?-10:9),-26,2,14,'a');box(g,x+(a<0?-9:9),-26,1,13,a<0?'G':'E');
     box(g,x+a*7,-25,1,12,'#4c3937');box(g,x+a*3,-25,1,12,'#705c4e')
   }
   sprite(g,x-2,-33,['.GHH.','ababa']);
   box(g,x-8,-30,17,1,'b');box(g,x-11,-27,23,2,'a');
   box(g,x-10,-26,21,1,'#bc976f');box(g,x-7,-26,5,1,'H');
   box(g,x-10,-14,21,2,'a');box(g,x-9,-14,19,1,'#b89670');
   box(g,x-9,-18,18,1,'b');box(g,x-7,-18,14,1,'#d7b78a');
   if(n!==1){
     box(g,-20,-26,4,11,'a');box(g,-19,-25,2,9,'#635044');
     line(g,-20,-26,-16,-25,'G');line(g,-20,-16,-16,-17,'G');
     dot(g,-20,-21,'6');dot(g,-20,-20,'4')
   }else{
     for(let a=-5;a<=5;a+=5)box(g,x+a,-25,1,10,'#493232');
     box(g,x-6,-16,13,1,'b');sprite(g,x+5,-22,['222','362','222'])
   }
   if(n!==0){
     const bx=x-6,by=n===3?-41:-26;
     sprite(g,bx,by,[
       '......@ij@...',
       '.....@kmlj@..',
       '....@jkij7i##',
       '...@jkljiGH@.',
       '..@ijjij5HG@.',
       '.@jjiiFGHG@..',
       '@ki@..@@@....',
       'i....A..A....'
     ])
   }else{
     sprite(g,-13,-15,['........@k@','......@lmj@','....@klij@.','..@lki@....','.mj@.......','G..........'])
   }
   const h=[2,13,9,5][n],top=-14-h;
   box(g,8,-12,11,1,'a');box(g,12,-14,3,2,'3');box(g,9,-14,9,1,'2');
   box(g,12,top,3,h,'H');box(g,14,top,1,h,'#c29969');
   sprite(g,12,top-5,['.5.','.6.','676','565','.2.']);
   glow(g,13,top-3,9,'#ffbb4380');dot(g,13,top-3,'7');
   for(let i=0;i<3;i++)line(g,2+i*2,-41,-19+i*2,-20,'#e4edf61a')
 }
 function projector(g,on){
   for(let x of [-20,15]){
     box(g,x,-13,5,13,'#');box(g,x+1,-12,3,11,'c');box(g,x+1,-12,1,8,'g');
     box(g,x,-5,5,1,'4');box(g,x,-4,5,1,'2')
   }
   box(g,-22,-15,44,6,'#');box(g,-22,-15,44,2,'e');
   box(g,-21,-15,42,1,'g');box(g,-20,-12,40,2,'c');
   box(g,-15,-11,30,1,'4');box(g,-13,-17,21,3,'#');
   sprite(g,-13,-35,[
     '.....a4555542a........',
     '......a43322a.........',
     '......a3a232a.........',
     '....a2346444332a......',
     '..a23CDEFDFED6332a....',
     '.2345DB@ACA#@BA332a...',
     'a45533222BCCCCCC243a..',
     'a2DDDDDDDDCFDDDCFDCa..',
     'a4BBBBAAA@ACCDCCCBBa..',
     'a4B@B@B@B@AC5@4@4@4a..',
     'a3B@B@B@B@AC5@4@4@4a..',
     'a3B@B@B@B@AC5@4@4@4a..',
     'a3B@B@B@B@AC5@4@4@4a..',
     'a3B@B@B@B@AC5@4@4@4a..',
     'a4ABAAAAAAABCDDCCCBa..',
     'a4BCBCCCBBBCCCDCCCBa..',
     'a35345554333DDEDDCCa..',
     'aa33343332223333222a..',
     '.aa1aa2aaaaaa1aa11a...'
   ]);
   sprite(g,6,-35,[
     '..aaaaaaaaaa..',
     '.a5677776654a.',
     '.a6433333443a.',
     '.a7445555443a.',
     '..a65gff433a..',
     '..a6gff4343a..',
     '..a5gff4343a..',
     '.a6755555443a.',
     '.a5433333422a.',
     '..a5gff4343a..',
     'a165Effff442a.',
     'a3a57gff4332a.',
     'a32a65fg433a..',
     'a222a34432a...',
     'a21112222a....',
     '.aaaaaaaa.....'
   ]);
   box(g,-18,-26,5,5,'B');box(g,-17,-25,4,3,'F');box(g,-18,-24,3,2,'a');
   dot(g,-18,-24,'6');
   if(on){
     for(let dx of [-9,-7,-5,-3,0,3])box(g,dx,-26,1,5,'6');
     box(g,8,-35,10,1,'7');glow(g,13,-35,9,'#ffe3a493')
   }else{box(g,8,-35,10,1,'l');dot(g,10,-35,'n')}
 }
 function screen(g,on){
   const rng=noise(5839);
   for(let y of [-65,-5]){
     box(g,-56,y,112,5,'#');box(g,-55,y+1,110,2,'d');box(g,-54,y+1,108,1,'f');
     for(let x of [-55,50])sprite(g,x,y,['a232a','36343','47564','35443','a121a'])
   }
   box(g,-53,-60,106,55,'A');box(g,-52,-60,104,55,on?'E':'#69616d');
   for(let i=0;i<220;i++)box(g,rng(98)-50,rng(48)-59,1,rng(6),i%2?'#F9E7CD13':'#210e2d13');
   box(g,-50,-59,1,53,'#fff7d14f');box(g,49,-59,1,53,'#f8d8a245');
   if(!on)return;
   box(g,-47,-57,94,49,'#423748');
   for(let j=0;j<29;j++)box(g,rng(75)-46,rng(19)-56,4+rng(16),1,'#98888529');
   box(g,-36,-42,72,33,'#4e4148');
   for(let i=0;i<16;i++)box(g,-34,-41+i*2,68,1,i%2?'#ede7cd29':'#17132540');
   for(let x of [-30,24]){
     box(g,x,-53,6,5,'#291d28');box(g,x-1,-53,8,1,'D');
     for(let y=-52;y<-48;y+=2)box(g,x+1,y,4,1,'C')
   }
   for(let i=0;i<8;i++)box(g,-33-i,-49+i,66+i*2,1,i%2?'#302637':'B');
   box(g,-38,-41,76,1,'E');box(g,-37,-40,74,1,'A');
   for(let x of [-35,-12,11,34]){box(g,x,-41,2,32,'A');box(g,x,-41,1,32,'E')}
   for(let j=0;j<15;j++){
     box(g,-j,-55+j,j*2+1,1,'A');if(j>1)box(g,1-j,-55+j,j*2-1,1,j%3===0?'D':'C')
   }
   for(let a of [-1,1]){
     line(g,0,-54,a*13,-41,'#9a7364');line(g,a*7,-46,0,-42,'B');
     for(let y=-57;y<=-9;y++){
       const edge=rng(3)+4+R(Math.cos(y*.36)*2);
       for(let x=0;x<edge;x++)dot(g,a*(46-x),y,rng(7)?'A':'B');
       for(let j=0;j<4;j++)dot(g,a*(46-edge-rng(4)),y,rng(2)?'A':'B')
     }
   }
   box(g,0,-55,1,14,'B');
   // 三列二段。上の左右と下の中央だけに灯り。枠線は暗い窓にも残す。
   for(let j=0;j<2;j++)for(let i=0;i<3;i++){
     const x=-23+i*23,y=-35+j*15,lit=(i===1)===(j===1);
     const glass=lit?'6':'B',wood=lit?'3':'A';
     box(g,x-6,y,13,10,'a');
     for(let k=0;k<5;k++){
       let w=[2,4,5,6,6][k];box(g,x-w,y-4+k,2*w+1,1,'E');
       if(k)box(g,x-w+2,y-4+k,2*w-3,1,glass)
     }
     box(g,x,y-3,1,4,wood);for(let a of [-1,1])line(g,x+3*a,y-2,x+a,y,wood);
     box(g,x-5,y+1,11,9,glass);
     for(let a of [-2,2])box(g,x+a,y+1,1,9,wood);
     for(let z of [0,3,6])box(g,x-5,y+z,11,1,wood);
     box(g,x-7,y+10,15,1,'E');
     if(lit)glow(g,x,y+5,13,'#ffcf788a')
   }
 }
 // 天窓に見える夕景。遠景の山、入江、桟の影、手前の木立を分ける。
 function sky(g){
   const rng=noise(4161);
   g.save();g.beginPath();g.rect(-48,-79,96,71);g.clip();
   const t=g.createLinearGradient(0,-79,0,-12);
   for(const [u,c] of [[0,'#423357'],[.17,'#775075'],[.36,'#d36667'],[.51,'#fc915d'],[.59,'#ffd68c'],[.66,'#d57466'],[.89,'#75445f'],[1,'#342641']])t.addColorStop(u,c);
   g.fillStyle=t;g.fillRect(-48,-79,96,71);
   for(let i=0;i<90;i++){
     const y=rng(27)-67;
     box(g,rng(102)-51,y,rng(15)+1,1,['#f6977563','#ff977364','#f67a6134','#4d355626'][rng(4)])
   }
   for(const [x,y,k] of [[-39,-64,23],[16,-69,12],[42,-55,18],[-12,-53,13],[-40,-45,11],[9,-49,5]]){
     for(let a=-k;a<=k;a++){
       let r=Math.max(1,R((k/4+1)*(1+Math.cos(a/k*2.9))*.5)+rng(3)-1);
       if(a>k*.53&&rng(2))r--;
       if(r>0)box(g,x+a,y-r,1,r,y<-55?'#593a5ba6':'#9c4557a4');
       if(r>=3)box(g,x+a,y-r+1,1,r-2,y<-55?'#51365663':'#b353588a');
       if(rng(4))dot(g,x+a,y-1,rng(3)?'#fe946779':'#ffc28488')
     }
     box(g,x-k-3,y,k*2,1,'#ffb87571')
   }
   glow(g,13,-42,29,'#ffad42e6');glow(g,13,-42,14,'#ffe363cb');
   for(let y=-6;y<=6;y++){
     const w=floor(Math.sqrt(6.5**2-y**2));
     box(g,13-w,-42+y,w*2+1,1,y<-4?'#fff4bc':'#fff9cc')
   }
   box(g,5,-42,9,1,'#ffb26d81');box(g,16,-39,17,1,'#e77d5384');
   // 二重の山影と照り返し。
   for(let x=-49;x<=49;x++){
     let y=-37+R(3*Math.sin(x*.12)+2*Math.sin(x*.3)+Math.cos(x*.72));
     box(g,x,y,1,-29-y,x>1&&x<24?'#ce6f62':'#a45561');
     y=-33+R(Math.cos(x*.14)*3+Math.sin(x*.39))+rng(2);
     box(g,x,y,1,-27-y,x>1&&x<24?'#ae5160':'#85465e')
   }
   box(g,-49,-27,98,2,'#ffa0645a');
   for(let n=0;n<86;n++){
     let x=rng(97)-48,y=rng(13)-28;
     box(g,x,y,rng(9)+1,1,Math.abs(x-12)<8?'#ffbe72b8':'#ff8e655f')
   }
   for(let j=0;j<19;j++){
     const w=1+rng(7);
     box(g,14-rng(6)-floor(w/2),-37+j,w,1,j<8?'#ffac65c2':'#ffdf8cba')
   }
   for(let i=0;i<3;i++){
     for(let x=-49;x<=49;x++){
       let y=R(-24+8*i+2*Math.sin(.24*x+3*i)-Math.abs(x-13)*(i===0?.29:.16))+rng(5);
       if(!i)y-=Math.max(0,Math.min(8,(Math.abs(x)-26)*.4));
       box(g,x,y,1,60,['#55314b','#372741','#211a32'][i]);
       for(let k=0;k<5;k++)box(g,x+rng(5)-2,y+rng(10)-3,rng(3)+1,1,rng(3)?['#60324d','#40263f','#211a32'][i]:'#9c4e54')
     }
   }
   // 木の枝と葉、夕日の縁に一段だけ赤いハイライト。
   for(let [x,y,x2,y2] of [[-46,-40,-24,-54],[-43,-42,-40,-63],[-34,-51,-32,-62],[48,-32,34,-46],[44,-36,42,-56],[45,-65,36,-66]]){
     line(g,x,y,x2,y2,'#39223c');line(g,x,y+1,x2-1,y2,'#2a1b34');
     for(let j=0;j<56;j++){
       const a=x2+rng(15)-7,b=y2+rng(11)-6;
       if(Math.abs(a-x2)+Math.abs(b-y2)>9)continue;
       box(g,a,b,rng(3)+1,rng(2)+1,rng(4)?'#332039':'#47203b');
       if(!rng(6))dot(g,a+1,b-1,'#ab5155')
     }
   }
   for(let x of [-46,-45,39,41,43])box(g,x,-78,1,64,'#35213a80');
   for(let i=0;i<180;i++)dot(g,rng(94)-47,rng(64)-73,i%2?'#31102d18':'#ffdfa41a');
   for(let [x,y] of [[-14,-53],[-6,-56],[1,-52]]){
     line(g,x-2,y-1,x,y,'#4f2840');dot(g,x+1,y-1,'#4f2840');dot(g,x+2,y-1,'#4f2840')
   }
   g.restore()
 }
 function windowFrame(g){
   box(g,-54,-85,108,84,'#0f0d19');box(g,-52,-83,104,80,'b');sky(g);
   for(const x of [-49,-21,20,47]){
     box(g,x,-80,3,73,'a');
     box(g,x+1,-79,1,72,'b');box(g,x+2,-66,1,45,'#ae473e75')
   }
   for(let y of [-57,-29]){
     box(g,-48,y,96,2,'a');box(g,-48,y,96,1,'#371927');
     box(g,-19,y,38,1,'#76322f')
   }
   // 上段アーチの桟と、彫刻の施された左右の窓柱。
   for(let [x,w] of [[-34,12],[0,19],[35,12]]){
     for(const side of [-1,1]){
       let a=x+side*w;
       line(g,a,-58,x,-80,'#1c101c');line(g,a+side,-58,x+side,-80,'#482537');
       line(g,x,-77,x+side*w,-62,'#381b2f');
       line(g,x,-66,x+side*7,-58,'#381d30')
     }
     box(g,x,-78,1,21,'#38192a');
     sprite(g,x-2,-69,['..a..','.a3a.','a464a','.a3a.','..a..'])
   }
   for(let side of [-1,1]){
     const left=side<0?-54:47;
     ['#','c','e','d','b','a','1'].forEach((c,j)=>box(g,side<0?left+j:left+6-j,-82,1,75,c));
     for(let y of [-81,-65,-14]){
       box(g,left-1,y,9,4,'a');box(g,left,y,7,1,'g');box(g,left-1,y+2,9,1,'e');
       dot(g,left+3,y+1,'f')
     }
   }
   for(let [x,y,w,c] of [[-54,-86,108,'a'],[-54,-85,108,'f'],[-53,-84,106,'c'],[-52,-83,104,'e'],[-52,-82,104,'b'],[-50,-81,100,'a'],[-50,-80,100,'#'],[-50,-9,100,'a'],[-51,-8,102,'f'],[-52,-7,104,'e'],[-55,-6,110,'h'],[-55,-5,110,'e'],[-55,-4,110,'c'],[-54,-3,108,'a'],[-52,-2,104,'b'],[-52,-1,104,'#']])box(g,x,y,w,1,c);
   box(g,-18,-8,37,1,'g');box(g,3,-6,22,1,'#ffd588');
   for(let x of [-21,20])sprite(g,x-1,-9,['a342a','a674a','a342a','12321']);
   box(g,-4,-12,9,4,'#291722');box(g,-3,-12,7,1,'5');box(g,-1,-11,2,3,'4')
 }
 // 姿見。銀引きのあるときは人物の周囲にのみうっすら曇りを残す。
 function mirror(g,broken){
   box(g,-31,-81,63,80,'#');box(g,-29,-81,59,76,'b');
   box(g,-25,-76,51,67,'1');
   if(broken){
     g.save();g.beginPath();g.rect(-23,-74,47,64);g.clip();
     box(g,-23,-74,47,64,'#fffbd7');
     const rng=noise(690);
     for(let i=0;i<4;i++){
       for(let a of [-1,1]){
         const x=a*(5+i*4);
         box(g,x,-74,1+i,-10+74,['#f7eead','#d6e7ae','#a7ba88','#859974'][i]);
         for(let j=0;j<80;j++){
           const dx=x+rng(18)-8,dy=-76+rng(33)-i*3;
           box(g,dx,dy,rng(6)+1,rng(2)+1,['#f5f8c6','#cee7ac','#a2cb94','#739d87'][i])
         }
       }
     }
     for(let y=0;y<36;y++){
       let x=R(Math.sin(y*.19)*2),w=2+R(y*y*.0115);
       box(g,-23,y-46,47,1,['#96b784','#b1c785','#98ae81'][rng(3)]);
       box(g,x-w-1,y-46,w*2+2,1,'#fbdf90');
       box(g,x-w,y-46,w*2,1,y<10?'#fffde0':'#fff4bb');
       for(let i=0;i<10;i++){
         const dx=rng(46)-22;
         if(Math.abs(dx-x)>w)box(g,dx,y-46,rng(3)+1,1,i&1?'#cadb91':'#76a67f')
       }
     }
     glow(g,1,-49,36,'#fffde7ed');
     for(let [x,y,dx,dy] of [[-23,-68,11,4],[-23,-62,6,10],[-23,-38,8,-6],[-23,-17,13,-5],[23,-71,-14,17],[23,-60,-5,11],[23,-32,-9,-9],[23,-19,-11,-2],[-12,-10,4,-7],[11,-10,-3,-8],[-8,-74,6,13],[2,-74,-3,7]]){
       for(let j=0;j<=Math.abs(dx);j++){
         const h=R(dy*j/dx)-dy;
         const xx=x+Math.sign(dx)*j;
         box(g,xx,y+dy+h,h>0?1:2,-h,'#84acbaab')
       }
       line(g,x,y+dy,x+dx,y+dy,'#e9fff5');line(g,x,y,x+dx,y+dy,'#4a6685');
       line(g,x,y-1,x+dx,y+dy-1,'#fcffed')
     }
     g.restore()
   }else{
     const grad=g.createLinearGradient(6,-76,-10,-9);
     for(let [a,c] of [[0,'#30304a'],[.4,'#5b5871'],[.73,'#a18583'],[1,'#523c55']])grad.addColorStop(a,c);
     g.fillStyle=grad;g.fillRect(-23,-74,47,64);
     const rng=noise(128);
     for(let j=0;j<250;j++)dot(g,rng(47)-23,-74+rng(64),j%3?'#28182417':'#f8d19d23');
     for(let a of [-41,-36,-12,5,10,14])for(let x=-23;x<=23;x++){
       const y=a-x-20;
       if(y<-74||y>-13)continue;
       box(g,x,y,a===-41?2:1,2,a===10?'#ffeab00c':'#fce7c21e')
     }
     for(let i=0;i<6;i++){
       box(g,-23+i,-74,1,64,'#1515291b');box(g,23-i,-74,1,64,'#120d251f')
     }
   }
   for(let side of [-1,1]){
     ['#','e','c','d','3','a','5','b','2'].forEach((c,i)=>box(g,side*(32-i)-(side===1?1:0),-77,1,70,c));
     for(let y of [-79,-19]){
       sprite(g,side===1?23:-32,y,['a3dggdf2a','135666532','aa322233a','bdddcdeda','adgcbbgaa','acbbbbbaa'])
     }
     const x=side*27;
     for(let yy of [-68,-51,-34])sprite(g,x-2,yy,['..3..','.253.','25h43','.252.','..3..','..4..'])
   }
   for(let i=0;i<9;i++){
     const w=[23,26,28,31,31,30,28,26,24][i];
     box(g,-w,-85+i,w*2,1,['a','5','d','a','g','e','b','d','3'][i])
   }
   box(g,-25,-76,50,1,'g');box(g,-25,-75,50,1,'1');
   for(let j=0;j<10;j++)box(g,-30,-10+j,60,1,['3','f','b','e','d','b','f','c','b','#'][j]);
   sprite(g,-6,-85,[
    '....a3443a....','...a367764a...','a3434e67e4434a','a5455e44e5654a',
    '.a3365ff5633a.','..aa434443aa..','....a3443a....','......aa......'
   ])
 }
 const fresh=(s,k)=>!!(s.dusk&&s.dusk[k]);
 function prop(g,images,s,t,o){
   g.save();g.translate(R(o.x),R(o.y));
   const name=o.id;
   if(name==='tripod')stamp(g,name,42,49,camera);
   else if(/^plate[0-3]$/.test(name))stamp(g,name,55,48,c=>print(c,Number(name[5])));
   else if(name==='lensCase'){
     const open=fresh(s,'lens');
     stamp(g,name+open,54,26,c=>chest(c,open))
   }
   else if(name==='basin')stamp(g,name,68,30,basin);
   else if(name==='filmLine'){
     stamp(g,name,82,37,film);
     if(fresh(s,'birdOut')){
       // 赤灯に触れて紙に戻った試写用の鳥。最後の１枚だけ印画紙の色が違う。
       box(g,23,-29,20,19,'a');box(g,24,-29,18,18,'H');box(g,25,-28,16,14,'E');
       sprite(g,26,-26,[
         '.......@kk@...', '......@lmnk@..','.....@lkj@ka..',
         '....@kklk@@65.', '...@klkjjGH@..','..@lkjj6HH@...',
         '.@kjjjFGH@....','@kk@..@@@.....','l....A..A.....'
       ]);
       box(g,25,-17,16,1,'C');box(g,31,-33,4,7,'2');box(g,32,-32,2,6,'5');
     }
   }
   else if(name==='safeLight'){
     stamp(g,name,22,33,lamp);
     // 印画紙を固定する枠。ガラスの乾板を浸す左側の皿とは別の道具。
     box(g,-12,3,25,19,'#');box(g,-11,4,23,17,'H');box(g,-10,5,21,15,'B');
     box(g,-9,6,19,13,'#29202a');
     for(const x of [-11,9])for(const y of [4,19])box(g,x,y,3,2,'G');
     box(g,-2,3,5,2,'3');box(g,-1,3,3,1,'6')
   }
   else if(name==='lantern'){
     const on=fresh(s,'lit')||s.fx?.kind==='birdTrial';
     stamp(g,name+on,46,35,c=>projector(c,on))
   }
   else if(name==='screenGlass'){
     const on=fresh(s,'lit');
     stamp(g,name+on,112,65,c=>screen(c,on))
   }
   else if(name==='sunset')stamp(g,name,110,86,windowFrame);
   else if(name==='lastMirror'){
     const broken=fresh(s,'broken');
     stamp(g,name+broken,64,85,c=>mirror(c,broken))
   }
   else if(name==='missingWoman')stamp(g,name,34,42,c=>missing(c,images));
   g.restore()
 }
 function beam(g,x,y,t,h,mirror){
   const l=mirror?48:96;
   g.save();g.translate(x,y);g.globalCompositeOperation='screen';
   glow(g,mirror?0:12,-33,mirror?74:95,mirror?'#fff5c582':'#ff9c4c8c');
   glow(g,10,-18,135,mirror?'#dbffd943':'#fd662236');
   // 日向と日陰で色温度を変え、窓枠の影が床に長く落ちるようにする。
   for(let j=0;j<h;j++){
     const u=j/h,border=mirror?0:Math.abs(((j+8)%46)-9);
     const dy=R(j*.34),span=1+u*.66;
     const a=mirror?-dy:dy;
     if(!mirror&&border<2)continue;
     g.globalAlpha=(1-u)**1.2*(mirror?.41:.37);
     const bands=mirror?[[-24,48]]:[[-46,25],[-18,37],[23,24]];
     for(const [w,m] of bands){
       const left=R(w*span)-a;
       box(g,left,j+6,R(m*span),1,mirror?'#fff3a8':w===-18?'#ff9c42':'#ff773e')
     }
   }
   g.globalAlpha=1;
   for(let n=0;n<22;n++){
     const p=(n*47+floor(t*5))%153;
     const a=R(Math.sin(t*.6+n*2)*4)+(n*13)%l-floor(l*.5)-floor(p*.16);
     g.globalAlpha=.18+sat(Math.sin(n*5+t*.92))*.44;
     dot(g,a,p,mirror?'#fffedf':'#ffce93')
   }
   g.restore()
 }
 function projection(g,t,m){
   const a=m.items.find(o=>o.id==='lantern'),b=m.items.find(o=>o.id==='screenGlass');
   if(!a||!b)return;
   const x=a.x+13,y=a.y-35;
   const n=y-b.y+14;
   g.save();g.globalCompositeOperation='screen';
   for(let i=0;i<n;i++){
     const k=i/n,w=R(2+42*k),cx=R(x+(b.x-x)*k);
     g.globalAlpha=(1-.80*k)*(.205+.018*Math.sin(15*t));
     box(g,cx-w,y-i,2*w,1,'#d5bb85');
     g.globalAlpha*=.65;
     box(g,cx+R(w*.3),y-i,1+R(w*.18),1,'#f4d696');
     box(g,cx-w,y-i,1,1,'#ffcd75')
   }
   g.globalAlpha=1;glow(g,x,y,19,'#ffdb8cbd');glow(g,b.x,b.y-28,78,'#ffbb6025');
   for(let i=0;i<13;i++){
     const k=((i*19+t*3)%99)/100;
     dot(g,x+R((b.x-x)*k+(2+39*k)*Math.cos(i*42+t*.17)),y-R(k*n),'#ffedca8a')
   }
   g.restore()
 }
 function light(g,images,s,t,m){
   if(!m||!['studio','archive','dark','projection','four','attic','glass','nursery'].includes(m.key))return;
   g.save();g.beginPath();g.rect(7,4,m.w-14,m.h-8);g.clip();
   if(m.zones){g.beginPath();for(const [l,y,r,b]of m.zones)g.rect(l,y,r-l,b-y);g.rect(0,0,m.zones[0][2],98);g.clip()}
   const d=s.dusk||{},k=m.key;
   if(k==='dark'){
     const o=m.items.find(o=>o.id==='safeLight');
     box(g,0,0,m.w,m.h,'#25011443');
     if(o){
       glow(g,o.x,o.y-17,187,'#b9081d72');
       glow(g,o.x,o.y-17,68,'#ef181e5f');
       g.globalCompositeOperation='screen';glow(g,o.x,o.y-17,32,'#ff361878');
       glow(g,o.x,o.y-17,12,'#ff803d88');
       glow(g,o.x,157,49,'#f2291642')
     }
     glow(g,91,116,59,'#ff41412b')
   }else if(k==='four'||k==='attic'){
     const w=m.items.find(o=>o.id==='sunset');
     box(g,0,0,m.w,m.h,d.dawn?'#6fddff0c':'#64233616');
     if(w)beam(g,w.x,w.y,t,m.h-w.y,!!d.dawn)
   }else if(k==='glass'){
     const w=m.items.find(o=>o.id==='lastMirror');
     if(w&&d.broken)beam(g,w.x,w.y,t,m.h-w.y,true);
     else if(w){glow(g,w.x,w.y+1,126,'#ab6c5431');glow(g,w.x,w.y-26,56,'#e8ad8321')}
   }else if(k==='nursery'&&!d.dawn){
     // 磨りガラスなので枝と窓枠の暗さを保ちながら、空の色だけを映す。
     const w=m.items.find(o=>o.key==='mist');
     if(w){
       g.save();g.translate(w.x,w.y);
       const grad=g.createLinearGradient(0,-74,0,-14);
       for(const [u,c] of [[0,'#7a5275'],[.43,'#e47152'],[.78,'#ffb251'],[1,'#b35c5e']])grad.addColorStop(u,c);
       g.globalCompositeOperation='color';g.fillStyle=grad;
       for(let j=0;j<65;j++){
         const half=Math.min(17,1+floor(j*.84));
         g.fillRect(-half,-79+j,2*half+1,1)
       }
       g.globalCompositeOperation='screen';
       glow(g,5,-40,39,'#ffae3754');glow(g,0,-35,78,'#fc483627');
       glow(g,1,28,52,'#ff873333');
       for(let j=0;j<81;j++){
         if(j%27>23)continue;
         g.globalAlpha=.18*(1-j/81);
         for(let dx of [-15,1])box(g,dx-j*.22,9+j,13,1,'#ff903e')
       }
       g.restore()
     }
     glow(g,121,143,119,'#ea82402a')
   }else{
     if(k==='archive'){
       for(let o of m.items){
         if(!/^plate[0-3]$/.test(o.id))continue;
         glow(g,o.x,o.y-10,64,'#6898c025')
       }
       glow(g,170,162,54,'#9da4eb21')
     }else if(k==='projection'&&(d.lit||s.fx?.kind==='birdTrial'))projection(g,t,m);
     else glow(g,m.w/2,144,188,'#6098cd19')
   }
   g.restore()
 }
 return {prop,light}
})();
