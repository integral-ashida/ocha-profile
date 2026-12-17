// 月ごとの小景。高さ48の座標系で、ロゴと次の操作項目の間に描く。
(() => {
  const bar = document.querySelector('.site-header');
  const brand = bar.querySelector('.brand');
  const scene = document.createElement('div');
  scene.setAttribute('aria-hidden', 'true');
  scene.style.cssText = 'position:absolute;pointer-events:none;overflow:hidden;user-select:none';
  bar.append(scene);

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
    return path(`M0 40 Q${w*.23} 18 ${w*.48} 34 T${w} 24 V45 H0Z`, far)
      + path(`M0 30 Q${w*.27} 46 ${w*.55} 37 T${w} 35 V45 H0Z`, near);
  }
  function pine(x, y, height, color) {
    return group(x, y, line('M0 0V-6', '#725a42', 1.5)
      + path('M0 -24 L-5 -14 -2.8 -14 -7 -8 -4 -8 -9 -2 Q0 0 9 -2 L4 -8 7 -8 2.8 -14 5 -14Z',color)
      + path('M0 -24 L0 -2 -9 -2 -4 -8 -7 -8 -2.8 -14 -5 -14Z','#092f3826'), height/24);
  }

  function christmas(w) {
    const house = path('M-10 0V-11H8V0Z','#be6745')
      + path('M-13 -10L-3 -19H7L13 -10Z',ink)
      + path('M-10 0V-10L-3 -17L4 -10V0Z','#e39562')
      + line('M-12 -10L-3 -19L6 -10 M-3 -19H7L12 -11',white,2.2)
      + path('M-7 0V-7H-3V0 M0 -7H3V-3H0Z','#ffe498');
    const tree = pine(0, 0, 31, pineGreen) + glow(group(0,-31,star))
      + [[0,-23],[-3,-15],[4,-12],[1,-7],[-6,-5],[7,-5]].map(([x,y],i) =>
        glow(dot(x,y,1.35,[gold,'#f56c4d','#fff8cb'][i%3]), i*640)).join('');
    const forest = repeat(Math.floor(w/18), i =>
      pine(8+i*18,40,10+i*7%14,['#bdd7ce','#9fc4bd','#73a69c'][i%3]));

    const deer = path('M-9 -1Q-14 -6 -8 -4Q-5 -6 2 -4L6 -10L12 -8Q13 -5 8 -6L6 -1Q3 3 -6 1Z','#8d5131')
      + line('M6 -9L3 -14 M4 -12H1 M7 -9L7 -14 M7 -11L10 -14','#815136',1.25)
      + animate(line('M-6 0L-11 4H-14 M-4 1L-7 6 M4 0L10 1L12 4 M2 1L7 5','#80462b',1.45),
        {transform:['scaleX(1)','scaleX(.72)','scaleX(1)']}, 1050)
      + dot(12,-7,1.45,red) + dot(8,-8,.65,ink);
    const sleigh = dot(-7,-2,5.5,'#b37a47')
      + path('M-6 2 Q-6 -7 0 -7 Q5 -7 6 2Z',red)
      + dot(1,-8,3.6,'#ffcc9b')
      + path('M-3 -9 Q-4 -5 3 -3L5 -7L1 -6Z',white)
      + path('M-3 -10Q-4 -12 -8 -10Q-2 -19 4 -10Z',red)
      + dot(-8,-10,1.8,'#e0e8e7') + dot(2,-8,.55,ink) + line('M-3 -10H4',white,1.45)
      + path('M-14 -3Q-8 1 6 0L10 -4Q10 5 4 5H-9Z',red)
      + line('M-14 -3Q-7 1 6 0L10 -4M-7 5L-8 8 M3 5L2 8 M-12 8H6Q11 8 12 5','#d99938',1.3);
    const flight = line('M-11 -1Q0 3 15 -5','#a97744',.95)
      + group(-19,0,sleigh) + group(15,-3,deer)
      + repeat(5,i=>glow(dot(-37-i*4,2+i%3*2,1-i*.13,gold),i*370));
    const snow = repeat(Math.floor(w/11),i=> animate(dot(7+i*11,0,.75+i%3*.25,'#a1c8d6'),
      {transform:['translate(0,0)','translate(-9px,46px)'],opacity:[0,.9,.9,0]},4500+i%4*800,-i*1683,'linear'));

    return hills(w,'#e4eff2','#d5e5ed') + forest
      + path(`M0 38Q${w*.24} 45 ${w*.55} 39T${w} 37V46H0Z`,'#edf4f7')
      + group(w*.19,43,house,.9) + pine(w*.08,44,26,'#438577')
      + pine(w*.94,43,21,'#42897a') + group(w*.84,44,tree)
      + group(w*.32,11,glow(star,300),.72) + snow + cross(flight,w,22,14,3);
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
  function fireworks(w) {
    const bursts = [.24,.52,.76].map((x,i)=>{
      const rays = repeat(16,j=>`<g transform="rotate(${j*22.5})">${line('M0 -10V-14',j%2?gold:['#fa7a80','#94ddd9','#ead5fa'][i],1.4)}${dot(0,-17,.9,white)}</g>`);
      return group(w*x,19+i%2*6,animate(rays,
        {transform:['scale(.04)','scale(.78)','scale(1)','scale(1)'],opacity:[0,1,0,0],offset:[0,.18,.67,1]},4800,-(i*1600+900)),i%2?.7:1);
    }).join('');
    return path(`M0 46V9Q${w*.47} -6 ${w} 7V46Z`,'#244662')+bursts
      + path(`M0 39Q${w*.4} 33 ${w} 39V46H0Z`,'#397487')
      + repeat(10,i=>glow(group((i*43)%w,39+i%6,line('M0 0H9','#ffcc88')),i*544));
  }
  function moon(w) {
    const grass = repeat(10,i=>group((i<5?.1:.8)*w+i%5*6,44,
      line('M0 0Q0 -14 -6 -19','#b68d49')+line('M-6 -19L-11 -23','#e1b562',3),.65+i%3*.21));
    const rabbit = dot(0,-4,5,ink)+dot(5,-9,4,ink)+dot(-5,-5,1.7,ink)
      +line('M4 -11L1 -17 M6 -11L6 -18',ink,2.5)+dot(7,-10,.65,white);
    return dot(w*.59,17,13,'#ffcf63') + hills(w,'#a6c2bf','#547a75')
      + drift(grass,1,1,3700)+group(w*.45,41,rabbit);
  }
  const months = [fuji,plum,meadow,showers,carp,showers,meadow,fireworks,moon,meadow,showers,christmas];

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const monthInJapan = new Intl.DateTimeFormat('en-US', {timeZone:'Asia/Tokyo', month:'numeric'});
  const animations = [];
  let previous = '';
  function draw() {
    const bounds = bar.getBoundingClientRect();
    const text = document.createRange();
    text.selectNodeContents(brand);
    const logo = text.getBoundingClientRect();
    const middle = logo.top + logo.height/2;
    let end = bounds.right - parseFloat(getComputedStyle(bar).paddingRight);
    for (const child of bar.children) {
      if (child === scene || child === brand) continue;
      const box = child.getBoundingClientRect();
      if (box.top < middle && box.bottom > middle && box.left >= logo.right) {
        end = Math.min(end, box.left);
      }
    }
    const space = end - logo.right;
    const width = Math.min(420, Math.floor(space - 12));
    scene.hidden = width < 72;
    if (scene.hidden) return;
    const height = Math.min(48, width * 48 / 154);
    scene.style.left = (logo.right - bounds.left + (space-width)/2) + 'px';
    scene.style.top = (middle - bounds.top - height/2) + 'px';
    scene.style.width = width + 'px';
    scene.style.height = height + 'px';

    const month = Number(monthInJapan.format(new Date()));
    const key = [month, width, reduced.matches].join('-');
    if (previous === key) return;
    previous = key;
    motion.length = 0;
    animations.length = 0;
    const units = Math.max(154,width);
    const art = months[month-1](units,month);
    scene.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"
      viewBox="0 0 ${units} 48" style="display:block" focusable="false">
      <defs>
        <linearGradient id="season-fade">
          <stop stop-color="white" stop-opacity="0"/>
          <stop offset=".1" stop-color="white"/>
          <stop offset=".9" stop-color="white"/>
          <stop offset="1" stop-color="white" stop-opacity="0"/>
        </linearGradient>
        <mask id="season-edge"><rect width="${units}" height="48" fill="url(#season-fade)"/></mask>
      </defs>
      <g mask="url(#season-edge)">${art}</g>
    </svg>`;
    for (const element of scene.querySelectorAll('[data-motion]')) {
      const {frames, duration, delay, easing} = motion[element.dataset.motion];
      const animation = element.animate(frames, {duration, delay, easing, iterations:Infinity});
      animations.push(animation);
      if (reduced.matches || document.hidden) animation.pause();
    }
  }
  const observer = new ResizeObserver(draw);
  for (const item of bar.querySelectorAll('.brand, .catalog-link, .global-nav')) observer.observe(item);
  observer.observe(bar);
  document.fonts.ready.then(draw);
  reduced.addEventListener('change', draw);
  window.addEventListener('pageshow', draw);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) draw();
    for (const animation of animations) {
      if (document.hidden || reduced.matches) animation.pause();
      else animation.play();
    }
  });
  draw();
})();

