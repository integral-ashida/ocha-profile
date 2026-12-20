'use strict';
// 踊り場の引き幕。幅と裾の遅れが同じコマは再利用し、窓の向こうの描画には触れない。
const veilFrames=new WeakMap();
function drawVeil(g,images,s,t,o,k){
 if(s.room!=='upper'||o.key!=='mist')return;
 const n=Math.round(Math.max(0,Math.min(1,k))*32);
 let frames=veilFrames.get(images);
 if(!frames){frames=[];veilFrames.set(images,frames)}
 if(!frames[n]){
   const c=g.canvas.ownerDocument?.createElement('canvas')||new g.canvas.constructor(69,96);
   c.width=69;c.height=96;
   const h=c.getContext('2d'),u=n/32;
   h.translate(34,0);
   const ink='#0a0c1c',chain='#918c8c',silver='#d6d3bc',bronze='#58464a';
   const box=(x,y,w,d,col)=>{h.fillStyle=col;h.fillRect(x,y,w,d)};
   // 古い銀のレールと、左右の端に揃いの飾り金具。
   box(-31,9,63,4,'#0c0b17');box(-31,10,63,1,'#a09279');box(-31,11,63,1,'#594341');
   for(const side of [-1,1]){
     h.save();h.scale(side,1);
     box(29,8,4,6,ink);box(28,9,6,4,ink);box(29,9,4,4,'#77655c');
     box(32,10,2,2,'#8e8176');box(30,8,2,2,silver);box(29,10,1,2,chain);
     // 紐は布の外に残す。握ると房が少し下がり、裾が遅れて揃う。
     const tail=52+Math.round(10*u);
     box(30,13,2,tail-12,ink);box(30,13,1,tail-12,chain);
     for(let y=17;y<tail;y+=6)box(30,y,1,1,silver);
     box(29,tail,3,7,'#3f3134');box(28,tail+5,5,6,'#261a28');
     box(29,tail+1,3,3,'#997851');box(30,tail,1,2,'#ead890');
     box(29,tail+4,3,1,'#f0d399');box(29,tail+6,3,4,'#af8a57');
     box(30,tail+6,1,5,'#efd898');
     const ring=18-Math.round(18*u);
     for(let j=0;j<5;j++){
       const x=ring+Math.round(j*(26-ring)/4);
       box(x,9,2,7,ink);box(x,10,1,5,'#b7a483');box(x+1,9,1,3,bronze)
     }
     // つまみの位置から下で折り目が扇形に広がる。開き切った時は中央のガラスを出す。
     const dye=['#10132d','#171e42','#1d2950','#263960','#304771','#415b85','#516995'];
     for(let y=14;y<=94;y++){
       const depth=(y-14)/80;
       const x=1-u;
       const arch=Math.sin(Math.PI*depth);
       const widthChange=depth*4*Math.sin(Math.PI*u);
       const a=Math.round((17+4*arch-1.5*depth)*x+widthChange);
       const b=27+Math.round((depth*depth*2-arch)*x);
       const w=b-a+1;
       // ガラスに落ちる影。
       if(y>=17&&y<=89)box(a-1,y,w+2,1,'#03071473');
       for(let i=a;i<=b;i++){
         const q=(i-a)/w;
         const p=q*(2.35+1.24*u)+.18+Math.sin(depth*5+q*8)*.065*x;
         const fold=p-Math.floor(p);
         const end=93+Math.round(Math.sin(p*Math.PI*2-.7)*1.25)-Math.round(q*2*x);
         if(y>end)continue;
         let tone=fold<.15?0:fold<.30?1:fold<.47?2:fold<.59?3:fold<.71?5:fold<.82?4:fold<.94?3:1;
         if(y<18||y>85||i>b-2)tone=Math.max(0,tone-1);
         if(y>20&&y<59&&fold>=.59&&fold<.68)tone=6;
         let c=dye[tone];
         if(i===a||i===b||y===end||y===14)c=ink;
         else if(y===end-3||y===17)c=tone>2?'#adafa9':'#555870';
         else if(y===end-5)c=tone>2?'#636c87':'#303957';
         else if(i===a+1)c=depth<.6?'#a8b2b8':'#787f98';
         else if(i===a+2)c='#253253';
         box(i,y,1,1,c)
       }
     }
     h.restore()
   }
   frames[n]=c
 }
 g.drawImage(frames[n],o.x-34,o.y-94)
}
