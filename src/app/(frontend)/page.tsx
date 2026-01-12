import React from 'react'

import { getPayload } from 'payload'
import config from '@payload-config'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import AdminDashboard from '@/components/admin/Dashboard'

export default async function HomePage() {
  const payload = await getPayload({ config })

  const { user } = await payload.auth({ headers: await headers() })

  switch (user?.role) {
    case 'kitchen':
      return redirect('/kitchen')

    case 'caregiver':
      return redirect('/caregivers')

    case null:
    case undefined:
      return redirect('/auth')
  }

  return <AdminDashboard />
}
