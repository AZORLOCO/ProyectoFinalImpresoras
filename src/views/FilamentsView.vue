<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { usePrinterStore } from '../stores/printer'
import { useFilamentStore } from '../stores/filament'
import { isSupabaseConfigured } from '../lib/supabase'

const user = useUserStore()
const printerStore = usePrinterStore()
const store = useFilamentStore()
const router = useRouter()
const showForm = ref(false)
const editingId = ref(null)
const saving = ref(false)
const formError = ref('')

const emptyForm = () => ({
  name: '', material: 'PLA', color: '', brand: '',
  initial_weight_g: 1000, remaining_weight_g: 1000, printer_id: '',
})
const form = reactive(emptyForm())
const totalRemaining = computed(() => store.filaments.reduce((sum, item) => sum + Number(item.remaining_weight_g || 0), 0))

function resetForm() {
  Object.assign(form, emptyForm())
  editingId.value = null
  showForm.value = false
  formError.value = ''
}
function editFilament(item) {
  Object.assign(form, {
    name: item.name, material: item.material, color: item.color, brand: item.brand,
    initial_weight_g: Number(item.initial_weight_g),
    remaining_weight_g: Number(item.remaining_weight_g),
    printer_id: item.printer_id || '',
  })
  editingId.value = item.id
  formError.value = ''
  showForm.value = true
}
async function saveFilament() {
  formError.value = ''
  if (Number(form.remaining_weight_g) > Number(form.initial_weight_g)) {
    formError.value = 'Los gramos restantes no pueden superar el peso inicial.'
    return
  }
  saving.value = true
  try {
    await store.saveFilament({ ...form, id: editingId.value })
    resetForm()
  } catch (error) {
    formError.value = error.message || 'No se pudo guardar la bobina.'
  } finally {
    saving.value = false
  }
}
async function removeFilament(item) {
  if (confirm(`¿Eliminar la bobina «${item.name}»?`)) {
    try { await store.deleteFilament(item.id) }
    catch (error) { formError.value = error.message || 'No se pudo eliminar.' }
  }
}
async function logout() {
  await user.signOut()
  router.push('/auth')
}
onMounted(async () => {
  if (isSupabaseConfigured) {
    try {
      await Promise.all([printerStore.fetchPrinters(), store.fetchFilaments()])
    } catch {}
  }
})
</script>

<template>
  <div class="app-shell filament-page">
    <header class="topbar">
      <a class="brand" href="/dashboard">
        <span class="brand-mark small">A3D</span>
        <span>AZORLOCO3D <small>IMPRESORAS</small></span>
      </a>
      <nav class="main-nav">
        <a href="/dashboard">Impresoras</a>
        <a class="active" href="/filaments">Filamentos</a>
      </nav>
      <div class="user-area">
        <span>{{ user.user?.email }}</span>
        <button class="outline small-btn" @click="logout">Cerrar sesión</button>
      </div>
    </header>

    <main class="content">
      <div class="page-heading">
        <div>
          <p class="eyebrow">MATERIAL DE IMPRESIÓN</p>
          <h1>Mis filamentos</h1>
          <p class="muted">Controla tus bobinas y cambia su asignación entre impresoras.</p>
        </div>
        <button class="primary" @click="showForm = true">＋ Añadir bobina</button>
      </div>

      <div class="summary">
        <div class="summary-card"><span>Bobinas registradas</span><strong>{{ store.filaments.length }}</strong></div>
        <div class="summary-card"><span>Peso restante total</span><strong>{{ (totalRemaining / 1000).toFixed(2) }} kg</strong></div>
      </div>

      <div v-if="!isSupabaseConfigured" class="notice">Configura las claves de Supabase en el archivo .env.</div>
      <p v-if="store.error" class="error">{{ store.error }}</p>
      <p v-if="formError" class="error">{{ formError }}</p>

      <section v-if="showForm" class="form-card">
        <div class="form-title">
          <h2>{{ editingId ? 'Editar bobina' : 'Nueva bobina' }}</h2>
          <button class="icon-button" @click="resetForm">✕</button>
        </div>
        <form class="filament-form" @submit.prevent="saveFilament">
          <label>Nombre identificativo *<input v-model.trim="form.name" required placeholder="PLA blanco 1"></label>
          <label>Material
            <select v-model="form.material">
              <option>PLA</option>
              <option>PETG</option>
              <option>ABS</option>
              <option>ASA</option>
              <option>TPU</option>
              <option>PA (Nylon)</option>
              <option>PC (Policarbonato)</option>
              <option>PVA</option>
              <option>HIPS</option>
              <option>Resina</option>
              <option>Otros</option>
            </select>
          </label>
          <label>Color *<input v-model.trim="form.color" required placeholder="Blanco"></label>
          <label>Marca<input v-model.trim="form.brand" placeholder="Fabricante"></label>
          <label>Peso inicial (g) *<input v-model.number="form.initial_weight_g" type="number" min="1" step="1" required></label>
          <label>Gramos restantes *<input v-model.number="form.remaining_weight_g" type="number" min="0" step="1" required></label>
          <label class="wide">Asignada a
            <select v-model="form.printer_id">
              <option value="">Sin asignar / Almacén</option>
              <option v-for="printer in printerStore.printers" :key="printer.id" :value="printer.id">{{ printer.name }}</option>
            </select>
          </label>
          <div class="form-actions wide">
            <button type="button" class="outline" @click="resetForm">Cancelar</button>
            <button class="primary" :disabled="saving">{{ saving ? 'Guardando…' : 'Guardar bobina' }}</button>
          </div>
        </form>
      </section>

      <section class="list-card">
        <div class="list-heading"><h2>Listado de bobinas</h2><span class="count">{{ store.filaments.length }}</span></div>
        <div v-if="store.loading" class="empty">Cargando…</div>
        <div v-else-if="!store.filaments.length" class="empty">
          <strong>No hay filamentos todavía</strong><p>Añade tu primera bobina para empezar.</p>
          <button class="primary" @click="showForm = true">Añadir bobina</button>
        </div>
        <div v-else class="table-wrap">
          <table>
            <thead><tr><th>Bobina</th><th>Material</th><th>Color</th><th>Marca</th><th>Restante</th><th>Impresora asignada</th><th>Acciones</th></tr></thead>
            <tbody>
              <tr v-for="item in store.filaments" :key="item.id">
                <td><strong>{{ item.name }}</strong></td><td>{{ item.material }}</td><td>{{ item.color }}</td>
                <td>{{ item.brand || '—' }}</td><td>{{ Number(item.remaining_weight_g) }} g</td>
                <td>{{ item.printers?.name || 'Almacén / Sin asignar' }}</td>
                <td><div class="actions">
                  <button class="outline small-btn" @click="editFilament(item)">Editar / Mover</button>
                  <button class="danger-btn small-btn" @click="removeFilament(item)">Eliminar</button>
                </div></td>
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
.summary{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:20px 0}
.summary-card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:18px;display:flex;flex-direction:column;gap:8px}
.summary-card span{color:#667085;font-size:13px}.summary-card strong{font-size:25px}
.filament-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.filament-form label{display:flex;flex-direction:column;gap:7px;font-weight:600;font-size:14px}
.filament-form input,.filament-form select{
  width:100%;
  box-sizing:border-box;
  padding:11px 12px;
  border:1px solid #d0d5dd;
  border-radius:8px;
  font:inherit;
  background:#fff;
  color:#182230;
}
.filament-form input::placeholder{color:#667085;opacity:1}
.filament-form select option{color:#182230;background:#fff}
.filament-form input:focus,.filament-form select:focus{
  outline:2px solid #a3e635;
  outline-offset:1px;
  border-color:#84cc16;
}
.filament-form .wide{grid-column:1/-1}
.filament-form .form-actions{display:flex;justify-content:flex-end;gap:10px}
@media(max-width:760px){.main-nav{margin:8px 0;order:3;width:100%}.summary{grid-template-columns:1fr}.filament-form{grid-template-columns:1fr}.filament-form .wide{grid-column:auto}.topbar{flex-wrap:wrap}}
</style>
