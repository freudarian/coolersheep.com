import { pixels, surface } from './pixels.js?v=20261226.2';

// These small sprites are painted once at the dimensions used by the runner.
// The same dark one-pixel silhouette separates each obstacle from the scenery.
const cache = new Map();
const ink = '#302331', wood = '#783729', oak = '#ba6231', gold = '#ffb841';
const cream = '#fff0bd', steel = '#8fa5bc', iron = '#414055';

export function propSprite(item) {
  const { type, width, height } = item;
  if (cache.has(type)) return cache.get(type);
  const art = surface(width, height);
  drawProp(pixels(art), type, width, height);
  const sprite = surface(width, height);
  const ctx = sprite.getContext('2d');
  for (const [x,y] of [[-1,0],[1,0],[0,-1],[0,1]]) ctx.drawImage(art,x,y);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = ink;
  ctx.fillRect(0,0,width,height);
  ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(art,0,0);
  cache.set(type, sprite);
  return sprite;
}

function wheel(p,x,y,r) {
  const {oval,line}=p;
  oval(x,y,r,r,ink);
  oval(x,y,r-1,r-1,oak);
  oval(x,y,r-2,r-2,wood);
  for(let i=0;i<4;i++) {
    const dx=Math.cos(i*Math.PI/4)*(r-2), dy=Math.sin(i*Math.PI/4)*(r-2);
    line(x-dx,y-dy,x+dx,y+dy,1,gold);
  }
  oval(x,y,1,1,cream);
}

function apple(p,x,y) {
  p.oval(x,y,3,3,ink);
  p.oval(x,y,2,2,'#de2d2e');
  p.rect(x-1,y-1,2,1,'#ffb35a');
  p.rect(x,y-4,2,2,'#67b82e');
}

function crate(p,x,y,w,h) {
  const {rect}=p;
  rect(x,y,w,h,wood);
  for(let i=0;i<h-1;i+=5) {
    rect(x,y+i,w,3,oak);
    rect(x,y+i,w,1,gold);
  }
  for(const a of [x+1,x+w-4]) {
    rect(a,y,3,h,'#e28e43');
    rect(a+1,y+1,1,1,ink);
    rect(a+1,y+h-2,1,1,ink);
  }
}

function pot(p,x,y,w,h) {
  p.rect(x+2,y+2,w-4,h-2,'#ab4129');
  p.rect(x+3,y+3,w-7,h-4,'#ed7031');
  p.rect(x+3,y+4,1,h-6,'#ffb05e');
  p.rect(x,y,w,4,wood);
  p.rect(x,y,w,2,'#ff9b4e');
  p.rect(x+1,y,w-2,1,'#ffda91');
}

function rock(p,x,y,w,h) {
  const {rect,line}=p;
  for(let j=0;j<h;j++) {
    const dx=Math.max(0,Math.floor(w*.26-j*.8));
    const a=x+dx, b=w-2*dx;
    rect(a,y+j,b,1,'#454761');
    rect(a,y+j,Math.round(b*(.63+.2*j/h)),1,'#777899');
    rect(a,y+j,Math.round(b*.28),1,'#aaa8c2');
    if(j<2) rect(a,y+j,b,1,'#e8dece');
  }
  line(x+w*.6,y+h*.32,x+w*.42,y+h*.56,1,iron);
  line(x+w*.42,y+h*.56,x+w*.5,y+h*.7,1,iron);
}

function drawProp(p,type,w,h) {
  const {rect,line,oval}=p;
  const cx=Math.floor(w/2), cy=Math.floor(h/2);
  switch(type) {
    case 'eggs':
      for(let x=4;x<=14;x+=5) {
        oval(x,5,2,4,cream);
        rect(x-1,2,1,3,'#ffffff');
      }
      crate(p,1,6,w-2,5);
      break;
    case 'sheaf':
      for(let i=0;i<9;i++) {
        const y=2+i%4*2;
        line(1,y,16,10-y,1,i%2 ? '#f49a21' : '#ffe559');
        rect(1,y-1,4,2,i%2 ? '#d26b1c' : '#fff082');
      }
      rect(7,2,4,8,wood);
      rect(8,2,2,8,'#e34924');
      rect(8,4,2,2,cream);
      break;
    case 'roll':
      oval(15,13,11,12,'#ba641f');
      oval(13,13,12,12,'#ffba27');
      for(const r of [10,7,4,1]) {
        oval(13,13,r,r,'#ad541d');
        if(r>1) oval(13,13,r-1,r-1,'#ffe05c');
      }
      rect(5,5,4,1,cream);
      rect(3,8,2,4,cream);
      break;
    case 'wheel':
      wheel(p,8,7,6);
      break;
    case 'pumpkin':
      rect(8,1,3,5,'#486625');
      rect(10,1,4,2,'#92d131');
      for (const x of [5,13,9]) {
        oval(x,7,4,4,'#ac3a1c');
        oval(x,7,3,4,'#ff7517');
        rect(x-1,4,1,4,'#ffbf39');
      }
      break;
    case 'pots':
      pot(p,1,13,10,10);
      pot(p,11,13,9,10);
      pot(p,5,4,11,9);
      rect(7,12,7,1,ink);
      oval(8,2,2,1,'#6dc43b');
      oval(12,2,2,1,'#9be03a');
      break;
    case 'wateringCan':
      oval(7,11,6,6,'#17576c');
      oval(7,11,4,4,'#8fe6d5');
      line(15,13,22,6,3,'#268baa');
      line(15,13,22,6,1,'#abf9ef');
      line(20,4,23,7,2,steel);
      rect(8,1,9,6,'#204863');
      rect(10,3,5,3,'#a4f5ef');
      rect(5,6,13,13,'#166a84');
      rect(5,8,10,10,'#38bdc4');
      rect(7,9,2,7,'#98eee4');
      rect(4,6,15,2,'#affff4');
      break;
    case 'appleCrate':
      for(let i=0;i<4;i++) apple(p,4+i*6,7-i%2*2);
      crate(p,1,9,w-2,14);
      rect(9,11,9,9,cream);
      apple(p,13,16);
      break;
    case 'windfalls':
      apple(p,7,5); apple(p,14,5);
      for(const x of [4,11,17]) apple(p,x,9);
      break;
    case 'hive':
      rect(1,23,21,4,wood);
      oval(11,14,9,13,'#bf6019');
      for(let i=0;i<5;i++) {
        const a=[5,3,2,1,1][i];
        rect(a,3+4*i,23-a*2,3,'#ffb824');
        rect(a+1,3+4*i,21-a*2,1,'#fff073');
      }
      oval(11,19,3,3,ink);
      rect(8,19,7,4,ink);
      break;
    case 'barrel':
      rect(3,1,w-6,h-2,wood);
      rect(1,6,w-2,h-12,wood);
      for(let x=4;x<w-3;x+=4) rect(x,2,3,h-4,'#ca6e36');
      rect(4,1,w-8,2,gold);
      rect(5,2,1,h-4,'#ffaa44');
      for(const y of [5,17]) {
        rect(1,y,20,4,iron);
        rect(1,y,19,2,steel);
        rect(5,y,3,2,cream);
      }
      break;
    case 'mooring':
      rect(6,1,6,11,wood);
      rect(4,1,10,3,gold);
      for(let i=0;i<3;i++) {
        rect(1,5+i*3,16,3,wood);
        rect(2,5+i*3,14,2,'#f3bf70');
        for(let x=3;x<16;x+=4) rect(x,5+i*3,1,1,oak);
      }
      break;
    case 'millstone':
      oval(cx,cy,12,12,iron);
      oval(12,12,11,11,'#afa4a0');
      oval(12,12,9,9,'#817886');
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        line(12+4*Math.cos(a),12+4*Math.sin(a),12+9*Math.cos(a+.22),12+9*Math.sin(a+.22),1,'#dfd3bf');
      }
      rect(9,9,7,7,iron);
      rect(11,11,4,4,ink);
      break;
    case 'flour':
      rect(5,1,13,4,'#d7ad79');
      rect(7,4,9,2,wood);
      oval(11,16,10,10,'#af784d');
      oval(10,16,9,9,cream);
      rect(3,20,17,5,'#ebd4a0');
      rect(10,10,1,10,wood);
      for(let y=10;y<=16;y+=3){
        line(7,y,9,y+2,1,oak);
        line(13,y,11,y+2,1,oak);
      }
      break;
    case 'grainCart':
    case 'marketCart':
      if(type==='grainCart'){
        for(let x=5;x<27;x+=5) {
          line(x,11,x-3,3,2,'#d98120');
          rect(x-3,1,3,5,'#ffe343');
        }
      } else {
        for(let x=5;x<=26;x+=7)apple(p,x,6);
      }
      crate(p,1,9,30,9);
      rect(1,15,31,2,type==='grainCart'?gold:'#f3452a');
      wheel(p,8,h-7,5);
      wheel(p,24,h-7,5);
      break;
    case 'rubble':
      rock(p,6,1,14,11);
      rock(p,1,6,10,6);
      rock(p,15,7,8,5);
      break;
    case 'column':
      rect(4,4,12,21,iron);
      rect(4,5,9,20,steel);
      for(const x of [5,9,13]) rect(x,7,1,15,'#e6e2d0');
      for(const y of [1,23]){
        rect(1,y,18,5,iron);
        rect(1,y,17,3,'#acaab2');
        rect(2,y,16,1,cream);
      }
      line(4,10,9,13,1,ink);
      line(9,13,6,16,1,ink);
      break;
    case 'wall':
      for(let j=0;j<4;j++) {
        const y=1+j*6;
        for(let x=j%2 ? -4 : 1;x<w-1;x+=10){
          const a=Math.max(1,x), width=Math.min(x+10,w-1)-a;
          rect(a,y,width,8,ink);
          rect(a,y,width-1,5,j%2?'#908795':'#686979');
          rect(a,y,width-1,1,'#e3cfb6');
          if(j===0) {
            rect(a,y,width-1,2,'#accc52');
            rect(a+2,y,3,3+x%5,'#719232');
          }
        }
      }
      break;
    case 'lantern':
      oval(9,5,4,4,iron);
      oval(9,5,2,2,gold);
      rect(2,7,14,16,'#7c1820');
      rect(4,9,10,12,'#ff7024');
      rect(6,10,6,10,'#ffc536');
      rect(8,12,2,7,'#ffffcd');
      for(const y of [6,21]){
        rect(1,y,16,4,'#a12c27');
        rect(2,y,14,1,gold);
      }
      for(const x of [4,13]) rect(x,8,1,13,wood);
      break;
    case 'basket':
      oval(10,6,6,5,oak);
      oval(10,6,4,4,ink);
      rect(3,6,15,7,wood);
      for(let y=7;y<12;y+=2) {
        for(let x=3+(y%4);x<17;x+=4) rect(x,y,3,1,gold);
      }
      rect(1,5,19,3,oak);
      rect(1,5,19,1,cream);
      break;
    case 'bollard':
      rect(5,7,7,17,ink);
      rect(6,7,2,17,steel);
      oval(8,4,4,3,oak);
      oval(7,3,2,2,gold);
      for(const y of [8,17,21]) {
        rect(3,y,11,3,wood);
        rect(3,y,11,2,gold);
        rect(4,y,3,1,cream);
      }
      rect(1,23,15,2,iron);
      break;
    case 'rune':
      rock(p,1,1,20,33);
      rect(4,7,14,22,'#36364e');
      rect(10,9,2,18,'#459aac');
      for(const dir of [-1,1]){
        line(10,11,10+dir*5,17,2,'#72fff6');
        line(10+dir*5,17,10,23,2,'#72fff6');
      }
      rect(10,16,2,4,cream);
      break;
    case 'heather':
    case 'foxgloves': {
      const tall=type==='foxgloves';
      if(tall) rock(p,2,13,20,14);
      for(let i=0;i<5;i++){
        const x=3+i*4, y=1+Math.abs(i-2)*(tall ? 3 : 1);
        line(x,y,x+1,h-2,1,'#255639');
        for(let j=0;j<(tall ? 5 : 2);j++){
          const a=x+(j%2 ? 0 : -2), b=y+j*3;
          rect(a,b,4,3,tall ? '#a31c6a' : '#682aa3');
          rect(a,b,3,2,tall ? '#ff60b6' : '#c181fc');
          rect(a,b,1,1,'#ffede8');
        }
        line(x+1,h-3,x-2,h-6-i%3,2,'#91c63c');
      }
      break;
    }
    case 'stump':
      rect(4,5,16,15,wood);
      for(let x=5;x<19;x+=4) rect(x,5,2,x%3+10,oak);
      line(7,11,1,18,2,oak);
      line(16,12,21,18,2,wood);
      oval(12,5,9,4,wood);
      oval(12,4,8,3,gold);
      oval(12,4,6,2,oak);
      oval(12,4,4,1,cream);
      break;
    case 'boulder':
      rock(p,3,1,23,30);
      for(const x of [7,11,15,19]) {
        rect(x,3,4,2+x%4,'#dbedff');
        rect(x,2,4,2,'#ffffff');
      }
      rock(p,1,21,12,10);
      rock(p,18,24,10,7);
      break;
    case 'stile':
      for(const x of [4,20]){
        rect(x,1,6,28,wood);
        rect(x,1,4,27,oak);
        rect(x,1,6,3,cream);
      }
      for(let j=0;j<3;j++){
        const x=1+j*3,y=22-j*9;
        rect(x,y,22,6,wood);
        rect(x,y,22,3,'#db8233');
        rect(x,y,22,1,cream);
        for(const a of [7,21])rect(a,y+2,1,2,ink);
      }
      break;
    default:
      throw new Error('Missing obstacle artwork for '+type);
  }
}
