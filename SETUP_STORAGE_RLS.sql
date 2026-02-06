-- ============================================================
-- CONFIGURACIÓN AVANZADA: Storage RLS Policies
-- MINDCARE - Seguridad de Uploads
-- ============================================================
-- EJECUTAR SOLO SI TUVISTE PROBLEMAS CON UPLOADS
-- ============================================================

-- PASO 1: Ver buckets existentes
SELECT * FROM storage.buckets;

-- PASO 2: Si NO existe bucket "actividades", crear manualmente:
-- (NOTA: Los buckets NO se pueden crear con SQL - hazlo en UI)
-- 1. Ve a Supabase → Storage
-- 2. Click "New bucket"
-- 3. Nombre: actividades
-- 4. Marca "Public"
-- 5. Click Create

-- PASO 3: Configurar Políticas RLS para bucket "actividades"

-- Eliminar políticas antiguas si existen
DROP POLICY IF EXISTS "Permitir subida autenticada" ON storage.objects;
DROP POLICY IF EXISTS "Permitir lectura pública" ON storage.objects;
DROP POLICY IF EXISTS "Permitir eliminar propios" ON storage.objects;

-- Crear nuevas políticas

-- POLÍTICA 1: Permitir que usuarios autenticados suban archivos
CREATE POLICY "Permitir subida de archivos a usuarios autenticados"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'actividades');

-- POLÍTICA 2: Permitir lectura pública (SIN autenticación)
CREATE POLICY "Permitir lectura pública de archivos"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'actividades');

-- POLÍTICA 3: Permitir que usuarios autenticados actualicen archivos
CREATE POLICY "Permitir actualizar archivos"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'actividades')
WITH CHECK (bucket_id = 'actividades');

-- POLÍTICA 4: Permitir que usuarios autenticados eliminen archivos
CREATE POLICY "Permitir eliminar archivos"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'actividades');

-- PASO 4: Recargar schema para aplicar cambios
NOTIFY pgrst, 'reload schema';

-- VERIFICACIÓN: Intentar listar archivos (debe mostrar archivos públicos)
SELECT 
  name,
  bucket_id,
  owner,
  created_at
FROM storage.objects
WHERE bucket_id = 'actividades'
ORDER BY created_at DESC
LIMIT 10;
