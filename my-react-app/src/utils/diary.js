export const prefix = 'chipvit_browser_'

export function diaryKeys(storage) {
  return Object.keys(storage).filter(key => key.startsWith(prefix))
}

export function eraseDiary(storage) {
  for (const key of diaryKeys(storage)) storage.removeItem(key)
}

export function exportDiary(storage, { user, profile, days, settings }) {
  const stored = Object.fromEntries(diaryKeys(storage).map(key => [key, storage.getItem(key)]))
  return JSON.stringify({ user, profile, days, settings, stored }, null, 2)
}
