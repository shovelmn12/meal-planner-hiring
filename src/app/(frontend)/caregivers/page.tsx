import React from 'react'

import { getPayload } from 'payload'
import config from '@payload-config'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import CaregiverDashboard from '@/components/caregivers/Dashboard'

export default async function KitchenHomePage() {
  const payload = await getPayload({ config })

  const { user } = await payload.auth({ headers: await headers() })

  if (!user || (user.role !== 'admin' && user.role !== 'caregiver')) {
    redirect('/admin/unauthorized')
  }

  return <CaregiverDashboard />
}
