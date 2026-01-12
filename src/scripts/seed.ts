import {
  BEVERAGE_OPTIONS,
  BREAD_OPTIONS,
  LUNCH_SPECIAL_PREP_OPTIONS,
  PORTION_OPTIONS,
  PREPARATION_OPTIONS,
  SPREAD_OPTIONS,
  ORDER_STATUS,
  MEAL_TYPES,
} from '@/collections/Orders'
import { RESIDENT_FLAGS } from '@/collections/Residents'
import type { Payload } from 'payload'

// --- 1. Random Data Helpers ---

const firstNames = [
  'Hans',
  'Gertrud',
  'Klaus',
  'Erika',
  'Friedrich',
  'Maria',
  'Heinrich',
  'Sophie',
  'Walter',
  'Ingeborg',
  'Otto',
  'Helga',
  'Karl',
  'Ursula',
  'Günther',
  'Monika',
  'Hermann',
  'Renate',
]
const lastNames = [
  'Müller',
  'Schmidt',
  'Schneider',
  'Fischer',
  'Weber',
  'Meyer',
  'Wagner',
  'Becker',
  'Schulz',
  'Hoffmann',
  'Koch',
  'Bauer',
  'Richter',
  'Klein',
  'Wolf',
  'Schröder',
]

const dietaryOptions = [
  'Diabetic',
  'Vegetarian',
  'Lactose Intolerant',
  'Gluten Free',
  'No Pork',
  'Soft Food Only',
  'High Calorie',
]

// Helper to get values from options array
const getValues = (options: any[]) => options.map((o) => o.value)
const getRandom = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)]
const getRandomSubset = (arr: any[], max = 2) => {
  const shuffled = [...arr].sort(() => 0.5 - Math.random())
  return shuffled.slice(0, Math.floor(Math.random() * max) + 1)
}
const getBool = (chance = 0.5) => Math.random() < chance

// --- 2. Seed Logic ---

const seed = async (payload: Payload): Promise<void> => {
  payload.logger.info('🌱 Seeding database with random data...')

  // A. Check for existing users to avoid duplicates
  const existingUsers = await payload.find({
    collection: 'users',
    where: { email: { equals: 'admin@example.com' } },
  })

  if (existingUsers.totalDocs > 0) {
    payload.logger.info('   Seed data already exists. Skipping.')
    return
  }

  // B. Create Required Users
  payload.logger.info('   Creating Users...')
  await payload.create({
    collection: 'users',
    data: { email: 'admin@example.com', password: 'test', role: 'admin' },
  })
  await payload.create({
    collection: 'users',
    data: { email: 'caregiver@example.com', password: 'test', role: 'caregiver' },
  })
  await payload.create({
    collection: 'users',
    data: { email: 'kitchen@example.com', password: 'test', role: 'kitchen' },
  })

  // C. Generate Random Residents
  payload.logger.info('   Creating Random Residents...')
  const residents = []

  for (let i = 1; i <= 20; i++) {
    const firstName = getRandom(firstNames)
    const lastName = getRandom(lastNames)
    const hasDietary = getBool(0.3)

    const flags: RESIDENT_FLAGS[] = []
    if (hasDietary && getBool(0.5)) flags.push('high_calorie')
    if (hasDietary && getBool(0.3)) flags.push('diabetic')
    if (hasDietary && getBool(0.3)) flags.push('pureed')

    const resident = await payload.create({
      collection: 'residents',
      data: {
        name: `${firstName} ${lastName}`,
        roomNumber: `${Math.floor(Math.random() * 3) + 1}0${Math.floor(Math.random() * 9) + 1}`,
        dietaryRestrictions: hasDietary ? getRandom(dietaryOptions) : 'None',
        flags: flags,
      },
    })
    residents.push(resident)
  }

  // D. Generate Random Orders
  payload.logger.info('   Creating Random Meal Orders...')

  const dates = [
    new Date(Date.now() - 86400000).toISOString().split('T')[0], // Yesterday
    new Date().toISOString().split('T')[0], // Today
    new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
  ]

  for (const date of dates) {
    for (const resident of residents) {
      for (const mealType of MEAL_TYPES) {
        // 1. Skip logic (10% chance)
        if (getBool(0.1)) continue

        // 2. Status logic
        let status: ORDER_STATUS = 'pending'
        const todayStr = new Date().toISOString().split('T')[0]

        if (date < todayStr) {
          status = 'ready'
        } else if (date === todayStr && mealType === 'breakfast') {
          status = 'ready'
        } else if (getBool(0.2)) {
          status = 'prepared'
        }

        // 3. Prepare Block Data based on Meal Type
        let blockData: any = {}

        if (mealType === 'breakfast') {
          blockData = {
            blockType: 'breakfast', // <--- Discriminator
            standardPlan: getBool(0.8),
            bread: getRandom(getValues(BREAD_OPTIONS)),
            puree: getBool(0.1),
            preparation: getRandom(getValues(PREPARATION_OPTIONS)),
            spreads: getRandomSubset(getValues(SPREAD_OPTIONS), 2),
            beverage: getRandom(getValues(BEVERAGE_OPTIONS).filter((v) => v !== 'cocoa')),
            additions: getBool(0.3) ? ['sugar'] : [],
          }
        } else if (mealType === 'lunch') {
          blockData = {
            blockType: 'lunch', // <--- Discriminator
            portionSize: getRandom(getValues(PORTION_OPTIONS)),
            soup: getBool(0.7),
            dessert: getBool(0.8),
            specialPrep: getBool(0.2) ? getRandom(getValues(LUNCH_SPECIAL_PREP_OPTIONS)) : 'none',
            restrictions: [],
          }
        } else if (mealType === 'dinner') {
          blockData = {
            blockType: 'dinner', // <--- Discriminator
            standardPlan: getBool(0.8),
            bread: getRandom(getValues(BREAD_OPTIONS).filter((v) => !v.includes('roll'))),
            preparation: getRandom(getValues(PREPARATION_OPTIONS)),
            spreads: getRandomSubset(['butter', 'margarine'], 1),
            soup: getBool(0.3),
            puree: getBool(0.1),
            noFish: false,
            beverage: getRandom(getValues(BEVERAGE_OPTIONS).filter((v) => v !== 'coffee')),
            additions: [],
          }
        }

        // 4. Create Order with Sealed Class Structure
        await payload.create({
          collection: 'orders',
          data: {
            resident: resident.id,
            date,
            status,
            // Root 'mealType' removed.
            // Data goes into the 'meal' blocks array
            meal: [blockData],
            notes: {
              other: getBool(0.05) ? getRandom(['No sugar', 'Extra napkin', 'Lukewarm only']) : '',
              highCalorie: getBool(0.1),
              dislikes: '',
            },
          },
        })
      }
    }
  }

  payload.logger.info(
    `   ✓ Created ${residents.length} residents and generated full meal schedules.`,
  )
}

export default seed
