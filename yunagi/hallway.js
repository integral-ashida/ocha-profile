'use strict';
// 紗名は姿のほかに声を借りる。踊り場の留め金は外から開けられない。
const Hallway=(()=>{
 const sat=x=>Math.min(1,Math.max(0,x)),ease=(u,a=0,b=1)=>{let k=sat((u-a)/(b-a));return k*k*(3-2*k)};
 const rect=(g,x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)};
 const closet={x:112,y:96};
 function side(g,img,s,t,o){drawCloset(g,img,s,t,o)}
 function door(g,img,s,t){
    // 寝室に入る人影は暗い敷居に一度重なって消える。他の扉を閉じ込め演出に使わない。
    if(s.room!=='east'||s.fx?.kind!=='follow')return;
    const k=s.fx.door;
    if(k<=0)return;
    g.save();g.globalAlpha=k;
    rect(g,772,29,36,68,'#060411');rect(g,771,29,1,68,'#3d2822');
    g.restore()
 }
 function shade(g,t,k,x=112){
    const mask=g.createRadialGradient(x,109,37,x,109,269);
    mask.addColorStop(0,'#0a041300');mask.addColorStop(.7,'#0b03175e');mask.addColorStop(1,'#08040cd9');
    g.save();g.globalAlpha=sat(k*(.94+.04*Math.sin(t*6.4)));rect(g,0,0,382,242,mask);g.restore()
 }
 function stairwell(g,img,s,t){
    const f=s.fx,p=s.kids[0];
    if(f?.kind!=='snare')return;
    const u=f.u,jump=ease(u,.22,.405),drag=ease(u,.546,.84);
    // 逃げ降りた明莉を背後から捉えて、段の上の暗がりへ引きずり戻す。
    if(u>.145){
       const x=51+4*jump,y=45+96*jump-94*drag;
       let feet=Math.max(0,y-50);
       if(feet>1){
          g.save();g.beginPath();g.rect(29,50,46,138);g.clip();
          if(u<.45)Hunter.girl(g,img,x,y,t,0,jump*96);
          else Hunter.girl(g,img,x,y,t,3,drag*94);
          g.restore()
       }
    }
    if(u>.4){
       Hunter.trail(g,51,147,ease(u,.4,.58));
       for(let i=0;i<10;i++){
          const q=sat(.6+drag*10-i);if(!q)continue;
          const x=50+2*Math.cos(i*3);
          rect(g,x-6,144-9*i,Math.floor((10+i%3)*q),i%2?2:3,'#670b20');
          rect(g,x+6,143-9*i,2,1,'#9f1731')
       }
    }
 }
 // 暗転から戻ったとき、明莉が前に出る。声の主は紗名の姿で待っている。
 function opened(g,img,s,t){
   const u=s.fx.u;
   drawCloset(g,img,s,t,closet,true);
   const jump=ease(u,.54,.614),fall=ease(u,.614,.701);
   if(u>=.614){
      // 追いつかれた位置を足元の支点にして、肩から左へ倒れる。
      const x=112-3*fall,y=130+3*fall;
      Hunter.trail(g,93,133,ease(u,.615,.765),-1);
      g.save();g.translate(Math.round(x),Math.round(y));g.rotate(-1.571*fall);
      g.drawImage(img.akari,32,64,32,32,-16,-31,32,32);g.restore();
      if(u>.70){
        const k=ease(u,.70,.79);
        rect(g,84-9*k,135+4*k,3,2,'#972e2e');
        rect(g,84-9*k,135+4*k,3,1,'#f88752')
      }
   }
   const x=151-36*jump,y=134-3*jump;
   if(u<.402)Hunter.girl(g,img,x,y,t,3);
   else if(u<.54)Hunter.girl(g,img,x,y,t);
   else if(u<.614)Hunter.run(g,img,x,y,36*jump,t);
   else Hunter.girl(g,img,x,y,t,0);
   shade(g,t,.79,128);
 }
 function depart(g,img,s,t){
   const u=s.fx.u;
   // こちらを振り返る。鍵はそのあと右手の出口で使う。
   const k=ease(u,.245,.711),q=ease(u,.698,.965);
   const x=112+213*k,y=110+31*ease(u,.18,.31)+88*q;
   g.save();g.globalAlpha=1-ease(u,.9,.974);
   if(u<.15)Hunter.girl(g,img,112,110,t,3);
   else if(u<.245)Hunter.girl(g,img,112,y,t,0);
   else if(k<1)Hunter.run(g,img,x,y,k*213,t,1);
   else Hunter.girl(g,img,325,y,t,0,q*88);
   g.restore();
   shade(g,t,(1-ease(u,.67,.98)),x)
 }
 function floor(g,img,s,t){
   const f=s.fx,p=s.kids[0],upper=s.room==='upper';
   if(s.room==='pantry')return stairwell(g,img,s,t);
   if(s.room==='vest')return;
   if(f?.kind==='seized'){
      const u=f.u,a=f.jump,dir=f.x>p.x?-1:1;
      const x=f.x+(p.x-dir*5-f.x)*a,y=f.y+(p.y-f.y)*a;
      if(u>.08){
        // 衝撃を受けた足元を軸にその場で倒れる。立ち姿はこの間だけ非表示。
        const side=p.x<40?1:p.x>340&&upper?-1:dir;
        const k=ease(u,.08,.34),dx=p.x+side*Math.round(k*8);
        const dy=p.y+Math.round(k*4);
        if(u>.24){
           const spread=ease(u,.24,.79);
           Hunter.trail(g,dx+side*20,dy-1,spread,side);
           for(let i=-7;i<=7;i++){
              const h=Math.max(0,Math.round(spread*(9-Math.abs(i)*.74+Math.cos(i+1))));
              rect(g,dx+side*(23+i),dy-4,1,h,'#640a1c')
           }
        }
        g.save();
        g.translate(Math.round(dx),Math.round(dy));
        g.rotate(k*side*1.5707963);
        g.drawImage(img.akari,32,side>0?32:64,32,32,-16,-31,32,32);
        g.restore();
        if(k>.77){
           const b=ease(u,.27,.48);
           rect(g,dx+side*(27+6*b),dy-6+Math.cos(b*3)*5,3,2,'#a82e25');
           rect(g,dx+side*(27+6*b),dy-6+Math.cos(b*3)*5,3,1,'#f97c55')
        }
        Hunter.girl(g,img,x,y,t)
      }else Hunter.run(g,img,x,y,Math.min(1,a)*Math.hypot(p.x-f.x,p.y-f.y),t,dir);
      return
   }
   if(s.room==='east'){
      if(['press','slam'].includes(f?.kind))Hunter.trace(g,img,s,t);
      if(s.chase){
         const h=s.chase;
         if(!h.stride)Hunter.girl(g,img,h.x,h.y,t);
         else Hunter.run(g,img,h.x,h.y,h.stride,t,-1)
      }
      return
   }
   if(!upper)return;
   if(f?.kind==='hide')drawCloset(g,img,s,t,closet,true);
   if(f?.kind==='gone')return depart(g,img,s,t);
   if(f?.kind==='letIn')return opened(g,img,s,t);
   if(s.searching){
      const q=sat(s.searching.time/s.searching.limit);
      if(q>.77){
         const k=ease(q,.77,1);g.save();g.globalAlpha=ease(k,0,.23);
         Hunter.girl(g,img,328,95+26*k,t,0,k*26);
         g.restore()
      }
      shade(g,t,.45+.45*q)
   }
 }
 return {side,floor,door,cover:()=>1}
})();
