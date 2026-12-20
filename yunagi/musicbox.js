'use strict';
// 写真館の裏方。機械室・荷受け場の籠は１本の綱に繋がれ、互いに逆向きに移動する。
const Freight=(()=>{
 const r=Math.round,sin=Math.sin;
 const dark='#100e19',shade='#29191e',wood='#59352c',pine='#7e523b',sun='#c28850',brass='#e1b875',steel='#70646b';
 const b=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(r(x),r(y),r(w),r(h))};
 function line(g,x,y,u,v,c,w=1){
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
    for(let a=0;a<=n;a++)b(g,x+(u-x)*a/n,y+(v-y)*a/n,w,w,c)
 }
 function halo(g,x,y,radius,c){
    const gr=g.createRadialGradient(x,y,0,x,y,radius);
    gr.addColorStop(0,c);gr.addColorStop(1,c.slice(0,7)+'00');b(g,x-radius,y-radius,radius*2,radius*2,gr)
 }
 function smooth(v,a=0,z=1){const n=Math.max(0,Math.min(1,(v-a)/(z-a)));return n*n*(3-2*n)}
 function crop(g,x,y,w,h){g.beginPath();g.rect(x,y,w,h);g.clip()}
 function spark(g,x,y,t){
    const n=r(1+4*Math.max(0,sin(3.2*t))**6);halo(g,x,y,14,'#ffd67e6a');
    b(g,x-n,y,n*2+1,1,'#ffeb9d');b(g,x,y-n-1,1,n*2+3,'#ffefd4')
 }
 function rim(g,x,y,w,h){
    b(g,x-1,y,w+3,h+2,'#0d0912de');
    for(const [i,c]of [[0,shade],[1,sun],[2,wood],[4,pine],[5,dark]])b(g,x+i,y+i,w-2*i,h-2*i,c);
    b(g,x+1,y+h-2,w-2,1,'#432c2c');b(g,x+w-2,y+2,1,h-4,'#412a28');
    b(g,x+4,y+4,w-9,1,brass);
    for(let p of [x+1,x+w-4])for(let q of [y+1,y+h-4]){
       b(g,p,q,3,3,shade);b(g,p,q,2,2,sun);b(g,p,q,1,1,'#efdb9d')
    }
 }
 function lamp(g,x,y,shadow=false){
    const ink='#19121b';
    g.save();g.translate(r(x),r(y));
    const p=(x,y,w,h,c)=>b(g,x,y,w,h,shadow?'#241c29':c);
    p(-4,-26,8,1,brass);p(-3,-27,6,1,ink);
    for(let a of [-5,4])p(a,-25,1,6,sun);
    p(-3,-22,6,3,ink);p(-5,-20,10,2,wood);p(-7,-18,14,2,sun);p(-8,-17,16,2,ink);
    p(-8,-15,16,13,ink);p(-7,-15,14,11,'#9a101a');
    p(-5,-15,9,11,'#d62d26');p(-4,-14,6,9,'#ff5942');p(-3,-14,2,7,'#ffc56b');
    p(-7,-15,1,11,brass);p(5,-15,1,11,pine);p(-8,-4,16,3,pine);p(-7,-4,14,1,brass);
    p(-9,-2,18,2,ink);p(-7,-2,14,1,wood);g.restore()
 }
 function child(g,img,x,y,scale,pose=0,scare=0){
    g.save();g.translate(r(x),r(y));g.scale(scale,scale);
    g.drawImage(img.teru,32,pose*32,32,32,-16,-31,32,32);
    if(scare>0){
       b(g,-5,-20,10,5,'#1a0e1c');b(g,-6,-19,11,2,'#080911');
       b(g,-4,-19,1,1,'#e9d4ae');b(g,3,-19,1,1,'#e9d4ae');
       for(let [x,l]of [[-5,4],[-3,7],[2,3],[4,5]])b(g,x,-16,1,1+l*scare,'#770d21');
       b(g,-2,-14,4,3+2*scare,'#290918');b(g,-1,-14,2,1,'#b38464')
    }
    g.restore()
 }
 function cage(g,img,s,t,o){
    const top=o.id.endsWith('Upper'),left=o.id.startsWith('left'),f=s.fx,d=s.dusk;
    const moving=f?.kind==='liftTravel'||f?.kind==='liftBurn',burn=f?.kind==='liftBurn';
    let up=d.hoisted?1:0;
    if(moving)up+=(d.hoisted?-1:1)*smooth(f.u,.07,.92);
    const high=left?1-up:up;
    const slip=(top?1-high:-high),oy=r(90*slip);
    const shake=moving&&f.u>.85?r(2*sin(f.u*87)*(1-f.u)*7):0;
    const trap=f?.kind==='liftTrap',rise=f?.kind==='liftRise';
    g.save();g.translate(o.x+shake,o.y);
    rim(g,-30,-87,60,86);b(g,-24,-80,48,74,'#080811');
    for(let i of [-21,17]){
       b(g,i,-81,5,77,'#42333b');b(g,i+1,-81,1,77,'#807078');
       for(let j=0;j<7;j++)b(g,i+2,-77+j*11,2,1,'#1c1b25')
    }
    for(let i of [-12,11]){
       b(g,i,-80,2,75,'#554341');
       for(let a=0;a<15;a++)b(g,i,-80+5*a+((oy+90)%5),1,3,'#ab8361')
    }
    g.save();crop(g,-22,-81,44,77);g.translate(0,oy);
    b(g,-21,-70,42,64,'#17131d');b(g,-20,-68,40,58,'#362533');
    for(let k=-18;k<21;k+=5)b(g,k,-68,1,62,'#140f1b98');
    b(g,-21,-22,42,13,'#674133');b(g,-21,-20,42,1,pine);b(g,-21,-16,42,1,'#885637');
    b(g,-21,-68,42,3,wood);b(g,-21,-66,42,1,sun);b(g,-21,-9,42,4,wood);b(g,-21,-9,42,1,brass);
    for(let k of [-21,18]){b(g,k,-66,3,60,steel);b(g,k,-66,1,60,'#cc9862')}
    if(left){
       if(d.lampHook){
          g.save();g.translate(5,-53);g.rotate(.035*sin(t*3));halo(g,0,20,42,'#ff2704b9');lamp(g,0,27);g.restore()
       }
       b(g,4,-65,2,14,sun);b(g,5,-52,5,2,brass);b(g,9,-55,1,5,brass)
    }else{
       if(!d.handle){
          b(g,-14,-18,5,6,brass);b(g,-13,-17,3,3,shade);line(g,-11,-14,4,-20,brass,2);b(g,4,-21,11,4,wood);b(g,4,-21,11,1,sun);
          if(!d.hoisted||d.liftClean)spark(g,4,-19,t)
       }
       if(!d.liftClean&&(!burn||f.u<.54)){
         const visible=f?.kind==='liftTest'&&f.u<.54?0:rise?smooth(f.u,.19,.64):d.sawLift?1:0;
         if(visible>0&&(!trap||f.u<.42)){
            child(g,img,0,-22+(1-visible)*8,1,rise&&f.u<.65?3:0,trap?smooth(f.u,.19,.47):0)
         }else if(!trap&&visible===0){
            // 籠の中にある、額装した写真。姿を写したものが動き出す。
            if(f?.kind==='liftTest'){b(g,-21,-68,42,57,'#cebc92');halo(g,-3,-38,35,'#fff2cd82')}
            rim(g,-13,-58,26,35);b(g,-8,-53,16,25,'#544445');
            b(g,-4,-47,8,6,'#203f2e');b(g,-3,-41,6,4,'#845d41');b(g,-5,-37,10,9,'#7c563c')
         }
       }
    }
    g.restore();
    const gate=trap&&!left&&top?1-smooth(f.u,.09,.34):!top||!left&&(!d.liftClean||!d.handle)?1:0;
    if(gate){
       g.save();crop(g,-24,-79,48,75);g.translate(0,-r(72*(1-gate)));
       for(const i of [-21,-14,-8,6,13,20]){
          b(g,i,-76,3,70,'#191522');b(g,i,-76,1,70,'#958383a8')
       }
       for(let j of [-70,-28,-10]){b(g,-22,j,45,4,'#241d2b');b(g,-22,j,45,1,'#988486');b(g,-22,j+2,45,1,'#514858')}
       b(g,-4,-28,8,5,'#976846');b(g,-3,-27,5,2,brass);g.restore();
    }
    for(let j of [-26,22]){b(g,j,-81,4,79,'#533632');b(g,j+1,-81,1,79,'#a27350')}
    for(let j of [-17,13]){b(g,j,-82,6,7,dark);b(g,j,-81,5,4,'#9e704f');b(g,j+1,-80,2,3,shade)}
    b(g,-31,-5,61,5,shade);b(g,-30,-5,60,1,sun);
    if(d.lampHook&&left&&Math.abs(oy)<60)halo(g,6,oy-24,42,'#ff492340');
    if(top&&!left&&d.hoisted&&d.liftClean&&!d.handle&&!moving)spark(g,5,-17,t);
    g.restore()
 }
 function controls(g,o,s,t){
    const top=o.id==='hoist',d=s.dusk,f=s.fx;
    g.save();g.translate(o.x,o.y);
    rim(g,-16,-51,32,51);
    b(g,-10,-45,20,39,'#423338');
    if(top){
      b(g,-4,-42,8,32,'#150f1d');b(g,-7,-29,14,6,steel);b(g,-4,-27,8,3,dark);
      let p=+!!d.hoisted;
      if(f?.kind==='liftTravel'||f?.kind==='liftBurn')p+=(d.hoisted?-1:1)*smooth(f.u,0,.08);
      line(g,0,-25,0,-40+p*27,'#a99579',3);line(g,0,-25,0,-40+p*27,brass);
      const k=-40+p*27;
      b(g,-7,k-3,15,7,'#2e111d');b(g,-6,k-2,13,5,'#9f3421');b(g,-5,k-2,11,2,'#fe9861');
      if(d.brake&&!d.handle)spark(g,4,k-2,t)
    }else{
      const k=f?.kind==='liftBolt'?smooth(f.u,0,.33):+!!d.brake;
      b(g,-12,-27,24,7,shade);b(g,-12,-26,24,1,'#bf9477');
      for(let i of [-7,3]){b(g,i,-32,5,18,steel);b(g,i,-30,1,15,'#cbbea2')}
      b(g,-13-12*k,-25,24,4,'#a89d7f');b(g,-14-12*k,-25,26,1,'#fff0b0');
      b(g,-15-12*k,-28,4,10,wood);b(g,-15-12*k,-27,3,8,sun);
      if(!d.brake)spark(g,-12,-28,t)
    }
    g.restore()
 }
 function frame(g,img,s,t,o){
   const p=s.kids[0],i=+o.id.slice(-1),red=s.dusk.liftClean;
   g.save();g.translate(o.x,o.y);
   rim(g,-27,-64,54,64);
   g.save();crop(g,-21,-58,42,52);b(g,-21,-58,42,52,red?'#19121d':'#6e524b');
   if(!red){
      const turn=p.x>o.x+5?2:p.x<o.x-5?1:0;
      child(g,img,0,-10+i*2,1+i*.5,i===2&&p.x>o.x+10?0:s.dusk.sawLift?turn:i===0?1:i===1?0:2,i===2&&p.x>o.x+10?.87:0);
      b(g,-21,-58,42,52,'#301c2691');line(g,-20,-39,-1,-58,'#fcf4d132',3);
   }else{
      for(let k=0;k<8;k++){
         const n=5+sin(t*2+k)*4;
         b(g,-20, -55+k*7, n,2,'#ae352c');b(g,16-n,-54+k*7,n,2,'#732938')
      }
   }
   g.restore();g.restore()
 }
 function cabinet(g,img,s,t,o){
    const i=+o.id.slice(-1),d=s.dusk,f=s.fx,real=i===2;
    const cast=d.cast&&!(f?.kind==='liftFlash'&&f.u<.18);
    g.save();g.translate(o.x,o.y);rim(g,-31,-81,62,80);
    b(g,-25,-74,50,65,cast?'#c3a684':'#513643');b(g,-25,-74,50,5,cast?'#907469':'#392631');
    b(g,-25,-22,50,13,cast?'#977558':'#492a2b');
    if(real&&cast&&!d.lampRed){
       g.save();g.translate(9,-29);g.scale(1.17,1.44);lamp(g,0,0,true);g.restore()
    }
    if(!real&&f?.kind==='liftFlash'&&f.u>.55&&f.u<.87){
       g.save();crop(g,-24,-70,48,49);child(g,img,0,-16,1.58,0,.9);g.restore()
    }
    if(f?.kind==='liftPrint'+i){
       g.save();crop(g,-24,-70,48,49);child(g,img,0,12-23*f.u,2.3,0,1);g.restore()
    }
    if(!(real&&d.lampRed)){
       b(g,-12,-16,25,4,'#3317217d');
       if(!cast)halo(g,0,-32,24,'#f1331827');
       lamp(g,0,-16)
    }
    b(g,-25,-74,2,64,'#211b2794');b(g,21,-72,3,58,'#2513214f');b(g,-26,-10,52,2,sun);
    if(!(d.lampRed&&real)){
       line(g,-21,-57,-6,-72,'#ffebcb21',3);line(g,1,-12,23,-34,'#fff3dd21',2);
       b(g,-28,-78,55,1,'#efc586');b(g,24,-37,5,10,shade);b(g,24,-36,3,6,brass)
    }
    g.restore()
 }
 function prop(g,img,s,t,o){
   const id=o.id,x=o.x,y=o.y;
   const p=(dx,dy,w,h,c)=>b(g,x+dx,y+dy,w,h,c);
   if(/^(left|right)(Upper|Lower)$/.test(id))cage(g,img,s,t,o);
   else if(id==='brake'||id==='hoist')controls(g,o,s,t);
   else if(/^proof[012]$/.test(id))frame(g,img,s,t,o);
   else if(/^cabinet[0-3]$/.test(id))cabinet(g,img,s,t,o);
   else if(id==='liftSign'){
      rim(g,x-19,y-42,38,41);p(-14,-37,28,31,'#dbc59a');p(-9,-35,17,2,'#885441');
      for(let k=0;k<2;k++){
         const h=k===0?-28:-22;
         p(-10+k*12,h,8,9,wood);p(-9+k*12,h+1,6,7,'#e4b676');p(-7+k*12,-31,2,k?9:3,pine)
      }
      p(-6,-31,13,1,pine);p(-9,-11,18,1,pine)
   }
   else if(id==='docket'){
      p(-21,-20,42,17,shade);p(-18,-19,36,13,pine);p(-22,-27,44,12,wood);
      p(-21,-26,42,9,pine);p(-22,-18,44,2,sun);
      for(let i of [-20,16]){p(i,-16,4,16,shade);p(i,-16,1,16,pine)}
      p(-13,-28,26,10,dark);p(-12,-28,24,9,'#ceae7f');p(-11,-28,22,8,'#f3dfb0');p(-1,-28,2,8,sun);
      for(let i of [-9,2])for(let j of [-27,-25,-23])p(i,j,7,1,'#81644b');
      if(!s.dusk.readDocket)spark(g,x+6,y-26,t)
   }
   else if(id==='flashStand'){
      for(let i of [-14,-2,11]){line(g,x-1,y-35,x+i,y+(i===-2?-7:-1),dark,4);line(g,x,y-35,x+i+1,y+(i===-2?-7:-1),pine,2);line(g,x,y-35,x+i,y+(i===-2?-7:-1),sun)}
      p(-9,-41,19,7,dark);p(-8,-41,17,3,brass);p(-2,-49,5,9,shade);p(-8,-51,17,3,sun);
      p(2,-31,11,14,'#bba383');p(3,-30,9,11,'#f5d2a2');p(5,-28,4,1,wood);p(5,-26,5,1,wood);
      if(!s.dusk.cast)spark(g,x+7,y-31,t)
   }
   else if(id==='littleCart'){
      p(-16,-16,32,12,shade);p(-15,-15,30,7,pine);p(-16,-16,32,2,sun);p(-14,-10,28,1,brass);
      line(g,x+15,y-8,x+22,y-22,wood,2);p(19,-24,7,3,brass);rim(g,x-12,y-26,22,16);
      for(let i of [-10,5]){p(i,-7,7,7,dark);p(i+1,-6,5,4,sun);p(i+2,-5,3,2,wood)}
   }
   else return false;
   return true
 }
 function under(g,img,s,t,m){
   if(m.key==='printway'){
      g.save();crop(g,465,0,99,96);
      for(let a=465;a<564;a+=56)g.drawImage(img.nightWall,a,0);g.restore();
      b(g,465,90,99,6,'#261e28');b(g,465,91,99,1,pine);
      b(g,391,98,74,90,'#2e222c');g.save();crop(g,391,98,74,90);
      for(let a=391;a<466;a+=56)g.drawImage(img.nightWall,a,91);g.restore();
      b(g,391,178,74,10,'#261e28');b(g,391,179,74,1,pine);b(g,391,95,74,4,'#443337')
   }
   if(m.key==='nursery'){
      for(let i of [149,161])for(let j=0;j<58;j++)b(g,176+j*2,i+j*.53,1+Number(j%3===0),1,'#180e1475')
   }
 }
 function over(g,img,s,t,m){
   const d=s.dusk,p=s.kids[0],f=s.fx;
   if(m.key==='dispatch'||m.key==='sorting'){
      const above=m.key==='dispatch';
      halo(g,200,74,121,'#f0914420');
      if(d.hoisted&&!d.liftClean&&above)halo(g,235,75,85,'#c543391f');
      if(f?.kind==='liftTest'){
        const a=f.u;
        g.save();g.globalAlpha=.6*(1-smooth(a,0,.18));b(g,0,0,m.w,m.h,'#fff7e6');g.restore();
        if(a<.52)halo(g,235,63,56,'#faead244')
      }
      if(f?.kind==='liftBurn'){
         const n=Math.max(0,1-Math.abs(f.u-.51)*5);
         g.save();g.globalAlpha=n;halo(g,194,85,245,'#fe1613e1');
         halo(g,221,85,66,'#ff6232d8');
         for(let i=0;i<18;i++)b(g,186+(i*41)%66,140-f.u*83+(i*17)%52,1,2,'#ffd690');g.restore()
      }
      if(f?.kind==='liftTrap'&&f.u>.42){
         const move=smooth(f.u,.42,.6),x=235+(p.x-235)*move,y=77+(p.y-79)*move;
         child(g,img,x,y,1,0,1);
         if(move>.84){
            const k=smooth(f.u,.55,.78);
            for(let i=0;i<15;i++)b(g,p.x+((i*23)%17-8)*(1+2*k),p.y-19+k*((i*19)%27),2,2,'#940f24');
            halo(g,p.x,p.y-14,55,'#c2002044')
         }
      }

   }else if(m.key==='props'){
      if(f?.kind==='liftFlash'&&f.u<.23){
         g.save();g.globalAlpha=1-smooth(f.u,.02,.23);b(g,0,0,m.w,m.h,'#ffefd6bd');g.restore()
      }
      if(!d.cast){
         b(g,8,9,m.w-16,m.h-16,'#100d2478');
         halo(g,181,136,67,'#ffaf6d37')
      }
   }
 }
 return {under,prop,over}
})();
