import { isAdmin, isAuthenticated, isCaregiver } from '@/access'
import type { CollectionConfig } from 'payload'

// Define options with i18n labels
export const RESIDENT_FLAGS_OPTIONS = [
  { label: 'High Calorie', value: 'high_calorie' },
  { label: 'Diabetic', value: 'diabetic' },
  { label: 'Vegetarian', value: 'vegetarian' },
  { label: 'Pureed Food Only', value: 'pureed' },
]

export type RESIDENT_FLAGS = 'high_calorie' | 'diabetic' | 'vegetarian' | 'pureed'

export const Residents: CollectionConfig = {
  slug: 'residents',
  labels: {
    singular: 'Resident',
    plural: 'Residents',
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'roomNumber', 'station'],
    group: { en: 'Resident Management', de: 'Bewohnerverwaltung' },
  },
  access: {
    read: isAuthenticated,
    create: (access) => isAdmin(access) || isCaregiver(access),
    update: (access) => isAdmin(access) || isCaregiver(access),
    delete: (access) => isAdmin(access) || isCaregiver(access),
  },
  fields: [
    {
      name: 'name',
      label: 'Full Name',
      type: 'text',
      required: true,
    },
    {
      name: 'roomNumber',
      label: 'Room Number',
      type: 'text',
      required: true,
    },
    {
      name: 'dietaryRestrictions',
      label: 'Dietary Restrictions (Text)',
      type: 'textarea',
    },
    {
      name: 'flags',
      label: 'Medical/Dietary Flags',
      type: 'select',
      hasMany: true,
      options: RESIDENT_FLAGS_OPTIONS,
    },
  ],
}
