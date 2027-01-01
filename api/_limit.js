const WINDOW = 6e5;

// counts per visitor, so one person can't use up everyone's share
export function limiter(most) {
  const recent = new Map();
  return (req) => {
    const ip = (req.headers['x-forwarded-for'] || '').split(',')[0];
    const now = Date.now();
    const times = (recent.get(ip) || []).filter((t) => now - t < WINDOW);
    if (recent.size > 5000) recent.clear();
    recent.set(ip, [...times, now]);
    return times.length >= most;
  };
}
