// Local calendar keys for diary records. Keep UTC timestamps for instants.
export function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function dateKeyOffset(offset, now = new Date()) {
  const date = new Date(now)
  date.setDate(date.getDate() + offset)
  return localDateKey(date)
}
