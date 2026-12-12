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
