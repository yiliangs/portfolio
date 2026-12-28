import test from 'node:test';
import assert from 'node:assert/strict';
import {createHeatField,glowWeight} from '../parchment.js';
import {matchRun,recordBurn} from '../concepts/burn-studies.js';

test('settled glow and heat under the u use the same cutoff as the roll',()=>{
  const input=b=>glowWeight(b)**2;
  assert.equal(input(.55),0);
  assert.equal((100*input(.6)).toFixed(2),'1.23');
  assert.equal((100*input(.9)).toFixed(2),'60.49');
  assert.ok(Math.abs(input(.9)/input(.6)-49)<1e-10);
  const distance=300*Math.sqrt(-Math.log(.6)/2.5);
  assert.equal(input(globalThis.TextRippling.falloffs.gaussian(distance,150)),0);
});

test('the same hundred points separate counting from measuring',()=>{
  for(const [spacing,old,atCutoff] of [[1,true,'0.226'],[1,false,'1.000'],[3,true,'0.096'],[3,false,'0.530']]){
    const {frames}=matchRun(spacing,old);
    assert.equal(frames[30].peak.toFixed(3),atCutoff);
    if(old)assert.ok(frames[1].peak<.0224,'The old input must stay below the modern cap');
    if(spacing===3){
      if(old)assert.equal(frames[60].peak,0);
      else assert.ok(frames[60].cells.filter(v=>v>=.22).length>frames[30].cells.filter(v=>v>=.22).length);
    }
  }
});

// Reproduce the readings quoted in Figure 4. The roll stands on end,
// so moving right on the page steps back one row of the heat texture.
test('the tenth step lights the paper, which then lights the next square',()=>{
  const run=duration=>{
    const {heat,stepHeat,width,height}=createHeatField(()=>.5);
    const center=width*(height/2)+width/2;
    const spot=[{u:.5+.5/width,v:.5+.5/height,w:1}];
    const samples=[];
    for(let n=1;n<=100;n++){
      stepHeat(1/60,n<=duration?spot:[],n/60);
      samples[n]=[heat[center],heat[center-width]].map(value=>value.toFixed(3));
    }
    return samples;
  };
  const short=run(9),long=run(10);
  assert.deepEqual(short[9],long[9]);
  assert.equal(short[9][0],'0.202');
  assert.equal(short[10][0],'0.193');
  assert.deepEqual(long[10],['0.224','0.069']);
  assert.equal(long[11][0],'0.234');
  assert.equal(long[45][1],'0.224');
  assert.equal(long[100][0],'1.000');
  assert.deepEqual(short[100],['0.000','0.000']);
});

test('the word eases into one steady glow and fades as the last paper burns',async()=>{
  const {sample,last,ignition,turn}=await recordBurn();
  const heatAcrossWord=t=>{
    const {data,width,height}=sample(t);
    return [545,720,851].map(x=>data[4*(width*height/2+Math.floor(x*width/1440))]);
  };
  // The ink color is mixed by the square root of the light intensity.
  const ink=t=>Math.sqrt(sample(t).glow);
  const rise=[0,.5,1,1.5,2].map(ink);
  assert.deepEqual(rise,[0,.15625,.5,.84375,1]);
  assert.ok(ignition>1&&ignition<2);
  for(const t of [2,3,6,12,last-3])assert.equal(ink(t),1);
  const fall=[last-2,last-1.5,last-1,last-.5,last,turn-.6].map(ink);
  assert.ok(fall.every((x,i)=>x<(i?fall[i-1]:1)));
  assert.ok(fall[0]>.9&&fall[4]<.15);
  assert.deepEqual(heatAcrossWord(1),[0,0,0]);
  assert.deepEqual(heatAcrossWord(3),[0,255,0]);
  assert.deepEqual(heatAcrossWord(8),[255,255,255]);
});

test('the two clocks share a repeatable glow, burn and complete return',async()=>{
  const {sample,last,turn,end}=await recordBurn();
  const holes=t=>sample(t).data.filter((value,i)=>i%4===1&&value===255).length;
  const initial=sample(0).data.slice();
  const mid=sample(6).data.slice();
  const glow=sample(6).glow;
  for(const t of [0,turn-.6,end])assert.equal(sample(t).glow,0);
  assert.equal(holes(0),0);
  assert.ok(holes(6)>0&&holes(6)<96*64);
  assert.equal(holes((last+turn)/2),96*64);
  assert.ok(holes((turn+end)/2)>0&&holes((turn+end)/2)<96*64);
  assert.deepEqual(sample(end).data,initial);
  assert.deepEqual(sample(6).data,mid);
  assert.equal(sample(6).glow,glow);
});
