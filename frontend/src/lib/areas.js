// How many gyms each area has, most first; ties in A to Z order.
// Gyms with no area are left out. No React in here.
export function areaCounts(listings) {
  const counts = new Map();
  for (const gym of listings ?? []) {
    const area = String(gym.area ?? '').trim();
    if (area) counts.set(area, (counts.get(area) ?? 0) + 1);
  }
  return [...counts]
    .map(([area, count]) => ({ area, count }))
    .sort((a, b) => b.count - a.count || a.area.localeCompare(b.area));
}
