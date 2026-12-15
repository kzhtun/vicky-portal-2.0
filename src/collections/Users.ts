import type { CollectionConfig } from 'payload'

import { adminOnly, adminOrSelf, staffOrSelf } from '@/access/roles'
import { ROLES, isAdmin, isStaff } from '@/lib/roles'

/**
 * Users = brief §7 `profiles`. Members, admins and finance staff share this auth collection;
 * `role` decides where they go after login (members → /home, staff → /admin).
 */
export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'fullName', 'role', 'company', 'updatedAt'],
  },
  auth: true,
  access: {
    // Only admin and finance may open /admin. Members are refused even with a valid login.
    admin: ({ req: { user } }) => isStaff(user),
    // Accounts are created by admins (and later by the apply flow on the server).
    create: adminOnly,
    read: staffOrSelf,
    update: adminOrSelf,
    delete: adminOnly,
  },
  hooks: {
    beforeChange: [
      // The very first account (Payload's "Create first user" screen) becomes admin,
      // otherwise it would default to member and be locked out of /admin.
      async ({ data, operation, req }) => {
        if (operation !== 'create') return data
        const { totalDocs } = await req.payload.count({ collection: 'users', req })
        if (totalDocs === 0) data.role = 'admin'
        return data
      },
    ],
  },
  fields: [
    // Email and password are added by `auth: true`.
    { name: 'fullName', type: 'text', label: 'Full name' },
    { name: 'phone', type: 'text' },
    { name: 'company', type: 'text' },
    { name: 'industry', type: 'text' },
    { name: 'avatar', type: 'upload', relationTo: 'media' },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'member',
      options: ROLES.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) })),
      // Kept in the login token so access checks need no extra database read.
      saveToJWT: true,
      access: {
        // Only an admin may set or change a role; members cannot promote themselves.
        // No user = system/first-user creation (collection access still blocks public sign-up).
        create: ({ req: { user } }) => !user || isAdmin(user),
        update: ({ req: { user } }) => isAdmin(user),
      },
      admin: { position: 'sidebar' },
    },
  ],
}
