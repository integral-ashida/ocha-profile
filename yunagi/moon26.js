'use strict';
// 薄明の廊下。窓の反射と床に落ちた桟の影を、張子の動きに合わせる。
const Moon26=(()=>{
 const {sin,cos,PI,round:R}=Math,{tile,pen}=WindowArt;
 const ease=(t,a,b)=>{let k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)};
 const dark='#0b0914',bronze='#986048',gold='#ebbc71',pale='#fff6cb',water='#8ae7ff';
 function pipe(g,x,y,w){
   const {box,gradient}=pen(g);
   box(x,y-4,w,9,dark);box(x,y-3,w,7,gradient(0,y-3,0,y+4,['#483036','#98644b','#5b3833','#311c24']));
   box(x,y-2,w,1,'#be8d6966');
   for(let i=x+7;i<x+w-3;i+=43){
     box(i-1,y-6,6,13,dark);box(i,y-5,4,11,bronze);box(i,y-3,4,2,'#cf9566');box(i,y+2,4,3,'#43292c')
   }
 }
 function daruma(g){
   const {box,dot,line,edge,oval,disc,gradient,fill,rand}=pen(g);
   oval(29,67,29,6,'#05040a9c');box(3,57,52,12,dark);box(5,58,48,8,'#754538');
   for(let y of [59,64,67])box(5,y,48,1,y===64?'#3e1f24':bronze);
   oval(29,58,24,4,'#250d18');oval(29,55,22,4,'#a53a29');
   const red=gradient(4,17,55,38,['#47122a','#9d1c22','#da3429','#8f101f','#510f20']);
   oval(29,35,26,26,dark);oval(29,22,21,20,dark);oval(29,35,25,25,red);oval(29,23,21,20,red);
   for(let i=0;i<110;i++){
     const a=rand()*2*PI;box(29+sin(a)*(18+5*rand()),35+cos(a)*(17+6*rand()),1,1,rand()>.5?'#ffbc505c':'#30051e61')
   }
   for(let j=0;j<2;j++){
     g.save();if(j){g.translate(58,0);g.scale(-1,1)}
     edge([10,20,13,12,20,7,26,6],'#fa6740');
     edge([8,44,14,51,17,51],gold);edge([10,40,13,45,18,47],gold);
     edge([12,39,17,42,20,45],gold);g.restore()
   }
   oval(29,23,19,15,'#671622');oval(29,23,18,14,gradient(0,10,0,39,['#ba7147','#fedca3','#db9c66','#894127']));
   for(let i of [-1,1]){
     let x=29+8*i;
     disc(x,22,6,'#522325');disc(x,22,5,'#fffadb');disc(x,22,3,'#190e1b');dot(x-i,21,pale);
     edge([29+i,19,x,15,x+6*i,14,x+8*i,17,x+6*i,15,x+3*i,16,x+2*i,16,29+3*i,20],dark);
     edge([29+i,17,x-2*i,13,x+3*i,13],dark);
     edge([x+6*i,22,x+8*i,27,x+7*i,29,x+7*i,27,x+5*i,25],dark);
     fill([29+i,28,x,30,x+3*i,29,x+5*i,28,x+3*i,31,x,32,29+i,30],dark);
     line(29+2*i,34,29+6*i,33,dark);line(29+5*i,55,29+7*i,50,gold)
   }
   line(27,26,31,26,'#8e3f30');
   // 胴の「目」
   box(25,41,9,12,gold);box(27,42,5,10,'#801326');
   box(27,45,5,1,gold);box(27,48,5,1,gold)
 }

 function toy(g,x,y,walk=0,key=true){
   const {box,line,disc,oval,edge,dot}=pen(g);
   const silver='#dccfb9',milk='#fff3d9',dust='#8b747a',coal='#190e23';
   g.save();g.translate(R(x),R(y));
   if(key){
     oval(0,0,12,3,'#06071588');box(-10,-5,20,4,coal);box(-9,-4,17,2,'#a04732');
     for(let i of [-6,6]){
       disc(i,-2,2,coal);disc(i,-2,1,bronze);
       dot(i+cos(walk),-2+sin(walk),gold)
     }
     const a=1+R(Math.abs(sin(walk))*1.7);
     line(-6,-12,-9,-17,coal);line(-5,-12,-8,-16,bronze);
     for(let i of [-1,1]){oval(-8+i*a,-17,1,2,gold);dot(-8+i*a,-17,dark)}
   }
   g.translate(0,key?-4-R(sin(walk)*.68):0);
   disc(-7,-4,3,coal);disc(-7,-4,2,milk);
   oval(-1,-5,7,6,coal);oval(-1,-5,6,5,dust);oval(-1,-6,6,4,silver);
   line(-5,-8,-2,-9,milk);box(-5,-3,4,2,silver);box(-3,-2,5,2,milk);
   box(3,-3,3,3,silver);box(4,-1,3,1,milk);
   for(let j=0;j<=1;j++){
     let a=5+j*3;
     const k=R(sin(walk)*.75);
     let dx=-4+k+3*j;
     for(let n=-2;n<=2;n++)line(a+n,-12,a+n+dx,-19,Math.abs(n)===2?coal:n===0?'#cf8271':silver);
     box(a+dx-1,-20,3,1,coal)
   }
   edge([-1,-9,-4,-12,-2,-13,1,-11,3,-13,4,-12,1,-9,-3,-8,-1,-11],'#b72232');
   oval(5,-11,6,5,coal);oval(5,-11,5,4,dust);oval(6,-11,4,4,silver);oval(8,-10,3,2,silver);
   box(3,-15,5,1,milk);box(6,-12,2,2,'#851d28');dot(6,-12,'#f84738');dot(11,-10,'#6c3444');
   edge([1,-9,3,-7,6,-7],'#db3028');box(4,-7,1,2,'#860d27');dot(2,-9,'#ef7c55');
   g.restore()
 }
 function reflected(g,x,y,s){
   // 水が消えたあと、窓を走った兎のおもちゃが一つだけ向こう側に残る。
   const {box,line,edge,disc,oval,dot}=pen(g);
   g.save();g.translate(x,y);
   const mist='#34263b',edgeC='#e2ad82';
   g.globalAlpha=.92;
   oval(0,-34,10,12,'#131021');oval(0,-33,9,10,mist);
   box(-9,-33,18,11,mist);oval(1,-32,8,8,'#8c6761');
   edge([-8,-37,-8,-29,-4,-30,-5,-26,3,-33,7,-35,8,-36],'#191128');
   for(let i=-8;i<=8;i++){
     let h=6-R(i*.49)+R(sin(i*3)*2);
     box(i,-40,1,h,mist)
   }
   edge([-10,-30,-9,-40,-4,-45,3,-45,8,-41],edgeC);
   edge([-3,-30,1,-29,3,-30],'#30202d');
   box(6,-31,3,1,'#362135');
   box(-4,-24,8,5,'#8d6963');
   oval(0,-13,10,10,'#2e2a44');
   box(-10,-14,20,12,'#2e2a44');
   edge([-9,-13,-7,-22,-2,-19,0,-21,4,-19,7,-21,8,-14],'#736077');
   g.save();g.translate(0,-8);g.scale(-.72,.72);toy(g,0,0,0,false);g.restore();
   edge([-10,-16,-10,-10,-3,-8,1,-10],'#bb8973');
   edge([-9,-16,-9,-11,-3,-9,1,-11],'#8f6460');
   edge([9,-15,7,-10,3,-9],'#c69777');
   line(5,-28,11,-26,mist);
   box(-16,-5,32,6,'#1b111f');
   box(-19,-4,38,1,'#78555b');
   for(let i of [-17,-16,15,16])box(i,-43,1,39,'#382033');
   line(-9,-34,-13,-8,'#f4caba34');line(10,-40,6,-16,'#ffe0c233');
   g.restore()
 }
 function turn(g,x,y,s){
   const e=s.eye, f=e?.phase==='look'?1:e?.phase==='turn'?e.u:e?.phase==='away'?1-e.u:0;
   const a=f<.26?0:f<.57?1:f<.94?2:3,shake=e?.phase==='turn'?sin(PI*3*e.u):0;
   const {box,edge,line,dot,oval,disc,gradient,halo}=pen(g);
   const tileName='moonBody28_'+a,paused=s.dusk.drain;
   const red=tile(g,tileName,58,74,k=>{
     daruma(k);
     const {box,edge,oval,line,disc,dot,gradient}=pen(k);
     if(a<3){
       const glaze=gradient(4,17,55,38,['#47122a','#9d1c22','#da3429','#8f101f','#510f20']);
       oval(29,22,20,19,glaze);oval(29,36,23,20,glaze);
       edge([14,15,18,9,24,7,31,7],'#f35232');edge([12,44,18,52,22,52],bronze);
       edge([8,31,10,24,11,22],'#eb6241');
       edge([32,51,34,50,35,48,36,48,36,51,39,51,39,49],'#740f23');
       if(a===0){
         edge([31,8,28,11,30,15,29,19,29,38,27,48,29,55],'#5b142665');
         box(26,35,6,10,'#7e1b25');
         box(27,35,5,9,'#d29958');box(28,37,3,4,'#743132')
       }
       if(a>0){
         const t=a===1?6:13;
         oval(46,23,t-2,13,'#722634');
         oval(46,23,t-3,12,'#ce865f');
         oval(46,22,t-5,10,'#eab883');
         if(a===2){
           box(49,13,8,34,dark);box(43,11,5,2,glaze);
           oval(42,22,4,5,pale);disc(43,22,3,dark);dot(43,20,pale);
           edge([36,16,43,14,46,19,43,17,40,17],dark);
           edge([36,29,40,30,45,28,42,31,39,32,36,29],dark)
         }
       }
     }
   });
   g.save();g.imageSmoothingEnabled=false;
   g.drawImage(red,x-17+R(shake),y-44-R(2*shake),34,44);
   if(a===3)halo(x,y-30,13,'#ffcb6a24');
   if(paused){
     line(x-5,y-31,x-5,y-24,dark);box(x+4,y-31,2,7,dark);
     dot(x-4,y-26,water);dot(x+4,y-22,water)
   }
   g.restore()
 }
 function valve(g,x,y,s,t){
   const {box,line,edge,dot,disc,oval,halo,gradient}=pen(g);
   pipe(g,6,29,x-1);
   box(x-3,29,7,82,gradient(x-3,0,x+3,0,['#623735','#946750','#6d3734','#301224']));
   for(let j of [45,93]){
     box(x-6,j,13,5,dark);box(x-5,j+1,11,3,'#896355');box(x-3,j+1,3,2,'#d1a869')
   }
   box(x-22,103,45,8,'#453338');box(x-21,104,43,6,dark);
   for(let i=-19;i<=19;i+=4)box(x+i,104,2,6,'#665055');
   for(let i of [-15,15]){
     box(x+i,10,2,42,bronze);dot(x+i,13,gold);dot(x+i,50,gold)
   }
   for(let i of [12,49])box(x-16,i,32,2,bronze);
   for(let [r,c] of [[20,dark],[19,bronze],[18,gold],[17,bronze],[15,dark],[14,'#202437']])disc(x,29,r,c);
   disc(x,29,10,'#c49e60');disc(x-3,32,8,'#283047');
   const u=s.fx?.kind==='pull28'?s.fx.u:s.dusk.drain?1:0,r=R(15*ease(u,0,.41)-9*ease(u,.45,1));
   const X=x+15,Y=70+r;
   for(let j=32;j<=Y-9;j+=4){
     box(X-1,j,3,5,dark);box(X,j,1,3,j%8?gold:'#9b724c');dot(X+1,j,gold)
   }
   for(let [n,c] of [[8,dark],[7,bronze],[6,gold],[5,'#7a543a'],[4,'#3b2022']])disc(X,Y,n,c);
   line(X-2,Y-6,X+3,Y-6,pale);
   if(u<.1)halo(X,Y,23,'#fdba4a3e');
   const q=(t*.79)%1;
   if(!s.dusk.drain){
     box(x+1,96+q*8,1,2,water);
     if(q>.82)line(x-1,107,x+3,107,'#5582aa')
   }
 }
 function desk(g,x,y,t){
   const {box,line,edge,disc,dot,oval,halo,gradient}=pen(g);
   oval(x,y,31,4,'#0d0a14a3');
   for(let z of [-1,1]) {
     box(x+z*20-3,y-28,6,29,dark);box(x+z*20-2,y-28,3,25,bronze);
     box(x+z*20-1,y-28,1,25,'#a77054');
     box(x+z*20-3,y-6,6,3,'#624039')
   }
   box(x-23,y-22,46,11,dark);box(x-21,y-20,42,7,'#503039');
   box(x-16,y-19,32,6,'#734239');
   box(x-1,y-17,3,2,gold);
   box(x-27,y-40,54,21,dark);box(x-25,y-39,50,17,gradient(0,y-39,0,y-21,['#623736','#996149','#87533b']));
   for(let j=0;j<3;j++)box(x-25,y-34+j*5,50,1,'#774833ac');
   box(x-25,y-22,50,1,'#cd9461');
   box(x-13,y-36,19,12,'#613829');box(x-13,y-36,18,11,'#dcc7a0');
   box(x-12,y-35,16,9,'#f4dfb8');box(x-6,y-33,1,6,'#ab9073');
   for(let i=0;i<3;i++)box(x-12,y-33+i*2,4,1,'#856660');
   box(x,y-35,3,3,'#b34437');box(x-3,y-31,5,1,'#8d624d');box(x-3,y-29,3,1,'#8d624d');
   line(x+10,y-34,x+16,y-30,'#802336');line(x+10,y-33,x+16,y-29,'#c75533');
   line(x+14,y-31,x+18,y-35,'#144376');
   halo(x-4,y-30,19,'#ffda9043')
 }
 function prop(g,img,s,t,o){
   const id=o.id,d=s.dusk,e=s.eye,fx=s.fx;
   const x=o.x,y=o.y;
   if(id.startsWith('eyePane')){
     Watcher.prop(g,img,s,t,o);
     if(d.drain&&!d.luna&&id==='eyePane2')reflected(g,x,y-4,s);
     pipe(g,x-63,101,126);if(x===118)pipe(g,8,101,47);
   }else if(id==='moonRed'){
     pipe(g,685,101,68);turn(g,x,y,s)
   }else if(id==='moonRabbit28'){
     if(e?.rabbit==null)toy(g,x,y,(x-80)*.21)
   }else if(id==='moonPanel')valve(g,x,y,s,t);
   else if(id==='moonLetter28')desk(g,x,y,t);
   else return false;
   return true
 }
 function over(g,img,s,t,m,x,y){
   if(m.key==='basin25'){pipe(g,151,101,123);return}
   if(m.key!=='watch25')return;
   const e=s.eye;
   if(e?.rabbit!=null){
     const at=e.rabbit;
     toy(g,at,165,(at-80)*.21)
   }
   Watcher.over(g,img,s,t,m,x,y)
 }
 // Moon scenes use in-world controls. Keep the common renderer hook.
 function board(){}
 return {prop,over,board}
})();

