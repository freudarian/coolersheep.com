import { propSprite } from './props.js';

function gap(p,type,w,depth,time) {
  const {rect,line}=p;
  const bridge=type==='brokenArch', cliff=type==='ravine';
  if (bridge || cliff) {
    // Deeper drops have one continuous dark opening between the two takeoff edges.
    rect(0,-5,w,depth+5,bridge?'#141c38':'#392c56');
    rect(0,12,w,depth,bridge?'#244463':'#624475');
    for(let i=0;i<5;i++){
      const left=i%2===0;
      const span=bridge ? 9+i*3 : 6+i*5;
      const y=i*7-4;
      if (bridge) {
        rect(left?0:w-span,y,span,6,'#656377');
        rect(left?0:w-span,y,span,2,'#b1acb9');
      } else {
        const x=left?0:w-2, tip=left?span:w-span-2;
        line(x,y,tip,y+10,3,'#93719b');
        line(x,y,tip,y+10,1,'#e1bbfc');
      }
    }
    for(let j=0;j<7;j++){
      const x=Math.floor(j*23+time*16)%w;
      rect(x,29+j*5,Math.min(w-x,14+j),2,bridge?'#6ccee4':'#e7c2ef85');
    }
  } else {
    const mud=type==='mud', bog=type==='bog';
    const [deep,water,light,foam]=mud ? ['#472637','#924735','#db8a58','#c0eeff'] :
      bog ? ['#102237','#126160','#4db595','#acffd4'] :
      ['#154564','#238ac4','#45d6ed','#ecffff'];
    rect(0,-5,w,depth+5,deep);
    rect(0,-5,w,30,water);
    rect(0,-5,w,10,light);
    rect(0,-5,w,2,foam);
    for(let j=0;j<14;j++){
      const x=(j*31+Math.floor(time*(mud?0:22)))%w;
      rect(x,j*7%25-2,Math.min(w-x,7),2,j%2?light:foam);
    }
    if (bog || mud) {
      for(let j=0;j<5;j++){
        const x=7+(j*19)%(w-14);
        const phase=(time*2+j*.37)%1;
        const y=j*5%18+1;
        if(mud) {
          line(x,y-4*(1-phase),x+1,y,1,foam);
          rect(x-6*phase,y+1,12*phase,1,foam);
        } else {
          const r=1+Math.floor(phase*3);
          p.oval(x,y-phase*9,r,r,foam);
          p.oval(x,y-phase*9,r-1,r-1,water);
        }
      }
    }
  }
  for(const x of [-4,w]){
    rect(x,-4,4,depth+4,'#372833');
    rect(x,-6,4,7,'#ffc063');
    rect(x,-11,4,5,'#683c36');
  }
}

// Draw each obstacle from the same footprint the runner uses for collisions.
export function obstacle(p, item, center, ground, scale, vertical, time, depth) {
  const {rect, oval, line, at}=p;
  const w=Math.round(item.width*scale), h=Math.round(item.height*vertical);
  const wood='#683c36', edge='#372833', gold='#ffc063';
  at(center-w/2,ground-h,()=>{
    if (!h) return gap(p,item.type,w,depth,time);
    oval(Math.floor(w/2),h,Math.floor(w*.6),3,'#32402777');
    if(item.type==='shrub'||item.type==='hedge') {
      const shade='#173835';
      rect(4,0,w-8,h,shade);
      rect(0,5,w,h-9,shade);
      rect(3,6,w-6,h-10,'#276d3b');
      rect(4,5,w-8,h*.52,'#409536');
      rect(5,3,w-10,5,'#bcef3c');
      // Stagger the leafy edges. The pattern stays fixed as the hedge scrolls.
      for(let i=0;i<Math.floor(w*h/18);i++){
        const x=3+(i*29+i*i*3)%(w-10), y=4+(i*19+Math.floor(i/5))%(h-11);
        const band=Math.floor((y/h)*3);
        const green=['#a2e035','#71bb31','#3f9c33','#26753e','#1c593b'];
        rect(x,y,3+i%3,2+i%2,green[band+i%3]);
        if(i%19===1) rect(x,y,3,1,'#bcef3c');
      }
      for(let x=5;x<w-8;x+=7)rect(x,6+x%5,5,3,'#8dcc28');
      return;
    }
    if(item.type==='bale'){
      rect(0,0,w,h,edge);
      rect(3,3,w-6,h-6,'#d08127');
      rect(3,3,w-8,h-12,'#ffbc32');
      rect(3,3,w-7,5,'#ffe664');
      for(let i=0;i<36;i++)rect(3+i*11%(w-10),4+i*17%(h-10),4,2,i%2?'#ffe773':'#b96b28');
      for(const x of [8,w-12]) {
        rect(x,2,4,h-4,wood);
        rect(x,3,1,h-8,'#ffedd2');
      }
      return;
    }
    if(item.type==='pail'||item.type==='trough') {
      rect(2,3,w-4,h-3,edge);
      rect(5,5,w-10,h-8,'#46679a');
      rect(6,5,4,h-9,'#a8e7ed');
      rect(w-9,6,2,h-12,'#699fc0');
      rect(0,0,w,8,edge);
      rect(2,2,w-4,3,'#c7ffff');
      if(item.type==='trough') {
        rect(3,9,w-6,13,wood);
        rect(3,9,w-6,4,gold);
        for(let x=6;x<w-5;x+=9)rect(x,10,3,3,edge);
      }
      return;
    }
    if(item.type==='log') {
      rect(0,1,w-5,h-1,edge);
      rect(2,4,w-6,h-7,wood);
      rect(3,4,w-6,3,'#d48942');
      oval(w-8,9,8,9,edge);
      oval(w-8,9,5,6,gold);
      rect(w-10,7,5,5,wood);
      return;
    }
    if(item.type!=='rail' && item.type!=='gate' && item.type!=='fence') {
      p.ctx.drawImage(propSprite(item),0,0,w,h);
      return;
    }
    // Low rail, paddock gates and the last fence.
    if(item.type==='fence') {
      for(let x=10;x<w-10;x+=9) {
        rect(x,5,8,h-5,edge);
        rect(x+2,6,4,h-8,'#ffb545');
        rect(x+3,3,2,5,'#fff0bd');
      }
    }
    const top=item.type==='rail'?2:7;
    if(item.type!=='rail'){
      line(4,top,w-10,h-9,6,edge);
      line(5,top,w-9,h-9,3,'#ce6944');
      line(w-9,top,5,h-9,6,edge);
      line(w-8,top,6,h-9,3,'#ce6944');
    }
    for(const y of item.type==='rail'?[top]:[top,h-17]) {
      rect(0,y,w,11,edge);
      rect(1,y+2,w-2,6,'#bf4431');
      rect(1,y+2,w-2,2,'#ffcd75');
      for(let x=8;x<w-9;x+=10)line(x,y+7,x+4,y+3,2,'#fff6d3');
    }
    const post = item.type==='rail' ? 6 : 10;
    for(const x of [1,w-post-1]){
      rect(x,0,post,h,edge);
      rect(x+2,2,post-4,h-4,'#a85132');
      rect(x+2,2,2,h-4,'#ec9c57');
      rect(x+2,2,post-4,4,'#fff0c1');
      rect(x+post/2-1,top+4,2,3,edge);
    }
  });
}
