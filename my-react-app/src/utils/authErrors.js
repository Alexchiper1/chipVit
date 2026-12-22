export const CONNECTION_ERROR = 'Cannot reach the account service. Check your internet connection and the Supabase project URL. Your saved cloud data has not been deleted.'

export function authErrorMessage(error) {
  const message = String(error?.message || '')
  if (!message || /fetch|network|resolve|timeout|timed out|connection/i.test(message)) return CONNECTION_ERROR
  return message
}
