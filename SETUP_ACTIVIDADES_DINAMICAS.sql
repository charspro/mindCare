-- ============================================================
-- SETUP: ACTIVIDADES DINÁMICAS + NORMALES
-- MINDCARE - Sistema de Gestión Psicológica
-- ============================================================
-- INSTRUCCIONES:
-- 1. Copia TODO este contenido
-- 2. Ve a Supabase Dashboard → SQL Editor
-- 3. Pega y ejecuta
-- 4. ¡Listo! Las actividades aparecerán en admin
-- ============================================================

-- PASO 1: Limpiar actividades antiguas (si existen)
DELETE FROM public.actividades 
WHERE tipo IN ('juego_respiracion', 'juego_clasificacion');

-- PASO 2: INSERTAR ACTIVIDADES DINÁMICAS (Juegos Terapéuticos)
INSERT INTO public.actividades (titulo, descripcion, tipo, instrucciones, tipo_recurso, url_recurso, duracion_minutos)
VALUES
  (
    'Actividad Dinámica: Técnica 4-7-8 de Respiración',
    'Ejercicio terapéutico de respiración consciente diseñado para reducir ansiedad. Técnica 4-7-8: Inhala en 4 segundos, retén en 7, exhala en 8. Completa 5 ciclos.',
    'juego_respiracion',
    '{}',
    'juego',
    NULL,
    15
  ),
  (
    'Actividad Dinámica: Organizador de Pensamientos',
    'Ejercicio cognitivo para clasificar pensamientos según tu nivel de control. Aprende a diferenciar lo que puedes controlar de lo que no, mejorando tu manejo del estrés.',
    'juego_clasificacion',
    '[
      {"texto":"El clima está nublado hoy","categoria":"nocontrol"},
      {"texto":"Mi reacción ante el clima","categoria":"control"},
      {"texto":"El precio del combustible sube","categoria":"nocontrol"},
      {"texto":"Mi horario de trabajo","categoria":"control"},
      {"texto":"La opinión de otros sobre mí","categoria":"nocontrol"},
      {"texto":"Mi actitud hacia los desafíos","categoria":"control"},
      {"texto":"Un evento que pasó y no puedo cambiar","categoria":"nocontrol"},
      {"texto":"Cómo aprendo de mis errores","categoria":"control"}
    ]',
    'juego',
    NULL,
    10
  );

-- PASO 3: INSERTAR ACTIVIDADES NORMALES DE EJEMPLO
INSERT INTO public.actividades (titulo, descripcion, tipo, instrucciones, tipo_recurso, url_recurso, duracion_minutos)
VALUES
  (
    'Actividad Normal: Guía de Manejo del Estrés',
    'Lectura educativa sobre técnicas prácticas y evidenciadas científicamente para reducir estrés en la vida cotidiana.',
    'lectura',
    'Lee la guía completa. Toma notas de las técnicas que más te resuenen.',
    'texto',
    'https://ejemplo.com/guia-estres.pdf',
    20
  ),
  (
    'Actividad Normal: Meditación Guiada (10 min)',
    'Sesión de meditación conducida para calmar la mente y relajar el cuerpo. Ideal para practicar antes de dormir.',
    'meditacion',
    'Busca un lugar tranquilo. Sigue las instrucciones del video.',
    'video',
    'https://www.youtube.com/watch?v=example',
    10
  ),
  (
    'Actividad Normal: Diario de Emociones',
    'Ejercicio de auto-reflexión: Registra tus emociones durante 7 días. Luego envía un documento con tu análisis de patrones.',
    'escritura',
    'Completa el diario diariamente. Sube un PDF o documento con tu reflexión personal.',
    'texto',
    NULL,
    15
  );

-- PASO 4: VERIFICACIÓN - Ver todas las actividades creadas
SELECT 
  id,
  titulo,
  tipo,
  duracion_minutos,
  created_at
FROM public.actividades
ORDER BY tipo DESC, created_at DESC;

-- ============================================================
-- RESULTADO ESPERADO:
-- Deberías ver 5 actividades:
-- - 2 Actividades Dinámicas (juego_*)
-- - 3 Actividades Normales (lectura, meditacion, escritura)
-- ============================================================
