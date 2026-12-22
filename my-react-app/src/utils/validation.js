export function validMeasurements({ age, height, weight }) {
  return Number.isInteger(Number(age)) && Number(age) >= 18 && Number(age) <= 120 &&
    [height, weight].every(value => Number.isFinite(Number(value)) && Number(value) > 0)
}

export function validDonationLink(value, development = false) {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return false
    if (!['buy.stripe.com', 'paypal.me', 'www.paypal.com'].includes(url.hostname)) return false
    const path = decodeURIComponent(url.pathname)
    if (url.hostname === 'www.paypal.com' && !path.startsWith('/donate')) return false
    if (url.hostname === 'buy.stripe.com' && !/^\/[a-zA-Z0-9_]+$/.test(path)) return false
    return path.length > 1 && (development || !path.toLowerCase().includes('/test_'))
  } catch {
    return false
  }
}
