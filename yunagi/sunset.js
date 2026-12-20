'use strict';
// 西窓と姿見。窓枠、庭、映り込む部屋は一度だけ描く。人影と窓ガラスは別々に動く。
const Sunset=(()=>{
 const {floor:F,round:R,ceil:C,sin:S,cos:K,hypot:H,sqrt:Q,PI,abs:A,max:M,min:N}=Math;
 const sat=x=>M(0,N(1,x)),ease=(u,a,b)=>{let v=sat((u-a)/(b-a));return v*v*(3-2*v)};
 const pulse=(u,i,j,k)=>ease(u,i,j)*(1-ease(u,j,k));
 const shade='#100c18',dusk='#251629',wine='#4e2932',bark='#794334',brass='#ae6840',gold='#e6a657',shine='#ffe59e',ice='#c1ebff';
 const cache=new Map();
 function tile(g,name,w,h,draw){
   if(!cache.has(name)){
     const c=g.canvas.ownerDocument?g.canvas.ownerDocument.createElement('canvas'):new g.canvas.constructor(w,h);
     c.width=w;c.height=h;const b=c.getContext('2d');b.imageSmoothingEnabled=false;draw(b);cache.set(name,c)
   }
   return cache.get(name)
 }
 function brush(g,seed=994){
   const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216;
   function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
   function dot(x,y,c){box(x,y,1,1,c)}
   function line(x,y,X,Y,c,w=1){
     const n=M(1,C(M(A(X-x),A(Y-y))));g.fillStyle=c;
     for(let i=0;i<=n;i++)g.fillRect(R(x+i*(X-x)/n),R(y+i*(Y-y)/n),w,w)
   }
   function chain(p,c,w){
     for(let i=2;i<p.length;i+=2)line(p[i-2],p[i-1],p[i],p[i+1],c,w)
   }
   function oval(x,y,w,h,c){
     for(let j=-F(h);j<=h;j++){const extent=F((w+.28)*Q(1-(j/(h+.15))**2));box(x-extent,y+j,2*extent+1,1,c)}
   }
   function grad(x,y,a,b,...cs){
     const f=g.createLinearGradient(x,y,a,b);cs.forEach((v,i)=>f.addColorStop(i/(cs.length-1),v));return f
   }
   function halo(x,y,r,c){
     const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');box(x-r,y-r,r*2,r*2,f)
   }
   function frame(x,y,w,h,c,d=1){
     box(x,y,w,d,c);box(x,y,d,h,c);box(x+w-d,y,d,h,c);box(x,y+h-d,w,d,c)
   }
   function rhomb(x,y,w,h,c){
     for(let j=-h;j<=h;j++){const d=R(w*(1-A(j/h)));box(x-d,y+j,d*2+1,1,c)}
   }
   // 金具の表面に短い光を置き、奥の窓枠とは輪郭を分ける。
   function stud(x,y,k,gem='#b53b38'){
     for(const [dx,color] of [[0,shade],[1,brass],[2,gold]])oval(x,y,k-dx,k-dx,color);
     oval(x,y,k-3,k-3,gem);line(x-k+2,y-2,x-1,y-k+2,shine);dot(x+1,y+1,'#ffe2bd');
   }
   function star(x,y,w,c){
     box(x-w,y,w*2+1,1,c);box(x,y-w,1,w*2+1,c);if(w>2)box(x-1,y-1,3,3,c)
   }
   return {box,dot,line,chain,oval,grad,halo,frame,rhomb,stud,rnd,star}
 }
 function yard(g){
   const {box,dot,line,oval,grad,halo,rnd,chain}=brush(g);
   box(0,0,320,236,grad(0,24,0,146,'#1b1d43','#5b4478','#c1586c','#fe865b','#ffcc73'));
   halo(114,126,128,'#ff7c3577');
   for(let i=0;i<56;i++){
     const x=rnd()*320,y=53+rnd()*68,L=6+rnd()*52;
     box(x,y,L,1+rnd()*2,['#ca63824d','#d7636364','#ffd8924a','#c5566759'][i%4]);box(x+L*.3,y-2,L*.5,2,'#ef876358')
   }
   for(let x=0;x<320;x++){
     const y=R(130+6*S(x*.045)+3*K(x*.136)+rnd()*1.3);box(x,y,1,99,'#ad4753');dot(x,y,'#f67047')
   }
   halo(113,118,43,'#ffc851a8');oval(113,119,11,11,'#fff9c4');
   for(let j=0;j<3;j++){
     for(let x=0;x<320;x++){
       const y=142+9*j-.165*A(x-119)+5*S(x*.034+j*2)+3*S(x*.056+j)+rnd()*3;
       box(x,y,1,172-y,['#903951','#71314c','#4b253e'][j]);
       for(let i=0;i<4;i++)dot(x,y+2+rnd()*18,'#ffa35a26')
     }
   }
   // 細い参道の反射。鉄柵は先に現れる色ガラスの遠景と同じ。
   box(0,161,320,75,grad(0,160,0,230,'#7a3744','#382033','#181127'));
   for(let i=0;i<70;i++){
     const x=153+7*S(i*.147)-i*.2,y=161+i,w=3+i*.69;
     box(x-w,y,w*2,1,grad(0,160,0,226,'#e78154','#723042','#371e39'));
     for(let k=0;k<4;k++)box(x-w+2*w*rnd(),y,rnd()*6,1,'#ffd6683d')
   }
   for(let j of [-1,1]){
     const x=i=>160+j*i;
     for(let i=16;i<160;i+=6){
       box(x(i),141,2,27,'#271527');dot(x(i),141,'#d97645');
       chain([x(i)-1,141,x(i),138,x(i)+2,141],dusk)
     }
     for(let h of [145,152,163]){box(x(16),h,151*j,2,'#30192b');box(x(16),h,j*146,1,'#bd6151')}
     for(let d of [15,78,141]){
       box(x(d)-4,141,9,31,dusk);box(x(d)-3,142,6,29,'#4d2833');box(x(d)-6,138,13,3,dusk);box(x(d)-5,138,10,1,'#c16447');
       oval(x(d),134,3,4,dusk);dot(x(d)-1,132,gold)
     }
     for(let i=0;i<55;i++){
       const dx=27+i*2.6,xx=x(dx),y=163+rnd()*15,w=(i+7)*(.45+rnd()*.34);
       const col=i<16?'#58233f':i<30?'#392039':'#201734';
       for(let k=0;k<w;k++){const kx=F((k/w)*(.9+rnd()*.36)*w*.18);box(xx-kx,y-w+k,2*kx+1,1,col);if(rnd()<.72)dot(xx-j*kx,y-w+k,'#fe83563c')}
     }
     // 風を受けた枝と葉のかたまり。縁だけ夕陽がのる。
     for(let i=0;i<69;i++){
       const dx=90+rnd()*80,cy=42+(90-dx)*.19+rnd()*65;
       oval(x(dx),cy,15,11,'#331836');for(let i=0;i<26;i++)oval(x(dx+rnd()*32-19),cy+rnd()*23-10,1+rnd()*4,1+rnd()*3,rnd()>.76?'#66223e':'#27162e')
     }
     for(let i=0;i<105;i++){
       const dx=rnd()*128+39,cy=174+rnd()*50,w=4+rnd()*10;
       oval(x(dx),cy,w,w*.74,'#211325');oval(x(dx),cy-w*.33,w*.85,w*.41,'#492036');
       for(let i=0;i<18;i++)box(x(dx+12*rnd()-6),cy-w*.5-5*rnd(),1+rnd()*3,1,rnd()>.35?'#743443':'#ca5850')
     }
   }
   for(let i=0;i<15;i++)box(69+rnd()*71,118+rnd()*19,rnd()*34,1,'#fff5c262');
   for(let i=0;i<64;i++)dot(22+rnd()*270,30+rnd()*57,'#fff6cf70')
 }
 function carvedFrame(g){
   const {box,line,rhomb,grad,chain,frame,stud,dot,rnd}=brush(g);
   frame(3,12,314,210,shade,7);frame(8,15,304,210,bark,8);
   frame(16,20,288,202,'#41212c',3);frame(20,24,280,194,'#d2814a',2);
   // 額縁の両脇に溝を彫った支柱。
   for(const j of [-1,1]){
     const x=j===-1?7:294;
     box(x,14,19,207,grad(x,0,x+19,0,dusk,bark,brass,wine,'#180e1e',brass));
     for(let k of [2,7,13]){box(x+k,22,2,191,'#2a1223');box(x+k+2,22,1,191,'#e68749')}
     for(let r of [24,206]){
       box(x-4,r-6,27,10,shade);box(x-3,r-5,25,8,wine);box(x-4,r-3,27,2,gold);box(x,r+3,19,1,brass)
     }
     for(let y of [39,115,190]){
       rhomb(x+9,y,7,13,dusk);rhomb(x+9,y,6,11,brass);rhomb(x+9,y,4,9,wine);stud(x+9,y,4)
     }
   }
   for(let [y,h] of [[9,14],[215,15]]){
     box(1,y,318,h,shade);box(3,y+1,314,h-3,grad(0,y+1,0,y+h-2,brass,wine,bark,dusk));
     for(let j of [2,7,h-4])box(3,y+j,314,1,j===2?'#fdc47c':brass);
     for(let i=0;i<166;i++)box(3+rnd()*303,y+2+rnd()*7,rnd()*9,1,'#ffe6a52b');
   }
   for(let j of [-1,1]){
     for(let n=0;n<4;n++){
       const path=[160+j*6,12+n,160+j*14,6+n,160+j*21,6+n,160+j*26,10+n,160+j*52,10+n,160+j*66,16+n];
       chain(path,[shade,brass,gold,dusk][n])
     }
     for(let k=29;k<=53;k+=10)rhomb(160+j*k,17,3,2,brass)
   }
   rhomb(160,13,13,13,shade);rhomb(160,13,11,12,gold);rhomb(160,13,10,11,wine);stud(160,13,7);
   box(0,228,320,3,'#251324');box(1,228,318,1,'#b46640');box(8,231,304,4,shade);box(12,232,297,1,'#684038')
 }
 function casement(g){
   const {box,dot,grad,frame,line,rhomb,stud}=brush(g);
   box(0,0,134,192,grad(0,0,134,192,'#72abec1d','#f3916224','#6f508146','#3122475b'));
   for(let n=0;n<122;n++){
     let y=190-n;const x=n*.36;box(x,y,7,1,'#eee4f015');box(11+x,y,1,1,'#fff3f030');box(64+x,y,21,1,'#c2eaff11')
   }
   for(let y=0;y<181;y++){
     const x=F(94-y*.47);box(x,y,2,1,'#fff9ea20');box(x-30,y,10,1,'#fffec416')
   }
   frame(0,0,134,192,shade,7);frame(2,2,130,188,bark,3);frame(4,4,126,184,'#b77243');
   frame(7,7,120,178,'#b97251');frame(8,8,118,176,'#512735');
   for(let h of [37,172]){box(5,h,124,6,dusk);box(7,h+1,120,1,'#a2694c');box(9,h+6,116,1,'#fb924b')}
   for(let j=0;j<5;j++){
     let x=11+j*22;
     line(x,9,x+11,35,dusk,2);line(x+11,35,x+22,9,dusk,2);rhomb(x+11,22,5,8,dusk);rhomb(x+11,22,3,6,j%2?'#993b4c':'#51274c');dot(x+11,20,shine)
   }
   for(let h of [6,151]){box(28,h,5,h===6?32:22,dusk);box(29,h,1,h===6?32:22,brass)}
   for(let y of [10,180]){rhomb(126,y,7,8,dusk);stud(126,y,4)}
 }

 function person(g,images,id,x,y,size,dir=0,frame=1,clone=false){
   const img=id==='teru'?images.bareTeru||images.teru:images[id];
   g.drawImage(img,frame*32,dir*32,32,32,R(x-size*.5),R(y-size),R(size),R(size));
   if(clone){
     const {box}=brush(g),a=size/32,b=frame===1?0:1;
     if(dir===2)box(x-2*a,y+(-24+b)*a,4*a,3*a,'#80503d');
     if(dir===0){box(x-6*a,y+(-25+b)*a,3*a,2*a,'#92553f');box(x-4*a,y+(-24+b)*a,2*a,2*a,'#793f33')}
   }
 }
 function knock(g,images,id,x,y,size,u,beats,lower=0){
   const a=size/32,{line,halo,box,oval}=brush(g);
   const m=beats.reduce((v,z)=>M(v,pulse(u,z-.031,z,z+.043)),0);
   const sprite=tile(g,'tap'+id,32,32,b=>{
     person(b,images,id,16,32,32);
     b.clearRect(9,21,4,4);b.clearRect(19,21,4,4);
     b.fillStyle='#552236';b.fillRect(12,21,1,4);b.fillRect(19,21,1,4)
   });
   g.drawImage(sprite,R(x-size/2),R(y-size),R(size),R(size));
   let mouth=y-16*a;
   box(x-a,mouth,2*a,a*(1.4+.5*m),'#8a3c36');box(x-.69*a,mouth+a,1.4*a,a*.55,'#ff9866');
   for(let j of [-1,1]){
     const X=x+j*a*(5.6+.65*m),Y=mouth+(1.3+(j===1?.87:.1)-2.6*m+6*lower)*a;
     const bx=x+j*a*4.8,by=y-11*a;
     line(bx-a,by-a,X-a,Y-a,'#502032',R(a*2.3));
     line(bx-.65*a,by-.55*a,X-.65*a,Y-.55*a,'#db925b',R(a*1.55));
     box(x+j*4.9*a-a,y-a*13,2.2*a,2.3*a,id==='teru'?'#e5972e':'#ecd5b9');
     oval(X,Y,(1.9+.42*m)*a,(2.2+.28*m)*a,'#582936');
     oval(X,Y,(1.52+.4*m)*a,(1.86+.28*m)*a,'#ee9a60');
     oval(X,Y-.54*a,(1.47+.4*m)*a,(1.2+.27*m)*a,'#ffd18f');
     for(let d of [-1,1])line(X+d*.61*a,Y-1.43*a,X+d*.61*a,Y-.3*a,'#ba684a',M(1,F(.48*a)));
     if(m>0){
       halo(X,Y,5*a,'#ffe29d69');
       for(let q=0;q<7;q++){
         const z=q*2*PI/7,r=(2.8+m)*a,b=(3.1+m*1.8)*a;
         line(X+r*K(z),Y+r*S(z),X+b*K(z),Y+b*S(z),'#fffac6',M(1,F(.48*a)))
       }
     }
   }
 }
 function lock(g,x,y,u){
   const {box,oval,grad,star,line,halo}=brush(g);
   for(const [i,r] of [0,1,3].entries()){
     let tone=[shade,gold,bark][i];
     box(x-8+r,y-12+r,17-r*2,25-r*2,tone);
     oval(x,y-10,6-r,8-r,tone);oval(x,y+10,6-r,8-r,tone)
   }
   box(x-5,y-5,11,11,shade);box(x-4,y-4,9,9,'#c6c6c6');box(x-3,y-3,7,7,'#312232');
   if(u<0)return;
   const q=ease(u,.327,.405),p=ease(u,.465,.545);
   if(q<=0)return;
   g.save();g.globalAlpha=sat(q*4);
   const X=x+72*(1-q),Y=y+66*(1-q),nx=X+(1-p)*27,ny=Y-S(p*PI*.5)*28;
   for(let k of [0,1,3]){
     const ink=[shade,brass,shine][k===0?0:k===1?1:2];
     line(X-4+k,Y-4+k,nx-4+k,ny-4+k,ink,9-k*2);
     oval(X,Y,8-k,8-k,ink);
     oval(nx,ny,6-k,6-k,ink)
   }
   oval(X,Y,4,4,bark);oval(X-1,Y-1,2,2,gold);box(nx-2,ny-2,3,2,'#fff8eb');
   if(u<.51&&u>.4){halo(X,Y,28,'#ffe38da6');star(X-7,Y-6,4,shine)}
   g.restore()
 }
 function blindWall(g){
   const {box,dot,grad,rnd,halo}=brush(g);
   box(0,0,320,236,'#130e19');
   for(let r=0;r<12;r++)for(let i=-1;i<10;i++){
     const x=i*47+(r%2)*23,y=r*21;
     box(x,y,45,19,['#43303b','#56343d','#51343c','#533440'][F(rnd()*4)]);
     box(x+1,y,42,2,'#795157');box(x+1,y+17,43,2,'#311f2b');
     box(x+1,y+1,2,15,'#ffffff12');
     for(let k=0;k<30;k++)box(x+3+rnd()*36,y+2+rnd()*13,1+rnd()*5,1,k%2?'#ffc7510c':'#0304122c')
   }
   box(0,0,320,236,grad(0,0,0,217,'#070818ee','#110f1b78','#231a2866','#190f1ac1'));
   halo(162,118,105,'#e49a6333')
 }
 function windowScene(g,img,u,t,small,open){
   const {box,halo,oval,grad}=brush(g);
   const spread=open?1:ease(u,.594,.889);
   const knocks=[.09,.17,.25],tap=small?[.11,.185,.26]:knocks;
   const v=small?(t*.34)%1:u;
   const bump=small?0:tap.reduce((m,b)=>M(m,pulse(v,b-.018,b,b+.021)),0);
   const rise=ease(u,.60,.96),x=205-36*rise,y=197+15*rise;
   g.save();g.beginPath();g.rect(22,18,276,201);g.clip();
   if(open)g.drawImage(tile(g,'blindWall',320,236,blindWall),0,0);
   else g.drawImage(tile(g,'yard',320,236,yard),0,0);
   if(!open){
     oval(x,y-1,31+7*rise,4,'#09051b9c');halo(x,y-55,62,'#ffad487a');
     const size=small?86:114+16*rise;
     if(u<.74)knock(g,img,'teru',x,y,size,v,tap,ease(u,.58,.74));
     else person(g,img,'teru',x,y,size,0,u<.96?[1,0,1,2,1][N(4,F((u-.74)*24))]:1)
   }
   g.restore();
   const pane=tile(g,'casement',134,192,casement),width=R(134-123*spread);
   for(const sign of [-1,1]){
     const edge=sign<0?26:294;
     g.save();g.translate(edge,24+R(bump*1.5));g.scale(-sign,1);g.drawImage(pane,0,0,width,192);
     if(spread>.14)box(width-1,1,2,190,'#fa9863');
     g.restore()
   }
   if(spread<.64){
     g.save();g.globalAlpha=1-ease(spread,.07,.64);
     lock(g,294-width+1,138,u);g.restore()
   }
   g.drawImage(tile(g,'sill',320,236,carvedFrame),0,0);
   if(!open&&spread>.35)halo(122,126,120,'#ffd17037')
 }
 function roundGlass(g,x,y,r,reversed=false){
   const {box,line,frame,oval,stud,grad,halo,star}=brush(g);
   const w=M(1,R(r*.14)),h=R(r*2.55);
   for(let n of [0,1,2]){
     const c=[dusk,brass,shine][n],width=M(1,w-n);
     box(x-width,y+r-2,width*2+1,h-r,c);
     oval(x,y+h-2,width+1,width+2,c);
     oval(x,y+r*1.2,width+2,width,c)
   }
   const colors=[shade,brass,shine,wine,gold,'#28192a'];
   const count=N(6,F(r*.46));
   for(let k=0;k<count;k++)oval(x,y,r-k,r-k,colors[k]);
   if(!reversed){
     const w=r-count;
     oval(x,y,w,w,grad(x-w,y-w,x+w,y+w,'#77637c','#ebf8ff','#a2aaca','#544259','#5d556e'));
     line(x-.68*w,y+.3*w,x+.32*w,y-.68*w,'#e4ffff',M(1,R(.16*w)));
     line(x-.21*w,y+.61*w,x+.6*w,y-.21*w,'#e7f8ffaf');
     star(x+R(.44*w),y-R(.46*w),M(1,R(w*.26)),shine)
   }else{
     oval(x,y,r-count,r-count,grad(x,y-r,x,y+r,'#67323f','#943839','#351622'));
     for(let i=0;i<8;i++){
       const z=i*PI/4;
       const t=(r-count-2),cx=x+K(z)*t,cy=y+S(z)*t;
       line(x,y,cx,cy,'#b0553e',2);line(x,y,cx,cy,'#dda959')
     }
     stud(x,y,7,'#702038')
   }
 }
 function table(g,x,y,s){
   const {box,line,oval,dot,rnd,grad,halo,star}=brush(g);
   for(let n of [-1,1]){
     box(x+n*14-2,y-11,5,12,shade);box(x+n*14-1,y-11,3,10,bark);dot(x+n*14-1,y-2,brass)
   }
   box(x-18,y-13,36,9,shade);box(x-15,y-11,30,5,wine);box(x-14,y-9,28,2,bark);box(x-1,y-10,3,2,gold);
   box(x-19,y-15,38,5,shade);box(x-18,y-14,36,3,brass);box(x-18,y-12,36,2,wine);
   if(s.dusk.mirror25){oval(x-3,y-14,6,1,'#f8d5a868');box(x+3,y-14,7,1,'#f8d5a868')}
   if(!s.dusk.mirror25){
     halo(x-4,y-18,15,'#ffcd7144');g.save();g.translate(x-4,y-21);g.rotate(-.92);
     roundGlass(g,0,0,7);g.restore();
     const w=R(2+S(s.t*2)*2);star(x-8,y-26,w,'#fff2b4')
   }
 }

 // 姿見。床板の消失点を鏡の内側だけに置き、誰もいない奥行きが見えるようにする。
 const mx=173;
 function room(g){
   const {box,grad,halo,line,dot,rnd,frame}=brush(g);
   box(0,0,416,312,grad(0,18,0,312,'#090912','#28162a','#321c2c','#130d1e'));
   for(let x=0;x<416;x+=14){
     box(x,0,3,207,'#0d081239');line(x+1,0,x+1,200,'#b26f3a1a');
     for(let y=11;y<200;y+=18)dot(x+7,y,'#c07a4445')
   }
   for(let x=12;x<416;x+=56){
     box(x,139,53,69,'#291828');frame(x,139,53,69,shade,2);frame(x+3,143,47,60,'#89483450')
   }
   for(let y of [130,137,205,225]){box(0,y,416,4,shade);box(0,y,416,1,'#98513c74')}
   box(0,229,416,83,grad(0,229,0,309,'#201322','#442335','#130e20'));
   for(let [j,y] of [231,240,252,267,285,306].entries()){
     box(0,y,416,2,'#170f1d');box(0,y+2,416,1,'#ac6b5230');
     for(let k=0;k<5;k++){let x=k*122+(j%2)*59-14;box(x,y,2,9+j*2,'#1b1222');dot(x+3,y+5,'#612e34')}
   }
   for(let k=0;k<480;k++)box(rnd()*416,229+rnd()*80,1+rnd()*21,1,'#c9825c0d');
   halo(208,121,207,'#d47a4735');halo(182,189,140,'#1471cd47')
 }
 function clip(g){
   g.beginPath();g.moveTo(93,233);g.lineTo(93,117);g.arc(mx,117,80,PI,2*PI);g.lineTo(253,233);g.closePath();g.clip()
 }
 function reflected(g){
   const {box,grad,halo,frame,dot,line,rnd,chain}=brush(g);
   g.save();clip(g);
   box(80,20,192,242,grad(0,35,0,239,'#120f25','#38233c','#1a1a36','#345064'));
   for(let j=0;j<6;j++){
     const k=1/(j*.58+1),w=R(104*k),h=R(143*k),x=mx-w,y=132-R(86*k);
     frame(x,y,w*2,h+12,[shade,'#120e20','#1c142c','#221b36'][N(3,j)],4);
     frame(x+4,y+4,w*2-8,h+4,'#81625052');
     if(j<3)for(let side of [-1,1]){
       const cx=mx+side*(w-10),cy=126-R(13*k);
       box(cx-2,cy,5,14*k,shade);
       halo(cx,cy,12*k,'#f9977469');box(cx-1,cy-3,2,4,'#ffcb877a')
     }
   }
   box(mx-20,94,40,58,'#130f24');box(mx-8,113,16,35,'#805068');
   box(mx-6,115,12,30,grad(0,115,0,146,'#714159','#df755c','#602849'));
   box(mx-6,134,13,1,'#fdb166');halo(mx,133,39,'#ef6b533e');
   for(let j=0;j<92;j++){
     const w=R(11+j*1.24);box(mx-w,145+j,w*2,1,grad(0,144,0,232,'#251628','#50293b','#30254b'));
     if(rnd()>.17)box(mx-w*rnd()*.44,145+j,w*rnd()*.67,1,'#fb775039')
   }
   for(let j of [0,3,7,13,22,35,55,83]){const w=R(11+j*1.24);box(mx-w,145+j,w*2,1,'#180f2261')}
   for(let a=-3;a<=3;a++)line(mx+a*3,145,mx+a*35,235,'#130d236b');
   box(90,36,166,196,grad(87,0,253,0,'#110f2663','#669bcc26','#89accc15','#20183392'));
   g.restore()
 }
 function mirror(g){
   const {box,dot,grad,oval,line,chain,rhomb,stud,halo,rnd,frame}=brush(g);
   // 弧の下の色を濃く落とし、真鍮の線が照らされる面を限定。
   for(let i=0;i<=17;i++){
     const r=80+i,c=[shade,shade,brass,gold,wine,dusk,brass,wine,bark,bark,brass,gold,bark,wine,shade,brass,shade,shade][i];
     for(let x=-r;x<=r;x++){
       const a=F(Q(r*r-x*x)),b=F(Q(M(0,r*r-(A(x)+1)**2)));
       box(mx+x,117-a,1,a-b+1,c)
     }
     if(i<15)for(let q of [-1,1])box(mx+q*r,117,1,117,c)
   }
   for(let k=1;k<34;k++){
     const a=k*PI/34,x=mx+89*K(a),y=117-89*S(a);
     if(k%3===2)stud(x,y,4,'#6f2139');
     else{oval(x,y,2,2,wine);oval(x,y,1,1,brass);dot(x-1,y-1,shine)}
   }
   // 彫金の月桂樹と台座
   for(let j of [-1,1]){
     const p=q=>mx+q*j;
     for(let k=1;k<=3;k++){
       const r=R(k===1?50:k===2?40:28),a=p(r),y=R(117-Q(94*94-r*r));
       line(a,y,p(r-12),y-9,wine,4);line(a,y,p(r-12),y-9,gold);
       for(let l=0;l<4;l++){
         const e=p(r-l*3),h=y-l*2;
         line(e,h,e+5*j,h-8,shade,3);line(e,h,e+5*j,h-8,brass,2);line(e,h,e+2*j,h-5,gold);
         box(e+5*j,h-7,1,2,shine)
       }
     }
     const c=p(89);
     for(let n=0;n<3;n++)box(c-8+n,134+n,17-2*n,91-2*n,[shade,brass,wine][n]);
     for(let k=0;k<3;k++){box(c+k*4-5,142,2,72,shade);box(c+k*4-3,142,1,72,brass)}
     for(let k of [121,137,216,228]){
       box(c-12,k-3,25,7,shade);box(c-11,k-2,23,4,bark);box(c-10,k-1,21,1,gold)
     }
     stud(c,129,7);rhomb(c,175,8,18,shade);rhomb(c,175,7,15,brass);rhomb(c,175,5,12,wine);stud(c,175,6,'#804239');
     for(let k=0;k<5;k++){
       let x=p(87+k),y=233+k*4;box(x-15+k,y,30-2*k,7,shade);box(x-12+k,y,24-2*k,4,bark);box(x-9+k,y,16-2*k,1,brass)
     }
   }
   for(let k of [0,2,4,5]){
     rhomb(mx,23,21-k,22-k,[shade,brass,gold,wine][[0,2,4,5].indexOf(k)])
   }
   stud(mx,23,12,'#803047');oval(mx,23,5,6,'#4f1e3e');rhomb(mx,21,3,4,'#e25758');dot(mx-1,19,'#fffaec');
   box(mx-98,232,196,12,shade);box(mx-96,234,192,8,grad(0,233,0,243,brass,wine,bark,dusk));box(mx-96,235,192,1,gold);
   for(let k=0;k<44;k++)box(80+rnd()*170,237+rnd()*4,1+rnd()*6,1,'#ffc46f3b');
   for(let j=0;j<7;j++)rhomb(mx+(j-3)*16,239,5,2,j===3?shine:brass);
   frame(mx-80,232,160,13,dusk)
 }
 function glint(g){
   const {box,grad,dot,rnd}=brush(g);
   g.save();clip(g);
   box(80,30,194,206,grad(0,30,0,230,'#ffe1af00','#99d3f129','#4c5abb25'));
   for(let y=40;y<233;y++){
     const x=F(208-y*.56);
     for(const [dx,w,c] of [[-38,9,'#daf3ff08'],[-13,18,'#ffe7b916'],[12,2,'#def7ff39'],[103,11,'#d0eaff0f'],[131,1,'#ffc3bf27']])box(x+dx,y,w,1,c)
   }
   g.restore()
 }
 function stand(g,x,y){
   const {box,grad,oval,stud,rhomb,line}=brush(g);
   oval(x+1,y+4,31,5,'#09061982');
   box(x-11,y-47,22,43,shade);box(x-9,y-46,18,43,grad(x-9,0,x+9,0,wine,dusk,brass,bark,dusk));
   for(let k of [0,3,10,41,44]){
     box(x-16,y-47+k,32,6,shade);box(x-14,y-46+k,28,3,wine);box(x-14,y-46+k,28,1,brass)
   }
   for(let k of [-1,1]){box(x+10*k,y-61,2,14,brass);box(x+10*k-1,y-62,4,4,gold)}
   box(x-20,y-50,40,5,shade);box(x-19,y-49,38,3,bark);box(x-18,y-50,36,2,brass);stud(x,y-24,6)
 }
 function crack(g,amount){
   const {rnd,line,halo}=brush(g);
   g.save();clip(g);
   for(let n=0;n<14;n++){
     let x=176,y=121,b=n*PI/7;
     for(let i=0;i<11;i++){
       const ratio=amount*11-i,theta=b+rnd()-.5,l=8+rnd()*10,u=x+K(theta)*l,v=y+S(theta)*l;
       if(ratio>0){
         const X=x+(u-x)*N(1,ratio),Y=y+(v-y)*N(1,ratio);
         line(x-1,y+1,X-1,Y+1,'#10101d');line(x,y,X,Y,'#d5e7ebbf');
         if((i+n)%3===0)line(X,Y,X+K(theta+.6)*14,Y+S(theta+.6)*14,'#bed5eb7a')
       }
       x=u;y=v
     }
   }
   g.restore()
 }
 function wall(g){
   g.drawImage(tile(g,'mirrorRoom',416,312,room),0,0);
   const {oval}=brush(g);oval(mx,251,123,13,'#07031082');
   g.drawImage(tile(g,'reflected',416,312,reflected),0,0)
 }
 function endFrame(g){
   g.drawImage(tile(g,'patina',416,312,glint),0,0);
   g.drawImage(tile(g,'mirror',416,312,mirror),0,0)
 }

 function ghost(g,img,x,y,h,k=1){
   const {box,halo,line,oval}=brush(g),r=h/32;
   g.save();g.globalAlpha*=sat(k);
   halo(x,y-h*.55,h*.56,'#a8defc55');person(g,img,'sana',x,y,h);
   box(x-4.8*r,y-20*r,9.6*r,2*r,'#2d1333a6');
   for(let j of [-1,1]){
     const a=x+j*2.68*r;
     oval(a,y-18.5*r,r,r*1.42,'#230f23');
     line(a,y-17*r,a-.43*r,y-15*r,'#881e34',M(1,F(r*.51)));
     box(a-.38*r,y-19*r,.76*r,.76*r,'#fff3ce')
   }
   g.restore()
 }
 function hall(g,img,s,t,o){
   const {oval,halo,box,star}=brush(g),d=s.dusk;
   const kids=s.kids||[];
   const off=a=>55*Math.tanh((a.x-o.x)/68);
   g.save();g.translate(o.x-58,o.y-89);g.scale(.34,.34);
   oval(210,251,151,7,'#080514b0');halo(mx,114,152,'#a3c0ff2a');
   g.drawImage(tile(g,'reflected',416,312,reflected),0,0);
   g.save();clip(g);
   if(!d.sealed)ghost(g,img,mx-36,154,100,.47+.13*S(t*1.45));
   for(let a of kids){
     const y=M(151,N(227,231-(a.y-o.y)*.74)),h=M(59,N(89,93-(a.y-o.y)*.25));
     const dir={up:0,down:3,left:1,right:2}[a.dir]||0;
     const col=a.go?[0,1,2,1][F(a.distance/7)%4]:1;
     const x=mx+off(a)+(a.id===1?-8:7);
     oval(x,y,24,4,'#120c1f62');
     person(g,d.returned&&a.id===1?{...img,bareTeru:img.teru}:img,a.id===1?'teru':'akari',x,y,h,dir,col)
   }
   if(d.sealed)crack(g,1);
   g.restore();endFrame(g);stand(g,312,230);
   if(d.sealed)roundGlass(g,312,122,24,true);
   else{
     g.globalAlpha=.38+.25*S(2*t);oval(312,127,21,21,'#f4cc77');oval(312,127,18,18,dusk);
     box(310,148,5,29,'#f8cb78');g.globalAlpha=.8;star(299,110,4,shine)
   }
   g.restore()
 }
 function seal(g,img,s,t,u){
   const {halo,oval,box,grad,line,star,rnd}=brush(g);
   const q=ease(u,.028,.20),depth=ease(u,.22,.60),pull=ease(u,.58,.786),hit=pulse(u,.775,.79,.903),shatter=ease(u,.78,.89);
   const j=R(S(u*978)*hit*4);
   g.save();g.translate(j,-j);wall(g);
   g.save();clip(g);
   const tunnel=tile(g,'recurse',416,312,b=>{
     b.drawImage(tile(b,'reflected',416,312,reflected),0,0);
     b.drawImage(tile(b,'mirror',416,312,mirror),0,0)
   });
   for(let i=0;i<N(8,C(depth*8));i++){
     const v=depth*8-i;let k=.71**(i+1)*(1+.19*S(v*PI));
     g.save();g.globalAlpha=sat(v)*(1-shatter)*.88;
     g.translate(mx,126);g.scale(k,k);g.translate(-mx,-126);g.drawImage(tunnel,0,0);g.restore()
   }
   const h=104+48*depth-151*pull;
   if(h>5)ghost(g,img,mx+2*S(72*u)-8*pull,128+h*.5,h,.72+.28*depth);
   if(pull>0){
     halo(mx,122,64,'#ceebff55');
     for(let i=0;i<99;i++){
       const z=rnd()*PI*2,D=(rnd()*119+1)*(1-pull);
       if(pull<1)line(mx+K(z)*D,122+S(z)*D,mx+K(z)*D*.81,122+S(z)*D*.81,'#f7f7ff76')
     }
   }
   if(shatter>0)crack(g,shatter);
   g.restore();endFrame(g);stand(g,312,230);
   const x=312+68*(1-q),y=122+230*(1-q);
   const flare=pulse(u,.154,.204,.31);
   halo(x,y,32+42*flare,'#f6bb674a');
   g.save();g.translate(x,y);g.rotate((1-q)*.36);
   roundGlass(g,0,0,24,true);g.restore();
   if(q===1&&depth<1){star(x-14,y-17,R(flare*6),shine)}
   if(depth>0&&u<.79){
     g.save();g.globalAlpha=sat(depth*4)*.46;
     for(let i=0;i<45;i++){
       const k=(i*.231+u*2)%1;
       box(x-28-(x-28-mx)*k,y+(rnd()-.5)*(24-17*k),1+rnd()*4,1,ice)
     }
     g.restore()
   }
   if(shatter>0){
     for(let i=0;i<85;i++){
       let b=rnd()*2*PI,d=(u-.78)*5*(11+131*rnd()),x=mx+K(b)*d,y=125+S(b)*d+(u-.78)**2*2412;
       box(x,y,1+rnd()*3,1+rnd()*5,i%2?'#b5d6e9ad':'#4d5775b0')
     }
   }
   if(hit>0){g.globalAlpha=hit*.68;box(0,0,416,312,'#c8e9ff')}
   g.restore()
 }
 function swap(g,img,s,t,u){
   const {halo,oval,box,line,star,grad,rnd}=brush(g);
   const first=ease(u,0,.355),take=ease(u,.432,.61),bounce=pulse(u,.471,.543,.64),away=ease(u,.62,1);
   const pos=53+103*first,v=193.5+14*first;
   const cycle=k=>[1,0,1,2][F(k)%4];
   g.save();g.translate(R(S(577*u)*4*bounce),R(K(322*u)*bounce*3));
   wall(g);g.save();clip(g);
   const waiting=ease(u,.26,.38),wrong=ease(u,.334,.425);
   if(u<.54){
     const x=pos+22*waiting-7*R(bounce);
     person(g,img,'akari',x,v-7*wrong+21*bounce,90+33*bounce,wrong>0?0:2,first===1?1:cycle(first*8),true);
     if(wrong>.39){
       for(let k of [-1,1]){box(x+k*8-2,v-7*wrong-56,6,7,'#37172c');box(x+k*8,v-7*wrong-52,2,2,'#ffdfb5')}
     }
   }else knock(g,img,'akari',mx-11,202,108,u,[.732,.838,.943]);
   g.restore();endFrame(g);stand(g,312,230);
   if(u<.49){
     const x=270+185*ease(u,0,.51);
     oval(x,271,22,5,'#180e1888');person(g,s.dusk.returned?{...img,bareTeru:img.teru}:img,'teru',x,271,88,2,cycle(u*35))
   }
   const x=pos-take*9,y=264-61*take,h=100-5*take;
   if(u<.568){
     oval(x,266,32,7,'#120a188d');
     person(g,img,'akari',x,y,h,u>.38?3:2,first===1?1:cycle(first*8));
     if(u>.392){
       // 鏡の手前にだけ残る左右の指。対になる髪留めはこの瞬間に消える。
       const reach=ease(u,.392,.452);
       for(const j of [-1,1]){
         const px=x+j*(31-14*reach),py=y-50+reach*13;
         const bh=R(4*reach);
         if(bh<1)continue;
         oval(px+j*4,py-5,bh+2,bh+4,'#231732');
         oval(px+j*4,py-5,bh,bh+2,'#cabbc7');
         for(let i=0;i<4;i++){
           const dx=px+7*j+i*.48,dy=py-10+i*3,ex=dx-j*(13-A(i-1)*2)*reach;
           line(dx,dy,ex,dy+1,'#23172c',4);
           line(dx+1,dy+1,ex+1,dy+2,i===3?'#bd9baf':'#e8ced0',2)
         }
       }
     }
   }
   if(u>.538){
     const out=ease(u,.54,.685),xx=203+166*away,yy=206+62*out;
     oval(xx,yy,28,5,'#0e071884');person(g,img,'akari',xx,yy,93+7*out,away>.06?2:0,cycle((away+out)*9),true)
   }
   if(bounce>0){
     g.save();g.globalAlpha=bounce;
     halo(mx,159,144,'#e1ebffdc');
     for(let i=0;i<77;i++){
       const x=91+rnd()*165,y=93+rnd()*138;
       box(x,y,rnd()*27+2,rnd()*3,['#fff5db98','#28172ccd','#b65a62be'][i%3])
     }
     g.restore()
   }
   g.restore()
 }
 // 鏡台の上に飾られた銅版画。手鏡を手に入れる前にも仕掛けの形を見比べられる。
 function etching(g,img){
   return tile(g,'etching25',240,220,b=>{
     const {box,oval,frame,grad,line,chain,star,halo,dot,rnd,stud,rhomb}=brush(b,881);
     box(0,0,240,220,shade);
     for(let i=1;i<=14;i++)frame(i,i,240-2*i,220-2*i,
        [shade,wine,brass,gold,brass,dusk,wine,bark,brass,wine,dusk,brass,shine,brass,shade][i]);
     for(let x of [8,231])for(let y of [8,211])stud(x,y,6);
     for(let j=0;j<18;j++){
       for(let y of [8,211])rhomb(18+12*j,y,4,2,j%2?brass:bark);
       for(let x of [8,231])rhomb(x,24+10*j,2,3,j%2?brass:bark)
     }
     b.save();b.beginPath();b.rect(15,15,210,190);b.clip();
     box(15,15,210,190,grad(15,15,205,173,'#76573e','#dbb17a','#f2dda5','#835e40'));
     for(let x=15;x<225;x+=4)line(x,15,x-66,187,'#49111d2f');
     for(let i=0;i<500;i++)box(15+rnd()*205,15+rnd()*188,1+rnd()*4,1,'#46242e28');
     box(15,167,210,38,grad(0,167,0,205,'#ac6b41','#572e2e'));
     for(let j=0;j<110;j++)box(15+rnd()*200,167+rnd()*36,rnd()*25,1,'#d1966258');
     oval(145,183,70,8,'#271325a6');
     // 絵と実際の姿見の彫りを共通にする。
     const polish=tile(b,'mirror',416,312,mirror);
     const depths=tile(b,'reflected',416,312,reflected);
     for(let i=0;i<4;i++){
       const k=.65*.715**i,x=149+i*8,y=99-11*i;
       b.save();b.translate(x,y);b.scale(k,k);b.translate(-mx,-127);
       b.drawImage(depths,0,0);b.drawImage(polish,0,0);b.restore()
     }
     for(let i=3;i>=0;i--){
       const x=123+21*i,h=78*.67**i,y=170-i*26;
       person(b,img,'sana',x,y,h,0,1)
     }
     for(let y=0;y<88;y++){box(152-y*.39,78+y,6,1,'#edf4ff25');box(156-y*.39,78+y,1,1,'#edf4ff4c')}
     stand(b,57,189);
     roundGlass(b,57,81,24,true);
     star(38,66,5,shine);halo(39,67,13,'#fce69591');
     // 褪せた色、銅版の斜線
     box(15,15,210,190,'#ae67251d');
     for(let n=0;n<270;n++){
       const x=15+rnd()*206,y=15+rnd()*187;line(x,y,x-3,y+5,'#260d1816')
     }
     b.restore()
   })
 }
 function board(g,img,s,t){
   const kind=s.fx?.kind,u=s.fx?.u||0;if(!['seal25','open25','swap25','etching25'].includes(kind))return false;
   const {box,grad,halo,dot,rnd}=brush(g);
   const k=g.canvas.width/416;
   g.save();g.imageSmoothingEnabled=false;g.scale(k,k);box(0,0,416,312,'#070611');
   if(kind==='etching25'){
     halo(208,119,146,'#80513461');
     g.drawImage(etching(g,img),88,6)
   }else if(kind==='open25'){
     g.drawImage(tile(g,'mirrorRoom',416,312,room),0,0);
     halo(172,143,183,'#ff7b4552');
     g.save();g.translate(48,29);windowScene(g,img,u,t,false,false);g.restore();
     for(let i=0;i<50;i++)dot(50+rnd()*320,41+(rnd()*210+u*44)%223,'#fff8a960')
   }else if(kind==='seal25')seal(g,img,s,t,u);
   else swap(g,img,s,t,u);
   const v=g.createRadialGradient(207,149,98,207,145,248);v.addColorStop(0,'#05070e00');v.addColorStop(1,'#05040ac9');box(0,0,416,312,v);
   g.restore();return true
 }
 function prop(g,img,s,t,o){
   const {halo,star}=brush(g);
   const x=R(o.x),y=R(o.y);
   if(o.id==='lockWindow'){
     g.save();g.imageSmoothingEnabled=false;
     halo(x,y-22,93,'#ef824647');
     g.translate(x-62,y-90);g.scale(124/320,90/236);windowScene(g,img,-1,t,true,s.dusk.rescued);
     g.restore();if(!s.dusk.rescued)star(x,y-38,R(2+2*S(t*3)),shine);
   }else if(o.id==='lastGlass')hall(g,img,s,t,o);
   else if(o.id==='handGlass')table(g,x,y,s);
   else if(o.id==='etching25'){
     g.save();g.imageSmoothingEnabled=false;
     g.drawImage(etching(g,img),x-30,y-55,60,55);g.restore()
   }
   else return false;
   return true
 }
 return {prop,board}
})();
