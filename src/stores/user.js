import { defineStore } from 'pinia'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

export const useUserStore = defineStore('user', {
  state: () => ({ user: null, initialized: false, loading: false, error: '' }),
  actions: {
    async initialize() {
      if (this.initialized) return
      if (!isSupabaseConfigured) { this.initialized = true; return }
      const { data } = await supabase.auth.getSession()
      this.user = data.session?.user ?? null
      supabase.auth.onAuthStateChange((_event, session) => { this.user = session?.user ?? null })
      this.initialized = true
    },
    async signIn(email, password) {
      this.loading = true; this.error = ''
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        this.user = data.user
      } catch (e) { this.error = e.message; throw e }
      finally { this.loading = false }
    },
    async signUp(email, password) {
      this.loading = true; this.error = ''
      try {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        this.user = data.session?.user ?? null
        return data
      } catch (e) { this.error = e.message; throw e }
      finally { this.loading = false }
    },
    async signOut() {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      this.user = null
    },
  },
  persist: {
    enabled: true,
    strategies: [
      {
        key: 'user',
        storage: localStorage,
        paths: ['user'],
      },
    ],
  },
})