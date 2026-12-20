'use strict';
// 写真箱と、階段の扉にはめ込まれた真鍮の窓。
// 絵の座標はマップと同じ 416 × 312。文字だけを画面解像度で組む。
const Plates=(()=>{
 const paper='#f3e7ce',gold='#f5cf86',brass='#a58151';
 const font='"Hiragino Mincho ProN","Hiragino Mincho Pro","ヒラギノ明朝 ProN","YuMincho","Yu Mincho","Noto Serif CJK JP","Noto Serif JP","MS PMincho",serif';
 const times=[1,2,3,0];
 const source=[false,false,false,false,true,false];
 const target=[true,false,true,false,true,false];
 const plateX=[71,162,253,344],winX=[127,208,289],winY=[93,173];
 const clip=(n,a,b)=>Math.max(a,Math.min(n,b)),r=Math.round;
 const isView=b=>b.type==='photo'||b.type==='image';
 function start(type,index=0){
   return {type,index:clip(index|0,0,type==='windows'?5:3),order:[],lights:source.slice(),wrong:false,focus:0}
 }
 // 一番下の二つの操作は、どちらの仕掛けでも左が初期化、右が閉じる。
 function hit(b,x,y){
   if(!b||x<0||y<0||x>=1248||y>=936)return;
   if(isView(b))return 'ok';
   x/=3;y/=3;
   const photo=b.type==='order',n=photo?4:6;
   if(y>=249&&y<=295){
     if(x>=85&&x<216)return 'at'+n;
     if(x>=223&&x<=331)return 'at'+(n+1);
   }
   if(photo){
      if(x>=26&&x<=389&&y>=68&&y<241)return 'at'+Math.floor((x-26)/91)
   }else if(x>=87&&x<=329&&y>=53&&y<=212)
      return 'at'+(Math.floor((x-87)/81)+(y>=133?3:0))
 }
 function input(b,action){
   if(!action||!b)return;
   if(action==='back')return 'close';
   if(isView(b))return action==='ok'?'close':undefined;
   const order=b.type==='order',n=order?4:6,cols=order?4:3;
   let i=b.index,j=i;
   if(/^at[0-7]$/.test(action)){
     i=+action[2];if(i>n+1)return;
     b.index=i;action='ok'
   }
   if(action==='ok'){
     if(i===n+1)return 'close';
     b.wrong=false;
     if(i===n){
       b.order=[];b.lights=source.slice();b.index=0;
       return 'click'
     }
     if(order){
       const prior=b.order.indexOf(i);
       if(prior>=0){b.order.splice(prior,1);return 'click'}
       b.order.push(i);
       if(b.order.length<4)return 'click';
       if(times.every((v,k)=>v===b.order[k]))return 'solved';
       b.wrong=true;b.order=[];
       return 'wrong'
     }
     // 十字につながる窓だけを裏返す。右端から左端にはつながらない。
     b.lights=b.lights.map((v,k)=>Math.abs(k%3-i%3)+Math.abs((k/3|0)-(i/3|0))<=1?!v:v);
     return b.lights.every((v,k)=>v===target[k])?'solved':'click'
   }
   if(action==='left'||action==='right'){
     const d=action==='right'?1:-1;
     if(i>=n)j=n+(i===n?1:0);
     else j=i-i%cols+(i%cols+d+cols)%cols
   }else if(action==='up'||action==='down'){
     const d=action==='down'?1:-1;
     if(i>=n){
       const col=b.focus%cols;
       const sameSide=(col<cols/2)===(i===n);
       j=(sameSide?col:i===n?0:cols-1)+(d<0?n-cols:0)
     }else{
       j=i+d*cols;
       if(j<0||j>=n){b.focus=i;j=n+(i%cols<cols/2?0:1)}
     }
   }
   if(i!==j){b.index=j;return 'click'}
 }

 // 原画は最初の一回だけ作成。粒子の位置を固定して、古い印画紙の質感を残す。
 const sheets=new WeakMap();
 function sheet(create,key,w,h,draw){
   if(!sheets.has(create))sheets.set(create,new Map());
   const pool=sheets.get(create);if(pool.has(key))return pool.get(key);
   const surface=create(w,h),g=surface.getContext('2d');
   g.imageSmoothingEnabled=false;draw(g);
   pool.set(key,surface);return surface
 }
 function art(g,seed=21){
   const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(r(x),r(y),r(w),r(h))};
   const dot=(x,y,c)=>box(x,y,1,1,c);
   const line=(x0,y0,x1,y1,c)=>{
     let n=Math.max(1,Math.abs(x1-x0),Math.abs(y1-y0));
     for(let i=0;i<=n;i++)dot(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c)
   };
   const frame=(x,y,w,h,c,d=c)=>{
     box(x,y,w,1,c);box(x,y,1,h,c);box(x,y+h-1,w,1,d);box(x+w-1,y,1,h,d)
   };
   const fade=(x,y,w,h,a,b)=>{
     const f=g.createLinearGradient(x,y,x,y+h);
     f.addColorStop(0,a);f.addColorStop(1,b);box(x,y,w,h,f)
   };
   const glow=(x,y,radius,a)=>{
     const z=g.createRadialGradient(x,y,0,x,y,radius);
     z.addColorStop(0,a);z.addColorStop(1,a.slice(0,7)+'00');
     box(x-radius,y-radius,radius*2,radius*2,z)
   };
   const rnd=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296*n)|0;
   return {box,dot,line,frame,fade,glow,rnd}
 }
 function sprite(g,x,y,rows,ink){
   for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
     const col=ink[rows[j][i]];
     if(col){g.fillStyle=col;g.fillRect(x+i,y+j,1,1)}
   }
 }
 // 目の上に淡い眉、脇腹に橙、青い尾を持つ小鳥。
 const plumage={k:'#1c2232',d:'#254465',m:'#326b92',b:'#579dc2',s:'#b0dbe0',
    g:'#655349',a:'#e7ad58',o:'#a36539',w:'#fcf5da',v:'#c2b49a',h:'#8a8073'};
 function bird(g,x,y){
   sprite(g,x-14,y-16,[
    '.............kkkkk....',
    '...........kdbbbmmk...',
    '..........kdmbbsswwk..',
    '..........kdmmbdkkdk..',
    '.........kkdmmdkwkdkkk',
    '........kdbmmmdkkkko..',
    '.......kmbmmbmdvwwk...',
    '......kmbdddmmmovwwk..',
    '.....kdmmbmdkmaavwwk..',
    '....kkdmmdkdkaaawwvk..',
    '...kdmdkdkkdaaaawvk...',
    '..kdmdkkkdoaavvvvhk...',
    '.kmbkdkkkghvvvhhkk....',
    'kbmkdk....kkkkkk......',
    'kmkk........g..g......',
    'dk.........kg..kgk....'
   ],plumage)
 }
 function photo(g,i){
   const {box,dot,line,fade,frame,glow,rnd}=art(g,510);
   const iron='#332c2c',hi='#ebd4a2';
   // 窓の外、夕方に沈む林。鳥とろうそくの光だけにわずかな色が残っている。
   fade(0,0,84,108,'#baad99','#f3ead0');
   for(let j=0;j<4;j++){
     for(let x=0;x<84;x++){
       const y=23+j*11+r(5*Math.sin(x*.11+j*2))+rnd(4);
       box(x,y,1,86-y,['#aaa18f','#978e80','#787266','#625c54'][j])
     }
   }
   for(let x of [3,49]){
     box(x,0,4,86,'#47403d');box(x+3,0,1,86,'#7d7064');
   }
   box(0,12,58,2,'#827769');box(0,13,58,1,'#403a36');
   box(0,69,59,15,'#3d3734');box(0,69,59,1,'#928775');box(0,73,59,2,'#756656');
   fade(54,0,30,85,'#1e1a1a','#4a3e39');
   for(let x=0;x<29;x++){
     const y=32-x*2;
     for(let j=0;j<Math.max(y,0);j++)dot(54-x,j,['#392f2a','#4c423a','#504339','#392f2a'][x%4])
   }
   for(let j=0;j<86;j++){
     const a=54+r(4*Math.sin(.04*j));
     box(a,j,28,1,'#423732');
     for(let k=0;k<26;k++){
       const x=a+k;
       const v=r(2+1.97*Math.sin(.8*k+j*.045));
       dot(x,j,['#282124','#312725','#3c3130','#50463f','#61544b'][v])
     }
     dot(a,j,'#91806d')
   }
   // 窓辺の机。
   fade(0,83,84,25,'#ae9d87','#645647');
   for(let j=0;j<63;j++)box(rnd(80),84+rnd(19),rnd(15)+2,1,rnd(2)?'#21171336':'#efe7bf2d');
   box(0,99,84,8,'#3c3130');box(0,99,84,1,'#cabb99');box(0,102,84,1,'#6d5443');
   // 鳥かごの丸天井、留め金、足。
   const x=31;
   box(8,92,47,4,'#32272185');box(13,94,37,2,'#1c1516a6');
   for(const dx of [-17,17]){
     box(x+dx-2,90,5,5,iron);box(x+dx-1,92,2,2,'#977757')
   }
   box(9,47,45,41,'#fff7d94b');
   for(let a of [-22,-17,-12,-6,0,6,12,17,22]){
     for(let k=0;k<16;k++){
       const f=Math.sqrt(1-Math.pow((15-k)/15,2));
       const xx=x+r(a*f);
       dot(xx,32+k,iron);
       if(Math.abs(a)>15)dot(xx-1,32+k,'#4e4036');
       if(a===-22)dot(xx-2,32+k,hi)
     }
     box(x+a,48,1,38,'#564a4180');
   }
   for(let y of [38,46,48,80,86]){
     const w=y===38?19:23;
     box(x-w,y,2*w+1,2,iron);
     box(x-w+1,y,2*w-1,1,'#8f7554');
     box(x-w+1,y,Math.ceil(w*.74),1,'#d6b989')
   }
   for(let k of [-3,-1,1,3])box(x+k,30,1,4,iron);
   box(x-4,31,9,2,iron);box(x-2,30,4,1,hi);
   for(let j of [9,14,19,43,48,53])box(j,47,j===9||j===53?2:1,43,iron);
   for(let j of [10,20,44])box(j,49,1,36,'#af8f60');
   box(13,69,37,3,'#594435');box(14,69,35,1,hi);
   box(8,87,47,5,iron);box(7,88,49,2,'#634d39');box(9,88,38,1,'#c3a071');
   box(8,91,47,1,'#877052');
   for(let x=12;x<52;x+=8)dot(x,90,'#d2ac67');
   if(i===1||i===2)bird(g,31,69);
   // かごの扉。閉じた写真だけ中央にも真鍮の柵がある。
   if(i===1){
     frame(18,49,27,33,iron);
     for(const j of [23,28,33,39])box(j,50,1,30,'#261a19cf');
     box(18,73,26,2,iron);box(19,73,24,1,'#987345');
     frame(40,60,7,7,iron);box(41,61,5,5,'#b08349');box(42,61,3,2,hi);box(43,63,1,2,iron)
   }else{
     // 開いた扉は左に張り出す。
     for(let k=0;k<15;k++){
       const up=50-r(k*.34),base=80+r(k*.34);
       if(k%4===0||k===14)box(19-k,up,1,base-up,'#291f1d');
       box(19-k,up,1,2,iron);box(19-k,base-1,1,2,iron);dot(19-k,up,hi);dot(19-k,base-1,'#bc9963')
     }
     box(3,61,4,6,'#332724');box(4,62,2,4,'#cba66c')
   }
   if(i===3)bird(g,31,31);
   if(i===0){
     sprite(g,21,83,[
       '..................kkk',
       '...............kkmbbk',
       '.............kdmbbsmk',
       '..........kkdmbsmmkk.',
       '.......kdmmssmmmdk...',
       '.....kdmbssmmddk.....',
       '....kmbssmmddk.......',
       '...kdssmmdkk.........',
       '...bsmmkk............',
       '..s..kk..............',
       '.s...................',
       's....................'
     ],plumage)
   }
   // ろうそくは四枚の時間の物差し。炎の高さに合わせ、たれたろうも増える。
   const y=[79,45,57,69][i],cx=68;
   box(59,92,21,3,'#31251f9c');box(60,91,18,2,'#312826');box(62,90,14,2,'#b79e79');
   box(64,86,9,5,'#594336');box(65,88,3,3,'#a48a62');
   frame(71,84,6,6,'#917453','#b79560');
   box(cx-4,y,9,86-y,'#49362d');box(cx-3,y+1,7,85-y,'#dbbc8c');
   box(cx-2,y+1,3,85-y,'#fff4c7');box(cx+2,y+2,1,84-y,'#c19e72');
   box(cx-3,y,6,1,'#fff5c6');box(cx,y-3,1,4,'#3b2418');
   for(let k=0;k<times.indexOf(i);k++)box(cx-3+k*3,y+1,1,3+2*k,'#fff2ca');
   box(62,85,13,2,'#352624');box(63,85,9,1,'#d7ac6c');
   glow(cx,y-5,19,'#f5ba579c');
   sprite(g,cx-2,y-12,['...o.','..oo.','..oh.','.oho.','.ohoo','ohwho','ohwwo','ohwho','.oho.','..o..'],{o:'#f4b965',h:'#ffdc83',w:'#fffcd8'});
   const shade=g.createRadialGradient(38,53,22,38,53,66);
   shade.addColorStop(0,'#1c111000');shade.addColorStop(.78,'#2519132e');shade.addColorStop(1,'#130b0bc2');
   box(0,0,84,108,shade);
   for(let j=0;j<650;j++)dot(rnd(84),rnd(108),rnd(7)<3?'#301e1933':'#faf5de23');
   frame(0,0,84,108,'#1d1514');frame(1,1,82,106,'#6d5441','#d1ba8e');
   frame(2,2,80,104,'#fff5cd59','#1c0e107a')
 }

 // 幻灯のガラス絵。真鍮の錠も同じ窓枠を用い、外形だけで対応が分かるようにする。
 function pane(g,x,y,on,metal){
   const {box,line,dot,frame,fade,glow}=art(g);
   const deep='#18121a',bronze=metal?'#936645':'#584751',dark=metal?'#3b2620':'#2c2533';
   const pale=metal?'#d7ae6d':'#8f7370';
   const glass=on?'#82452b':'#191b28';
   if(metal){
     box(x-28,y-30,57,64,'#08050bd6');box(x-29,y-29,59,62,'#08050bd6');
     box(x-26,y-35,53,67,deep);frame(x-26,y-35,53,66,'#b88f59','#482e23');
     fade(x-25,y-34,51,63,'#755033','#432d2d');
     frame(x-24,y-33,49,62,'#533624','#ae8050')
   }else{
     box(x-22,y-24,45,52,'#14101d9c')
   }
   box(x-20,y-14,41,39,deep);
   for(let j=0;j<17;j++){
     const a=r(Math.sqrt(1-Math.pow((j-16)/16,2))*20);
     box(x-a,y-30+j,2*a+1,1,pale);
     box(x-a,y-29+j,2*a+1,1,dark);
     if(j>1)box(x-a+1,y-28+j,2*a-1,1,bronze);
     if(j>3)box(x-a+4,y-27+j,2*a-7,1,glass)
   }
   for(let sign of [-1,1]){
     for(let j=1;j<16;j++){
       const w=r(Math.sqrt(1-Math.pow((j-16)/16,2))*20);
       dot(x+sign*(w-1),y-30+j,bronze);
       dot(x+sign*(w-2),y-30+j,dark);
       if(j>3&&j%3===0)dot(x+sign*(w-3),y-30+j,pale);
     }
   }
   for(let i of [-1,1]){
     const px=x+(i<0?-19:16);
     box(px,y-13,4,36,bronze);
     box(px,y-13,1,36,pale);box(px+3,y-13,1,36,dark);
     box(px-2,y-15,8,3,dark);box(px-2,y-15,8,1,pale);
     for(let a of [16,19])box(px-1,y+a,6,3,dark);
     box(px-1,y+16,6,1,pale)
   }
   // ガラスを貫く桟。真上からでも点灯と消灯がすぐ分かるように。
   box(x-15,y-13,31,35,glass);
   for(let j=-23;j<=-13;j++){
     const half=r(14*Math.sqrt(1-Math.pow((j+13)/11,2)));
     box(x-half,y+j,half*2+1,1,on?'#ffc567':'#3d4354')
   }
   fade(x-14,y-12,29,32,on?'#ffe493':'#363649',on?'#d57736':'#1c1c2a');
   for(let i of [-9,0,9]){
     if(on)glow(x+i,y+6,14,'#ffedb3c0');
     box(x+i-4,y-11,1,31,on?'#ffe7c693':'#8f97b449')
   }
   for(let i of [-1,1]){
     line(x+i*2,y-13,x+i*9,y-22,glass);line(x+i*3,y-13,x+i*10,y-22,glass);
     box(x+(i<0?-6:5),y-12,2,33,glass)
   }
   box(x-1,y-24,3,11,glass);
   for(let a of [-14,-2,10])box(x-15,y+a,31,2,glass);
   for(let a of [-13,-1,11]){
     box(x-15,y+a,31,1,on?'#af6b33':'#141420');box(x-15,y+a+1,31,1,on?'#ffdf8bb9':'#8881a02e')
   }
   box(x-21,y+21,43,4,dark);box(x-22,y+21,45,1,pale);box(x-22,y+22,45,1,bronze);
   if(metal){
     for(let s of [-1,1])for(let j of [-29,25]){
       box(x+s*20-1,y+j-1,3,3,'#32201b');dot(x+s*20,y+j-1,pale);dot(x+s*20,y+j,bronze)
     }
     box(x-2,y-30,5,4,'#624023');box(x-1,y-30,3,4,pale);
   }
   if(on){
     glow(x,y-2,33,'#ffb84b40');
     if(!metal)glow(x,y,50,'#ed844431')
   }else{
     line(x-13,y,x-8,y-6,'#7886ab50');line(x+8,y+7,x+13,y+1,'#7886ab3d')
   }
 }
 function house(g){
   const {box,dot,frame,line,fade,rnd,glow}=art(g,122);
   fade(0,0,328,215,'#342b45','#d08c6e');
   for(let j=0;j<130;j++)box(rnd(328),rnd(66),rnd(67),1+rnd(2),rnd(2)?'#d8aaa222':'#160e1c1c');
   glow(70,73,129,'#c181624d');
   // 煙突と両翼の屋根。
   for(let a of [62,245]){
     box(a,20,18,54,'#281e2b');
     for(let y=22;y<65;y+=3){
       box(a+2,y,14,2,'#44303a');box(a+3+rnd(12),y,3,1,'#593c40')
     }
     box(a-2,19,22,5,'#3c2c34');box(a-2,19,22,1,'#825c4e')
   }
   for(let j=0;j<34;j++){
     const m=Math.floor(j*.64);
     box(44-m,38+j,240+m*2,1,j%5===0?'#201a28':j%5===1?'#443646':'#302938');
     for(let k=0;k<20;k++)box(44-m+rnd(235+m*2),38+j,3,1,'#17132463')
   }
   box(43,37,242,1,'#855954');
   // 板張りの壁。夕方の光を受けて上面だけ少し白くなる。
   const cladding=(x,y,w,h)=>{
     box(x,y,w,h,'#392f38');
     for(let j=y;j<y+h;j+=5){
       box(x,j,w,1,'#64505a');
       for(let k=0;k<w/8;k++)box(x+rnd(w-7),j+rnd(3),rnd(8),1,rnd(2)?'#9f776353':'#160d1653');
       box(x,j+4,w,1,'#261e2d')
     }
   };
   cladding(32,70,264,144);
   for(let a of [69,132,196]){
     box(25,a,278,5,'#211824');box(26,a,276,1,'#715250');box(29,a+1,270,1,'#4b383d')
   }
   for(let x of [34,114,207,284]){
     box(x,70,10,149,'#221d2a');box(x,70,1,149,'#725355');box(x+4,70,1,149,'#49383f')
   }
   // 中央の破風と頂飾り。
   for(let j=0;j<57;j++){
     const w=j;
     box(164-w,8+j,1+2*w,1,'#241b27');
     if(j>5)box(169-w,8+j,2*w-9,1,j%4?'#594352':'#41323d')
   }
   for(let d of [-1,1]){
     for(let j=0;j<6;j++)line(164,9+j,108+(d+1)*56,65+j,['#996358','#52393b','#342330','#2d1d25','#171222','#6c4a45'][j]);
     line(164,56,164+d*23,37,'#2e2230');line(164,57,164+d*23,38,'#2e2230')
   }
   box(162,4,5,62,'#2d2230');box(163,4,1,59,'#765154');
   box(163,1,3,16,'#221928');box(161,5,7,3,'#48313f');
   box(112,62,105,6,'#2b202c');box(114,62,101,1,'#705251');
   for(let i=0;i<6;i++)pane(g,80+84*(i%3),105+63*(i/3|0),target[i],false);
   // 両端の木の影。
   for(let d of [-1,1]){
     const edge=d<0?327:0;
     for(let i=0;i<10;i++){
       const x=edge+d*rnd(24),y=rnd(207);
       line(edge,y+50,x+d*39,y,'#171021');line(edge,y+51,x+d*40,y,'#171021')
     }
     for(let n=0;n<118;n++){
       const by=rnd(219),bx=edge+d*(rnd(35)+Math.floor(by*.067));
       for(let z=0;z<160;z++){
          const x=bx+rnd(22)-11,y=by+rnd(18)-9;
          if((x-bx)**2+(y-by)**2>93)continue;
          box(x,y,1+rnd(3),1+rnd(2),['#151327','#1c1a2c','#292035','#342537'][clip(rnd(3)+(by>y?1:-1),0,3)])
       }
     }
     for(let x=0;x<144;x++){
       const h=rnd(7)+7+Math.floor(17*Math.pow(1-x/144,4));
       box(edge+d*x,213-h,1,h+1,'#171624')
     }
   }
   const v=g.createRadialGradient(164,118,88,164,118,190);
   v.addColorStop(0,'#10101400');v.addColorStop(1,'#08060cd8');
   box(0,0,328,215,v);
   for(let j=0;j<4900;j++)dot(rnd(328),rnd(215),rnd(2)?'#ffeed41b':'#07051436');
   frame(0,0,328,215,'#211a23')
 }

 function diamond(g,x,y,c,a=3){
   const {box}=art(g);for(let i=-a;i<=a;i++){const w=a-Math.abs(i);box(x-w,y+i,w*2+1,1,c)}
 }
 function text(g,str,x,y,sz,color=paper){
   g.font='400 '+sz+'px '+font;g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';
   g.fillText(str,x,y)
 }
 function wood(g,windows){
   const {box,frame,line,fade,rnd,glow}=art(g,91);
   const x=windows?41:10,w=416-x*2,y=10,h=292;
   box(x-2,y-2,w+4,h+6,'#060506c7');
   fade(x,y,w,h,'#271b1d','#110e14');
   glow(208,83,201,'#88533138');
   for(let j=0;j<960;j++){
     const t=1+rnd(16);
     box(x+2+rnd(w-t-3),y+3+rnd(h-6),t,1,rnd(2)?'#ae8a4c0b':'#150a1322')
   }
   frame(x,y,w,h,'#a68b61','#5e473c');frame(x+3,y+3,w-6,h-6,'#604633','#70533e');
   // 木箱の縁と、四隅の小さな鋲。
   for(const dx of [-1,1])for(const dy of [-1,1]){
     const a=dx>0?x:x+w-1,b=dy>0?y:y+h-1;
     for(let n=0;n<8;n++){
        line(a+dx*n,b,a,b+dy*n,'#6f5135')
     }
     line(a+dx*13,b+dy*3,a+dx*3,b+dy*13,'#967346');
     line(a+dx*10,b+dy*3,a+dx*3,b+dy*10,'#4d3426');
     line(a+dx*7,b,a,b+dy*7,'#c79955');
     box(a+dx*3-1,b+dy*3-1,3,3,'#382120');
     box(a+dx*3-1,b+dy*3-1,2,2,'#d3ab76');
     line(a+dx*18,b+dy*3,a+dx*37,b+dy*3,'#ae8056');
     line(a+dx*3,b+dy*18,a+dx*3,b+dy*37,'#ae8056')
   }
   if(windows){
     // 窓枠の裏を通る金具。斜め同士はつながらない。
     box(91,49,235,165,'#0d0a10ae');
     frame(91,49,235,165,'#09060d','#684b32');frame(93,51,231,161,'#60452f','#1c1114');
     for(let cy of winY){
       for(let j=0;j<5;j++)box(119,cy+j-2,181,1,['#271817','#977046','#554231','#977046','#271817'][j]);
       for(let cx of [167,249]){
          diamond(g,cx,cy,'#684528',4);diamond(g,cx,cy,'#b68953',3);diamond(g,cx,cy,'#48311f',2);diamond(g,cx,cy,'#cf9b65',1)
       }
     }
     for(let cx of winX){
       for(let j=0;j<5;j++)box(cx+j-2,70,1,110,['#271817','#977046','#554231','#977046','#271817'][j]);
       diamond(g,cx,132,'#a3754d',4);diamond(g,cx,132,'#412a1b',2);diamond(g,cx,132,'#edc57d',1)
     }
   }else{
     box(20,68,376,161,'#0d090b86');
     frame(20,68,376,161,'#0b0911','#594333');frame(21,69,374,159,'#51382a','#1b1110');
     for(let a of plateX){
       box(a-43,79,86,115,'#0a0a0d');
       frame(a-43,79,86,115,'#29191a','#715035');
       frame(a-43,80,86,112,'#0b0b0d');
       box(a-42,192,84,1,'#896344')
     }
   }
 }
 function highlight(g,x,y,w,h){
   const {box}=art(g);
   for(let u of [-1,1])for(let v of [-1,1]){
     const a=u===1?x:x+w-1,b=v===1?y:y+h-1;
     box(a+(u===1?0:-9),b,10,1,'#ffe2a0');box(a,b+(v===1?0:-9),1,10,'#ffe2a0');
     box(a+(u===1?1:-4),b+v,4,1,'#ffd58a');box(a+u,b+(v===1?1:-4),1,4,'#ffd58a')
   }
 }
 function title(g,str,w){
   const {box}=art(g);
   for(let side of [-1,1]){
     const x=208+w*side;box(side>0?x+6:x-36,34,31,1,'#876647');
     diamond(g,x,34,'#c79757',2);diamond(g,x,34,'#ffda96',1)
   }
   text(g,str,208,34,13,'#ffe5b1')
 }
 function button(g,x,w,str,sel,y=271){
   const {box,frame,fade}=art(g);
   fade(x-w/2,y-15,w,30,sel?'#553524':'#271a1b',sel?'#39251e':'#1c1416');
   frame(x-w/2,y-15,w,30,sel?'#ffda90':'#826447',sel?'#d8ae6a':'#5e4333');
   if(sel){
     for(let d of [-1,1])diamond(g,x+d*(w/2-9),y,gold,2)
   }
   text(g,str,x,y,12,sel?'#ffe0a1':'#eedbc0')
 }
 function paint(ctx,images,create,s){
   const b=s.solvedPanes||s.board;if(!b)return;
   const t=s.t||0;
   ctx.save();ctx.scale(3,3);ctx.imageSmoothingEnabled=false;
   const {box,frame,glow}=art(ctx);
   box(0,0,416,312,'#040309ad');
   const plate=k=>sheet(create,'plate'+k,84,108,g=>photo(g,k));
   if(isView(b)){
     box(0,0,416,312,'#03030c7d');
     if(b.type==='photo'){
       box(116,18,184,232,'#1d1314');frame(116,18,184,232,'#e4c890','#694f35');
       box(119,21,178,226,'#aa8b61');frame(119,21,178,226,'#705135','#dbbc8a');
       ctx.drawImage(plate(b.index),124,26,168,216);
       glow(260,26+2*([79,45,57,69][b.index]-6),31+2*Math.sin(t*5),'#ffc45624')
     }else{
       box(39,20,338,225,'#0e0a0b');frame(39,20,338,225,'#ad8c62','#665036');
       frame(42,23,332,219,'#695037','#ae9161');
       ctx.drawImage(sheet(create,'lantern',328,215,house),44,25);
       double(ctx,images,s,t);
       ctx.save();ctx.globalAlpha=.038+.014*Math.sin(t*7)+.011*Math.sin(t*12);
       box(44,25,328,215,'#ffe6bd');ctx.restore();
       for(let j=1;j<=19;j++){
         const x=47+(61*j+Math.floor(2*Math.cos(t*.64+j)))%317;
         const y=30+(37*j+Math.floor(t*(.75+j/8)))%198;
         box(x,y,1,1,'#fff2d059')
       }
     }
     button(ctx,208,100,'戻る',true,275);
     ctx.restore();return
   }
   const windows=b.type==='windows';
   ctx.drawImage(sheet(create,b.type,416,312,g=>wood(g,windows)),0,0);
   if(windows){
     title(ctx,'幻灯と同じ　灯りをともせ',98);
     for(let i=0;i<6;i++){
       const on=b.lights[i],x=winX[i%3],y=winY[i/3|0];
       ctx.drawImage(sheet(create,on?'lit':'dark',64,72,g=>pane(g,32,36,on,true)),x-32,y-36);
       if(!s.solvedPanes&&i===b.index){
         highlight(ctx,x-30,y-37,61,71);
         for(let d of [-1,1])diamond(ctx,x+d*30,y,gold,2)
       }
     }
     if(s.solvedPanes){ctx.restore();return}
   }else{
     title(ctx,'青い鳥の一夜',61);
     for(let i=0;i<4;i++){
       const x=plateX[i],num=b.order.indexOf(i);
       ctx.drawImage(plate(i),x-42,82);
       if(i===b.index){
         highlight(ctx,x-45,79,90,114);
         const y=61+r(Math.sin(t*5)*1.4);
         for(let j=0;j<6;j++)box(x-5+j,y+j,11-2*j,1,j===0?'#fff5c1':'#edbe73')
       }
       box(x-13,199,26,23,num<0?'#0f0b0e':'#e9bf77');frame(x-13,199,26,23,num<0?'#604535':'#ffe2a5',num<0?'#856342':'#94612f');
       if(num>=0)text(ctx,'１２３４'[num],x,211,16,'#33211e');
       else box(x-4,210,8,1,brass)
     }
     if(b.wrong)text(ctx,'留め金は　動かない',208,239,11,'#ffbf96');
     else if(b.order.length)text(ctx,'選んだ写真は　もう一度押すと外れる',208,239,10.5,'#cfb494');
     else text(ctx,'留め金に　白いろうが垂れている',208,239,10.5,'#cfb494');
   }
   button(ctx,153,112,windows?'最初に戻す':'選び直す',b.index===(windows?6:4));
   button(ctx,275,96,'戻る',b.index===(windows?7:5));
   ctx.restore()
 }
 // 赤いランプの下でガラスに浮き上がる像。
 function bath(g,img,s,t,x,y){
   const {box,frame,line,fade,glow,rnd}=art(g,143);
   const u=s.fx.u,fix=s.fx.kind==='fixPlate';
   const q=(a,b)=>clip((u-a)/(b-a),0,1),visible=q(0,.12)*(1-q(.89,1));
   const ink=fix?1:q(.22,.70),tint=fix?'#9d483f':'#732c39';
   const make=(w,h)=>{
     const c=g.canvas.ownerDocument?.createElement('canvas')||new g.canvas.constructor(w,h);
     c.width=w;c.height=h;return c
   };
   g.save();g.translate(x,y);g.globalAlpha=visible;
   box(0,0,416,312,'#080108db');
   glow(180,45,251,'#bd353b62');
   box(86,69,245,185,'#130911');frame(85,66,246,187,'#2b1014','#541d22');
   fade(86,68,244,178,'#a97466','#613233');frame(87,69,242,176,'#e6a985','#965850');
   box(92,75,232,163,'#301017');box(95,78,226,158,tint);
   frame(95,78,226,158,'#501524','#d47d5e');frame(97,80,222,154,'#582228','#de8e77');
   fade(99,82,218,150,'#4e1b20',fix?'#6a3132':'#3e1623');
   glow(220,114,81,'#fa4e342f');
   g.save();
   const bob=r(8*q(.82,.94)-12*(1-q(.03,.24)));
   g.translate(0,bob);
   const plate=sheet(make,'development',328,215,house);
   box(117,98,183,121,'#230a1599');
   box(115,94,183,122,'#f1b497');box(116,95,181,120,'#3e1e27');
   g.save();g.globalAlpha=visible*ink;
   g.drawImage(plate,119,97,175,114);
   g.save();g.globalAlpha*=fix?1-q(.17,.68):1;
   box(119,97,175,114,'#ab262a74');g.restore();
   // 下の中央のガラスだけに、ありえない被写体。
   g.save();g.globalAlpha*=fix?1:q(.60,.72);g.beginPath();g.rect(198,174,18,20);g.clip();
   g.drawImage(img.akari,32,96,32,32,197,173,22,22);
   g.restore();g.restore();
   if(fix){
     // 定着した部分を横切る反射。光が当たった後も窓の絵が残る。
     g.save();g.beginPath();g.rect(119,97,175,114);g.clip();
     const gleam=65+285*q(.27,.77);
     for(let j=0;j<114;j++){
       box(gleam-j*.37,97+j,16,1,'#fff9d434');
       box(gleam-j*.37+18,97+j,5,1,'#fff9d45e');
     }
     g.restore()
   }
   line(116,94,237,94,'#ffd1b6');
   // ピンセットの二つの先が、乾板の縁にかかる。
   for(let i=0;i<3;i++){
     line(104+i,49,131+i,105,['#471e28','#ce9279','#833c35'][i]);
     line(118+i,70,135+i,107,['#35171e','#efb79e','#8d4e49'][i])
   }
   g.restore();
   for(let n=0;n<80;n++){
     const px=104+rnd(196),py=86+rnd(141),cy=r(1.5*Math.sin(t*4+n));
     box(px,py+cy,1+rnd(6),1,n%3?'#ffc3ad27':'#3d091b5d')
   }
   for(let n=0;n<6;n++){
     const k=(u*1.7+n*.28)%1;
     const w=68*k,h=w*.45;
     for(let i=0;i<43;i++){
       const a=i*.15;
       box(192+Math.cos(a)*w,143+Math.sin(a)*h,3,1,'rgba(255,198,157,'+(1-k)*.25+')')
     }
   }
   box(191,237,34,8,'#582725');frame(191,237,34,8,'#623030','#bf8a60');
   for(const xx of fix?[205,210]:[207])box(xx,239,2,4,'#c48d67');
   for(const [xx,right] of [[177,false],[217,true]]){
     const light=right===fix;
     box(xx,260,22,11,'#250b14');frame(xx,260,22,11,light?'#ffd39e':'#724649');
     for(const j of right?[8,13]:[10])box(xx+j,263,1,5,light?'#fff0c9':'#955955')
   }
   line(203,265,212,265,'#ce9478');line(212,265,209,263,'#ce9478');line(212,265,209,267,'#ce9478');
   text(g,fix?'右の皿　　定着液':'左の皿　　現像液',208,44,10.5,'#ffe7d1');
   g.restore()
 }
 // 中央の窓。現像皿で見た明莉が、こちらへ向き直る。
 function double(ctx,images,s,t){
   if(s.dusk.burnt)return;
   const age=t-(s.board.startAt??t);
   const turn=age<.76?3:age<.94?2:0;
   const {box}=art(ctx);
   ctx.save();ctx.beginPath();ctx.rect(194,178,29,34);ctx.clip();
   ctx.drawImage(images.akari,32,turn*32,32,32,191,181,34,34);
   if(turn===0&&age>1.4){
     box(204,192,2,3,'#23121c');box(210,192,2,3,'#23121c');
     for(const xx of [204,211])box(xx,195,1,Math.min(5,r((age-1.4)*5)),'#7c0915')
   }
   for(let xx of [202,213])box(xx,178,1,34,'#432220');
   box(194,186,29,1,'#54291f');ctx.restore()
 }
 // 試写の一枚。ガラスの中の青い鳥が動き始め、幕の縁を越える。
 function trial(g,t,u){
   const {box,dot,line,glow,fade,rnd}=art(g,13);
   const q=(a,b)=>clip((u-a)/(b-a),0,1);
   g.save();
   g.globalAlpha=q(.03,.13)*(1-q(.71,.92));
   fade(109,29,100,51,'#7a6465','#efd997');
   for(let i=0;i<200;i++)box(110+rnd(91),30+rnd(49),1+rnd(7),1,'#fff9d415');
   for(let i=0;i<25;i++)box(110+rnd(94),68+rnd(7),4,5,'#352b3c22');
   for(let y=0;y<3;y++){
     line(109,69+y,167,60+y,y===1?'#a4815b':'#59413d');
     line(166,60+y,190,61+y,y===1?'#82604e':'#48333b')
   }
   for(const [x,y] of [[126,66],[145,64],[169,61],[178,61]]){
     line(x,y,x+7,y-5,'#543933');
     box(x+4,y-6,4,2,'#746b42');box(x+7,y-7,3,2,'#5e663d');dot(x+9,y-7,'#c5b776');
     box(x+3,y-3,5,2,'#57473a');box(x+7,y-3,3,1,'#af9251')
   }
   glow(167,49,38,'#f8f5bb6b');g.restore();
   const a=q(.49,1),h=1-a,wing=Math.floor(a*40)%4;
   // 弧を描き、一度客席の上をかすめて廊下へ飛ぶ。
   const x=r(a<.21?160+49*Math.sin(a/.21*Math.PI/2):
     a<.68?132+77*Math.cos((a-.21)/.47*Math.PI):107-52*Math.cos((a-.68)/.32*Math.PI));
   const y=r(61+a*213-49*Math.sin(Math.PI*2*a)*h+(a?1.6*Math.sin(62*a):0));
   g.save();g.translate(x,y);
   g.globalAlpha=q(.07,.2)*(1-q(.94,1));
   const z=.48+.52*q(.18,.37);
   if(a>.21&&a<.68)g.scale(-z,z);else g.scale(z,z);
   bird(g,0,0);
   if(a>0){
     const up=wing===1||wing===2;
     g.save();g.translate(-3,-7);g.scale(1,up?1:-1);
     if(wing===0||wing===2)sprite(g,-10,-5,[
       'kkk.........','kkbkkk......','.kbssbkkkk..','..kmbmmbbbkk','....kddmmmdk','......kkkkk.'
     ],plumage);
     else sprite(g,-8,-11,[
       'kk........','.kkk......','.kbsk.....','.kdssk....','..kdmbk...','..kdbmbk..',
       '..kdmmbsk.','...kdmbbbk','...kddmmbk','....kddmmk','.....kkkk.'
     ],plumage);
     g.restore()
   }
   g.restore()
 }
 return {start,input,hit,paint,bath,trial}
})();
