'use strict';
// 遊び場の壁画と、回廊の内側で起こる缶けり。別画面に切り替えない。
const Star26=(()=>{
 const {pen,tile,starPoints}=WindowArt,{round:R,sin,cos}=Math;
 const ink='#110d1b',brass='#c48245',cream='#ffdda0',red='#c44c39';
 const q=(u,a,b)=>{let k=Math.max(0,Math.min(1,(u-a)/(b-a)));return k*k*(3-2*k)};
 function star(g,x,y,r,lit){
    const {fill,halo,line,dot}=pen(g);
    if(lit)halo(x,y,r*2.8,'#ffc43986');
    fill(starPoints(x,y,r,.50),lit?'#f0a737':'#91693e',lit?'#fff0ae':'#c69759');
    fill(starPoints(x,y,r*.66,.43),lit?'#fff2a8':'#d09851');
    line(x,y,x,y-r+2,lit?'#ffffe4':'#f1cb80');dot(x+1,y,'#fbe3a8');
 }
 function mural(g){
   // 貼り絵の丘。褪せた青い紙、錫を打った三日月、山の端、子供の切り絵。
   const {box,fill,edge,oval,disc,gradient,line,halo,dot,rand}=pen(g);
   box(0,0,195,83,ink);box(1,1,193,80,'#644133');box(2,2,191,78,'#aa6a3b');box(4,3,187,76,'#341d24');
   box(7,6,181,70,gradient(0,6,0,76,['#171333','#373055','#8d4651','#ce7047','#fac477']));
   for(let i=0;i<65;i++)dot(9+178*rand(),6+rand()*38,['#aab7d454','#f7cb7d87','#fff4d388'][i%3]);
   for(const [x,y] of [[24,19],[54,39],[82,13],[122,16],[162,29],[181,18]]){
     line(x-2,y,x+2,y,'#eab580');line(x,y-2,x,y+2,'#ffedc6')
   }
   for(let a of [-1,1]){
      const x=97+a*50;
      if(a===1){disc(x,28,12,'#d57b42');disc(x,28,10,'#e4954d');disc(x-2,26,7,'#edab5e')}
      else{disc(x,27,13,'#bcb4ae');disc(x+6,24,12,'#332b50')}
   }
   for(let i=0;i<3;i++)for(let x=7;x<188;x++){
      let y=R(49+i*9+4*sin(x*.075-i)+2*sin(x*.16+i)+rand()*2);
      box(x,y,1,76-y,['#56293e','#311c34','#1c1327'][i]);
   }
   for(const [x,y,l] of [[18,60,24],[26,61,12],[67,55,16],[159,64,20],[170,65,28],[181,63,16]]){
      box(x-1,y-l,2,l+4,'#171324');
      for(let j=0;j<3;j++)fill([x,y-l-6+j*5,x-l*.24-1,y-l+6+j*5,x+l*.24+1,y-l+6+j*5],'#20142a')
   }
   for(let i of [-1,1]){
      let x=98+22*i,y=66;
      disc(x,y-16,4,'#130f1c');fill([x-2,y-11,x+2,y-11,x+5,y-3,x-5,y-3],'#161121');
      for(let d of [-1,1]){line(x+d,y-3,x+3*d,y+3,ink);line(x,y-11,x+d*7,y-8,ink)}
   }
   for(let i=0;i<1044;i++)box(7+rand()*180,6+rand()*69,1,1,i%2?'#fee7ba16':'#190e213d');
   for(let x of [3,191])for(let y of [3,78]){disc(x,y,2,ink);disc(x,y,1,'#cb904a');dot(x,y-1,cream)}
   for(let x=6;x<=187;x+=6){box(x,4,2,1,brass);box(x,77,2,1,brass)}
   line(7,76,188,76,'#a16e48')
 }
 function chalk(g){
   const {box,line,edge,oval,disc,dot,rand}=pen(g);
   box(0,0,69,47,ink);box(1,1,67,45,'#905837');box(2,2,65,42,'#412530');box(4,4,61,38,'#17272e');
   for(let j=0;j<150;j++)box(4+rand()*58,4+rand()*36,2,1,'#8296911d');
   const k='#bfbcac',c='#eca35c';
   disc(18,16,5,k);disc(18,16,4,'#1a252c');disc(16,16,1,k);disc(20,16,1,k);
   edge([18,22,13,30,23,30,18,22],k);edge([16,30,16,36,19,36],k);edge([21,30,30,27],k);
   edge([11,26,18,23,24,27],k);line(12,14,23,12,'#d76e52');
   edge([37,23,42,20,45,25,40,28,37,23],c);line(39,25,43,23,'#d95843');
   for(let i=0;i<3;i++)line(30+i*2,23-i*2,34+i,25-i*2,c);
   for(let x of [50,55,59])line(x,9,x-1,15,k);
   for(let x of [9,11,14])dot(x,10,'#c2603d');
   box(4,43,61,1,'#b77a45');box(50,41,7,2,k);box(56,41,4,2,'#a54b43')
 }
 function prop(g,img,s,t,o){
    const {box,edge,line,disc,dot,oval,halo,fill,gradient}=pen(g),x=o.x,y=o.y,f=s.fx,d=s.dusk;
    if(o.id==='stars31'){
       g.drawImage(tile(g,'tin_mural31',195,83,mural),x-97,y-83);
       const fall=f?.kind==='tinFall31',low=fall?q(f.u,.43,.55):0;
       if(!d.sunSet||!d.lunaSet||fall&&f.u<.55)
         star(g,x,37+low*low*99,11-low*5,d.sunSet||d.lunaSet);
       else fill(starPoints(x,37,11,.5),'#120e24','#896349');
       for(const [i,k] of [[1,'sun'],[-1,'luna']]){
          const cx=x+50*i;
          if(!d[k+'Set'])continue;
          halo(cx,38,40,i>0?'#ffa33e85':'#75acff8f');
          if(i===1)disc(cx,38,9,'#ffd680');
          else {disc(cx,37,11,'#f4f7e4');disc(cx+5,34,10,'#433955')}
       }
    }else if(o.id==='height31'){
       box(x-8,5,16,94,ink);box(x-6,6,12,89,'#513329');line(x-5,7,x-5,92,'#916141');
       for(let y of [19,78,87]){box(x-8,y,16,4,'#231723');line(x-7,y,x+6,y,'#8e694a')}
       for(let i=0;i<7;i++)line(x-4,74-i*3,x+2+i%3,74-i*3,'#ba9065');
       if(d.star)box(x-4,58,9,1,'#d14b42')
    }else if(o.id==='score31'){
       g.drawImage(tile(g,'tin_score31',69,47,chalk),x-34,y-47)
    }else if(o.id==='can31'||o.side31){
       // 缶と落ちる星をプレイヤーより手前に描く。
    }else return false;
    return true
 }
 function can(g,x,y,tilt,glow){
    const {box,line,oval,dot,halo,fill}=pen(g);
    oval(x,y,9,3,'#0e0713a1');
    g.save();g.translate(x,y-7);g.rotate(Math.round(tilt*4)*Math.PI/2);
    box(-6,-7,13,15,ink);box(-5,-6,11,13,'#88302b');box(-4,-5,7,11,'#cb4634');
    box(-4,-4,2,9,'#e47848');box(4,-5,1,11,'#511e22');
    for(let j of [-6,5]){box(-5,j,11,2,'#857680');line(-3,j,3,j,'#ecd6a3')}
    oval(0,-6,5,2,'#cdad87');oval(0,-6,4,1,'#291627');
    fill(starPoints(0,0,3,.53),'#ffdc89');dot(-3,-4,'#ffe29b');
    if(glow){halo(0,-6,19,'#ffab4672');line(-2,-6,2,-6,'#fffca2')}
    g.restore()
 }
 function shade(g,img,a,t,fade,lit){
    const {box,line,oval,dot,edge,halo}=pen(g);
    g.save();g.translate(R(a.x),R(a.y));g.globalAlpha*=fade;
    const row={up:3,left:1,right:2,down:0}[a.dir]||0;
    const col=a.step?[0,1,2,1][Math.floor(a.step/7)%4]:1;
    oval(0,-1,11,3,'#080518ba');
    const tex=tile(g,'tin_double'+col+row,32,32,b=>{
       b.drawImage(img.akari,32*col,32*row,32,32,0,0,32,32);
       b.globalCompositeOperation='source-atop';
       b.fillStyle='#10081bb8';b.fillRect(0,0,32,32);
       b.fillStyle='#10091a91';b.fillRect(0,2,32,14);
       b.globalCompositeOperation='source-over'
    });
    g.drawImage(tex,-16,-31);
    if(!row||row===2){line(-6,-25,-3,-23,'#ec6543');dot(-5,-25,'#ffba6c')}
    if(lit){
       halo(0,-16,22,'#7b20242c');
       if(row!==3)for(const j of row?[row===1?-5:5]:[-3,3]){dot(j,-19,'#c4887f');dot(j,-18,'#ffefe2')}
    }
    g.restore()
 }
 function over(g,img,s,t,m,X,Y){
    if(m.key!=='rose')return;
    const d=s.dusk,f=s.fx||{},a=s.tag31,p=s.kids[0];
    const {box,fill,line,dot,halo,disc,oval,edge,gradient}=pen(g);
    const hot=d.lunaSet&&d.sunSet&&!d.spill31&&!d.star;
    const kicking=f.kind==='tinKick31',drop=f.kind==='tinFall31',caught=f.kind==='caught31';
    if(a&&!a.bait){
       const z=R(235-60*Math.min(1,Math.hypot(a.x-p.x,a.y-p.y)/290));
       const back=g.createRadialGradient(p.x,p.y-20,58,p.x,p.y-20,z);
       back.addColorStop(0,'#10081900');back.addColorStop(1,'#0c03159c');box(X,Y,416,312,back);
       halo(a.x,a.y-11,43,'#bb382743');
    }
    if(hot&&!kicking&&!caught){
       const b=a||{x:200,y:125,step:0,dir:'down'};
       shade(g,img,b,t,drop?q(f.u,.61,.72):1,!!a);
    }
    if(s.lastIt31&&(caught||kicking))shade(g,img,s.lastIt31,t,caught?1:1-q(f.u,.1,.51),true);
    const lift=kicking?f.scored?q(f.u,0,.61):q(f.u,0,.45)*(1-q(f.u,.57,1)):0;
    const cx=200+(d.spill31?(d.kick31||1)*60:R((f.sign||1)*lift*60)),cy=153-R(Math.abs(sin(lift*7))*(1-lift)*22);
    if(f.kind==='echoTin31'){
       const a=q(f.u,0,.35),b=q(f.u,.58,.9),dx=a-b,rot=.25+dx*1.5;
       can(g,cx+R(f.sign*53*dx),cy-R(9*Math.abs(sin(dx*6))*(1-dx)),rot,false)
    }else can(g,cx,cy,kicking?lift*1.25:d.spill31?.25:0,hot&&(!drop||f.u>.54)&&!kicking);
    if(d.box31&&!d.spill31&&!a?.bait){
       box(280,258,20,4,'#401728');box(281,258,18,2,'#993a40');
       line(284,258,295,258,'#ce6350');dot(298,262,'#be5342')
    }
    if(d.spill31&&!d.star||kicking&&f.scored){
       const v=kicking?q(f.u,.12,.46):1;
       star(g,200+R((1-v)*10*(f.sign||1)),149-R(sin(v*3.14)*17),6,true);
       const b=1+R(4*Math.max(0,sin(t*4)));line(202-b,144,202+b,144,'#fff7df');line(202,144-b,202,144+b,'#fff7df')
    }
    if(a?.bait){
       box(282,266,16,9,ink);box(283,267,14,5,'#ac7748');box(285,268,9,2,'#dcc197');
       for(let j=0;j<3;j++){let u=(a.elapsed*.8+j/3)%1,x=R(294+sin(u*5+j)*8),y=R(262-u*16);
         oval(x,y,2,1,'#f0d793');line(x+1,y,x+1,y-5,'#f0d793')}
    }
    if(caught){
       const h=R(312*q(f.u,.16,.44));
       box(X,Y,416,h,'#04030a');box(X,Y+312-h,416,h,'#04030a');
       if(f.u>.4){
          const k=R(180*(1-q(f.u,.54,.83)));
          g.save();g.beginPath();g.rect(p.x-k,Y,k*2,312);g.clip();
          for(let j=0;j<5;j++){
             const x=p.x+(j-2)*63;
             box(x-27,p.y-66,55,79,gradient(0,p.y-66,0,p.y+13,['#1a2141','#334571','#151931']));
             for(let l of [-13,0,13])box(x+l,p.y-66,2,79,ink);
             for(let l of [-48,-27,-5])box(x-27,p.y+l,55,2,ink)
          }
          g.drawImage(img.akari,32,0,32,32,R(p.x)-16,R(p.y)-28,32,32);
          for(let x=p.x-115;x<p.x+115;x+=10)box(x,p.y-5,3,22,ink);
          box(p.x-130,p.y-8,260,5,'#573936');line(p.x-130,p.y-7,p.x+129,p.y-7,'#dfaf67');
          g.restore()
       }
    }
 }
 return {prop,over,board(){}}
})();
