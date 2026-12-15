type NamedUser = { fullName?: string | null; email?: string | null }

/** Full name if set, else the part of the email before "@". */
export const displayName = (user: NamedUser): string =>
  user.fullName?.trim() || user.email?.split('@')[0] || 'Member'

/** First name for greetings ("Hi, Sample"). */
export const firstName = (user: NamedUser): string => displayName(user).split(/\s+/)[0]

/** Up to two initials for the avatar fallback: "Sample Member" → "SM", "kevin@x.com" → "K". */
export const initials = (user: NamedUser): string => {
  const parts = displayName(user).split(/[\s._-]+/).filter(Boolean)
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0]?.[0] ?? '?'
  return letters.toUpperCase()
}
