'use strict';
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const src=['content','papers','short','editor'].map(n=>fs.readFileSync('game/'+n+'.js','utf8')).join('\n');
vm.runInNewContext(src+`
const issues=[];
assert.equal(assignments.length,112);
for (const q of assignments) {
 const a=assess(q,q.en);
 if(!a.n||a.count!==a.n||a.polarity||a.tag!=='撞脸参考译文')issues.push([q.key,a.tag,a.checks.filter(c=>!c.hit).map(c=>c.name)]);
 if(q.level){
  const len=q.cn.match(/[一-鿿]/g).length;
  assert.ok(len>=q.level*20+60&&len<=q.level*20+80);
 }
 for (const str of ['xx','我不会','I am superman','<p>hello</p>','I rode on a horse.','1234','😊']) {
  const r=assess(q,str);
  assert.ok(r.roast&&r.suggestion&&r.heat>=0&&r.heat<=100);
 }
}
console.log('Reference mismatches',issues);
assert.equal(issues.length,0);
const q=freestyle[73],a=assess(q,'I come on a horse.');
assert.ok(a.roast.includes('宿管'));
assert.ok(assess(q,'I am on my way.',1,a).roast.includes('下班'));
assert.ok(assess(freestyle[84],'This coat is 80% off.').polarity);
assert.ok(assess(freestyle[84],'This coat is 20% off.').count===2);
console.log('PASS reference texts, replay, arbitrary text and cue recognition');
`,{assert,console});
