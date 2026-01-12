import 'dotenv/config'
import config from '@payload-config'
import { getPayload } from 'payload'

const clean = async () => {
  const payload = await getPayload({ config })

  payload.logger.info('⚠️  Cleaning database...')

  // 1. Delete Orders first (Child)
  // We use 'where: { id: { exists: true } }' to select ALL documents
  await payload.delete({
    collection: 'orders',
    where: {
      id: { exists: true },
    },
  })
  payload.logger.info('✓ Orders deleted')

  // 2. Delete Residents (Parent)
  await payload.delete({
    collection: 'residents',
    where: {
      id: { exists: true },
    },
  })
  payload.logger.info('✓ Residents deleted')

  // 3. Delete Users
  await payload.delete({
    collection: 'users',
    where: {
      id: { exists: true },
    },
  })
  payload.logger.info('✓ Users deleted')

  process.exit(0)
}

clean().catch((err) => {
  console.error(err)
  process.exit(1)
})
