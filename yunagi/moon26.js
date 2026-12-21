'use strict';
// 夜の寝室。月の光は鏡の中だけ。明かりを点けるたび、衣装戸が少し遅れて閉じる。
const Moon26=(()=>{
 const {tile,pen}=WindowArt,{sin,cos,abs,floor,round:R,min,max,PI}=Math;
 const ink='#100d1c',pitch='#060512',walnut='#39202b',red='#68243d',cherry='#993950',copper='#80452d',
       wood='#5a3430',oak='#935239',brass='#ce9050',honey='#efc77c',flax='#ffeabe',cream='#fff7cd',
       deep='#222444',slate='#424670',blue='#6977a3',wash='#94a9d3',pale='#c8e4fa',white='#f7fff4';
 const ease=(u,a,b)=>min(1,max(0,(u-a)/(b-a)));
 function under(g,img,s,t,m){
   if(!['watch25','basin25'].includes(m.key))return;
   const sleep=m.key==='watch25';
   const rug=tile(g,'moon-rug'+m.key,m.w,m.h,h=>{
     const {box,line,rand,halo,oval}=pen(h);
     const x=sleep?106:18,y=sleep?139:143,w=sleep?263:184,H=sleep?60:42;
     const pal=sleep?['#1a1426','#63414b','#592735','#945549','#4a2335','#c27e58']:['#171321','#45415a','#30324e','#796562','#25273b','#a48464'];
     box(x,y,w,H,'#07051579');
     for(let i=0;i<7;i++)box(x+i,y+i,w-i*2,H-i*2,pal[[0,1,4,3,2,2,4][i]]);
     for(let j=0;j<2300;j++)box(x+rand()*(w-3),y+rand()*H,rand()*3,1,rand()>.5?'#25142f24':'#cf958715');
     for(let j=0;j<2;j++){
       let xx=x+j*(w-1);
       for(let i=1;i<H-1;i+=2)box(xx-(j?0:4),y+i,2+rand()*5,1,pal[1]);
       for(let i=9;i<w-10;i+=10){
          const yy=y+(j?H-10:9);
          line(x+i,yy,x+i+3,yy+(j?-2:2),pal[2]);line(x+i+3,yy+(j?-2:2),x+i+6,yy,pal[2]);box(x+i,yy,1,1,pal[3])
       }
     }
     if(sleep){
       for(const a of [158,230,337]){
         box(a-2,0,5,95,'#24142129');
         for(let i=0;i<75;i++)box(a-28+rand()*55,13+rand()*72,1,1+rand()*6,'#92694712')
       }
       halo(230,69,68,'#26142386');
       for(let j=0;j<12;j++){
          const a=207+rand()*38,b=106+rand()*4;
          line(a,b,a+1+rand()*2,126+rand()*5,'#bd9d7718')
       }
     }
     else halo(155,95,123,'#ffb64817')
   });
   g.drawImage(rug,0,0)
 }
 function crescent(g,x,y,r,col,inside){
   const {disc,dot}=pen(g);
   disc(x,y,r,col);disc(x+R(r*.39),y-R(r*.32),r-.4,inside);
   dot(x-r+1,y-2,white)
 }
 function spark(g,x,y,t,c){
   const {dot,box,halo}=pen(g),u=max(0,sin(t*3.7)),r=R(3*u);
   halo(x,y,10,c+'82');box(x-r,y,2*r+1,1,c);box(x,y-r,1,2*r+1,c);dot(x,y,white)
 }
 function table(g,x,y,w){
   const {box,line,dot,gradient}=pen(g);
   box(x-w+2,y-25,w*2-4,20,ink);box(x-w+3,y-23,w*2-6,15,wood);
   for(let i of [-1,1]){
      const a=x+i*(w-5);
      box(a-2,y-20,5,20,ink);box(a-1,y-20,3,18,oak);line(a-1,y-18,a-1,y-6,brass);
      box(a-2,y-4,5,3,wood);dot(a-1,y-3,honey)
   }
   box(x-w+7,y-16,2*w-14,8,walnut);
   box(x-w+8,y-15,w*2-16,6,copper);
   line(x-w+8,y-15,x+w-9,y-15,oak);
   box(x-2,y-14,5,3,ink);box(x-1,y-14,3,2,brass);dot(x-1,y-14,flax);
   box(x-w,y-32,w*2,15,ink);box(x-w+1,y-31,w*2-2,11,gradient(x,y-31,x,y-20,[wood,oak]));
   box(x-w+2,y-20,w*2-4,1,brass);box(x-w+1,y-18,w*2-2,1,wood);
   for(let j=-1;j<=1;j+=2){box(x+j*(w-3),y-29,1,10,brass);box(x+j*(w-4),y-28,1,8,walnut)}
 }
 function boxArt(g,x,y,t,open){
   const {box,line,dot,halo,disc}=pen(g);
   box(x-10,y-2,22,4,'#1c0a2399');
   if(open){
     box(x-10,y-18,21,12,ink);box(x-9,y-17,19,11,brass);box(x-8,y-16,17,10,walnut);
     box(x-7,y-15,15,8,red);crescent(g,x,y-12,3,honey,red);
   }
   box(x-10,y-9,21,10,ink);box(x-9,y-8,19,8,red);box(x-9,y-8,19,4,open?walnut:cherry);
   if(open){
      for(let i=-6;i<=7;i+=2){box(x+i,y-9,1,4,brass);dot(x+i,y-8+sin(t*11+i*3),flax)}
   }else line(x-9,y-8,x+9,y-8,brass);
   box(x-9,y-5,19,1,honey);box(x-1,y-5,3,3,brass);dot(x-1,y-5,white);
   for(let j of [-1,1])box(x+j*8,y-4,1,4,brass);
   box(x+10,y-4,4,1,honey);box(x+13,y-4-(open?sin(t*7):1),1,3,brass);
   if(open){
      halo(x,y-7,22,'#ffb53553');
      for(let j=0;j<3;j++){
        const u=(t*.76+j/3)%1,xx=x-3+8*sin(t*1.6+j*2),yy=y-14-17*u;
        g.save();g.globalAlpha=sin(PI*u);box(xx,yy,2,1,honey);dot(xx+1,yy-1,cream);box(xx+1,yy-4,1,3,honey);dot(xx+2,yy-4,flax);g.restore()
      }
   }
 }
 function crib(g,img,s,t,o){
   const {x,y,id}=o,d=s.dusk,{box,oval,dot,line,fill,gradient,halo}=pen(g);
   if(id==='watch25'){
     const w=img.oakDoor.width;
     g.drawImage(img.oakDoor,x-floor(w/2),y-img.oakDoor.height);
     box(x-14,y-58,29,31,ink);box(x-13,y-57,27,29,gradient(x,39,x,70,['#4e3342','#9f6573','#e6a161']));
     for(let i=0;i<24;i++)box(x-12+i,y-57,1,29,i%3?'#3d40501d':'#ffd6863c');
     const u=t-(s.nurseryBeat31??-12);
     if(!d.luna&&u>.31&&u<2.88){
       const v=ease(u,.31,1.19)*ease(2.88-u,0,.58);
       g.save();g.beginPath();g.rect(x-13,y-57,27,29);g.clip();
       const h=x+20-R(22*v);oval(h,y-39,10,12,'#180f21d9');box(h-10,y-38,21,12,'#180f21d9');g.restore()
     }
     for(let i of [-6,6])box(x+i,y-57,1,29,walnut);box(x-13,y-45,27,2,walnut);
     line(x-14,y-27,x+14,y-27,brass);halo(x,y-43,31,'#ffa65a28')
   }else if(id==='tune31'){
     table(g,x,y,27);
     if(!d.gotBox31&&!d.box31&&!d.cradle31){
        boxArt(g,x,y-23,t,false);spark(g,x-6,y-32,t,honey)
     }else{
        box(x-10,y-29,21,6,'#d494632f');box(x-9,y-25,8,2,'#652334')
     }
   }else if(id==='sisters31'){
     const f=tile(g,'nurseryPicture31',48,61,h=>{
        const {box,line,fill,oval,gradient,dot,rand}=pen(h);
        for(const [i,c] of [ink,brass,wood,oak,brass,walnut].entries())box(i,i,48-2*i,61-2*i,c);
        box(6,6,36,49,gradient(0,7,0,53,['#342735','#341b2e','#ca7955']));
        box(10,10,16,25,'#c97858');box(17,10,2,25,walnut);box(10,20,16,2,walnut);
        oval(32,24,9,10,ink);oval(35,17,5,4,ink);oval(30,26,6,7,'#d89363');
        fill([22,21,34,16,39,24,37,37,30,31,34,26,29,23,24,25],ink);dot(26,27,walnut);
        fill([22,38,26,32,34,32,41,41,41,54,19,54],'#4a4154');line(26,32,30,38,'#bb926c');
        fill([32,41,17,37,15,39,28,47],'#ce935f');
        oval(12,42,5,7,ink);oval(14,42,4,4,'#de9d71');dot(16,42,ink);dot(13,41,ink);
        fill([7,42,18,46,32,47,39,54,7,54],'#94847e');
        for(let i=0;i<720;i++)box(6+rand()*35,6+rand()*48,1,1,i%2?'#ce82722f':'#4c254829')
     });g.drawImage(f,x-24,y-61)
   }else if(id==='rock31'){
     const z=t-(s.rock31??-40);
     g.save();g.translate(x,y-2);if(z<11)g.rotate(.139*sin(z*4)*(1-z/12));
     for(let i of [-1,1]){
       line(i*8,-14,i*12,-3,ink);line(i*8+1,-14,i*12+1,-3,oak);line(i*8+2,-14,i*12+2,-3,brass)
     }
     fill([-22,-20,-22,-26,-16,-31,-16,-36,-14,-33,-10,-37,-8,-27,-3,-20,11,-19,20,-14,17,-6,13,-14,7,-10,-12,-10,-12,-23,-18,-19],oak,ink);
     fill([-11,-31,-7,-31,-3,-24,-1,-18,-7,-22],walnut);line(-21,-24,-16,-30,brass);dot(-16,-27,ink);
     line(-18,-20,-14,-25,red);line(-14,-25,-11,-24,cherry);
     box(-5,-19,13,6,red);box(-5,-19,13,2,brass);box(3,-17,2,5,cherry);
     for(let i=-22;i<=22;i++){let h=-i*i*.013;box(i,h-2,1,4,ink);box(i,h-1,1,2,oak);dot(i,h-1,brass)}
     g.restore()
   }else return false;
   return true
 }
 function mirror(g,img,s,t,a){
   const {box,line,edge,dot,oval,fill,disc,halo,gradient}=pen(g),p=s.kids[0],d=s.dusk;
   const x=337,y=56;
   for(let k of [-1,1]){
     const u=x+k*27;
     box(u-2,42,5,51,ink);box(u-1,44,3,47,oak);box(u-1,43,1,47,brass);
     for(let yy of [45,60,78]){disc(u,yy,3,walnut);disc(u,yy,2,brass);dot(u,yy-1,cream)}
   }
   for(let [r,c] of [[26,ink],[25,copper],[24,brass],[23,walnut],[22,oak],[21,ink],[20,'#304457']])oval(x,y,r,r+10,c);
   g.save();g.beginPath();g.ellipse(x,y,20,30,0,0,Math.PI*2);g.clip();
   box(x-21,y-31,44,64,gradient(x,y-31,x,y+31,a.dark?['#081127','#263568','#43538e']:['#3a4354','#8596a3','#394350']));
   for(let j=-1;j<=1;j++)box(x+16*j,y-28,2,58,'#171f3651');
   const dx=p.x-x;
   if(abs(dx)<60){
      g.save();g.globalAlpha=.65;g.imageSmoothingEnabled=false;
      const row=({up:0,left:1,right:2,down:3})[p.dir],col=p.go?[0,1,2,1][floor(p.distance/7)%4]:1;
      g.drawImage(img.akari,32*col,32*row,32,32,x-10+R(dx*.47),y+10-R((p.y-115)*.15),21,21);g.restore()
   }
   if(!d.luna){
      if(a.dark){
         halo(x,y-5,23,'#8dceffab');crescent(g,x,y-5,10,pale,'#2d4270');
         line(x-8,y-10,x-8,y-4,white);
         if(!a.girl?.away){
            for(let j=0;j<4;j++){
              line(x-19,y+j-6,x-7+j%2,y+j*2-8,pitch);
              line(x-19,y+j-5,x-7+j%2,y+j*2-7,ink);
              dot(x-7+j%2,y+j*2-8,'#504150')
            }
            fill([x-20,y-12,x-11,y-7,x-13,y-1,x-20,y+8],ink)
         }else spark(g,x-7,y-11,t,pale)
      }else crescent(g,x,y-5,10,'#b4becb','#798b9b')
   }
   line(x+6,y-25,x-22,y-7,'#eaf5ff66');line(x+9,y-24,x-19,y-6,'#eff4ff43');
   line(x+19,y-12,x-18,y+16,'#e1eeff42');line(x+19,y-8,x-18,y+20,'#f6eaff26');
   if(!a.dark)halo(x-9,y-8,21,'#fff4c28d');
   g.restore();
   for(let j of [-1,1]){line(x+4*j,y-33,x+10*j,y-35,brass);dot(x+8*j,y-34,honey)}
   disc(x,y-35,4,ink);disc(x,y-35,3,brass);disc(x,y-35,2,copper);dot(x-1,y-36,cream)
 }
 function door(g,x,y,a,t){
   const {box,line,edge,fill,dot,gradient,halo}=pen(g);
   const h=72,u=a.girl?ease(a.girl.age,.28,.88):a.stroke>0?sin(PI*min(1,a.stroke/.64))*.21:0;
   const w=R(23*u);
   box(x-25,y-h,51,h-3,ink);
   for(let k of [-1,1]){
      let xx=x+k*22;
      box(xx-2,y-13,5,13,ink);box(xx-1,y-9,3,8,copper);
      box(xx-2,y-h+2,5,h-7,wood);
      line(xx-1,y-h+4,xx-1,y-6,oak)
   }
   box(x-21,y-h+5,43,h-13,pitch);
   box(x-26,y-h-1,53,6,walnut);box(x-26,y-h,53,1,brass);box(x-25,y-h+1,51,2,copper);
   box(x-24,y-10,49,5,walnut);box(x-24,y-10,49,1,oak);box(x-23,y-7,47,1,wood);
   for(let k of [1,-1]){
      g.save();g.translate(x,y);if(k===-1)g.scale(-1,1);
      const inner=1+R(w*.63),out=21,flat=R(w*.31);
      fill([inner,-67+flat,out,-67,out,-10,inner,-10+flat],gradient(0,-5,20,-5,[walnut,wood,copper]),ink);
      line(inner+1,-66+flat,inner+1,-11+flat,oak);
      for(let [a,b] of [[-63,-35],[-29,-13]]){
        let y0=a+flat,y1=b+flat;
        edge([inner+3,y0,18,a,18,b,inner+3,y1,inner+3,y0],walnut);
        line(inner+4,y0+1,17,a+1,copper);line(inner+3,y1+1,18,b+1,oak)
      }
      box(inner+2,-34+flat,3,5,ink);box(inner+2,-34+flat,2,3,brass);dot(inner+2,-34+flat,flax);
      g.restore()
   }
   if(a.stroke>0&&!a.girl){
      for(let i=0;i<3;i++)line(x+3,y-34+2*i,x-1,y-32+2*i,'#dab699')
   }
 }
 function prop(g,img,s,t,o){
   if(s.room==='basin25')return crib(g,img,s,t,o);
   if(s.room!=='watch25')return false;
   const {x,y,id}=o,d=s.dusk,a=s.moon31||{};
   const {box,dot,line,fill,disc,gradient,halo,oval,edge}=pen(g);
   if(id==='lamp31'){
     oval(x,y-4,12,4,ink);oval(x,y-5,10,3,oak);oval(x,y-6,7,2,brass);oval(x,y-6,4,1,walnut);
     box(x-3,y-58,7,53,ink);box(x-2,y-58,5,51,wood);box(x-1,y-58,1,51,brass);
     for(let v of [-10,-16,-39,-46]){disc(x,y+v,3,walnut);box(x-2,y+v-1,5,2,brass);dot(x-2,y+v-1,honey)}
     const xs=x+9+R(sin((t-a.shift)*16)*3*ease(.55-(t-a.shift),0,.46)||0);
     line(x+8,y-53,xs,y-25,honey);disc(xs,y-24,3,ink);disc(xs,y-24,2,cherry);dot(xs-1,y-25,white);
     fill([x-8,y-71,x+8,y-71,x+16,y-49,x+9,y-46,x-9,y-46,x-16,y-49],a.dark?'#715153':gradient(x,y-71,x,y-46,['#c37b46','#ffda83','#fffade','#ffbd59']),ink);
     for(let i=-2;i<=2;i++)line(x+i*3,y-69,x+i*6,y-48,'#7e3c3455');
     box(x-8,y-70,17,1,a.dark?wood:cream);box(x-10,y-47,21,1,a.dark?copper:cream);
     if(!a.dark)halo(x,y-51,42,'#ffbb518d')
   }else if(id==='cup31')door(g,x,y,a,t);
   else if(['bed31','sill31'].includes(id)){
      if(id==='sill31')mirror(g,img,s,t,a);
      const w=id==='sill31'?30:18;
      table(g,x,y,w);
      box(x-11,y-29,22,7,'#561628');line(x-10,y-23,x+10,y-23,'#ac4a43');
      for(let i of [-1,1]){dot(x+i*9,y-28,brass);dot(x+i*9,y-24,oak)}
      if(d.cradle31===id)boxArt(g,x,y-24,t,a.song>0);
      else if(id==='bed31'&&d.box31&&!d.luna)dot(x+8,y-27,'#ffd38a');
      if(id==='sill31'){
        box(x+17,y-37,6,11,ink);box(x+18,y-36,4,9,blue);line(x+19,y-35,x+19,y-30,wash);
        box(x+19,y-40,3,5,brass);dot(x+19,y-39,white)
      }
   }else if(id==='keys31'){
     const k=a.piano>0;
     for(let i of [-1,1]){box(x+i*20-2,y-10,5,10,ink);box(x+i*20-1,y-7,3,6,wood)}
     box(x-24,y-31,49,27,ink);box(x-23,y-30,47,25,'#6f2936');box(x-23,y-30,47,2,'#c36d41');
     box(x-21,y-26,43,9,walnut);box(x-21,y-16,43,9,ink);
     line(x-20,y-26,x+20,y-26,'#270b1a');
     for(let i=-3;i<=3;i+=2)box(x+i*2,y-24,2,3,brass);
     for(let i=0;i<14;i++){
        const xx=x-20+i*3;
        box(xx,y-15+(k&&i===floor(t*8)%14?1:0),3,7,i%2?'#b29b80':'#d2c4a8');
        if(![2,6].includes(i%7))box(xx+2,y-15,2,4,ink)
     }
     if(k)halo(x,y-11,25,'#efbf8a5d')
   }else if(id==='cloth31'){
     box(x-29,y-76,58,75,ink);
     box(x-33,y-78,67,4,copper);line(x-33,y-78,x+33,y-78,honey);
     for(let i=-28;i<=28;i++){
       let c=['#231a34','#312443','#433355','#5f415b','#66455a','#523a56','#392846','#241a34'][(i+32)%8];
       box(x+i,y-73,1,71-2*sin(i*.76),c);dot(x+i,y-6-2*sin(i*.76),oak)
     }
     for(let j=0;j<16;j++)box(x-1,y-69+4*j,3,1,brass);
     for(let i=0;i<5;i++)line(x-31,y-75+i,x+31,y-75+i,i%2?walnut:wood);
   }else return false;
   return true
 }
 // 顔を上げず、戸棚から裸足で出てくる。頭と体を別の歩幅で揺らす。
 function girl(g,z,t,listen,hit){
   const {box,dot,line,edge,oval,fill,halo}=pen(g);
   const er=ease(z.age,.61,.96);
   if(!er)return;
   const x=R(z.x),y=R(z.y);
   const k=z.next?sin(z.step*.295):0,lean=listen?2:0;
   g.save();g.translate(x,y);
   if(er<1){g.beginPath();g.rect(-12,-35,25,R(35*er));g.clip()}
   if(z.dir<0)g.scale(-1,1);
   oval(0,-1,11,3,'#01020aa0');
   for(let i of [-1,1]){
     const xx=R(i*3+k*i*3),yy=min(0,R(i*k*3));
     line(i*3,-10,xx,yy-2,pitch);line(i*3+1,-9,xx+1,yy-2,'#544053');box(xx,yy-2,3,2,'#a57c7b')
   }
   const u=R(abs(k));
   g.translate(0,u);
   fill([-5,-20,6,-20,7,-12,9,-6,5,-4,2,-5,-3,-4,-8,-6,-6,-13],'#182039',pitch);
   fill([-2,-17,4,-17,7,-7,4,-6,0,-7,-3,-5,-6,-6],'#3e475e');
   for(let j=-2;j<=2;j++)line(j,-12,j*2,-7,j%2?'#25273e':'#55586e');
   box(0,-11,1,3,'#6a4b51');
   for(let i of [-1,1]){
     const xx=i*7+R(k*i*2)+lean;
     line(5*i,-18,xx,-10,pitch);line(6*i,-18,xx+i,-10,'#505870');
     box(xx,-11,2,3,'#aba1a4');dot(xx,-8,'#b2a1a3')
   }
   g.translate(z.dir!==0?2+lean:0,lean+R(sin(t*2)*.64));
   oval(0,-23,8,9,pitch);oval(1,-23,7,8,'#171326');
   if(z.dir!==0)fill([3,-24,7,-24,7,-21,8,-19,6,-18,6,-16,2,-15],'#ae9ca1');
   else oval(0,-20,6,6,'#a49398');
   const n=hit?3:z.dir!==0?1:0;
   fill([-8,-23,-7,-28,-3,-31,4,-31,8,-26,8,-23,6,-19-n,5,-15-n,4,-21-n,2,-12,0,-17,-2,-10,-4,-14,-6,-8,-8,-15],pitch);
   for(let i=-3;i<=3;i++){
     const xx=2*i,k=i<1?(i%2===0?11:15):8;
     line(xx,-26+abs(i),xx-1,-23+k,i%2?'#121126':'#21192d')
   }
   edge([-7,-25,-7,-27,-4,-30,-1,-31,3,-31],'#55506a');
   if(hit||!listen&&z.urgent)dot(6,-20,'#fbf5dc');
   g.restore()
 }
 function over(g,img,s,t,m,cx,cy){
   if(!['watch25','basin25'].includes(m.key))return;
   const {box,line,halo,dot,fill,oval,gradient}=pen(g);
   if(m.key==='basin25'){
      halo(61,114,54,'#ffbf5839');halo(238,61,47,'#f9ac7528');
      return
   }
   const p=s.kids[0],a=s.moon31||{},d=s.dusk,z=a.girl;
   const peek=s.fx?.kind==='blanket31'?s.fx.u:-1;
   const fade=peek>.26?1:a.dim||0,hit=s.fx?.kind==='darkChild31',u=hit?s.fx.u:0;
   if(fade>0){
      g.save();g.globalAlpha=fade;
      const tint=g.createRadialGradient(p.x,p.y-13,14,p.x,p.y-13,60);
      tint.addColorStop(0,'#040a264c');tint.addColorStop(1,'#040a26a1');box(0,0,m.w,m.h,tint);
      halo(337,51,89,'#688afa31');halo(p.x,p.y-14,52,'#e7c7cb16');
      halo(158,119,36,'#a09bdb35');halo(166,151,18,'#ffad4b60');
      dot(167,150,flax);box(165,149,3,2,'#ea654b');
      fill([318,72,352,72,390,194,333,194],gradient(335,72,346,194,['#90b7ff2c','#bfd8ff00']));
      for(let j=0;j<12;j++){
        const f=(j*23+8*t)%83;dot(322+f*.29+(j*19)%32,78+f,'#cee4ff61')
      }
      if(!d.luna){
         // 鏡台を照らす部分だけは、消灯後のほうが明るい。
         g.save();g.globalAlpha=.92;g.beginPath();g.ellipse(337,56,19.8,29.7,0,0,Math.PI*2);g.clip();
         mirror(g,img,s,t,a);g.restore();
         halo(337,51,23,'#aabbef39');
         if(z?.away)spark(g,329,46,t,white)
      }
      if(d.cradle31&&a.song)halo(d.cradle31==='sill31'?337:103,90,33,'#ffbc605e');
      g.restore()
   }
   if(fade<1){
     g.save();g.globalAlpha=1-fade;
     halo(158,122,113,'#ffad413e');halo(158,122,35,'#ffb45652');
     fill([144,129,170,129,219,213,96,213],gradient(155,129,155,215,['#ffce7132','#ffdc9300']));g.restore()
   }
   if(a.bleach&&!a.dark&&t-a.shift<.14){
      g.save();g.globalAlpha=.5*(1-ease(t-a.shift,0,.14));girl(g,a.bleach,t,false,false);g.restore()
   }
   if(d.luna&&!z&&!a.dark&&(!d.tucked31||peek>=0&&peek<.28)){
     if(peek>=0){g.save();g.translate(0,R(ease(peek,0,.28)*20))}
     const k=sin(t*2)>.2?1:0;
     oval(51,118-k,11,5,'#40353a73');line(42,117-k,49,114-k,'#b2bbd381');
     box(46,112-k,11,3,'#2b1c2b6d');
     if(peek>=0)g.restore()
   }
   if(peek>=.26){
      // 肩越しに、いままで背後にいた子のほうが先に振り向く。
      const v=ease(peek,.26,.59),w=ease(peek,.61,.92);
      const xx=p.x+(p.x<60?23:-23);
      const X=R(233-(233-xx)*w);
      if(v>.41&&w>.8)girl(g,{x:X,y:p.y+3,age:1,step:0,dir:0},t,false,true);
      g.save();g.globalAlpha=1-ease(peek,.65,.87);box(cx,cy,416,312,'#030311');g.restore()
   }
   if(z){
      const listen=!z.next&&z.away;
      girl(g,z,t,listen,hit);
      if(z.x>135&&z.x<183&&z.y<174){
        // 子供が奥を通るときはスタンドが手前。
        g.save();g.globalAlpha=.96;
        // かさと支柱の範囲を光源抜きで描く。
        g.beginPath();g.moveTo(150,103);g.lineTo(166,103);g.lineTo(174,126);g.lineTo(164,128);
        g.lineTo(161,128);g.lineTo(161,164);g.lineTo(155,164);g.lineTo(155,128);g.lineTo(149,128);g.lineTo(142,126);g.closePath();g.clip();
        prop(g,img,s,t,{id:'lamp31',x:158,y:174});box(141,102,35,64,'#040a2680');g.restore()
      }
      if(z.urgent||d.luna&&z.warm>0){
        const pressure=z.urgent?ease(145-Math.hypot(p.x-z.x,p.y-z.y),0,130):.22;
        const v=g.createRadialGradient(p.x,p.y-12,39,p.x,p.y-12,218);
        v.addColorStop(0,'#12031200');v.addColorStop(1,'#220411bd');
        g.save();g.globalAlpha=pressure;box(cx,cy,416,312,v);g.restore()
      }
   }
   if(hit){
     const xx=p.x,yy=p.y;
     if(u>.19){
       g.save();g.globalAlpha=ease(u,.19,.29);
       for(let j=-21;j<22;j++){
         const f=abs(j),r=R((42-f)*ease(u,.19,.45));
         box(xx+j,yy-r,1,r+2,pitch)
       }
       g.restore();
     }
     if(u>.32){
       g.save();g.globalAlpha=ease(u,.32,.55);box(cx,cy,416,312,'#040410');
       if(u>.52){
         const v=ease(u,.52,.60)*(1-ease(u,.78,.96));
         g.globalAlpha=v;
         // 最後に灯りが一度だけ戻る。鏡の中と手前のふたり。
         halo(337,54,75,'#85a4da6d');oval(337,54,24,34,wood);oval(337,54,22,31,wash);oval(337,54,21,30,deep);
         g.drawImage(img.akari,32,0,32,32,321,45,32,32);
         g.save();g.globalAlpha*=.59;
         oval(337,54,21,30,'#344165');
         line(318,49,347,30,'#d1edff80');line(315,55,350,33,'#c7e6ff55');
         g.restore();
         const h=R(ease(u,.62,.78)*7);
         girl(g,{x:337,y:104-h,age:1,dir:0,step:0},t,true,false);
       }
       g.restore()
     }
   }
 }
 return {under,prop,over,board(){}}
})();
