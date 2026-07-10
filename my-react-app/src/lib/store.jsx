import { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { sumNutrients } from './ai'
import { searchFallbackFoods } from '../data/foodDatabase'
import { parseFoodInput, inferDefaultGrams } from '../utils/foodParser'
import { availableNutrients, scaleNutrients } from '../utils/nutrientMapper'
import { isSupabaseConfigured, requireSupabase } from './supabase'

const KEY = 'simplevit_state_v1'
const SETTINGS_KEY = 'simplevit_settings_v1'
const IMPORT_KEY = 'simplevit_import_decisions_v1'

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

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (raw) return { ...defaultSettings(), ...JSON.parse(raw) }
  } catch {
    // ignore corrupt settings
  }
  const legacy = loadState()
  return { ...defaultSettings(), ...(legacy.settings || {}) }
}

function defaultSettings() {
  return { notifications: true, reminderFrequency: 'Daily', units: 'Metric', theme: 'Light' }
}

function emptyDay() {
  return { logs: [], water: 0, cigarettes: 0, vapePuffs: 0, snus: 0, notes: '' }
}

function buildInitialState() {
  const legacy = loadState()
  const settings = loadSettings()

  if (!isSupabaseConfigured) {
    return {
      user: legacy.user || null,
      profile: legacy.profile || null,
      days: legacy.days || {},
      settings,
      hydrated: true,
      mode: legacy.mode || 'local-anon',
      pendingImport: false,
      cloudEnabled: false,
    }
  }

  const keepDemo = legacy.mode === 'local-demo'
  return {
    user: keepDemo ? legacy.user || null : null,
    profile: keepDemo ? legacy.profile || null : null,
    days: keepDemo ? legacy.days || {} : {},
    settings,
    hydrated: false,
    mode: keepDemo ? 'local-demo' : 'local-anon',
    pendingImport: false,
    cloudEnabled: true,
  }
}

function persistLocalState(state) {
  const payload = {
    user: state.user,
    profile: state.profile,
    days: state.days,
    settings: state.settings,
    mode: state.mode,
  }

  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings))
    if (state.mode === 'cloud' && state.cloudEnabled) return
    localStorage.setItem(KEY, JSON.stringify(payload))
  } catch {
    // ignore storage write failures
  }
}

function loadImportDecisions() {
  try {
    return JSON.parse(localStorage.getItem(IMPORT_KEY) || '{}')
  } catch {
    return {}
  }
}

function saveImportDecision(userId, value) {
  const next = loadImportDecisions()
  next[userId] = value
  localStorage.setItem(IMPORT_KEY, JSON.stringify(next))
}

function shouldOfferImport(userId) {
  if (!userId) return false
  const decisions = loadImportDecisions()
  if (decisions[userId]) return false
  const legacy = loadState()
  return Boolean(
    legacy?.profile ||
    legacy?.user ||
    (legacy?.days && Object.keys(legacy.days).length > 0),
  )
}

function toAppUser(user, profile = null) {
  if (!user) return null
  return {
    id: user.id,
    email: user.email || '',
    name: profile?.name || user.user_metadata?.name || user.email?.split('@')[0] || 'there',
    created_at: user.created_at || new Date().toISOString(),
  }
}

function rowToDay(row) {
  return {
    logs: Array.isArray(row.logs) ? row.logs : [],
    water: Number(row.water) || 0,
    cigarettes: Number(row.cigarettes) || 0,
    vapePuffs: Number(row.vape_puffs) || 0,
    snus: Number(row.snus) || 0,
    notes: row.notes || '',
  }
}

function daysFromRows(rows = []) {
  return Object.fromEntries(rows.map((row) => [row.day, rowToDay(row)]))
}

function profilePayload(user, profile = {}) {
  return {
    id: user.id,
    email: user.email || profile.email || '',
    name: profile.name || user.user_metadata?.name || user.email?.split('@')[0] || '',
    age: profile.age == null || profile.age === '' ? null : Number(profile.age),
    gender: profile.gender || null,
    height: profile.height == null || profile.height === '' ? null : Number(profile.height),
    weight: profile.weight == null || profile.weight === '' ? null : Number(profile.weight),
    diets: profile.diets || [],
    allergies: profile.allergies || [],
    custom_diet: profile.custom_diet || '',
    custom_allergies: profile.custom_allergies || '',
    custom_religion: profile.custom_religion || '',
    conditions: profile.conditions || [],
    custom_condition: profile.custom_condition || '',
  }
}

function dayPayload(userId, date, day = emptyDay()) {
  return {
    user_id: userId,
    day: date,
    logs: day.logs || [],
    water: Number(day.water) || 0,
    cigarettes: Number(day.cigarettes) || 0,
    vape_puffs: Number(day.vapePuffs) || 0,
    snus: Number(day.snus) || 0,
    notes: day.notes || '',
  }
}

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [state, setState] = useState(buildInitialState)
  const stateRef = useRef(state)

  useEffect(() => {
    stateRef.current = state
  }, [state])

  useEffect(() => {
    persistLocalState(state)
  }, [state])

  useEffect(() => {
    const theme = state.settings?.theme === 'Dark' ? 'dark' : 'light'
    document.documentElement.dataset.theme = theme
  }, [state.settings?.theme])

  useEffect(() => {
    if (!isSupabaseConfigured) return
    const supabase = requireSupabase()
    let cancelled = false

    const applySession = async (session) => {
      const user = session?.user || null
      if (!user) {
        if (cancelled) return
        setState((s) => ({
          ...s,
          user: s.mode === 'local-demo' ? s.user : null,
          profile: s.mode === 'local-demo' ? s.profile : null,
          days: s.mode === 'local-demo' ? s.days : {},
          hydrated: true,
          mode: s.mode === 'local-demo' ? 'local-demo' : 'local-anon',
          pendingImport: false,
          cloudEnabled: true,
        }))
        return
      }

      const [profileRes, daysRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
        supabase.from('daily_states').select('*').eq('user_id', user.id).order('day', { ascending: true }),
      ])

      if (cancelled) return

      const profile = profileRes.data || null
      const days = daysFromRows(daysRes.data || [])

      setState((s) => ({
        ...s,
        user: toAppUser(user, profile),
        profile,
        days,
        hydrated: true,
        mode: 'cloud',
        pendingImport: shouldOfferImport(user.id),
        cloudEnabled: true,
      }))
    }

    void supabase.auth.getSession().then(({ data }) => applySession(data.session))

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      void applySession(session)
    })

    return () => {
      cancelled = true
      authListener.subscription.unsubscribe()
    }
  }, [])

  const getDay = useCallback(
    (date = todayKey()) => state.days[date] || emptyDay(),
    [state.days],
  )

  const api = useMemo(
    () => {
      const syncProfile = async (profile) => {
        if (!isSupabaseConfigured || stateRef.current.mode !== 'cloud' || !stateRef.current.user) return
        const supabase = requireSupabase()
        const payload = profilePayload(stateRef.current.user, profile)
        const { error } = await supabase.from('profiles').upsert(payload, { onConflict: 'id' })
        if (error) console.error('Failed to sync profile', error)
      }

      const syncDay = async (date, day) => {
        if (!isSupabaseConfigured || stateRef.current.mode !== 'cloud' || !stateRef.current.user) return
        const supabase = requireSupabase()
        const payload = dayPayload(stateRef.current.user.id, date, day)
        const { error } = await supabase.from('daily_states').upsert(payload, { onConflict: 'user_id,day' })
        if (error) console.error('Failed to sync day', error)
      }

      const updateDay = (date, mutate) => {
        const current = stateRef.current
        const day = current.days[date] ? { ...current.days[date] } : emptyDay()
        const nextDay = mutate(day) || day
        const nextDays = { ...current.days, [date]: nextDay }
        setState((s) => ({ ...s, days: nextDays }))
        stateRef.current = { ...current, days: nextDays }
        void syncDay(date, nextDay)
        return nextDay
      }

      return {
        state,
        today: todayKey(),
        getDay,

        async signup(email, name, password) {
          if (!isSupabaseConfigured) {
            setState((s) => ({
              ...s,
              user: { id: 'u1', email, name, created_at: new Date().toISOString() },
              profile: s.profile || { name },
              mode: 'local-anon',
            }))
            return { ok: true, hasSession: true }
          }

          const supabase = requireSupabase()
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: { name },
            },
          })
          if (error) return { ok: false, error: error.message }
          if (data.user && data.session) {
            setState((s) => ({
              ...s,
              user: toAppUser(data.user, { name }),
              hydrated: false,
            }))
          }
          return {
            ok: true,
            hasSession: Boolean(data.session),
            needsEmailConfirmation: !data.session,
          }
        },

        async login(email, password) {
          if (!isSupabaseConfigured) {
            setState((s) => ({
              ...s,
              user: s.user || { id: 'u1', email, name: s.profile?.name || 'there', created_at: new Date().toISOString() },
              mode: 'local-anon',
            }))
            return { ok: true, hasProfile: Boolean(stateRef.current.profile?.age) }
          }

          const supabase = requireSupabase()
          const { data, error } = await supabase.auth.signInWithPassword({ email, password })
          if (error) return { ok: false, error: error.message }
          setState((s) => ({
            ...s,
            user: toAppUser(data.user, s.profile),
            hydrated: false,
          }))

          const user = data.user
          const profileRes = await supabase.from('profiles').select('age').eq('id', user.id).maybeSingle()
          return { ok: true, hasProfile: Boolean(profileRes.data?.age) }
        },

        async logout() {
          if (isSupabaseConfigured && stateRef.current.mode === 'cloud') {
            const supabase = requireSupabase()
            await supabase.auth.signOut()
          }
          const settings = stateRef.current.settings
          setState((s) => ({
            ...s,
            user: null,
            profile: null,
            days: {},
            settings,
            mode: 'local-anon',
            pendingImport: false,
          }))
        },

        async saveProfile(patch) {
          const current = stateRef.current
          const nextProfile = { ...(current.profile || {}), ...patch }
          const nextUser = current.user ? { ...current.user, name: nextProfile.name || current.user.name } : current.user
          setState((s) => ({ ...s, user: nextUser, profile: nextProfile }))
          stateRef.current = { ...current, user: nextUser, profile: nextProfile }
          await syncProfile(nextProfile)
        },

        updateSettings(patch) {
          setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }))
        },

        addLogs(items, date = todayKey()) {
          const stamped = items.map((it) => ({ ...it, loggedAt: new Date().toISOString() }))
          updateDay(date, (day) => ({ ...day, logs: [...day.logs, ...stamped] }))
        },

        removeLog(logId, date = todayKey()) {
          updateDay(date, (day) => ({ ...day, logs: day.logs.filter((l) => l.id !== logId) }))
        },

        addWater(amount, date = todayKey()) {
          updateDay(date, (day) => ({ ...day, water: Math.max(0, Math.round((day.water + amount) * 10) / 10) }))
        },

        setNicotine(kind, n, date = todayKey()) {
          if (!['cigarettes', 'vapePuffs', 'snus'].includes(kind)) return
          updateDay(date, (day) => ({ ...day, [kind]: Math.max(0, Math.round(Number(n) || 0)) }))
        },

        seedDemo() {
          const demo = buildDemoState()
          setState({
            ...demo,
            settings: stateRef.current.settings,
            hydrated: true,
            mode: 'local-demo',
            pendingImport: false,
            cloudEnabled: isSupabaseConfigured,
          })
        },

        reset() {
          localStorage.removeItem(KEY)
          localStorage.removeItem(SETTINGS_KEY)
          localStorage.removeItem(IMPORT_KEY)
          setState((s) => ({
            user: s.mode === 'cloud' ? s.user : null,
            profile: s.mode === 'cloud' ? s.profile : null,
            days: s.mode === 'cloud' ? s.days : {},
            settings: defaultSettings(),
            hydrated: true,
            mode: s.mode === 'cloud' ? 'cloud' : 'local-anon',
            pendingImport: false,
            cloudEnabled: s.cloudEnabled,
          }))
        },

        async importLocalData() {
          if (!isSupabaseConfigured || stateRef.current.mode !== 'cloud' || !stateRef.current.user) return
          const legacy = loadState()
          const user = stateRef.current.user
          const supabase = requireSupabase()

          const profile = {
            ...(stateRef.current.profile || {}),
            ...(legacy.profile || {}),
            name: legacy.profile?.name || legacy.user?.name || stateRef.current.profile?.name || user.name,
          }

          await supabase.from('profiles').upsert(profilePayload(user, profile), { onConflict: 'id' })

          const entries = Object.entries(legacy.days || {})
          if (entries.length) {
            const rows = entries.map(([date, day]) => dayPayload(user.id, date, day))
            await supabase.from('daily_states').upsert(rows, { onConflict: 'user_id,day' })
          }

          saveImportDecision(user.id, 'imported')

          const [profileRes, daysRes] = await Promise.all([
            supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
            supabase.from('daily_states').select('*').eq('user_id', user.id).order('day', { ascending: true }),
          ])

          setState((s) => ({
            ...s,
            user: s.user ? { ...s.user, name: profileRes.data?.name || s.user.name } : s.user,
            profile: profileRes.data || s.profile,
            days: daysFromRows(daysRes.data || []),
            pendingImport: false,
          }))
        },

        skipLocalImport() {
          if (!stateRef.current.user) return
          saveImportDecision(stateRef.current.user.id, 'skipped')
          setState((s) => ({ ...s, pendingImport: false }))
        },
      }
    },
    [state, getDay],
  )

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>
}

// Hooks intentionally share this module with their provider to keep one context instance.
// oxlint-disable-next-line react/only-export-components
export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}

// Convenience: today's totals
// oxlint-disable-next-line react/only-export-components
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
    custom_diet: '',
    custom_allergies: '',
    custom_religion: '',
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
