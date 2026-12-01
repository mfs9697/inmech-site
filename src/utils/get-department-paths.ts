import { getCollection } from 'astro:content';
import { buildDepartmentStaff } from './department-staff.mjs';

export async function getDepartmentPaths() {
  const [departments, people] = await Promise.all([
    getCollection('departments'),
    getCollection('people')
  ]);
  const staff = buildDepartmentStaff(departments, people);

  return departments.map(entry => ({
    params: { id: entry.id },
    props: { entry, staff: staff.get(entry.id) }
  }));
}
