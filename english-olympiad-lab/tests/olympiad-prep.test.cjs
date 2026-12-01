const assert = require('node:assert/strict');
const test = require('node:test');
const {existsSync} = require('node:fs');
const {join} = require('node:path');
const {boot} = require('./harness.cjs');

const cloud = grade => ({
  enabled: true, user: {id: 'sample-pupil'},
  profile: {role: 'student', login: 'sample', display_name: 'Sample', school_grade: grade},
  boot(start) { start(); }, onStatus() {}, queue() {},
});

test('grade 8 archive and new practice stay accessible while the senior plan is redirected', () => {
  const b = boot(null, {cloud: cloud(8)});
  assert.match(b.html(), /href="#\/grade8\/prep"/);
  assert.match(b.html(), /district-2024\.pdf/);
  b.navigate('#/grade8/prep/national');
  assert.match(b.html(), /The rope is too short/);
  b.navigate('#/grade11');
  assert.equal(b.ctx.location.hash, '#/grade8');
});

test('senior pupils share the same practice and source links, with valid separate audio files', () => {
  const ten = boot(null, {cloud: cloud(10)}), eleven = boot(null, {cloud: cloud(11)});
  for (const b of [ten,eleven]) {
    assert.match(b.html(), /href="#\/grade11"/);
    b.navigate('#/grade11/archive');
    assert.match(b.html(), /regional-2025-speaking\.pdf/);
    assert.equal((b.html().match(/Түпнұсқа тапсырма \(PDF\)/g)||[]).length,6);
  }
  assert.equal(ten.html(),eleven.html());
  const d=ten.ctx.window.OLYMPIAD_PREP_DATA;
  for (const paper of d.archive) for (const file of [paper.paper,paper.keys,paper.speaking].filter(Boolean)) {
    assert.ok(existsSync(join(__dirname,'../materials/grade11',file)),file);
  }
  for (const modules of Object.values(d.stages)) for (const module of Object.values(modules)) {
    const [first,second]=module.forms;
    for (const [i,item] of first.items.entries()) {
      assert.equal(item.skill,second.items[i].skill);
      assert.notEqual(item.prompt,second.items[i].prompt);
      assert.ok(item.answers.length);
    }
    for (const form of module.forms) if (form.audio) {
      assert.ok(existsSync(join(__dirname,'../materials/practice/listening-'+form.audio+'.mp3')),form.audio);
    }
  }
});

test('retest compares actual answers in new contexts and leaves unanswered skills unassessed', () => {
  const b=boot();
  b.navigate('#/grade11/district/check');
  assert.equal(b.ctx.location.hash,'#/grade11/district');
  assert.match(b.html(),/The panel questioned/);
  assert.doesNotMatch(b.html(),/Answer:|reliability/);
  const submit=id=>b.click({action:'prep-submit',prepId:id});
  submit('11/district/0');
  assert.match(b.nodes.get('prep-message').textContent,/кемінде бір жауап/);
  b.input({prepId:'11/district/0',prepField:'0'},'a');
  b.input({prepId:'11/district/0',prepField:'2'},'has');
  submit('11/district/0');
  b.input({prepId:'11/district/0',prepField:'0'},'b');
  assert.equal(b.lab.getState().olympiadPrep['11/district/0'].answers[0],'a');
  assert.match(b.html(),/1 дұрыс · 1 қайта қарау керек · 1 жауапсыз/);
  assert.match(b.html(),/Бұл дағды бойынша дәлел жоқ/);
  b.navigate('#/grade11/district/check');
  assert.match(b.html(),/The council is investigating/);
  b.input({prepId:'11/district/1',prepField:'0'},'C.');
  b.input({prepId:'11/district/1',prepField:'production'},'<script>draft</script>');
  submit('11/district/1');
  assert.match(b.html(),/Reading · шарт: қайта қарау керек → дұрыс/);
  const reloaded=boot(b.lab.getState());
  reloaded.navigate('#/grade11/district/check');
  assert.match(reloaded.html(),/&lt;script&gt;draft/);
});
