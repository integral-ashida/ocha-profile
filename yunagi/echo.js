'use strict';
// 四階・双子の錠。各小部屋を別々に当たり判定する。片方だけ壁で止められる。
const Echo=(()=>{
 const sides=[
   ['#...#','.....','..###','.....','.#.#.','#....'],
   ['#....','#....','..###','..##.','.#...','.....']
 ];
 const dirs={up:[0,-1,3],down:[0,1,0],left:[-1,0,1],right:[1,0,2]};
 const R=Math.round,S=Math.sin,C=Math.cos,abs=Math.abs,PI=Math.PI;
 const clamp=n=>Math.max(0,Math.min(1,n));
 const ease=(a,b,t)=>{let p=clamp((t-a)/(b-a));return p*p*(3-2*p)};
 const X=[34,222],Y=60,N=32;
 function enter(s){
   s.board={type:'echo',time:0,clear:0,pair:[0,1].map(()=>({x:2,y:5,dir:3,step:0,dt:1,sx:2,sy:5,beam:0}))}
 }
 const on=p=>p.x===2&&p.y===0;
 let current;
 function hit(x,y){
   const b=current;if(!b)return;
   x/=3;y/=3;
   if(y>=270&&x>174&&x<242)return 'ok';
   const k=x<208?0:1,p=b.pair[k],dx=(x-X[k]-16-p.x*N)*(k?-1:1),dy=y-Y-16-p.y*N;
   if(Math.max(abs(dx),abs(dy))<9)return;
   return abs(dx)>abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up')
 }
 function input(s,a,audio){
   const b=s.board;
   if(b.clear)return;
   if(a==='ok'){audio.effect('move');enter(s);return}
   if(!Object.hasOwn(dirs,a))return;
   const [dx,dy,dir]=dirs[a];let moved=0,sound=-1,release=false;
   b.pair.forEach((p,i)=>{
     const x=p.x+dx*(i?-1:1),y=p.y+dy;
     p.dir=dir;
     if(sides[i][y]?.[x]!=='.')return;
     if(on(p))release=true;
     p.sx=p.x;p.sy=p.y;p.x=x;p.y=y;p.dt=0;p.step++;moved++;
     if(on(p))sound=i
   });
   if(sound>=0)audio.effect('lockClick',.85,sound?.6:-.6);
   else if(release)audio.effect('lockClick',.42);
   else if(moved)audio.tickle();
   else audio.effect('knock',.25);
   if(b.pair.every(on))b.clear=.001
 }
 function update(s,dt,audio){
   let b=s.board;b.time+=dt;
   for(let p of b.pair){p.dt=Math.min(1,p.dt+dt/.124);p.beam=clamp(p.beam+dt*(on(p)?5.4:-8))}
   if(!b.clear)return false;
   let was=b.clear;b.clear+=dt;
   for(let [tim,e,v,pos] of [[.24,'lockClick',.82,0],[.77,'knock',.35,.56],[1.06,'knock',.51,.56],[1.55,'knock',.84,.61],[1.9,'splinter',.92,.41]]){
     if(was<tim&&b.clear>=tim)audio.effect(e,v,pos)
   }
   return b.clear>2.84
 }

 // 静止した床や彫りを一度だけ描き、動くのは人物とガラスと錠前。
 const cache=new Map();
 function tile(ctx,id,w,h,draw){
   if(cache.has(id))return cache.get(id);
   const c=ctx.canvas.ownerDocument?ctx.canvas.ownerDocument.createElement('canvas'):new ctx.canvas.constructor(w,h);
   c.width=w;c.height=h;
   const g=c.getContext('2d');g.imageSmoothingEnabled=false;draw(g);cache.set(id,c);return c
 }
 const dark='#130f1a',umber='#311d21',oak='#563126',walnut='#844938',gold='#c28747',lit='#f3bc6c',pale='#ffeda8';
 function pen(g){
   const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))};
   const dot=(x,y,c)=>box(x,y,1,1,c);
   function line(x,y,x1,y1,c){
     let n=Math.max(1,R(abs(x1-x)),R(abs(y1-y)));
     g.fillStyle=c;
     for(let i=0;i<=n;i++)g.fillRect(R(x+(x1-x)*i/n),R(y+(y1-y)*i/n),1,1)
   }
   function oval(x,y,w,h,c){
     for(let i=-h;i<=h;i++){
       const j=R(w*Math.sqrt(1-i*i/(h*h)));box(x-j,y+i,j*2+1,1,c)
     }
   }
   function glow(x,y,r,c){
     let q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');
     box(x-r,y-r,r*2,r*2,q)
   }
   function rim(x,y,w,h,a,b){
     box(x,y,w,1,a);box(x,y,1,h,a);
     box(x,y+h-1,w,1,b);box(x+w-1,y,1,h,b);
   }
   function diamond(x,y,r,c){
     for(let i=-r;i<=r;i++)box(x-r+abs(i),y+i,r*2+1-abs(i)*2,1,c)
   }
   function stud(x,y){
     diamond(x,y,2,dark);diamond(x,y,1,gold);dot(x,y-1,pale);dot(x,y+1,oak)
   }
   return {box,dot,line,oval,glow,rim,diamond,stud}
 }
 function background(g){
   const {box,dot,line,oval,glow,rim,diamond,stud}=pen(g);
   let seed=174;
   function rn(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/4294967296)}
   box(0,0,416,312,'#070610');glow(208,149,270,'#56233786');
   for(let k=0;k<2;k++){
     g.save();
     if(k){g.translate(416,0);g.scale(-1,1)}
     for(let i=0;i<46;i++){
       const y=R(19*(i/45)**2),offset=R(3*S(i/45*3));
       box(8+i*4,0,4,y+offset,'#311422');
       line(8+i*4,y,11+i*4,y,gold);
       line(8+i*4,y+1,11+i*4,y+1,oak);
       if(i%6===4){line(10+i*4,y+2,10+i*4,y+5,walnut);stud(10+i*4,y+5)}
     }
     for(let i=0;i<13;i++){
       const x=i*2,y=R(142-9*i),h=R(28+i*23);
       box(x,0,2,y,['#280e19','#391528','#501d2b','#291222','#170c1c','#35131e'][i%6]);
       line(x,y,4+i*2,y-8,i%2?oak:walnut);
       line(x,y+3,4+i*2,y-5,gold);
       box(x,y+4,2,312-y,['#210f18','#311021','#471429','#290f1b','#110d1a'][i%5])
     }
     g.restore()
   }
   for(let i=0;i<480;i++)dot(rn(416),rn(312),rn(2)?'#d98b5122':'#ffdd9425');
   glow(208,112,201,'#8b532c42');
   for(let k=0;k<2;k++){
     const x=X[k],c=x+80;
     box(x-17,46,194,227,'#080513');
     for(let [inset,col,hi] of [[-15,'#231724','#603224'],[-13,'#57301e','#ba7741'],[-12,'#281724','#986037'],[-10,'#6f3c2b','#d69349'],[-8,'#885333','#e7ae63'],[-7,'#472722','#b77345'],[-5,'#24181c','#965a37'],[-4,'#59301f','#c58149'],[-2,'#120f1d','#51302c']]){
       let y=Y+inset,w=160-inset*2,h=192-2*inset;
       box(x+inset,y,w,h,col);rim(x+inset,y,w,h,hi,inset===-12?gold:inset===-7?oak:dark)
     }
     for(let i=0;i<2;i++){
       let u=x-10+i*179;
       for(let y=65;y<249;y+=12){box(u,y,2,5,walnut);dot(u,y,lit);dot(u,y+4,umber)}
       for(let j=0;j<2;j++){
         let y=Y-10+j*211;
         stud(u,y);diamond(u,y,5,umber);diamond(u,y-1,4,gold);diamond(u,y,3,dark);diamond(u,y,2,'#872734');dot(u-1,y-1,'#ff9982');
         for(let e=1;e<5;e++){
           let a=u+(i?-1:1)*(7+e*6),b=y+(j?-1:1)*(7+e*6);
           stud(a,y);stud(u,b)
         }
       }
     }
     // 割れた扇形の欄間と、繰り返す弧の縁飾り。
     for(let j=0;j<3;j++){
       const r=64-j*3;
       for(let a=-r;a<=r;a++){
         let y=R(46-(26-j*3.7)*Math.sqrt(1-a*a/(r*r)));
         box(c+a,y,1,47-y,j===2?'#291829':'#563124');dot(c+a,y, [gold,lit,walnut][j])
       }
     }
     for(let i=-8;i<=8;i++){
       let x=c+R(56*S(i*PI/17)),y=R(46-18*C(i*PI/17));
       line(c,50,x,y,walnut);stud(x,y)
     }
     for(let sign of [-1,1]){
       for(let j=0;j<2;j++){
         let xx=c+sign*(58+13*j),yy=38+j*2;
         for(let step=0;step<42;step++){
           let angle=step*.255,r=10-step*.215;
           dot(xx+sign*S(angle)*r,yy+C(angle)*r,step%11<5?gold:walnut)
         }
       }
       line(c+sign*67,43,c+sign*88,28,oak);line(c+sign*67,42,c+sign*88,27,lit);
       diamond(c+sign*88,27,3,umber);diamond(c+sign*88,27,2,gold);dot(c+sign*88,26,pale)
     }
     for(let y=0;y<6;y++)for(let u=0;u<5;u++){
       const px=x+u*32,py=Y+y*32;
       const color=(u+y)%2;
       box(px,py,32,32,'#131622');box(px+1,py+1,31,31,k?(color?'#344261':'#303958'):(color?'#3e465f':'#363e56'));
       rim(px+1,py+1,31,31,'#68708a77','#141b2c9b');rim(px+3,py+3,27,27,'#29334c','#656b837d');
       for(let n=0;n<44;n++)box(px+4+rn(23),py+5+rn(22),1+rn(3),1,rn(2)?'#a3c5ff0b':'#05000e15');
       const wall=(a,b)=>sides[k][b]?.[a]==='#';
       if(!y||wall(u,y-1)){
         box(px,py,32,3,'#0a091761');box(px,py+3,32,3,'#0a091731')
       }
       if(!u||wall(u-1,y))box(px,py,3,32,'#00001044');
       if(wall(u,y)){
         box(px,py,32,32,'#100b14');box(px+1,py+1,30,30,umber);
         box(px+1,py+24,30,4,oak);box(px+1,py+25,30,1,'#371d22');
         box(px+1,py+1,30,22,'#654031');rim(px+1,py+1,30,22,'#ac7350','#28151d');
         for(let n=0;n<18;n++)box(px+2+rn(20),py+2+rn(20),2+rn(7),1,rn(2)?'#be72481e':'#220a1555');
         rim(px+4,py+4,24,16,'#33161b','#92543b');rim(px+5,py+5,22,14,'#814432','#492321');
         for(let j=0;j<4;j++){
            let a=px+((j&1)?28:3),b=py+(j>1?20:3);dot(a,b,dark);dot(a,b-1,'#ae7955')
         }
         for(let z=1;z<5;z++)line(px+7,py+8+z,px+23,py+8+z,'#39222b2a');
         line(px+1,py+29,px+30,py+29,'#452622')
       }
     }
     box(x-5,254,170,1,lit);
     for(let i=-6;i<=6;i++)diamond(c+i*9,260,1,i%2?gold:oak)
   }
   // 下の小さな巻き戻し飾りはクリック時にも盤を初期化できる。
   for(let side of [-1,1]){
     line(208+side*17,286,208+side*76,286,walnut);
     for(let j=0;j<4;j++)stud(208+side*(31+j*13),286)
   }
   oval(208,286,13,12,oak);oval(208,285,13,12,gold);oval(208,285,12,11,dark);oval(208,285,10,9,'#402329');
   for(let a=-2.4;a<2.25;a+=.1){box(208+6*C(a),285+6*S(a),1,2,lit)}
   for(let i=0;i<5;i++)box(201+i,280+i,1,5-i,lit)
 }
 function latch(g,i,p,t){
   const {box,dot,line,oval,glow,rim,diamond,stud}=pen(g),x=X[i]+80,y=Y+16,z=p.beam,dy=R(z*7);
   glow(x,y,37+4*S(t*3),'#f797316e');
   box(x-15,y-15,30,30,z>.5?'#b8742b':'#935b2a');
   rim(x-15,y-15,30,30,pale,lit);rim(x-13,y-13,26,26,umber,gold);
   diamond(x,y,11,oak);diamond(x,y,10,z>.5?pale:lit);diamond(x,y,8,'#513220');
   // 同じ鍵穴、同じ位置。踏むと錠が上へ跳ねる。
   oval(x,y-2,3,3,pale);box(x-1,y,3,4,pale);box(x-2,y+4,5,1,pale);
   for(let a of [-1,1])for(let b of [-1,1])dot(x+10*a,y+10*b,pale);
   box(x-3,41,6,20,umber);
   for(let i=0;i<4;i++){box(x-2,43+i*4,4,3,gold);box(x-1,44+i*4,2,1,umber)}
   for(let r=0;r<3;r++){
     let m=9-r;
     const col=[dark,pale,gold][r];
     for(let a=PI;a<2*PI;a+=.07)dot(x+C(a)*m,31-dy+S(a)*10,col);
     for(let k of [-1,1])box(x+k*m,31-dy,1,(k===1?10:16),col)
   }
   box(x-14,36,29,19,dark);box(x-13,37,27,16,gold);rim(x-13,37,27,16,lit,oak);
   box(x-11,39,23,13,oak);box(x-10,40,21,11,z>.5?'#fff2b6':'#b57038');
   box(x-2,42,5,4,dark);box(x-1,45,3,3,dark);box(x-2,48,5,1,dark);
   for(let a of [-1,1])stud(x+7*a,45);
   if(z>0){g.save();g.globalAlpha=z*.62;glow(x,45,28,'#ffe863d5');glow(x,y,26,'#ffe29a95');g.restore()}
   if(!on(p))for(let i=0;i<3;i++){
     let u=(t*.84+i/3)%1;g.save();g.globalAlpha=S(u*PI);
     dot(x+S(i*4+1)*10,y+9-u*24,pale);g.restore()
   }
 }
 function missingPin(g,img){
   g.drawImage(img.akari,0,0);
   const {box,dot}=pen(g);
   for(let i=0;i<3;i++){
      let x=i*32,d=i===1?0:1;
      box(x+10,7+d,1,2,'#814935');box(x+11,8+d,2,1,'#94573f');dot(x+13,9+d,'#663426');
      box(x+14,72+d,3,1,'#78422e');box(x+16,73+d,1,1,'#613a30')
   }
 }
 function player(g,img,i,p,b){
   const {box,dot,line,glow,oval}=pen(g),v=b.clear;
   const k=ease(0,1,p.dt);
   let x=R(X[i]+16+32*(p.sx+(p.x-p.sx)*k));
   let y=R(Y+29+32*(p.sy+(p.y-p.sy)*k));
   let col=p.dt<.83?(p.step%2?2:0):1;
   let row=p.dir,scale=1,evil=0;
   if(v>.4){
     if(!i){row=v<.56?3:v<1.6?2:0;y+=R(ease(1.62,1.92,v)*24)}
     else{
       row=0;evil=ease(.5,.78,v);
       let q=ease(.69,1.26,v);
       y+=R(55*q);
       if(q>0&&q<1)col=[1,0,1,2][Math.floor(q*13)%4];
       let h=ease(1.39,1.61,v);
       scale=1+2.7*h;y+=R(h*46);
     }
   }
   if(i||p.beam>.5)glow(x,y-17,i?32:25,i?'#83b6ff42':'#ffd94b83');
   g.save();g.translate(x,y);g.scale(i?-1:1,1);
   oval(0,-1,10,3,'#0a0818a9');
   g.scale(scale,scale);
   const pic=i?tile(g,'twin',96,128,c=>missingPin(c,img)):img.akari;
   g.drawImage(pic,col*32,row*32,32,32,-16,-30,32,32);
   if(i&&evil>.25){
     g.globalAlpha=evil;
     for(let sign of [-1,1]){
       let a=sign===-1?-3:2;
       box(a,-20,2,4,'#2c131b');box(a-1,-19,4,2,'#381420');
       if(v>1.46){dot(a,-19,'#e3cfb5');box(a,-16,1,1+R(3*ease(1.58,2,v)),'#882127')}
     }
     dot(-1,-15,'#6e2624');dot(0,-15,'#6e2624')
   }
   g.restore()
 }
 function sheen(g,k,v){
   const {box,line}=pen(g);
   const x=X[k];
   g.save();g.beginPath();g.rect(x,60,160,192);g.clip();
   box(x,60,160,192,k?'#5a8cdf18':'#ffd18308');
   for(let [xx,w] of [[33,3],[37,1],[61,17],[82,5],[114,37],[158,1],[225,7]]){
     for(let i=0;i<w;i++)line(x+xx+i,60,x+xx-74+i,251,k?'#a7e7fc13':'#ffe4ba08')
   }
   for(let i=0;i<13;i++){
     box(x,60+i,160,1,'rgba(10,7,21,'+(.18*(1-i/13))+')')
   }
   if(k&&v>.52)box(x,60,160,192,'rgba(48,0,11,'+(.22*ease(.52,1.6,v))+')');
   g.restore()
 }
 function crack(g,time){
   const {box,dot,line,glow}=pen(g);
   const cx=X[1]+79,cy=120;
   let seed=1265;
   function rn(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
   const u=ease(1.52,1.73,time),v=ease(1.88,2.13,time);
   g.save();
   if(time<1.89){g.beginPath();g.rect(222,60,160,192);g.clip()}
   for(let i=0;i<18;i++){
     let x=cx,y=cy,z=i*PI/9+rn()*.24;
     for(let j=0;j<29;j++){
       let a=z+.45*(rn()-.5),r=6+rn()*11;
       let xx=x+C(a)*r,yy=y+S(a)*r;
       let m=4*u*(i%2?.7:1)+v*25;
       if(j<m){
         line(x+1,y,xx+1,yy,'#0d0d18');
         line(x,y,xx,yy,i%2?'#afc8de':'#fffbee');
         if(j%2){line(xx,yy,xx+C(a+.6)*8,yy+S(a+.6)*8,'#cce1f9af')}
         if(j+i%3===2||j===7)line(x,y,cx+C(z+.32)*r*(j+.6),cy+S(z+.32)*r*(j+.6),'#c0c4ebb2')
       }
       x=xx;y=yy
     }
   }
   g.restore();
   if(time>1.9){
     let e=ease(1.9,2.75,time);
     box(0,0,416,312,'rgba(5,4,10,'+ease(1.97,2.35,time)+')');
     if(time<2.06)glow(cx,cy,302,'#b7e4ff64');
     g.save();g.globalAlpha=1-ease(2.27,2.73,time);
     for(let i=0;i<115;i++){
       let a=rn()*2*PI,r=(42+rn()*393)*e**.7,x=cx+r*C(a),y=cy+r*S(a)+e*e*(99+rn()*178),h=3+rn()*17,w=2+rn()*8;
       if(x<0||x>416||y<0||y>312)continue;
       g.save();g.translate(x,y);g.rotate(7*e*i+a);g.beginPath();g.moveTo(0,0);g.lineTo(w,h);g.lineTo(-w*.3,h*.63);g.closePath();
       g.fillStyle=i%2?'#427ca799':'#d8e8ffaa';g.fill();line(0,0,w,h,'#d2ecff');g.restore()
     }
     g.restore()
   }
 }
 function paint(ctx,images,s,t){
   const b=s.board;current=b;
   const c=tile(ctx,'surface',416,312,()=>{}),g=c.getContext('2d'),v=b.clear;
   g.save();g.imageSmoothingEnabled=false;
   g.drawImage(tile(ctx,'bg',416,312,background),0,0);
   for(let k=0;k<2;k++){
     latch(g,k,b.pair[k],t);player(g,images,k,b.pair[k],b);sheen(g,k,v)
   }
   if(v>1.52)crack(g,v);
   g.restore();
   ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,0,0,1248,936);ctx.restore()
 }
 return {enter,input,update,paint,hit}
})();
