'use strict';
// 印画紙と原板。反射・ガラス・布を同じ見下ろしの縮尺で合成する。
const Emulsion=(()=>{
 const R=Math.round,unit=u=>Math.min(1,Math.max(0,u)),smooth=u=>(u=unit(u),u*u*(3-2*u));
 function box(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
 function shade(g,y,h,...colors){
   let v=g.createLinearGradient(0,y,0,y+h);
   colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v
 }
 function glow(g,x,y,r,c){
   const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,c);v.addColorStop(1,c.slice(0,7)+'00');
   box(g,x-r,y-r,r*2,r*2,v)
 }
 function sky(g,x,y,w,h,day,t){
   const b=(...a)=>box(g,...a);
   g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);
   b(0,0,w,h,day?shade(g,0,h,'#6590b6','#c1e4e7','#fff4c4'):shade(g,0,h,'#462d63','#c94b51','#ffab53','#c64b42'));
   const sun=R(w*(day?.33:.66)),sy=R(h*(day?.41:.61));
   glow(g,sun,sy,32,day?'#fffbdba1':'#ffe05d96');
   for(let i=-7;i<=7;i++){const z=R(Math.sqrt(54-i*i));b(sun-z,sy+i,z*2,1,'#fff8c9')}
   for(let i=1;i<=14;i++){
     let a=R((i*37+(day?t*5:0))%(w+47)-35),j=R(i*23%(h*.66));
     b(a,j,10+(i*13)%29,1,day?'#fffaedbd':'#ffca8e8a');b(a+3,j-2,7+(i*7)%14,2,day?'#fff3e9a0':'#65365659')
   }
   for(let z=0;z<3;z++)for(let i=0;i<w;i++){
     const height=R((.28-.058*z)*h+(.06*h)*Math.sin(i*.106+z*2)+4*Math.sin(i*.044+z*13)+(z?3*Math.sin(i*3.8)+Math.sin(i):0));
     b(i,h-height,1,height+1,(day?['#7596a0','#446365','#293e40']:['#885068','#4a304b','#211d37'])[z])
   }
   g.restore()
 }
 function stool(g,x,y){
    const b=(a,h,w,d,c)=>box(g,x+a,y+h,w,d,c);
    for(let k of [-9,6]){
       b(k,-14,4,14,'#1a121d');b(k+1,-13,2,11,'#82493b');b(k+1,-2,2,2,'#b38352')
    }
    b(-6,-7,12,2,'#583129');b(-5,-7,11,1,'#976140');
    for(let j=-5;j<=5;j++){
       const n=R(11*Math.sqrt(1-(j/5.6)**2));b(-n,-16+j,2*n,4,'#2a1921');
       b(-n,-16+j,2*n,1,'#a56a40');b(-n+1,-16+j,2*n-2,1,j%3?'#754236':'#8c5442')
    }
    b(-7,-20,14,1,'#e9ae6d');b(-4,-11,9,1,'#d08d4c')
 }
 function prop(g,img,s,t,o){
    const d=s.dusk,f=s.fx,x=o.x,y=o.y,b=(...a)=>box(g,...a);
    if(o.id==='floorPad'){
      const down=d.testPad||d.chairSet;
      // ２本のレールは踏み板から出口まで継ぎ目なく続く。
      for(let i=0;i<2;i++){
        b(x,155+i,217+i,1,i?'#a07249':'#1a1119');b(269+i,96,1,60,i?'#a07249':'#1a1119')
      }
      b(x-19,y-15,38,17,'#150f19');b(x-18,y-14,36,15,'#896344');
      b(x-16,y-13,32,12,'#211d21');g.save();g.translate(0,down?2:0);
      b(x-15,y-15,30,13,'#4c2e27');b(x-15,y-15,30,10,shade(g,y-15,10,'#eac585','#946139','#d7a456'));
      for(let j=0;j<6;j++)b(x-9+j*3,y-13,1,6,'#754731');
      for(let a of [-13,12])for(let j of [-13,-8])b(x+a,y+j,2,2,'#5f3c30');
      g.restore();
      if(d.chairSet)stool(g,x,y-3)
      return true
    }
    if(o.id==='wayOut'){
      let u=f?.kind==='weight'?smooth(f.u):(d.chairSet||d.testPad?1:0);
      b(x-24,y-80,48,80,'#150e18');b(x-22,y-78,44,77,'#754533');
      b(x-20,y-75,40,75,'#231624');
      for(let i of [-22,20])b(x+i,y-76,1,74,'#c08b5d');
      b(x-24,y-79,48,2,'#b77e50');b(x-23,y-76,46,1,'#e0a865');
      if(u>0){
        sky(g,x-18,y-73,36,73,d.dawn,t);
        b(x-18,y-28,36,28,shade(g,y-28,28,'#fff5c900','#ffe5a6b0','#fce3ae'));
        glow(g,x,y,52,d.dawn?'#bfeeff68':'#ffbf5566')
      }
      g.save();g.beginPath();g.rect(x-18,y-73,36,73);g.clip();g.translate(x,y-R(u*73));
      b(-18,-73,36,73,'#24151c');
      for(let j=-17;j<18;j+=7){
        b(j,-73,6,68,shade(g,-73,68,'#311f24','#57342b','#442621'));
        b(j,-72,1,68,'#80543f');b(j+4,-70,1,46,'#31191d54')
      }
      for(let dy of [-66,-14]){
        b(-18,dy,36,6,'#1a1720');b(-18,dy,36,1,'#836957');b(-18,dy+4,36,1,'#4c4140');
        for(let i of [-15,-6,5,14])b(i,dy+2,1,1,'#d89b72')
      }
      b(-18,-2,36,1,'#df9755');g.restore();return true
    }
    if(o.id==='lightCut'){
      b(x-2,16,4,70,'#1b1420');b(x,16,1,70,'#826361');
      b(x-10,y-28,20,28,'#110f18');b(x-9,y-27,18,25,'#7d5a45');b(x-8,y-26,16,22,'#433239');
      b(x-5,y-21,10,16,'#16111a');b(x-2,y-18,4,10,'#8a7660');b(x-6,y-(d.lightOff?11:20),12,5,'#321923');
      b(x-5,y-(d.lightOff?11:20),10,3,'#d48651');b(x-1,y-25,3,2,d.lightOff?'#482934':'#fff974');
      if(!d.lightOff)glow(g,x,y-24,10,'#ff48268f');return true
    }
    if(o.id==='originalPlate'||o.id==='sunset'&&d.dawn){
      const w=o.id==='sunset'?50:55;g.save();g.translate(x,y);
      b(-w-2,-78,2*w+4,79,'#1b101b');b(-w,-76,2*w,74,'#a56a43');b(-w+1,-75,2*w-2,72,'#493033');
      b(-w+3,-72,2*w-6,66,'#120f1c');
      if(f?.kind==='sunrise')g.globalAlpha=smooth(f.u*2.1);
      else if(f?.kind==='lampOff')g.globalAlpha=1-smooth(f.u*1.45);
      else if(d.lightOff&&!d.dawn)g.globalAlpha=0;
      sky(g,-w+6,-69,2*w-12,60,!!d.dawn,t);
      g.globalAlpha=1;
      for(let j of [-w+4,w-6,-2]){
        b(j,-71,3,65,'#271d26');b(j,-71,1,65,'#875747')
      }
      b(-w+4,-52,2*w-8,3,'#29202b');b(-w+4,-52,2*w-8,1,'#975846');
      b(-w-1,-6,2*w+2,2,'#cb8c55');
      if(!d.dawn&&d.lightOff)for(let k=0;k<10;k++)b(36-k*2,-24+k,3,1,'#76697782');
      if(!d.lightOff||d.dawn)glow(g,0,-21,96,d.dawn?'#dfecf238':'#ff81203c');
      g.restore();return true
    }
    return false
 }
 function world(g,img,s,t,m,spark){
    const d=s.dusk,f=s.fx,b=(...a)=>box(g,...a);
    if(m.key==='four'&&!d.dawn){
       b(198,77,13,11,'#3e2428');b(199,78,11,9,'#efd5ab');b(201,81,7,4,'#252131');b(202,80,2,1,'#252131');b(204,82,2,2,'#dabd9a');
       for(let j=0;j<9;j++)b(200+j,86-j,2,1,'#b1232e');
    }
    if(m.key==='four'){
       if(d.filed&&!d.dawn)spark(g,173,88,t);
       if(!d.hammer&&!d.dawn)spark(g,396,153,t+.4)
    }
    if(m.key==='original'){
       b(55,14,258,2,'#251926');b(55,14,258,1,'#805955');
       for(let x of [96,148,208,246,298])b(x,13,2,4,'#bb8c6d');
       if(!d.lightOff)spark(g,86,188,t);
       if(f?.kind==='sunrise')glow(g,313,61,600,'#fff0b9'+R(188*Math.sin(Math.PI*f.u)).toString(16).padStart(2,'0'))
    }
    if(m.key==='dark'&&d.photo&&!d.revealed)spark(g,211,57,t);
    if(m.key==='nursery'&&d.revealed&&!d.filed)spark(g,248,99,t);
    if(m.key==='glass'){
      if(d.dawn)sky(g,132,23,46,63,true,t);
      else if(d.coverMirror){
        for(let i=-30;i<=30;i++){
           const y=11+R(Math.abs(i)*.14),h=87-y+R(6+2*Math.sin(i*.35));
           b(155+i,y,1,h,['#151326','#272436','#11101d','#1b1a29','#373242'][R(2+1.3*Math.sin(i*.53)+.63*Math.cos(i*.65))]);
           b(155+i,y+h-3,1,1,'#91705c')
        }
      }else if(f?.kind==='exchange'){
         const u=smooth(f.u*1.6);
         g.save();g.globalAlpha=(1-smooth((f.u-.7)*4))*.84;
         for(let i=0;i<32;i++)g.drawImage(img.akari,32,96+i,32,1,139+R(115*u+Math.sin(i*3+t*4)*(1-u)*3),48+i+R(u*16),32,1);
         g.restore()
      }
    }
    if(f?.kind==='copy')b(0,0,m.w,m.h,'rgba(255,249,228,'+(.65*(1-f.u)**4)+')')
 }
 let print;
 function paint(ctx,img,create,s){
    const f=s.fx,back=f?.kind==='returnPrint',red=f?.kind==='inspectPrint',d=s.dusk;
    const strength=red?smooth((f.u-.16)*1.6):back?1-smooth(f.u*2):d.revealed?1:0;
    if(!print)print=create(312,234);
    const g=print.getContext('2d'),b=(...a)=>box(g,...a);
    g.imageSmoothingEnabled=false;g.clearRect(0,0,312,234);b(0,0,312,234,'#080608dc');
    g.save();g.translate(156,back?93:114);
    b(-125,-91,250,191,'#080609');b(-125,-94,250,190,'#e6d5ad');b(-124,-93,248,188,'#f2e5c8');
    b(-120,-89,240,171,'#372234');
    // 中央の２階窓と正面玄関を同一の写真に収める。
    g.drawImage(img.garden,0,125,1024,835,-119,-88,238,169);
    b(-119,-88,238,169,'#3a16252e');
    if(strength>0){
      g.save();g.globalAlpha=strength;
      b(-17,-69,34,33,'#0b0911');g.drawImage(img.sana,32,0,32,19,-22,-63,44,26);
      b(-17,-66,34,2,'#473336');b(-17,-69,34,33,'#6f0d172e');b(-17,-38,34,2,'#39272a');
      for(let x of [-16,-12,11,15])b(x,-69,1,32,'#c09a7759');
      g.restore()
    }
    if(back){
      for(let j=0;j<3;j++)b(-52+j*32+f.u*28,-85+j%2*3,21-j*3,2,'#fff7dbb0');
      glow(g,-73,-61,131,'#ffecad5c')
    }
    for(let [name,x] of [['teru',-23],['sana',22]]){
      b(x-16,73,32,3,'#2016237d');g.drawImage(img[name],32,0,32,32,x-28,20,56,56)
    }
    if(strength){
       g.save();g.globalAlpha=strength;b(-119,-88,238,169,'#8a001246');
       const shade=g.createRadialGradient(0,-51,8,0,-51,138);
       shade.addColorStop(0,'#f245200a');shade.addColorStop(.5,'#3a011454');shade.addColorStop(1,'#24020e98');
       b(-119,-88,238,169,shade);g.restore()
    }
    for(let j=0;j<682;j++)b((j*73)%238-119,(j*j*7+j*43)%169-88,1,1,j%3?'#4127331d':'#ffe7cb2c');
    b(-112,87,3,3,'#a76c4b');b(-108,87,1,3,'#a76c4b');
    for(let j=0;j<15;j++)b(73+j*3,86,1+j%2,5,'#85504291');
    g.restore();ctx.save();ctx.imageSmoothingEnabled=false;
    if(red)ctx.globalAlpha=smooth(f.u*6);
    ctx.drawImage(print,0,0,1248,936);
    if(!back&&!red){
      ctx.textAlign='center';ctx.fillStyle='#efdebe';ctx.font='400 31px "Hiragino Mincho ProN","Noto Serif CJK JP",serif';
      ctx.fillText(d.revealed?'４階　子ども部屋の台帳に戻す':'焼き増し　暗室へ',624,902)
    }
    ctx.restore()
 }
 function over(g,s){
   const t=s.t-s.overAt,a=smooth(t*3.4)*(1-smooth((t-1.64)*4));
   g.save();box(g,0,0,1248,936,'#090709');g.globalAlpha=a;
   glow(g,623,455,630,'#54191a62');
   for(let z of [0,1]){
     let y=z?784:128;
     box(g,0,y,1248,1,'#68332b');
     for(let i=-1;i<=26;i++)box(g,i*50+18+R(Math.exp(-9*t)*52),y+(z?22:-54),29,32,'#271516')
   }
   g.fillStyle='#f2e9d5';g.textAlign='center';g.font='400 78px Georgia,"Times New Roman",serif';
   Array.from('GAME OVER').forEach((v,j)=>g.fillText(v,624+(j-4)*78,466));
   g.fillStyle='#d49778';g.font='400 32px "Hiragino Mincho ProN","Noto Serif CJK JP",serif';
   g.fillText('ゲームオーバー',624,551);box(g,586,494,76,1,'#a85e4a');g.restore()
 }
 return {prop,world,paint,over,sky,stool}
})();
