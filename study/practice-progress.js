/* Today's explicit assessments. Existing practice snapshots are never backfilled. */
(function (root) {
  'use strict';
  if (root.ItalianPracticeProgress?.version === 1) {
    if (typeof module === 'object' && module.exports) module.exports = root.ItalianPracticeProgress;
    return;
  }
  const storageKey = 'italianPracticeProgress.v1';
  const eventName = 'italian-practice-progress-changed';
  const statuses = new Set(['correct', 'wrong', 'shown']);
  const maxDays = 7, maxRecords = 12000;
  const listeners = new Set();
  const object = () => Object.create(null);
  const empty = () => ({version: 1, days: object()});
  const safeKey = (value, limit = 1024) => typeof value === 'string' && value.length > 0 &&
    value.length <= limit && !['__proto__', 'prototype', 'constructor'].includes(value);
  let memory = empty(), pending = false;

  function localDay(at) {
    const date = new Date(at);
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' +
      String(date.getDate()).padStart(2, '0');
  }
  const dayKey = () => localDay(Date.now());
  let observedDay = dayKey();

  // Keep metadata small and inert. IDs, dates and status have their own fields.
  function metadata(value, depth = 0) {
    if (value === null || typeof value === 'boolean') return value;
    if (typeof value === 'string') return value.slice(0, 512);
    if (typeof value === 'number') return Number.isFinite(value) ? value : null;
    if (!value || typeof value !== 'object' || depth >= 3) return undefined;
    if (Array.isArray(value)) return value.slice(0, 32).map(item => metadata(item, depth + 1) ?? null);
    const result = object();
    for (const [key, item] of Object.entries(value).slice(0, 20)) {
      if (!safeKey(key, 80)) continue;
      const clean = metadata(item, depth + 1);
      if (clean !== undefined) result[key] = clean;
    }
    return result;
  }
  function cleanRecord(value) {
    if (!value || !statuses.has(value.status) || !Number.isFinite(value.at) || value.at < 0) return null;
    return {status: value.status, at: value.at, meta: metadata(value.meta) || object()};
  }
  function prune(store) {
    const days = Object.keys(store.days).sort().reverse();
    for (const day of days.slice(maxDays)) delete store.days[day];
    let kept = 0;
    for (const day of days.slice(0, maxDays)) {
      const rows = [];
      for (const [topic, records] of Object.entries(store.days[day])) {
        for (const [id, record] of Object.entries(records)) rows.push({topic, id, at: record.at});
      }
      rows.sort((a, b) => b.at - a.at);
      for (const row of rows) {
        if (++kept > maxRecords) delete store.days[day][row.topic][row.id];
      }
      for (const [topic, records] of Object.entries(store.days[day])) {
        if (!Object.keys(records).length) delete store.days[day][topic];
      }
      if (!Object.keys(store.days[day]).length) delete store.days[day];
    }
    return store;
  }
  function sanitise(value) {
    const result = empty();
    if (!value || value.version !== 1 || !value.days || typeof value.days !== 'object' || Array.isArray(value.days)) return result;
    for (const [day, topics] of Object.entries(value.days)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !topics || typeof topics !== 'object' || Array.isArray(topics)) continue;
      const timestamp = Date.parse(day + 'T00:00:00Z');
      if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== day) continue;
      const cleanTopics = object();
      for (const [topic, records] of Object.entries(topics)) {
        if (!safeKey(topic, 100) || !records || typeof records !== 'object' || Array.isArray(records)) continue;
        const cleanRecords = object();
        for (const [id, value] of Object.entries(records)) {
          const record = safeKey(id) && cleanRecord(value);
          if (record) cleanRecords[id] = record;
        }
        if (Object.keys(cleanRecords).length) cleanTopics[topic] = cleanRecords;
      }
      if (Object.keys(cleanTopics).length) result.days[day] = cleanTopics;
    }
    return prune(result);
  }
  function mergePending(stored) {
    for (const [day, topics] of Object.entries(memory.days)) {
      const destination = stored.days[day] ||= object();
      for (const [topic, records] of Object.entries(topics)) {
        const target = destination[topic] ||= object();
        for (const [id, record] of Object.entries(records)) {
          if (!target[id] || target[id].at <= record.at) target[id] = record;
        }
      }
    }
    return prune(stored);
  }
  function read() {
    try {
      if (!root.localStorage) return memory;
      const raw = root.localStorage.getItem(storageKey);
      let stored;
      try { stored = sanitise(raw ? JSON.parse(raw) : null); } catch { stored = empty(); }
      memory = pending ? mergePending(stored) : stored;
    } catch { /* Private browsing or unavailable storage still allows this session. */ }
    return memory;
  }
  function write(store) {
    memory = prune(store);
    pending = true;
    try {
      if (root.localStorage) {
        root.localStorage.setItem(storageKey, JSON.stringify(memory));
        pending = false;
      }
    } catch { /* A full storage area must not interrupt an answer check. */ }
  }
  function publish(topicId, source) {
    const detail = {topicId, day: dayKey(), source};
    observedDay = detail.day;
    for (const callback of [...listeners]) {
      try { callback(detail); } catch { /* One view must not block another view. */ }
    }
    if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
      root.dispatchEvent(new root.CustomEvent(eventName, {detail}));
    }
  }
  function copy(id, value) {
    return {id, status: value.status, at: value.at, meta: metadata(value.meta) || object()};
  }
  function recordMany(topicId, items) {
    if (!safeKey(topicId, 100) || !Array.isArray(items)) return [];
    const valid = items.filter(item => item && safeKey(item.id) && statuses.has(item.status));
    if (!valid.length) return [];
    // Read immediately before each write, including writes from another open tab.
    const store = read(), at = Date.now(), day = localDay(at);
    const topics = store.days[day] ||= object();
    const target = topics[topicId] ||= object();
    const changed = new Map();
    for (const item of valid) {
      target[item.id] = {status: item.status, at, meta: metadata(item.meta) || object()};
      changed.set(item.id, copy(item.id, target[item.id]));
    }
    write(store);
    publish(topicId, 'record');
    return [...changed.values()];
  }
  function record(topicId, itemId, status, meta = {}) {
    return recordMany(topicId, [{id: itemId, status, meta}])[0] || null;
  }
  function entries(topicId) {
    if (!safeKey(topicId, 100)) return [];
    const rows = read().days[dayKey()]?.[topicId] || {};
    return Object.entries(rows).map(([id, value]) => copy(id, value)).sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
  }
  function recentEntries(topicId) {
    if (!safeKey(topicId, 100)) return [];
    const latest=new Map();
    for (const topics of Object.values(read().days)) {
      for (const [id,record] of Object.entries(topics[topicId] || {})) {
        if (!latest.has(id) || latest.get(id).at <= record.at) latest.set(id,copy(id,record));
      }
    }
    return [...latest.values()];
  }
  function validSet(ids) {
    if (!Array.isArray(ids) && !(ids instanceof Set)) return new Set();
    return new Set([...ids].filter(id => safeKey(id)));
  }
  function wrongItems(topicId, validIds) {
    const allowed = validIds === undefined ? null : validSet(validIds);
    return entries(topicId).filter(item => item.status !== 'correct' && (!allowed || allowed.has(item.id)));
  }
  function summary(topicId, validIds) {
    const allowed = validSet(validIds), rows = entries(topicId).filter(item => allowed.has(item.id));
    const correct = rows.filter(item => item.status === 'correct').length;
    const wrongIds = rows.filter(item => item.status !== 'correct').map(item => item.id);
    return {total: allowed.size, correct, wrong: wrongIds.length, unattempted: allowed.size - rows.length,
      attempted: rows.length, wrongIds};
  }
  function subscribe(callback, {signal} = {}) {
    if (typeof callback !== 'function' || signal?.aborted) return () => {};
    listeners.add(callback);
    const unsubscribe = () => {
      listeners.delete(callback);
      signal?.removeEventListener('abort', unsubscribe);
    };
    signal?.addEventListener('abort', unsubscribe, {once: true});
    return unsubscribe;
  }
  function refreshDay() {
    if (dayKey() !== observedDay) publish(null, 'day');
  }
  root.addEventListener?.('storage', event => {
    if (event.key !== storageKey && event.key !== null) return;
    if (event.newValue === null) {memory = empty();pending = false;}
    read();publish(null, 'storage');
  });
  root.addEventListener?.('focus', refreshDay);
  root.document?.addEventListener('visibilitychange', refreshDay);
  // One singleton timer refreshes every mounted view across local midnight.
  const dayTimer = root.setInterval?.(refreshDay, 30000);
  dayTimer?.unref?.();
  const api = Object.freeze({version: 1, storageKey, eventName, dayKey, record, recordMany, entries, recentEntries, summary, wrongItems, subscribe});
  root.ItalianPracticeProgress = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
