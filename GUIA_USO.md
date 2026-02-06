# 👨‍💼 GUÍA DE USO: MÓDULO DE EVALUACIÓN Y FILTROS

## 🎓 PARA PSICÓLOGOS - Evaluar Tareas

### Paso a Paso:

1. **Accede a tu Dashboard**
   - Login con credenciales de psicólogo
   - Navega a "Tareas Asignadas"

2. **Localiza la Tarea a Evaluar**
   - Busca la tarea completada que deseas calificar
   - Estado debe estar en "completada" o pendiente de evaluar

3. **Abre el Modal de Evaluación**
   - Click en el botón azul "Evaluar"
   - Se abrirá un modal con toda la información

4. **Revisa la Información Disponible**
   
   **Sección: Información General**
   - Nombre de la actividad
   - Estudiante (nombre y código)
   - Tipo de actividad
   - Estado
   
   **Sección: Información de Completación** (si está completada)
   - Fecha y hora de inicio
   - Fecha y hora de completación
   - ⏱️ Tiempo total dedicado (en minutos y horas:minutos)
   
   **Sección: Archivos Subidos** (si existen)
   - Lista de archivos con:
     - Nombre del archivo
     - Tamaño en KB
     - Fecha de carga
     - Botón "Ver" para descargar

5. **Califica la Actividad**
   - Mueve el slider para seleccionar nota (0-20)
   - Escribe feedback clínico
   - Click en "Guardar Evaluación"

### 💡 Consejos:
- Usa el tiempo dedicado para contexto (¿fue muy rápido? ¿muy lento?)
- Los archivos son clickeables directamente desde el modal
- El feedback se guarda en la BD para historial del estudiante

---

## 👥 PARA ESTUDIANTES - Mis Actividades con Filtros

### Paso a Paso:

1. **Accede a tu Dashboard**
   - Login con credenciales de estudiante
   - Busca la sección "Mis Actividades"

2. **Usa los Filtros Disponibles**
   
   **Botón "Todas"** (Azul)
   - Muestra TODAS las actividades asignadas
   - Útil para ver el panorama completo
   
   **Botón "Pendientes"** (Amarillo)
   - Muestra SOLO actividades por hacer
   - Incluye actividades atrasadas
   - Perfecto para enfocarse en lo urgente
   
   **Botón "Realizadas"** (Verde)
   - Muestra SOLO actividades completadas
   - Útil para ver tu progreso

3. **Selecciona una Actividad**
   - Click en la actividad para abrirla
   - Podrás realizar o ver detalles

### 🎯 Casos de Uso:

**Caso 1: Tengo muchas tareas, ¿qué hago primero?**
- Click en "Pendientes"
- Verás claramente qué te falta hacer
- Prioriza por fecha de entrega

**Caso 2: Quiero ver mi progreso**
- Click en "Realizadas"
- Verás todas las que ya completaste
- Celebra tu progreso 🎉

**Caso 3: No recuerdo si hice una actividad específica**
- Click en "Todas"
- Busca por nombre en la lista
- Verás su estado (pendiente/completada)

### 💡 Consejos:
- Los botones de filtro mantienen tu selección
- Los mensajes dicen si no hay actividades en ese filtro
- Puedes cambiar de filtro sin perder tu posición
- Las actividades atrasadas se marcan en rojo

---

## 🔍 DETALLES VISUALES

### Modal del Psicólogo
```
┌─────────────────────────────────────────┐
│ Evaluar Tarea                         X │
├─────────────────────────────────────────┤
│                                         │
│ [Información General]  ━━━━━━━━━━━━━   │
│  Título: Mi Actividad                  │
│  Estudiante: Juan Pérez (2024-001)     │
│  Estado: Completada                    │
│                                         │
│ [Completación] ━━━━━━━━━━━━━━━━━━━    │
│  Iniciada: 01/02/2026 10:00           │
│  Completada: 01/02/2026 10:45         │
│  ⏱️ Tiempo: 45 minutos                 │
│                                         │
│ [Archivos] ━━━━━━━━━━━━━━━━━━━━━━━━  │
│  📄 documento.pdf [100 KB] [Ver]      │
│  📄 imagen.jpg [500 KB] [Ver]         │
│                                         │
│ [Calificación] ━━━━━━━━━━━━━━━━━━     │
│  Nota: ———●——— 15/20                   │
│  Feedback: [Texto libre]               │
│                                         │
│           [Guardar Evaluación]         │
└─────────────────────────────────────────┘
```

### Filtros del Estudiante
```
┌────────────────────────────────────────────┐
│ Mis Actividades    [Todas] [Pendientes] [Realizadas] │
├────────────────────────────────────────────┤
│                                            │
│ 📋 Actividad 1                  [PENDIENTE]│
│    Vence: 15/02/2026                       │
│                                            │
│ 📋 Actividad 2                  [COMPLETADA]│
│    Completada: 01/02/2026                  │
│                                            │
│ 📋 Actividad 3                  [NO REALIZADA]│
│    Vencida: 20/01/2026                     │
│                                            │
└────────────────────────────────────────────┘
```

---

## ❓ PREGUNTAS FRECUENTES

**P: ¿Puedo editar mi evaluación después de guardarla?**
R: Sí, abre la tarea nuevamente y haz click en "Evaluar"

**P: ¿Desaparece el filtro si recargo la página?**
R: Se vuelve a "Todas". Reselecciona tu filtro preferido

**P: ¿Cuántos archivos puedo descargar?**
R: Sin límite. Todos los que el estudiante subió están disponibles

**P: ¿El estudiante ve el tiempo que le tomó?**
R: No. Solo el psicólogo lo ve en el modal

**P: ¿Puedo calificar una actividad pendiente (no completada)?**
R: Sí, pero es mejor esperar a que esté completada

---

## 🐛 TROUBLESHOOTING

**Los filtros no funcionan:**
- Recarga la página (F5)
- Verifica que tengas actividades asignadas

**No veo los archivos en el modal:**
- El estudiante debe haber subido archivos
- Verifica que el estado sea "completada"

**El time-out carga muy lentamente:**
- Podría ser por internet lenta
- Los archivos grandes pueden tardar más

**La nota no se guarda:**
- Verifica que la nota esté entre 0-20
- Comprueba tu conexión a internet

---

## 📞 SOPORTE

Si encuentras problemas:
1. Refresca la página
2. Limpia el caché del navegador
3. Intenta en otro navegador
4. Contacta al administrador

