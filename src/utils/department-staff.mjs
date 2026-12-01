const HEAD = 'Завідувач відділу';
const DEPUTY = 'Заступник завідувача відділу';
const ACTING = 'Тимчасово виконує обов’язки завідувача';
const positions = new Map([
  [HEAD, 'Head of Department'],
  [DEPUTY, 'Deputy Head of Department'],
  [ACTING, 'Acting Head of Department'],
  ['Головний науковий співробітник', 'Principal Researcher'],
  ['Провідний науковий співробітник', 'Leading Researcher'],
  ['Старший науковий співробітник', 'Senior Researcher'],
  ['Науковий співробітник', 'Researcher'],
  ['Молодший науковий співробітник', 'Junior Researcher'],
  ['Провідний інженер', 'Leading Engineer']
]);

const approvedMultipleDepartments = new Map([
  ['молтасов андрій валерійович', new Map([[5, 'Старший науковий співробітник'], [8, ACTING]])]
]);

export function nameKey(name) {
  return name.normalize('NFC').replace(/[’ʼ]/gu, "'").trim().replace(/\s+/gu, ' ').toLowerCase();
}

function nameLetters(name) {
  return nameKey(name).replace(/[^\p{L}]/gu, '');
}

function profilePosition(profile, department) {
  const ofDepartment = department.title.replace(/^Відділ /u, 'відділу ');
  const namedUa = new Map([
    [`Завідувач ${ofDepartment}`, HEAD],
    [`Заступник завідувача ${ofDepartment}`, DEPUTY]
  ]);
  const namedEn = new Map([
    [`Head of the ${department.titleEn}`, positions.get(HEAD)],
    [`Deputy Head of the ${department.titleEn}`, positions.get(DEPUTY)]
  ]);
  return {
    position: namedUa.get(profile.position) ?? profile.position,
    positionEn: namedEn.get(profile.positionEn) ?? profile.positionEn
  };
}

function indexProfiles(people) {
  const byUrl = new Map();
  const byName = new Set();
  for (const { id, data } of people) {
    const url = `/people/${id}/`;
    const key = nameKey(data.name);
    if (byUrl.has(url) || byName.has(key)) {
      throw new Error(`Duplicate personal profile for ${data.name}`);
    }
    byUrl.set(url, data);
    byName.add(key);
  }
  return { byUrl, byName };
}

function resolveStaff(person, department, departmentUrl, profiles) {
  const fail = (message) => { throw new Error(`${departmentUrl} ${person.name}: ${message}`); };
  if (!person.name.trim() || !person.nameEn?.trim()) fail('Missing a bilingual staff name');
  const profile = person.url ? profiles.byUrl.get(person.url) : undefined;
  if (person.url && !profile) fail('Staff link does not resolve to a personal profile');
  if (!profile && profiles.byName.has(nameKey(person.name))) fail('Existing profile is missing its staff link');
  if (profile?.historical) fail('Historical profile appears in the current staff');
  if (profile && (nameKey(profile.name) !== nameKey(person.name) || nameKey(profile.nameEn ?? '') !== nameKey(person.nameEn))) {
    fail('Staff name conflicts with the personal profile');
  }

  const isPrimaryDepartment = profile?.departmentUrl === departmentUrl;
  if (isPrimaryDepartment && (person.position !== undefined || person.positionEn !== undefined)) {
    fail('Staff position must come from the primary personal profile');
  }
  if (profile && !isPrimaryDepartment && !approvedMultipleDepartments.has(nameKey(person.name))) {
    fail('Profile belongs to a different department');
  }

  const { position, positionEn } = isPrimaryDepartment ? profilePosition(profile, department) : person;
  if (!position?.trim() || !positionEn?.trim()) fail('Missing a bilingual staff position');
  if (positions.get(position) !== positionEn) fail('Staff position and translation do not match the position glossary');
  return { ...person, position, positionEn };
}

function headMatches(head, staffName, english) {
  const parts = staffName.trim().split(/\s+/u);
  const surname = english ? parts.pop() : parts.shift();
  const initials = parts.map(part => part.endsWith('.') ? part : part[0]).join('');
  const text = nameLetters(head ?? '');
  return [initials + surname, surname + initials, parts.join('') + surname, surname + parts.join('')]
    .some(variant => text.includes(nameLetters(variant)));
}

function checkLeadership(department, staff, path) {
  const heads = staff.filter(({ position }) => position === HEAD || position === ACTING);
  const deputies = staff.filter(({ position }) => position === DEPUTY);
  if (heads.length !== 1 || staff[0] !== heads[0] || deputies.length > 1 || (deputies[0] && staff[1] !== deputies[0])) {
    throw new Error(`${path}: list one head first and, when applicable, one deputy second`);
  }
  const head = heads[0];
  const acting = head.position === ACTING;
  const actingUk = /тимчасово виконує обов[’ʼ']язки завідувача|в\.\s*о\./iu.test(department.head ?? '');
  const actingEn = /\bacting head\b/iu.test(department.headEn ?? '');
  if (!headMatches(department.head, head.name, false) || !headMatches(department.headEn, head.nameEn, true)
      || actingUk !== acting || actingEn !== acting) {
    throw new Error(`${path}: head and headEn must match the first staff member and the leadership role`);
  }
}

export function buildDepartmentStaff(departments, people) {
  const profiles = indexProfiles(people);
  const appointments = new Map();
  const result = new Map();

  for (const { id, data } of departments) {
    // The shared-use centre is a structural unit with its own staff list.
    if (data.number === 0) {
      result.set(id, data.staff);
      continue;
    }
    const path = `/departments/${id}/`;
    const staff = data.staff.map(person => resolveStaff(person, data, path, profiles));
    for (const person of staff) {
      const key = nameKey(person.name);
      const placements = appointments.get(key) ?? new Map();
      if (placements.has(data.number)) throw new Error(`${path}: duplicate staff entry for ${person.name}`);
      placements.set(data.number, person.position);
      appointments.set(key, placements);
    }
    checkLeadership(data, staff, path);
    result.set(id, staff);
  }

  for (const [name, placements] of appointments) {
    if (placements.size > 1 && !approvedMultipleDepartments.has(name)) {
      throw new Error(`Unapproved appointments in multiple departments for ${name}`);
    }
  }
  for (const [name, expected] of approvedMultipleDepartments) {
    const actual = appointments.get(name);
    if (actual?.size !== expected.size || [...expected].some(([department, role]) => actual.get(department) !== role)) {
      throw new Error(`Approved multi-department appointment differs for ${name}`);
    }
  }
  return result;
}
