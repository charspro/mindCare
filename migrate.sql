-- Script de migración para MindCare
-- Ejecuta esto en el Editor SQL de tu Dashboard de Supabase

-- 1. Agregar columnas faltantes a la tabla actividades_asignadas
ALTER TABLE actividades_asignadas 
ADD COLUMN IF NOT EXISTS requiere_archivo BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS tipos_archivo TEXT,
ADD COLUMN IF NOT EXISTS permitir_multiples_archivos BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS archivos_subidos TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS permitir_retrasada BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS hora_inicio TIME,
ADD COLUMN IF NOT EXISTS puntaje DECIMAL,
ADD COLUMN IF NOT EXISTS fecha_completada TIMESTAMP WITH TIME ZONE;

-- 2. Asegurar que el bucket de storage exista (ejecutar esto si no lo has hecho)
-- Nota: El bucket se puede crear desde la interfaz de Storage en Supabase con el nombre "actividades" y acceso público.

-- 3. Habilitar tiempo real para la tabla (opcional)
ALTER PUBLICATION supabase_realtime ADD TABLE actividades_asignadas;
