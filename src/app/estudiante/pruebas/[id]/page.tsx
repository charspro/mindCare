"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Brain, ChevronRight, ChevronLeft, AlertCircle } from "lucide-react";

export default function PruebaAsignadaPage() {
  const router = useRouter();
  const { id } = useParams();
  const supabase = createClient();
  const [prueba, setPrueba] = useState<any>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [respuestas, setRespuestas] = useState<Record<number, number | string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPrueba = async () => {
      const { data, error } = await supabase
        .from("pruebas_asignadas")
        .select("*")
        .eq("id", id)
        .single();

      if (error || !data) {
        setError("No se pudo encontrar la prueba asignada.");
        setLoading(false);
        return;
      }

      if (data.completada) {
        setError("Esta prueba ya ha sido completada.");
        setLoading(false);
        return;
      }

        const now = new Date();
        const start = new Date(data.fecha_inicio);
        const end = new Date(data.fecha_fin);

        if (now < start) {
          setError(`Esta prueba estará disponible a partir del ${start.toLocaleString()}.`);
        } else if (now > end && !data.permitir_retrasada) {
          setError("El tiempo para realizar esta prueba ha expirado.");
        }


      setPrueba(data);
      setLoading(false);
    };

    fetchPrueba();
  }, [id, supabase]);

  const handleRespuesta = (preguntaId: number, valor: number | string) => {
    setRespuestas({ ...respuestas, [preguntaId]: valor });
  };

  const calculateNivel = (puntaje: number): string => {
    if (puntaje <= 10) return "bajo";
    if (puntaje <= 20) return "moderado";
    if (puntaje <= 30) return "alto";
    return "muy_alto";
  };

  const handleSubmit = async () => {
    if (Object.keys(respuestas).length < prueba.preguntas.length) {
      toast.error("Por favor responde todas las preguntas");
      return;
    }

    setSubmitting(true);
    // Solo sumamos los valores numéricos (respuestas de opción múltiple)
    const puntajeTotal = Object.values(respuestas).reduce((a: number, b) => {
      if (typeof b === "number") return a + b;
      return a;
    }, 0);
    const nivelAnsiedad = calculateNivel(puntajeTotal);

    // Guardar en test_ansiedad (historial)
    const { error: histError } = await supabase.from("test_ansiedad").insert({
      estudiante_id: prueba.estudiante_id,
      respuestas: respuestas,
      puntaje_total: puntajeTotal,
      nivel_ansiedad: nivelAnsiedad,
      es_test_inicial: false,
    });

    if (histError) {
      toast.error("Error al guardar el historial");
      setSubmitting(false);
      return;
    }

    // Actualizar prueba_asignada
    // Si hay preguntas manuales, la nota final la pondrá el psicólogo
    const tieneManuales = prueba.preguntas.some((q: any) => q.calificacion_manual);

    const { error: updateError } = await supabase
      .from("pruebas_asignadas")
      .update({
        completada: true,
        resultado: { 
          puntaje: puntajeTotal, 
          nivel: nivelAnsiedad, 
          respuestas: respuestas,
          requiere_calificacion_manual: tieneManuales
        },
      })
      .eq("id", id);

    if (updateError) {
      toast.error("Error al actualizar estado de la prueba");
      setSubmitting(false);
      return;
    }

    toast.success("¡Prueba completada exitosamente!");
    router.push("/estudiante");
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Cargando prueba...</div>;

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Acceso Denegado</h1>
        <p className="text-gray-600 mb-6">{error}</p>
        <button onClick={() => router.push("/estudiante")} className="btn-primary">Volver al Inicio</button>
      </div>
    );
  }

    const preguntas = prueba.preguntas;
    const preguntaActual = preguntas[currentQuestion];
    const progress = ((currentQuestion + 1) / preguntas.length) * 100;
    const opciones = preguntaActual.opciones || [
      { valor: 0, texto: "Nunca" },
      { valor: 1, texto: "Raramente" },
      { valor: 2, texto: "A veces" },
      { valor: 3, texto: "Frecuentemente" },
      { valor: 4, texto: "Siempre" },
    ];


  return (
    <div className="min-h-screen gradient-bg py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">{prueba.titulo}</h1>
          <p className="text-white/80">Responde con sinceridad para un mejor seguimiento</p>
        </div>

        <div className="bg-white/10 backdrop-blur rounded-full h-3 mb-8 overflow-hidden">
          <div className="h-full bg-white rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>

          <div className="bg-white rounded-3xl p-8 card-shadow">
            <h2 className="text-xl font-bold text-gray-800 mb-6">{preguntaActual.texto}</h2>
            
            {!preguntaActual.calificacion_manual ? (
              <div className="space-y-3 mb-8 animate-in fade-in duration-300">
                {opciones.map((opcion) => (
                  <button
                    key={opcion.valor}
                    onClick={() => handleRespuesta(preguntaActual.id, opcion.valor)}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                      respuestas[preguntaActual.id] === opcion.valor ? "border-[#3BB4C1] bg-[#3BB4C1]/10 text-[#3BB4C1]" : "border-gray-200"
                    }`}
                  >
                    {opcion.texto}
                  </button>
                ))}
              </div>
            ) : (
              <div className="mb-8 animate-in zoom-in-95 duration-300">
                <label className="text-xs font-black text-[#3BB4C1] uppercase mb-2 block tracking-wider">Tu respuesta:</label>
                <textarea 
                  className="w-full min-h-[150px] p-4 rounded-2xl border-2 border-slate-100 focus:border-[#3BB4C1] focus:ring-0 transition-all resize-none bg-slate-50/50"
                  placeholder="Escribe aquí tu respuesta detallada..."
                  value={(respuestas[preguntaActual.id] as string) || ""}
                  onChange={(e) => handleRespuesta(preguntaActual.id, e.target.value)}
                />
                <p className="text-[10px] text-slate-400 mt-2 italic flex items-center gap-1">
                  <Brain className="w-3 h-3" /> Esta respuesta será calificada manualmente por tu psicólogo.
                </p>
              </div>
            )}

            <div className="flex justify-between">
              <button onClick={() => setCurrentQuestion(q => Math.max(0, q - 1))} disabled={currentQuestion === 0} className="flex items-center gap-2 text-gray-500">
                <ChevronLeft className="w-5 h-5" /> Anterior
              </button>
              {currentQuestion === preguntas.length - 1 ? (
                <button onClick={handleSubmit} disabled={submitting || !respuestas[preguntaActual.id]} className="btn-primary">{submitting ? "Guardando..." : "Finalizar"}</button>
              ) : (
                <button 
                  onClick={() => setCurrentQuestion(q => Math.min(preguntas.length - 1, q + 1))} 
                  disabled={respuestas[preguntaActual.id] === undefined || respuestas[preguntaActual.id] === ""} 
                  className="flex items-center gap-2 text-[#3BB4C1]"
                >
                  Siguiente <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
      </div>
    </div>
  );
}
