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
 const carrot={X:'#53231c',r:'#9b3720',o:'#e45a18',a:'#ff8b21',h:'#ffb844',w:'#ffe593',G:'#233722',g:'#39602c',l:'#73993a',y:'#b3c04d'};
 const fried={X:'#632d18',t:'#813919',d:'#aa4d1c',a:'#d97818',o:'#f29c23',h:'#ffc449',w:'#ffe783',c:'#fff6c4',n:'#8c491a'};
 const fish={K:'#1f1f30',s:'#243556',b:'#28517b',m:'#337fa1',l:'#77b8ce',i:'#c3e0dc',w:'#fff7d1'};
 const bone={K:'#393042',f:'#72697b',l:'#c7b997',i:'#e5ddc0',w:'#fff6df',r:'#935137'};
 function fresh(b,x,y,n){
   const {span,sprite}=b;
   span(x,y+4,-14,12,'#a19692');span(x,y+5,-9,10,'#b2a59c');
   if(n===0){
     sprite(x,y-1,carrot,[
      '......GG...GG',
      '.....GlgG.GlgG',
      '...G.GylgGllgG',
      'GGGgG.GllGlgG',
      'Glylgg.GlgGGXXXXXX',
      '.GggllgGlgGXaahhhaXXXX',
      '...GGgggggGahwwwaoahhhXXX',
      '.GGllggggGrahhaaooahhaahhXXX',
      '.GgggGGGGXoaaoaaaaaaaaoaahhhXXX',
      '..GG.....XoaaooaaaaaaaaoaaaaaaaXXX',
      '.........XrooaooaaaaooaaaaaaoaaaaaXX',
      '..........XrooaoaooaooooooaaaaaoooorXX',
      '..........XroorroooooroooooooorooooorrX',
      '...........XrroooooorrroorrrrroorrrrXXX',
      '............XXrrrrrrrrrrrXXXXXXXXXXX',
      '..............XXXXXXXXXXX'
     ])
   }else if(n===1){
     sprite(x,y,fried,[
      '.........XX..........XXX',
      '........XwwXX.......XhhhXX',
      '.......XwhohhXX....XhowhohXX',
      '......XwhhoahhoXX.XhhoohooohXX',
      '.....XhohhhdohhhoXhhahhdohoohhXX',
      '....XhoahhoohhohXhwhooohoohadoohXX',
      '...XoahhadoahaahwhhohaahaoohhhhoooXX',
      '..XohoohhaoohoaXhhahahohhoadoohhaaaX',
      '.XhhoooodohooohXoohoahoohohhaoooaaaX',
      'XoahaohhohaoooXoooooaooohhoaaadddttX',
      'XahhooooadadoaXoadoaaddaddtttwhccndX',
      'XadddaadddttttXtttnwccwhcwwcwnnddtX',
      'XtttwncwcchdwnXwwcwhhcwhnandddttXX',
      '.XdddhwawcaadXXaaadddddtttXXXXX',
      '..XtttddtXXXX..XXXXXXXXXXX',
      '...XXXXXX'
     ])
   }else{
     sprite(x,y,fish,[
      '...............KKKK.................KK',
      '.............KKmmmbKK.............KKlK',
      '..........KKKbbssssbbKKK........KKlmbK',
      '.......KKKbbmmmllllmmmbbKK....KKlmmbK',
      '....KKKbbmmmillimllmlmmmbbKK.KmmlmbK',
      '...KmmlllmblmlmlimlmmlmmlmmbKlmmbbK',
      '..KmiwwwlmblmmmlmmlmlmmmlmlmmbbssK',
      '.KllwKKwlmmlmiilmlmmlmlmlmmllmbbK',
      'KliiwKKwllbliiilllilillilllmmmlmsK',
      'KliiiwwillblilliiiliiililllmmslbmsK',
      '.KKKslliibmlwimmmiiililiillKK.KblmsK',
      '..KiiwwwbiiiwKKbbmiiiiiiKKK....KKmbsK',
      '...KKiwwwwwwwwwKKbswwKKK.........KKbbK',
      '.....KKKiiwwwwwwwKKKK',
      '........KKKKKKKKK'
     ])
   }
 }
 function scraps(b,x,y,n){
   const {dot,span,sprite}=b;
   if(n===0){
     sprite(x-7,y-2,carrot,[
       '...GG....GG',
       '.GGglG..GlgG',
       'GylgggGGllG',
       '.GglgggglgGXXXX',
       '..GGglgggGahhhaX',
       'GGggllggGohhaooX',
       'GllggGGGGoaaaoX',
       '.GG.....XrooaoX',
       '.........XorrooX',
       '..........XXXXX'
     ]);
     for(const [a,z] of [[1,-2],[6,2],[9,1],[24,1],[24,3],[28,2]]){
       span(x,y+z,a,a+1,carrot.r);dot(x+a,y+z-1,carrot.a)
     }
   }else if(n===1){
     sprite(x+8,y+1,fried,[
       '.....XX',
       '....XhwX',
       '..XXhhhoXX',
       '.XhhadooohX',
       'XohoadddttX',
       'XddtthwctX',
       'XwhcnntXX',
       '.XXXXXX'
     ]);
     for(const [a,z] of [[-15,-2],[-9,3],[-7,1],[-6,-2],[-6,-4],[-3,-3],[2,1],[13,-4],[19,8],[-11,10],[-14,9]]){
       span(x,y+z,a,a+1,fried.t);dot(x+a,y+z-1,fried.o)
     }
   }else{
     sprite(x,y,bone,[
       '.................................KKK',
       '...........K....K....K....K.....KflK',
       '....KKKK...KiK..KiK..KiK..KiK..KflfK',
       '...KflifK...KwK..KwK..KwK..KwKKflfK',
       '..KfiiilKKKKKKwKKKKwKKKKwKKKKwflfK',
       '.KiwKKiiKiiiiliiiliiiillliiilifK',
       'KliiKKliKwwwwwwwwwwwwwwwwwwwwlfK',
       'KiiiillfKKKKKKwKKKKwKKKKwKKKKwflfK',
       '.KKKllffK...KwK..KwK..KwK..KwKKflfK',
       '..KifiifK..KiK..KiK..KiK..KiK..KflfK',
       '...KKKKK...K....K....K....K.....KflK',
       '.................................KKK'
     ]);
     span(x,y+6,-7,-5,bone.r);dot(x+9,y-6,bone.r)
   }
 }
 function plate(b,x,y,slant){
   const {dot,span}=b;
   // 二重の藍の線が入った、厚みのある楕円の白磁。
   const ring=[10,15,18,20,22,23,24,24,24,24,24,23,22,20,18,15,10];
   const off=k=>slant*Math.round(k/3);
   for(let j=0;j<ring.length;j++){
     const r=ring[j],v=y-8+j,a=off(j-8);
     span(x,v+2,a-r,a+r,'#291c2d9f')
   }
   for(let j=0;j<ring.length;j++){
     const r=ring[j],v=y-8+j,a=off(j-8);
     span(x,v,a-r,a+r,'#48323a');
     if(!j||j===16)continue;
     let r1=ring[Math.min(j,16-j)-1];
     span(x,v,a-r1,a+r1,j<=11?'#fff7db':'#c8bcb8');
     span(x,v,a-r1+2,a+r1-2,j>2&&j<14?'#627692':'#b2aaa0');
     if(j<=1||j>=15)continue;
     let r2=ring[Math.min(j,16-j)-2]-3;
     span(x,v,a-r2,a+r2,j<5?'#d2c7ba':'#faf1d9');
     if(j>4&&j<12)span(x,v,a-r2+2,a+r2-2,'#e4dfca');
   }
   span(x,y-7,-7,7,'#fffadc');span(x,y+6,-7,6,'#9c9ea4');
   span(x,y+7,-6,5,'#ded4bd');
   dot(x-21,y-3,'#fff8de');dot(x+21,y+1,'#fff8de')
 }
 function cutlery(b,x,y,slant,knife){
   const {dot,rect}=b;
   for(let j=0;j<14;j++){
     const a=x+Math.round(j*slant/5),z=y-6+j;
     rect(a,z,2,1,'#65545c');
     dot(a,z,j>7?'#bcafb0':'#f4e8d1');
     if(j<5){
       if(knife)dot(a-1,z,'#9c989c');
       else{
         dot(a-1,z,'#d9cdb4');dot(a+1,z,'#e5daca');
         if(j<3)dot(a,z,'#70616c')
       }
     }
   }
 }
 function meal(g,images,gone){
   const b=tools(g),{rect,dot}=b;
   g.drawImage(images.table,0,0);
   // クロスの上だけに細いえんじのテーブルランナーを敷く。
   rect(4,4,212,20,'#3b202a');rect(5,5,210,18,'#794046');rect(5,6,210,16,'#622f39');
   for(let x=6;x<214;x++){
     if(x%3===0)dot(x,5,'#c48a5f');
     if(x%4===0)dot(x,22,'#bc8567');
     if(x%7===0)rect(x,6,1,15,'#2e142531')
   }
   for(let k=0;k<3;k++){
     const x=[44,110,176][k]+(gone?[-1,4,1][k]:0),y=14+(gone?[0,-1,1][k]:0);
     plate(b,x,y,gone?[1,-1,1][k]:0);
     cutlery(b,x-28,y,gone&&k!==1?-1:0,false);
     cutlery(b,x+28,y,gone&&k!==1?-1:0,true);
     if(gone)scraps(b,x,y,k);
     else fresh(b,x,y,k)
   }
 }
 function card(g,x,y,gone){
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
   span(x,y+10,-2,2,'#a36747')
 }
 function table(g,images,s,t){
   const gone=!!s.dusk.gone;
   // 最初に描くときだけ、食事の前と後それぞれの絵を用意する。
   const source=images.table;
   let set=layers.get(source);
   if(!set){set=[];layers.set(source,set)}
   const idx=gone?1:0;
   if(!set[idx]&&typeof document!=='undefined'){
     const c=document.createElement('canvas');c.width=220;c.height=50;
     meal(c.getContext('2d'),images,gone);set[idx]=c
   }
   if(set[idx])g.drawImage(set[idx],42,145);
   else{g.save();g.translate(42,145);meal(g,images,gone);g.restore()}
 }
 return {table,card}
})();
function drawSupper(g,images,s,t){SupperArt.table(g,images,s,t)}
function drawSupperCard(g,x,y,gone){SupperArt.card(g,x,y,gone)}
