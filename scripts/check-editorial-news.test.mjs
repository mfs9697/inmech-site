import test from 'node:test';
import assert from 'node:assert/strict';
import { accessDescription, kyivDay, homeSelection, activeOn, chronological, selectHomeHighlight } from '../src/utils/editorial.mjs';

import { homeQuickHighlights } from '../src/data/homeQuickHighlights.mjs';

const focus = { priority: 2, start: '2026-12-05', end: '2026-12-25' };
const entry = (id, day, fields = {}) => ({ id, data: { date: new Date(day), ...fields } });
const award = entry('award','2026-11-30',{ achievement: true, focus: { priority: 1, start: '2026-11-30', end: '2027-01-13' } });
const young = entry('young','2026-12-05',{ achievement: true, focus });
const ordinary = Array.from({ length: 4 }, (_, i) => entry('news-' + i, '2026-12-06', { featured: true }));
const entries = [young, ...ordinary, award];

test('selection on inclusive dates and across New Year', () => {
  for (const [day, ids] of [
    ['2026-11-29', []], ['2026-12-04',['award']], ['2026-12-05',['award','young']],
    ['2026-12-25',['award','young']], ['2026-12-26',['award']], ['2027-01-13',['award']], ['2027-01-14',[]]
  ]) {
    const selected = homeSelection(entries, day);
    assert.deepEqual(selected.focus.map(item => item.id), ids);
    assert.equal(selected.latest.length, 4);
    assert.ok(selected.latest.every(item => !selected.focus.includes(item)));
  }
  assert.deepEqual(homeSelection(entries,'2026-12-07').latest, ordinary);
  assert.equal(entries.filter(item => item.data.achievement).length, 2);
  assert.equal([...entries].sort(chronological)[0], ordinary[0]);
});

test('third candidate, date and stable ID break ties', () => {
  const next = entry('another','2026-12-06',{ focus });
  assert.deepEqual(homeSelection([...entries,next],'2026-12-07').focus,[award,next]);
  const tie = entry('a','2026-12-06',{ focus });
  assert.deepEqual(homeSelection([...entries,next,tie],'2026-12-07').focus,[award,tie]);
});

test('Kyiv midnight expires practical access', () => {
  const period = { start: '2026-12-02', end: '2027-12-01' };
  assert.ok(activeOn(period, kyivDay(new Date('2027-12-01T21:59:59Z'))));
  assert.ok(!activeOn(period, kyivDay(new Date('2027-12-01T22:00:00Z'))));
});

test('renewed access updates the displayed range and the visibility window together', () => {
  const original = { start: '2026-12-02', end: '2027-12-01' };
  const renewed = { start: '2027-12-02', end: '2028-12-01' };
  for (const [en, dates] of [[true, ['December 2, 2027', 'December 1, 2028']], [false, ['2 грудня 2027', '1 грудня 2028']]]) {
    for (const date of dates) assert.ok(accessDescription(renewed, en).includes(date));
    assert.notEqual(accessDescription(original, en), accessDescription(renewed, en));
  }
  assert.equal(activeOn(original, renewed.start), false);
  assert.equal(activeOn(renewed, renewed.start), true);
  assert.equal(activeOn(renewed, '2028-12-02'), false);
});

test('quick access: inclusive deadline and Kyiv midnight', () => {
  const [ms28] = homeQuickHighlights;
  assert.equal(selectHomeHighlight(homeQuickHighlights, '2026-12-04'), null);
  assert.equal(selectHomeHighlight(homeQuickHighlights, '2026-12-05'), ms28);
  assert.equal(selectHomeHighlight(homeQuickHighlights, kyivDay(new Date('2027-01-31T21:59:59Z'))), ms28);
  assert.equal(selectHomeHighlight(homeQuickHighlights, kyivDay(new Date('2027-01-31T22:00:00Z'))), null);
});

test('quick access supports updated sections, priority and deterministic ties', () => {
  const [ms28] = homeQuickHighlights;
  const update = { id: 'section', kind: 'update', priority: 2, start: '2027-01-28', end: '2027-02-05' };
  assert.equal(selectHomeHighlight([update, ms28], '2027-01-30'), ms28);
  assert.equal(selectHomeHighlight([ms28, update], '2027-02-01'), update);
  assert.equal(selectHomeHighlight([ms28, update], '2027-02-06'), null);
  const urgent = { ...update, priority: 1 };
  assert.equal(selectHomeHighlight([ms28, urgent], '2027-01-30'), urgent);
  const tie = { ...urgent, id: 'a' };
  assert.equal(selectHomeHighlight([urgent, tie], '2027-01-30'), tie);
});
