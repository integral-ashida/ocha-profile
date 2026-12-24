'use strict';
// 戻った時にだけ、床と壁の境目が変わる。
// 進行度はすべてイベント側から受け取り、停止・再開で破片が飛び直さないようにする。
const Peril26=(()=>{
 const {round:R,sin,cos,PI,floor}=Math;
 const limit=n=>Math.min(1,Math.max(0,n)),q=(u,a,b)=>limit((u-a)/(b-a));
 function ramp(u,a,b){const v=q(u,a,b);return v*v*(3-2*v)}
 function alpha(g,n,fn){if(n>0){g.save();g.globalAlpha*=limit(n);fn();g.restore()}}
 function dark(g,x,y,u){alpha(g,u,()=>{g.fillStyle='#050309';g.fillRect(x,y,416,312)})}
 function pin(g,x,y,a){
   const {line,dot}=WindowArt.pen(g),w=R(3*cos(a)),h=R(3*sin(a));
   line(x-w,y-h+1,x+w,y+h+1,'#3e0711');line(x-w,y-h,x+w,y+h,'#bd2c27');
   line(x-w,y-h,x-w/4,y-h/4,'#ff8754');dot(x+w,y+h,'#f3aea1')
 }
 function girl(g,img,x,y,action){
   const {box,line,dot}=WindowArt.pen(g);
   g.save();g.translate(R(x),R(y));g.imageSmoothingEnabled=false;
   if(!action){
     box(-8,-2,16,3,'#14120c63');box(-6,-3,12,5,'#19150e47');
     g.drawImage(img.akari,32,0,32,32,-16,-31,32,32)
   }else{
     const wave=R(3*sin(action*15));
     for(const d of [-1,1]){
       const w=d<0?wave:-wave;
       line(3*d,-9,5*d,-3+w,'#592321');line(2*d,-9,4*d,-3+w,'#ecbc95');
       box(d>0?3:-7,-4+w,4,3,'#591c21');box(d>0?3:-7,-2+w,4,1,'#f1debd')
     }
     g.drawImage(img.akari,32,1,32,23,-16,-31,32,23);
     for(const d of [-1,1]){
       const h=R(4+d*wave),l=d*10;
       line(4*d,-13,l,-15-h,'#471829');line(4*d,-12,l,-14-h,'#ffd9ad');
       box(l-1,-16-h,3,3,'#ffdfbb');dot(l,-17-h,'#ffe5d0')
     }
     box(-1,-16,2,2,'#611c22');box(-1,-15,2,1,'#a13838');
     if(action>.08)box(-6,-25,4,2,'#774030')
   }
   g.restore()
 }
 // 旧い石の壁。二枚の金具が合わさる瞬間だけ継ぎ目がずれる。
 function slab(g){
   const {box,line,edge,fill,dot,rand,gradient}=WindowArt.pen(g);
   box(0,0,134,146,'#100d16');
   for(let j=0;j<9;j++){
     for(let k=0;k<5;k++){
       const x=k*35-(j&1?19:0),y=j*16+1,color=['#463843','#564044','#423541','#3b303c','#342a34'][floor(rand()*5)];
       box(x,y,34,15,color);box(x,y,34,1,'#85675f');box(x,y+1,1,13,'#705957');box(x+32,y+1,2,14,'#16162050');
       box(x,y+12,34,3,'#07091039');box(x+1,y+14,31,1,'#1e1721');
       for(let h=0;h<20;h++)box(x+rand()*32,y+rand()*14,rand()*5+1,1,rand()>.54?'#e3b68212':'#080d1832')
     }
   }
   box(0,0,134,146,gradient(0,0,134,0,['#000007eb','#09061076','#310e1910']));
   for(let y of [6,74,120]){
     box(0,y-2,134,19,'#100b13');box(0,y,134,12,'#31212a');box(0,y,134,1,'#673f36');box(0,y+1,134,2,'#56392e');
     box(0,y+10,134,1,'#170e17');
     for(let x=10;x<134;x+=17){
       box(x-1,y+5,5,5,'#1b1316');box(x,y+5,3,3,'#9a795e');box(x,y+5,2,1,'#d7b88c');box(x,y+7,3,1,'#614539')
     }
   }
   for(let [x,w,c] of [[112,20,'#16131b'],[114,14,'#4b3231'],[115,1,'#725044'],[118,5,'#311919'],[124,2,'#9e724a'],[129,2,'#3a2d30'],[131,2,'#674b3a']])box(x,0,w,146,c);
   for(let y of [18,103]){
     fill([107,y,119,y-13,132,y-13,132,y+13,119,y+13],'#67503f','#1d151c');
     edge([109,y,120,y-11,131,y-11],'#ad8a5f');
     fill([112,y,121,y-8,129,y-8,129,y+8,121,y+8],'#3e2926','#271620');
     box(119,y-3,6,6,'#20161a');box(120,y-3,5,5,'#885f45');box(120,y-3,4,1,'#c99e74')
   }
   for(let j=0;j<26;j++)box(126+rand()*6,rand()*138,1,rand()*11,'#420e18a8');
   box(0,0,134,146,gradient(0,0,0,146,['#07060adb','#0c071212','#22081a05','#06040bd6']))
 }
 function crush(g,img,u,p,X,Y){
   const {box,dot,fill,line,rand,halo,gradient}=WindowArt.pen(g);
   const x=R(p.x),y=R(p.y);
   const slabArt=WindowArt.tile(g,'peril26-wall',134,146,slab);
   const move=ramp(u,.069,.325),close=q(u,.421,.562)**2,hit=q(u,.553,.616),slide=ramp(u,.628,.89);
   const shake=R(6*sin(PI*hit)*sin(u*161)),gap=R((74-53*move)*(1-close)+2*slide);
   dark(g,X,Y,.8*ramp(u,0,.2));
   g.save();g.translate(x+shake,y+R(shake*.5));
   if(hit===0)girl(g,img,0,-R(2*sin(PI*move)),0);
   for(let d of [-1,1]){
     g.save();g.scale(d,1);
     box(gap-11,-95,30,126,gradient(gap-11,0,gap+9,0,['#06030800','#1007118a','#060306']));
     g.globalAlpha=ramp(u,.01,.119);g.scale(-1,1);
     box(-460-gap,-105,370,146,gradient(-160-gap,0,-90-gap,0,['#06050af0','#090710bb','#0b071000']));
     g.drawImage(slabArt,-134-gap,-105);g.restore()
   }
   if(u>.553){
     const flood=q(u,.554,.72);
     for(let i=0;i<31;i++){
       let dx=R((rand()-.5)*36*flood),yy=R(-17+rand()*28-19*flood+29*flood**2),h=1+rand()*5;
       box(dx,yy,1,h*(1+slide),i%2?'#710a139c':'#4e0812cd')
     }
     box(-2,-28,4,63,gradient(0,-28,0,35,['#53061100','#840c1c','#38040c']));
     for(let i=0;i<37;i++){
       const v=q(u,.554,.68+.21*rand());let dx=R(106*(rand()-.5)*v),dy=R(-15+v*(rand()*48-66)+54*v**2);
       if(v<1)line(dx,dy,dx*.94,dy+1,i%5?'#a9271e':'#67202a')
     }
     for(let i=0;i<4;i++)box(1+R(rand()*6)-4,0,1,42*slide*rand(),'#931627');
     const v=q(u,.554,.76),hop=q(u,.76,.852);
     pin(g,-4-25*v-4*hop,-18+39*v*v-13*sin(PI*v)-5*sin(PI*hop),v*12.8-3*hop)
   }
   g.restore();dark(g,X,Y,ramp(u,.837,.983))
 }
 function over(g,images,s,t,m,x,y){
   const k=s.fx?.kind,u=s.fx?.u;
   if(k!=='crush26')return;
   g.save();g.imageSmoothingEnabled=false;
   crush(g,images,u,s.kids[0],x,y);
   g.restore()
 }
 return {over}
})();

