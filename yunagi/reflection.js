'use strict';
// 出口の姿見。窓の内側でだけ、足を止めても先へ進む二人。
const Reflection=(()=>{
 function glass(g,img,s,t){
   const p=s.kids[0],d=s.dusk,f=s.fx,approach=f?.kind==='runAhead',hit=f?.kind==='visage';
   const round=Math.round,shade=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const figure=(im,c,row,x,y,alpha=1)=>{
     g.globalAlpha=alpha;g.drawImage(im,32*c,32*row,32,32,round(x)-16,round(y)-31,32,32);
     g.globalAlpha=1
   };
   g.save();g.beginPath();g.rect(132,23,46,63);g.clip();g.imageSmoothingEnabled=false;
   const dusk=g.createLinearGradient(0,26,0,84);dusk.addColorStop(0,'#351f32');dusk.addColorStop(.59,'#825052');dusk.addColorStop(1,'#33243b');
   shade(132,23,46,63,dusk);
   shade(141,23,28,33,'#261726');shade(143,25,24,29,'#070917');
   for(let j=0;j<5;j++){
     const y=53+j*7;
     shade(132,y,46,1,'#392130');
     shade(132,y+1,46,1,'#c48b713d');
     shade(145-3*j,y,20+6*j,7,'#110d1c9f')
   }
   const frame=[0,1,2,1][Math.floor((p.distance||0)/7)%4]||0;
   let leaving=approach?f.u:d.glassSeen?1:0;
   if(leaving>0){
     const u=hit?f.u:0;
     const tap=Math.max(...[.342,.494,.75].map(k=>Math.max(0,1-13*Math.abs(k-u))));
     const back=hit&&u<.27||(!hit&&s.mode!=='play');
     const x=155+round(Math.max(-7,Math.min(7,(p.x-155)/9)));
     const y=75-round(tap*3);
     figure(img.sana,1,back?3:0,x,y,Math.min(1,leaving*2.3));
     if(!back){
       // 異変を示すのは、明莉と同じ側にある赤い髪留め。
       shade(x-6,y-24,3,1,'#982728');shade(x-4,y-23,2,1,'#eb6b4f');
       for(let offset of [-8,7]){
          const h=y-16-round(tap*3);shade(x+offset-1,h-1,4,4,'#3e2329');shade(x+offset,h,2,2,'#e0a77d');
       }
     }
     if(tap>0){g.globalAlpha=tap*.19;shade(132,23,46,63,'#ffdeb9');g.globalAlpha=1}
   }
   if(leaving<1)for(let j=0;j<(d.rescued?2:1);j++){
     const u=Math.min(1,Math.max(0,leaving*1.2-(j?.16:0)));
     const x=d.rescued?(j?164:146):155+Math.min(11,Math.max(-11,(p.x-155)*.45));
     const col=approach?[0,1,2,1][Math.floor(u*18)%4]:p.go?frame:1;
     figure(j?(d.returned?img.teru:img.bareTeru):img.akari,col,approach?3:({down:3,left:1,right:2,up:0}[p.dir]??0),x+(j?-5:5)*u,82-j*4-38*u,.94*(1-u**3))
   }
   shade(132,23,46,63,'#24223a27');
   for(let y=25;y<84;y++){
      const x=176-round(.74*(y-23));
      shade(x,y,4,1,'#e7d6e41b');shade(x+6,y,1,1,'#ead9e322')
   }
   g.restore()
 }
 return {glass}
})();
