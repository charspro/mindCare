-- COPIA Y PEGA ESTE SCRIPT EN EL "SQL EDITOR" DE TU DASHBOARD DE SUPABASE
-- Esto corregirá TODOS los errores de columnas faltantes.

-- 1. Asegurar TODAS las columnas en actividades_asignadas
ALTER TABLE actividades_asignadas 
ADD COLUMN IF NOT EXISTS requiere_archivo BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS tipos_archivo TEXT,
ADD COLUMN IF NOT EXISTS permitir_multiples_archivos BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS archivos_subidos TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS permitir_retrasada BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS hora_inicio TIME,
ADD COLUMN IF NOT EXISTS hora_entrega TIME DEFAULT '23:59:00',
ADD COLUMN IF NOT EXISTS descripcion_personalizada TEXT,
ADD COLUMN IF NOT EXISTS nota DECIMAL,
ADD COLUMN IF NOT EXISTS nota_incumplimiento TEXT,
ADD COLUMN IF NOT EXISTS observacion_clinica TEXT,
ADD COLUMN IF NOT EXISTS fecha_completada TIMESTAMP WITH TIME ZONE;

-- 2. Asegurar columnas en la tabla actividades
ALTER TABLE actividades 
ADD COLUMN IF NOT EXISTS url_recurso TEXT,
ADD COLUMN IF NOT EXISTS instrucciones TEXT,
ADD COLUMN IF NOT EXISTS tipo_recurso TEXT;

-- 3. Forzar actualización del cache del esquema (IMPORTANTE)
NOTIFY pgrst, 'reload schema';
