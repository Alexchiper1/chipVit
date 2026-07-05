import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { sumNutrients } from './ai'
import { searchFallbackFoods } from '../data/foodDatabase'
import { parseFoodInput, inferDefaultGrams } from '../utils/foodParser'
import { availableNutrients, scaleNutrients } from '../utils/nutrientMapper'

const KEY = 'simplevit_state_v1'

const todayKey = () => new Date().toISOString().slice(0, 10)

function loadState() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore corrupt state
  }
  return { user: null, profile: null, days: {}, settings: defaultSettings() }
}

function defaultSettings() {
  return { notifications: true, reminderFrequency: 'Daily', units: 'Metric' }
}

function emptyDay() {
  return { logs: [], water: 0, cigarettes: 0, vapePuffs: 0, snus: 0, notes: '' }
}

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [state, setState] = useState(loadState)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  const getDay = useCallback(
    (date = todayKey()) => state.days[date] || emptyDay(),
    [state.days],
  )

  const mutateDay = useCallback((date, fn) => {
    setState((s) => {
      const day = s.days[date] ? { ...s.days[date] } : emptyDay()
      const next = fn(day) || day
      return { ...s, days: { ...s.days, [date]: next } }
    })
  }, [])

  const api = useMemo(
    () => ({
      state,
      today: todayKey(),
      getDay,

      signup(email, name) {
        setState((s) => ({
          ...s,
          user: { id: 'u1', email, name, created_at: new Date().toISOString() },
          profile: s.profile || { name },
        }))
      },
      login(email) {
        setState((s) => ({
          ...s,
          user: s.user || { id: 'u1', email, name: s.profile?.name || 'there', created_at: new Date().toISOString() },
        }))
      },
      logout() {
        setState((s) => ({ ...s, user: null }))
      },

      saveProfile(patch) {
        setState((s) => ({ ...s, profile: { ...(s.profile || {}), ...patch } }))
      },

      updateSettings(patch) {
        setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }))
      },

      addLogs(items, date = todayKey()) {
        const stamped = items.map((it) => ({ ...it, loggedAt: new Date().toISOString() }))
        mutateDay(date, (day) => ({ ...day, logs: [...day.logs, ...stamped] }))
      },
      removeLog(logId, date = todayKey()) {
        mutateDay(date, (day) => ({ ...day, logs: day.logs.filter((l) => l.id !== logId) }))
      },
      addWater(amount, date = todayKey()) {
        mutateDay(date, (day) => ({ ...day, water: Math.max(0, Math.round((day.water + amount) * 10) / 10) }))
      },
      setNicotine(kind, n, date = todayKey()) {
        if (!['cigarettes', 'vapePuffs', 'snus'].includes(kind)) return
        mutateDay(date, (day) => ({ ...day, [kind]: Math.max(0, Math.round(Number(n) || 0)) }))
      },
      seedDemo() {
        setState(() => buildDemoState())
      },
      reset() {
        setState({ user: null, profile: null, days: {}, settings: defaultSettings() })
      },
    }),
    [state, getDay, mutateDay],
  )

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}

// Convenience: today's totals
export function useToday() {
  const { getDay } = useStore()
  const day = getDay()
  const totals = useMemo(() => sumNutrients(day.logs), [day.logs])
  return { day, totals }
}

/* ---------- Demo / sample data ---------- */
function dateOffset(daysAgo) {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  return d.toISOString().slice(0, 10)
}

function logsFrom(text) {
  return parseFoodInput(text).map((part, i) => {
    const food = searchFallbackFoods(part.query)[0]
    if (!food) return null
    const defaultGrams = food.defaultGrams || inferDefaultGrams(food, part.original)
    const grams = part.quantity?.implicitServing ? part.quantity.amount * defaultGrams : part.grams || defaultGrams
    const nutrients = scaleNutrients(food.nutrientsPer100g, grams)
    return {
      id: `${food.id}_${i}`,
      foodId: food.id,
      name: food.name,
      emoji: '🍽️',
      tags: food.tags,
      grams: Math.round(grams),
      portion: `${Math.round(grams)} g`,
      nutrients,
      availableNutrients: availableNutrients(nutrients),
      source: food.source,
      sourceLabel: 'Nutrition data from local fallback estimates.',
      loggedAt: new Date(Date.now() - i * 3600_000).toISOString(),
    }
  }).filter(Boolean)
}

function buildDemoState() {
  const profile = {
    name: 'Priya',
    age: 28,
    gender: 'female',
    height: 170,
    weight: 65,
    diets: ['vegetarian'],
    allergies: [],
    conditions: ['low_iron'],
    custom_condition: '',
  }

  const days = {}
  // A week of history
  const meals = [
    '2 eggs and 1 cup of oats with milk and 1 banana',
    '200g tofu and 1 cup of rice with broccoli and 1 orange',
    '1 bowl of lentils with spinach and 2 slices of bread',
    '1 cup of yoghurt with almonds and 1 apple and 1 kiwi',
    '1 cup of pasta with cheese and broccoli and 1 orange juice',
    '1 bowl of beans with sweet potato and carrot',
    '2 eggs and avocado and 2 slices of bread and 1 orange',
  ]
  for (let i = 6; i >= 0; i--) {
    const key = dateOffset(i)
    days[key] = {
      logs: logsFrom(meals[(6 - i) % meals.length]),
      water: 1.2 + ((6 - i) % 4) * 0.35,
      cigarettes: i === 2 ? 3 : 0,
      vapePuffs: i === 1 ? 45 : 0,
      snus: i === 3 ? 2 : 0,
      notes: '',
    }
  }

  return {
    user: { id: 'u1', email: 'priya@example.com', name: 'Priya', created_at: new Date().toISOString() },
    profile,
    days,
    settings: defaultSettings(),
  }
}
