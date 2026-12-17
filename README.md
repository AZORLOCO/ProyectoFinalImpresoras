# AZORLOCO3D – Mis impresoras

Aplicación web sencilla para gestionar impresoras personales. Proyecto educativo realizado con Vue 3, Vite, Vue Router, Pinia y Supabase.

## Funciones
- Registro con correo, contraseña y confirmación de contraseña.
- Inicio y cierre de sesión.
- Ver las impresoras del usuario conectado.
- Añadir, editar y eliminar impresoras (CRUD).
- Cada usuario solo puede acceder a sus propios registros.

## Tecnologías
Vue 3, Vite, Vue Router, Pinia, pinia-plugin-persist, Supabase Auth, Supabase PostgreSQL y CSS.

## Instalación
1. Instalar Node.js.
2. En esta carpeta ejecutar `npm install`.
3. Copiar `.env.example` a `.env`.
4. Rellenar `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` con los datos del proyecto Supabase.
5. Ejecutar el SQL de `supabase/schema.sql` en Supabase SQL Editor.
6. Ejecutar `npm run dev` y abrir la dirección local indicada por Vite.

## Compilar
`npm run build`

## Publicar en Netlify
Conectar el repositorio GitHub en Netlify. Build command: `npm run build`. Publish directory: `dist`. Añadir las dos variables de entorno de Supabase. El archivo `public/_redirects` permite que Vue Router funcione al recargar las rutas.

## Estructura
- `src/stores/user.js`: registro, login, logout y usuario.
- `src/stores/printer.js`: operaciones CRUD.
- `src/views/LoginView.vue`: pantalla Auth.
- `src/views/PrintersView.vue`: Dashboard.
- `supabase/schema.sql`: tabla y políticas de seguridad.

## Persistencia
Pinia utiliza `pinia-plugin-persist` para persistir el estado básico del usuario. Supabase Auth conserva y valida la sesión.

## Seguridad
La tabla tiene Row Level Security (RLS). Las políticas limitan lectura, inserción, modificación y eliminación al usuario propietario. Nunca colocar la clave `service_role` en el frontend.

## GitHub
Durante el desarrollo, realizar al menos un commit al día:
`git add .` → `git commit -m "Descripción del cambio"` → `git push`.

## Alcance
El proyecto solo gestiona impresoras. No modifica el programa original AZORLOCO3D ni incluye módulos fiscales, ventas o inventario.
