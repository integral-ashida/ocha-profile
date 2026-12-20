'use strict';
// 電話のあと、渡り廊下に残された額。
const Atelier=(()=>{
 const ink={
   '#':'#0d0a16','@':'#131221',a:'#251820',b:'#3a2028',c:'#502c2b',d:'#6c3a31',
   e:'#90513b',f:'#a96542',g:'#cf8753',h:'#f7b77b',
   A:'#151522',B:'#242234',C:'#383345',D:'#504856',E:'#7a6871',F:'#9a8c8a',G:'#c8b4a2',H:'#f5dec0',
   1:'#351e24',2:'#613222',3:'#865027',4:'#ab6e34',5:'#db9e4c',6:'#ffd27b',7:'#fff2b3',
   i:'#173044',j:'#244e62',k:'#377684',l:'#58a6a5',m:'#a1dcd2',n:'#e3f6d7',
   I:'#3f1325',J:'#69192a',K:'#9d2831',L:'#d53939',M:'#fb6854',N:'#ffab6e',
   X:'#706a87',Y:'#aba9b8',Z:'#e2dfd6'
 };
 const sat=u=>Math.max(0,Math.min(1,u)),floor=Math.floor,R=Math.round;
 const pick=c=>c.length===1?ink[c]:c;
 function box(g,x,y,w,h,c){g.fillStyle=pick(c);g.fillRect(R(x),R(y),w,h)}
 function dot(g,x,y,c){box(g,x,y,1,1,c)}
 function line(g,x0,y0,x1,y1,c){
   const n=Math.max(1,Math.abs(x1-x0),Math.abs(y1-y0));g.fillStyle=pick(c);
   for(let i=0;i<=n;i++)g.fillRect(R(x0+(x1-x0)*i/n),R(y0+(y1-y0)*i/n),1,1)
 }
 function sprite(g,x,y,rows){
   rows.forEach((r,i)=>{
     for(let j=0;j<r.length;){
       let start=j,c=r[j++];
       while(r[j]===c)j++;
       if(c!=='.')box(g,x+start,y+i,j-start,1,c)
     }
   })
 }
 function glow(g,x,y,r,col){
   const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,col);v.addColorStop(1,col.slice(0,7)+'00');
   g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2)
 }
 const pool=new Map();
 function layer(g,key,w,h,paint){
   if(pool.has(key))return pool.get(key);
   const c=g.canvas.ownerDocument?.createElement('canvas')||new g.canvas.constructor(w,h);
   c.width=w;c.height=h;const b=c.getContext('2d');b.imageSmoothingEnabled=false;
   b.translate(floor(w/2),h);paint(b);pool.set(key,c);return c
 }
 function stamp(g,key,w,h,paint,x=0,y=0){
   const im=layer(g,key,w,h,paint);g.drawImage(im,x-floor(w/2),y-h)
 }
 // それぞれ木目や雲を決まった位置に固定。再訪しても細部は変わらない。
 function noise(n){
   return max=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return floor(n/4294967296*max)}
 }
 // 蛇腹の付いた大判カメラ。レンズを向けた方向の脚が少しだけ手前に出る。
 function missing(g,img){
   g.drawImage(img.portrait,-17,-42);
   const rng=noise(802);
   // 楕円の中だけ、椅子の座面に鍵束を残す。
   for(let y=-35;y<=-7;y++){
     const b=10.5*Math.sqrt(Math.max(0,1-((y+21.4)/15.1)**2));
     const from=R(-b-.07*(y+21)),end=R(b-.07*(y+21));
     for(let x=from;x<=end;x++)dot(g,x,y,['#241823','#301e2a','#3a2230','#472d33'][Math.min(3,rng(2)+floor((x-from)/8))])
   }
   sprite(g,-9,-30,[
     '.......aaaaa.......',
     '.....aaffgffaa.....',
     '....aefggghggfea...',
     '..aaefeddddddefa...',
     '..a4deaIIIIIIad4a..',
     '..a3cIJKJJJKJIc3a..',
     '..a3cIJJKKKJJIc3a..',
     '..a3cIJJKJKJJIc3a..',
     '..a3cIJJKJKJJIc3a..',
     '..a3cIJJKJKJJIc3a..',
     '..a3cIJJJKJJJIc3a..',
     '.afecIJJJJJJJIcfa..',
     'aheabIIIIIIIIbaefa.',
     'aedcffdddddddffcea.',
     '.a3JKKKKKKKKKKK3a..',
     '.a2JKKKKKJKKKKJ2a..',
     '..aIJJJJJJJJJJIa...',
     '..aeIIIIIIIIIeaa...',
     '...aeeeeeeeeea.....',
     '....cdcccccdc......',
     '....cd.....dc......'
   ]);
   sprite(g,-6,-19,[
     '.565.........',
     '6...53.......',
     '5...45756....',
     '.565...47564.',
     '...56....4.5.',
     '....45.......',
     '.....565.....',
     '.....45......'
   ])
 }

 function prop(g,images,s,t,o){
   g.save();g.translate(R(o.x),R(o.y));
   stamp(g,'missingWoman',34,42,c=>missing(c,images));g.restore()
 }
 return {prop}
})();
