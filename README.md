# AZORLOCO3D – Mis impresoras

## Funciones
- Registro con correo, contraseña y confirmación de contraseña.
- Inicio y cierre de sesión.
- Ver las impresoras del usuario conectado.
- Añadir, editar y eliminar impresoras (CRUD).
- Cada usuario solo puede acceder a sus propios registros.

## Instalación
1. Instalar Node.js.
2. En esta carpeta ejecutar `npm install`.
3. Copiar `.env.example` a `.env`.
4. Rellenar `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` con los datos del proyecto Supabase.
5. Ejecutar el SQL de `supabase/schema.sql` en Supabase SQL Editor.
6. Ejecutar `npm run dev` y abrir la dirección local indicada por Vite.


