'use strict';
// 斜め上から見た側扉。通路側の灯りが床へ届く範囲は、敷居の幅と小口で決まる。
const Thresholds=(()=>{
 const R=Math.round,S=Math.sin;
 const b=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),w,h)};
 function glow(g,x,y,r,c){
    const k=g.createRadialGradient(x,y,1,x,y,r);k.addColorStop(0,c);k.addColorStop(1,c.slice(0,7)+'00');b(g,x-r,y-r,r*2,r*2,k)
 }
 function gate(g,o,s,t){
    const red=o.to==='dark',glass=o.to==='row',kid=o.to==='nursery';
    const hue=red?'#ff4022':glass?'#adcafa':kid?'#ffbe66':'#e8bd82';
    g.save();g.translate(o.x,o.y);if(o.side==='left')g.scale(-1,1);
    // 扉口は通れる高さだけをかき、壁の向こうを黒く残す。
    const p=(x,y,w,h,c)=>b(g,x,y,w,h,c);
    g.save();g.beginPath();g.rect(-74,-36,84,72);g.clip();
    glow(g,-4,0,red?78:44,hue+(red?'95':'49'));
    for(let a=0;a<49;a++){
       const v=1-a/49;
       p(-a-1,-19+v*6,1,37+R((1-v)*9),'rgba('+(red?'255,32,21':'253,191,113')+','+v*(red?.29:.075)+')')
    }
    p(-9,-24,23,49,'#110d19');
    for(let i=0;i<6;i++){
       p(-9,-24+i*8,18,7,'#392423');p(-8,-24+i*8,18,1,'#6c4936');
       p(-4,-21+i*8,10,1,'#2a201f')
    }
    for(let x of [-10,-6,-4,7]){
       p(x,-24,1,48,x===-4?'#1a1215':'#aa7656')
    }
    for(let y of [-30,25]){
       p(-15,y-1,24,8,'#08070d');p(-13,y,18,6,'#56352b');
       p(-13,y,18,1,'#967352');p(-13,y+4,18,1,'#311a16');
       p(-14,y-2,6,9,'#23151c');p(-13,y-1,4,7,'#8b5944');p(-12,y,2,3,'#c99b65')
    }
    for(let z=0;z<4;z++)p(-31+z*2,-6+z*2,2,13-z*4>0?13-z*4:1,hue+'a8');
    p(-31,-4,2,9,'#211726');
    if(red){
       glow(g,-9,-21,29,'#ff2211ed');
       p(-18,-31,13,4,'#301926');p(-16,-27,9,8,'#a11624');p(-15,-27,7,6,'#fe341a');p(-14,-26,5,4,'#ffd0a7');p(-16,-20,9,2,'#19091e');
       if(s.rush)glow(g,-13,-22,20+6*S(t*12),'#ff544790')
    }
    g.restore();g.restore()
 }
 // 在来の壁材を、突き当たりの形に合わせて切り出す。
 function wall(g,art,x,y,w,h,shade){
    g.save();g.beginPath();g.rect(x,y-h,w,h);g.clip();
    const p=(a,d,n,k,c)=>b(g,x+a,y-d,n,k,c);
    for(let i=0;i<w;i+=64)g.drawImage(art,x+i,y-96);
    p(0,h,w,h,shade);
    for(const [d,n,col] of [[h,4,'#17141d'],[h-1,1,'#69544a'],[h-6,1,'#4e3940'],[10,9,'#211b20'],[9,1,'#92705b'],[4,1,'#51332c']])p(0,d,w,n,col);
    for(let j of [0,w-7]){p(j,h,7,h,'#211820');p(j+1,h,1,h,'#5c4641');p(j+5,h,1,h,'#3c292a')}
    g.restore()
 }
 function drying(g,s,t){
    b(g,135,155,72,2,'#180f13');
    for(let i=0;i<3;i++){
       const x=143+22*i;
       g.save();g.translate(x,154);g.rotate(.051*S(1.5*t+i*.48)+.056*(i-1));
       const p=(x,y,w,h,c)=>b(g,x,y,w,h,c);
       p(-8,3,19,28,'#0809128e');p(-9,1,18,26,'#b89e85');p(-8,2,16,22,'#211f29');
       if(!s.dusk.burnt){
          const blue=i<2?'#748499':'#9f694c';
          p(-5,6,10,11,'#0f0a13');p(-4,9,8,6,'#ba967b');p(-3,11,1,2,'#39252d');p(2,11,1,2,'#39252d');
          p(-3,16,6,6,blue);p(-5,20,10,4,blue);
          if(i===2){p(-5,6,11,4,'#532f23');p(-6,8,2,7,'#6f4c3c');p(-5,8,3,1,'#fe4c24')}
          if(i===1){p(0,2,1,21,'#d6c4ad90');p(-7,10,2,8,'#c69b79')}
       }
       p(-2,-4,4,8,'#362429');p(-1,-4,2,7,'#916949');g.restore()
    }
    glow(g,164,180,59,'#ffc77331')
 }
 function under(g,img,s,t,m){
    if(!['arc','studio','four','archive','attic','dark','nursery','row'].includes(m.key))return;
    if(m.key==='arc'){
      wall(g,img.passWall,128,207,177,93,'#2420384d');
      wall(g,img.passWall,0,328,99,35,'#281f3455');
      drying(g,s,t);
      // 幻灯機の瞳
      b(g,56,41,17,13,'#b98d60');b(g,57,42,15,11,'#281923');
      b(g,59,45,7,5,'#e2b16e');b(g,66,46,2,3,'#d6b26e');b(g,68,44,2,7,'#d6b26e');
      glow(g,70,108,71,'#8297d333');glow(g,131,352,78,'#eb965426');
    }else if(m.key==='studio'){
      // 写真機の横に、左右の部屋を記した札。
      b(g,156,82,9,12,'#d5ba8c');b(g,160,82,1,1,'#4c3024');
      for(let yy of [85,88,90])b(g,158,yy,5,1,'#714630');
      wall(g,img.nightWall,0,143,55,54,'#11112255');
      wall(g,img.nightWall,350,143,42,54,'#11112255')
    }else if(m.key==='four'){
      wall(g,img.nightWall,250,145,350,89,'#5a222739');
      wall(g,img.nightWall,146,302,186,66,'#2c173947');
      // 子ども部屋へ続く廊下の低い位置に、色鉛筆で描いた小鳥。
      for(const [x,c] of [[202,'#998853'],[225,'#426795'],[253,'#996445']]){
         b(g,x,281,6,4,c);b(g,x+4,279,4,4,c);b(g,x+6,280,1,1,'#19151c');b(g,x+8,281,2,1,'#cd9459');
         b(g,x-3,280,4,3,c);b(g,x+2,285,1,2,'#b88b55');b(g,x+4,285,1,2,'#b88b55')
      }
      for(let i=0;i<3;i++){
         const x=290+i*114;
         g.drawImage(img.mist,x-20,69,40,67);
         g.save();g.beginPath();g.rect(x-19,71,37,65);g.clip();
         g.globalCompositeOperation='color';b(g,x-19,71,37,65,'#ef835c');g.restore();
         if(s.thirdStart){
           const u=(s.t-s.thirdStart);
           // 低い位置を走る影。窓を跨ぐ一瞬は壁の陰に入り、３枚目だけでこちらを振り向く。
           const dx=R(254+Math.min(1,u/1.12)*264);
           if(Math.abs(dx-x)<38){
             const col=[0,1,2,1][Math.floor(u*12)%4],still=u>1.12;
             g.save();g.beginPath();g.rect(x-16,84,32,48);g.clip();
             g.globalAlpha=.92;
             g.drawImage(img.sana,(still?1:col)*32,still?0:64,32,32,dx-23,88,46,46);
             b(g,x-16,84,32,48,'#370e23a0');
             if(still){b(g,dx-5,108,2,1,'#ffcfc2');b(g,dx+3,108,2,1,'#ffcfc2')}
             for(let a of [-6,5])b(g,x+a,86,1,47,'#36201b');
             for(let h of [99,119])b(g,x-17,h,34,1,'#331817');
             g.restore()
           }
         }
         glow(g,x,109,54,'#ff7c425b');
         for(let j=0;j<86;j++){
            if(j%23>20)continue;
            for(let dx of [-16,2])b(g,x+dx-j*.35,145+j,15,1,'rgba(255,143,76,'+(.224*(1-j/86))+')')
         }
      }
      glow(g,196,339,53,'#df925922')
    }
    for(const o of m.items)if(o.side)gate(g,o,s,t);
 }
 return {under}
})();
