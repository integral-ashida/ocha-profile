'use strict';
function stageRenderer(canvas,images,create,layer=null){
 const scene=Field.painter(canvas,images,create);let ctx=canvas.getContext('2d');
 const face='"Hiragino Mincho ProN","Hiragino Mincho Pro","ヒラギノ明朝 ProN","HiraMinProN-W3","Yu Mincho","YuMincho","Noto Serif CJK JP","Noto Serif JP","MS PMincho",serif';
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
 function titleArt(s){
   const end=!s.title;
   ctx.save();ctx.globalAlpha=1;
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

   ctx.restore()
 }
 // ロゴ、影、罫線を一枚の透明なレイヤーに描き、描き直さずに透明度だけ動かす。
 const titleLayers=[true,false].map(title=>{
   const saved=ctx,art=create(1248,936);ctx=art.getContext('2d');
   titleArt({title});ctx=saved;return art
 });
 let lastArt=null,lastOpacity=-1;
 function title(s){
    const art=titleLayers[s.title?0:1];
    const opacity=(s.title&&!s.menu?.title?0:s.logo)*(1-(s.blackout||0));
    if(layer){
      if(lastArt!==art&&opacity>0){
        const ink=layer.getContext('2d');
        ink.clearRect(0,0,1248,936);ink.drawImage(art,0,0);lastArt=art
      }
      if(lastOpacity!==opacity){layer.style.opacity=String(opacity);lastOpacity=opacity}
    }else if(opacity>0){
      ctx.save();ctx.globalAlpha=opacity;ctx.drawImage(art,0,0);ctx.restore()
    }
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
   const rest=m.layout==='rest',gap=rest?48:0;
   if(!m.title){
     fill(0,0,1248,936,rest?'#07081299':'#0c0e135f');
     step=rest?79:76;
     const h=175+m.rows.length*step+gap,y=Math.round((936-h)/2),w=rest?550:754;
     panel(C-w/2,y,w,h);word(m.name,C,y+74,42,gold);rule(C,y+106,w/2-65);
     top=y+183;
   }
   ctx.save();ctx.shadowBlur=7;ctx.shadowColor='#050504';ctx.shadowOffsetY=3;
   m.rows.forEach(([name,fn,off],i)=>{
     // 余白を行として扱わない。クリック判定も文字と同じ位置にずらす。
     let y=top+step*i+(i?gap:0),sel=i===m.index,size=m.title?46:([...name].length>14?31:39);
     const bw=m.title?462:rest?500:718;
     boxes.push([C-bw/2,y-53,bw,step-2]);
     if(sel){
       const rr=(m.title?161:rest?192:303)+Math.sin(s.t*3)*3;
       diamond(C-rr,y-14,7,gold);diamond(C+rr,y-14,7,gold)
     }
     word(name,C,y,size,off?'#ac9f938e':sel?'#ffe4aa':cream)
   });ctx.restore()
 }
 const names=['あかり','てる','さな'];
 function paint(s){
   boxes=[];camera=scene(s,s.t);
   title(s);
   if(s.blackout)fill(0,0,1248,936,'rgba(8,9,8,'+s.blackout+')');
   if(s.fade)fill(0,0,1248,936,'rgba(8,9,8,'+s.fade+')');
   if(s.room&&!s.line&&!s.menu&&s.labelUntil>s.t&&s.fade<.8&&!s.finish){
      ctx.save();ctx.globalAlpha=(1-s.fade)*Math.min(1,(s.labelUntil-s.t)*2);
      fill(36,32,335,62,'#0b1015d9');fill(36,32,3,62,gold);word(s.roomLabel,203,76,31);ctx.restore()
   }
   if(s.mode==='threshold'){ctx.save();ctx.globalAlpha=.85;word('　▷　',C,834,39);ctx.restore()}
   if(s.mode==='film'){
     word('第　'+String(s.frame+1).replace(/\d/g,c=>String.fromCharCode(c.charCodeAt(0)+65248))+'　コマ',624,53,32,gold);
     for(let [x,w,l] of [[51,283,'◀　戻す'],[371,506,'このコマを映す'],[914,283,'送る　▶']]){
        panel(x,747,w,128);word(l,x+w/2,825,38,cream,'center',400)
     }
   }

   if(s.fx?.kind==='phone'){
     const u=s.fx.u;
     fill(0,0,1248,936,'rgba(7,7,13,'+Math.min(1,u*5)+')');
     ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,(u-.10)*5,(1-u)*6));
     const dy=Math.round(2*Math.sin(u*108));
     fill(C-183,164+dy,366,588,'#262533');fill(C-177,170+dy,354,576,'#111523');
     const sky=ctx.createLinearGradient(0,200,0,659);
     sky.addColorStop(0,'#283047');sky.addColorStop(1,'#11182b');
     fill(C-165,206+dy,330,477,sky);fill(C-30,187+dy,60,3,'#64677b');
     word('着信中',C,326+dy,34,'#b1c1db');
     word('瀬底　紗名',C,438+dy,52,'#fff9ef','center',400);
     rule(C,494+dy,142);fill(C-17,708+dy,34,6,'#44485b');
     ctx.restore()
   }

   if(s.line){
     let [i,str]=s.line,a=s.visible.split('\n'),y=685;
     const twoLines=str.includes('\n');
     if(s.kids.some(k=>k.alpha>.01&&k.y-camera.y>226))y=32;
     panel(42,y,1164,229);
     if(i!=null)word(s.voice?'さな　（１階から）':names[i],94,y+65,45,s.voice?'#c2dafa':'#ffda8d','left',400);
     a.forEach((l,j)=>word(i===null||str.startsWith('（')?l:(j===0?'「':'　')+l+(!s.typing&&j===a.length-1?'」':''),i==null?89:72,y+(i==null? (twoLines?97:130):126)+j*62,45,'#fffaf0','left',400));
     if(!s.typing&&(s.mode!=="count"||s.number<10||s.countDone)){
       ctx.strokeStyle=cream;ctx.lineWidth=3;let yy=y+204+3*Math.sin(s.t*4);
       ctx.beginPath();ctx.moveTo(1149,yy-8);ctx.lineTo(1162,yy+1);ctx.lineTo(1175,yy-8);ctx.stroke()
     }
   }
   if(s.menu){
     if(!layer&&s.menu.title){ctx.save();ctx.globalAlpha=s.menuAlpha;word("制作　お茶。",C,891,28,"#dbcdb4");ctx.restore()}
     ctx.save();if(s.menu.title)ctx.globalAlpha=s.menuAlpha;
     menu(s);ctx.restore()
   }
   if(s.hint&&s.hintEnd>s.t&&!s.menu){
     fill(738,35,465,70,'#0c0e0ecb');word(s.hint,970,82,28)
   }
   if(s.mode==='end'){
     ctx.save();ctx.globalAlpha=Math.min(1,(s.t-(s.endAt||0))*1.1);word('つづく',C,470,54);rule(C,521,165);
     word('決定でタイトルに戻る',C,867,34,'#fff8dd');ctx.restore()
   }
 }
 function hit(x,y){return boxes.findIndex(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h)}
 function world(x,y){return [camera.x+x/3,camera.y+y/3]}
 return {paint,hit,world}
}
