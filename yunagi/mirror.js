'use strict';
// ２８ドットの鏡面。奥ほど輪郭を消し、足元の段だけが玄関の光を拾う。
const mirrorSurfaces=new WeakMap();
function drawMirrorDepth(g,images,s,t,o,sx,sy){
 let c=mirrorSurfaces.get(images);
 if(!c){
   const {width:w,height:h}=images.glass;
   c=g.canvas.ownerDocument?.createElement('canvas')||new g.canvas.constructor(w,h);c.width=w;c.height=h;
   const f=c.getContext('2d');
   const box=(x,y,a,b,color)=>{f.fillStyle=color;f.fillRect(x,y,a,b)};
   let seed=541;
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216;
   box(0,0,w,h,'#030307');
   // 両側の積み石と手前に垂れる錆びた鎖。奥は何も見えない。
   for(const sign of [1,-1]){
     f.save(); if(sign<0){f.translate(48,0);f.scale(-1,1)}
     for(let u=0;u<4;u++){
       let x=[10,13,15,17][u],y0=10+5*u,ww=[3,2,2,1][u];
       for(let y=y0;y<63-u*5;y+=8-u){
         let col=[['#392c2c','#53423a'],['#2b2222','#443332'],['#201c20','#2a2226'],['#130f14','#1b1517']][u];
         box(x,y,ww,7-u,col[rand()>.5?1:0]);
         box(x,y,1,6-u,'#06070a60');
         if(rand()<.52)box(x+ww-1,y,1,1,'#cf968035')
       }
     }
     for(let j=0;j<6;j++)box(12+j,14+j*2,1,2,'#0d0b0d');
     if(sign===1)for(let y=14;y<36;y+=4){
       box(13,y,1,5,'#0c090d');box(12,y+1,3,2,'#090709');box(12,y+1,1,1,'#796052')
     }
     f.restore()
   }
   // 石段の上面。黒い突き当たりへと消える。角が欠けたところから雨だれが伝う。
   const tones=['#191620','#28232d','#39303a','#504447','#655456','#816c65','#9b8371'];
   const ys=[35,37,39,42,46,51,57,65];
   for(let i=0;i<7;i++){
     let y=ys[i],n=ys[i+1]-y,l=17-i,r=48-l;
     box(l,y,r-l,n,'#0b0a0e');box(l,y+1,r-l,n-1,tones[i]);
     box(l,y+1,r-l,Math.max(1,n-2),'#0c0b1380');
     box(l,y+1,2,n-1,'#100f1590');box(r-2,y+1,2,n-1,'#0e090b99');
     for(let j=0;j<n+2;j++){
       let X=l+Math.floor(rand()*(r-l)),Y=y+1+Math.floor(rand()*(n-1));
       box(X,Y,1,1,rand()<.8?'#0b090c57':'#c8d7ee21')
     }
     if(n>3)box(l+5+(i*5)%7,y+1,1,n-1,'#1c121484')
   }
   for(let j=0;j<30;j++){
      const x=17-Math.floor(j/4.17);
      box(x-1,j+35,1,1,'#130e16');box(48-x,j+35,1,1,'#19171c')
   }
   // 手前にだけ残る引きずったような跡。
   for(let j=0;j<19;j++){
      const x=Math.round(28-1.8*Math.sin(j*.19));
      box(x,j+47,j>14?3:1,1,'#50131bba');
      if(rand()<.42)box(x-2,j+47,1,1,'#671e1ec2')
   }
   f.globalCompositeOperation='destination-in';f.drawImage(images.glass,0,0);mirrorSurfaces.set(images,c)
 }
 g.drawImage(c,sx,sy)
}
