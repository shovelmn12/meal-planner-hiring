'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { Gutter } from '@payloadcms/ui'
import { Order, Resident } from '@/payload-types'
import { useRouter } from 'next/navigation' // Added useRouter

import {
  BREAD_OPTIONS,
  SPREAD_OPTIONS,
  BEVERAGE_OPTIONS,
  PREPARATION_OPTIONS,
  PORTION_OPTIONS,
  LUNCH_SPECIAL_PREP_OPTIONS,
  LUNCH_RESTRICTIONS_OPTIONS,
} from '@/collections/Orders'

// --- HELPER: Label Lookup ---
const getLabel = (
  value: string | undefined | null,
  options: { label: string; value: string }[],
) => {
  if (!value) return ''
  const found = options.find((o) => o.value === value)
  return found ? found.label : value
}

// --- HELPER: Tray Summary ---
const getTraySummary = (block: any) => {
  if (!block) return ''
  const parts = []

  if ((block as any).standardPlan) parts.push('Standard Plan')

  if (block.blockType === 'breakfast' || block.blockType === 'dinner') {
    if (block.bread) parts.push(getLabel(block.bread, BREAD_OPTIONS))
    if (block.preparation && block.preparation !== 'sliced')
      parts.push(getLabel(block.preparation, PREPARATION_OPTIONS))
    if (Array.isArray(block.spreads))
      block.spreads.forEach((s: string) => parts.push(getLabel(s, SPREAD_OPTIONS)))
    if (block.soup) parts.push('Soup')
    if (block.puree) parts.push('Puree')
    if (block.noFish) parts.push('No Fish')
    if (block.beverage) parts.push(getLabel(block.beverage, BEVERAGE_OPTIONS))
  } else if (block.blockType === 'lunch') {
    if (block.portionSize) parts.push(getLabel(block.portionSize, PORTION_OPTIONS))
    if (block.soup) parts.push('Soup')
    if (block.dessert) parts.push('Dessert')
    if (block.specialPrep && block.specialPrep !== 'none')
      parts.push(`Prep: ${getLabel(block.specialPrep, LUNCH_SPECIAL_PREP_OPTIONS)}`)
    if (Array.isArray(block.restrictions)) {
      block.restrictions.forEach((r: string) => parts.push(getLabel(r, LUNCH_RESTRICTIONS_OPTIONS)))
    }
  }
  return parts.join(', ')
}

// --- COMPONENT ---

const KitchenDashboard = () => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner'>('breakfast')
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [updatingId, setUpdatingId] = useState<number | null>(null)

  // Filter & Sort State
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'pending' | 'prepared' | 'ready' | 'missing'
  >('all')
  const [sortBy, setSortBy] = useState<'room' | 'name' | 'status'>('room')

  // 1. Fetch Data
  const fetchData = async () => {
    setLoading(true)
    try {
      const query = `?where[date][equals]=${date}&limit=500`
      const req = await fetch(`/api/orders${query}`)
      const res = await req.json()

      const rawOrders = res.docs.filter((o: Order) => {
        const block = o.meal?.[0]
        return block && block.blockType === mealType
      })
      setOrders(rawOrders)
    } catch (err) {
      console.error('Failed to load orders', err)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [date, mealType])

  // 2. Computed Orders (Filtered & Sorted)
  const processedOrders = useMemo(() => {
    let result = [...orders]

    // A. Filter
    if (statusFilter !== 'all') {
      result = result.filter((o) => o.status === statusFilter)
    }

    // B. Sort
    result.sort((a, b) => {
      console.log('Sorting', sortBy, a, b)
      const resA = a.resident as Resident
      const resB = b.resident as Resident

      switch (sortBy) {
        case 'name':
          return resA.name.localeCompare(resB.name)
        case 'status':
          const weights = { missing: 0, pending: 1, prepared: 2, ready: 3 }
          const weightA = weights[a.status as keyof typeof weights] || 99
          const weightB = weights[b.status as keyof typeof weights] || 99
          return weightA - weightB
        case 'room':
        default:
          console.log('Comparing', resA, resB)
          return resA.roomNumber.localeCompare(resB.roomNumber, undefined, { numeric: true })
      }
    })

    return result
  }, [orders, statusFilter, sortBy])

  // 3. Stats Aggregation
  const aggregatedStats = useMemo(() => {
    const categories: Record<string, Record<string, number>> = {}
    const addStat = (category: string, label: string) => {
      if (!label) return
      if (!categories[category]) categories[category] = {}
      categories[category][label] = (categories[category][label] || 0) + 1
    }

    orders.forEach((order) => {
      if (order.status === 'missing') return
      const block = order.meal?.[0]
      if (!block) return

      if ((block as any).standardPlan) addStat('Plans', 'Standard Plan')

      if (block.blockType === 'breakfast' || block.blockType === 'dinner') {
        if (block.bread) addStat('Breads', getLabel(block.bread, BREAD_OPTIONS))
        if (Array.isArray(block.spreads))
          block.spreads.forEach((s: string) => addStat('Spreads', getLabel(s, SPREAD_OPTIONS)))
        if (block.beverage) addStat('Beverages', getLabel(block.beverage, BEVERAGE_OPTIONS))
        if (block.puree) addStat('Extras', 'Puree')
      }
      if (block.blockType === 'lunch') {
        if (block.portionSize) addStat('Mains', getLabel(block.portionSize, PORTION_OPTIONS))
        if (block.soup) addStat('Sides', 'Soup')
        if (block.dessert) addStat('Sides', 'Dessert')
        if (block.specialPrep && block.specialPrep !== 'none')
          addStat('Dietary Prep', getLabel(block.specialPrep, LUNCH_SPECIAL_PREP_OPTIONS))
      }
    })
    return categories
  }, [orders])

  // 4. Update Handler
  const handleTransition = async (orderId: number, nextStatus: string) => {
    setUpdatingId(orderId)
    try {
      await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      })
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus as any } : o)),
      )
    } catch (err) {
      alert('Failed')
    }
    setUpdatingId(null)
  }

  // --- LOGOUT LOGIC ---
  const router = useRouter()
  const handleLogout = async () => {
    try {
      const res = await fetch('/api/users/logout', { method: 'POST' })
      if (res.ok) {
        router.push('/')
        router.refresh()
      }
    } catch (e) {
      console.error('Logout failed', e)
    }
  }

  return (
    <div style={{ backgroundColor: '#f9fafb', minHeight: '100vh', paddingBottom: '40px' }}>
      <Gutter>
        <div style={{ maxWidth: '1200px', margin: '0 auto', paddingTop: '40px' }}>
          {/* HEADER */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '30px',
            }}
          >
            <div>
              <h1 style={{ margin: 0, fontSize: '32px', fontWeight: 700, color: '#111827' }}>
                Kitchen Workflow
              </h1>
              <p style={{ margin: '5px 0 0', color: '#6b7280' }}>
                Manage preparation and view detailed orders
              </p>
            </div>

            {/* LOGOUT BUTTON + COUNTER */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              {!loading && (
                <div
                  style={{
                    background: '#ffffff',
                    color: '#374151',
                    padding: '8px 16px',
                    borderRadius: '50px',
                    border: '1px solid #e5e7eb',
                    fontWeight: 600,
                    fontSize: '14px',
                  }}
                >
                  {orders.length} Total
                </div>
              )}
              <button
                onClick={handleLogout}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  fontSize: '14px',
                }}
              >
                Sign Out
              </button>
            </div>
          </div>

          {/* MAIN CONTROLS (Date/Meal) */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '200px' }}>
                <label style={labelStyle}>DATE</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div style={{ flex: 1, minWidth: '200px' }}>
                <label style={labelStyle}>MEAL TYPE</label>
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value as any)}
                  style={inputStyle}
                >
                  <option value="breakfast">🍳 Breakfast</option>
                  <option value="lunch">🍲 Lunch</option>
                  <option value="dinner">🍽️ Dinner</option>
                </select>
              </div>
            </div>
          </div>

          {loading && (
            <div style={{ ...cardStyle, textAlign: 'center', padding: '40px' }}>Loading...</div>
          )}

          {!loading && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
              {/* SECTION 1: INGREDIENT STATS */}
              <div>
                <h3 style={sectionHeaderStyle}>Ingredient Needs</h3>
                {Object.keys(aggregatedStats).length === 0 ? (
                  <div style={emptyStateStyle}>No ingredients needed yet.</div>
                ) : (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                      gap: '20px',
                    }}
                  >
                    {Object.entries(aggregatedStats).map(([category, items]) => (
                      <div key={category} style={{ ...cardStyle, marginBottom: 0 }}>
                        <h4 style={categoryTitleStyle}>{category}</h4>
                        <ul style={{ padding: 0, margin: 0, listStyle: 'none' }}>
                          {Object.entries(items).map(([name, count]) => (
                            <li
                              key={name}
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                padding: '8px 0',
                                borderBottom: '1px solid #f3f4f6',
                                fontSize: '14px',
                                color: '#374151',
                              }}
                            >
                              <span>{name}</span>
                              <strong style={{ color: '#111827' }}>{count}</strong>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* SECTION 2: TRAY PREPARATION */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'end',
                    marginBottom: '15px',
                  }}
                >
                  <h3 style={{ ...sectionHeaderStyle, marginBottom: 0 }}>Tray Preparation</h3>

                  {/* LIST TOOLBAR (Filter/Sort) */}
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as any)}
                      style={{
                        ...inputStyle,
                        padding: '8px 12px',
                        width: 'auto',
                        fontSize: '13px',
                      }}
                    >
                      <option value="all">Show All Status</option>
                      <option value="pending">Pending Only</option>
                      <option value="prepared">Prepared Only</option>
                      <option value="ready">Ready Only</option>
                      <option value="missing">Missing Only</option>
                    </select>

                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      style={{
                        ...inputStyle,
                        padding: '8px 12px',
                        width: 'auto',
                        fontSize: '13px',
                      }}
                    >
                      <option value="room">Sort by Room</option>
                      <option value="name">Sort by Name</option>
                      <option value="status">Sort by Status</option>
                    </select>
                  </div>
                </div>

                {processedOrders.length === 0 ? (
                  <div style={emptyStateStyle}>No orders match your filter.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {processedOrders.map((order) => {
                      const resident = order.resident as Resident
                      const status = order.status
                      const isUpdating = updatingId === order.id

                      let borderLeft = '5px solid #d1d5db'
                      if (status === 'prepared') borderLeft = '5px solid #f59e0b'
                      if (status === 'ready') borderLeft = '5px solid #10b981'
                      if (status === 'missing') borderLeft = '5px solid #ef4444'

                      return (
                        <div
                          key={order.id}
                          style={{
                            ...cardStyle,
                            marginBottom: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            borderLeft,
                            opacity: status === 'ready' ? 0.6 : 1,
                          }}
                        >
                          <div style={{ flex: 1 }}>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                marginBottom: '4px',
                              }}
                            >
                              <h4 style={{ margin: 0, color: '#111827', fontSize: '16px' }}>
                                {resident.name}
                              </h4>
                              <span
                                style={{
                                  fontSize: '12px',
                                  background: '#f3f4f6',
                                  padding: '2px 8px',
                                  borderRadius: '4px',
                                  color: '#6b7280',
                                  fontWeight: 600,
                                }}
                              >
                                Room {resident.roomNumber}
                              </span>
                              {resident.dietaryRestrictions &&
                                resident.dietaryRestrictions !== 'None' && (
                                  <span
                                    style={{
                                      fontSize: '12px',
                                      background: '#fee2e2',
                                      color: '#991b1b',
                                      padding: '2px 8px',
                                      borderRadius: '4px',
                                    }}
                                  >
                                    ⚠️ {resident.dietaryRestrictions}
                                  </span>
                                )}
                            </div>
                            <div style={{ fontSize: '14px', color: '#4b5563', lineHeight: '1.4' }}>
                              {getTraySummary(order.meal?.[0])}
                            </div>
                            {order.notes?.other && (
                              <div
                                style={{
                                  marginTop: '8px',
                                  fontSize: '13px',
                                  color: '#d97706',
                                  fontStyle: 'italic',
                                }}
                              >
                                Note: "{order.notes.other}"
                              </div>
                            )}
                          </div>

                          <div
                            style={{
                              marginLeft: '20px',
                              display: 'flex',
                              gap: '10px',
                              alignItems: 'center',
                            }}
                          >
                            {status === 'missing' && (
                              <>
                                <span
                                  style={{
                                    color: '#ef4444',
                                    fontWeight: 'bold',
                                    fontSize: '14px',
                                    marginRight: '10px',
                                  }}
                                >
                                  ⚠️ MISSING ITEMS
                                </span>
                                <button
                                  disabled={isUpdating}
                                  onClick={() => handleTransition(order.id, 'prepared')}
                                  style={{
                                    ...secondaryButtonStyle,
                                    color: '#ef4444',
                                    borderColor: '#ef4444',
                                  }}
                                >
                                  Retry
                                </button>
                              </>
                            )}
                            {status === 'pending' && (
                              <button
                                disabled={isUpdating}
                                onClick={() => handleTransition(order.id, 'prepared')}
                                style={primaryButtonStyle}
                              >
                                {isUpdating ? '...' : 'Mark Prepared'}
                              </button>
                            )}
                            {status === 'prepared' && (
                              <>
                                <button
                                  disabled={isUpdating}
                                  onClick={() => handleTransition(order.id, 'pending')}
                                  style={secondaryButtonStyle}
                                >
                                  Undo
                                </button>
                                <button
                                  disabled={isUpdating}
                                  onClick={() => handleTransition(order.id, 'missing')}
                                  style={{
                                    ...secondaryButtonStyle,
                                    backgroundColor: '#fee2e2',
                                    color: '#991b1b',
                                    borderColor: '#fca5a5',
                                  }}
                                >
                                  Missing
                                </button>
                                <button
                                  disabled={isUpdating}
                                  onClick={() => handleTransition(order.id, 'ready')}
                                  style={{ ...primaryButtonStyle, backgroundColor: '#10b981' }}
                                >
                                  Mark Ready
                                </button>
                              </>
                            )}
                            {status === 'ready' && (
                              <>
                                <span
                                  style={{
                                    color: '#10b981',
                                    fontWeight: 'bold',
                                    fontSize: '14px',
                                    marginRight: '10px',
                                  }}
                                >
                                  ✓ Served
                                </span>
                                <button
                                  disabled={isUpdating}
                                  onClick={() => handleTransition(order.id, 'prepared')}
                                  style={{
                                    ...secondaryButtonStyle,
                                    fontSize: '12px',
                                    padding: '5px 10px',
                                  }}
                                >
                                  Undo
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </Gutter>
    </div>
  )
}

// --- STYLES ---
const sectionHeaderStyle: React.CSSProperties = {
  fontSize: '18px',
  fontWeight: 700,
  color: '#374151',
  marginBottom: '15px',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
}
const categoryTitleStyle: React.CSSProperties = {
  margin: '0 0 10px 0',
  fontSize: '12px',
  fontWeight: 700,
  color: '#9ca3af',
  textTransform: 'uppercase',
  borderBottom: '1px solid #f3f4f6',
  paddingBottom: '5px',
}
const emptyStateStyle: React.CSSProperties = {
  background: '#fff',
  padding: '30px',
  borderRadius: '12px',
  border: '1px solid #e5e7eb',
  textAlign: 'center',
  color: '#9ca3af',
}
const cardStyle: React.CSSProperties = {
  background: '#ffffff',
  border: '1px solid #e5e7eb',
  borderRadius: '12px',
  padding: '20px',
  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  marginBottom: '20px',
}
const labelStyle: React.CSSProperties = {
  display: 'block',
  marginBottom: '8px',
  fontSize: '11px',
  fontWeight: 700,
  color: '#6b7280',
  letterSpacing: '0.5px',
}
const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px 16px',
  borderRadius: '8px',
  border: '1px solid #d1d5db',
  background: '#ffffff',
  color: '#000000',
  fontSize: '14px',
  outline: 'none',
}
const primaryButtonStyle: React.CSSProperties = {
  cursor: 'pointer',
  padding: '10px 20px',
  borderRadius: '6px',
  border: 'none',
  fontWeight: 'bold',
  fontSize: '14px',
  minWidth: '120px',
  transition: 'background 0.2s',
  backgroundColor: '#f59e0b',
  color: '#ffffff',
}
const secondaryButtonStyle: React.CSSProperties = {
  cursor: 'pointer',
  padding: '10px 15px',
  borderRadius: '6px',
  border: '1px solid #d1d5db',
  fontWeight: '600',
  fontSize: '14px',
  backgroundColor: '#f3f4f6',
  color: '#374151',
}

export default KitchenDashboard
