'use strict';
// 写真に残ったもう一人の明莉。普段の１２コマを使い、髪留めも靴も同じ。
// 二重写しが現像皿→幻灯→廊下に残る。暗室の赤色灯の下では紙に戻る。
const Negative=(()=>{
 const R=Math.round,clip=x=>Math.max(0,Math.min(1,x)),ease=(x,a,b)=>{let u=clip((x-a)/(b-a));return u*u*(3-2*u)};
 const put=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))};
 function glow(g,x,y,r,c){
   const v=g.createRadialGradient(x,y,1,x,y,r);v.addColorStop(0,c);v.addColorStop(1,c.slice(0,7)+'00');
   put(g,x-r,y-r,r*2,r*2,v)
 }
 function sprite(g,img,x,y,row,col,hollow,stain,dim=1){
   const base=g.globalAlpha;
   g.save();g.translate(R(x),R(y));g.globalAlpha=base*dim;
   const b=(x,y,w,h,c)=>put(g,x,y,w,h,c);
   g.drawImage(img.akari,32*col,32*row,32,32,-16,-31,32,32);
   if(row!==3&&hollow){
     const dy=col===1?0:1;
     g.translate(0,dy);g.globalAlpha*=hollow;
     const left=row===0?-4:row===1?-6:4,wide=row===0?8:3;
     for(let k=0;k<6;k++)b(left-(k===1),-21+k,wide+(k===1?2:0),1,['#422924af','#231520c0','#42232083','#6125279a','#813e3198','#6329264b'][k]);
     for(const eye of row===0?[-4,2]:[left]){
       b(eye,-21,2,3,'#140d16');b(eye-1,-20,4,1,'#210c15');
       b(eye,-20,1,1,'#ede0c9');
       if(stain){
         b(eye,-18,1,stain,'#6b0717');b(eye,-18,1,2,'#b11418');
         if(stain>3)b(eye,-17+stain,1,1,'#b3232a')
       }
     }
     if(row===0)b(-1,-16,2,1,'#501722')
   }
   g.restore()
 }
 function draw(g,img,s,t,x,y,dir,kind,u=0){
   const row=({down:0,left:1,right:2,up:3})[dir]||0;
   const birth=kind==='emerge',erase=kind==='dissolve',chase=kind==='run',hit=kind==='strike';
   let col=chase?[1,2,1,0][Math.floor((s.rush?.distance||0)/7)%4]:1;
   let face=row,loss=0,eyeless=1;
   if(birth){
     // 拡大した幻灯ですでに向き直っている。こちらを向いたまま進む。
     face=0;
     eyeless=ease(u,.47,.57);
     if(u>.53)col=[1,2,1,0][Math.floor(u*17)%4];
     // 下段中央の窓は y=67～77。はじめはそこに収まる大きさ。
     y=77+25*ease(u,.34,1);
   }
   if(erase)loss=ease(u,.23,.81);
   if(hit){
     x+=(s.kids[0].x-x)*ease(u,0,.3);y+=(s.kids[0].y-y)*ease(u,0,.3);
     face=0
   }
   x=R(x);y=R(y);
   g.save();
   const a=g.globalAlpha;
   if(birth){
     const k=ease(u,0,.12);
     glow(g,x,y-13,28,'#ffe6bf6c');
     const z=.35+.65*ease(u,.27,.69);
     g.translate(x,y);g.scale(z,z);g.translate(-x,-y);g.globalAlpha=a*k
   }
   if(!birth||u>.89)put(g,x-9,y-2,18,3,'#140815a0');
   if(erase){
     glow(g,x,y-13,40,'#ff2012b8');
     g.beginPath();
     for(let i=0;i<32;i++){
       if(loss>0&&loss*35>(i*.77+7*Math.sin(i*2.1)+5))continue;
       g.rect(x-16,y-31+i,32,1)
     }
     g.clip()
   }
   if(chase){
     // 直前に歩いたところだけに像を残し、角の向こうへは出さない。
     const trace=s.rush?.ink||[];
     for(let k=trace.length-1;k>=0;k--){
       const v=trace[k];
       sprite(g,img,v.x,v.y,v.face,v.col,1,3,.25-.075*k)
     }
   }
   sprite(g,img,x,y,face,col,eyeless,Math.floor(6*eyeless));
   g.restore();
   if(erase||hit||chase){
     const n=erase?63:hit?25:7;
     g.save();
     for(let j=0;j<n;j++){
       const p=(t*1.1+j*.37)%1;
       g.globalAlpha=a*(.8-p*.74)*(erase?Math.sin(u*Math.PI):.8);
       put(g,x+Math.cos(j*54)*(6+p*6),y-2-(j*13%22)-p*9,1+(j%2),1,j%3?'#1c0812':'#ad2e25')
     }
     g.restore()
   }
 }
 // 文字を読ませる前に、開いた本、二つの液、乾板の違いを絵だけで示す。
 function object(g,img,s,t,o){
   const book=o.id==='manual',fix=o.id==='fixer';
   if(!book&&!fix&&o.id!=='basin')return false;
   g.save();g.translate(o.x,o.y);
   const b=(x,y,w,h,c)=>put(g,x,y,w,h,c),d=s.dusk;
   const w=book?17:27;
   for(const x of [-w+1,w-6]){
     b(x,-14,5,14,'#160d18');b(x+1,-13,3,11,'#58343b');b(x+1,-13,1,11,'#ac6c43');
     b(x,-3,5,1,'#95703e')
   }
   b(-w+1,-11,2*w-2,5,'#211722');b(-w+3,-10,2*w-6,2,'#532b2d');
   b(-w-1,-24,2*w+2,15,'#1a101c');b(-w,-23,2*w,12,'#633836');
   for(let j=0;j<12;j+=3)b(-w+2,-23+j,w*2-4,1,'#774033');
   b(-w,-13,2*w,1,'#bd7c53');b(-w,-10,2*w,1,'#5c3130');
   if(book){
     b(-14,-26,28,13,'#270f18');b(-13,-25,26,11,'#913c2e');
     for(const x of [-12,0]){
       b(x,-27,12,11,'#ac855b');b(x+1,-27,11,10,'#e3c095');b(x+1,-27,10,1,'#ffdfb6');
       for(let j=0;j<3;j++){
         b(x+2,-25+j*2,7+(j%2),1,'#986149');
       }
     }
     b(0,-26,1,10,'#936049');b(3,-23,5,3,'#995144');b(-2,-17,2,7,'#bc2724');b(-1,-15,1,4,'#f36334');
     if(!d.manual)glow(g,-3,-20,23,'#ffe09d62');
   }else{
     b(-25,-27,50,13,'#100a12');b(-24,-26,48,11,'#c79684');b(-24,-26,48,1,'#ffe8c7');b(-23,-25,46,9,'#42242b');
     b(-22,-24,44,8,fix?'#703239':'#382b36');b(-24,-16,48,1,'#efd0b1');
     const active=s.fx?.kind===(fix?'fixPlate':'develop'),k=active?s.fx.u:0;
     for(let j=0;j<5;j++){
       b(-21+(j*23%33)+(active?Math.sin(t*7+j)*3:0),-23+(j*3)%6,4+(j%4),1,j%2?'#ecbd9a55':'#efd5c052')
     }
     if(active){
       const h=R(-34+ease(k,0,.21)*12-11*ease(k,.84,1));
       b(-12,h-3,24,11,'#170d1a');b(-11,h-2,22,9,'#d9ab84');b(-10,h-1,20,7,'#401a20');
       for(let j=0;j<6;j++)b(-8+j%3*6,h+3*(j/3|0),4,2,'#98735a');
     }
     // I / II。棚の端には液の色に対応する小瓶。
     const v=fix?20:-20;
     b(v-3,-34,6,9,'#1b1018');b(v-2,-33,4,7,fix?'#812122':'#4b4955');
     b(v-1,-36,2,4,'#7d594a');b(v-2,-36,4,2,'#b48e5e');b(v-2,-31,1,3,'#ffeead');
     b(-7,-15,15,9,'#422522');b(-6,-14,13,7,'#e0ad72');
     for(let p of fix?[-2,2]:[0]){
       b(p,-13,1,5,'#401815');
       b(p-1,-13,3,1,'#71381f');b(p-1,-9,3,1,'#71381f')
     }
   }
   g.restore();return true
 }
 function over(g,img,s,t,m,x,y){
   const f=s.fx;
   if(m.key==='projection'){
     if(f?.kind==='birdTrial')Plates.trial(g,t,f.u);
     return
   }
   if(m.key==='studio'&&f?.kind==='tripSnap'){
     const k=clip(1-(f.u-.22)*4);
     if(f.u>.22&&k>0){
       glow(g,135,120,83,'#ffdda4e6');
       put(g,x,y,416,312,'rgba(255,236,212,'+(.32*k)+')')
     }
   }
   if(m.key!=='dark'||!f||!['develop','fixPlate'].includes(f.kind))return;
   Plates.bath(g,img,s,t,x,y)
 }
 return {draw,object,over}
})();
