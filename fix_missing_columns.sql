-- COPIA Y PEGA ESTE SCRIPT EN EL "SQL EDITOR" DE TU DASHBOARD DE SUPABASE
-- Esto corregirá el error de "column not found" agregando las columnas faltantes.

-- 1. Asegurar columnas en actividades_asignadas
ALTER TABLE actividades_asignadas 
ADD COLUMN IF NOT EXISTS requiere_archivo BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS tipos_archivo TEXT,
ADD COLUMN IF NOT EXISTS permitir_multiples_archivos BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS archivos_subidos TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS permitir_retrasada BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS hora_inicio TIME,
ADD COLUMN IF NOT EXISTS puntaje DECIMAL,
ADD COLUMN IF NOT EXISTS fecha_completada TIMESTAMP WITH TIME ZONE;

-- 2. Asegurar columnas en actividades (por si acaso)
ALTER TABLE actividades 
ADD COLUMN IF NOT EXISTS url_recurso TEXT,
ADD COLUMN IF NOT EXISTS instrucciones TEXT,
ADD COLUMN IF NOT EXISTS tipo_recurso TEXT;

-- 3. Forzar actualización del cache del esquema
NOTIFY pgrst, 'reload';
