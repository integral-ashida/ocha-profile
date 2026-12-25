'use strict';
// 西窓と姿見。窓枠、奥の小部屋、映り込む部屋は一度だけ描く。人影と窓ガラスは別々に動く。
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
 // 両開きの室内窓の奥。入ってきた戸の枠と蝶番だけ残り、戸の幅だけ煉瓦が詰まっている。
 // 廊下・近景・救出後ともに同じ小部屋。照が出ると彼の立っていた床も見える。
 function blockedDoor40(g){
   const {box,grad,halo,rnd,line,oval,dot,frame,chain}=brush(g,141);
   const {fill}=WindowArt.pen(g);
   box(0,0,320,236,grad(0,23,0,232,'#0a0a19','#272139','#393048','#161426'));
   for(let x=0;x<320;x+=11){
      box(x,0,1,174,'#a7766835');box(x+1,0,1,174,'#110f1877');
      for(let y=0;y<116;y+=15){
        dot(x+6,y,'#96758350');line(x+5,y+2,x+6,y+3,'#21182d86')
      }
   }
   for(let x=0;x<320;x+=27){
     box(x,119,27,54,'#231924');frame(x+3,122,21,45,'#513037');frame(x+4,123,19,43,'#130e1b',2);
     box(x,117,27,4,'#0c0b14');box(x,117,27,1,'#895947')
   }
   box(0,168,320,8,'#1b101d');box(0,169,320,1,'#714039');
   // 狭い床と斜めに入る窓の光。
   for(let j=0;j<6;j++){
     const y=[176,181,188,196,205,216,231];
     box(0,y[j],320,y[j+1]-y[j]-1,j%2?'#422833':'#4e3037');
     box(0,y[j],320,1,'#815040');
     for(let i=0;i<49;i++)box(rnd()*289,y[j]+1+rnd()*(y[j+1]-y[j]-2),rnd()*21,1,i%2?'#bd825328':'#120e1d6b');
     for(let x=44+37*(j%2);x<320;x+=79)box(x,y[j],1,y[j+1]-y[j],'#241421')
   }
   for(let r=0;r<2;r++){
     g.save();if(r){g.translate(320,0);g.scale(-1,1)}
     fill([0,0,53,0,53,176,0,229],'#140f20');
     fill([0,109,53,119,53,173,0,218],'#211724');
     for(let i=3;i<54;i+=10)line(i,0,i,223-i,'#8d535425');
     line(0,115,53,121,'#633439',2);line(0,222,53,173,'#4a3038',2);
     line(53,20,53,174,'#0a0914',4);
     g.restore()
   }
   for(let x of [64,148]){
      box(x,55,13,124,'#120d17');box(x+2,56,9,119,'#643832');box(x+3,55,2,118,'#9a5c45');
      box(x+6,61,1,110,'#23141d');box(x+8,61,1,113,'#ac734e');
      box(x-1,169,14,10,'#2a1521');box(x,169,12,2,'#9b5940')
   }
   box(60,45,105,14,'#1b0f20');box(61,47,103,9,'#674037');box(61,46,103,2,'#925649');
   box(64,52,96,2,'#3d222a');box(64,55,96,1,'#ae654a');
   box(76,59,72,117,'#16111b');
   for(let row=0;row<10;row++){
     const y=63+row*11;
     for(let k=-1;k<=3;k++){
        const a=76+k*24+row%2*12,x=M(77,a),w=N(147,a+22)-x+1;
        if(w<2)continue;
        const mat=['#965141','#7a4140','#804342','#86463e'][F(rnd()*4)];
        box(x,y,w,10,mat);box(x+1,y,w-1,1,'#b46952');box(x,y+9,w,1,'#442132');
        box(x,y+1,1,7,'#a75b48');
        for(let b=0;b<8;b++)dot(x+rnd()*(w-1),y+1+rnd()*6,b%2?'#ecaa7933':'#42193172')
     }
   }
   box(77,59,71,117,grad(77,62,147,62,'#140c1b9b','#200f1b23','#1e12222d','#0b0914bc'));
   for(let y of [85,151]){
      box(71,y,12,4,'#1d1721');box(73,y,7,1,'#c08152');box(74,y-1,2,6,'#956241')
   }
   box(77,174,71,3,'#291521');box(77,175,71,1,'#ad694c');
   for(let i=0;i<15;i++){
     const x=75+75*rnd(),y=178+rnd()*6,w=1+3*rnd();
     oval(x,y,w,1,'#23151f');box(x-w,y-2,w*1.6,2,'#834034');box(x-w,y-2,w,1,'#b3734e')
   }
   chain([132,64,128,75,120,78,121,84],'#351923');
   box(0,0,320,224,grad(0,37,0,193,'#08081bce','#0f11252a','#14112228','#0e0b1c30'));
   halo(198,144,91,'#ec894849');
   fill([92,177,149,177,131,224,47,224],'#fdac6d1b');fill([156,177,218,177,230,224,143,224],'#fdac6d28')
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
   box(x-.7*a,mouth,1.4*a,a*(.52+.92*m),'#8a3c36');
   for(let j of [-1,1]){
     if(j===1){box(x+3.5*a,y-11*a,2*a,3*a,'#54212a');box(x+3.58*a,y-11*a,1.55*a,2.67*a,'#ffbc84');continue}
     const X=x+j*a*(5.6+.65*m),Y=mouth+(2.1-2.4*m+4.7*lower)*a;
     const bx=x+j*a*4.8,by=y-11*a;
     line(bx-a,by-a,X-a,Y-a,'#502032',R(a*2.3));
     line(bx-.65*a,by-.55*a,X-.65*a,Y-.55*a,'#db925b',R(a*1.55));
     box(x+j*4.9*a-a,y-a*13,2.2*a,2.3*a,id==='teru'?'#e5972e':'#ecd5b9');
     oval(X,Y,(1.48+.21*m)*a,(1.78+.24*m)*a,'#582936');
     oval(X,Y,(1.15+.21*m)*a,(1.48+.24*m)*a,'#ee9a60');
     oval(X,Y-.54*a,(1.08+.21*m)*a,(.90+.27*m)*a,'#ffd18f');
     for(let d of [-1,1])line(X+d*.61*a,Y-1.43*a,X+d*.61*a,Y-.3*a,'#ba684a',M(1,F(.48*a)));
     if(m>0){
       halo(X,Y,5*a,'#ffe29d69');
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
 function windowScene(g,img,u,t,small,open){
   const {box,halo,oval,grad}=brush(g);
   const spread=open?1:ease(u,.594,.889);
   const knocks=[.09,.17,.25],tap=u<0?[.11,.185,.26]:knocks;
   const v=u<0?(t*.22)%1:u;
   const bump=small?0:tap.reduce((m,b)=>M(m,pulse(v,b-.018,b,b+.021)),0);
   const rise=ease(u,.60,.96),x=214-45*rise,y=195+17*rise;
   g.save();g.beginPath();g.rect(22,18,276,201);g.clip();
   g.drawImage(tile(g,'sealedRoom40',320,236,blockedDoor40),0,0);
   if(!open){
     oval(x,y-6,23+5*rise,4,'#09051b9c');halo(x,y-55,62,'#ffad487a');
     const size=small?93:108+14*rise;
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
   if(!d.dawn27){
      const b=kids.find(a=>a.id===1);
      if(d.count43&&b){
         const xx=mx+off(b)-8,yy=M(151,N(227,231-(b.y-o.y)*.74));
         const x=mx+Math.tanh((xx-mx)*.026)*39;
         ghost(g,img,x,M(149,yy-34),110,.76+.06*S(t*1.45))
      }else ghost(g,img,mx-36,154,100,.42+.11*S(t*1.45))
   }
   for(let a of d.dawn27?[]:kids){
     const y=M(151,N(227,231-(a.y-o.y)*.74)),h=M(59,N(89,93-(a.y-o.y)*.25));
     const dir={up:0,down:3,left:1,right:2}[a.dir]||0;
     const col=a.go?[0,1,2,1][F(a.distance/7)%4]:1;
     const x=mx+off(a)+(a.id===1?-8:7);
     oval(x,y,24,4,'#120c1f62');
     person(g,d.returned&&a.id===1?{...img,bareTeru:img.teru}:img,a.id===1?'teru':'akari',x,y,h,dir,col)
   }
   g.restore();endFrame(g);g.restore()
 }
 function board(g,img,s,t){
   const kind=s.fx?.kind,u=s.fx?.u||0;if(kind!=='open25'&&kind!=='pane40')return false;
   const {box,grad,halo,dot,rnd}=brush(g);
   const k=g.canvas.width/416;
   g.save();g.imageSmoothingEnabled=false;g.scale(k,k);box(0,0,416,312,'#070611');
   {
     g.drawImage(tile(g,'mirrorRoom',416,312,room),0,0);
     halo(172,143,183,'#ff7b4552');
     g.save();g.translate(48,kind==='pane40'?0:29);windowScene(g,img,kind==='pane40'?-1:u,t,false,false);g.restore();
     for(let i=0;i<50;i++)dot(50+rnd()*320,41+(rnd()*210+u*44)%223,'#fff8a960')
   }
   const v=g.createRadialGradient(207,149,98,207,145,248);v.addColorStop(0,'#05070e00');v.addColorStop(1,'#05040ac9');box(0,0,416,312,v);
   g.restore();return true
 }
 function prop(g,img,s,t,o){
   const {halo}=brush(g);
   const x=R(o.x),y=R(o.y);
   if(o.id==='lockWindow'){
     g.save();g.imageSmoothingEnabled=false;
     halo(x,y-22,93,'#ef824647');
     g.translate(x-62,y-90);g.scale(124/320,90/236);windowScene(g,img,-1,t,true,s.dusk.rescued);
     g.restore();
   }else if(o.id==='lastGlass')hall(g,img,s,t,o);
   else return false;
   return true
 }
 return {prop,board}
})();
