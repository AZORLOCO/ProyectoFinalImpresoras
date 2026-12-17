import { defineStore } from 'pinia'
import { supabase } from '../lib/supabase'

export const usePrinterStore = defineStore('printer', {
  state: () => ({ printers: [], loading: false, error: '' }),
  actions: {
    async fetchPrinters() {
      this.loading = true
      this.error = ''
      try {
        const { data, error } = await supabase
          .from('printers')
          .select('*')
          .order('created_at', { ascending: false })
        if (error) throw error
        this.printers = data ?? []
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },
    async savePrinter(printer) {
      this.error = ''
      const values = {
        name: printer.name,
        model: printer.model || '',
        technology: printer.technology,
        hours_used: Number(printer.hours_used) || 0,
        maintenance_done: Array.isArray(printer.maintenance_done)
          ? [...printer.maintenance_done]
          : [],
      }
      const request = printer.id
        ? supabase.from('printers').update(values).eq('id', printer.id).select().single()
        : supabase.from('printers').insert(values).select().single()

      const { data, error } = await request
      if (error) {
        this.error = error.message
        throw error
      }

      if (printer.id) {
        this.printers = this.printers.map(item => item.id === data.id ? data : item)
      } else {
        this.printers.unshift(data)
      }
      return data
    },
    async deletePrinter(id) {
      const { error } = await supabase.from('printers').delete().eq('id', id)
      if (error) {
        this.error = error.message
        throw error
      }
      this.printers = this.printers.filter(item => item.id !== id)
    },
  },
})
