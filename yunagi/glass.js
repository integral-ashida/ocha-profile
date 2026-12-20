'use strict';
// 反射の奥 → 割れ目 → 床を走る影。四つのポーズを同じ縮尺のマップ上に配置。
const LookingGlass=(()=>{
 const c=n=>Math.max(0,Math.min(1,n)),sm=n=>{n=c(n);return n*n*(3-2*n)};
 const rect=(g,x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)};
 function light(g,x,y,r,clr){
   const a=g.createRadialGradient(x,y,2,x,y,r);
   a.addColorStop(0,clr);a.addColorStop(1,clr.slice(0,7)+'00');rect(g,x-r,y-r,2*r,2*r,a)
 }
 function closeup(g,images,x,y,w){
   g.drawImage(images.shade,0,0,96,95,Math.round(x-w/2),Math.round(y),w,w)
 }
 // ひびは乱数で描き直さず、同じ経路を外側へ伸ばす。
 function split(g,cx,cy,k){
   for(let i=0;i<14;i++){
     let a=i*2.4,x=cx,y=cy;
     for(let j=0;j<6;j++){
       const size=(j+1)*((i%3)+2.4),f=c(k*7-j);
       if(!f)break;
       const dx=Math.cos(a)*1.54,dy=Math.sin(a);
       for(let v=0;v<size*f;v++){
          const xx=x+dx*v,yy=y+dy*v;
          rect(g,xx,yy+1,1,1,'#060412bf');rect(g,xx,yy,1,1,'#ccdcf786')
       }
       x+=dx*size;y+=dy*size;
       a+=(j%2?1:-1)*.63
     }
   }
 }
 function beyond(g,img,s,t){
   if(s.room==='service'){
     // 内窓の向こうは、来たばかりの渡り廊下。
     g.drawImage(img.blossom,169,26,27,30);return
   }
   const f=s.fx;
   // 会話の向こうで、結露したガラスの同じ位置が手の形に曇る。
   if(s.dusk.palm&&f?.kind!=='slam'&&!s.chase){
     const a=sm((t-s.palmAt)/2.8)*(f?.kind==='press'?1-sm(f.u*3):1);
     g.save();g.globalAlpha=a*.82;
     for(const [xx,yy,k] of [[574,48,1],[593,65,-1]]){
        light(g,xx,yy,18,'#85aadb5e');
        for(let j=0;j<8;j++)rect(g,xx-(j<2||j>6?2:3),yy+j,j<2||j>6?5:7,1,'#adcad36e');
        for(let i=0;i<5;i++){
           const x=xx+(i-2)*k*2;
           for(let y=0;y<[4,8,10,8,7][i];y++)rect(g,x+(i-2)*k*y*.11,yy-y+(i===0?5:2),i===0?2:1,1,'#c1deea99')
        }
        for(let i=0;i<3;i++)rect(g,xx-2+i*2,yy+8,1,4+i*3,'#a2c1d243');
     }
     g.restore()
   }
   if(!s.chase&&f?.kind!=='press'&&f?.kind!=='slam')return;
   const u=f?.kind==='press'?f.u:1;
   g.save();
   const q=sm(u*5);
   g.globalAlpha=q*.93;rect(g,441,7,215,90,'#03040a');
   if(u<.54){
      g.globalAlpha=sm((u-.15)/.25)*.8;
      const w=28+Math.round(18*u);
      closeup(g,img,585,35,w)
   }else{
      g.globalAlpha=1-sm((u-.59)/.14);light(g,580,56,79,'#a1aed8aa');
      closeup(g,img,577,7+Math.sin(u*18),119)
   }
   g.restore()
 }
 function cracks(g,s){
   const f=s.fx;
   if(!s.chase&&f?.kind!=='press'&&f?.kind!=='slam')return;
   g.save();g.beginPath();g.rect(448,15,201,74);g.clip();
   split(g,583,52,sm(((f?.kind==='press'?f.u:1)-.536)*11));g.restore()
 }
 function cover(s){
    return s.fx?.kind==='veil'?s.fx.u:s.dusk.covered?1:0
 }
 function side(g,img,s,t,o){
   const main=o.id==='veil',cvr=main?cover(s):0;
   const w=main&&(s.mode==='drawVeil'||s.fx?.kind==='frost'||s.fx?.kind==='veil'&&s.veilTime>0);
   const a=main?(w?(s.fx?.kind==='frost'?s.fx.u*.4:.4+s.veilTime/11):0):
      s.chase&&s.chase.at===o.x?sm((s.chase.time-s.chase.shiver)*4)*sm((1.4-s.chase.time+s.chase.shiver)*3):0;
   if(a>0){
      g.save();g.beginPath();g.rect(o.x-16,27,32,52);g.clip();g.globalAlpha=sm(a*2);
      rect(g,o.x-16,27,32,52,'#050510');
      const width=Math.round(30+87*a);
      if(main)closeup(g,img,o.x-2,47-width*.26+1.5*Math.cos(t*5),width);
      else{
        // 脇窓ではガラスをなぞる長い指だけ。廊下に２体は出さない。
        const j=sm((s.chase.time-s.chase.shiver)*2.4);
        g.drawImage(img.shade,0,0,42,68,o.x-21,Math.round(65-j*44),42,68)
      }
      g.restore();
      light(g,o.x,55,40,'#b8c5ff3c');
      if(main&&s.veilTime>0){
        const v=c(s.veilTime/6.6);
        for(let j=0;j<38*v;j++){
           const dx=Math.round(13+(Math.cos(j*.26)+.8)*3);
           rect(g,o.x-dx,92+j,2*dx,1,'#04020ba0')
        }
      }
   }
   if(main)drawVeil(g,img,s,t,o,cvr)
 }
 function floor(g,img,s,t){
   const f=s.fx,crawl=s.chase;
   if(f?.kind==='press'||f?.kind==='slam'){
      const k=f.kind==='press'?sm((f.u-.61)/.39):1,v=f.kind==='slam'?f.u:0;
      if(k>0){
        const x=584+Math.round(25*v),y=75+Math.round(72*k);
        g.save();g.globalAlpha=Math.min(1,k*2);
        g.beginPath();g.rect(535,82,143,93);g.clip();
        for(let i=0;i<7;i++)rect(g,x-32+9*i,82,8,Math.round((y-82)*(.75+.1*Math.sin(i+t))),'#0d081ddd');
        g.fillStyle='#080410ae';g.beginPath();g.ellipse(x,y-4,49,10,0,0,2*Math.PI);g.fill();g.restore();
        g.save();g.globalAlpha=Math.min(1,k*2.2);g.drawImage(img.shade,96,1,96,94,x-48,y-92,96,94);g.restore();
        for(let j=0;j<23;j++){
          const v=sm(k*1.5-j*.023);if(v<=0)continue;
          const xx=577+v*((j*37)%126-63),yy=78+v*(49+j%4*9)-Math.sin(v*Math.PI)*(j%5*7+12);
          rect(g,xx,yy,2,2,'#c5dcf699');rect(g,xx+1,yy-1,1,1,'#ebffff9a')
        }
      }
   }
   if(crawl){
      const a=Math.round(crawl.x),b=Math.round(crawl.y),phase=crawl.stride/27;
      const leg=(phase%1)<.47?0:1;
      const dy=Math.round(3*Math.sin(phase*Math.PI*2));
      g.save();
      // 窓の下辺から床に伸びた影が腕の動きにつれて波打つ。
      const source=a>438?582:a>246?345:146;
      if(Math.abs(source-a)<152){
        for(let j=0;j<55;j++){
          let r=j/54,w=12+Math.round(r*13),xx=source+(a+60-source)*r;
          const yy=87+(b-98)*r;
          rect(g,xx-w+Math.sin(t*7+j*.4)*2,yy,2*w,2,'#0a07198a')
        }
      }
      for(let j=0;j<7;j++){
         const y=b-8+j*2;
         rect(g,a+6+j,y,74+Math.floor(Math.sin(j+t*7)*9),2,'#080214c7')
      }
      // 足が前に出る位置と失敗判定の距離は横向きの絵の先端を基準にする。
      g.drawImage(img.shade,leg*96,107,96,66,a,b-61+dy,96,66);
      for(let k=0;k<8;k++){
        let v=(crawl.time*1.6+k*.123)%1;g.globalAlpha=(1-v)*.72;
        rect(g,a+68+v*55,b-(k*17)%48+dy,3+(k%5),1,'#74659b')
      }
      g.restore()
   }
 }
 function panic(g,img,s,t){
   const f=s.fx;
   if(f?.kind!=='caught')return;
   const k=sm(f.u*3.5),n=Math.round(152+222*k);
   g.save();g.globalAlpha=sm(f.u*22)*sm((.74-f.u)*4);
   rect(g,0,0,1248,936,'#090613c0');g.imageSmoothingEnabled=false;
   const w=n*3;g.drawImage(img.shade,0,0,96,95,Math.round(624-w/2),Math.round(371-w*.25),w,w);
   g.restore()
 }
 return {beyond,side,cracks,cover,floor,panic}
})();
