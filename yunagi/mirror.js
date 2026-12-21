'use strict';
// 玄関と同じ木の色。手前の踏み板の角だけに光が残り、下の段ほど暗がりに溶ける。
const mirrorSurfaces=new WeakMap();
function drawMirrorDepth(g,images,s,t,o,sx,sy){
 let c=mirrorSurfaces.get(images);
 if(!c){
   const {width:w,height:h}=images.glass;
   c=g.canvas.ownerDocument?.createElement('canvas')||new g.canvas.constructor(w,h);
   c.width=w;c.height=h;
   const f=c.getContext('2d');
   const box=(x,y,a,b,color)=>{f.fillStyle=color;f.fillRect(x,y,a,b)};
   const both=draw=>{
     draw();
     f.save();f.translate(w,0);f.scale(-1,1);draw();f.restore()
   };
   box(0,0,w,h,'#030307');
   // 隅柱・梁。奥の一間は天井も見えない。
   for(let i=0;i<3;i++){
     const x=[10,14,17][i],beam=[11,18,23][i];
     const timber=['#301f1b','#21161a','#100e12'][i],rim=['#533a29','#322221','#191318'][i];
     box(x,beam,48-2*x,3,timber);box(x,beam+2,48-2*x,1,'#100b0f');
     box(x+2,beam,41-2*x,1,rim);
     both(()=>{
       box(x,beam,3,53-beam,timber);box(x+2,beam+2,1,52-beam,rim);
       box(x+1,beam+8,1,34-beam,'#110c1066');
       box(x,beam+2,4,2,'#0f0a10');box(x,beam+2,4,1,rim)
     })
   }
   // 踏み板は一枚ずつ横木目。蹴込みと手すりは玄関の階段の意匠。
   const ys=[32,34,36,39,43,48,54,61,69];
   const edge=['#130f12','#201719','#39251e','#4d3326','#6c4c35','#8d6243','#ab7950','#c6935c'];
   const board=['#08080b','#0e0b0f','#1f1413','#281916','#402820','#543623','#6e462d','#845633'];
   for(let i=0;i<8;i++){
     const y=ys[i],l=19-i,r=48-l,n=ys[i+1]-y;
     box(l,y,r-l,n,'#0c080c');
     box(l,y+1,r-l,n-1,board[i]);
     if(n>2)box(l,y+1,r-l,1,'#0b080e67');
     box(l,y+n-1,r-l,1,edge[i]);
     if(n>4){
       box(l+2,y+2,n+1,1,'#ecbc861e');
       box(r-n,y+3,n-3,1,'#2e180e68');
       box(l+1,y+n-2,n-1,1,'#c1875026');
       box(23+i%4,y+n-2,6,1,'#170e132e')
     }
     both(()=>{
       box(l,y,2,n,'#130e12aa');
       if(n>4)box(l+3,y+n-2,1,1,'#251915')
     })
   }
   // 手すりは頭の位置よりも低くなる。親柱で鏡の手前を縁取る。
   both(()=>{
     for(let i=0;i<5;i++){
       const x=10+i*2,y=27+i*2,b=[65,53,43,38,36][i];
       if(b>y){box(x,y,2,b-y,'#291816');box(x+1,y,1,b-y,['#805335','#623f2c','#40291f','#2a1d19','#1b1314'][i])}
     }
     for(let j=0;j<10;j++){
       const y=26+j;
       box(10+j,y,2,3,'#140d12');
       box(10+j,y,2,1,['#895b3f','#774e30','#6c432a','#503526','#472f20','#37251d','#2e1d19','#211717','#1a1214','#110d10'][j])
     }
     box(10,28,3,36,'#3d281f');box(11,37,1,23,'#71472d');box(12,31,1,31,'#241719');
     for(const y of [25,31,58]){
       box(10,y,4,3,'#492c1f');box(10,y,4,1,'#926339');
       box(10,y+2,4,1,'#221514')
     }
     box(10,23,3,2,'#6d4326');box(11,23,2,1,'#ad7950');
   });
   f.globalCompositeOperation='destination-in';f.drawImage(images.glass,0,0);
   mirrorSurfaces.set(images,c)
 }
 g.drawImage(c,sx,sy)
}
