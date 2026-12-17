<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { usePrinterStore } from '../stores/printer'
import { isSupabaseConfigured } from '../lib/supabase'

const user = useUserStore()
const store = usePrinterStore()
const router = useRouter()
const showForm = ref(false)
const editingId = ref(null)
const saving = ref(false)
const form = reactive({ name: '', model: '', technology: 'FDM' })

function resetForm() {
  Object.assign(form, { name: '', model: '', technology: 'FDM' })
  editingId.value = null
  showForm.value = false
}

function editPrinter(printer) {
  Object.assign(form, {
    name: printer.name,
    model: printer.model || '',
    technology: printer.technology || 'FDM',
  })
  editingId.value = printer.id
  showForm.value = true
}

async function savePrinter() {
  saving.value = true
  try {
    await store.savePrinter({ ...form, id: editingId.value })
    resetForm()
  } catch {}
  finally {
    saving.value = false
  }
}

async function removePrinter(printer) {
  if (confirm(`¿Eliminar «${printer.name}»?`)) {
    try { await store.deletePrinter(printer.id) } catch {}
  }
}

async function logout() {
  await user.signOut()
  router.push('/auth')
}

onMounted(async () => {
  if (isSupabaseConfigured) {
    try { await store.fetchPrinters() } catch {}
  }
})
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <a class="brand" href="/dashboard">
        <span class="brand-mark small">A3D</span>
        <span>AZORLOCO3D <small>IMPRESORAS</small></span>
      </a>
      <div class="user-area">
        <span>{{ user.user?.email }}</span>
        <button class="outline small-btn" @click="logout">Cerrar sesión</button>
      </div>
    </header>

    <main class="content">
      <div class="page-heading">
        <div>
          <p class="eyebrow">PANEL DE CONTROL</p>
          <h1>Mis impresoras</h1>
          <p class="muted">Gestiona tus impresoras.</p>
        </div>
        <button class="primary" @click="showForm = true">＋ Añadir impresora</button>
      </div>

      <div v-if="!isSupabaseConfigured" class="notice">
        Configura las claves de Supabase en el archivo .env.
      </div>
      <p v-if="store.error" class="error">{{ store.error }}</p>

      <section v-if="showForm" class="form-card">
        <div class="form-title">
          <h2>{{ editingId ? 'Editar impresora' : 'Nueva impresora' }}</h2>
          <button class="icon-button" @click="resetForm">✕</button>
        </div>
        <form class="printer-form" @submit.prevent="savePrinter">
          <label>Nombre *<input v-model.trim="form.name" required placeholder="Mi impresora"></label>
          <label>Modelo<input v-model.trim="form.model" placeholder="Modelo"></label>
          <label>Tecnología
            <select v-model="form.technology">
              <option>FDM</option>
              <option>Resina</option>
              <option>Otra</option>
            </select>
          </label>
          <div class="form-actions full">
            <button type="button" class="outline" @click="resetForm">Cancelar</button>
            <button class="primary" :disabled="saving">{{ saving ? 'Guardando…' : 'Guardar' }}</button>
          </div>
        </form>
      </section>

      <section class="list-card">
        <div class="list-heading">
          <h2>Listado de impresoras</h2>
          <span class="count">{{ store.printers.length }}</span>
        </div>
        <div v-if="store.loading" class="empty">Cargando…</div>
        <div v-else-if="!store.printers.length" class="empty">
          <strong>No hay impresoras todavía</strong>
          <p>Añade tu primera impresora.</p>
          <button class="primary" @click="showForm = true">Añadir impresora</button>
        </div>
        <div v-else class="table-wrap">
          <table>
            <thead><tr><th>Nombre</th><th>Modelo</th><th>Tecnología</th><th>Acciones</th></tr></thead>
            <tbody>
              <tr v-for="printer in store.printers" :key="printer.id">
                <td><strong>{{ printer.name }}</strong></td>
                <td>{{ printer.model || '—' }}</td>
                <td>{{ printer.technology }}</td>
                <td>
                  <div class="actions">
                    <button class="outline small-btn" @click="editPrinter(printer)">Editar</button>
                    <button class="danger-btn small-btn" @click="removePrinter(printer)">Eliminar</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      <footer class="footer">Proyecto educativo · Vue + Pinia + Supabase</footer>
    </main>
  </div>
</template>
