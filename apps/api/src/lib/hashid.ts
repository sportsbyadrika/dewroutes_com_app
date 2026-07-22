import { customAlphabet } from 'nanoid';

// URL-safe, unambiguous alphabet (no look-alikes). Opaque, non-sequential.
const alphabet = '346789abcdefghijkmnpqrtwxyz';
const nano = customAlphabet(alphabet, 16);

/** Generate an opaque external identifier for a record, exposed in URLs. */
export function newHashId(prefix = ''): string {
  return prefix ? `${prefix}_${nano()}` : nano();
}
