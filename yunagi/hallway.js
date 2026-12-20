'use strict';
// 廊下と踊り場。紗名が入った扉を、帰り道にも覚えておけるよう位置を変えない。
const Hallway=(()=>{
 const sat=x=>Math.min(1,Math.max(0,x)),ease=(u,a=0,b=1)=>{let k=sat((u-a)/(b-a));return k*k*(3-2*k)};
 const rect=(g,x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)};
 function cover(s){
   const f=s.fx;
   if(f?.kind==='search')return 1-.085*Math.sin(Math.PI*sat((f.u-.513)/.096));
   return f?.kind==='hide'?f.opening:f?.kind==='veil'?f.u:s.dusk.covered?1:0
 }
 function side(g,img,s,t,o){
   if(o.id==='veil')drawVeil(g,img,s,t,o,cover(s))
 }
 function door(g,img,s,t){
    const f=s.fx,landing=s.room==='upper',x=landing?328:s.room==='vest'?87:790;
    let open=0,vibrate=0;
    const pulse=(u,a,b)=>ease(u,a,a+.01)*(1-ease(u,b-.012,b));
    if(!landing){
       if(f?.kind==='follow')open=f.door;
       else if(f?.kind==='ajar')open=ease(f.u,.08,.93);
       else if(f?.kind==='press'){
         vibrate=ease(f.u,.65,.69)*(1-ease(f.u,.78,.84));
         open=ease(f.u,.9,.98)
       }else if(f?.kind==='slam'||s.chase||f?.kind==='caught')open=1
    }else if(s.searching){
       const k=s.searching.time/s.searching.limit;
       vibrate=pulse(k,.61,.655)+pulse(k,.82,.858)+pulse(k,.93,.96);
       open=ease(k,.978,1)
    }else if(f?.kind==='search'){
       open=ease(f.u,.069,.119)*(1-ease(f.u,.906,.949))
    }else if(f?.kind==='caught')open=1;
    if(!open&&!vibrate)return;
    const left=x-18,top=29,w=36,h=68;
    const dest=left+Math.round(vibrate*Math.sin(t*57)*1.6);
    g.save();
    rect(g,left,top,w,h,'#060411');
    for(let i=0;i<8;i++)rect(g,left+2,96-i,32,1,'rgba(69,47,64,'+(.48-.06*i)+')');
    const wd=Math.round(w*(1-open*.96));
    g.drawImage(img.oakDoor,5,13,36,68,dest,top,wd,h);
    if(open>0)rect(g,dest+wd-1,top,1,h,'#311e21');
    g.restore()
 }
 // 降りてきた側は鉄格子。右の戸は明莉から見て手前のため上端だけが見える。
 function gates(g,k){
   const d=Math.round(ease(k)*26);
   if(!d)return;
   g.save();
   g.beginPath();g.rect(26,209,50,27);g.clip();
   const y=209+d-26;
   rect(g,29,y,44,26,'#09081299');
   for(let x=31;x<=71;x+=5){
     rect(g,x-1,y,3,24,'#110e18');rect(g,x,y,1,22,'#776565');
     rect(g,x-1,y,1,18,'#443544')
   }
   for(let h of [0,18,24]){
     rect(g,28,y+h,46,4,'#130e1a');
     rect(g,29,y+h,44,1,'#917566');
     rect(g,29,y+h+1,44,1,'#56444b');
     for(let x=31;x<=71;x+=10)rect(g,x,y+h+1,1,1,'#b19274')
   }
   g.restore();
   g.save();
   g.beginPath();g.rect(295,214,60,24);g.clip();
   for(let r of [-1,1]){
      const x=r===-1?263+Math.round(31*k):356-Math.round(31*k);
      rect(g,x,214,31,25,'#21161f');rect(g,x+1,215,29,20,'#38212a');
      rect(g,x+1,216,29,1,'#7f5740');rect(g,x+2,218,28,2,'#4f3035');
      rect(g,x+4,221,23,15,'#1b1018');rect(g,x+6,223,19,12,'#432632');
      rect(g,x+6,223,19,1,'#6c4039');
      const h=x+(r===-1?27:2);
      rect(g,h-2,226,5,6,'#1c1117');rect(g,h-1,226,3,4,'#a87944');
      rect(g,h-1,226,2,1,'#d8a566')
   }
   g.restore()
 }
 function shade(g,t,k){
   const mask=g.createRadialGradient(189,137,49,189,137,228);
   mask.addColorStop(0,'#0a041300');mask.addColorStop(.76,'#09031352');mask.addColorStop(1,'#08040ccc');
   g.save();g.globalAlpha=k*(.91+.08*Math.sin(t*6.4));
   rect(g,0,0,382,242,mask);g.restore()
 }
 function floor(g,img,s,t){
   const f=s.fx,p=s.kids[0],upper=s.room==='upper';
   if(f?.kind!=='follow')door(g,img,s,t);
   if(s.room==='vest')return;
   if(upper){
     let k=0;
     if(s.searching)k=ease(s.searching.time,0,.38);
     else if(f?.kind==='search')k=1-ease(f.u,.95,1);
     else if(f?.kind==='hide'&&f.entering)k=1;
     else if(f?.kind==='caught')k=1;
     gates(g,k);
     if(s.searching){
       const r=s.searching.time/s.searching.limit;
       // 足音が近づくほど、扉の下の一条の明かりが遮られていく。
       for(let j=0;j<23;j++){
          const px=312-Math.round(j*.39);
          const space=Math.round(j*.74);
          rect(g,px,97+j,32+space,1,'rgba(247,195,131,'+((1-j/23)*.24)+')');
          const footprint=ease(r,.38,.72);
          for(let a of [0,1]){
            const width=Math.round(footprint*(8+j*.43));
            rect(g,px+4+a*16,97+j,width,1,'rgba(6,5,15,'+((1-j/23)*.67)+')')
          }
       }
       shade(g,t,.24+.76*ease(r,.44,.995))
     }
   }
   if(f?.kind==='caught'){
      const dir=f.x>p.x?-1:1;
      const a=f.jump??ease(f.u,.015,.36);
      const x=f.x+(p.x+dir*9-f.x)*a,y=f.y+(p.y-f.y)*Math.min(1,a*2);
      Hunter.run(g,x,y,a*Math.hypot(p.x-f.x,p.y-f.y),t,dir);return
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
     drawVeil(g,img,s,t,{key:'mist',x:112,y:94},cover(s));
   }
   if(f?.kind==='search'&&f.u>=.096&&f.u<.924){
      const u=f.u,k=ease(u,.11,.382),v=ease(u,.715,.916);
      const yy=99+22*ease(u,.11,.189)-22*ease(u,.858,.92);
      const lean=ease(u,.419,.539)*(1-ease(u,.57,.636));
      const xx=130-18*lean;
      g.save();g.globalAlpha=ease(u,.096,.15)*(1-ease(u,.898,.92));
      if(u<.382)Hunter.run(g,303-173*k,yy,173*k,t,-1);
      else if(u<.653)Hunter.stand(g,xx,yy-6*lean,(u-.382)*7.85,-1,true);
      else if(u<.715)Hunter.turn(g,154,yy,(u-.653)/.062);
      else Hunter.run(g,178+172*v,yy,172*v,t,1);
      g.restore()
   }
   if(f?.kind==='search')shade(g,t,ease(f.u,0,.21)*(1-ease(f.u,.8,1)))
 }
 return {side,cover,floor,door}
})();
