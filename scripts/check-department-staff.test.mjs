import assert from 'node:assert/strict';
import test from 'node:test';
import { buildDepartmentStaff } from '../src/utils/department-staff.mjs';

const head = 'Завідувач відділу';
const deputy = 'Заступник завідувача відділу';
const senior = 'Старший науковий співробітник';
const acting = 'Тимчасово виконує обов’язки завідувача';
const moltasov = { name: 'Молтасов Андрій Валерійович', nameEn: 'Andrii V. Moltasov' };
const lead = { name: 'Гнатюк Ольга Іванівна', nameEn: 'Olha I. Hnatiuk' };
const assistant = { name: 'Савчук Петро Остапович', nameEn: 'Petro O. Savchuk' };

function fixture() {
  const people = [
    { id: 'hnatiuk', data: { ...lead, position: 'Завідувач відділу механіки', positionEn: 'Head of the Department of Mechanics', departmentUrl: '/departments/mechanics/' } },
    { id: 'savchuk', data: { ...assistant, position: deputy, positionEn: 'Deputy Head of Department', departmentUrl: '/departments/mechanics/' } }
  ];
  const mechanics = {
    id: 'mechanics',
    data: {
      number: 3, title: 'Відділ механіки', titleEn: 'Department of Mechanics',
      head: 'учений О.І. Гнатюк', headEn: 'O.I. Hnatiuk',
      staff: [{ ...lead, url: '/people/hnatiuk/' }, { ...assistant, url: '/people/savchuk/' }]
    }
  };
  const structures = {
    id: 'structures',
    data: {
      number: 5, head: 'І.І. Ткачук', headEn: 'I.I. Tkachuk',
      staff: [
        { name: 'Ткачук Іван Іванович', nameEn: 'Ivan I. Tkachuk', position: head, positionEn: 'Head of Department' },
        { ...moltasov, position: senior, positionEn: 'Senior Researcher' }
      ]
    }
  };
  const creep = {
    id: 'creep',
    data: {
      number: 8, head: 'А.В. Молтасов (тимчасово виконує обов’язки завідувача)', headEn: 'Andrii V. Moltasov (Acting Head)',
      staff: [{ ...moltasov, position: acting, positionEn: 'Acting Head of Department' }]
    }
  };
  return { people, mechanics, structures, creep };
}

function resolve({ people, mechanics, structures, creep }) {
  return buildDepartmentStaff([mechanics, structures, creep], people);
}

test('profile data, linked names, independent positions and the approved second appointment', () => {
  const result = resolve(fixture());
  assert.deepEqual(result.get('mechanics').map(row => row.position), [head, deputy]);
  assert.deepEqual(result.get('mechanics').map(row => row.positionEn), ['Head of Department', 'Deputy Head of Department']);
  assert.equal(result.get('structures')[1].position, senior);
  assert.equal(result.get('creep')[0].position, acting);
});

const regressionCases = [
  ['missing Ukrainian position in a profile', f => { delete f.people[1].data.position; }, /Missing a bilingual staff position/],
  ['missing English position without a profile', f => { delete f.structures.data.staff[1].positionEn; }, /Missing a bilingual staff position/],
  ['conflicting languages in a profile', f => { f.people[1].data.positionEn = 'Leading Researcher'; }, /translation do not match/],
  ['primary department overrides a profile', f => { f.mechanics.data.staff[0].position = senior; }, /must come from the primary personal profile/],
  ['duplicate staff row', f => { f.mechanics.data.staff.push(f.mechanics.data.staff[1]); }, /duplicate staff entry/],
  ['duplicate profile under another URL', f => { f.people.push({ ...f.people[0], id: 'another-url' }); }, /Duplicate personal profile/],
  ['unresolved profile route', f => { f.mechanics.data.staff[1].url = '/people/missing/'; }, /Staff link does not resolve/],
  ['unlinking an existing profile', f => { delete f.mechanics.data.staff[1].url; }, /Existing profile is missing/],
  ['name and profile disagree', f => { f.mechanics.data.staff[1].nameEn = 'Incorrect spelling'; }, /Staff name conflicts/],
  ['using a historical profile as current staff', f => { f.people[1].data.historical = true; }, /Historical profile/],
  ['incorrect bilingual head labels', f => { f.mechanics.data.headEn = 'X.Y. Hnatiuk'; }, /head and headEn must match/],
  ['incorrect acting status', f => { f.creep.data.headEn = 'Andrii V. Moltasov'; }, /head and headEn must match/],
  ['deputy ordered before the head', f => { f.mechanics.data.staff.reverse(); }, /list one head first/],
  ['unapproved second department', f => { f.creep.data.staff.push({ ...f.structures.data.staff[0], position: senior, positionEn: 'Senior Researcher' }); }, /Unapproved appointments/],
  ['incorrect role in an approved second department', f => { Object.assign(f.structures.data.staff[1], { position: 'Науковий співробітник', positionEn: 'Researcher' }); }, /Approved multi-department appointment differs/],
  ['missing an approved department placement', f => { f.structures.data.staff.pop(); }, /Approved multi-department appointment differs/]
];

for (const [description, edit, error] of regressionCases) {
  test(`rejects ${description}`, () => {
    const input = fixture();
    edit(input);
    assert.throws(() => resolve(input), error);
  });
}
