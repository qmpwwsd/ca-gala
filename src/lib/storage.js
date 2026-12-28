export function readJson(key, fallback, storage) {
  try {
    return JSON.parse(storage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

// Returns false when storage is blocked or full. The app still works, but forgets the value.
export function writeJson(key, value, storage) {
  try {
    storage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
