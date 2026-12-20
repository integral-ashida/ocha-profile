'use strict';
// 夕陽をはめこむ窓。欄間も庭の景色も同じ下絵から、遠景と手元の二つの解像度で描く。
const WindowArt=(()=>{
 const cache=new Map();
 const {abs,sin,cos,round:R,PI,floor,sqrt}=Math;
 const clamp=(u,a,b)=>Math.min(b,Math.max(a,u));
 const soft=(u,a,b)=>{const t=clamp((u-a)/(b-a),0,1);return t*t*(3-2*t)};
 function tile(g,id,w,h,draw){
   if(!cache.has(id)){
     const c=g.canvas.ownerDocument?g.canvas.ownerDocument.createElement('canvas'):new g.canvas.constructor(w,h);
     c.width=w;c.height=h;
     const b=c.getContext('2d');b.imageSmoothingEnabled=false;draw(b);cache.set(id,c)
   }
   return cache.get(id)
 }
 const pitch='#130f1c',bronze='#754330',gold='#d19454',glint='#ffe6a0';
 function pen(g){
   let seed=362000;
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216;
   function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
   function dot(x,y,c){box(x,y,1,1,c)}
   function line(x,y,X,Y,c){
     const n=Math.max(1,abs(R(x)-R(X)),abs(R(y)-R(Y)));
     g.fillStyle=c;
     for(let i=0;i<=n;i++)g.fillRect(R(x+(X-x)*i/n),R(y+(Y-y)*i/n),1,1)
   }
   function edge(a,c){for(let i=2;i<a.length;i+=2)line(a[i-2],a[i-1],a[i],a[i+1],c)}
   function fill(a,c,stroke){
     const y=a.filter((_,i)=>i%2),last=floor(Math.max(...y));
     for(let j=Math.ceil(Math.min(...y));j<=last;j++){
       const cross=[];
       for(let i=0;i<a.length;i+=2){
         const n=(i+2)%a.length,v=a[i+1],w=a[n+1];
         if((j>=v&&j<w)||(j>=w&&j<v))cross.push(a[i]+(j-v)/(w-v)*(a[n]-a[i]))
       }
       cross.sort((a,b)=>a-b);
       for(let i=0;i+1<cross.length;i+=2)box(R(cross[i]),j,Math.max(1,R(cross[i+1])-R(cross[i])+1),1,c)
     }
     if(stroke)edge([...a,a[0],a[1]],stroke)
   }
   function oval(x,y,a,b,c){
     for(let j=-floor(b);j<=b;j++){const m=floor((a+.29)*sqrt(1-j*j/((b+.17)**2)));box(x-m,y+j,2*m+1,1,c)}
   }
   function disc(x,y,r,c){oval(x,y,r,r,c)}
   function gradient(x,y,X,Y,a){
     const f=g.createLinearGradient(x,y,X,Y);a.forEach((c,i)=>f.addColorStop(i/(a.length-1),c));return f
   }
   function halo(x,y,r,c){
     const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.startsWith('#')?c.slice(0,7)+'00':'rgba(0,0,0,0)');
     box(x-r,y-r,2*r,2*r,a)
   }
   function jewel(x,y,r,c){
     fill([x,y-r,x+r,y,x,y+r,x-r,y],c,pitch);dot(x,y-1,glint)
   }
   return {rand,box,dot,line,edge,fill,oval,disc,gradient,halo,jewel}
 }
 function starPoints(x,y,r,h=.45,n=5){
   const z=[];
   for(let i=0;i<2*n;i++){const a=PI*i/n,m=i%2?r*h:r;z.push(x+sin(a)*m,y-cos(a)*m)}
   return z
 }
 // 下段のガラスいっぱいに続く庭。暗い並木に挟まれた門から、道が正面にのびる。
 function garden(g,k){
   const {box,dot,line,fill,oval,disc,gradient,halo,rand}=pen(g),w=128*k,h=90*k;
   box(0,0,w,h,gradient(0,6*k,0,58*k,['#1c163e','#5f4175','#b35d74','#f38260','#ffdb82']));
   halo(64*k,56*k,41*k,'#ffbf514d');
   box(0,0,w,h,gradient(0,0,w,0,['#12235eb3','#23215323','#45365700','#a1302e30','#53173785']));
   for(let i=0;i<48*k;i++){
     const x=rand()*w,y=(25+rand()*29)*k,l=rand()*12*k+.5;
     box(x,y,l,1+rand()*(k-1),['#e39a9357','#ffcf956c','#6b425c59','#fff6c443'][i%4])
   }
   for(let j=0;j<2;j++){
     for(let x=0;x<w;x++){
       const dx=x/k,a=abs(dx-64);
       const y=R((56-a*.17+2*cos(dx*.21+4*j)+1.45*sin(dx*.38+j)+2*sin(j+dx*.107)+rand()+j*4)*k);
       box(x,y,1,h-y,j?'#643650':'#a04950');dot(x,y,j?'#a7554f':'#e9714d')
     }
   }
   disc(64*k,55*k,4.5*k,'#ffef9b');halo(64*k,53*k,12*k,'#ffcb57ad');
   for(let x=0;x<w;x++){
     const u=x/k-64,v=R(k*(61-abs(u)*.1-rand()*2.2+sin(u*.7)+.7*cos(u*.5)));
     box(x,v,1,h-v,'#322038');
   }
   box(0,63*k,w,27*k,gradient(0,63*k,0,h,['#653643','#462439','#231832']));
   fill([63*k,62*k,66*k,62*k,72*k,69*k,68*k,72*k,69*k,76*k,84*k,h,41*k,h,61*k,75*k,65*k,72*k,68*k,69*k],gradient(0,62*k,0,h,['#f99259','#c06653','#622f47']));
   for(let i=0;i<70*k;i++)box(k*(64+(rand()-.5)*10),k*(63+rand()*23),rand()*4*k,1,'#eaa26648');
   // 鉄柵
   for(let j of [-1,1]){
     const start=(j<0?0:69)*k;
     for(let y of [60,62,65])box(start,y*k,59*k,1,'#301731');
     for(let i=0;i<20;i++){
       const x=(64+j*(6+2.6*i))*k;
       box(x,59*k,1,8*k,'#25182d');dot(x,59*k-1,'#fa995c')
     }
     for(let i of [5,24,40]){
       const x=(64+j*i)*k;
       box(x-k,59*k,2*k,8*k,'#25182d');box(x-k-1,59*k,2*k+2,1,'#b25948');disc(x,58*k,.75*k,'#472342');dot(x,57*k,'#ffce79')
     }
     // 両側から垂れる木立
     for(let i=0;i<8;i++){
       const x=(64+j*(23+5*i))*k,y=(61+rand()*6)*k,high=(5+rand()*(13+i*2))*k;
       const c=i<3?'#4a213b':'#291936';
       for(let py=0;py<high;py++){
         let l1=R((2+rand())*py/high*1.5*k),l2=R((2+rand())*py/high*1.5*k);
         box(x-l1,y-high+py,l1+l2+1,1,c);if(rand()<.23)dot(x-j*(j<0?l2:l1),y-high+py,'#d35f4e')
       }
     }
     for(let i=0;i<46*k;i++){
       const x=(64+j*(7+rand()*54))*k,y=(72+rand()*10)*k,a=(1+rand()*3)*k;
       oval(x,y,a,a*.8,'#241729');oval(x,y-a*.52,a*.85,a*.4,'#603047');
       for(let l=0;l<6;l++)box(x+(rand()-.5)*a*2,y-rand()*a,rand()*k+.5,1,rand()>.46?'#38233c':'#ba5650')
     }
   }
   for(let j=0;j<120*k;j++){
     const x=rand()*w,y=rand()*h;
     if(y>44*k)continue;dot(x,y,'#ffdba37f')
   }
 }
 function crest(g,x,y,k,i,on){
   const {disc,box,dot,line,fill,halo,gradient}=pen(g),r=R(10.5*k);
   const bright=['#e7f5ff','#fff9a3','#ff715d'][i],mid=['#729fd2','#e79a27','#c82943'][i],dark=['#253776','#853022','#742043'][i];
   // 色を失ったガラスにも溝のかたちは残る。
   disc(x,y,r+1,pitch);disc(x,y,r,bronze);disc(x,y,r-1,gold);disc(x,y,r-2,'#211526');
   for(let n=0;n<16;n++){
     const a=PI*n/8,dx=sin(a),dy=cos(a);
     const pt=q=>[x+dx*q,y+dy*q];
     if(k>1){
       line(...pt(7*k),...pt(r-2),dark);
       disc(...pt(r-2),1,bronze);
       dot(...pt(r-3),n%2?gold:glint)
     }else dot(...pt(r-1),glint)
   }
   const edge=on?bright:mid,gem=on?gradient(0,y-6*k,0,y+7*k,[bright,mid,dark]):'#0c0917';
   if(on)halo(x,y,11*k,mid+'ab');
   if(i===0){
     const moon=(q,c)=>{
       const a=R(7*k),b=R(6.3*k);
       for(let j=-a-q;j<=a+q;j++)for(let l=-a-q;l<=a+q;l++){
         if((j+.4*k)**2+l*l<=(a+q)**2&&(j-3*k)**2+(l+1.9*k)**2>=(b-q)**2)dot(x+j,y+l,c)
       }
     };
     moon(1,edge);moon(0,gem);
     if(k>1||on)fill(starPoints(x+3.55*k,y-1.8*k,2.4*k,.27,4),on?glint:'#947699')
   }else if(i===1){
     const a=starPoints(x,y,8.2*k,.67,8);
     fill(a,gem,edge);disc(x,y,4.65*k,edge);disc(x,y,4.65*k-1.15,on?'#ffe166':pitch);
     if(on){disc(x-.35*k,y-.52*k,3.7*k,'#fff1a4');halo(x,y,12*k,'#ffba4960')}
   }else{
     const a=starPoints(x,y,8.35*k);
     fill(a,gem,edge);
     if(on)for(let j=0;j<20;j+=4)fill([x,y,a[j],a[j+1],a[j+2],a[j+3]],j<9?'#ffac81ad':'#ff827190');
     if(on)dot(x,y,glint)
   }
   if(on)halo(x,y,15*k,mid+'42')
 }
 const arches=[[25,16,16.5,40],[64,2,19.5,28],[103,16,16.5,40]];
 // 二本の円弧から尖頭アーチの輪郭を作る。
 function tracery(g,k,mask){
   const w=R(128*k),h=R(90*k);
   const {box,dot,line,edge,fill,disc,gradient,halo,jewel,rand}=pen(g);
   const Lead='#271729',ink='#1b1223',brown='#5c3335';
   const rose=['#4b577b','#c05e37','#953348'];
   const curve=(n,d)=>1-sqrt(Math.max(0,1-((1+n)*.5)**2))/.866025;
   function arch(cx,y,W,b){
     for(let x=Math.ceil(cx-W);x<=cx+W;x++){
       let t=R(y+curve(abs(x-cx)/W)*W*1.68);
       box(x,t,1,84*k-t,b)
     }
   }
   // 庭は一本の道。格子の向こうで空の色だけが三色に変わる。
   const back=tile(g,'sunset'+k,w,h,c=>garden(c,k));
   for(const [i,[a,b,c,d]] of arches.entries()){
     const x=a*k,y=b*k,r=c*k,cy=d*k,high=!!(mask&(1<<i));
     arch(x,y-1,r+4*k,ink);
     arch(x,y+k,r+3.45*k,brown);
     arch(x,y+2*k,r+2.5*k,bronze);
     arch(x,y+2*k+1,r+2.45*k,gradient(0,y,0,68*k,['#e3a65e','#9e583f','#6c3336','#351f2d']));
     arch(x,y+3*k,r+1.5*k,pitch);
     arch(x,y+4*k,r+.7*k,gradient(0,y,0,64*k,['#66424a','#c38d62','#833f33']));
     arch(x,y+5*k,r,pitch);
     g.save();g.beginPath();
     for(let j=Math.ceil(x-r+k);j<=x+r-k;j++){
       let t=R(y+6*k+curve(abs(j-x)/(r-k))*(r-k)*1.68);
       g.rect(j,t,1,R(82*k)-t)
     }
     g.clip();g.drawImage(back,0,0);
     box(x-r,y,r*2,h,gradient(0,y+4*k,0,58*k,[rose[i]+'9a',rose[i]+'61',rose[i]+'00']));
     if(!high)box(x-r,y,r*2,h,'#0e0d255c');
     for(let j=0;j<100*k;j++){
       const u=x+(rand()-.5)*r*2,v=y+rand()*h;
       box(u,v,k*rand(),1,rand()<.5?'#33152530':'#fffdeb23')
     }
     // 鉛線・縦の飾り
     for(let side of [-1,1]){
       const at=v=>x+v*side*k,X=at(c-3);
       for(let j=0;j<=6;j++){
         const x1=x+(j-3)*4*k;
         if(i===1&&j>1&&j<5)continue;
         line(x,cy,x1,84*k,'#3a193788')
       }
       const lead=(xa,ya,xb,yb)=>{
         line(xa,ya,xb,yb,'#271729cd');
         if(k>1)line(xa+side,ya,xb+side,yb,'#cd814569')
       };
       lead(X,cy-11*k,X,82*k);
       lead(x,cy,at(c+3),y+9*k);
       lead(x,cy,at(c+4),cy-6*k);
       lead(x,cy,at(c+2),cy+4*k);
       lead(x,cy,at(c-3),cy+13*k);
       lead(x,cy,at(c-5),cy+22*k);
       if(i!==1){
         lead(X,cy+11*k,at(0),cy+22*k);
         lead(X,83*k,at(0),71*k)
       }else{
         lead(X,cy+11*k,at(0),cy+22*k);
         lead(X,83*k,at(10),76*k)
       }
       const flip=(j)=>side>0?j:5-j;
       for(let j=0;j<6;j++){
         const v=(d-6+j*8.4)*k;
         fill([X,v-4*k,X+2.55*k,v,X,v+4*k,X-2.55*k,v],[rose[i],'#3e575e','#98603c'][flip(j)%3],Lead);
         dot(X,v-k,'#f3b882')
       }
       fill([x,y+3*k,at(c-6),y+10*k,at(0),y+19*k],rose[i]+'66',Lead);
       if(i===1){
         fill([X,51*k,at(12),62*k,X,74*k],rose[2]+'3f',Lead)
       }
       for(let j=0;j<2;j++){
         const dx=at(c-8-j*5),u=(d+10+j*3.9)*k;
         fill([dx,u-3*k,dx-1.5*k,u,dx,u+3*k,dx+1.5*k,u],j?rose[i]:'#bd7348',Lead);
         dot(dx,u,'#ffce8f')
       }
     }
     for(let v of [cy+11.1*k,82*k]){
       box(x-r,v,r*2,1,Lead);box(x-r,v+1,r*2,1,'#e4a37580')
     }
     for(let j=0;j<6;j++){
       const p=x-r+rand()*2*r;
       const rim=1+rand()*1.5*k;fill([p,cy-10*k,p+rim,cy-10*k,p-8*k,cy+20*k,p-8*k-rim,cy+20*k],'#fff6d715')
     }
     g.restore();
     crest(g,x,cy,k,i,high);
     const Y=(b+13)*k;
     jewel(x,Y,2.65*k,rose[i]);dot(x,Y-k,glint);
     if(i===1)jewel(x,50*k,2.6*k,'#b76141');
     // 頂点の鋳物
     for(let j=-1;j<=1;j++)line(x+j*k,y-1,x+j*k,y+4*k,bronze);
     dot(x,y,glint)
   }
   for(let [j,x] of [5,42.8,85.2,123].entries()){
     const y=j===0||j===3?45:32;
     // 木製の方立。飾り柱を奥へ沈める。
     const left=R((x-3)*k),top=R(y*k),wide=R(6*k);
     box(left,top,wide,84*k-top,gradient(left,0,left+wide,0,[ink,'#67443b','#a36342','#542b30',ink]));
     box(left+1,top+4*k,1,(70-y)*k,gold+'83');
     for(let r of [y+1,y+4,77,81]){
       box((x-4)*k,r*k,8*k,2*k,ink);box((x-3.5)*k,r*k,7*k,1,gold)
     }
     for(let yy of [y+9,73])jewel(x*k,yy*k,2*k,'#9a4e3c')
   }
   for(let [row,x,w,c] of [[82,1,126,pitch],[83,0,128,'#99553b'],[84,1,126,'#261826'],[85,2,124,'#663a37'],[86,2,124,'#372331'],[87,3,122,'#301b27'],[88,1,126,'#754333'],[89,1,126,'#1d121c']]){
     box(x*k,R(row*k),w*k,R((row+1)*k)-R(row*k),c)
   }
   box(3*k,83*k,122*k,1,gold);
   for(let i=0;i<13;i++)jewel((10+i*9)*k,86.5*k,1.55*k,'#a36b47')
 }
 // つま先よりも、窓を叩く手が先に届く。
 function boy(g,images,u,k){
   const a=soft(u,.27,.52);if(!a)return;
   const {box,dot,line,edge,oval,halo,disc,fill}=pen(g);
   const strikes=[.61,.70,.81];
   const q=strikes.reduce((n,p)=>Math.max(n,soft(u,p-.039,p)*(1-soft(u,p+.006,p+.053))),0);
   const h=R(k*(65+15*a)),cx=R(k*64),size=R(14+34*a);
   const dx=cx-size,dy=h-size*2-R(Math.abs(sin(36*u))*(1-a)*4);
   const shake=q>0?R(sin(500*u)*q):0,step=a>.98?1:[0,1,2,1][floor(u*32)%4];
   let sprite=images.bareTeru||images.teru;
   if(a>=.97&&images.bareTeru)sprite=tile(g,'raisedHands',96,32,b=>{
     b.drawImage(images.bareTeru,0,0);
     b.clearRect(41,21,4,4);b.clearRect(51,21,4,4);
     b.fillStyle='#43202b';b.fillRect(44,21,1,4);b.fillRect(51,21,1,4)
   });
   g.save();
   g.globalAlpha=soft(u,.27,.40);
   // 影と外光
   oval(cx,h-1,4+14*a,2+2*a,'#21142cb8');
   halo(cx,dy+size-14,42*a+2,'#ffd38da6');
   g.drawImage(sprite,step*32,0,32,32,dx+shake,dy,size*2,size*2);
   if(a>=.97&&images.bareTeru){
     const lift=soft(u,.49,.57);
     g.globalAlpha=1;
     const b=dy+47;
     // 頬と口
     box(cx-2,b,5,4,'#8d432f');box(cx-1,b+2,3,1,'#ffae7a');
     for(const d of [-1,1]){
       const Xm=v=>cx+d*v;
       const x=Xm(13+4*lift+3*q),y=R(b+21-lift*(16-3*d)-7*q);
       // 肩、袖、腕、こぶし
       const front=Xm(15),back=Xm(10);
       fill([back,b+15,front,b+11,x+4*d,y+1,x-4*d,y+1,front,b+18], '#c4744b', '#472233');
       fill([back,b+7,front,b+8,front+2*d,b+15,back,b+17], '#db8b31', '#542736');
       oval(x,y+1,5+q,6+q,'#472838');
       oval(x,y,4+q,5+q,'#fcaa72');box(x-3,y-4,6,2,'#ffe0a3');
       for(let j of [-1,1])line(x+j*2,y-3,x+j*2,y-1,'#d58452');
       for(const t of strikes){
         let dt=(u-t)/.049;
         if(dt<0||dt>1)continue;
         g.globalAlpha=(1-dt)*.74;
         for(let j=0;j<10;j++){
           const f=j*PI/5,m=7+dt*8;
           line(x+sin(f)*m,y+cos(f)*m,x+sin(f)*(m+2),y+cos(f)*(m+2),'#fff9d4')
         }
         g.globalAlpha=1
       }
     }
   }
   g.restore();
   fill([cx-28,95,cx-19,95,cx+16,196,cx+7,196],'#ffd6ad24');
   line(cx-12,105,cx+19,193,'#fff4d128');
   box(cx-30,161,61,1,'#25152330');
   if(q>0)halo(cx,162,42,"#ffeaab26")
 }
 function mask(d){return (d.lunaSet?1:0)|(d.sunSet?2:0)|(d.starSet?4:0)}
 function board(g,images,s,t){
   const mag=g.canvas.width/416;
   g.save();g.scale(mag,mag);g.imageSmoothingEnabled=false;
   const {box,halo,gradient}=pen(g),k=2.4,m=mask(s.dusk),u=s.fx?.u||0;
   box(0,0,416,312,'#04030cf5');
   const piece=tile(g,'triptych'+m,307,216,ctx=>tracery(ctx,k,m));
   halo(208,122,176,m===7?'#90423980':'#54365259');
   for(let side of [-1,1])for(let j=0;j<7;j++){
     let x=208+side*(163+j*4);
     box(x,0,3,225,gradient(0,0,0,225,['#09071919',j===2?'#432633':'#1e1528','#08061422']))
   }
   g.save();g.translate(55,4);g.drawImage(piece,0,0);
   if(m===7){
     const glow=soft(u,.01,.18)*(1-soft(u,.19,.44));
     if(glow>0){g.save();g.globalAlpha=glow;halo(154,91,158,'#fff1b67b');g.restore()}
     boy(g,images,u,k)
   }
   g.restore();
   dust(g,208,221,2.25,t,m===7?.95:.65);
   g.restore()
 }
 function dust(g,x,y,k,t,amount){
   const {rand,box}=pen(g);
   for(let i=0;i<32*k;i++){
     const a=rand(),b=rand(),phase=t*(.03+rand()*.013)+b,h=(phase%1);
     g.save();g.globalAlpha=amount*(.4+.4*sin(PI*2*b+t*.94))*sin(h*PI);
     box(x+((a-.5)*110+3*sin(phase*PI*2))*k,y+(13-36*h)*k,1,1,i%3?'#f3c781':'#ffefc7');
     g.restore()
   }
 }
 function clock(g,d){
   const {box,dot,line,edge,fill,oval,disc,gradient,halo,jewel}=pen(g);
   const wood=(x,y,w,h)=>{
     box(x,y,w,h,pitch);
     box(x+1,y+1,w-2,h-2,gradient(x,0,x+w,0,['#40212a','#955039','#51252a','#381f27','#643127','#311825']));
     box(x+1,y+1,w-2,1,'#c9814e');
     box(x+2,y+h-2,w-4,1,'#301924')
   };
   box(5,79,5,7,pitch);box(33,79,5,7,pitch);
   wood(5,8,33,72);wood(4,69,35,12);
   box(8,72,27,6,'#2b1924');edge([9,76,9,73,33,73],bronze);line(14,75,28,75,'#975139');
   wood(2,79,39,5);
   // 透かし彫りの頭飾り
   for(let side of [-1,1]){
     const X=d=>21+side*d;
     for(let l=0;l<2;l++){
       edge([X(16),10+l,X(8),4+l,X(4),5+l,21,1+l],l?bronze:pitch);
       edge([X(14),10+l,X(9),6+l,X(7),6+l,X(5),8+l],l?bronze:gold)
     }
     jewel(X(16),7,2,gold)
   }
   jewel(21,4,4,'#e29846');
   wood(1,9,41,4);line(6,12,36,12,gold);
   box(10,37,23,30,pitch);box(12,39,19,29,gradient(0,39,0,68,['#1f1520','#170f18','#47232a']));
   for(let x of [7,32]){
     box(x,39,4,28,'#431b22');box(x+1,39,1,28,'#b76b3d');
     for(let j of [42,64])box(x,j,4,1,gold)
   }
   line(21,40,21,49,'#cca268');line(22,40,22,50,bronze);
   if(!d.sun){
     fill(starPoints(21,56,8,.67,8),'#d28b37','#8f4e25');
     disc(21,56,5,gold);disc(21,56,4,'#f5c161');disc(20,55,2,glint);
     halo(21,56,11,'#ffd8786f')
   }else{line(19,50,22,50,gold);dot(19,49,glint)}
   line(13,49,22,40,'#e9d2b118');line(13,53,26,40,'#e9d2b124');
   wood(3,66,37,5);wood(3,36,37,5);
   // 手元で動かした短針の向きは、室内からも同じ。
   disc(21,24,14,pitch);disc(21,24,13,bronze);disc(21,24,12,'#ba7c44');
   disc(21,24,11,pitch);disc(21,24,10,gradient(0,14,0,34,['#ba8a60','#ffddb0','#c58c64']));
   disc(21,24,7,'#f5d39b');
   for(let i=0;i<12;i++){
     const a=PI*i/6,dx=sin(a),dy=-cos(a);line(21+dx*8,24+dy*8,21+dx*9.5,24+dy*9.5,'#573332')
   }
   const angle=(d.hour||10)*PI/6,endX=21+sin(angle)*6,endY=24-cos(angle)*6;
   line(21,16,21,24,pitch);line(21,24,endX,endY,pitch);line(22,24,endX,endY,bronze);
   disc(21,24,1,pitch);dot(21,24,gold);
   for(let x of [6,36])for(let y of [15,33])jewel(x,y,2,gold)
 }
 function music(g,d){
   const {box,dot,line,edge,fill,oval,disc,gradient,halo,jewel}=pen(g);
   const panel='#241d30';
   for(let x of [6,39]){
     box(x,31,5,7,pitch);line(x+1,36,x+3,36,bronze)
   }
   box(3,19,44,16,pitch);box(4,19,42,15,gradient(0,19,0,34,['#503a44','#2f2029','#241925']));
   box(5,25,40,7,'#140f1d');
   box(4,32,42,1,bronze);box(4,23,42,1,gold);
   if(d.star){
     fill([2,3,47,3,45,18,4,18],panel,pitch);
     box(4,4,42,1,gold);box(7,6,36,8,'#562634');box(8,7,34,6,'#823645');
     for(let x of [8,15,22,29,36,41])dot(x,10,'#dd8580');
     jewel(25,10,4,'#9c4a43');
     box(4,17,42,6,'#190f19');box(10,17,30,5,'#713542');
     line(16,18,33,18,pitch);line(15,20,34,20,'#472035')
   }else{
     fill([2,20,5,13,44,13,47,20],'#442535',pitch);
     line(6,14,43,14,'#a06f4b');line(5,16,44,16,bronze);
     box(4,18,41,3,panel);line(4,20,45,20,'#b57841');
     fill(starPoints(25,15,8),gold,pitch);
     fill(starPoints(25,15,5),glint);dot(25,14,'#fff9df');
     halo(25,15,12,'#ffaf3954')
   }
   for(let side of [-1,1]){
     const X=x=>25+side*x;
     edge([X(17),26,X(13),29,X(9),29,X(7),27,X(5),27],bronze);
     edge([X(15),30,X(13),27,X(11),27],gold);
     jewel(X(19),28,3,'#af6c42');dot(X(7),30,gold)
   }
   jewel(25,27,4,gold);box(24,26,2,3,pitch);dot(24,25,glint);
   line(47,24,49,24,gold);line(49,21,49,25,bronze);
   dot(48,21,glint)
 }
 function drum(g){
   const {box,dot,line,edge,fill,oval,disc,gradient,halo,jewel}=pen(g);
   oval(13,20,13,3,pitch);
   box(0,6,27,15,pitch);
   box(1,7,25,13,gradient(1,0,26,0,['#5b2533','#bf4f47','#90333c','#501d32']));
   oval(13,19,12,3,bronze);line(4,20,22,20,'#ebb969');
   for(let i=0;i<6;i++){
     line(i*4+1,9,i*4+3,19,'#e3bb81');line(i*4+3,19,i*4+5,9,'#bea175')
   }
   oval(13,7,13,4,pitch);oval(13,6,13,4,'#bd7941');oval(13,5,12,4,'#fae1b0');
   oval(13,5,10,3,'#dcac81');oval(13,4,10,2,'#f9dca1');
   line(3,0,19,7,'#62382e');line(6,6,26,1,bronze);disc(6,6,1.5,pitch);disc(19,7,1.5,'#663329');dot(18,6,gold)
 }
 function boat(g){
   const {box,dot,line,edge,fill,oval,disc,gradient,halo,jewel}=pen(g);
   box(6,35,35,4,pitch);box(7,36,33,1,gold);box(10,37,27,1,bronze);
   for(let x of [15,29])box(x,31,3,5,bronze);
   // 船首を左に向けた模型。丸窓と赤い小旗。
   line(21,1,21,27,pitch);line(22,1,22,27,gold);
   fill([23,1,33,3,23,6],'#c54645',pitch);line(23,2,27,3,'#ff9470');
   fill([18,5,17,22,3,24,8,19,15,11],gradient(2,0,18,0,['#6292b4','#345881','#172543']),pitch);
   line(7,22,16,13,'#88c3c6');line(16,9,16,21,'#6c9cba');
   fill([24,6,28,10,35,14,42,24,35,22,24,22,25,19,26,13],gradient(24,0,42,0,['#fff5d4','#eecca2','#aa795d']),pitch);
   fill([25,7,35,15,40,22,38,21,33,15],'#b79074');
   edge([26,13,32,16,36,20],'#fff5cf');
   fill([1,24,22,25,46,23,41,30,35,33,10,33,5,30],gradient(0,24,0,33,['#627c90','#27405b','#1d2133']),pitch);
   line(5,26,25,27,'#e4ac66');line(25,27,43,25,'#b97747');
   for(let x of [11,17,23,29,35]){disc(x,30,1,pitch);dot(x,29,glint)}
   box(15,37,16,1,'#b46c40')
 }
 function horse(g){
   const {box,dot,line,edge,fill,oval,disc,gradient,halo,jewel}=pen(g);
   const dark='#501e29',red='#ae4135',hot='#da6443',hair='#452335',warm='#f7c17a';
   // 鞍・前後の蹄・弓なりの台
   fill([16,23,22,27,15,40,10,41],dark,pitch);
   fill([33,24,40,24,50,40,44,41],dark,pitch);
   fill([39,20,46,17,53,19,56,25,55,32,52,30,50,34,50,26,47,23,41,26],hair,pitch);
   edge([45,20,50,20,53,23,54,27],'#95503e');edge([42,21,48,21,51,24,52,29],'#754034');
   fill([13,23,18,14,23,11,30,19,38,18,44,20,47,24,45,30,48,42,42,42,37,30,31,33,22,31,17,42,10,42,16,27],
     gradient(0,18,0,39,[hot,red,'#862537','#632335']),pitch);
   edge([18,30,14,39,17,36,21,29,25,29,31,31,35,30],dark);
   edge([40,31,44,40,46,40,43,30],dark);
   for(let x of [44,14]){box(x-3,39,7,3,pitch);box(x-3,38,7,1,warm)}
   edge([36,20,41,21,44,24],hot);
   fill([23,18,39,18,37,22,36,25,31,28,25,25,24,21],'#2f4255',pitch);
   edge([25,20,26,24,31,26,35,24,36,20],gold);
   box(24,17,15,2,dark);line(26,17,37,17,warm);
   // たてがみ
   fill([12,6,18,3,23,5,28,11,29,16,27,19,26,14,24,17,21,11],hair,pitch);
   edge([18,4,22,6,26,10,27,14],'#9e4e37');line(23,8,25,13,'#6e3d35');
   fill([3,17,4,13,10,9,13,5,12,1,16,3,17,6,20,2,20,7,23,11,24,20,20,25,14,22,16,15,9,19,5,19],
     gradient(8,7,21,24,['#ea804d',red,'#7f2333']),pitch);
   line(14,4,15,6,warm);edge([9,11,12,9,14,7,17,7],'#ffb966');
   fill([4,14,8,12,10,18,6,19,3,18],'#efbf84',pitch);
   dot(5,16,pitch);disc(14,11,1.8,pitch);dot(14,10,glint);
   edge([9,11,11,17,16,16,22,14],warm);
   disc(20,14,2.2,dark);disc(20,14,1,gold);dot(19,13,glint);
   edge([16,19,20,22,24,20],warm);jewel(19,23,2,gold);
   for(let x=1;x<57;x++){
     const q=(x-29)/27,h=R(45-7*q*q);
     box(x,h,1,5,pitch);box(x,h+1,1,3,'#86432d');dot(x,h+1,warm)
   }
   for(let x of [2,55])jewel(x,40,2,gold)
 }
 const pieces={
   skyBox:[50,38,music],rockHorse:[58,50,horse],sailBoat:[48,39,boat],brassSun:[43,86,clock],toyDrum:[28,24,drum]
 };
 function prop(g,images,s,t,o){
   const d=s.dusk||{},x=R(o.x),y=R(o.y),id=o.id;
   if(id==='westRose'){
     const m=mask(d),{halo}=pen(g),amount=m===7?.76:.46;
     g.save();g.translate(x,y);halo(0,-34,92,m===7?'#ed733355':'#c7623736');
     g.drawImage(tile(g,'westRose'+m,128,90,c=>tracery(c,1,m)),-64,-90);
     for(let i=0;i<3;i++){
       if(!(m&(1<<i)))continue;
       const j=(i-1)*39;
       halo(j,-90+arches[i][3],23,['#61c6ff3a','#ffce5435','#ff3b5130'][i])
     }
     dust(g,0,0,1,t,amount);
     g.restore();return true
   }
   const spec=pieces[id];if(!spec)return false;
   const [w,h,draw]=spec,idx=id+(id==='skyBox'&&d.star||id==='brassSun'&&d.sun?1:0)+(id==='brassSun'?'h'+(d.hour||10):'');
   const {oval}=pen(g);oval(x,y-1,w*.49,4,'#0a071564');oval(x,y-1,w*.4,3,'#0b091987');
   g.drawImage(tile(g,idx,w,h,c=>draw(c,d)),x-floor(w/2),y-h);return true
 }
 return {prop,board,pen,tile,starPoints}
})();
