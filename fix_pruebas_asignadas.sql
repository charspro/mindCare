-- COPIA Y PEGA ESTE SCRIPT EN EL "SQL EDITOR" DE TU DASHBOARD DE SUPABASE
-- Esto corregirá el error al asignar pruebas evaluativas.

-- 1. Agregar columnas faltantes a la tabla pruebas_asignadas
ALTER TABLE pruebas_asignadas 
ADD COLUMN IF NOT EXISTS tipo_prueba TEXT DEFAULT 'Ansiedad',
ADD COLUMN IF NOT EXISTS permitir_retrasada BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS nota DECIMAL;

-- 2. Asegurar que las columnas existentes tengan tipos correctos (opcional)
-- ALTER TABLE pruebas_asignadas ALTER COLUMN preguntas TYPE JSONB USING preguntas::JSONB;

-- 3. Forzar actualización del cache del esquema
NOTIFY pgrst, 'reload schema';
