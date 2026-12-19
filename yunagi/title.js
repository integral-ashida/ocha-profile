'use strict';
// 「窓の外は夕暮れ」専用の七文字。端末の日本語フォントに依存しないよう、字形を直接描く。
function titleLettering(create){
 const sheet=create(1064,212),g=sheet.getContext('2d');
 const ink=g.createLinearGradient(0,24,0,189);
 ink.addColorStop(0,'#fff6dc');ink.addColorStop(.5,'#fff7df');ink.addColorStop(.82,'#f6d8ad');ink.addColorStop(1,'#e7ad76');
 g.fillStyle=ink;
 function letter(x,y,w,h,paths){
   g.save();g.translate(x,y);g.scale(w/100,h/100);
   for(const d of paths){
     g.beginPath();
     const a=d.match(/[MLCQZ]|-?\d+(?:\.\d+)?/g);let i=0;
     const n=()=>Number(a[i++]);
     while(i<a.length){
      switch(a[i++]){
       case 'M':g.moveTo(n(),n());break;
       case 'L':g.lineTo(n(),n());break;
       case 'Q':g.quadraticCurveTo(n(),n(),n(),n());break;
       case 'C':g.bezierCurveTo(n(),n(),n(),n(),n(),n());break;
       case 'Z':g.closePath();break
      }
     }
     g.fill('evenodd')
   }
   g.restore()
 }
 // 窓
 letter(20,22,155,162,[
 'M41 0 L59 2 L55 6 L55 13 L41 13 Z',
 'M7 7 L12 11 L81 11 L86 7 L99 15 L94 17 L82 26 L79 25 L81 16 L14 16 Q14 24 9 29 L0 24 Q6 17 7 7Z',
 'M29 17 L44 21 Q30 38 2 41 L1 39 Q22 32 29 17Z',
 'M53 17 L68 19 L65 22 L65 29 Q65 31 69 31 L80 31 L85 24 L87 24 L88 30 L93 33 Q91 38 81 38 L64 38 Q53 38 53 32Z',
 'M9 52 L31 52 L43 33 L58 39 L52 41 L38 52 L74 51 L75 54 L17 62 L15 65Z',
 'M62 40 Q81 43 92 55 L82 64 Q75 51 61 42Z',
 'M19 69 Q20 90 6 97 L0 87 Q12 82 17 69Z',
 'M27 66 L43 68 L40 71 L40 86 Q40 90 45 90 L63 90 L69 88 L74 75 L76 75 L77 88 L82 92 Q81 99 65 99 L41 99 Q27 99 27 89Z',
 'M44 61 Q58 62 68 72 L58 81 Q53 70 43 63Z',
 'M78 67 Q95 73 101 87 L90 94 Q86 80 77 69Z'
 ]);
 // の
 letter(196,58,107,103,[
 'M48 18 C21 22 8 52 19 69 Q23 75 29 66 Q45 42 48 18 Z M50 92 C94 79 93 19 54 18 Q64 29 54 50 C42 80 27 94 16 86 C2 75 -3 51 10 33 C27 8 69 1 88 25 C110 54 93 92 50 95Z'
 ]);
 // 外
 letter(316,28,149,154,[
 'M25 0 L43 5 L38 8 C30 26 15 43 0 51 L-1 49 Q17 30 25 0Z',
 'M28 20 L45 20 L51 15 L63 24 L58 27 C49 67 30 88 -5 102 L-7 100 C26 78 38 53 44 25 L25 25Z',
 'M18 38 Q34 41 40 50 L31 59 Q27 49 17 40Z',
 'M62 0 L81 3 L76 7 L76 98 L62 101Z',
 'M75 35 Q87 53 107 57 L107 59 Q100 62 98 72 Q84 65 74 43Z'
 ]);
 // は
 letter(493,53,101,111,[
 'M8 5 Q29 13 23 27 Q12 53 16 68 L25 51 L27 52 Q19 75 23 86 Q24 99 14 94 C2 89 0 68 5 43 Q14 14 7 7Z',
 'M32 27 Q44 33 80 23 L86 20 Q100 22 96 29 Q94 33 76 35 Q39 43 31 29Z',
 'M54 6 Q78 1 77 12 Q72 32 77 67 Q91 72 98 80 Q103 97 89 88 L76 78 C72 105 27 96 33 75 Q38 62 63 64 L61 16 Q61 12 53 9Z M63 72 Q39 66 39 78 C39 86 64 87 63 72Z'
 ]);
 // 夕
 letter(608,12,160,177,[
 'M39 0 L58 5 L52 9 C37 31 21 47 0 55 L-1 53 Q25 32 39 0Z',
 'M38 20 L76 20 L83 14 L98 24 L91 27 C76 66 47 91 0 102 L-1 100 C42 82 65 54 74 25 L36 25Z',
 'M26 39 Q52 43 59 56 L47 65 Q40 51 25 41Z'
 ]);
 // 暮
 letter(763,20,158,165,[
 'M2 10 L84 10 L90 4 L100 12 L98 14 L4 14Z',
 'M26 1 L42 3 L39 6 L39 17 L26 19Z M61 1 L77 3 L74 6 L74 17 L61 19Z',
 'M18 17 L32 21 L68 21 L73 17 L86 23 L82 26 L82 44 L69 46 L69 44 L31 44 L31 46 L18 48Z M31 25 L31 40 L69 40 L69 25Z',
 'M29 30 L71 30 L71 34 L29 34Z',
 'M0 52 L83 52 L89 46 L101 54 L99 56 L2 56Z',
 'M35 43 L51 46 Q30 70 -3 77 L-4 75 Q22 62 35 43Z',
 'M61 54 Q75 64 104 64 L104 66 Q97 69 95 77 Q72 72 56 55Z',
 'M20 64 L33 66 L68 66 L73 63 L84 69 L80 72 L80 98 L67 100 L67 96 L33 96 L33 98 L20 100Z M33 70 L33 92 L67 92 L67 70Z',
 'M31 79 L69 79 L69 83 L31 83Z'
 ]);
 // れ
 letter(937,49,107,119,[
 'M18 5 Q37 1 40 13 L36 38 Q35 66 39 85 Q37 101 28 97 L24 83 L15 71 L17 69 L25 76 L25 22 Q26 10 18 8Z',
 'M0 30 Q5 36 26 26 L32 21 L43 29 L35 43 L12 78 Q5 93 1 81 Q-2 74 6 66 L25 39 Q3 54 0 30Z',
 'M31 45 C50 24 72 10 82 23 C94 38 61 90 106 68 L107 70 C98 86 74 94 66 77 C59 64 82 9 55 32 Q43 41 32 55Z'
 ]);
 // かすかな活版の粒。位置を固定し、ちらつきを防ぐ。
 g.globalCompositeOperation='source-atop';
 let z=483;const random=()=>((z=Math.imul(1664525,z)+1013904223>>>0)/4294967296);
 for(let i=0;i<14500;i++){
   g.fillStyle=i%4?'#6a322121':'#fffaf286';
   g.fillRect(random()*1064,random()*212,random()*1.7,random()*2)
 }
 return sheet
}
