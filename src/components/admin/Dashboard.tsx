'use client'

import Link from 'next/link'
import React from 'react'
import { useRouter } from 'next/navigation'

export default function AdminDashboard() {
  const router = useRouter()

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/users/logout', { method: 'POST' })
      if (res.ok) {
        router.push('/auth') // Redirect to your Auth Page
        router.refresh() // Ensure cookies are cleared from client state
      }
    } catch (e) {
      console.error('Logout failed', e)
    }
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        fontFamily: 'system-ui, sans-serif',
        backgroundColor: '#f3f4f6',
        position: 'relative', // Needed for absolute positioning of logout
      }}
    >
      {/* LOGOUT BUTTON (Top Right) */}
      <button
        onClick={handleLogout}
        style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          padding: '10px 20px',
          backgroundColor: '#ef4444',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          fontWeight: 'bold',
          cursor: 'pointer',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        }}
      >
        Sign Out
      </button>

      <h1 style={{ marginBottom: '40px', color: '#111827' }}>Role Selection Dashboard</h1>

      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
        {/* Button 1: Caregivers */}
        <Link href="/caregivers" style={buttonStyle('#3b82f6')}>
          <div style={{ fontSize: '24px', marginBottom: '10px' }}>📋</div>
          <strong>Caregivers</strong>
        </Link>

        {/* Button 2: Kitchen */}
        <Link href="/kitchen" style={buttonStyle('#10b981')}>
          <div style={{ fontSize: '24px', marginBottom: '10px' }}>👨‍🍳</div>
          <strong>Kitchen</strong>
        </Link>

        {/* Button 3: Admin */}
        <Link href="/admin" style={buttonStyle('#6366f1')}>
          <div style={{ fontSize: '24px', marginBottom: '10px' }}>⚙️</div>
          <strong>Admin Panel</strong>
        </Link>
      </div>
    </div>
  )
}

// Simple styling helper
const buttonStyle = (color: string) => ({
  display: 'flex',
  flexDirection: 'column' as const,
  alignItems: 'center',
  justifyContent: 'center',
  width: '200px',
  height: '150px',
  backgroundColor: 'white',
  border: `2px solid ${color}`,
  borderRadius: '12px',
  textDecoration: 'none',
  color: '#333',
  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  transition: 'transform 0.2s',
  cursor: 'pointer',
})
