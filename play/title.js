import { pixels } from './pixels.js?v=20261226.2';

// Hand-lettered on a seven-row grid. Draw the edges together to join adjacent letters.
const letters = {
  A: ['011110','111111','110011','110011','111111','110011','110011'],
  C: ['011110','111111','110011','110000','110011','111111','011110'],
  E: ['111111','111111','110000','111110','110000','111111','111111'],
  G: ['011110','111111','110000','110111','110011','111111','011110'],
  H: ['110011','110011','110011','111111','110011','110011','110011'],
  P: ['111110','111111','110011','111111','111110','110000','110000'],
  R: ['111110','111111','110011','111110','111110','110011','110011'],
  S: ['011111','111111','110000','011110','000011','111111','111110'],
  T: ['111111','111111','001100','001100','001100','001100','001100']
};

export function title(canvas, narrow) {
  canvas.width=narrow?184:344;
  canvas.height=narrow?106:76;
  const {rect, at}=pixels(canvas);
  const ink='#19263a';
  function word(label,x,y,s,gold) {
    const dots=[];
    let pen=x;
    for(const letter of label) {
      if(letter===' ') {pen+=3*s; continue;}
      letters[letter].forEach((row,j)=>{
        for(let i=0;i<row.length;i++){
          if(row[i]==='1') dots.push([pen+i*s,y+j*s,j,letters[letter][j-1]?.[i]!=='1']);
        }
      });
      pen+=7*s;
    }
    const edge=s===2?2:3;
    for(const [x,y] of dots)rect(x-edge,y-edge,s+edge*2,s+edge*2+s+1,ink);
    for(const [x,y] of dots)rect(x,y+s,s,s,gold?'#b7532f':'#7295b9');
    for(const [x,y,j,top] of dots) {
      rect(x,y,s,s,gold?(j>=5?'#ffad2b':'#ffd444'):j>=5?'#e1f3fc':'#fffff4');
      if(top && s>2)rect(x,y,s,1,gold?'#fff994':'#fff');
    }
  }
  const mid=canvas.width/2;
  word('THE GREAT',mid-58,4,2,false);
  for(const d of [-1,1]) {
    at(mid+70*d,10,()=>{
      rect(-6,-1,13,5,ink);
      rect(0,-1,11*d,5,ink);
      rect(-5,0,10,2,'#ffde42');
      rect(0,0,10*d,2,'#ffde42');
    });
  }
  if(narrow) {
    word('SHEEP',mid-68,28,4,false);
    word('ESCAPE',mid-82,68,4,true);
  } else {
    word('SHEEP',14,32,4,false);
    word('ESCAPE',166,32,4,true);
  }
  for(const [x,y] of narrow?[[10,39],[172,29]]:[[48,15],[303,13],[320,21],[26,22]]) {
    rect(x-1,y-5,3,11,ink);
    rect(x-4,y-1,9,3,ink);
    rect(x-2,y-2,5,5,ink);
    rect(x-3,y,7,1,'#ffea62');
    rect(x,y-4,1,9,'#ffea62');
    rect(x-1,y-1,3,3,'#fff9b8');
  }
}
