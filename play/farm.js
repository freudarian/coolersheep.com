import { pixels, surface } from './pixels.js?v=20261226.2';
import { landmarks } from './landmarks.js';

// Each farm is made of four repeating strips, painted once per level or resize.
const skies = [
  ['#429ee6','#8bdef7','#ffefc0', null],
  ['#539ed7','#ffe1a0','#fff3b9', null],
  ['#4ba2df','#97e7f2','#fff7cc', null],
  ['#51a7ed','#bbf0fa','#ffefbd', '#ff92a016'],
  ['#357fde','#80d7fd','#fdfdde', null],
  ['#418cde','#a0dfee','#ffeaad', '#f6952412'],
  ['#4967a3','#96aeca','#d5d9c3', '#2c427a59'],
  ['#5d85c8','#a9e3ff','#fff1bb', '#3463ae24'],
  ['#75539c','#fb9580','#ffe59a', '#84325855'],
  ['#10193e','#2f4388','#8196cc', '#101c5640'],
  ['#534d8b','#dfa1ba','#ffe1b2', '#67467b33'],
  ['#5277d5','#ffa58b','#fff7ad', '#ff773a26']
];

function barn({ rect, line, oval, random }) {
  // Corrugated silo, weather vane and the sunny and shaded sides of a gambrel roof.
  const cream = '#fff0bd', roof = '#3e4159', red = '#a73839';
  rect(29,-68,25,68,'#9093a0');
  rect(31,-67,16,67,'#cac5b4');
  rect(33,-67,5,67,'#f8eaca');
  for (let y=-62; y<0; y+=10) rect(29,y,25,1,'#737993');
  oval(41,-69,13,12,roof);
  oval(39,-69,10,11,'#626686');
  rect(27,-69,29,3,roof);
  rect(28,-69,19,1,'#dfd4bd');
  rect(-17,-86,2,18,roof);
  rect(-23,-84,14,1,roof);
  line(-22,-86,-22,-82,1,roof);
  line(-12,-86,-9,-84,1,roof);
  line(-12,-82,-9,-84,1,roof);
  rect(-21,-78,9,10,cream);
  rect(-19,-76,5,6,roof);
  line(-23,-78,-17,-82,2,red);
  line(-17,-82,-11,-78,2,red);
  rect(-45,-42,86,42,'#8e3441');
  for (let i=0; i<32; i++) {
    const w=i<13 ? Math.round(i*1.6) : 21 + Math.round((i-13)*0.49);
    rect(-16-w,-71+i,w*2+1,2,'#de4936');
    rect(-16+w,-71+i,30,2,roof);
    rect(-14+w,-70+i,26,1,i<13?'#636282':'#454968');
  }
  rect(-45,-42,59,42,'#df4936');
  for (let x=-44; x<40; x+=5) {
    rect(x,-39,1,39,x<13?'#c73b34':'#782e40');
    rect(x+1,-39,1,39,x<13?'#ee6241':'#a84043');
  }
  for(let i=0;i<36;i++) rect(random(51)-43,random(36)-38,2,2,'#ed5d40');
  for (const dir of [-1,1]) {
    const rail = (a,b,c,d,size,color)=>line(-17+a*dir,b,-17+c*dir,d,size,color);
    rail(0,-72,21,-59,4,roof);
    rail(21,-59,31,-41,4,roof);
    rail(0,-69,19,-57,2,cream);
    rail(19,-57,29,-39,2,cream);
  }
  rect(-45,-42,61,3,cream);
  rect(14,-42,32,3,roof);
  for(const x of [-45,12,39]) rect(x,-39,3,39,x>12?'#d89676':cream);
  rect(-25,-57,17,14,cream);
  rect(-22,-55,11,10,'#4d3546');
  rect(-36,-33,39,33,cream);
  rect(-33,-30,33,30,red);
  for (let x=-33; x<=-17; x+=16) {
    line(x,-29,x+15,-2,2,cream);
    line(x,-2,x+15,-29,2,cream);
  }
  rect(-17,-30,2,30,cream);
  rect(21,-30,11,13,'#edb68d');
  rect(23,-28,7,9,'#432f42');
}

function windmill({rect, line}) {
  for (let i=0; i<=48; i++) {
    const w = 7+Math.floor(i/7);
    rect(-w,i-48,w*2,1,'#e1b478');
    rect(-w+1,i-48,w+3,1,'#fff1c4');
  }
  for (let i=0; i<13; i++) rect(-i,i-59,i*2+1,1,i<9?'#ad473a':'#783841');
  rect(-4,-12,8,12,'#713e33');
  rect(-3,-29,5,7,'#675153');
  line(-13,-18,12,-18,2,'#995644');
}

function tree(p, x, y, h, fruit = false) {
  const {rect, oval, line, random:r}=p;
  const w=Math.round(h*0.1);
  rect(x-w,y-h/2,2*w,h/2,'#5d3d37');
  rect(x-w+1,y-h/2,w-1,h/2,'#a85e39');
  line(x-w,y-1,x+w+3,y-1,2,'#543937');
  for (const d of [-1,1]) line(x,y-h*.26,x+d*h*.28,y-h*.54,w,'#724536');
  const radius = Math.floor(h*.25);
  for (const [dx,dy] of [[-.19,-.58],[.18,-.56],[0,-.8]]) {
    const a=x+h*dx, b=y+h*dy;
    oval(a,b,radius,radius,'#215951');
    oval(a-1,b-2,radius-1,radius-2,'#318044');
    oval(a-3,b-radius*.33,radius-3,Math.round(radius*.7),'#65a737');
    for(let i=0;i<radius*3;i++) {
      const fx=r(radius*2)-radius,fy=r(radius*2)-radius;
      if(fx*fx+fy*fy>radius*radius) continue;
      const color=fy < -2 ? '#a0cc36' : '#48932e';
      rect(a+fx,b+fy,2+r(4),2+r(2),color);
      if(fruit && r(9)===0) {
        oval(a+fx,b+fy,3,3,'#c53732');
        rect(a+fx-1,b+fy-1,2,1,'#ffb34e');
      }
    }
  }
}

function cloud(p, x, y, size, shadow, sunlit) {
  const {rect,oval,random:r}=p;
  const w = size*3;
  for(let i=0;i<6;i++) {
    const h = Math.round(size*(0.6+r(5)/10));
    const a=x+Math.round(w*(i-2.5)/3), b=y-Math.round(i===2 ? size*.65 : r(size)*.3);
    oval(a,b,h+5,h,shadow);
    oval(a-2,b-3,h+2,h-2,sunlit);
  }
  rect(x-w-6,y+2,2*w+12,size,shadow);
  rect(x-w-10,y+size,2*w+6,3,sunlit);
  rect(x-w+7,y+size+5,Math.round(w*.7),2,shadow);
}

// From the distant ridge to the foreground. The band profiles change as well
// as their colours, so the river valley and the uplands have different horizons.
const hillsides = [
  ['#70b5ab','#93cdb0','#4aa294','#73be82','#75b541','#add144','#96c93c','#c9de5b'],
  ['#d69157','#f9b561','#bf783a','#f7a43c','#ed9b29','#ffce46','#e37822','#ffe470'],
  ['#7abbaf','#94d4bd','#60aa72','#83cb87','#4d9d59','#92d75a','#80c058','#b5dd6b'],
  ['#8496bb','#c1bde7','#739e85','#aabe9a','#81a742','#b6c857','#9eab45','#d9cd64'],
  ['#5b9ab2','#8ec6c6','#428899','#69b6b5','#438e78','#69ba7b','#4a9872','#91c26a'],
  ['#8bbcc2','#c0d3b6','#719c83','#b4c767','#a5b749','#dbe76b','#93aa31','#e5ce4c'],
  ['#617b92','#8f9c99','#496e75','#75978c','#557d56','#719f6a','#70864b','#8bac51'],
  ['#5895a5','#89c3ca','#437e90','#599eaf','#46777b','#5ba299','#55a99b','#72c7b2'],
  ['#bb627a','#fc9d81','#a15169','#cc7074','#754464','#a1566b','#663553','#994865'],
  ['#384678','#5a71a1','#313f67','#4f618f','#2b395c','#54577f','#674b7e','#916899'],
  ['#766184','#d8b8ce','#744d75','#9d80a0','#555579','#9481a1','#744f73','#b989b4'],
  ['#a97887','#f7b487','#947864','#efab5c','#b59836','#f6d054','#aeba3c','#f6de6a']
];

function hills(p, width, level) {
  const {rect,oval,random:r}=p;
  const colors=hillsides[level];
  const mountains=[4,7,9,10].includes(level);
  const fields=level===1 || level===5;
  for(let i=0;i<4;i++) {
    const n=[4,5,3,4][i]+level%3;
    const base=[-105,-88,-72,-52][i];
    const amp=[26,17,12,7][i];
    const dark=colors[2*i], light=colors[2*i+1];
    for(let x=0;x<width;x+=2) {
      const phase=x/width*2*Math.PI;
      const shape=n*phase+2*i+1+level*.86;
      const wave=Math.sin(shape)*.7+Math.cos(phase*(n+2))*.3;
      const ridge=mountains && i<2;
      const y=Math.round(base+amp*(ridge ? -1.35+.98*Math.abs(Math.sin(shape))+.7*wave : wave));
      rect(x,y,2,-y,dark);
      rect(x,y,2,4+Math.round((1+Math.sin(phase*6))*7),light);
      if(ridge && y<-132) rect(x,y,2,-130-y+r(5),level===9?'#9ca8d9':'#ffe5ee');
      if(i===2 && [0,2,3,4,6,11].includes(level) && r(4)===1) {
        oval(x,y-2,3,r(5)+2,'#358660');
        rect(x-1,y-5,2,3,'#50a752');
      }
      if(i>1 && r(4)===0) rect(x,y+5+r(14),r(7)+2,1,light);
      if(fields && i>=2 && x%14===0) p.line(x,y+2,x+Math.sin(phase*4)*18,y+16,2,light);
    }
  }
}

export function flower(p,x,y,large=false) {
  const {rect,random:r}=p;
  const color=['#fffade','#ffcd37','#fffade','#ff7960'][r(4)];
  const k=large?2:1, h=(3+r(4))*k;
  rect(x,y-h,k,h,'#39864a');
  rect(x-k*2,y-h/2,k*2,k,'#61a531');
  rect(x-k,y-h,k*3,k,color);
  rect(x,y-h-k,k,k*3,color);
  rect(x,y-h,k,k,color==='#fffade'?'#ffb31c':'#d25332');
}

function landscape(p, width, level, home) {
  const {rect, oval, at, line, random:r}=p;
  if ([0,3,5,6,11].includes(level)) {
    rect(0,-44,width,50,level===5?'#b4bd39':'#83bc37');
    for(let i=0;i<width;i++) rect(r(width),-46+r(29),r(11)+1,1,r(2)?'#b8d846':'#6aa433');
    if(level!==5) for(let x=0;x<width;x+=13) {
      const h=r(10)+6;
      oval(x,-31,13,h,'#377c40');
      oval(x-2,-36,10,h-3,'#519b32');
      rect(x-7,-h-33,5,2,'#89be38');
    }
    const span=width/2;
    for (let i=0;i<2;i++) {
      const x=i*span;
      if ((level===0 && !i) || level===6) at(x+span*.8,-39,()=>barn(p));
      if ((level===0 && !i) || level===5 || (level===11 && !i)) {
        at(x+span*.116,-53,()=>windmill(p));
      }
      if(level===5) {
        at(x+span*.68,-33,()=>windmill(p));
      } else if (level===3) {
        for(let j=25;j<span;j+=83) tree(p,x+j,-27,64+r(29),true);
      } else {
        tree(p,x+span*.97,-24,home ? 101 : 56+r(42));
        if(level===0 && (!home || i)) {
          tree(p,x+span*.44,-36,44+r(32));
          tree(p,x+span*.37,-37,32+r(22));
        }
        if(home && i===0) tree(p,0,-13,82);
      }
    }
  }
  landmarks(p,width,level);
  if(![0,3,5,6,11].includes(level)) return;
  rect(0,-10,width,12,level===6?'#72733e':'#65aa34');
  for(let i=0;i<width*1.5;i++) {
    const x=r(width),y=-5-r(7);
    line(x,y,x+r(8)-4,y-r(6),2,r(2)?'#76bf31':'#469036');
    if(level===3 && r(4)===0) rect(x,y,3,2,'#ffcee0');
    if((level===0 || level===11) && r(14)===0) flower(p,x,y);
  }
}

// The solid edge of each track stays at y=0, including the quay and stonework.
const tracks = [
  ['#275633','#4f972d','#86c628','#c0ef3a','#f4fc80'],
  ['#87412b','#c97120','#f7a829','#ffd047','#fff59b'],
  ['#713e32','#94472e','#b95f36','#d5804d','#ffbf7c'],
  ['#603432','#617632','#89ac39','#abc941','#ffe3a2'],
  null,
  ['#7f5a1d','#9c941f','#d3c633','#f2e742','#ffff96'],
  ['#5a372e','#835033','#aa6340','#cc8157','#e8af83'],
  null,
  null,
  ['#382a5b','#503374','#87458e','#c674c9','#f0b4dc'],
  ['#44374f','#69335d','#9b4b83','#e170af','#ffc0df'],
  ['#38592b','#788a21','#c4ba2f','#ffe55c','#fffca9']
];

function soil(p,width,depth,level) {
  const {rect,line,random:r}=p;
  rect(0,0,width,depth,'#65373b');
  if(depth>70) {
    for(let x=0;x<width;x+=6) {
      rect(x,60+r(17),6,depth,'#53313a');
      rect(x,95+r(25),6,depth,'#402a36');
    }
    for(let i=0;i<width*depth/200;i++) {
      const x=r(width),y=51+r(depth-51),size=r(6)+1;
      rect(x,y,size+1,2,'#321f2b66');
      rect(x,y-1,size,2,'#c2755d40');
    }
  }
  for(let x=0;x<width;x+=4) {
    rect(x,0,4,Math.min(depth,40+r(9)),'#7c4036');
    rect(x,0,4,27+r(9),'#964e36');
    rect(x,0,4,16+r(7),'#ba683e');
  }
  for(let i=0;i<width*1.2;i++) {
    const x=r(width), y=r(48)+10,w=r(5)+1;
    rect(x,y,w,r(3)+1,r(2)?'#6d3834':'#ac5934');
    if(r(4)===1 && y<28)rect(x,y,w,1,'#e49555');
  }
  if(!tracks[level]) {
    const wood=level===4;
    const [seam,face,top,under] = wood ? ['#543236','#ad6036','#ffcc7b','#763d31'] :
      level===7 ? ['#403746','#8f8490','#e3d6c5','#605c79'] :
      ['#583349','#a35c50','#ffbd76','#6f3a43'];
    rect(0,-3,width,depth+3,seam);
    const step=wood ? 40 : 24;
    for(let y=-3;y<depth;y+=12) for(let x=-(y%24===9?12:0);x<width;x+=step) {
      rect(x+1,y+1,step-2,10,y<22?face:under);
      rect(x+1,y+1,step-2,y<0?3:1,y<0?top:face);
      if(wood) {
        for(const a of [4,step-6])rect(x+a,y+5,2,2,seam);
        rect(x+8,y+5+r(4),r(20)+3,1,under);
      } else rect(x+2+r(13),y+6,r(6)+1,2,seam+'55');
    }
    return;
  }
  const [edge,shade,base,lit,tip]=tracks[level];
  for(let x=0;x<width;x+=3) {
    const h=r(5);
    rect(x,0,3,14+h,'#653a32');
    rect(x,0,3,11+h,edge);
    rect(x,0,3,8+h,shade);
    rect(x,0,3,5+r(3),base);
    rect(x,-2,3,5,lit);
    rect(x,-2-r(2),3,2,tip);
    if(r(3)===0) rect(x,-2,1,4,base);
    if(level===1) {
      line(x,4+r(6),x+6,3,1,tip);
      line(x,2,x+r(5),-3-r(4),1,lit);
    }
    if(level===3 && r(5)===0)rect(x,r(9)-3,3,2,'#ffd7ed');
    if(level===6 && r(19)===0) {
      rect(x-18,3,18,3,'#72939d');
      rect(x-14,3,9,1,'#acdce1');
    }
  }
}

export function paintFarm(w,h,g,level,home) {
  const [top, mid, light, tint]=skies[level];
  const night=level===9;
  const sky=surface(w,h);
  const p=pixels(sky);
  const gradient=p.ctx.createLinearGradient(0,0,0,g-57);
  gradient.addColorStop(0,top);
  gradient.addColorStop(.6,mid);
  gradient.addColorStop(1,light);
  p.rect(0,0,w,h,gradient);
  const sunX=Math.round(w*(home ? .109 : .16+(level*7+6)%9*.08));
  const sunY=Math.round((g-105)*(home ? .59 : level===8||level===11 ? .62 : .35));
  const glow=p.ctx.createRadialGradient(sunX,sunY,5,sunX,sunY,94);
  glow.addColorStop(0,night?'#d7f3ff88':'#fff496b8');
  glow.addColorStop(1,'#ffe69000');
  p.rect(sunX-94,sunY-94,188,188,glow);
  if(level!==6) {
    p.oval(sunX,sunY,19,19,night?'#d8f6ff':'#fff7ac');
    p.oval(sunX,sunY,16,16,'#fffde1');
  }
  if(night) for(let i=0;i<140;i++) p.rect(p.random(w),p.random(g-50),1,1,'#fffcd9');
  function strip(height, base, paint) {
    const tile=surface(w*2,height);
    const brush=pixels(tile, { wrapX: true });
    brush.at(0,base,()=>paint(brush,tile.width));
    return (ctx,offset)=>{
      const x=-Math.floor(offset%tile.width), y=g-base;
      ctx.drawImage(tile,x,y);
      if(x<-w) ctx.drawImage(tile,x+tile.width,y);
    };
  }
  const clouds=strip(g,g,(brush,width)=>{
    const shade=night?'#3e528d':level===1?'#ffdd9e':level===6?'#788fad':level===8?'#ef9b98':'#c6ebee';
    const white=night?'#5773ae':level===6?'#c0ced4':level===8?'#ffddac':'#fffde7';
    for(let i=0;i<2;i++) {
      for(const [x,y,size] of [[.06,.31,14],[.19,.67,11],[.7,.58,9],[.925,.22,18],[.55,.76,9],[.86,.8,17],[.4,.15,6]]) {
        if(night && size>12) continue;
        cloud(brush,(i+x)*w,(g-76)*y-g,level===6 ? size+6 : size,shade,white);
      }
    }
  });
  const horizon=strip(180,180,(b,width)=>hills(b,width,level));
  const meadow=strip(160,160,(b,width)=>landscape(b,width,level,home));
  const clearing=level===11 && strip(62,62,(b,width)=>{
    b.rect(0,-39,width,40,'#8dcc34');
    for(let i=0;i<width;i++){
      const x=b.random(width),y=-b.random(40);
      b.rect(x,y,1+b.random(7),1,b.random(2)?'#e0ec69':'#75b52f');
      if(i%4===0) flower(b,x,y,y>-10);
    }
  });
  const path=strip(h-g+13,13,(b,width)=>soil(b,width,h-g,level));
  return { sky,clouds,horizon,meadow,clearing,path,tint };
}
