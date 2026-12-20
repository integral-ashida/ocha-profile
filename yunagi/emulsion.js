'use strict';
// 裏側から窓をたたく。最後は手の跡だけが残る。
const Emulsion=(()=>{
 const R=Math.round, {sin,cos}=Math;
 const step=(t,a,b)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
 const W=416,H=312;
 function evening(g){
   const {rand,box,line,fill,oval,halo,gradient,edge}=WindowArt.pen(g);
   box(0,0,W,H,'#050305');halo(207,123,142,'#78251a77');
   // 木の壁、窓の下の羽目板
   for(let j=0;j<20;j++){
     const x=18+19*j;
     box(x,2,1,185,'#00000049');
     for(let i=0;i<10;i++)box(x+1+rand()*17,rand()*158,1,rand()*31,'#10071147')
   }
   for(let x=142;x<255;x+=5)line(x,186,x-80+rand()*174,275,'#12050830');
   box(0,182,416,5,'#090508');box(0,183,416,1,'#2910138a');
   halo(205,180,118,'#7a241c49');
   box(145,21,126,166,'#080306');box(151,25,114,156,'#391714');
   box(153,27,110,151,'#13060a');
   for(let i=0;i<3;i++)box(141-i*2,25-i*3,134+i*4,3,['#1a0d0d','#321510','#100808'][i]);
   for(const x of [148,266])box(x,31,2,147,'#411a164f');
   // 窓の外。残照に浮かぶ雲と、山のほうから黒ずんでいく木々。
   g.save();g.beginPath();g.rect(158,33,100,144);g.clip();
   box(158,33,100,144,gradient(0,33,0,180,['#38101a','#85202a','#db3825','#ff8341','#aa2d22','#2a0b18']));
   halo(235,106,57,'#fd912eb9');oval(235,106,13,13,'#ffc770');
   for(let i=0;i<210;i++){
     let x=130+rand()*128,y=32+rand()*93;
     let w=1+rand()*27;
     box(x,y,w,rand()*2,['#5916286a','#ffb34455','#340e1a6a'][i%3]);
     if(i%4===0)box(x+w*.8,y-1,w/2,1,'#ff974959')
   }
   for(let d=0;d<3;d++)for(let j=0;j<122;j++){
     let x=151+j,y=106+15*d+8*sin(d+1.2+j*.08)+4*cos(j*.17)+4*rand();
     let color=['#782023','#461220','#220912'][d];
     box(x,y,1,92,color);
     for(let i=0;i<7;i++)box(x-2+rand()*3,y-rand()*9,1+rand()*3,1+rand()*4,color)
   }
   function branch(x,y,a,r,k){
     const X=x+cos(a)*r,Y=y+sin(a)*r,col='#240913';
     line(x,y,X,Y,col);if(k>=3)line(x+1,y,X+1,Y,col);
     if(k){
       branch(X,Y,a+rand()*.5,r*(.61+rand()*.29),k-1);
       branch(x+(X-x)*.71,y+(Y-y)*.71,a-.37-rand()*.59,r*.52,k-1)
     }else for(let j=0;j<5;j++)box(X+rand()*6-4,Y+rand()*5-2,2,1,col)
   }
   branch(153,107,-.95,20,4);branch(257,34,2.5,23,4);
   for(let i=0;i<720;i++)box(158+rand()*100,33+rand()*140,1,rand()<.9?1:6,rand()<.7?'#450a163e':'#f6a49136');
   g.restore()
 }
 function child(g){
   const {fill,oval,edge,rand,line,box}=WindowArt.pen(g);
   const hair='#0e050b',rim='#480c15';
   // 髪の外側の一筋だけに残る西日。制服の丸襟と小さな髪留め。
   fill([16,116,20,96,35,88,40,84,40,63,61,63,61,84,65,88,81,96,88,116],hair);
   oval(51,52,26,33,hair);oval(52,56,27,32,hair);
   fill([28,45,27,63,20,81,25,78,22,92,32,86,31,91,39,83,41,69,64,71,62,83,69,90,69,85,81,93,78,85,87,89,80,76,75,47],hair);
   for(let i=0;i<18;i++){
     let d=i&1?1:-1,x=51+d*(13+rand()*13),y=63+rand()*15;
     edge([x,y-19,x+d*rand()*4,y-7,x+6*d,y+3,x+9*d,y+7,x+d*rand()*11,y+9+rand()*10],hair)
   }
   edge([52,19,60,20,66,24,73,31,76,38,78,53,78,59,82,73],rim);
   edge([49,22,57,24,70,40,75,55],'#210812');
   edge([28,50,33,32,40,29,45,25],'#200913');
   fill([38,86,49,94,43,99,34,91],'#32101a');fill([62,86,52,94,57,99,67,92],'#32101a');
   line(50,95,50,112,'#2c0d15');
   line(28,41,38,46,'#931c1e');line(28,42,38,47,'#6b0e1b');line(29,41,34,43,'#f96739');
   box(30,42,2,1,'#f7a755')
 }
 function hand(g,x,y,dir,t,print){
   const {box,fill,oval,line,edge,rand}=WindowArt.pen(g);g.save();
   g.translate(x,R(y));g.scale(dir,1);
   const c=print?'#67121b':'#16060e';
   if(!print)fill([-5,0,-3,11,7,50,20,55,6,8,5,0],c);
   oval(0,0,6,9,c);
   for(const [x0,y0,x1,y1] of [[-5,-2,-10,-12],[-3,-5,-6,-19],[0,-6,0,-22],[3,-5,5,-19],[5,1,12,-6]]){
     line(x0,y0,x1,y1,c);line(x0+1,y0,x1+1,y1,c);line(x0-1,y0,x1-1,y1,c);oval(x1,y1,1,1,c);
     if(!print)line(x1+1,y1+1,x1+1,y1+3,'#380b13');
     else for(let i=0;i<12;i++)box(x1+rand()*3-2,y1+rand()*(t*3+1),1,1,'#ff796154')
   }
   if(print){
      for(let i=0;i<12;i++)box(rand()*9-5,rand()*12-6,1,1,'#f64d394a');
      for(let i=0;i<3;i++)box(i*4-5,4,1,t*(6+i*4),'#4e091175')
   }
   g.restore()
 }
 function frame(g){
   const {box,line,edge,gradient,halo,rand}=WindowArt.pen(g);
   for(let x of [154,205,257]){
      box(x,29,6,152,'#0e0509');box(x,33,1,142,'#61161a');
      box(x+4,33,1,142,'#33111b');box(x+5,33,1,142,'#a93c2a')
   }
   for(const y of [27,74,126,175]){
     box(154,y,109,6,'#100507');box(157,y,103,1,'#90221b');box(157,y+5,103,1,'#581318')
   }
   box(139,181,138,6,'#11070a');box(143,181,129,1,'#471119');box(149,182,115,1,'#270d0f');
   for(let i=0;i<110;i++)box(152+rand()*111,32+rand()*144,1,1,'#ffcc9330');
   // 上下に沈む影
   box(0,0,W,85,gradient(0,0,0,85,['#030104','#030104aa','#03010400']));
   box(0,126,W,103,gradient(0,126,0,225,['#05030500','#05030588','#050305']));
   for(let side=0;side<2;side++){
     const v=side?1:-1;
     box(side?215:0,0,201,312,gradient(208+v*8,0,208+v*120,0,['#04020500','#04020529','#040205fd']))
   }
 }
 function title(g){
   const {fill,edge,box,line,rand}=WindowArt.pen(g);
   // 細い横画、太い縦画。ガラスにまばらに残る白い塗料。
   const ink='#dcc4aa';
   const stroke=(...p)=>edge(p,ink),solid=(...p)=>fill(p,ink);
   const stem=x=>{box(x,0,2,16,ink);box(x-2,0,6,1,ink);box(x-2,15,6,1,ink)};
   const round=()=>{stroke(6,0,9,0,12,2,14,6,14,10,11,14,9,15,5,15,2,13,0,10,0,5,3,1,6,0);
     solid(1,4,3,2,2,8,3,13,1,11);solid(13,4,11,2,12,8,11,13,13,11)};
   for(const [i,v] of [...'GAME OVER'].entries()){
     if(v===' ')continue;g.save();g.translate(i*21,0);
     if(v==='G'){round();g.clearRect(10,0,6,10);stroke(9,0,13,1,13,4);stroke(9,9,15,9);box(12,9,2,5,ink)}
     if(v==='A'){stroke(0,15,7,0,14,15);solid(7,0,14,15,11,15,6,2);stroke(3,10,10,10);stroke(-2,15,3,15);stroke(10,15,16,15)}
     if(v==='M'){stem(1);stem(14);stroke(1,0,8,14,14,0);solid(1,0,4,0,8,12,8,15)}
     if(v==='E'){stem(2);stroke(3,0,12,0,12,3);stroke(3,7,10,7);stroke(10,5,10,9);stroke(3,15,12,15,13,12)}
     if(v==='O')round();
     if(v==='V'){stroke(0,0,7,15,14,0);solid(0,0,3,0,8,13,7,15);stroke(-2,0,5,0);stroke(11,0,16,0)}
     if(v==='R'){stem(2);stroke(3,0,9,0,12,2,12,5,9,8,3,8);box(11,2,1,4,ink);solid(6,8,9,8,14,15,12,15);stroke(12,15,16,15)}
     g.restore()
   }
   for(let j=0;j<250;j++)box(rand()*185,rand()*16,1,1,rand()>.6?'#21060c68':'#1f090c2e')
 }
 function over(ctx,s){
   const t=s.t-s.overAt;
   const tile=WindowArt.tile;
   const backdrop=tile(ctx,'over-evening',W,H,evening),sill=tile(ctx,'over-sill',W,H,frame);
   const girl=tile(ctx,'over-hair',101,116,child),letters=tile(ctx,'over-call',187,17,title);
   const {box,edge,halo}=WindowArt.pen(ctx);
   ctx.save();ctx.imageSmoothingEnabled=false;ctx.scale(3,3);
   box(0,0,W,H,'#050305');
   const hit=v=>v<0?0:Math.exp(-v*23),a=hit(t-.21),b=hit(t-.9),c=hit(t-1.17);
   const amt=a+b*.62+c*.45,visible=step(t,.03,.22)*(1-step(t,2.05,2.53));
   ctx.save();ctx.translate(R(amt*1.65*sin(t*79)),R(-amt*2));
   ctx.globalAlpha=visible;ctx.drawImage(backdrop,0,0);
   ctx.save();ctx.beginPath();ctx.rect(158,33,100,146);ctx.clip();
   halo(202,97,66,'#ff805c'+R(amt*138).toString(16).padStart(2,'0'));
   const drop=step(t,1.55,1.99),off=R(81*drop+23*(1-step(t,.1,.21)));
   ctx.globalAlpha=visible*(1-drop);
   ctx.drawImage(girl,153,57+off);
   if(t>=.21)hand(ctx,174,108+off,1,0,false);
   if(t>=.90)hand(ctx,239,101+off+R(6*step(t,1.01,1.14)-6*step(t,1.14,1.17)),-1,0,false);
   if(t>1.55){
      ctx.globalAlpha=visible*drop*.91;hand(ctx,174,108,1,t-1.55,true);hand(ctx,239,101,-1,t-1.55,true)
   }
   ctx.globalAlpha=visible;
   if(t>=.21){
     const h='#fcaa7948';edge([175,109,179,99,175,94,176,91,168,85,169,80,162,74],h);
     edge([179,99,183,89,192,86,195,79,203,76],h);edge([175,102,162,99,159,92],h)
   }
   if(t>1.17)edge([239,102,245,108,247,121,256,127],'#ffab7844');
   ctx.restore();ctx.drawImage(sill,0,0);ctx.restore();
   ctx.globalAlpha=step(t,.31,.74)*(1-step(t,2.25,2.66));
   ctx.drawImage(letters,117,222);ctx.restore()
 }
 return {over}
})();
