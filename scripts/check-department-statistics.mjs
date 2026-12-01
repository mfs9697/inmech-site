import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

function readStatistics(path) {
  const html = readFileSync(path, 'utf8');
  const capture = pattern => [...html.matchAll(pattern)].map(match => Number(match[1]));
  const metric = key => {
    const values = capture(new RegExp(`data-statistic="${key}"[^>]*>\\s*(\\d+)\\s*<`, 'g'));
    assert.equal(values.length, 1, `${path}: missing or repeated ${key} metric`);
    return values[0];
  };
  const attributes = name => capture(new RegExp(`data-${name}="(\\d+)"`, 'g'));
  const chartStaff = capture(/data-direction-staff(?:="")?[^>]*>\s*(\d+)\s*</g);
  const chartDepartments = attributes('direction-departments');
  const groupStaff = attributes('group-staff');
  const [assignments] = attributes('assignment-count');
  const [engineers] = attributes('engineer-count');
  const departments = [...html.matchAll(/data-department-staff="(\d+)"[^>]*>\s*<strong[^>]*>\s*(\d+)\s*</g)]
    .map(([, department, staff]) => [+department, +staff])
    .sort(([a], [b]) => a - b);

  const directions = metric('direction');
  const departmentCount = metric('department');
  const staff = metric('staff');
  assert.equal(chartStaff.length, directions, `${path}: chart must include every research area`);
  assert.equal(chartDepartments.length, directions, `${path}: missing department counts for research areas`);
  assert.deepEqual(groupStaff, chartStaff, `${path}: group labels and chart counts differ`);
  assert.equal(departments.length, departmentCount, `${path}: missing counts on department cards`);
  assert.equal(new Set(departments.map(([number]) => number)).size, departmentCount);
  assert.ok(departments.every(([number]) => number > 0), `${path}: the shared-use centre is not a research department`);
  assert.equal(chartDepartments.reduce((a, b) => a + b, 0), departmentCount);
  assert.equal(departments.reduce((sum, [, count]) => sum + count, 0), assignments);
  assert.ok(staff <= assignments && engineers <= staff, `${path}: invalid staff totals`);
  assert.match(html, /href="[^"]*\/departments\/lms-scadas-mobile-center\/"/, `${path}: missing shared-use centre card`);
  return { directions, departmentCount, staff, assignments, engineers, chartStaff, chartDepartments, departments };
}

const uk = readStatistics('dist/departments/index.html');
const en = readStatistics('dist/en/departments/index.html');
assert.deepEqual(uk, en, 'Ukrainian and English department statistics differ');

if (process.argv.includes('--snapshot-2026-12-01')) {
  assert.deepEqual(uk, {
    directions: 5, departmentCount: 11, staff: 101, assignments: 102, engineers: 7,
    chartStaff: [34, 17, 14, 20, 17], chartDepartments: [3, 2, 2, 2, 2],
    departments: [13, 9, 12, 7, 10, 6, 8, 10, 10, 8, 9].map((count, index) => [index + 1, count])
  }, '1 December 2026 staff snapshot differs');
  console.log('1 December 2026 staff snapshot passed.');
}
console.log(`Department statistics agree in UA and EN: ${uk.directions} research areas, ${uk.departmentCount} departments, ${uk.staff} people, ${uk.assignments} appointments, ${uk.engineers} leading engineers.`);
