'use strict';
// 東廊下の楕円額。花飾りと肩の位置をそのままに、電話の後は女が壁の方を向いている。
const Atelier=(()=>{
 const ink={
    '#':'#180f1b',a:'#22131e',b:'#311b25',c:'#40232a',d:'#563037',e:'#684045',
    g:'#47343f',s:'#573c46',t:'#89574f',h:'#74414b',i:'#bf7861',
    u:'#bc877a',v:'#d5a08d',j:'#ed9878',k:'#d98970',l:'#93534a',m:'#a36656',
    r:'#7d2833',R:'#a53339',n:'#c35446'
 };
 const hair=[
   '.....bdbcdcbb...',
   '....bddeddcbn...',
   '...bddccdccrR...',
   '..bcdbbcbcrnrR..',
   '..ccbdeddcbrRb..',
   '..cbhdbbcdbca#..',
   '.dbcdbaccbaaba#.',
   '.ccbcbcddbcaaa#.',
   '.dcbbcccbbaaba#.',
   '.gdcbabbbaaba#..',
   '..dcbaabaaaba#..',
   '..gcaba##a#a#...',
   '..dgdbbaaabb....',
   '...gdsbhitld....',
   '...ssdskjiml....',
   '....ssgkjkil....',
   '....stikjkki....',
   '...stmkkjkkiu...',
   '...tuuvumtitvu..',
   '.....tuvvuu.....'
 ];
 function prop(g,images,s,t,o){
   const x=o.x-17,y=o.y-42;
   g.drawImage(images.portrait,x,y);
   for(let i=0;i<hair.length;i++){
     for(let j=0;j<hair[i].length;j++){
       const color=ink[hair[i][j]];if(!color)continue;
       g.fillStyle=color;g.fillRect(x+9+j,y+12+i,1,1)
     }
   }
 }
 return {prop}
})();
