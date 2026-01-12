'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

const AuthPage = () => {
  const router = useRouter()

  // State
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  // Form Data
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // --- NEW: Check Authentication on Mount ---
  useEffect(() => {
    const checkUser = async () => {
      try {
        const res = await fetch('/api/users/me')
        const data = await res.json()
        // If user exists, they are already logged in
        if (data?.user) {
          router.push('/')
        }
      } catch (err) {
        // If error, just stay on login page
        console.error('Auth check failed', err)
      }
    }
    checkUser()
  }, [router])

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const loginReq = await fetch('/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const loginData = await loginReq.json()

      if (loginReq.ok) {
        // alert('Welcome back!') // Removed alert for smoother flow
        router.push('/')
        router.refresh()
      } else {
        throw new Error(loginData.errors?.[0]?.message || 'Invalid email or password')
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        {/* HEADER */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h1 style={{ margin: '0 0 10px', color: '#111827', fontSize: '24px' }}>Welcome Back</h1>
          <p style={{ margin: 0, color: '#6b7280', fontSize: '14px' }}>
            Please sign in to continue
          </p>
        </div>

        {/* ERROR MESSAGE */}
        {error && <div style={errorStyle}>⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>
          {/* EMAIL */}
          <div style={fieldGroupStyle}>
            <label style={labelStyle}>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="jane@example.com"
              style={inputStyle}
            />
          </div>

          {/* PASSWORD */}
          <div style={fieldGroupStyle}>
            <label style={labelStyle}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              style={inputStyle}
            />
          </div>

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            disabled={isLoading}
            style={{
              ...buttonStyle,
              opacity: isLoading ? 0.7 : 1,
              cursor: isLoading ? 'wait' : 'pointer',
            }}
          >
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  )
}

// --- STYLES ---

const containerStyle: React.CSSProperties = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#f3f4f6',
  padding: '20px',
}

const cardStyle: React.CSSProperties = {
  backgroundColor: '#ffffff',
  width: '100%',
  maxWidth: '400px',
  borderRadius: '12px',
  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  padding: '40px',
}

const fieldGroupStyle: React.CSSProperties = {
  marginBottom: '20px',
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  marginBottom: '8px',
  fontSize: '14px',
  fontWeight: 600,
  color: '#374151',
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px',
  borderRadius: '6px',
  border: '1px solid #d1d5db',
  fontSize: '14px',
  outline: 'none',
  transition: 'border-color 0.2s',
  color: '#000000', // Explicit black text
  backgroundColor: '#ffffff',
}

const buttonStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px',
  backgroundColor: '#111827',
  color: '#ffffff',
  border: 'none',
  borderRadius: '6px',
  fontSize: '14px',
  fontWeight: 600,
  marginTop: '10px',
}

const errorStyle: React.CSSProperties = {
  backgroundColor: '#fee2e2',
  color: '#991b1b',
  padding: '12px',
  borderRadius: '6px',
  fontSize: '14px',
  marginBottom: '20px',
  border: '1px solid #fca5a5',
}

export default AuthPage
