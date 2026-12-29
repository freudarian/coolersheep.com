// Locations on the middle parallax layer. All heights are relative to the path.
function bale({rect, oval, line}, x, y, radius) {
  const d = Math.round(radius * .88);
  oval(x+5,y+radius, radius+7, 3, '#9d592b');
  oval(x+d,y,radius,radius,'#a55926');
  rect(x,y-radius,d,radius*2,'#d37f2e');
  rect(x,y-radius+3,d+5,6,'#ffb535');
  for(let i=1;i<radius*2;i+=4) line(x,y-radius+i,x+d+3,y-radius+i,1,'#fbad30');
  oval(x,y,radius,radius,'#a85e26');
  for(let i=radius-2;i>0;i-=4) {
    oval(x,y,i,i,'#ffcd45');
    if(i>2) oval(x,y+1,i-2,i-2,'#de8631');
  }
  rect(x-radius/2,y-radius+3,radius,2,'#fff180');
}

function tractor({rect, oval, line}) {
  const red = '#b93831', dark = '#45303b';
  rect(-35,-21,68,17,dark);
  rect(-28,-26,61,14,red);
  rect(0,-29,32,12,'#e9512d');
  rect(4,-29,26,3,'#ff8740');
  rect(15,-45,4,16,dark);
  rect(14,-46,6,3,'#705251');
  rect(28,-25,6,5,'#fff3ac');
  for(let x=6;x<21;x+=4) rect(x,-23,2,7,dark);
  rect(-29,-50,29,25,dark);
  rect(-26,-47,22,18,'#70adb6');
  line(-25,-35,-16,-46,3,'#e6f3d9');
  rect(-11,-47,2,18,dark);
  rect(-33,-52,36,5,'#ee5937');
  rect(-34,-52,37,2,'#ff9553');
  rect(-36,-30,29,5,'#ff7b32');
  for(const [x,r] of [[-21,16],[24,11]]) {
    oval(x,-r,r,r,'#322c37');
    oval(x,-r,r-3,r-3,'#56454b');
    oval(x,-r,r-5,r-5,'#ffdb68');
    oval(x,-r,r-7,r-7,'#cd5132');
    rect(x-2,-r-2,4,4,'#ffeaba');
  }
}

function hayfield(p, width) {
  const {rect, line, random:r, at} = p;
  rect(0,-51,width,52,'#e5992f');
  for(let i=0;i<width*2;i++) {
    rect(r(width),-53+r(27),r(15)+1,1,r(2)?'#ffcd41':'#c9792c');
  }
  for(let x=0;x<width;x+=width/2) {
    at(x+width*.344,-34,()=>tractor(p));
    bale(p,x+width*.095,-54,18);
    bale(p,x+width*.155,-48,14);
    bale(p,x+width*.43,-39,12);
  }
  // Wheat heads stand out against darker stubble. Leave some gaps between rows.
  for(let row=0;row<3;row++) {
    const y = -18+row*10;
    rect(0,y,width,11,['#ce7925','#f6ac23','#c57526'][row]);
    for(let x=0;x<width;x+=2+r(3)) {
      const h=7+r(12)+Math.round(Math.sin(x*.057)*4);
      const c=['#ffdb53','#ffe674','#f8b334'][row];
      line(x,y+3,x+4,y-h,1,c);
      line(x+1,y-2,x-3,y-8,1,c);
      rect(x+3,y-h,3,7,c);
      rect(x+3,y-h,2,2,'#fffaaf');
      rect(x+5,y-h+3,2,2,'#a85c26');
    }
  }
}

function greenhouse({rect, line}) {
  const frame='#f6efcb';
  for(let i=0;i<29;i++) {
    rect(-2*i,-80+i,4*i+1,1,'#72bfb0');
    rect(-i,-80+i,2*i+1,1,'#a0e2d5');
  }
  rect(-56,-52,112,51,'#63b3a5');
  for(let x=-56;x<56;x+=14) {
    rect(x,-52,2,52,frame);
    line(x+3,-40,x+10,-49,2,'#bcf0da');
    rect(x+4,-28,8,25,'#4e974d');
    rect(x+1,-22,5,8,'#75b934');
  }
  rect(-56,-31,112,2,frame);
  rect(-11,-40,24,40,frame);
  rect(-8,-37,18,37,'#347e73');
  rect(0,-37,2,37,frame);
  line(-59,-52,0,-82,3,frame);
  line(0,-82,57,-52,3,frame);
  rect(-58,-53,116,3,frame);
  rect(55,-52,2,52,frame);
}

function vegetableBeds(p,width) {
  const {at,oval,rect,line,random:r}=p;
  rect(0,-41,width,43,'#579647');
  for(let x=0;x<width;x+=width/2) {
    at(x+width*.364,-37,()=>greenhouse(p));
    for(let i=0;i<4;i++) {
      const a=x+width*.09+i*22, h=60+r(21);
      rect(a,-h,3,h-29,'#3b7040');
      oval(a-4,-h+18,5,3,'#a3cc35');
      oval(a+5,-h+12,5,3,'#83ba37');
      oval(a,-h,9,9,'#feae25');
      oval(a,-h,7,7,'#ffe039');
      oval(a,-h,4,4,'#864426');
    }
  }
  for(let x=0;x<width;x+=77) {
    rect(x,-24,71,20,'#723d33');
    rect(x,-21,71,6,'#c4764c');
    rect(x,-21,71,2,'#f8b772');
    for(let j=0;j<4;j++) {
      const a=x+j*16+11;
      if(x%2) {
        for(const d of [-1,1]) {
          line(a,-26,a+6*d,-38,3,'#2c8650');
          oval(a+4*d,-34,4,4,'#70b836');
        }
        rect(a-3,-29,6,5,'#ff7431');
      } else {
        oval(a,-30,8,7,'#cc5826');
        oval(a,-31,6,6,'#fb8b21');
        rect(a-4,-35,2,6,'#ffcb48');
        rect(a,-41,2,5,'#255e3a');
      }
    }
  }
}

function mill({rect,line}) {
  rect(-54,-3,90,12,'#68504b');
  for(let i=0;i<6;i++) {
    rect(-53+i*15,-2,14,5,'#c09374');
    rect(-53+i*15,4,14,4,'#998174');
  }
  rect(-50,-59,94,59,'#87452f');
  rect(-48,-56,90,54,'#ffce87');
  for(let x=-47;x<=37;x+=21) {
    rect(x,-55,4,53,'#88432c');
    rect(x+6,-45,11,14,'#5d3940');
    rect(x+9,-43,5,10,'#79bbcb');
    rect(x+6,-38,11,2,'#ffce87');
  }
  rect(-49,-26,92,4,'#ae5130');
  rect(-22,-23,14,23,'#693939');
  for(let y=0;y<28;y++) {
    rect(-34-y,-84+y,61+2*y,1,y%6?'#bc432b':'#973935');
  }
  line(-52,-56,-26,-84,3,'#ffcc7f');
  line(-26,-84,0,-56,3,'#ffcc7f');
  rect(-62,-58,121,4,'#733037');
  rect(11,-92,12,22,'#974331');
  rect(9,-95,16,5,'#633842');
}

export function waterwheel({oval,line,rect},x,y,t) {
  const brown='#6c3e36';
  oval(x,y,30,30,brown);
  oval(x,y,27,27,'#cb7436');
  oval(x,y,24,24,'#704334');
  oval(x,y,21,21,'#453a40');
  for(let i=0;i<12;i++){
    const a=t*.8+i*Math.PI/6,dx=Math.cos(a),dy=Math.sin(a);
    line(x,y,x+dx*28,y+dy*28,3,'#d3874b');
    rect(x+dx*30-3,y+dy*30-2,7,5,brown);
    rect(x+dx*30-2,y+dy*30-2,6,2,'#edab61');
    const foam=(i*.618+t*1.6)%1;
    rect(x+8+i*2,y+29-Math.sin(foam*Math.PI)*7,3,2,'#f1ffff');
  }
  oval(x,y,6,6,brown);
  oval(x,y,3,3,'#ffcf88');
}

function river(p,width,bridge) {
  const {rect,oval,at,line,random:r}=p;
  rect(0,-63,width,65,'#439eb7');
  if(bridge) {
    for(let x=0;x<width;x+=96) {
      rect(x,-84,96,57,'#706677');
      oval(x+48,-26,36,36,'#4090b9');
      for(let j=0;j<13;j++) {
        const a=j*Math.PI/12;
        rect(x+43+Math.cos(a)*41,-32-Math.sin(a)*41,10,9,'#c3ab97');
      }
      rect(x,-86,96,7,'#e2cbab');
      for(let j=0;j<96;j+=12) rect(x+j,-95,4,12,'#a17f6a');
      rect(x,-96,96,3,'#c1a08a');
    }
  } else {
    for(let i=0;i<2;i++) at((i+.575)*width/2,-49,()=>{
      oval(-37,5,85,11,'#327e94');
      oval(-38,1,86,10,'#678740');
      oval(-45,-2,77,8,'#94bf49');
      for(let j=0;j<7;j++) oval(-111+j*10,-6,9,5+r(7),'#489153');
      mill(p);
    });
  }
  rect(0,-28,width,30,'#51bfd0');
  for(let i=0;i<width;i++) rect(r(width),r(23)-27,r(16)+2,1,r(2)?'#b1f4ec':'#3284b7');
  if(bridge) return;
  for(let x=1;x<width;x+=27+r(43)){
    oval(x,-13,15,4,'#46964b');
    for(let j=0;j<5;j++) {
      const y=-25-r(16),a=x+j*4;
      line(a,-12,a+3,y,2,'#4c8439');
      rect(a+2,y,3,8,'#904a33');
    }
  }
}

function pony(p) {
  const {rect,oval,line}=p;
  const coat='#8a462e', mane='#4c2b33';
  for(const x of [-14,-8,8,14]) line(x,-19,x+2,0,4,x%7?coat:mane);
  line(-15,-27,-25,-13,5,mane);
  oval(0,-23,19,10,coat);
  line(10,-29,17,-48,8,mane);
  line(13,-28,19,-45,8,coat);
  rect(23,-51,3,8,mane);
  rect(17,-51,3,8,coat);
  line(19,-45,28,-39,9,coat);
  rect(30,-38,8,6,'#edba8e');
  rect(25,-43,2,3,mane);
  rect(-10,-31,20,3,'#bc7144');
}

function cottage({rect,line},w,h) {
  rect(-w/2,-h,w,h,'#704052');
  rect(-w/2+3,-h,w*.64,h,'#ae5a51');
  for(let x=0;x<w-18;x+=19) {
    const a=x-w/2+7;
    rect(a,-h+6,11,16,'#4d3048');
    rect(a+2,-h+7,7,12,'#ffd476');
    rect(a+5,-h+7,1,13,'#c45b3e');
    rect(a+2,-h+11,7,1,'#c45b3e');
  }
  rect(-w/2+10,-h-29,9,22,'#803547');
  for(let j=0;j<19;j++)rect(-w/2+14-j,j-h-19,w-28+j*2,1,'#43314d');
  line(-w/2-5,-h,-w/2+14,-h-19,2,'#dc7a58');
  rect(-w/2-5,-h,w+10,3,'#302b47');
}

function pine({rect},x,y,height,color) {
  rect(x-2,y-height,4,height,color);
  for(let j=0;j<3;j++) {
    for(let i=0;i<height*.37;i++) {
      const r=Math.floor(i*(.36+j*.1));
      rect(x-r,y-height+height*.24*j+i,2*r+1,1,color);
    }
  }
}

function highlands(p,width,moor) {
  const {rect,oval,at,random:r}=p;
  rect(0,-38,width,41,moor?'#625787':'#787d81');
  for(let x=0;x<width;x+=16+r(17)) {
    if(!moor || x%7===0) pine(p,x,-26,38+r(70),moor?'#263557':'#464d6b');
    if (moor && r(4)===1) {
      const h=-49-r(36);
      rect(x,h,17,-h-26,'#2b365a');
      rect(x+2,h,4,-h-28,'#58608b');
      rect(x+3,h-4,9,4,'#626297');
    }
  }
  if(moor) {
    for(let i=0;i<2;i++)at((.6+i)*width/2,-35,()=>{
      for(const x of [-28,11]) {
        rect(x,-56,18,60,'#25304c');
        rect(x,-56,4,60,'#8388ae');
      }
      rect(-36,-65,72,17,'#37405c');
      rect(-36,-66,72,4,'#898fbb');
    });
  }
  for(let x=0;x<width;x+=5){
    const y=-13-r(12);
    oval(x,y,8,8,moor?'#775599':'#555e72');
    oval(x-2,y-2,6,4,moor?'#c279b3':'#848da0');
    if(!moor && r(4)===0) {
      const h=24+r(26);
      rect(x,-h,2,h,'#1d5143');
      for(let j=0;j<6;j++){
        rect(x+(j%2?1:-3),-h+j*4,4,5,'#c33d90');
        rect(x+(j%2?1:-3),-h+j*4,3,2,'#ffbfd2');
      }
    }
  }
}

function fence(p,width,level) {
  const {rect,random:r}=p;
  const white=level===6;
  for(const y of [-27,-17]) {
    rect(0,y,width,5,white?'#79565a':'#804935');
    rect(0,y,width,3,white?'#f7f4dd':'#ca8452');
    rect(0,y,width,1,white?'#fffdf4':'#ffcc7b');
  }
  for(let x=0;x<width;x+=Math.round(width/24)) {
    rect(x,-34,8,30,'#704333');
    rect(x+1,-34,5,27,white?'#e1dace':'#b26d42');
    rect(x+1,-33,2,25,white?'#ffffff':'#eba35c');
    rect(x,-34,8,2,'#ffdb93');
    for(const y of [-26,-16]) rect(x+3,y,2,2,'#644135');
  }
  if(level===11) {
    for(let x=0;x<width;x+=10) {
      const h=32+r(8);
      rect(x,-h,9,h,'#994835');
      rect(x,-h,6,h,'#e58245');
      rect(x,-h,2,h,'#ffba60');
      rect(x+2,-h-3,5,3,'#ffdb84');
    }
    rect(0,-25,width,6,'#824234');
    rect(0,-25,width,2,'#ffb867');
  }
}

export function landmarks(p,width,level) {
  const {rect,at,oval,random:r}=p;
  switch (level) {
    case 1: hayfield(p,width); break;
    case 2: vegetableBeds(p,width); break;
    case 3:
      for(let x=38;x<width;x+=127) {
        for(let i=0;i<8;i++) oval(x+r(25),-18-r(5),4,4,'#e94a29');
        rect(x-3,-20,33,16,'#a45232');
        for(let i=0;i<3;i++)rect(x-3,-20+i*6,33,4,'#e69843');
      }
      break;
    case 4: river(p,width,false); break;
    case 5:
      for(let x=0;x<width;x+=38) {
        for(let i=0;i<12;i++){
          const a=x+r(30);
          rect(a,-36,2,23,'#66962f');
          rect(a,-36,2,8,'#ffdc62');
        }
      }
      break;
    case 6:
      for(let x=0;x<width;x+=width/2) {
        at(x+width*.11,-28,()=>pony(p));
        at(x+width*.265,-27,()=>pony(p));
      }
      fence(p,width,level);
      break;
    case 7: river(p,width,true); break;
    case 8:
      rect(0,-43,width,45,'#603c57');
      for(let x=39;x<width;x+=86) at(x,-24,()=>cottage(p,60+r(18),36+r(22)));
      for(let x=0;x<width;x+=Math.round(width/8)) {
        const d=Math.round(width/8);
        for(let i=0;i<d;i++) {
          const y=-77+Math.sin(i*Math.PI/d)*14;
          rect(x+i,y,1,2,'#502f43');
          if(i%20===10) {
            rect(x+i,y,2,6,'#502f43');
            oval(x+i,y+8,4,5,'#ff9742');
            rect(x+i-1,y+5,3,6,'#ffec8b');
          }
        }
        rect(x,-81,4,81,'#412f47');
      }
      break;
    case 9:
    case 10: highlands(p,width,level===9); break;
    default: fence(p,width,level);
  }
  const verge={2:'#773f33',4:'#21829c',5:'#84a536',8:'#55354b',9:'#433a68',10:'#5a516d'};
  if(verge[level]) rect(0,-12,width,14,verge[level]);
}
