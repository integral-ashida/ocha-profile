'use strict';
// 外から見上げる窓。人物、影、窓桟、反射を別々に描き、カメラと打音を同期させる。
const Finale=(()=>{
 const W=416,H=312, frames=new WeakMap(), {round:R,abs:A,sin:S,cos:C,PI}=Math;
 const sat=x=>Math.min(1,Math.max(0,x)),ease=(x,a=0,b=1)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};
 const mix=(x,y,k)=>x+(y-x)*k;
 function init(img,create){
   const make=(w,h)=>{let c=create(w,h).getContext('2d');c.imageSmoothingEnabled=false;return c};
   const v=make(W,H);
   function box(g,col,x,y,w=1,h=1){
     g.fillStyle=col;g.fillRect(R(x),R(y),R(w),R(h))
   }
   const blend=(g,col,x=0,y=0,w=W,h=H)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
   function glow(g,x,y,r,c,sy=1){
     g.save();g.translate(x,y);g.scale(1,sy);
     const a=g.createRadialGradient(0,0,0,0,0,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');
     blend(g,a,-r,-r,r*2,r*2);g.restore()
   }
   // ピクセルの輪郭。細い影もスムージングなしで塗る。
   function tools(g){
     const dot=(col,x,y,w,h)=>box(g,col,x,y,w,h);
     function line(col,p,w=1){
       g.fillStyle=col;const d=(w-1)>>1;
       for(let j=2;j<p.length;j+=2){
         const a=p[j-2],b=p[j-1],x=p[j],y=p[j+1],n=Math.max(1,Math.ceil(Math.max(A(a-x),A(b-y))));
         for(let i=0;i<=n;i++)g.fillRect(R(mix(a,x,i/n))-d,R(mix(b,y,i/n))-d,w,w)
       }
     }
     function poly(col,p){
       let max=-1000,min=1000;
       for(let i=1;i<p.length;i+=2){min=Math.min(min,p[i]);max=Math.max(max,p[i])}
       g.fillStyle=col;
       const a=[];
       for(let y=Math.ceil(min);y<max;y++){
         a.length=0;
         for(let j=0,k=p.length-2;j<p.length;k=j,j+=2){
           let b=p[k+1],d=p[j+1];
           if((b<=y&&d>y)||(b>y&&d<=y))a.push(R(mix(p[k],p[j],(y-b)/(d-b))))
         }
         a.sort((x,y)=>x-y);
         for(let i=1;i<a.length;i+=2)g.fillRect(a[i-1],y,Math.max(1,a[i]-a[i-1]),1)
       }
     }
     function oval(col,x,y,w,h){
       g.fillStyle=col;
       for(let f=-Math.ceil(h);f<=h;f++){
         let d=R(Math.sqrt(Math.max(0,1-f*f/(h*h)))*w);g.fillRect(R(x)-d,R(y)+f,d*2+1,1)
       }
     }
     return {poly,line,dot,oval}
   }
   // 二階の窓一枚は庭の原画で１４３×１２０。最後までこの枠から出ない。
   const pane=make(143,120),room=make(143,120),surface=make(143,120);
   function prepare(){
     const {poly:p,line:l,dot:d}=tools(room);
     blend(room,'#151321',0,0,143,120);
     glow(room,88,73,97,'#b96541b8',.79);glow(room,80,100,57,'#e4733f99',.95);
     // 反対側の壁。西の窓を通った光が四角く差し込む。
     for(let i=0;i<3;i++)for(let j=0;j<3;j++){
       let x=33+i*29,y=55+j*24-9*i;
       p('#f8974c44',[x,y,x+26,y-8,x+26,y+14,x,y+22])
     }
     d('#38233359',0,101,143,1);d('#361a284f',0,103,143,5);
     for(let i=6;i<143;i+=7)d('#3522382a',i,0,1,120);
     const salt=room.createLinearGradient(0,0,0,120);
     salt.addColorStop(0,'#211122e9');salt.addColorStop(.52,'#21102350');salt.addColorStop(1,'#0c0c16ac');
     blend(room,salt,0,0,143,120);
     const F=tools(surface),rect=F.dot,segment=F.line;
     // ガラスに山際と梢を映し、人物より手前に置く。
     const sky=surface.createLinearGradient(0,0,0,120);
     sky.addColorStop(0,'#654053e4');sky.addColorStop(.29,'#ea775f70');sky.addColorStop(.55,'#743a431b');sky.addColorStop(1,'#25203d48');
     blend(surface,sky,0,0,143,120);
     for(let n=0;n<12;n++){
        const x=7*n-2,y=46+Math.round(S(n*8)*2);
        F.poly('#45243351',[x-1,y+2,x+4,y-1,x+9,y-2,x+13,y+1,x+9,y+6,x+6,y+7])
     }
     for(let i=0;i<18;i++){
       let x=124-i*3,y=i*5;
       segment('#251b3330',[x+9,y-10,x-5,y+5],2);
       if(i%3===0)segment('#251b3330',[x,y,x+18,y-15,x+32,y-13],1);
       for(let j=0;j<7;j++){
         let u=x+R(18*S(91*j+i))+9,v=y+R(12*C(98*i+j));
         F.poly('#19182826',[u,v,u+5,v-2,u+1,v+1,u-1,v+1])
       }
     }
     for(let n=0;n<73;n++){
       const x=(n*191+27)%143,y=(n*37+8)%120;
       rect('#ffdcaa23',x,y,1,1);
       if(n%9===0)segment('#fff3df1c',[x,y,x-2,y+6])
     }
     F.poly('#fcd9a310',[15,120,67,0,70,0,21,120]);
     F.poly('#ffd0ac0d',[64,120,115,0,124,0,82,120]);
     for(let i=0;i<2;i++){
       surface.save();if(i){surface.translate(143,0);surface.scale(-1,1)}
       const r=i?34:35;
       F.poly('#352532',[0,0,r,0,r-2,21,r-5,35,r-11,60,r-22,81,r-29,90,r-22,120,0,120]);
       F.poly('#83625e',[1,0,r-2,0,r-6,21,r-9,35,r-16,60,8,79,5,91,9,120,0,120]);
       for(let j=0;j<5;j++){
         const x=r-5-j*6,y=89;
         segment('#492e3a',[x-3,0,x-5,14,x*.67,46,x*.31,73,3,y],4);
         segment('#a48169',[x,0,x-3,20,x*.69,46,x*.35,73,3,y],1);
         segment('#e6876645',[x-1,0,x-4,20,x*.72,46,x*.35,73,3,y],2)
       }
       segment('#c88f6e',[r,0,r-3,26,r-7,43,r-12,60,r-23,80,r-29,89,r-22,120],1);
       segment('#67404c',[6,92,7,105,9,120],2);
       rect('#e59b64',1,90,5,1);rect('#4a2c37',2,91,5,1);
       surface.restore()
     }
     // 原画と同じ位置の窓桟。長い柱を一本だけ手前へ。
     for(let x of [0,39,72,104,142]){
       rect('#0d0a12a6',x-3,0,5,120);rect('#180f1d',x-1,0,3,120);
       rect('#73413b',x,0,1,120);rect('#b77752',x+1,0,1,120);
       for(let i=0;i<7;i++)rect('#3320319c',x+1,(i*47+3*x)%120,1,6)
     }
     for(let y of [0,30,60,90,119]){
       rect('#19101ae9',0,y-1,143,4);rect('#95543e',0,y-1,143,1);rect('#52343a',0,y,143,1);
       for(let x of [0,39,72,104,142]){
         rect('#190f1c',x-1,y-1,1,3);rect('#724139',x,y-1,1,2);rect('#b46b4f',x+1,y-1,1,2)
       }
       for(let i=0;i<16;i++)rect('#eb904e5a',(i*31+y)%143,y-1,4,1)
     }
   }
   prepare();
   // 吐息の曇りは静止した層。指で拭った部分だけを、そのフレームの時刻から復元する。
   const mist=make(143,120),breath=make(143,120);
   {
     glow(mist,60,77,67,'#95898aeb',.79);
     glow(mist,54,78,48,'#ae9f9be3',.77);
     glow(mist,79,75,36,'#877b837c',1.03);
     const {dot:d}=tools(mist);
     for(let j=0;j<630;j++){
       const x=R(63+S(51*j)*52*C(j*31.1)),y=R(75+C(j*93.74)*41);
       if((x-60)**2/3000+(y-77)**2/1850>1)continue;
       d(j%3?'#423a5213':'#ffefdd21',x,y,1,j%15?1:3);
       if(j%35===0){d('#3a284326',x,y,1,6);d('#f9d0b14e',x,y+6)}
     }
   }
   // 画面左の赤い髪留めと丸襟。夕日が当たるのは髪の片側まで。
   const portrait=make(143,120);
   function drawChild(g){
     const {line:l,dot:d,poly:p}=tools(g);
     const ink='#190f1b',lock='#402426',front='#5a3029',lit='#9f5432',rim='#c97744';
     // 後ろ髪
     p(ink,[35,89,38,83,37,70,39,61,44,55,50,52,59,51,66,54,72,59,76,67,77,81,80,88,84,89,81,92,77,92,79,96,71,100,43,99,34,96,36,92,32,92]);
     p(lock,[38,88,41,79,41,70,51,55,63,54,73,62,75,76,77,85,80,91,73,90,75,96,53,91,40,96,36,94,43,89]);
     // 肩、半袖、襟元
     p(ink,[36,119,39,100,44,95,52,92,53,86,62,86,63,92,72,95,79,102,81,120]);
     p('#876666',[39,120,41,102,45,97,54,93,60,93,72,96,76,104,74,120]);
     p('#b89e84',[43,119,43,102,49,96,61,93,73,97,76,104,70,106,71,119]);
     p('#795556',[44,108,47,104,49,115,53,110,52,116,57,117,46,118]);
     p('#e7a564',[65,96,70,96,76,100,78,106,73,103]);
     p('#53313b',[52,89,62,88,63,96,58,100,52,96]);
     p('#794644',[53,88,61,88,62,96,57,98,54,95]);
     l('#573644',[47,96,50,101,55,102,57,99,58,118]);
     l('#704247',[57,99,61,102,65,101,68,95]);
     p('#ccad88',[48,96,52,92,57,99,55,101,51,100]);
     p('#dec49b',[58,99,63,93,67,95,65,99,62,101]);
     for(let y of [105,111]){d('#553341',59,y,2,2);d('#ffe7b4',59,y)}
     d('#562335',45,116,25,5);d('#903336',46,116,20,1);
     // 首もとまで暗く、窓の外を見る。
     p('#6a3a37',[44,75,46,67,55,64,65,65,71,78,68,87,61,92,54,92,47,87]);
     p('#ad6a4f',[45,76,52,70,58,69,67,68,69,79,68,86,62,90,56,91,50,88]);
     p('#d9905b',[65,71,69,74,70,81,67,87,62,89,65,84]);
     p('#8c4541',[46,76,48,70,62,66,66,67,64,78,60,75,55,78,56,75,50,79,51,75]);
     d('#834542',56,84,2);d('#703537',56,88,3);
     d('#fdb975',66,83,1,2);
     // 前髪、耳の下の外はね
     p(front,[39,70,40,62,47,55,55,53,63,54,70,59,74,65,75,80,78,89,73,86,72,90,74,94,70,93,67,89,70,84,68,78,64,73,63,68,58,73,53,75,55,70,48,75,45,79,46,85,49,90,47,95,41,97,44,92,40,94,37,94,43,88,41,79]);
     p('#5b302a',[39,67,44,58,50,55,63,54,72,62,75,73,70,64,69,67,62,62,63,65,54,62,57,64,51,65,48,68,47,65,41,71]);
     p(lit,[47,57,53,54,60,54,65,56,57,56,58,58,53,57,47,61]);
     l(rim,[58,52,63,53,69,57,74,64,76,71,76,81,79,87,82,89]);
     l('#82422d',[65,59,71,65,73,75,72,80,74,85],2);
     l(lit,[70,86,70,89,72,92,76,93]);
     l('#1d131f',[65,68,67,74,70,77,71,82]);
     l('#211320',[42,80,42,86,39,90,35,90]);
     l('#211320',[46,87,47,92,46,94,43,95]);
     l('#724133',[43,75,47,70,50,69,54,65]);
     l('#643124',[54,73,58,71,61,68]);
     // 耳の下に残る外はねとブラウスの丸い襟。髪留めは前髪に埋もれる大きさに留める。
     p('#482327',[44,82,46,89,43,96,39,99,35,97,39,96,36,94,42,93]);
     l('#8e4d35',[41,83,43,90,41,93,38,95]);l('#ae5c36',[71,92,75,96,80,95]);
     l('#4b2529',[43,66,47,68],3);l('#b8372b',[43,66,47,68],2);d('#ed8254',44,66,2);
     p('#d5b38c',[48,96,52,94,57,99,53,101,51,100]);
     p('#d8af87',[58,99,63,94,67,96,64,101,61,101]);
     for(const y of [105,111]){d('#714344',59,y,2,2);d('#f1ca95',59,y)}
   }
   drawChild(portrait);
   function swipe(t){
     const out=ease(t,2.92,3.45),across=ease(t,3.45,4.53);
     const x=R(80-35*out+38*across);
     const y=R(116-43*out+2*S(PI*across)+3*across+3*ease(t,4.59,5.35));
     return {x,y}
   }
   let lastStroke=-1;
   function glass(g,t){
     const count=Math.floor(64*sat((t-3.37)/1.16));
     if(count===lastStroke)return;
     lastStroke=count;
     g.clearRect(0,0,143,120);g.save();g.globalAlpha=.92;g.drawImage(mist.canvas,0,0);g.restore();
     const {oval:o}=tools(g);
     if(!count)return;
     g.save();g.globalCompositeOperation='destination-out';
     for(let n=0;n<=count;n++){
       const time=3.37+1.16*n/64;
       const {x,y}=swipe(time);
       o('#00000026',x,y+2,6,10);o('#0000007a',x,y+4,4,7);
       o('#0000000f',x,y+10,3,4);
       if(n%17)o('#00000085',x,y-7,1,1);
     }
     if(count>53){
       const {x,y}=swipe(4.53);
       o('#00000070',x,y,6,9)
     }
     g.restore()
   }
   function hand(g,t){
     const {line:l,dot:d,poly:p}=tools(g);
     const {x,y}=swipe(t);
     const tap=R(3*(ease(t,5.28,5.57)-ease(t,5.57,5.63)));
     const ink='#240f1d',pink='#bd7656',shade='#713b3a';
     // 指先を置いたまま、手の甲を一度だけ浮かせる。
     const ax=R((x+77)*.5),ay=y+20;
     p(ink,[x-5,y+4,x+4,y+3,ax+5,ay,80,113,72,114,ax-5,ay+2]);
     p(shade,[x-3,y+3,x+3,y+3,ax+4,ay,78,112,73,113,ax-4,ay]);
     p(pink,[x+1,y+6,x+3,y+5,ax+4,ay,78,112,75,113,ax,ay]);
     g.save();g.translate(x,y);
     p(ink,[-5,-2,4,-3,5,2,3,7,-2,8,-5,4]);
     for(const [u,v,w,z] of [[-4,1,-5,-4],[-2,0,-3,-6],[0,-1,0,-7],[2,0,2,-6],[3,3,6,0]]){
       const finger=[u,v,w,z+tap];
       l(ink,finger,3);l('#a15f4d',finger,2);d('#e19a6f',w,z+tap,1,2)
     }
     p('#a15949',[-4,-2,3,-2,4,2,2,7,-2,7,-4,3]);
     p('#cc8061',[-4,-2,3,-2,3,1,1,2,0,5,-3,4]);
     l(shade,[0,3,1,1,3,0]);d('#ea9966',3,3,1,2);
     g.restore()
   }
   function behind(t){
     pane.drawImage(room.canvas,0,0);
     const slide=R(ease(t,3.37,4.55)),rise=R(2*(1-ease(t,3.05,4.24)));
     pane.drawImage(portrait.canvas,slide,rise);
     const {line:l,dot:d}=tools(pane);
     for(let x of [51,62]){
       const a=x+slide,b=78+rise;
       const q=t<5.85?1:0;
       l('#6e3534',[a-2,b-2,a+1,b-3]);
       if(t>4.92&&t<5.09){l('#50232a',[a-2,b+2,a+1,b+2]);continue}
       d('#3c1d23',a-2,b,4);
       d('#291b21',a-1+q,b,2,5);d('#542830',a+q,b+4);
       d('#fad199',a-1+q,b+1);d('#e7a262',a+1,b+5);
     }
     hand(pane,t);
     glass(breath,t);
     pane.drawImage(breath.canvas,0,0);
     pane.drawImage(surface.canvas,0,0)
   }
   // 画面の明るさは日射と影で分け、窓ガラスにだけ遅れて光を残す。
   const dusk=make(1024,858);
   function grade(g,w,h,bright){
     if(bright){
       blend(g,'#ffc4530e',0,0,w,h);
       glow(g,w*.32,0,w*.76,'#fff4a130');
       return
     }
     g.save();
     const sky=g.createLinearGradient(0,0,w*.15,h);
     sky.addColorStop(0,'#ff9855');sky.addColorStop(.25,'#ef824f');sky.addColorStop(.65,'#9a5c6f');sky.addColorStop(1,'#514371');
     g.globalCompositeOperation='multiply';g.globalAlpha=.81;blend(g,sky,0,0,w,h);
     g.globalCompositeOperation='source-over';g.globalAlpha=1;blend(g,'#3e1b354c',0,0,w,h);
     const air=g.createLinearGradient(0,0,w*.06,h);
     air.addColorStop(0,'#ffa5669e');air.addColorStop(.32,'#ff663838');air.addColorStop(1,'#130d2a28');
     blend(g,air,0,0,w,h);glow(g,w*.71,h*.09,w*.42,'#ffaf4273');
     g.restore()
   }
   dusk.drawImage(img.garden,0,0);grade(dusk,1024,858,false);
   function dust(g,t,bright=false){
     const opacity=g.globalAlpha;
     for(let i=0;i<58;i++){
       const x=((73*i+9*t+12*S(t*.72+2*i))%442)-13,y=(39*i-5*t+3312+4*S(i+1.3*t))%328-8;
       g.globalAlpha=opacity*(.35+.35*C(i*3+t*2));box(g,bright?'#fffec5':'#ffca62',x,y,i%9?1:2,1)
     }g.globalAlpha=opacity
   }
   const beams=[false,true].map(bright=>{
     const g=make(W+24,H),{poly}=tools(g);
     for(let j=0;j<11;j++){
       const x=((j*83+76)%343)-105+2*S(j*1.7),k=j*19%25+3;
       poly(bright?'#ffec9411':'#ff974016',[x,0,x+k,0,x+196+k*1.15,312,x+183,312])
     }
     glow(g,86,0,260,bright?'#fff8a545':'#ffb3534a');
     return g.canvas
   });
   function rays(g,t,bright,force=1){
     g.save();g.globalAlpha=force*(.94+.06*S(t*.92));
     g.drawImage(beams[bright?1:0],R(S(t*.75)*4)-12,0);
     g.restore()
   }
   const shade=v.createRadialGradient(208,156,76,208,156,255);
   shade.addColorStop(0,'#17102200');shade.addColorStop(.62,'#0f0b2016');shade.addColorStop(1,'#080719a7');
   // 遠景を保ったまま、破風の窓へ寄る。
   const west=make(1024,858);
   west.drawImage(img.garden,0,0);
   west.save();west.globalCompositeOperation='multiply';blend(west,'#b1b3c9',0,0,1024,858);west.restore();
   blend(west,'#1a142e2a',0,0,1024,858);
   const rim=v.createRadialGradient(208,151,21,208,153,241);
   rim.addColorStop(0,'#130e1700');rim.addColorStop(.52,'#0f0a1539');rim.addColorStop(1,'#04050cd8');
   function witness(t){
     const k=ease(t,.25,6.45),w=966*Math.pow(.385,k);
     const scale=W/w,fx=509-14*k,fy=384-64*k,dx=W/2-scale*fx,dy=H/2-scale*fy;
     v.imageSmoothingEnabled=true;
     v.drawImage(west.canvas,dx,dy,1024*scale,858*scale);
     v.imageSmoothingEnabled=false;
     behind(t);
     const a=R(dx+438*scale),b=R(dy+257*scale),rw=R(dx+581*scale)-a,rh=R(dy+377*scale)-b;
     v.drawImage(pane.canvas,a,b,rw,rh);
     glow(v,dx+509*scale,dy+311*scale,100*scale,'#ff713e14');
     v.save();v.globalAlpha=.32;dust(v,t);v.restore();
     blend(v,rim)
   }
   function house(t,bright){
     const w=978+8*C(t*.48),scale=W/w,fx=509+1.2*S(t*.76),fy=383+1.2*S(1.15*t);
     const dx=W/2-scale*fx,dy=H/2-scale*fy;
     v.imageSmoothingEnabled=true;
     v.drawImage(bright?img.garden:dusk.canvas,dx,dy,1024*scale,(bright?1536:858)*scale);
     v.imageSmoothingEnabled=false;
     if(!bright){
       const x=dx+439*scale,y=dy+259*scale;
       const d=.43+.08*S(.74*t)+.03*C(2.7*t);v.save();v.globalAlpha=d;
       for(let a of [0,39,71,103])for(let b of [0,30,59,89])box(v,'#ffaa4e',x+a*scale,y+b*scale,(a===0||a===103?35:28)*scale,25*scale);
       glow(v,x+72*scale,y+62*scale,108*scale,'#ff9d4799');v.restore()
     }
     if(bright)grade(v,W,H,true);
     rays(v,t,bright);
     dust(v,t,bright);blend(v,shade)
   }
   // 序章と同じ木立、門と道幅。屋外の描画関数に渡すのはエンド専用の時刻・座標のみ。
   let scene=null,lastArt,baseArt=img,uncovered;
   function field(cam,kids,door,t,art=baseArt){
     if(!scene||art!==lastArt){scene=Field.painter(v.canvas,art,create);lastArt=art}
     return scene({title:false,cam,kids,door,birds:[-8,-8],room:null,entryShot:false},t)
   }
   function child(id,y,side,dir,away,distance){
     return {id,x:Field.path(y)+side,y,dir,go:away,distance,alpha:1}
   }
   function treeLights(g,t,camera,bright){
     grade(g,W,H,bright);
     g.save();
     g.globalCompositeOperation='screen';
     for(let i=0;i<42;i++){
       const x=(29*i+41)%417+R(4*S(1.45*t+i*2)),y=(i*139+3111-R(camera.y))%327;
       const w=12+(i*73%17);g.globalAlpha=.34+.2*C(t*1.4+i*.4);
       glow(g,x,y,w,bright?'#fff1a396':'#ff952d66',.44)
     }
     g.restore();
     rays(g,t,bright,.66);dust(g,t,bright);blend(g,shade);
     // 木の葉が１、２枚、手前をかすめる。
     for(let i=0;i<10;i++){
       let a=9*i+t*1.4;
       let x=(31*t+i*197+32*S(a))%460-22,y=(58*i+24*t+16*C(a))%353-25;
       let w=2+R(A(C(a)*3));
       box(g,bright?'#515427':'#73422c',x,y,w,2);box(g,bright?'#b5ba50':'#e98d38',x+1,y,w-1,1);box(g,bright?'#94ac37':'#dd803c',x+w,y+R(S(a)),1,1)
     }
   }
   // 鏡の外へ出たほうには髪留めがない。通常の歩行シートは上書きしない。
   function path(t,bad){
     const kids=[];
     for(let id=0;id<2;id++){
       const start=.68+id*.26,end=6.22+id*.08;
       // 照だけが足を止め、音がしたほうに振り返る。明莉は同じ足取りで先へ行く。
       const stop=id===1&&bad,sec=stop?Math.min(t,4.45):t;
       const q=sat((sec-start)/(end-start));
       const walk=q<.86?q/.93:1-((1-q)**2)/.2604;
       const y=273+walk*(283-id*4);
       const side=(id?1:-1)*(7+ease(q,.04,.2)*4+id*ease(q,.65,.95)*2);
       const dir=bad
         ? !id||t<4.58?'down':t<4.86?'left':'up'
         : id?t<6.32?'down':'left':t<6.64?'down':'right';
       const p=child(id,y,side,dir,q>0&&q<1&&(!stop||t<4.45),y-269+(id?5:0));
       if(bad&&id===0)p.noPin26=true;
       p.alpha=ease(t,start-.05,start+.12);kids.push(p)
     }
     const door=ease(t,.22,.64)-ease(t,1.36,1.79);
     const x=320+(kids[0].x+kids[1].x-640)*.42;
     const y=(kids[0].y+kids[1].y)/2-37*(1-ease(t,.45,3.55));
     const camera=field({x,y},kids,door,t);
     treeLights(v,t,camera,true)
   }
   function bird(g,t,x,y){
     const {dot:d,poly:p}=tools(g);
     if(t>5.2)return;
     const f=Math.max(0,t-2.2);
     x=x-40*f-24*f*f;y-=f*70+f*f*9;
     g.save();g.translate(R(x),R(y));
     if(!f){d('#312132',-3,0,5,1);d('#4c2335',-2,-2,1,2);d('#482335',1,-1,1,2)}
     p('#192c50',[-7,-6,-4,-11,0,-10,5,-6,12,-8,12,-6,6,-3,2,-1,-4,-1]);
     d('#194790',-3,-7,7,4);d('#347bcc',-5,-9,5,5);d('#78ceef',-4,-10,4,1);d('#151020',-5,-8,2,2);d('#ffffff',-5,-8);
     d('#274085',5,-6,5,2);d('#28a0e1',7,-7,5,1);d('#efe8ca',-5,-5,6,3);d('#e59a38',-1,-4,4,2);d('#241a29',-8,-7,3,1);
     if(f>0){
       let a=R(S(f*32)*9);
       p('#28457d',[-2,-6,0,-7,5,a-6,10,a-8,7,a-5,4,-3,1,-4]);
       d('#65a8e7',2,a*.56-8,5,2);d('#3276bf',5,a-7,3,2)
     }
     g.restore()
   }
   // 同じ朝の道。照が立ち止まり、明莉が一歩前へ。母を呼ぶ声のほうへ弟が先に駆ける。
   function home(t){
     const walk=616+112*(1-(1-sat(t/3.26))**1.5);
     const arrive=(150*(1-(1-sat((t-2.22)/2.25))**1.23)+27*ease(t,4.62,5.63))/177;
     const guard=ease(t,4.55,5.08),part=ease(t,6.92,7.67);
     const run=Math.max(0,t-6.87)*107,follow=Math.max(0,t-8.18)*66,join=Math.max(0,t-8.7)*66;
     const y=walk+15*guard+follow,z=walk-6+12*ease(t,1.3,3.24)+run;
     const a=child(0,y,-11+13*guard-12*part,t>=7.32&&t<7.77?'left':'down',t<3.19||t>4.55&&t<5.08||follow>0,y-580);
     const b=child(1,z,13+3*guard-11*ease(t,7.57,8.63),t>=3.24&&t<4.46?'left':'down',t<3.19||run>0,z-571);
     const n=child(2,959-177*arrive+join,11-17*arrive-6*part+25*ease(t,7.72,8.19),
         t<6.04?'up':t<6.21||t>7.72&&t<8.13?'right':t>=8.13&&t<8.55?'up':'down',
         t>=2.22&&t<4.45||t>4.62&&t<5.61||t>7.72&&t<8.19||join>0,177*arrive+part*6+25*ease(t,7.72,8.19)+join);
     const cy=walk+8+22*ease(t,2,4.45)+23*ease(t,6.91,9.6);
     const camera=field({x:Field.path(cy+11),y:cy},[a,b,n],0,t);
     bird(v,t,Field.path(733)+83-camera.x,733-11-camera.y);
     treeLights(v,t,camera,true)
   }
   // 「お昼までには帰ってね」　朝、館に置いてあった麦茶はふたつ。家では三人分用意してある。
   // 室内は原寸で一度描き、木漏れ日、レースの裾、風鈴の短冊だけを動かす。
   let summer49;
   function summerRoom49(hat){
     const bg=make(W,H),table=make(W,H),light=make(W,H),veil=make(61,168),leaves=make(W,H);
     let seed=4858;
     const rnd=()=>((seed=1664525*seed+1013904223>>>0)/4294967296);
     const ri=n=>Math.floor(n*rnd());
     const grad=(g,x,y,X,Y,...a)=>{
       const b=g.createLinearGradient(x,y,X,Y);
       a.forEach((c,i)=>b.addColorStop(i/(a.length-1),c));return b
     };
     const {dot:d,poly:p,line:l,oval:o}=tools(bg);
     function wood(g,x,y,w,h){
        const {dot:d}=tools(g);
        d(grad(g,x,y,x+w,y,'#482c27','#a86a3e','#76442e','#9a5c38','#472a27'),x,y,w,h);
        for(let i=0;i<w*2;i++)d(i%3?'#451e152e':'#fff8ad27',x+ri(w),y+ri(h),1,4+ri(56));
        d('#ffc97e97',x+w-2,y,1,h);d('#392126',x,y,1,h)
     }
     // 壁と腰板
     d(grad(bg,10,114,106,25,'#866f59','#c4ad84','#fae6b2'),0,0,174,194);
     for(let i=0;i<1975;i++)d(i%2?'#603d2512':'#fff1d32e',ri(135),ri(133),ri(3)+1,1);
     p('#5d47373a',[0,0,108,0,0,81]);
     p('#fff3bf98',[0,99,108,20,108,47,0,126]);
     for(let i=0;i<13;i++)wood(bg,i*34,137,34,86);
     d('#27192391',0,144,W,61);
     d('#5a3529',0,129,134,13);d('#99603a',0,129,127,8);d('#dda55a',0,129,136,2);
     for(let z of [-13,108])wood(bg,z,0,20,155);
     // 掛け時計。文字は針の先に重ならない長短の目盛りにする。
     const cx=56,cy=61;
     for(const [r,c,dx,dy] of [[34,'#37232a5f',-4,6],[34,'#49322c',0,0],[33,'#956442',0,0],[32,'#764430',0,1],[30,'#392628',0,0],[29,'#b9966b',0,0],[27,'#fff2cd',0,1]]){
         o(c,cx+dx,cy+dy,r,r)
     }
     const point=(t,n)=>[cx+R(n*S(t*PI/30)),cy-R(n*C(t*PI/30))];
     for(let i=0;i<60;i++)l(i%5?'#927551':'#634433',[...point(i,i%5?23:20),...point(i,24)],i%15?1:2);
     l('#4f3028',[...point(59.35,-2),...point(59.35,15)],2);l('#412424',[...point(53,-4),...point(53,21)],2);
     o('#392725',cx,cy,2,2);d('#e5b074',cx,cy);
     p('#fffbea46',[36,43,47,36,71,36,30,67,29,59]);l('#fcce85',[43,31,51,28,63,28,72,32]);
     bg.save();bg.beginPath();bg.rect(127,0,289,149);bg.clip();
     // 緑の向こうにだけ、積雲と家の屋根が見えている。
     d(grad(bg,0,-2,0,141,'#69acc2','#a3dad6','#ffe9a0'),130,0,300,157);
     for(let i=0;i<36;i++){
       const x=170+ri(208),y=51-23*Math.exp(-((x-242)**2)/1400)+ri(12);
       o('#fcf7d1c4',x,y,6+ri(20),4+ri(10))
     }
     p('#7caca0',[122,77,175,50,202,53,270,83,331,39,420,27,420,130,120,130]);
     const clump=(g,x,y,w,h,pal,n)=>{
       const {dot:b,oval:a}=tools(g);
       for(let j=0;j<n;j++){
         const q=rnd()*2*PI,r=Math.sqrt(rnd()),xx=R(x+w*r*C(q)),yy=R(y+h*r*S(q)),z=ri(6)+1;
         const c=Math.floor(sat(.23-.26*S(q)*r+.51*rnd())*(pal.length-1));
         a(pal[c],xx,yy,z+2,1+R(z*.57));
         for(let k=0;k<8;k++)b(pal[Math.min(pal.length-1,c+(k<6?1:2))],xx+ri(2*z+4)-z-2,yy-ri(z+2),ri(4)+1,1+ri(2))
       }
     };
     for(let x=146;x<448;x+=28)clump(bg,x,82+ri(27),43,29,['#45786c','#5a8f73','#7fbd7e','#a5cb75','#d4e491'],71);
     p('#d89968',[201,126,201,93,238,74,299,97,299,131]);
     p('#fff0b0',[216,126,216,95,240,77,264,95,264,130]);
     p('#4c7177',[199,100,232,71,279,71,315,100,261,100,236,79,208,100]);
     l('#739196',[202,98,233,71,281,71,312,98],2);
     for(let i=0;i<5;i++)l('#b4cdc37a',[246+5*i,77+5*i,282+6*i,77+5*i]);
     d('#617674',230,93,14,14);d('#eab578',236,93,2,14);
     for(let i=0;i<3;i++)l('#345f6255',[129,59+i*4,239,67+i*4,314,63+i*4,415,54+i*4]);
     for(let i=0;i<8;i++)clump(bg,140+44*i,144-ri(16),52,26,['#275451','#356554','#5a8740','#8ba747','#b2c85c','#dfdf82'],126);
     // 奥の枝。葉脈に沿って小さい光を残す。
     for(const j of [1,-1]){
        const x=j===1?131:405;
        l('#49543b',[x,145,x+9*j,95,x+26*j,49,x+58*j,9],7);
        l('#a28c4c',[x,145,x+9*j,95,x+26*j,49,x+58*j,9],2);
        l('#485137',[x+6*j,100,x+34*j,83,x+70*j,80],3);
        l('#495136',[x+38*j,82,x+47*j,60,x+80*j,42],2);
        for(let i=0;i<9;i++){
           const u=x+j*(ri(i<6?57:84)),v=ri(i<6?95:53);
           clump(bg,u,v,34,22,['#245446','#35724c','#6a9e43','#91b93e','#bace49','#f0e97c'],82)
        }
     }
     bg.restore();
     // 窓の木枠、硝子の反射、白い花瓶。
     for(const u of [175,281,323])p('#fffee526',[u,0,u+19,0,u-31,132,u-58,132]);
     wood(bg,119,0,14,151);wood(bg,267,0,9,147);wood(bg,394,0,16,155);
     d('#643825',128,130,292,18);d('#bb7443',126,131,294,7);
     d('#ffedb6',127,130,293,2);d('#ebaa62',129,137,294,1);
     d('#583628',263,109,6,17);d('#b18555',262,109,5,15);d('#f1d296',262,108,4);
     d('#5b3a31',259,114,11,3);d('#ecc585',259,113,10);
     d('#633d2a',97,146,319,22);d('#d99b5b',98,145,318,8);d('#fff1ac',100,145,316,2);d('#efb05c',100,153,316,2);
     d('#422a26',98,161,318,2);
     o('#3b292b8c',344,151,34,3);
     for(let i=0;i<18;i++){
        const x=350+ri(51)-24,y=89+ri(35),s=x<351?-1:1;
        l('#406634',[352,127,x,y],2);
        p(i%2?'#466d34':'#76963e',[x,y+6,x-4*s,y-4,x+12*s,y-10,x+8*s,y+1]);
        l('#adbc54',[x,y+4,x+8*s,y-6])
     }
     for(const [x,y] of [[360,79],[336,88],[356,94]]){
        o('#5d628a',x,y,13,10);
        for(let i=0;i<32;i++){
           const q=rnd()*6.283,z=Math.sqrt(rnd()),u=x+12*z*C(q),v=y+10*z*S(q);
           const c=v>y?'#8583ba':'#aeb9dd';
           d(c,u-2,v-1,5,3);d(c,u-1,v-2,3,5);d(v<y?'#fef0e3':'#b7c1df',u-1,v-2,2,2);
           d('#efd193',u,v)
        }
     }
     p(grad(bg,335,109,366,106,'#2c4d58','#528080','#a2cdc1','#ffefb5','#678f8d'),[343,108,360,108,359,119,368,127,367,142,361,149,343,149,336,142,336,128,345,119]);
     d('#315059',342,108,19,3);d('#e7ffce',342,107,19,2);
     l('#e5ffee',[360,122,364,127,364,133],2);l('#456678',[338,137,364,137]);
     // 椅子の背と照の帽子。拾えなかった記録のときは空席のまま。
     for(const x of [30,117])wood(bg,x,141,15,75);
     for(let x=54;x<=99;x+=21)wood(bg,x,166,10,40);
     for(let i=0;i<5;i++) l(['#402528','#ad6132','#925031','#663626','#432429'][i],[34,149+4*i,72,145+4*i,125,149+4*i],5);
     l('#ffbc69',[34,148,72,144,125,148],2);
     for(const x of [37,124]){o('#5d3128',x,141,9,11);o('#99532d',x+1,140,7,9);o('#ecad58',x+4,137,2,4)}
     if(hat){
       // 左の丸い支柱にかけた照の帽子。背もたれに触れたところだけ布が折れている。
       p('#24182462',[8,142,71,145,107,162,96,168,47,175,30,170,26,164,17,156,8,147]);
       d(grad(bg,0,149,0,192,'#1b1417e9','#1b141700'),30,149,15,45);
       for(const x of [54,75,96])d(grad(bg,x,164,x,191,'#21121fb5','#20121e00'),x,165,10,26);
       l('#5b3930',[31,169,35,171,42,173]);l('#744b37',[32,171,39,174]);
       const ink='#171f22',deep='#102726';
       const crown=[10,144,12,137,18,126,28,118,39,114,48,111,57,112,64,111,76,115,84,121,90,129,93,137,95,148,94,158,75,164,46,171,30,167,21,161,13,158,10,154];
       p(ink,crown);l(ink,[...crown,10,144]);
       const cloth=grad(bg,24,164,74,108,'#14282b','#23433c','#396149','#567646','#91a960');
       p(cloth,[11,146,14,136,19,127,28,120,41,114,55,113,65,112,75,116,83,122,89,130,92,139,94,151,92,157,74,160,43,168,31,164,22,159,14,157,11,153]);
       // 布の継ぎ目ごとに光と折り目の強さを変える。
       p('#254d45b5',[13,139,17,131,23,126,24,129,20,137,19,145,23,152,12,148]);
       p('#2c5242',[12,143,14,137,16,138,22,143,31,145,17,145]);
       p('#82a87036',[38,126,49,118,56,115,51,123,39,134,34,138,38,128,35,130]);
       p('#24483f70',[39,158,44,147,54,135,57,122,62,119,56,138,52,156]);
       p('#305b495f',[57,113,70,122,76,130,78,144,73,155,65,156,69,147,67,135,61,129]);
       p('#c5c66d77',[63,114,70,115,78,119,85,126,89,133,84,131,86,136,80,131,74,122,71,122]);
       p('#dfd97154',[84,131,91,137,92,149,86,151,89,145]);
       p('#273b336d',[14,152,22,152,30,155,35,154,49,158,57,156,47,166,31,164,20,159,13,157]);
       for(let i=0;i<220;i++){
          const x=23+ri(61),y=122+ri(31),w=1+ri(2);
          if(y<127&&(x<28||x>80))continue;
          d(i%3?'#efdb8330':'#17242a30',x,y,w,1)
       }
       // 天ボタンから弧を描く縫い目と、その両脇に入る細いステッチ
       const seam=(s,light,dark,br)=>{
          const a=s.map((v,i)=>i%2?v:v+1);
          l(light,a);l(dark,s);
          for(let i=2;i<s.length;i+=2){
             const x=s[i],y=s[i+1];d(br,x-2,y,1,2)
          }
       };
       seam([51,113,44,116,36,120,31,124,27,129,24,135,23,141,23,146,24,151], '#88a35f70','#1a372f','#a3b16e54');
       seam([54,114,51,117,48,121,45,126,43,131,41,137,40,142,39,149,39,154,40,159,41,163], '#bdd37c8c','#203e34','#e3db8d54');
       seam([58,114,65,117,71,122,75,127,78,133,80,139,81,144,81,149], '#bacc6bba','#385f3d','#d0c57588');
       l('#cddd7c',[62,113,67,113,73,115,80,119,86,126,90,134,92,144]);l('#ffeb9b',[76,117,81,120,85,125]);
       l('#7e9a58',[34,117,42,114,49,113]);
       for(const [x,y] of [[18,136],[36,130],[63,129],[85,131]]){
          o('#263e2d',x,y,2,2);d('#759158',x-1,y-1,3,3);
          d('#d5cf76',x,y+1,2);d(deep,x-1,y-1,2,2);
          d('#223735',x-2,y,1,1)
       }
       o('#20342b',54,113,6,2);o('#432c20',55,111,5,3);
       o('#be9360',55,111,4,2);o('#ebcd92',56,110,3,1);d('#fff8c5',56,109,3);
       // 糸が少し浮いた後ろの縁。
       const welt=[11,146,16,149,23,151,31,155,42,158,45,166,38,168,31,165,22,160,14,157,11,153];
       p('#182e2c',welt);
       l('#5c8058',[11,145,14,148,24,151,33,155,42,157,52,158]);
       l('#142928',[11,146,14,149,24,152,33,156,42,158]);
       l('#354e3f',[12,149,20,152,33,158,41,160]);
       for(let i=0;i<10;i++)d('#919258b7',13+3*i,R(152+1.31*i),2);
       // 反ったつばは表地、縁の厚み、裏地の順に色が変わる。
       const bill=[40,161,48,158,62,153,75,150,86,149,94,151,102,155,112,162,118,169,119,172,117,175,108,179,95,182,82,183,70,181,57,176,45,169,40,165];
       p(ink,bill);l(ink,[...bill,40,161]);
       p(grad(bg,87,175,99,183,'#112025','#1a342d','#39573c'),[43,165,61,159,100,155,115,166,116,174,107,178,95,181,83,182,72,180,58,175]);
       l('#151e20',[93,180,101,177,109,173,113,173]);
       l('#739252',[97,180,110,176,116,173]);
       p(grad(bg,62,177,90,146,'#204139','#3e6747','#65854b','#96ac5b'),[41,162,49,159,64,154,76,151,88,150,95,152,101,156,111,163,118,171,111,168,104,168,94,170,82,175,73,178,66,177,57,175,48,169,41,165]);
       const rim=[41,164,51,170,59,174,67,176,74,177,83,174,92,170,100,168,108,167,115,169,118,172];
       l('#132d29',rim.map((v,i)=>i%2?v+2:v),2);l('#859d54',rim);
       l('#e7d878',[88,150,96,153,106,159,115,167,118,171]);
       l('#aec566',[84,173,96,168,103,167,112,168]);
       for(let q of [0,1,2]){
          const r=[50,165,58,169,66,172,74,172,83,169,93,165,103,164,111,166].map((v,i)=>i%2?v-3*q:v-q*4);
          l('#254e394d',r);
          for(let i=0;i<r.length-2;i+=2)for(const t of [.14,.58])d(q?'#d1cf773f':'#e6da8088',mix(r[i],r[i+2],t),mix(r[i+1],r[i+3],t)-1,2)
       }
       l('#1d3d2d',[42,161,60,154,72,151,82,149,91,150,99,154]);
       l('#b1b96080',[58,156,73,152,84,151,91,151]);
       l('#739357',[75,152,83,151,91,151]);d('#f5e49f',97,154,2);
       for(const [x,y] of [[84,174],[89,172],[94,170],[99,169],[104,168],[110,168]])d('#5c7e4c',x,y,2);
       d('#abb569',108,168,3);
       l('#abc06b',[31,155,38,157,43,157]);
     }
     // 生成りの薄いレース。裾の透かしと二本の織り線。
     {
        const {dot:d,line:l}=tools(veil);
        for(let x=0;x<60;x++){
           const w=R(4*C(x*.37)),y=142-R(x*.17)+w;
           const a=C(x*.33);
           d(a>.6?'#fffae7df':a<-.44?'#a8ae9eab':'#ece9d1c4',x,0,1,y);
           d(a>.6?'#fffbea':'#dae0c8',x,y-4,1,4);
           d('#f8fff0',x,y-7,1,1);d('#718e977f',x,y-11,1,2);
           d('#638c927f',x,y-14,1,1);
           for(let i=4;i<y-20;i+=4)d('#edeccd42',x,i,1,1)
        }
        for(let j=0;j<12;j++)l('#f8fceae5',[j*5,0,1+j*5,117])
     }
     // 木の天板。斜めに映る窓枠と葉の陰。
     {
        const {poly:p,line:l,dot:d,oval:o}=tools(table);
        p(grad(table,22,199,348,307,'#855134','#c88446','#d4a35f','#bd7940','#955b39'),[0,203,416,170,416,312,0,312]);
        for(let i=0;i<970;i++){
           const x=ri(W+70)-70,y=204+ri(159)-x*.079;
           l(i%3?'#53291219':'#ffef9926',[x,y,x+32,y-3,x+48,y-4,x+53+ri(19),y-5])
        }
        for(let y of [204,247,294,345]){
           l('#54272177',[0,y-1,415,y-34]);l('#ffd37a8e',[0,y,415,y-33])
        }
        for(const pts of [[184,190,277,183,189,312,50,312],[289,182,390,173,346,312,211,312]]){
           p('#ffed9980',pts)
        }
        for(let u of [27,140,358,406]){
           for(let j=0;j<17;j++){
              const x=u+ri(62)-30,y=211+ri(125),w=8+ri(24);
              p('#ffe9874f',[x,y,x+w,y-3,x+w-4,y+1,x-5,y+6])
           }
        }
        // 麦茶と氷。底に集まる光と、水滴が落ちたあとの半月。
        function tea(x,y,h,w,shade,level){
           const a=y-h,k=w-3,b=a+level;
           o('#54242152',x-14,y+7,w+13,9);
           p('#6327193a',[x-w+1,y-1,x+w-1,y+2,x-18,y+21,x-43,y+26,x-56,y+22]);
           p('#933e1575',[x-w+2,y,x+w-1,y,x-21,y+19,x-43,y+22,x-53,y+18]);
           p('#fd9a27bd',[x-15,y+6,x+4,y+3,x-26,y+18,x-43,y+20,x-49,y+16]);
           l('#ffe370c4',[x-19,y+8,x-42,y+17,x-34,y+16]);
           l('#ffea8fde',[x-46,y+17,x-38,y+17,x-26,y+14,x-19,y+9]);d('#ffeab2',x-29,y+13,5);
           for(let j=0;j<24;j++){
             const u=x+R((w+1)*C(j*.205)),v=y+R(8*S(j*.205));d('#8151328c',u,v,3);d('#ffe5a08e',u,v+1,3)
           }
           for(let i=0;i<4;i++){
             const q=x+ri(w*3)-w-5,r=y+5+ri(8);
             o('#773d248a',q,r,2,1);d('#fffaca',q+1,r)
           }
           o('#412b26',x,y,k,5);
           p(grad(table,x-w,a,x+w,a,'#57463b','#ded6a1','#b3b18a','#eaefc1','#4d594b'),[x-w,a,x+w,a,x+k,y,x-k,y]);
           o('#eece87',x,y-1,k-1,4);o('#9c4f1e',x,y-3,k-3,4);
           o('#c1d3ac',x,a,w,6);o('#fff8c9',x,a,w-1,6);o('#917852',x,a,w-2,5);o('#e7c686',x,a+1,w-3,4);
           p(grad(table,x-w,b,x+w,y-5,'#351920','#6c2718','#a24516','#ff9a1e'),[x-w+2,b,x+w-2,b,x+k-2,y-6,x+k-4,y-3,x-8,y-2,x-k+2,y-5]);
           for(let i=0;i<4;i++)l(i%2?'#9e4318':'#fb9518',[x-k+4+i,y-5,x-3,y-5+i,x+7,y-4,x+k-3,y-6]);
           o('#57231b',x,b,w-2,5);o('#b45c20',x,b,w-4,4);
           for(let j of [0,2,1]){
              const u=x+(j-1)*(w-5),v=b-5+(j===1?5:0);
              p('#fdf5c195',[u-6,v,u-4,v-4,u+5,v-5,u+6,v+2,u+4,v+6,u-4,v+5]);
              p('#fff9c989',[u-5,v-1,u-3,v-4,u+4,v-4,u+2,v-1]);
              p('#8d491b85',[u+3,v,u+6,v-2,u+5,v+3,u+2,v+6]);
              l('#ffe7a3',[u-5,v+4,u-5,v,u+2,v-1]);d('#fffce0',u+3,v-4,2)
           }
           // 側面の反射を水面で切らない。
           l('#fdfde9bd',[x-w+1,a,x-w+3,y-3]);l('#fff6ca',[x+w-1,a,x+w-3,y-3]);
           l('#fff6ba83',[x+w-4,a+1,x+w-6,y-5],2);l('#fffcba52',[x-9,a+6,x-8,y-6],2);
           l('#fffee8',[x-w,a-1,x-w+2,a+2,x-5,a+6,x+6,a+6,x+w-2,a+2,x+w,a]);
           l('#fffbea',[x-9,a-5,x+1,a-6,x+9,a-5]);d('#fcf7da',x-5,y+2,8);
           l('#f9b14c',[x+6,y-3,x+11,y-5]);d('#ffffdd',x+w-4,a+1,2,4);
           for(let i=0;i<16;i++){
              const l=x+ri(2*w-10)-w+5,u=b+6+ri(h-level-14);
              d('#74251076',l,u,2,2);d('#ffe59ba3',l+1,u,1,1+ri(2));
           }
           // 同じ柄で色の異なる小さな花。
           const z=y-16;
           for(let i=0;i<5;i++)o(shade,x+R(3*S(i*PI*.4)),z+R(3*C(i*PI*.4)),1,1);
           d('#fff4a2',x-1,z-1,2,2)
        }
        tea(209,218,52,16,'#abc5ff',16);
        tea(127,251,60,19,'#ff8662',19);
        tea(287,256,60,19,'#c0d86c',13)
     }
     // 風に揺らぐ日だまりの層
     {
       const {poly:p,oval:o}=tools(leaves);
       for(let j=0;j<100;j++){
         const x=ri(W),y=217+ri(123);
         if(x>85&&x<332&&y<275)continue;
         const w=6+ri(15),h=4+ri(10);
         p('#48233124',[x-w,y+2,x-2,y-h,x+w,y-4,x+2,y+3]);
         o('#7b3c1f12',x-w,y+1,9,3)
       }
       glow(light,241,42,218,'#ffef9530');
       glow(light,363,8,101,'#fffdc53a');
       const vign=light.createRadialGradient(221,138,100,221,138,283);
       vign.addColorStop(0,'#25132700');vign.addColorStop(.65,'#27172a26');vign.addColorStop(1,'#1c16277e');blend(light,vign)
     }
     return {hat,bg,veil,table,light,leaves}
   }
   function kitchen49(t,hat){
      if(!summer49||summer49.hat!==hat)summer49=summerRoom49(hat);
      const {bg,veil,table,light,leaves}=summer49;
      const {line:l,poly:p,dot:d,oval:o}=tools(v);
      v.drawImage(bg.canvas,0,0);
      const breeze=S(t*1.65)+.43*S(t*2.3);
      for(let j=0;j<149;j++){
         const dx=R((5*breeze+4*S(j*.055-t*2)+4)*(j/148)**1.65);
         v.drawImage(veil.canvas,0,j,61,1,118+dx,j,61,1);
         v.drawImage(veil.canvas,0,j,61,1,386-dx,j,61,1)
      }
      // 風鈴
      const dx=R(4*breeze),x=307,y=34;
      l('#524633',[x,0,x,y-11]);o('#eefbdfad',x,y,13,13);o('#6dbea67a',x,y,12,12);
      l('#fffbd5',[x-12,y+6,x-13,y-2,x-9,y-10,x-2,y-13,x+6,y-12,x+11,y-7,x+13,y+3,x+11,y+7]);
      d('#faf9c7',x-9,y-6,2,6);d('#ffffe0',x-7,y-9,2,2);
      o('#f1f0d1',x,y+8,11,3);o('#5065589e',x,y+8,10,2);
      // 金魚を描いたガラス。
      o('#c65d35',x+4,y,3,2);d('#863127',x+5,y-1);
      p('#c44830',[x+1,y,x-3,y-3,x-2,y,x-4,y+2]);d('#e6914f',x+2,y-2,2);d('#f2ead2',x+8,y-4,2);
      d('#defae5',x-6,y+4,2);d('#fffdf3',x+5,y-7);
      l('#603532',[x,y,x+dx,y+22]);d('#6e3823',x+R(dx*.5)-1,y+10,4,4);
      const u=x+dx,q=u+dx+R(S(t*1.72-.43)*3),b=y+21;
      p('#e3efcf',[u-4,b,u+4,b,q+4,b+34,q-4,b+35]);l('#8eb7bc',[u+3,b,q+3,b+33]);
      for(let i=0;i<4;i++)d('#548999',u+R((q-u)*(.34+.14*i))-1,b+10+i*5,2,3);
      v.drawImage(table.canvas,0,0);v.drawImage(leaves.canvas,dx,0);
      for(let i=0;i<26;i++){
         const X=132+((i*83+6*t)%236),Y=172-((i*43+t*6)%143);
         d('#fffce1aa',X,Y,1+Number(i%9===0),1)
      }
      v.drawImage(light.canvas,0,0)
   }
   // 白い返事を置いたあと。窓の下を通る人は見えず、足元から影だけが伸びる。
   // 背景と窓枠は初回に描き、影の重なりは一面で合成する。
   let yard46;
   function scene46(){
     const g=make(W,H),frame=make(W,H),cast=make(W,H);
     const {poly:p,dot:d,oval:o,line:l}=tools(g);
     let seed=16266;
     const rnd=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
     function grad(g,top,bottom,colors){
        const b=g.createLinearGradient(0,top,0,bottom);colors.forEach((c,i)=>b.addColorStop(i/(colors.length-1),c));return b
     }
     blend(g,grad(g,0,260,['#342236','#744041','#d28153','#efb361','#b46149','#5c3241']));
     glow(g,244,86,174,'#ffdc89d9');
     // 生垣の向こうの木立と逆光。枝は根から枝先へ細くする。
     function bush(x,y,w,h,pal,ct){
        for(let i=0;i<ct;i++){
           const angle=rnd()*PI*2,r=Math.sqrt(rnd()),xx=x+w*r*C(angle),yy=y+h*r*S(angle);
           const k=Math.min(pal.length-1,Math.floor((.45*rnd()+.54*(.5-.5*r*S(angle)))*pal.length));
           const col=pal[k],a=1+Math.floor(rnd()*3);
           d(col,xx,yy,a,1);d(col,xx-1,yy+1,a,1);
           if(rnd()>.75)d(pal[Math.min(k+1,pal.length-1)],xx-1,yy-1,1,1)
        }
     }
     function tree(x,y,h,lean,a,palette,depth){
        const xx=x+lean,yy=y-h;
        l(a,[x,y,x+lean*.46,y-h*.42,xx,yy],depth*2-1);
        if(depth===1){bush(xx,yy,16,12,palette,89);return}
        for(let j of [-1,1])tree(xx,yy,h*(.46+rnd()*.39),lean*.46+j*h*(.22+.44*rnd()),a,palette,depth-1)
     }
     for(let i=0;i<28;i++){
        const x=25+13*i,hi=24+rnd()*56;
        tree(x,131,hi,rnd()*30-15,'#8b464073',['#733640','#8f473d','#b95a3a','#d67e45'],3)
     }
     glow(g,228,68,150,'#ffbc5f99');
     for(let i=-5;i<20;i++){
        const x=i*24,y=97+3*S(i*3);
        d('#5b3238',x,y,4,36);d('#99533d',x+1,y,1,33);d('#482734',x-1,y+1,6,2);
        for(let a of [9,19]){l('#562d33',[x,y+a,x+24,y+a-3],3);l('#b56741',[x,y+a-1,x+24,y+a-4])}
     }
     const hedge=['#332130','#492737','#6e343a','#974838','#c17541'];
     for(let i=0;i<38;i++){
        const x=10+11*i,y=125+4*S(i);
        o('#512631',x,y,19,13);bush(x,y-4,22,14,hedge,218)
     }
     for(const x of [48,87,341,369]){
        const side=x<200?1:-1;
        tree(x,141,86,8*side,'#301d2b',hedge,4);
        p('#321c28',[x-21,145,x-8,118,x-5,82,x-7,20,x+7,20,x+4,71,x+9,118,x+22,142]);
        for(let i=0;i<14;i++){
           const nx=x+side*(rnd()*13-6);
           l(i%3?'#402431':'#6c3431',[nx,63+rnd()*36,nx+2,126,nx+side*7,140])
        }
     }
     // 日の残った砂利道。中央を明るく残し影の輪郭を読ませる。
     p(grad(g,122,258,['#8d4437','#d8864c','#ffcd7a','#ed994e','#b45840','#683344']),
        [0,163,92,148,174,137,250,125,327,129,416,126,416,278,0,286]);
     for(let i=0;i<4300;i++){
        const x=rnd()*W,y=135+135*rnd();
        if(y<143-17*S((x-125)*.011))continue;
        d(['#ffdc9433','#ffb65942','#62203c27','#b95f3d22'][i%4],x,y,1+Math.floor(rnd()*5),1)
     }
     for(let i=0;i<19;i++){
        const x=rnd()*412,y=160+rnd()*76;
        p('#5d304328',[x,y,x+50,y-6,x+14,y-3,x+9,y+2,x-76,y+8]);
     }
     glow(g,215,168,175,'#ffdc8099',.56);
     for(let j=0;j<51;j++){
        const x=2+9*j,y=257+10*S(j)-17*(1-S(j*.071));
        bush(x,y+5,24,11,hedge,85)
     }
     for(let j=0;j<2;j++){
       const pal=['#171526','#25182e','#452534','#74323c','#ab493c'];
       for(let i=0;i<14;i++){
          const x=j?358+i*3:67-i*3,y=125+10*i;
          o('#281a2c',x,y,29,15);bush(x,y-8,34,23,pal,300)
       }
       for(let i=0;i<9;i++){
          const x=(j?337:80)+(rnd()-.5)*48,y=229+22*rnd();
          o('#23182b',x,y,11,9);bush(x,y-2,12,9,['#34233c','#53304a','#8c4656','#df8065'],75)
       }
     }
     glow(g,228,74,101,'#ffb4657a');
     for(let i=0;i<22;i++){
        const a=165+rnd()*113;
        p('#ffda8d0c',[a,56,a+1+rnd()*12,56,a-33,189,a-90,189])
     }
     // 窓は少し持ち上げられている。真鍮の掛け金と木の桟、手前の窓台。
     const {dot:q,line:w,poly:f,oval:e}=tools(frame);
     const trim=(x,y,b,h,col='#281826')=>{
       q('#100e19',x,y,b,h);q(col,x+1,y+1,b-2,h-2);
       w('#643134',[x+1,y+1,x+b-2,y+1,x+b-2,y+h-2]);q('#180f1c',x+2,y+h-3,b-4,2)
     };
     for(const x of [0,355]){
       trim(x,0,61,312);trim(x+11,0,36,312,'#432330');
       for(let i=0;i<100;i++)q(i%2?'#461e2b83':'#150d1b92',x+3+rnd()*52,rnd()*266,1,rnd()*69);
       q('#b76942',x?354:60,0,1,251);q('#47202b',x?351:61,0,3,253)
     }
     trim(48,0,318,39);trim(49,9,316,23,'#482430');
     for(const x of [108,293]){trim(x,37,10,61);q('#bf7043',x+9,37,1,61)}
     trim(53,94,310,16);trim(57,96,302,11,'#603034');
     q('#da8451',62,107,291,1);q('#281321',61,110,293,2);
     trim(191,94,34,14,'#553331');q('#c87b45',193,95,30,1);
     for(const x of [196,219]){e('#221623',x,100,2,2);q('#be8249',x-1,99,2,1)}
     e('#210f18',207,100,6,5);e('#895033',207,99,5,4);
     w('#3d2026',[207,99,214,93,224,93],4);w('#dfa460',[206,99,213,92,224,92],2);q('#ffdb85',215,92,6,1);
     q('#0e0e19',0,249,416,63);
     f(grad(frame,250,282,['#542835','#9b4b38','#522437','#2c1725']),[53,249,361,249,407,284,4,284]);
     for(let i=0;i<320;i++)q(i%3?'#ff9a5a21':'#210d2154',40+rnd()*306,250+rnd()*32,2+rnd()*24,1);
     w('#f2a45e',[55,249,360,249]);w('#351a26',[36,270,382,270]);w('#a54e39',[37,271,384,271]);trim(5,283,405,8);
     glow(frame,222,259,98,'#ffac4559',.18);
     return {g,frame,cast}
   }
   // 窓台の折りうさぎ。指で押さえた稜線と、裏の色が出る耳の折り返し。
   function origami50(red){
      return WindowArt.tile(v,'fold50'+red,60,64,g=>{
         const {dot:d,poly:p,line:l}=tools(g);
         const [edge,under,shade,mid,paper,sun,lip]=red?
           ['#48162a','#6c1b32','#9b2434','#cb3233','#e34637','#ff784b','#ffb673']:
           ['#60333b','#875042','#b07458','#dba073','#ffdaa0','#ffedc4','#fffddf'];
         const facet=(c,a)=>{p(c,a);l(c,a.concat(a.slice(0,2)))};
         facet(edge,[25,40,31,16,44,2,43,29,36,43]);
         facet(mid,[29,35,32,17,43,4,40,33]);
         facet(sun,[29,34,32,17,43,4,34,25]);
         facet(shade,[34,32,41,12,41,28,37,39]);
         l(lip,[32,17,42,6]);
         facet(edge,[3,1,23,15,31,34,21,40,10,26]);
         facet(paper,[5,4,22,16,29,33,20,37,11,25]);
         facet(sun,[6,5,22,16,27,30]);
         facet(mid,[6,6,19,24,21,36,13,26]);
         facet(shade,[12,17,21,27,22,36,17,31]);
         l(lip,[5,4,22,16,27,28]);
         facet(edge,[1,47,17,30,41,30,58,47,37,61,23,61]);
         facet(shade,[3,47,18,31,40,31,56,47,36,60,23,60]);
         facet(mid,[4,47,16,44,24,59]);
         facet(paper,[5,46,18,32,41,32,55,47,37,58,22,57]);
         facet(sun,[4,46,18,32,30,34,15,45]);
         facet(mid,[42,35,55,47,37,58,45,47]);
         facet(shade,[45,47,55,47,38,58]);
         facet(sun,[19,31,40,31,33,36,26,36]);
         l(lip,[4,46,18,31,40,31]);l(sun,[18,53,26,55,36,54]);
         l(under,[22,57,27,59,36,59,40,56]);
         d('#341829',17,43,3,4);d('#341829',39,43,3,4);
         d('#ffe6bc',17,43);d('#ffe6bc',39,43);
         l(edge,[28,49,30,50,31,49]);d(under,30,51);
         l(shade,[30,52,32,53]);l(shade,[29,52,27,53])
      })
   }
   function ledge50(t){
      const {oval:o,line:l}=tools(v);
      // 最後の録画と同じ並び。ガラスの向こう側にだけ小さい白兎が残る。
      if(t>=19.06){
         v.save();v.beginPath();v.rect(67,114,282,135);v.clip();
         const b=origami50(false);
         rows50.forEach(([x,y],i)=>{
            if(i===18||i===19||t<19.06+((i*11)%21)*.056)return;
            const a=R(209+(x-365)*1.23),h=R(184+(y-270)*.81),r=R(15+(y-224)*.084);
            o('#67303571',a,h,r*.55,2);
            v.drawImage(b,a-(r>>1),h-r,r,r+1)
         });
         v.fillStyle='#9f3c2326';v.fillRect(67,114,282,135);v.restore()
      }
      function set(x,y,red){
         glow(v,x,y,42,red?'#bf382735':'#ffad6034',.17);
         o('#1c0a1c91',x-3,y+3,29,3);o('#1a0a1a',x,y,14,2);
         v.drawImage(origami50(red),x-30,y-61)
      }
      set(248,269,false);
      if(t>=17.42){
         // 風に押されて赤い一羽が立ち直る。根元は動かさない。
         const k=ease(t,17.51,18.12),n=Math.max(0,t-18.12);
         if(t>=18.7)set(172,269,true);
         else{
            v.save();v.translate(172,269);v.transform(1,0,.41*(1-k),.09+.91*k+.075*S(n*17)*Math.exp(-n*7),0,0);
            set(0,0,true);v.restore()
         }
      }
   }
   const rows50=[
     [280,239],[312,243],[344,234],[374,240],[413,235],[451,242],
     [296,269],[336,267],[361,271],[398,265],[433,274],
     [272,304],[309,300],[344,307],[381,298],[422,309],[458,302],
     [291,334],[327,339],[367,341],[408,339]
   ];
   // ８月１１日のホームビデオと同じ庭。日付だけが早送りされ、停止後に振り向く。
   function reel50(t){
      const {poly:p,dot:d,oval:o,line:l}=tools(v);
      const cuts=[9.42,11.05,12.46,13.32,13.96,14.44,16.63];
      let day=0;while(day<6&&t>=cuts[day+1])day++;
      const since=t-cuts[day],held=t>=15.21,tm=Math.min(15.21,t);
      const frame=Math.floor(tm*24);
      let seed=(frame+71)*65149;
      const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      blend(v,'#0d0915');
      if(day<6){
         const all=day===5,scale=all?1.66:2.04;
         const cx=all?365:336, cy=all?260:249;
         const kick=t>=16.47?R(4*Math.exp((16.47-t)*15)*C((t-16.47)*65)):0;
         v.save();
         v.translate(208-R(cx*scale+S(tm*2.1)),156-R(cy*scale+S(tm*6)*.68)+kick);v.scale(scale,scale);
         v.drawImage(WindowArt.tile(v,'oldGarden35',650,378,c=>FamilyFilm35.house(c,img)),0,0);
         function girl(x,y,turn,bow=false,stride=0){
            o('#31142671',x,y+1,14,2);o('#291223a0',x+1,y,7,1);
            pair26(v,x+17,y,stride,turn,bow,true)
         }
         if(all){
            blend(v,'#1815374d',0,0,650,378);
            rows50.forEach(([x,y],i)=>{
              const toward=t>=(i===19?16.47:15.45+((i*13)%21)*.036);
              girl(x,y,toward?1:-1,i===19)
            })
         }else{
            const x=R(297+since*28),walk=x-164;
            if(day>=2)girl(379,253,-1);
            if(day>=3)girl(307,241,-1);
            if(day>=4)girl(404,306,1);
            o('#28152a59',x,285,40,4);
            pair26(v,x,284,walk,0,day===0);
            if(day>=1){
               girl(x+43,284,0,true,walk+4);
               l('#1d0c18',[x+25,262,x+29,265,x+35,263],4);
               l('#d89970',[x+25,262,x+29,265,x+35,263],2)
            }
         }
         v.drawImage(WindowArt.tile(v,'elm35',114,345,FamilyFilm35.elm),193,0);
         v.restore();
         const fog=v.createRadialGradient(206,165,58,206,165,260);
         fog.addColorStop(0,'#170f1700');fog.addColorStop(1,'#080210c0');blend(v,fog);
         for(let j=0;j<H;j+=2)d('#16091e20',0,j,W,1);
         for(let k=0;k<114;k++)d('#fff9e82b',rng()*416,rng()*312,1+rng()*3,1);
         d('#fffde62d',0,296+frame%9,416,1);
         if(held){
            for(let x of [20,27]){d('#0f0919',x+1,18,4,11);d('#fffbe8',x,17,4,11)}
         }else{p('#150e18a1',[22,17,22,28,31,22]);p('#fffbe6ef',[21,16,21,27,30,21])}
         v.save();v.font='bold 12px monospace';v.textAlign='right';
         const date='8.'+(all?31:11+day)+'  17:42:'+String(15+Math.floor(tm-cuts[day]));
         v.fillStyle='#130b1c';v.fillText(date,398,26);v.fillStyle='#fff9e5ef';v.fillText(date,397,25);v.restore()
      }
      if(since<(day===6 ? .15 : .095)){
         const jitter=day===6?Math.floor(t*25):frame;
         blend(v,'#100a1fc4');
         for(let k=0;k<510;k++){
           let y=rng()*312;
           d(k%3?'#ede4f044':'#818db64b',rng()*440-26,y,3+31*rng(),1)
         }
         d('#a997a64f',0,jitter*71%279,W,7)
      }
   }
   function garden46(t){
      const clock=t;
      if(t>=9.42&&t<16.94)return reel50(t);
      if(t>=16.94)t=13;
      if(!yard46)yard46=scene46();
      const {g,frame,cast}=yard46;
      v.drawImage(g.canvas,0,0);
      cast.clearRect(0,0,W,H);
      const {dot:d,line:l,oval:o,poly:p}=tools(cast);
      const ink='#301930';
      const mx=R(3+205*ease(t,.28,5.25)+207*ease(t,8.33,12.07));
      const sway=(1-ease(t,4.62,5.28))+ease(t,8.32,8.85)*(1-ease(t,11.4,12.1));
      const gait=sway+(1-ease(t,7.41,7.98))*ease(t,5,5.7)*(1-sway);
      const walk=mx*.119,bob=R(A(S(walk))*2*sway);
      const hand=R(23*ease(t,5.03,6.35));
      const join=ease(t,4.81,7.95),girl=R(-20+181*join+mx-208);
      function person(x,y,clock,big,arms,motion=sway){
         const a=big?11:8,b=big?39:25,pace=R(S(clock)*(big?9:6)*motion);
         o(ink,x,y,a,a+1);o(ink,x-2,y+3,a+1,a);
         if(big){
           o(ink,x-10,y-4,6,6);p(ink,[x-14,y-1,x-16,y+7,x-11,y+1]);
           const side=t>5.26&&t<8.41?-1:1;
           o(ink,x+side*10,y+1,2,1);o(ink,x+side*7,y+6,3,3);
           p(ink,[x-7,y+7,x-3,y+16,x+4,y+16,x+6,y+8])
         }else{
           p(ink,[x-8,y-1,x+6,y-7,x+9,y+6,x+7,y+9,x-10,y+8]);
           if(x<mx){
             l(ink,[x-5,y-3,x-11,y-8,x-12,y-4,x-6,y-3],2);
             p('#ba3431',[x-14,y-10,x-9,y-7,x-7,y-10,x-6,y-5,x-10,y-6,x-13,y-5]);
             d('#f37a4b',x-11,y-8,2,1)
           }
         }
         d(ink,x-4,y+6,8,10);
         const base=y+a+3;
         p(ink,[x-5,base-2,x-a,base+3,x-a+3,base+b*.56,x-a-(big?8:5),base+b,x-3,base+b+4,x+a+(big?8:5),base+b,x+a-3,base+b*.6,x+a,base+3,x+4,base-2]);
         for(let i of [-1,1]){
           const s=x+i*(a-2),end=arms[(i+1)/2];
           const ex=end?end[0]:x+i*(a+3)+pace*i,ey=end?end[1]:base+b*.85;
           l(ink,[s,base+3,(s+ex)*.5-i,base+5+(ey-base)*.53,ex,ey],big?5:3);
           o(ink,ex,ey,2,2);o(ink,s,base+4,big?4:3,4);
           const ankle=x+i*(big?6:4)+i*pace*1.56;
           const knee=x+i*4+i*pace*.73+motion*3;
           l(ink,[x+i*4,base+b-4,knee,base+b+13,ankle,base+b+33],big?6:4)
         }
      }
      const right=[mx+24,201+bob],left=[mx-10-hand,213-R(hand*.55)];
      person(mx,159+bob,walk,true,[left,right]);
      person(mx+43,188+R(A(S(walk*1.25))*2*sway),walk*1.25,false,[right,null]);
      if(t>4.81){
         const k=ease(t,6.92,7.94);
         person(girl,188+R(A(S(girl*.21))*2*gait),girl*.21,false,[null,[mix(girl+10,left[0],k),mix(215,left[1],k)]],gait)
      }
      v.save();v.globalAlpha=.78;v.drawImage(cast.canvas,0,0);v.restore();
      dust(v,clock);v.drawImage(frame.canvas,0,0);
      ledge50(clock);
      const edge=v.createRadialGradient(211,164,107,211,164,229);
      edge.addColorStop(0,'#100b1b00');edge.addColorStop(.56,'#100b1b42');edge.addColorStop(1,'#080812f6');blend(v,edge)
   }

   return (ctx,s)=>{
     const {cut,u,ending}=s.cine;
     if(!uncovered||uncovered.teru!==(img.bareTeru||img.teru))uncovered={...img,teru:img.bareTeru||img.teru};
     baseArt=s.dusk?.rescued&&!s.dusk?.returned?uncovered:img;
     const light=ending==='true'||ending==='walk46';
     const t=s.t||0;
     v.save();v.setTransform(1,0,0,1,0,0);
     if(cut==='garden46'||cut==='quiet'&&ending==='walk46')garden46(Story.after50*sat(u));
     else if(cut==='window')witness(8*sat(u));
     else if(cut==='path')path(7*sat(u),ending==='bad');
     else if(cut==='home')home(12*sat(u));
     else if(cut==='porch49'||cut==='quiet'&&ending==='true')kitchen49(t,!!s.dusk?.returned);
     else house(t,light);
     v.restore();
     ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(v.canvas,0,0,1248,936);ctx.restore()
   }
 }
 function paint(ctx,images,create,s){
   if(!frames.has(images))frames.set(images,init(images,create));
   frames.get(images)(ctx,s)
 }
 return {paint}
})();

