'use strict';
// 反射像の上に重ねる二枚目の銀膜。奥行きは消失点に向かって狭まる石段と側壁で表す。
// 最後に既存の鏡面と同じマスクを使うので、霞も光も木枠の外には描かれない。
const mirrorSurfaces=new WeakMap();
function drawMirrorDepth(g,images,s,t,o,sx,sy,progress){
 if(!(progress>0))return;
 const u=Math.min(1,progress),w=images.glass.width,h=images.glass.height;
 const ease=(lo,hi,x=u)=>{
   const a=Math.min(1,Math.max(0,(x-lo)/(hi-lo)));
   return a*a*(3-2*a)
 };
 let set=mirrorSurfaces.get(images);
 if(!set){
   const surface=()=>{
     const c=g.canvas.ownerDocument?.createElement('canvas')||new g.canvas.constructor(w,h);
     c.width=w;c.height=h;
     const p=c.getContext('2d');p.imageSmoothingEnabled=false;
     return p
   };
   const hall=surface(),mist=surface(),film=surface();
   const box=(x,y,width,height,ink)=>{hall.fillStyle=ink;hall.fillRect(x,y,width,height)};
   box(0,0,w,h,'#0f1024');
   // 石壁の縦目地と柱。縁の一段は影に沈める。
   for(let side=0;side<2;side++){
     hall.save();if(side){hall.translate(48,0);hall.scale(-1,1)}
     for(let j=0;j<4;j++){
       const x=11+2*j,y=11+2*j;
       box(x,y,2,54,['#171831','#1d2141','#2b3457','#3b4f70'][j]);
       box(x+1,y+1,1,44,['#242844','#303654','#3e4d70','#52698a'][j]);
       for(let z=y;z<39;z+=11-j)box(x,z,2,1,'#0c122474')
     }
     for(let j=0;j<4;j++){
       box(19+j,18-j,1,11+j,'#566980');
       box(19+j,17-j,1,1,'#8fa3bb')
     }
     hall.restore()
   }
   // 尖頭アーチの奥の光。階段の鼻先ほど薄く光る。
   box(20,19,8,9,'#a7c5d0');box(21,17,6,11,'#b9dae4');
   box(22,16,4,12,'#dbedef');box(23,15,2,13,'#fff8dc');
   box(21,26,6,2,'#f1ffe6');box(16,27,16,1,'#8eb3cf');
   const rise=[28,30,32,35,38,42,47,53,60,68];
   for(let j=0;j<rise.length-1;j++){
     const y=rise[j],d=rise[j+1]-y,l=19-j;
     const a=['#bdd8db','#a9c2d3','#97b2cb','#879ebd','#839bb6','#8096af','#7289a4','#657b9b','#607493'][j];
     const b=['#637f9c','#526a8e','#435982','#374875','#2f3d66','#293459','#20264a','#1c2041','#171934'][j];
     box(l,y,2*(24-l),d,b);
     box(l,y,2*(24-l),1,a);
     box(l-1,y,1,d,'#171832');box(48-l,y,1,d,'#171832');
     box(21+(j%2),y,6-(j%2),1,'#c9faff5c');
     if(d>=4){
       box(l,y+1,48-2*l,1,'#b4d8f12f');
       box(l,y+d-1,48-2*l,1,'#06082080');
       box(l+3+(j*17)%9,y+2,1,d-3,'#06082049')
     }
   }
   // 壁から階段を切り分ける石の笠木。段そのものの輪郭とは別の斜線。
   for(let i=0;i<39;i++){
     const x=18-Math.round(i*.217);
     box(x,23+i,1,1,'#a0b9ce');box(47-x,23+i,1,1,'#8296af');
     box(x-1,23+i,1,1,'#324062');box(48-x,23+i,1,1,'#293452')
   }
   const fog=mist.createRadialGradient(24,36,1,24,36,28);
   fog.addColorStop(0,'#eefafa');fog.addColorStop(.34,'#b8e6eeeb');
   fog.addColorStop(.70,'#92bfe494');fog.addColorStop(1,'#658dc200');
   mist.fillStyle=fog;mist.fillRect(0,0,w,h);
   set={hall:hall.canvas,mist:mist.canvas,film};mirrorSurfaces.set(images,set)
 }
 const {hall,mist,film:f}=set;
 const time=4.45*u, ramp=(lo,hi)=>ease(lo,hi,time);
 f.clearRect(0,0,w,h);
 const ink=(x,y,ww,hh,color,opacity=1)=>{
    if(opacity<=0)return;
    f.globalAlpha=Math.min(1,opacity);f.fillStyle=color;
    f.fillRect(Math.round(x),Math.round(y),ww,hh)
 };
 const bead=(x,y,alpha)=>{
    ink(x-1,y,3,1,'#b6f1ff',.44*alpha);ink(x,y-1,1,3,'#b6f1ff',.61*alpha);
    ink(x,y,1,1,'#fffff2',alpha)
 };
 // 映り込んだ明莉の胸元に波紋。縁まで届いたところから静かに暗くなる。
 const night=ramp(.21,1.15);
 ink(0,0,w,h,'#090d20',night);
 if(time<1.64){
   const k=ramp(.01,.87)*(1-ramp(.84,1.63));
   f.globalAlpha=k*.61;f.drawImage(mist,1,-1);
   for(let i=0;i<2;i++){
     const q=ramp(.06+.29*i,1.16+.29*i);
     if(q<=0||q>=1)continue;
     const rr=1+q*29,alpha=(1-q)*(.83-i*.32);
     for(let n=0;n<=Math.ceil(8*rr);n++){
       const a=.785398*n/rr;
       ink(23.5+rr*Math.cos(a),34+rr*Math.sin(a)*1.1,1,1,'#d9fcff',alpha)
     }
   }
 }
 // 視線が集まる消失点を最初に灯す。光を一様に切り替えず、段ごとの光が石に定着する。
 const arch=ramp(1.09,1.88);
 if(arch){
   f.globalAlpha=arch;f.drawImage(hall,0,0,w,28,0,0,w,28);
   f.globalAlpha=arch*(.32+.43*(1-ramp(1.52,2.17)));f.drawImage(mist,2,-16,44,72)
 }
 const edge=[28,30,32,35,38,42,47,53,60,68];
 const birth=[1.54,1.72,1.91,2.15,2.32,2.61,2.86,3.13,3.45];
 if(time>=4.1){
   f.globalAlpha=1;f.drawImage(hall,0,0)
 }else{
   for(let j=0;j<9;j++){
      const when=birth[j],k=ramp(when-.07,when+.49);
      if(k<=0)continue;
      const y=edge[j],ht=edge[j+1]-y;
      // 側壁は常に位置を保ち、各段は光の両端を結んでから厚みを持つ。
      f.globalAlpha=k;f.drawImage(hall,0,y,w,ht,0,y,w,ht);
      const span=5+j,v=ramp(when,when+.32),r=Math.round(span*v);
      const flash=ramp(when-.09,when+.1)*(1-ramp(when+.2,when+.6));
      ink(24-r,y,2*r,1,'#faffeb',flash);
      ink(24-r,y+1,2*r,1,'#b7f2ff',flash*.4);
      if(flash>0){
        for(const d of [-1,1]){
          const x=23.5+d*(r-.5);
          bead(x,y,flash);
          for(let p=0;p<3;p++){
             const q=ramp(when-.1+p*.04,when+.55);
             ink(x-d*(2+p)*q,y-(4+p*2)*q,1,1,'#ecfcff',flash*(1-q))
          }
        }
      }
   }
   f.globalAlpha=ramp(3.51,4.02);f.drawImage(hall,0,68,48,12,0,68,48,12)
 }
 // 銀の粉が集まって一段になり、そのあと少量だけ残る。
 for(let j=0;j<45&&time<4.07;j++){
    const m=j%9,n=(j*157%43)/42;
    const done=birth[m]+.19,begin=done-.59-(j%5)*.083;
    const v=ramp(begin,done);if(v<=0||v>=1)continue;
    const x=(6+36*n)*(1-v)+(24+(n-.5)*(9+2*m))*v;
    const y=edge[m]+(1-v)*(j%2?9:-10)-Math.sin(v*Math.PI)*(2+j%5);
    ink(x,y,1,1,j%3?'#cff6ff':'#fff1c4',Math.sin(Math.PI*v)*.91)
 }
 const pearl=ramp(3.48,3.90)*(1-ramp(3.94,4.43));
 f.globalAlpha=pearl*.46;f.drawImage(mist,-5,-3,58,86);
 f.globalAlpha=arch*(.24+.057*Math.sin(t*1.84));f.drawImage(mist,0,-14);
 for(let j=0;j<9;j++){
   const a=(j*.387+t*(.13+.011*(j%3)))%1,x=14+(j*7)%20+1.6*Math.sin(t*1.3+j*3),y=60-a*39;
   ink(x,y,1,1,j%2?'#fff3c5':'#dcffff',.75*ramp(1.28,3.62)*Math.sin(Math.PI*a)**2)
 }
 // 透過マスクは反射時と共通。木の枠には絵を重ねない。
 f.globalAlpha=1;f.globalCompositeOperation='destination-in';f.drawImage(images.glass,0,0);
 f.globalCompositeOperation='source-over';g.drawImage(f.canvas,sx,sy)
}
