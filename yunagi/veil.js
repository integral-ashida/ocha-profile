'use strict';
// 踊り場のクローゼット。客室に隠れていた紗名と同じ家具を使う。
// 壁際に固定し、物色中・隠れた時・留め金を外した時の見え方を分ける。
function drawCloset(g,img,s,t,o,front=false){
  const f=s.fx,x=o.x,y=o.y,r=Math.round;
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(r(x),r(y),w,h)};
  let open=0;
  if(['hide','closet','letIn'].includes(f?.kind))open=f.opening;
  g.save();
  const top=y-71;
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
  if(s.searching&&!front){
    const k=g.createRadialGradient(x,y-36,1,x,y-36,50);
    k.addColorStop(0,'#ffc6701c');k.addColorStop(1,'#ffc67000');box(x-51,y-79,102,97,k)
  }
  g.restore()
}
