import { isAdmin, isAuthenticated } from '@/access'
import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role'],
    group: { en: 'User Management', de: 'Benutzerverwaltung' },
  },
  auth: true,
  access: {
    admin: ({ req: { user } }) => {
      return Boolean(user && user.role === 'admin')
    },
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
    read: (access) => {
      if (!isAuthenticated(access)) {
        return false
      } else if (isAdmin(access)) {
        return true
      }

      return {
        id: {
          equals: access.req.user?.id,
        },
      }
    },
  },
  fields: [
    {
      name: 'role',
      type: 'select',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Caregiver', value: 'caregiver' },
        { label: 'Kitchen', value: 'kitchen' },
      ],
      required: true,
    },
  ],
}
