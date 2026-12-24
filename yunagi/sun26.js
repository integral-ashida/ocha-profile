'use strict';
// 日が沈む直前、雨の戸口へ迎えに行く。
const Sun26=(()=>{
 const {pen,tile,starPoints}=WindowArt,{round:R,PI,sin,cos,min,max,abs,sqrt}=Math;
 const ink='#130f20',wine='#3a2230',brass='#cd9258',bone='#ffe7ad',red='#d83538';
 const range=(u,a=0,b=1)=>max(0,min(1,(u-a)/(b-a)));
 const smooth=(u,a,b)=>{const v=range(u,a,b);return v*v*(3-2*v)};
 const pools=[[232,142,58,42],[412,188,61,51],[554,143,45,43]];
 const hit=(x,y,[X,Y,w,h])=>((x-X)/w)**2+((y-Y)/h)**2;
 function poolAt(x,y){
   const i=pools.findIndex(z=>hit(x,y,z)<.95);
   return i<0?null:i
 }
 function rain(g,x,y,w,h,t,n,dim=false){
   const {line}=pen(g);
   for(let i=0;i<n;i++){
     const u=x+((i*37+i*i*23+R(137*sin(i*87)))%w+w)%w,v=y+(i*73+i*i*29+t*(i%4*25+141))%h;
     line(u,v,u-1,v+3+i%5,dim?'#f8c9cc4d':'#b2d4fd69')
   }
 }
 function boot(g,x,y,k=1,raised=false){
    const {box,dot,line,oval}=pen(g);
    const X=v=>x+v*k;
    if(!raised)oval(x,y,5,1,'#080718');
    box(x-3,y-10,6,10,ink);box(x-2,y-9,4,8,'#a82639');box(x-1,y-7,2,6,'#cc2a2f');
    box(x-3,y-10,6,1,'#ec9f4c');dot(x-1,y-7,'#ffe9c4');
    box(X(3)-1,y-3,3,3,ink);box(X(2)-1,y-4,3,3,ink);
    line(X(-1),y-4,X(2),y-3,'#c43733');line(X(-1),y-3,X(3),y-2,'#e24639');dot(X(2),y-3,'#ff9a5a');
    line(X(-2),y-1,X(3),y-1,'#b75832')
 }
 function umbrella(g,x,y,k=1,small=false){
    const {box,dot,fill,oval,line}=pen(g),a=(v)=>x+v;
    g.save();
    if(small){g.translate(x,y);g.scale(.7,.7);x=0;y=0}
    line(x,y-17,x,y+2,ink);line(x-1,y-4,x-1,y+2,brass);
    const colors=k?['#722137','#ac2635','#e34443','#bd2a36','#8c1d31']:['#120f24','#251428','#3a1f32','#231525','#110f1f'];
    box(x-1,y-20,3,4,ink);dot(x,y-19,brass);
    for(let j=0;j<5;j++){
       const p=x-20+j*8,q=y-4-(j===0||j===4?0:j===2?2:1);
       fill([x,y-17,x+(j-2)*7-4,y-14,p,q,p+4,q-2,p+8,q,x+(j-2)*7+4,y-14],colors[j],ink)
    }
    fill([x-19,y-7,x-15,y-13,x-9,y-16,x,y-18,x+9,y-16,x+16,y-12,x+19,y-7,x+14,y-10,x,y-12,x-14,y-10],colors[1]);
    fill([x,y-17,x-8,y-15,x-12,y-10,x-7,y-10],k?'#f75f53':'#482030');
    fill([x,y-17,x-5,y-10,x+6,y-10,x+4,y-14],colors[2]);
    line(x-13,y-13,x-9,y-15,k?'#ffa376':'#5d2632');dot(x-8,y-15,k?'#ffc783':brass);
    for(let z of [-20,-12,-4,4,12,20])dot(x+z,y-4-(abs(z)<8?2:abs(z)<17?1:0),brass);
    g.restore()
 }
 function wire(g,x,y){
    const {box,line,dot}=pen(g);
    for(let i=0;i<8;i++){
       line(x+i*3,y+2,x+i*3,y+11,'#321823');dot(x+i*3,y+2,brass)
    }
    box(x,y,22,2,'#713b34')
 }
 // 排水溝は手前の縁から水面まで一段低い。奥の石積みと、落ちる雨水で深さを見せる。
 function gutter(g,s,t,o){
    const {box,dot,line,fill,oval,gradient,halo}=pen(g),{x,y,w,h}=o;
    const l=x-w,r=x+w-1,a=y-h,b=y-19;
    box(l,a,2*w,h,ink);
    box(l+1,a+1,2*w-2,h-2,'#4d4247');
    box(l+1,a+1,2*w-2,1,'#8f7d70');
    box(l+2,a+3,2*w-4,h-6,'#090b19');
    // 奥壁上端の深い影。水際の石だけが青く照り返す。
    const bricks=['#191827','#292537','#343443'];
    for(let j=0;j<3;j++){
       const Y=a+5+j*5;
       for(let X=l+3-j%2*7;X<r-2;X+=14){
          const L=max(l+3,X),W=min(X+13,r-2)-L;
          if(W<1)continue;
          box(L,Y,W,4,bricks[j]);box(L,Y,W,1,'#77758a32');
          box(L+1,Y+2,W>>1,1,'#15132559')
       }
    }
    for(const k of [-1,1]){
       const X=k===1?l+2:r-2;
       fill([X,a+3,X+5*k,b,X+5*k,y-7,X,y-4],k===1?'#14101f':'#221f31');
       for(let i=0;i<3;i++)line(X,a+7+6*i,X+(1+i*2)*k,a+10+6*i,ink)
    }
    fill([l+7,b,r-7,b,r-3,y-4,l+3,y-4],gradient(x,b,x,y-4,['#10172d','#274864','#355b76','#18293e']));
    for(let j=0;j<9;j++){
       const X=x-20+j*5,Y=b+3+(j*7)%11;
       box(X+sin(2*t+j)*2-2,Y,3+j%4,1,j%3?'#8bcadb71':'#162940')
    }
    // 小さな排水管。水が落ちた位置から波紋が広がる。
    const X=x-15,Y=b+6,v=(t*1.27)%1;
    oval(X,a+10,5,4,'#0e101d');oval(X,a+11,4,3,'#60585e');oval(X,a+11,3,2,'#070a15');
    box(X-2,a+9,3,1,'#938378');
    line(X,a+12,X,Y-1,'#4a829e');line(X+1,a+12,X+1,Y-3,'#346080');
    box(X,a+12+v*(Y-a-14),1,2,'#abd6de');
    for(let k of [-1,1]){
       dot(X+2*k,Y-1-2*sin(PI*v),'#afd5de');
       box(X+(3+v*5)*k-1,Y,3,1,'#89b5ca');
       box(X-2,Y+k*2*v,4,1,'#6899b3')
    }
    box(l+2,y-4,2*w-4,1,'#938274');box(l+2,y-3,2*w-4,1,'#71605a');
    for(let i=0;i<3;i++){
       const L=l+8+i*19;
       box(L,a+1,1,2,'#322932');box(L+4,y-4,1,3,'#312631')
    }
    const u=s.fx?.kind==='fish31'?s.fx.u:-1;
    if(u<0&&(s.dusk.boot31||s.dusk.sun))return;
    const lift=smooth(u,.46,.89),bob=R((1-lift)*sin(t*3.5)*.72),sole=y-9+bob;
    const bx=x-R(12*lift),by=sole-R(23*lift);
    if(lift<.48){
       oval(x,sole,7,1,'#11192a');box(x-2,sole+2,5,1,'#a34b57');
       box(x-1,sole+4,2,1,'#874451')
    }
    boot(g,bx,by,1,lift>0);
    // 持ち手を通す輪は、引き上げているあいだも長靴に付いたまま。
    box(bx-2,by-13,1,3,brass);box(bx+1,by-13,1,3,bone);box(bx-2,by-14,4,1,bone);
    box(bx-2,by-9,4,1,'#f34f39');dot(bx-1,by-6,bone);dot(bx,by-7,bone);
    if(lift<.38){
       box(x-6,sole,6,1,'#aeebf8');box(x+2,sole+1,6,1,'#81afcd');
       box(x+5,sole-2,3,1,'#669bbe')
    }
    if(u<0){
       const glint=max(0,sin(3*t))**8;
       halo(x,by-12,11,'#ff90413a');
       if(glint>.08){line(x-2*glint,by-14,x+2*glint,by-14,'#fff5ce');line(x,by-14-3*glint,x,by-14+3*glint,'#fff5ce')}
    }else if(lift>0){
       for(let i=0;i<3;i++){
          const f=range(u,.53+i*.085,.69+i*.09);
          if(f>0&&f<1)box(x-i*3-1,by+1+(y-10-by)*f,1,2,'#b2d8e0');
          if(f===1&&u<.76+i*.1)box(x-6+i*3,y-8+i,5,1,'#7fadbf')
       }
    }
    if(u>=0){
       // 柄の曲がった先端を輪に通してから、傘ごと引き上げる。
       const p=s.kids[0],ax=R(p.x)+5,ay=R(p.y)-12;
       line(ax-4,ay+1,ax,ay,ink);line(ax-4,ay,ax,ay-1,'#f6bb92');box(ax-1,ay-1,2,2,'#ffcfaa');
       const lower=smooth(u,.02,.35),pull=smooth(u,.35,.45);
       const hx=bx-1-R(9*(1-lower))+R(2*(lower-pull)),hy=by-12-R(18*(1-lower));
       const qx=hx-3,qy=hy+2;
       const point=(u,v)=>[R(ax+(qx-ax)*u-(qy-ay)/27*v),R(ay+(qy-ay)*u+(qx-ax)/27*v)];
       line(ax,ay+1,qx,qy+1,'#613d3a');line(ax,ay,qx,qy,brass);
       fill([...point(.12,0),...point(.72,-3),...point(.77,0),...point(.72,3)],'#952037',ink);
       line(...point(.14,0),...point(.71,-1),'#ec4b3c');
       line(...point(.43,-1),...point(.43,1),wine);
       line(qx,qy,hx-1,hy+2,brass);line(hx-1,hy+2,hx+1,hy,bone);line(hx+1,hy,hx+1,hy-1,bone)
    }
 }
 function entryProp(g,s,t,o,d,x,y,id){
    const {box,dot,line,edge,oval,disc,fill,halo,gradient}=pen(g);
    if(id==='sunGutter31'){gutter(g,s,t,o);return true}
    if(id==='sunCan31'){
       oval(x,y-2,14,3,'#110f1f');box(x-11,y-20,22,18,'#1f1b2c');
       for(let i=-1;i<=1;i++){
          const z=x+7*i,j=y-34-3*i;
          if(i===1&&(d.can31||d.sun))continue;
          line(z,y-11,z+3*i,j,ink);line(z+1,y-11,z+1+3*i,j,'#95846f');
          edge([z+3*i-4,j+3,z+3*i-4,j,z+3*i-2,j-2,z+3*i+1,j-2,z+3*i+2,j+1,z+3*i+1,j+4],i===1?'#ffd481':'#938096');
          fill([z,y-13,z+3*i-3,j+5,z+3*i+4,j+7],i===1?'#b3253b':'#4b405d',ink);
          line(z+1,y-20,z+3*i+1,j+8,i===1?'#ff6552':'#856b80');
          if(i===1)halo(z,j+6,19,'#ff9a5839')
       }
       box(x-12,y-18,25,4,ink);box(x-11,y-18,23,1,brass);
       for(let i=-10;i<12;i+=4)box(x+i,y-16,2,14,'#845044');
       line(x-11,y-5,x+11,y-5,brass);line(x-11,y-2,x+11,y-2,'#572732');return true
    }
    if(id==='sunDrawing31'){
       box(x-27,y-40,55,40,ink);box(x-26,y-39,53,38,'#704038');box(x-24,y-37,49,34,'#d2ad8a');
       for(let i=0;i<12;i++)line(x-20+4*i,y-36+(i*7)%11,x-22+4*i,y-31+(i*7)%11,'#8c7a7e');
       if(d.sun||d.fare31){disc(x+10,y-20,7,'#d0703d');fill([x-23,y-11,x-1,y-14,x+24,y-10,x+24,y-4,x-23,y-4],'#68404d');fill([x-15,y-8,x-11,y-12,x-6,y-8],'#be3032')}
       else{
          fill([x-18,y-24,x-11,y-32,x-3,y-34,x+8,y-32,x+15,y-24],red);
          line(x-4,y-30,x-4,y-12,wine);
          for(let [z,h] of [[x-9,y-21],[x+6,y-17]]){
             disc(z,h,3,wine);disc(z,h+1,2,'#d98567');
             line(z-1,h,z+1,h,wine);fill([z,h+2,z-4,y-8,z+4,y-8],z<x?'#57314d':'#575576');
             for(let i of [-1,1])line(z+i*2,y-8,z+i*2,y-6,wine)
          }
          edge([x-9,y-16,x-2,y-12,x+6,y-14],wine)
       }
       dot(x-23,y-36,bone);dot(x+23,y-36,bone);halo(x,y-19,38,'#fcc56726');return true
    }
    if(id==='sunLocker31'){
       box(x-31,y-60,62,60,ink);
       for(let j=0;j<3;j++)for(let i=0;i<2;i++){
          const a=x-28+i*28,b=y-57+18*j;
          box(a,b,26,18,'#684032');box(a+1,b+1,24,15,'#261b22');box(a,b+16,26,1,'#ac6741');
          if(i||j!==1)for(let k of [5,14]){
            const z=a+k+3,r=b+13;
            oval(z,r,4,1,'#0c0914');box(z-3,r-5,6,5,j===0?'#533337':'#413a4c');oval(z,r-5,3,1,'#725043');
            box(z-2,r-5,4,1,'#120c19');box(z-1,r-3,3,1,'#d89964');box(z-3,r-1,6,1,j===2?'#816e6a':'#9f603f')
          }else{
            if(d.sun||d.fare31){boot(g,a+8,b+14);boot(g,a+17,b+14)}
            disc(a+3,b+4,2,bone);dot(a+3,b+4,'#ad5935')
          }
       }
       box(x-30,y-60,60,3,'#b17948');box(x-30,y-3,60,2,'#543134');return true
    }
    return false
 }
 function farView(g,i,clear){
    const {box,fill,gradient,disc,line,dot,oval,rand,halo}=pen(g);
    box(0,0,128,76,gradient(0,0,0,76,clear?['#4c2850','#e56d50','#ffbc62','#734338']:['#211b36','#693754','#c85b55','#fe9c52','#412d4a']));
    if(i===1){disc(87,47,10,'#ffe99b');halo(87,47,38,'#ffcc607f')}
    for(let j=0;j<37;j++)box(rand()*104,rand()*48,5+rand()*24,1,'#ffeaad26');
    for(let j=0;j<3;j++)for(let a=0;a<128;a++){
       const u=43+sin((i*147+a)/23)*4+sin((i*147+a)/9)*1.5+8*j+rand()*3;
       box(a,u,1,76-u,['#784058','#4b3048','#292032'][j])
    }
    if(i!==1){
      const x=i===0?46:92;
      line(x,32,x+3,76,ink);line(x+1,33,x+4,76,ink);
      for(let j=0;j<24;j++){
        const a=x-36+rand()*69,b=21+rand()*18;
        line(x+1,50,a,b,'#291931');
        for(let k=0;k<8;k++)oval(a+rand()*11,b+rand()*10,2+rand()*6,2+rand()*4,'#2e1c35ad')
      }
    }
    for(let j=0;j<26;j++){
       const u=j*5;line(u,57,u,76,ink);dot(u,56,'#773845')
    }
    for(let z of [58,63,73])line(0,z,128,z,'#24182b')
 }
 function pane(g,s,t,x,y,i,clear){
    const {box,fill,gradient,line,dot,oval,rand,halo}=pen(g);
    g.drawImage(tile(g,'rainView31'+i+'-'+clear,128,76,b=>farView(b,i,clear)),x-64,y-79);
    if(!clear){
       if(s.dusk.under31){
          // 戸の中の影が、水に映る影より一歩だけ先に動く。
          let a=x+R(19*sin(t*.98+i)),q=y-7;
          if(abs(s.kids[0].x-x)<83)a=x+R((s.kids[0].x-x)*.4);
          const v=t-(s.sunKnock31??-5);
          if(v<1.1){
             let z=a+12;
             oval(z,q-12,4,4,'#2b1a26');
             for(let h=0;h<4;h++)line(z-4+h*2,q-12,z-4+h*2,q-18-(h%2)*2,ink)
          }
          box(a-4,q-13,9,13,ink);oval(a,q-17,6,7,ink);
          umbrella(g,a+2,q-15,0,true)
       }
       rain(g,x-61,y-78,122,68,t,48,true)
    }
    box(x-68,y-83,137,4,ink);box(x-68,y-82,137,1,'#945652');
    for(let z of [-64,-33,0,33,64]){
       box(x+z-2,y-79,5,77,'#190e20');box(x+z-1,y-78,1,75,'#74484a')
    }
    for(let z of [-63,-21,-5]){
       box(x-65,y+z,131,3,ink);box(x-65,y+z,131,1,'#6e3940')
    }
    box(x-68,y-4,137,5,'#1e101e');box(x-66,y-4,133,1,'#bd7350');halo(x,y-25,90,'#ef743526')
 }
 function puddle(g,img,s,t,i,clear){
    const [x,y,w,h]=pools[i],{dot,line,oval,box,gradient,halo,rand}=pen(g),p=s.kids[0];
    g.save();g.beginPath();
    for(let [l,a,r,b] of House.rooms.sunPorch31.zones)g.rect(l+7,a+2,r-l-14,b-a-9);
    g.clip();
    for(let j=-h;j<=h;j++){
       const z=R(w*sqrt(max(0,1-j*j/(h*h)))),a=R(2*sin(j*.39)+1.6*cos(j+2*i)),b=R(2*sin(j*.45)+1.8*sin(j+i));
       box(x-z-3+a,y+j,2*z+6+b-a,1,'#0b0f22');
       box(x-z-1+a,y+j,2*z+2+b-a,1,clear?'#492e44':'#213248');
       if(j%2===0)dot(x+z+b,y+j,'#7494a7');
       const rip=R(1.4*sin(j*1.06+t*3)+1.5*cos(j*.47-i*3+t*2.3));
       for(let k=-2;k<2;k++){
         const begin=max(x-z+a,x+k*27+3+rip),end=min(x+z+b,x+k*27+26+rip);
         if(begin>=end||abs(j+3)<2||abs(j-27)<1)continue;
         let c=j<-11?'#372a3e':j<-2?'#59374a':j<11?'#9d5354':j<29?'#6a3a52':'#3c304b';
         if(i===1&&j>-4&&j<16&&k===0)c='#d58457';
         box(begin,y+j,end-begin,1,c);
         if(j%6===0)box(begin,y+j,min(1+rand()*14,end-begin),1,'#ffd4b120')
       }
    }
    // 水面に映る姿だけが遅れて止まる。
    const near=hit(p.x,p.y,pools[i]);
    if(near<1.66&&s.fx?.kind!=='sink31'){
       g.save();g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.clip();
       const k=s.dusk.under31?2:1;
       for(let j=0;j<k;j++){
           const xx=R(p.x+j*12),yy=R(p.y)+2;
           g.save();g.translate(xx,yy);g.scale(1,-1);
           const row={up:3,down:0,left:1,right:2}[p.dir],col=[0,1,2,1][Math.floor(t*6)%4];
           g.globalAlpha=j?.72:.41;
           g.drawImage(img.akari,col*32,row*32,32,32,-16,-31,32,32);g.restore()
       }
       g.restore()
    }
    if(!clear){
       for(let j=0;j<7;j++){
          const a=rand()*6.28,b=rand()*.8,X=x+w*sin(a)*b,Y=y+h*cos(a)*b,u=(t*1.8+j*.247)%1;
          box(X-4*u,Y,8*u,1,u>.7?'#8091b061':'#b7d7f48c')
       }
    }
    if(s.dusk.under31&&!clear){
       const danger=s.puddle31===i||s.fx?.kind==='sink31'&&near<1.6;
       const prey=range(1.5-sqrt(near)*.65),waking=range((s.wet31||0)*3);
       const px=R(x+(p.x-x)*.35*prey+4*sin(t*1.1+i)),py=R(y-4+(p.y-y)*.24*prey+3*cos(t+i));
       // 窓に立っているひとと同じ傘。見上げたときだけ水面と視線が合う。
       const dark='#0b0a19',edge='#271629',a=R(5*sin(t+i*2));
       g.save();
       g.globalAlpha=.7+.3*prey;
       for(let k=0;k<26;k++){
          const j=k-3,XX=px+R(2*sin(.4*k+t));
          const w=R(k<4?9:5+9*(k/26));
          box(XX-w,py+j,2*w,1,k%8===0?'#1e1a2c':dark);
          if(k%3===0)box(XX-w+2,py+j,2+w,1,'#65314d55');
          if(k%6===0)box(XX+w-4,py+j,8,1,'#a4565766')
       }
       oval(px,py-9,9,11,dark);box(px-9,py-9,18,9,dark);
       for(let z=0;z<7;z++)line(px-10+3*z,py-7,px-13+4*z+a,py+9+(z*3)%5,dark);
       for(let j=0;j<5;j++)box(px-14+4*j,py-10+5*j,j*3+4,1,'#9c5c6975');
       if(danger||prey>.75){
          line(px-5,py-10,px-3,py-10,'#ffe1ae');dot(px+3,py-10,'#ffe1ae');
          if(danger)for(let k=0;k<4;k++)box(px-4+k*2,py-6,1,1,'#a0706e')
       }
       if(!danger)umbrella(g,px+5+a,py-10,0,false);
       g.restore();
    }
    g.restore()
 }
 function sun(g,x,y,t){
    const {halo,fill,dot,line,disc}=pen(g);
    halo(x,y,24,'#ffbb6278');
    fill(starPoints(x,y,10,.59,10),'#f8a43e','#6e3b29');
    disc(x,y,5,'#ffce48');disc(x-1,y-1,3,'#fff89e');dot(x-2,y-3,'#fffede');
    const k=1+Math.pow(max(0,cos(t*5)),4)*3;
    line(x-4-k,y-5,x-4+k,y-5,bone);line(x-4,y-5-k,x-4,y-5+k,'#ffffff')
 }
 function gate(g,s,t,x,y,clear){
    const {box,fill,gradient,line,dot,oval,rand,halo}=pen(g),u=s.fx?.kind==='home31'?s.fx.u:clear?1:0;
    box(x-47,y-86,95,86,ink);
    box(x-45,y-85,91,83,'#774334');box(x-43,y-83,87,81,ink);
    box(x-39,y-80,79,76,gradient(0,y-80,0,y-4,['#552e49','#da754a','#ffc25f','#f99862']));
    for(let i=0;i<120;i++)box(x-38+rand()*75,y-78+rand()*68,1,1+rand()*6,'#ffe5aa39');
    if(u>.36){
       const a=x+R(10*sin(u*8)),b=y-9-R(16*smooth(u,.46,.8));
       g.save();g.globalAlpha=1-smooth(u,.64,.87);
       for(let i=0;i<2;i++){
          const q=a+i*11,H=i?13:21;
          oval(q,b-H,4,4,'#53222a');fill([q-2,b-H+3,q+2,b-H+3,q+4,b-5,q-4,b-5],'#53222a');
          for(let k of [-1,1])box(q+k*2,b-5,2,5,'#53222a')
       }
       umbrella(g,a+6,b-18,1,true);g.restore()
    }
    for(let k of [-1,1]){
       const a=x+k*(18+R(9*sin(PI*smooth(u,.34,.77))));
       for(let j of [-19,0,19])box(a+j-1,y-80,3,79,'#391f2d');
       for(let j of [-65,-23])box(a-18,y+j,37,3,ink);
       box(a-18,y-20,37,18,'#4f2630');box(a-16,y-18,33,13,ink);box(a-15,y-17,31,11,'#754134');
       box(a-k*14,y-32,3,9,ink);box(a-k*14,y-32,1,7,brass)
    }
    if(u<.73)sun(g,x,y-63,t);
    else if(!clear&&!s.dusk.sun)sun(g,x,y-63+R(63*smooth(u,.73,.85)),t);
    halo(x,y-25,74,'#ff9f3a40')
 }
 function prop(g,img,s,t,o){
    const {x,y,id}=o,d=s.dusk;
    if(!id.startsWith('sun'))return false;
    if(s.room==='time25')return entryProp(g,s,t,o,d,x,y,id);
    if(s.room!=='sunPorch31')return false;
    const {box,dot,line,edge,oval,disc,fill,halo,gradient}=pen(g),clear=d.fare31||d.sun;
    if(id.startsWith('sunRain31'))pane(g,s,t,x,y,+id.slice(-1),clear);
    else if(id.startsWith('sunPool31'))puddle(g,img,s,t,+id.slice(-1),clear);
    else if(id==='sunGate31')gate(g,s,t,x,y,clear);
    else if(id==='sunAwning31'){
       box(x-34,y-70,68,67,ink);box(x-33,y-68,66,65,gradient(x,y-67,x,y-5,['#23223e','#644049','#23152a']));
       for(let i=-3;i<=3;i++)line(x+i*10,y-67,x+i*10,y-5,'#190f1b');
       for(let i of [-1,1]){
          box(x+i*32-3,y-72,7,69,'#251323');box(x+i*32-2,y-69,2,64,'#935447');
          box(x+i*32-5,y-9,11,5,ink);box(x+i*32-4,y-9,8,1,brass)
       }
       fill([x-41,y-64,x-33,y-87,x+32,y-87,x+41,y-64],'#43273b',ink);
       for(let i=-4;i<=4;i++){
          const a=x+8*i,b=x+9*i;
          fill([a-4,y-85,a+3,y-85,b+4,y-65,b+3,y-62,b-2,y-62,b-4,y-65],i%2?'#663037':'#91403c',ink);
          line(b-2,y-63,b+3,y-63,brass)
       }
       box(x-36,y-88,73,3,brass);box(x-35,y-89,71,2,ink);
       line(x-15,y-61,x-15,y-45,brass);box(x-19,y-45,9,12,ink);box(x-17,y-44,5,8,'#f19558');
       box(x-16,y-43,3,6,bone);halo(x-15,y-40,31,'#f9973682')
    }
    else if(id==='sunPrint31'){
       for(let j=0;j<7;j++){
          const a=x+(j%2?3:-4)-j*7,b=y+j*4+5;
          oval(a,b,j%2?3:2,3,j%2?'#4d3143':'#614052');line(a-2,b,a+2,b,'#241326')
       }
       if(clear||d.under31)return true;
       // 濡れたひさしの下で、輪郭がかすかな雨しずくになって落ちる。
       const z31=R(2*sin(t*2));line(x-7,y-18+z31,x+3,y-19+z31,'#f8888755');
       const z=s.fx?.kind==='boots31'?s.fx.u:0,hop=j=>R(max(0,sin((z-.1+j*.2)*13))*3);
       const v=t-(s.stamp31??-8);
       boot(g,x+5,y-(v<.5?R(4*sin(2*PI*v)):0)-hop(0),1);
       if(d.paired31)boot(g,x-5,y-hop(1),-1);else{
          oval(x-5,y-1,2,3,'#b6715f');
          for(let i=0;i<3;i++)dot(x-7+i*2,y-5,'#b6715f')
       }
       halo(x,y-5,20,'#f48a4b33')
    }else return false;
    return true
 }
 function over(g,img,s,t,m,left,top){
    const {box,dot,line,edge,oval,disc,fill,halo,gradient}=pen(g),d=s.dusk,p=s.kids[0];
    if(m.key==='time25'){
       if(!d.can31&&!d.sun){
          halo(295,90,12,'#ff88636f');line(294,90,296,84,'#ff5f38');line(296,84,298,87,'#ff9161')
       }
       halo(288,94,71,'#ffe9a121');halo(318,216,40,'#8fc9fe15');
       return
    }
    if(m.key!=='sunPorch31')return;
    const fx=s.fx,u=fx?.u||0,clear=d.fare31||d.sun;
    g.save();g.beginPath();
    for(let [l,a,r,b] of m.zones)g.rect(l+6,a,r-l-12,b-a-5);
    g.clip();
    if(!clear){
       for(let k=0;k<3;k++)rain(g,pools[k][0]-48,98,99,105,t+k,30,true)
    }
    for(let j of [52,76,99]){
       fill([j,97,j+19,97,j+42,177,j+23,177],'#ff993820');
       fill([j+24,180,j+44,180,j+46,190,j+27,190],'#ff995919')
    }
    g.restore();
    if(clear){
       if(!d.sun)sun(g,82,99,t);
       return
    }
    if(!d.under31){
        halo(659,162,30,'#ffb06338');
        for(let x of [664,...(d.paired31?[654]:[])]){
           const a=R(2+sin(t*4));line(x-a,161,x+a,161,'#ffd796');dot(x,160,'#ffeec4')
        }
    }
    if(fx?.kind==='lead31'&&u>.72&&u<.86)box(left,top,416,312,'#c3d9ff1c');
    if(d.under31){
       const arr=s.bootPath31||[],last=arr[arr.length-1]||p;
       let x=last.x,y=last.y;
       if(fx?.kind==='lead31'){x=659+(x-659)*smooth(u,.1,.89);y=171+(y-171)*smooth(u,.1,.89)}
       if(fx?.kind==='snag31'){
          x=fx.x;y=fx.y;
          const v=smooth(u,.08,.48);
          x+=(p.x-fx.x)*(1-v);y+=(p.y-fx.y)*(1-v)
       }
       // 影になると足音が一人分だけ増える。傘の端を小さな手が握っている。
       if(fx?.kind!=='sink31'){
          g.save();g.globalAlpha=.43;
          oval(x,y-20,7,7,ink);fill([x-4,y-16,x+4,y-16,x+8,y-6,x-8,y-6],ink);
          line(x,y-13,p.x+(p.x<x?7:-7),p.y-12,ink);
          g.restore()
       }
       for(let j of [-1,1]){
          const h=p.go?R(max(0,j*sin(p.distance*.3))*3):0;
          boot(g,x+j*4,y-h,p.dir==='left'?-1:1)
       }
       if(s.wet31>.06&&s.puddle31!=null){
          for(let j of [-1,1]){
             const a=p.x+j*6,b=p.y;
             oval(a,b-2,4,3,'#291726');
             for(let k=-2;k<3;k++){box(a+k,b-7+abs(k),1,5,'#150d1e');dot(a+k,b-7+abs(k),'#faaf93')}
          }
          halo(p.x,p.y-3,21,'#f6343a4f')
       }
    }
    if(fx?.kind==='home31'){
       const q=smooth(u,.03,.45);
       if(u<.43)for(let k of [-1,1])boot(g,p.x+8+q*(82-p.x-8)+k*4,p.y-q*(p.y-94)-R(max(0,k*sin(u*39))*4),1);
       if(u<.44)umbrella(g,p.x+8+q*(82-p.x-8),p.y-20-q*(p.y-98));
       return
    }
    if(fx?.kind==='sink31'){
       const a=R(p.x),b=R(p.y),v=smooth(u,.13,.57);
       const wave=sin(v*PI),h=R(v*31);
       oval(a,b,13+12*wave,3+4*wave,'#0d0d1e');
       g.save();g.translate(a,b);
       for(let j=0;j<31-h;j++){
          const dx=R((1-j/32)*sin(j*.47+u*31)*4*wave),Y=h-j;
          g.drawImage(img.akari,32,30-h-j,32,1,dx-16,-j,32,1)
       }
       for(let j=0;j<19&&j<31-h;j++){
          const k=R((1-j/19)*cos(j*2+u*18)*4);
          g.globalAlpha=.48*(1-v);
          g.drawImage(img.akari,32,30-h-j,32,1,k-16,j,32,1)
       }
       g.restore();
       for(const z of [-1,1]){
          const x=a+z*R(6+9*wave);
          for(let h=0;h<4;h++)line(x+h*z,b,x+2*z+h*z,b-R((7-h)*wave),'#c28976');
          line(x-8,b,x+7,b,'#5b4761');line(x-4,b+2,x+4,b+2,'#965e6e')
       }
       g.save();g.translate(a+R(17*v),b-22+R(22*v));g.rotate(v*2);
       umbrella(g,0,0);g.restore();
       g.save();g.globalAlpha=smooth(u,.7,.97);box(left,top,416,312,ink);g.restore();return
    }
    if(d.raised31){
      const dx=d.under31&&s.bootPath31?(s.bootPath31[s.bootPath31.length-1]?.x-p.x||0)*.42:3;
      umbrella(g,R(p.x+dx),R(p.y-21+(p.go?sin(p.distance*.4):0)))
    }
 }
 function board(){}
 return {prop,over,board,poolAt}
})();
