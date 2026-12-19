'use strict';
function stageRenderer(canvas,images,create){
 const scene=Field.painter(canvas,images,create),ctx=canvas.getContext('2d');
 const face='"Hiragino Mincho ProN","Yu Mincho",serif';
 const logo=titleLettering(create);
 const cream='#faf3de',gold='#eecd88',C=624;
 let camera={},boxes=[];
 function word(str,x,y,size,color=cream,align='center',weight=500){
   ctx.fillStyle=color;ctx.textAlign=align;ctx.font=weight+' '+size+'px '+face;
   ctx.fillText(str,x,y)
 }
 function fill(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function diamond(x,y,r,col){
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);ctx.strokeStyle=col;ctx.lineWidth=1.6;ctx.strokeRect(-r,-r,2*r,2*r);fill(-r*.42,-r*.42,r*.84,r*.84,col);ctx.restore()
 }
 function rule(x,y,w){
    let ink=ctx.createLinearGradient(x-w,y,x+w,y);
    ink.addColorStop(0,'#ffe3a500');ink.addColorStop(.5,'#ffe3a5');ink.addColorStop(1,'#ffe3a500');
    fill(x-w,y,w-19,1.5,ink);fill(x+19,y,w-19,1.5,ink);diamond(x,y,6,gold)
 }
 function title(s){
   const end=!s.title;
   ctx.save();ctx.globalAlpha=s.logo;
   const top=end?474:400;
   let band=ctx.createLinearGradient(0,0,0,936);
   band.addColorStop(0,'#160f0b00');band.addColorStop(.4,end?'#0c10158c':'#130f184f');band.addColorStop(.8,end?'#06111b56':'#09071451');band.addColorStop(1,'#0a080e95');
   fill(0,0,1248,936,band);
   ctx.shadowColor='#100c09';ctx.shadowBlur=14;ctx.shadowOffsetY=4;
   const width=950,height=212*width/1064;
   ctx.shadowBlur=18;ctx.shadowColor='#150e0e';ctx.shadowOffsetY=5;
   ctx.drawImage(logo,C-width/2,top-53-height/2,width,height);
   ctx.shadowBlur=0;ctx.shadowOffsetY=0;
   const y=top+67;
   for(let d of [-1,1]){
     const line=ctx.createLinearGradient(C,0,C+d*346,0);
     line.addColorStop(0,'#f9d99f');line.addColorStop(1,'#f9d99f00');
     fill(C+21*d,y,325*d,1.5,line);
     fill(C+(d<0?-8:1),y-10,7,9,'#ffe1a5');
     fill(C+(d<0?-8:1),y+1,7,9,'#e5a566')
   }
   if(s.title){ctx.globalAlpha=s.menuAlpha;ctx.shadowBlur=4;word('制作　お茶。',C,891,28,'#dbcdb4')}
   ctx.restore()
 }
 function panel(x,y,w,h){
   fill(x,y,w,h,'#0e1013f5');ctx.lineWidth=1.6;ctx.strokeStyle='#e8d6ae';ctx.strokeRect(x,y,w,h);
   ctx.strokeStyle='#756e5d';ctx.strokeRect(x+6,y+6,w-12,h-12);
   for(let i of [x,x+w])for(let j of [y,y+h]){
     ctx.save();ctx.translate(i,j);ctx.scale(i===x?1:-1,j===y?1:-1);ctx.strokeStyle='#f1e1be';ctx.beginPath();ctx.moveTo(0,25);ctx.lineTo(11,14);ctx.lineTo(11,11);ctx.lineTo(14,11);ctx.lineTo(25,0);ctx.stroke();ctx.restore()
   }
 }
 function menu(s){
   let m=s.menu,top=590,step=80;
   if(!m.title){
     fill(0,0,1248,936,'#0c0e135f');
     let h=175+m.rows.length*76+(m.desc?65:0),y=(936-h)/2;
     panel(247,y,754,h);word(m.name,C,y+74,42,gold);rule(C,y+106,292);
     if(m.desc)word(m.desc,C,y+163,34);
     top=y+(m.desc?241:183);step=76;
   }
   ctx.save();ctx.shadowBlur=7;ctx.shadowColor='#050504';ctx.shadowOffsetY=3;
   m.rows.forEach(([name,fn,off],i)=>{
     let y=top+step*i,sel=i===m.index,size=m.title?46:39;
     let b=[m.title?393:265,y-53,m.title?462:718,step-2];boxes.push(b);
     if(sel){
       const rr=(m.title?161:303)+Math.sin(s.t*3)*3;
       diamond(C-rr,y-14,7,gold);diamond(C+rr,y-14,7,gold)
     }
     word(name,C,y,size,off?'#ac9f938e':sel?'#ffe4aa':cream)
   });ctx.restore()
 }
 const names=['あかり','そう','さな'];
 function paint(s){
   boxes=[];camera=scene(s,s.t);
   if(s.logo>0&&(!s.title||s.menu?.title))title(s);
   if(s.fade)fill(0,0,1248,936,'rgba(8,9,8,'+s.fade+')');
   if(s.line){
     let [i,str]=s.line,a=s.visible.split('\n'),y=685;
     const twoLines=str.includes('\n');
     if(s.kids.some(k=>k.alpha>.01&&k.y-camera.y>226))y=32;
     panel(42,y,1164,229);
     if(i!=null)word(names[i],94,y+65,45,'#ffda8d','left',500);
     a.forEach((l,j)=>word(i===null?l:(j===0?'「':'　')+l+(!s.typing&&j===a.length-1?'」':''),i==null?89:72,y+(i==null? (twoLines?97:130):126)+j*62,45,'#fffaf0','left'));
     if(!s.typing&&(s.mode!=="count"||s.number<10||s.countDone)){
       ctx.strokeStyle=cream;ctx.lineWidth=3;let yy=y+204+3*Math.sin(s.t*4);
       ctx.beginPath();ctx.moveTo(1149,yy-8);ctx.lineTo(1162,yy+1);ctx.lineTo(1175,yy-8);ctx.stroke()
     }
   }
   if(s.menu){
     ctx.save();if(s.menu.title)ctx.globalAlpha=s.menuAlpha;
     menu(s);ctx.restore()
   }
   if(s.hint&&s.hintEnd>s.t&&!s.menu){
     fill(738,35,465,70,'#0c0e0ecb');word(s.hint,970,82,28)
   }
   if(!s.title&&s.endAlpha>0){
     ctx.save();ctx.globalAlpha=s.endAlpha;
     const isIPhone = /iPhone|iPod/i.test(navigator.userAgent);
     word(
      isIPhone
       ? '続きはPCで遊べます'
       : 'タイトルへ戻る',
      C,867,34,'#fff8dd'
   );
    ctx.restore()
   }
 }
 function hit(x,y){return boxes.findIndex(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h)}
 function world(x,y){return [camera.x+x/3,camera.y+y/3]}
 return {paint,hit,world}
}
