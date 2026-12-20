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
 f.clearRect(0,0,w,h);
 // 最初に映り込みが曇り、霞の一番深いところで鏡の奥を入れ替える。
 const veil=ease(.015,.46)*(1-ease(.49,.97));
 const stairs=ease(.23,.8);
 f.globalAlpha=stairs;
 f.drawImage(hall,0,0);
 if(veil>0){
    f.globalAlpha=.82*veil;
    f.fillStyle='#5685a0';f.fillRect(0,0,w,h);
    const rad=9+Math.round(35*ease(.02,.58));
    f.globalAlpha=.92*veil;
    f.drawImage(mist,24-Math.round(rad/2),36-rad,rad,rad*2);
    f.globalAlpha=.4*veil;
    f.drawImage(mist,Math.round(5*Math.cos(u*11)),Math.round(19*Math.cos(u*7)));
    // 一度だけ水面のような淡い波が広がる。
    const k=ease(.04,.67);
    if(k>0&&k<1){
      f.fillStyle='#e7ffff';f.globalAlpha=.32*Math.sin(Math.PI*k);
      const rx=2+17*k,ry=3+31*k;
      for(let y=-Math.floor(ry);y<=ry;y++){
        const dx=Math.round(rx*Math.sqrt(1-(y/ry)**2));
        f.fillRect(23-dx,35+y,1,1);f.fillRect(24+dx,35+y,1,1)
      }
    }
 }
 // 残光と反射の筋は静かに呼吸する。光の粒はガラス面の奥で上へ流れる。
 const remaining=stairs*(1-.9*veil);
 f.globalAlpha=remaining*(.29+.055*Math.sin(t*1.52));
 f.drawImage(mist,0,-14);
 f.globalAlpha=.075*remaining;f.fillStyle='#cff3ff';
 for(let x=10;x<=37;x++){
   f.fillRect(x,52-x,1,3);
   f.fillRect(x,57-x,1,1);
   f.fillRect(x,87-x,1,4)
 }
 for(let j=0;j<7;j++){
   const a=(j*.387+t*(.13+.011*(j%3)))%1;
   const x=Math.round(14+(j*7)%20+1.6*Math.sin(t*1.3+j*3)),y=60-Math.round(a*39);
   f.globalAlpha=(.65*remaining+.58*veil)*Math.sin(Math.PI*a)**2;
   f.fillStyle=j%2?'#fff3c5':'#dcffff';f.fillRect(x,y,1,1)
 }
 f.globalAlpha=1;f.globalCompositeOperation='destination-in';
 f.drawImage(images.glass,0,0);f.globalCompositeOperation='source-over';
 g.drawImage(f.canvas,sx,sy)
}
