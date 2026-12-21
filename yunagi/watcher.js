'use strict';
// 大窓の向こうに見えた子を確かめに戻る。もう一度だけ、あちらから叩き返してくる。
const Watcher=(()=>{
 function peek(g,img,u,s){
   const {round:R,sin,PI}=Math,{halo,line,fill,oval,box,edge,dot}=WindowArt.pen(g);
   const scale=g.canvas.width/416,ease=(a,b)=>Math.max(0,Math.min(1,(u-a)/(b-a)));
   const first=ease(.26,.30)*(1-ease(.31,.40)),last=ease(.733,.78)*(1-ease(.79,.86));
   g.save();g.scale(scale,scale);g.imageSmoothingEnabled=false;
   g.beginPath();g.rect(171,126,76,68);g.clip();
   const v=ease(.08,.39),girl=!!s?.dusk?.rescued;
   const x=R(234-25*v),y=R(191-3*first-2*last);
   g.globalAlpha=v;
   halo(x,159,34,'#fde29f83');
   const c=R(26+24*v),col=v===1?1:[0,1,2,1][Math.floor(u*18)%4];
   g.drawImage(girl?img.akari:img.bareTeru||img.teru,col*32,0,32,32,x-R(c*.5),y-c,c,c);
   line(174,158,231,112,'#edad8d3c');line(180,159,237,113,'#fdd3984e');
   if(u>.41){
      // 誰かが、内側からカーテンを急いで引く。最後の隙間に指がかかる。
      const shade=ease(.43,.66),gap=R(38-34*shade-4*ease(.84,.9));
      g.globalAlpha=1;
      for(let j of [-1,1]){
         const x=i=>209+i*j;
         for(let i=gap;i<=39;i++){
            const n=R(4+3*sin(i*.68));
            box(x(i),105,1,90,['#0a0815','#1b1526','#281826','#392135','#452137','#502437','#57293a','#482235'][n])
         }
         line(x(gap),105,x(gap),194,'#271522');
         if(gap>0)line(x(gap+1),105,x(gap+1),194,'#a758425e')
      }
      if(u>.57&&u<.88){
         const b=R(150-9*last),L=209-gap;
         for(let i=0;i<4;i++){
            const yy=b+i*3,dx=R(6+2*sin(i)-7*ease(.8,.87));
            line(L+1,yy,L-dx,yy+2,'#7c5354');line(L,yy,L-dx,yy+1,'#edb58c');dot(L-dx,yy+1,'#ffe2b0')
         }
      }
      if(last)halo(203,146,32,'rgba(245,203,196,'+last*.43+')')
   }
   g.restore()
 }
 // こちらから持ち物を見せたときだけ。曇ったガラスの向こうで、逆向きに書く。
 function breath(g,img,u,s){
   const R=Math.round, {dot,line,halo,disc,oval,box,rand}=WindowArt.pen(g);
   const k=g.canvas.width/416, ramp=(a,b)=>Math.max(0,Math.min(1,(u-a)/(b-a)));
   const cap=ramp(0,.16), mist=ramp(.2,.42);
   g.save();g.scale(k,k);g.imageSmoothingEnabled=false;
   const y=R(214-38*cap*(2-cap));
   g.save();g.beginPath();g.rect(173,106,71,87);g.clip();
   g.globalAlpha=mist;
   halo(209,144,53,'#bdd7ddb8');
   for(let j=0;j<580;j++){
      const dx=rand()*72-36,dy=rand()*57-29;
      if(dx*dx+dy*dy*1.55<1120)dot(208+dx,143+dy,j%4?'#eaf8f61f':'#d2e2ff33')
   }
   for(let i=0;i<5;i++){
      const x=[180,193,216,223,239][i],v=[148,161,127,158,140][i];
      line(x,v,x,v+R(6*ramp(.44+.07*i,.99)),'#b0cad260')
   }
   // 一筆の各辺の長さで補間。反射で左右を裏返す。
   function trace(points,t){
     if(t<=0)return;
     const pts=[];
     for(let j=2;j<points.length;j+=2){
       const [a,b,c,d]=points.slice(j-2,j+2),n=Math.ceil(Math.hypot(c-a,d-b));
       for(let i=1;i<=n;i++)pts.push([R(208-(a+(c-a)*i/n)),R(143+b+(d-b)*i/n)])
     }
     pts.length=Math.ceil(t*pts.length);
     for(const [x,v] of pts)disc(x,v,2,'#c5f4f318');
     for(const [x,v] of pts)disc(x,v,1,'#293344');
     for(const [x,v] of pts)dot(x,v+2,'#ddf4ffbe');
     const [x,v]=pts.at(-1);
     if(t<1){halo(x,v,10,'#ffc48968');disc(x,v,2,'#eac6b4ce')}
   }
   trace([-24,-7,-21,-6,-10,-9,-4,-9,-10,-5,-13,0,-13,5,-11,8,-5,10],ramp(.36,.55));
   trace([6,-9,9,-8,19,-10,3,5,9,1,16,-1,21,0,23,4,22,8,18,11,12,11,9,9,10,6,13,6,16,9,16,11],ramp(.6,.92));
   g.restore();
   g.globalAlpha=cap;
   oval(209,y+23,24,3,'#100b16bf');halo(207,y+12,23,'#fee3b24e');
   g.drawImage(img.cap,185,y,46,28);
   g.restore()
 }
 return {peek,breath}
})();
