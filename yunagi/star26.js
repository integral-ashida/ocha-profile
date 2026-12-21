'use strict';
// 二本の糸。織機は一本の道として辿り、刺繍はどの縫い順も受理する。
const Star26=(()=>{
 const {round:R,abs,sin,cos,PI}=Math,pen=WindowArt.pen,boardTile=WindowArt.tile;
 const gold='#ffce6e',ice='#bfeeff',dark='#120f21',silk='#fee6b4';
 const clamp=n=>Math.max(0,Math.min(1,n));
 const pts=[[0,3],[2,3],[4,3],[6,3],[8,3],[10,3],[2,1],[4,1],[6,1],[8,1],[2,6],[4,5],[6,5],[8,6]];
 const edges=[[0,1],[1,2],[2,3],[3,4],[4,5],[1,6],[6,7],[7,2],[3,8],[8,9],[9,4],[1,10],[10,13],[13,4],[2,11],[11,12],[12,3]];
 function used(path,a,b){
   for(let i=1;i<path.length;i++){
     const x=path[i-1],y=path[i];
     if((x===a&&y===b)||(x===b&&y===a))return true
   }
   return false
 }
 function next(path,dir){
   const k=path[path.length-1],[x,y]=pts[k];
   for(const pair of edges){
      if(!pair.includes(k))continue;
      const j=pair[0]===k?pair[1]:pair[0],[a,b]=pts[j];
      if(dir===(x===a?b<y?0:2:a<x?3:1)&&!used(path,k,j))return j
   }
   return -1
 }
 const place=i=>[63+29*pts[i][0],53+28*pts[i][1]];
 function hit(s,x,y){
   const b=s.board;x/=3;y/=3;
   {
     const [a,c]=place(b.path[b.path.length-1]),dx=x-a,dy=y-c;
     return Math.hypot(dx,dy)<14||y>=249?'ok':abs(dx)>abs(dy)?dx<0?'left':'right':dy<0?'up':'down'
   }
 }
 function frame(g,x,y,w,h,i){
   const {box,gradient,fill,rand}=pen(g);
   const c=i?'#9e9eb3':'#c8864f';
   for(const [z,f] of [[6,'#0c080f'],[5,'#815334'],[4,'#341726'],[3,'#623632'],[2,c],[1,'#271323'],[0,gradient(x,y,x,y+h,['#141122','#291f37','#131326'])]])
      box(x-z,y-z,w+2*z,h+2*z,f);
   for(const a of [x-3,x+w+2])for(const b of [y-3,y+h+2]){
     fill([a,b-4,a+4,b,a,b+4,a-4,b],c,'#291525');box(a-1,b-1,3,3,'#6e3e34');box(a-1,b-1,1,1,silk)
   }
   for(let i=0;i<w*h*.025;i++)box(x+rand()*(w-2),y+rand()*(h-2),2,1,rand()<.5?'#0000003b':'#efd8b10d')
 }
 function thread(g,x,y,a,b,c,w=1){
    const {line}=pen(g);
    line(x,y+1,a,b+1,'#120c17');
    line(x,y,a,b,c);
    if(w>1)line(x+1,y+1,a+1,b+1,c+'73')
 }
 function star(g,x,y,r,c,lit){
    const {fill,halo,line,dot}=pen(g);
    if(lit)halo(x,y,r*2.7,c+'68');
    fill(WindowArt.starPoints(x,y,r,.5),lit?c:'#413248',lit?'#ffe4ae':'#bc8a58');
    dot(x,y,lit?'#ffffea':'#c89662')
 }
 function spool(g,x,y,c,k=1){
    const {box,line}=pen(g);g.save();g.translate(x,y);g.scale(k,k);
    box(-6,-12,13,25,'#291f23');
    box(-5,-10,11,21,c);
    for(let i=0;i<8;i++)line(-5,-9+i*2,5,-6+i*2,'#36254060');
    box(0,-10,2,21,'#fff7dc54');box(-5,-10,2,21,'#3a142663');
    for(const z of [-12,10]){box(-8,z,17,4,'#170d17');box(-7,z,15,3,'#855035');box(-6,z,13,1,'#ebad63')}
    g.restore()
 }
 function weaveBoard(g,s,t,b){
    const {box,line,edge,fill,disc,halo}=pen(g);
    frame(g,37,44,342,214,0);
    August28.cloth(g,b,t);
    spool(g,39,137,gold);spool(g,377,137,ice);
    thread(g,44,137,63,137,gold,2);thread(g,353,137,371,137,ice,2);
    for(const [a,c] of edges){
       const [x,y]=place(a),[u,v]=place(c),on=used(b.path,a,c);
       if(on){
          for(let i=-2;i<=2;i++)line(x+(x===u?i:0),y+(y===v?i:0),u+(x===u?i:0),v+(y===v?i:0),abs(i)<1?'#fff0bb':abs(i)===1?gold:'#97553c')
       }else{
          for(let j=0;j<1;j+=6/(abs(x-u)+abs(y-v)))box(x+(u-x)*j-1,y+(v-y)*j-1,3,3,'#a69bb5')
       }
    }
    for(let i=0;i<pts.length;i++){
       const [x,y]=place(i);star(g,x,y,i===5?12:8,i===5?ice:gold,b.path.includes(i))
    }
    const last=b.path[b.path.length-1],[x,y]=place(last);
    if(!b.ended){
       for(let a=0;a<4;a++){
          if(next(b.path,a)<0)continue;
          g.save();g.translate(x,y);g.rotate(a*PI/2);let k=15+R(1.1*sin(t*5));
          fill([-4,-k,0,-k-4,4,-k],silk);g.restore()
       }
       const col=t-b.miss<.22?'#ff674e':silk;halo(x,y,34,col+'66');
       fill([x+2,y-3,x+20,y-27,x+24,y-23],col);
       edge([x+19,y-23,x+20,y-25,x+22,y-23,x+20,y-21,x+18,y-19],'#604434');
       edge([x+20,y-23,x+25,y-24,x+32,y-29,x+33,y-38],gold);
    }
    for(let i=0;i<edges.length;i++)box(108+i*12,277,8,2,b.path.length>i+1?silk:'#54404a')
 }
 function board(ctx,img,s,t){
    const b=s.board;if(b?.type!=='starStitch')return;
    ctx.save();ctx.scale(ctx.canvas.width/416,ctx.canvas.height/312);ctx.imageSmoothingEnabled=false;
    const {box,halo}=pen(ctx);box(0,0,416,312,'#0b0813f9');halo(208,151,215,'#512a3778');
    weaveBoard(ctx,s,t,b);
    if(b.ended){const v=clamp((t-b.finish)*1.4);halo(208,154,136+v*110,'#fcd47b'+R(sin(v*PI)*98).toString(16).padStart(2,'0'))}
    ctx.restore()
 }
 function hoop(g,d,t,u){
   const {halo,disc,box,line,fill,oval,edge}=pen(g);
   frame(g,-41,-80,82,73,0);
   disc(0,-43,35,'#060613');disc(0,-43,34,'#ad6940');disc(0,-43,33,'#3f2326');disc(0,-43,32,'#db9b53');disc(0,-43,31,'#17132c');
   for(let j=0;j<36;j++)line(R(cos(j*.17453)*29),-43+R(sin(j*.17453)*29),R(cos(j*.17453+.06)*29),-43+R(sin(j*.17453+.06)*29),'#715061');
   for(let j=0;j<2;j++){
     const x=j?37:-37,on=j?d.starSilver:d.starGold,c=j?ice:gold;
     spool(g,x,-43,on?c:'#725465',.78);
     thread(g,x,-43,x*.68,-43,on?c:'#721c2b');
     if(on)halo(x,-43,18,c+'87')
   }
   for(let j=0;j<10;j++)box(-23+j*5,-72+((j*31)%46)+11,1,1,'#beb2e5');
   const on=d.starSilver&&d.starGold;
   if(d.starWoven)star(g,0,-43,18,gold,true);
   else{
     for(const [a,b] of edges){
       let [x,y]=pts[a],[X,Y]=pts[b];
       if((x+X<=10?d.starGold:d.starSilver))line(x*5-25,y*5-58,X*5-25,Y*5-58,on?'#d8d4dd':'#b89c84')
     }
     for(const [x,y] of pts)if(x<5?d.starGold:d.starSilver)box(x*5-26,y*5-59,3,3,on?silk:'#d4ae89')
   }
   if(on)halo(0,-43,59+6*sin(t*3),u?'#ffe49c85':'#ebb76d2c')
 }
 function dress(g,i,empty){
   const {box,line,edge,fill,oval}=pen(g);const c=i?'#a9c2d9':'#a3464f';
   box(-13,-4,27,4,dark);box(-12,-4,25,1,'#a98769');box(-2,-57,5,56,'#442736');box(0,-60,1,57,'#dbac81');
   oval(0,-59,2,2,'#bd8052');
   edge([-15,-48,0,-55,15,-48,-15,-48],'#81503a');
   if(empty)return;
   fill([-4,-54,-14,-50,-18,-40,-13,-37,-9,-43,-7,-32,-18,-12,0,-10,18,-12,7,-32,9,-43,13,-37,18,-40,14,-50,5,-54],c,'#1b1422');
   if(!i)fill([-4,-54,-14,-50,-18,-40,-13,-37,-9,-43,-7,-32,7,-32,9,-43,13,-37,18,-40,14,-50,5,-54],'#dfc4a5');
   for(let k=-2;k<=2;k++)line(k*3,-32,k*6,-12,'#28072645');
   fill([-5,-54,0,-48,5,-54],'#361729');edge([-6,-54,0,-47,6,-54],'#ffe4c7');
   box(-9,-34,19,3,'#351633a0');box(-14,-13,26,1,'#efdbb26a');
 }
 function doll(g,loose,gape){
    const {box,line,edge,fill,oval,disc,gradient}=pen(g);
    for(let d of [-1,1]){
      box(d*7-3,-18,6,16,'#c09b82');box(d*7-4,-6,8,6,'#190e18');box(d*7-3,-5,6,2,'#63202b')
    }
    fill([-9,-36,-16,-29,-14,-23,-11,-26,-16,-12,0,-9,16,-12,11,-26,14,-23,16,-29,9,-36],'#6a1d32',dark);
    for(let j=-2;j<=2;j++)line(j*4,-25,j*6,-12,'#380e24');
    box(-12,-14,25,2,'#d6ac8c');
    oval(0,-45,18,18,dark);box(-18,-48,37,19,dark);
    oval(0,-44,14,14,'#a78373');oval(0,-45,13,14,'#e3be9d');
    for(let j=-3;j<=3;j++)fill([j*4-4,-55,j*4,-48+(j*j%4),j*4+5,-55],dark);
    for(let i of [-1,1]){
       box(i*17-2,-53,4,22,'#35152a');
       disc(7*i,-44,3,'#3f1922');disc(7*i,-44,2,'#110a12');box(7*i-1,-45,1,1,loose?'#ee3c22':silk)
    }
    edge([-7,-38,-3,-37,3,-37,7,-38],'#4d1120');
    if(gape>0){
      const h=R(gape*19);oval(0,-38+h*.65,9,h,'#671223');oval(0,-37+h*.65,8,h*.9,'#120612');
      for(let i=-6;i<8;i+=3)for(const d of [-1,1]){
         const j=-37+R(h*.65+d*h*(.78-i*i/107));
         fill([i-1,j,i+1,j,i,j-4*d],'#fff3d4')
      }
    }else{
      for(let i=-6;i<=(loose?-1:6);i+=3)line(i-1,-39,i+1,-35,'#ac1024');
      edge([loose?0:6,-37,9,-33,11,-29,8,-19,16,-12,15,-5,22,-1,26,-2,31,0],'#b92530')
    }
 }
 function prop(g,img,s,t,o){
    if(!['starHoop','starBridal','starDress1','starDress2','starBrooch'].includes(o.id))return false;
    const d=s.dusk,k=s.fx?.kind,u=s.fx?.u||0;
    g.save();g.translate(o.x,o.y);
    if(o.id==='starHoop')hoop(g,d,t,k==='starGlow');
    else if(o.id==='starBridal'){
       if(k==='starBite'&&u>.44){g.restore();return true}
       if(k==='starStir')g.rotate(.13*sin(u*PI*4)*(1-u));
       doll(g,d.starLoose,k==='starBite'?clamp((u-.16)*5):0)
    }else if(o.id.startsWith('starDress')){
       const i=+(o.id==='starDress2');
       dress(g,i,d.star&&(k!=='starDress'||u>(i?.58:.27)))
    }else{
       const {box,halo}=pen(g);
       frame(g,-14,-31,29,24,0);star(g,0,-19,10,gold,!d.star);
       if(!d.star)halo(0,-19,19+6*sin(t*4),'#ffdb9255')
    }
    g.restore();return true
 }
 function over(g,img,s,t,m,x,y){
    if(m.key!=='toys25'&&!m.key.startsWith('star'))return;
    const {box,halo,fill,line,edge,rand}=pen(g);
    const k=s.fx?.kind,u=s.fx?.u||0,d=s.dusk;
    if(m.key==='toys25'){
       for(const [i,on] of [d.starGold,d.starSilver].entries()){
          const c=i?ice:gold;
          if(on){
             edge(i?[222,56,230,61,243,61,252,55]:[148,56,140,61,127,61,118,55],c);
             halo(i?226:90,63,31,c+'43')
          }
       }
       if(!d.starWoven||k==='starCut'){
          const q=k==='starCut'?clamp((u-.28)*2.4):0;
          for(let j=0;j<10;j++)for(let l of [-1,1]){
             const start=237+35*l,end=237+35*l*q;
             line(start,247+2*j,end,250+2*((j*3)%10)+q*7,j%2?gold:'#8d4b2f')
          }
       }
       if(k==='starBite'&&u>.44){
          let p=s.kids[0],q=clamp((u-.44)*4.6),z=clamp((u-.63)*5);
          g.save();g.translate(R(79+(p.x-79)*q),R(238+(p.y-238+20)*q));
          g.scale(1+q*.33,1+q*.33);doll(g,true,1-z);g.restore();
          box(x,y,416,312,'rgba(18,2,9,'+z+')');
       }
    }
    
    if(k==='starDress'){
       for(let i=0;i<2;i++){
         const X=i?196:52,q=clamp((u-(i?.58:.27))/.42);
         if(q>0&&q<1)for(let j=0;j<84;j++)box(X+rand()*31-16,69+rand()*30+q*33,1,1+rand()*3,i?'#b7c7e8ad':'#bd565eac')
       }
    }
 }
 return {edges,next,prop,board,over,hit}
})();

