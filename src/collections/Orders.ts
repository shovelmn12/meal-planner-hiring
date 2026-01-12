import { isAdmin, isAuthenticated, isCaregiver } from '@/access' // Check your path alias
import type { CollectionConfig, Block } from 'payload'

// Simplified Option type (label is now a string, not an object)
type Option = { label: string; value: string }

// --- SYSTEM STATUS ---
export const STATUS_OPTIONS: Option[] = [
  { label: 'Pending', value: 'pending' },
  { label: 'Prepared', value: 'prepared' },
  { label: 'Ready/Served', value: 'ready' },
  { label: 'Missing/Skipped', value: 'missing' },
]

export type ORDER_STATUS = 'pending' | 'prepared' | 'ready' | 'missing'

export const MEAL_TYPES = ['breakfast', 'lunch', 'dinner'] as const

export type MEAL_TYPE = (typeof MEAL_TYPES)[number]

// --- FOOD OPTIONS ---
export const BREAD_OPTIONS: Option[] = [
  { label: 'Bread Roll', value: 'roll' },
  { label: 'Whole Grain Roll', value: 'wholegrain_roll' },
  { label: 'Grey Bread', value: 'grey_bread' },
  { label: 'Whole Grain Bread', value: 'wholegrain_bread' },
  { label: 'White Bread', value: 'white_bread' },
  { label: 'Crispbread', value: 'crispbread' },
]

export const PREPARATION_OPTIONS: Option[] = [
  { label: 'Sliced', value: 'sliced' },
  { label: 'Smeared', value: 'smeared' },
]

export const SPREAD_OPTIONS: Option[] = [
  { label: 'Butter', value: 'butter' },
  { label: 'Margarine', value: 'margarine' },
  { label: 'Jam', value: 'jam' },
  { label: 'Diabetic Jam', value: 'diabetic_jam' },
  { label: 'Honey', value: 'honey' },
  { label: 'Cheese', value: 'cheese' },
  { label: 'Quark', value: 'quark' },
  { label: 'Sausage', value: 'sausage' },
]

export const BEVERAGE_OPTIONS: Option[] = [
  { label: 'Coffee', value: 'coffee' },
  { label: 'Tea', value: 'tea' },
  { label: 'Cocoa', value: 'cocoa' },
  { label: 'Hot Milk', value: 'milk_hot' },
  { label: 'Cold Milk', value: 'milk_cold' },
]

export const ADDITION_OPTIONS: Option[] = [
  { label: 'Sugar', value: 'sugar' },
  { label: 'Sweetener', value: 'sweetener' },
  { label: 'Coffee Creamer', value: 'creamer' },
]

export const PORTION_OPTIONS: Option[] = [
  { label: 'Small Portion', value: 'small' },
  { label: 'Large Portion', value: 'large' },
  { label: 'Whole-food Vegetarian', value: 'vegetarian' },
]

export const LUNCH_SPECIAL_PREP_OPTIONS: Option[] = [
  { label: 'None', value: 'none' },
  { label: 'Pureed Food', value: 'pureed_food' },
  { label: 'Pureed Meat', value: 'pureed_meat' },
  { label: 'Sliced Meat', value: 'sliced_meat' },
  { label: 'Mashed Potatoes', value: 'mashed_potatoes' },
]

export const LUNCH_RESTRICTIONS_OPTIONS: Option[] = [
  { label: 'No Fish', value: 'no_fish' },
  { label: 'Fingerfood', value: 'fingerfood' },
  { label: 'Only Sweet', value: 'only_sweet' },
]

// ==========================================
// BLOCK DEFINITIONS ( The Sealed Classes )
// ==========================================

const BreakfastBlock: Block = {
  slug: 'breakfast', // Discriminator
  labels: {
    singular: 'Breakfast',
    plural: 'Breakfasts',
  },
  fields: [
    {
      name: 'standardPlan',
      label: 'Breakfast according to plan',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'bread',
          label: 'Bread',
          type: 'select',
          options: BREAD_OPTIONS,
          admin: { width: '50%' },
        },
        {
          name: 'puree',
          label: 'Puree/Porridge',
          type: 'checkbox',
          admin: { width: '50%', style: { marginTop: '25px' } },
        },
      ],
    },
    {
      name: 'preparation',
      label: 'Preparation',
      type: 'radio',
      options: PREPARATION_OPTIONS,
      defaultValue: 'sliced',
    },
    {
      name: 'spreads',
      label: 'Spreads',
      type: 'select',
      hasMany: true,
      options: SPREAD_OPTIONS,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'beverage',
          label: 'Beverage',
          type: 'select',
          options: BEVERAGE_OPTIONS.filter((o) => o.value !== 'cocoa'),
          admin: { width: '50%' },
        },
        {
          name: 'additions',
          label: 'Additions',
          type: 'select',
          hasMany: true,
          options: ADDITION_OPTIONS,
          admin: { width: '50%' },
        },
      ],
    },
  ],
}

const LunchBlock: Block = {
  slug: 'lunch', // Discriminator
  labels: {
    singular: 'Lunch',
    plural: 'Lunches',
  },
  fields: [
    {
      name: 'portionSize',
      label: 'Portion Size',
      type: 'radio',
      options: PORTION_OPTIONS,
      defaultValue: 'small',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'soup',
          label: 'Soup',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'dessert',
          label: 'Dessert',
          type: 'checkbox',
          defaultValue: true,
        },
      ],
    },
    {
      name: 'specialPrep',
      label: 'Special Prep',
      type: 'select',
      options: LUNCH_SPECIAL_PREP_OPTIONS,
    },
    {
      name: 'restrictions',
      label: 'Restrictions',
      type: 'select',
      hasMany: true,
      options: LUNCH_RESTRICTIONS_OPTIONS,
    },
  ],
}

const DinnerBlock: Block = {
  slug: 'dinner', // Discriminator
  labels: {
    singular: 'Dinner',
    plural: 'Dinners',
  },
  fields: [
    {
      name: 'standardPlan',
      label: 'Dinner according to plan',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'bread',
      label: 'Bread',
      type: 'select',
      options: BREAD_OPTIONS.filter((b) => !b.value.includes('roll')),
    },
    {
      name: 'preparation',
      label: 'Preparation',
      type: 'radio',
      options: PREPARATION_OPTIONS,
    },
    {
      name: 'spreads',
      label: 'Spreads',
      type: 'select',
      hasMany: true,
      options: SPREAD_OPTIONS.filter((s) => ['butter', 'margarine'].includes(s.value)),
    },
    {
      type: 'row',
      fields: [
        {
          name: 'soup',
          label: 'Soup',
          type: 'checkbox',
        },
        {
          name: 'puree',
          label: 'Puree',
          type: 'checkbox',
        },
        {
          name: 'noFish',
          label: 'No Fish',
          type: 'checkbox',
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'beverage',
          label: 'Beverage',
          type: 'select',
          options: BEVERAGE_OPTIONS.filter((o) => o.value !== 'coffee'),
          admin: { width: '50%' },
        },
        {
          name: 'additions',
          label: 'Additions',
          type: 'select',
          hasMany: true,
          options: ADDITION_OPTIONS.filter((o) => o.value !== 'creamer'),
          admin: { width: '50%' },
        },
      ],
    },
  ],
}

// ==========================================
// COLLECTION CONFIG
// ==========================================

export const Orders: CollectionConfig = {
  slug: 'orders',
  labels: {
    singular: 'Order',
    plural: 'Orders',
  },
  admin: {
    useAsTitle: 'id',
    defaultColumns: ['date', 'resident', 'status'],
    group: { en: 'Kitchen Management', de: 'Küchenverwaltung' },
  },
  access: {
    read: isAuthenticated,
    create: (access) => isAdmin(access) || isCaregiver(access),
    update: (access) => isAdmin(access) || isCaregiver(access),
    delete: (access) => isAdmin(access) || isCaregiver(access),
  },
  fields: [
    // --- ROW 1: STATUS, DATE ---
    {
      type: 'row',
      fields: [
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          defaultValue: 'pending',
          options: STATUS_OPTIONS,
          required: true,
          admin: { width: '50%' },
        },
        {
          name: 'date',
          label: 'Date',
          type: 'date',
          required: true,
          defaultValue: () => new Date().toISOString().split('T')[0],
          admin: {
            width: '50%',
            date: { pickerAppearance: 'dayOnly' },
          },
        },
      ],
    },

    // --- RESIDENT ---
    {
      name: 'resident',
      label: 'Resident',
      type: 'relationship',
      relationTo: 'residents',
      required: true,
    },

    // ==========================================
    // 🍲 THE MEAL (Sealed Class)
    // ==========================================
    {
      name: 'meal',
      label: 'Meal Selection',
      type: 'blocks',
      required: true,
      minRows: 1, // Must select exactly one
      maxRows: 1, // Must select exactly one
      blocks: [BreakfastBlock, LunchBlock, DinnerBlock],
    },

    // ==========================================
    // 📝 COMMON NOTES
    // ==========================================
    {
      name: 'notes',
      label: 'General Notes',
      type: 'group',
      fields: [
        {
          name: 'highCalorie',
          label: 'High Calorie',
          type: 'checkbox',
        },
        {
          name: 'dislikes',
          label: 'Dislikes / Aversions',
          type: 'text',
        },
        {
          name: 'other',
          label: 'Other Notes',
          type: 'textarea',
        },
      ],
    },
  ],
}
