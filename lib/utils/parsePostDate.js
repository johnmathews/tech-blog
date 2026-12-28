const WITHOUT_ZONE = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/

// Front matter dates have no timezone. new Date() reads '2023-01-23' as UTC but '2023-01-23 10:15' in the
// machine's own timezone, so read them all as UTC.
export default function parsePostDate(date) {
  const parts = typeof date === 'string' && date.trim().match(WITHOUT_ZONE)
  if (!parts) return new Date(date)

  const [year, month, day, hour = 0, minute = 0, second = 0] = parts.slice(1)
  return new Date(Date.UTC(year, month - 1, day, hour, minute, second))
}
