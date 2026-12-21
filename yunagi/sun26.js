'use strict';
const Sun26=(()=>{
 const {pen,tile,starPoints}=WindowArt;
 const {sin,cos,PI,round:R,floor}=Math;
 const puzzles={
   sunFlower:{start:[-1,0,1],end:[1,-1,2],link:[[1],[2],[]]},
   sunWing:{start:[-1,2,0,1],end:[-2,-1,1,2],link:[[],[0],[1,3],[]]}
 };
 const ink='#140d18',pale='#fff2bc',gold='#dd9950',oak='#653124',red='#852629';
 const soft=(t,a,b)=>{const v=Math.min(1,Math.max(0,(t-a)/(b-a)));return v*v*(3-2*v)};
 function mark(g,wing,x,y,scale,col,lit=false){
   const {box,oval,disc,dot,line,fill,edge}=pen(g);
   g.save();g.translate(R(x),R(y));g.scale(scale,scale);
   if(wing){
     fill([-8,-3,-10,-9,-5,-6,0,-1,4,-5,7,-5,8,-3,11,-2,7,-1,5,3,2,4,-4,4,-11,8,-8,3,-11,4,-4,0],col);
     line(-4,-2,-11,-6,col);line(-1,-1,-4,-6,col);
     if(lit){dot(6,-3,ink);edge([-6,-3,-2,1,1,2],oak)}
   }else{
     for(let i=0;i<8;i++){
       const a=PI*i/4;
       disc(sin(a)*6,cos(a)*6,3,col)
     }
     disc(0,0,5,col);
     if(lit){disc(0,0,4,oak);disc(0,-1,2,red);dot(-1,-2,pale)}
   }
   g.restore()
 }
 function brass(g,x,y,w,h){
   const {box,gradient}=pen(g);
   box(x,y,w,h,ink);
   box(x+1,y+1,w-2,h-2,gradient(x,y,x+(w>h?0:w),y+(h>w?0:h),['#6b3631','#e5a45a','#b9683d','#542735','#965538']))
 }
 function trail(g,x,y,w,h,wing){
   const {box,line,edge,fill,disc,halo,gradient,rand}=pen(g);
   g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
   box(x,y,w,h,gradient(0,y,0,y+h,wing?['#18213d','#7c5477','#e78760','#ffd281','#c56339']:['#281637','#854345','#e26634','#fdab56','#ae4b37']));
   halo(x+w*.69,y+h*.66,w*.4,'#ffb64c75');
   for(let i=0;i<w*.38;i++){
     box(x+rand()*w,y+rand()*h*.58,rand()*w*.12,1,'#ffcf8838')
   }
   for(let i=0;i<w;i++){
     let r=Math.max(.03,.035*sin(i*.14)+.055*rand()+.085);
     box(x+i,y+h*(1-r),1,h,'#4a1e32');
     if(i%6===1&&i>3)line(x+i,y+h,x+i-4,y+h*(1-r-.05),'#592134')
   }
   for(let i=0;i<w*.74;i++)box(x+w*rand(),y+h*rand(),1,1+rand()*3,'#340e222b');
   g.restore()
 }
 function result(g,wing,x,y,r){
   const {disc,halo,line,edge,fill,box,jewel}=pen(g);
   const a=(wing?8:2)*PI/6;
   disc(x,y,r+3,ink);disc(x,y,r+2,gold);disc(x,y,r,'#271521');
   disc(x,y,r-3,'#7d4531');disc(x,y,r-4,'#e0a568');
   halo(x,y,r,'#fffbd083');
   for(let j=0;j<12;j++){
     let th=j*PI/6;
     line(x+sin(th)*(r-5),y-cos(th)*(r-5),x+sin(th)*(r-10),y-cos(th)*(r-10),oak)
   }
   const pt=(d,w=0)=>[x+sin(a)*d+cos(a)*w,y-cos(a)*d+sin(a)*w];
   fill([...pt(-3,-2),...pt(r-10,0),...pt(-3,2)],ink);
   mark(g,wing,...pt(r*.59),r>42?1:.66,ink);jewel(x,y,4,red)
 }
 function setup(g,wing){
   const {box,disc,halo,gradient,rand,line,edge}=pen(g);
   box(0,0,416,312,'#090811');halo(208,142,229,'#69364566');
   const n=wing?4:3,left=208-44*n;
   brass(g,left-9,26,n*88+19,244);
   box(left-4,29,n*88+9,236,'#281825');
   trail(g,left,34,88*n,131,wing);
   brass(g,left-14,21,n*88+29,10);brass(g,left-15,264,n*88+31,10);
   for(let i=0;i<=n;i++){
     let x=left+88*i;
     brass(g,x-4,31,9,137);brass(g,x-6,34,13,9);brass(g,x-6,151,13,9);
     if(i===n)break;
     for(let d of [-1,1]){
       let X=x+44;
       edge([X,31,X+22*d,39,X+36*d,53,X+40*d,68],oak);
       edge([X,33,X+21*d,40,X+35*d,54,X+40*d,71],gold);
       for(let j=0;j<4;j++)disc(X+(27+j*3)*d,36+j*3,1,pale)
     }
     box(x+5,68,79,2,oak);box(x+5,69,79,1,'#ffc86873')
   }
   brass(g,left-6,164,n*88+13,10);
   box(left,174,n*88,87,gradient(0,174,0,261,['#542927','#241321','#2c1924','#1c131e']));
   for(let j=0;j<700;j++)box(left+rand()*88*n,174+rand()*85,rand()*7,1,rand()>.45?'#ffdf9410':'#09040c43');
 }
 function panel(g,b,d,t){
   const {box,line,edge,fill,disc,halo,jewel,dot}=pen(g);
   const wing=b.type==='sunWing',p=puzzles[b.type],v=d[b.type],n=v.length,first=208-(n-1)*44;
   g.drawImage(tile(g,'sunPanel'+n,416,312,c=>setup(c,wing)),0,0);
   const lit=b.shown?1:b.clear?soft(t-b.match,.35,1.15):0;
   for(let i=0;i<n;i++){
     let x=first+88*i,sel=b.idx===i,correct=p.end[i]===v[i],c=sel?pale:gold;
     const off=v[i]*10,target=p.end[i]*10,flicker=sin(11*t+4*i)*.4;
     // 小さな切り絵が点光源で大きく壁に伸びる。
     const proj=x-off;
     fill([proj,157,x+off-17,95,x+off+17,95],'#fff09b2e');
     line(proj,157,x+off,95,'#ffffaa52');
     box(x-31,157,63,4,'#46182b');
     for(let j=-2;j<=2;j++)box(x+10*j,158,1,3,'#f4ada1');
     halo(proj,153,19+flicker,'#ffef6dd9');disc(proj,154,5,oak);disc(proj,153,4,gold);disc(proj,153,2,pale);
     box(x-1,129,3,10,ink);mark(g,wing,x,126,.55,ink);
     halo(x+target,94,21,correct?'#fff8b3c1':'#ffb65366');
     for(let [a,z] of [[0,-2],[2,0],[-2,0],[0,2],[1,1],[-1,-1]])mark(g,wing,x+target+a,95+z,1.27,correct?pale:'#ffda80');
     mark(g,wing,x+target,95,1.27,correct?pale:'#743227');
     mark(g,wing,x+off,95,1.27,ink);
     if(correct){
       for(let a of [-1,1]){box(x+15*a+target,92,1,7,pale);box(x+15*a+target-2,95,5,1,pale)}
     }
     brass(g,x-4,174,9,28);disc(x,182,5,ink);disc(x,182,4,correct?'#ffffa7':'#613035');
     if(correct)halo(x,182,12,'#ffe79cba');
     // 矢印が示す歯車は隣の歯車から力を受ける。
     for(let q of p.link[i]){
       let sign=Math.sign(q-i),X=x+44*sign;
       box(X-21,220,43,2,'#a65a32');
       for(let j of [-1,1]){
         let X1=X+j*5*sign;
         fill([X1-5*sign,214,X1+2*sign,221,X1-5*sign,227,X1-1*sign,227,X1+6*sign,221,X1-1*sign,214],sel?pale:'#df8555')
       }
     }
     const pulsing=sel&&t-b.miss<.24&&!correct;
     if(sel)halo(x,221,42,pulsing?'#ff1824a2':'#ff982947');
     fill(starPoints(x,221,26,.79,14),sel?pale:'#996041',ink);
     disc(x,221,20,ink);disc(x,221,18,sel?'#9a5730':'#452536');
     disc(x,221,16,'#241622');
     for(let j=0;j<5;j++){
       let a=PI*2*(j+v[i])/5;
       disc(x+sin(a)*11,221-cos(a)*11,j?1:3,j?'#a65a35':c)
     }
     jewel(x,221,5,sel?'#d83b1f':'#613027');
     if(sel&&!b.clear&&!b.shown){fill([x-6,258,x,250,x+6,258],pale);halo(x,255,14,'#ffbc5d80')}
   }
   if(lit>0){
     g.save();g.globalAlpha=lit;
     halo(208,138,166,'#240c19');
     box(0,0,416,312,'#15081595');
     result(g,wing,208,144,91);
     g.restore()
   }
 }
 function dial(g,b,d,t){
   const {halo,fill,line,disc,jewel,box,edge}=pen(g);
   const u=b.clear?soft(t-b.match,.18,1.48):0;
   g.drawImage(tile(g,'sunMain',416,312,c=>{Eclipse.dial(c);Eclipse.bob(c,false)}),0,0);
   Eclipse.cage(g,u);
   for(let i=0;i<2;i++){
     const ready=i?d.sunWingDone:d.sunFlowerDone,x=i?358:58,sel=i===b.idx;
     const edgeC=ready?gold:'#684034',a=d.sunClock[i]*PI/6;
     disc(x,99,29,ink);disc(x,99,28,edgeC);
     disc(x,99,26,'#1f1621');
     if(sel)halo(x,99,36,'#ffaf4b52');
     mark(g,i,x,99,1.6,ready?pale:'#885347',true);
     if(sel)fill([x-5,141,x,134,x+5,141],pale);
     if(ready){
       let pt=(r,j=0)=>[208+sin(a)*r+cos(a)*j,101-cos(a)*r+sin(a)*j];
       const col=sel?pale:(i?'#df9065':'#fbba35');
       fill([...pt(0,-3),...pt(56),...pt(0,3)],col,ink);
       mark(g,i,...pt(42),1.11,ink);mark(g,i,...pt(42),1,col,true);
       if(sel)halo(...pt(42),18,'#ffe88456')
     }else{
       brass(g,x-8,119,17,14);disc(x,125,2,ink);box(x-1,125,3,5,ink)
     }
   }
   jewel(208,101,8,red);
   if(u>0){halo(208,229,44,'#ffff9bd4');halo(208,229,114,'#dd99246b')}
   if(t-b.miss<.32){halo(208,229,47,'#c1132e9c')}
 }
 function board(g,img,s,t){
   const b=s.board;
   if(!b||(!puzzles[b.type]&&b.type!=='sunClock'))return;
   g.save();g.scale(g.canvas.width/416,g.canvas.height/312);g.imageSmoothingEnabled=false;
   if(b.type==='sunClock')dial(g,b,s.dusk,t);else panel(g,b,s.dusk,t);
   g.restore()
 }
 function shade(g,x,y,wing,k,t){
   const {box,halo,line,disc,dot}=pen(g);
   const n=wing?4:3,X=x-20*n;
   g.drawImage(tile(g,'sunGate'+n,40*n+8,90,c=>{
     const {edge,line,box}=pen(c);
     trail(c,4,9,40*n,72,wing);
     for(let i=0;i<=n;i++){
       let u=40*i+4;brass(c,u-3,5,7,78);
       if(i<n){
         for(let d of [-1,1])edge([u+20,8,u+20+d*12,15,u+20+d*16,24],oak);
         box(u+3,22,34,2,ink);
         box(u+3,66,34,3,oak);
       }
     }
     brass(c,0,3,40*n+8,6);brass(c,0,80,n*40+8,8)
   }),X-4,y-90);
   for(let i=0;i<n;i++){
     mark(g,wing,X+20+40*i,y-48,.7,ink);
     dot(X+20+40*i,y-14,pale)
   }
   if(k)result(g,wing,x,y-44,28);
   halo(x,y-28,92+3*sin(t),wing?'#f9bf7236':'#ff812c40')
 }
 function cuckoo(g,x,y,open,z){
   const {box,fill,edge,line,disc,halo,oval,dot}=pen(g);
   box(x-12,y-48,25,31,ink);brass(g,x-11,y-46,23,29);
   fill([x-18,y-44,x,y-62,x+18,y-44],oak,ink);
   edge([x-19,y-44,x,y-63,x+19,y-44],gold);
   for(let i of [-1,1]){line(x-8*i,y-16,x-i*8,y-6,gold);oval(x-8*i,y-5,2,4,oak)}
   disc(x,y-29,10,ink);disc(x,y-29,9,gold);disc(x,y-29,8,'#f3cc86');
   line(x,y-36,x,y-29,oak);line(x,y-29,x+4,y-27,ink);
   box(x-6,y-51,13,12,ink);box(x-5,y-50,11,10,open?'#0c0710':oak);
   if(open){
     dot(x-2,y-46,'#ff4046');dot(x+2,y-46,'#ff4046');halo(x,y-46,8,'#e82e3568')
   }
   if(z>0){
     box(x-8,y-45,17,z,ink);box(x-5,y-45,5,z,'#572126');
     for(let j=4;j<z-5;j+=7)box(x-9,y-45+j,19,2,'#362030');
     const Y=y-44+z;
     oval(x,Y,13,12,ink);oval(x,Y-3,10,8,'#8b3528');oval(x,Y-2,8,6,'#350c1c');
     for(let i of [-1,1]){disc(x+5*i,Y-4,2,pale);dot(x+5*i,Y-4,ink)}
     fill([x-6,Y,x+6,Y,x,Y+13],'#be783e',ink)
   }
 }
 function prop(g,img,s,t,o){
   if(!o.id.startsWith('sun'))return false;
   const {x,y,id}=o,d=s.dusk,{fill,box,line,edge,oval,disc,halo,dot,rand}=pen(g);
   if(id==='sunCase'){
     WindowArt.prop(g,img,{...s,dusk:{...d,hour:2} },t,{...o,id:'brassSun'});
     for(let i of [-1,1]){
       let X=x+31*i,Y=y-48;
       disc(X,Y,11,ink);disc(X,Y,10,gold);disc(X,Y,9,'#372033');
       let done=i<0?d.sunFlowerDone:d.sunWingDone;
       mark(g,i>0,X,Y,.71,done?pale:'#bc7757');
       if(done)halo(X,Y,19,'#ffb51678')
     }
   }else if(id==='sunCuckoo')cuckoo(g,x,y,d.sunPeck,0);
   else if(id==='sunFlower'||id==='sunWing')shade(g,x,y,id==='sunWing',d[id+'Done'],t);
   else if(id==='sunPlant'){
     for(let i of [-1,0,1]){
       let X=x+i*12,Y=y-48+Math.abs(i)*9;
       edge([x,y-18,x+i*11,y-29,X,Y],ink);line(X+1,Y,x+1,y-17,'#92914c');
       fill([X,y-28,X+7,y-31,X+11,y-29,X,y-24],'#495439',ink);
       if(!d.sunFlowerDone){mark(g,0,X,Y,.67,'#c48d38',true);mark(g,0,X-13,y-9+i*7,.73,ink)}
       else for(let j=0;j<8;j++)box(X+rand()*13-5,y-2+rand()*8,2,1,gold)
     }
     fill([x-13,y-18,x+13,y-18,x+9,y,x-9,y],oak,ink);brass(g,x-14,y-21,29,7);brass(g,x-11,y-5,23,5)
   }else if(id==='sunBirdcage'){
     for(let i=-18;i<=18;i+=3){
       let top=y-47+R(13*(i/18)**2);
       line(x+i,y-3,x+i,top,ink);line(x+i+1,y-3,x+i+1,top+1,'#be8454');
       box(x+i,top,4,2,gold)
     }
     brass(g,x-20,y-32,41,5);brass(g,x-21,y-8,43,8);brass(g,x-4,y-53,9,7);
     if(!d.sunWingDone)mark(g,1,x-12,y-1,1,ink)
   }else return false;
   return true
 }
 function over(g,img,s,t,m,x,y){
   if(m.key!=='time25')return;
   const {box,fill,line,disc,oval,halo,edge,rand}=pen(g);
   const f=s.fx,u=f?.u||0;
   if(f?.kind==='sunBite'){
     const z=soft(u,.415,.467)*(1-soft(u,.53,.75));
     const amount=soft(u,.457,.493);
     s.kids[0].alpha=1-amount;
     cuckoo(g,298,86,true,R(61*z));
     if(amount){
       for(let i=0;i<44;i++){
         const v=rand()-.51,a=(u-.46)*5;
         box(298+R(v*80)*Math.min(a,.9),101+Math.min(23,a*(rand()-.6)*55+25*a*a),1+rand()*2,2,i%3?'#912532':'#3e0d1c')
       }
       oval(298,116,20*amount,4*amount,'#531422');
       if(u>.74)mark(g,1,298,42,.42,red)
     }
   }
   if(f?.kind==='sunWake'){
      box(0,0,m.w,m.h,'rgba(5,3,8,'+sin(u*PI)*.51+')');
      halo(181,78,54,'#ffb04755')
   }
   if(s.dusk.sunBoth&&!s.dusk.sun){
     let a=R(1+2*(1+sin(t*5))*.6);
     line(181-a,61,181+a,61,pale);line(181,61-a,181,61+a,pale)
   }
 }
 return {puzzles,prop,over,board}
})();

