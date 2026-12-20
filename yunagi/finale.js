'use strict';
// 外から見上げる窓。人物、影、窓桟、反射を別々に描き、カメラと打音を同期させる。
const Finale=(()=>{
 const W=416,H=312, frames=new WeakMap(), {round:R,abs:A,sin:S,cos:C,PI}=Math;
 const sat=x=>Math.min(1,Math.max(0,x)),ease=(x,a=0,b=1)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};
 const mix=(x,y,k)=>x+(y-x)*k,knocks=[.62,1.1,3.28,3.67,4.02,5.45,5.80,6.34];
 function init(img,create){
   const make=(w,h)=>{let c=create(w,h).getContext('2d');c.imageSmoothingEnabled=false;return c};
   const v=make(W,H),glass=make(572,480);
   function box(g,col,x,y,w=1,h=1){
     g.fillStyle=col;g.fillRect(R(x),R(y),R(w),R(h))
   }
   const blend=(g,col,x=0,y=0,w=W,h=H)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
   function glow(g,x,y,r,c,sy=1){
     g.save();g.translate(x,y);g.scale(1,sy);
     const a=g.createRadialGradient(0,0,0,0,0,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');
     blend(g,a,-r,-r,r*2,r*2);g.restore()
   }
   // ピクセルの輪郭。細い影もスムージングなしで塗る。
   function tools(g){
     const dot=(col,x,y,w,h)=>box(g,col,x,y,w,h);
     function line(col,p,w=1){
       g.fillStyle=col;const d=(w-1)>>1;
       for(let j=2;j<p.length;j+=2){
         const a=p[j-2],b=p[j-1],x=p[j],y=p[j+1],n=Math.max(1,Math.ceil(Math.max(A(a-x),A(b-y))));
         for(let i=0;i<=n;i++)g.fillRect(R(mix(a,x,i/n))-d,R(mix(b,y,i/n))-d,w,w)
       }
     }
     function poly(col,p){
       let max=-1000,min=1000;
       for(let i=1;i<p.length;i+=2){min=Math.min(min,p[i]);max=Math.max(max,p[i])}
       g.fillStyle=col;
       const a=[];
       for(let y=Math.ceil(min);y<max;y++){
         a.length=0;
         for(let j=0,k=p.length-2;j<p.length;k=j,j+=2){
           let b=p[k+1],d=p[j+1];
           if((b<=y&&d>y)||(b>y&&d<=y))a.push(R(mix(p[k],p[j],(y-b)/(d-b))))
         }
         a.sort((x,y)=>x-y);
         for(let i=1;i<a.length;i+=2)g.fillRect(a[i-1],y,Math.max(1,a[i]-a[i-1]),1)
       }
     }
     function oval(col,x,y,w,h){
       g.fillStyle=col;
       for(let f=-Math.ceil(h);f<=h;f++){
         let d=R(Math.sqrt(Math.max(0,1-f*f/(h*h)))*w);g.fillRect(R(x)-d,R(y)+f,d*2+1,1)
       }
     }
     return {poly,line,dot,oval}
   }
   const ink='#15111f',rose='#a45356',edge='#753c4d',peach='#eea06e',skin='#fbc98a',light='#ffe3a4';
   const hair='#271b2c',cool='#3b2d42',blue='#60425a';
   function dress(g,n){
     const {poly:p,line:l,dot:d,oval:o}=tools(g);
     const z=R(n);
     p(ink,[-103,149,-90,85,-79,68,-25,52,-14,37,18,37,20,51,58,58,81,69,95,90,115,161]);
     p(rose,[-99,150,-87,86,-80,72,-20,53,-16,42,16,42,18,54,61,61,80,73,94,105,106,168]);
     p(peach,[-82,89,-74,71,-27,58,1,70,46,61,75,72,92,113,94,155,-85,156]);
     p(edge,[-26,58,-15,54,6,59,26,54,17,67,-8,71,-15,68]);
     p('#56313f',[-16,48,19,48,22,58,5,67,-17,61]);
     p('#efa576',[24,58,43,62,28,64,13,71,10,69]);
     p('#c76e60',[-25,60,-8,67,-20,64,-30,65]);
     p('#ef9164',[60,62,70,65,82,73,96,100,76,73]);
     p(light,[60,62,77,67,84,75,74,69]);
     p(ink,[-84,160,-66,94,-56,62,-39,57,-34,61,-29,76,-16,85,-7,90,14,88,26,82,36,70,39,56,55,59,59,67,66,105,74,168]);
     p('#485371',[-80,162,-62,88,-55,64,-40,59,-36,64,-33,78,-17,89,-7,93,15,91,31,82,40,67,42,59,55,62,61,107,72,167]);
     p('#8ea1b8',[-77,158,-59,94,-54,65,-42,61,-49,73,-49,98,-45,85,-44,96,-45,107,-39,83,-21,90,0,95,21,91,34,81,46,62,53,64,54,84,59,120,68,160]);
     p('#bfc2bf',[-48,61,-40,60,-35,75,-25,85,-13,89,-7,90,15,89,27,82,34,72,41,58,45,60,41,74,30,87,12,96,-15,96,-31,88,-43,75]);
     l('#f4d896',[48,61,54,63,56,75,57,87],3);
     p('#707997',[35,87,19,129,30,111,42,92,51,129,62,159,43,129,29,157,19,132,12,148,10,106,11,98]);
     p('#6f738b',[-67,148,-54,123,-50,97,-52,142,-40,139,-40,99,-23,118,-19,97,-9,126,-16,139,-34,128,-44,155]);
     l('#536684',[6,100,5+z,127,3+z,146],2);
     for(let y of [107,131]){o('#414663',-2+z,y,5,5);o('#d9d4b5',-3+z,y-1,4,4);o('#faf1d1',-4+z,y-2,2,2);d('#8d7162',-4+z,y,2,1);d('#8d7162',-1+z,y,1,1)}
   }
   // 紗名の短いおかっぱ。ガラスに当たるたび、先に止まる顔から少し遅れて髪が揺れる。
   function head(g,t,q,sag){
     const {poly:p,line:l,dot:d,oval:o}=tools(g);
     const lag=R(3*S(7*t)+q*5);
     p(ink,[-28,-68,-4,-73,15,-72,38,-65,57,-51,67,-34,72,-7,75,31,70,47,58,53,53,60,46,56,31,60,22,55,15,57,4,50,-28,55,-34,59,-43,55,-56,59,-70,51,-76,37,-75,16,-69,-22,-59,-45,-47,-58]);
     p(hair,[-63,-24,-48,-52,-15,-68,28,-66,54,-48,69,-20,71,25,62,47,46,53,24,48,-35,46,-49,54,-63,50,-72,36]);
     // 耳と首元
     for(let h of [-1,1]){
       g.save();g.scale(h,1);
       o(ink,50,19,10,13);o(rose,51,19,8,11);o(skin,51,17,6,8);o('#b15d59',51,19,4,5);
       g.restore();
     }
     p('#371f2d',[-55,-18,-34,-45,26,-44,55,-16,51,20,46,35,37,46,11,55,6,58,-3,58,-13,55,-33,46,-43,37,-49,27,-54,10]);
     p('#d07461',[-52,-17,-35,-41,25,-40,53,-15,48,24,43,35,35,43,9,54,5,55,-5,55,-17,51,-32,44,-43,32,-50,14]);
     p('#ffbf82',[-46,-14,-32,-35,26,-37,47,-17,45,12,41,29,36,39,29,43,8,52,-4,52,-16,48,-32,39,-41,27,-44,19]);
     p('#ffd598',[-42,-9,-36,-23,-10,-29,40,-16,40,18,32,37,16,46,4,50,-11,46,-31,35,-40,23]);
     p('#eba273',[-45,-26,-32,-35,40,-35,42,-6,36,-8,31,-6,29,-19,28,-8,20,-7,17,-15,16,-8,-3,-7,-7,-16,-9,-8,-20,-6,-23,-9,-28,-3,-32,-15,-33,-6,-40,6,-45,6]);
     for(let h of [-1,1]){
       g.save();g.scale(h,1);
       o('#ffb784',30,25,12,7);o('#f8a97f',30,25,10,4);
       for(let i=0;i<5;i++)l('#dd8067',[21+i*4,26,24+i*4,22]);
       g.restore()
     }
     // 閉じ切らない瞼、呼吸で動く黒目、目尻の涙
     let lid=Math.max(...[3.3,4.1,5.86,6.4].map(k=>Math.max(0,1-A(t-k)*10)),.14*sag);
     let glance=t<2.65?-2:t<5?-3:1;
     for(let h of [-1,1]){
       g.save();g.scale(h,1);g.translate(22,h===-1?0:1);
       const dy=R(lid*12),b=R(q*1.8);
       p('#c6735d',[-13,9+dy,-10,3+dy,-6,1+dy,3,-1+dy,10,2+dy,12,6+dy,8,5+dy,-2,2+dy,-8,4+dy]);
       p('#fff2ce',[-11,11+dy*.5,-7,7+dy*.5,-2,4+dy,5,4+dy,10,9+dy*.5,10,16,5,20,-2,21,-8,18]);
       if(lid<.9){
         g.save();g.beginPath();g.rect(-12,3+dy,25,17-dy);g.clip();
         let x=glance*h;
         o('#18121d',x,11+b,7,9);o('#704236',x,13+b,6,6);o('#be7949',x,15+b,4,4);
         o('#231522',x,10+b,5,7);d('#f7e2b7',x+1,17+b,2,1);
         o('#fffdf2',x+3*h,7+b,2,2);d('#fff7da',x-4*h,12+b,2,2);g.restore()
       }
       l('#662d34',[-12,9+dy*.44,-7,4+dy,-2,2+dy,6,2+dy,11,6+dy*.8],3);
       if(lid>.72)l('#411d28',[-11,14,-3,16,5,16,11,14],3);
       else l('#3b1b27',[-12,11+dy*.42,-7,6+dy,-3,4+dy,4,4+dy,11,7+dy*.8,13,6+dy*.75],2);
       l(edge,[-10,17,-7,20,2,21,9,19],1);
       l('#8d473e',[10,8+dy*.6,14,6+dy*.6],1);
       // 眉を内側から吊り上げる。
       l(edge,[-13,-10+b,-10,-7+b,-3,-5+b,10,-3+b],3);
       l('#793033',[-12,-10+b,-9,-7+b,3,-4+b],1);
       p('#b4d5cd',[-8,19,0,20,9,17,12,19,10,22,4,22,-4,21]);
       d('#effbf4',-5,19,6,2);d('#ffffff',6,18,4,2);d('#ffffff',2,20,2,1);
       // 一滴目は左頬に残り、二滴目は窓を叩いた拍子に落ちる。
       const v=h===1?t:Math.max(0,t-.92);
       const len=R(8+18*ease(v,2.75,5));
       function trail(tint,w,off){
         const seg=[6+off,21,8+off,24];
         if(len>4)seg.push(9+off,20+Math.min(8,len));
         if(len>8)seg.push(8+off,20+Math.min(11,len));
         if(len>11)seg.push(4+off,20+Math.min(16,len));
         if(len>16)seg.push(2+off-(len-16)*.8,20+len);
         l(tint,seg,w)
       }
       trail('#cb7f65',4,1);trail('#a6ccc8',3,0);trail('#e8fbee',1,-1);
       const ay=len+20,ax=len>=16?R(2-(len-16)*.8):8;
       o('#8fb7c5',ax,ay,2,3);d('#ffffef',ax-2,ay-1,2,3);
       if(v>=5.13&&v<5.79){let y=47+200*(v-5.13)**2;o('#9cc6ce',-6,y,2,3);d('#ffffff',-7,y-1,2,2)}
       if(v>=6.6)l('#dcf4ea',[ax,ay,ax-10*ease(v,6.6,7.2),ay+6*ease(v,6.6,7.2)],2);
       g.restore()
     }
     p('#e19464',[-1,20,-4,27,1,28,2,26]);d('#fff1b2',-3,24,2,2);
     // 声が届かない。口はガラスを叩く手と別のリズムで動く。
     const cry=Math.max(...[1.2,2.4,3.45,4.13,5.34,5.95,6.64].map(k=>Math.max(0,1-A(t-k)*2.35)));
     const mouth=R((1-sag)*9*cry)+2;
     p('#733142',[-14,39,-9,34,-4,33,1,34,6,33,11,35,15,40,8,38+mouth,-5,38+mouth]);
     p('#491d33',[-12,39,-8,36,1,35,7,35,12,39,5,37+mouth,-5,37+mouth]);
     p('#ffe7b6',[-10,37,-6,34,7,34,10,37,4,36,-2,37]);
     if(mouth>4)p('#d87269',[-8,36+mouth,1,33+mouth,9,37+mouth,5,37+mouth,-3,37+mouth]);
     l('#ffebb5',[-5,39+mouth,5,39+mouth],2);
     // 前髪の影と艶
     p(hair,[-59,4,-63,-25,-51,-49,-23,-66,13,-68,33,-65,57,-46,64,-6,54,16,45,8,40,-4,34,-7,31,-17,31,-7,28,-8,25,-14,24,-8,19,-9,13,-18,14,-9,-5,-9,-10,-11,-11,-17,-14,-8,-20,-8,-22,-15,-26,-7,-31,-7,-35,-17,-36,-6,-40,-3,-46,1,-48,20,-52,4]);
     p(cool,[-54,-29,-40,-49,-21,-61,-2,-65,11,-62,1,-59,-13,-45,-25,-28,-26,-18,-27,-29,-24,-43,-32,-34,-34,-20,-38,-16,-35,-36,-44,-26,-51,-14]);
     p(cool,[-5,-55,11,-65,36,-54,43,-45,56,-27,39,-36,30,-47,35,-35,37,-22,27,-38,22,-41,26,-25,18,-36,13,-47,15,-28,17,-16,7,-32,7,-16,-1,-16,-4,-22,-8,-28,-13,-12,-13,-29]);
     p(blue,[-50,-22,-46,-36,-38,-41,-42,-31,-32,-36,-34,-30,-44,-24]);
     p('#664355',[-22,-33,-14,-39,0,-42,-4,-37,5,-40,4,-34,13,-37,14,-31,3,-32,-2,-30,-5,-34,-14,-31]);
     p('#6f4350',[22,-37,28,-35,38,-33,44,-31,48,-27,37,-28,34,-26,27,-31]);
     l('#ac6154',[35,-60,46,-53,56,-42,60,-33],2);
     l('#d07d55',[15,-70,26,-67,33,-63],2);l('#efa260',[42,-57,53,-49,60,-38],2);
     for(const side of [-1,1]){
       g.save();g.scale(side,1);
       p(ink,[42,-25,59,-30,70,2,72,36,66+lag,53,53+lag,58,37+lag,55,45,46,53,26,48,3,45,13,44,-1,39,-13]);
       p(hair,[48,-26,56,-28,66,-13,71,18,66+lag,46,55+lag,53,57+lag,49,47+lag,52,54,32,53,18]);
       p(cool,[54,-25,63,-10,66,8,67+lag,38,61+lag,44,62+lag,25,58,16,59,35,53+lag,47,56,34,53,11]);
       l(blue,[59,-21,63,-7,63,1],3);l('#493243',[56,-5,56,7,58,19,56+lag,38],2);
       l('#1c1420',[43+lag,53,50,39,51,30,48,10],2);
       if(side>0){
         l('#9e5147',[64,-24,71,-5,73,21,72+lag,36],2);
         l('#e58350',[65,-21,70,-5,71,3],2)
       }else{
         l('#524467',[68,-19,71,-7,75,13,73,27],2)
       }
       g.restore()
     }
   }
   function knock(t,k,side){
     let offset=t-k-(side===1?.032:0);
     return ease(offset,-.135,0)*(1-ease(offset,.025,.245))
   }
   // 腕と肩は輪郭ごと描き置きし、首や目の細かな動きだけを毎コマ描く。
   const arm=make(80,175),shoulders=make(240,203),face=make(176,218);
   (()=>{
     arm.translate(55,0);
     const {poly:p}=tools(arm);
     p(ink,[-19,12,-4,12,14,38,21,74,15,122,-8,170,-51,169,-29,114,-14,87]);
     p('#aa5050',[-16,18,2,19,13,52,17,92,3,145,-10,169,-43,169,-18,99]);
     p('#ec9165',[-7,19,11,30,18,78,10,129,-9,169,-28,169,-7,93]);
     p(skin,[0,20,9,24,18,72,11,106,7,74,0,61]);
     shoulders.translate(120,0);dress(shoulders,0);
     face.translate(88,82)
   })();
   function palm(g,t,side,sag){
     let taps=knocks.map((v,i)=>knock(t,v,side)*(i%2===(side===1?1:0)?1:.89));
     const strength=Math.max(...taps);
     const pressure=Math.min(1,strength+.87*ease(t,6.26,6.37));
     const x=R(side===-1?110+4*S(4*t)-7*strength:341+6*C(5*t)+10*strength);
     const y=R((side===-1?324:303)+5*C(7*t)-14*strength+44*sag+17*side*sag);
     // 腕と手のひらは押し戻されるあいだに陰に入る。
     g.save();g.translate(x,y);g.scale(side,1);
     const {poly:p,oval:o,line:l}=tools(g);
     const spread=pressure*3, bob=R(3*C(4*t)), depth=.79+.21*pressure;
     g.drawImage(arm.canvas,-55,0);
     g.save();g.scale(depth,depth);
     g.rotate(side*.09*S(4*t)+.12*sag);
     // 中指を頂点に指先をずらす。衝撃で指が張りつき、離れると軽く曲がる。
     const finger=(ax,ay,bx,by,w)=>{
       let slope=mix(ax,bx,.58);
       for(let [c,v,off] of [[ink,w+3,0],[rose,w+1,0],[peach,w,.5],[skin,w-3,1]]){
         l(c,[ax+off,ay,slope+off,mix(ay,by,.57),bx+off,by],v);
         o(c,bx+off,by,(v-1)*.5,(v-1)*.54)
       }
       o(pressure>.35?'#ffe9b9':'#f1aa7d',bx+1,by+1,w*.29,w*.43)
     };
     finger(-14,0,-20-spread,-35+bob,9);
     finger(-4,-7,-5-spread*.46,-43+bob,10);
     finger(6,-7,8+spread,-38-bob,9);
     finger(15,-2,21+spread,-27-bob,8);
     p(ink,[-20,-16,-9,-17,1,-18,20,-13,22,1,17,20,14,32,2,35,-13,31,-24,15,-33,-2,-32,-9,-27,-11,-21,-8,-17,-2]);
     p(rose,[-18,-13,18,-13,20,0,17,19,9,31,3,32,-11,28,-22,13,-31,-2,-30,-8,-25,-8,-18,0]);
     p(peach,[-18,-14,19,-12,20,2,15,19,8,30,-8,28,-21,12,-30,-2,-29,-7,-26,-7,-17,0]);
     p(skin,[-13,-12,17,-12,18,1,13,17,11,22,2,23,-2,16,-13,11,-18,1]);
     p(peach,[-19,-18,-13,-16,-8,-19,-2,-17,5,-18,9,-16,16,-17,19,-13,16,-6,-14,-6]);
     p(skin,[-17,-17,-12,-16,-10,-12,-7,-18,-2,-18,2,-15,5,-18,9,-17,10,-13,15,-16,18,-13,14,-7,-4,-5,-13,-8]);
     l('#e89269',[-11,-14,-10,-9,-7,-10]);l('#ea9a6a',[3,-14,2,-10,5,-11]);l('#eea576',[11,-13,12,-10,15,-11]);
     p('#feae78',[-9,-3,11,1,7,10,-5,17,0,11,-4,5]);
     l('#cb745c',[-15,-2,-7,-1,-3,3],2);l('#d67a5d',[-3,12,4,6,13,4],1);
     l('#ffe7a7',[-29,-7,-26,-6,-21,2],2);
     if(side>0)l(light,[20,-11,20,-1,18,11,15,20],2);
     if(pressure<.75){
        g.globalAlpha=(.75-pressure)*.26;
        o('#572c4e',0,2,22,22)
     }
     g.restore();g.restore()
   }
   const glaze=make(572,480);
   function glazing(){
     let g=glaze;
     const {poly:p,line:l,dot:d,oval:o}=tools(g);
     // カーテンの襞。上部から絞った先で、折り返した布をまとめる。
     for(let h of [0,1]){
       g.save();if(h){g.translate(572,0);g.scale(-1,1)}else g.scale(.68,1);
       p('#252035',[0,0,167,0,159,31,155,55,150,77,144,108,138,141,127,181,115,226,101,262,93,296,76,323,47,367,31,380,23,480,0,480]);
       p('#8b7780',[0,0,160,0,149,46,146,65,126,139,115,181,98,228,80,274,69,313,43,345,25,378,18,480,0,480]);
       p('#665668',[12,0,148,0,127,91,104,158,84,224,69,273,52,317,36,338,15,366]);
       for(let i=0;i<5;i++){
         const x=11+i*30,y=334;
         l('#39304b',[x-8,0,x-10,61,x*.78,163,x*.5,249,x*.29,317,x*.14,y+12],17);
         l('#8f7182',[x+3,0,x+1,61,x*.78+7,163,x*.5+4,249,x*.29+5,317,x*.14+1,y+11],5);
         l('#b28b80',[x+10,0,x+8,61,x*.78+10,163,x*.5+8,249,x*.29+8,317,x*.14+4,y+10],2)
       }
       l('#d7a680',[159,0,153,44,133,129,119,177,101,226,77,299,49,345,25,380],4);
       l('#513c57',[22,392,32,432,41,479],22);
       l('#a47b77',[27,394,36,421,51,479],4);
       g.restore()
     }
     const sunset=g.createLinearGradient(0,0,0,480);
     sunset.addColorStop(0,'#ffae6859');sunset.addColorStop(.38,'#e779673d');sunset.addColorStop(.56,'#64455a13');
     sunset.addColorStop(.72,'#321e4a0d');sunset.addColorStop(1,'#3728445d');
     blend(g,sunset,0,0,572,480);
     for(let n=0;n<13;n++){
       const x=(47*n+19)%572,y=(n*37+77)%269;
       p('#fdb17e13',[x,y,x+60,y-41,x+117,y-45,x+33,y])
     }
     p('#ffc69414',[43,480,136,304,160,302,248,129,167,302,147,302,62,480]);
     p('#ffe0af10',[278,480,368,302,365,302,448,128,390,302,405,302,336,480]);
     p('#ffb88b19',[353,480,536,110,448,321,379,480]);
     // 硝子の表面に映る木の枝
     for(let n=0;n<32;n++){
       let x=504-n*3,y=85+n*7;
       l('#291c382d',[x+18,y-42,x,y,x-3,y+20],7);
       if(n%3)l('#2d1e372e',[x,y,x+53,y-42,x+77,y-45],4);
       for(let j=0;j<5;j++){
         const a=x+R(S(n*9+j)*67)+52,b=y+R(S(n*43+j*7)*34);
         p('#130f2827',[a,b,a+11,b-6,a+6,b+4,a-2,b+6])
       }
     }
     for(let i=0;i<47;i++){
       const x=(i*93+33)%539+13,y=(i*43+98)%463;
       d('#feddb133',x,y,1+i%3,1);if(i%3===0)d('#f9d2a33d',x,y,1,4)
     }
     for(const x of [1,156,288,417,568]){
       d('#17112170',x-8,0,21,480);d('#281b2b',x-6,0,13,480);
       d('#604044',x-4,1,9,479);d('#7b564c',x-4,1,2,479);d('#e2996b',x+4,1,1,479);
       d('#f7be80',x+5,247,1,67);d('#241524',x-6,0,3,480);d('#af7157',x-8,0,1,480);
       for(let j=0;j<6;j++)d('#2916265e',x+j%5-2,(x*37+j*79)%480,2,34)
     }
     for(const y of [3,125,242,361,478]){
       d('#1a111a7d',0,y-5,572,17);d('#241424',0,y-4,572,9);
       d('#805345',0,y-3,572,5);d('#5d3a3b',0,y-2,572,4);d('#cb8154',0,y-4,572,1);
       for(const x of [1,156,288,417,568]){
         d('#925441',x-4,y-3,9,5);d('#482230',x-6,y-4,1,9);d('#d38450',x+4,y-4,1,8)
       }
       for(let j=0;j<15;j++)d('#391e3055',(j*93+y*17)%558,y+j%3,26,1)
     }
   }
   glazing();
   glow(glaze,331,219,252,'#f99e5112');glow(glaze,128,352,146,'#baa1fd19');
   const shadows=make(572,480);
   blend(shadows,'#100f1d',0,0,572,480);glow(shadows,390,255,260,'#c3734ca8',1.4);glow(shadows,120,480,235,'#52466b99');
   let lastPortrait=-1;
   function behind(time){
     const frame=R(time*30);
     if(lastPortrait===frame)return;
     lastPortrait=frame;
     const t=frame/30;
     let g=glass;
     g.drawImage(shadows.canvas,0,0);
     const sag=ease(t,6.45,7.9),z=Math.max(...knocks.map(k=>knock(t,k,0)));
     let px=R(222+3*C(t*3)-4*sag),py=R(296+2*C(t*8)-4*z+10*sag);
     g.save();g.translate(px,py);
     g.drawImage(shoulders.canvas,-120,0,240,240);
     face.clearRect(-88,-82,176,218);head(face,t,z,sag);
     g.rotate((1-sag)*S(t*3)*.04-.09*sag-.028*z);g.scale(1+.035*z,1+.035*z);
     g.drawImage(face.canvas,-88,-82);g.restore();
     palm(g,t,1,sag);palm(g,t,-1,sag);
     g.drawImage(glaze.canvas,0,0);
     for(let [i,k] of knocks.entries()){
       if(t<k||t>k+1.33)continue;
       const u=(t-k)/1.33;
       g.save();g.globalAlpha=(1-u)**2;
       for(let d of [-1,1]){
         let x=d===-1?103:351,y=d===-1?312:293;
         glow(g,x,y,42+u*24,'#fff8d64a',1.11);
         for(let j=0;j<8;j++){
           let r=34+u*66;
           box(g,'#ffdd9cbb',x+r*C(j*1.7),y+.8*r*S(j*1.7)+101*u*u,1+i%2,2)
         }
       }
       g.restore()
     }
     if(t>6.45){
       g.save();g.globalAlpha=sag*.55;
       const {poly:p,oval:o}=tools(g);
       for(let x of [107,346])for(let j=0;j<4;j++){
         const y=(x===107?281:260)+[7,0,3,13][j],a=x+(j-1.5)*12,dy=sag*(x===107?24:41);
         o('#ffdea337',a,y,3,4);
         p('#ffdeb022',[a-3,y,a+2,y+1,a+3,y+dy*.5,a+1,y+dy,a-2,y+dy*.66]);
         p('#ffefbe39',[a-2,y,a,y+3,a+1,y+dy*.66]);
       }
       g.restore()
     }
   }
   // 画面の明るさは日射と影で分け、窓ガラスにだけ遅れて光を残す。
   const dusk=make(1024,858);
   function grade(g,w,h,bright){
     if(bright){
       blend(g,'#ffc4530e',0,0,w,h);
       glow(g,w*.32,0,w*.76,'#fff4a130');
       return
     }
     g.save();
     const sky=g.createLinearGradient(0,0,w*.15,h);
     sky.addColorStop(0,'#ff9855');sky.addColorStop(.25,'#ef824f');sky.addColorStop(.65,'#9a5c6f');sky.addColorStop(1,'#514371');
     g.globalCompositeOperation='multiply';g.globalAlpha=.81;blend(g,sky,0,0,w,h);
     g.globalCompositeOperation='source-over';g.globalAlpha=1;blend(g,'#3e1b354c',0,0,w,h);
     const air=g.createLinearGradient(0,0,w*.06,h);
     air.addColorStop(0,'#ffa5669e');air.addColorStop(.32,'#ff663838');air.addColorStop(1,'#130d2a28');
     blend(g,air,0,0,w,h);glow(g,w*.71,h*.09,w*.42,'#ffaf4273');
     g.restore()
   }
   dusk.drawImage(img.garden,0,0);grade(dusk,1024,858,false);
   function dust(g,t,bright=false){
     const opacity=g.globalAlpha;
     for(let i=0;i<58;i++){
       const x=((73*i+9*t+12*S(t*.72+2*i))%442)-13,y=(39*i-5*t+3312+4*S(i+1.3*t))%328-8;
       g.globalAlpha=opacity*(.35+.35*C(i*3+t*2));box(g,bright?'#fffec5':'#ffca62',x,y,i%9?1:2,1)
     }g.globalAlpha=opacity
   }
   const beams=[false,true].map(bright=>{
     const g=make(W+24,H),{poly}=tools(g);
     for(let j=0;j<11;j++){
       const x=((j*83+76)%343)-105+2*S(j*1.7),k=j*19%25+3;
       poly(bright?'#ffec9411':'#ff974016',[x,0,x+k,0,x+196+k*1.15,312,x+183,312])
     }
     glow(g,86,0,260,bright?'#fff8a545':'#ffb3534a');
     return g.canvas
   });
   function rays(g,t,bright,force=1){
     g.save();g.globalAlpha=force*(.94+.06*S(t*.92));
     g.drawImage(beams[bright?1:0],R(S(t*.75)*4)-12,0);
     g.restore()
   }
   const shade=v.createRadialGradient(208,156,76,208,156,255);
   shade.addColorStop(0,'#17102200');shade.addColorStop(.62,'#0f0b2016');shade.addColorStop(1,'#080719a7');
   function house(t,close,bright){
     const k=close?ease(t,.62,3.42):0;
     // 窓の内側は拡大につれ、建物とは別の座標系で描き込む。
     const pulse=close?knocks.reduce((d,z)=>d+(t>=z&&t<z+.28?S((t-z)*61)*Math.exp(-(t-z)*14):0),0):0;
     const w=close?1004*Math.pow(.091,k)*(1-.035*ease(t,3.42,7.8)):978+8*C(t*.48);
     const scale=W/w,h=H/scale,fx=509-15*k+1.2*S(t*.76)+pulse*.65,fy=383-51*k+1.2*S(1.15*t)+pulse;
     const dx=W/2-scale*fx,dy=H/2-scale*fy;
     if(k<.96){
       v.imageSmoothingEnabled=w>W;
       v.drawImage(bright?img.garden:dusk.canvas,dx,dy,1024*scale,(bright?1536:858)*scale);
       v.imageSmoothingEnabled=false
     }
     if(close){
       behind(t);
       const a=R(dx+438*scale),b=R(dy+257*scale),c=R(dx+581*scale),d=R(dy+377*scale);
       v.drawImage(glass.canvas,a,b,c-a,d-b);
       if(k<.97){
         v.save();v.globalAlpha=1-k;
         glow(v,dx+509*scale,dy+302*scale,110*scale,'#ff9a4c5f');
         v.restore()
       }
       if(pulse>0){
         glow(v,dx+463*scale,dy+334*scale,40*scale,'#ffa38615')
       }
     }else if(!bright){
       const x=dx+439*scale,y=dy+259*scale;
       const d=.43+.08*S(.74*t)+.03*C(2.7*t);v.save();v.globalAlpha=d;
       for(let a of [0,39,71,103])for(let b of [0,30,59,89])box(v,'#ffaa4e',x+a*scale,y+b*scale,(a===0||a===103?35:28)*scale,25*scale);
       glow(v,x+72*scale,y+62*scale,108*scale,'#ff9d4799');v.restore()
     }
     if(bright)grade(v,W,H,true);
     if(k<.88)rays(v,t,bright,1-ease(k,.1,.88));
     v.save();v.globalAlpha=1-.75*k;dust(v,t,bright);v.restore();blend(v,shade)
   }
   // 序章と同じ木立、門と道幅。屋外の描画関数に渡すのはエンド専用の時刻・座標のみ。
   let scene=null;
   function field(cam,kids,door,t){
     if(!scene)scene=Field.painter(v.canvas,img,create);
     return scene({title:false,cam,kids,door,birds:[-8,-8],room:null,entryShot:false},t)
   }
   function child(id,y,side,dir,away,distance){
     return {id,x:Field.path(y)+side,y,dir,go:away,distance,alpha:1}
   }
   function treeLights(g,t,camera,bright){
     grade(g,W,H,bright);
     g.save();
     g.globalCompositeOperation='screen';
     for(let i=0;i<42;i++){
       const x=(29*i+41)%417+R(4*S(1.45*t+i*2)),y=(i*139+3111-R(camera.y))%327;
       const w=12+(i*73%17);g.globalAlpha=.34+.2*C(t*1.4+i*.4);
       glow(g,x,y,w,bright?'#fff1a396':'#ff952d66',.44)
     }
     g.restore();
     rays(g,t,bright,.66);dust(g,t,bright);blend(g,shade);
     // 木の葉が１、２枚、手前をかすめる。
     for(let i=0;i<10;i++){
       let a=9*i+t*1.4;
       let x=(31*t+i*197+32*S(a))%460-22,y=(58*i+24*t+16*C(a))%353-25;
       let w=2+R(A(C(a)*3));
       box(g,bright?'#515427':'#73422c',x,y,w,2);box(g,bright?'#b5ba50':'#e98d38',x+1,y,w-1,1);box(g,bright?'#94ac37':'#dd803c',x+w,y+R(S(a)),1,1)
     }
   }
   function path(t,bright){
     let kids=[];
     for(let id=0;id<2;id++){
       const start=.68+id*.32,end=5.19+id*.36;
       const q=sat((t-start)/(end-start));
       const walk=q<.78?q/.89:1-((1-q)**2)/.3916;
       const y=273+walk*(283+id*7),sgn=id===1?1:-1;
       const side=sgn*(7+ease(q,.04,.2)*5+ease(q,.7,.94)*6);
       let dir=q<1?'down':id?(t>5.98?'left':'down'):t>6.28?'right':'down';
       const p=child(id,y,side,dir,q>0&&q<1,y-269+(id?5:0));p.alpha=ease(t,start-.05,start+.12);
       kids.push(p)
     }
     const door=ease(t,.22,.64)-ease(t,1.36,1.79);
     const x=320+(kids[0].x+kids[1].x-640)*.42,y=236+315*ease(t,.45,5.85);
     const camera=field({x,y},kids,door,t);
     treeLights(v,t,camera,bright);
     // 木立の陰と逆光のなかでも、背中を追ってきた緑の帽子がはっきりわかるように。
     v.save();
     for(const a of kids){
       const col=a.go?[0,1,2,1][Math.floor(a.distance/7)%4]:1,row={down:0,left:1,right:2}[a.dir];
       v.globalAlpha=a.alpha*(bright?.18:.67);
       v.drawImage(a.id?img.teru:img.akari,col*32,row*32,32,32,R(a.x)-camera.x-16,R(a.y)-camera.y-31,32,32)
     }
     v.restore()
   }
   function bird(g,t,x,y){
     const {dot:d,poly:p}=tools(g);
     if(t>5.2)return;
     const f=Math.max(0,t-2.2);
     x=x-40*f-24*f*f;y-=f*70+f*f*9;
     g.save();g.translate(R(x),R(y));
     if(!f){d('#312132',-3,0,5,1);d('#4c2335',-2,-2,1,2);d('#482335',1,-1,1,2)}
     p('#192c50',[-7,-6,-4,-11,0,-10,5,-6,12,-8,12,-6,6,-3,2,-1,-4,-1]);
     d('#194790',-3,-7,7,4);d('#347bcc',-5,-9,5,5);d('#78ceef',-4,-10,4,1);d('#151020',-5,-8,2,2);d('#ffffff',-5,-8);
     d('#274085',5,-6,5,2);d('#28a0e1',7,-7,5,1);d('#efe8ca',-5,-5,6,3);d('#e59a38',-1,-4,4,2);d('#241a29',-8,-7,3,1);
     if(f>0){
       let a=R(S(f*32)*9);
       p('#28457d',[-2,-6,0,-7,5,a-6,10,a-8,7,a-5,4,-3,1,-4]);
       d('#65a8e7',2,a*.56-8,5,2);d('#3276bf',5,a-7,3,2)
     }
     g.restore()
   }
   function bag(g,x,y,t,running,side){
     const {dot:d,line:l,poly:p}=tools(g);
     g.save();g.translate(R(x),R(y));g.scale(side,1);
     if(running)g.rotate(S(16.3*t)*.32);
     p('#7e6853',[-2,-1,2,-1,4,4,7,10,5,13,-4,13,-6,10,-4,6]);
     p('#fff7dfd9',[-1,-1,1,-1,3,4,6,10,4,12,-4,12,-5,10,-3,5]);
     p('#61bbe2',[-3,5,1,6,-1,11,-4,10]);p('#efa186',[2,6,4,5,5,10,2,11]);d('#e1d9be',-4,9,8,1);
     d('#f1f0dd',-2,6,2,1);l('#d2b89a',[0,0,0,3,2,5]);d('#f8cea9',-1,-1,2,2);g.restore()
   }
   function home(t){
     const k=sat(t/3.26),arrive=ease(t,2.95,6.16),exit=ease(t,6.16,6.96);
     const y=616+112*(1-(1-k)**1.5);
     let a=child(0,y,-18,t<6.65?'down':'right',t<3.19,y-580);
     let b=child(1,y+6,18,t>5.74?'down':t>2.86?'left':'down',t<3.19,y-571);
     if(t>6.15&&t<6.73)b.y-=R(6*S((t-6.15)/.58*PI));
     let n=child(2,952-184*arrive,-4+4*exit,'up',t>=3.06&&t<6.08,183*arrive);
     let kids=[a,b];if(t>2.6)kids.push(n);
     const camera=field({x:Field.path(y+22),y:y+11+18*ease(t,2,6)},kids,0,t);
     if(t>2.6)bag(v,n.x-camera.x-6,n.y-camera.y-9,t,n.go,-1);
     bird(v,t,Field.path(733)+83-camera.x,733-11-camera.y);
     treeLights(v,t,camera,true)
   }
   return (ctx,s)=>{
     const {cut,u,ending}=s.cine;
     const light=ending==='true'||ending==='special';
     const t=s.t||0;
     v.save();v.setTransform(1,0,0,1,0,0);
     if(cut==='window')house(8*sat(u),true,false);
     else if(cut==='path')path(7*sat(u),light);
     else if(cut==='home')home(8*sat(u));
     else house(t,false,light);
     v.restore();
     ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(v.canvas,0,0,1248,936);ctx.restore()
   }
 }
 function paint(ctx,images,create,s){
   if(!frames.has(images))frames.set(images,init(images,create));
   frames.get(images)(ctx,s)
 }
 return {paint}
})();
