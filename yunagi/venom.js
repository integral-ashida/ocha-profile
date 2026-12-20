'use strict';
// 食卓の一口。歩行絵の髪・襟・袖・スカート・靴を別々に扱う。
// ゲーム時間で各コマを決め、再描画しても同じ滴、同じ姿勢になる。
const Venom=(()=>{
  const R=Math.round, F=Math.floor, abs=Math.abs, sin=Math.sin;
  const sat=z=>Math.max(0,Math.min(1,z));
  function ease(z,a,b){let u=sat((z-a)/(b-a));return u*u*(3-2*u)}
  function random(i){const q=sin(184*i+929.3)*74884.345;return q-F(q)}
  function tools(g){
    function b(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),w,h)}
    const d=(x,y,c)=>b(x,y,1,1,c);
    function mark(x,y,rows){
      for(let i=0;i<rows.length;i++)for(let k=0;k<rows[i].length;k++){
        const c=ink[rows[i][k]];if(c)d(x+k,y+i,c)
      }
    }
    function stroke(x,y,a,h,c,size=1){
      const n=Math.max(1,abs(a-x),abs(h-y));
      for(let i=0;i<=n;i++)b(x+i*(a-x)/n,y+i*(h-y)/n,size,size,c)
    }
    return {b,d,mark,stroke}
  }
  const ink={
    K:'#100911',X:'#2b111e',Q:'#4a1122',M:'#6e1628',R:'#992232',
    r:'#b54042',w:'#ed9e78',v:'#ffdec1',Y:'#fff2da',h:'#946347',
    S:'#eed0a8',s:'#da926e',a:'#7a3b35',k:'#462423',p:'#ae7760',
    t:'#311920',C:'#aa7661',m:'#92263b',c:'#69312a',A:'#6d2326'
  };
  // 擦ったところから色がにじむ。右目の反応は左より数コマ遅い。
  const stages=[
    ['.......','.......','.......','...a...','...M...'],
    ['.......','..p....','..a.a..','..MQr..','...R...'],
    ['.a....p','QXh...a','QKa..ps','aRQXXR.','.ssMr..'],
    ['.ah..ha','XKQapXQ','QKXrCKQ','rXQpRrs','aRKXKMw','.awRRa.'],
    ['.MM..pQ.','QXKXpQXQ','MKYKQKKX','QXKXrKYK','sQXXQXKX','wMRKKRMs','.srwrsw.'],
    ['.QMapar.','XXKXQXQQ','QKKXKKKX','MKYKKKKM','RXKXKKYK','rQQKKKXQ','srQXXQQs','psMrmrs.'],
    ['.aQ..Qa.','XXQMQXKX','QKKXQKKQ','XKKKKKKX','MKYKKKXQ','rKKKKKYR','MQXKKXXr','RsrMQQsw','aRMpsrp.'],
    ['.aQ..Qa.','QQXMMXXQ','XKKXXKKX','KKKKKKKQ','XKKKKKKX','MKKKKKKM','QXKKKKXR','pRQXQXQr','.asMwRsa']
  ];
  // 滴ごとに重さと粘りが違う。途中で切れた滴はそのまま足元へ。
  function runs(q,u,lean,dy){
    const {b,d}=q;
    for(let i=0;i<8;i++){
      const start=[.429,.367,.471,.318,.454,.413,.469,.448][i],n=ease(u,start,start+.138);
      if(!n||u>.705)continue;
      const a=i-4,off=(i%3)-1,x=a+lean,y=-16+dy;
      const l=R(n*(4+random(i)*10)*(1-ease(u,.551,.699)));
      for(let j=0;j<l;j++){
        const drift=j>3?off:0;
        d(x+drift,y+j,(j===l-1?ink.r:j>l-3?ink.R:i&1?ink.Q:ink.M));
        if(j===2&&l>5)d(x+off,y+j,ink.R)
      }
      if(l>3&&i%2===0)d(x+off,y+l-2,i===2?ink.s:ink.r);
      const t=sat((u-start-.09)/.086);
      if(t&&t<1)b(x+off,y+R(l+(1-y-l)*t*t),1,2,ink.R)
    }
  }
  function puddle(q,u){
    const {b,d}=q,m=ease(u,.455,.706),k=ease(u,.639,.903);
    if(m>0){
      for(let i=0;i<19;i++){
        const s=ease(u,.47+i*.007,.64+i*.007);
        if(s)d(R((random(i+80)-.43)*14*s),R(4*random(i-67)*s),i%3===0?ink.R:ink.Q)
      }
    }
    if(k>0){
      // 乾きかけた端は床板の継ぎ目を伝う。
      for(let y=-6;y<=6;y++){
        const f=1-Math.pow(abs(y)/7,1.8);
        const x=-R(17*k*f+random(y+37)*2),end=R(k*f*14+random(y+657)*2);
        const len=end-x;
        if(len<2)continue;
        b(x,3+y,len,1,'#160919');
        b(x,4+y,len-1,1,y<5?'#420d20':'#300f1c');
        if(y===3||y===5)b(x+3,3+y,Math.max(1,R((len-4)*.71)),1,'#5e1024')
      }
      for(let i=0;i<34;i++){
        let x=R((random(i+27)-.535)*k*36),y=R(2+random(i+1033)*k*9);
        b(x,y,i%3?1:3,1,i%4?'#63172c':'#921a2f')
      }
      b(-R(21*k),7,R(13*k),1,ink.Q);
      b(-R(18*k),7,R(4*k),1,ink.M);
      b(7,9,R(16*k),1,ink.Q)
    }
  }
  function arm(q,start,end,clutch=false){
    const {stroke,b,d}=q,[x,y]=start,[a,f]=end;
    const c=R((x+a)/2)+(clutch?2:1),z=R((y+f)/2)+(clutch?3:0);
    for(const [offset,size,color] of [[-1,4,ink.k],[0,2,ink.s]]){
      stroke(x+offset,y+offset,c+offset,z+offset,color,size);
      stroke(c+offset,z+offset,a+offset,f+offset,color,size)
    }
    stroke(c,z,a,f,ink.S);b(a,f,2,2,'#fac49f');d(a,f,ink.v)
  }
  const heads=new WeakMap();
  function skull(g,eyes,u,fall){
    let h=heads.get(g.canvas);
    if(!h){
      const can=g.canvas.ownerDocument?.createElement('canvas')||new g.canvas.constructor(20,18);
      can.width=20;can.height=18;
      h=can.getContext('2d');h.imageSmoothingEnabled=false;h.translate(10,17);
      heads.set(g.canvas,h)
    }
    h.clearRect(-10,-17,20,18);h.drawImage(eyes,38,0,20,18,-10,-17,20,18);
    const {b,d,mark}=tools(h);
    if(u<.285){
      if(u>.136&&u<.201){
        for(let x of [-3,2]){b(x,-5,1,2,'#ebb191');b(x-1,-4,2,1,ink.k)}
      }
      if(u>.1&&u<.179)d(0,-2,ink.a)
    }else{
      const stage=[.282,.311,.366,.405,.442,.491,.539,.604].filter(v=>v<=u).length-1;
      const j=Math.max(0,stage);
      if(j===0&&u<.306){d(-3,-4,ink.Y);d(2,-4,ink.Y)}
      mark(j<4?-3:-4,j<4?-5:-7,stages[j]);
      if(j===7&&u>.628&&u<.67)d(-1,-3,ink.Y)
    }
    if(fall>=.48){
      b(-6,-10,2,2,'#71412c');b(-4,-9,1,1,'#5c3827')
    }
    g.drawImage(h.canvas,-10,-17)
  }
  function girl(g,img,f,q,flip){
    const {b,d,mark}=q,u=f.u;
    const bend=ease(u,.51,.633),drop=ease(u,.616,.681),nap=ease(u,.68,.719);
    // 一歩さがり、両ひざが先に床を打つ。
    g.save();g.translate(0,R(3*ease(u,.276,.347)+2*bend));
    if(flip&&u>.617)g.scale(-1,1);
    b(-8,-1,17,2,'#09081496');b(-6,-2,12,4,'#130a17ac');
    puddle(q,u);
    const chip=(tx,ty,w,h,x,y)=>g.drawImage(img.akari,32+tx,ty,w,h,x,y,w,h);
    if(u<.033){
      g.drawImage(img.akari,32,96,32,32,-16,-31,32,32);g.restore();return
    }
    if(u<.071){
      g.drawImage(img.akari,32,32,32,32,-16,-31,32,32);g.restore();return
    }
    const jitter=.285<u&&u<.313||.433<u&&u<.468||.54<u&&u<.561;
    const shake=jitter?(F(u*90)%2===0?-1:1):0;
    const slump=R(bend*4),pitch=R((bend-drop)*2),twist=R(7*drop);
    const off=R(1*ease(u,.287,.426)+pitch*.4);
    if(drop<.4){
      chip(11,26,10,5,-5,-5+R(bend*.8));
      if(bend>.5)chip(20,27,2,4,3,-4);
    }else{
      // 靴の裏。膝が折れ、片方だけ外を向く。
      b(6,-2,6,3,ink.k);b(7,-1,4,1,ink.S);b(9,-3,4,2,ink.a);
      b(10,-4,4,1,ink.K);d(13,-3,ink.v);
      b(3,1,8,3,ink.k);b(4,2,5,1,ink.s);b(7,2,4,2,ink.a);b(9,4,3,1,ink.S)
    }
    // 胸を押さえる右腕。つまんだ物は皿の色に合わせる。
    const hand=ease(u,.065,.14)*(1-ease(u,.183,.257));
    const reach=ease(u,.328,.362)*(1-ease(u,.546,.608));
    if(drop<.36){
      chip(11,17,10,4,off-5,-14+slump);
      chip(11,21,10,5,off-5,-10+slump);
      if(hand<.02)chip(9,19,4,6,off-7,-12+slump);
      else{
        b(-4,-12,3,3,ink.S);b(-5,-8,7,1,'#753333')
      }
      if(reach<.015)chip(19,19,4,6,off+3,-12+slump)
    }else{
      mark(-4,-6,[
        '...ttttttttt','..tpsvpaMrMt','..tSYSpMRrMat','.tsvwCprarRAt','tsSSpppraRrRt',
        'tsphcphrrraMat','tahapaMarrratt','ttttttttttttt'
      ]);
      arm(q,[2,0],[2,4])
    }
    const lean=off+shake-twist;
    const dy=slump+R(drop*7)+R(drop*3)-R(sin(nap*Math.PI));
    const neckY=-14+dy;
    g.save();g.translate(lean,neckY);g.rotate(drop*(-1.32)+R(bend*2)*(-.075));
    // 髪の輪郭と髪留めを残す。頭部の変化は、正面の小さな範囲に限定する。
    skull(g,img.akari,u,drop);
    g.restore();
    if(hand>0){
      const hx=R(-6+hand*4),hy=R(-12-hand*4);
      arm(q,[-4,-11],[hx,hy]);
      if(u<.151){
        const colors=[['#bd491f','#ffaf50'],['#774326','#daa05a'],['#326281','#c8e6ea']][f.plate]||[ink.a,ink.v];
        b(hx+1,hy-1,3,2,colors[0]);b(hx+1,hy-1,2,1,colors[1])
      }
    }
    runs(q,u,lean,dy);
    if(reach>0){
      arm(q,[off+3,-12+slump],[off+4-R(reach*4),-10+slump-R(reach*5)],true);
      if(u>.443&&u<.588){
        d(off+1,-15+slump,ink.M);d(off+2,-13+slump,ink.R);d(off+3,-12+slump,ink.M)
      }
    }
    if(drop>.47){
      let h=ease(u,.659,.815),a=-13-R(h*6),v=R(1+5*h-3*abs(sin(h*2*Math.PI))*(1-h));
      b(a,v,4,2,ink.X);b(a,v,3,1,'#d34137');d(a,v,'#ff9164');
      d(-12,5,'#9c283b')
    }
    g.restore()
  }
  // 口は小さく。目だけが、明莉の倒れた位置を見下ろす。
  function watcher(g,s,q,u,index,x){
    if(s.dusk.gone||s.dusk.pick===index||s.dusk.turned)return;
    const n=s.dusk.seats[index],a=x-(n===2?2:0),y=n===1?150:151;
    const {b,d}=q;
    if(u<.422)return;
    for(const side of [-1,1]){
      let xx=a+(n===2?2:3)*side;
      b(xx-1,y,3,2,ink.K);
      if(u>.477)d(xx,y+1,'#faddb5')
    }
    const bite=[.777,.86,.911].reduce((v,t)=>v+(u>t&&u<t+.037?1:0),0);
    const len=u<.56?0:1+R(ease(u,.66,.735)*2)-2*bite;
    if(!len)return;
    b(a-2,y+3,5,len,ink.K);
    b(a-1,y+2,3,1,ink.Q);d(a,y+3,ink.r);d(a+2,y+3,ink.M);
    if(u>.77)b(a-1,y+4,1,2+R(ease(u,.78,.89)*4),ink.M)
  }
  function paint(g,img,s,t){
    const f=s.fx;
    if(f?.kind!=='poison')return;
    const u=sat(f.u),p=s.kids[0],ix=f.plate||0,table=77+ix*77;
    const x=R(p.x),y=R(p.y);
    const q=tools(g);
    g.save();g.imageSmoothingEnabled=false;
    const tr=g.getTransform();
    // 元の歩行座標と食卓が一緒に画角に残るよう、カメラの中心を寄せる。
    const contact=ease(u,.031,.289),swallow=ease(u,.317,.446);
    const fade=ease(u,.684,.791),close=(contact*.62+swallow*.38);
    const zoom=1+close*2.74-.88*fade;
    const focusX=x+(table-x)*(.23+.20*fade);
    const focusY=y-18+5*swallow-fade*(23+Math.max(0,y-216)*.58);
    const px=R(208+(x+tr.e-208)*(1-contact)+(x-focusX)*zoom);
    const py=R(156+(y+tr.f-156)*(1-contact)+(y-focusY)*zoom*contact);
    const shock=sin(u*53)*3*(u>.43&&u<.477?1:0)+sin((u-.677)*78)*7*(u>.677&&u<.728?1-ease(u,.681,.728):0);
    const ox=px-R(x*zoom),oy=py-R(y*zoom)+R(shock);
    // 拡大する前に髪や頬を描いておく。１ドットの間に地の色が漏れないように。
    const dark=.1*contact+.19*swallow+.085*fade;
    q.b(-tr.e,-tr.f,416,312,'rgba(19,8,20,'+dark+')');
    watcher(g,s,q,u,ix,table);
    g.save();g.translate(x,y);
    girl(g,img,f,q,x-table>17);
    g.restore();
    g.setTransform(1,0,0,1,0,0);
    // 卓と人物の両方を同じ画角で寄る。
    g.drawImage(g.canvas,R(ox-tr.e*zoom),R(oy-tr.f*zoom),R(416*zoom),R(312*zoom));
    const v=g.createRadialGradient(208,144,29,208,144,240);
    const v1=contact*.6+swallow*.28;
    v.addColorStop(0,'#07040b00');v.addColorStop(.54,'rgba(19,3,17,'+(v1*.29)+')');
    v.addColorStop(1,'rgba(4,2,9,'+v1+')');
    q.b(0,0,416,312,v);
    if(u>.429&&u<.478)q.b(0,0,416,312,'rgba(111,0,6,'+(.26*(1-ease(u,.43,.478)))+')');
    g.restore()
  }
  return {paint}
})();
