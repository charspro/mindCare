
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function fixActividades() {
  console.log('Fixing actividades table and data...');
  
  // 1. Rename column if it exists or add new ones
  // Since I can't run SQL DDL easily via script without potential errors if columns exist,
  // I will try to fetch the data first and see what columns are there.
  
  const { data: currentAct, error: fetchError } = await supabase.from('actividades').select('*').limit(1);
  
  if (fetchError) {
    console.error('Error fetching activities:', fetchError);
    return;
  }
  
  console.log('Current activity sample:', currentAct[0]);
  
  const activities = [
    { 
      titulo: 'Diario emocional consciente', 
      descripcion: 'Escribe libremente lo que sientes durante el día para liberar pensamientos y emociones acumuladas.', 
      tipo: 'Escritura', 
      duracion_minutos: 15, 
      url_recurso: 'https://positivepsychology.com/expressive-writing/', 
      tipo_recurso: 'Solo Texto',
      instrucciones: 'Dedica 15 minutos a escribir sin filtros sobre lo que has sentido hoy. No te preocupes por la gramática, solo deja fluir tus pensamientos.'
    },
    { 
      titulo: 'Carta de liberación emocional', 
      descripcion: 'Escribe una carta expresando emociones que no has podido decir, sin necesidad de enviarla.', 
      tipo: 'Escritura', 
      duracion_minutos: 20, 
      url_recurso: 'https://www.psychologytoday.com/us/blog/emotional-fitness/201211/write-it-out', 
      tipo_recurso: 'Solo Texto',
      instrucciones: 'Identifica a alguien con quien tengas sentimientos pendientes. Escribe todo lo que le dirías si no hubiera consecuencias. Luego, puedes romper o guardar la carta.'
    },
    { 
      titulo: 'Respiración guiada para ansiedad', 
      descripcion: 'Ejercicio de respiración profunda guiada para reducir ansiedad y estrés.', 
      tipo: 'Respiración', 
      duracion_minutos: 10, 
      url_recurso: 'https://www.youtube.com/watch?v=inpok4MKVLM', 
      tipo_recurso: 'Video',
      instrucciones: 'Sigue el ritmo del video. Inhala profundamente por la nariz y exhala lentamente por la boca.'
    },
    { 
      titulo: 'Meditación guiada de relajación', 
      descripcion: 'Meditación guiada enfocada en calmar la mente y relajar el cuerpo.', 
      tipo: 'Meditación', 
      duracion_minutos: 15, 
      url_recurso: 'https://www.youtube.com/watch?v=ZToicYcHIOU', 
      tipo_recurso: 'Audio',
      instrucciones: 'Busca un lugar cómodo, cierra los ojos y déjate llevar por la voz del guía.'
    },
    { 
      titulo: 'Música relajante para el estrés', 
      descripcion: 'Música instrumental suave para reducir el estrés y mejorar el estado de ánimo.', 
      tipo: 'Escuchar', 
      duracion_minutos: 30, 
      url_recurso: 'https://open.spotify.com/playlist/37i9dQZF1DWUZ5bk6qqDSy', 
      tipo_recurso: 'Audio',
      instrucciones: 'Escucha esta lista de reproducción mientras descansas o realizas una actividad tranquila.'
    },
    { 
      titulo: 'Sonidos de la naturaleza', 
      descripcion: 'Sonidos naturales (lluvia, bosque) para inducir calma mental.', 
      tipo: 'Escuchar', 
      duracion_minutos: 20, 
      url_recurso: 'https://www.youtube.com/watch?v=OdIJ2x3nxzQ', 
      tipo_recurso: 'Audio',
      instrucciones: 'Cierra los ojos e imagina que estás en el entorno de los sonidos que escuchas.'
    },
    { 
      titulo: 'Lectura de desarrollo personal', 
      descripcion: 'Lectura corta enfocada en bienestar emocional y crecimiento personal.', 
      tipo: 'Lectura', 
      duracion_minutos: 10, 
      url_recurso: 'https://markmanson.net/articles', 
      tipo_recurso: 'Solo Texto',
      instrucciones: 'Lee el artículo seleccionado y reflexiona sobre cómo puedes aplicar un concepto en tu vida hoy.'
    },
    { 
      titulo: 'Frases positivas diarias', 
      descripcion: 'Lectura de frases motivadoras para mejorar el ánimo y la autoestima.', 
      tipo: 'Lectura', 
      duracion_minutos: 5, 
      url_recurso: 'https://www.goodreads.com/quotes/tag/positive-thinking', 
      tipo_recurso: 'Solo Texto',
      instrucciones: 'Lee las frases y elige una que resuene contigo. Repítela mentalmente durante el día.'
    },
    { 
      titulo: 'Caminata consciente', 
      descripcion: 'Caminar prestando atención a la respiración, pasos y entorno.', 
      tipo: 'Actividad física', 
      duracion_minutos: 30, 
      url_recurso: 'https://www.youtube.com/watch?v=6p_yaNFSYao', 
      tipo_recurso: 'Video',
      instrucciones: 'Si puedes, sal a caminar. Si no, mira el video y trata de sincronizar tu respiración con los pasos del guía.'
    },
    { 
      titulo: 'Estiramientos suaves antiestrés', 
      descripcion: 'Rutina de estiramientos suaves para liberar tensión corporal.', 
      tipo: 'Actividad física', 
      duracion_minutos: 15, 
      url_recurso: 'https://www.youtube.com/watch?v=sTxC3J3gQEU', 
      tipo_recurso: 'Video',
      instrucciones: 'Realiza los movimientos con suavidad, sin forzar tu cuerpo. Respira profundamente en cada estiramiento.'
    },
    { 
      titulo: 'Dibujo libre emocional', 
      descripcion: 'Dibujar libremente para expresar emociones sin juicios.', 
      tipo: 'Creatividad', 
      duracion_minutos: 20, 
      url_recurso: 'https://www.arttherapyblog.com/activities/', 
      tipo_recurso: 'Imagen',
      instrucciones: 'Toma papel y lápiz. No pienses en el resultado final, solo mueve el lápiz según lo que sientas en este momento.'
    },
    { 
      titulo: 'Expresión musical libre', 
      descripcion: 'Tocar un instrumento para canalizar emociones y reducir ansiedad.', 
      tipo: 'Creatividad', 
      duracion_minutos: 30, 
      url_recurso: 'https://www.youtube.com/watch?v=2OEL4P1Rz04', 
      tipo_recurso: 'Video',
      instrucciones: 'Escucha la música o toca tu propio instrumento si tienes uno. Déjate llevar por el ritmo.'
    }
  ];

  // Borrar actividades viejas para evitar duplicados y conflictos de esquema
  await supabase.from('actividades').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  
  const { error: insertError } = await supabase.from('actividades').insert(activities);
  
  if (insertError) {
    console.error('Error inserting activities:', insertError);
  } else {
    console.log('Activities updated successfully with correct schema (url_recurso, instrucciones)');
  }
}

fixActividades();
