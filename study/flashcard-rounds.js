/* Small, stable flashcard selections. Ratings remain owned by the course player. */
(function (root, factory) {
  'use strict';
  const api = root?.ItalianFlashcardRounds || factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.ItalianFlashcardRounds = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';
  const PREFERENCE_KEY = 'italianFlashcardRoundSize.v1';
  const ROUNDS_KEY = 'italianFlashcardSelections.v1';
  const sizes = Object.freeze([5, 10, 20, 'all']);
  let preferred = 10;
  let memory = {day:'', rounds:{}};
  function normaliseSize(value, fallback = 10) {
    if (String(value).toLowerCase() === 'all') return 'all';
    const number = Number(value);
    if (sizes.includes(number)) return number;
    return sizes.includes(fallback) ? fallback : 10;
  }
  function preferredSize() {
    try { preferred = normaliseSize(root?.localStorage?.getItem(PREFERENCE_KEY), preferred); } catch (_) {}
    return preferred;
  }
  function setPreferredSize(value) {
    preferred = normaliseSize(value);
    try { root?.localStorage?.setItem(PREFERENCE_KEY, String(preferred)); } catch (_) {}
    return preferred;
  }
  function dayKey(date = new Date()) {
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
  }
  function scopeFor({collection = 'PRACTICE', deck = '', size = preferredSize()} = {}) {
    return JSON.stringify([String(collection), String(deck), normaliseSize(size)]);
  }
  function read(day) {
    let saved;
    try { saved = JSON.parse(root?.sessionStorage?.getItem(ROUNDS_KEY) || 'null'); } catch (_) {}
    if (saved && saved.day === day && saved.rounds && typeof saved.rounds === 'object' && !Array.isArray(saved.rounds)) memory = saved;
    if (memory.day !== day) memory = {day, rounds:{}};
    return memory;
  }
  function save(value) {
    memory = value;
    try { root?.sessionStorage?.setItem(ROUNDS_KEY, JSON.stringify(value)); } catch (_) {}
  }
  function rank(value) {
    let hash = 2166136261;
    for (const letter of value) hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619);
    hash ^= hash >>> 16;
    hash = Math.imul(hash, 0x45d9f3b);
    return (hash ^ (hash >>> 16)) >>> 0;
  }
  function selectRound(pool, options = {}) {
    const size = normaliseSize(options.size ?? preferredSize());
    const day = options.day || dayKey();
    const scope = scopeFor({...options, size});
    const store = read(day);
    const unique = new Map();
    // A deck filter is applied by the caller. This helper only selects from it.
    for (const card of pool || []) if (card?.key && !unique.has(card.key)) unique.set(card.key, card);
    const count = size === 'all' ? unique.size : Math.min(size, unique.size);
    const prior = store.rounds[scope];
    const validPrior = prior && typeof prior.id === 'string' && prior.id && Array.isArray(prior.keys) && Number.isInteger(prior.generation) && prior.generation >= 0;
    const generation = validPrior ? prior.generation + (options.reset ? 1 : 0) : 0;
    const ordered = [...unique.keys()].sort((a,b) => rank(day + '/' + scope + '/' + a) - rank(day + '/' + scope + '/' + b) || a.localeCompare(b));
    const offset = ordered.length ? (generation * (size === 'all' ? 1 : size)) % ordered.length : 0;
    const rotated = ordered.slice(offset).concat(ordered.slice(0, offset));
    const keys = validPrior && !options.reset ? [...new Set(prior.keys)].filter(key => unique.has(key)).slice(0, count) : [];
    // Repair stale source IDs without reshuffling cards the learner still has.
    for (const key of rotated) {
      if (keys.length >= count) break;
      if (!keys.includes(key)) keys.push(key);
    }
    const changed = !validPrior || options.reset || keys.length !== prior.keys.length || keys.some((key,index) => key !== prior.keys[index]);
    const id = changed ? day + '-' + rank(scope).toString(36) + '-' + generation.toString(36) + '-' + rank(keys.join('\u001f')).toString(36) : prior.id;
    const round = {id, day, size, generation, keys};
    store.rounds[scope] = round;
    // A small bounded cache is enough for topic/size combinations in one day.
    for (const key of Object.keys(store.rounds).slice(0, -48)) delete store.rounds[key];
    save(store);
    return {...round, keys:[...keys], cards:keys.map(key => unique.get(key))};
  }
  return Object.freeze({sizes, normaliseSize, preferredSize, setPreferredSize, dayKey, scopeFor, selectRound});
});
