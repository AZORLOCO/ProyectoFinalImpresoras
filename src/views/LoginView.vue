<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { isSupabaseConfigured } from '../lib/supabase'

const auth = useUserStore()
const router = useRouter()
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const mode = ref('login')
const message = ref('')

async function submit() {
  message.value = ''
  try {
    if (mode.value === 'login') await auth.signIn(email.value, password.value)
    else {
      if (password.value !== confirmPassword.value) {
        auth.error = 'Las contraseñas no coinciden.'
        return
      }
      const result = await auth.signUp(email.value, password.value)
      if (!result.session) { message.value = 'Cuenta creada. Revisa tu correo para confirmar el registro.'; return }
    }
    router.push('/dashboard')
  } catch {}
}
</script>

<template>
  <main class="auth-page">
    <section class="auth-card">
      <div class="brand-mark">A3D</div>
      <p class="eyebrow">AZORLOCO3D · GESTIÓN WEB</p>
      <h1>{{ mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta' }}</h1>
      <p class="muted">Accede a tu panel personal de impresoras.</p>
      <div v-if="!isSupabaseConfigured" class="notice">Falta configurar Supabase. Sigue los pasos del README y crea el archivo <code>.env</code>.</div>
      <form @submit.prevent="submit">
        <label>Correo electrónico<input v-model.trim="email" type="email" required autocomplete="email"></label>
        <label>Contraseña<input v-model="password" type="password" minlength="6" required :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"></label>
        <label v-if="mode === 'signup'">Confirmar contraseña<input v-model="confirmPassword" type="password" minlength="6" required autocomplete="new-password"></label>
        <p v-if="auth.error" class="error">{{ auth.error }}</p>
        <p v-if="message" class="success">{{ message }}</p>
        <button class="primary" :disabled="auth.loading || !isSupabaseConfigured">{{ auth.loading ? 'Procesando…' : (mode === 'login' ? 'Entrar' : 'Registrarme') }}</button>
      </form>
      <button class="link-button" @click="mode = mode === 'login' ? 'signup' : 'login'">
        {{ mode === 'login' ? '¿No tienes cuenta? Regístrate' : 'Ya tengo cuenta. Iniciar sesión' }}
      </button>
    </section>
  </main>
</template>