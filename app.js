'use strict';
const axes = globalThis.VALUES;
const questions = axes.flatMap((axis, a) => axis[4].map(([direction, text]) => ({a,direction,text})));
function score(answers) {
  return axes.map((_, a) => {
    let total = 0, n = 0;
    questions.forEach((q,i) => {
      if (q.a !== a || ![-2,-1,0,1,2].includes(answers[i])) return;
      total += q.direction * answers[i]; n++;
    });
    // Positive and negative half-points round symmetrically.
    return {balance:n ? Math.sign(total)*Math.round(50*Math.abs(total)/n) || 0 : null,n};
  });
}
if (typeof module !== 'undefined') module.exports = {questions,score};
if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);
  const add = (parent, tag, content, cls) => {
    const child = document.createElement(tag);
    if (content !== undefined) child.textContent = content;
    if (cls) child.className = cls;
    parent.append(child); return child;
  };
  let answers = [], position=0, mode='home', report='';
  const labels=['Strongly agree','Agree','Neutral or unsure','Disagree','Strongly disagree'];
  const accents=['#86c7b4','#75b4a7','#b4c0cf','#e1a484','#eb875f'];
  function show(next) {
    mode=next;
    for(const s of ['home','quiz','results']) el(s).hidden=s!==next;
  }
  function start() {
    answers=[]; position=0; renderQuestion();
  }
  function jumpTop(target) {
    target.focus({preventScroll:true}); window.scrollTo(0,0);
  }
  function answer(value) {
    answers[position]=value;
    if (++position===questions.length) renderResults(); else renderQuestion();
  }
  function renderQuestion() {
    show('quiz');
    const q=questions[position], axis=axes[q.a];
    el('theme').textContent='AXIS '+(q.a+1)+' / '+axis[0];
    el('count').textContent=(position+1)+' of '+questions.length;
    el('progress').max=questions.length;
    el('progress').value=position+1;
    el('statement').textContent=q.text;
    el('choices').replaceChildren();
    labels.forEach((label,i)=>{
      const btn=add(el('choices'),'button',undefined,'choice');
      btn.type='button'; btn.style.setProperty('--stripe',accents[i]);
      if(answers[position]===2-i) { btn.classList.add('selected'); btn.setAttribute('aria-label',label+' (previous answer)'); }
      add(btn,'span',label); add(btn,'kbd',i+1).setAttribute('aria-hidden','true');
      btn.onclick=()=>answer(2-i);
    });
    el('back').disabled=position===0;
    el('skip').textContent=answers[position]===null ? 'Skip again' : 'Skip question';
    jumpTop(el('statement'));
  }
  function renderResults() {
    show('results');
    el('bars').replaceChildren(); el('notice').textContent='';
    const scores=score(answers), count=scores.reduce((sum,s)=>sum+s.n,0);
    el('summary').textContent=count ? count+' of '+questions.length+' answered. Each marker shows which way you leaned on that axis.' : 'You skipped every statement, so there’s nothing to score. Review your answers or start over.';
    el('copy').disabled=!count;
    const lines=[];
    scores.forEach(({balance,n},i)=>{
      const [title,left,right,description]=axes[i];
      const section=add(el('bars'),'article',undefined,'axis');
      add(section,'h2',title);
      const ends=add(section,'div',undefined,'ends');
      add(ends,'span',left); add(ends,'span',right);
      const bar=add(section,'div',undefined,'bar');bar.setAttribute('aria-hidden','true');
      let result='Not scored';
      if(n) {
        const where=50+balance/2;
        const fill=add(bar,'span',undefined,'fill');
        fill.style.left=Math.min(50,where)+'%';
        fill.style.width=Math.abs(where-50)+'%';
        fill.style.background=balance<0?'var(--cool)':'var(--warm)';
        const mark=add(bar,'span',undefined,'mark');mark.style.left=where+'%';
        result=balance===0?'Centered / mixed':Math.abs(balance)+'/100 toward '+(balance<0?left:right);
      }
      add(section,'p',description);
      add(section,'p',result+' · '+n+'/'+axes[i][4].length+' answered');
      lines.push(title+': '+result+' ('+n+'/'+axes[i][4].length+')');
    });
    report='Conservative Values — my results\n'+lines.join('\n')+'\n'+location.href.split(/[?#]/)[0];
    jumpTop(el('results-heading'));
  }
  axes.forEach(([title,left,right])=>{const li=add(el('axes'),'li');add(li,'b',title); add(li,'span',left+' / '+right);});
  el('start').onclick=start;
  el('back').onclick=()=>{if(position>0){position--;renderQuestion();}};
  el('skip').onclick=()=>answer(null);
  el('again').onclick=()=>{answers=[];position=0;show('home');jumpTop(el('start'));};
  el('review').onclick=()=>{position=questions.length-1;renderQuestion();};
  el('copy').onclick=async()=>{
    try {await navigator.clipboard.writeText(report); el('notice').textContent='Results copied.';}
    catch {el('notice').textContent='Couldn’t copy automatically. Select your results below to copy them manually.';}
  };
  document.addEventListener('keydown',e=>{
    if(mode!=='quiz'||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
    if(/^[1-5]$/.test(e.key)){e.preventDefault();answer(3-Number(e.key));}
  });
}
