'use strict';
// 内窓を挟んだ渡り廊下と使用人通路。ガラスに映る手の位置は内窓を基準に固定する。
const LookingGlass=(()=>{
 const sat=x=>Math.min(1,Math.max(0,x)),ease=(u,a=0,b=1)=>{let k=sat((u-a)/(b-a));return k*k*(3-2*k)};
 const rect=(g,x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)};
 function beyond(g,img,s,t){
   if(s.room!=='east')return;
   const f=s.fx,u=f?.kind==='press'?f.u:0;
   if(s.dusk.palm&&f?.kind!=='slam'&&!s.chase){
     g.save();g.globalAlpha=.88*ease(t-s.palmAt,0,2.8)*(1-ease(u,.17,.36));
     for(const [x,y,k] of [[572,47,1],[593,62,-1]]){
        let mist=g.createRadialGradient(x,y,1,x,y,17);
        mist.addColorStop(0,'#bfe7ff66');mist.addColorStop(1,'#85aadb00');rect(g,x-17,y-17,34,34,mist);
        for(let j=0;j<8;j++)rect(g,x-(j<2||j>6?2:3),y+j,j<2||j>6?5:7,1,'#bad3e990');
        for(let i=0;i<5;i++){
           const xx=x+(i-2)*k*2;
           for(let v=0;v<[4,8,10,8,7][i];v++)rect(g,xx+(i-2)*k*v*.11,y-v+(i===0?5:2),i===0?2:1,1,'#d8ecffae')
        }
        for(let i=0;i<3;i++)rect(g,x-2+i*2,y+8,1,4+i*3,'#a2c1d243')
     }
     g.restore()
   }
   // 視線を左から右に運ぶ。ここで割れたり、手前へ移ったりはしない。
   if(u>.15&&u<.54){
     let k=sat((u-.15)/.39);
     const x=443+280*(k*.44+k*k*.56);
     g.save();g.globalAlpha=.65;
     Hunter.run(g,x,80,x-443,t,1);
     g.restore()
   }
 }
 function cover(s){
   return s.fx?.kind==='hide'?s.fx.opening:s.fx?.kind==='veil'?s.fx.u:s.dusk.covered?1:0
 }
 function side(g,img,s,t,o){
   if(o.id==='veil')drawVeil(g,img,s,t,o,cover(s))
 }
 // 寝室から出るときと踊り場を探しにくるときは、同じ扉を通る。
 function door(g,img,s,t){
    const f=s.fx,landing=s.room==='upper',x=landing?328:790;
    let open=0,vibrate=0;
    if(!landing){
       if(f?.kind==='press'){
         vibrate=ease(f.u,.66,.69)*(1-ease(f.u,.78,.84));
         open=ease(f.u,.9,.98)
       }else if(f?.kind==='slam'||s.chase||f?.kind==='caught')open=1
    }else if(s.mode==='drawVeil'){
       vibrate=ease(s.veilTime,3.6,3.7)*(1-ease(s.veilTime,4.3,4.42));
       open=ease(s.veilTime,6,6.29)
    }else if(f?.kind==='search'){
       open=ease(f.u,.095,.144)*(1-ease(f.u,.905,.945))
    }else if(f?.kind==='caught')open=1;
    if(!open&&!vibrate)return;
    const left=x-18,top=29,w=36,h=68;
    const dest=left+Math.round(vibrate*Math.sin(t*57)*1.3);
    g.save();
    rect(g,left,top,w,h,'#060411');
    for(let i=0;i<8;i++)rect(g,left+2,96-i,32,1,'rgba(69,47,64,'+(.48-.06*i)+')');
    const wd=Math.round(w*(1-open*.96));
    g.drawImage(img.oakDoor,5,13,36,68,dest,top,wd,h);
    if(open>0)rect(g,dest+wd-1,top,1,h,'#311e21');
    g.restore()
 }
 function floor(g,img,s,t){
   const f=s.fx,p=s.kids[0];
   door(g,img,s,t);
   if(f?.kind==='caught'){
      const a=ease(f.u,.015,.36),x=f.x+(p.x-10-f.x)*a;
      Hunter.run(g,x,p.y,a*72,t,-1);return
   }
   if(s.room==='east'){
      if(f?.kind==='slam'){
        const k=ease(f.u,0,.38),dx=194*Math.pow(f.u,1.32);
        g.save();g.globalAlpha=ease(f.u,0,.17);
        Hunter.run(g,762-dx,99+49*k,dx,t,-1);g.restore()
      }else if(s.chase){
        const h=s.chase;
        if(h.stride===194)Hunter.stand(g,h.x,h.y,t,-1);
        else Hunter.run(g,h.x,h.y,h.stride,t,-1)
      }
      return
   }
   if(f?.kind==='hide'){
     // 進入時だけ明莉の手前に引き幕を重ねる。
     drawVeil(g,img,s,t,{key:'mist',x:112,y:94},cover(s));
   }
   if(s.mode==='drawVeil'&&s.veilTime>6.22){
      const k=ease(s.veilTime,6.22,6.6);
      g.save();g.globalAlpha=ease(k,0,.35);
      Hunter.run(g,301-45*k,99+31*k,48*k,t,-1);g.restore()
   }
   if(f?.kind==='search'&&f.u>=.13&&f.u<.924){
      const k=ease(f.u,.13,.389),v=ease(f.u,.735,.921);
      const yy=99+37*ease(f.u,.13,.21)-37*ease(f.u,.872,.92);
      g.save();g.globalAlpha=ease(f.u,.13,.17)*(1-ease(f.u,.89,.92));
      if(f.u<.389)Hunter.run(g,301-173*k,yy,173*k,t,-1);
      else if(f.u<.713)Hunter.stand(g,128,yy,t,-1);
      else if(f.u<.735)Hunter.stand(g,192,yy,t,1);
      else Hunter.run(g,192+164*v,yy,164*v,t,1);
      g.restore()
   }
 }
 return {beyond,side,cover,floor}
})();
