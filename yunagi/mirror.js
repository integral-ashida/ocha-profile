'use strict';
// 鏡の縁の奥。玄関の階段と同じ木目を一段ごとに切り出して、上へ行くほど段鼻を短くする。
const mirrorSurfaces=new WeakMap();
function drawMirrorDepth(g,images,s,t,o,sx,sy){
 let panel=mirrorSurfaces.get(images);
 if(!panel){
   const {width:w,height:h}=images.glass;
   panel=g.canvas.ownerDocument?.createElement('canvas')||new g.canvas.constructor(w,h);
   panel.width=w;panel.height=h;
   const c=panel.getContext('2d');c.imageSmoothingEnabled=false;
   const fill=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)};
   const sym=fn=>{fn(false);c.save();c.translate(w,0);c.scale(-1,1);fn(true);c.restore()};
   fill(0,0,w,h,'#06060d');
   // 踊り場の脇から、青い夕方の光が一筋だけ入る。
   fill(15,8,18,15,'#10101a');
   fill(17,8,13,14,'#070710');
   fill(19,10,10,10,'#0d0c15');
   fill(26,9,3,11,'#364058');
   fill(27,10,1,9,'#6a7790');fill(26,13,3,1,'#13141e');fill(26,16,3,1,'#1a1924');
   fill(17,20,14,1,'#343042');fill(24,20,5,1,'#746879');
   fill(17,21,14,1,'#17141f');fill(17,22,14,1,'#25202c');
   // 蹴込みを真正面から。棚のような逆向きの影を作らず、踏み板の上辺に細い明かりを残す。
   const y=[23,26,30,34,39,45,52,60,69];
   const lip=['#665353','#755b50','#806252','#936f5b','#ab8569','#bf926d','#c49267','#d6a16f'];
   for(let i=0;i<y.length-1;i++){
     const x=16-Math.floor(i*.82),b=w-x*2,h=y[i+1]-y[i],t=y[i];
     c.drawImage(images.stairs,4,15+i*9,38,9,x,t,b,h);
     fill(x,t,b,h,'#22101a5d');
     fill(x,t,b,1,lip[i]);
     fill(x,t+1,b,1,'#170f14a8');
     fill(x,t+h-1,b,1,'#100a10cb');
     fill(x,t,3,h,'#10081176');fill(w-x-4,t,4,h,'#1008118c');
     if(h>=5){
       fill(x+5+i%3*3,t+2,4,1,'#b5774840');
       fill(x+3,t+h-2,b-6,1,'#321a0e5e');
       fill(x+4+i%4,t,2,1,'#5d433180');
     }
   }
   // 鏡の左右に立つ低い親柱から、あがり口の上まで手摺を伸ばす。
   sym(right=>{
     for(let i=0;i<7;i++){
       const x=10+i,y=46-5*i;
       if(i%2===0){
          const h=[19,0,15,0,12,0,8][i];
          fill(x,y,2,h,'#281719');fill(x+1,y,1,h,right?'#815c41':'#6b4c38');
          fill(x,y+h-2,2,1,'#311d1a')
       }
       fill(x-1,y,3,5,'#1b1117');
       fill(x,y,1,5,right?'#9f7555':'#84583b');fill(x,y,1,1,'#b38a65')
     }
     fill(15,13,2,9,'#483234');fill(16,13,1,9,'#635359');
     fill(15,14,2,1,'#2a1920');fill(15,12,2,1,'#a08778');
     fill(10,45,4,22,'#2a181b');fill(11,46,2,20,'#714329');fill(11,48,1,16,'#936035');
     fill(10,41,3,4,'#57301f');fill(11,40,1,1,'#c38b55');fill(11,41,2,2,'#a77547');
     for(let y of [45,50,63]){
       fill(10,y,5,3,'#39221d');fill(10,y,5,1,'#ae7c4b');
       fill(11,y,2,1,'#d09752')
     }
   });
   const shadow=c.createLinearGradient(0,10,0,65);
   shadow.addColorStop(0,'#0a08174a');shadow.addColorStop(.49,'#0a061524');shadow.addColorStop(1,'#29131a00');
   fill(0,0,w,h,shadow);
   c.globalCompositeOperation='destination-in';c.drawImage(images.glass,0,0);
   mirrorSurfaces.set(images,panel)
 }
 g.drawImage(panel,sx,sy)
}
