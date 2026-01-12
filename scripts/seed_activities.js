const { createClient } = require("@supabase/supabase-js");
const supabase = createClient(
  "https://hagohitcffehwdqyubif.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhhZ29oaXRjZmZlaHdkcXl1YmlmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2Nzk2NDU0MSwiZXhwIjoyMDgzNTQwNTQxfQ.7-k6i9KNmU4YGcALjMuc14G08oGBZvZhIXIFkXRgJjw"
);

async function setup() {
  console.log("Adding activities...");
  const activities = [
    { titulo: "Diario emocional consciente", descripcion: "Escribe libremente lo que sientes durante el día para liberar pensamientos y emociones acumuladas.", tipo: "Escritura", duracion_minutos: 15, recursos_url: "https://positivepsychology.com/expressive-writing/", tipo_recurso: "Solo Texto" },
    { titulo: "Carta de liberación emocional", descripcion: "Escribe una carta expresando emociones que no has podido decir, sin necesidad de enviarla.", tipo: "Escritura", duracion_minutos: 20, recursos_url: "https://www.psychologytoday.com/us/blog/emotional-fitness/201211/write-it-out", tipo_recurso: "Solo Texto" },
    { titulo: "Respiración guiada para ansiedad", descripcion: "Ejercicio de respiración profunda guiada para reducir ansiedad y estrés.", tipo: "Respiración", duracion_minutos: 10, recursos_url: "https://www.youtube.com/watch?v=inpok4MKVLM", tipo_recurso: "Video" },
    { titulo: "Meditación guiada de relajación", descripcion: "Meditación guiada enfocada en calmar la mente y relajar el cuerpo.", tipo: "Meditación", duracion_minutos: 15, recursos_url: "https://www.youtube.com/watch?v=ZToicYcHIOU", tipo_recurso: "Audio" },
    { titulo: "Música relajante para el estrés", descripcion: "Música instrumental suave para reducir el estrés y mejorar el estado de ánimo.", tipo: "Escuchar", duracion_minutos: 30, recursos_url: "https://open.spotify.com/playlist/37i9dQZF1DWUZ5bk6qqDSy", tipo_recurso: "Audio" },
    { titulo: "Sonidos de la naturaleza", descripcion: "Sonidos naturales (lluvia, bosque) para inducir calma mental.", tipo: "Escuchar", duracion_minutos: 20, recursos_url: "https://www.youtube.com/watch?v=OdIJ2x3nxzQ", tipo_recurso: "Audio" },
    { titulo: "Lectura de desarrollo personal", descripcion: "Lectura corta enfocada en bienestar emocional y crecimiento personal.", tipo: "Lectura", duracion_minutos: 10, recursos_url: "https://markmanson.net/articles", tipo_recurso: "Solo Texto" },
    { titulo: "Frases positivas diarias", descripcion: "Lectura de frases motivadoras para mejorar el ánimo y la autoestima.", tipo: "Lectura", duracion_minutos: 5, recursos_url: "https://www.goodreads.com/quotes/tag/positive-thinking", tipo_recurso: "Solo Texto" },
    { titulo: "Caminata consciente", descripcion: "Caminar prestando atención a la respiración, pasos y entorno.", tipo: "Actividad física", duracion_minutos: 30, recursos_url: "https://www.youtube.com/watch?v=6p_yaNFSYao", tipo_recurso: "Video" },
    { titulo: "Estiramientos suaves antiestrés", descripcion: "Rutina de estiramientos suaves para liberar tensión corporal.", tipo: "Actividad física", duracion_minutos: 15, recursos_url: "https://www.youtube.com/watch?v=sTxC3J3gQEU", tipo_recurso: "Video" },
    { titulo: "Dibujo libre emocional", descripcion: "Dibujar libremente para expresar emociones sin juicios.", tipo: "Creatividad", duracion_minutos: 20, recursos_url: "https://www.arttherapyblog.com/activities/", tipo_recurso: "Imagen" },
    { titulo: "Expresión musical libre", descripcion: "Tocar un instrumento para canalizar emociones y reducir ansiedad.", tipo: "Creatividad", duracion_minutos: 30, recursos_url: "https://www.youtube.com/watch?v=2OEL4P1Rz04", tipo_recurso: "Video" }
  ];

  for (const act of activities) {
    const { data: existing } = await supabase.from("actividades").select("id").eq("titulo", act.titulo).single();
    if (existing) {
      console.log(`Activity "${act.titulo}" already exists, skipping...`);
      continue;
    }
    const { error: insertError } = await supabase.from("actividades").insert(act);
    if (insertError) console.error(`Error inserting "${act.titulo}":`, insertError.message);
    else console.log(`Activity "${act.titulo}" added successfully`);
  }
  process.exit(0);
}

setup();
