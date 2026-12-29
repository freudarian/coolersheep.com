import { VIEW, HZ, PLAYER } from './runner.js?v=20261226.4';
import { pixels } from './pixels.js?v=20261226.2';
import { paintFarm, flower } from './farm.js?v=20261226.2';
import { waterwheel } from './landmarks.js';
import { obstacle } from './obstacles.js?v=20261226.4';
import { hoofTrail } from './trails.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function drawSheep(p, sprites, x, y, unit, pose, t) {
  const { ctx, rect }=p;
  const dx=Math.round(x-7*unit), dy=Math.round(y-15*unit);
  if(pose==='run') {
    // Model A's bottom row contains the four hooves. Alternate their positions
    // like the supplied walking cycle and lift the body on the passing frame.
    const frame=Math.floor(t*14)%4;
    const rise=frame%2;
    ctx.drawImage(sprites[0],0,0,112,112,dx,dy-rise,14*unit,14*unit);
    const stride=[[3,5,6,9],[3,4,7,9],[2,4,7,10],[2,5,6,10]][frame];
    stride.forEach((column,i)=>{
      const lift=(frame===1&&i%2 || frame===3&&!(i%2)) ? 1 : 0;
      rect(dx+column*unit,y-unit-lift,unit,unit,'#000');
    });
  } else {
    ctx.drawImage(sprites[pose==='jump'?1:0],dx,dy,14*unit,15*unit);
    if(pose==='idle' && t%4.5>4.35) {
      for(const col of [6,9]) {
        rect(dx+col*unit,dy+5*unit,unit,unit*2,'#e8c5ba');
        rect(dx+col*unit,dy+6*unit,unit,Math.ceil(unit/2),'#162b50');
      }
    }
  }
}


function blades(p,x,y,time) {
  const {line,oval}=p;
  for(let i=0;i<4;i++){
    const a=time*.64+i*Math.PI/2+.5;
    const dx=Math.cos(a),dy=Math.sin(a);
    line(x,y,x+dx*32,y+dy*32,2,'#704438');
    for(let j=10;j<32;j+=3) {
      line(x+dx*j,y+dy*j,x+dx*j-dy*6,y+dy*j+dx*6,2,'#fff4c9');
    }
    line(x+dx*10-dy*6,y+dy*10+dx*6,x+dx*31-dy*6,y+dy*31+dx*6,1,'#bd7945');
  }
  oval(x,y,3,3,'#713741');
  oval(x,y,1,1,'#ffec92');
}

function sign(p,x,y,finish) {
  const {rect,at}=p;
  at(x,y,()=>{
    rect(-4,-38,8,39,'#54312f');
    rect(-2,-36,3,34,'#c27a44');
    rect(-18,-35,36,21,'#54312f');
    rect(-16,-33,32,16,'#d58444');
    rect(-16,-33,32,3,'#ffbb63');
    rect(-16,-19,32,2,'#ae5330');
    rect(-16,-25,32,1,'#be6c36');
    if(finish){
      for(let i=0;i<6;i++) for(let j=0;j<3;j++)
        rect(-15+i*5,-33+j*5,5,5,(i+j)%2?'#fff5cd':'#322b37');
    }else{
      rect(-9,-27,18,4,'#fffcdd');
      p.line(3,-31,9,-25,3,'#fffcdd');
      p.line(3,-21,9,-27,3,'#fffcdd');
    }
    rect(-14,-27,2,2,'#613632');
  });
}

function weather(p,w,g,level,t) {
  const {line,rect}=p;
  if(level===6){
    for(let i=0;i<122;i++) {
      const x=w-((i*97+t*64)%w), y=(i*57+t*187)%g;
      line(x,y,x-3,y+8,1,'#d4f6ff90');
    }
  } else if(level===1 || level===3 || level===5 || level===10) {
    for(let i=0;i<32;i++) {
      const x=(i*119+t*(16+i%4*7)+Math.sin(i+t)*7)%w;
      const y=(i*71+t*17)%g;
      if(level===1) line(x,g-9-(i*41+t*6)%86,x+4,g-9-(i*41+t*6)%86+Math.sin(i+t*3)*3,1,'#fff294');
      else rect(x,y,3,i%2+1,level===3?'#ffe5f2':level===10?'#f0e2ff99':'#ffe6a5');
    }
  } else if(level===9 || level===8) {
    for(let i=0;i<28;i++) {
      const x=i*93%w+Math.sin(t+i)*4,y=g-15-i*37%91+Math.cos(i+t*2)*4;
      if(Math.sin(t*2+i)>.1)rect(x,y,2,2,'#fff595');
    }
  } else {
    for(let i=0;i<5;i++){
      const x=w-(t*12+i*13+w*.14)%(w+40);
      const y=(g-94)*.31+Math.abs(i-2)*5+Math.sin(i+t)*1.5;
      const v=Math.sin(t*4+i) > .3 ? 2 : -1;
      line(x,y,x-3,y-v,1,'#3f6980');
      line(x,y,x+3,y-v,1,'#3f6980');
    }
  }
}

export function renderer(canvas, sprites) {
  let farm, p, w, h, g, key, wheatShade;
  let lastAirTick = 0;
  return function render(mode, run, elapsed, ending, retry, pace = 1) {
    const home=mode==='home'||mode==='levels';
    const level=home ? 0 : run.level.index;
    const preview=mode==='preview';
    const ratio=preview ? 2.2 : canvas.clientWidth/canvas.clientHeight;
    const portrait=ratio<1;
    const width=home && ratio<1.46 ? Math.max(336, Math.round(396*ratio)) :
      Math.max(portrait ? 432 : 576, Math.round(256*ratio));
    // Keep the full approach in view on a phone. Enlarge the landscape and
    // vertical jump there without changing when obstacles reach the sheep.
    const scale=Math.min(1.5,width/VIEW);
    const vertical=portrait ? 1.7 : scale;
    const height=Math.round(width/ratio);
    const nextKey=[width,height,home,level].join('.');
    if(key!==nextKey) {
      w=canvas.width=width;
      h=canvas.height=height;
      g=Math.round(h*(home ? .81 : portrait ? .68 : .8));
      p=pixels(canvas);
      farm=paintFarm(w,h,g,level,home);
      if (level===1) {
        // Shade the base of the wheat so airborne straw stands out in sunlight.
        wheatShade=p.ctx.createLinearGradient(0,g-34,0,g);
        wheatShade.addColorStop(0,'#75321100');
        wheatShade.addColorStop(1,'#753211bd');
      }
      key=nextKey;
    }
    const {ctx,rect,oval}=p;
    const t=reduced.matches?0:elapsed;
    const end=mode==='ending'||mode==='won';
    const distance=home ? 0 : run.tick*run.level.speed/HZ*scale;
    const pan=end ? Math.min(1,ending/1.8) : 0;
    const camera=distance+pan*172;
    const offset=(rate)=>reduced.matches?0:camera*rate;
    ctx.drawImage(farm.sky,0,0);
    farm.clouds(ctx,offset(.038)+t*3);
    farm.horizon(ctx,offset(.09));
    if(level===10) rect(0,g-110,w,60,'#fbebff4a');
    const scroll=Math.floor(offset(.32)%(2*w));
    if(end) {
      farm.clearing(ctx,scroll);
      ctx.globalAlpha=1-pan;
    }
    farm.meadow(ctx,scroll);
    for(let i=0;i<3;i++){
      if(level===4) {
        const x=(i+.575)*w-scroll+43;
        if(x>-40&&x<w+40) waterwheel(p,x,g-57,t);
      }
      if(level===5) blades(p,(i+.68)*w-scroll,g-81,t*1.6);
      if([0,5,11].includes(level) && (i%2===0||level===5)) {
        const x=(i+.116)*w-scroll;
        if(x>-40&&x<w+40) blades(p,x,g-101,t);
      }
    }
    if(farm.tint) rect(0,0,w,h,farm.tint);
    if(end) {
      ctx.globalAlpha=pan;
      const sun=ctx.createRadialGradient(w*.76,g*.3,8,w*.76,g*.3,w*.65);
      sun.addColorStop(0,'#ffffbfe6');
      sun.addColorStop(1,'#ffe27c00');
      rect(0,0,w,g,sun);
      ctx.globalAlpha=1;
    }
    if(level===8) {
      for(let i=0;i<8;i++){
        const x=Math.round((i+.5)*w/4-scroll%(w/4));
        rect(x,g-50,3,40,'#382538');
        rect(x-3,g-58,9,13,'#362337');
        const glow=ctx.createRadialGradient(x+1,g-51,3,x+1,g-51,23);
        glow.addColorStop(0,'#ffae46cf');
        glow.addColorStop(1,'#ffce5000');
        rect(x-23,g-75,47,47,glow);
        rect(x-1,g-55,5,7,'#ffeb91');
      }
    }
    weather(p,w,g,level,t);
    if(level===1) rect(0,g-34,w,34,wheatShade);
    farm.path(ctx,camera);
    if(farm.tint)rect(0,g+6,w,h-g,farm.tint);
    if(preview) return;
    if(home){
      const x=Math.round(w*.218), unit=w>=520?5:4;
      sign(p,w*.843,g,false);
      oval(x,g,unit*8,3,'#38482688');
      drawSheep(p,sprites,x,g,unit,'idle',t);
      // A butterfly idles by the mascot.
      const bx=x+unit*10+Math.cos(t*2)*6, by=g-unit*10+Math.sin(t*2.7)*6;
      rect(bx,by,2,6,'#582b2b');
      const wing=3+Math.round(2*Math.sin(10*t));
      for(const dx of [-wing,2]) {
        rect(bx+dx,by-2,wing,6,'#bb4836');
        rect(bx+dx,by-1,wing,4,'#ffae26');
        rect(bx+dx,by-1,2,2,'#fff2b6');
      }
      const border=pixels(canvas, { seed: 181 });
      for(let i=0;i<30;i++)flower(border,i%2?w-i*2.1:i*2.1,g+3-i%4,true);
      return;
    }
    const playerX=Math.round(w*PLAYER/VIEW);
    const finish=playerX+run.level.ticks*run.level.speed*scale/HZ-camera;
    if(finish<w+20 && finish>-20) sign(p,finish,g,true);
    if(!end) {
      for(const item of run.obstacles) {
        const x=playerX+item.tick*run.level.speed*scale/HZ-camera;
        if(x>w+72) break;
        if(x>-72) obstacle(p,item,x,g,scale,vertical,t,h-g);
      }
    }
    const runTime=run.tick/HZ;
    const lift=run.y*vertical*Math.max(0,1-ending*3);
    const air=lift>0;
    const x=playerX+Math.round(pan*w*.23);
    const y=g-Math.round(lift);
    if (air || mode !== 'running' || run.tick < lastAirTick) lastAirTick = run.tick;
    if (mode === 'running' && !air && !reduced.matches) {
      const travelled = (run.tick - lastAirTick) * run.level.speed / HZ;
      hoofTrail(p, x, g, travelled, scale, run.level, pace);
    }
    oval(x,g,Math.round(22-lift*.12),3,'#24263182');
    const idle=mode==='clear'||mode==='won'||(end&&ending>1.8);
    drawSheep(p,sprites,x,y,3,air?'jump':idle?'idle':'run',runTime+ending);
    if(end) {
      for(let i=0;i<4;i++) {
        const a=w*(1.07+i*.115-pan*.53);
        const leap=(ending-1.42-i*.12)/.62;
        const lift=leap>0 && leap<1 ? 108*leap*(1-leap) : 0;
        oval(a,g,17,2,'#24263163');
        p.at(a,0,()=>{
          ctx.scale(-1,1);
          drawSheep(p,sprites,0,g-lift,3,lift>0?'jump':pan<1?'run':'idle',t+i*.35);
        });
      }
      if(!reduced.matches && pan>.6) {
        for(let i=0;i<60;i++) {
          const x=w*(.12+(i*37%77)/100)+Math.sin(i+t*2)*9;
          const y=(t*38+i*17)%(g-24);
          rect(x,y,2,2+Math.sin(i+t*4),['#ffef64','#fff9de','#ff8660'][i%3]);
        }
      }
    }
    if(retry>0 && !reduced.matches) {
      for(let i=0;i<10;i++){
        const angle=i*Math.PI/5, d=(.37-retry)*145;
        rect(x+Math.sin(angle)*d,g-21+Math.cos(angle)*d,4,4,i%2?'#ffd633':'#fff');
      }
    }
  };
}
