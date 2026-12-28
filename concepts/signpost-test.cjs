// Run with node concepts/signpost-test.cjs. The article quotes these runs.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/signpost.js','utf8');
const {signpostGrowthRun,signpostReplay,signpostField,signpostStart,signpostStudy,signpostRamp,signpostKey,signpostLetter}=
  new Function(source+'\nreturn {signpostGrowthRun,signpostReplay,signpostField,signpostStart,signpostStudy,signpostRamp,signpostKey,signpostLetter}')();

const drops=signpostStudy(false);
assert.equal(drops.frames[0].filter(v=>v===1).length,27);
for(const i of [6*55+12,10*55+28,5*55+43]){
  assert.equal(signpostRamp[signpostKey(drops.frames[240/drops.stride][i])],' ');
}

const name=signpostStudy(true);
const gap=11*name.field.cols+18;
assert.equal(name.field.marks[gap-1],'█');
assert.equal(name.field.marks[gap+1],'█');
assert.equal(name.field.marks[gap],undefined);
assert.equal(name.frames[18][gap].toFixed(4),'0.3659');
assert.equal(name.frames[19][gap].toFixed(4),'0.3863');
assert.equal(name.frames.findIndex(v=>signpostRamp[signpostKey(v[gap])]==='█'),19);

const changes=[];
let value=0,previous='';
for(let frame=1;frame<=90;frame++){
  value+=.022*(1-value);
  const glyph=signpostLetter('Y',value);
  if(glyph!==previous)changes.push([frame,glyph]);
  previous=glyph;
}
assert.deepEqual(changes,[[4,'·'],[13,'░'],[27,'▒'],[48,'▓'],[86,'Y']]);

// The neighbor across the seam receives the same flux as the one to the right.
const field=signpostField(11,11);
field.mark(0,5,'║');
field.fixed[5*11+2]=1;
field.step(.037,.060);
assert.equal(field.v[5*11+1],field.v[5*11+10]);
assert.ok(field.v[5*11+1]>0);
field.brush(25,88);
field.step(.037,.060);
assert.equal(field.v[5*11+2],0);
// Every key in the live diagram must point to an actual sample.
const map=signpostField(71,29);
signpostStart(map,740,15);
assert.equal(new Set(Array.from(map.v,signpostKey)).size,12);
assert.equal(signpostRamp[signpostKey(.2)],'=');
assert.equal(signpostRamp[signpostKey(.24)],'+');

// Compare the local pass with a full step on the same initial grid.
const local=signpostField(41,25),globalStep=signpostField(41,25);
for(const f of [local,globalStep])signpostStart(f,160,13);
const before=local.v.slice();
assert.deepEqual(before,globalStep.v);
local.step(.037,.060,{x:205,y:200},70);
globalStep.step(.037,.060);
for(let i=0;i<before.length;i++){
  const d=Math.hypot(i%41*10+5-205,Math.floor(i/41)*16+8-200);
  assert.equal(local.v[i],d<70?globalStep.v[i]:before[i]);
}
const untouched=signpostField(41,25),visited=signpostField(41,25);
for(const f of [untouched,visited])signpostStart(f,160,13);
for(let frame=0;frame<40;frame++){
  untouched.advance(null);
  visited.advance(frame<20?{x:100+frame*10,y:180}:null);
}
assert.ok(visited.v.some((value,i)=>value-untouched.v[i]>.01));
assert.ok(visited.v.some((value,i)=>untouched.v[i]-value>.01));
// Figure 4. Recording the trail must leave the actual reaction unchanged.
const tinted=signpostField(31,15),plain=signpostField(31,15);
const tint=new Float32Array(31*15);
for(const f of [tinted,plain])f.advance({x:155,y:120},1,f===tinted?tint:null);
assert.deepEqual(tinted.u,plain.u);
assert.deepEqual(tinted.v,plain.v);
assert.equal(tint[232],1);
assert.equal(tint[236],0);
const once=signpostReplay(signpostField(31,15),1,100);
const twice=signpostReplay(signpostField(31,15),2,100);
assert.deepEqual(once[1].v,twice[1].v);
assert.ok(Math.max(...once[44].v)<.001);
assert.ok(Math.max(...twice[44].v)>.38);
assert.ok(twice[100].v[232]<.05);

// Figure 5. A fixed pair of cells lets the reader see the bright tip move.
const {frames}=signpostGrowthRun();
const center=10*59+29,a=9*59+30,b=a+4;
assert.ok(frames[0].v[center]>.4);
assert.ok(frames[40].v[center]<.001&&frames[40].u[center]>.96);
const {u,v}=frames[90];
assert.equal(v[a].toFixed(3),'0.386');
assert.equal(v[b].toFixed(3),'0.258');
assert.equal(signpostRamp[signpostKey(v[a])],'█');
assert.equal(signpostRamp[signpostKey(v[b])],'+');
const ratio=(u[a]*v[a]**2)/(u[b]*v[b]**2);
assert.ok(ratio>1.98&&ratio<2.06);
assert.ok(v[a-1]<v[a]&&v[a+1]<v[a]);
assert.ok(frames[120].v[a-1]>frames[120].v[a]);
console.log('Signpost studies passed.');
