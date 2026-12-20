'use strict';
// 玩具の汽車。客車に乗るのは、部屋の床にある玩具と同じ絵。
// 額絵と手元の絵は同じ原画。煙突から出たひとつの光だけが左から右へ渡る。
const ToyRoom=(()=>{
 const {tile,pen,starPoints}=WindowArt;
 const {round:R,sin,cos,PI,abs}=Math;
 const ink='#170f1c',wine='#6e2432',oak='#67382f',amber='#ca8750',gold='#f6c66e',cream='#fff3c5';
 const cars=[129,197,265,333];
 function wheel(p,x,y,r){
   const {disc,line,dot}=p;
   disc(x,y,r+1,ink);disc(x,y,r,'#805243');disc(x,y,r-1,'#2e1c2b');
   if(r>=5){
     for(let j=0;j<8;j++){
       const a=j*PI/4;
       line(x,y,x+sin(a)*(r-1.6),y+cos(a)*(r-1.6),'#a64335')
     }
     disc(x,y,3,ink);disc(x,y,2,amber);dot(x-1,y-1,cream)
   }else disc(x,y,1,gold)
 }
 function engine(g){
   const p=pen(g),{box,dot,line,edge,fill,oval,disc,gradient,halo}=p;
   const teal=gradient(0,57,0,100,['#69a592','#266066','#173346','#1b1a2f']);
   // 暖炉の火が射す運転室
   box(62,52,28,52,ink);box(63,54,26,47,teal);
   fill([59,55,62,51,74,48,87,50,93,53,93,56,59,56],wine,ink);
   edge([61,53,68,50,76,49,85,50,91,53],amber);
   box(59,55,34,1,'#e9844d');
   for(const x of [66,77]){
      box(x,59,9,18,ink);box(x+1,60,7,16,oak);
      box(x+2,61,5,14,gradient(0,61,0,76,['#9b4040','#f1a154','#ffe78c']));
      box(x+1,69,7,1,oak);dot(x+3,63,cream)
   }
   box(63,80,26,2,amber);box(65,84,22,14,'#123039');
   box(66,85,20,12,'#25575d');
   fill(starPoints(76,91,5),gold,oak);dot(76,89,cream);
   // 真鍮で巻いたボイラー
   box(26,73,40,28,ink);box(27,74,38,26,gradient(0,74,0,100,
    ['#285758','#73a186','#286166','#143243','#29202f']));
   oval(28,87,7,14,ink);oval(28,87,6,12,'#8d4d35');oval(28,87,4,10,'#1a303c');
   oval(27,87,2,5,amber);dot(26,85,cream);
   for(let x of [35,56]){
      box(x,74,4,26,ink);
      box(x+1,74,2,26,gradient(0,74,0,100,[amber,cream,amber,oak]));
   }
   for(let x=39;x<57;x+=4)dot(x,95,'#b98e6f');
   // 煙突とベル
   fill([28,55,42,55,39,64,39,72,42,74,28,74,31,72,31,64],'#2b2131',ink);
   box(27,54,16,4,ink);box(28,55,14,2,amber);line(31,58,33,70,'#986451');line(32,62,38,62,amber);
   box(30,71,10,2,amber);disc(52,65,3,ink);disc(52,65,2,gold);
   fill([50,66,54,66,55,71,58,73,46,73,49,71],amber,ink);
   box(50,68,2,4,gold);
   box(17,70,9,10,ink);box(18,71,7,8,amber);box(19,72,5,6,cream);
   halo(20,74,12,'#ffdb7185');dot(21,75,'#ffffff');
   box(21,98,72,7,ink);box(22,99,70,4,wine);box(23,99,69,1,'#ea7640');
   fill([26,102,31,103,26,115,13,115],wine,ink);line(17,113,25,107,amber);
   for(const x of [36,47])wheel(p,x,110,5);
   wheel(p,62,105,10);wheel(p,82,105,10);
   box(59,107,25,4,ink);box(60,108,23,2,amber);
   for(const x of [62,82]){disc(x,108,2,oak);dot(x,107,cream)}
 }
 function carriage(g,x,i){
   const p=pen(g),{box,dot,disc,gradient,jewel}=p;
   const toy=['rockHorse','sailBoat','toyDrum','rockHorse'][i];
   if(i===2){
     // 太鼓だけは小さいので、客車に合わせて拡大する。
     const drum=tile(g,'toy-v25-drum',30,24,b=>WindowArt.prop(b,null,{dusk:{}},0,{id:toy,x:15,y:24}));
     g.drawImage(drum,x-22,52,45,36)
   }else WindowArt.prop(g,null,{dusk:{}},0,{id:toy,x,y:88});
   for(const j of [-1,1])wheel(p,x+18*j,108,7);
   box(x-30,87,60,19,ink);
   box(x-29,88,58,16,gradient(0,88,0,104,['#dc6948','#ac3932','#73303b','#391d2c']));
   box(x-28,89,56,1,'#ffd278');box(x-27,102,54,1,amber);
   box(x-24,92,48,9,oak);box(x-23,93,46,7,'#702738');
   for(const j of [-1,1]){
     box(x+j*26,91,1,12,amber);dot(x+j*26,92,cream);
     box(x+j*14-6,96,12,1,amber)
   }
   // 中央の星はオルゴールの星と同じ形。
   jewel(x,96,5,'#af6142');disc(x,96,3,'#3e1f2f');dot(x,96,gold)
 }
 function picture(g){
   const p=pen(g),{rand,box,dot,line,fill,oval,gradient,halo,disc,jewel}=p;
   box(0,0,390,159,ink);
   box(4,4,382,151,gradient(0,7,0,124,['#101328','#253557','#80516c','#eda267','#a2584b']));
   // 星のある夜明け前の空。小さな星は音の列と重ならない高さに置く。
   for(let i=0;i<83;i++){
     const x=12+rand()*365,y=11+rand()*42;
     dot(x,y,rand()>.5?'#ffe6b990':'#acb5ce99')
   }
   for(let j=0;j<2;j++){
     for(let x=6;x<385;x++){
       const y=R(82+j*11+sin(x*.038+j*3)*7-abs(cos(x*.115+j))*4-2*rand());
       box(x,y,1,117-y,j?'#3a253a':'#774556');
       if(j&&x%6===0){
         const h=5+rand()*12;
         fill([x-4,y,x,y-h,x+4,y],'#3a253a')
       }
     }
   }
   // 淡い煙の中に五線を重ねる。
   for(let i=0;i<7;i++){
     const x=35+i*8,y=47-Math.sqrt(i)*8;
     oval(x,y,4+i*1.6,4+i*.5,'#d0aed046');oval(x-1,y-2,3+i*1.2,2+i*.4,'#fff2e435')
   }
   for(let j=0;j<5;j++)line(90,14+j*4,370,14+j*4,'#d9bf9f58');
   line(90,14,90,30,'#dbc3a675');line(368,14,368,30,'#dbc3a675');line(371,14,371,30,'#dbc3a675');
   // 五線に合わせて、客車と同じ間隔で四つの音符。
   for(const [i,x] of cars.entries()){
     const y=[26,22,31,26][i];
     oval(x,y,4,3,ink);oval(x,y,3,2,gold);dot(x-1,y-1,cream);
     box(x+3,y-12,2,13,ink);box(x+3,y-12,1,13,gold);
     line(x+3,y-12,x+8,y-9,amber);
     for(let j=0;j<=i;j++)dot(x-2*i+j*4,36,'#ffcf73')
   }
   box(6,114,378,35,'#231a2d');
   for(let x=9;x<386;x+=9)box(x,119,4,4,'#714036');
   box(6,116,378,3,'#181222');box(6,116,378,1,'#d79b66');box(6,118,378,1,'#693e36');
   box(65,99,294,4,'#170f1e');box(65,100,294,1,'#ae6951');
   engine(g);
   cars.forEach((x,i)=>carriage(g,x,i));
   // オルゴールから伸びるレールの矢印。両端に留め金。
   const Y=135;
   halo(35,Y,17,'#ff7f3d36');
   fill(starPoints(35,Y,11),'#d6924e',ink);
   fill(starPoints(35,Y,7),gold);dot(34,133,cream);
   line(50,Y,362,Y,'#cb8d4a');
   for(const x of [85,162,232,300,363]){
     fill([x-5,Y-4,x+2,Y,x-5,Y+4],gold);
   }
   for(const x of cars){jewel(x,Y,6,amber);disc(x,Y,3,ink);dot(x,Y,cream)}
   // 角飾り、飴色の木枠。
   for(let j=0;j<8;j++){
     let hi=[ink,oak,amber,'#e6af64','#7e3d34',ink,'#ae643e',ink][j];
     let lo=[ink,'#45222e','#643229',oak,amber,ink,'#cf884d',ink][j];
     box(j,j,390-j*2,1,hi);box(j,j,1,159-j*2,hi);
     box(j,158-j,390-j*2,1,lo);box(389-j,j,1,159-j*2,lo)
   }
   for(let x of [7,382])for(let y of [7,151]){
     jewel(x,y,6,amber);jewel(x,y,3,gold)
   }
   for(let j=0;j<340;j++)box(10+rand()*366,10+rand()*139,1+rand()*2,1,'#fde6ac13')
 }
 function prop(g,images,s,t,o){
   if(o.id!=='toySong')return false;
   const art=tile(g,'train-v25',390,159,picture);
   const tiny=tile(g,'train-tiny-v25',138,56,c=>{
     c.drawImage(art,0,0,138,56);
     const {box,line}=pen(c);
     box(0,0,138,1,ink);box(0,55,138,1,ink);
     line(1,1,136,1,'#c6884f');line(1,54,136,54,'#633333')
   });
   const x=R(o.x)-69,y=R(o.y)-56;
   g.save();g.imageSmoothingEnabled=false;
   g.fillStyle='#100c1a99';g.fillRect(x+1,y+1,138,56);
   g.drawImage(tiny,x,y);g.restore();return true
 }
 function board(g,images,s,t){
   const scale=g.canvas.width/416;
   g.save();g.setTransform(scale,0,0,scale,0,0);
   g.imageSmoothingEnabled=false;
   const {box,halo,disc,oval,fill,line}=pen(g);
   box(0,0,416,312,'#080514de');halo(208,150,218,'#9a545744');
   g.translate(13,76);
   g.drawImage(tile(g,'train-v25',390,159,picture),0,0);
   const tick=(t??s.t??0)-(s.fx?.start??0);
   const step=((tick-.30)%3.6+3.6)%3.6/.65;
   const k=Math.floor(step);
   if(k<=3){
     const x=cars[k],y=[26,22,31,26][k],a=step-k;
     g.globalAlpha=Math.min(1,3-3*a);
     halo(x,y,24,'#ffdb7d96');oval(x,y,3,2,cream);line(x+3,y-12,x+3,y,cream);
     halo(x,72,38,'#ffcc6a45');disc(x,96,3,gold);
     fill(starPoints(x,96,3),cream);
     halo(x,135,23,'#ffae3870');disc(x,135,4,gold);disc(x,135,2,cream);
     line(x-25,89,x+25,89,cream)
   }
   g.restore()
 }
 // 窓の紋と同じ輪郭。持ち物欄の地に影色が沈まないよう明るい縁を一周だけ入れる。
 function drawIcon(g,id){
   const {box,dot,line,edge,fill,disc,gradient,jewel,halo}=pen(g);
   if(id==='sun'){
     fill(starPoints(16,16,15,.66,8),gradient(5,4,19,29,['#fff6b8','#f09524','#a8502d']),oak);
     fill(starPoints(16,16,13,.66,8),'#ffc13f');
     for(let i=0;i<8;i++){
       const a=i*PI/4;
       line(16+sin(a)*8,16-cos(a)*8,16+sin(a)*13,16-cos(a)*13,i<3||i>5?cream:'#ffda63')
     }
     disc(16,16,8,'#904223');disc(16,16,7,'#ffcc4f');
     disc(16,16,6,gradient(16,11,16,22,['#fffabb','#ffd738','#dc771e']));
     disc(14,14,3,'#ffeda2');dot(13,13,'#fff');dot(16,12,'#fff');
   }else if(id==='star'){
     fill(starPoints(16,16,15.8,.50),amber,ink);
     fill(starPoints(16,16,14.5,.50),'#ffad72');
     const p=starPoints(16,16,13,.5);
     for(let j=0;j<10;j++){
       const k=(j*2+2)%20;
       fill([16,16,p[2*j],p[2*j+1],p[k],p[k+1]],
          ['#d13a49','#f9624c','#be2843','#ea5350','#8e1538','#de4653','#ff7670','#ac1838','#ec5365','#ff9280'][j])
     }
     fill(starPoints(16,16,4,.4),'#ffc57d');dot(16,15,cream);dot(14,10,'#fff7ba')
   }else if(id==='luna'){
     const col=gradient(7,7,17,29,['#e5fbff','#88bddf','#4776b6','#2d437a']);
     const shape=(k,c)=>{
       for(let x=1;x<=30;x++)for(let y=1;y<=30;y++)
         if((x-16)**2+(y-16)**2<=(14-k)**2&&(x-22)**2+(y-12)**2>=(12+k)**2)dot(x,y,c)
     };
     shape(0,'#3c4165');shape(1,'#caedff');shape(2,col);
     edge([6,13,7,10,10,7],'#ffffff');
     fill(starPoints(22,12,6,.32,4),cream,'#d09053');dot(21,11,'#ffffff');
   }else if(id==='mirror25'){
     line(15,17,26,28,ink);line(18,15,28,25,ink);
     for(let j=0;j<6;j++)line(17+j,18,26+j/2,27-j/2,[oak,'#99532a',amber,gold,cream,oak][j]);
     for(const n of [21,27])jewel(n,n,3,amber);
     disc(12,12,11,ink);disc(12,12,10,gradient(0,3,0,22,[gold,amber,oak]));
     disc(12,12,9,'#825135');disc(12,12,8,gold);disc(12,12,7,'#192c45');
     disc(12,12,6,gradient(9,6,14,18,['#486188','#8ed0e5','#4b6891']));
     line(7,13,13,7,'#d3ecf8');line(8,14,14,8,'#effbff');line(10,16,16,10,'#d7ecf5');
     for(const [x,y] of [[12,2],[2,12],[12,22],[22,12]]){dot(x,y,cream);dot(x+1,y,amber)}
     dot(6,6,'#fff');dot(7,5,cream)
   }else if(id==='latch25'){
     // 窓の金具。角軸と、真鍮の曲がった握り。
     fill([3,13,5,11,14,11,14,17,5,17,3,16],'#886148',ink);
     box(4,12,10,2,'#edca86');line(6,16,13,16,'#a66b45');line(4,13,4,15,'#51312d');
     disc(14,14,7,ink);disc(14,14,6,oak);disc(14,14,5,gold);disc(14,14,4,amber);
     line(11,12,14,10,cream);dot(18,15,oak);
     fill([12,12,16,10,20,12,24,8,26,4,29,5,29,10,26,15,20,18,20,23,18,27,14,28,12,26,15,22,15,18,11,16],
          gradient(16,10,24,21,[gold,amber,oak]),ink);
     edge([14,12,17,13,21,13,25,9,26,6],cream);edge([16,18,16,23,14,25],gold);
     edge([20,16,25,14,27,11],amber);disc(27,6,3,oak);disc(27,6,2,gold);dot(26,5,cream);
     disc(15,26,3,oak);disc(15,26,2,amber);dot(14,25,gold);
     jewel(15,14,4,amber)
   }
 }
 function icon(g,id,cx,cy,size=32){
   if(!['sun','star','luna','mirror25','latch25'].includes(id))return false;
   g.save();g.imageSmoothingEnabled=false;
   g.drawImage(tile(g,'toy-v25-'+id,32,32,b=>drawIcon(b,id)),R(cx-size/2),R(cy-size/2),size,size);
   g.restore();return true
 }
 return {prop,board,icon}
})();
