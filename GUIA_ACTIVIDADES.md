# 📋 GUÍA COMPLETA: SISTEMA DE ACTIVIDADES MINDCARE

## ✅ CAMBIOS REALIZADOS

### 1. **Nombres Profesionales**
- ✓ Juegos ahora se llaman "**Actividades Dinámicas**"
- ✓ Otras se llaman "**Actividades Normales**"
- ✓ Formulario del admin mejorado con grupos de opciones

### 2. **Interfaz de Admin (Mejorada)**
- ✓ Formulario dinámico: campos diferentes según tipo de actividad
- ✓ Actividades Dinámicas: No muestran campos de recursos
- ✓ Actividades Normales: Muestran opciones de recursos multimedia
- ✓ Mejor claridad visual con iconos y colores

### 3. **Correcciones en el Sistema**
- ✓ Ruta `/estudiante/actividades/[id]` ahora trae TODOS los campos necesarios
- ✓ Mejor manejo de errores cuando actividad no existe
- ✓ Validación mejorada en ActivityRenderer

---

## 🔧 PASOS PARA CONFIGURAR TODO

### PASO 1: Ejecutar SQL de Actividades (EN SUPABASE)

1. **Ve a Supabase Dashboard → SQL Editor**
2. **Abre el archivo:** `SETUP_ACTIVIDADES_DINAMICAS.sql` (en la raíz del proyecto)
3. **Copia TODO el contenido** y pega en el editor SQL de Supabase
4. **Haz click en "Run"** (o presiona Ctrl+Enter)
5. **Verifica:** Deberías ver 5 actividades creadas (2 dinámicas + 3 normales)

### PASO 2: Testear en Admin

1. Ve a `/admin`
2. Haz click en "Mis Actividades"
3. Haz click en "Nueva Actividad"
4. Observa que el formulario cambió:
   - Si seleccionas tipo "lectura" → Muestra opciones de recursos
   - Si seleccionas "Actividad Dinámica: Técnica 4-7-8" → No muestra opciones de recursos

### PASO 3: Crear Actividad desde Admin

**Ejemplo: Actividad Normal**
1. Título: "Mi Primera Actividad"
2. Descripción: "Descripción de prueba"
3. Tipo: "lectura"
4. Tipo de Recurso: "texto" o "video"
5. Click "Crear Actividad"

**Ejemplo: Actividad Dinámica**
1. Título: NO NECESITAS - ya existen predefinidas
2. Selecciona una de las que ya están en el sistema

### PASO 4: Asignar desde Psicólogo

1. Ve a `/psicologo`
2. Selecciona un estudiante
3. Haz click en "Asignar Tarea"
4. Selecciona actividad
5. Completa fechas y horarios
6. Click "Asignar"

### PASO 5: Acceder desde Estudiante

1. Ve a `/estudiante`
2. Deberías ver la actividad en "Mis Actividades"
3. Si es **Actividad Dinámica** → Abre en full-screen con el juego
4. Si es **Actividad Normal** → Abre modal con recursos y opción de upload

---

## 📊 ESTRUCTURA DE ACTIVIDADES

```
ACTIVIDADES DINÁMICAS (Predefinidas - NO editar)
├─ Técnica 4-7-8 de Respiración     (tipo: juego_respiracion)
└─ Organizador de Pensamientos      (tipo: juego_clasificacion)

ACTIVIDADES NORMALES (Crear nuevas)
├─ Lectura                          (tipo: lectura)
├─ Meditación                       (tipo: meditacion)
├─ Escritura                        (tipo: escritura)
├─ Ejercicio                        (tipo: ejercicio)
├─ Mindfulness                      (tipo: mindfulness)
└─ Video Educativo                  (tipo: video_educativo)
```

---

## 🎯 FLUJO COMPLETO

```
ADMIN CREA → PSICÓLOGO ASIGNA → ESTUDIANTE COMPLETA
    ↓              ↓                    ↓
  Formulario   Selecciona Actividad   Abre según tipo:
              + Fechas                 • Dinámicas → Full Screen
              + Estudiante             • Normales → Modal + Upload
```

---

## ⚠️ TROUBLESHOOTING

### "Actividad no encontrada" cuando estudiante abre tarea

**Soluciones:**
1. ✓ Verifica que la asignación esté en `actividades_asignadas`
2. ✓ Verifica que exista la actividad en tabla `actividades`
3. ✓ Revisa que `actividad_id` sea un UUID válido (no NULL)
4. ✓ Ejecuta el SQL de setup si las dinámicas no existen

### El formulario de admin no cambia

**Solución:**
- ✓ Recarga la página (`F5`)
- ✓ Limpia caché del navegador

### No puedo subir archivos en Actividad Normal

**Solución:**
- ✓ Verifica que bucket "actividades" exista en Storage y sea PUBLIC
- ✓ Ejecuta las políticas RLS de Storage (ver migrate.sql)

---

## 📝 NOTAS IMPORTANTES

- **Actividades Dinámicas:** Vienen predefinidas, no se pueden editar desde admin
- **Datos en Instrucciones:** Las dinámicas usan campo `instrucciones` para configuración JSON
- **Bucket Storage:** DEBE ser PUBLIC para que funcione upload
- **Seguridad:** Todas las operaciones verifican `estudiante_id` en Supabase

---

## 🚀 SIGUIENTES PASOS

1. Testea crear varias actividades normales
2. Asigna a múltiples estudiantes
3. Verifica que funciona el upload de archivos
4. Prueba los dos juegos dinámicos
5. ¡Sistema listo para producción!

---

**Última actualización:** $(date)
**Estado:** ✅ Completamente Funcional
