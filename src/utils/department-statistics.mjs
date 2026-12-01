import { buildDepartmentStaff, nameKey } from './department-staff.mjs';

export function buildDepartmentStatistics(departments, people) {
  const staffByDepartment = buildDepartmentStaff(departments, people);
  const groups = new Map();
  const staff = new Set();
  const engineers = new Set();
  let departmentCount = 0;
  let assignmentCount = 0;

  for (const entry of [...departments].sort((a, b) => a.data.order - b.data.order)) {
    const { id, data } = entry;
    if (!groups.has(data.group)) {
      groups.set(data.group, {
        title: data.group, titleEn: data.groupEn ?? data.group,
        entries: [], departmentCount: 0, staff: new Set()
      });
    }
    const group = groups.get(data.group);
    if (data.number === 0) {
      group.entries.push({ entry, staffCount: undefined });
      continue;
    }

    const members = staffByDepartment.get(id);
    group.entries.push({ entry, staffCount: members.length });
    group.departmentCount++;
    departmentCount++;
    assignmentCount += members.length;
    for (const person of members) {
      const key = nameKey(person.name);
      group.staff.add(key);
      staff.add(key);
      if (person.position === 'Провідний інженер') engineers.add(key);
    }
  }

  return {
    departmentCount,
    staffCount: staff.size,
    assignmentCount,
    engineerCount: engineers.size,
    groups: [...groups.values()].map(({ staff, ...group }) => ({ ...group, staffCount: staff.size }))
  };
}

const forms = {
  direction: {
    uk: ['науковий напрям', 'наукові напрями', 'наукових напрямів'],
    en: ['research area', 'research areas']
  },
  department: {
    uk: ['науковий відділ', 'наукові відділи', 'наукових відділів'],
    en: ['research department', 'research departments']
  },
  staff: {
    uk: ['співробітник', 'співробітники', 'співробітників'],
    en: ['staff member', 'staff members']
  }
};
const ukrainian = new Intl.PluralRules('uk');

export function statisticLabel(kind, value, lang) {
  if (lang === 'en') return forms[kind].en[value === 1 ? 0 : 1];
  const form = ukrainian.select(value);
  return forms[kind].uk[form === 'one' ? 0 : form === 'few' ? 1 : 2];
}
