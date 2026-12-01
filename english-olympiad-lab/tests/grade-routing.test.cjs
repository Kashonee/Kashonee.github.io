const assert = require('node:assert/strict');
const test = require('node:test');
const {boot} = require('./harness.cjs');

function student(school_grade) {
  const cloud = {
    enabled: true,
    user: {id: 'test-student'},
    profile: {role: 'student', login: 'pupil', display_name: 'Pupil', school_grade},
    boot(start) { start(); },
    onStatus() {},
  };
  return boot(null, {cloud});
}

test('the grade 8 account opens and stays in its own preparation routes', () => {
  const b = student(8);
  assert.equal(b.ctx.location.hash, '#/grade8');
  assert.match(b.html(), /8 сынып · Олимпиада архиві/);
  const allowed = /^#\/(?:grade8(?:\/|$)|account$|assignments\/)/;
  const assertGrade8Links = () => {
    const routes = Array.from(b.html().matchAll(/href="(#\/[^"]+)"/g), m => m[1]);
    assert.ok(routes.length > 0);
    assert.ok(routes.every(route => allowed.test(route)), routes.join(', '));
  };
  assertGrade8Links();
  for (const route of ['#/platform', '#/learn/G02/0', '#/diagnostic/1/0', '#/mocks', '#/writing']) {
    b.navigate(route);
    assert.equal(b.ctx.location.hash, '#/grade8');
    assertGrade8Links();
  }
  b.navigate('#/path');
  assert.equal(b.ctx.location.hash, '#/grade8/path');
  assert.match(b.html(), /Алдымен бастапқы нәтиже жина/);
  assertGrade8Links();
  b.navigate('#/grade8/train/G02');
  assert.match(b.html(), /8 сынып · Тақырыптық жаттығу/);
  assertGrade8Links();
  b.navigate('#/vocab');
  assert.equal(b.ctx.location.hash, '#/grade8/vocab');
  assert.match(b.html(), /50 сөз/);
  b.navigate('#/account');
  assert.match(b.html(), /Сынып: <strong>8<\/strong>/);
});

test('grades 10 and 11 share the current course with their own assigned profile grades', () => {
  const grade10 = student(10);
  const grade11 = student(11);
  for (const [grade, b] of [[10, grade10], [11, grade11]]) {
    assert.equal(b.ctx.location.hash, '#/home');
    assert.match(b.html(), new RegExp(grade + ' сынып'));
    assert.doesNotMatch(b.html(), /data-study-profile="grade"/);
    b.navigate('#/learn/G02/0');
    assert.match(b.html(), /Қысқа сабақ/);
  }
  assert.equal(grade10.html(), grade11.html());
});
