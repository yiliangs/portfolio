// Run with node concepts/sky-test.cjs. Exercise the shared flight code
// at the essay's scale without a browser or a graphics dependency.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/sky.js','utf8');
const skyRenderer=new Function(source+';return skyRenderer')();
const wind={width:1200,height:720,getContext:()=>({clearRect(){},fillRect(){}})};
const flock=[];
const sky=skyRenderer({querySelector:()=>wind},{right:519,bottom:504,
  track(n,x,y,bx,by,alarm){
    flock[n]={x,y,bx,by,alarm,detour:Math.hypot(bx-x,by-y)};
  }
});

function reset(){
  sky.reset();
  sky.flight(10.6,0);
  assert.equal(flock.length,7);
  assert.ok(flock.every(b=>!b.detour&&!b.alarm));
}

reset();
for(let i=1;i<=720;i++){
  sky.flight((10.6+i/30)%24,1/30);
  assert.ok(flock.every(b=>!b.detour&&!b.alarm),'An undisturbed flight changed');
}

for(const sweep of [false,true]){
  reset();
  const nearest=flock.map(()=>Infinity);
  const firstTurn=new Map();
  for(let frame=0;frame<=450;frame++){
    const previous=flock.slice();
    if(!frame||sweep&&frame<=25){
      const u=sweep?frame/25:1;
      sky.move(320+420*u,680-259*u,frame*1000/60);
    }
    if(frame)sky.flight(10.6+frame/60,1/60);
    for(const [n,b] of flock.entries()){
      nearest[n]=Math.min(nearest[n],Math.hypot(b.bx-740,b.by-421));
      assert.ok(b.bx>=531||b.by>=516,'Entered the bio');
      if(b.alarm&&!firstTurn.has(n))firstTurn.set(n,frame);
      assert.ok(Math.hypot(b.bx-previous[n].bx,b.by-previous[n].by)<6,'Jump in flight');
      for(const other of flock.slice(0,n)){
        assert.ok(Math.hypot(other.bx-b.bx,other.by-b.by)>=18,'Overlapping wings');
      }
      if(!sweep)assert.equal(b.alarm,0);
    }
    if(frame===60){
      const farthest=Math.max(...flock.map(b=>b.detour));
      assert.equal(Math.round(farthest),sweep?116:43,'Figure 2 one-second reading');
      if(sweep)assert.deepEqual(flock.map(b=>b.by<b.y),[false,false,false,false,false,true,true]);
    }
  }
  if(sweep)assert.ok(firstTurn.get(6)<firstTurn.get(0),'Tail of flock should react first');
  assert.ok(nearest.every(d=>d>20&&d<90),'Every bird must pass the parked cursor with room for its wings');
  assert.ok(flock.every(b=>b.detour<1&&!b.alarm),'Flock did not settle');
}

// Brush just the leader. Its neighbour responds to the turn without
// receiving a direct scare, while the far end of the flock holds course.
reset();
sky.move(855,499,0);
sky.move(735,499,100);
sky.leave();
for(let i=1;i<=60;i++)sky.flight(10.6+i/60,1/60);
assert.ok(flock[0].alarm>0&&flock.slice(1).every(b=>!b.alarm));
assert.ok(flock[1].detour>1&&flock[6].detour<.1);

// Identical endpoint, progressively faster approaches. Check a bird clear
// of the text, then sweep a second time before the first escape is over.
function approach(speed){
  reset();
  const {x,y}=flock[0];
  sky.move(x-speed*sky.radius/30,y,0);
  sky.move(x,y,1000/30);
  for(let i=1;i<=8;i++)sky.flight(10.6+i/30,1/30);
  return flock[0].detour;
}
const slow=approach(.25),medium=approach(2),fast=approach(8);
assert.ok(slow<medium&&medium<fast);
const {bx,by,alarm}=flock[0];
sky.move(bx+130,by,265);
sky.move(bx,by,290);
for(let i=9;i<=12;i++)sky.flight(10.6+i/30,1/30);
assert.ok(flock[0].alarm>alarm,'A recovering bird ignored a second pass');

// A cursor can cross the entire flock between draws, then leave the page.
reset();
sky.move(320,645,0);
sky.move(790,410,150);
sky.leave();
sky.flight(10.6+1/30,1/30);
assert.ok(flock.every(b=>!b.alarm),'No time to react');
for(let i=2;i<=7;i++)sky.flight(10.6+i/30,1/30);
assert.ok(flock.every(b=>b.alarm>.5),'Lost a fast crossing');
for(let i=8;i<=180;i++)sky.flight(10.6+i/30,1/30);
assert.ok(flock.every(b=>b.detour<1&&!b.alarm));
console.log('Flight, avoidance, speed, repeated passes, recovery and Figure 2 passed.');
