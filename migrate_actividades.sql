-- Script de migración adicional para la tabla actividades
-- Ejecuta esto en el Editor SQL de tu Dashboard de Supabase

-- 1. Agregar columnas necesarias a la tabla actividades si no existen
ALTER TABLE actividades 
ADD COLUMN IF NOT EXISTS url_recurso TEXT,
ADD COLUMN IF NOT EXISTS instrucciones TEXT;

-- 2. Migrar datos de recursos_url a url_recurso si es necesario
UPDATE actividades 
SET url_recurso = recursos_url 
WHERE url_recurso IS NULL AND recursos_url IS NOT EXISTS (SELECT 1); -- Intento de migración segura

-- Nota: Si la columna recursos_url ya existía, este comando copiará los datos.
-- Si prefieres empezar de cero con los nuevos datos, el script fix_actividades.js se encargará.
