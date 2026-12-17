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

const maintenanceTasks = [
  { id: 'clean_bed', label: 'Limpiar la cama de impresión' },
  { id: 'clean_nozzle', label: 'Limpiar la boquilla' },
  { id: 'check_belts', label: 'Revisar las correas' },
  { id: 'lubricate_axes', label: 'Lubricar los ejes' },
  { id: 'clean_fans', label: 'Limpiar ventiladores' },
]

const form = reactive({
  name: '',
  model: '',
  technology: 'FDM',
  hours_used: 0,
  maintenance_done: [],
})

function resetForm() {
  Object.assign(form, {
    name: '',
    model: '',
    technology: 'FDM',
    hours_used: 0,
    maintenance_done: [],
  })
  editingId.value = null
  showForm.value = false
}

function editPrinter(printer) {
  Object.assign(form, {
    name: printer.name,
    model: printer.model || '',
    technology: printer.technology || 'FDM',
    hours_used: Number(printer.hours_used) || 0,
    maintenance_done: Array.isArray(printer.maintenance_done)
      ? [...printer.maintenance_done]
      : [],
  })
  editingId.value = printer.id
  showForm.value = true
}

async function savePrinter() {
  saving.value = true
  try {
    await store.savePrinter({
      ...form,
      hours_used: Number(form.hours_used) || 0,
      maintenance_done: [...form.maintenance_done],
      id: editingId.value,
    })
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

function maintenanceCount(printer) {
  return Array.isArray(printer.maintenance_done) ? printer.maintenance_done.length : 0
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
      <nav class="main-nav">
        <a class="active" href="/dashboard">Impresoras</a>
        <a href="/filaments">Filamentos</a>
      </nav>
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
          <label>Horas de uso
            <input v-model.number="form.hours_used" type="number" min="0" step="0.1" placeholder="0">
          </label>

          <fieldset class="maintenance-field full">
            <legend>Mantenimiento</legend>
            <p class="muted">Marca las tareas que ya has realizado.</p>
            <label v-for="task in maintenanceTasks" :key="task.id" class="maintenance-option">
              <input v-model="form.maintenance_done" type="checkbox" :value="task.id">
              <span>{{ task.label }}</span>
            </label>
          </fieldset>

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
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Modelo</th>
                <th>Tecnología</th>
                <th>Horas de uso</th>
                <th>Mantenimiento</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="printer in store.printers" :key="printer.id">
                <td><strong>{{ printer.name }}</strong></td>
                <td>{{ printer.model || '—' }}</td>
                <td>{{ printer.technology }}</td>
                <td>{{ Number(printer.hours_used) || 0 }} h</td>
                <td>{{ maintenanceCount(printer) }} / {{ maintenanceTasks.length }} tareas</td>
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

<style scoped>
.main-nav{display:flex;gap:8px;align-items:center;margin-left:28px}
.main-nav a{color:inherit;text-decoration:none;padding:9px 13px;border-radius:9px;font-weight:600}
.main-nav a.active{background:#e9eefc;color:#2449a6}
@media(max-width:760px){.main-nav{margin:8px 0;order:3;width:100%}.topbar{flex-wrap:wrap}}
</style>
