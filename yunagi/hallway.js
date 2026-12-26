'use strict';
// 紗名は姿のほかに声を借りる。踊り場の留め金は外から開けられない。
const Hallway=(()=>{
 const sat=x=>Math.min(1,Math.max(0,x)),ease=(u,a=0,b=1)=>{let k=sat((u-a)/(b-a));return k*k*(3-2*k)};
 const rect=(g,x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)};
 const closet={x:112,y:96};
 function side(g,img,s,t,o){drawCloset(g,img,s,t,o)}
 function door(g,img,s,t){
    // 寝室に入る人影は暗い敷居に一度重なって消える。他の扉を閉じ込め演出に使わない。
    if(s.room==='upper'){
      // カーテンに身を隠したあとで初めて向こうから戸が開く。
      if(s.fx?.kind!=='curtainFall')return;
      const k=ease(s.fx.u,.02,.055)*(1-ease(s.fx.u,.111,.169));
      if(k>0){
         // 戸の框は残し、戸板だけを奥へ開く。
         const w=Math.round(34-27*k);
         rect(g,311,28,34,67,'#070512');
         g.drawImage(img.oakDoor,6,12,34,67,345-w,28,w,67);
         rect(g,345-w,28,1,67,'#51343b');
         rect(g,311,93,34-w,2,'#2a1e27')
      }
      return
    }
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
       const x=51,y=45+96*jump-94*drag;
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
   const x=151-36*jump,y=132;
   if(u<.402)Hunter.girl(g,img,x,y,t,3);
   else if(u<.54)Hunter.girl(g,img,x,y,t);
   else if(u<.614)Hunter.run(g,img,x,y,36*jump,t);
   else Hunter.girl(g,img,x,y,t,0);
   shade(g,t,.79,128);
 }
 function depart(g,img,s,t){
   const u=s.fx.u;
   // こちらを振り返る。鍵はそのあと右手の出口で使う。
   const k=ease(u,.266,.702),q=ease(u,.72,.965);
   const x=112+213*k,y=110+31*ease(u,.162,.254)+88*q;
   g.save();g.globalAlpha=1-ease(u,.9,.974);
   if(u<.15)Hunter.girl(g,img,112,110,t,3);
   else if(u<.266)Hunter.girl(g,img,112,y,t,0,y-110);
   else if(k<1)Hunter.run(g,img,x,y,k*213,t,1);
   else Hunter.girl(g,img,325,y,t,0,q*88);
   g.restore();
   shade(g,t,(1-ease(u,.67,.98)),x)
 }
 // 房飾りとひだを一列ずつ描く。開いたときはひだが両側に寄り、裾だけが遅れて戻る。
 function curtain(g,img,s,t,o){
   const fx=s.fx,enter=fx?.kind==='curtainIn',caught=fx?.kind==='curtainFall';
   const u=enter||caught?fx.u:0,x=o.x;
   const box=(dx,y,w,h,c)=>rect(g,x+dx,y,w,h,c);
   box(-34,89,68,11,'#0a08155e');box(-29,96,58,4,'#0a0614b0');
   g.drawImage(img.mist,x-27,14);
   if((enter&&u>=.47)||(caught&&u<.783)){
     const y=enter?s.kids[0].y:101;
     const pull=caught?ease(u,.691,.777):0;
     g.save();g.translate(x+Math.round(2*pull),Math.round(y-8*pull));
     g.drawImage(img.akari,32,0,32,32,-16,-31,32,32);
     g.restore()
   }
   const wool=['#130f20','#23172a','#382033','#512839','#6c3645','#824653','#56293c','#301a31'];
   const border=['#281525','#462336','#754037','#925a44','#bd8454','#dfa86b','#905744','#42222f'];
   for(const side of [-1,1]){
      const lift=caught?ease(u,.641,.683)*(1-ease(u,.716,.785)):0;
      const shut=caught||enter&&u>.45;
      const folds=[0,2,3,5,4,3,1,0,1,3,4,6,2,1,2,4,5,4,6,7,0,1,3,4,4,6,3,2,0,1,5,4,3,1,0];
      for(let j=0;j<34;j++){
         const end=95+[0,0,1,1,0,-1,-1][j%7]+(j>25?1:0);
         const base=folds[(j+(side>0?0:2))%folds.length];
         const shift=(h)=>{
           const q=h/81,lag=.052*q,draw=enter?ease(u,.02+lag,.29+lag)*(1-ease(u,.61+lag,.95+lag)):lift;
           return Math.round((1-j/34)*((shut?0:1+q)+(shut?8+12*q:6+11*q)*draw)+(q-.5)*(j/13))
         };
         const dx=(h)=>side*(j+shift(h))-Number(side<0);
         for(let a=17;a<=end;){
            const left=dx(a-16);
            let b=a+1;while(b<=end&&dx(b-16)===left)b++;
            box(left-(side<0?1:0),a,2,b-a,wool[base]);a=b
         }
         const h=dx(end-16);
         box(h,end-4,1,1,border[base]);box(h,end-2,1,1,border[base]);box(h,end,1,1,'#150e1b');
         if(j%4===0)box(h,end+1,1,1,border[base])
      }
      for(let j=0;j<5;j++){
         const a=side*(4+j*6);box(a-1,13,3,5,'#220f1b');box(a,13,1,4,'#bd8454')
      }
      const tip=side*37;box(tip-2,12,5,5,'#2c1820');box(tip-1,12,3,4,'#9a6245');box(tip-1,13,2,1,'#f3c27f')
   }
   box(-35,13,71,3,'#261520');box(-35,13,71,1,'#875738');
   box(-33,17,66,2,'#29141c');
   for(let i=-30;i<31;i+=4){
      const k=Math.round((1-Math.cos(i*.29)) * 2);
      box(i-2,19,4,5+k,'#3f2033');box(i-2,19,2,4+k,'#713449');
      box(i-2,23+k,4,1,'#b4764c');box(i-2,24+k,4,1,'#361628')
   }
   if(caught&&u>.728){
      // 布が止まってから染みが広がる。
      const spread=ease(u,.733,.921);
      for(let i=-10;i<=10;i++){
         const h=Math.floor((16-Math.abs(i)*2+Math.sin(4.9*i)*3)*spread);
         if(h<1)continue;
         const top=78-Math.floor(h*.39)+Math.round(Math.cos(i*4));
         const drip=i===-3?10:i===1?5:i===6?10:0;
         box(i+4,top,1,h+Math.floor(drip*spread),i%3?'#641027c7':'#8d1730c5');
         if(i%4===1)box(i+5,top-3,1,1,'#a62737');
         if(i%5===0)box(i-3,top-4,2,2,'#8e192e')
      }
   }
 }
 function atCurtain(g,img,f,t){
    const u=f.u,c=f.cx;
    if(u>.042&&u<.763){
       const step=sat((u-.12)/.232),reach=ease(u,.620,.66);
       const x=328-(328-c+39)*step+39*reach,y=87+46*ease(u,.044,.119)-25*ease(u,.673,.696);
       g.save();g.globalAlpha=ease(u,.042,.068)*(1-ease(u,.725,.763));
       if(u<.12)Hunter.girl(g,img,x,y,t,0,y-87);
       else if(u<.352)Hunter.run(g,img,x,y,46+step*(328-c+39),t,-1);
       else if(u<.504)Hunter.girl(g,img,x,y,t,0);
       else if(u<.663)Hunter.girl(g,img,x,y,t,2,reach*39);
       else Hunter.girl(g,img,x,y,t,3);
       g.restore()
    }
    if(u>.779){
       const k=ease(u,.779,.862);
       const x=c+3+Math.round(12*k),y=99+Math.round(16*k);
       rect(g,x-3,y,7,2,'#0b0814a8');rect(g,x-3,y-3,7,3,'#2b1521');
       rect(g,x-2,y-4,3,1,'#311629');rect(g,x-2,y-3,4,2,'#b04140');
       rect(g,x+1,y-2,2,1,'#efc797');rect(g,x-2,y-1,5,1,'#deb999')
    }
    shade(g,t,.74,c)
 }
 function floor(g,img,s,t){
   const f=s.fx,p=s.kids[0],upper=s.room==='upper';
   if(s.room==='pantry')return stairwell(g,img,s,t);
   if(s.room==='vest')return;
   if(f?.kind==='seized'){
      const u=f.u,a=f.jump,dir=f.x>p.x?-1:1;
      const X=p.x-dir*5,dx=Math.abs(X-f.x),dy=Math.abs(p.y-f.y),d=a*(dx+dy);
      const x=f.x+Math.sign(X-f.x)*Math.min(dx,d),y=f.y+Math.sign(p.y-f.y)*Math.max(0,d-dx);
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
      }else if(d>=dx&&d<dx+dy)Hunter.girl(g,img,x,y,t,f.y>p.y?3:0,d);
      else Hunter.run(g,img,x,y,d,t,dir);
      return
   }
   if(s.room==='east'){
      if(['press','slam'].includes(f?.kind))Hunter.trace(g,img,s,t);
      Afterlight.cross(g,img,s,t);
      if(s.chase||f?.kind==='turn46'){
         const h=s.chase||f.hunter;
         if(!h.stride)Hunter.girl(g,img,h.x,h.y,t);
         else Hunter.girl(g,img,h.x,h.y,t,h.facing??1,h.stride)
      }
      return
   }
   if(!upper)return;
   if(f?.kind==='curtainFall')return atCurtain(g,img,f,t);
   if(f?.kind==='hide')drawCloset(g,img,s,t,closet,true);
   if(f?.kind==='gone')return depart(g,img,s,t);
   if(f?.kind==='letIn')return opened(g,img,s,t);
   if(s.searching)shade(g,t,.45-.22*ease(s.searching.time,0,.5))
 }
 return {side,floor,door,curtain,cover:()=>1}
})();
