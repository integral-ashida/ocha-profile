'use strict';
// 持ち物。すべて足元や机にも置ける、同じ原寸のドット絵。
const Pocket=(()=>{
 const ink='#191421',dark='#37202a',umber='#58312a',copper='#925033',oak='#ba713c',
       old='#d79c4c',brass='#efbd62',honey='#ffdf8b',bone='#fff6cb',white='#fffef2',
       navy='#222338',slate='#41465e',iron='#677282',tin='#a3afaf',silver='#d1e1d7';
 const font='"Hiragino Mincho ProN","Hiragino Mincho Pro","ヒラギノ明朝 ProN","HiraMinProN-W3","Yu Mincho","YuMincho","Noto Serif CJK JP","Noto Serif JP","MS PMincho",serif';
 // 線から塗ったときに半透明の境目を作らない。初回に同色の横列をまとめておく。
 function draw(fn){
   const pixels=Array.from({length:32},()=>Array(32));
   const pixel=(x,y,col)=>{pixels[y][x]=col};
   const box=(x,y,w,h,col)=>{for(let i=y;i<y+h;i++)pixels[i].fill(col,x,x+w)};
   const line=(x,y,u,v,col)=>{
     const n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
     for(let i=0;i<=n;i++)pixel(Math.round(x+i*(u-x)/n),Math.round(y+i*(v-y)/n),col)
   };
   function shape(a,col){
     const ys=a.filter((_,i)=>i%2);
     for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
       const hits=[];
       for(let i=0;i<a.length;i+=2){
         const x=a[i],j=a[i+1],u=a[(i+2)%a.length],v=a[(i+3)%a.length];
         if(j<=y&&y<v||v<=y&&y<j)hits.push(x+(u-x)*(y-j)/(v-j))
       }
       hits.sort((a,b)=>a-b);
       for(let i=0;i<hits.length;i+=2)line(Math.round(hits[i]),y,Math.round(hits[i+1]),y,col)
     }
     for(let i=0;i<a.length;i+=2)line(a[i],a[i+1],a[(i+2)%a.length],a[(i+3)%a.length],col)
   }
   function oval(x,y,w,h,col){
     for(let j=-h;j<=h;j++){const r=Math.floor((w+.3)*Math.sqrt(1-j*j/((h+.36)**2)));box(x-r,y+j,2*r+1,1,col)}
   }
   const etch=(x,y,rows,pal)=>rows.forEach((s,i)=>{for(let j=0;j<s.length;j++)if(pal[s[j]])pixel(x+j,y+i,pal[s[j]])});
   fn(pixel,box,line,shape,oval,etch);
   const span=[];
   pixels.forEach((row,j)=>{for(let i=0;i<32;){let a=i,col=row[i++];while(i<32&&row[i]===col)i++;if(col)span.push([a-16,j-16,i-a,col])}});
   return span
 }
 const art={
   cap:draw((p,b,l,s,o,f)=>{
     f(1,5,[
       '............KKK.............',
       '...........KwkhK............',
       '.........KKKGggKKK..........',
       '.......KKmmmhhhmmmKK........',
       '......KmhllmgmmmmmmmK.......',
       '.....KmlhhmgmmgmmmgggK......',
       '....KmlhhmgmmgmmmmggggK.....',
       '...KmmmlhmgmmgmmmdmmggK.....',
       '...KhmmhmgmmgmmdghgmgdK.....',
       '..KghmmmggmmgmmdgdgggdK.....',
       '..KghmmmgggmgmmgggggddK.....',
       '..KggmggdgmmgggggddddKKK....',
       '..KggggddggdddKKKmmmmmggKK..',
       '..KggdddddKKmhhhhhmmmmggggK.',
       '...KddddKKmmgmmmmmmmmmgghggK',
       '....KKKKKgggggggggggdhmmgggK',
       '.........KKKKgggdddddggggdK.',
       '.............KKKKKKKKKKKKK..'
     ],{K:ink,w:honey,k:brass,h:'#80a863',l:'#b4c974',m:'#507a48',g:'#345839',d:'#1d312c',G:'#8d7037'});
     b(14,6,1,1,copper);p(12,6,white);p(19,10,'#a7bc81')
   }),
   key:draw((p,b,l,s,o)=>{
     for(const [v,r] of [[20,4],[25,5]]){
       s([v,v-2,v+2,v,v-r+1,v+r+1,v-r-2,v+r-1],ink);
       l(v-1,v,v-r-1,v+r-1,old);l(v,v,v-r,v+r,copper);
       l(v-1,v-1,v-r-1,v+r-2,honey);p(v-r-1,v+r-2,bone)
     }
     s([10,11,12,9,29,26,29,27,26,29,10,14],ink);
     l(12,10,28,26,honey);l(12,11,28,27,brass);l(12,12,27,27,old);l(12,13,26,27,copper);
     for(const [a,v] of [[16,15],[19,18]]){
       for(let i=-1;i<=1;i++)l(a-2+i,v+2+i,a+2+i,v-2+i,i===-1?umber:i?copper:honey);
       p(a+1,v-1,white)
     }
     o(9,9,7,7,ink);o(9,9,6,6,copper);o(9,8,6,5,brass);
     o(9,9,4,4,umber);o(9,9,3,3,undefined);
     b(6,3,6,1,honey);l(6,4,3,7,bone);l(4,8,4,11,honey);l(11,14,14,11,old);
     o(5,5,3,3,ink);o(5,5,2,2,old);o(5,5,1,1,'#8e3131');p(4,4,white);p(6,5,'#d95c42');
     p(12,5,bone);p(20,18,white);p(26,24,bone)
   }),
   lens:draw((p,b,l,s,o)=>{
     o(20,13,9,9,ink);s([13,7,24,10,28,18,19,26,6,11],ink);
     o(20,13,8,8,copper);s([6,12,15,6,19,5,27,12,28,17,18,25],umber);
     l(13,8,19,5,honey);l(13,9,21,5,brass);l(13,10,22,6,bone);l(14,11,23,6,old);
     l(21,17,27,12,copper);l(23,18,27,15,brass);
     for(let i=0;i<3;i++){const x=15+i*2;l(x,8-i,x+4,10-i,umber);l(x+5,11-i,x+8,16-i,copper)}
     o(13,18,11,10,ink);o(13,18,10,9,oak);o(13,17,10,8,brass);o(13,18,9,8,honey);
     l(6,12,10,10,bone);b(11,9,5,1,bone);l(5,14,4,17,bone);l(18,24,21,21,copper);
     o(13,18,8,7,umber);o(13,18,7,6,navy);o(13,18,6,5,'#21465a');
     o(13,19,5,4,'#2d7687');o(13,17,5,3,'#315b71');o(11,16,3,2,'#6aacb9');
     l(13,22,16,21,'#a0dfdd');l(16,21,18,18,'#54b5c6');l(9,17,12,14,'#d0fbf7');
     b(10,15,2,2,white);p(13,15,'#ddf7ed');p(9,19,'#83c7cc');p(20,12,white)
   }),
   case:draw((p,b,l,s,o)=>{
     b(2,6,28,21,ink);b(3,7,26,18,copper);b(3,7,26,1,old);b(4,8,24,16,dark);
     b(5,9,22,14,'#6d4a3c');b(6,10,20,12,'#25202c');b(7,11,18,10,'#332e39');
     b(7,12,18,1,navy);b(7,14,18,1,navy);b(7,16,18,1,navy);b(7,18,18,1,navy);
     b(20,10,5,12,'#26202a');b(21,10,3,12,umber);b(21,11,1,10,oak);
     for(const x of [4,25]){
       for(const y of [7,22]){
         b(x-1,y,4,3,old);b(x-1,y,3,1,honey);p(x,y+1,copper)
       }
     }
     b(10,6,11,1,ink);b(12,4,7,3,ink);b(13,4,5,2,old);b(14,5,3,1,ink);
     b(10,20,4,7,ink);b(11,20,2,6,old);p(11,20,honey);b(12,22,1,2,copper)
   }),
   plate:draw((p,b,l,s,o)=>{
     b(2,5,28,22,ink);b(3,6,26,20,iron);b(3,6,24,1,silver);b(3,7,1,17,tin);
     b(4,7,24,18,'#1c2836');b(5,8,22,15,'#728798');b(5,8,22,3,'#5c657c');
     s([5,20,9,11,15,20,20,10,26,19,26,22,5,22],slate);
     b(9,16,14,7,navy);s([8,16,12,13,21,13,24,16],ink);s([13,16,16,11,19,16],tin);
     b(14,16,5,7,slate);b(15,17,2,2,navy);b(15,20,2,2,silver);p(16,14,ink);
     for(const x of [10,20]){b(x,17,2,2,silver);b(x,20,2,2,slate)}
     b(6,22,5,1,'#223445');b(14,23,5,1,slate);l(7,17,14,10,'#91abbd');l(7,13,10,10,'#b7cad3');
     p(5,8,white);p(27,24,silver);l(23,22,25,20,'#5c7188');b(27,6,2,2,ink);p(27,6,undefined);p(28,6,undefined);p(28,7,undefined)
   }),
   light:draw((p,b,l,s,o)=>{
     s([2,23,17,8,24,15,9,30,5,29,2,26],ink);s([3,23,17,9,23,15,9,29,6,28,3,26],umber);
     l(4,23,17,10,copper);l(5,23,17,11,old);l(5,24,17,12,honey);l(6,24,17,13,brass);l(6,25,18,13,oak);l(7,25,18,14,copper);
     l(5,21,11,27,ink);l(6,21,11,26,old);b(9,18,3,2,ink);p(10,18,tin);l(4,25,8,29,old);
     s([13,9,18,3,23,2,29,8,30,13,23,20,18,18,13,13],ink);
     s([14,10,20,3,27,11,29,13,23,19,19,17,14,13],copper);
     l(14,10,19,5,old);l(15,11,19,7,honey);l(15,12,20,7,brass);l(16,13,21,8,old);l(19,16,23,12,umber);l(22,18,26,14,old);
     s([17,6,20,3,23,3,25,4,29,9,29,13,26,16,22,15,18,11],umber);
     s([18,6,20,4,23,4,27,8,28,12,26,15,23,14,19,10],honey);
     s([19,7,21,5,23,5,26,8,27,12,25,13,22,12],bone);
     b(22,7,3,4,white);p(25,10,white);p(16,10,white)
   }),
   letter:draw((p,b,l,s,o)=>{
     b(2,7,28,19,ink);b(3,8,26,17,copper);b(3,8,25,16,'#bc8860');b(4,9,24,14,'#e6c593');
     s([4,23,15,13,27,23],'#b38662');s([5,23,16,14,27,23],'#efd7a6');l(5,23,12,17,bone);
     s([4,10,27,10,16,20],oak);s([4,9,27,9,16,18],'#fae3b6');b(4,8,23,1,bone);l(5,9,15,17,bone);
     o(16,18,4,4,umber);o(16,17,4,4,'#812932');o(16,17,3,3,'#bb4238');o(16,17,2,2,'#87212b');
     l(14,15,16,14,'#ff9163');p(16,17,'#ff9163');p(18,19,'#d0573e');p(24,21,'#b8835a')
   }),
   pin:draw((p,b,l,s,o)=>{
     s([3,11,4,8,7,7,28,18,29,21,28,23,25,24,4,15],ink);
     s([4,11,5,9,7,8,27,18,28,20,26,23,5,15],'#701f31');
     s([4,11,6,8,27,18,28,20,26,21,5,13],'#d63b38');
     l(6,9,26,18,'#ff7a50');l(6,10,22,17,'#fa513d');l(6,10,13,13,'#ffc288');l(6,13,25,21,'#982334');
     l(9,15,25,22,'#e26c48');l(26,19,27,18,honey);
     o(7,11,2,2,'#953136');o(7,11,1,1,brass);p(7,10,bone);p(25,19,'#ffaf6f');p(12,12,bone)
   }),
   hammer:draw((p,b,l,s,o)=>{
     s([2,16,13,3,29,8,29,22,18,29,2,24],iron);
     s([3,16,14,4,28,9,28,21,18,28,3,23],ink);
     s([3,16,14,4,28,9,17,21],slate);s([4,16,14,5,27,9,17,20],navy);
     l(10,17,20,7,slate);l(17,21,17,27,slate);l(4,21,16,24,slate);
     l(18,25,27,18,iron);l(4,22,18,26,tin);b(13,22,4,4,bone);l(14,24,16,24,copper)
   }),
   stool:draw((p,b,l,s,o)=>{
     for(let x of [7,21]){b(x,12,5,16,ink);b(x+1,13,3,13,copper);b(x+1,26,3,2,old)}
     b(10,18,12,4,umber);b(10,18,12,1,old);o(16,12,13,6,ink);o(16,10,13,6,umber);o(16,9,12,5,old);o(16,9,10,4,copper);l(10,8,21,8,oak)
   }),
   keeper:draw((p,b,l,s,o)=>{
     for(let k=-2;k<=2;k++)l(7,26+k,21,12+k,k<0?honey:k===0?brass:old);
     for(let x of [7,11]){l(x,26-(x-7),x+4,30-(x-7),old);l(x+1,26-(x-7),x+5,30-(x-7),brass)}
     o(22,9,8,8,umber);o(22,9,7,7,brass);o(22,9,5,5,honey);o(22,9,4,4,ink);o(22,9,3,3,undefined);b(17,4,3,2,white)
   }),
   phone:draw((p,b,l,s,o)=>{
     b(9,2,14,28,ink);b(8,3,16,26,ink);b(9,3,14,26,slate);b(10,3,12,25,navy);b(11,5,10,20,'#132133');
     b(11,5,10,16,'#1b3246');b(11,5,10,10,'#254b65');b(11,5,10,4,'#2c627c');
     l(11,14,20,5,'#49819a');l(11,15,20,6,'#488899');l(14,15,20,9,'#38708b');l(14,20,19,15,'#203d50');
     b(9,4,1,15,iron);b(10,3,10,1,iron);b(12,3,6,1,tin);p(19,3,silver);b(14,4,4,1,ink);b(15,26,2,1,iron);b(11,7,2,1,silver);p(19,7,silver)
   }),
   feather:draw((p,b,l,s,o)=>{
     s([5,26,6,20,8,16,11,12,15,8,22,4,28,3,27,10,24,15,19,20,12,24],ink);
     s([6,24,7,19,10,15,15,9,22,5,27,4,26,10,23,15,17,21,10,24],'#295b86');
     s([6,24,8,19,11,14,16,9,22,5,27,4,20,10,12,21],'#3288bd');
     s([14,16,18,10,23,6,27,4,24,10,19,15],'#5dc0d8');
     for(let i=0;i<6;i++){
       l(9+i*2,20-i*2,10+i*2,16-i*2,'#73bdd6');
       l(11+i*2,21-i*2,15+i*2,20-i*2,'#3e92b6')
     }
     l(9,13,11,17,ink);l(17,21,20,20,ink);l(19,15,25,13,navy);l(7,17,7,19,ink);l(6,20,7,22,'#a5dee4');
     l(3,29,23,8,navy);l(3,28,11,20,silver);l(12,19,23,8,'#bbf8ef');l(5,25,9,21,bone);p(24,7,white);p(10,21,white)
   }),
   photo:draw((p,b,l,s,o)=>{
     b(2,4,28,24,ink);b(3,5,26,22,bone);b(4,6,24,18,'#84765c');
     b(12,7,8,9,umber);b(13,8,6,5,navy);b(15,8,1,6,oak);b(4,18,24,6,'#46554d');
     for(let x of [10,21]){
       o(x,16,4,4,ink);b(x-3,15,6,4,'#ffc890');p(x-1,16,umber);p(x+1,16,umber);
       b(x-3,19,6,5,x===10?old:'#90a5ce')
     }
     b(6,12,8,3,'#364336');b(5,14,10,1,'#24322e');b(19,25,8,1,oak)
   }),
   lampRed:draw((p,b,l,s,o)=>{
      o(16,8,6,7,ink);o(16,8,5,6,brass);o(16,8,4,5,undefined);
      b(12,7,8,4,ink);b(13,8,6,2,copper);b(9,10,14,3,ink);b(10,11,12,1,brass);
      b(7,12,18,16,ink);b(9,14,14,11,'#9d1120');b(11,14,10,11,'#df2c16');
      b(12,14,7,11,'#ff6c32');b(12,14,3,8,'#ffd97b');b(12,14,1,7,white);
      b(8,13,2,13,brass);b(20,13,2,12,copper);b(23,13,1,13,oak);
      b(7,25,18,3,old);b(8,25,11,1,honey);b(6,27,20,3,ink);b(8,28,16,1,copper)
   }),
   handle:draw((p,b,l,s,o)=>{
     b(3,5,9,11,ink);b(4,6,7,9,copper);b(5,6,1,8,honey);b(6,6,2,7,old);b(5,7,4,6,umber);b(6,8,2,4,ink);
     s([5,15,8,11,22,21,22,25,19,26],ink);s([6,15,8,12,21,22,20,25],copper);
     l(8,12,21,22,honey);l(8,13,20,22,brass);l(7,15,19,24,oak);
     o(7,14,3,3,umber);o(7,14,2,2,brass);p(7,14,copper);p(6,13,bone);
     b(17,7,9,18,ink);b(18,8,7,16,'#39262c');b(19,8,4,15,umber);b(19,8,1,14,oak);
     b(17,7,9,3,ink);b(18,7,7,2,copper);b(19,7,4,1,honey);
     b(17,21,9,4,ink);b(18,22,7,2,old);b(19,22,2,2,honey);p(22,23,copper);b(18,11,7,1,ink);b(18,19,7,1,ink)
   }),
   scissors:draw((p,b,l,s,o)=>{
     for(let side of [1,-1]){
       const xc=15+6*side;
       s([15-7*side,2,15-5*side,3,15+4*side,20,15+side,22,15-6*side,8],ink);
       l(15-6*side,4,15+3*side,21,iron);l(15-6*side,4,15+2*side,21,silver);
       o(xc,24,5,5,ink);o(xc,24,4,4,old);o(xc,24,3,3,honey);o(xc,24,2,2,undefined);
       l(xc-2,21,xc,20,bone);l(xc+2,27,xc+3,26,oak)
     }
     o(15,15,2,2,umber);o(15,15,1,1,old);p(15,14,white)
   })
 };
 function icon(g,id,x,y){
   if(id==='deskKey')id='key';
   if(ToyRoom.icon(g,id,x,y,32))return;
   const tiles=art[id==='Scissors'?'scissors':id];if(!tiles)return;
   const u=Math.round(x),v=Math.round(y);
   for(const [a,b,w,color] of tiles){g.fillStyle=color;g.fillRect(u+a,v+b,w,1)}
 }
 // ２列の格子と両列にまたがる「戻る」行。数が奇数のときも上下に循環する。
 function move(m,dir){
   const i=m.index,n=m.items.length-1;
   if(!n)return 0;
   if(i===n)return dir>0?0:n-1;
   return dir<0?(i<2?n:i-2):(i+2<n?i+2:i+2===n&&n%2===1?n-1:n)
 }
 const cache=new WeakMap();
 function paint(ctx,images,create,s,boxes){
   const m=s.menu,items=m.items,n=items.length-1,index=m.index;
   const rows=Math.max(1,Math.ceil(n/2)),dy=Math.min(134,Math.floor(480/rows));
   const h=rows*dy+(n?353:220),y=Math.floor((936-h)/2),left=90,right=1158;
   const top=y+112,bottom=top+rows*dy,descTop=bottom+21;
   const gold='#efcf93',warm='#fff8e3',muted='#cbc0a9';
   const text=(label,x,y,size,color=warm,max=932,align='center')=>{
     ctx.fillStyle=color;ctx.font='400 '+size+'px '+font;ctx.textBaseline='middle';ctx.textAlign=align;
     ctx.fillText(label,x,y,max)
   };
   function rect(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
   function border(x,y,w,h,col,lw=1){ctx.lineWidth=lw;ctx.strokeStyle=col;ctx.strokeRect(x,y,w,h)}
   function jewel(x,y,r,col=gold){
     ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);
     border(-r,-r,2*r,2*r,col,2);rect(-r/2,-r/2,r,r,col);ctx.restore()
   }
   function rule(x,x2,y){
     const grad=ctx.createLinearGradient(x,y,x2,y);
     grad.addColorStop(0,'#f1d69900');grad.addColorStop(.24,'#f1d69995');
     grad.addColorStop(.76,'#f1d69995');grad.addColorStop(1,'#f1d69900');rect(x,y,x2-x,1.6,grad)
   }
   ctx.save();ctx.imageSmoothingEnabled=false;
   let map=cache.get(ctx);
   if(!map){map=new Map();cache.set(ctx,map)}
   rect(0,0,1248,936,'#05071499');
   const paper=ctx.createLinearGradient(0,y,0,y+h);
   paper.addColorStop(0,'#191a20fb');paper.addColorStop(.63,'#101117f9');paper.addColorStop(1,'#0a0c11fc');
   rect(left,y,right-left,h,paper);
   border(left,y,right-left,h,'#d2c49f',2);border(left+7,y+7,right-left-14,h-14,'#807660',1.6);
   for(const a of [-1,1])for(const b of [-1,1]){
     ctx.save();ctx.translate(a===1?left:right,b===1?y:y+h);ctx.scale(a,b);
     ctx.lineWidth=1.8;ctx.strokeStyle='#f1e1be';ctx.beginPath();
     ctx.moveTo(0,31);ctx.lineTo(13,18);ctx.lineTo(13,13);ctx.lineTo(18,13);ctx.lineTo(31,0);
     ctx.stroke();ctx.restore()
   }
   text('持ち物',624,y+60,47,gold);
   for(const sign of [-1,1]){
     const u=624+sign*104;
     jewel(u,y+57,5);rule(sign<0?left+44:u+13,sign<0?u-13:right-44,y+57);
   }
   const selected=items[index],back=index===n;
   if(n>1)rect(623,top+14,1.5,dy*rows-28,'#cfb88139');
   for(let j=0;j<rows-1;j++)rule(left+34,right-34,top+dy*(j+1));
   if(!n)text('何も持っていない',624,top+dy/2,40,muted);
   for(let i=0;i<n;i++){
     const {id}=items[i],chosen=i===index;
     const x=n===1?372:left+30+(i%2)*504,b=top+Math.floor(i/2)*dy,v=b+Math.floor(dy/2);
     boxes.push([x,b,504,dy]);
     if(chosen){
       const sweep=ctx.createLinearGradient(x,b,x+494,b);
       sweep.addColorStop(0,'#ffe3a60d');sweep.addColorStop(.32,'#ffd78d22');sweep.addColorStop(1,'#efbd640a');
       rect(x+5,b+5,494,dy-10,sweep);
       border(x+5,b+5,494,dy-10,'#e7c2875c',1.6);
       jewel(x+31,v,8);
     }
     const sprite=id==='plate'&&s.dusk&&!s.dusk.developed?'case':id;
     let stamp=map.get(sprite);
     if(!stamp){
       stamp=create(32,32);icon(stamp.getContext('2d'),sprite,16,16);map.set(sprite,stamp)
     }
     ctx.globalAlpha=1;
     ctx.drawImage(stamp,x+50,v-48,96,96);ctx.globalAlpha=1;
     text(m.rows[i][0],x+161,v+2,40,chosen?'#ffdd9f':warm,322,'left')
   }
   rule(left+33,right-33,bottom+13);
   if(!back){
     const lines=String(selected.desc||'').split('\n');
     for(let j=0;j<Math.min(2,lines.length);j++)text(lines[j],624,descTop+(lines.length>1?34:61)+j*55,39,'#f3ead7')
   }
   if(n)rule(left+33,right-33,bottom+146);
   const v=y+h-50;
   boxes.push([left+30,v-44,right-left-60,88]);
   if(back){jewel(520,v,7);jewel(728,v,7)}
   text(m.rows[n][0],624,v+2,39,back?gold:muted)
   ctx.restore()
 }
 return {paint,icon,move}
})();
