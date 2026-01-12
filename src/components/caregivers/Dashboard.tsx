'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { Gutter } from '@payloadcms/ui'
import { Resident, Order } from '@/payload-types' // Assumes you have generated types
import { useRouter } from 'next/navigation'

// Import Shared Options
import {
  BREAD_OPTIONS,
  SPREAD_OPTIONS,
  BEVERAGE_OPTIONS,
  ADDITION_OPTIONS,
  PREPARATION_OPTIONS,
  PORTION_OPTIONS,
  LUNCH_SPECIAL_PREP_OPTIONS,
  LUNCH_RESTRICTIONS_OPTIONS,
} from '@/collections/Orders'

// --- TYPES ---

type Option = {
  label: string
  value: string
}

interface DashboardFormData {
  standardPlan: boolean
  bread: string
  preparation: string
  puree: boolean
  spreads: string[]
  beverage: string
  additions: string[]
  soup: boolean
  noFish: boolean
  portionSize: string
  dessert: boolean
  specialPrep: string
  restrictions: string[]
  notes: string
}

interface PayloadSelectProps {
  label: string
  options: Option[]
  value: string
  onChange: (value: string) => void
}

interface CheckboxGroupProps {
  label: string
  options: Option[]
  values: string[]
  onChange: (values: string[]) => void
}

type MealType = 'breakfast' | 'lunch' | 'dinner'

// --- HELPER COMPONENTS ---

const PayloadSelect: React.FC<PayloadSelectProps> = ({ label, options, value, onChange }) => {
  return (
    <div style={{ marginBottom: '15px' }}>
      <label style={labelStyle}>{label}</label>
      <select
        style={inputStyle}
        value={value}
        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value)}
      >
        <option value="">Select...</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}

const CheckboxGroup: React.FC<CheckboxGroupProps> = ({ label, options, values, onChange }) => {
  return (
    <div style={{ marginBottom: '15px' }}>
      <label style={labelStyle}>{label}</label>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        {options.map((opt) => (
          <label
            key={opt.value}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              color: '#000000',
            }}
          >
            <input
              type="checkbox"
              checked={values.includes(opt.value)}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                if (e.target.checked) {
                  onChange([...values, opt.value])
                } else {
                  onChange(values.filter((v) => v !== opt.value))
                }
              }}
            />
            {opt.label}
          </label>
        ))}
      </div>
    </div>
  )
}

// --- MAIN COMPONENT ---

const CaregiverDashboard: React.FC = () => {
  // State
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0])
  const [mealType, setMealType] = useState<MealType>('breakfast')

  const [residents, setResidents] = useState<Resident[]>([])
  // Use a Map to store the full Order object, key is Resident ID
  const [ordersMap, setOrdersMap] = useState<Map<number | string, Order>>(new Map())

  const [loading, setLoading] = useState<boolean>(false)
  const [selectedResident, setSelectedResident] = useState<Resident | null>(null)
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)

  // FILTER & SORT STATE
  const [filterStatus, setFilterStatus] = useState<'all' | 'ordered' | 'pending'>('all')
  const [sortBy, setSortBy] = useState<'room' | 'name'>('room')

  // Form Data State
  const [formData, setFormData] = useState<DashboardFormData>({
    standardPlan: true,
    bread: '',
    preparation: 'sliced',
    puree: false,
    spreads: [],
    beverage: '',
    additions: [],
    soup: false,
    noFish: false,
    portionSize: 'small',
    dessert: true,
    specialPrep: 'none',
    restrictions: [],
    notes: '',
  })

  // --- 1. COMPUTED LIST (Filter & Sort) ---
  const processedResidents = useMemo(() => {
    let result = [...residents]

    // A. Filter
    if (filterStatus === 'ordered') {
      result = result.filter((res) => ordersMap.has(res.id))
    } else if (filterStatus === 'pending') {
      result = result.filter((res) => !ordersMap.has(res.id))
    }

    // B. Sort
    result.sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name)
      } else {
        // Default Room Number Sort (Numeric Aware)
        return a.roomNumber.localeCompare(b.roomNumber, undefined, { numeric: true })
      }
    })

    return result
  }, [residents, ordersMap, filterStatus, sortBy])

  // --- 2. POPULATE FORM (Edit vs Create Mode) ---
  useEffect(() => {
    if (!selectedResident) return

    // Check if we have an existing order for this resident
    const existingOrder = ordersMap.get(selectedResident.id)
    const block = existingOrder?.meal?.[0]

    // Define default/empty state (Create Mode / Fallbacks)
    const defaultData: DashboardFormData = {
      standardPlan: true,
      bread: '',
      preparation: 'sliced',
      puree: false,
      spreads: [],
      beverage: '',
      additions: [],
      soup: false,
      noFish: false,
      portionSize: 'small',
      dessert: true,
      specialPrep: 'none',
      restrictions: [],
      notes: '',
    }

    // Ensure the existing order matches the current mealType context
    if (existingOrder && block && block.blockType === mealType) {
      // Start with defaults, then overwrite based on specific block type
      const nextData = { ...defaultData }

      // 1. Populate Notes (Common to all)
      nextData.notes = existingOrder.notes?.other || ''

      // 2. Type Narrowing via Switch
      switch (block.blockType) {
        case 'breakfast':
          nextData.standardPlan = block.standardPlan ?? true
          nextData.bread = block.bread || ''
          nextData.preparation = block.preparation || 'sliced'
          nextData.puree = block.puree || false
          nextData.spreads = block.spreads || []
          nextData.beverage = block.beverage || ''
          nextData.additions = block.additions || []
          break

        case 'lunch':
          nextData.standardPlan = (block as any).standardPlan ?? true
          nextData.portionSize = block.portionSize || 'small'
          nextData.soup = block.soup || false
          nextData.dessert = block.dessert ?? true
          nextData.specialPrep = block.specialPrep || 'none'
          nextData.restrictions = block.restrictions || []
          break

        case 'dinner':
          nextData.standardPlan = block.standardPlan ?? true
          nextData.bread = block.bread || ''
          nextData.preparation = block.preparation || 'sliced'
          nextData.spreads = block.spreads || []
          nextData.soup = block.soup || false
          nextData.puree = block.puree || false
          nextData.noFish = block.noFish || false
          nextData.beverage = block.beverage || ''
          nextData.additions = block.additions || []
          break
      }

      setFormData(nextData)
    } else {
      // CREATE MODE: Reset to defaults
      setFormData(defaultData)
    }
  }, [selectedResident, mealType, ordersMap])

  // --- 3. FETCH DATA ---
  const fetchData = async () => {
    setLoading(true)
    try {
      const resReq = await fetch('/api/residents?limit=100')
      const resData = await resReq.json()
      setResidents((resData.docs as Resident[]) || [])

      const orderReq = await fetch(`/api/orders?where[date][equals]=${date}&limit=300`)
      const orderData = await orderReq.json()

      // Map resident IDs to Orders for easy lookup
      const newOrdersMap = new Map<number | string, Order>()
      const orders = orderData.docs as Order[]

      orders.forEach((o) => {
        const block = o.meal?.[0]
        if (block && block.blockType === mealType) {
          const residentId = typeof o.resident === 'object' ? o.resident.id : o.resident
          newOrdersMap.set(residentId, o)
        }
      })

      setOrdersMap(newOrdersMap)
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [date, mealType])

  // --- 4. SUBMIT HANDLER ---
  const handleSubmit = async () => {
    if (!selectedResident) return
    setIsSubmitting(true)

    try {
      // Construct Block Data
      let blockData: Record<string, any> = { blockType: mealType }

      if (mealType === 'breakfast') {
        blockData = {
          ...blockData,
          standardPlan: formData.standardPlan,
          bread: formData.bread,
          puree: formData.puree,
          preparation: formData.preparation,
          spreads: formData.spreads,
          beverage: formData.beverage,
          additions: formData.additions,
        }
      } else if (mealType === 'lunch') {
        blockData = {
          ...blockData,
          standardPlan: formData.standardPlan,
          portionSize: formData.portionSize,
          soup: formData.soup,
          dessert: formData.dessert,
          specialPrep: formData.specialPrep,
          restrictions: formData.restrictions,
        }
      } else if (mealType === 'dinner') {
        blockData = {
          ...blockData,
          standardPlan: formData.standardPlan,
          bread: formData.bread,
          preparation: formData.preparation,
          spreads: formData.spreads,
          soup: formData.soup,
          puree: formData.puree,
          noFish: formData.noFish,
          beverage: formData.beverage,
          additions: formData.additions,
        }
      }

      // Construct Payload
      const payload = {
        resident: selectedResident.id,
        date,
        status: 'pending',
        meal: [blockData],
        notes: {
          other: formData.notes,
          highCalorie: false,
          dislikes: '',
        },
      }

      // CHECK IF EDITING OR CREATING
      const existingOrder = ordersMap.get(selectedResident.id)
      let req

      if (existingOrder) {
        req = await fetch(`/api/orders/${existingOrder.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      } else {
        req = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      }

      if (req.ok) {
        setSelectedResident(null)
        fetchData() // Refresh data to update map/grid
      } else {
        const err = await req.json()
        alert(`Error: ${JSON.stringify(err.errors)}`)
      }
    } catch (e) {
      console.error(e)
    }
    setIsSubmitting(false)
  }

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
        <div style={{ maxWidth: '1000px', margin: '0 auto', paddingTop: '40px' }}>
          {/* HEADER */}
          <div
            style={{
              marginBottom: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <h1 style={{ color: '#111827', fontSize: '28px', fontWeight: 700 }}>
                Resident Meal Orders
              </h1>
              <p style={{ color: '#6b7280' }}>Select a resident to take or edit their order.</p>
            </div>
            {/* LOGOUT BUTTON */}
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

          {/* MAIN CONTROLS */}
          <div style={cardStyle}>
            {/* Top Row: Date & Meal */}
            <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>DATE</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>MEAL</label>
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value as MealType)}
                  style={inputStyle}
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                </select>
              </div>
            </div>

            {/* Bottom Row: List Filters */}
            <div
              style={{
                display: 'flex',
                gap: '20px',
                borderTop: '1px solid #e5e7eb',
                paddingTop: '15px',
              }}
            >
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>FILTER STATUS</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as any)}
                  style={{ ...inputStyle, padding: '8px 12px', fontSize: '13px' }}
                >
                  <option value="all">Show All Residents</option>
                  <option value="pending">Only Pending Orders</option>
                  <option value="ordered">Only Completed Orders</option>
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>SORT BY</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  style={{ ...inputStyle, padding: '8px 12px', fontSize: '13px' }}
                >
                  <option value="room">Room Number</option>
                  <option value="name">Resident Name</option>
                </select>
              </div>
            </div>
          </div>

          {/* PROGRESS */}
          {!loading && residents.length > 0 && (
            <div
              style={{ marginBottom: '20px', color: '#6b7280', fontSize: '14px', fontWeight: 600 }}
            >
              Progress: {ordersMap.size} / {residents.length} Residents Ordered
              <div
                style={{
                  width: '100%',
                  height: '8px',
                  background: '#e5e7eb',
                  borderRadius: '4px',
                  marginTop: '5px',
                }}
              >
                <div
                  style={{
                    width: `${(ordersMap.size / residents.length) * 100}%`,
                    height: '100%',
                    background: '#10b981',
                    borderRadius: '4px',
                    transition: 'width 0.3s',
                  }}
                />
              </div>
            </div>
          )}

          {/* GRID */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '15px',
            }}
          >
            {loading ? (
              <p>Loading residents...</p>
            ) : processedResidents.length === 0 ? (
              <p
                style={{
                  gridColumn: '1/-1',
                  textAlign: 'center',
                  color: '#9ca3af',
                  padding: '40px',
                }}
              >
                No residents match your filter.
              </p>
            ) : (
              processedResidents.map((resident) => {
                const isDone = ordersMap.has(resident.id)
                return (
                  <div
                    key={resident.id}
                    onClick={() => setSelectedResident(resident)}
                    style={{
                      ...cardStyle,
                      marginBottom: 0,
                      cursor: 'pointer',
                      borderLeft: isDone ? '5px solid #10b981' : '5px solid #f59e0b',
                      opacity: 1,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <h3 style={{ margin: '0 0 5px 0', fontSize: '16px', color: '#111827' }}>
                        {resident.name}
                      </h3>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>
                        Room: {resident.roomNumber}
                      </div>
                    </div>
                    {isDone ? (
                      <span title="Edit Order">✏️</span>
                    ) : (
                      <span style={{ color: '#d1d5db' }}>➔</span>
                    )}
                  </div>
                )
              })
            )}
          </div>

          {/* === MODAL === */}
          {selectedResident && (
            <div style={modalOverlayStyle}>
              <div style={modalContentStyle}>
                <button onClick={() => setSelectedResident(null)} style={closeButtonStyle}>
                  ✕
                </button>
                <h2 style={{ marginTop: 0 }}>{selectedResident.name}</h2>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '15px',
                  }}
                >
                  <p
                    style={{
                      color: '#6b7280',
                      textTransform: 'uppercase',
                      fontWeight: 'bold',
                      fontSize: '12px',
                      margin: 0,
                    }}
                  >
                    {date} - {mealType}
                  </p>
                  {ordersMap.has(selectedResident.id) && (
                    <span
                      style={{
                        fontSize: '11px',
                        background: '#e0f2fe',
                        color: '#0369a1',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontWeight: 'bold',
                      }}
                    >
                      EDITING
                    </span>
                  )}
                </div>

                <div style={{ maxHeight: '60vh', overflowY: 'auto', paddingRight: '5px' }}>
                  {/* --- BREAKFAST --- */}
                  {mealType === 'breakfast' && (
                    <>
                      <label style={{ ...checkboxLabelStyle, marginBottom: '20px', color: '#000' }}>
                        <input
                          type="checkbox"
                          checked={formData.standardPlan}
                          onChange={(e) =>
                            setFormData({ ...formData, standardPlan: e.target.checked })
                          }
                        />
                        Standard Plan
                      </label>

                      <PayloadSelect
                        label="Bread"
                        options={BREAD_OPTIONS}
                        value={formData.bread}
                        onChange={(v) => setFormData({ ...formData, bread: v })}
                      />

                      <label style={labelStyle}>Preparation</label>
                      <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                        {PREPARATION_OPTIONS.map((opt: Option) => (
                          <label key={opt.value} style={{ fontSize: '14px', color: '#000000' }}>
                            <input
                              type="radio"
                              name="prep"
                              checked={formData.preparation === opt.value}
                              onChange={() => setFormData({ ...formData, preparation: opt.value })}
                            />
                            {opt.label}
                          </label>
                        ))}
                      </div>

                      <CheckboxGroup
                        label="Spreads"
                        options={SPREAD_OPTIONS}
                        values={formData.spreads}
                        onChange={(v) => setFormData({ ...formData, spreads: v })}
                      />
                      <PayloadSelect
                        label="Beverage"
                        options={BEVERAGE_OPTIONS.filter((o: Option) => o.value !== 'cocoa')}
                        value={formData.beverage}
                        onChange={(v) => setFormData({ ...formData, beverage: v })}
                      />
                      <CheckboxGroup
                        label="Additions"
                        options={ADDITION_OPTIONS}
                        values={formData.additions}
                        onChange={(v) => setFormData({ ...formData, additions: v })}
                      />
                    </>
                  )}

                  {/* --- LUNCH --- */}
                  {mealType === 'lunch' && (
                    <>
                      <label style={{ ...checkboxLabelStyle, marginBottom: '20px', color: '#000' }}>
                        <input
                          type="checkbox"
                          checked={formData.standardPlan}
                          onChange={(e) =>
                            setFormData({ ...formData, standardPlan: e.target.checked })
                          }
                        />
                        Standard Plan
                      </label>

                      <label style={labelStyle}>Portion Size</label>
                      <div style={{ marginBottom: '15px' }}>
                        {PORTION_OPTIONS.map((opt: Option) => (
                          <div key={opt.value} style={{ marginBottom: '5px' }}>
                            <label style={{ fontSize: '14px', color: '#000000' }}>
                              <input
                                type="radio"
                                name="portion"
                                checked={formData.portionSize === opt.value}
                                onChange={() =>
                                  setFormData({ ...formData, portionSize: opt.value })
                                }
                              />
                              {opt.label}
                            </label>
                          </div>
                        ))}
                      </div>

                      <div style={{ display: 'flex', gap: '20px', marginBottom: '15px' }}>
                        <label style={checkboxLabelStyle}>
                          <input
                            type="checkbox"
                            checked={formData.soup}
                            onChange={(e) => setFormData({ ...formData, soup: e.target.checked })}
                          />{' '}
                          Include Soup
                        </label>
                        <label style={checkboxLabelStyle}>
                          <input
                            type="checkbox"
                            checked={formData.dessert}
                            onChange={(e) =>
                              setFormData({ ...formData, dessert: e.target.checked })
                            }
                          />{' '}
                          Include Dessert
                        </label>
                      </div>

                      <PayloadSelect
                        label="Special Prep"
                        options={LUNCH_SPECIAL_PREP_OPTIONS}
                        value={formData.specialPrep}
                        onChange={(v) => setFormData({ ...formData, specialPrep: v })}
                      />
                      <CheckboxGroup
                        label="Restrictions"
                        options={LUNCH_RESTRICTIONS_OPTIONS}
                        values={formData.restrictions}
                        onChange={(v) => setFormData({ ...formData, restrictions: v })}
                      />
                    </>
                  )}

                  {/* --- DINNER --- */}
                  {mealType === 'dinner' && (
                    <>
                      <label style={{ ...checkboxLabelStyle, marginBottom: '20px', color: '#000' }}>
                        <input
                          type="checkbox"
                          checked={formData.standardPlan}
                          onChange={(e) =>
                            setFormData({ ...formData, standardPlan: e.target.checked })
                          }
                        />
                        Standard Plan
                      </label>

                      <PayloadSelect
                        label="Bread"
                        options={BREAD_OPTIONS.filter((b: Option) => !b.value.includes('roll'))}
                        value={formData.bread}
                        onChange={(v) => setFormData({ ...formData, bread: v })}
                      />

                      <label style={labelStyle}>Preparation</label>
                      <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                        {PREPARATION_OPTIONS.map((opt: Option) => (
                          <label key={opt.value} style={{ fontSize: '14px', color: '#000000' }}>
                            <input
                              type="radio"
                              name="prep"
                              checked={formData.preparation === opt.value}
                              onChange={() => setFormData({ ...formData, preparation: opt.value })}
                            />
                            {opt.label}
                          </label>
                        ))}
                      </div>

                      <CheckboxGroup
                        label="Spreads"
                        options={SPREAD_OPTIONS.filter((s: Option) =>
                          ['butter', 'margarine'].includes(s.value),
                        )}
                        values={formData.spreads}
                        onChange={(v) => setFormData({ ...formData, spreads: v })}
                      />

                      <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                        <label style={checkboxLabelStyle}>
                          <input
                            type="checkbox"
                            checked={formData.soup}
                            onChange={(e) => setFormData({ ...formData, soup: e.target.checked })}
                          />{' '}
                          Soup
                        </label>
                        <label style={checkboxLabelStyle}>
                          <input
                            type="checkbox"
                            checked={formData.puree}
                            onChange={(e) => setFormData({ ...formData, puree: e.target.checked })}
                          />{' '}
                          Puree
                        </label>
                        <label style={checkboxLabelStyle}>
                          <input
                            type="checkbox"
                            checked={formData.noFish}
                            onChange={(e) => setFormData({ ...formData, noFish: e.target.checked })}
                          />{' '}
                          No Fish
                        </label>
                      </div>

                      <PayloadSelect
                        label="Beverage"
                        options={BEVERAGE_OPTIONS.filter((o: Option) => o.value !== 'coffee')}
                        value={formData.beverage}
                        onChange={(v) => setFormData({ ...formData, beverage: v })}
                      />
                      <CheckboxGroup
                        label="Additions"
                        options={ADDITION_OPTIONS.filter((o: Option) => o.value !== 'creamer')}
                        values={formData.additions}
                        onChange={(v) => setFormData({ ...formData, additions: v })}
                      />
                    </>
                  )}

                  {/* --- NOTES --- */}
                  <div
                    style={{ marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '15px' }}
                  >
                    <label style={labelStyle}>General Notes</label>
                    <textarea
                      style={inputStyle}
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="e.g. Extra sugar, cut into small pieces..."
                    />
                  </div>
                </div>

                {/* MODAL ACTIONS */}
                <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
                  <button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    style={{
                      flex: 1,
                      background: '#10b981',
                      color: 'white',
                      border: 'none',
                      padding: '12px',
                      borderRadius: '6px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                    }}
                  >
                    {isSubmitting
                      ? 'Saving...'
                      : ordersMap.has(selectedResident.id)
                        ? 'Update Order'
                        : 'Submit Order'}
                  </button>
                  <button
                    onClick={() => setSelectedResident(null)}
                    style={{
                      flex: 1,
                      background: '#f3f4f6',
                      color: '#374151',
                      border: '1px solid #d1d5db',
                      padding: '12px',
                      borderRadius: '6px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </Gutter>
    </div>
  )
}

// --- STYLES ---

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px',
  borderRadius: '6px',
  border: '1px solid #d1d5db',
  fontSize: '14px',
  outline: 'none',
  color: '#000000',
  backgroundColor: '#ffffff',
}

const cardStyle: React.CSSProperties = {
  background: '#ffffff',
  border: '1px solid #e5e7eb',
  borderRadius: '8px',
  padding: '20px',
  boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
  marginBottom: '20px',
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  marginBottom: '6px',
  fontSize: '11px',
  fontWeight: 700,
  color: '#6b7280',
  textTransform: 'uppercase',
}

const checkboxLabelStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  fontSize: '14px',
  cursor: 'pointer',
  color: '#000000',
}

const modalOverlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0,0,0,0.5)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000,
}

const modalContentStyle: React.CSSProperties = {
  backgroundColor: 'white',
  padding: '30px',
  borderRadius: '12px',
  width: '90%',
  maxWidth: '500px',
  position: 'relative',
}

const closeButtonStyle: React.CSSProperties = {
  position: 'absolute',
  top: '15px',
  right: '15px',
  background: 'none',
  border: 'none',
  fontSize: '18px',
  cursor: 'pointer',
  color: '#9ca3af',
}

export default CaregiverDashboard
