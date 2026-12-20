'use strict';
// 踊り場のクローゼット。客室に隠れていた紗名と同じ家具を使う。
// 壁際に固定し、物色中・隠れた時・留め金を外した時の見え方を分ける。
function drawCloset(g,img,s,t,o,front=false){
  const f=s.fx,x=o.x,y=o.y,r=Math.round;
  const clamp=k=>Math.min(1,Math.max(0,k));
  const ease=(v,a,b)=>{let k=clamp((v-a)/(b-a));return k*k*(3-2*k)};
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(r(x),r(y),w,h)};
  let u=f?.u||0,open=0,shake=0;
  if(f?.kind==='hide')open=f.opening;
  if(f?.kind==='closet')open=f.opening;
  if(f?.kind==='search'&&u>.51&&u<.88)shake=Math.sin((u-.51)*139)*Math.sin((u-.51)*8.49);
  if(f?.kind==='letIn')open=ease(u,.02,.28)*(1-ease(u,.37,.47));
  g.save();
  const xx=x+r(shake),top=y-71;
  if(!front){
    box(x-22,y-3,45,5,'#120e1659');box(x-18,y-2,36,6,'#100c0e44');
    if(open>.015){
       // 片側の框を折り畳む。閉じかけの瞬間に全開の扉が左右へ飛ばないようにする。
       const side=r(10*open);
       g.drawImage(img.open,12,0,50,71,x-25,top,50,71);
       if(side>0){
         g.drawImage(img.open,0,0,12,71,x-24-side,top,side+2,71);
         g.drawImage(img.open,62,0,12,71,x+22,top,side+2,71);
       }
       if(f?.kind==='closet'&&open>.88){
         box(x+21,top+32,4,3,'#3d2719');box(x+21,top+33,5,1,'#e7b67e');
         box(x+23,top+32,1,1,'#fff2a2')
       }
    }
  }
  if(open<.015){
    if(!front||f?.kind==='hide'||f?.kind==='letIn'){
       if(!front)g.drawImage(img.wardrobe,x-26,top);
       else g.drawImage(img.wardrobe,0,4,52,67,x-26,top+4,52,67)
    }
  }else if(open<1){
    // 開扉状態の絵の外縁は、開いたときに左右へ向く扉の厚み。
    const w=r(20*(1-open));
    if(w>0){
       g.drawImage(img.wardrobe,6,7,20,54,x-20,top+7,w,54);
       g.drawImage(img.wardrobe,26,7,20,54,x+20-w,top+7,w,54)
    }
  }
  if(shake){
     box(xx-2,top+35,4,2,'#4d281e');box(xx-2,top+34,2,2,'#e5b263');
     box(xx+1,top+35,1,1,'#ffda84')
  }
  if(s.searching&&!front){
    const k=g.createRadialGradient(x,y-36,1,x,y-36,50);
    k.addColorStop(0,'#ffc6701c');k.addColorStop(1,'#ffc67000');box(x-51,y-79,102,97,k)
  }
  if(f?.kind==='letIn'&&u>=.46){
     const q=ease(u,.46,.91);
     const tint=['#4f091e','#6a0d23','#781129','#540d22','#430a1d'];
     for(let j=0;j<27;j++) {
       const i=j-13;
       const drop=Math.sqrt(1-i*i/196)*(10+Math.cos(i*.44)*2+1.5*Math.sin(i*.86+2));
       const q1=clamp(1.88*q-Math.abs(i+3)*.057);
       const h=r(drop*q1);
       if(h>0){
         box(x+i,y-2,1,h+1,tint[(j+2)%5]);
         box(x+i,y+1,1,Math.max(0,h-3),'#540922');
         if(h>3)box(x+i,y+h,1,1,'#3c091c');
       }
     }
     if(q>.63){
        box(x-4,y+7,3,1,'#aa3343');box(x-11,y+9,2,1,'#570d1f');
        box(x+1,y+12,1,1,'#831129');box(x+12,y+7,1,1,'#800d22')
     }
  }
  g.restore()
}
