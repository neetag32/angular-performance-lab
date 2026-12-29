export interface Claim {
  id: number;
  member: string;
  status: string;
  amount: number;
}

const NAMES = ['Asha', 'Ben', 'Carla', 'Dev', 'Elena', 'Farid', 'Grace', 'Hiro'];
const STATUSES = ['Submitted', 'In review', 'Approved', 'Denied'];

/** Made-up data, the same on every run so measurements are comparable. */
export const CLAIMS: readonly Claim[] = Array.from({ length: 10_000 }, (_, i) => ({
  id: i + 1,
  member: `${NAMES[i % NAMES.length]} ${1000 + ((i * 37) % 9000)}`,
  status: STATUSES[(i * 7) % STATUSES.length],
  amount: 50 + ((i * 7919) % 500_000) / 100,
}));

export function filterClaims(claims: readonly Claim[], term: string): readonly Claim[] {
  const needle = term.trim().toLowerCase();
  if (!needle) return claims;
  return claims.filter((c) => `${c.member} ${c.status}`.toLowerCase().includes(needle));
}
