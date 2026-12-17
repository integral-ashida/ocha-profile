// 月ごとの小景。高さ48の座標系で、ロゴと次の操作項目の間に描く。
(() => {
  const bar = document.querySelector('.site-header');
  const brand = bar?.querySelector('.brand');
  if (!brand || document.getElementById('ocha-season')) return;
  const pineGreen = '#175b50';
  const gold = '#efae3b';
  const red = '#ce4335';
  const ink = '#304d50';
  const white = '#fff';
  const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const group = (x, y, art, scale = 1) =>
    `<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
  const dot = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
  const line = (d, color, width = 1) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;

  // 動きを減らす設定では、各アニメーションを初期位置で止める。
  const motion = [];
  function animate(art, frames, duration, delay = 0, easing = 'ease-in-out') {
    const index = motion.push({ frames, duration, delay, easing }) - 1;
    return `<g data-motion="${index}">${art}</g>`;
  }
  const glow = (art, phase = 0) => animate(art, {opacity: [1, .22, 1]}, 2400, -phase);
  const drift = (art, x, y, duration, phase = 0) =>
    animate(art, {transform: ['translate(0,0)', `translate(${x}px,${y}px)`, 'translate(0,0)']}, duration, -phase);
  function cross(art, width, y, seconds, lift) {
    const moving = animate(art, {transform: [
      'translate(-60px,0)', `translate(${width + 60}px,0)`
    ]}, seconds * 1000, -seconds * 470, 'linear');
    return group(0, y, drift(moving, 0, -lift, 3200));
  }

  const star = path('M0 -4 L1 -1 3.4 0 1 1 0 4 -1 1 -3.4 0 -1 -1Z', gold);
  function hills(w, far, near) {
    return path(`M0 40 Q${w*.23} 18 ${w*.48} 34 T${w} 24 V48 H0Z`, far)
      + path(`M0 30 Q${w*.27} 46 ${w*.55} 37 T${w} 35 V48 H0Z`, near);
  }
  function pine(x, y, height, color) {
    return group(x, y, line('M0 0V-6', '#725a42', 1.5)
      + path('M0 -24 L-5 -14 -2.8 -14 -7 -8 -4 -8 -9 -2 Q0 0 9 -2 L4 -8 7 -8 2.8 -14 5 -14Z',color)
      + path('M0 -24 L0 -2 -9 -2 -4 -8 -7 -8 -2.8 -14 -5 -14Z','#092f3826'), height/24);
  }

  // 12月。月明かり、雪の屋根、対岸の灯と水面の反射。
  function christmas(w) {
    const cream='#ffedbe';
    const ice='#d2e8f2';
    const fir='#0a2633';
    const glowFill='url(#lantern)';
    const sky='<defs>'+gradient('twilight',['#081435','#193a66','#638da1','#ffd3a5'])
      +gradient('icewater',['#32637b','#0b2941','#081a2d'])
      +'<radialGradient id="lantern"><stop stop-color="#ffdb82" stop-opacity=".92"/><stop offset="1" stop-color="#ffb740" stop-opacity="0"/></radialGradient></defs>'
      +'<rect width="100%" height="38" fill="url(#twilight)"/>'
      +repeat(Math.floor(w/2),i=>dot((i*93.19)%w,(i*i*7.21)%25,.17+i%4*.09,'#fffc'))
      +dot(w*.65,12,12,glowFill)+dot(w*.65,12,6,cream);
    function spruce(x,y,h,lit=false) {
      const branches=repeat(5,i=>{
        const r=2+i*1.35;
        return group(0,-27+i*4.6,path('M0 -4Q'+r*.4+' 1 '+r+' 5L0 4L-'+r+' 5Q-'+r*.4+' 1 0 -4',fir)
          +line('M-'+r+' 5l'+r*.62+' -3M'+r+' 5l-'+r*.55+' -2','#bddae6',1.1)
          +(lit?repeat(i+2,k=>dot((k/(i+1)-.5)*r*1.55,2+Math.sin(k*4+i),.86,k%3?cream:'#ec6845')):''));
      });
      return group(x,y,line('M0 0V-10',fir,2)+branches+(lit?glow(dot(0,-31,6,glowFill))+group(0,-31,star,.85):''),h/31);
    }
    const ridge=path('M0 30L'+w*.21+' 15L'+w*.38+' 26L'+w*.55+' 20L'+w*.64+' 25L'+w*.8+' 17L'+w+' 28V38H0Z','#456480')
      +repeat(Math.ceil(w/4),i=>group(4*i,36,path('M-5 0L0 -14L5 0Z','#223e57'),.43+Math.sin(i*7)**2*.57));
    function house(x,y,size,color) {
      return group(x,y,path('M-10 0V-7L-4 -13H6L11 -7V0Z',color)
        +path('M-10 -7L-4 -14L2 -7V0H-10Z','#673e36')
        +path('M-4 -14L6 -14L13 -6H2Z','#a5c0d2')
        +line('M-11 -6L-4 -14H6L12 -7M-4 -14L2 -7',white,1.4)
        +line('M6 -15V-12','#512e29',2)
        +dot(-4,-5,6,glowFill)+path('M-6 -6h3v5h-3ZM4 -5h2v3H4ZM8 -5h2v3H8Z',cream)
        +line('M-5 -4h2M-4 -6v5','#aa5f35',.5),size);
    }
    const village=repeat(Math.floor(w/15),i=>house(i*15,35,.42+(i%3)*.13,'#2c3745'))
      +spruce(w*.12,36,22)+spruce(w*.18,36,13)
      +house(w*.27,36,1.08,'#923e32')+house(w*.38,36,.78,'#324153')
      +group(w*.59,35,path('M-3 0V-9L0 -20L3 -9V0Z',fir)+line('M0 -8V-5',cream,1.5)+dot(0,-10,1,cream))
      +spruce(w*.83,36,28,true)+spruce(w*.91,36,18)
      +line('M0 36Q'+w*.3+' 34 '+w*.6+' 36T'+w+' 36',ice,1.6);
    const lake='<rect y="37" width="100%" height="11" fill="url(#icewater)"/>'
      +[.27,.38,.59,.68,.83].map((f,j)=>drift(repeat(12,i=>group(w*f+Math.sin(i*14+j)*3,37+i*.86,
        line('M-2 0h'+(1+(i*7)%6),i>6?'#ffda8233':'#ffdc8eaa',.65))),1.7,0,2800+j*470)).join('');
    const deer=path('M-10 -3L-6 -2Q-2 -5 2 -3L6 -10L11 -7L10 -5L7 -6L4 0Q0 3 -6 0Z','#451f20')
      +line('M-6 -3L2 -3L6 -9M8 -8L10 -7','#d58656',1.2)
      +line('M6 -9L1 -13M4 -11V-15M7 -10L6 -14L9 -15',cream,.85)
      +animate(line('M-5 0L-9 4L-13 5M-4 0L-7 6M2 0L7 5M4 0L9 2L10 4','#39202a',1.4),{transform:['scaleX(1)','scaleX(.48)','scaleX(1)']},970)
      +dot(10,-6,1.25,'#ff563b')+dot(4,-2,1,cream);
    const sleigh=path('M-15 -3Q-14 -7 -11 -5L-8 -2H8L13 -5Q10 6 1 5H-9Z','#bc2528')
      +line('M-15 -4Q-6 1 7 -2L13 -5M-6 5V8M6 4V8M-14 8H11Q17 8 16 4',cream,1.25);
    const santa=dot(-8,-7,5.5,'#cf8646')+dot(0,-6,6,'#e22b28')
      +dot(2,-12,4,'#ffbd89')+path('M-2 -13Q-3 -8 5 -6L7 -11L3 -10Z',white)
      +path('M-3 -13Q-2 -18 -9 -15Q0 -22 6 -14Z','#ec352c')+dot(-9,-15,1.6,white)
      +line('M-3 -13L6 -14',white,1.6)+dot(4,-12,.6,fir)+line('M3 -5L9 -7',white,2);
    const team=line('M8 -6Q24 0 33 -7T57 -10',cream,.65)+santa+sleigh+group(34,-5,deer)+group(56,-9,deer)
      +repeat(16,i=>dot(-16-i*2,4+Math.sin(i)*3,i%3*.42+.25,cream));
    const flight=cross(group(-11,0,team,.61),w,18.7,21,2.1);
    const snow=repeat(4,k=>animate(repeat(Math.floor(w/9),i=>dot((i*63.27+i*i*1.67+k*25)%w,-38+((i*9.7+k*15)%38),.35+.14*k,'#fffd')),
      {transform:['translate(0,0)','translate(-9px,75px)']},7900-k*990,-k*1630,'linear'));
    return sky+ridge+village+flight+snow+lake;
  }

  function scenery(m,w) {
    if(m===12) return christmas(w);
    if(m>=6 && m<=8) return landscape(w,m)+months[m-1](w,m);
    const width=w/.75;
    const background=landscape(width,m)+months[m-1](width,m);
    const colors=m===9?['#819da4','#204053']:['#9dcac5','#518e92','#346974'];
    const lake='<defs>'+gradient('pool',colors)+'</defs><rect width="100%" y="36" height="12" fill="url(#pool)"/>';
    const ripples=repeat(Math.floor(w/5),i=>group((i*37.58)%w,36.5+(i*i*2.13)%10,
      line('M0 0h'+(1+i%8),'#f0ffff77',.55)));
    return '<g transform="scale(.75)">'+background+'</g>'+lake+drift(ripples,3,0,4600);
  }
  function flower(x,y,r,color) {
    return group(x,y,repeat(5,i=>
      `<g transform="rotate(${72*i})">${dot(0,-2.5,2.1,color)}</g>`) + dot(0,0,1.45,'#ffd175'),r/5);
  }
  function fuji(w) {
    const peak = group(w*.56,42,path('M-58 0Q-28 -4 -8 -31H8Q24 -10 58 0Z','#628da7')
      + path('M-8 -31H8L21 -17L10 -21L7 -16L1 -23L-9 -14L-8 -21L-21 -17Z','#fbfaf7')
      + path('M8 -30L21 -17L10 -21L20 -5L46 -2Z','#39687966'));
    const birds = line('M-6 0Q-2 -2 0 2Q3 -2 7 0 M9 -5Q12 -6 14 -3Q16 -6 19 -5',ink,1.3);
    return drift(dot(w*.35,21,12,'#ea6950'),0,-5,9500) + peak
      + hills(w,'#d9e7eb','#a7ccc9') + drift(group(w*.72,14,birds),-14,2,6800);
  }
  function plum(w) {
    const bird = path('M-7 1L-18 -4L-9 4Q0 13 7 0Z','#758237')
      + dot(0,0,7,'#a2ae4b') + dot(5,-4,5,'#adba5d') + dot(6,-5,2.3,white)
      + dot(6,-5,1.25,ink) + path('M10 -6L14 -4L10 -3Z',ink)
      + path('M0 -1Q-3 6 -10 2Z','#607338') + line('M0 6V9 M4 5V8',ink);
    return line(`M0 45 Q${w*.4} 29 ${w*.7} 28 L${w} 12`,'#755748',2.3)
      + line(`M${w*.23} 37L${w*.18} 26L${w*.09} 19M${w*.72} 27L${w*.79} 15L${w*.86} 9`,'#755748',1.5)
      + repeat(8,i=>flower([.09,.18,.28,.38,.69,.79,.86,.92][i]*w,[19,26,35,32,27,15,9,18][i],5+i%3,i%2?'#d9576b':'#f8a6a9'))
      + drift(group(w*.55,21,bird),0,1.5,2100);
  }
  function showers(w, month) {
    const spring = month===4;
    const wet = month===6;
    const colors = spring?['#ef879d','#ffbec6','#ffdae0']:['#e49425','#f7b72c','#ffda69'];
    const drops = repeat(wet?26:11,i=>{
      const petal = wet ? line('M0 0l-2 5','#86b9d1',1.15)
        : path('M0 0Q-5 -3 -1 -6L0 -5L1 -6Q4 -2 0 0Z',colors[i%3]);
      const end = wet?'translate(-14px,46px)':'translate(29px,46px) rotate(230deg)';
      return group((i*47)%w,0,animate(petal,
        {transform:['translate(0,0) rotate(0deg)',end],opacity:[0,1,1,0]},
        wet?1100+i%5*100:4100+i%4*600,-i*1267,'linear'));
    });
    const shrubs = repeat(Math.round(w/23),i=>{
      const leaf = path('M0 0 Q-17 0 -17 -12 Q-4 -13 0 0 Q7 -13 16 -10 Q11 0 0 0Z','#498778');
      const bloom = repeat(9,j=>flower(Math.cos(j*2.4)*Math.sqrt(j)*3,-13+Math.sin(j*2.4)*Math.sqrt(j)*3,4.4,['#7d98d7','#a7beef','#8c87c9'][j%3]));
      return group(i*23+10,45,leaf+bloom,.68+i%3*.2);
    });
    if(wet) return hills(w,'#e2f0ef','#b4dcd1')+shrubs+drops;
    const trees = repeat(5,i=>group([.08,.18,.75,.85,.95][i]*w,43,
      line('M0 0V-18 M0 -6L-8 -14 M0 -10L8 -17','#835d48',1.8)
      + dot(-8,-19,9,colors[1])+dot(8,-20,9,colors[2])+dot(0,-26,11,colors[1])
      + repeat(5,j=>flower(j*6-12,-18-j*11%14,3,colors[j%3])),.7+i%3*.16));
    return hills(w,'#e6efd8','#b7d5aa')+trees+drops;
  }
  function meadow(w, month) {
    const autumn = month===10;
    const night = month===7;
    const colors = night?['#36776c','#1f5056']:autumn?['#efd096','#d39046']:['#c0dda0','#79b984'];
    const grass = repeat(Math.floor(w/8),i=>group(i*8,45,
      path('M0 0Q-1 -16 -7 -18L2 -8L6 -23L6 -6L14 -11L7 0Z',colors[i%2]),.35+(i*7%8)/12));
    const flowers = repeat(Math.floor(w/12),i=>flower(i*12+3,39-i*13%10,3.8,i%2?'#f7bd31':'#ffe47c'));
    if(night) {
      const lights = repeat(12,i=>drift(group(10+i*(w-20)/12,13+i*17%25,
        glow(dot(0,0,4,'#ffe86142')+dot(0,0,1.6,'#fff481'),i*747)),6,-7,3200+i*210,i*444));
      return path(`M0 44 Q${w*.35} -15 ${w*.7} 12 T${w} 10V45Z`,'#254f61')
        + hills(w,...colors)+grass+lights;
    }
    const insect = autumn
      ? line('M-3 -2L-11 -7 M-3 -2L-10 2 M-2 -2L7 -7 M-2 -2L8 2','#9aada5',2.3)
        + line('M-14 0L2 0',red,2)+dot(2,0,2.3,red)
      : path('M0 1Q-11 -11 -9 -1Q-10 9 0 3Q7 10 9 0Q10 -11 0 1Z','#f39438')
        + line('M0 -2V4',ink,1.5);
    return hills(w,...colors)+grass+(autumn?'':flowers)
      + cross(drift(insect,0,4,1650),w,18,10,6);
  }
  function carp(w) {
    function fish(y,scale,color) {
      const body = path('M0 -6Q12 -10 36 -4L45 -7L41 0L45 7L36 4Q12 10 0 6Z',color)
        +dot(7,0,4,white)+dot(7,0,2,ink)
        +line('M13 -5Q18 0 13 5M20 -5Q25 0 20 5M27 -4Q32 0 27 4','#ffffffa8',1.5);
      return group(0,y,animate(body,{transform:['skewY(-4deg)','skewY(6deg)','skewY(-4deg)']},2400,-y*137),scale);
    }
    return hills(w,'#d2ead2','#93c6a3')
      + group(w*.42,0,line('M0 4V44',ink,1.4)+dot(0,5,2.8,gold)
        + fish(14,1,'#326882')+fish(27,.79,red)+fish(37,.56,'#4bafad'))
      + drift(group(w*.2,15,line('M-8 0H14M2 -4H17','#bfdde5',2)),8,0,7200);
  }
  function moon(w) {
    const grass = repeat(10,i=>group((i<5?.1:.8)*w+i%5*6,44,
      line('M0 0Q0 -14 -6 -19','#b68d49')+line('M-6 -19L-11 -23','#e1b562',3),.65+i%3*.21));
    const rabbit = dot(0,-4,5,ink)+dot(5,-9,4,ink)+dot(-5,-5,1.7,ink)
      +line('M4 -11L1 -17 M6 -11L6 -18',ink,2.5)+dot(7,-10,.65,white);
    return dot(w*.59,17,13,'#ffcf63') + hills(w,'#a6c2bf','#547a75')
      + drift(grass,1,1,3700)+group(w*.45,41,rabbit);
  }

  function gradient(id, colors) {
    return `<linearGradient id="${id}" x2="0" y2="1">${colors.map((c,i)=>
      `<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  }

  function landscape(w,m) {
    const sky = [
      ['#fbddd0','#fff4d8','#d5e6ed'],['#fff','#ffede9'],['#dff1fa','#ffffdf'],
      ['#fae7ee','#fffaf5'],['#bde3f3','#fff'],['#081c34','#124653','#528576'],
      ['#13163e','#353676','#976891'],['#091631','#192e56','#bf706a'],
      ['#abb7cd','#ffe8ba'],['#f8ca93','#fff3c9'],['#ffecd5','#fff5db'],['#94b4d2','#ffe8d6','#ecf6fb']
    ][m-1];
    const night=m>=6 && m<=8;
    const stars=repeat(Math.floor(w/3), i=>dot((i*79.18)%w,2+(i*i*7.123+i*3.09)%26,.25+(i%7)/15,'#fff9'));
    const skyArt = `<defs>${gradient('sky',sky)}${gradient('lake',['#16334e','#081831'])}
      <radialGradient id="light"><stop stop-color="#fffb87"/><stop offset="1" stop-color="#c6f765" stop-opacity="0"/></radialGradient>
      </defs><rect width="100%" height="48" fill="url(#sky)"/>`;
    if (!night) {
      const cloud = path('M0 0Q7 -3 12 -2Q21 -9 32 -3Q42 -4 49 0Z','#ffffff85');
      return skyArt + drift(group(w*.12,12,cloud,.8)+group(w*.73,19,cloud),10,-1,17000);
    }
    const ridge=repeat(2, layer=>{
      const points=repeat(Math.ceil(w/4)+1,i=>`L${4*i} ${28+layer*5+3*Math.sin(i*.22+layer*4)+1.8*Math.sin(i*.58)+Math.cos(3*i)}`);
      return path('M0 41'+points+`L${w} 42Z`,layer?'#0c2434':'#25445c');
    });
    const water=`<rect y="36" width="100%" height="12" fill="url(#lake)"/>`
      +repeat(42,i=>group((i*47.3)%w,36+(i*13.8)%12,line('M0 0h'+(2+i%8),'#92dbea55',.45)));
    return skyArt + stars + ridge + water;
  }

  function hina(w) {
    const screen=repeat(6,i=>group(w/2-51+17*i,0,
      path(i%2?'M0 8L17 4V39L0 36Z':'M0 4L17 8V36L0 39Z',i%2?'#f4d490':'#e7b760')
      +line(i%2?'M0 8L17 4V39':'M0 4L17 8V36','#ab7937',.8)));
    function doll(empress) {
      return dot(0,-19,7.6,'#352539') + (empress
        ? path('M-5 -25L-6 -29L-2 -27L0 -31L2 -27L6 -29L5 -25Z','#fff2b8')
        : path('M-3 -24L-1 -33H2L3 -24Z','#202437'))
        + path('M-6 -20Q-1 -20 1 -24Q3 -20 6 -20Q6 -11 0 -11Q-6 -11 -6 -20','#fff3e2')
        + dot(-2,-17,.7,ink)+dot(2,-17,.7,ink)+line('M-1 -14.5H1',red,.6)
        + path('M-4 -12L-17 -2Q-9 3 0 0Q11 3 17 -2L4 -12Z',empress?'#c53942':'#293c61')
        + line('M-14 -3L-5 -10L0 -5L5 -10L14 -3',empress?'#ff9980':'#83adbe',2)
        + line('M-4 -12L2 -6 M4 -12L-2 -6',white,1.3)
        + (empress?path('M0 -1L-7 -6Q0 -11 7 -6Z','#ffe69e'):line('M0 -3V-9','#e4bd72',2));
    }
    const lamp=line('M0 0V-22M-4 0H4','#583940',1.6)+dot(0,-16,6,'#e7677b')+glow(dot(0,-16,5,'#fff3c8'));
    const branch=line('M0 34L14 16L44 12M14 16L22 4','#875344',1.4)
      +repeat(6,i=>flower([6,16,21,28,37,44][i],[27,17,5,15,11,14][i],3+i%2,i%2?'#ef8e9e':'#ce4b6a'));
    return screen + group(w/2,39,path('M-59 0H59V5H-59Z','#ac273b')+line('M-59 0H59','#f97766',2)
      +group(-18,-2,doll(false))+group(18,-2,doll(true))+group(-45,-1,lamp)+group(45,-1,lamp))
      +group(w*.03,0,branch,w<205?.54:1)+`<g transform="translate(${w*.97} 0) scale(-1 1)">${group(0,0,branch,w<205?.54:1)}</g>`
      +repeat(5,i=>drift(flower((.12+.19*i)*w,7+i%3*18,1.8,'#ffb4bc'),6,6,4300+510*i,i*780));
  }

  function reeds(w) {
    return repeat(2,side=>`<g transform="translate(${side*w} 48) scale(${side?-1:1} 1)">`
      +repeat(Math.floor(w*.08),i=>group(i*3,0,
        path('M0 0Q0 -9 -6 -17Q1 -13 2 -4Q4 -18 11 -21Q5 -13 4 0','#092d2c'),.5+(i*17%10)*.08))+'</g>');
  }

  function fireflies(w) {
    return reeds(w)+repeat(Math.round(w/15),i=>{
      const x=(i*73.8+18)%w;
      const y=10+(i*17)%26;
      const light=dot(0,0,7,'url(#light)')+dot(0,0,1.05,'#ffffde');
      const reflection=line('M-2 0H3 M-1 1.7H1.5 M0 3H.7','#effb9399',.7);
      const twinkle=animate(drift(group(x,y,light,.5+i%4*.19),6,-4,3700+280*i,i*490)
        +group(x,38+(i%4),reflection),{opacity:[.04,.95,.12,.6,.04]},3500+i%5*650,-i*1234);
      return twinkle;
    });
  }

  function tanabata(w) {
    const galaxy=repeat(230,i=>dot((i*43.78)%w,(i*43.78%w)*.13+Math.sin(i*15)*5-(w-260)*.06,.26+i%5*.10,'#fff6'));
    const bamboo=line('M0 45Q23 8 61 5M19 23L57 20M35 12L24 3','#1a7766',1.8)
      +repeat(10,i=>group([10,16,23,26,34,42,46,51,56,60][i], [30,24,21,4,13,20,9,20,6,5][i],
        path(i%2?'M0 0Q5 -4 14 5Q6 6 0 0':'M0 0Q-7 4 -5 13Q1 6 0 0',i%2?'#2d9a80':'#196459')))
      +repeat(3,i=>group([18,37,54][i],[22,21,7][i],animate(
        line('M0 0V3','#fff9',.6)+path('M-2 3H2V15H-2Z',['#f5b15c','#f58798','#8bdfeb'][i]),
        {transform:['rotate(-10deg)','rotate(17deg)','rotate(-10deg)']},3000+500*i,-800*i)));
    const shooting=animate(line('M0 0L18 -7','#fffd',.8)+dot(0,0,1,white),
      {transform:['translate(0,0)','translate(-58px,23px)','translate(-58px,23px)'],opacity:[0,1,0],offset:[0,.07,.1]},9200,0);
    return galaxy
      +group(w*.02,0,bamboo)+`<g transform="translate(${w*.98} 6) scale(-.9 .9)">${bamboo}</g>`
      +group(w*.43,11,glow(star)) +group(w*.6,21,glow(star,1200))+group(w*.74,2,shooting);
  }



  function fireworks(w) {
    return repeat(Math.ceil(w/7),i=>group(i*7,36,
      path('M0 0V-4L3 -6L7 -4V0Z','#091523')
      +dot(2,-2,.72,i%3?'#ffda90':'#ff9473')
      +line('M1 2H3M2 4H5','#ffc37799',.6),.72+(i*3%7)*.08));
  }

  // 背景は静止画のまま、打ち上げと水面の光だけを描く。
  function showFireworks(target,w) {
    const canvas=document.createElement('canvas');
    canvas.width=w*2;
    canvas.height=96;
    canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%';
    target.append(canvas);
    const c=canvas.getContext('2d');
    c.scale(2,2);
    c.globalCompositeOperation='lighter';
    const colors=['#ffbe64','#f96376','#69c9ff','#ac83ff','#ffe6a4'];
    // 開花時刻、水平位置、高さ、半径、色
    const schedule=[
      [0,.34,16,16,0],[.55,.68,21,12,2],[3.8,.55,15,15,1],[5,.22,20,10,3],
      [6.4,.74,17,14,4],[9,.45,14,15,2],[9.3,.6,21,9,1],
      [12,.27,21,9,1],[12.3,.72,21,10,2],[12.8,.49,15,16,0],
      [14,.18,17,12,4],[14.3,.83,19,11,3],[14.65,.55,16,17,4]
    ];
    const beams=Array.from({length:76},(_,i)=>{
      const a=i*2.39996;
      const length=.55+.45*Math.sin(i*25.7)**2;
      return [Math.cos(a)*length,Math.sin(a)*length];
    });
    function halo(x,y,r,color,alpha) {
      const light=c.createRadialGradient(x,y,0,x,y,r);
      light.addColorStop(0,color);
      light.addColorStop(1,'transparent');
      c.globalAlpha=alpha;
      c.fillStyle=light;
      c.fillRect(x-r,y-r,r*2,r*2);
    }
    function burst(x,y,r,color,t) {
      c.fillStyle=color;
      if(t<0) {
        for(let i=0;i<14;i++){
          c.globalAlpha=(14-i)/14;
          c.fillRect(x-1.8*t,y+(35-y)*(t-i*.014)**2,1,.95);
        }
        return;
      }
      const fade=Math.max(0,1-t/2.8);
      halo(x+t*2,y,r*1.6,color,.25*fade);
      halo(x,y,6,color,Math.max(0,1-t*3));
      const radius=time=>r*(1-Math.exp(-time*3.2));
      c.strokeStyle=color;
      for(let j=0;j<beams.length;j++){
        const [dx,dy]=beams[j];
        const age=Math.max(0,t-j%6*.013);
        const size=radius(age);
        const px=x+size*dx+age*.6;
        const py=y+size*dy+age*age*1.65;
        if(py>35) continue;
        c.globalAlpha=fade*(.74+.26*Math.sin(t*16+j));
        c.lineWidth=.72;
        c.beginPath();
        c.moveTo(px,py);
        const past=Math.max(0,age-.32);
        c.lineTo(x+radius(past)*dx+past*.6,y+radius(past)*dy+past*past*1.65);
        c.stroke();
        c.fillStyle=j%3?color:'#fff7db';
        c.fillRect(px-.5,py-.5,1.1,1.1);
      }
      c.fillStyle=color;
      for(let k=0;k<42;k++){
        c.globalAlpha=fade*(.12+.22*Math.sin(k+t*6)**2);
        c.fillRect(x+Math.sin(6*t+k*45)*r*.47,36.5+k%13*.84,2+k%6,.6);
      }
    }
    let clock=0,last=0,frame;
    function paint() {
      c.clearRect(0,0,w,48);
      for(const [when,fraction,y,r,color] of schedule) {
        const age=(clock+19.64-when)%18-1;
        if(age<2.8) burst(fraction*w,y,r,colors[color],age);
      }
    }
    function tick(now) {
      if(!last) last=now;
      if(now-last>=30){
        clock+=(now-last)/1000;
        last=now;
        paint();
      }
      frame=requestAnimationFrame(tick);
    }
    paint();
    return playing=>{
      cancelAnimationFrame(frame);
      last=0;
      if(playing) frame=requestAnimationFrame(tick);
    };
  }



  const months = [fuji,plum,hina,showers,carp,fireflies,tanabata,fireworks,moon,meadow,showers,christmas];
  const names = ['初日の出','梅とメジロ','ひな祭り','桜吹雪','こいのぼり','蛍の夜','七夕','水辺の花火大会','月見','赤とんぼ','紅葉','クリスマス'];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const japan=new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',year:'numeric',month:'numeric',day:'numeric'});
  const today=()=>japan.format(new Date());
  const thisMonth=()=>Number(today().split('/')[1]);

  function render(target,m,w) {
    motion.length=0;
    const art=scenery(m,w);
    const id=target.id;
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 ${w} 48" style="display:block" aria-hidden="true">${art}</svg>`;
    target.innerHTML=svg.replaceAll('id="','id="'+id+'-').replaceAll('url(#','url(#'+id+'-');
    const animations=Array.from(target.querySelectorAll('[data-motion]'),el=>{
      const {frames,duration,delay,easing}=motion[el.dataset.motion];
      return el.animate(frames,{duration,delay,easing,iterations:Infinity});
    });
    const canvasControl=m===8 ? showFireworks(target,w) : null;
    return play=>{
      const active=play && !document.hidden && !reduced.matches;
      animations.forEach(a=>active?a.play():a.pause());
      canvasControl?.(active);
    };
  }

  // 種別の配色。
  // 横から見た遊泳姿。頭は右、上翅の先は左。上翅と前胸は別々に彩色する。
  const species = [
    {
      id: 'nami', name: 'ゲンゴロウ',
      shell: ['#849363','#4c6441','#243322','#101c18'],
      trim: '#f9e4a2', belly: ['#543218','#f6cd80','#bc8045','#532f1b'],
      wing: 'M21 29C33 17 51 12 69 17L68 32Q43 32 21 29Z',
      markings: 'M22 29C31 29 44 27 55 27.6L69 28.6L68 31.8C52 30.4 40 31.7 22 29Z',
      collar: 'M69 28.7L83 30.4L82 33.1L68 31.7Z'
    },
    {
      id: 'shima', name: 'シマゲンゴロウ',
      shell: ['#484652','#24232e','#0e1019','#09080e'],
      trim: '#ffeaac', height: 1.07,
      wing: 'M21 29C29 19 51 11 69 16.6L68 32C54 32 33 32 21 29Z',
      markings: 'M24 29C38 25 55 23 66 23L65 26.2C54 25.4 39 26.2 24 29Z M24 29Q51 27.3 66 28.7L66 30.6Q42 29.8 24 29Z M65 17.8C62 17.2 59.5 18.2 60.3 19.7C61.6 21 65.2 20.4 65 17.8Z',
      collar: 'M68 22Q76 21 84 28L82 33L68 31Z'
    },
    {
      id: 'suji', name: 'スジゲンゴロウ',
      shell: ['#514237','#292525','#120f11','#0a0a0c'],
      trim: '#edaf55',
      wing: 'M21 29C36 17 51 13 69 16.8L68 32Q35 32 21 29Z',
      markings: 'M25 29C38 24 55 20.6 67 21.3L66 24.2C53 23.6 36 26 25 29Z M24 29Q46 28 68 29L68 30Q43 29 24 29Z',
      collar: 'M68 21.5Q77 22 84 29L82 33L68 31.4Z'
    },
    {
      id: 'shapu', name: 'シャープゲンゴロウモドキ',
      shell: ['#795738','#58402b','#332721','#160e0c'],
      trim: '#cb9143', height: .95,
      wing: 'M20 29C29 17 45 13 69 17.2L68 32C57 32 36 32 20 29Z',
      markings: 'M21 29C33 27.5 54 28.6 69 29.3L68 31Q34 29.5 21 29Z',
      collar: 'M68 29L83 30L82 33L68 31.5Z'
    },
    {
      id: 'monji', name: 'オオイチモンジシマゲンゴロウ',
      shell: ['#705444','#302220','#181415','#130e0e'],
      trim: '#edb662', height: 1.12,
      wing: 'M21 29C31 15 49 11 69 16L68 32Q36 32 21 29Z',
      // 肩の弓状の帯、翅端側で折り返す帯、側縁の順。
      markings: 'M66 16Q62 16.3 60 16.3C64 17.2 64 20.2 61 23.6L59 25.7L62 25Q66 22 65 19L67 18Z'
        +' M23 28.8Q32 28.6 39.7 28.35L38.5 26.5Q38.2 24.9 37.1 25.1L31.2 26.8L30 28.4L26 27.1L29 24.3L29.7 25.5L37 22.8Q40 22.1 41 24.6L44 28.25'
        +' Q51 28.1 58 28L63 27.8Q68 27 66 22L68.5 22L68.5 31Q40 31 23 28.8Z',
      stripes: 'M63 16.9Q50 14.7 36 20.4 M63.4 19.6Q52 17 39.5 21.2 M62.8 22.1Q53 20 44 22.1 M61.5 24Q54 22.6 48.2 23.9 M59.8 25.5L50 25.8',
      collar: 'M69 18Q78 18 84 26L82 32L68 31L69 28Q79 31 78 27Q77 24 69 24Z'
    },
    {
      id: 'fuchitori', name: 'フチトリゲンゴロウ',
      shell: ['#638789','#315c5b','#243637','#141523'],
      trim: '#ffc159', belly: ['#0d0a0c','#241416','#110c0e'],
      wing: 'M21 29C32 16 51 11.6 69 16.6L68 32Q37 33 21 29Z',
      // 上翅端の返し。帯の背側が前方へ突き出し、その直下に暗い切れ込みが残る。
      markings: 'M24 28.3L33.1 25.5Q32 27.2 29.8 28.2C44 26.9 54 27 69 28.3L68 31.6C51 29.8 39 31.3 24 28.3Z',
      collar: 'M68 28.4Q76 29.1 83 29.3L82 32.9L68 31.7Z'
    }
  ];

  function beetle(index) {
    const s = species[index];
    const key = 'moving-' + s.id;
    const paint = name => 'url(#' + key + name + ')';
    const dark = '#0a0b10';
    const belly = s.belly || ['#160f0b','#966136','#60361c','#180f0d'];
    const legPalette = {
      fuchitori: ['#19121b','#631f19','#31161b','#160f15','#07080b'],
      suji: ['#161112','#682d1d','#261312','#161217','#141014'],
      shapu: ['#483322','#bc824d','#64301c','#351915','#130c10'],
      monji: ['#351d12','#ce9145','#753821','#421e15','#1e1010']
    };
    const defs = '<defs>'
      + gradient(key+'shell',s.shell)
      + gradient(key+'belly',belly)
      + gradient(key+'leg',legPalette[s.id] || ['#1a1313','#80492b','#532311','#1c1010','#100f12'])
      + gradient(key+'gold',[s.trim,'#fff3c9',s.trim])
      + gradient(key+'eye',['#b7caca','#394448','#100e14','#16131d'])
      + '<radialGradient id="'+key+'glint"><stop stop-color="#fff" stop-opacity=".78"/><stop offset="1" stop-color="#c7e5ff" stop-opacity="0"/></radialGradient>'
      + '<clipPath id="'+key+'wing">'+path(s.wing,white)+'</clipPath></defs>';
    const glint = (x,y,rx,ry,angle) =>
      '<ellipse transform="translate('+x+' '+y+') rotate('+angle+')" rx="'+rx+'" ry="'+ry+'" fill="'+paint('glint')+'"/>';
    const grooves = s.id==='shapu' ? repeat(6,i=>
      line('M27 28Q43 '+(8+i*4)+' 66 '+(17+i*2),'#100c09a8',.76)
      +line('M29 28Q43 '+(9+i*4)+' 66 '+(17.5+i*2),'#ffd19a44',.4)) : '';
    const back = '<g clip-path="'+paint('wing')+'">'
      +path(s.wing,paint('shell'))+grooves
      +path('M21 28Q42 10 72 21L72 13L37 10Z','#cffaff19')
      +path(s.markings,paint('gold'))
      +(s.stripes ? line(s.stripes,s.trim,.57) : '')
      +glint(54,19,13,2.1,-6)+glint(59,18.5,4,.68,-3)
      +line('M30 23Q44 14 60 15.7','#d7f3ff66',.45)
      +line('M22 29Q40 32 68 31.9','#0b1216',1.15)+'</g>';
    const thorax = path('M68.2 16.6Q79 19 86 26L82 33L67.8 32Q70 23 68.2 16.6',paint('shell'))
      +path(s.collar,paint('gold'))+glint(75,22,6,1.4,26)
      +line('M68.5 16.8Q70 23 68 32','#0c1016c9',.8)
      +line('M69.4 18Q70.8 25 69 30','#f2ceaa44',.32);
    const abdomen = path('M21 29C37 43 63 46 89 36L88 30Z',dark)
      +path('M24 30C40 42 64 45 85 36L85 32Z',paint('belly'))
      +repeat(5,i=>line('M'+(29+i*5)+' 30q0 2 '+(2-i*1.54)+' '+[4,6,7,8,9][i],dark,.95))
      +path('M55 31L68 32Q62 39 52 41Q57 36 55 31M69 32L81 33L73 39L66 41Z','#100d10d6')
      +line('M34 36Q48 43 64 41','#ffffff28',.68);
    const head = path('M83 24C89 24 95 29 96 34L94 37L82 37Q80 31 83 24',paint('shell'))
      +path('M92 33L96 33L95 36L91 36Z',s.trim)
      +path('M83 33C83 27 89 26 90 29Q92 33 87 36L83 36Z',dark)
      +path('M83.8 33C84 27 89 27 89.6 29.5Q90 33 86 35L84 35Z',paint('eye'))
      +glint(86.7,29.7,3,.9,-36)
      +line('M93 36Q103 32 111 35M92 37Q103 37 108 43','#936435',.52)
      +repeat(7,i=>dot(95+i*2.4,35.3-i*.7+.1*i*i,.33,'#7b4427'))
      +line('M93 36.4l4 2 2 2M92 37l1 3 2 1','#5a331d',.98);
    const front = path('M82 35L78 41L85 45L90 43L85 43L82 40L86 36M71 37L66 43L56 44L52 42L56 46L68 45L76 37',paint('leg'))
      +line('M80 41L85 44L90 43M68 43L58 45','#b37840',.64)
      +line('M89 43l3 -1M53 43l-3 -3','#311c14',.66);

    // 股節、脛節と扁平な跗節。回収時は先の節を折りたたむ。
    const femur = path('M2 -1Q0 -5 -6 -4L-17 -2L-17 1Q-3 5 2 -1',paint('leg'))
      +line('M-13 -1.8Q-6 -4 -2 -2','#fef1cf77',.5);
    const tibia = path('M-15 -2L-29 -2.7L-30 2.6L-15 1Z',paint('leg'))
      +line('M-17 -1.5L-28 -2','#d49552',.6)
      +line('M-27 1L-34 4M-27 2L-31 5','#693922',.8);
    const foot = path('M0 -2.7Q-12 -2 -23 2Q-13 3 0 2.6Z',dark)
      +repeat(23,i=>line('M'+(-i*.9)+' 1.9q-2 2 -5 '+(1+Math.sin(i*.138)*3.3),'#422919bf',.33))
      +repeat(5,i=>line('M'+(-i*4)+' '+(-2+i*.7)+'l-1 '+(4-i*.55),'#bd956e99',.6))
      +line('M-1 -2Q-10 -2 -21 1','#b5c2c4aa',.66);
    const reach = {shapu:1.05, shima:.85, suji:.88, monji:.93};
    const leg = '<g transform="translate(55 35) scale('+(reach[s.id]||1)+' 1)"><g class="oar">'+femur+tibia
      +'<g transform="translate(-28 0)"><g class="foot">'+foot+'</g></g></g></g>';
    return '<svg viewBox="0 0 112 66" aria-hidden="true">'+defs+
      '<g transform="translate(0 30) scale(1 '+(s.height||1)+') translate(0 -30)">'+
      abdomen+path('M67 17L69 17L72 31H66Z',dark)+back+thorax+head+front+leg+'</g></svg>';
  }

  // 季節は日本時間。記録は同じブラウザの中に保存する。
  const prefix='ocha.encounters.v1.';
  const memory=new Map();
  let temporary=false;
  function read(key,session=false) {
    try {
      const data=(session?sessionStorage:localStorage).getItem(prefix+key);
      if(data) return JSON.parse(data);
    } catch { temporary=true; }
    return memory.get(key);
  }
  function save(key,value,session=false) {
    memory.set(key,value);
    try { (session?sessionStorage:localStorage).setItem(prefix+key,JSON.stringify(value)); }
    catch { temporary=true; }
  }
  function visit(m) {
    if(!read('month'+m)) save('month'+m,today());
  }

  const wrap=document.createElement('div');
  wrap.id='ocha-season';
  wrap.innerHTML=`<button type="button" aria-label="獲得した背景を開く" aria-haspopup="dialog" class="open-log">
    <span id="ocha-view"></span>
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
      <path d="M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20"/>
      <path d="M5 9L9 10M5 12L9 13M15 10L19 9M15 13L19 12"/>
    </svg></button>
    <span class="swimmer" aria-hidden="true" hidden></span>`;
  bar.append(wrap);
  const opener=wrap.querySelector('.open-log');
  const scene=wrap.querySelector('#ocha-view');
  const bug=wrap.querySelector('.swimmer');
  const book=document.createElement('dialog');
  book.id='ocha-book';
  book.setAttribute('aria-labelledby','ocha-title');
  document.body.append(book);

  let mainMotion,previewMotion;
  function sync() {
    const active=!book.open && !document.hidden && !wrap.hidden;
    if(!bug.hidden && !reduced.matches && swim) {
      for(const animation of [swim,...legs]) active?animation.play():animation.pause();
    }
    mainMotion?.(active);
    previewMotion?.(book.open);
  }
  function preview(m) {
    if(!read('month'+m)) return;
    previewMotion?.(false);
    const stage=book.querySelector('#ocha-replay');
    previewMotion=render(stage,m,280);
    book.querySelector('.caption').textContent=m+'月　'+names[m-1]+'　｜　初訪問 '+read('month'+m);
    for(const button of book.querySelectorAll('[data-month]')) {
      button.setAttribute('aria-pressed',Number(button.dataset.month)===m);
    }
    sync();
  }

  function openBook() {
    const current=thisMonth();
    visit(current);
    const dates=names.map((_,i)=>read('month'+(i+1)));
    book.innerHTML=`<div class="book-head"><h2 id="ocha-title">獲得した背景 <small>${dates.filter(Boolean).length} / 12</small></h2><form method="dialog"><button aria-label="閉じる" autofocus>×</button></form></div>
      <div class="book-body">
        <div id="ocha-replay"></div><p class="caption" aria-live="polite"></p>
        <div class="calendar">${dates.map((d,i)=>`<button data-month="${i+1}" ${d?'':'disabled'} aria-label="${i+1}月 ${d?names[i]:'未訪問'}">${i+1}月</button>`).join('')}</div>
        <p>${temporary?'このページを閉じると記録が消えることがあります。':'記録はこのブラウザに保存されます。'}</p>
      </div>`;
    book.showModal();
    book.scrollTop=0;
    preview(current);
  }
  opener.addEventListener('click',openBook);
  book.addEventListener('click',e=>{
    const month=e.target.closest('[data-month]');
    if(month) preview(Number(month.dataset.month));
    if(e.target===book) {
      const box=book.getBoundingClientRect();
      if(e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) book.close();
    }
  });
  book.addEventListener('close',()=>{
    previewMotion?.(false);
    previewMotion=null;
    if(!book.open) book.replaceChildren();
    sync();
  });


  const style=document.createElement('style');
  style.textContent=`
    #ocha-season{position:absolute;z-index:1;height:44px;user-select:none}
    #ocha-season button,#ocha-book button{appearance:none;font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0;margin:0;touch-action:manipulation}
    #ocha-season .open-log{display:grid;grid-template-columns:1fr 26px;width:100%;height:100%;align-items:center;color:#365d55}
    #ocha-season .open-log>svg{width:18px;margin-left:auto}
    #ocha-view,#ocha-replay{display:block;position:relative;overflow:hidden}
    #ocha-view{-webkit-mask-image:linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent);mask-image:linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent)}
    #ocha-season .swimmer{pointer-events:none;position:absolute;top:0;left:0;width:44px;height:44px;filter:drop-shadow(0 0 .5px #c1ecf4)}
    #ocha-season .swimmer[hidden]{display:none}
    #ocha-season .swimmer svg{display:block;position:absolute;left:0;right:0;margin:auto;pointer-events:none}
    #ocha-book{margin:auto;box-sizing:border-box;border:0;border-radius:20px;padding:0;background:#faf9f4;color:#193e38;width:min(94vw,510px);max-height:86vh;max-height:86dvh;overscroll-behavior:contain;font:14px/1.6 system-ui;box-shadow:0 20px 70px #00251f35}
    #ocha-book::backdrop{background:#0c292768}
    #ocha-book .book-head{position:sticky;top:0;background:#faf9f4;display:flex;align-items:center;justify-content:space-between;padding:8px 10px 4px 20px;z-index:1}
    #ocha-book h2{font:bold 21px system-ui;margin:0;letter-spacing:.06em}
    #ocha-book form{margin:0}
    #ocha-book form button{width:44px;height:44px;font-size:25px}
    #ocha-book .book-body{padding:0 18px 20px}
    #ocha-book small{font:12px system-ui;color:#526f67}
    #ocha-replay{aspect-ratio:280/48;border-radius:9px}
    #ocha-book p{font:12px/1.7 system-ui;color:#52645e;margin:6px 0 0}
    #ocha-book .calendar{display:grid;grid-template-columns:repeat(6,1fr);gap:5px;margin:12px 0 10px}
    #ocha-book .calendar button{border-radius:8px;background:#deebe3;min-height:42px;font-size:13px}
    #ocha-book .calendar button:disabled{background:#efeee8;color:#888e88;cursor:default}
    #ocha-book button[aria-pressed=true]{background:#24584f;color:white}
  `;
  document.head.append(style);

  const randomWait=()=>55+Math.floor(Math.random()*31);
  let clock=read('clock',true)||{remaining:randomWait()-25};
  let swim;
  let legs=[];
  function hideBug() {
    swim?.cancel();
    legs.forEach(a=>a.cancel());
    legs=[];
    bug.hidden=true;
    bug.replaceChildren();
  }
  function showBug() {
    hideBug();
    bug.innerHTML=beetle(clock.type);
    bug.hidden=false;
    const h=scene.getBoundingClientRect().height;
    const length=Math.min(21,h*.45);
    const graphic=bug.querySelector('svg');
    graphic.style.width=length+'px';
    graphic.style.top=(22+h*.366-length*33/112)+'px';
    const distance=Math.max(0,scene.clientWidth-44);
    bug.style.left=reduced.matches?distance/2+'px':'0';
    if(reduced.matches) return;

    // 水中の高さに合わせ、脚をかいたあと惰性で進む。
    const frames=[{transform:'translateX(0)',opacity:0,offset:0}];
    const strokes=14;
    const duration=20000;
    for(let i=0;i<strokes;i++) {
      for(const phase of [.25,1]) {
        const progress=(i+phase)/strokes;
        const x=distance*(i+(phase===1?1:.41))/strokes;
        frames.push({
          offset:progress,
          transform:'translateX('+x+'px)',
          opacity:progress===1?0:1,
          easing:phase===1?'ease-in':'cubic-bezier(.2,.44,.58,.88)'
        });
      }
    }
    swim=bug.animate(frames,{duration,fill:'both'});
    swim.currentTime=(20-clock.remaining)*1000;
    const leg=bug.querySelector('.oar');
    const foot=bug.querySelector('.foot');
    leg.style.transformOrigin=foot.style.transformOrigin='0 0';
    legs=[
      leg.animate([
        {transform:'rotate(-22deg) scaleX(.64)'},
        {transform:'rotate(4deg) scaleX(1)',offset:.23},
        {transform:'rotate(1deg) scaleX(1)',offset:.72},
        {transform:'rotate(-22deg) scaleX(.64)'}
      ],{duration:duration/strokes,easing:'ease-in-out',iterations:Infinity}),
      foot.animate([
        {transform:'rotate(-12deg) scaleX(.6)'},
        {transform:'rotate(3deg)',offset:.25},
        {transform:'rotate(2deg)',offset:.69},
        {transform:'rotate(16deg) scaleX(.55)',offset:.9},
        {transform:'rotate(-12deg) scaleX(.6)'}
      ],{duration:duration/strokes,easing:'ease-in-out',iterations:Infinity}),
      graphic.animate([0,1,2,3,4,5,6,7,8].map(i=>({
        transform:'translateY('+h*.018*Math.sin(i*Math.PI/2)+'px) rotate('+4*Math.cos(i*Math.PI/2)+'deg)'
      })),{duration,fill:'both'})
    ];
    for(const a of legs) a.currentTime=swim.currentTime;
  }
  function next() {
    hideBug();
    clock={remaining:randomWait(),previous:clock.type};
    save('clock',clock,true);
  }
  let previous;
  function draw() {
    const bounds=bar.getBoundingClientRect();
    const text=document.createRange();
    text.selectNodeContents(brand);
    const logo=text.getBoundingClientRect();
    const middle=logo.top+logo.height/2;
    let end=bounds.right-parseFloat(getComputedStyle(bar).paddingRight);
    for(const child of bar.children) {
      if(child===wrap || child===brand) continue;
      const box=child.getBoundingClientRect();
      if(box.top<middle && box.bottom>middle && box.left>=logo.right) end=Math.min(end,box.left);
    }
    const space=end-logo.right;
    const width=Math.min(460,Math.floor(space-12));
    wrap.hidden=width<72;
    const m=thisMonth();
    visit(m);
    if(wrap.hidden) {
      previous=null;
      mainMotion?.(false);
      hideBug();
      return;
    }
    wrap.style.left=logo.right-bounds.left+(space-width)/2+'px';
    wrap.style.top=middle-bounds.top-22+'px';
    wrap.style.width=width+'px';
    const key=m+'-'+width;
    if(previous===key) return;
    previous=key;
    const w=width-26;
    scene.style.height=Math.min(48,w*48/154)+'px';
    mainMotion?.(false);
    mainMotion=render(scene,m,Math.max(154,w));
    if(clock.type!==undefined) showBug();
    sync();
  }
  function resume() {
    if(!document.hidden) draw();
    sync();
  }
  function persist() {save('clock',clock,true)}
  const observer=new ResizeObserver(draw);
  for(const item of bar.querySelectorAll('.brand,.catalog-link,.global-nav')) observer.observe(item);
  observer.observe(bar);
  document.fonts.ready.then(draw);
  reduced.addEventListener('change',()=>{previous=null;draw()});
  window.addEventListener('pagehide',persist);
  window.addEventListener('pageshow',e=>{
    if(e.persisted) {
      clock=read('clock',true)||clock;
      hideBug();
      previous=null;
    }
    resume();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) persist();
    resume();
  });
  setInterval(()=>{
    if(document.hidden) return;
    if(previous && !previous.startsWith(thisMonth()+'-')) draw();
    if(book.open || wrap.hidden) return;
    clock.remaining--;
    if(clock.remaining<=0) {
      if(clock.type!==undefined) return next();
      const choices=species.map((_,i)=>i).filter(i=>i!==clock.previous);
      clock={remaining:20,type:choices[Math.floor(Math.random()*choices.length)]};
      showBug();
      persist();
    }
  },1000);
  draw();
})();
