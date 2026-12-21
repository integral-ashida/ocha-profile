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
   phone:draw((p,b,l,s,o)=>{
     b(9,2,14,28,ink);b(8,3,16,26,ink);b(9,3,14,26,slate);b(10,3,12,25,navy);b(11,5,10,20,'#132133');
     b(11,5,10,16,'#1b3246');b(11,5,10,10,'#254b65');b(11,5,10,4,'#2c627c');
     l(11,14,20,5,'#49819a');l(11,15,20,6,'#488899');l(14,15,20,9,'#38708b');l(14,20,19,15,'#203d50');
     b(9,4,1,15,iron);b(10,3,10,1,iron);b(12,3,6,1,tin);p(19,3,silver);b(14,4,4,1,ink);b(15,26,2,1,iron);b(11,7,2,1,silver);p(19,7,silver)
   }),
   gloves27:draw((p,b,l,s,o)=>{
      // 奥の手袋。半分のぞく指先と折り返した革の袖。
      s([7,28,4,19,0,10,2,8,5,10,3,5,6,4,9,6,9,3,12,2,17,11,22,20,24,26,15,30],ink);
      for(const [i,x,y] of [[0,2,10],[1,5,6],[2,10,4]]){
         l(x,y,x+4,17,copper);l(x+1,y,x+5,16,old);l(x+1,y+1,x+3,y+4,brass)
      }
      s([4,15,10,10,15,9,21,22,8,26],oak);
      l(5,16,8,23,copper);l(6,15,9,21,old);l(9,27,18,24,copper);l(8,25,20,21,honey);
      s([13,27,14,21,10,14,10,10,12,9,15,12,16,12,16,5,18,3,20,4,20,2,22,1,24,2,24,5,26,4,28,6,28,9,30,9,31,12,27,22,28,30,18,29],ink);
      for(const [x,y,h] of [[17,5,10],[21,3,11],[25,6,9],[28,10,6]]){
         l(x+1,y,x,15,copper);l(x+2,y,x+1,15,oak);l(x+1,y,x,14,old);
         l(x,y+1,x+1,y,honey);l(x,y+2,x,y+5,brass)
      }
      s([13,16,17,13,22,12,28,14,26,23,15,23],oak);s([11,11,12,10,19,16,21,20,16,20],old);
      l(11,11,15,16,brass);l(12,11,15,14,honey);l(16,14,20,18,copper);
      l(20,15,19,12,honey);l(21,12,28,14,copper);l(21,13,26,14,old);
      l(18,21,25,20,copper);l(15,22,26,24,dark);
      s([15,23,26,25,26,28,14,26],copper);l(15,23,26,25,honey);l(15,25,24,27,old);p(23,26,bone)
   }),
   match27:draw((p,b,l,s,o)=>{
      // マッチ箱の引き出しと、赤い燐頭。
      s([2,14,20,2,29,6,30,15,12,29,2,24],ink);
      s([3,14,19,3,28,7,12,20],old);s([5,14,19,5,26,7,12,18],dark);
      for(let i=0;i<4;i++){
         let x=18+2*i,y=6+i;
         l(x,y,x-7,y+5,bone);o(x,y,1,1,'#ce452c');p(x-1,y,'#ff9b5c')
      }
      s([12,20,29,8,29,15,12,28],copper);l(12,20,29,8,'#ffd69b');l(12,26,29,14,old);
      s([13,21,24,13,24,17,13,25],'#5f3030');
      for(let i=0;i<5;i++)l(14+2*i,21-Math.round(1.5*i),15+2*i,22-Math.round(1.5*i),'#c47048');
      s([3,15,11,18,11,27,3,23],old);l(3,16,11,19,honey);l(3,20,10,23,oak);
      s([3,14,15,6,25,11,12,20],white);s([5,14,15,7,23,11,12,19],'#b53b2a');
      s([11,14,14,10,14,12,17,12,16,15,12,16],honey);b(13,14,2,1,white)
   }),
   hay28:draw((p,b,l,s,o)=>{
      s([2,22,8,16,11,11,16,4,19,6,23,1,25,5,30,4,28,11,22,17,13,24,8,30,3,29],ink);
      for(let i=0;i<13;i++){
        let x=3+(i*3)%9,y=23+i%6,j=(i*3)%11;
        l(x,y,14,17,['#9b8841','#d4a14c','#717440'][i%3]);
        l(14,17,16+j,5+j%4,['#ae9a49','#aebb50','#ecbd63'][i%3]);
        l(13,17,19+j,5+(5*j)%8,['#928032','#717841','#e7b14c'][i%3])
      }
      s([8,15,10,14,15,15,19,19,18,22,14,22,11,19,8,18],ink);
      l(9,16,16,21,'#b55332');l(10,15,17,20,'#e79955');l(12,15,18,19,'#b74430');
      p(12,16,'#fba954');p(15,17,'#ffdd85')
   }),

   wool27:draw((p,b,l,s,o)=>{
      const fleece=[[7,21,4],[13,23,5],[20,23,5],[25,20,5],[25,14,4],[20,11,5],[15,9,5],[9,12,5],[5,15,4],[11,17,5],[18,18,6]];
      for(const [x,y,r] of fleece)o(x,y,r+1,r+1,ink);
      for(const [x,y,r] of fleece){o(x,y,r,r,'#ac7d55');o(x,y-1,r,r-1,'#e3ba86');o(x-1,y-2,r-1,r-2,'#fff4ce');b(x-1,y-r,2,1,white)}
      l(4,21,1,23,'#e3ba86');l(1,23,3,25,bone);l(25,11,28,8,bone);p(29,8,bone);p(29,9,bone);p(5,8,white)
   }),
   needle28:draw((p,b,l,s,o)=>{
       // ブリキの古い針缶。蓋には蓄音機のラッパ。
       b(3,4,19,23,ink);b(4,3,17,25,ink);b(4,5,17,21,tin);b(5,4,15,23,silver);
       b(5,5,15,21,old);b(6,6,13,19,'#86332d');b(7,7,11,17,'#592031');
       b(8,21,9,1,brass);b(10,19,7,2,copper);
       s([9,10,16,8,15,15,12,16],brass);l(8,10,16,8,honey);l(15,15,16,18,bone);l(14,18,16,18,honey);
       l(18,27,29,10,ink);l(19,27,29,11,ink);l(20,27,30,11,ink);
       l(19,26,29,10,silver);l(25,16,29,10,white);l(26,16,30,10,tin);p(28,10,white)
   }),

   deskKey:draw((p,b,l,s,o)=>{
      s([1,11,2,6,12,3,19,18,8,23],ink);s([2,10,3,7,11,4,18,18,9,22],copper);
      s([3,10,3,7,10,5,16,17,9,20],old);l(4,10,9,18,honey);l(7,10,12,17,copper);
      o(8,8,2,2,dark);l(8,7,20,5,'#aa3440');l(8,8,19,6,'#e95e49');l(18,6,16,13,'#873437');
      for(let i=-2;i<=2;i++)l(20+i,12,25+i,28-Math.abs(i),[ink,iron,bone,tin,ink][i+2]);
      for(let y of [21,25]){l(24,y,29,y-1,iron);l(24,y+1,29,y,silver);l(24,y+2,29,y+1,ink)}
      o(19,8,6,6,ink);o(19,8,5,5,tin);o(19,8,3,3,navy);o(19,8,2,2,undefined);
      l(15,6,18,3,white);l(21,12,23,10,slate);b(20,14,5,1,silver)
   })
 };
 function drop(real){
   const [rim,edge,low,pearl,top]=real?['#603344','#a76265','#e89c82','#ffd4bc','#fff1ce']:['#2a2b56','#435778','#6692b1','#ade1e5','#ecfafa'];
   return draw((p,b,l,s,o,f)=>{
      for(const [x,y,r,c] of [[16,7,6,ink],[16,7,5,old],[16,7,4,brass],[16,8,4,undefined]])o(x,y,r,r,c);
      b(17,7,8,9,undefined);b(20,7,2,2,brass);l(12,6,15,3,bone);l(15,3,18,3,honey);
      l(11,7,16,13,umber);l(12,7,16,12,honey);l(13,7,17,12,old);
      o(16,12,3,3,ink);o(16,12,2,2,old);o(16,11,1,1,bone);
      s([16,11,22,18,23,24,20,28,17,30,13,30,9,27,8,22,11,17],ink);
      s([16,13,22,21,21,26,18,29,13,29,10,26,9,22],rim);
      s([16,13,22,21,21,25,18,28,13,28,10,26,9,22],edge);
      s([16,13,21,20,21,24,17,27,12,27,10,24,10,21],low);
      s([16,14,20,20,19,24,15,26,11,24,11,21],pearl);
      if(real){o(15,20,4,4,top);l(17,27,20,24,pearl)}
      else{s([16,14,20,21,16,25,13,21],top);l(18,18,20,23,low);l(11,21,15,26,top);l(17,26,20,23,top)}
      l(13,18,12,21,white);b(13,18,2,2,white);p(18,24,white);b(13,13,7,2,brass);b(13,13,4,1,bone);
      for(let x of [13,16,19])b(x,15,1,2,old)
   })
 }
 art.pearl27=drop(true);art.paste27=drop(false);
 function icon(g,id,x,y){
    if(ToyRoom.icon(g,id,x,y,32))return;
    const tiles=art[id];if(!tiles)return;
    for(const [a,b,w,c] of tiles){g.fillStyle=c;g.fillRect(x+a,y+b,w,1)}
 }

 // 左右は全品を順送り、上下は同じ列。戻るを経由して先頭にも末尾にも移れる。
 function move(m,dir){
   const i=m.index,n=m.items.length-1;
   if(!n)return 0;
   if(i===n)return dir>0?0:n-1;
   if(dir<0)return i<2?n:i-2;
   return i+2<n?i+2:i+2===n&&n%2===1?n-1:n
 }
 const shown=6,cache=new WeakMap();
 function scroll(m,dir){
    let rows=Math.ceil((m.items.length-1)/2);
    const first=m.topRow||0,next=Math.max(0,Math.min(rows-shown,first+Math.sign(dir)));
    if(next===first)return;
    m.topRow=next;
    if(m.index<m.items.length-1){
      const row=Math.min(next+shown-1,Math.max(next,Math.floor(m.index/2)));
      m.index=Math.min(m.items.length-2,row*2+m.index%2)
    }
 }
 function paint(ctx,images,create,s,boxes){
    const m=s.menu,items=m.items,n=items.length-1,index=m.index,back=index===n;
    let map=cache.get(ctx);
    if(!map){map=new Map();cache.set(ctx,map)}
    const rows=Math.max(1,Math.ceil(n/2)),visible=Math.min(rows,shown);
    const row=Math.floor(index/2);
    let start=m.topRow||0;
    if(!back)start=Math.max(0,Math.min(start,row),row-visible+1);
    m.topRow=start;
    const dy=rows===1?96:86,cols=n===1?1:2,cell=510,w=cols*cell+84+(cols===1?266:0),h=visible*dy+308,
         l=(1248-w)/2,r=l+w,y=Math.floor((936-h)/2),top=y+105,end=top+visible*dy;
    const gold='#e4be80',milk='#faf0d9',aqua='#b5f1e3';
    function text(str,x,y,size,col=milk,align='center',max=960){
       ctx.fillStyle=col;ctx.textAlign=align;ctx.textBaseline='middle';ctx.font='400 '+size+'px '+font;
       ctx.fillText(str,x,y,max)
    }
    function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
    function jewel(x,y,v,col){
       ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);
       ctx.lineWidth=1.5;ctx.strokeStyle=col;ctx.strokeRect(-v,-v,2*v,2*v);
       rect(-v*.5,-v*.5,v,v,col);ctx.restore()
    }
    function rule(x1,x2,y,opacity){
       const lg=ctx.createLinearGradient(x1,y,x2,y);
       lg.addColorStop(0,'#f9dba000');lg.addColorStop(.5,'#f9dba0'+opacity);lg.addColorStop(1,'#f9dba000');
       rect(x1,y,x2-x1,1.5,lg)
    }
    ctx.save();ctx.imageSmoothingEnabled=false;
    rect(0,0,1248,936,'#06070cd0');
    const bg=ctx.createLinearGradient(0,y,0,y+h);
    bg.addColorStop(0,'#171a20fa');bg.addColorStop(.4,'#101419f7');bg.addColorStop(1,'#0c0d12fc');
    rect(l,y,w,h,bg);
    ctx.lineWidth=1.5;ctx.strokeStyle='#ad9879';ctx.strokeRect(l,y,w,h);
    ctx.lineWidth=1;ctx.strokeStyle='#756750';ctx.strokeRect(l+7,y+7,w-14,h-14);
    for(const a of [1,-1])for(const b of [1,-1]){
       ctx.save();ctx.translate(a===1?l:r,b===1?y:y+h);ctx.scale(a,b);
       ctx.lineWidth=1.5;ctx.strokeStyle='#e9cda1';ctx.beginPath();
       ctx.moveTo(0,34);ctx.lineTo(14,20);ctx.lineTo(14,14);ctx.lineTo(20,14);ctx.lineTo(34,0);ctx.stroke();ctx.restore()
    }
    text('持ち物',624,y+60,44,'#edd4a5');
    rule(l+39,510,y+58,'82');rule(738,r-39,y+58,'82');
    jewel(519,y+58,4,gold);jewel(729,y+58,4,gold);
    if(n>1)rect(623,top+8,1.5,dy*visible-16,'#efdba639');
    if(!n)text('何も持っていない',624,top+dy/2,37);
    // 描画していない行は占有面積をゼロにする。クリック判定と持ち物の添字は常に一致する。
    for(let i=0;i<n;i++){
       const line=Math.floor(i/2)-start;
       if(line<0||line>=visible){boxes.push([0,0,0,0]);continue}
       const x=624-(cols*cell)/2+cell*(i%2),b=top+line*dy,v=b+dy/2,chosen=i===index;
       boxes.push([x,b,cell,dy]);
       if(chosen){
          const wash=ctx.createLinearGradient(x,b,x+cell,b);
          wash.addColorStop(0,'#25504ee6');wash.addColorStop(.62,'#1a383bef');wash.addColorStop(1,'#172d338e');
          rect(x+6,b+2,cell-12,dy-4,wash);rect(x+6,b+2,3,dy-4,'#7dc5b4');
          jewel(x+31,v,6,aqua)
       }
       const id=items[i].id;
       let stamp=map.get(id);
       if(!stamp){stamp=create(32,32);icon(stamp.getContext('2d'),id,16,16);map.set(id,stamp)}
       ctx.drawImage(stamp,x+49,v-32,64,64);
       text(m.rows[i][0],x+130,v+1,38,chosen?'#fffbe9':'#eee6d5','left',cell-149)
    }
    if(rows>visible){
       const track=dy*visible;
       rect(r-25,top,3,track,'#afa38539');
       rect(r-26,top+start*track/rows,5,track*visible/rows,'#d7bc8b')
    }
    rule(l+29,r-29,end+13,'9a');
    if(!back){
       const lines=String(items[index]?.desc||'').split('\n');
       for(let j=0;j<Math.min(2,lines.length);j++)text(lines[j],624,end+(lines.length>1?52:76)+j*48,34,'#e3ddcc','center',w-107)
    }
    rule(l+34,r-34,end+137,'70');
    const bottom=y+h-45;
    boxes.push([l+28,bottom-35,w-56,70]);
    if(back){jewel(532,bottom,6,aqua);jewel(716,bottom,6,aqua)}
    text(m.rows[n][0],624,bottom+1,35,back?aqua:'#c0b195');
    ctx.restore()
 }

 // 各階で目印になる青い羽根ペンと、朱の栞をはさんだ自由帳。
 function desk(g){
    const {box:b,dot:p,line:l,edge:e,fill:f,oval:o}=WindowArt.pen(g);
    const ink='#140e18',grain='#925332',shine='#de9c60',wood='#5c2e26';
    o(21,39,21,2,'#07061385');
    for(const x of [3,34]){
       b(x,22,6,18,ink);b(x+1,26,4,13,wood);b(x+1,28,1,10,grain);
       b(x+1,33,4,1,ink);b(x+1,38,4,1,'#af6935');b(x,39,6,2,ink);
       b(x,32,6,1,'#3b1f1b');b(x+1,32,3,1,'#bc7947');p(x+1,32,shine)
    }
    b(2,20,39,13,ink);b(3,27,37,5,wood);b(4,29,35,1,grain);
    b(10,28,23,4,'#32141d');b(11,29,21,2,'#613228');b(21,29,2,1,'#ffc67c');
    b(0,14,43,13,ink);b(2,12,39,5,ink);b(1,14,41,11,'#895436');
    b(2,13,39,1,grain);b(1,25,41,1,grain);b(2,23,39,2,shine);
    b(3,14,37,9,'#3e2220');b(4,15,35,7,'#533226');b(3,24,37,1,'#533226');
    for(const x of [1,39]){b(x,23,3,4,'#ad6c39');b(x,23,3,1,'#edac61');p(x,24,'#f9cc81');p(x+1,25,'#5e3421')}
    // 背を低くし、見開きの紙に光が当たる角度だけを少し傾ける。
    b(7,15,26,18,'#15373c');b(7,14,1,19,'#34685f');b(32,14,1,19,'#325c5a');b(7,32,26,1,'#0e202d');
    b(9,31,22,1,'#4d8475');b(9,29,22,1,'#366058');
    for(const x of [10,28]){p(x,27,'#9ba582');p(x+1,28,'#5b9781')}
    f([6,12,16,11,19,12,22,11,31,12,34,25,22,26,18,26,5,25],'#80313a',ink);
    f([7,12,15,11,19,13,24,11,30,12,33,24,22,24,19,25,16,24,6,24],'#af7350');
    b(7,23,25,1,'#e4b679');b(12,24,5,1,'#94532d');b(21,24,7,1,'#94532d');
    f([8,11,15,10,19,12,19,23,15,22,6,22],'#e9c590','#775040');
    f([19,12,24,10,30,11,32,22,23,22,19,23],'#f2d19a','#775040');
    f([8,11,15,10,18,12,18,22,15,21,6,21],'#fff5c7');e([6,21,8,11,15,10,18,12],'#fffdec');
    f([20,12,23,10,30,11,32,21,23,21,20,22],'#ffeeb5');e([20,12,23,10,30,11,32,21],'#fffccf');
    b(18,12,1,10,'#dbad72');b(19,13,1,10,'#ab6f47');b(20,13,1,9,'#e3b877');
    for(let y=13;y<20;y+=2){
       b(9-(y>16?1:0),y,y===19?4:7,1,'#bc8c59');b(22,y,y===17?4:6,1,'#d3ac6d');
       p(12,y,'#e7b975');p(26,y,'#fce0a6')
    }
    b(16,21,2,9,'#781e2a');b(16,20,1,10,'#f54e3e');b(17,21,1,8,'#bd251c');p(16,29,'#ffb25a');
    // 角形のインク壺。
    o(36,21,4,1,'#22101a');b(33,16,7,6,ink);b(34,14,5,4,ink);
    b(34,17,5,4,'#145363');b(34,19,4,2,'#112832');b(34,15,5,1,'#c38f52');
    b(34,17,2,2,'#73c4bd');p(34,17,white);b(37,20,2,1,'#337982');p(35,15,honey);
 }
 function plume(g){
    const {box:b,dot:p,line:l,edge:e,fill:f}=WindowArt.pen(g);
    f([35,15,31,14,26,13,23,11,25,11,20,9,18,5,16,1,23,1,28,3,30,5,28,5,32,7,34,11,34,13],'#195258','#0c282f');
    f([33,13,27,12,24,10,22,8,19,6,17,1,23,2,28,4,30,6,32,8,34,12],'#47ad9c');
    e([17,1,23,2,28,4,30,6],'#b1ffe5');
    e([18,3,23,5,27,7,31,10,33,13],'#80e4c4');
    for(const [x,y] of [[22,5],[25,7],[28,9],[30,11]]){
       l(x,y-1,x+2,y-3,'#97f8ca');l(x,y+1,x-2,y+1,'#216268');
       p(x+1,y-1,'#d1ffdc');p(x-1,y+1,'#318477')
    }
    l(19,4,25,7,'#e3ffe6');l(25,7,35,15,'#faffd8');p(36,15,'#ffdb79');b(33,12,2,1,'#ffe491');
    p(33,10,'#177a72');b(21,9,3,1,'#297372')
 }
 function journal(g,o,t,active){
    const {tile,pen}=WindowArt,{box,halo,dot}=pen(g);
    g.save();g.translate(o.x-21,o.y-41);
    const beat=(Math.sin(t*2.3)+1)/2;
    halo(20,22,46,active?'#56edb037':'#49b0aa23');
    g.drawImage(tile(g,'ledger27',43,42,desk),0,0);
    halo(19,17,20,'#ffe09b44');
    const yy=beat>.59?0:-1;
    g.drawImage(tile(g,'savePlume27',43,16,plume),0,yy);
    halo(23,5,16+Math.round(3*beat),active?'#94ffce8c':'#5fe6bf54');
    for(let i=0;i<4;i++){
       const u=(t*.39+i*.25)%1;
       const x=Math.round(7+((i*12)%33)+Math.sin(6*u+i)*2),y=Math.round(9+4*(i%2)-17*u);
       g.globalAlpha=.85*Math.sin(Math.PI*u);
       if(i%2&&u>.39&&u<.61){
          box(x-1,y,3,1,'#a2e6dd');box(x,y-2,1,5,'#a2e6dd');
          halo(x,y,6,'#5fe6bf75')
       }
       dot(x,y,'#edffed')
    }
    g.restore()
 }
 // 記録する位置は、館内の印と同じ羽根ペンで指す。
 function record(g,x,y){
   g.save();g.imageSmoothingEnabled=false;
   WindowArt.pen(g).halo(x,y,40,'#67d4c025');
   g.translate(x,y);g.scale(-1,1);
   g.drawImage(WindowArt.tile(g,'savePlume27',43,16,plume),16,0,21,16,-21,-18,42,32);
   g.fillStyle='#eec280';g.fillRect(2,16,17,2);g.fillRect(-20,16,15,2);g.fillRect(-1,16,1,2);
   g.restore()
 }
 return {paint,icon,move,scroll,journal,record}
})();

