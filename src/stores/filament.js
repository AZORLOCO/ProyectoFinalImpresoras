import { defineStore } from 'pinia'
import { supabase } from '../lib/supabase'

export const useFilamentStore = defineStore('filament', {
  state: () => ({ filaments: [], loading: false, error: '' }),
  actions: {
    async fetchFilaments() {
      this.loading = true
      this.error = ''
      try {
        const { data, error } = await supabase
          .from('filaments')
          .select('*, printers(name)')
          .order('created_at', { ascending: false })
        if (error) throw error
        this.filaments = data ?? []
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },
    async saveFilament(filament) {
      this.error = ''
      const { data: authData, error: authError } = await supabase.auth.getUser()
      if (authError) throw authError
      if (!authData.user) throw new Error('Tu sesión ha caducado. Vuelve a iniciar sesión.')

      const values = {
        user_id: authData.user.id,
        name: filament.name.trim(),
        material: filament.material,
        color: filament.color.trim(),
        brand: filament.brand.trim(),
        initial_weight_g: Number(filament.initial_weight_g),
        remaining_weight_g: Number(filament.remaining_weight_g),
        printer_id: filament.printer_id || null,
      }

      const request = filament.id
        ? supabase.from('filaments').update(values).eq('id', filament.id).select('*, printers(name)').single()
        : supabase.from('filaments').insert(values).select('*, printers(name)').single()

      const { data, error } = await request
      if (error) {
        this.error = error.message
        throw error
      }

      const index = this.filaments.findIndex(item => item.id === data.id)
      if (index >= 0) this.filaments.splice(index, 1, data)
      else this.filaments.unshift(data)
      return data
    },
    async deleteFilament(id) {
      const { error } = await supabase.from('filaments').delete().eq('id', id)
      if (error) {
        this.error = error.message
        throw error
      }
      this.filaments = this.filaments.filter(item => item.id !== id)
    },
  },
})
