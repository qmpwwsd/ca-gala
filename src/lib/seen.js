import { readJson, writeJson } from './storage.js'

const KEY = 'seen-questions'

export const loadSeen = (storage = globalThis.localStorage) => readJson(KEY, {}, storage)

export function markSeen(ids, storage = globalThis.localStorage) {
  const seen = loadSeen(storage)
  for (const id of ids) seen[id] = (seen[id] ?? 0) + 1
  writeJson(KEY, seen, storage)
}
