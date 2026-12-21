'use strict';
// 紗名の足音。立ち止まるまでいつもの姿のまま。
const Hunter=(()=>{
 const R=Math.round,clamp=x=>Math.min(1,Math.max(0,x));
 const ease=(x,a=0,b=1)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
 const rect=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),w,h)};
 function shadow(g,x,y,r=1){
    rect(g,x-8*r,y-2,16*r,3,'#10081178');rect(g,x-5*r,y-3,10*r,5,'#10061270')
 }
 // 目は最後まで元の二つ。灯りが落ちて、頬の上をゆっくり横切る血。
 function mask(g,x,y,u,t){
    const k=clamp(u);if(!k)return;
    g.save();g.translate(R(x),R(y));g.globalAlpha*=ease(k,0,.18);
    const box=(x,y,w,h,c)=>rect(g,x,y,w,h,c);
    box(-5,11,9,4,'#bbb5af');box(-4,14,8,2,'#9d7e79');
    box(-4,11,8,1,'#675760');box(-5,11,2,1,'#43313d');box(1,11,2,1,'#43313d');
    // 前髪の隙間。白目の一点は捕らえた方向から離れない。
    for(const q of [-3,2]){
       box(q-1,12,3,2,'#1f1120');
       box(q-1,14,3,1,'#695057');
       if(Math.cos(2*t+.41)>-.993)box(q-1,12,1,1,'#f9e8cf')
    }
    box(-6,10,1,6,'#392935');box(4,11,1,5,'#372738');
    box(-2,15,3,1,'#4c2629');box(-1,15,1,1,'#250c17');
    const flow=R(9*ease(k,.06,.86));
    for(let i=0;i<flow;i++){
      const x=i<2?-3:i<5?-4:i===5?-3:-2;
      box(x,14+i,1,1,i<4?'#80112b':'#771429');
      if(i<6)box(x+1,14+i,1,1,i<3?'#b6293a':'#a71933');
      if(i<3)box(2,14+i,1,1,'#6e1a2b')
    }
    if(k>.66){
      box(-3,19,1,2,'#59162b');box(-4,23,1,2,'#8c1c32');box(2,21,1,1,'#941328');
      box(3,13,1,1,'#210f18')
    }
    g.restore()
 }
 function girl(g,img,x,y,t,row=0,distance=0,stain=1,keys=true){
    const frame=distance?[0,1,2,1][Math.floor(distance/11)%4]:1;
    const step=frame===1?0:1;
    shadow(g,x,y);
    const X=R(x)-16,Y=R(y)-31;
    if(row===1||row===2){
       // 足だけは正しく進行方向へ。窓を横切っても顔はこちらを向いたまま。
       g.drawImage(img.sana,frame*32,row*32+16,32,16,X,Y+16,32,16);
       g.drawImage(img.sana,32,0,32,17,X+(row===1?-1:1),Y+step,32,17);
       mask(g,x+(row===1?-1:1),Y+step,stain,t)
    }else{
       g.drawImage(img.sana,frame*32,row*32,32,32,X,Y,32,32);
       if(!row)mask(g,x,Y+step,stain,t)
    }
    if(keys){
       // 黒い服から消えた鍵束。後ろ向きになると手も画面の右側に回る。
       const side=row===0?-1:1,ax=x+side*5,ay=y-10+step;
       const swing=distance?Math.sin(distance/7)*2.2:Math.sin(t*3)*.42;
       rect(g,ax-1,ay,3,3,'#32232a');rect(g,ax-1,ay,2,1,'#cea35e');
       rect(g,ax-1+R(swing/2),ay+2,1,3,'#bd9656');rect(g,ax+1+swing,ay+2,1,4,'#edc784');
       rect(g,ax+swing,ay+5,1,1,'#b38956')
    }
 }
 function trace(g,img,s,t){
    const f=s.fx,p=s.kids[0],x=566,y=145;
    if(f.kind==='press'){
      const k=ease(f.u,0,.385),dist=38*k;
      g.save();g.globalAlpha=ease(f.u,0,.066);
      if(f.u<.42){
        const frame=k>=1?1:[0,1,2,1][Math.floor(dist/7)%4],xx=R(x+38-dist);
        shadow(g,xx,y);g.drawImage(img.sana,frame*32,32,32,32,xx-16,y-31,32,32);
      }else{
        // 右手で鳴った鍵。顔が陰る瞬間、最初の一滴だけが落ちる。
        const a=ease(f.u,.70,.977);
        girl(g,img,x,y,t,0,0,a);
        if(f.u>.855){
          const fall=R(13*((f.u-.855)/.145)**2);
          rect(g,x-2,y-12+fall,1,2,'#9f1528')
        }
      }
      g.restore();return
    }
    if(f.kind==='slam'){
       const delta=p.y-y,v=ease(f.u,.12,.50),d=ease(f.u,.54,.94);
       if(v<1)girl(g,img,x,y+delta*v,t,delta<-2?3:0,Math.abs(delta)*v);
       else girl(g,img,x-22*d,p.y,t,d>0?1:0,22*d);return
    }
 }
 function run(g,img,x,y,d,t,dir=-1){
   const i=dir<0?1:2;
   girl(g,img,x,y,t,i,d,1)
 }
 function trail(g,x,y,q,side=1){
    // 足跡で道を作らず、血はその場にだけ残す。
    for(let i=0;i<22;i++){
       const u=Math.min(1,q*1.5-i*.021);if(u<0)break;
       const a=Math.sin(i*37.8),d=(1+(i*29%18))*u;
       const h=Math.sin(i*93.6)*d;
       rect(g,x+side*d*(.36+.6*a),y+h*.47,1+(i%3),1+(i%2),i%3?'#730e27':'#a41831')
    }
 }
 return {girl,trace,run,trail,shadow}
})();
