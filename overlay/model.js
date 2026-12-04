export const categories = ['Hush-Hush','Hush-Hush (Expert)','Beatmap Packs','Mod Introduction','Beatmap Spotlights','Beatmap Challenge Packs','Skill & Dedication'];
const modes = ['all','osu','taiko','catch','mania'];
export function normalize(raw) {
  if (!Array.isArray(raw) || !raw.length) throw Error('Empty medal catalogue');
  const seen = new Set();
  return raw.map(m => {
    const id = Number(m.Medal_ID);
    if (!Number.isSafeInteger(id) || id < 1 || seen.has(id) || typeof m.Name !== 'string' || typeof m.Grouping !== 'string') throw Error('Invalid medal catalogue');
    seen.add(id);
    return {id, name:m.Name, category:m.Grouping, mode:m.Gamemode === 'fruits' ? 'catch' : m.Gamemode || 'all', order:Number(m.Ordering)||0, description:String(m.Description||''), requirement:String(m.Solution||m.Instructions||''), mods:String(m.Mods||''), stable:Number(m.Supports_Stable)===1, lazer:Number(m.Supports_Lazer)===1, image:String(m.Link||'')};
  }).sort((a,b) => (categories.indexOf(a.category)-categories.indexOf(b.category)) || (modes.indexOf(a.mode)-modes.indexOf(b.mode)) || a.order-b.order || a.id-b.id);
}
export function select(medals, owned, category, current = null, skip = false, mode = 'any') {
  const ids = new Set(owned.map(Number));
  const categoryMedals = medals.filter(m => category === 'All' || m.category === category);
  const group = categoryMedals.filter(m => mode === 'any' || m.mode === mode);
  const pending = group.filter(m => !ids.has(m.id));
  let index = pending.findIndex(m => m.id === current);
  index = index < 0 ? 0 : skip ? (index + (skip === -1 ? -1 : 1) + pending.length) % pending.length : index;
  const medal = pending[index] || null;
  const position = medal ? group.findIndex(item => item.id === medal.id) + 1 : null;
  return {position, categoryTotal:categoryMedals.length, categoryEarned:categoryMedals.filter(m=>ids.has(m.id)).length, total:medals.length, earned:medals.filter(m=>ids.has(m.id)).length, groupTotal:group.length, groupEarned:group.filter(m=>ids.has(m.id)).length, remaining:pending.length, medal};
}
