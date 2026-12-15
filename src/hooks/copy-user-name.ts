import type { CollectionBeforeChangeHook } from 'payload'

/**
 * Copies the linked user's name into a hidden text field so admin lists and titles are readable
 * (Payload's `useAsTitle` cannot point through a relationship).
 */
export const copyUserName =
  (relationField: string, nameField: string): CollectionBeforeChangeHook =>
  async ({ data, req }) => {
    const ref = data[relationField]
    if (!ref) return data
    const id = typeof ref === 'object' ? ref.id : ref
    const user = await req.payload.findByID({ collection: 'users', id, req, depth: 0, overrideAccess: true })
    data[nameField] = user.fullName || user.email
    return data
  }
