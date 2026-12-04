// Osekai caches account data for six hours. Read achievements from the
// matching public osu! profile after the Osekai bridge confirms sign-in.
export function parseProfile(html, expectedId) {
  const attributes = html.matchAll(/data-initial-data="([^"]*)"/g);
  for (const [, encoded] of attributes) {
    const json = encoded.replace(/&(?:quot|amp|lt|gt|apos|#039|#39);/g, entity => ({
      '&quot;': '"', '&amp;': '&', '&lt;': '<', '&gt;': '>',
      '&apos;': "'", '&#039;': "'", '&#39;': "'"
    })[entity]);
    let data;
    try { data = JSON.parse(json); } catch { continue; }
    const user = data.user;
    if (Number(user?.id) !== expectedId || !Array.isArray(user.user_achievements)) continue;
    const ids = user.user_achievements.map(medal => Number(medal.achievement_id));
    if (!ids.every(id => Number.isSafeInteger(id) && id > 0)) continue;
    return [...new Set(ids)];
  }
  throw new Error('Could not verify earned medals on osu!. Try syncing again.');
}

const cache = new Map();
export async function fetchEarnedMedals(userId) {
  const previous = cache.get(userId);
  if (previous && Date.now() - previous.time < 60000) return previous.ids;
  const response = await fetch(`https://osu.ppy.sh/users/${userId}/osu`, {
    headers: {'User-Agent': 'OsekaiHunt/1.4 (local medal overlay)'},
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) throw new Error(`osu! profile unavailable (${response.status}). Try syncing again.`);
  const ids = parseProfile(await response.text(), userId);
  cache.set(userId, {time: Date.now(), ids});
  return ids;
}
