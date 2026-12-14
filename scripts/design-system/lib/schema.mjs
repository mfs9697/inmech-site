// A small subset of JSON Schema (type, required, properties, items, enum),
// enough to reject damaged or foreign result files without a dependency.
import fs from 'node:fs';
import path from 'node:path';
import { labRoot } from './fsutil.mjs';

const cache = new Map();
const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);

export function check(schema, value, where = '$', errors = []) {
  if (errors.length > 9) return errors;
  if (schema.type) {
    const allowed = [schema.type].flat();
    if (!allowed.includes(typeOf(value))) {
      errors.push(`${where}: expected ${allowed.join('|')}, got ${typeOf(value)}`);
      return errors;
    }
  }
  if (schema.enum && !schema.enum.includes(value)) errors.push(`${where}: unexpected value ${JSON.stringify(value)}`);
  for (const key of schema.required ?? []) {
    if (value?.[key] === undefined) errors.push(`${where}: missing "${key}"`);
  }
  for (const [key, sub] of Object.entries(schema.properties ?? {})) {
    if (value?.[key] !== undefined) check(sub, value[key], `${where}.${key}`, errors);
  }
  if (schema.items && Array.isArray(value)) value.forEach((item, i) => check(schema.items, item, `${where}[${i}]`, errors));
  return errors;
}

export function validate(name, value) {
  if (!cache.has(name)) {
    cache.set(name, JSON.parse(fs.readFileSync(path.join(labRoot, 'schemas', `${name}.schema.json`), 'utf8')));
  }
  const errors = check(cache.get(name), value);
  if (errors.length) throw new Error(`invalid ${name} data: ${errors.join('; ')}`);
  return value;
}
