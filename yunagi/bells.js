'use strict';
// 使用人通路の呼び鈴。受け板は固定し、鳴っている鈴と振り子だけ回す。
const ServiceBells=(()=>{
 const wood='#45242a',rim='#986242',dark='#1b121b',edge='#6c4333';
 const metal={B:'#251821',D:'#573426',S:'#8b552c',O:'#c68540',Y:'#edbb63',H:'#ffe292',W:'#ffffc5',G:'#67715c'};
 const bell=[
   '........BSSB........',
   '.......BSYYSB.......',
   '......BSHOOOSB......',
   '.....BSHWYYSDSB.....',
   '....BSYHYOSSSDSB....',
   '....BYWHYOOSGDSB....',
   '....BHHHYOOSGDSB....',
   '...BSHHYYOOSGGDSB...',
   '...BSWHYYOOSSSDSB...',
   '...BOHYOOOSSGGDSB...',
   '..BSYSSSSSSSSSDSDB..',
   '..BYWWHHYYYOOOOSOB..',
   '.BHYYOOOOOOOSSSSDDB.',
   'BYHHHHHHYYYYOOSSSOSB',
   'BOOSSDDDDDDDDDDSOSSB',
   '.BSSBBBBSOOBBBBDDSB.',
   '..BBBBBBYYYYBBBBBB..'
 ];
 const key=[
   '...DHHHD...',
   '..DWYYOHD..',
   '.DHY...YOB.',
   '.DWO...SHB.',
   '.DYH...OYB.',
   '..DYYYHOB..',
   '...BWHOB...',
   '....DHYB...',
   '....DHOB...',
   '....DYOB...',
   '....DWYHHYB',
   '....DHOBBDB',
   '....DHWYHOB',
   '....DYSBB..',
   '....BBB....'
 ];
 function kit(g){
   const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const dot=(x,y,c)=>box(x,y,1,1,c);
   function paint(pix,x,y,a=0){
     // 逆写像で整数の画素のまま傾ける。
     const w=pix[0].length,s=Math.sin(a),c=Math.cos(a);
     for(let j=-3;j<pix.length+3;j++){
       for(let i=-w;i<w;i++){
         let row=Math.round(j*c-i*s),col=Math.round(i*c+j*s)+Math.floor(w/2);
         const ink=metal[pix[row]?.[col]];
         if(ink)dot(x+i,y+j,ink)
       }
     }
   }
   return {box,dot,paint}
 }
 function board(g){
   const {box,dot}=kit(g);
   // ３本の線は天井の際から、磨き減った胡桃材の受け板へ。
   for(const x of [23,54,85]){
      box(x-1,0,3,14,dark);box(x,0,1,14,'#a27754')
   }
   box(4,10,104,66,'#0a06127c');
   box(3,9,102,63,dark);box(1,7,106,5,dark);box(1,70,106,4,dark);
   box(2,8,104,3,edge);box(3,8,102,1,'#bf8657');box(4,10,100,1,'#976241');
   box(4,12,100,58,edge);box(5,13,98,55,wood);
   box(2,71,104,2,edge);box(3,71,102,1,rim);
   box(5,69,98,1,'#925e43');box(6,13,96,55,'#211521');
   for(let x of [23,54,85]){
     box(x-15,14,30,53,rim);box(x-15,14,30,52,dark);
     box(x-14,15,28,50,wood);
     for(let i=0;i<27;i++){
       let d=i*37+x*11;
       box(x-13+i,15,1,50,['#79513840','#24141a5e','#531e154d','#9c605628'][d%4]);
       box(x-13+i,16+d%24,1,4+d%18,'#150e2030')
     }
     for(let s of [-1,1]){
       box(x+s*13,16,1,48,s<0?'#7b4733':'#2e1820');
       box(x+s*14,13,1,54,'#734833');
       for(let j of [16,63]){
          const p=x+s*12;
          box(p-1,j-1,3,3,'#351c21');dot(p,j,'#e0af69');dot(p+s,j,rim)
       }
     }
     // 番号札と細い導線。札の横は赤い機械式の表示窓。
     box(x-1,10,3,21,'#301a1d');box(x,11,1,21,'#a57d57');
     box(x-11,18,22,10,dark);box(x-11,17,22,10,'#996b48');
     box(x-10,18,20,8,'#201824');box(x-9,20,18,5,'#291c21');
     const n=(x-23)/31+1;
     for(let k=0;k<n;k++){
       const p=x-3+(k-(n-1)/2)*4;
       box(p,19,1,6,'#fff3cf');box(p-1,19,3,1,'#fffae3');box(p-1,24,3,1,'#f8dc99')
     }
     box(x+4,19,5,6,'#110e18');box(x+5,20,3,4,'#51453f');box(x+5,20,3,1,'#76584a');
     box(x-3,28,7,5,'#180f17');box(x-2,28,5,3,'#634029');
     box(x-1,27,3,3,'#c18a53');dot(x-1,27,'#ffdf92');
     // 輪を留める真鍮の鉤。
     box(x-2,52,5,5,dark);box(x-1,53,3,2,'#9c5f38');
     box(x,53,1,4,'#cd925a');dot(x+1,56,'#fcd597');dot(x+1,55,'#97683f');
     box(x-9,48,18,3,'#180f1955')
   }
 }
 let backing;
 function draw(g,images,s,t,o){
   const ringing=s.fx?.kind==='ringBell',u=ringing?s.fx.u:0;
   const wave=ringing?Math.sin(11*Math.PI*u)*(1-u**3):0;
   g.save();g.translate(Math.round(o.x)-54,Math.round(o.y)-76);
   if(!backing&&typeof document!=='undefined'){
      backing=document.createElement('canvas');backing.width=108;backing.height=76;
      board(backing.getContext('2d'))
   }
   if(backing)g.drawImage(backing,0,0);else board(g);
   const {box,dot,paint}=kit(g);
   for(const x of [23,54,85]){
      const live=x===85&&ringing,angle=live ? .33*wave : 0;
      if(live){
        let lamp=1-u*u;
        const q=g.createRadialGradient(x,41,2,x,41,22);
        q.addColorStop(0,'rgba(255,190,80,'+(.58*lamp)+')');q.addColorStop(1,'rgba(255,147,32,0)');
        box(x-22,19,44,44,q);
        if(Math.abs(wave)>.55){
           const dir=wave>0?-1:1;
           for(let k=0;k<6;k++){
             const shift=k<2?k:k>3?5-k:2;
             dot(x+dir*(13+shift),33+k,'#ffe4a1');
             dot(x+dir*(16+shift),33+k,'#c38c5f')
           }
        }
      }
      paint(bell,x,31,angle);
      const dx=Math.round(live?-Math.sin(11*Math.PI*u-.6)*(1-u**3)*3:0);
      box(x-2+dx,47,4,3,dark);box(x-1+dx,47,2,2,'#dc9f57');dot(x-1+dx,47,'#fff1bc');
      if(x!==85)continue;
      if(s.dusk.rung||ringing&&u>.035){
        box(x+4,19,5,6,'#931123');box(x+4,20,5,4,'#fb231e');box(x+5,19,3,1,'#ff9271');
        box(x+5,21,2,2,'#ffa369');dot(x+5,20,'#fff0b1')
      }
      if(!s.dusk.brass){
        paint(key,x,53);
        const k=1+Math.round(3*Math.pow(Math.max(0,Math.sin(t*3.1)),6));
        box(x+4,55-k,1,k*2+1,'#ffea92');box(x+4-k,55,k*2+1,1,'#fffbd9')
      }
   }
   g.restore()
 }
 return {draw}
})();
function drawBells(g,images,s,t,o){ServiceBells.draw(g,images,s,t,o)}
