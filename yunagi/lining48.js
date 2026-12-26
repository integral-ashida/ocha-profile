'use strict';
// 窓の裏。衣装部屋と窓廊下で同じ真鍮の軸と暗幕を使う。
const Behind48=(()=>{
 const {round:R,sin,PI}=Math;
 const ease=(u,a,b)=>{const k=Math.min(1,Math.max(0,(u-a)/(b-a)));return k*k*(3-2*k)};
 const gilt='#d69750',ink='#130e18',pale='#ffdea0';
 function shaft(g,x,y,k=0){
   const {box,line,dot}=WindowArt.pen(g);
   box(x-3,y-4,7,10,ink);box(x-2,y-4,5,9,'#834128');box(x-2,y-4,4,1,gilt);
   box(x-2,y-3,1,6,'#af693b');box(x-1,y-1,3,3,'#170e16');
   if(!k)return;
   const toX=x+R(7*sin(k*PI/2)),toY=y+R(8*Math.cos(k*PI/2));
   for(let z=2;z>=-1;z--)line(x+z,y+1,toX+z,toY+1,z===-1?ink:z===0?gilt:z===1?'#a85428':ink);
   line(x,y,toX,toY,pale);dot(x,y-1,'#fffde6');box(toX-1,toY,3,2,gilt);dot(toX-1,toY,pale)
 }
 function latch(g,t){
   g.save();
   const {box,halo,dot}=WindowArt.pen(g);
   const k=Math.max(0,sin(2.04*t))**32;
   shaft(g,167,58,.09);
   halo(167,57,7+5*k,'rgba(253,186,90,'+(.14+.6*k)+')');
   if(k>.15){box(165,57,5,1,pale);box(167,55,1,5,pale);dot(167,57,'white')}
   g.restore()
 }
 function panel(g,s,t){
   const {box,fill,line,dot,gradient,halo}=WindowArt.pen(g);
   const d=s.dusk,u=s.fx?.kind==='panel48'?s.fx.u:d.panel48?1:0,open=ease(u,.37,.97);
   const a=21,top=23,w=44,r=a+w,h=96-top,x=R(r-39*open);
   if(!open){
      line(a,top,r,top,'#09071384');box(a,top,1,h,'#110a1399');
      box(r,top,1,h,'#170d1b');box(r-1,top+4,1,h-5,'#edb16a42');
      box(a+2,96,w-1,1,'#110a13');
      for(const q of [0,5,11])line(a+1,98+q,r-2-q,97+q,'#c57a4b38')
   }else{
      box(a-2,top-2,w+4,h+2,ink);
      box(a,top,w,h,gradient(a,top,a,95,['#05040b','#07040e','#18111c']));
      for(let i=0;i<7;i++){
        box(a+2,81+i*2,w-4,1,'#49303b39');
        line(25+i*6,81,22+i*7,96,'#6644483a')
      }
      box(a-1,top,2,h,'#794332');box(a-1,top,w+2,2,'#4d2c29');box(r,top,2,h,'#241420');
      box(r-1,top+3,1,h-2,'#c77746');box(a-2,95,w+5,2,'#865139');
      if(x>a)box(a,top,x-a,h,'#282133')
   }
   const sliver=.62+.14*sin(t*1.9);
   halo(x,86,39,'rgba(253,130,52,'+sliver*.36+')');
   box(x,66,1,29,'#ef9855');box(x,82,1,13,'#ffdc83');box(x-13,96,15,1,'#d58043');
   fill([x-13,97,x+1,97,x+24,146,x+6,140],gradient(x,97,x,146,['#ffb55866','#c8794320','#a4582400']));
   if(open<.92){
      fill([x-17,55,x-8,49,x-6,51,x-4,48,x-2,61,x-7,67,x-10,64,x-14,69,x-16,62],'#543135','#1e131d');
      fill([x-15,55,x-12,61,x-14,66,x-18,63],'#8b6351');dot(x-11,66,gilt);
      shaft(g,x-9,58,u>0?.04+.96*ease(u,.05,.29):0)
   }
 }
 // ひだごとに山と陰を描き、裾だけがわずかに遅れて走る。
 function velvet(g,l,r,y,h,t,pull,reverse=false){
   const {box,line,gradient,oval,dot}=WindowArt.pen(g);
   g.save();g.translate(reverse?r:l,y);if(reverse)g.scale(-1,1);
   let w=r-l;
   box(-3,-5,w+6,4,ink);box(-3,-4,w+6,1,'#976242');
   for(const x of [-2,w+1]){oval(x,-3,3,3,ink);oval(x,-3,2,2,'#8d5937');dot(x-1,-4,pale)}
   const fillEdge=(x,h,lag)=>{
     for(let i=0;i<lag;i++)box(x-i,h-R(h*(lag-i)/lag),1,R(h*(lag-i)/lag),'#2b0e20');
   };
   const start=R((w-19)*(1-pull)),across=w-start;
   for(let j=0;j<15;j++){
      const x=start+R(across*j/15),right=start+R(across*(j+1)/15),dx=right-x;
      const low=h+(j%3===1?1:0);
      const dark=j%3===1?'#1a0b19':'#220d1c',lit=j%2?'#843131':'#682435';
      const col=gradient(x,0,right+.3,0,[dark,'#4e1a2a',lit,'#421324',dark]);
      box(x,-4,2,6,'#a46a41');box(x,0,dx,low,col);
      if(j===0&&pull>0&&pull<1){
         const lag=R(12*sin(PI*pull));
         fillEdge(x,low,lag)
      }
      box(x,low-4,dx,1,j%2?'#894434':'#643130');box(x,low-2,dx,2,'#210d1c');
      if(dx>5){line(x+2,2,x+4,14,'#bd6e563a');line(x+dx-2,low-2,x+dx-4,low-21,'#07081949')}
   }
   box(start,0,1,h,'#d7885b92');
   box(start,0,across,h,gradient(0,0,0,h,['#19091cc9','#5d18220b','#13061867','#110b18ad']));
   g.restore()
 }
 // ひじの高さ、手首、指先を別の軌道に。袖から先を入れ替えて腕を二重にしない。
 // 鏡の中の本人は手を振り返さず、片手でガラスを叩く。
 const poses49=[
   null,[21,20,22,21,0],[22,20,24,19,0],[22,19,25,17,1],
   [22,19,25,15,1],[22,19,24,14,1],[22,19,23,14,0],[22,19,22,14,0],
   [22,19,22,15,-1],[22,19,22,16,0],[22,18,22,15,0]
 ];
 function gesture(g,img,x,y,frame,real=false){
   const pic=real?img.akari:(img.noPin26||img.akari);
   if(!frame){g.drawImage(pic,32,0,32,32,x-16,y-31,32,32);return}
   const sheet=WindowArt.tile(g,'arm49_'+Number(real)+'_'+frame,32,32,c=>{
     c.drawImage(pic,32,0,32,32,0,0,32,32);
     c.clearRect(20,18,5,5);c.clearRect(19,19,1,3);
     const {box,line,dot}=WindowArt.pen(c);
     const border='#362029',skin='#efaf84',light='#ffcf9e',shade='#ae6450';
     box(19,19,1,3,border);dot(20,22,border);dot(19,21,'#793834');
     const [ex,ey,px,py,lean]=poses49[frame];
     function sweep(a,b,w,col){for(let j=-w;j<=w;j++)for(let k=-w;k<=w;k++)line(a[0]+j,a[1]+k,b[0]+j,b[1]+k,col)}
     const joint=[ex,ey],base=[20,18],wrist=[px-lean,py+1];
     sweep(base,joint,1,border);sweep(joint,wrist,1,border);
     sweep(base,joint,0,skin);sweep(joint,wrist,0,skin);
     line(ex,ey-1,px-lean,py,light);dot(ex,ey,shade);
     box(19,17,2,2,'#ffebc9');dot(20,19,'#cf9c7c');dot(21,18,'#d3a988');
     if(frame<3){box(px-1,py-1,3,3,border);dot(px,py,light);dot(px-1,py,skin);dot(px,py-1,skin);return}
     box(px-1,py-1,4,3,border);box(px+lean-1,py-2,4,2,border);
     box(px,py-1,2,2,skin);box(px+lean,py-1,2,1,light);
     dot(px,py,light);dot(px-lean,py+1,skin);
     if(!real){dot(px-1,py,skin);dot(px-2,py,border);dot(px+lean,py-2,'#b9735d')}
     else{dot(px+1,py,shade);dot(px-1,py,light)}
   });
   g.drawImage(sheet,x-16,y-31)
 }
 function beckon49(t){
   const frames=[0,1,2,3,4,5,6,7,8,8,7,6,5,4,4,5,6,7,8,8,8,7,6,5,4,4,4,3,2,1];
   return frames[Math.floor(t*14)%47]||0
 }
 function reverse(g,img,s,t){
   const {box,line,gradient,halo,oval,fill,dot}=WindowArt.pen(g);
   const u=s.fx?.kind==='shut48'?s.fx.u:0,pull=s.dusk.sealed?1:ease(u,.14,.8);
   const lamp=1-pull;
   const l=81,r=295;
   halo(188,69,159,'rgba(227,111,65,'+(.08+lamp*.30)+')');
   fill([88,95,284,95,329,184,132,184],gradient(0,95,0,184,['rgba(238,141,74,'+.26*lamp+')','#f5975300']));
   for(let j=0;j<6;j++)line(l+7+j*40,98,l+44+j*40,179,'#160e201c');
   box(l-6,12,225,85,ink);
   box(l-5,13,223,80,'#774234');box(l-4,14,221,80,'#321821');
   box(l,18,214,72,gradient(0,18,0,92,['#120e22','#3e2430','#a15137','#ed9151','#543338']));
   for(let i=0;i<2;i++){
      const x=89+i*168;
      for(let j=0;j<3;j++)box(x+10*j,31,8,43,'#291724');
      for(const y of [28,34,54,71])box(x-4,y,38,2,'#2c1a26')
   }
   box(l,74,213,16,'#2c1923');box(l,73,213,1,'#e5814d');
   for(let j=0;j<4;j++){box(l,76+j*4,213,1,'#563032');line(95+48*j,74,81+j*57,88,'#160e1d')}
   // 中央の柱の向こうにもう一人。こちらの子には髪留めがない。
   for(let k=0;k<2;k++){
      const x=168+k*28;
      box(x,18,14,68,gradient(x,0,x+14,0,['#64312b','#210f1c','#0c0b16','#391c25']));
      for(const y of [20,24,75,79,84])box(x-2,y,18,2,'#29141d')
   }
   box(176,18,27,66,'#130d19');
   if(!s.dusk.dawn27&&pull<1){
      const v=ease(u,.23,.65),X=R(135-v*37),Y=R(79+7*v);
      const stride=v>0&&v<1?[0,1,2,1][Math.floor(v*8)%4]:1;
      oval(X,Y,9,2,'#0b0514a0');
      if(v)g.drawImage(img.noPin26||img.akari,32*stride,32,32,32,X-16,Y-31,32,32);
      else gesture(g,img,X,Y,u?Math.max(0,5-Math.floor(u*33)):beckon49(t));
   }
   for(const x of [82,153,222,292]){
      box(x,16,3,75,'#110c17');box(x+3,16,1,74,'#89503c')
   }
   box(l,34,213,2,'#291320');box(l,36,213,1,'#d17345');
   for(const x of [93,176,260])fill([x,18,x+8,18,x-8,58,x-16,58],'#ffe1bc0b');
   for(const y of [89,93,96]){box(l-8,y,229,3,'#231322');box(l-7,y,228,1,'#85513c')}
   velvet(g,78,296,15,78,t,pull);
   const bang=Math.max(0,1-Math.abs(u-.68)*24,1-Math.abs(u-.77)*28);
   if(bang)halo(102,67,26,'rgba(245,156,94,'+bang*.37+')')
 }
 function cord(g,s,t){
   const {box,line,dot,oval,halo}=WindowArt.pen(g),done=s.dusk.sealed;
   const u=s.fx?.kind==='shut48'?s.fx.u:0;
   const x=322+R((done?0:1)*sin(2.6*t)),y=(s.dusk.dawn27&&!done)?39:67+R(10*sin(u*PI));
   line(294,12,322,12,'#9d6a41');line(322,12,x,y,ink);
   for(let j=12;j<y;j++)box(322+(x-322)*(j-12)/(y-12),j,1,1,j%3?'#99573a':'#f4c681');
   if(y<50)return;
   halo(x,y,19,'#e680394b');oval(x,y,5,6,ink);oval(x,y,4,5,gilt);oval(x,y,3,4,'#221221');
   line(x-3,y-3,x-1,y-5,pale);dot(x+3,y+3,pale);box(x-1,y+5,3,2,'#935135')
 }
 function prop(g,img,s,t,o){
   if(!['panel48','reverse48','cord48'].includes(o.id))return false;
   g.save();if(o.id==='panel48')panel(g,s,t);else if(o.id==='reverse48')reverse(g,img,s,t);else cord(g,s,t);g.restore();return true
 }
 function far(g,s,t){
   if(s.dusk.sealed){velvet(g,152,547,17,69,t,1,true);return}
   if(!s.dusk.dawn27)velvet(g,167,535,17,70,t,0,true)
 }
 function peek(g,img,s,t,o){
    if(!s.after48||!s.dusk.dawn27)return false;
    const u=t-s.after48.at;
    if(u>=1.15)return false;
    const open=ease(u,.04,.64)*(1-ease(u,1,1.1)),x=o.x,y=o.y;
    if(open<.1)return false;
    drawCloset(g,img,{fx:{kind:'closet',opening:(s.dusk.sealed&&!s.dusk.changed ? .47 : .34)*open}},t,o);
    const real=s.dusk.sealed&&!s.dusk.changed;
    const w=R(open*(real?8:6));
    g.save();g.beginPath();g.rect(x-w,y-56,2*w,43);g.clip();
    const {box,dot}=WindowArt.pen(g);
    box(x-6,y-56,12,43,'#050410');
    // 操作中の明莉が本人のときだけ、あのワンピースの子がこちらを見ている。
    if(real){
       const ay=y-46+R((1-open)*8);
       g.globalAlpha=.80*open;
       g.drawImage(img.sana,32,0,32,32,x-16,ay,32,32);
       const {gradient}=WindowArt.pen(g);
       box(x-8,ay,16,31,gradient(x,ay,x,ay+31,['#050411d9','#0a0613aa','#1610292c','#06031299']));
       if(open>.93){dot(x-3,ay+12,'#e1c0a1');dot(x+2,ay+12,'#e1c0a1')}
       g.restore();return true
    }
    // もう入れ替わっていたら空のハンガーだけ。
    const h=x+R(2*sin(u*9));
    box(x-6,y-51,13,1,'#785343');box(h,y-52,1,5,'#9e7d54');
    const {line}=WindowArt.pen(g);
    line(h,y-47,h-9,y-42,'#754836');line(h,y-47,h+9,y-42,'#754836');
    box(x-7,y-41,15,1,'#53342e');
    g.restore();return true
 }
 function last(g,img,s,t){
    // 角の先から差す明かりが、通り過ぎたあとだけ遮られる。
    const p=s.kids[0],u=t-s.after48.at;
    const k=ease(u,.12,.98)*(1-ease(u,1.45,2.76))*(1-ease(p.y,292,330));
    if(!k)return;
    const {fill,gradient}=WindowArt.pen(g);
    const edge=140+R(108*k);
    g.save();g.globalAlpha=.69*k;
    fill([142,124,182,124,160,edge,78,edge],gradient(157,135,113,edge,['#040315dd','#07051500']));
    g.restore()
 }
 return {prop,latch,far,peek,last,gesture,beckon49}
})();
