const test = require('node:test');
const assert = require('node:assert/strict');
require('./values.js');
const {questions,score} = require('./app.js');
test('42 original prompts on seven balanced axes',()=>{
  assert.equal(questions.length,42);
  assert.equal(new Set(questions.map(q=>q.text)).size,42);
  for(let a=0;a<7;a++) {
    const qs=questions.filter(q=>q.a===a);
    assert.equal(qs.length,6);
    assert.equal(qs.reduce((sum,q)=>sum+q.direction,0),0);
  }
});
test('consistent answers reach both endpoints on every axis',()=>{
  for(const d of [1,-1]) assert.deepEqual(score(questions.map(q=>2*d*q.direction)),Array(7).fill({balance:d*100,n:6}));
});
test('neutral, skipped and unscored are distinct',()=>{
  assert.deepEqual(score(questions.map(()=>0)),Array(7).fill({balance:0,n:6}));
  assert.deepEqual(score(questions.map(()=>null)),Array(7).fill({balance:null,n:0}));
  assert.deepEqual(score([2,null,0])[0],{balance:50,n:2});
});
test('straight-lining agreement centers each balanced axis',()=>{
  assert.deepEqual(score(questions.map(()=>2)),Array(7).fill({balance:0,n:6}));
});
test('revising a response replaces it and does not increase the count',()=>{
  const responses=[1];assert.deepEqual(score(responses)[0],{balance:50,n:1});
  responses[0]=-1;assert.deepEqual(score(responses)[0],{balance:-50,n:1});
});

const {matchProfiles,PROFILES}=require('./profiles.js');
const asScores = vector => vector.map(balance=>({balance,n:6}));
test('profile vectors cover all seven axes and each identifies its own nearest match',()=>{
  for(const [name,,vector] of PROFILES){
    assert.equal(vector.length,7);
    assert.equal(matchProfiles(asScores(vector)).ranked[0].name,name);
  }
});
test('a socially liberal and pro-welfare pattern can match outside conservatism',()=>{
  const r=matchProfiles(asScores([-56,-22,-88,-72,-12,-43,84]));
  assert.equal(r.state,'clear');
  assert.equal(r.ranked[0].name,'Social liberal');
});
test('missing, centered, near-tied and distant patterns are distinguished',()=>{
  assert.equal(matchProfiles(asScores([0,0,0,0,0,0,0])).state,'centered');
  assert.equal(matchProfiles(asScores([100,100,100,100])).state,'insufficient');
  const a=PROFILES[1][2], b=PROFILES[2][2];
  assert.equal(matchProfiles(asScores(a.map((v,i)=>(v+b[i])/2))).state,'close');
  assert.equal(matchProfiles(asScores([100,-100,-100,100,-100,100,-100])).state,'distant');
});
test('sports inclusion and deportation point to the intended poles',()=>{
  const sports=questions.find(q=>q.text.includes('girls’ school sports'));
  const deportation=questions.find(q=>q.text.includes('criminal convictions should be deported'));
  assert.equal(sports?.a,2);
  assert.equal(sports?.direction,-1);
  assert.equal(deportation?.a,3);
  assert.equal(deportation?.direction,1);
});
